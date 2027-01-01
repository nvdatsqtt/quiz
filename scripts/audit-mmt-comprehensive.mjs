#!/usr/bin/env node
import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Script CLI kiểm toán toàn diện 4 tầng (Read-Only trên Turso DB) cho kho kiến thức
 * Mạng Máy tính (Ngân hàng câu hỏi + Module Lý thuyết 5 Chương · 35 Chuyên đề)
 * dựa trên Transcript GV (29/12/2026), Thống kê mục ôn tập.md, 54 câu chuẩn - Layer 2.md
 * và Giáo trình MMT.pdf (HVKTQS 2022) qua Muse2API (X-Muse-Ephemeral: 1).
 *
 * Cách dùng:
 *   node --env-file=.env.local scripts/audit-mmt-comprehensive.mjs --phase=deterministic
 *   node --env-file=.env.local scripts/audit-mmt-comprehensive.mjs --phase=theory --resume --concurrency=3
 *   node --env-file=.env.local scripts/audit-mmt-comprehensive.mjs --phase=coverage --resume --concurrency=3
 *   node --env-file=.env.local scripts/audit-mmt-comprehensive.mjs --phase=questions --resume --concurrency=3 --batch-size=6
 *   node --env-file=.env.local scripts/audit-mmt-comprehensive.mjs --phase=doublecheck --resume --concurrency=2
 *   node --env-file=.env.local scripts/audit-mmt-comprehensive.mjs --phase=report
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createClient } from "@libsql/client";
import { parseSseLine, resolveAiConfig } from "../src/lib/aiClient.js";
import { applyTheoryOverrides } from "../src/lib/theorySync.js";
import { MMT_CURRICULUM } from "../src/data/mmt-curriculum/index.js";
import {
  MMT_CHAPTER_NAMES,
  STAGE_TO_PDF_CHAPTERS,
  TEACHER_KNOWLEDGE_UNITS,
  auditQuestionStructural,
  auditTheorySync,
  buildChapterCoverageMessages,
  buildLayer2ChecklistMessages,
  buildQuestionVerifyBatchMessages,
  buildSingleQuestionDeepVerifyMessages,
  buildTheoryAuditMessages,
  buildValidAnchorsMap,
  detectFalseDemotedTier4,
  extractPdfSectionsByChapter,
  findRelevantPdfExcerpts,
  parseLayer2Checklist,
  safeExtractJson,
  stripHtmlPlain,
  stripVietnameseAccents,
  summarizeTopicTheory,
} from "../src/lib/auditMmtUtils.js";

const AUDIT_DIR = path.resolve("backups/audit_mmt_20261229");
const PDF_PATH = path.resolve("docs/bai_giang/MMT.pdf");
const PDF_TEXT_CACHE = path.join(AUDIT_DIR, "mmt_pdf_text.txt");
const DB_SNAPSHOT_FILE = path.join(AUDIT_DIR, "db_snapshot.json");
const PHASE1_FILE = path.join(AUDIT_DIR, "phase1_deterministic.json");
const PHASE2_FILE = path.join(AUDIT_DIR, "phase2_theory.jsonl");
const PHASE3_L2_FILE = path.join(AUDIT_DIR, "phase3_layer2.jsonl");
const PHASE3_CH_FILE = path.join(AUDIT_DIR, "phase3_chapters.jsonl");
const PHASE4_FILE = path.join(AUDIT_DIR, "phase4_questions.jsonl");
const PHASE4B_FILE = path.join(AUDIT_DIR, "phase4b_doublecheck.jsonl");
const REPORT_JSON_FILE = path.join(AUDIT_DIR, "audit_report.json");
const REPORT_HTML_FILE = path.resolve("docs/QuizApp-Guide/mmt_knowledge_audit_20261229.html");

const LAYER2_MD_PATH = path.resolve("docs/54 câu chuẩn - Layer 2.md");
const AUDIT_USER_ID = "quiz:audit_mmt_20261229";

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function parseArgs(argv) {
  const opts = {
    phase: "all",
    resume: false,
    concurrency: 3,
    batchSize: 6,
    limit: 0,
  };
  for (const arg of argv) {
    if (arg === "--resume") opts.resume = true;
    else if (arg.startsWith("--phase=")) opts.phase = arg.split("=")[1].trim().toLowerCase();
    else if (arg.startsWith("--concurrency=")) opts.concurrency = Math.max(1, Number(arg.split("=")[1]) || 3);
    else if (arg.startsWith("--batch-size=")) opts.batchSize = Math.max(1, Number(arg.split("=")[1]) || 6);
    else if (arg.startsWith("--limit=")) opts.limit = Math.max(0, Number(arg.split("=")[1]) || 0);
  }
  return opts;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readJsonlMap(filePath, keyField = "id") {
  const map = new Map();
  if (!fs.existsSync(filePath)) return map;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const obj = JSON.parse(trimmed);
      const k = obj?.[keyField];
      if (k !== undefined && k !== null && String(k) !== "") {
        map.set(String(k), obj);
      }
    } catch {
      // Bỏ qua dòng bị cắt ngang nếu lần chạy trước bị ngắt
    }
  }
  return map;
}

function appendJsonl(filePath, records) {
  if (!records || records.length === 0) return;
  const chunk = records.map((r) => JSON.stringify(r)).join("\n") + "\n";
  fs.appendFileSync(filePath, chunk, "utf8");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Chạy mảng công việc async với giới hạn đồng thời `concurrency`.
 */
async function runWithConcurrency(items, concurrency, worker) {
  let nextIdx = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

/**
 * Gọi Muse2API dạng SSE streaming, bắt buộc gửi `X-Muse-Ephemeral: 1`
 * để không tích tụ cửa sổ chat rác trên Muse.
 */
async function callMuseStream(messages, { temperature = 0.15, timeoutMs = 120000 } = {}) {
  const { primary, fallback } = resolveAiConfig(process.env);
  const provider = primary || fallback;
  if (!provider) {
    throw new Error("Thiếu AI_BASE_URL hoặc AI_API_KEY trong .env.local");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${provider.apiKey}`,
        "X-User-Id": AUDIT_USER_ID,
        "X-Muse-Ephemeral": "1",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: provider.model,
        messages,
        stream: true,
        temperature,
        user: AUDIT_USER_ID,
      }),
    });

    if (!res.ok || !res.body) {
      const bodyErr = await res.text().catch(() => "");
      throw new Error(`Muse2API HTTP ${res.status}: ${bodyErr.slice(0, 240)}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      for (const line of lines) {
        const parsed = parseSseLine(line);
        if (parsed && !parsed.done && parsed.content) {
          fullText += parsed.content;
        }
      }
    }
    if (buffer.trim()) {
      const parsed = parseSseLine(buffer);
      if (parsed && !parsed.done && parsed.content) {
        fullText += parsed.content;
      }
    }
    return fullText.trim();
  } finally {
    clearTimeout(timer);
  }
}

async function callMuseJsonWithRetry(messages, validator, { retries = 2, temperature = 0.15, tag = "" } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const raw = await callMuseStream(messages, { temperature });
      const parsed = safeExtractJson(raw);
      if (parsed && (!validator || validator(parsed))) {
        return { ok: true, data: parsed, raw };
      }
      lastErr = new Error(`JSON không hợp lệ hoặc thiếu trường (${tag}, attempt=${attempt + 1})`);
    } catch (err) {
      lastErr = err;
    }
    if (attempt < retries) {
      await sleep(900 * (attempt + 1));
    }
  }
  return { ok: false, error: lastErr?.message || "Unknown error" };
}

