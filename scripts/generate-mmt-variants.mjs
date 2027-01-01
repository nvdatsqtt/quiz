#!/usr/bin/env node
import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script CLI sinh sẵn ~720–800 câu hỏi biến thể lưu kho Turso DB cho môn Mạng Máy tính
 * thông qua Muse2API (X-Muse-Ephemeral: 1), kèm đối chiếu trực tiếp slide bài giảng UTF-8
 * (`slides_utf8.json`) và Giáo trình MMT.pdf.
 *
 * Chiến lược phân bổ:
 *   - Nhóm ưu tiên P0 / tính toán / hard / Header bit-byte / tình huống (~240–260 câu đại diện):
 *     sinh 2 biến thể mỗi câu (khác số liệu / khác trường Header / khác tình huống) => ~480–520 biến thể.
 *   - Nhóm câu đại diện cốt lõi còn lại (~240–280 câu, trải đều cả 5 chương):
 *     sinh 1 biến thể mỗi câu => ~240–280 biến thể.
 *   - Tổng mục tiêu: ~720–800 biến thể, qua Quality Gate chặt chẽ trước khi lưu.
 *
 * Cách dùng:
 *   node --env-file=.env.local scripts/generate-mmt-variants.mjs --stage --resume --concurrency=4
 *   node --env-file=.env.local scripts/generate-mmt-variants.mjs --apply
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

const WORK_DIR = path.resolve("backups/variants_mmt_20261229");
const STAGING_FILE = path.join(WORK_DIR, "staging.jsonl");
const SLIDES_CACHE = path.resolve("backups/audit_mmt_20261229/slides_utf8.json");
const BACKUP_DIR = path.resolve("backups");
const GEN_USER_ID = "quiz:variant_gen_mmt";

const P0_PRIORITY_REGEX =
  /(header|byte|bit|offset|flags?|rwnd|seq|ack|subnet|vlsm|cidr|\/2[0-9]|\/30|crc|syndrome|hamming|aloha|csma|stuffing|01111110|ipsec|esp|ah|dora|cookie|dns|ptr|aaaa|topology|mesh|bellman|dijkstra|rip|ospf|delay|throughput|padding|unicast|multicast|vlan|multipath|switch|arp|time_wait|rtt|rto|msl|arq|stop-and-wait|go-back-n|selective repeat)/i;

function ensureDir(d) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

