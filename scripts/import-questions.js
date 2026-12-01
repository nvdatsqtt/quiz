const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createClient } = require('@libsql/client');

/**
 * Đọc biến môi trường từ tệp .env.local của dự án Next.js.
 * @returns {{url: string, authToken: string}} Thông tin kết nối Turso DB.
 */
function loadTursoEnv() {
  const envPath = path.resolve(__dirname, '../.env.local');
  let envContent = '';
  try {
    envContent = fs.readFileSync(envPath, 'utf-8');
  } catch (e) {
    console.error('Không tìm thấy file .env.local');
    process.exit(1);
  }

  const envVars = {};
  envContent.split('\n').forEach((line) => {
    const match = line.match(/^\s*([\w.\-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      envVars[match[1]] = (match[2] || '').replace(/^['"]|['"]$/g, '').trim();
    }
  });

  const url = envVars.TURSO_DATABASE_URL;
  const authToken = envVars.TURSO_DATABASE_TURSO_AUTH_TOKEN;

  if (!url || !authToken) {
    console.error('Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN');
    process.exit(1);
  }

  return { url, authToken };
}

/**
 * Phân tích tham số dòng lệnh cho script import nhiều đợt an toàn.
 * Hỗ trợ: --file=<path>, --subject="<tên>", --dry-run, --prune, --skip-backup
 */
function parseCliArgs(argv) {
  const opts = {
    file: path.resolve(__dirname, '../public/data/questions.json'),
    subjectFilter: null,
    dryRun: false,
    prune: false,
    skipBackup: false,
  };

  for (const arg of argv.slice(2)) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--prune') opts.prune = true;
    else if (arg === '--skip-backup') opts.skipBackup = true;
    else if (arg.startsWith('--file=')) {
      opts.file = path.resolve(process.cwd(), arg.slice('--file='.length));
    } else if (arg.startsWith('--subject=')) {
      opts.subjectFilter = arg.slice('--subject='.length).trim();
    }
  }
  return opts;
}

/**
 * Chuẩn hóa chuỗi HTML/văn bản để đối chiếu câu hỏi trùng lặp khi chưa có external_key.
 */
function normalizeText(raw) {
  return String(raw || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Sinh UUID xác định từ (subjectId, seed) để đảm bảo re-import không tạo ID mới gây gãy thống kê.
 */
function generateDeterministicUuid(subjectId, seed) {
  const hash = crypto
    .createHash('sha256')
    .update(`${subjectId}::${seed}`)
    .digest();
  // Gắn bit phiên bản 4 và variant RFC 4122 để hợp lệ định dạng UUID chuẩn
  hash[6] = (hash[6] & 0x0f) | 0x40;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/**
 * Đảm bảo bảng và các cột metadata tồn tại trên Turso DB trước khi import.
 */
async function ensureSchema(client) {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      image TEXT
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      answer TEXT NOT NULL,
      hint_text TEXT,
      hint_status TEXT,
      hint_pending_text TEXT,
      hint_updated_by TEXT,
      chapter TEXT DEFAULT '',
      topic TEXT DEFAULT '',
      difficulty TEXT DEFAULT 'medium',
      source_tier TEXT DEFAULT 'tier1',
      q_type TEXT DEFAULT 'theory',
      external_key TEXT,
      images TEXT DEFAULT '[]',
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    );
  `);

  const alterStatements = [
    "ALTER TABLE questions ADD COLUMN chapter TEXT DEFAULT '';",
    "ALTER TABLE questions ADD COLUMN topic TEXT DEFAULT '';",
    "ALTER TABLE questions ADD COLUMN difficulty TEXT DEFAULT 'medium';",
    "ALTER TABLE questions ADD COLUMN source_tier TEXT DEFAULT 'tier1';",
    "ALTER TABLE questions ADD COLUMN q_type TEXT DEFAULT 'theory';",
    'ALTER TABLE questions ADD COLUMN external_key TEXT;',
    "ALTER TABLE questions ADD COLUMN images TEXT DEFAULT '[]';",
  ];
  for (const sql of alterStatements) {
    try {
      await client.execute(sql);
    } catch (e) {
      // Bỏ qua nếu cột đã tồn tại
    }
  }

  await client.execute(
    'CREATE INDEX IF NOT EXISTS idx_questions_subject_chapter ON questions(subject_id, chapter);'
  );
  await client.execute(
    'CREATE INDEX IF NOT EXISTS idx_questions_subject_extkey ON questions(subject_id, external_key);'
  );
}

/**
 * Sao lưu bảng subjects và questions ra thư mục backups/ trước khi ghi dữ liệu mới.
 */
async function backupBeforeWrite(client) {
  console.log('Đang thực hiện auto-backup Turso DB trước khi import...');
  const tablesRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table';");
  const tableNames = tablesRes.rows.map((r) => r.name);

  const subjects = tableNames.includes('subjects')
    ? (await client.execute('SELECT * FROM subjects')).rows
    : [];
  const questions = tableNames.includes('questions')
    ? (await client.execute('SELECT * FROM questions')).rows
    : [];

  const backupDir = path.resolve(__dirname, '../backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const payload = JSON.stringify(
    { timestamp: new Date().toISOString(), subjects, questions },
    null,
    2
  );
  const backupPath = path.join(backupDir, `db_backup_pre_import_${Date.now()}.json`);
  const tempPath = path.join(backupDir, 'db_temp.json');

  fs.writeFileSync(backupPath, payload, 'utf-8');
  fs.writeFileSync(tempPath, payload, 'utf-8');
  console.log(`Đã sao lưu (${subjects.length} môn, ${questions.length} câu) -> ${backupPath}`);
}

/**
 * Đọc gợi ý từ JSON hỗ trợ cả field `hint` (object/string) và `hint_text`.
 */
function serializeHint(q) {
  if (q.hint_text !== undefined && q.hint_text !== null) {
    return typeof q.hint_text === 'string' ? q.hint_text : JSON.stringify(q.hint_text);
  }
  if (q.hint) {
    return typeof q.hint === 'string' ? q.hint : JSON.stringify(q.hint);
  }
  return null;
}

/**
 * Chuẩn hóa danh sách hình ảnh đính kèm câu hỏi (hỗ trợ cả `images` mảng và `image` chuỗi đơn).
 */
function serializeImages(q) {
  const raw = Array.isArray(q.images)
    ? q.images
    : q.image
    ? [q.image]
    : [];
  const normalized = raw
    .map((item) => {
      if (typeof item === 'string') {
        const url = item.trim();
        return url ? { url, caption: '', alt: 'Hình minh họa câu hỏi', placement: 'question' } : null;
      }
      if (item && typeof item === 'object' && item.url) {
        return {
          url: String(item.url).trim(),
          caption: String(item.caption || '').trim(),
          alt: String(item.alt || item.caption || 'Hình minh họa câu hỏi').trim(),
          placement: item.placement === 'hint' ? 'hint' : 'question',
        };
      }
      return null;
    })
    .filter(Boolean);
  return JSON.stringify(normalized);
}

/**
 * Hàm chính thực thi import/upsert theo từng môn và bảo toàn ID câu hỏi hiện có.
 */
async function importData() {
  const opts = parseCliArgs(process.argv);
  if (!fs.existsSync(opts.file)) {
    console.error(`Không tìm thấy file dữ liệu đầu vào: ${opts.file}`);
    process.exit(1);
  }

  const rawContent = JSON.parse(fs.readFileSync(opts.file, 'utf-8'));
  const subjectsList = Array.isArray(rawContent.subjects) ? rawContent.subjects : [];
  if (subjectsList.length === 0) {
    console.log('File JSON không có mục subjects nào để import.');
    return;
  }

  const { url, authToken } = loadTursoEnv();
  const client = createClient({ url, authToken });

  try {
    if (!opts.dryRun) {
      await ensureSchema(client);
      if (!opts.skipBackup) {
        await backupBeforeWrite(client);
      }
    }

    for (const subjectData of subjectsList) {
      if (opts.subjectFilter && subjectData.name.toLowerCase() !== opts.subjectFilter.toLowerCase()) {
        continue;
      }

      const existingSubject = await client.execute({
        sql: 'SELECT id, image FROM subjects WHERE LOWER(name) = LOWER(?)',
        args: [subjectData.name],
      });

      let subjectId;
      if (existingSubject.rows.length > 0) {
        subjectId = existingSubject.rows[0].id;
        // Cập nhật ảnh đại diện nếu JSON cung cấp ảnh mới mà DB chưa có
        if (!opts.dryRun && subjectData.image && subjectData.image !== existingSubject.rows[0].image) {
          await client.execute({
            sql: 'UPDATE subjects SET image = ? WHERE id = ?',
            args: [subjectData.image, subjectId],
          });
        }
      } else {
        subjectId = generateDeterministicUuid('subject', subjectData.name.trim().toLowerCase());
        if (!opts.dryRun) {
          await client.execute({
            sql: 'INSERT INTO subjects (id, name, image) VALUES (?, ?, ?)',
            args: [subjectId, subjectData.name, subjectData.image || ''],
          });
          console.log(`Đã tạo chủ đề mới: ${subjectData.name} (ID: ${subjectId})`);
        } else {
          console.log(`[DRY-RUN] Sẽ tạo chủ đề mới: ${subjectData.name}`);
        }
      }

      // Tải toàn bộ câu hỏi hiện có của môn (dùng SELECT * để tương thích cả khi --dry-run trên DB chưa migrate)
      const existingRowsRes = existingSubject.rows.length > 0
        ? await client.execute({
            sql: 'SELECT * FROM questions WHERE subject_id = ?',
            args: [subjectId],
          })
        : { rows: [] };

      const byExtKey = new Map();
      const byNormQuestion = new Map();
      for (const row of existingRowsRes.rows) {
        if (row.external_key) byExtKey.set(row.external_key, row);
        const normQ = normalizeText(row.question);
        if (normQ && !byNormQuestion.has(normQ)) byNormQuestion.set(normQ, row);
      }

      let insertedCount = 0;
      let updatedCount = 0;
      const activeIds = new Set();
      const questions = Array.isArray(subjectData.questions) ? subjectData.questions : [];

      for (const q of questions) {
        if (!q.question || !Array.isArray(q.options) || q.options.length === 0 || !q.answer) {
          console.warn(`Bỏ qua câu hỏi thiếu dữ liệu bắt buộc (${q.external_key || 'no-key'}).`);
          continue;
        }
        if (!q.options.includes(q.answer)) {
          console.warn(`Cảnh báo: Đáp án không khớp chính xác trong options tại câu ${q.external_key || q.question.slice(0, 40)}`);
        }

        const extKey = q.external_key ? String(q.external_key).trim() : null;
        const normQ = normalizeText(q.question);
        const matchedRow = (extKey && byExtKey.get(extKey)) || byNormQuestion.get(normQ) || null;

        // Ưu tiên giữ nguyên UUID đang tồn tại trong DB để bảo toàn question_stats & quiz_history
        const qId = matchedRow
          ? matchedRow.id
          : generateDeterministicUuid(subjectId, extKey || normQ);

        activeIds.add(qId);
        if (matchedRow) updatedCount++;
        else insertedCount++;

        if (opts.dryRun) continue;

        const hintSerialized = serializeHint(q);
        // Nếu file đợt đầu chưa có hint nhưng DB đã có hint (do user/admin chỉnh tay), giữ lại hint cũ trong DB
        const finalHintText = hintSerialized !== null ? hintSerialized : (matchedRow?.hint_text || null);
        const finalHintStatus = q.hint_status || (hintSerialized ? 'done' : (matchedRow?.hint_status || null));
        const imagesSerialized = serializeImages(q);

        await client.execute({
          sql: `INSERT INTO questions (
                  id, subject_id, question, options, answer, hint_text, hint_status,
                  chapter, topic, difficulty, source_tier, q_type, external_key, images
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                  question = excluded.question,
                  options = excluded.options,
                  answer = excluded.answer,
                  hint_text = COALESCE(excluded.hint_text, questions.hint_text),
                  hint_status = COALESCE(excluded.hint_status, questions.hint_status),
                  chapter = excluded.chapter,
                  topic = excluded.topic,
                  difficulty = excluded.difficulty,
                  source_tier = excluded.source_tier,
                  q_type = excluded.q_type,
                  external_key = COALESCE(excluded.external_key, questions.external_key),
                  images = excluded.images`,
          args: [
            qId,
            subjectId,
            q.question,
            JSON.stringify(q.options),
            q.answer,
            finalHintText,
            finalHintStatus,
            q.chapter || '',
            q.topic || '',
            q.difficulty || 'medium',
            q.source_tier || 'tier1',
            q.q_type || 'theory',
            extKey,
            imagesSerialized,
          ],
        });
      }

      let prunedCount = 0;
      if (opts.prune && existingRowsRes.rows.length > 0) {
        const orphanIds = existingRowsRes.rows
          .map((r) => r.id)
          .filter((id) => !activeIds.has(id));
        if (orphanIds.length > 0) {
          prunedCount = orphanIds.length;
          if (!opts.dryRun) {
            const placeholders = orphanIds.map(() => '?').join(',');
            await client.execute({
              sql: `DELETE FROM questions WHERE id IN (${placeholders})`,
              args: orphanIds,
            });
          }
        }
      }

      const prefix = opts.dryRun ? '[DRY-RUN] ' : '';
      console.log(
        `${prefix}Môn '${subjectData.name}': +${insertedCount} thêm mới, ~${updatedCount} cập nhật (giữ nguyên ID), -${prunedCount} đã xóa (prune=${opts.prune}).`
      );
    }
  } catch (error) {
    console.error('Lỗi khi import dữ liệu:', error);
    process.exit(1);
  }
}

importData();
