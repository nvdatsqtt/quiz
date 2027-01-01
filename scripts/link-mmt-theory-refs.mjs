#!/usr/bin/env node
import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Công cụ CLI liên kết từng câu hỏi Core môn Mạng Máy tính (666 câu) với đúng 1–2 đoạn
 * Lý thuyết đã đánh mã neo (`p1..pN`, `f1`, `t1..tM`) thông qua Muse2API.
 *
 * Hai pha an toàn:
 *   1) --stage: Đọc câu hỏi & theory_overrides từ Turso DB, gửi lô 6 câu kèm danh sách đoạn neo
 *               tới Muse2API, lưu checkpoint tại backups/theory_links_core_staging.jsonl (--resume).
 *   2) --apply: Đảm bảo cột theory_refs tồn tại, Auto-Backup bảng questions (+ .sha256),
 *               rồi cập nhật questions.theory_refs theo từng lô 25 câu.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { parseSseLine, resolveAiConfig } from "../src/lib/aiClient.js";
import { applyTheoryOverrides } from "../src/lib/theorySync.js";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";
import {
  buildTheoryLinkBatchMessages,
  extractTopicAnchors,
  parseAndValidateTheoryLinkJson,
  resolveQuestionTheoryRefs,
} from "../src/lib/theoryAnchorUtils.js";

const SUBJECT_NAME = "Mạng Máy tính";
const LINKER_USER_ID = "quiz:theory_linker_mmt";
const BACKUP_DIR = path.resolve("backups");

function parseArgs(argv) {
  const opts = {
    scope: "core",
    batchSize: 6,
    concurrency: 3,
    limit: 0,
    resume: false,
    stage: false,
    apply: false,
  };
  for (const arg of argv) {
    if (arg === "--stage") opts.stage = true;
    else if (arg === "--apply") opts.apply = true;
    else if (arg === "--resume") opts.resume = true;
    else if (arg.startsWith("--scope=")) opts.scope = arg.split("=")[1].trim().toLowerCase();
    else if (arg.startsWith("--batch-size=")) opts.batchSize = Math.max(1, Number(arg.split("=")[1]) || 6);
    else if (arg.startsWith("--concurrency=")) opts.concurrency = Math.max(1, Number(arg.split("=")[1]) || 3);
    else if (arg.startsWith("--limit=")) opts.limit = Math.max(0, Number(arg.split("=")[1]) || 0);
  }
  return opts;
}

function getStagingFile(scope) {
  return path.join(BACKUP_DIR, `theory_links_${scope}_staging.jsonl`);
}

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

function createTursoClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN;
  if (!url || !authToken) {
    throw new Error("Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN trong .env.local.");
  }
  return createClient({ url, authToken });
}

async function callMuseStream(messages, { temperature = 0.2, timeoutMs = 120000, sessionId = "" } = {}) {
  const { primary, fallback } = resolveAiConfig(process.env);
  const provider = primary || fallback;
  if (!provider) {
    throw new Error("Thiếu cấu hình AI_BASE_URL / AI_API_KEY trong .env.local.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${provider.apiKey}`,
    "X-User-Id": LINKER_USER_ID,
    "X-Muse-Ephemeral": "1",
  };
  if (sessionId) headers["X-Session-Id"] = sessionId;

  try {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: provider.model,
        messages,
        stream: true,
        temperature,
        user: LINKER_USER_ID,
      }),
    });

    if (!res.ok || !res.body) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Muse2API HTTP ${res.status}: ${detail.slice(0, 240)}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      for (const line of lines) {
        const parsed = parseSseLine(line);
        if (!parsed || parsed.done) continue;
        if (parsed.content) fullContent += parsed.content;
      }
    }
    if (buffer.trim()) {
      const parsed = parseSseLine(buffer);
      if (parsed && !parsed.done && parsed.content) {
        fullContent += parsed.content;
      }
    }
    return fullContent.trim();
  } finally {
    clearTimeout(timer);
  }
}

function loadStagingMap(stagingFile) {
  const map = new Map();
  if (!fs.existsSync(stagingFile)) return map;
  const lines = fs.readFileSync(stagingFile, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const rec = JSON.parse(trimmed);
      if (rec?.id && Array.isArray(rec.refs) && rec.refs.length > 0) {
        map.set(String(rec.id), rec);
      }
    } catch {
      // Bỏ qua dòng hỏng nếu bị ngắt đột ngột
    }
  }
  return map;
}

function appendStaging(stagingFile, records) {
  if (!records || records.length === 0) return;
  fs.appendFileSync(stagingFile, records.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithConcurrency(tasks, concurrency, workerFn) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, async () => {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= tasks.length) break;
      await workerFn(tasks[idx], idx, tasks.length);
    }
  });
  await Promise.all(workers);
}