/**
 * Pha 0: Trích xuất cache text MMT.pdf và snapshot READ-ONLY từ Turso DB.
 */
async function ensureGroundTruth(forceRefreshSnapshot = false) {
  ensureDir(AUDIT_DIR);

  if (!fs.existsSync(PDF_TEXT_CACHE)) {
    console.log("[Pha 0] Trích xuất văn bản từ docs/bai_giang/MMT.pdf bằng pdftotext...");
    execFileSync("pdftotext", [PDF_PATH, PDF_TEXT_CACHE], { stdio: "inherit" });
  }
  const fullPdfText = fs.readFileSync(PDF_TEXT_CACHE, "utf8");
  const pdfChapters = extractPdfSectionsByChapter(fullPdfText);

  let snapshot = null;
  if (!forceRefreshSnapshot && fs.existsSync(DB_SNAPSHOT_FILE)) {
    snapshot = JSON.parse(fs.readFileSync(DB_SNAPSHOT_FILE, "utf8"));
  } else {
    console.log("[Pha 0] Chụp snapshot READ-ONLY từ Turso DB (questions + theory_overrides)...");
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN;
    if (!url || !authToken) {
      throw new Error("Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN.");
    }
    const client = createClient({ url, authToken });
    const subjRes = await client.execute("SELECT id, name, is_hidden FROM subjects");
    const mmt = subjRes.rows.find((r) => /mạng máy tính|mang may tinh/i.test(String(r.name)));
    if (!mmt) throw new Error("Không tìm thấy môn Mạng Máy tính.");

    const qRes = await client.execute({
      sql: `SELECT id, external_key, question, options, answer, hint_text, hint_status, hint_updated_by,
                   chapter, topic, difficulty, source_tier, q_type, theory_refs
            FROM ${await questionReadRelation(client)}
            WHERE subject_id = ?
            ORDER BY chapter, topic, external_key, id`,
      args: [mmt.id],
    });
    const ovRes = await client.execute({
      sql: `SELECT id, subject, chapter, topic, inherits_from, context_intro, core_principles, quick_formulas, exam_traps, updated_by, updated_at
            FROM theory_overrides
            ORDER BY chapter, topic`,
    });

    snapshot = {
      capturedAt: new Date().toISOString(),
      subject: { id: String(mmt.id), name: String(mmt.name) },
      questions: qRes.rows.map((r) => {
        let parsedOptions = [];
        try { parsedOptions = JSON.parse(String(r.options || "[]")); } catch { parsedOptions = []; }
        return {
          id: String(r.id),
          external_key: r.external_key ? String(r.external_key) : "",
          question: String(r.question || ""),
          options: String(r.options || "[]"),
          parsedOptions: Array.isArray(parsedOptions) ? parsedOptions.map((o) => String(o ?? "")) : [],
          answer: String(r.answer || ""),
          hint_text: String(r.hint_text || ""),
          hint_status: String(r.hint_status || ""),
          hint_updated_by: String(r.hint_updated_by || ""),
          chapter: String(r.chapter || ""),
          topic: String(r.topic || ""),
          difficulty: String(r.difficulty || ""),
          source_tier: String(r.source_tier || ""),
          q_type: String(r.q_type || ""),
          theory_refs: String(r.theory_refs || "[]"),
        };
      }),
      theoryOverrides: ovRes.rows.map((r) => ({
        id: String(r.id),
        subject: String(r.subject || ""),
        chapter: String(r.chapter || ""),
        topic: String(r.topic || ""),
        inherits_from: r.inherits_from ? String(r.inherits_from) : "",
        context_intro: r.context_intro ? String(r.context_intro) : "",
        core_principles: r.core_principles ? String(r.core_principles) : "[]",
        quick_formulas: r.quick_formulas ? String(r.quick_formulas) : "",
        exam_traps: r.exam_traps ? String(r.exam_traps) : "[]",
        updated_by: String(r.updated_by || ""),
        updated_at: String(r.updated_at || ""),
      })),
    };
    fs.writeFileSync(DB_SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2), "utf8");
  }

  const mergedCurriculum = applyTheoryOverrides(MMT_CURRICULUM, snapshot.theoryOverrides);
  const layer2Items = parseLayer2Checklist(fs.readFileSync(LAYER2_MD_PATH, "utf8"));
  return { pdfChapters, snapshot, mergedCurriculum, layer2Items };
}

function getPdfTextForStage(pdfChapters, stage) {
  const chNums = STAGE_TO_PDF_CHAPTERS[stage] || [];
  return chNums.map((n) => pdfChapters[n] || "").join("\n\n");
}

function getStageByChapter(chapterName) {
  for (let s = 1; s <= 5; s++) {
    if (MMT_CHAPTER_NAMES[s] === chapterName) return s;
  }
  return 0;
}

/**
 * Pha 1: Kiểm toán định lượng (0% ảo giác, chạy nhanh không gọi AI).
 */
