/**
 * Module Server-side hỗ trợ:
 *  1. Tự động trích xuất ngược (backfill) lịch sử Đúng/Sai từ `quiz_history.list_questions`
 *     sang bảng `user_question_attempts` (idempotent, chống trùng lặp bằng `source_ref = "history:<id>"`).
 *  2. Tải dữ liệu tổng hợp từ Turso DB và gọi `buildLearningAnalyticsReport`.
 */

import client, { initDb } from "@/lib/turso";
import { resolveHistoryChoiceIndex } from "@/lib/historyUtils";
import { stripHTMLTags } from "@/lib/hintUtils";
import { buildLearningAnalyticsReport } from "@/lib/learningAnalytics";

/**
 * So khớp phương án học viên đã chọn với đáp án đúng gốc trong bảng `questions`.
 * @param {Array<string>} dbOptions Mảng phương án gốc.
 * @param {string} correctAnswer Đáp án đúng gốc.
 * @param {Object} item Mục trong `quiz_history.list_questions`.
 * @returns {{answered: boolean, isCorrect: boolean, selectedText: string}}
 */
function resolveAttemptOutcome(dbOptions, correctAnswer, item) {
  const selectedIdx = resolveHistoryChoiceIndex(dbOptions, item);
  if (selectedIdx < 0 || selectedIdx >= dbOptions.length) {
    return { answered: false, isCorrect: false, selectedText: "" };
  }
  const selectedText = String(dbOptions[selectedIdx] ?? "");
  const cleanAns = String(correctAnswer ?? "");
  const isExact = selectedText === cleanAns;
  const isNormalized =
    !isExact &&
    Boolean(stripHTMLTags(selectedText)) &&
    stripHTMLTags(selectedText) === stripHTMLTags(cleanAns);

  return {
    answered: true,
    isCorrect: isExact || isNormalized,
    selectedText,
  };
}

/**
 * Tự động backfill các lượt `quiz_history` cũ của người dùng chưa có mặt trong `user_question_attempts`.
 * Dùng `INSERT OR IGNORE` với ID ổn định `${sourceRef}:${idx}:${qid}` để chạy lặp lại hoàn toàn an toàn.
 * @param {string} username Tên đăng nhập.
 * @returns {Promise<number>} Số dòng attempt mới đã chèn.
 */
