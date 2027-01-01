import { studySchema } from "./studySchema.js";
import { ensureQuestionIdentitySchema } from "./questionRevisionStore.js";
import { ensureStrictHistorySchema } from "./historyMigrationServer.js";
import { ensureSessionIdentitySchema } from "./quizSessionMigrationServer.js";
import { installCustomQuizIdentityGuards } from "./customQuizIdentityMigration.js";
/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Cấu hình kết nối cơ sở dữ liệu Turso libSQL Database thông qua thư viện @libsql/client.
 * File này hoạt động ở môi trường Server-side.
 */

import { createClient } from "@libsql/client";
import crypto from "crypto";

// Khởi tạo client kết nối đến database Turso sử dụng các biến môi trường cấu hình tại .env.local
const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

export function hashPassword(password) {
  const salt = process.env.AUTH_SALT || "quiz_app_secure_salt_2026";
  return crypto.createHash('sha256').update(password + salt).digest('hex');
}

// Sử dụng biến toàn cục NodeJS để tránh việc khởi tạo lại bảng trùng lặp khi chạy Next.js Hot Module Replacement (HMR) reload và Serverless environments
global.isDbInitialized = global.isDbInitialized || false;
global.dbInitPromise = global.dbInitPromise || null;

/**
 * Hàm khởi tạo bảng quiz_history trong cơ sở dữ liệu nếu bảng này chưa tồn tại.
 * Giúp tự động thiết lập schema mà không cần chạy lệnh SQL thủ công từ Dashboard.
 */
