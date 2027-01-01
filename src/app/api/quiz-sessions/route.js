import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { reconcileSessionWrite, sanitizeQuizSession } from "@/lib/quizSessionStorage";

export const dynamic = "force-dynamic";

/**
 * API GET /api/quiz-sessions?username=<user>&subject=<subject>
 * Lấy danh sách phiên làm bài dở của học viên để đồng bộ đa thiết bị.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const subject = String(searchParams.get("subject") || "").trim().toLowerCase();

    if (!username || !subject) {
      return NextResponse.json(
        { error: "Thiếu tham số username hoặc subject." },
        { status: 400 }
      );
    }

    const res = await client.execute({
      sql: `SELECT session_key, session_json, updated_at
            FROM user_quiz_sessions
            WHERE username = ? AND LOWER(subject) = ?
            ORDER BY updated_at DESC`,
      args: [username, subject],
    });

    const entries = [];
    for (const row of res.rows || []) {
      try {
        const parsed = JSON.parse(String(row.session_json || ""));
        const cleanSession = sanitizeQuizSession(parsed);
        if (cleanSession) {
          entries.push({
            key: String(row.session_key),
            session: cleanSession,
            updatedAt: row.updated_at || "",
          });
        }
      } catch {
        // Bỏ qua bản ghi JSON hỏng
      }
    }

    return NextResponse.json({ entries });
  } catch (error) {
    console.error("[API GET /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể tải phiên làm bài đã lưu." }, { status: 500 });
  }
}

/**
 * API PUT /api/quiz-sessions
 * Lưu hoặc cập nhật snapshot phiên làm bài dở của học viên lên Turso DB.
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const key = String(body?.key || "").trim();
    const username = String(body?.username || "").trim();
    const subject = String(body?.subject || "").trim().toLowerCase();
    if (!key || !username || !subject) {
      return NextResponse.json(
        { error: "Dữ liệu phiên làm bài không hợp lệ." },
        { status: 400 }
      );
    }

    // Không tin key do client gửi để ghi đè phiên của người khác.
    const prior = await client.execute({
      sql: "SELECT username, subject, session_json, updated_at FROM user_quiz_sessions WHERE session_key = ? LIMIT 1",
      args: [key],
    });
    const row = prior.rows?.[0];
    if (row && (String(row.username) !== username || String(row.subject).toLowerCase() !== subject)) {
      return NextResponse.json({ error: "Khóa phiên đã được dùng." }, { status: 409 });
    }
    let before = null;
    if (row) {
      try {
        before = JSON.parse(String(row.session_json));
      } catch {
        return NextResponse.json({ error: "Bản phiên đã lưu chưa kiểm tra được; không ghi đè." }, { status: 409 });
      }
      if (!before) return NextResponse.json({ error: "Bản phiên cũ không hợp lệ." }, { status: 409 });
    }
    const checked = reconcileSessionWrite(before, body?.session, {
      ...(typeof body?.replaceSessionId === "string" ? { replaceSessionId: body.replaceSessionId } : {}),
    });
    if (checked.status === "invalid" || checked.status === "conflict") {
      return NextResponse.json({ error: checked.reason }, { status: checked.status === "conflict" ? 409 : 400 });
    }
    const cleanSession = checked.session;
    if ((cleanSession.username && cleanSession.username !== username) ||
        (cleanSession.subject && cleanSession.subject.trim().toLowerCase() !== subject)) {
      return NextResponse.json({ error: "Phiên không khớp người dùng hoặc môn học." }, { status: 400 });
    }
    if (checked.status === "idempotent") {
      return NextResponse.json({ success: true, key, updatedAt: row.updated_at, idempotent: true });
    }

    const updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(cleanSession);
    // CAS cả nội dung và timestamp: nếu thiết bị khác lưu giữa SELECT và UPDATE,
    // không ghi đè bằng phiên đã đọc cũ. Client giữ bản cục bộ để tự tải lại.
    const written = row
      ? await client.execute({
          sql: `UPDATE user_quiz_sessions SET session_json = ?, updated_at = ?
                WHERE session_key = ? AND username = ? AND LOWER(subject) = ?
                  AND session_json IS ? AND updated_at IS ?`,
          args: [serialized, updatedAt, key, username, subject, row.session_json, row.updated_at],
        })
      : await client.execute({
          sql: `INSERT INTO user_quiz_sessions
                (session_key, username, subject, session_json, updated_at)
                VALUES (?, ?, ?, ?, ?) ON CONFLICT(session_key) DO NOTHING`,
          args: [key, username, subject, serialized, updatedAt],
        });
    if (written.rowsAffected !== 1) {
      return NextResponse.json({ error: "Phiên vừa được thiết bị khác thay đổi. Tải lại để đối chiếu." }, { status: 409 });
    }

    return NextResponse.json({ success: true, key, updatedAt });
  } catch (error) {
    console.error("[API PUT /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể lưu phiên làm bài." }, { status: 500 });
  }
}

/**
 * API DELETE /api/quiz-sessions?username=<user>&key=<session_key>
 * Xóa một phiên làm bài dở trên Turso DB khi người dùng hoàn thành hoặc hủy phiên.
 */
export async function DELETE(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const key = String(searchParams.get("key") || "").trim();

    if (!username || !key) {
      return NextResponse.json(
        { error: "Thiếu tham số username hoặc key." },
        { status: 400 }
      );
    }

    const expectedSessionId = searchParams.get("sessionId");
    const existing = await client.execute({
      sql: "SELECT session_json, updated_at FROM user_quiz_sessions WHERE session_key = ? AND username = ? LIMIT 1",
      args: [key, username],
    });
    const row = existing.rows?.[0];
    if (!row) return NextResponse.json({ success: true, key, idempotent: true });
    let before;
    try {
      before = sanitizeQuizSession(JSON.parse(String(row.session_json)));
    } catch {
      before = null;
    }
    if (!before || (expectedSessionId === null && before.sessionId) ||
        (expectedSessionId !== null && expectedSessionId !== before.sessionId)) {
      return NextResponse.json({ error: "ID phiên không khớp bản đã lưu. Không xóa phiên." }, { status: 409 });
    }
    // Xóa đúng phiên đã xác minh; không xóa một phiên mới mà thiết bị khác vừa tạo.
    const deleted = await client.execute({
      sql: `DELETE FROM user_quiz_sessions WHERE session_key = ? AND username = ?
            AND session_json IS ? AND updated_at IS ?`,
      args: [key, username, row.session_json, row.updated_at],
    });
    if (deleted.rowsAffected !== 1) {
      return NextResponse.json({ error: "Phiên vừa thay đổi. Không xóa phiên." }, { status: 409 });
    }
    return NextResponse.json({ success: true, key });
  } catch (error) {
    console.error("[API DELETE /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể xóa phiên làm bài." }, { status: 500 });
  }
}
