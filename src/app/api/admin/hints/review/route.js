import client, { initDb } from "@/lib/turso";
import { questionContentHash, writeQuestionRevision } from "@/lib/questionRevisionStore";
import {
  expectedQuestionRevision,
  expectedQuestionContentHash,
  questionApiError,
  questionIdentityFields,
  questionJson,
  savedQuestionResponse,
} from "@/lib/questionApiUtils";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    if (url.searchParams.get("role") !== "Admin") {
      return questionJson({ error: "Không có quyền thực hiện." }, 403);
    }
    await initDb();
    const res = await client.execute(`SELECT id, subject_id, question, options, answer,
      hint_text, hint_status, hint_pending_text, hint_updated_by,
      images, option_ids, correct_option_id, content_revision
      FROM questions WHERE hint_status = 'pending' OR hint_status = 'auto_accepted'`);
    // Màn duyệt cũ tự parse options JSON; chỉ bổ sung identity và revision.
    const pendingHints = res.rows.map((row) => ({ ...row, ...questionIdentityFields(row) }));
    return questionJson({ pendingHints });
  } catch (error) {
    return questionApiError(error, "Lỗi lấy danh sách duyệt hint:");
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (body?.role !== "Admin") {
      return questionJson({ error: "Không có quyền thực hiện." }, 403);
    }
    const { questionId, action, hintStatus, updatedHintText } = body;
    if (typeof questionId !== "string" || !questionId.trim() || !["approve", "reject"].includes(action)
      || !["pending", "auto_accepted"].includes(hintStatus)) {
      return questionJson({ error: "Yêu cầu duyệt gợi ý không hợp lệ." }, 400);
    }
    const requestedRevision = expectedQuestionRevision(body);
    const requestedHash = expectedQuestionContentHash(body);
    const proposedHint = typeof updatedHintText === "object" && updatedHintText !== null
      ? JSON.stringify(updatedHintText) : updatedHintText;
    if (proposedHint != null && typeof proposedHint !== "string") {
      return questionJson({ error: "Nội dung gợi ý sửa không hợp lệ." }, 400);
    }
    await initDb();
    const current = (await client.execute({
      sql: "SELECT * FROM questions WHERE id = ?",
      args: [questionId],
    })).rows[0];
    if (!current) return questionJson({ error: "Không tìm thấy câu hỏi." }, 404);

    const pending = current.hint_pending_text ?? null;
    if (current.hint_status !== hintStatus ||
        (Object.hasOwn(body, "expectedPendingHintText") && body.expectedPendingHintText !== pending) ||
        (Object.hasOwn(body, "expectedHintStatus") && body.expectedHintStatus !== current.hint_status)) {
      return questionJson({ error: "Gợi ý đã thay đổi hoặc đã được xử lý. Hãy tải lại trước khi duyệt.", code: "QUESTION_REVISION_CONFLICT" }, 409);
    }
    let patch;
    if (action === "approve") {
      if (hintStatus === "pending") {
        const finalHint = proposedHint?.trim() ? proposedHint : pending;
        if (typeof finalHint !== "string" || !finalHint.trim()) {
          return questionJson({ error: "Không còn nội dung gợi ý chờ duyệt.", code: "QUESTION_REVISION_CONFLICT" }, 409);
        }
        patch = { hint_text: finalHint, hint_status: "approved", hint_pending_text: null };
      } else {
        patch = { hint_status: "approved", ...(proposedHint?.trim() ? { hint_text: proposedHint } : {}) };
      }
    } else if (hintStatus === "pending") {
      patch = { hint_status: "approved", hint_pending_text: null };
    } else {
      // Từ chối gợi ý đã auto_accepted là thay đổi nội dung hiển thị: cần revision mới.
      patch = { hint_text: null, hint_status: "none" };
    }
    const updated = await writeQuestionRevision(client, {
      id: questionId,
      patch,
      expectedRevision: requestedRevision !== undefined ? requestedRevision : current.content_revision ?? null,
      expectedContentHash: requestedHash !== undefined ? requestedHash : questionContentHash(current),
      expectedPendingHintText: pending,
      expectedHintStatus: hintStatus,
      allowPendingHintResolution: hintStatus === "pending",
    });
    return savedQuestionResponse(updated);
  } catch (error) {
    return questionApiError(error, "Lỗi duyệt hint:");
  }
}