async function loadCurriculumWithOverrides(client) {
  let overrides = [];
  try {
    const res = await client.execute({
      sql: `SELECT id, subject, chapter, topic, inherits_from, context_intro, core_principles, quick_formulas, exam_traps, updated_by, updated_at
            FROM theory_overrides
            WHERE LOWER(subject) = LOWER(?)`,
      args: [SUBJECT_NAME],
    });
    overrides = res.rows || [];
  } catch {
    overrides = [];
  }
  return applyTheoryOverrides(MMT_CURRICULUM, overrides);
}

async function fetchTargetQuestions(client, scope, limit) {
  const subjRes = await client.execute("SELECT id, name FROM subjects");
  const mmt = subjRes.rows.find((r) => /mạng máy tính|mang may tinh/i.test(String(r.name)));
  if (!mmt) throw new Error("Không tìm thấy môn Mạng Máy tính trong bảng subjects.");

  const qRes = await client.execute({
    sql: `SELECT id, question, options, answer, hint_text, chapter, topic, source_tier
          FROM ${await questionReadRelation(client)}
          WHERE subject_id = ?
          ORDER BY chapter, topic, id`,
    args: [mmt.id],
  });

  let rows = qRes.rows.map((r) => {
    let options = [];
    try {
      options = JSON.parse(String(r.options || "[]"));
    } catch {
      options = [];
    }
    return {
      id: String(r.id),
      question: String(r.question || ""),
      options: Array.isArray(options) ? options.map((o) => String(o ?? "")) : [],
      answer: String(r.answer || ""),
      hint_text: String(r.hint_text || ""),
      chapter: String(r.chapter || ""),
      topic: String(r.topic || ""),
      source_tier: String(r.source_tier || "tier1"),
    };
  });

  if (scope === "core") {
    rows = rows.filter((r) => r.source_tier !== "tier4");
  }
  if (limit > 0) {
    rows = rows.slice(0, limit);
  }
  return { subjectName: String(mmt.name), questions: rows };
}

async function processBatch({ curriculum, chapter, topic, anchors, validAnchorSet, batch, batchTag }) {
  const tryOnce = async (qs, tag) => {
    const messages = buildTheoryLinkBatchMessages({
      subject: SUBJECT_NAME,
      chapter,
      topic,
      anchors,
      batchQuestions: qs,
    });
    const raw = await callMuseStream(messages, {
      temperature: 0.2,
      timeoutMs: 120000,
      sessionId: `tlink-${tag}-${Date.now()}`,
    });
    return parseAndValidateTheoryLinkJson(raw, qs, validAnchorSet, chapter, topic);
  };

  let remaining = [...batch];
  const collected = [];

  for (let attempt = 1; attempt <= 2 && remaining.length > 0; attempt += 1) {
    try {
      const { results, errors } = await tryOnce(remaining, `${batchTag}-a${attempt}`);
      collected.push(...results.map((r) => ({ ...r, source: "muse" })));
      const errIds = new Set(errors.map((e) => e.id));
      remaining = remaining.filter((q) => errIds.has(q.id));
      if (remaining.length > 0) await sleep(600 * attempt);
    } catch {
      await sleep(1000 * attempt);
    }
  }

  // Fallback chạy lẻ từng câu còn lỗi
  if (remaining.length > 0 && batch.length > 1) {
    const stillFailed = [];
    for (const single of remaining) {
      let ok = false;
      for (let attempt = 1; attempt <= 2 && !ok; attempt += 1) {
        try {
          const { results } = await tryOnce([single], `${batchTag}-s-${single.id.slice(0, 6)}-a${attempt}`);
          if (results.length === 1) {
            collected.push({ ...results[0], source: "muse" });
            ok = true;
          } else {
            await sleep(500 * attempt);
          }
        } catch {
          await sleep(800 * attempt);
        }
      }
      if (!ok) stillFailed.push(single);
    }
    remaining = stillFailed;
  }

  // Fallback cuối: khớp từ khóa cục bộ bằng selectBestPrinciple
  for (const q of remaining) {
    const fb = resolveQuestionTheoryRefs({ ...q, theory_refs: [] }, curriculum);
    if (fb.length > 0) {
      collected.push({
        id: q.id,
        source: "fallback-matcher",
        refs: fb.slice(0, 1).map((r) => ({
          chapter: r.chapter,
          topic: r.topic,
          anchor: r.anchor,
          quote: "",
        })),
      });
    }
  }

  return collected;
}

