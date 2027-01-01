/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script chuẩn hóa ngân hàng câu hỏi Mạng Máy tính theo quy chuẩn Mã đề 102:
 * - Pha 1: Auto-Backup toàn bộ câu hỏi hiện có ra backups/.
 * - Pha 2: Đẩy nhóm câu hỏi ít khả năng ra thi giấy (Chủ đề 6, Chủ đề 7, scenario_cli/packet_analysis ngoài Ch6, socket API, câu trùng) xuống source_tier = 'tier4'.
 * - Pha 3: Upsert idempotent +45 câu mức Khó (hardQuestionsPack.json) vào 5 chương cốt lõi.
 * - Pha 4: Kiểm chứng và thống kê lại phân bố trên Turso DB.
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

const packPath = path.resolve("src/data/mmt-curriculum/hardQuestionsPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
const SUBJECT_ID = pack.meta.subjectId;

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

/**
 * Xây dựng chuỗi JSON Hint v3 chuẩn cho một câu hỏi mức Khó.
 * @param {object} q - Phần tử câu hỏi trong hardQuestionsPack.json.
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
  await guardLegacyQuestionWrites(client, { scriptName: "calibrate-mmt-bank.mjs" });
  // Pha 1: Auto-Backup toàn bộ câu hỏi hiện có của môn Mạng Máy tính
  const existingRes = await client.execute({
    sql: "SELECT id, subject_id, external_key, question, options, answer, hint_text, chapter, topic, difficulty, source_tier, q_type FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  fs.mkdirSync("backups", { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join("backups", `db_backup_before_calibrate_${ts}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(existingRes.rows, null, 2), "utf8");
  console.log(`[Auto-Backup]: Đã sao lưu ${existingRes.rows.length} câu ra ${backupFile}`);

  // Pha 2: Xác định các câu cần đẩy xuống tier4 (KHÔNG XÓA)
  const demoteIds = [];
  const socketApiRegex = /(socket\(|bind\(|listen\(|accept\(|connect\(|recv\(|send\(|SOCK_STREAM|SOCK_DGRAM|AF_INET)/i;
  const existingByExtKey = new Map();

  for (const row of existingRes.rows) {
    const extKey = String(row.external_key || "");
    if (extKey) {
      existingByExtKey.set(extKey, row.id);
    }

    // Không bao giờ hạ bậc bộ quy chuẩn Mã đề 102 hoặc gói Khó mới
    if (extKey.startsWith("mmt-made102-") || extKey.startsWith("mmt-hard-2026-")) {
      continue;
    }

    const chapter = String(row.chapter || "");
    const qType = String(row.q_type || "");
    const topic = String(row.topic || "");
    const questionText = String(row.question || "");

    const shouldDemote =
      chapter.startsWith("Chủ đề 6:") ||
      chapter.startsWith("Chủ đề 7:") ||
      qType === "scenario_cli" ||
      qType === "packet_analysis" ||
      (topic === "Lập trình socket" && socketApiRegex.test(questionText)) ||
      String(row.id).startsWith("2f975c99");

    if (shouldDemote && row.source_tier !== "tier4") {
      demoteIds.push(row.id);
    }
  }

  console.log(`[Demote Tier 4]: Số câu được chuyển từ tier1..3 xuống tier4 = ${demoteIds.length}`);

  const BATCH_SIZE = 50;
  for (let i = 0; i < demoteIds.length; i += BATCH_SIZE) {
    const chunk = demoteIds.slice(i, i + BATCH_SIZE);
    await client.batch(
      chunk.map((id) => ({
        sql: "UPDATE questions SET source_tier = 'tier4' WHERE id = ?",
        args: [id],
      })),
      "write"
    );
  }

  // Pha 3: Upsert idempotent +45 câu Khó
  let inserted = 0;
  let updated = 0;
  const upsertStatements = [];

  for (const q of pack.questions) {
    const hintText = buildHintV3Json(q);
    const optionsJson = JSON.stringify(q.options);
    const existingId = existingByExtKey.get(q.external_key);

    if (existingId) {
      updated++;
      upsertStatements.push({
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
      upsertStatements.push({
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

  for (let i = 0; i < upsertStatements.length; i += BATCH_SIZE) {
    await client.batch(upsertStatements.slice(i, i + BATCH_SIZE), "write");
  }

  // Pha 4: Kiểm chứng lại toàn bộ phân bố mới trên Turso DB
  const verifyRes = await client.execute({
    sql: "SELECT chapter, difficulty, source_tier FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  const byTier = {};
  const hardCh1To5 = {};
  for (const r of verifyRes.rows) {
    byTier[r.source_tier] = (byTier[r.source_tier] || 0) + 1;
    if (/^Chủ đề [1-5]:/.test(r.chapter) && r.difficulty === "hard") {
      const k = r.chapter.slice(0, 8);
      hardCh1To5[k] = (hardCh1To5[k] || 0) + 1;
    }
  }

  console.log("[Verify DB]:", {
    totalMmtQuestions: verifyRes.rows.length,
    insertedHard: inserted,
    updatedHard: updated,
    byTier,
    hardCh1To5,
    totalHardCh1To5: Object.values(hardCh1To5).reduce((a, b) => a + b, 0),
  });
}

main().catch((err) => {
  console.error("[Calibrate Error]:", err);
  process.exit(1);
});
