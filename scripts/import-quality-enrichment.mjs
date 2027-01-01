/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script nạp (upsert idempotent theo external_key) 50 câu hỏi chất lượng cao
 * từ src/data/mmt-curriculum/qualityEnrichmentPack.json lên Turso DB.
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

const packPath = path.resolve("src/data/mmt-curriculum/qualityEnrichmentPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
const SUBJECT_ID = pack.meta.subjectId;

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

/**
 * Xây dựng chuỗi JSON Hint v3 chuẩn cho một câu hỏi.
 * @param {object} q - Phần tử câu hỏi trong qualityEnrichmentPack.json.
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
  await guardLegacyQuestionWrites(client, { scriptName: "import-quality-enrichment.mjs" });
  const existingRes = await client.execute({
    sql: "SELECT id, external_key FROM questions WHERE subject_id = ? AND external_key IS NOT NULL",
    args: [SUBJECT_ID],
  });

  const existingByExtKey = new Map();
  for (const row of existingRes.rows) {
    existingByExtKey.set(row.external_key, row.id);
  }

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

  const verifyRes = await client.execute({
    sql: "SELECT chapter, difficulty, source_tier, external_key FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  let enrichCount = 0;
  const ch1To5Stats = {};
  for (const r of verifyRes.rows) {
    if (String(r.external_key || "").startsWith("mmt-enrich-2026-")) {
      enrichCount++;
    }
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
    enrichCountInDb: enrichCount,
    totalMmtQuestions: verifyRes.rows.length,
    ch1To5_Tier1to3: ch1To5Stats,
  });
}

main().catch((err) => {
  console.error("[Import Error]:", err);
  process.exit(1);
});
