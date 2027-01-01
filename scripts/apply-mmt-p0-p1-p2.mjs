#!/usr/bin/env node
/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script áp dụng an toàn gói vá P0 + P1 + P2 lên Turso DB (có Auto-Backup + .sha256):
 *   1) Auto-Backup toàn bộ questions (MMT) & theory_overrides ra backups/.
 *   2) Đảm bảo schema mới (question_role, parent_question_id, concept_tag + 2 index).
 *   3) Vá P0: Khôi phục toàn bộ 28 câu nghi bị hạ nhầm ở tier4 lên tier1 (bảo toàn id).
 *   4) Xử lý 3 câu bị gắn cờ OUT_OF_SCOPE (chuyển đúng chuyên đề hoặc hạ tier4).
 *   5) Vá P1: Upsert idempotent 49 câu đại diện mới từ p1RemediationPack.json.
 *   6) Gắn concept_tag có cấu trúc cho 100% câu đại diện Core và vá theory_refs mặc định cho câu mới/khôi phục.
 *   7) Vá P2: Đồng bộ 37/37 chuyên đề lý thuyết từ ch1.js..ch5.js lên bảng theory_overrides.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";
import { MMT_CURRICULUM } from "../src/data/mmt-curriculum/index.js";
import { makeTheoryOverrideId } from "../src/lib/theorySync.js";
import { extractTopicAnchors } from "../src/lib/theoryAnchorUtils.js";
import { detectFalseDemotedTier4 } from "../src/lib/auditMmtUtils.js";

const BACKUP_DIR = path.resolve("backups");
const PACK_PATH = path.resolve("src/data/mmt-curriculum/p1RemediationPack.json");
const SUBJECT_NAME = "Mạng Máy tính";

function ensureDir(d) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

function buildHintV3Json(q) {
  return JSON.stringify({
    question_highlight: q.question,
    options: q.options.map((opt, idx) => ({
      text: opt,
      hint: q.option_hints?.[idx] || "",
    })),
  });
}

