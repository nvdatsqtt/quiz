import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { sanitizeQuizSession } from "@/lib/quizSessionStorage";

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
    const cleanSession = sanitizeQuizSession(body?.session);

    if (!key || !username || !subject || !cleanSession) {
      return NextResponse.json(
        { error: "Dữ liệu phiên làm bài không hợp lệ." },
        { status: 400 }
      );
    }

    const updatedAt = new Date().toISOString();
    await client.execute({
      sql: `INSERT OR REPLACE INTO user_quiz_sessions
              (session_key, username, subject, session_json, updated_at)
            VALUES (?, ?, ?, ?, ?)`,
      args: [key, username, subject, JSON.stringify(cleanSession), updatedAt],
    });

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

    await client.execute({
      sql: "DELETE FROM user_quiz_sessions WHERE session_key = ? AND username = ?",
      args: [key, username],
    });

    return NextResponse.json({ success: true, key });
  } catch (error) {
    console.error("[API DELETE /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể xóa phiên làm bài." }, { status: 500 });
  }
}