async function runPhase1(ctx) {
  console.log("[Pha 1] Đang chạy kiểm toán định lượng trên toàn bộ 926 câu & Lý thuyết...");
  const { snapshot, mergedCurriculum, layer2Items } = ctx;
  const allQuestions = snapshot.questions;
  const coreQuestions = allQuestions.filter((q) => q.source_tier !== "tier4");
  const tier4Questions = allQuestions.filter((q) => q.source_tier === "tier4");

  const validAnchorsMap = buildValidAnchorsMap(mergedCurriculum);
  const structuralResults = coreQuestions.map((q) => auditQuestionStructural(q, validAnchorsMap));

  const issueCounts = {};
  let longestCount = 0;
  for (const r of structuralResults) {
    if (r.answerIsLongest) longestCount++;
    for (const iss of r.issues) {
      issueCounts[iss] = (issueCounts[iss] || 0) + 1;
    }
  }

  // Phát hiện trùng lặp gần giống (Jaccard token trên đề bài Core)
  const nearDuplicates = [];
  const tokenSets = coreQuestions.map((q) => {
    const toks = stripVietnameseAccents(stripHtmlPlain(q.question)).match(/[a-z0-9]{2,}/g) || [];
    return new Set(toks);
  });
  for (let i = 0; i < coreQuestions.length; i++) {
    if (tokenSets[i].size < 5) continue;
    for (let j = i + 1; j < coreQuestions.length; j++) {
      if (coreQuestions[i].chapter !== coreQuestions[j].chapter) continue;
      const a = tokenSets[i];
      const b = tokenSets[j];
      let inter = 0;
      for (const tok of a) if (b.has(tok)) inter++;
      const union = a.size + b.size - inter;
      const sim = union > 0 ? inter / union : 0;
      if (sim >= 0.85) {
        nearDuplicates.push({
          sim: Number(sim.toFixed(3)),
          chapter: coreQuestions[i].chapter,
          q1: { id: coreQuestions[i].id, key: coreQuestions[i].external_key, q: stripHtmlPlain(coreQuestions[i].question).slice(0, 120) },
          q2: { id: coreQuestions[j].id, key: coreQuestions[j].external_key, q: stripHtmlPlain(coreQuestions[j].question).slice(0, 120) },
        });
      }
    }
  }

  // Phân bố 5 chương
  const chapterStats = [];
  for (let s = 1; s <= 5; s++) {
    const chName = MMT_CHAPTER_NAMES[s];
    const qsCore = coreQuestions.filter((q) => q.chapter === chName);
    const qsT4 = tier4Questions.filter((q) => q.chapter === chName);
    const diff = { easy: 0, medium: 0, hard: 0 };
    const qTypes = {};
    const topics = {};
    for (const q of qsCore) {
      if (diff[q.difficulty] !== undefined) diff[q.difficulty]++;
      qTypes[q.q_type || "unknown"] = (qTypes[q.q_type || "unknown"] || 0) + 1;
      topics[q.topic] = (topics[q.topic] || 0) + 1;
    }
    const longestInCh = structuralResults.filter((r) => r.chapter === chName && r.answerIsLongest).length;
    chapterStats.push({
      stage: s,
      chapter: chName,
      coreCount: qsCore.length,
      tier4Count: qsT4.length,
      difficulty: diff,
      qTypes,
      longestAnswerPct: qsCore.length ? Number(((longestInCh / qsCore.length) * 100).toFixed(1)) : 0,
      topics,
    });
  }

  // Thống kê đồng bộ lý thuyết static vs theory_overrides
  const theorySync = auditTheorySync(MMT_CURRICULUM, snapshot.theoryOverrides);

  // Phát hiện các câu tier4 có nguy cơ bị hạ nhầm khỏi Core
  const falseDemoted = detectFalseDemotedTier4(tier4Questions);

  // Kiểm kê nhanh KU theo từ khóa (preliminary deterministic hit count)
  const kuDeterministic = TEACHER_KNOWLEDGE_UNITS.map((ku) => {
    const kws = ku.keywords.map((k) => stripVietnameseAccents(k));
    const hits = coreQuestions.filter((q) => {
      if (q.chapter !== ku.chapter) return false;
      const hay = stripVietnameseAccents(`${q.topic} ${stripHtmlPlain(q.question)} ${stripHtmlPlain(q.answer)}`);
      return kws.some((kw) => hay.includes(kw));
    });
    const t4Hits = tier4Questions.filter((q) => {
      if (q.chapter !== ku.chapter) return false;
      const hay = stripVietnameseAccents(`${q.topic} ${stripHtmlPlain(q.question)} ${stripHtmlPlain(q.answer)}`);
      return kws.some((kw) => hay.includes(kw));
    });
    return {
      ...ku,
      coreHits: hits.length,
      tier4Hits: t4Hits.length,
    };
  });

  const phase1 = {
    capturedAt: snapshot.capturedAt,
    totals: {
      allQuestions: allQuestions.length,
      coreQuestions: coreQuestions.length,
      tier4Questions: tier4Questions.length,
      layer2ChecklistCount: layer2Items.length,
      knowledgeUnitsCount: TEACHER_KNOWLEDGE_UNITS.length,
      staticTopicsCount: theorySync.totalStaticTopics,
      overrideTopicsCount: theorySync.totalOverrideRows,
    },
    chapterStats,
    structural: {
      longestAnswerCount: longestCount,
      longestAnswerPct: coreQuestions.length ? Number(((longestCount / coreQuestions.length) * 100).toFixed(1)) : 0,
      issueCounts,
      flaggedQuestions: structuralResults.filter((r) => r.issues.length > 0),
    },
    nearDuplicates: nearDuplicates.sort((a, b) => b.sim - a.sim),
    theorySync,
    falseDemotedTier4: falseDemoted,
    kuDeterministic,
  };

  fs.writeFileSync(PHASE1_FILE, JSON.stringify(phase1, null, 2), "utf8");
  console.log(
    `[Pha 1] Hoàn tất: Core=${coreQuestions.length}, tier4=${tier4Questions.length}, ` +
    `nghi hạ nhầm=${falseDemoted.length}, trùng gần giống=${nearDuplicates.length}, ` +
    `đáp án dài nhất=${phase1.structural.longestAnswerPct}%, missing_overrides=${theorySync.missingOverrides.length}, ` +
    `drifted_topics=${theorySync.driftedTopics.length}`
  );
  return phase1;
}

/**
 * Pha 2: Kiểm duyệt 35 chuyên đề Lý thuyết bằng Muse AI (đối chiếu MMT.pdf & KU GV).
 */
async function runPhase2Theory(ctx, opts) {
  const { pdfChapters, mergedCurriculum } = ctx;
  const doneMap = opts.resume ? readJsonlMap(PHASE2_FILE, "key") : new Map();
  if (!opts.resume && fs.existsSync(PHASE2_FILE)) fs.unlinkSync(PHASE2_FILE);

  const tasks = [];
  for (const st of mergedCurriculum) {
    const chKUs = TEACHER_KNOWLEDGE_UNITS.filter((k) => k.stage === st.stage);
    const pdfText = getPdfTextForStage(pdfChapters, st.stage);
    for (const topic of st.topics) {
      const key = `${st.chapter}|||${topic.topic}`;
      if (doneMap.has(key)) continue;
      tasks.push({ stage: st.stage, chapter: st.chapter, topic, chKUs, pdfText, key });
    }
  }
  const sliced = opts.limit > 0 ? tasks.slice(0, opts.limit) : tasks;
  console.log(`[Pha 2] Kiểm duyệt lý thuyết: cần chạy ${sliced.length} chuyên đề (đã có ${doneMap.size} trong cache).`);

  let completed = 0;
  await runWithConcurrency(sliced, opts.concurrency, async (task) => {
    const queryTerms = [
      task.topic.topic,
      ...task.chKUs.flatMap((k) => k.keywords.slice(0, 4)),
    ];
    const pdfExcerpt = findRelevantPdfExcerpts(task.pdfText, queryTerms, 5200);
    const messages = buildTheoryAuditMessages({
      stage: task.stage,
      topic: task.topic.topic,
      mergedTheory: task.topic,
      chapterKUs: task.chKUs,
      pdfExcerpt,
    });
    const res = await callMuseJsonWithRetry(
      messages,
      (obj) => typeof obj === "object" && typeof obj.coverage_score === "number",
      { retries: 2, temperature: 0.15, tag: `theory:${task.topic.topic}` }
    );
    const rec = {
      key: task.key,
      stage: task.stage,
      chapter: task.chapter,
      topic: task.topic.topic,
      ok: res.ok,
      audit: res.ok ? res.data : null,
      error: res.ok ? "" : res.error,
      auditedAt: new Date().toISOString(),
    };
    appendJsonl(PHASE2_FILE, [rec]);
    completed++;
    const scoreStr = res.ok ? `${res.data.coverage_score}/100 (${res.data.accuracy_status})` : `LỖI: ${res.error}`;
    console.log(`  [Pha 2 | ${completed}/${sliced.length}] Ch${task.stage} - ${task.topic.topic}: ${scoreStr}`);
    await sleep(300);
  });
}

/**
 * Tìm top-k ứng viên câu hỏi trong DB (cả Core & tier4) khớp nhất với 1 câu Layer 2 chuẩn.
 */
