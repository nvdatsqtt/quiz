import { normalizeOptionText, readOptionIdentity } from "./questionOptionIds.js";

/**
 * Chụp thứ tự canon tại thời điểm mở form. Không tự cấp ID cho câu legacy
 * hoặc câu có metadata không hợp lệ.
 */
export function createOptionEditBasis(question) {
  const identity = readOptionIdentity(question);
  return identity ? { options: [...identity.options], ids: [...identity.optionIds] } : null;
}

/**
 * Chỉ cho phép xác nhận "cùng mệnh đề" với phương án cũ cùng vị trí canon,
 * có nội dung đã sửa. ID gắn với nội dung trùng nguyên văn ở vị trí khác
 * luôn được dành cho phương án đó và không được dùng lại.
 */
export function canPreserveEditedOptionId(basis, options, index) {
  if (!basis || !Array.isArray(options) || !Number.isInteger(index) || index < 0 ||
      index >= basis.options.length || !basis.ids[index]) return false;
  const oldText = basis.options[index];
  const newText = options[index];
  return typeof newText === "string" && Boolean(newText.trim()) &&
    !basis.options.includes(newText) &&
    !options.some((text, otherIndex) => otherIndex !== index && text === oldText);
}

/**
 * Xóa xác nhận cũ khi phương án được sửa lại hoặc ID không còn đủ điều kiện.
 * Trạng thái này chỉ thuộc bản nháp tại form, không được ghi cơ sở dữ liệu.
 */
export function resetEditedOptionPreservations(basis, options, flags, changedIndex) {
  return options.map((_, index) => index !== changedIndex && flags[index] === true &&
    canPreserveEditedOptionId(basis, options, index));
}

/**
 * Ghép ID theo nội dung trùng nguyên văn trước (kể cả đổi vị trí), rồi áp dụng
 * lựa chọn rõ ràng của người sửa. Nội dung mới nhận null để server cấp UUID.
 * Không có danh tính ban đầu thì bỏ mapping để server thực hiện tương thích legacy.
 */
export function buildEditedOptionIdMapping(basis, options, flags = []) {
  if (!basis || !Array.isArray(options)) return undefined;
  const used = new Set();
  const mappings = options.map((text) => {
    const originalIndex = basis.options.indexOf(text);
    const id = originalIndex >= 0 ? basis.ids[originalIndex] : null;
    if (!id || used.has(id)) return null;
    used.add(id);
    return id;
  });
  for (let index = 0; index < options.length; index += 1) {
    if (mappings[index] || flags[index] !== true || !canPreserveEditedOptionId(basis, options, index)) continue;
    const id = basis.ids[index];
    if (!used.has(id)) {
      mappings[index] = id;
      used.add(id);
    }
  }
  return mappings;
}

// Gỡ thẻ trang trí giống normalizeHintComparison trên server để đối chiếu nội dung thuần.
function normalizeHintText(value) {
  return normalizeOptionText(
    typeof value === "string"
      ? value.replace(/<\/?(?:span|strong|b|em|i|u|s|del|mark|font)(?:\s+[^>]*)?>/gi, "")
      : value
  );
}

/**
 * Đồng bộ JSON Hint v3 khi Admin sửa nội dung câu hỏi hoặc xác nhận "Giữ ID (chỉ sửa cách diễn đạt)"
 * cho một phương án. Bảo toàn thẻ highlight nếu nội dung không đổi và không tự ghi đè lời giải
 * cho phương án thay mới hoàn toàn (không tick giữ ID).
 * @param {object} params
 * @param {string|null|undefined} params.hintText Chuỗi hint hiện tại (Hint v1 thuần hoặc JSON Hint v3).
 * @param {string} params.newQuestion Nội dung câu hỏi mới từ form.
 * @param {{options:string[],ids:string[]}|null} params.basis Bản chụp phương án gốc khi mở form.
 * @param {string[]} params.newOptions Danh sách nội dung phương án mới.
 * @param {boolean[]} params.preserveEditedOptionIds Cờ xác nhận giữ ID từng phương án.
 * @returns {string|null|undefined}
 */
export function reconcileHintV3ForQuestionEdit({
  hintText,
  newQuestion,
  basis,
  newOptions,
  preserveEditedOptionIds = [],
} = {}) {
  if (typeof hintText !== "string" || !hintText.trim()) return hintText;
  let hint;
  try {
    hint = JSON.parse(hintText);
  } catch {
    return hintText; // Hint v1 văn bản thuần
  }
  if (!hint || typeof hint !== "object") return hintText;
  const hasQuestionHighlight = Object.prototype.hasOwnProperty.call(hint, "question_highlight");
  const hasOptions = Object.prototype.hasOwnProperty.call(hint, "options");
  if (!hasQuestionHighlight && !hasOptions) return hintText;

  let changed = false;
  const nextHint = {
    ...hint,
    ...(Array.isArray(hint.options)
      ? { options: hint.options.map((entry) => (entry && typeof entry === "object" ? { ...entry } : entry)) }
      : {}),
  };

  if (typeof newQuestion === "string" && newQuestion.trim()) {
    if (normalizeHintText(nextHint.question_highlight) !== normalizeHintText(newQuestion)) {
      nextHint.question_highlight = newQuestion;
      changed = true;
    }
  }

  if (Array.isArray(nextHint.options) && basis && Array.isArray(newOptions)) {
    for (let i = 0; i < newOptions.length; i += 1) {
      if (preserveEditedOptionIds?.[i] !== true) continue;
      if (!canPreserveEditedOptionId(basis, newOptions, i)) continue;
      const oldNorm = normalizeHintText(basis.options[i]);
      const matched = nextHint.options.find(
        (entry) => entry && typeof entry.text === "string" && normalizeHintText(entry.text) === oldNorm
      );
      if (matched && normalizeHintText(matched.text) !== normalizeHintText(newOptions[i])) {
        matched.text = newOptions[i];
        changed = true;
      }
    }
  }

  return changed ? JSON.stringify(nextHint) : hintText;
}
