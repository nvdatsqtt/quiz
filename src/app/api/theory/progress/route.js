import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";

export const dynamic = "force-dynamic";

/**
 * Parse JSON object an toàn, luôn trả về plain object.
 */
function safeParseObject(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(String(raw));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * API GET /api/theory/progress?username=<user>&subject=<subject>
 * Lấy tiến độ đã đọc hiểu Lý thuyết và kết quả Quick Check đồng bộ trên Turso DB.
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
      sql: `SELECT read_topics_json, quick_checks_json, updated_at
            FROM user_theory_progress
            WHERE username = ? AND LOWER(subject) = ?`,
      args: [username, subject],
    });

    if (res.rows.length === 0) {
      return NextResponse.json({
        readTopicsMap: {},
        quickChecksMap: {},
        updatedAt: "",
      });
    }

    const row = res.rows[0];
    return NextResponse.json({
      readTopicsMap: safeParseObject(row.read_topics_json),
      quickChecksMap: safeParseObject(row.quick_checks_json),
      updatedAt: row.updated_at || "",
    });
  } catch (error) {
    console.error("[API GET /api/theory/progress Error]:", error);
    return NextResponse.json({ error: "Không thể tải tiến độ lý thuyết." }, { status: 500 });
  }
}

/**
 * API PUT /api/theory/progress
 * Lưu đồng bộ tiến độ đọc hiểu Lý thuyết & Quick Check theo tài khoản học viên.
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const username = String(body?.username || "").trim();
    const subject = String(body?.subject || "").trim().toLowerCase();

    if (!username || !subject) {
      return NextResponse.json(
        { error: "Thiếu thông tin username hoặc subject." },
        { status: 400 }
      );
    }

    const readTopicsMap =
      body?.readTopicsMap && typeof body.readTopicsMap === "object" && !Array.isArray(body.readTopicsMap)
        ? body.readTopicsMap
        : {};
    const quickChecksMap =
      body?.quickChecksMap && typeof body.quickChecksMap === "object" && !Array.isArray(body.quickChecksMap)
        ? body.quickChecksMap
        : {};
    const updatedAt = new Date().toISOString();

    await client.execute({
      sql: `INSERT OR REPLACE INTO user_theory_progress
              (username, subject, read_topics_json, quick_checks_json, updated_at)
            VALUES (?, ?, ?, ?, ?)`,
      args: [
        username,
        subject,
        JSON.stringify(readTopicsMap),
        JSON.stringify(quickChecksMap),
        updatedAt,
      ],
    });

    if (body.completedTopic?.chapter && body.completedTopic?.topic) {
      await client.execute({
        sql: `INSERT OR REPLACE INTO study_topic_checks(username,topic_id,completed_at)
              SELECT ?,t.id,? FROM theory_topics t JOIN theory_chapters c ON c.id=t.chapter_id
              WHERE LOWER(t.subject)=LOWER(?) AND c.chapter=? AND t.topic=? AND t.is_archived=0`,
        args:[username,Date.now(),subject,body.completedTopic.chapter,body.completedTopic.topic],
      });
    }
    return NextResponse.json({ success: true, updatedAt });
  } catch (error) {
    console.error("[API PUT /api/theory/progress Error]:", error);
    return NextResponse.json({ error: "Không thể lưu tiến độ lý thuyết." }, { status: 500 });
  }
}
