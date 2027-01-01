import client, { initDb } from "@/lib/turso";
import { questionContentHash, writeQuestionRevision } from "@/lib/questionRevisionStore";
import {
  expectedQuestionRevision,
  expectedQuestionContentHash,
  questionApiError,
  questionJson,
  savedQuestionResponse,
} from "@/lib/questionApiUtils";

export async function POST(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { role, username } = body || {};
    const newHint = typeof body?.new_hint === "object" && body.new_hint !== null
      ? JSON.stringify(body.new_hint) : body?.new_hint;
    if (typeof newHint !== "string" || newHint.trim() === "") {
      return questionJson({ error: "Nội dung gợi ý không được để trống." }, 400);
    }
    const requestedRevision = expectedQuestionRevision(body);
    const requestedHash = expectedQuestionContentHash(body);
    await initDb();
    const res = await client.execute({ sql: "SELECT * FROM questions WHERE id = ?", args: [id] });
    const question = res.rows[0];
    if (!question) return questionJson({ error: "Không tìm thấy câu hỏi." }, 404);

    const expectedRevision = requestedRevision !== undefined ? requestedRevision : question.content_revision ?? null;
    const pendingHint = question.hint_pending_text ?? null;
    if (pendingHint && role !== "Admin") {
      if (pendingHint === newHint && expectedRevision === (question.content_revision ?? null) &&
          (requestedHash === undefined || requestedHash === questionContentHash(question))) {
        return savedQuestionResponse(question, { message: "Gợi ý đang chờ duyệt." });
      }
      return questionJson({ error: "Đã có gợi ý đang chờ duyệt. Hãy đợi quản trị viên xử lý trước.", code: "QUESTION_HINT_PENDING" }, 409);
    }

    const guard = {
      id,
      expectedRevision,
      expectedContentHash: requestedHash !== undefined ? requestedHash : questionContentHash(question),
      expectedPendingHintText: pendingHint,
      expectedHintStatus: question.hint_status,
    };
    if (role === "Admin") {
      // Gợi ý pending chỉ được giải quyết từ màn duyệt có thao tác rõ ràng.
      if (pendingHint) {
        return questionJson({ error: "Câu hỏi có gợi ý chờ duyệt. Vui lòng xử lý tại trang duyệt gợi ý.", code: "QUESTION_HINT_PENDING" }, 409);
      }
      const updated = await writeQuestionRevision(client, {
        ...guard,
        patch: { hint_text: newHint, hint_status: "approved", hint_pending_text: null, hint_updated_by: username ?? null },
      });
      return savedQuestionResponse(updated, { message: "Đã cập nhật gợi ý trực tiếp (Admin)." });
    }
    if (!question.hint_text) {
      const updated = await writeQuestionRevision(client, {
        ...guard,
        patch: { hint_text: newHint, hint_status: "auto_accepted", hint_pending_text: null, hint_updated_by: username ?? null },
      });
      return savedQuestionResponse(updated, { message: "Gợi ý đã được chấp nhận tự động." });
    }

    // Chỉ ghi bản nháp: gợi ý công khai và revision hiện hành không thay đổi.
    const updated = await writeQuestionRevision(client, {
      ...guard,
      patch: { hint_pending_text: newHint, hint_status: "pending", hint_updated_by: username ?? null },
    });
    return savedQuestionResponse(updated, { message: "Gợi ý đã được gửi và đang chờ duyệt." });
  } catch (error) {
    return questionApiError(error, "Lỗi đóng góp hint:");
  }
}
