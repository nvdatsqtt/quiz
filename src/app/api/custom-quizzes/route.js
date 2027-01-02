import { customAnswer, recordSupplement } from "@/lib/supplementalReview";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { gradeCustomQuizAnswers, validateCustomQuizQuestions } from "@/lib/customQuizIdentity";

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

  const ready = validateCustomQuizQuestions(questions);
  return {
    id: String(row.id),
    username: String(row.username),
    subject: String(row.subject),
    title: String(row.title),
    focusSummary: String(row.focus_summary || ""),
    sourceCriteria,
    questionCount: questions.length,
    identityStatus: ready ? "ready" : "legacy_unresolved",
    ...(includeQuestions ? { questions: ready ? questions : [] } : {}),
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
  let tx;
  try {
    await initDb();
    const body = await request.json();
    const id = String(body?.id || "").trim();
    const username = String(body?.username || "").trim();
    const requestId = String(body?.requestId || "").trim();
    if (!id || !username || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
      return NextResponse.json({ error: "Thiếu id, username hoặc requestId hợp lệ." }, { status: 400 });
    }
    tx = await client.transaction("write");
    const existing = await tx.execute({
      sql: `SELECT * FROM user_custom_quizzes WHERE id = ? AND lower(username) = ? LIMIT 1;`,
      args: [id, username.toLowerCase()],
    });
    if (!existing.rows.length) {
      return NextResponse.json({ error: "Không tìm thấy bộ đề." }, { status: 404 });
    }
    const row = existing.rows[0];
    let questions;
    try { questions = JSON.parse(String(row.questions_json)); } catch { questions = null; }
    const grade = gradeCustomQuizAnswers(questions, body.answers);
    if (!grade.ok) {
      return NextResponse.json({ error: "Bộ đề hoặc lựa chọn chưa có định danh hợp lệ.", reason: grade.reason }, { status: 409 });
    }

    // Receipt và điểm được ghi cùng giao dịch để retry không tính thêm một lượt.
    const nowIso = new Date().toISOString();
    const receipt = await tx.execute({
      sql: "INSERT OR IGNORE INTO study_receipts(username,request_id,created_at) VALUES(?,?,?)",
      args: [String(row.username).toLowerCase(), `custom-quiz:${id}:${requestId.toLowerCase()}`, nowIso],
    });
    const duplicate = receipt.rowsAffected === 0;
    // Cùng khóa với lần chọn trực tiếp để nộp bài chỉ bù những câu chưa đến máy chủ.
    const ratings = [];
    if (duplicate) {
      // Mã nộp cũ chỉ được đọc lại, không được biến câu bỏ qua thành câu mới.
      const logged = await tx.execute({
        sql: `SELECT item_key,selected,quality FROM study_extra_reviews
              WHERE username=? AND subject=? AND kind='custom' AND run_id=?`,
        args: [row.username, row.subject, requestId.toLowerCase()],
      });
      const attempts = new Map(logged.rows.map(item => [item.item_key, item]));
      for (const choice of body.answers) {
        const q = questions.find(item => item.id === choice.questionId);
        const attempt = attempts.get(JSON.stringify([id, q.id, q.revision]));
        if ((attempt?.selected ?? null) !== choice.selectedOptionId) {
          return NextResponse.json({error:"Lần nộp trước có lựa chọn khác."}, {status:409});
        }
        if (attempt) ratings.push(attempt.quality);
      }
    } else {
      for (const choice of body.answers) {
        if (choice.selectedOptionId === null) continue;
        const answer = customAnswer({ id, questions }, choice);
        const saved = await recordSupplement(tx, {
          username: row.username, subject: row.subject, kind: "custom", run: requestId.toLowerCase(),
          answer, at: Number.isFinite(Date.parse(choice.answeredAt)) ? new Date(choice.answeredAt).toISOString() : nowIso,
          seconds: Number.isFinite(choice.seconds) ? choice.seconds : null,
        });
        if (saved.conflict) return NextResponse.json({error:"Lượt này đã ghi lựa chọn khác."}, {status:409});
        ratings.push(saved.schedule.lastQuality);
      }
    }
    const scorePct = Math.round((grade.correctCount / grade.totalCount) * 100);
    const nextAttempts = Number(row.attempts_count || 0) + (duplicate ? 0 : 1);
    const nextBest = duplicate ? Number(row.best_score_pct || 0) : Math.max(Number(row.best_score_pct || 0), scorePct);
    if (!duplicate) await tx.execute({
      sql: `UPDATE user_custom_quizzes SET attempts_count=?, best_score_pct=?, last_score_pct=?, last_practiced_at=?, updated_at=? WHERE id=? AND lower(username)=?`,
      args: [nextAttempts, nextBest, scorePct, nowIso, nowIso, id, username.toLowerCase()],
    });
    await tx.commit();
    return NextResponse.json({
      ...grade,
      ratings,
      duplicate,
      attemptsCount: nextAttempts,
      bestScorePct: nextBest,
      lastScorePct: duplicate ? Number(row.last_score_pct || 0) : scorePct,
      lastPracticedAt: duplicate ? String(row.last_practiced_at || "") : nowIso,
    });
  } catch (error) {
    console.error("[API PUT /api/custom-quizzes Error]:", error?.message || error);
    return NextResponse.json({ error: "Không thể cập nhật kết quả luyện tập." }, { status: 500 });
  } finally {
    if (tx && !tx.closed) await tx.rollback();
    tx?.close();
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
