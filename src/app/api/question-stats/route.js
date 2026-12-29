import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { computeSm2Update } from "@/lib/spacedRepetition";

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
      sql: "SELECT question_stats FROM users WHERE username = ?",
      args: [username]
    });

    const userRow = userResult.rows[0];
    if (!userRow) {
      return NextResponse.json([]);
    }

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

    const subjectQuestions = qResult.rows;
    const statsResponse = [];

    stats.forEach(item => {
      const qMatch = subjectQuestions.find(q => q.id === item.id);
      if (qMatch) {
        statsResponse.push({
          id: qMatch.id,
          question_text: qMatch.question,
          appears_count: item.countMeet || 0,
          wrong_count: item.countCorrect !== undefined ? (item.countCorrect < 0 ? -item.countCorrect : 0) : 0, // Fallback for UI if needed
          countMeet: item.countMeet || 0,
          countCorrect: item.countCorrect || 0,
          nextReviewAt: item.nextReviewAt || null,
          intervalDays: Number.isFinite(Number(item.intervalDays)) ? Number(item.intervalDays) : 0,
          easeFactor: Number.isFinite(Number(item.easeFactor)) ? Number(item.easeFactor) : 2.5,
          repetitions: Number.isFinite(Number(item.repetitions)) ? Number(item.repetitions) : 0,
          lastReviewedAt: item.lastReviewedAt || null,
        });
      }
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
      sql: "SELECT question_stats FROM users WHERE username = ?",
      args: [username]
    });

    const userRow = userResult.rows[0];
    if (!userRow) {
      return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
    }

    let stats = [];
    try {
      stats = JSON.parse(userRow.question_stats || "[]");
      if (!Array.isArray(stats)) stats = [];
    } catch (e) {
      stats = [];
    }

    clientStats.forEach((s, idx) => {
      const cleanStatText = stripHtml(s.question_text || "");
      const qId = s.id || qMap[cleanStatText] || qMap[(s.question_text || "").trim()];

      if (!qId) {
        console.warn(`[Stats Sync Warning]: Không tìm thấy ID cho câu: "${(s.question_text || "").substring(0, 30)}..."`);
        return;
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

      if (s.isAnswered || s.isEncountered) {
        entry.countMeet += 1;
      }

      if (s.isAnswered) {
        if (s.isCorrect === true) {
          entry.countCorrect += 1;
          entry.correctCount += 1;
          entry.recentOutcomes.push("C");
        } else if (s.isCorrect === false) {
          const prevOutcome = entry.recentOutcomes[entry.recentOutcomes.length - 1];
          if (prevOutcome === "C") entry.regressedCount += 1;
          entry.countCorrect -= 1;
          entry.wrongCount += 1;
          entry.recentOutcomes.push("W");
        }
        entry.recentOutcomes = entry.recentOutcomes.slice(-15);

        // Cập nhật lịch lặp lại ngắt quãng SM-2 ngay trong object JSON của câu hỏi
        if (s.isCorrect === true || s.isCorrect === false) {
          const sm2 = computeSm2Update(entry, { isCorrect: s.isCorrect });
          Object.assign(entry, sm2);

          // Ghi log chi tiết từng lần trả lời vào bảng user_question_attempts
          const attemptId = cleanSourceRef
            ? `${cleanSourceRef}:${idx}:${qId}`
            : `live:${Date.now()}:${idx}:${qId}`;
          attemptStatements.push({
            sql: `INSERT OR IGNORE INTO user_question_attempts
                  (id, username, subject, question_id, is_correct, selected_text, source_mode, source_ref, answered_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            args: [
              attemptId,
              username,
              cleanSubject,
              qId,
              s.isCorrect ? 1 : 0,
              String(s.selectedText ?? "").slice(0, 400),
              cleanSourceMode,
              cleanSourceRef,
              nowIso,
            ],
          });
        }
      } else if (s.isEncountered) {
        entry.skipCount += 1;
      }
    });

    await client.execute({
      sql: "UPDATE users SET question_stats = ? WHERE username = ?",
      args: [JSON.stringify(stats), username]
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
