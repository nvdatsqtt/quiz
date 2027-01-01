#!/usr/bin/env node
import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Công cụ CLI chuẩn hóa ngân hàng câu hỏi MMT (666 câu Core) & Lý thuyết 5 Chương · 35 Chuyên đề
 * thông qua Muse2API (https://muse.sqtt.site/v1/chat/completions).
 *
 * Hai pha an toàn:
 *   1) --stage: Gọi Muse2API theo từng nhóm (chapter, topic) kèm nguyên văn thẻ lý thuyết chuyên đề,
 *               lưu checkpoint vào backups/curator_mmt_core_staging.jsonl (hỗ trợ --resume)
 *               và tổng hợp bản vá lý thuyết vào backups/curator_mmt_theory_patches.json.
 *   2) --apply: Auto-Backup toàn bộ 5 bảng Turso DB (+ .sha256) theo db-backup-policy.md,
 *               cập nhật questions, upsert theory_overrides và ghi đồng bộ vào
 *               src/data/mmt-curriculum/chapters/ch1.js..ch5.js.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";
import { parseSseLine, resolveAiConfig } from "../src/lib/aiClient.js";
import { parseTheorySuggestionJson } from "../src/lib/aiPrompts.js";
import { makeTheoryOverrideId } from "../src/lib/theorySync.js";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";
import {
  applyTheoryPatchToTopic,
  buildBatchCurateMessages,
  buildTheoryGapPatchMessages,
  formatTopicTheoryForCurator,
  parseAndValidateBatchCurateJson,
} from "../src/lib/curatorUtils.js";

const SUBJECT_NAME = "Mạng Máy tính";
const CURATOR_USER_ID = "quiz:batch_curator_mmt";
const BACKUP_DIR = path.resolve("backups");
const CHAPTER_FILE_MAP = {
  ch1: { file: "src/data/mmt-curriculum/chapters/ch1.js", exportName: "CH1_TOPICS" },
  ch2: { file: "src/data/mmt-curriculum/chapters/ch2.js", exportName: "CH2_TOPICS" },
  ch3: { file: "src/data/mmt-curriculum/chapters/ch3.js", exportName: "CH3_TOPICS" },
  ch4: { file: "src/data/mmt-curriculum/chapters/ch4.js", exportName: "CH4_TOPICS" },
  ch5: { file: "src/data/mmt-curriculum/chapters/ch5.js", exportName: "CH5_TOPICS" },
};

function parseArgs(argv) {
  const opts = {
    scope: "core",
    batchSize: 4,
    concurrency: 3,
    limit: 0,
    resume: false,
    stage: false,
    apply: false,
    skipTheory: false,
  };
  for (const arg of argv) {
    if (arg === "--stage") opts.stage = true;
    else if (arg === "--apply") opts.apply = true;
    else if (arg === "--resume") opts.resume = true;
    else if (arg === "--skip-theory") opts.skipTheory = true;
    else if (arg.startsWith("--scope=")) opts.scope = arg.split("=")[1].trim().toLowerCase();
    else if (arg.startsWith("--batch-size=")) opts.batchSize = Math.max(1, Number(arg.split("=")[1]) || 4);
    else if (arg.startsWith("--concurrency=")) opts.concurrency = Math.max(1, Number(arg.split("=")[1]) || 3);
    else if (arg.startsWith("--limit=")) opts.limit = Math.max(0, Number(arg.split("=")[1]) || 0);
  }
  return opts;
}

