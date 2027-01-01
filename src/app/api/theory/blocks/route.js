import { NextResponse } from "next/server";
import crypto from "crypto";
import client, { initDb } from "@/lib/turso";
import { verifyAdminActor } from "@/lib/adminAuth";
import { canHardDeleteBlock, generateBlockAnchorCode, parseJsonArraySafe } from "@/lib/theoryDb";

export const dynamic = "force-dynamic";

const ALLOWED_KINDS = new Set(["principle", "formula", "trap"]);

/**
 * API GET /api/theory/blocks?blockId=<id>
 * Trả về danh sách câu hỏi đang liên kết tới 1 block lý thuyết để Admin kiểm tra trước khi sửa/xóa.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const blockId = String(searchParams.get("blockId") || "").trim();
    if (!blockId) {
      return NextResponse.json({ error: "Thiếu mã blockId." }, { status: 400 });
    }

    const res = await client.execute({
      sql: `SELECT q.id, q.chapter, q.topic, q.question, q.correct_option_id, q.question_role, qtl.quote
            FROM question_theory_links qtl
            INNER JOIN question_current q ON q.id = qtl.question_id
            WHERE qtl.block_id = ?
            ORDER BY q.chapter ASC, q.topic ASC, q.id ASC`,
      args: [blockId],
    });

    return NextResponse.json({ blockId, questions: res.rows || [] });
  } catch (error) {
    console.error("[API GET /api/theory/blocks Error]:", error);
    return NextResponse.json({ error: "Không thể tải danh sách câu hỏi liên kết." }, { status: 500 });
  }
}

/**
 * API POST /api/theory/blocks
 * Admin thêm mới một block lý thuyết vào chuyên đề mà không làm thay đổi mã neo/ID các block cũ.
 */