function findLayer2Candidates(item, layer2AllQuestions, topK = 5) {
  const titleToks = stripVietnameseAccents(item.title).match(/[a-z0-9:./^_-]{2,}/g) || [];
  const kwList = [...new Set([...titleToks, ...item.keywords])];
  const scored = [];
  for (const q of layer2AllQuestions) {
    const hay = stripVietnameseAccents(`${q.topic} ${stripHtmlPlain(q.question)} ${stripHtmlPlain(q.answer)}`);
    let score = 0;
    for (const kw of kwList) {
      if (hay.includes(kw)) {
        score += titleToks.includes(kw) ? 3 : kw.length >= 5 ? 2 : 1;
      }
    }
    // Ưu tiên nhẹ câu từ gói layer2-review
    if (String(q.external_key || "").startsWith("mmt-layer2-review-")) score += 0.5;
    if (score >= 3) {
      scored.push({ score, q });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map((s) => s.q);
}

/**
 * Pha 3: Kiểm duyệt độ phủ 54 câu Layer 2 (3A) & 5 chương theo hướng dẫn GV (3B).
 */
async function runPhase3Coverage(ctx, opts) {
  const { snapshot, mergedCurriculum, layer2Items } = ctx;
  const allQuestions = snapshot.questions;

  // --- Pha 3A: 54 câu chuẩn Layer 2 ---
  const l2Done = opts.resume ? readJsonlMap(PHASE3_L2_FILE, "id") : new Map();
  if (!opts.resume && fs.existsSync(PHASE3_L2_FILE)) fs.unlinkSync(PHASE3_L2_FILE);

  const l2Questions = allQuestions.filter((q) => q.chapter === MMT_CHAPTER_NAMES[5]);
  const ch5Stage = mergedCurriculum.find((s) => s.stage === 5);
  const layer2TheorySummary = (ch5Stage?.topics || [])
    .map((t) => `- ${t.topic}: ${(t.corePrinciples || []).slice(0, 3).map((p) => stripHtmlPlain(p).slice(0, 120)).join(" | ")}`)
    .join("\n");

  const pendingL2 = layer2Items.filter((it) => !l2Done.has(it.id));
  const l2Batches = [];
  for (let i = 0; i < pendingL2.length; i += 9) {
    l2Batches.push(pendingL2.slice(i, i + 9));
  }
  console.log(`[Pha 3A] Đối chiếu 54 câu Layer 2: cần chạy ${l2Batches.length} lô (đã có ${l2Done.size}/54).`);

  await runWithConcurrency(l2Batches, Math.min(opts.concurrency, 3), async (batch, bIdx) => {
    const candidatesByItemId = {};
    for (const it of batch) {
      candidatesByItemId[it.id] = findLayer2Candidates(it, l2Questions, 5);
    }
    const messages = buildLayer2ChecklistMessages({
      items: batch,
      candidatesByItemId,
      layer2TheorySummary,
    });
    const res = await callMuseJsonWithRetry(
      messages,
      (obj) => Array.isArray(obj?.results) && obj.results.length > 0,
      { retries: 2, temperature: 0.1, tag: `layer2:batch${bIdx + 1}` }
    );
    const records = [];
    if (res.ok) {
      const byId = new Map(res.data.results.map((r) => [String(r.id), r]));
      for (const it of batch) {
        const matched = byId.get(it.id) || {
          id: it.id, status: "MISSING", matched_keys: [], theory_covered: false, gap_note: "Thiếu phản hồi từ AI",
        };
        records.push({ ...matched, title: it.title, section: it.section, auditedAt: new Date().toISOString() });
      }
    } else {
      for (const it of batch) {
        records.push({ id: it.id, title: it.title, section: it.section, status: "AUDIT_ERROR", gap_note: res.error });
      }
    }
    appendJsonl(PHASE3_L2_FILE, records);
    console.log(`  [Pha 3A | lô ${bIdx + 1}/${l2Batches.length}] Đã đối chiếu ${records.length} mục.`);
    await sleep(350);
  });

  // --- Pha 3B: Độ phủ 5 chương theo danh mục KU của GV ---
  const chDone = opts.resume ? readJsonlMap(PHASE3_CH_FILE, "stage") : new Map();
  if (!opts.resume && fs.existsSync(PHASE3_CH_FILE)) fs.unlinkSync(PHASE3_CH_FILE);

  const pendingStages = [1, 2, 3, 4, 5].filter((s) => !chDone.has(String(s)));
  console.log(`[Pha 3B] Đánh giá độ phủ 5 chương: cần chạy ${pendingStages.length} chương (đã có ${chDone.size}/5).`);

  await runWithConcurrency(pendingStages, Math.min(opts.concurrency, 3), async (stage) => {
    const chName = MMT_CHAPTER_NAMES[stage];
    const chKUs = TEACHER_KNOWLEDGE_UNITS.filter((k) => k.stage === stage);
    const coreInCh = allQuestions.filter((q) => q.chapter === chName && q.source_tier !== "tier4");
    const t4InCh = allQuestions.filter((q) => q.chapter === chName && q.source_tier === "tier4");
    const coreSummaryLines = coreInCh.map(
      (q) => `[${q.difficulty}|${q.q_type}|${q.topic}] ${stripHtmlPlain(q.question).slice(0, 115)}`
    );
    const tier4Lines = t4InCh.map(
      (q) => `[${q.external_key || q.id}|${q.topic}] ${stripHtmlPlain(q.question).slice(0, 100)}`
    );
    const messages = buildChapterCoverageMessages({
      stage,
      chapterName: chName,
      chapterKUs: chKUs,
      coreSummaryLines,
      tier4CandidatesLines: tier4Lines,
    });
    const res = await callMuseJsonWithRetry(
      messages,
      (obj) => Array.isArray(obj?.ku_results) && obj.ku_results.length > 0,
      { retries: 2, temperature: 0.1, tag: `coverage:ch${stage}` }
    );
    const rec = {
      stage: String(stage),
      chapter: chName,
      coreCount: coreInCh.length,
      tier4Count: t4InCh.length,
      ok: res.ok,
      audit: res.ok ? res.data : null,
      error: res.ok ? "" : res.error,
      auditedAt: new Date().toISOString(),
    };
    appendJsonl(PHASE3_CH_FILE, [rec]);
    console.log(
      `  [Pha 3B | Ch${stage}] ${res.ok ? `score=${res.data.overall_coverage_score}/100, top_gaps=${(res.data.top_gaps || []).length}` : `LỖI: ${res.error}`}`
    );
  });
}

/**
 * Pha 4: Kiểm duyệt học thuật 100% 666 câu Core qua Muse AI (theo lô + fallback chạy lẻ).
 */
async function runPhase4Questions(ctx, opts) {
  const { pdfChapters, snapshot, mergedCurriculum } = ctx;
  const doneMap = opts.resume ? readJsonlMap(PHASE4_FILE, "id") : new Map();
  if (!opts.resume && fs.existsSync(PHASE4_FILE)) fs.unlinkSync(PHASE4_FILE);

  const coreQuestions = snapshot.questions.filter((q) => q.source_tier !== "tier4");
  const target = opts.limit > 0 ? coreQuestions.slice(0, opts.limit) : coreQuestions;

  // Nhóm theo (chapter, topic) để chia chung ngữ cảnh lý thuyết & trích đoạn MMT.pdf
  const groups = new Map();
  for (const q of target) {
    if (doneMap.has(q.id)) continue;
    const key = `${q.chapter}|||${q.topic}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(q);
  }

  const batches = [];
  for (const [key, qs] of groups.entries()) {
    const [chapter, topic] = key.split("|||");
    const stage = getStageByChapter(chapter);
    const stageObj = mergedCurriculum.find((s) => s.stage === stage);
    const topicObj = stageObj?.topics?.find((t) => t.topic === topic) || null;
    const theorySummary = summarizeTopicTheory(topicObj, 2200);
    const pdfText = getPdfTextForStage(pdfChapters, stage);
    for (let i = 0; i < qs.length; i += opts.batchSize) {
      const slice = qs.slice(i, i + opts.batchSize);
      batches.push({ chapter, topic, stage, theorySummary, pdfText, questions: slice });
    }
  }

  console.log(`[Pha 4] Kiểm duyệt câu hỏi Core: còn ${batches.length} lô (đã có ${doneMap.size}/${coreQuestions.length} câu).`);

  let processedCount = doneMap.size;
  let flaggedCount = 0;

  await runWithConcurrency(batches, opts.concurrency, async (batch, bIdx) => {
    const terms = [
      batch.topic,
      ...batch.questions.flatMap((q) => {
        const plain = stripHtmlPlain(`${q.question} ${q.answer}`);
        return (plain.match(/[A-Za-z][A-Za-z0-9/+-]{2,}|\d{2,}/g) || []).slice(0, 6);
      }),
    ];
    const pdfExcerpt = findRelevantPdfExcerpts(batch.pdfText, terms, 3400);

    const runSingleBatch = async (qs, tag) => {
      const messages = buildQuestionVerifyBatchMessages({
        chapter: batch.chapter,
        topic: batch.topic,
        batchQuestions: qs,
        theorySummary: batch.theorySummary,
        pdfExcerpt,
      });
      const res = await callMuseJsonWithRetry(
        messages,
        (obj) => Array.isArray(obj?.verdicts) && obj.verdicts.length > 0,
        { retries: 1, temperature: 0.1, tag }
      );
      return res;
    };

    const records = [];
    const batchRes = await runSingleBatch(batch.questions, `q:b${bIdx + 1}`);
    const verdictById = new Map();
    if (batchRes.ok) {
      for (const v of batchRes.data.verdicts) {
        if (v?.id) verdictById.set(String(v.id), v);
      }
    }

    // Fallback tách lẻ từng câu nếu batch lỗi hoặc trả thiếu id
    const missingQs = batch.questions.filter((q) => !verdictById.has(q.id));
    for (const mq of missingQs) {
      const singleRes = await runSingleBatch([mq], `q:single:${mq.external_key || mq.id}`);
      if (singleRes.ok && singleRes.data.verdicts[0]) {
        const v = singleRes.data.verdicts[0];
        verdictById.set(mq.id, { ...v, id: mq.id });
      }
      await sleep(250);
    }

    for (const q of batch.questions) {
      const v = verdictById.get(q.id);
      if (v) {
        const rec = {
          id: q.id,
          external_key: q.external_key,
          chapter: q.chapter,
          topic: q.topic,
          answer_verdict: v.answer_verdict || "CORRECT",
          hint_verdict: v.hint_verdict || "OK",
          scope_verdict: v.scope_verdict || "P1_CORE",
          quality_flags: Array.isArray(v.quality_flags) ? v.quality_flags : [],
          reason: String(v.reason || "").trim(),
          ok: true,
        };
        if (rec.answer_verdict !== "CORRECT") flaggedCount++;
        records.push(rec);
      } else {
        records.push({
          id: q.id,
          external_key: q.external_key,
          chapter: q.chapter,
          topic: q.topic,
          answer_verdict: "AUDIT_ERROR",
          hint_verdict: "AUDIT_ERROR",
          scope_verdict: "UNKNOWN",
          quality_flags: [],
          reason: batchRes.error || "Không lấy được verdict sau fallback lẻ",
          ok: false,
        });
      }
    }

    appendJsonl(PHASE4_FILE, records);
    processedCount += records.length;
    if ((bIdx + 1) % 5 === 0 || bIdx + 1 === batches.length) {
      console.log(`  [Pha 4 | lô ${bIdx + 1}/${batches.length}] Tiến độ: ${processedCount}/${coreQuestions.length} câu | nghi ngờ vòng 1: ${flaggedCount}`);
    }
    await sleep(350);
  });
}

/**
 * Pha 4B: Tái thẩm định sâu (1 câu/request) cho toàn bộ câu bị gắn cờ SUSPECT_WRONG/AMBIGUOUS ở Pha 4.
 */
async function runPhase4BDoublecheck(ctx, opts) {
  const { pdfChapters, snapshot, mergedCurriculum } = ctx;
  const p4Map = readJsonlMap(PHASE4_FILE, "id");
  const doneMap = opts.resume ? readJsonlMap(PHASE4B_FILE, "id") : new Map();
  if (!opts.resume && fs.existsSync(PHASE4B_FILE)) fs.unlinkSync(PHASE4B_FILE);

  const qById = new Map(snapshot.questions.map((q) => [q.id, q]));
  const suspects = [];
  for (const v of p4Map.values()) {
    if (v.answer_verdict === "SUSPECT_WRONG" || v.answer_verdict === "AMBIGUOUS") {
      if (!doneMap.has(v.id) && qById.has(v.id)) {
        suspects.push({ verdict: v, question: qById.get(v.id) });
      }
    }
  }
  console.log(`[Pha 4B] Tái thẩm định sâu: cần chạy ${suspects.length} câu nghi ngờ (đã có ${doneMap.size} trong cache).`);

  let doneCount = 0;
  await runWithConcurrency(suspects, Math.min(opts.concurrency, 2), async ({ verdict, question }) => {
    const stage = getStageByChapter(question.chapter);
    const stageObj = mergedCurriculum.find((s) => s.stage === stage);
    const topicObj = stageObj?.topics?.find((t) => t.topic === question.topic) || null;
    const theorySummary = summarizeTopicTheory(topicObj, 2400);
    const pdfText = getPdfTextForStage(pdfChapters, stage);
    const qTerms = (stripHtmlPlain(`${question.question} ${question.answer}`).match(/[A-Za-zÀ-ỹ0-9/+-]{3,}/g) || []).slice(0, 14);
    const pdfExcerpt = findRelevantPdfExcerpts(pdfText, qTerms, 4500);

    const messages = buildSingleQuestionDeepVerifyMessages({
      question,
      theorySummary,
      pdfExcerpt,
      initialReason: `${verdict.answer_verdict}: ${verdict.reason}`,
    });
    const res = await callMuseJsonWithRetry(
      messages,
      (obj) => ["CONFIRMED_WRONG", "CONFIRMED_AMBIGUOUS", "FALSE_POSITIVE_OK"].includes(obj?.final_verdict),
      { retries: 2, temperature: 0.05, tag: `double:${question.external_key || question.id}` }
    );
    const rec = {
      id: question.id,
      external_key: question.external_key,
      chapter: question.chapter,
      topic: question.topic,
      initial_verdict: verdict.answer_verdict,
      initial_reason: verdict.reason,
      ok: res.ok,
      final_verdict: res.ok ? res.data.final_verdict : "AUDIT_ERROR",
      confidence: res.ok ? res.data.confidence : 0,
      suggested_answer: res.ok ? String(res.data.suggested_answer || "") : "",
      analysis: res.ok ? String(res.data.analysis || "") : res.error,
      auditedAt: new Date().toISOString(),
    };
    appendJsonl(PHASE4B_FILE, [rec]);
    doneCount++;
    console.log(`  [Pha 4B | ${doneCount}/${suspects.length}] ${question.external_key || question.id}: ${rec.final_verdict} (${rec.confidence}%)`);
    await sleep(300);
  });
}

/**
 * Pha 5: Tổng hợp báo cáo JSON & HTML5 chuẩn dự án (`docs/QuizApp-Guide/mmt_knowledge_audit_20261229.html`).
 */
async function runPhase5Report(ctx) {
  ensureDir(path.dirname(REPORT_HTML_FILE));
  const phase1 = fs.existsSync(PHASE1_FILE) ? JSON.parse(fs.readFileSync(PHASE1_FILE, "utf8")) : await runPhase1(ctx);
  const phase2 = [...readJsonlMap(PHASE2_FILE, "key").values()];
  const phase3L2 = [...readJsonlMap(PHASE3_L2_FILE, "id").values()].sort((a, b) => a.id.localeCompare(b.id));
  const phase3Ch = [...readJsonlMap(PHASE3_CH_FILE, "stage").values()].sort((a, b) => Number(a.stage) - Number(b.stage));
  const phase4 = [...readJsonlMap(PHASE4_FILE, "id").values()];
  const phase4B = [...readJsonlMap(PHASE4B_FILE, "id").values()];
  const p4bById = new Map(phase4B.map((r) => [r.id, r]));

  const confirmedWrong = phase4B.filter((r) => r.final_verdict === "CONFIRMED_WRONG");
  const confirmedAmbiguous = phase4B.filter((r) => r.final_verdict === "CONFIRMED_AMBIGUOUS");
  const falsePositiveOk = phase4B.filter((r) => r.final_verdict === "FALSE_POSITIVE_OK");

  const p4Stats = {
    total: phase4.length,
    correct: phase4.filter((r) => r.answer_verdict === "CORRECT").length,
    suspectWrong: phase4.filter((r) => r.answer_verdict === "SUSPECT_WRONG").length,
    ambiguous: phase4.filter((r) => r.answer_verdict === "AMBIGUOUS").length,
    auditError: phase4.filter((r) => r.answer_verdict === "AUDIT_ERROR").length,
    hintIssue: phase4.filter((r) => r.hint_verdict === "ISSUE").length,
    outOfScope: phase4.filter((r) => r.scope_verdict === "OUT_OF_SCOPE").length,
    confirmedWrong: confirmedWrong.length,
    confirmedAmbiguous: confirmedAmbiguous.length,
    falsePositiveOk: falsePositiveOk.length,
  };

  const l2Stats = {
    total: phase3L2.length,
    coveredCore: phase3L2.filter((r) => r.status === "COVERED_CORE").length,
    demotedTier4: phase3L2.filter((r) => r.status === "DEMOTED_TIER4").length,
    partial: phase3L2.filter((r) => r.status === "PARTIAL").length,
    missing: phase3L2.filter((r) => r.status === "MISSING").length,
    theoryCovered: phase3L2.filter((r) => r.theory_covered === true).length,
  };

  const avgTheoryScore = phase2.filter((r) => r.ok && typeof r.audit?.coverage_score === "number").length
    ? Math.round(
        phase2.filter((r) => r.ok && typeof r.audit?.coverage_score === "number")
          .reduce((acc, r) => acc + r.audit.coverage_score, 0) /
        phase2.filter((r) => r.ok && typeof r.audit?.coverage_score === "number").length
      )
    : 0;

  const qById = new Map(ctx.snapshot.questions.map((q) => [q.id, q]));

  const reportData = {
    generatedAt: new Date().toISOString(),
    totals: phase1.totals,
    avgTheoryScore,
    p4Stats,
    l2Stats,
    chapterStats: phase1.chapterStats,
    theorySync: phase1.theorySync,
    structural: phase1.structural,
    nearDuplicates: phase1.nearDuplicates,
    falseDemotedTier4: phase1.falseDemotedTier4,
    phase2Theory: phase2,
    phase3Layer2: phase3L2,
    phase3Chapters: phase3Ch,
    confirmedWrong,
    confirmedAmbiguous,
    hintIssues: phase4.filter((r) => r.hint_verdict === "ISSUE"),
    outOfScopeCore: phase4.filter((r) => r.scope_verdict === "OUT_OF_SCOPE"),
  };
  fs.writeFileSync(REPORT_JSON_FILE, JSON.stringify(reportData, null, 2), "utf8");

  // Xây dựng báo cáo HTML5 chuẩn dự án (semantic + <style> + <details>/<summary>)
  const scorecardRows = phase1.chapterStats
    .map((cs) => {
      const chTheory = phase2.filter((t) => t.stage === cs.stage && t.ok);
      const tAvg = chTheory.length
        ? Math.round(chTheory.reduce((a, t) => a + (t.audit?.coverage_score || 0), 0) / chTheory.length)
        : "—";
      const chCov = phase3Ch.find((c) => Number(c.stage) === cs.stage);
      const covScore = chCov?.audit?.overall_coverage_score ?? "—";
      const chP4 = phase4.filter((r) => r.chapter === cs.chapter);
      const chWrong = confirmedWrong.filter((r) => r.chapter === cs.chapter).length;
      const chAmb = confirmedAmbiguous.filter((r) => r.chapter === cs.chapter).length;
      return `<tr>
        <td><strong>Ch${cs.stage}</strong>: ${escapeHtml(cs.chapter)}</td>
        <td class="num">${cs.coreCount}</td>
        <td class="num">${cs.tier4Count}</td>
        <td class="num">${cs.difficulty.easy}/${cs.difficulty.medium}/${cs.difficulty.hard}</td>
        <td class="num">${cs.longestAnswerPct}%</td>
        <td class="num">${tAvg}/100</td>
        <td class="num">${covScore}/100</td>
        <td class="num">${chP4.length}</td>
        <td class="num ${chWrong > 0 ? "bad" : "ok"}">${chWrong} / ${chAmb}</td>
      </tr>`;
    })
    .join("\n");

  const buildVerifyRows = (items) =>
    items
      .map((item) => {
        const q = qById.get(item.id) || {};
        return `<tr>
          <td><code>${escapeHtml(item.external_key || item.id)}</code><br/><small>${escapeHtml(item.topic)}</small></td>
          <td>${escapeHtml(stripHtmlPlain(q.question || "").slice(0, 260))}</td>
          <td><strong>DB:</strong> ${escapeHtml(stripHtmlPlain(q.answer || ""))}<br/>${
            item.suggested_answer ? `<strong class="bad">Đề xuất:</strong> ${escapeHtml(item.suggested_answer)}` : ""
          }</td>
          <td><span class="badge ${item.final_verdict === "CONFIRMED_WRONG" ? "b-p0" : "b-p1"}">${escapeHtml(item.final_verdict)} (${item.confidence}%)</span><br/>${escapeHtml(item.analysis)}</td>
        </tr>`;
      })
      .join("\n");

  const falseDemotedRows = phase1.falseDemotedTier4
    .map(
      (f) => `<tr>
        <td><code>${escapeHtml(f.external_key || f.id)}</code></td>
        <td>${escapeHtml(f.topic)}</td>
        <td>${escapeHtml(f.question.slice(0, 220))}</td>
        <td>${f.reasons.map((r) => `<span class="badge b-p1">${escapeHtml(r)}</span>`).join(" ")}</td>
      </tr>`
    )
    .join("\n");

  const l2Rows = phase3L2
    .map((r) => {
      const cls =
        r.status === "COVERED_CORE" ? "b-ok" :
        r.status === "DEMOTED_TIER4" ? "b-p0" :
        r.status === "PARTIAL" ? "b-p1" : "b-p0";
      return `<tr>
        <td><strong>${escapeHtml(r.id)}</strong></td>
        <td>${escapeHtml(r.title || "")}</td>
        <td><span class="badge ${cls}">${escapeHtml(r.status)}</span></td>
        <td>${(r.matched_keys || []).map((k) => `<code>${escapeHtml(k)}</code>`).join(", ") || "—"}</td>
        <td>${r.theory_covered ? "✔" : "✖"}</td>
        <td>${escapeHtml(r.gap_note || "")}</td>
      </tr>`;
    })
    .join("\n");

  const chapterKuBlocks = phase3Ch
    .map((ch) => {
      const kus = ch.audit?.ku_results || [];
      const rows = kus
        .map((k) => {
          const cls = k.status === "STRONG" ? "b-ok" : k.status === "ADEQUATE" ? "b-info" : k.status === "THIN" ? "b-p1" : "b-p0";
          return `<tr>
            <td><code>${escapeHtml(k.id)}</code></td>
            <td><span class="badge ${cls}">${escapeHtml(k.status)}</span></td>
            <td class="num">${k.est_core_count ?? "?"}</td>
            <td>${escapeHtml((k.missing_question_types || []).join(", ") || "—")}</td>
            <td class="num">${k.recommended_new_questions ?? 0}</td>
            <td>${escapeHtml(k.note || "")}</td>
          </tr>`;
        })
        .join("\n");
      return `<details open>
        <summary><strong>Chương ${escapeHtml(ch.stage)}: ${escapeHtml(ch.chapter)}</strong> — Điểm phủ: <strong>${ch.audit?.overall_coverage_score ?? "?"}/100</strong> (${ch.coreCount} câu Core / ${ch.tier4Count} tier4)</summary>
        ${(ch.audit?.top_gaps || []).length ? `<p><strong>Lỗ hổng hàng đầu:</strong></p><ul>${ch.audit.top_gaps.map((g) => `<li>${escapeHtml(g)}</li>`).join("")}</ul>` : ""}
        <table><thead><tr><th>KU</th><th>Trạng thái</th><th>Ước tính Core</th><th>Thiếu dạng</th><th>Đề xuất viết thêm</th><th>Ghi chú</th></tr></thead><tbody>${rows}</tbody></table>
      </details>`;
    })
    .join("\n");

  const theoryRows = phase2
    .sort((a, b) => a.stage - b.stage || (a.audit?.coverage_score ?? 0) - (b.audit?.coverage_score ?? 0))
    .map((t) => {
      const a = t.audit || {};
      const cls = a.priority_fix === "P0" ? "b-p0" : a.priority_fix === "P1" ? "b-p1" : a.priority_fix === "P2" ? "b-info" : "b-ok";
      return `<tr>
        <td>Ch${t.stage}</td>
        <td><strong>${escapeHtml(t.topic)}</strong><br/><small>${escapeHtml(a.summary || t.error || "")}</small></td>
        <td class="num">${a.coverage_score ?? "?"}</td>
        <td>${escapeHtml(a.accuracy_status || "ERR")}</td>
        <td><span class="badge ${cls}">${escapeHtml(a.priority_fix || "ERR")}</span></td>
        <td>
          ${(a.missing_concepts || []).length ? `<div><strong>Thiếu:</strong> ${escapeHtml(a.missing_concepts.join("; "))}</div>` : ""}
          ${(a.formula_or_bitbyte_gaps || []).length ? `<div><strong>Công thức/bit-byte:</strong> ${escapeHtml(a.formula_or_bitbyte_gaps.join("; "))}</div>` : ""}
          ${(a.factual_issues || []).length ? `<div class="bad"><strong>Nghi sai/mơ hồ:</strong> ${escapeHtml(a.factual_issues.join("; "))}</div>` : ""}
        </td>
      </tr>`;
    })
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Báo cáo Kiểm duyệt Toàn diện Kho Kiến thức Mạng Máy tính (29/12/2026)</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.55; color: #1f2937; max-width: 1320px; margin: 0 auto; padding: 24px; background: #f9fafb; }
    h1, h2, h3 { color: #0f172a; }
    h1 { border-bottom: 3px solid #2563eb; padding-bottom: 10px; }
    h2 { margin-top: 32px; border-left: 4px solid #2563eb; padding-left: 10px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 16px 0 24px; }
    .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
    .card .val { font-size: 26px; font-weight: 700; color: #1d4ed8; }
    .card .lbl { font-size: 13px; color: #4b5563; }
    table { width: 100%; border-collapse: collapse; background: #fff; margin: 12px 0 20px; font-size: 13.5px; }
    th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #eff6ff; font-weight: 600; }
    td.num { text-align: center; white-space: nowrap; }
    .bad { color: #b91c1c; font-weight: 600; }
    .ok { color: #15803d; font-weight: 600; }
    code { background: #f3f4f6; padding: 1px 5px; border-radius: 4px; font-size: 12px; }
    .badge { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 11.5px; font-weight: 600; margin: 1px; }
    .b-p0 { background: #fee2e2; color: #991b1b; }
    .b-p1 { background: #fef3c7; color: #92400e; }
    .b-info { background: #dbeafe; color: #1e40af; }
    .b-ok { background: #dcfce7; color: #166534; }
    details { background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px 14px; margin: 12px 0; }
    summary { cursor: pointer; font-size: 15px; padding: 4px 0; }
    .note { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 14px; border-radius: 6px; margin: 14px 0; }
  </style>
</head>
<body>
  <h1>Báo cáo Kiểm duyệt Toàn diện Kho Kiến thức Mạng Máy tính</h1>
  <p><strong>Thời điểm kiểm toán:</strong> ${escapeHtml(reportData.generatedAt)} | <strong>Chế độ:</strong> Read-Only trên Turso DB | <strong>Nguồn chuẩn:</strong> Transcript GV 29/12/2026, Thống kê mục ôn tập, 54 câu chuẩn Layer 2, Giáo trình <code>MMT.pdf</code> (HVKTQS 2022) &amp; thẩm định độc lập qua <code>muse.sqtt.site</code> (<code>muse-spark</code>).</p>

  <div class="cards">
    <div class="card"><div class="val">${phase1.totals.coreQuestions}/${phase1.totals.allQuestions}</div><div class="lbl">Câu hỏi Core / Tổng DB</div></div>
    <div class="card"><div class="val">${avgTheoryScore}/100</div><div class="lbl">Điểm phủ Lý thuyết TB (35 chuyên đề)</div></div>
    <div class="card"><div class="val">${l2Stats.coveredCore}/${l2Stats.total}</div><div class="lbl">54 câu Layer 2 đã phủ Core</div></div>
    <div class="card"><div class="val" style="color:#b91c1c">${p4Stats.confirmedWrong}</div><div class="lbl">Câu sai đã tái thẩm định (P0)</div></div>
    <div class="card"><div class="val" style="color:#b45309">${p4Stats.confirmedAmbiguous}</div><div class="lbl">Câu mơ hồ đã tái thẩm định</div></div>
    <div class="card"><div class="val" style="color:#b91c1c">${phase1.falseDemotedTier4.length}</div><div class="lbl">Câu tier4 nghi bị hạ nhầm</div></div>
  </div>

  <h2>1. Bảng điểm Scorecard 5 Chương (Cơ cấu đề thi dàn đều 20%/chương)</h2>
  <table>
    <thead>
      <tr>
        <th>Chương</th><th>Core</th><th>tier4</th><th>Dễ/TB/Khó</th><th>ĐA dài nhất</th>
        <th>Lý thuyết TB</th><th>Phủ KU</th><th>Đã duyệt P4</th><th>Sai / Mơ hồ</th>
      </tr>
    </thead>
    <tbody>${scorecardRows}</tbody>
  </table>
  <div class="note">
    <strong>Chỉ số cấu trúc 666 câu Core:</strong> Tỷ lệ đáp án đúng dài nhất = <strong>${phase1.structural.longestAnswerPct}%</strong> |
    Lỗi cấu trúc = <code>${escapeHtml(JSON.stringify(phase1.structural.issueCounts))}</code> |
    Cặp câu gần trùng (Jaccard ≥ 0.85) = <strong>${phase1.nearDuplicates.length}</strong> |
    Đồng bộ Lý thuyết: thiếu override <strong>${phase1.theorySync.missingOverrides.length}</strong>, lệch nội dung static vs DB <strong>${phase1.theorySync.driftedTopics.length}</strong>.
  </div>

  <h2>2. Khẩn cấp P0 — Câu hỏi Sai &amp; Mơ hồ đã Tái thẩm định (Pha 4B)</h2>
  <p>Tổng số câu gắn cờ vòng 1: nghi sai <strong>${p4Stats.suspectWrong}</strong>, mơ hồ <strong>${p4Stats.ambiguous}</strong> → sau khi tái thẩm định sâu: <strong>${p4Stats.confirmedWrong} CONFIRMED_WRONG</strong>, <strong>${p4Stats.confirmedAmbiguous} CONFIRMED_AMBIGUOUS</strong>, <strong>${p4Stats.falsePositiveOk} FALSE_POSITIVE_OK</strong> (dương tính giả đã loại).</p>
  ${confirmedWrong.length + confirmedAmbiguous.length > 0
    ? `<table><thead><tr><th>Mã câu &amp; Chuyên đề</th><th>Đề bài</th><th>Đáp án</th><th>Kết luận tái thẩm định</th></tr></thead><tbody>${buildVerifyRows([...confirmedWrong, ...confirmedAmbiguous])}</tbody></table>`
    : `<p class="ok">Không phát hiện câu hỏi sai/mơ hồ nghiêm trọng sau tái thẩm định.</p>`}

  <h2>3. Khẩn cấp P0 — Câu hỏi &amp; Chuyên đề bị Hạ nhầm xuống <code>tier4</code> cần Khôi phục</h2>
  <p>Phát hiện <strong>${phase1.falseDemotedTier4.length}</strong> câu hỏi đang nằm ở <code>tier4</code> (bị ẩn khỏi bộ đề Core) nhưng khớp trực tiếp hướng dẫn giảng viên hoặc bộ 54 câu chuẩn Layer 2.</p>
  <details open>
    <summary>Xem danh sách chi tiết (${phase1.falseDemotedTier4.length} câu)</summary>
    <table><thead><tr><th>Mã câu</th><th>Chuyên đề cũ</th><th>Nội dung tóm tắt</th><th>Lý do nghi hạ nhầm</th></tr></thead><tbody>${falseDemotedRows}</tbody></table>
  </details>

  <h2>4. Ma trận Đối chiếu 54/54 Câu Chuẩn Layer 2</h2>
  <p>Core đầy đủ: <strong class="ok">${l2Stats.coveredCore}</strong> | Bị hạ <code>tier4</code>: <strong class="bad">${l2Stats.demotedTier4}</strong> | Phủ một phần: <strong>${l2Stats.partial}</strong> | Thiếu hẳn: <strong class="bad">${l2Stats.missing}</strong> | Lý thuyết đã phủ: <strong>${l2Stats.theoryCovered}/${l2Stats.total}</strong>.</p>
  <table>
    <thead><tr><th>Mã</th><th>Tiêu đề chuẩn GV</th><th>Trạng thái</th><th>Mã câu DB khớp</th><th>Lý thuyết</th><th>Ghi chú khoảng trống</th></tr></thead>
    <tbody>${l2Rows}</tbody>
  </table>

  <h2>5. Ma trận Độ phủ ${TEACHER_KNOWLEDGE_UNITS.length} Đầu mục (KU) trên 5 Chương</h2>
  ${chapterKuBlocks}

  <h2>6. Thẩm định Lý thuyết 35 Chuyên đề (So với <code>MMT.pdf</code> &amp; KU GV)</h2>
  <table>
    <thead><tr><th>Ch</th><th>Chuyên đề &amp; Tóm tắt</th><th>Điểm phủ</th><th>Độ chính xác</th><th>Ưu tiên</th><th>Chi tiết thiếu / nghi sai</th></tr></thead>
    <tbody>${theoryRows}</tbody>
  </table>

  <details>
    <summary><strong>Phụ lục A:</strong> Cặp câu hỏi gần trùng lặp trong Core (${phase1.nearDuplicates.length} cặp)</summary>
    <table><thead><tr><th>Độ giống</th><th>Chương</th><th>Câu 1</th><th>Câu 2</th></tr></thead><tbody>
      ${phase1.nearDuplicates.map((d) => `<tr><td class="num">${d.sim}</td><td>${escapeHtml(d.chapter)}</td><td><code>${escapeHtml(d.q1.key || d.q1.id)}</code> ${escapeHtml(d.q1.q)}</td><td><code>${escapeHtml(d.q2.key || d.q2.id)}</code> ${escapeHtml(d.q2.q)}</td></tr>`).join("\n")}
    </tbody></table>
  </details>

  <details>
    <summary><strong>Phụ lục B:</strong> Cảnh báo Hint (<strong>${reportData.hintIssues.length}</strong>) &amp; Nghi ngoài phạm vi trong Core (<strong>${reportData.outOfScopeCore.length}</strong>)</summary>
    <h3>Hint cần rà soát</h3>
    <ul>${reportData.hintIssues.slice(0, 60).map((h) => `<li><code>${escapeHtml(h.external_key || h.id)}</code> (${escapeHtml(h.topic)}): ${escapeHtml(h.reason)}</li>`).join("\n") || "<li>Không có</li>"}</ul>
    <h3>Nghi ngoài phạm vi</h3>
    <ul>${reportData.outOfScopeCore.slice(0, 60).map((o) => `<li><code>${escapeHtml(o.external_key || o.id)}</code> (${escapeHtml(o.topic)}): ${escapeHtml(o.reason)}</li>`).join("\n") || "<li>Không có</li>"}</ul>
  </details>
</body>
</html>`;

  fs.writeFileSync(REPORT_HTML_FILE, html, "utf8");
  console.log(`[Pha 5] Đã xuất báo cáo HTML: ${REPORT_HTML_FILE} (${Math.round(html.length / 1024)} KB)`);
  console.log(`[Pha 5] Tóm tắt: ĐA sai=${p4Stats.confirmedWrong}, mơ hồ=${p4Stats.confirmedAmbiguous}, L2 phủ Core=${l2Stats.coveredCore}/54, Lý thuyết TB=${avgTheoryScore}/100`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const ctx = await ensureGroundTruth(opts.phase === "deterministic" || opts.phase === "all");

  if (opts.phase === "deterministic" || opts.phase === "all") {
    await runPhase1(ctx);
  }
  if (opts.phase === "theory" || opts.phase === "all") {
    await runPhase2Theory(ctx, opts);
  }
  if (opts.phase === "coverage" || opts.phase === "all") {
    await runPhase3Coverage(ctx, opts);
  }
  if (opts.phase === "questions" || opts.phase === "all") {
    await runPhase4Questions(ctx, opts);
  }
  if (opts.phase === "doublecheck" || opts.phase === "all") {
    await runPhase4BDoublecheck(ctx, opts);
  }
  if (opts.phase === "report" || opts.phase === "all") {
    await runPhase5Report(ctx);
  }
}

main().catch((err) => {
  console.error("LỖI SCRIPT KIỂM TOÁN:", err);
  process.exit(1);
});
