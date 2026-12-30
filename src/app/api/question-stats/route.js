import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { computeSm2Update } from "@/lib/spacedRepetition";
import {
  mergeQuestionStatsWithAttempts,
  normalizeStatInput,
} from "@/lib/questionStatsUtils";

export const dynamic = 'force-dynamic';

let isDbInitialized = false;

async function ensureDb() {
  if (!isDbInitialized) {
    await initDb();
    // Đảm bảo cột question_stats tồn tại
    try {
      await client.execute("ALTER TABLE users ADD COLUMN question_stats TEXT;");
      console.log("[Turso Database]: Đã tự động thêm cột question_stats vào bảng users!");
    } catch (e) {
      // Bỏ qua lỗi nếu cột đã tồn tại
    }
    isDbInitialized = true;
  }
}

const stripHtml = (html) => html ? html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() : '';

/**
 * API GET: Lấy thống kê câu hỏi của user từ question_stats.
 */
export async function GET(request) {
  try {
    await ensureDb();

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const subjectName = searchParams.get("subject");

    if (!username || !subjectName) {
      return NextResponse.json(
        { error: "Thiếu tham số bắt buộc username hoặc subject" },
        { status: 400 }
      );
    }

    const userResult = await client.execute({
      sql: "SELECT username, question_stats FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
      args: [username]
    });

    const userRow = userResult.rows[0];
    if (!userRow) {
      return NextResponse.json([]);
    }

    const canonicalUsername = String(userRow.username || username);
    let stats = [];
    try {
      stats = JSON.parse(userRow.question_stats || "[]");
      if (!Array.isArray(stats)) stats = [];
    } catch (e) {
      stats = [];
    }

    const qResult = await client.execute({
      sql: `SELECT q.id, q.question
            FROM questions q
            JOIN subjects s ON q.subject_id = s.id
            WHERE LOWER(s.name) = LOWER(?)`,
      args: [subjectName]
    });
    const subjectQuestions = qResult.rows || [];

    // Tổng hợp thêm số lượt Đúng/Sai chính xác từ bảng user_question_attempts (gồm cả làm câu biến thể)
    const exactAttemptsMap = new Map();
    try {
      const attRes = await client.execute({
        sql: `SELECT question_id,
                     SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS exact_correct,
                     SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) AS exact_wrong
              FROM user_question_attempts
              WHERE lower(username) = ? AND lower(subject) = ?
              GROUP BY question_id`,
        args: [canonicalUsername.trim().toLowerCase(), subjectName.trim().toLowerCase()],
      });
      for (const r of attRes.rows) {
        exactAttemptsMap.set(String(r.question_id), {
          correct: Number(r.exact_correct || 0),
          wrong: Number(r.exact_wrong || 0),
        });
      }
    } catch {
      // Tương thích ngược nếu bảng chưa có dữ liệu
    }

    const statsResponse = mergeQuestionStatsWithAttempts({
      stats,
      subjectQuestions,
      exactAttemptsMap,
    });

    return NextResponse.json(statsResponse);
  } catch (error) {
    console.error("[API GET Question Stats Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * API POST: Cập nhật countMeet và countCorrect vào question_stats
 */
export async function POST(request) {
  try {
    await ensureDb();
    const data = await request.json();

    const {
      username,
      stats: clientStats,
      subject = "",
      sourceMode = "quiz",
      sourceRef = "",
    } = data;

    if (!username || !Array.isArray(clientStats)) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ" },
        { status: 400 }
      );
    }

    if (clientStats.length === 0) {
      return NextResponse.json({ success: true, message: "Không có thống kê để cập nhật." });
    }

    const cleanSubject = String(subject || "").trim().slice(0, 120);
    const cleanSourceMode = String(sourceMode || "quiz").trim().slice(0, 40) || "quiz";
    const cleanSourceRef = String(sourceRef || "").trim().slice(0, 120);
    const nowIso = new Date().toISOString();
    const attemptStatements = [];

    const allQsResult = await client.execute("SELECT id, question FROM questions");
    const qMap = {};
    allQsResult.rows.forEach(q => {
      if (q.question) {
        const cleanText = stripHtml(q.question);
        qMap[cleanText] = q.id;
        qMap[q.question.trim()] = q.id;
      }
    });

    const userResult = await client.execute({
      sql: "SELECT username, question_stats FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
      args: [username]
    });

    const userRow = userResult.rows[0];
    if (!userRow) {
      return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
    }

    const canonicalUsername = String(userRow.username || username);
    let stats = [];
    try {
      stats = JSON.parse(userRow.question_stats || "[]");
      if (!Array.isArray(stats)) stats = [];
    } catch (e) {
      stats = [];
    }

    // Nếu có sourceRef và có phần tử ghi nhận lượt mới, đọc sẵn các attemptId đã tồn tại để chặn cộng trùng vào question_stats
    const existingAttemptIds = new Set();
    const hasNonFinalizeItem = clientStats.some((item) => !normalizeStatInput(item).finalizeOnly);
    if (cleanSourceRef && hasNonFinalizeItem) {
      const existingAttRes = await client.execute({
        sql: "SELECT id FROM user_question_attempts WHERE LOWER(username) = LOWER(?) AND source_ref = ?",
        args: [canonicalUsername, cleanSourceRef],
      });
      for (const row of existingAttRes.rows) {
        if (row?.id) existingAttemptIds.add(String(row.id));
      }
    }

    clientStats.forEach((s, idx) => {
      const normalized = normalizeStatInput(s);
      const cleanStatText = stripHtml(s.question_text || "");
      const qId = s.id || qMap[cleanStatText] || qMap[(s.question_text || "").trim()];

      if (!qId) {
        console.warn(`[Stats Sync Warning]: Không tìm thấy ID cho câu: "${(s.question_text || "").substring(0, 30)}..."`);
        return;
      }

      // Chặn cộng dồn lặp lại nếu attemptId của lượt làm này đã được ghi nhận trước đó trong user_question_attempts
      if (!normalized.finalizeOnly && cleanSourceRef) {
        const checkIdx = normalized.attemptIndex !== null ? normalized.attemptIndex : idx;
        const candidateAttemptId = `${cleanSourceRef}:${checkIdx}:${qId}`;
        if (existingAttemptIds.has(candidateAttemptId)) {
          return;
        }
      }

      let existingIndex = stats.findIndex(item => item.id === qId);
      if (existingIndex === -1) {
        stats.push({ id: qId, countMeet: 0, countCorrect: 0 });
        existingIndex = stats.length - 1;
      }

      const entry = stats[existingIndex];
      if (!Array.isArray(entry.recentOutcomes)) entry.recentOutcomes = [];
      entry.correctCount = Number(entry.correctCount || 0);
      entry.wrongCount = Number(entry.wrongCount || 0);
      entry.skipCount = Number(entry.skipCount || 0);
      entry.regressedCount = Number(entry.regressedCount || 0);

      // Pha 2 (finalizeOnly): chỉ cập nhật lại lịch SM-2 dựa trên snapshot trước lượt trả lời,
      // tuyệt đối không cộng trùng countMeet/countCorrect hay ghi trùng user_question_attempts.
      if (normalized.finalizeOnly) {
        if (normalized.quality !== null) {
          const baseForSm2 = entry._sm2Base || entry;
          const sm2 = computeSm2Update(baseForSm2, {
            isCorrect:
              normalized.isCorrect !== null
                ? normalized.isCorrect
                : normalized.quality >= 3,
            quality: normalized.quality,
            guardSameDay: true,
          });
          Object.assign(entry, sm2);
        }
        return;
      }

      if (normalized.isAnswered || normalized.isEncountered) {
        entry.countMeet += 1;
      }

      if (normalized.isAnswered) {
        if (normalized.isCorrect === true) {
          entry.countCorrect += 1;
          entry.correctCount += 1;
          entry.recentOutcomes.push("C");
        } else if (normalized.isCorrect === false) {
          const prevOutcome = entry.recentOutcomes[entry.recentOutcomes.length - 1];
          if (prevOutcome === "C") entry.regressedCount += 1;
          entry.countCorrect -= 1;
          entry.wrongCount += 1;
          entry.recentOutcomes.push("W");
        }
        entry.recentOutcomes = entry.recentOutcomes.slice(-15);

        // Cập nhật lịch lặp lại ngắt quãng SM-2 ngay trong object JSON của câu hỏi
        if (normalized.isCorrect === true || normalized.isCorrect === false) {
          // Lưu lại snapshot SM-2 nền trước lượt trả lời để Pha 2 (finalizeOnly) tái tính chính xác
          entry._sm2Base = {
            repetitions: entry.repetitions,
            intervalDays: entry.intervalDays,
            easeFactor: entry.easeFactor,
            lastReviewedAt: entry.lastReviewedAt,
            nextReviewAt: entry.nextReviewAt,
            countCorrect: entry.countCorrect,
          };
          const sm2 = computeSm2Update(entry, {
            isCorrect: normalized.isCorrect,
            quality: normalized.quality ?? undefined,
            guardSameDay: true,
          });
          Object.assign(entry, sm2);

          // Dùng attemptIndex tường minh (khi gửi từng câu rời) để khớp khóa chính chống trùng lúc nộp bài
          const itemIdx = normalized.attemptIndex !== null ? normalized.attemptIndex : idx;
          const attemptId = cleanSourceRef
            ? `${cleanSourceRef}:${itemIdx}:${qId}`
            : `live:${Date.now()}:${itemIdx}:${qId}`;
          attemptStatements.push({
            sql: `INSERT OR IGNORE INTO user_question_attempts
                  (id, username, subject, question_id, is_correct, selected_text, source_mode, source_ref, answered_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            args: [
              attemptId,
              canonicalUsername,
              cleanSubject,
              qId,
              normalized.isCorrect ? 1 : 0,
              normalized.selectedText,
              cleanSourceMode,
              cleanSourceRef,
              nowIso,
            ],
          });
        }
      } else if (normalized.isEncountered) {
        entry.skipCount += 1;
      }
    });

    await client.execute({
      sql: "UPDATE users SET question_stats = ? WHERE username = ?",
      args: [JSON.stringify(stats), canonicalUsername]
    });

    if (attemptStatements.length > 0) {
      for (let i = 0; i < attemptStatements.length; i += 100) {
        await client.batch(attemptStatements.slice(i, i + 100), "write");
      }
    }

    return NextResponse.json({
      success: true,
      count: clientStats.length,
      attemptsLogged: attemptStatements.length,
    });
  } catch (error) {
    console.error("[API POST Question Stats Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