function getStagingPaths(scope) {
  return {
    stagingFile: path.join(BACKUP_DIR, `curator_mmt_${scope}_staging.jsonl`),
    theoryPatchFile: path.join(BACKUP_DIR, `curator_mmt_${scope}_theory_patches.json`),
    summaryFile: path.join(BACKUP_DIR, `curator_mmt_${scope}_summary.json`),
  };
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

/**
 * Gọi Muse2API dạng SSE streaming và gom toàn bộ delta.content thành chuỗi phản hồi hoàn chỉnh.
 * @param {Array<{role: string, content: string}>} messages
 * @param {Object} options `{ temperature, timeoutMs, sessionId }`
 * @returns {Promise<string>}
 */
async function callMuseStream(messages, { temperature = 0.25, timeoutMs = 120000, sessionId = "" } = {}) {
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
    "X-User-Id": CURATOR_USER_ID,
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
        user: CURATOR_USER_ID,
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
        if (!parsed) continue;
        if (parsed.done) continue;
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

function loadExistingStagingMap(stagingFile) {
  const map = new Map();
  if (!fs.existsSync(stagingFile)) return map;
  const lines = fs.readFileSync(stagingFile, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const rec = JSON.parse(trimmed);
      if (rec?.id) map.set(String(rec.id), rec);
    } catch {
      // Bỏ qua dòng hỏng nếu bị ngắt đột ngột giữa chừng
    }
  }
  return map;
}

function appendStagingRecords(stagingFile, records) {
  if (!records || records.length === 0) return;
  const text = records.map((r) => JSON.stringify(r)).join("\n") + "\n";
  fs.appendFileSync(stagingFile, text, "utf8");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchTargetQuestions(client, scope, limit) {
  const subjRes = await client.execute("SELECT id, name FROM subjects");
  const mmt = subjRes.rows.find((r) => /mạng máy tính|mang may tinh/i.test(String(r.name)));
  if (!mmt) throw new Error("Không tìm thấy môn học Mạng Máy tính trong bảng subjects.");

  const qRes = await client.execute({
    sql: `SELECT id, question, options, answer, hint_text, chapter, topic, source_tier, q_type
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
      q_type: String(r.q_type || "theory"),
    };
  });

  if (scope === "core") {
    rows = rows.filter((r) => r.source_tier !== "tier4");
  } else if (scope === "broken") {
    rows = rows.filter(
      (r) =>
        r.source_tier !== "tier4" &&
        /chứa chi tiết không chính xác|Giá trị\/thông số \(/.test(r.hint_text)
    );
  }

  if (limit > 0) {
    rows = rows.slice(0, limit);
  }

  return { subjectId: String(mmt.id), subjectName: String(mmt.name), questions: rows };
}

/**
 * Chạy xử lý 1 lô câu hỏi kèm cơ chế retry 2 lần; nếu vẫn thiếu/lỗi thì tách chạy lẻ từng câu.
 */
async function processBatchWithFallback({ chapter, topic, theoryText, batch, batchTag }) {
  const tryOnce = async (qs, tag) => {
    const messages = buildBatchCurateMessages({
      subject: SUBJECT_NAME,
      chapter,
      topic,
      theoryText,
      batchQuestions: qs,
    });
    const raw = await callMuseStream(messages, {
      temperature: 0.25,
      timeoutMs: 120000,
      sessionId: `curate-${tag}-${Date.now()}`,
    });
    return parseAndValidateBatchCurateJson(raw, qs);
  };

  let remaining = [...batch];
  const collected = [];
  const lastErrors = new Map();

  for (let attempt = 1; attempt <= 2 && remaining.length > 0; attempt += 1) {
    try {
      const { results, errors } = await tryOnce(remaining, `${batchTag}-a${attempt}`);
      collected.push(...results);
      const errIds = new Set(errors.map((e) => e.id));
      for (const e of errors) lastErrors.set(e.id, e.reason);
      remaining = remaining.filter((q) => errIds.has(q.id));
      if (remaining.length > 0) await sleep(800 * attempt);
    } catch (err) {
      for (const q of remaining) lastErrors.set(q.id, err.message);
      await sleep(1200 * attempt);
    }
  }

  // Fallback chạy lẻ từng câu còn lỗi nếu batch > 1
  if (remaining.length > 0 && batch.length > 1) {
    for (const single of remaining) {
      let ok = false;
      for (let attempt = 1; attempt <= 2 && !ok; attempt += 1) {
        try {
          const { results, errors } = await tryOnce([single], `${batchTag}-single-${single.id.slice(0, 6)}-a${attempt}`);
          if (results.length === 1) {
            collected.push(results[0]);
            lastErrors.delete(single.id);
            ok = true;
          } else {
            lastErrors.set(single.id, errors[0]?.reason || "Lỗi không xác định");
            await sleep(700 * attempt);
          }
        } catch (err) {
          lastErrors.set(single.id, err.message);
          await sleep(1000 * attempt);
        }
      }
    }
  }

  const failed = batch
    .filter((q) => !collected.some((c) => c.id === q.id))
    .map((q) => ({ id: q.id, reason: lastErrors.get(q.id) || "Không có kết quả" }));

  return { collected, failed };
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

async function runStage(opts) {
  ensureBackupDir();
  const { stagingFile, theoryPatchFile } = getStagingPaths(opts.scope);
  const client = createTursoClient();
  const { subjectName, questions } = await fetchTargetQuestions(client, opts.scope, opts.limit);
  console.log(`[STAGE] Môn: ${subjectName} | Scope: ${opts.scope} | Tổng câu hỏi mục tiêu: ${questions.length}`);

  const existingMap = opts.resume ? loadExistingStagingMap(stagingFile) : new Map();
  if (!opts.resume && fs.existsSync(stagingFile)) {
    fs.unlinkSync(stagingFile);
  }
  const pending = questions.filter((q) => !existingMap.has(q.id));
  console.log(`[STAGE] Đã có checkpoint: ${existingMap.size} | Cần xử lý: ${pending.length}`);

  // Gom câu hỏi theo từng cặp (chapter, topic)
  const groupMap = new Map();
  for (const q of pending) {
    const key = `${q.chapter}|||${q.topic}`;
    if (!groupMap.has(key)) groupMap.set(key, []);
    groupMap.get(key).push(q);
  }

  const tasks = [];
  for (const [key, list] of groupMap.entries()) {
    const [chapter, topic] = key.split("|||");
    const theoryEntry = getTopicTheory(MMT_CURRICULUM, chapter, topic);
    const theoryText = formatTopicTheoryForCurator(theoryEntry?.stage, theoryEntry?.topicData);
    for (let i = 0; i < list.length; i += opts.batchSize) {
      tasks.push({
        chapter,
        topic,
        theoryText,
        batch: list.slice(i, i + opts.batchSize),
        batchTag: `g${tasks.length + 1}`,
      });
    }
  }

  let doneCount = existingMap.size;
  const allFailures = [];
  let rewriteCount = 0;

  if (tasks.length > 0) {
    console.log(`[STAGE] Bắt đầu chạy ${tasks.length} lô (batchSize=${opts.batchSize}, concurrency=${opts.concurrency})...`);
    await runWithConcurrency(tasks, opts.concurrency, async (task, idx, total) => {
      const { collected, failed } = await processBatchWithFallback(task);
      appendStagingRecords(stagingFile, collected);
      doneCount += collected.length;
      rewriteCount += collected.filter((r) => r.needs_rewrite).length;
      if (failed.length > 0) allFailures.push(...failed);
      console.log(
        `[Batch ${idx + 1}/${total}] ${task.topic} | ok=${collected.length}/${task.batch.length}` +
          (failed.length ? ` | fail=${failed.length}` : "") +
          ` | tổng đạt=${doneCount}/${questions.length}`
      );
    });
  }

  const finalMap = loadExistingStagingMap(stagingFile);
  console.log(`[STAGE] Hoàn tất câu hỏi: ${finalMap.size}/${questions.length} đạt | rewrite=${rewriteCount} (mới) | thất bại lượt này=${allFailures.length}`);
  if (allFailures.length > 0) {
    console.log("[STAGE] Danh sách lỗi (tối đa 15):", allFailures.slice(0, 15));
  }

  // Pha tổng hợp bản vá Lý thuyết từ theory_missing_point
  if (!opts.skipTheory) {
    const gapByKey = new Map();
    for (const rec of finalMap.values()) {
      if (!rec.theory_covered && rec.theory_missing_point) {
        const key = `${rec.chapter}|||${rec.topic}`;
        if (!gapByKey.has(key)) gapByKey.set(key, []);
        gapByKey.get(key).push(rec.theory_missing_point);
      }
    }
    console.log(`[THEORY] Số chuyên đề có thiếu ý kiến thức: ${gapByKey.size}`);
    const theoryPatches = [];
    const patchEntries = Array.from(gapByKey.entries());

    await runWithConcurrency(patchEntries, Math.min(2, opts.concurrency), async ([key, points], idx, total) => {
      const [chapter, topic] = key.split("|||");
      const theoryEntry = getTopicTheory(MMT_CURRICULUM, chapter, topic);
      if (!theoryEntry?.topicData) {
        console.log(`[THEORY ${idx + 1}/${total}] Bỏ qua (không khớp curriculum): ${chapter} · ${topic}`);
        return;
      }
      try {
        const messages = buildTheoryGapPatchMessages({
          subject: SUBJECT_NAME,
          chapter: theoryEntry.stage.chapter,
          topicData: theoryEntry.topicData,
          missingPoints: points,
        });
        const raw = await callMuseStream(messages, {
          temperature: 0.2,
          timeoutMs: 90000,
          sessionId: `theory-patch-${idx + 1}-${Date.now()}`,
        });
        const parsed = parseTheorySuggestionJson(raw);
        if (parsed) {
          theoryPatches.push({
            slug: theoryEntry.stage.slug,
            chapter: theoryEntry.stage.chapter,
            topic: theoryEntry.topicData.topic,
            missingPointsCount: points.length,
            patch: parsed,
          });
          console.log(`[THEORY ${idx + 1}/${total}] OK: ${theoryEntry.topicData.topic} (${points.length} ý thiếu)`);
        } else {
          console.log(`[THEORY ${idx + 1}/${total}] Parse JSON thất bại: ${theoryEntry.topicData.topic}`);
        }
      } catch (err) {
        console.log(`[THEORY ${idx + 1}/${total}] Lỗi gọi AI (${theoryEntry.topicData.topic}): ${err.message}`);
      }
    });

    fs.writeFileSync(
      theoryPatchFile,
      JSON.stringify({ generatedAt: new Date().toISOString(), patches: theoryPatches }, null, 2),
      "utf8"
    );
    console.log(`[THEORY] Đã lưu ${theoryPatches.length} bản vá lý thuyết tại ${theoryPatchFile}`);
  }
}

/**
 * Ghi lại tệp mã nguồn chương (`ch1.js`..`ch5.js`) giữ nguyên phần comment đầu file và cấu trúc export.
 */
function writeChapterSourceFile(slug, topicsArray) {
  const meta = CHAPTER_FILE_MAP[slug];
  if (!meta) return;
  const fullPath = path.resolve(meta.file);
  const oldContent = fs.readFileSync(fullPath, "utf8");
  const exportMarker = `export const ${meta.exportName} =`;
  const markerIdx = oldContent.indexOf(exportMarker);
  const header =
    markerIdx >= 0
      ? oldContent.slice(0, markerIdx)
      : `/**\n * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — ${meta.exportName}.\n */\n\n`;
  const newContent = `${header}${exportMarker} ${JSON.stringify(topicsArray, null, 2)};\n`;
  fs.writeFileSync(fullPath, newContent, "utf8");
}

async function runApply(opts) {
  ensureBackupDir();
  const { stagingFile, theoryPatchFile, summaryFile } = getStagingPaths(opts.scope);
  if (!fs.existsSync(stagingFile)) {
    throw new Error(`Không tìm thấy file staging: ${stagingFile}. Hãy chạy --stage trước.`);
  }
  const stagedMap = loadExistingStagingMap(stagingFile);
  const stagedList = Array.from(stagedMap.values());
  if (stagedList.length === 0) {
    throw new Error("File staging rỗng, không có dữ liệu để cập nhật.");
  }

  const client = createTursoClient();
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "curate-mmt-with-muse.mjs" });

  // --- PHA 1: AUTO-BACKUP TOÀN BỘ 5 BẢNG TURSO DB + SHA-256 ---
  console.log("[APPLY] Đang Auto-Backup toàn bộ 5 bảng Turso DB...");
  const [subjectsRes, questionsRes, usersRes, historyRes, overridesRes] = await Promise.all([
    client.execute("SELECT * FROM subjects"),
    client.execute(`SELECT * FROM ${await questionReadRelation(client)}`),
    client.execute("SELECT * FROM users"),
    client.execute("SELECT * FROM quiz_history"),
    client.execute("SELECT * FROM theory_overrides"),
  ]);

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `db_backup_curator_${ts}.json`);
  const shaFile = `${backupFile}.sha256`;
  const backupPayload = {
    created_at: new Date().toISOString(),
    counts: {
      subjects: subjectsRes.rows.length,
      questions: questionsRes.rows.length,
      users: usersRes.rows.length,
      quiz_history: historyRes.rows.length,
      theory_overrides: overridesRes.rows.length,
    },
    data: {
      subjects: subjectsRes.rows,
      questions: questionsRes.rows,
      users: usersRes.rows,
      quiz_history: historyRes.rows,
      theory_overrides: overridesRes.rows,
    },
  };
  const backupJson = JSON.stringify(backupPayload);
  fs.writeFileSync(backupFile, backupJson, "utf8");
  const sha = crypto.createHash("sha256").update(backupJson).digest("hex");
  fs.writeFileSync(shaFile, `${sha}  ${path.basename(backupFile)}\n`, "utf8");
  console.log(`[APPLY] Đã sao lưu an toàn: ${backupFile} (sha256: ${sha.slice(0, 12)}...)`);

  // --- PHA 2: CẬP NHẬT QUESTIONS THEO TỪNG LÔ 25 CÂU ---
  console.log(`[APPLY] Đang cập nhật ${stagedList.length} câu hỏi lên Turso DB...`);
  let updatedQuestions = 0;
  let rewrittenQuestions = 0;
  const CHUNK = 25;
  for (let i = 0; i < stagedList.length; i += CHUNK) {
    const chunk = stagedList.slice(i, i + CHUNK);
    const statements = chunk.map((rec) => {
      if (rec.needs_rewrite) rewrittenQuestions += 1;
      return {
        sql: `UPDATE questions
              SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'approved', hint_updated_by = 'muse-curator'
              WHERE id = ?`,
        args: [
          rec.question,
          JSON.stringify(rec.options),
          rec.answer,
          rec.hint_text,
          rec.id,
        ],
      };
    });
    await client.batch(statements, "write");
    updatedQuestions += chunk.length;
  }
  console.log(`[APPLY] Đã cập nhật ${updatedQuestions} câu hỏi (trong đó chuẩn hóa lại câu hỏi/đáp án: ${rewrittenQuestions}).`);

  // --- PHA 3: CẬP NHẬT LÝ THUYẾT VÀO CẢ 2 NƠI (src/data/mmt-curriculum/chapters/ch*.js & theory_overrides) ---
  let theoryUpdatedCount = 0;
  let totalAddedPrinciples = 0;
  let totalAddedTraps = 0;
  let totalAppendedFormulas = 0;

  if (!opts.skipTheory && fs.existsSync(theoryPatchFile)) {
    const patchDoc = JSON.parse(fs.readFileSync(theoryPatchFile, "utf8"));
    const patches = Array.isArray(patchDoc?.patches) ? patchDoc.patches : [];
    const updatedTopicsBySlug = new Map();
    const overrideStatements = [];
    const updatedAt = new Date().toISOString();

    // Sao chép sâu danh sách chuyên đề gốc của 5 chương
    for (const st of MMT_CURRICULUM) {
      updatedTopicsBySlug.set(
        st.slug,
        st.topics.map((t) => JSON.parse(JSON.stringify(t)))
      );
    }

    for (const item of patches) {
      const slug = item.slug;
      const list = updatedTopicsBySlug.get(slug);
      if (!list) continue;
      const idx = list.findIndex(
        (t) => String(t.topic || "").trim().toLowerCase() === String(item.topic || "").trim().toLowerCase()
      );
      if (idx === -1) continue;

      const applied = applyTheoryPatchToTopic(list[idx], item.patch);
      if (applied.addedPrinciples === 0 && applied.addedTraps === 0 && !applied.appendedFormulas) {
        continue;
      }

      list[idx] = applied.updatedTopic;
      theoryUpdatedCount += 1;
      totalAddedPrinciples += applied.addedPrinciples;
      totalAddedTraps += applied.addedTraps;
      if (applied.appendedFormulas) totalAppendedFormulas += 1;

      const overrideId = makeTheoryOverrideId(SUBJECT_NAME, item.chapter, list[idx].topic);
      overrideStatements.push({
        sql: `INSERT OR REPLACE INTO theory_overrides
                (id, subject, chapter, topic, inherits_from, context_intro, core_principles, quick_formulas, exam_traps, updated_by, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          overrideId,
          SUBJECT_NAME,
          item.chapter,
          list[idx].topic,
          String(list[idx].inheritsFrom || ""),
          String(list[idx].contextIntro || ""),
          JSON.stringify(list[idx].corePrinciples || []),
          String(list[idx].quickFormulas || ""),
          JSON.stringify(list[idx].examTraps || []),
          "muse-curator",
          updatedAt,
        ],
      });
    }

    if (overrideStatements.length > 0) {
      await client.batch(overrideStatements, "write");
      console.log(`[APPLY] Đã upsert ${overrideStatements.length} bản ghi vào bảng theory_overrides.`);

      // Ghi đồng bộ vào mã nguồn ch1.js..ch5.js
      const touchedSlugs = new Set(patches.map((p) => p.slug));
      for (const slug of touchedSlugs) {
        if (updatedTopicsBySlug.has(slug)) {
          writeChapterSourceFile(slug, updatedTopicsBySlug.get(slug));
          console.log(`[APPLY] Đã ghi cập nhật mã nguồn: ${CHAPTER_FILE_MAP[slug]?.file}`);
        }
      }
    } else {
      console.log("[APPLY] Không có bổ sung lý thuyết mới nào cần ghi.");
    }
  }

  const summary = {
    appliedAt: new Date().toISOString(),
    scope: opts.scope,
    backupFile,
    updatedQuestions,
    rewrittenQuestions,
    theoryUpdatedTopics: theoryUpdatedCount,
    totalAddedPrinciples,
    totalAddedTraps,
    totalAppendedFormulas,
  };
  fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2), "utf8");
  console.log("[APPLY] TỔNG KẾT:", JSON.stringify(summary, null, 2));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.stage && !opts.apply) {
    console.error("Vui lòng chỉ định --stage và/hoặc --apply.");
    process.exit(1);
  }
  if (opts.stage) {
    await runStage(opts);
  }
  if (opts.apply) {
    await runApply(opts);
  }
}

main().catch((err) => {
  console.error("[CURATOR ERROR]:", err);
  process.exit(1);
});
