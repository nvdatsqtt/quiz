import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { verifyAdminActor } from "@/lib/adminAuth";
import { makeTheoryOverrideId } from "@/lib/theorySync";

export const dynamic = "force-dynamic";

/**
 * API GET /api/theory/overrides?subject=<subject>
 * Trả về danh sách các bản chỉnh sửa Lý thuyết đã được Admin lưu lâu dài trên Turso DB.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const subject = String(searchParams.get("subject") || "").trim();

    if (!subject) {
      return NextResponse.json({ overrides: [] });
    }

    const result = await client.execute({
      sql: `SELECT id, subject, chapter, topic, inherits_from, context_intro, core_principles, quick_formulas, exam_traps, updated_by, updated_at
            FROM theory_overrides
            WHERE LOWER(subject) = LOWER(?)`,
      args: [subject],
    });

    return NextResponse.json({ overrides: result.rows || [] });
  } catch (error) {
    console.error("[API GET /api/theory/overrides Error]:", error);
    return NextResponse.json({ error: "Không thể tải nội dung lý thuyết đã cập nhật." }, { status: 500 });
  }
}

/**
 * API PUT /api/theory/overrides
 * Chỉ Admin được phép lưu chỉnh sửa Lý thuyết chung cho toàn hệ thống.
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const actorUsername = String(body?.actorUsername || "").trim();
    const actorRole = String(body?.actorRole || "").trim();

    const auth = await verifyAdminActor(actorUsername, actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const subject = String(body?.subject || "").trim();
    const chapter = String(body?.chapter || "").trim();
    const topic = String(body?.topic || "").trim();

    if (!subject || !chapter || !topic) {
      return NextResponse.json(
        { error: "Thiếu thông tin môn học, chương hoặc chuyên đề." },
        { status: 400 }
      );
    }

    const inheritsFrom = String(body?.inheritsFrom ?? "").trim();
    const contextIntro = String(body?.contextIntro ?? "").trim();
    const quickFormulas = String(body?.quickFormulas ?? "").trim();
    const corePrinciples = Array.isArray(body?.corePrinciples)
      ? body.corePrinciples.map((x) => String(x ?? "").trim()).filter(Boolean)
      : [];
    const examTraps = Array.isArray(body?.examTraps)
      ? body.examTraps.map((x) => String(x ?? "").trim()).filter(Boolean)
      : [];

    const id = makeTheoryOverrideId(subject, chapter, topic);
    const updatedAt = new Date().toISOString();

    await client.execute({
      sql: `INSERT OR REPLACE INTO theory_overrides
              (id, subject, chapter, topic, inherits_from, context_intro, core_principles, quick_formulas, exam_traps, updated_by, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        subject,
        chapter,
        topic,
        inheritsFrom,
        contextIntro,
        JSON.stringify(corePrinciples),
        quickFormulas,
        JSON.stringify(examTraps),
        auth.actor.username,
        updatedAt,
      ],
    });

    return NextResponse.json({
      success: true,
      override: {
        id,
        subject,
        chapter,
        topic,
        inherits_from: inheritsFrom,
        context_intro: contextIntro,
        core_principles: JSON.stringify(corePrinciples),
        quick_formulas: quickFormulas,
        exam_traps: JSON.stringify(examTraps),
        updated_by: auth.actor.username,
        updated_at: updatedAt,
      },
    });
  } catch (error) {
    console.error("[API PUT /api/theory/overrides Error]:", error);
    return NextResponse.json({ error: "Không thể lưu nội dung lý thuyết." }, { status: 500 });
  }
}

/**
 * API DELETE /api/theory/overrides?actorUsername=...&subject=...&chapter=...&topic=...
 * Chỉ Admin được phép khôi phục chuyên đề về nội dung gốc tĩnh.
 */
export async function DELETE(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const actorUsername = String(searchParams.get("actorUsername") || "").trim();
    const actorRole = String(searchParams.get("actorRole") || "").trim();

    const auth = await verifyAdminActor(actorUsername, actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const subject = String(searchParams.get("subject") || "").trim();
    const chapter = String(searchParams.get("chapter") || "").trim();
    const topic = String(searchParams.get("topic") || "").trim();

    if (!subject || !chapter || !topic) {
      return NextResponse.json(
        { error: "Thiếu thông tin môn học, chương hoặc chuyên đề." },
        { status: 400 }
      );
    }

    const id = makeTheoryOverrideId(subject, chapter, topic);
    await client.execute({
      sql: "DELETE FROM theory_overrides WHERE id = ?",
      args: [id],
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("[API DELETE /api/theory/overrides Error]:", error);
    return NextResponse.json({ error: "Không thể khôi phục nội dung gốc." }, { status: 500 });
  }
}
