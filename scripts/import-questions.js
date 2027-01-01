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
 * Hỗ trợ: --file=<path>, --subject="<tên>", --dry-run, --prune (chỉ database legacy).
 * --skip-backup đã bị vô hiệu hóa cho thao tác ghi.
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
async function backupBeforeWrite(client, backupDir = path.resolve(__dirname, '../backups')) {
  console.log('Đang thực hiện auto-backup Turso DB trước khi import...');
  const snapshot = await client.transaction('read');
  const payloadObj = { timestamp: new Date().toISOString() };
  try {
    const tablesRes = await snapshot.execute("SELECT name FROM sqlite_master WHERE type='table';");
    const tableNames = new Set(tablesRes.rows.map((r) => r.name));
    // Chỉ sao lưu bảng câu hỏi và liên kết chịu tác động; không đọc tài khoản/secret.
    for (const name of ['subjects', 'questions', 'question_theory_links', 'question_revisions', 'question_identity_tombstones']) {
      payloadObj[name] = tableNames.has(name) ? (await snapshot.execute(`SELECT * FROM ${name}`)).rows : [];
    }
    await snapshot.commit();
  } catch (error) {
    try { await snapshot.rollback(); } catch { /* Giao dịch có thể đã đóng. */ }
    throw error;
  } finally { snapshot.close(); }

  fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
  const payload = JSON.stringify(payloadObj, null, 2);
  const backupPath = path.join(backupDir, `db_backup_pre_import_${Date.now()}_${crypto.randomUUID()}.json`);
  const hash = crypto.createHash('sha256').update(payload).digest('hex');
  // Không ghi đè db_temp.json hoặc bất kỳ backup có sẵn nào.
  fs.writeFileSync(backupPath, payload, { encoding: 'utf-8', mode: 0o600, flag: 'wx' });
  fs.writeFileSync(`${backupPath}.sha256`, `${hash}  ${path.basename(backupPath)}\n`, { encoding: 'utf-8', mode: 0o600, flag: 'wx' });
  if (crypto.createHash('sha256').update(fs.readFileSync(backupPath)).digest('hex') !== hash) throw new Error('Backup không khớp checksum; dừng import.');
  console.log(`Đã sao lưu (${payloadObj.subjects.length} môn, ${payloadObj.questions.length} câu) -> ${backupPath}`);
  return backupPath;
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
async function importSubjects(client, subjectsList, opts = {}, backupDir) {
  const { hasQuestionRevisionSchema } = await import('./guard-legacy-question-writes.mjs');
  const active = await hasQuestionRevisionSchema(client);
  if (!opts.dryRun && opts.skipBackup) throw new Error('Không cho phép --skip-backup khi ghi dữ liệu.');
  // Prune hàng loạt có thể mất liên kết/lịch sử, không thực thi trên schema revision
  // trước khi có quy trình xác nhận riêng; dry-run vẫn cho người vận hành thấy số câu.
  if (active && opts.prune && !opts.dryRun) throw new Error('Prune bị khóa trên ngân hàng có revision ID; dùng chức năng xóa có revision đã được duyệt riêng.');
  const schema = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
  const names = new Set(schema.rows.map((item) => item.name));
  let revisionStore = null;
  if (active) {
    const columns = new Set((await client.execute('PRAGMA table_info(questions)')).rows.map((row) => row.name));
    if (!['option_ids','correct_option_id','content_revision'].every((column) => columns.has(column)) || !names.has('question_identity_tombstones')) {
      throw new Error('Schema revision chưa đầy đủ; dừng trước khi ghi.');
    }
    revisionStore = await import('../src/lib/questionRevisionStore.js');
  }
  if (opts.prune && subjectsList.some((subject) => (!opts.subjectFilter || subject.name?.toLowerCase() === opts.subjectFilter.toLowerCase()) &&
      (!Array.isArray(subject.questions) || subject.questions.some((q) => !q?.question || !Array.isArray(q.options) || !q.options.length || !q.answer || !q.options.includes(q.answer))))) {
    throw new Error('File prune có câu thiếu hoặc đáp án không hợp lệ; không xóa vì dữ liệu đầu vào chưa đầy đủ.');
  }
  let backupPath = null;
  if (!opts.dryRun) {
    // Backup trước cả thay đổi schema. Không tự migration ID từ script import.
    backupPath = await backupBeforeWrite(client, backupDir);
    if (!active) await ensureSchema(client);
  }
  const hasSubjects = !opts.dryRun || names.has('subjects');
  const hasQuestions = !opts.dryRun || names.has('questions');
  const summary = { activeRevisionSchema: active, dryRun: Boolean(opts.dryRun), backupPath, subjects: [] };

    for (const subjectData of subjectsList) {
      if (opts.subjectFilter && subjectData.name.toLowerCase() !== opts.subjectFilter.toLowerCase()) {
        continue;
      }

      const existingSubject = hasSubjects ? await client.execute({
        sql: 'SELECT id, image FROM subjects WHERE LOWER(name) = LOWER(?)',
        args: [subjectData.name],
      }) : { rows: [] };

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
      const existingRowsRes = hasQuestions && existingSubject.rows.length > 0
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
          console.warn(`Bỏ qua câu có đáp án không khớp chính xác (${q.external_key || 'no-key'}).`);
          continue;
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
        const finalHintStatus = q.hint_status || (hintSerialized && hintSerialized !== matchedRow?.hint_text ? 'done' : (matchedRow?.hint_status || (hintSerialized ? 'done' : null)));
        // File nhập từng đợt không có media/metadata thì không gỡ hay đổi phân loại cũ.
        const imagesSerialized = q.images !== undefined || q.image !== undefined ? serializeImages(q) : matchedRow?.images ?? '[]';
        const chapter = q.chapter ?? matchedRow?.chapter ?? '';
        const topic = q.topic ?? matchedRow?.topic ?? '';
        const difficulty = q.difficulty ?? matchedRow?.difficulty ?? 'medium';
        const sourceTier = q.source_tier ?? matchedRow?.source_tier ?? 'tier1';
        const qType = q.q_type ?? matchedRow?.q_type ?? 'theory';

        if (active) {
          const patch = {
            question: q.question,
            options: q.options,
            answer: q.answer,
            hint_text: finalHintText,
            hint_status: finalHintStatus,
            chapter,
            topic,
            difficulty,
            source_tier: sourceTier,
            q_type: qType,
            external_key: extKey ?? matchedRow?.external_key ?? null,
            images: imagesSerialized,
          };
          if (matchedRow?.hint_pending_text && finalHintStatus !== matchedRow.hint_status) {
            throw new Error(`Câu ${qId} có hint chờ duyệt; không đổi trạng thái qua import.`);
          }
          const saved = matchedRow
            ? await revisionStore.writeQuestionRevision(client, {
              id: qId,
              patch,
              expectedRevision: matchedRow.content_revision ?? null,
              expectedContentHash: revisionStore.questionContentHash(matchedRow),
              expectedPendingHintText: matchedRow.hint_pending_text ?? null,
              expectedHintStatus: matchedRow.hint_status ?? null,
              // File nhập không có chứng cứ mapping ngữ nghĩa; store chỉ giữ ID khi exact text khớp.
            })
            : await revisionStore.createQuestionWithIdentity(client, { id:qId, subject_id:subjectId, ...patch });
          if (saved.external_key) byExtKey.set(saved.external_key, saved);
          if (normQ) byNormQuestion.set(normQ, saved);
          continue;
        }
        // Database trước migration vẫn dùng đường nhập legacy, không tự đổi schema ID.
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
            chapter,
            topic,
            difficulty,
            sourceTier,
            qType,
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
        `${prefix}Môn '${subjectData.name}': +${insertedCount} thêm mới, ~${updatedCount} cập nhật (giữ nguyên ID), -${prunedCount} ${opts.dryRun ? 'dự kiến xóa' : 'đã xóa'} (prune=${opts.prune}).`
      );
      summary.subjects.push({ name:subjectData.name, insertedCount, updatedCount, prunedCount });
    }
  return summary;
}

/** Entrypoint CLI; unit test gọi importSubjects bằng client SQLite file, không đọc .env. */
async function importData() {
  const opts = parseCliArgs(process.argv);
  if (!fs.existsSync(opts.file)) throw new Error(`Không tìm thấy file dữ liệu đầu vào: ${opts.file}`);
  const rawContent = JSON.parse(fs.readFileSync(opts.file, 'utf-8'));
  const subjectsList = Array.isArray(rawContent.subjects) ? rawContent.subjects : [];
  if (!subjectsList.length) { console.log('File JSON không có mục subjects nào để import.'); return; }
  const { url, authToken } = loadTursoEnv();
  const client = createClient({ url, authToken });
  try { await importSubjects(client, subjectsList, opts); } finally { client.close(); }
}

module.exports = { importSubjects, backupBeforeWrite, parseCliArgs };
if (require.main === module) {
  importData().catch(error => { console.error('Lỗi khi import dữ liệu:', error.message); process.exitCode = 1; });
}
