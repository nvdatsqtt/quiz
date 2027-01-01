import { readOptionIdentity } from "./questionOptionIds.js";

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
