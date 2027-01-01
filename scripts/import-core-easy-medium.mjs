/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script sao lưu tự động và nạp (upsert idempotent theo external_key) 60 câu hỏi
 * Dễ & Trung bình từ src/data/mmt-curriculum/coreEasyMediumPack.json lên Turso DB.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

const envPath = path.resolve(".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const packPath = path.resolve("src/data/mmt-curriculum/coreEasyMediumPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
const SUBJECT_ID = pack.meta.subjectId;

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

/**
 * Xây dựng chuỗi JSON Hint v3 chuẩn cho một câu hỏi.
 * @param {object} q - Phần tử câu hỏi trong coreEasyMediumPack.json.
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
  await guardLegacyQuestionWrites(client, { scriptName: "import-core-easy-medium.mjs" });
  // Pha 1: Auto-Backup toàn bộ câu hỏi hiện có của môn Mạng Máy tính
  const existingRes = await client.execute({
    sql: "SELECT id, subject_id, external_key, question, options, answer, hint_text, chapter, topic, difficulty, source_tier, q_type FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  fs.mkdirSync("backups", { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join("backups", `db_backup_before_core_em_${ts}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(existingRes.rows, null, 2), "utf8");
  console.log(`[Auto-Backup]: Đã sao lưu ${existingRes.rows.length} câu ra ${backupFile}`);

  const existingByExtKey = new Map();
  for (const row of existingRes.rows) {
    if (row.external_key) {
      existingByExtKey.set(row.external_key, row.id);
    }
  }

  // Pha 2: Upsert idempotent 60 câu theo (subject_id, external_key)
  let inserted = 0;
  let updated = 0;
  const statements = [];

  for (const q of pack.questions) {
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

  const BATCH_SIZE = 50;
  for (let i = 0; i < statements.length; i += BATCH_SIZE) {
    await client.batch(statements.slice(i, i + BATCH_SIZE), "write");
  }

  // Pha 3: Kiểm chứng phân bố mới của Ch1..5 (tier1..3) và tổng môn Mạng Máy tính
  const verifyRes = await client.execute({
    sql: "SELECT chapter, difficulty, source_tier FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  const ch1To5Stats = {};
  for (const r of verifyRes.rows) {
    if (/^Chủ đề [1-5]:/.test(r.chapter) && r.source_tier !== "tier4") {
      const k = r.chapter.slice(0, 8);
      ch1To5Stats[k] = ch1To5Stats[k] || { easy: 0, medium: 0, hard: 0, total: 0 };
      ch1To5Stats[k][r.difficulty] = (ch1To5Stats[k][r.difficulty] || 0) + 1;
      ch1To5Stats[k].total++;
    }
  }

  console.log("[Import Result]:", {
    inserted,
    updated,
    totalMmtQuestions: verifyRes.rows.length,
    ch1To5_Tier1to3: ch1To5Stats,
  });
}

main().catch((err) => {
  console.error("[Import Error]:", err);
  process.exit(1);
});
