import { hasQuestionIdentityMetadata, parseQuestionArray, readQuestionIdentity } from "./questionOptionIds.js";
import { questionContentHash } from "./questionRevisionStore.js";

/** Trả JSON cùng mã HTTP; giữ định dạng phản hồi của API câu hỏi cũ. */
export function questionJson(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Chỉ công bố lỗi nghiệp vụ xác định, không đưa lỗi SQL hay chi tiết máy chủ ra client. */
export function questionApiError(error, context) {
  const statuses = {
    QUESTION_REQUEST_INVALID: 400,
    QUESTION_NOT_FOUND: 404,
    QUESTION_REVISION_CONFLICT: 409,
    QUESTION_HINT_PENDING: 409,
    QUESTION_IDENTITY_INVALID: 422,
    QUESTION_API_VERSION_REQUIRED: 409,
  };
  const status = statuses[error?.code];
  if (status) return questionJson({ error: error.message, code: error.code }, status);
  console.error(context, error);
  return questionJson({ error: "Lỗi máy chủ nội bộ." }, 500);
}

/** Tạo lỗi kiểm tra dữ liệu đầu vào với mã ổn định cho client. */
export function invalidQuestionRequest(message, code = "QUESTION_REQUEST_INVALID") {
  return Object.assign(new Error(message), { code });
}

/**
 * Đọc revision được client xác nhận: undefined là client cũ không gửi CAS;
 * null là đã quan sát bản ghi legacy; số nguyên dương là revision đã thấy.
 */
export function parseExpectedQuestionRevision(value) {
  if (value === undefined || value === null) return value;
  if (value === "null") return null;
  if (typeof value !== "number" && (typeof value !== "string" || !/^[1-9]\d*$/.test(value))) {
    throw invalidQuestionRequest("Phiên bản nội dung câu hỏi không hợp lệ.");
  }
  const revision = Number(value);
  if (!Number.isSafeInteger(revision) || revision < 1) {
    throw invalidQuestionRequest("Phiên bản nội dung câu hỏi không hợp lệ.");
  }
  return revision;
}

/** Nhận tên trường CAS mới và dữ liệu form cũ; không chấp nhận các giá trị mâu thuẫn. */
export function expectedQuestionRevision(body, data) {
  const values = [
    body?.expectedRevision, body?.expected_revision,
    data?.expectedRevision, data?.content_revision,
  ].filter((value) => value !== undefined).map(parseExpectedQuestionRevision);
  if (values.some((value) => value !== values[0])) {
    throw invalidQuestionRequest("Các phiên bản nội dung câu hỏi không khớp nhau.");
  }
  return values[0];
}

/** Hash nội dung dùng CAS cho bản ghi legacy chưa có revision; không phải thông tin xác thực. */
export function parseExpectedQuestionContentHash(value) {
  if (value === undefined || value === null) return value;
  if (value === "null") return null;
  if (typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) {
    throw invalidQuestionRequest("Dấu vân tay nội dung câu hỏi không hợp lệ.");
  }
  return value;
}

export function expectedQuestionContentHash(body, data) {
  const values = [
    body?.expectedContentHash, body?.expected_content_hash, data?.content_hash,
  ].filter((value) => value !== undefined).map(parseExpectedQuestionContentHash);
  if (values.some((value) => value !== values[0])) {
    throw invalidQuestionRequest("Dấu vân tay nội dung câu hỏi không khớp nhau.");
  }
  return values[0];
}

/** Phiên bản hợp đồng API: chỉ trả phương án {id,text}, không trả khóa đáp án chữ. */
export const QUESTION_OPTION_SCHEMA_VERSION = 2;

/** Buộc client ghi theo revision đã nhìn thấy, tránh phiên ứng dụng cũ ghi đè sau cutover. */
export function requireQuestionRevision(revision) {
  if (!Number.isSafeInteger(revision) || revision < 1) {
    throw invalidQuestionRequest(
      "Phiên bản ứng dụng/câu hỏi đã cũ. Hãy tải lại dữ liệu trước khi lưu.",
      "QUESTION_API_VERSION_REQUIRED",
    );
  }
  return revision;
}

/** Không nhận mảng text/đáp án text từ API runtime sau migration. */
export function rejectLegacyChoiceFields(data) {
  if (["answer", "correctAnswer", "option_ids", "optionIdMapping", "option_id_mapping"].some((key) => Object.hasOwn(data || {}, key))) {
    throw invalidQuestionRequest(
      "Định dạng phương án cũ không còn được hỗ trợ. Hãy tải lại ứng dụng.",
      "QUESTION_API_VERSION_REQUIRED",
    );
  }
}

/**
 * Adapter duy nhất cho request biên tập/prompt AI: lựa chọn được xác định bằng ID,
 * hoặc chỉ số canon chỉ trong bản nháp khi phương án đúng chưa được cấp UUID.
 * Text/answer dẫn xuất ngay tại đây chỉ dùng cho writer/prompt nội bộ, không chấm điểm.
 */
export function normalizeQuestionWriteChoices(data, { allowEmpty = false, allowMissingCorrect = false, allowNewIds = true } = {}) {
  rejectLegacyChoiceFields(data);
  const rows = data?.options ?? (allowEmpty ? [] : undefined);
  if (!Array.isArray(rows) || (!allowEmpty && rows.length < 2) || (rows.length > 0 && rows.length < 2)) {
    throw invalidQuestionRequest("Danh sách phương án ID không hợp lệ.");
  }
  if (rows.some((row) => !row || typeof row !== "object" || Array.isArray(row) ||
      typeof row.text !== "string" || !row.text.trim() ||
      !(row.id === null || typeof row.id === "string" && row.id.trim() === row.id && Boolean(row.id)))) {
    throw invalidQuestionRequest(
      "Phương án phải có cấu trúc {id,text}; tải lại ứng dụng nếu đang dùng định dạng cũ.",
      "QUESTION_API_VERSION_REQUIRED",
    );
  }
  const optionIdMapping = rows.map((row) => row.id);
  const retainedIds = optionIdMapping.filter((id) => id !== null);
  if (new Set(retainedIds).size !== retainedIds.length || (!allowNewIds && retainedIds.length !== rows.length)) {
    throw invalidQuestionRequest("ID phương án phải hợp lệ và không được trùng.");
  }
  const requestedId = data?.correct_option_id;
  const requestedIndex = data?.correct_option_index;
  if (requestedId !== undefined && requestedId !== null && (typeof requestedId !== "string" || !requestedId)) {
    throw invalidQuestionRequest("ID đáp án đúng không hợp lệ.");
  }
  let correctIndex = -1;
  if (typeof requestedId === "string") {
    correctIndex = optionIdMapping.indexOf(requestedId);
    if (correctIndex < 0 || (requestedIndex !== undefined && requestedIndex !== correctIndex)) {
      throw invalidQuestionRequest("ID đáp án đúng không khớp phương án đã gửi.");
    }
  } else if (requestedIndex !== undefined && requestedIndex !== null) {
    if (!Number.isSafeInteger(requestedIndex) || requestedIndex < 0 || requestedIndex >= rows.length ||
        optionIdMapping[requestedIndex] !== null || !allowNewIds) {
      throw invalidQuestionRequest("Chỉ số đáp án chỉ dùng cho phương án đúng mới chưa có ID.");
    }
    correctIndex = requestedIndex;
  } else if (!allowMissingCorrect && !(allowEmpty && rows.length === 0)) {
    throw invalidQuestionRequest("Cần xác định đáp án đúng bằng ID.");
  }
  return {
    options: rows.map((row) => row.text),
    answer: correctIndex >= 0 ? rows[correctIndex].text : "",
    optionIdMapping,
    correctIndex,
  };
}

/** Metadata bản ghi đã migrate; dữ liệu lỗi phải được đánh dấu, không phát UUID khi đọc. */
export function questionIdentityFields(row) {
  const identity = readQuestionIdentity(row);
  return {
    correct_option_id: identity.correct_option_id,
    content_revision: identity.content_revision,
    content_hash: questionContentHash(row),
    identity_status: identity.content_revision != null
      ? "ready"
      : hasQuestionIdentityMetadata(row) ? "invalid" : "legacy",
  };
}

/** Chuyển view nội bộ có mảng text/ID song song thành danh sách đối tượng API duy nhất. */
export function formatQuestionApiOptions(row) {
  const texts = parseQuestionArray(row.options) || [];
  const identity = readQuestionIdentity(row);
  const ids = identity.option_ids;
  return texts.map((text, index) => ({ id: ids?.[index] ?? null, text }));
}

/** Từ view canon trả JSON mới, loại các cột text/array dẫn xuất khỏi payload. */
export function formatQuestionApiRow(row) {
  const metadata = { ...row };
  delete metadata.options;
  delete metadata.option_ids;
  delete metadata.answer;
  return {
    ...metadata,
    options: formatQuestionApiOptions(row),
    images: parseQuestionArray(row.images) || [],
    theory_refs: parseQuestionArray(row.theory_refs) || [],
    ...questionIdentityFields(row),
    option_schema_version: QUESTION_OPTION_SCHEMA_VERSION,
  };
}

/** Mọi thao tác ghi trả chính bản ghi đã lưu, để editor không tự trộn ID cũ với chữ mới. */
export function savedQuestionResponse(row, extra = {}) {
  const question = formatQuestionApiRow(row);
  return questionJson({ success: true, ...extra, question, ...questionIdentityFields(row), option_schema_version: QUESTION_OPTION_SCHEMA_VERSION });
}
