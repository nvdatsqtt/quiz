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

/** Giữ nguyên dữ liệu cũ nhưng đánh dấu identity lỗi; tuyệt đối không phát UUID khi đọc. */
export function questionIdentityFields(row) {
  const identity = readQuestionIdentity(row);
  return {
    ...identity,
    content_hash: questionContentHash(row),
    identity_status: identity.content_revision != null
      ? "ready"
      : hasQuestionIdentityMetadata(row) ? "invalid" : "legacy",
  };
}

/** Chuẩn hóa câu hỏi canon trả từ DB, các mảng JSON cũ vẫn giữ hình thức mảng. */
export function formatQuestionApiRow(row) {
  return {
    ...row,
    options: parseQuestionArray(row.options) || [],
    images: parseQuestionArray(row.images) || [],
    theory_refs: parseQuestionArray(row.theory_refs) || [],
    ...questionIdentityFields(row),
  };
}

/** Mọi thao tác ghi trả chính bản ghi đã lưu, để editor không tự trộn ID cũ với chữ mới. */
export function savedQuestionResponse(row, extra = {}) {
  const question = formatQuestionApiRow(row);
  return questionJson({ success: true, ...extra, question, ...questionIdentityFields(row) });
}
