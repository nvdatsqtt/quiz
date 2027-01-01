import client, { initDb } from "@/lib/turso";
import { deleteQuestionRevision, questionContentHash, writeQuestionRevision } from "@/lib/questionRevisionStore";
import {
  expectedQuestionRevision,
  expectedQuestionContentHash,
  parseExpectedQuestionContentHash,
  invalidQuestionRequest,
  parseExpectedQuestionRevision,
  questionApiError,
  questionJson,
  savedQuestionResponse,
} from "@/lib/questionApiUtils";

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();

    // Giữ cơ chế phân quyền hiện tại; không tin metadata ID từ form/shuffle của client.
    if (body?.role !== "Admin") {
      return questionJson({ error: "Không có quyền thực hiện." }, 403);
    }
    const data = body.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return questionJson({ error: "Thiếu dữ liệu câu hỏi." }, 400);
    }
    const expectedRevision = expectedQuestionRevision(body, data);
    const requestedHash = expectedQuestionContentHash(body, data);
    const optionIdMapping = body.optionIdMapping ?? data.optionIdMapping ?? body.option_id_mapping ?? data.option_id_mapping;
    if (optionIdMapping !== undefined && !Array.isArray(optionIdMapping)) {
      return questionJson({ error: "Ánh xạ ID phương án phải là mảng theo thứ tự mới." }, 400);
    }
    await initDb();

    // Cần đọc trạng thái hiện hành để phát hiện lời giải cũ bị giữ nguyên khi đổi đáp án đúng.
    const currentResult = await client.execute({ sql: "SELECT * FROM questions WHERE id = ?", args: [id] });
    const current = currentResult.rows[0];
    if (!current) return questionJson({ error: "Không tìm thấy câu hỏi." }, 404);

    const patch = {};
    for (const name of ["question", "options", "answer"]) {
      if (data[name] !== undefined) patch[name] = data[name];
    }
    for (const name of ["chapter", "topic", "difficulty", "source_tier", "q_type"]) {
      if (data[name] != null) patch[name] = data[name];
    }
    if (Array.isArray(data.images)) patch.images = data.images;

    // Admin form có thể gửi hint v3 đồng thời với phương án đã sửa.
    // Không tin hint_status hay hint_pending_text do form cũ trả lại.
    if (data.hint_text !== undefined) {
      const newHint = typeof data.hint_text === "object" && data.hint_text !== null
        ? JSON.stringify(data.hint_text) : data.hint_text;
      if (newHint != null && typeof newHint !== "string") {
        throw invalidQuestionRequest("Nội dung gợi ý không hợp lệ.");
      }
      if ((newHint || "") !== (current.hint_text || "")) {
        patch.hint_text = newHint || null;
        patch.hint_status = newHint ? "approved" : "none";
      }
    }
    const changesAnswer = patch.answer !== undefined && patch.answer !== current.answer;
    if (changesAnswer && current.hint_text && !Object.hasOwn(patch, "hint_text")) {
      throw invalidQuestionRequest(
        "Đáp án đúng đã đổi nhưng gợi ý cũ chưa được cập nhật. Hãy lưu kèm gợi ý phù hợp.",
        "QUESTION_REVISION_CONFLICT",
      );
    }

    const updated = await writeQuestionRevision(client, {
      id,
      patch,
      expectedRevision: expectedRevision !== undefined ? expectedRevision : current.content_revision ?? null,
      optionIdMapping,
      expectedContentHash: requestedHash !== undefined ? requestedHash : questionContentHash(current),
      // Không được vô tình xóa hay duyệt gợi ý pending khi đang sửa câu hỏi.
      expectedPendingHintText: current.hint_pending_text ?? null,
      expectedHintStatus: current.hint_status,
    });
    return savedQuestionResponse(updated);
  } catch (error) {
    return questionApiError(error, "Lỗi cập nhật câu hỏi:");
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const url = new URL(request.url);
    // Giữ hợp đồng quyền Admin của endpoint hiện có.
    if (url.searchParams.get("role") !== "Admin") {
      return questionJson({ error: "Không có quyền thực hiện." }, 403);
    }
    const expectedRevision = parseExpectedQuestionRevision(url.searchParams.has("expectedRevision")
      ? url.searchParams.get("expectedRevision") : undefined);
    await initDb();
    const expectedContentHash = parseExpectedQuestionContentHash(url.searchParams.has("expectedContentHash")
      ? url.searchParams.get("expectedContentHash") : undefined);
    await deleteQuestionRevision(client, { id, expectedRevision, expectedContentHash });
    return questionJson({ success: true });
  } catch (error) {
    return questionApiError(error, "Lỗi xóa câu hỏi:");
  }
}