export async function ensureUserAttemptsBackfilled(username) {
  const cleanUser = String(username || "").trim();
  if (!cleanUser) return 0;

  await initDb();

  // 1. Lấy các source_ref dạng history:* đã tồn tại của người dùng này
  const existingRes = await client.execute({
    sql: `SELECT DISTINCT source_ref
          FROM user_question_attempts
          WHERE lower(username) = ? AND source_ref LIKE 'history:%';`,
    args: [cleanUser.toLowerCase()],
  });
  const existingRefs = new Set(existingRes.rows.map((r) => String(r.source_ref || "")));

  // 2. Lấy toàn bộ lượt thi trong quiz_history của người dùng
  const histRes = await client.execute({
    sql: `SELECT id, username, subject, date, list_questions
          FROM quiz_history
          WHERE lower(username) = ? AND list_questions IS NOT NULL AND LENGTH(list_questions) > 2
          ORDER BY date ASC;`,
    args: [cleanUser.toLowerCase()],
  });

  const missingHistories = histRes.rows.filter((row) => !existingRefs.has(`history:${row.id}`));
  if (missingHistories.length === 0) return 0;

  // 3. Thu thập tất cả question_id cần tra cứu đáp án gốc
  const neededIds = new Set();
  const parsedHistories = [];
  for (const row of missingHistories) {
    let list = [];
    try {
      const parsed = JSON.parse(String(row.list_questions || "[]"));
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
    if (list.length === 0) continue;
    for (const item of list) {
      if (item && item.id) neededIds.add(String(item.id));
    }
    parsedHistories.push({ row, list });
  }
  if (neededIds.size === 0) return 0;

  // 4. Đọc options và answer gốc theo từng cụm 200 ID
  const qMap = new Map();
  const idList = Array.from(neededIds);
  for (let i = 0; i < idList.length; i += 200) {
    const chunk = idList.slice(i, i + 200);
    const placeholders = chunk.map(() => "?").join(",");
    const qRes = await client.execute({
      sql: `SELECT id, options, answer FROM questions WHERE id IN (${placeholders});`,
      args: chunk,
    });
    for (const q of qRes.rows) {
      let opts = [];
      try {
        const parsed = JSON.parse(String(q.options || "[]"));
        if (Array.isArray(parsed)) opts = parsed;
      } catch {
        opts = [];
      }
      qMap.set(String(q.id), { options: opts, answer: String(q.answer ?? "") });
    }
  }

  // 5. Xây dựng batch INSERT OR IGNORE (mỗi batch tối đa 100 câu lệnh)
  const statements = [];
  for (const { row, list } of parsedHistories) {
    const sourceRef = `history:${row.id}`;
    const answeredAt = String(row.date || new Date().toISOString());
    const subject = String(row.subject || "");
    const owner = String(row.username || cleanUser);

    for (let idx = 0; idx < list.length; idx += 1) {
      const item = list[idx];
      if (!item || !item.id) continue;
      const qid = String(item.id);
      const qInfo = qMap.get(qid);
      if (!qInfo) continue;

      const outcome = resolveAttemptOutcome(qInfo.options, qInfo.answer, item);
      if (!outcome.answered) continue;

      statements.push({
        sql: `INSERT OR IGNORE INTO user_question_attempts
              (id, username, subject, question_id, is_correct, selected_text, source_mode, source_ref, answered_at)
              VALUES (?, ?, ?, ?, ?, ?, 'history_backfill', ?, ?);`,
        args: [
          `${sourceRef}:${idx}:${qid}`,
          owner,
          subject,
          qid,
          outcome.isCorrect ? 1 : 0,
          outcome.selectedText.slice(0, 400),
          sourceRef,
          answeredAt,
        ],
      });
    }
  }

  let inserted = 0;
  for (let i = 0; i < statements.length; i += 100) {
    const batch = statements.slice(i, i + 100);
    await client.batch(batch, "write");
    inserted += batch.length;
  }

  return inserted;
}

/**
 * Tải toàn bộ dữ liệu học tập của một người dùng và trả về báo cáo đã phân tích.
 * @param {{username: string, subject?: string}} params Tham số truy vấn.
 * @returns {Promise<{subjects: Array<{id: string, name: string}>, report: Object}>}
 */
export async function loadUserLearningReport({ username, subject = "all" }) {
  const cleanUser = String(username || "").trim();
  const cleanSubject = String(subject || "all").trim() || "all";
  const isAll = cleanSubject.toLowerCase() === "all";

  if (!cleanUser) {
    return {
      subjects: [],
      report: buildLearningAnalyticsReport({ username: "", subject: cleanSubject }),
    };
  }

  await initDb();
  // Đảm bảo dữ liệu cũ từ quiz_history đã được backfill vào user_question_attempts
  await ensureUserAttemptsBackfilled(cleanUser);

  const [subjectsRes, userRes, attemptsRes, aiChatsRes, historyRes] = await Promise.all([
    client.execute("SELECT id, name FROM subjects WHERE COALESCE(is_hidden, 0) = 0 ORDER BY name ASC;"),
    client.execute({
      sql: "SELECT question_stats FROM users WHERE lower(username) = ? LIMIT 1;",
      args: [cleanUser.toLowerCase()],
    }),
    client.execute(
      isAll
        ? {
            sql: `SELECT question_id, is_correct, selected_text, source_mode, source_ref, answered_at, f.assisted, f.guessed, f.instant_repeat
                  FROM user_question_attempts a LEFT JOIN study_feedback f ON a.id = f.attempt_id
                  WHERE lower(username) = ?
                  ORDER BY answered_at ASC;`,
            args: [cleanUser.toLowerCase()],
          }
        : {
            sql: `SELECT question_id, is_correct, selected_text, source_mode, source_ref, answered_at, f.assisted, f.guessed, f.instant_repeat
                  FROM user_question_attempts a LEFT JOIN study_feedback f ON a.id = f.attempt_id
                  WHERE lower(username) = ? AND lower(subject) = lower(?)
                  ORDER BY answered_at ASC;`,
            args: [cleanUser.toLowerCase(), cleanSubject],
          }
    ),
    client.execute({
      sql: `SELECT scope, subject, context_key, messages_json, updated_at
            FROM user_ai_chats
            WHERE lower(username) = ? AND scope IN ('quiz', 'theory')
            ORDER BY updated_at DESC;`,
      args: [cleanUser.toLowerCase()],
    }),
    client.execute(
      isAll
        ? {
            sql: `SELECT id, subject, date, score, totalQuestions, correctAnswers, wrongAnswers, timeSpent
                  FROM quiz_history
                  WHERE lower(username) = ?
                  ORDER BY date DESC
                  LIMIT 15;`,
            args: [cleanUser.toLowerCase()],
          }
        : {
            sql: `SELECT id, subject, date, score, totalQuestions, correctAnswers, wrongAnswers, timeSpent
                  FROM quiz_history
                  WHERE lower(username) = ? AND lower(subject) = lower(?)
                  ORDER BY date DESC
                  LIMIT 15;`,
            args: [cleanUser.toLowerCase(), cleanSubject],
          }
    ),
  ]);

  const subjects = subjectsRes.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
  }));

  const qRes = await client.execute(
    isAll
      ? `SELECT q.id, q.external_key, q.chapter, q.topic, q.difficulty, q.source_tier, q.q_type,
                q.question_role, q.parent_question_id, q.concept_tag, q.question, q.answer, s.name AS subject_name
         FROM questions q
         JOIN subjects s ON q.subject_id = s.id
         WHERE COALESCE(s.is_hidden, 0) = 0;`
      : {
          sql: `SELECT q.id, q.external_key, q.chapter, q.topic, q.difficulty, q.source_tier, q.q_type,
                       q.question_role, q.parent_question_id, q.concept_tag, q.question, q.answer, s.name AS subject_name
                FROM questions q
                JOIN subjects s ON q.subject_id = s.id
                WHERE lower(s.name) = lower(?);`,
          args: [cleanSubject],
        }
  );

  let userStats = [];
  if (userRes.rows.length > 0) {
    try {
      const parsed = JSON.parse(String(userRes.rows[0].question_stats || "[]"));
      if (Array.isArray(parsed)) userStats = parsed;
    } catch {
      userStats = [];
    }
  }

  const recentSessions = historyRes.rows.map((r) => {
    const total = Number(r.totalQuestions || 0);
    const correct = Number(r.correctAnswers || 0);
    return {
      id: String(r.id),
      subject: String(r.subject || ""),
      date: String(r.date || ""),
      score: Number(r.score || 0),
      total,
      correct,
      wrong: Number(r.wrongAnswers || 0),
      timeSpent: Math.round(Number(r.timeSpent || 0)),
      accuracyPct: total > 0 ? Math.round((correct / total) * 100) : 0,
    };
  });

  const report = buildLearningAnalyticsReport({
    username: cleanUser,
    subject: isAll ? "all" : cleanSubject,
    questions: qRes.rows,
    attempts: attemptsRes.rows,
    userStats,
    aiChats: aiChatsRes.rows,
    recentSessions,
  });

  return { subjects, report };
}