export async function POST(request) {
  try {
    await initDb();
    const body = await request.json();
    const auth = await verifyAdminActor(body?.actorUsername, body?.actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const topicId = String(body?.topicId || "").trim();
    const kind = String(body?.kind || "principle").trim();
    const content = String(body?.content || "").trim();
    const insertAfterBlockId = String(body?.insertAfterBlockId || "").trim();

    if (!topicId || !ALLOWED_KINDS.has(kind) || !content) {
      return NextResponse.json(
        { error: "Thiếu topicId, kind hợp lệ hoặc nội dung block." },
        { status: 400 }
      );
    }

    // Kiểm tra chuyên đề tồn tại
    const tpCheck = await client.execute({
      sql: "SELECT id FROM theory_topics WHERE id = ?",
      args: [topicId],
    });
    if (!tpCheck.rows || tpCheck.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy chuyên đề tương ứng." }, { status: 404 });
    }

    // Lấy toàn bộ mã neo đã tồn tại trong chuyên đề để sinh anchor_code duy nhất bất biến
    const existingAll = await client.execute({
      sql: "SELECT id, kind, anchor_code, sort_order FROM theory_blocks WHERE topic_id = ? ORDER BY sort_order ASC, id ASC",
      args: [topicId],
    });
    const existingCodes = new Set((existingAll.rows || []).map((r) => String(r.anchor_code || "").toLowerCase()));
    const sameKindRows = (existingAll.rows || []).filter((r) => String(r.kind) === kind);

    const newId = `blk_${crypto.randomUUID()}`;
    const anchorCode = generateBlockAnchorCode(kind, existingCodes);
    const nowIso = new Date().toISOString();

    // Tính vị trí chèn mới (giữ nguyên id và anchor_code của các block cũ)
    let insertIdx = sameKindRows.length;
    if (insertAfterBlockId === "__START__") {
      insertIdx = 0;
    } else if (insertAfterBlockId) {
      const foundIdx = sameKindRows.findIndex((r) => String(r.id) === insertAfterBlockId);
      if (foundIdx !== -1) insertIdx = foundIdx + 1;
    }

    const statements = [
      {
        sql: `INSERT INTO theory_blocks (id, topic_id, kind, anchor_code, sort_order, content, is_archived, updated_by, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
        args: [newId, topicId, kind, anchorCode, insertIdx, content, auth.actor.username, nowIso],
      },
    ];

    // Đánh lại sort_order gọn gàng theo thứ tự mới (không sửa id hoặc anchor_code)
    const reorderedIds = [...sameKindRows.map((r) => String(r.id))];
    reorderedIds.splice(insertIdx, 0, newId);
    reorderedIds.forEach((id, idx) => {
      if (id === newId) return;
      statements.push({
        sql: "UPDATE theory_blocks SET sort_order = ? WHERE id = ?",
        args: [idx, id],
      });
    });

    await client.batch(statements, "write");

    return NextResponse.json({
      success: true,
      block: {
        id: newId,
        topicId,
        kind,
        anchorCode,
        sortOrder: insertIdx,
        content,
        isArchived: false,
        updatedBy: auth.actor.username,
        updatedAt: nowIso,
        linkedCount: 0,
      },
    });
  } catch (error) {
    console.error("[API POST /api/theory/blocks Error]:", error);
    return NextResponse.json({ error: "Không thể thêm khối lý thuyết mới." }, { status: 500 });
  }
}

/**
 * API PUT /api/theory/blocks
 * Admin sửa nội dung, bật/tắt lưu trữ (`isArchived`), hoặc sắp xếp lại (`action: 'reorder'`).
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const auth = await verifyAdminActor(body?.actorUsername, body?.actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const nowIso = new Date().toISOString();

    // Nhánh 1: Đổi thứ tự hàng loạt (chỉ cập nhật sort_order, giữ nguyên id/anchor_code)
    if (body?.action === "reorder") {
      const orderedBlockIds = Array.isArray(body?.orderedBlockIds)
        ? body.orderedBlockIds.map((x) => String(x || "").trim()).filter(Boolean)
        : [];
      if (orderedBlockIds.length === 0) {
        return NextResponse.json({ error: "Thiếu danh sách orderedBlockIds." }, { status: 400 });
      }
      const statements = orderedBlockIds.map((id, idx) => ({
        sql: "UPDATE theory_blocks SET sort_order = ?, updated_by = ?, updated_at = ? WHERE id = ?",
        args: [idx, auth.actor.username, nowIso, id],
      }));
      await client.batch(statements, "write");
      return NextResponse.json({ success: true, reordered: orderedBlockIds.length });
    }

    // Nhánh 2: Sửa nội dung hoặc bật/tắt lưu trữ cho 1 block
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Thiếu id block cần cập nhật." }, { status: 400 });
    }

    const existingRes = await client.execute({
      sql: "SELECT * FROM theory_blocks WHERE id = ?",
      args: [id],
    });
    if (!existingRes.rows || existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy block lý thuyết." }, { status: 404 });
    }
    const current = existingRes.rows[0];

    const nextContent =
      typeof body?.content === "string" ? body.content.trim() : String(current.content || "");
    const nextArchived =
      typeof body?.isArchived === "boolean"
        ? body.isArchived ? 1 : 0
        : Number(current.is_archived || 0);

    if (!nextContent) {
      return NextResponse.json({ error: "Nội dung block không được để trống." }, { status: 400 });
    }

    await client.execute({
      sql: `UPDATE theory_blocks
            SET content = ?, is_archived = ?, updated_by = ?, updated_at = ?
            WHERE id = ?`,
      args: [nextContent, nextArchived, auth.actor.username, nowIso, id],
    });

    return NextResponse.json({
      success: true,
      block: {
        id,
        topicId: String(current.topic_id),
        kind: String(current.kind),
        anchorCode: String(current.anchor_code),
        sortOrder: Number(current.sort_order || 0),
        content: nextContent,
        isArchived: Boolean(nextArchived),
        updatedBy: auth.actor.username,
        updatedAt: nowIso,
      },
    });
  } catch (error) {
    console.error("[API PUT /api/theory/blocks Error]:", error);
    return NextResponse.json({ error: "Không thể cập nhật khối lý thuyết." }, { status: 500 });
  }
}

/**
 * API DELETE /api/theory/blocks?id=<id>&actorUsername=...&actorRole=...&reassignToBlockId=...
 * Chặn xóa cứng khi còn câu hỏi liên kết, trừ khi cung cấp `reassignToBlockId` hợp lệ để chuyển liên kết trước.
 */
export async function DELETE(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const auth = await verifyAdminActor(
      searchParams.get("actorUsername"),
      searchParams.get("actorRole")
    );
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const id = String(searchParams.get("id") || "").trim();
    const reassignToBlockId = String(searchParams.get("reassignToBlockId") || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Thiếu id block cần xóa." }, { status: 400 });
    }

    const linkRes = await client.execute({
      sql: `SELECT qtl.question_id, qtl.quote, qtl.sort_order, q.theory_refs
            FROM question_theory_links qtl
            INNER JOIN question_current q ON q.id = qtl.question_id
            WHERE qtl.block_id = ?`,
      args: [id],
    });
    const linkedRows = linkRes.rows || [];

    if (!canHardDeleteBlock(linkedRows.length) && !reassignToBlockId) {
      return NextResponse.json(
        {
          error: `Khối lý thuyết này đang liên kết với ${linkedRows.length} câu hỏi. Hãy chuyển liên kết sang khối khác hoặc chọn Lưu trữ thay vì xóa.`,
          linkedCount: linkedRows.length,
        },
        { status: 409 }
      );
    }

    const statements = [];

    if (linkedRows.length > 0 && reassignToBlockId) {
      if (reassignToBlockId === id) {
        return NextResponse.json(
          { error: "Khối đích chuyển liên kết không được trùng với khối đang xóa." },
          { status: 400 }
        );
      }

      const targetRes = await client.execute({
        sql: `SELECT tb.id, tb.anchor_code, tt.topic, tc.chapter
              FROM theory_blocks tb
              INNER JOIN theory_topics tt ON tt.id = tb.topic_id
              INNER JOIN theory_chapters tc ON tc.id = tt.chapter_id
              WHERE tb.id = ?`,
        args: [reassignToBlockId],
      });
      if (!targetRes.rows || targetRes.rows.length === 0) {
        return NextResponse.json(
          { error: "Không tìm thấy khối đích để chuyển liên kết." },
          { status: 404 }
        );
      }
      const target = targetRes.rows[0];
      const nowIso = new Date().toISOString();

      for (const row of linkedRows) {
        const qId = String(row.question_id);
        statements.push({
          sql: `INSERT OR IGNORE INTO question_theory_links (question_id, block_id, quote, sort_order, created_at)
                VALUES (?, ?, ?, ?, ?)`,
          args: [qId, reassignToBlockId, String(row.quote || ""), Number(row.sort_order || 0), nowIso],
        });
        statements.push({
          sql: "DELETE FROM question_theory_links WHERE question_id = ? AND block_id = ?",
          args: [qId, id],
        });

        // Đồng bộ lại JSON `questions.theory_refs` để tương thích ngược toàn diện
        const refs = parseJsonArraySafe(row.theory_refs);
        const nextRefs = [];
        const seenBlock = new Set();
        for (const r of refs) {
          if (r && (r.blockId === id || r.block_id === id)) {
            if (!seenBlock.has(reassignToBlockId)) {
              seenBlock.add(reassignToBlockId);
              nextRefs.push({
                ...r,
                blockId: reassignToBlockId,
                chapter: String(target.chapter),
                topic: String(target.topic),
                anchor: String(target.anchor_code),
              });
            }
          } else if (r) {
            const k = r.blockId || `${r.chapter}|${r.topic}|${r.anchor}`;
            if (!seenBlock.has(k)) {
              seenBlock.add(k);
              nextRefs.push(r);
            }
          }
        }
        statements.push({
          sql: "UPDATE questions SET theory_refs = ? WHERE id = ?",
          args: [JSON.stringify(nextRefs), qId],
        });
      }
    }

    statements.push({
      sql: "DELETE FROM theory_blocks WHERE id = ?",
      args: [id],
    });
    await client.batch(statements, "write");

    return NextResponse.json({
      success: true,
      deletedId: id,
      reassignedCount: linkedRows.length,
    });
  } catch (error) {
    console.error("[API DELETE /api/theory/blocks Error]:", error);
    return NextResponse.json({ error: "Không thể xóa khối lý thuyết." }, { status: 500 });
  }
}