function parseArgs(argv) {
  const opts = {
    stage: false,
    apply: false,
    resume: false,
    concurrency: 4,
    limit: 0,
    chapters: [],
  };
  for (const a of argv) {
    if (a === "--stage") opts.stage = true;
    else if (a === "--apply") opts.apply = true;
    else if (a === "--resume") opts.resume = true;
    else if (a.startsWith("--concurrency=")) {
      opts.concurrency = Math.max(1, Number(a.split("=")[1]) || 4);
    } else if (a.startsWith("--limit=")) {
      opts.limit = Math.max(0, Number(a.split("=")[1]) || 0);
    } else if (a.startsWith("--chapters=")) {
      opts.chapters = a
        .split("=")[1]
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 7);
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
  for (const t of tokA) if (tokB.has(t)) inter++;
  return inter / (tokA.size + tokB.size - inter);
}

/**
 * Đọc bản đồ staging từ file JSONL.
 * Chỉ giữ các bản ghi `ok === true` có ít nhất 1 biến thể hợp lệ làm trạng thái đã hoàn thành,
 * để khi chạy `--resume` sẽ tự động thử lại toàn bộ các câu từng lỗi.
 */
function readStagingMap({ onlyOk = false } = {}) {
  const map = new Map();
  if (!fs.existsSync(STAGING_FILE)) return map;
  for (const line of fs.readFileSync(STAGING_FILE, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    try {
      const obj = JSON.parse(t);
      if (!obj?.parent_id) continue;
      const pid = String(obj.parent_id);
      const isValidOk = obj.ok === true && Array.isArray(obj.variants) && obj.variants.length > 0;
      if (onlyOk && !isValidOk) continue;
      const prev = map.get(pid);
      const prevValid = prev?.ok === true && Array.isArray(prev.variants) && prev.variants.length > 0;
      if (isValidOk || !prevValid) {
        map.set(pid, obj);
      }
    } catch {
      // Bỏ qua dòng hỏng nếu bị ngắt đột ngột
    }
  }
  return map;
}

function appendStaging(records) {
  if (!records.length) return;
  fs.appendFileSync(STAGING_FILE, records.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8");
}

function getSlideContext(slidesData, chapter, topic) {
  if (!slidesData) return "";
  const slideKey =
    chapter.includes("Chủ đề 1") ? "ch01" :
    chapter.includes("Chủ đề 2") ? "ch02" :
    chapter.includes("Chủ đề 3") ? "ch03" :
    chapter.includes("Chủ đề 4") ? "ch04" :
    chapter.includes("Chủ đề 5") ? "ch05" : "";
  const list = slidesData[slideKey] || [];
  if (!list.length) return "";
  const terms = stripVietnameseAccents(topic).match(/[a-z0-9]{3,}/g) || [];
  const scored = list
    .map((s) => {
      const norm = stripVietnameseAccents(s.text);
      let sc = 0;
      for (const kw of terms) if (norm.includes(kw)) sc += 1;
      return { sc, s };
    })
    .filter((x) => x.sc > 0)
    .sort((a, b) => b.sc - a.sc)
    .slice(0, 3);
  return scored.map((x) => `[Slide ${x.s.slide}] ${x.s.text.slice(0, 450)}`).join("\n");
}

async function callMuseStream(messages, { temperature = 0.45, timeoutMs = 150000 } = {}) {
  const { primary, fallback } = resolveAiConfig(process.env);
  const provider = primary || fallback;
  if (!provider) throw new Error("Thiếu AI_BASE_URL / AI_API_KEY.");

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
      throw new Error(`Muse2API HTTP ${res.status}: ${errBody.slice(0, 200)}`);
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
        if (parsed && !parsed.done && parsed.content) full += parsed.content;
      }
    }
    if (buffer.trim()) {
      const parsed = parseSseLine(buffer);
      if (parsed && !parsed.done && parsed.content) full += parsed.content;
    }
    return full.trim();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Kiểm duyệt chất lượng tự động từng biến thể sinh ra trước khi chấp nhận vào staging.
 */
function validateVariantCandidate(cand, repQuestion, existingAccepted) {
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

  // Chống trùng đề bài với câu gốc và biến thể anh em (ngưỡng 0.85 để không loại nhầm câu đổi số/cờ ngắn)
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

/**
 * Chọn TOÀN BỘ 100% câu đại diện cốt lõi trong các chương mục tiêu (không cắt lát bỏ sót câu nào).
 * Mỗi chương xếp ưu tiên: calculation / hard -> khớp từ khóa P0 -> phần còn lại;
 * tối đa 50 câu ưu tiên đầu sinh 2 biến thể, toàn bộ câu đại diện còn lại sinh 1 biến thể.
 * Cuối cùng trộn xen kẽ xoay vòng (round-robin) giữa các chương để tiến độ phủ đều cả 4 chương.
 */
function selectVariantTargets(repQuestions, chaptersFilter = []) {
  const matchesChapter = (chapter) => {
    if (!chaptersFilter.length) return true;
    return chaptersFilter.some((n) => String(chapter || "").startsWith(`Chủ đề ${n}:`));
  };

  const priorityScore = (q) => {
    let sc = 0;
    if (q.q_type === "calculation") sc += 4;
    if (q.difficulty === "hard") sc += 3;
    if (P0_PRIORITY_REGEX.test(`${q.topic} ${stripHtmlPlain(q.question)}`)) sc += 2;
    return sc;
  };

  const byCh = new Map();
  for (const q of repQuestions) {
    if (!matchesChapter(q.chapter)) continue;
    if (!byCh.has(q.chapter)) byCh.set(q.chapter, []);
    byCh.get(q.chapter).push(q);
  }

  const perChapterQueues = [];
  for (const [, list] of [...byCh.entries()].sort((a, b) => a[0].localeCompare(b[0], "vi"))) {
    const sorted = [...list].sort(
      (a, b) =>
        priorityScore(b) - priorityScore(a) ||
        String(a.external_key || a.id).localeCompare(String(b.external_key || b.id))
    );
    const queue = sorted.map((q, idx) => ({
      q,
      count: idx < 50 && priorityScore(q) > 0 ? 2 : 1,
    }));
    perChapterQueues.push(queue);
  }

  // Trộn round-robin giữa các chương để mọi chương đều có biến thể ngay từ đầu
  const targets = [];
  let maxLen = 0;
  for (const qList of perChapterQueues) if (qList.length > maxLen) maxLen = qList.length;
  for (let i = 0; i < maxLen; i++) {
    for (const qList of perChapterQueues) {
      if (i < qList.length) targets.push(qList[i]);
    }
  }
  return targets;
}

async function runStage(client, subjectId, opts) {
  ensureDir(WORK_DIR);
  const doneMap = opts.resume ? readStagingMap({ onlyOk: true }) : new Map();
  if (!opts.resume && fs.existsSync(STAGING_FILE)) fs.unlinkSync(STAGING_FILE);

  const slidesData = fs.existsSync(SLIDES_CACHE)
    ? JSON.parse(fs.readFileSync(SLIDES_CACHE, "utf8"))
    : null;

  const qRes = await client.execute({
    sql: `SELECT id, external_key, question, options, answer, hint_text, chapter, topic,
                 difficulty, source_tier, q_type, concept_tag, theory_refs
          FROM ${await questionReadRelation(client)}
          WHERE subject_id = ?
            AND source_tier != 'tier4'
            AND COALESCE(question_role, 'representative') = 'representative'
          ORDER BY chapter, topic, external_key, id`,
    args: [subjectId],
  });

  // Loại trừ các câu đã có sẵn biến thể trong DB
  const existingVarRes = await client.execute({
    sql: `SELECT DISTINCT parent_question_id FROM ${await questionReadRelation(client)} WHERE subject_id = ? AND question_role = 'variant' AND parent_question_id IS NOT NULL`,
    args: [subjectId],
  });
  const hasVarInDb = new Set(existingVarRes.rows.map((r) => String(r.parent_question_id)));

  const allTargets = selectVariantTargets(qRes.rows, opts.chapters);
  const targets = allTargets.filter(
    (t) => !hasVarInDb.has(String(t.q.id)) && !doneMap.has(String(t.q.id))
  );
  const sliced = opts.limit > 0 ? targets.slice(0, opts.limit) : targets;
  const plannedTotal = sliced.reduce((a, t) => a + t.count, 0);
  console.log(
    `[Stage] Chương=${opts.chapters.length ? opts.chapters.join(",") : "tất cả"} | Tổng mục tiêu=${allTargets.length} | Cần chạy=${sliced.length} câu đại diện (mục tiêu ~${plannedTotal} biến thể mới, cache ok=${doneMap.size}, đã có trong DB=${hasVarInDb.size}).`
  );

  let finishedReps = 0;
  let okReps = 0;
  let failReps = 0;
  let savedVariantsCount = 0;

  await runWithConcurrency(sliced, opts.concurrency, async ({ q, count }) => {
    let optsArr = [];
    try { optsArr = JSON.parse(String(q.options || "[]")); } catch { optsArr = []; }
    const slideCtx = getSlideContext(slidesData, String(q.chapter), String(q.topic));
    const isCalc = q.q_type === "calculation";

    const system =
      "Bạn là Giảng viên ra đề môn Mạng Máy tính (Học viện Kỹ thuật Quân sự). " +
      "Hãy tạo các câu hỏi trắc nghiệm BIẾN THỂ ĐỘC LẬP để kiểm tra mức độ HIỂU THỰC CHẤT (chống học thuộc đáp án): " +
      (isCalc
        ? "đổi hoàn toàn số liệu đầu vào nhưng giữ nguyên bản chất công thức, tự kiểm chứng phép tính chính xác tuyệt đối."
        : "nếu câu gốc hỏi về cấu trúc Header/giao thức thì HỎI TRƯỜNG KHÁC, CỜ KHÁC hoặc vị trí bit/byte khác trong cùng chủ đề; nếu là nguyên lý thì đổi bối cảnh/tình huống khác hẳn.") +
      " Mỗi câu phải có ĐÚNG 4 phương án khác nhau hoàn toàn, độ dài cân bằng, kèm 4 giải thích ngắn option_hints. " +
      "CHỈ trả về DUY NHẤT 1 JSON object hợp lệ.";

    const baseUser = [
      `Chương: ${q.chapter} | Chuyên đề: ${q.topic} | Dạng: ${q.q_type}`,
      `Câu hỏi gốc:\n${stripHtmlPlain(q.question)}`,
      `Phương án gốc:\n${optsArr.map((o, i) => `${String.fromCharCode(65 + i)}. ${stripHtmlPlain(o)}`).join("\n")}`,
      `Đáp án đúng gốc: ${stripHtmlPlain(q.answer)}`,
      slideCtx ? `Slide bài giảng tham chiếu:\n${slideCtx}` : "",
      `Hãy sinh ĐÚNG ${count} câu biến thể KHÁC NHAU theo schema JSON:`,
      `{"variants": [{"question": "...", "options": ["...", "...", "...", "..."], "answerIndex": 0, "explanation": "...", "option_hints": ["...", "...", "...", "..."]}]}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const temperatures = [0.4, 0.55, 0.65];
    let accepted = [];
    for (let attempt = 0; attempt < 3 && accepted.length === 0; attempt++) {
      const retryNote =
        attempt === 0
          ? ""
          : "\n\nLƯU Ý THỬ LẠI: Hãy trả về JSON thuần hợp lệ, không viết chữ ngoài JSON, diễn đạt câu hỏi khác hẳn câu gốc, đủ 4 phương án khác nhau hoàn toàn và cân bằng mọi dấu $ KaTeX.";
      try {
        const raw = await callMuseStream(
          [
            { role: "system", content: system },
            { role: "user", content: baseUser + retryNote },
          ],
          { temperature: temperatures[attempt] || 0.6, timeoutMs: 150000 }
        );
        const parsed = safeExtractJson(raw);
        const list = Array.isArray(parsed?.variants)
          ? parsed.variants
          : Array.isArray(parsed)
          ? parsed
          : [];
        for (const cand of list) {
          const valid = validateVariantCandidate(cand, q.question, accepted);
          if (valid) accepted.push(valid);
          if (accepted.length >= count) break;
        }
      } catch {
        await sleep(1500 * (attempt + 1));
      }
    }

    const ok = accepted.length > 0;
    appendStaging([
      {
        parent_id: String(q.id),
        parent_key: String(q.external_key || ""),
        chapter: String(q.chapter || ""),
        topic: String(q.topic || ""),
        difficulty: String(q.difficulty || "medium"),
        source_tier: String(q.source_tier || "tier1"),
        q_type: String(q.q_type || "theory"),
        concept_tag: String(q.concept_tag || ""),
        theory_refs: String(q.theory_refs || "[]"),
        target_count: count,
        variants: accepted,
        ok,
      },
    ]);
    finishedReps++;
    if (ok) okReps++;
    else failReps++;
    savedVariantsCount += accepted.length;
    if (finishedReps % 15 === 0 || finishedReps === sliced.length) {
      console.log(
        `  [Stage | ${finishedReps}/${sliced.length}] ok=${okReps} fail=${failReps} | Biến thể hợp lệ: ${savedVariantsCount}`
      );
    }
    await sleep(250);
  });

  console.log(
    `[Stage] Hoàn tất! ok=${okReps}/${sliced.length}, fail=${failReps}, tổng biến thể hợp lệ mới: ${savedVariantsCount}`
  );
}

async function runApply(client, subjectId) {
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "generate-mmt-variants.mjs" });
  const staging = [...readStagingMap({ onlyOk: true }).values()];
  if (!staging.length) {
    console.log("[Apply] Không có biến thể hợp lệ nào trong staging.");
    return;
  }

  // Auto-Backup bắt buộc trước khi ghi Turso DB
  ensureDir(BACKUP_DIR);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `db_backup_variants_${stamp}.json`);
  const allQsRes = await client.execute({
    sql: `SELECT * FROM ${await questionReadRelation(client)} WHERE subject_id = ?`,
    args: [subjectId],
  });
  const backupPayload = JSON.stringify(
    {
      createdAt: new Date().toISOString(),
      reason: "Auto-Backup trước khi nạp bộ câu biến thể lưu kho MMT",
      questionsCount: allQsRes.rows.length,
      questions: allQsRes.rows,
    },
    null,
    2
  );
  fs.writeFileSync(backupFile, backupPayload, "utf8");
  const sha = crypto.createHash("sha256").update(backupPayload).digest("hex");
  fs.writeFileSync(`${backupFile}.sha256`, `${sha}  ${path.basename(backupFile)}\n`, "utf8");
  console.log(`[Backup] Đã sao lưu ${allQsRes.rows.length} câu hỏi -> ${backupFile}`);

  const existingExtRes = await client.execute({
    sql: `SELECT id, external_key FROM ${await questionReadRelation(client)} WHERE subject_id = ? AND external_key IS NOT NULL`,
    args: [subjectId],
  });
  const idByExt = new Map(existingExtRes.rows.map((r) => [String(r.external_key), String(r.id)]));

  const stmts = [];
  let inserted = 0;
  let updated = 0;

  for (const rec of staging) {
    const shortId = String(rec.parent_id).slice(0, 8);
    rec.variants.forEach((v, idx) => {
      const extKey = `mmt-var-20261229-${shortId}-v${idx + 1}`;
      const hintText = buildHintV3FromVariant(v);
      const ansText = v.options[v.answerIndex];
      const existingId = idByExt.get(extKey);

      if (existingId) {
        updated++;
        stmts.push({
          sql: `UPDATE questions
                SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'done',
                    hint_updated_by = 'muse-variant-batch', chapter = ?, topic = ?, difficulty = ?,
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
            existingId,
          ],
        });
      } else {
        inserted++;
        stmts.push({
          sql: `INSERT INTO questions (
                  id, subject_id, question, options, answer, hint_text, hint_status, hint_updated_by,
                  chapter, topic, difficulty, source_tier, q_type, external_key, images, theory_refs,
                  question_role, parent_question_id, concept_tag
                ) VALUES (?, ?, ?, ?, ?, ?, 'done', 'muse-variant-batch', ?, ?, ?, ?, ?, ?, '[]', ?, 'variant', ?, ?)`,
          args: [
            crypto.randomUUID(),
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
    });
  }

  for (let i = 0; i < stmts.length; i += 40) {
    await client.batch(stmts.slice(i, i + 40), "write");
  }
  console.log(`[Apply] Đã nạp ${stmts.length} câu biến thể (insert=${inserted}, update=${updated}).`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN;
  if (!url || !authToken) throw new Error("Thiếu cấu hình Turso DB.");
  const client = createClient({ url, authToken });
  const mmt = (await client.execute("SELECT id FROM subjects WHERE lower(name) LIKE '%mạng máy tính%' LIMIT 1")).rows[0];
  if (!mmt) throw new Error("Không tìm thấy môn Mạng Máy tính.");

  if (opts.stage) await runStage(client, String(mmt.id), opts);
  if (opts.apply) await runApply(client, String(mmt.id));
  if (!opts.stage && !opts.apply) {
    console.log("Cần truyền --stage và/hoặc --apply.");
  }
}

main().catch((err) => {
  console.error("LỖI SINH BIẾN THỂ:", err);
  process.exit(1);
});
