import { NextResponse } from "next/server";
import crypto from "crypto";
import client, { initDb } from "@/lib/turso";
import { verifyAdminActor } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

/**
 * API POST /api/theory/topics
 * Admin tạo mới một chuyên đề trong chương lý thuyết.
 */
export async function POST(request) {
  try {
    await initDb();
    const body = await request.json();
    const auth = await verifyAdminActor(body?.actorUsername, body?.actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const chapterId = String(body?.chapterId || "").trim();
    const topic = String(body?.topic || "").trim();
    const inheritsFrom = String(body?.inheritsFrom || "").trim();
    const contextIntro = String(body?.contextIntro || "").trim();
    const diagramKey = String(body?.diagramKey || "").trim();

    if (!chapterId || !topic) {
      return NextResponse.json({ error: "Thiếu chapterId hoặc tên chuyên đề." }, { status: 400 });
    }

    const chRes = await client.execute({
      sql: "SELECT id, subject FROM theory_chapters WHERE id = ?",
      args: [chapterId],
    });
    if (!chRes.rows || chRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy chương tương ứng." }, { status: 404 });
    }
    const subject = String(chRes.rows[0].subject);

    const maxOrderRes = await client.execute({
      sql: "SELECT COALESCE(MAX(topic_order), 0) AS max_ord FROM theory_topics WHERE chapter_id = ?",
      args: [chapterId],
    });
    const nextOrder = Number(maxOrderRes.rows[0]?.max_ord || 0) + 1;
    const topicId = `tp_${crypto.randomUUID()}`;
    const nowIso = new Date().toISOString();

    await client.execute({
      sql: `INSERT INTO theory_topics
              (id, chapter_id, subject, topic, topic_order, diagram_key, inherits_from, context_intro, quick_checks_json, images_json, is_archived, updated_by, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', 0, ?, ?)`,
      args: [topicId, chapterId, subject, topic, nextOrder, diagramKey, inheritsFrom, contextIntro, auth.actor.username, nowIso],
    });

    return NextResponse.json({
      success: true,
      topic: {
        id: topicId,
        chapterId,
        subject,
        topic,
        order: nextOrder,
        diagramKey,
        inheritsFrom,
        contextIntro,
        quickChecks: [],
        images: [],
        isArchived: false,
        updatedBy: auth.actor.username,
        updatedAt: nowIso,
      },
    });
  } catch (error) {
    console.error("[API POST /api/theory/topics Error]:", error);
    return NextResponse.json({ error: "Không thể tạo chuyên đề mới." }, { status: 500 });
  }
}

/**
 * API PUT /api/theory/topics
 * Admin cập nhật thông tin chuyên đề (`topic`, `inheritsFrom`, `contextIntro`, `diagramKey`, `quickChecks`, `isArchived`).
 * Không làm gãy `question_theory_links` vì liên kết câu hỏi bám trực tiếp vào `block_id`.
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const auth = await verifyAdminActor(body?.actorUsername, body?.actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Thiếu id chuyên đề." }, { status: 400 });
    }

    const existingRes = await client.execute({
      sql: "SELECT * FROM theory_topics WHERE id = ?",
      args: [id],
    });
    if (!existingRes.rows || existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy chuyên đề." }, { status: 404 });
    }
    const current = existingRes.rows[0];

    const nextTopic =
      typeof body?.topic === "string" && body.topic.trim()
        ? body.topic.trim()
        : String(current.topic || "");
    const nextInherits =
      typeof body?.inheritsFrom === "string"
        ? body.inheritsFrom.trim()
        : String(current.inherits_from || "");
    const nextContextIntro =
      typeof body?.contextIntro === "string"
        ? body.contextIntro.trim()
        : String(current.context_intro || "");
    const nextDiagramKey =
      typeof body?.diagramKey === "string"
        ? body.diagramKey.trim()
        : String(current.diagram_key || "");
    const nextQuickChecksJson = Array.isArray(body?.quickChecks)
      ? JSON.stringify(body.quickChecks)
      : String(current.quick_checks_json || "[]");
    const nextArchived =
      typeof body?.isArchived === "boolean"
        ? body.isArchived ? 1 : 0
        : Number(current.is_archived || 0);
    const nowIso = new Date().toISOString();

    await client.execute({
      sql: `UPDATE theory_topics
            SET topic = ?, inherits_from = ?, context_intro = ?, diagram_key = ?, quick_checks_json = ?, is_archived = ?, updated_by = ?, updated_at = ?
            WHERE id = ?`,
      args: [
        nextTopic,
        nextInherits,
        nextContextIntro,
        nextDiagramKey,
        nextQuickChecksJson,
        nextArchived,
        auth.actor.username,
        nowIso,
        id,
      ],
    });

    return NextResponse.json({
      success: true,
      topic: {
        id,
        topic: nextTopic,
        inheritsFrom: nextInherits,
        contextIntro: nextContextIntro,
        diagramKey: nextDiagramKey,
        isArchived: Boolean(nextArchived),
        updatedBy: auth.actor.username,
        updatedAt: nowIso,
      },
    });
  } catch (error) {
    console.error("[API PUT /api/theory/topics Error]:", error);
    return NextResponse.json({ error: "Không thể cập nhật thông tin chuyên đề." }, { status: 500 });
  }
}