async function runStage(opts) {
  ensureBackupDir();
  const stagingFile = getStagingFile(opts.scope);
  const client = createTursoClient();
  const [curriculum, { subjectName, questions }] = await Promise.all([
    loadCurriculumWithOverrides(client),
    fetchTargetQuestions(client, opts.scope, opts.limit),
  ]);

  console.log(`[LINK-STAGE] Môn: ${subjectName} | Scope: ${opts.scope} | Tổng câu: ${questions.length}`);
  const existingMap = opts.resume ? loadStagingMap(stagingFile) : new Map();
  if (!opts.resume && fs.existsSync(stagingFile)) {
    fs.unlinkSync(stagingFile);
  }
  const pending = questions.filter((q) => !existingMap.has(q.id));
  console.log(`[LINK-STAGE] Đã có checkpoint: ${existingMap.size} | Cần xử lý: ${pending.length}`);

  const groupMap = new Map();
  for (const q of pending) {
    const key = `${q.chapter}|||${q.topic}`;
    if (!groupMap.has(key)) groupMap.set(key, []);
    groupMap.get(key).push(q);
  }

  const tasks = [];
  for (const [key, list] of groupMap.entries()) {
    const [rawChapter, rawTopic] = key.split("|||");
    const entry = getTopicTheory(curriculum, rawChapter, rawTopic);
    if (!entry?.topicData) {
      console.log(`[LINK-STAGE] Bỏ qua nhóm không khớp curriculum: ${rawChapter} · ${rawTopic} (${list.length} câu)`);
      continue;
    }
    const anchors = extractTopicAnchors(entry.topicData);
    const validAnchorSet = new Set(anchors.map((a) => a.anchor));
    for (let i = 0; i < list.length; i += opts.batchSize) {
      tasks.push({
        curriculum,
        chapter: entry.stage.chapter,
        topic: entry.topicData.topic,
        anchors,
        validAnchorSet,
        batch: list.slice(i, i + opts.batchSize),
        batchTag: `tl${tasks.length + 1}`,
      });
    }
  }

  let doneCount = existingMap.size;
  let fallbackCount = 0;
  if (tasks.length > 0) {
    console.log(`[LINK-STAGE] Chạy ${tasks.length} lô (batchSize=${opts.batchSize}, concurrency=${opts.concurrency})...`);
    await runWithConcurrency(tasks, opts.concurrency, async (task, idx, total) => {
      const collected = await processBatch(task);
      appendStaging(stagingFile, collected);
      doneCount += collected.length;
      const fb = collected.filter((r) => r.source !== "muse").length;
      fallbackCount += fb;
      console.log(
        `[Batch ${idx + 1}/${total}] ${task.topic} | ok=${collected.length}/${task.batch.length}` +
          (fb ? ` (fallback=${fb})` : "") +
          ` | tổng đạt=${doneCount}/${questions.length}`
      );
    });
  }

  const finalMap = loadStagingMap(stagingFile);
  console.log(`[LINK-STAGE] Hoàn tất: ${finalMap.size}/${questions.length} câu đã liên kết (fallback mới=${fallbackCount}).`);
}

async function runApply(opts) {
  ensureBackupDir();
  const stagingFile = getStagingFile(opts.scope);
  if (!fs.existsSync(stagingFile)) {
    throw new Error(`Không tìm thấy file staging: ${stagingFile}. Hãy chạy --stage trước.`);
  }
  const stagedMap = loadStagingMap(stagingFile);
  const stagedList = Array.from(stagedMap.values());
  if (stagedList.length === 0) {
    throw new Error("File staging rỗng.");
  }

  const client = createTursoClient();

  // Đảm bảo cột theory_refs tồn tại trên DB thật
  try {
    await client.execute("ALTER TABLE questions ADD COLUMN theory_refs TEXT DEFAULT '[]';");
    console.log("[LINK-APPLY] Đã thêm cột theory_refs vào bảng questions.");
  } catch {
    console.log("[LINK-APPLY] Cột theory_refs đã tồn tại.");
  }

  // Auto-Backup bảng questions (+ .sha256)
  console.log("[LINK-APPLY] Đang Auto-Backup bảng questions...");
  const qRes = await client.execute(`SELECT * FROM ${await questionReadRelation(client)}`);
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `db_backup_theory_links_${ts}.json`);
  const payload = JSON.stringify({
    created_at: new Date().toISOString(),
    counts: { questions: qRes.rows.length },
    data: { questions: qRes.rows },
  });
  fs.writeFileSync(backupFile, payload, "utf8");
  const sha = crypto.createHash("sha256").update(payload).digest("hex");
  fs.writeFileSync(`${backupFile}.sha256`, `${sha}  ${path.basename(backupFile)}\n`, "utf8");
  console.log(`[LINK-APPLY] Đã sao lưu an toàn: ${backupFile} (sha256: ${sha.slice(0, 12)}...)`);

  // Cập nhật theo lô 25 câu
  const CHUNK = 25;
  let updated = 0;
  for (let i = 0; i < stagedList.length; i += CHUNK) {
    const chunk = stagedList.slice(i, i + CHUNK);
    const stmts = chunk.map((rec) => ({
      sql: "UPDATE questions SET theory_refs = ? WHERE id = ?",
      args: [JSON.stringify(rec.refs), rec.id],
    }));
    await client.batch(stmts, "write");
    updated += chunk.length;
  }
  console.log(`[LINK-APPLY] Đã cập nhật theory_refs cho ${updated} câu hỏi!`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.stage && !opts.apply) {
    console.error("Vui lòng chỉ định --stage và/hoặc --apply.");
    process.exit(1);
  }
  if (opts.stage) await runStage(opts);
  if (opts.apply) await runApply(opts);
}

main().catch((err) => {
  console.error("[THEORY LINK ERROR]:", err);
  process.exit(1);
});
