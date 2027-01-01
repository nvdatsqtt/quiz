/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script sao lưu tự động và nạp (upsert idempotent theo external_key) 20 câu hỏi
 * quy chuẩn Mã đề 102 từ src/data/mmt-curriculum/referenceExam102.json lên Turso DB.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

// Đọc biến môi trường từ .env.local nếu chưa có trong process.env
const envPath = path.resolve(".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const examPath = path.resolve("src/data/mmt-curriculum/referenceExam102.json");
const exam = JSON.parse(fs.readFileSync(examPath, "utf8"));
const SUBJECT_ID = exam.meta.subjectId;

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

/**
 * Xây dựng chuỗi JSON Hint v3 chuẩn cho một câu hỏi quy chuẩn.
 * Phương án sai được bọc thẻ <s>...</s> để giữ đồng bộ với phong cách hiển thị hiện tại.
 * @param {object} q - Phần tử câu hỏi trong referenceExam102.json.
 * @returns {string} Chuỗi JSON Hint v3.
 */
function buildHintV3Json(q) {
  return JSON.stringify({
    question_highlight: q.question_highlight || q.question,
    options: q.options.map((opt, idx) => ({
      text: opt === q.answer ? opt : `<s>${opt}</s>`,
      hint: q.option_hints[idx] || "",
    })),
  });
}

async function main() {
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "import-reference-exam-102.mjs" });
  // Pha 1: Auto-Backup toàn bộ câu hỏi của môn Mạng Máy tính trước khi ghi
  const existingRes = await client.execute({
    sql: "SELECT id, subject_id, external_key, question, options, answer, hint_text, chapter, topic, difficulty, source_tier, q_type FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  fs.mkdirSync("backups", { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join("backups", `db_backup_before_exam102_${ts}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(existingRes.rows, null, 2), "utf8");
  console.log(`[Auto-Backup]: Đã sao lưu ${existingRes.rows.length} câu hiện có ra ${backupFile}`);

  const existingByExtKey = new Map();
  for (const row of existingRes.rows) {
    if (row.external_key) {
      existingByExtKey.set(row.external_key, row.id);
    }
  }

  // Pha 2: Upsert idempotent 20 câu hỏi theo (subject_id, external_key)
  let inserted = 0;
  let updated = 0;
  const statements = [];

  for (const q of exam.questions) {
    const hintText = buildHintV3Json(q);
    const optionsJson = JSON.stringify(q.options);
    const existingId = existingByExtKey.get(q.external_key);

    if (existingId) {
      updated++;
      statements.push({
        sql: `
          UPDATE questions
          SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'done',
              chapter = ?, topic = ?, difficulty = ?, source_tier = ?, q_type = ?
          WHERE id = ?
        `,
        args: [
          q.question,
          optionsJson,
          q.answer,
          hintText,
          q.chapter,
          q.topic,
          q.difficulty,
          q.source_tier,
          q.q_type,
          existingId,
        ],
      });
    } else {
      inserted++;
      statements.push({
        sql: `
          INSERT INTO questions (
            id, subject_id, question, options, answer, hint_text, hint_status,
            chapter, topic, difficulty, source_tier, q_type, external_key, images
          ) VALUES (?, ?, ?, ?, ?, ?, 'done', ?, ?, ?, ?, ?, ?, '[]')
        `,
        args: [
          crypto.randomUUID(),
          SUBJECT_ID,
          q.question,
          optionsJson,
          q.answer,
          hintText,
          q.chapter,
          q.topic,
          q.difficulty,
          q.source_tier,
          q.q_type,
          q.external_key,
        ],
      });
    }
  }

  await client.batch(statements, "write");

  // Pha 3: Kiểm chứng lại trên Turso DB
  const [totalRes, examCountRes] = await Promise.all([
    client.execute({
      sql: "SELECT COUNT(*) AS cnt FROM questions WHERE subject_id = ?",
      args: [SUBJECT_ID],
    }),
    client.execute({
      sql: "SELECT COUNT(*) AS cnt FROM questions WHERE subject_id = ? AND external_key LIKE 'mmt-made102-%'",
      args: [SUBJECT_ID],
    }),
  ]);

  console.log("[Import Result]:", {
    inserted,
    updated,
    exam102InDb: Number(examCountRes.rows[0]?.cnt || 0),
    totalMmtQuestions: Number(totalRes.rows[0]?.cnt || 0),
  });
}

main().catch((err) => {
  console.error("[Import Error]:", err);
  process.exit(1);
});
