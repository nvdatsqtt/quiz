import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Script gọi AI API (OpenAI-compatible / Muse2API) sinh câu hỏi mở rộng (biến thể)
 * cho toàn bộ các câu đại diện mới tạo từ đợt kiểm định Chương 1–5
 * (`external_key LIKE 'mmt_ch%_audit_20261231_%'`).
 *
 * Đặc điểm an toàn:
 *   - Gắn `X-Muse-Ephemeral: 1` để cô lập từng request.
 *   - Bắt được cả lỗi nhúng trong HTTP 200 SSE (`parsed.error`) và luồng rỗng, kèm retry backoff.
 *   - Lưu staging checkpoint `backups/audit_20261231_variants_staging.jsonl` hỗ trợ `--resume`.
 *   - Khi `--apply`: Auto-Backup trước khi ghi, nạp biến thể VÀ tự động đồng bộ
 *     `question_theory_links` kế thừa từ câu đại diện cha để đảm bảo `UNLINKED = 0`.
 *
 * Cách dùng:
 *   node --env-file=.env.local scripts/generate-audit-variants.mjs --stage --resume --concurrency=3
 *   node --env-file=.env.local scripts/generate-audit-variants.mjs --apply
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";
import { parseSseLine, resolveAiConfig } from "../src/lib/aiClient.js";
import { buildHintV3FromVariant } from "../src/lib/questionGroupUtils.js";
import {
  checkKatexBalance,
  safeExtractJson,
  stripHtmlPlain,
  stripVietnameseAccents,
} from "../src/lib/auditMmtUtils.js";

const SUBJECT_NAME = "Mạng Máy tính";
const STAGING_FILE = path.resolve("backups/audit_20261231_variants_staging.jsonl");
const BACKUP_DIR = path.resolve("backups");
const GEN_USER_ID = "quiz:audit_var_gen";

