import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";

export const dynamic = "force-dynamic";

/**
 * Đảm bảo bảng users có cột deep_dive_questions trước khi đọc/ghi.
 */
async function ensureDeepDiveColumn() {
  await initDb();
  try {
    await client.execute("ALTER TABLE users ADD COLUMN deep_dive_questions TEXT DEFAULT '[]';");
  } catch (e) {
    // Bỏ qua nếu cột đã tồn tại
  }
}

/**
 * Parse an toàn mảng JSON danh sách câu hỏi gắn nhãn "Cần tìm hiểu thêm".
 * Hỗ trợ cả phần tử chuỗi ID lẫn object { id, note, markedAt }.
 */
function parseDeepDiveList(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        if (typeof item === "string") {
          return { id: item, note: "", markedAt: null };
        }
        if (item && typeof item === "object" && item.id) {
          return {
            id: String(item.id),
            note: String(item.note || ""),
            markedAt: item.markedAt || null,
          };
        }
        return null;
      })
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

/**
 * API GET /api/deep-dive?username=<user>&subject=<subject>
 * Trả về danh sách câu hỏi đã gắn nhãn "Cần tìm hiểu thêm" (có thể lọc theo môn học).
 */
export async function GET(request) {
  try {
    await ensureDeepDiveColumn();
    const { searchParams } = new URL(request.url);
    const username = (searchParams.get("username") || "").trim();
    const subjectName = (searchParams.get("subject") || "").trim();

    if (!username) {
      return NextResponse.json({ error: "Thiếu tham số username." }, { status: 400 });
    }

    const userRes = await client.execute({
      sql: "SELECT deep_dive_questions FROM users WHERE username = ?",
      args: [username],
    });
    if (userRes.rows.length === 0) {
      return NextResponse.json({ items: [], ids: [] });
    }

    let items = parseDeepDiveList(userRes.rows[0].deep_dive_questions);

    if (subjectName && items.length > 0) {
      const qRes = await client.execute({
        sql: `SELECT q.id
              FROM question_current q
              JOIN subjects s ON q.subject_id = s.id
              WHERE LOWER(s.name) = LOWER(?)`,
        args: [subjectName],
      });
      const validIds = new Set(qRes.rows.map((r) => r.id));
      items = items.filter((item) => validIds.has(item.id));
    }

    return NextResponse.json({
      items,
      ids: items.map((item) => item.id),
    });
  } catch (error) {
    console.error("[API GET Deep-Dive Error]:", error);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}

/**
 * API POST /api/deep-dive
 * Gắn hoặc bỏ nhãn "Cần tìm hiểu thêm" cho một câu hỏi theo tài khoản học viên.
 */
export async function POST(request) {
  try {
    await ensureDeepDiveColumn();
    const body = await request.json();
    const username = String(body?.username || "").trim();
    const questionId = String(body?.questionId || "").trim();
    const action = body?.action || "toggle"; // 'toggle' | 'add' | 'remove'
    const note = String(body?.note || "").trim();

    if (!username || !questionId) {
      return NextResponse.json(
        { error: "Thiếu thông tin username hoặc questionId." },
        { status: 400 }
      );
    }

    const userRes = await client.execute({
      sql: "SELECT deep_dive_questions FROM users WHERE username = ?",
      args: [username],
    });
    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
    }

    let items = parseDeepDiveList(userRes.rows[0].deep_dive_questions);
    const existingIdx = items.findIndex((item) => item.id === questionId);
    let marked = false;

    if (action === "remove" || (action === "toggle" && existingIdx !== -1)) {
      items = items.filter((item) => item.id !== questionId);
      marked = false;
    } else {
      const entry = {
        id: questionId,
        note,
        markedAt: new Date().toISOString(),
      };
      if (existingIdx !== -1) {
        items[existingIdx] = { ...items[existingIdx], ...entry };
      } else {
        items.push(entry);
      }
      marked = true;
    }

    await client.execute({
      sql: "UPDATE users SET deep_dive_questions = ? WHERE username = ?",
      args: [JSON.stringify(items), username],
    });

    return NextResponse.json({
      success: true,
      marked,
      items,
      ids: items.map((item) => item.id),
    });
  } catch (error) {
    console.error("[API POST Deep-Dive Error]:", error);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}
