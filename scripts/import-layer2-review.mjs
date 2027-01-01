/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script nạp idempotent theo external_key bộ câu hỏi ôn tập Layer 2
 * từ src/data/mmt-curriculum/layer2ReviewPack.json lên Turso DB.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

for (const envName of [".env.local", ".env"]) {
  const envPath = path.resolve(envName);
  if (!fs.existsSync(envPath)) continue;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match && !process.env[match[1].trim()]) {
      process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const packPath = path.resolve("src/data/mmt-curriculum/layer2ReviewPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
const SUBJECT_ID = pack.meta.subjectId;

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

function buildHintV3Json(question) {
  return JSON.stringify({
    question_highlight: question.question_highlight || question.question,
    options: question.options.map((option, index) => ({
      text: option === question.answer ? option : `<s>${option}</s>`,
      hint: question.option_hints[index] || "",
    })),
  });
}

async function main() {
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "import-layer2-review.mjs" });
  const existingResult = await client.execute({
    sql: "SELECT id, external_key FROM questions WHERE subject_id = ? AND external_key IS NOT NULL",
    args: [SUBJECT_ID],
  });
  const existingByExternalKey = new Map(
    existingResult.rows.map((row) => [row.external_key, row.id]),
  );

  let inserted = 0;
  let updated = 0;
  const statements = [];

  for (const question of pack.questions) {
    const hintText = buildHintV3Json(question);
    const optionsJson = JSON.stringify(question.options);
    const existingId = existingByExternalKey.get(question.external_key);

    if (existingId) {
      updated += 1;
      statements.push({
        sql: `
          UPDATE questions
          SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'done',
              chapter = ?, topic = ?, difficulty = ?, source_tier = ?, q_type = ?
          WHERE id = ?
        `,
        args: [
          question.question,
          optionsJson,
          question.answer,
          hintText,
          question.chapter,
          question.topic,
          question.difficulty,
          question.source_tier,
          question.q_type,
          existingId,
        ],
      });
    } else {
      inserted += 1;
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
          question.question,
          optionsJson,
          question.answer,
          hintText,
          question.chapter,
          question.topic,
          question.difficulty,
          question.source_tier,
          question.q_type,
          question.external_key,
        ],
      });
    }
  }

  for (let index = 0; index < statements.length; index += 50) {
    await client.batch(statements.slice(index, index + 50), "write");
  }

  const verifyResult = await client.execute({
    sql: "SELECT external_key, chapter, topic, difficulty FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });
  const imported = verifyResult.rows.filter((row) =>
    String(row.external_key || "").startsWith("mmt-layer2-review-20261218-"),
  );

  console.log("[Import Result]:", {
    inserted,
    updated,
    layer2ReviewCountInDb: imported.length,
    totalMmtQuestions: verifyResult.rows.length,
  });
}

main().catch((error) => {
  console.error("[Import Error]:", error);
  process.exit(1);
});