function parseArgs(argv) {
  const opts = { stage: false, apply: false, resume: false, concurrency: 3 };
  for (const a of argv) {
    if (a === "--stage") opts.stage = true;
    else if (a === "--apply") opts.apply = true;
    else if (a === "--resume") opts.resume = true;
    else if (a.startsWith("--concurrency=")) {
      opts.concurrency = Math.max(1, Number(a.split("=")[1]) || 3);
    }
  }
  return opts;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function jaccardSim(aStr, bStr) {
  const tokA = new Set(stripVietnameseAccents(stripHtmlPlain(aStr)).match(/[a-z0-9]{2,}/g) || []);
  const tokB = new Set(stripVietnameseAccents(stripHtmlPlain(bStr)).match(/[a-z0-9]{2,}/g) || []);
  if (tokA.size === 0 || tokB.size === 0) return 0;
  let inter = 0;
  for (const t of tokA) if (tokB.has(t)) inter += 1;
  return inter / (tokA.size + tokB.size - inter);
}

function readStagingMap() {
  const map = new Map();
  if (!fs.existsSync(STAGING_FILE)) return map;
  for (const line of fs.readFileSync(STAGING_FILE, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    try {
      const obj = JSON.parse(t);
      if (obj?.parent_id && obj.ok === true && Array.isArray(obj.variants) && obj.variants.length > 0) {
        map.set(String(obj.parent_id), obj);
      }
    } catch {
      // Bỏ qua dòng hỏng nếu bị ngắt đột ngột
    }
  }
  return map;
}

function appendStaging(record) {
  fs.mkdirSync(path.dirname(STAGING_FILE), { recursive: true });
  fs.appendFileSync(STAGING_FILE, `${JSON.stringify(record)}\n`, "utf8");
}

async function callAiStream(messages, { temperature = 0.45, timeoutMs = 150000 } = {}) {
  const { primary, fallback } = resolveAiConfig(process.env);
  const providers = [primary, fallback].filter(Boolean);
  if (!providers.length) throw new Error("Thiếu AI_BASE_URL / AI_API_KEY trong môi trường.");

  let lastErr = null;
  for (const provider of providers) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${provider.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.apiKey}`,
          "X-User-Id": GEN_USER_ID,
          "X-Muse-Ephemeral": "1",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: provider.model,
          messages,
          stream: true,
          temperature,
          user: GEN_USER_ID,
        }),
      });
      if (!res.ok || !res.body) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || "";
        for (const line of lines) {
          const parsed = parseSseLine(line);
          if (!parsed) continue;
          if (parsed.error) throw new Error(`SSE error: ${parsed.error}`);
          if (!parsed.done && parsed.content) full += parsed.content;
        }
      }
      if (buffer.trim()) {
        const parsed = parseSseLine(buffer);
        if (parsed?.error) throw new Error(`SSE error: ${parsed.error}`);
        if (parsed && !parsed.done && parsed.content) full += parsed.content;
      }
      if (!full.trim()) throw new Error("Upstream trả luồng SSE rỗng (0 ký tự).");
      return full.trim();
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error("Không gọi được AI API.");
}

function validateCandidate(cand, repQuestion, existingAccepted) {
  if (!cand || typeof cand !== "object") return null;
  const question = String(cand.question || "").trim();
  const explanation = String(cand.explanation || "").trim();
  const options = Array.isArray(cand.options) ? cand.options.map((o) => String(o ?? "").trim()) : [];
  const answerIndex = Number(cand.answerIndex);
  const optionHints = Array.isArray(cand.option_hints)
    ? cand.option_hints.slice(0, 4).map((h) => String(h ?? "").trim())
    : [];

  if (question.length < 18 || explanation.length < 15) return null;
  if (options.length !== 4 || options.some((o) => !o)) return null;
  const normOpts = options.map((o) => stripHtmlPlain(o).toLowerCase());
  if (new Set(normOpts).size !== 4) return null;
  if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return null;
  if (!checkKatexBalance(question).ok) return null;
  if (!checkKatexBalance(explanation).ok) return null;
  if (options.some((o) => !checkKatexBalance(o).ok)) return null;
  if (optionHints.some((h) => h && !checkKatexBalance(h).ok)) return null;

  const normPlain = (s) => stripHtmlPlain(s).toLowerCase().replace(/\s+/g, " ").trim();
  const candNorm = normPlain(question);
  if (candNorm === normPlain(repQuestion)) return null;
  if (jaccardSim(question, repQuestion) >= 0.85) return null;
  for (const prev of existingAccepted) {
    if (candNorm === normPlain(prev.question)) return null;
    if (jaccardSim(question, prev.question) >= 0.85) return null;
  }
  return { question, options, answerIndex, explanation, optionHints };
}

async function runWithConcurrency(items, concurrency, fn) {
  let i = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
}

async function runStage(client, subjectId, opts) {
  const doneMap = opts.resume ? readStagingMap() : new Map();
  if (!opts.resume && fs.existsSync(STAGING_FILE)) fs.unlinkSync(STAGING_FILE);

  const qRes = await client.execute({
    sql: `SELECT id, external_key, question, options, answer, chapter, topic,
                 difficulty, source_tier, q_type, concept_tag, theory_refs
          FROM ${await questionReadRelation(client)}
          WHERE subject_id = ?
            AND external_key LIKE 'mmt_ch%_audit_20261231_%'
            AND COALESCE(question_role, 'representative') = 'representative'
          ORDER BY external_key`,
    args: [subjectId],
  });

  const existingVarRes = await client.execute({
    sql: `SELECT DISTINCT parent_question_id
          FROM ${await questionReadRelation(client)}
          WHERE subject_id = ? AND question_role = 'variant' AND parent_question_id IS NOT NULL`,
    args: [subjectId],
  });
  const hasVarInDb = new Set(existingVarRes.rows.map((r) => String(r.parent_question_id)));

  const targets = (qRes.rows || [])
    .filter((q) => !hasVarInDb.has(String(q.id)) && !doneMap.has(String(q.id)))
    .map((q) => ({
      q,
      count: q.q_type === "calculation" || q.difficulty === "hard" ? 2 : 1,
    }));

  const plannedVariants = targets.reduce((acc, t) => acc + t.count, 0);
  console.log(
    `[Stage] Tổng câu đại diện mới=${qRes.rows.length} | Cần sinh=${targets.length} câu (~${plannedVariants} biến thể) | cache_ok=${doneMap.size} | đã có biến thể DB=${hasVarInDb.size}.`
  );

  let finished = 0;
  let okCount = 0;
  let failCount = 0;
  let totalVars = 0;

  await runWithConcurrency(targets, opts.concurrency, async ({ q, count }) => {
    let optsArr = [];
    try {
      optsArr = JSON.parse(String(q.options || "[]"));
    } catch {
      optsArr = [];
    }
    const isCalc = q.q_type === "calculation";
    const system =
      "Bạn là Giảng viên ra đề môn Mạng Máy tính. Hãy tạo câu hỏi trắc nghiệm BIẾN THỂ ĐỘC LẬP kiểm tra mức độ HIỂU BẢN CHẤT (chống học thuộc): " +
      (isCalc
        ? "đổi hoàn toàn số liệu đầu vào nhưng giữ nguyên bản chất công thức, tự kiểm chứng phép tính chính xác tuyệt đối."
        : "đổi tình huống/bối cảnh thực tế hoặc hỏi góc nhìn ngược lại trong cùng nguyên lý.") +
      " Mỗi câu phải có ĐÚNG 4 phương án khác nhau hoàn toàn, độ dài cân bằng, kèm 4 giải thích ngắn option_hints. CHỈ trả về DUY NHẤT 1 JSON object hợp lệ.";

    const userPrompt = [
      `Chương: ${q.chapter} | Chuyên đề: ${q.topic} | Dạng: ${q.q_type} | Độ khó: ${q.difficulty}`,
      `Câu hỏi gốc:\n${stripHtmlPlain(q.question)}`,
      `Phương án gốc:\n${optsArr.map((o, i) => `${String.fromCharCode(65 + i)}. ${stripHtmlPlain(o)}`).join("\n")}`,
      `Đáp án đúng gốc: ${stripHtmlPlain(q.answer)}`,
      `Hãy sinh ĐÚNG ${count} câu biến thể KHÁC NHAU theo schema JSON:`,
      `{"variants": [{"question": "...", "options": ["...", "...", "...", "..."], "answerIndex": 0, "explanation": "...", "option_hints": ["...", "...", "...", "..."]}]}`,
    ].join("\n\n");

    let accepted = [];
    const temps = [0.4, 0.55, 0.65, 0.7];
    for (let attempt = 0; attempt < 4 && accepted.length === 0; attempt += 1) {
      try {
        const raw = await callAiStream(
          [
            { role: "system", content: system },
            {
              role: "user",
              content:
                userPrompt +
                (attempt > 0
                  ? "\n\nLƯU Ý: Chỉ trả JSON thuần hợp lệ, không chữ thừa, cân bằng mọi dấu $ KaTeX."
                  : ""),
            },
          ],
          { temperature: temps[attempt] }
        );
        const parsed = safeExtractJson(raw);
        const list = Array.isArray(parsed?.variants) ? parsed.variants : [];
        const localAcc = [];
        for (const cand of list) {
          const valid = validateCandidate(cand, String(q.question), localAcc);
          if (valid) localAcc.push(valid);
        }
        if (localAcc.length > 0) accepted = localAcc.slice(0, count);
      } catch (err) {
        if (attempt === 3) {
          console.error(`[FAIL] ${q.external_key}: ${err?.message || err}`);
        } else {
          await sleep(1500 * (attempt + 1));
        }
      }
    }

    finished += 1;
    if (accepted.length > 0) {
      okCount += 1;
      totalVars += accepted.length;
      appendStaging({
        ok: true,
        parent_id: String(q.id),
        external_key: String(q.external_key),
        chapter: String(q.chapter),
        topic: String(q.topic),
        difficulty: String(q.difficulty || "medium"),
        source_tier: String(q.source_tier || "tier1"),
        q_type: String(q.q_type || "theory"),
        concept_tag: String(q.concept_tag || ""),
        theory_refs: String(q.theory_refs || "[]"),
        variants: accepted,
      });
    } else {
      failCount += 1;
    }

    if (finished % 5 === 0 || finished === targets.length) {
      console.log(
        `[Tiến độ] ${finished}/${targets.length} | ok=${okCount} | fail=${failCount} | biến thể=${totalVars}`
      );
    }
  });
}

async function runApply(client, subjectId) {
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "generate-audit-variants.mjs" });
  const stagingMap = readStagingMap();
  const staging = [...stagingMap.values()];
  if (!staging.length) {
    console.log("[Apply] Không có biến thể nào trong staging để nạp.");
    return;
  }

  // Auto-Backup trước khi ghi
  const allQsRes = await client.execute({
    sql: `SELECT * FROM ${await questionReadRelation(client)} WHERE subject_id = ?`,
    args: [subjectId],
  });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const backupFile = path.join(BACKUP_DIR, `db_backup_audit_variants_${stamp}.json`);
  fs.writeFileSync(
    backupFile,
    JSON.stringify({ createdAt: new Date().toISOString(), count: allQsRes.rows.length, questions: allQsRes.rows }, null, 2),
    "utf8"
  );
  console.log(`[Backup] Đã sao lưu ${allQsRes.rows.length} câu -> ${backupFile}`);

  // Lấy bản đồ liên kết `question_theory_links` của các câu đại diện cha
  const parentIds = staging.map((s) => s.parent_id);
  const parentLinksMap = new Map();
  for (let i = 0; i < parentIds.length; i += 40) {
    const chunk = parentIds.slice(i, i + 40);
    const res = await client.execute({
      sql: `SELECT question_id, block_id FROM question_theory_links WHERE question_id IN (${chunk.map(() => "?").join(",")})`,
      args: chunk,
    });
    for (const row of res.rows || []) {
      const qid = String(row.question_id);
      if (!parentLinksMap.has(qid)) parentLinksMap.set(qid, []);
      parentLinksMap.get(qid).push(String(row.block_id));
    }
  }

  const existingExtRes = await client.execute({
    sql: `SELECT id, external_key FROM ${await questionReadRelation(client)} WHERE subject_id = ? AND external_key LIKE 'mmt_audit_var_%'`,
    args: [subjectId],
  });
  const idByExt = new Map(existingExtRes.rows.map((r) => [String(r.external_key), String(r.id)]));

  let inserted = 0;
  let updated = 0;
  let linksInserted = 0;

  for (const rec of staging) {
    const blockIds = parentLinksMap.get(rec.parent_id) || [];
    for (let idx = 0; idx < rec.variants.length; idx += 1) {
      const v = rec.variants[idx];
      const extKey = `mmt_audit_var_${rec.external_key}_v${idx + 1}`;
      const hintText = buildHintV3FromVariant(v);
      const ansText = v.options[v.answerIndex];
      let targetId = idByExt.get(extKey);

      if (targetId) {
        updated += 1;
        await client.execute({
          sql: `UPDATE questions
                SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'done',
                    hint_updated_by = 'muse-audit-variant', chapter = ?, topic = ?, difficulty = ?,
                    source_tier = ?, q_type = ?, theory_refs = ?, question_role = 'variant',
                    parent_question_id = ?, concept_tag = ?
                WHERE id = ?`,
          args: [
            v.question,
            JSON.stringify(v.options),
            ansText,
            hintText,
            rec.chapter,
            rec.topic,
            rec.difficulty,
            rec.source_tier,
            rec.q_type,
            rec.theory_refs || "[]",
            rec.parent_id,
            rec.concept_tag || "",
            targetId,
          ],
        });
      } else {
        targetId = crypto.randomUUID();
        inserted += 1;
        await client.execute({
          sql: `INSERT INTO questions (
                  id, subject_id, question, options, answer, hint_text, hint_status, hint_updated_by,
                  chapter, topic, difficulty, source_tier, q_type, external_key, images, theory_refs,
                  question_role, parent_question_id, concept_tag
                ) VALUES (?, ?, ?, ?, ?, ?, 'done', 'muse-audit-variant', ?, ?, ?, ?, ?, ?, '[]', ?, 'variant', ?, ?)`,
          args: [
            targetId,
            subjectId,
            v.question,
            JSON.stringify(v.options),
            ansText,
            hintText,
            rec.chapter,
            rec.topic,
            rec.difficulty,
            rec.source_tier,
            rec.q_type,
            extKey,
            rec.theory_refs || "[]",
            rec.parent_id,
            rec.concept_tag || "",
          ],
        });
      }

      for (const bid of blockIds) {
        await client.execute({
          sql: "INSERT OR IGNORE INTO question_theory_links (question_id, block_id) VALUES (?, ?)",
          args: [targetId, bid],
        });
        linksInserted += 1;
      }
    }
  }

  console.log(
    `[Apply] Hoàn tất nạp biến thể: insert=${inserted}, update=${updated}, linksSynced=${linksInserted}.`
  );
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) throw new Error("Thiếu cấu hình Turso DB.");

  const client = createClient({ url, authToken });
  const subj = (await client.execute({ sql: "SELECT id FROM subjects WHERE LOWER(name) = LOWER(?)", args: [SUBJECT_NAME] })).rows[0];
  if (!subj) throw new Error(`Không tìm thấy môn ${SUBJECT_NAME}`);

  if (opts.stage) await runStage(client, String(subj.id), opts);
  if (opts.apply) await runApply(client, String(subj.id));
  if (!opts.stage && !opts.apply) console.log("Cần truyền --stage và/hoặc --apply.");
}

main().catch((err) => {
  console.error("[generate-audit-variants Error]:", err);
  process.exit(1);
});