export async function initDb() {
  if (global.isDbInitialized) {
    return; // Đã khởi tạo thành công, bỏ qua
  }

  if (global.dbInitPromise) {
    return global.dbInitPromise; // Đang chạy khởi tạo ở một request song song, trả về promise đang chờ
  }

  // Tạo khóa hứa (promise lock) toàn cục để tránh race condition khi có nhiều request đồng thời lúc startup
  global.dbInitPromise = (async () => {
    try {
      // Không tự migration DB cũ hoặc thêm cột khi chưa có bản sao/đối soát.
      const questionCols=new Set((await client.execute("PRAGMA table_info(questions)")).rows.map(r=>r.name));
      if(questionCols.size && (questionCols.has("options")||questionCols.has("answer")||!questionCols.has("content_revision")))throw new Error("LEGACY_QUESTION_SCHEMA_MIGRATION_REQUIRED");
      const attemptCols=new Set((await client.execute("PRAGMA table_info(user_question_attempts)")).rows.map(r=>r.name));
      if(attemptCols.size&&(attemptCols.has("selected_text")||!["selected_option_id","question_revision","provenance","legacy_evidence_json","reference_question_revision","reference_selected_option_id"].every(name=>attemptCols.has(name))))throw new Error("HISTORY_IDENTITY_MIGRATION_REQUIRED");
      // Bảng người dùng
      await client.execute(`
        CREATE TABLE IF NOT EXISTS users (
          username TEXT PRIMARY KEY,
          password TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'User',
          full_name TEXT DEFAULT '',
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT DEFAULT '',
          need_practice_questions TEXT,
          encountered_questions TEXT,
          deep_dive_questions TEXT DEFAULT '[]'
        );
      `);
      console.log("[Turso Database]: Đã kiểm tra và khởi tạo bảng users thành công!");

      // Đảm bảo các cột tồn tại ở các DB cũ (tương thích ngược 100%)
      const userColumns = [
        "ALTER TABLE users ADD COLUMN full_name TEXT DEFAULT '';",
        "ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;",
        "ALTER TABLE users ADD COLUMN created_at TEXT DEFAULT '';",
        "ALTER TABLE users ADD COLUMN need_practice_questions TEXT;",
        "ALTER TABLE users ADD COLUMN encountered_questions TEXT;",
        "ALTER TABLE users ADD COLUMN deep_dive_questions TEXT DEFAULT '[]';"
      ];
      for (const alterSql of userColumns) {
        try {
          await client.execute(alterSql);
        } catch (e) {
          // Bỏ qua lỗi khi cột đã tồn tại trong SQLite/Turso
        }
      }

      // Chỉ seed 3 tài khoản mặc định khi bảng users hoàn toàn trống để không tái tạo lại user đã bị Admin xóa
      const userCountRes = await client.execute("SELECT COUNT(*) AS cnt FROM users;");
      const existingUserCount = Number(userCountRes.rows[0]?.cnt || 0);

      if (existingUserCount === 0) {
        const adminPassword = hashPassword("123456@");
        const userPassword = hashPassword("123456a");
        const nowIso = new Date().toISOString();

        await client.execute({
          sql: `INSERT OR IGNORE INTO users (username, password, role, full_name, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
          args: ["Admin", adminPassword, "Admin", "Quản trị viên", 1, nowIso]
        });
        await client.execute({
          sql: `INSERT OR IGNORE INTO users (username, password, role, full_name, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
          args: ["User2", userPassword, "User", "Học viên 2", 1, nowIso]
        });
        await client.execute({
          sql: `INSERT OR IGNORE INTO users (username, password, role, full_name, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
          args: ["User3", userPassword, "User", "Học viên 3", 1, nowIso]
        });
      }

      // Bảng subjects
      await client.execute(`
        CREATE TABLE IF NOT EXISTS subjects (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          image TEXT,
          is_hidden INTEGER NOT NULL DEFAULT 0
        );
      `);
      console.log("[Turso Database]: Đã kiểm tra và khởi tạo bảng subjects thành công!");

      // Đảm bảo cột is_hidden tồn tại trên DB cũ (mặc định 0 = hiển thị)
      try {
        await client.execute("ALTER TABLE subjects ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 0;");
        console.log("[Turso Database]: Đã thêm cột is_hidden vào bảng subjects!");
      } catch (e) {}

      // Bảng questions (kèm metadata phục vụ phân loại chương, độ khó, nguồn và upsert)
      await client.execute(`
        CREATE TABLE IF NOT EXISTS questions (
          id TEXT PRIMARY KEY,
          subject_id TEXT NOT NULL,
          hint_status TEXT,
          hint_pending_text TEXT,
          hint_updated_by TEXT,
          chapter TEXT DEFAULT '',
          topic TEXT DEFAULT '',
          difficulty TEXT DEFAULT 'medium',
          source_tier TEXT DEFAULT 'tier1',
          q_type TEXT DEFAULT 'theory',
          external_key TEXT,
          theory_refs TEXT DEFAULT '[]',
          question_role TEXT DEFAULT 'representative',
          parent_question_id TEXT DEFAULT NULL,
          concept_tag TEXT DEFAULT '',
          content_revision INTEGER NOT NULL CHECK(content_revision>=1),
          FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
        );
      `);

      // Bổ sung các cột metadata mới cho các DB đã khởi tạo trước đó mà không làm mất dữ liệu
      const metadataColumns = [
        "ALTER TABLE questions ADD COLUMN chapter TEXT DEFAULT '';",
        "ALTER TABLE questions ADD COLUMN topic TEXT DEFAULT '';",
        "ALTER TABLE questions ADD COLUMN difficulty TEXT DEFAULT 'medium';",
        "ALTER TABLE questions ADD COLUMN source_tier TEXT DEFAULT 'tier1';",
        "ALTER TABLE questions ADD COLUMN q_type TEXT DEFAULT 'theory';",
        "ALTER TABLE questions ADD COLUMN external_key TEXT;",
        "ALTER TABLE questions ADD COLUMN theory_refs TEXT DEFAULT '[]';",
        "ALTER TABLE questions ADD COLUMN question_role TEXT DEFAULT 'representative';",
        "ALTER TABLE questions ADD COLUMN parent_question_id TEXT DEFAULT NULL;",
        "ALTER TABLE questions ADD COLUMN concept_tag TEXT DEFAULT '';"
      ];
      for (const alterSql of metadataColumns) {
        try {
          await client.execute(alterSql);
        } catch (e) {
          // Bỏ qua lỗi khi cột đã tồn tại trong SQLite/Turso
        }
      }

      await ensureQuestionIdentitySchema(client);

      // Tạo chỉ mục tối ưu lọc theo môn/chương và đối chiếu external_key khi upsert
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_questions_subject_chapter ON questions(subject_id, chapter);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_questions_subject_extkey ON questions(subject_id, external_key);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_questions_subject_role ON questions(subject_id, question_role);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_questions_parent ON questions(parent_question_id);"
      );
      console.log("[Turso Database]: Đã kiểm tra và khởi tạo bảng questions thành công!");

      // Thực hiện truy vấn tạo bảng nếu chưa có (quiz_history)
      await client.execute(`
        CREATE TABLE IF NOT EXISTS quiz_history (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          subject TEXT NOT NULL,
          date TEXT NOT NULL,
          score INTEGER NOT NULL,
          totalQuestions INTEGER NOT NULL,
          correctAnswers INTEGER NOT NULL,
          wrongAnswers INTEGER NOT NULL,
          unattemptedQuestions INTEGER NOT NULL,
          timeSpent REAL NOT NULL,
          averageTime TEXT NOT NULL,
          list_questions TEXT
        );
      `);
      console.log("[Turso Database]: Đã kiểm tra và khởi tạo bảng quiz_history thành công!");

      // Đảm bảo cột list_questions tồn tại ở các DB cũ
      try {
        await client.execute("ALTER TABLE quiz_history ADD COLUMN list_questions TEXT;");
        console.log("[Turso Database]: Đã thêm cột list_questions vào bảng quiz_history!");
      } catch (e) {
        // Bỏ qua lỗi nếu cột đã tồn tại
      }

      // Tự động Migrate dữ liệu từ question_stats cũ sang users.need_practice_questions
      try {
        const statsTableCheck = await client.execute(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='question_stats';"
        );
        if (statsTableCheck.rows.length > 0) {
          console.log("[Turso Database]: Phát hiện bảng question_stats cũ. Bắt đầu di chuyển dữ liệu sang users.need_practice_questions...");
          
          // Lấy tất cả câu hỏi để lập bản đồ từ question_text sang id
          const allQs = await client.execute("SELECT id, question FROM question_current;");
          const qMap = {};
          const stripHtml = (html) => html ? html.replace(/<[^>]*>/g, '').trim() : '';

          allQs.rows.forEach(q => {
            if (q.question) {
              const cleanText = stripHtml(q.question);
              qMap[cleanText] = q.id;
              qMap[q.question.trim()] = q.id;
            }
          });

          // Lấy toàn bộ dữ liệu question_stats có câu sai
          const oldStats = await client.execute("SELECT * FROM question_stats WHERE wrong_count > 0;");
          
          const userStatsMap = {};
          oldStats.rows.forEach(stat => {
            if (stat.question_text) {
              const cleanStatText = stripHtml(stat.question_text);
              const qId = qMap[cleanStatText] || qMap[stat.question_text.trim()];
              
              if (qId) {
                if (!userStatsMap[stat.username]) {
                  userStatsMap[stat.username] = [];
                }
                const existing = userStatsMap[stat.username].find(item => item.id === qId);
                if (existing) {
                  existing.wrong_count += stat.wrong_count;
                } else {
                  userStatsMap[stat.username].push({
                    id: qId,
                    wrong_count: stat.wrong_count
                  });
                }
              } else {
                console.log(`[Turso Migration]: Không tìm thấy ID khớp cho câu hỏi: "${stat.question_text.substring(0, 30)}...". Bỏ qua.`);
              }
            }
          });

          // Cập nhật dữ liệu vào bảng users
          for (const username of Object.keys(userStatsMap)) {
            const jsonStr = JSON.stringify(userStatsMap[username]);
            await client.execute({
              sql: "UPDATE users SET need_practice_questions = ? WHERE username = ?",
              args: [jsonStr, username]
            });
            console.log(`[Turso Migration]: Đã di chuyển ${userStatsMap[username].length} câu sai cho user: ${username}`);
          }

          // Xóa bảng cũ
          await client.execute("DROP TABLE question_stats;");
          console.log("[Turso Database]: Hoàn thành di chuyển và DROP bảng question_stats thành công!");
        }
      } catch (migError) {
        console.error("[Turso Database Migration Error]: Lỗi khi chạy migration:", migError);
      }

      // 3 bảng mới phục vụ chỉnh sửa Lý thuyết lâu dài & đồng bộ đa thiết bị (100% additive)
      await client.execute(`
        CREATE TABLE IF NOT EXISTS theory_overrides (
          id TEXT PRIMARY KEY,
          subject TEXT NOT NULL,
          chapter TEXT NOT NULL,
          topic TEXT NOT NULL,
          inherits_from TEXT,
          context_intro TEXT,
          core_principles TEXT,
          quick_formulas TEXT,
          exam_traps TEXT,
          updated_by TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT ''
        );
      `);
      // Bổ sung cột context_intro an toàn cho DB cũ (giữ nguyên dữ liệu bản ghi đã lưu)
      try {
        await client.execute("ALTER TABLE theory_overrides ADD COLUMN context_intro TEXT;");
      } catch (e) {
        // Bỏ qua lỗi nếu cột đã tồn tại
      }
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_theory_overrides_subject ON theory_overrides(subject);"
      );

      await client.execute(`
        CREATE TABLE IF NOT EXISTS user_theory_progress (
          username TEXT NOT NULL,
          subject TEXT NOT NULL,
          read_topics_json TEXT NOT NULL DEFAULT '{}',
          quick_checks_json TEXT NOT NULL DEFAULT '{}',
          updated_at TEXT NOT NULL DEFAULT '',
          PRIMARY KEY (username, subject)
        );
      `);

      await client.execute(`
        CREATE TABLE IF NOT EXISTS user_quiz_sessions (
          session_key TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          subject TEXT NOT NULL,
          session_json TEXT NOT NULL,
          updated_at TEXT NOT NULL DEFAULT ''
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_user_quiz_sessions_user_subj ON user_quiz_sessions(username, subject);"
      );

      await ensureSessionIdentitySchema(client);

      // Bảng lưu lịch sử hội thoại AI Gia sư (Quiz, Lý thuyết & AI Coach tổng) theo từng tài khoản
      await client.execute(`
        CREATE TABLE IF NOT EXISTS user_ai_chats (
          chat_key TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          scope TEXT NOT NULL,
          subject TEXT NOT NULL DEFAULT '',
          context_key TEXT NOT NULL,
          messages_json TEXT NOT NULL DEFAULT '[]',
          updated_at TEXT NOT NULL DEFAULT ''
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_user_ai_chats_user_scope ON user_ai_chats(username, scope, updated_at);"
      );

      // Bảng nhật ký chi tiết từng lần trả lời câu hỏi theo thời gian để theo dõi diễn biến đúng/sai/tái sai
      await client.execute(`
        CREATE TABLE IF NOT EXISTS user_question_attempts (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          subject TEXT NOT NULL DEFAULT '',
          question_id TEXT NOT NULL,
          is_correct INTEGER NOT NULL,
          selected_option_id TEXT,
          question_revision INTEGER,
          provenance TEXT NOT NULL,
          legacy_evidence_json TEXT,
          reference_question_revision INTEGER,
          reference_selected_option_id TEXT,
          source_mode TEXT NOT NULL DEFAULT 'quiz',
          source_ref TEXT NOT NULL DEFAULT '',
          answered_at TEXT NOT NULL
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_uqa_user_subj_time ON user_question_attempts(username, subject, answered_at);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_uqa_user_qid ON user_question_attempts(username, question_id, answered_at);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_uqa_user_ref ON user_question_attempts(username, source_ref);"
      );


      await ensureStrictHistorySchema(client);

      // Bảng lưu các bộ đề ôn luyện cá nhân do AI tạo theo điểm yếu của từng tài khoản
      await client.execute(`
        CREATE TABLE IF NOT EXISTS user_custom_quizzes (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          subject TEXT NOT NULL,
          title TEXT NOT NULL,
          focus_summary TEXT NOT NULL DEFAULT '',
          source_criteria_json TEXT NOT NULL DEFAULT '{}',
          questions_json TEXT NOT NULL DEFAULT '[]',
          attempts_count INTEGER NOT NULL DEFAULT 0,
          best_score_pct INTEGER NOT NULL DEFAULT 0,
          last_score_pct INTEGER NOT NULL DEFAULT 0,
          last_practiced_at TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_ucq_user_subj ON user_custom_quizzes(username, subject, updated_at);"
      );

      await installCustomQuizIdentityGuards(client);

      // 4 bảng chuẩn hóa Lý thuyết làm SSOT duy nhất (Phương án 3: Stable Block IDs & FK liên kết câu hỏi)
      await client.execute(`
        CREATE TABLE IF NOT EXISTS theory_chapters (
          id TEXT PRIMARY KEY,
          subject TEXT NOT NULL,
          stage INTEGER NOT NULL,
          slug TEXT NOT NULL,
          short_title TEXT NOT NULL,
          chapter TEXT NOT NULL,
          inherits_from_stages TEXT NOT NULL DEFAULT '[]',
          inheritance_summary TEXT NOT NULL DEFAULT '',
          chapter_summary TEXT NOT NULL DEFAULT '',
          master_formula_sheet TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          updated_by TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT ''
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_theory_chapters_subject ON theory_chapters(subject, sort_order);"
      );

      await client.execute(`
        CREATE TABLE IF NOT EXISTS theory_topics (
          id TEXT PRIMARY KEY,
          chapter_id TEXT NOT NULL,
          subject TEXT NOT NULL,
          topic TEXT NOT NULL,
          topic_order INTEGER NOT NULL DEFAULT 1,
          diagram_key TEXT NOT NULL DEFAULT '',
          inherits_from TEXT NOT NULL DEFAULT '',
          context_intro TEXT NOT NULL DEFAULT '',
          quick_checks_json TEXT NOT NULL DEFAULT '[]',
          images_json TEXT NOT NULL DEFAULT '[]',
          is_archived INTEGER NOT NULL DEFAULT 0,
          updated_by TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT '',
          FOREIGN KEY (chapter_id) REFERENCES theory_chapters(id) ON DELETE CASCADE
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_theory_topics_chapter ON theory_topics(chapter_id, topic_order);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_theory_topics_subject ON theory_topics(subject);"
      );

      await client.execute(`
        CREATE TABLE IF NOT EXISTS theory_blocks (
          id TEXT PRIMARY KEY,
          topic_id TEXT NOT NULL,
          kind TEXT NOT NULL,
          anchor_code TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          content TEXT NOT NULL,
          is_archived INTEGER NOT NULL DEFAULT 0,
          updated_by TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT '',
          FOREIGN KEY (topic_id) REFERENCES theory_topics(id) ON DELETE CASCADE
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_theory_blocks_topic_kind ON theory_blocks(topic_id, kind, is_archived, sort_order);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_theory_blocks_topic_anchor ON theory_blocks(topic_id, anchor_code);"
      );

      await client.execute(`
        CREATE TABLE IF NOT EXISTS question_theory_links (
          question_id TEXT NOT NULL,
          block_id TEXT NOT NULL,
          quote TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT '',
          PRIMARY KEY (question_id, block_id),
          FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
          FOREIGN KEY (block_id) REFERENCES theory_blocks(id) ON DELETE CASCADE
        );
      `);
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_qtl_block ON question_theory_links(block_id);"
      );
      await client.execute(
        "CREATE INDEX IF NOT EXISTS idx_qtl_question ON question_theory_links(question_id);"
      );

      await client.batch(studySchema, "write");

      // Đánh dấu đã khởi tạo thành công
      global.isDbInitialized = true;
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi khi tự động khởi tạo bảng:", err);
      // Reset promise khóa để cho phép thử lại ở lượt sau
      global.dbInitPromise = null;
      throw err;
    }
  })();

  return global.dbInitPromise;
}

export default client;