function slugConcept(chapter, topic) {
  const chNum =
    chapter.includes("Chủ đề 1") ? "ch1" :
    chapter.includes("Chủ đề 5") ? "ch2" :
    chapter.includes("Chủ đề 4") ? "ch3" :
    chapter.includes("Chủ đề 3") ? "ch4" :
    chapter.includes("Chủ đề 2") ? "ch5" : "other";
  const slug = String(topic || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  return `${chNum}_${slug}`;
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN;
  if (!url || !authToken) {
    throw new Error("Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN.");
  }
  const client = createClient({ url, authToken });
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "apply-mmt-p0-p1-p2.mjs" });
  const pack = JSON.parse(fs.readFileSync(PACK_PATH, "utf8"));
  const subjectId = pack.meta.subjectId;

  // --- Bước 1: Auto-Backup bắt buộc (+ .sha256) ---
  ensureDir(BACKUP_DIR);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `db_backup_p0_p1_p2_${stamp}.json`);
  const existingQsRes = await client.execute({
    sql: "SELECT * FROM questions WHERE subject_id = ?",
    args: [subjectId],
  });
  const existingOvRes = await client.execute("SELECT * FROM theory_overrides");
  const backupPayload = JSON.stringify(
    {
      createdAt: new Date().toISOString(),
      reason: "Auto-Backup trước khi chạy vá P0/P1/P2 và đồng bộ 37 chuyên đề lý thuyết",
      questionsCount: existingQsRes.rows.length,
      theoryOverridesCount: existingOvRes.rows.length,
      questions: existingQsRes.rows,
      theoryOverrides: existingOvRes.rows,
    },
    null,
    2
  );
  fs.writeFileSync(backupFile, backupPayload, "utf8");
  const sha = crypto.createHash("sha256").update(backupPayload).digest("hex");
  fs.writeFileSync(`${backupFile}.sha256`, `${sha}  ${path.basename(backupFile)}\n`, "utf8");
  console.log(`[Backup] Đã sao lưu ${existingQsRes.rows.length} câu hỏi + ${existingOvRes.rows.length} theory_overrides -> ${backupFile}`);

  // --- Bước 2: Đảm bảo 3 cột mới + 2 index tồn tại trên Turso ---
  for (const sql of [
    "ALTER TABLE questions ADD COLUMN question_role TEXT DEFAULT 'representative';",
    "ALTER TABLE questions ADD COLUMN parent_question_id TEXT DEFAULT NULL;",
    "ALTER TABLE questions ADD COLUMN concept_tag TEXT DEFAULT '';",
  ]) {
    try {
      await client.execute(sql);
    } catch {
      // Cột đã tồn tại
    }
  }
  await client.execute("CREATE INDEX IF NOT EXISTS idx_questions_subject_role ON questions(subject_id, question_role);");
  await client.execute("CREATE INDEX IF NOT EXISTS idx_questions_parent ON questions(parent_question_id);");
  await client.execute({
    sql: "UPDATE questions SET question_role = 'representative' WHERE subject_id = ? AND (question_role IS NULL OR question_role = '')",
    args: [subjectId],
  });
  console.log("[Schema] Đã đảm bảo 3 cột & 2 index cho hệ thống Câu đại diện <-> Biến thể.");

  // --- Bước 3: Vá P0 — Khôi phục toàn bộ câu falseDemotedTier4 lên tier1 ---
  const tier4Rows = existingQsRes.rows.filter((r) => String(r.source_tier) === "tier4");
  const toRestore = detectFalseDemotedTier4(tier4Rows);
  const restoreStmts = toRestore.map((q) => ({
    sql: "UPDATE questions SET source_tier = 'tier1', question_role = 'representative' WHERE id = ?",
    args: [q.id],
  }));
  for (let i = 0; i < restoreStmts.length; i += 40) {
    await client.batch(restoreStmts.slice(i, i + 40), "write");
  }
  console.log(`[P0] Đã khôi phục ${toRestore.length} câu từ tier4 -> tier1 (bảo toàn 100% id gốc).`);

  // --- Bước 4: Xử lý 3 câu OUT_OF_SCOPE ---
  await client.execute({
    sql: `UPDATE questions
          SET chapter = 'Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến',
              topic = 'Header IPv4 & phân mảnh',
              source_tier = 'tier2'
          WHERE subject_id = ? AND external_key = 'mmt-enrich-2026-q25'`,
    args: [subjectId],
  });
  await client.execute({
    sql: `UPDATE questions
          SET source_tier = 'tier4'
          WHERE subject_id = ? AND external_key = 'mmt-c5-0022'`,
    args: [subjectId],
  });
  console.log("[P0] Đã chuyển đúng chuyên đề mmt-enrich-2026-q25 (TTL/ICMP -> Header IPv4) và hạ mmt-c5-0022 (REST/GraphQL) xuống tier4.");

  // --- Chuẩn bị bản đồ anchor hợp lệ từ 37 chuyên đề ---
  const anchorByKey = new Map();
  for (const st of MMT_CURRICULUM) {
    for (const t of st.topics) {
      const anchors = extractTopicAnchors(t);
      anchorByKey.set(`${st.chapter}|||${t.topic}`, anchors);
    }
  }

  // --- Bước 5: Vá P1 — Upsert idempotent gói câu hỏi mới ---
  const curExtRes = await client.execute({
    sql: "SELECT id, external_key FROM questions WHERE subject_id = ? AND external_key IS NOT NULL",
    args: [subjectId],
  });
  const idByExtKey = new Map(curExtRes.rows.map((r) => [String(r.external_key), String(r.id)]));

  let inserted = 0;
  let updated = 0;
  const packStmts = [];
  for (const q of pack.questions) {
    const anchors = anchorByKey.get(`${q.chapter}|||${q.topic}`) || [];
    const defaultRef = anchors[0]
      ? [{ chapter: q.chapter, topic: q.topic, anchor: anchors[0].anchor, quote: anchors[0].label }]
      : [];
    const hintText = buildHintV3Json(q);
    const existingId = idByExtKey.get(q.external_key);

    if (existingId) {
      updated += 1;
      packStmts.push({
        sql: `UPDATE questions
              SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'done',
                  hint_updated_by = 'p1-remediation', chapter = ?, topic = ?, difficulty = ?,
                  source_tier = ?, q_type = ?, theory_refs = ?, question_role = 'representative',
                  concept_tag = ?
              WHERE id = ?`,
        args: [
          q.question,
          JSON.stringify(q.options),
          q.answer,
          hintText,
          q.chapter,
          q.topic,
          q.difficulty,
          q.source_tier,
          q.q_type,
          JSON.stringify(defaultRef),
          q.concept_tag || slugConcept(q.chapter, q.topic),
          existingId,
        ],
      });
    } else {
      inserted += 1;
      packStmts.push({
        sql: `INSERT INTO questions (
                id, subject_id, question, options, answer, hint_text, hint_status, hint_updated_by,
                chapter, topic, difficulty, source_tier, q_type, external_key, images, theory_refs,
                question_role, parent_question_id, concept_tag
              ) VALUES (?, ?, ?, ?, ?, ?, 'done', 'p1-remediation', ?, ?, ?, ?, ?, ?, '[]', ?, 'representative', NULL, ?)`,
        args: [
          crypto.randomUUID(),
          subjectId,
          q.question,
          JSON.stringify(q.options),
          q.answer,
          hintText,
          q.chapter,
          q.topic,
          q.difficulty,
          q.source_tier,
          q.q_type,
          q.external_key,
          JSON.stringify(defaultRef),
          q.concept_tag || slugConcept(q.chapter, q.topic),
        ],
      });
    }
  }
  for (let i = 0; i < packStmts.length; i += 35) {
    await client.batch(packStmts.slice(i, i + 35), "write");
  }
  console.log(`[P1] Đã upsert ${pack.questions.length} câu mới (insert=${inserted}, update=${updated}).`);

  // --- Bước 6: Gắn concept_tag & vá theory_refs cho câu khôi phục chưa có refs ---
  const afterCoreRes = await client.execute({
    sql: "SELECT id, chapter, topic, concept_tag, theory_refs FROM questions WHERE subject_id = ? AND source_tier != 'tier4'",
    args: [subjectId],
  });
  const tagStmts = [];
  for (const r of afterCoreRes.rows) {
    const ch = String(r.chapter || "");
    const tp = String(r.topic || "");
    const curTag = String(r.concept_tag || "").trim();
    const curRefs = String(r.theory_refs || "").trim();
    const needTag = !curTag;
    const needRefs = !curRefs || curRefs === "[]";
    if (!needTag && !needRefs) continue;

    const newTag = curTag || slugConcept(ch, tp);
    let newRefsStr = curRefs || "[]";
    if (needRefs) {
      const anchors = anchorByKey.get(`${ch}|||${tp}`) || [];
      if (anchors[0]) {
        newRefsStr = JSON.stringify([{ chapter: ch, topic: tp, anchor: anchors[0].anchor, quote: anchors[0].label }]);
      }
    }
    tagStmts.push({
      sql: "UPDATE questions SET concept_tag = ?, theory_refs = ? WHERE id = ?",
      args: [newTag, newRefsStr, String(r.id)],
    });
  }
  for (let i = 0; i < tagStmts.length; i += 50) {
    await client.batch(tagStmts.slice(i, i + 50), "write");
  }
  console.log(`[P1] Đã bổ sung concept_tag/theory_refs cho ${tagStmts.length} câu Core.`);

  // --- Bước 7: Vá P2 — Đồng bộ 37/37 chuyên đề lý thuyết lên bảng theory_overrides ---
  const nowIso = new Date().toISOString();
  const ovStmts = [];
  for (const st of MMT_CURRICULUM) {
    for (const t of st.topics) {
      const id = makeTheoryOverrideId(SUBJECT_NAME, st.chapter, t.topic);
      ovStmts.push({
        sql: `INSERT INTO theory_overrides (
                id, subject, chapter, topic, inherits_from, context_intro,
                core_principles, quick_formulas, exam_traps, updated_by, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'p0-p1-p2-sync', ?)
              ON CONFLICT(id) DO UPDATE SET
                inherits_from = excluded.inherits_from,
                context_intro = excluded.context_intro,
                core_principles = excluded.core_principles,
                quick_formulas = excluded.quick_formulas,
                exam_traps = excluded.exam_traps,
                updated_by = excluded.updated_by,
                updated_at = excluded.updated_at`,
        args: [
          id,
          SUBJECT_NAME,
          st.chapter,
          t.topic,
          t.inheritsFrom || "",
          t.contextIntro || "",
          JSON.stringify(t.corePrinciples || []),
          t.quickFormulas || "",
          JSON.stringify(t.examTraps || []),
          nowIso,
        ],
      });
    }
  }
  for (let i = 0; i < ovStmts.length; i += 20) {
    await client.batch(ovStmts.slice(i, i + 20), "write");
  }
  console.log(`[P2] Đã đồng bộ trọn vẹn ${ovStmts.length}/37 chuyên đề lý thuyết lên theory_overrides.`);

  // --- Xác minh tổng số sau khi áp dụng ---
  const verifyRes = await client.execute({
    sql: `SELECT chapter,
                 SUM(CASE WHEN source_tier != 'tier4' AND COALESCE(question_role, 'representative') = 'representative' THEN 1 ELSE 0 END) AS rep_core,
                 SUM(CASE WHEN source_tier = 'tier4' THEN 1 ELSE 0 END) AS t4
          FROM questions
          WHERE subject_id = ?
          GROUP BY chapter
          ORDER BY chapter`,
    args: [subjectId],
  });
  console.log("\n=== TRẠNG THÁI SAU VÁ P0 + P1 + P2 ===");
  for (const r of verifyRes.rows) {
    console.log(`- ${r.chapter}: repCore=${r.rep_core} | tier4=${r.t4}`);
  }
}

main().catch((err) => {
  console.error("LỖI ÁP DỤNG P0/P1/P2:", err);
  process.exit(1);
});
