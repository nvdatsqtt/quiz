import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";

export const dynamic = "force-dynamic";

function mapQuizRow(row, includeQuestions = false) {
  let questions = [];
  let sourceCriteria = {};
  try {
    const parsed = JSON.parse(String(row.questions_json || "[]"));
    if (Array.isArray(parsed)) questions = parsed;
  } catch {
    questions = [];
  }
  try {
    sourceCriteria = JSON.parse(String(row.source_criteria_json || "{}"));
  } catch {
    sourceCriteria = {};
  }

  return {
    id: String(row.id),
    username: String(row.username),
    subject: String(row.subject),
    title: String(row.title),
    focusSummary: String(row.focus_summary || ""),
    sourceCriteria,
    questionCount: questions.length,
    ...(includeQuestions ? { questions } : {}),
    attemptsCount: Number(row.attempts_count || 0),
    bestScorePct: Number(row.best_score_pct || 0),
    lastScorePct: Number(row.last_score_pct || 0),
    lastPracticedAt: String(row.last_practiced_at || ""),
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

/**
 * API GET /api/custom-quizzes?username=&subject=&id=
 * Trả danh sách bộ đề cá nhân của tài khoản, hoặc chi tiết 1 bộ đề nếu truyền `id`.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const subject = String(searchParams.get("subject") || "all").trim();
    const id = String(searchParams.get("id") || "").trim();

    if (!username) {
      return NextResponse.json({ error: "Thiếu tham số username." }, { status: 400 });
    }

    if (id) {
      const res = await client.execute({
        sql: `SELECT * FROM user_custom_quizzes WHERE id = ? AND lower(username) = ? LIMIT 1;`,
        args: [id, username.toLowerCase()],
      });
      if (res.rows.length === 0) {
        return NextResponse.json({ error: "Không tìm thấy bộ đề cá nhân." }, { status: 404 });
      }
      return NextResponse.json({ item: mapQuizRow(res.rows[0], true) });
    }

    const isAll = !subject || subject.toLowerCase() === "all";
    const res = await client.execute(
      isAll
        ? {
            sql: `SELECT * FROM user_custom_quizzes WHERE lower(username) = ? ORDER BY updated_at DESC LIMIT 50;`,
            args: [username.toLowerCase()],
          }
        : {
            sql: `SELECT * FROM user_custom_quizzes WHERE lower(username) = ? AND lower(subject) = lower(?) ORDER BY updated_at DESC LIMIT 50;`,
            args: [username.toLowerCase(), subject],
          }
    );

    return NextResponse.json({
      items: res.rows.map((r) => mapQuizRow(r, false)),
    });
  } catch (error) {
    console.error("[API GET /api/custom-quizzes Error]:", error?.message || error);
    return NextResponse.json({ error: "Không thể tải danh sách bộ đề cá nhân." }, { status: 500 });
  }
}

/**
 * API PUT /api/custom-quizzes
 * Cập nhật thành tích sau khi học viên luyện xong 1 bộ đề cá nhân.
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const id = String(body?.id || "").trim();
    const username = String(body?.username || "").trim();
    const correctCount = Math.max(0, Number(body?.correctCount || 0));
    const totalCount = Math.max(1, Number(body?.totalCount || 1));

    if (!id || !username) {
      return NextResponse.json({ error: "Thiếu id hoặc username." }, { status: 400 });
    }

    const existing = await client.execute({
      sql: `SELECT attempts_count, best_score_pct FROM user_custom_quizzes WHERE id = ? AND lower(username) = ? LIMIT 1;`,
      args: [id, username.toLowerCase()],
    });
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy bộ đề." }, { status: 404 });
    }

    const scorePct = Math.min(100, Math.max(0, Math.round((correctCount / totalCount) * 100)));
    const nextAttempts = Number(existing.rows[0].attempts_count || 0) + 1;
    const nextBest = Math.max(Number(existing.rows[0].best_score_pct || 0), scorePct);
    const nowIso = new Date().toISOString();

    await client.execute({
      sql: `UPDATE user_custom_quizzes
            SET attempts_count = ?, best_score_pct = ?, last_score_pct = ?, last_practiced_at = ?, updated_at = ?
            WHERE id = ? AND lower(username) = ?;`,
      args: [nextAttempts, nextBest, scorePct, nowIso, nowIso, id, username.toLowerCase()],
    });

    return NextResponse.json({
      ok: true,
      attemptsCount: nextAttempts,
      bestScorePct: nextBest,
      lastScorePct: scorePct,
      lastPracticedAt: nowIso,
    });
  } catch (error) {
    console.error("[API PUT /api/custom-quizzes Error]:", error?.message || error);
    return NextResponse.json({ error: "Không thể cập nhật kết quả luyện tập." }, { status: 500 });
  }
}

/**
 * API DELETE /api/custom-quizzes?id=&username=
 * Xóa 1 bộ đề cá nhân thuộc đúng tài khoản hiện tại.
 */
export async function DELETE(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const id = String(searchParams.get("id") || "").trim();
    const username = String(searchParams.get("username") || "").trim();

    if (!id || !username) {
      return NextResponse.json({ error: "Thiếu id hoặc username." }, { status: 400 });
    }

    await client.execute({
      sql: `DELETE FROM user_custom_quizzes WHERE id = ? AND lower(username) = ?;`,
      args: [id, username.toLowerCase()],
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[API DELETE /api/custom-quizzes Error]:", error?.message || error);
    return NextResponse.json({ error: "Không thể xóa bộ đề cá nhân." }, { status: 500 });
  }
}
