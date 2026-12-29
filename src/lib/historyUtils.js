/**
 * Tập hợp hàm thuần chuẩn hóa dữ liệu câu trả lời trong lịch sử lượt thi.
 * Giúp bảo toàn chính xác phương án học viên đã chọn bất kể thứ tự options
 * đã bị xáo trộn ở client khi làm bài.
 */

import { stripHTMLTags } from "./hintUtils.js";

/**
 * Tuần tự hóa danh sách câu hỏi và tiến trình làm bài để lưu vào `quiz_history.list_questions`.
 * Lưu kèm cả `selected` (chỉ số theo mảng lúc thi để tương thích ngược) và `selectedText`
 * (nội dung gốc của phương án để đối chiếu chính xác với mảng options trong DB).
 *
 * @param {Array<{id: string, options?: string[]}>} questions Danh sách câu hỏi của phiên thi.
 * @param {Record<number, {isAnswered?: boolean, selectedOption?: string|null}>} progressObj Tiến trình theo chỉ số câu hỏi.
 * @returns {Array<{id: string, selected: number, selectedText: string|null}>}
 */
export function serializeAttemptQuestions(questions, progressObj) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q, idx) => {
    const progress = progressObj?.[idx];
    const hasAnswer = Boolean(
      progress &&
        progress.isAnswered &&
        progress.selectedOption !== null &&
        progress.selectedOption !== undefined &&
        progress.selectedOption !== ""
    );
    const options = Array.isArray(q?.options) ? q.options : [];
    const selectedIndex = hasAnswer ? options.indexOf(progress.selectedOption) : -1;
    return {
      id: q?.id,
      selected: selectedIndex,
      selectedText: hasAnswer ? String(progress.selectedOption) : null,
    };
  });
}

/**
 * Đối chiếu bản ghi đáp án đã lưu trong `list_questions` với mảng `options` gốc từ DB
 * để trả về đúng chỉ số `user_selected` (hoặc -1 nếu bỏ qua / không khớp).
 *
 * @param {string[]} dbOptions Mảng phương án gốc lưu trong bảng `questions`.
 * @param {{selected?: number, selectedText?: string|null}} item Bản ghi đáp án của 1 câu hỏi trong lịch sử.
 * @returns {number} Chỉ số phương án trong `dbOptions`, hoặc `-1` nếu học viên bỏ qua.
 */
export function resolveHistoryChoiceIndex(dbOptions, item) {
  if (!Array.isArray(dbOptions) || dbOptions.length === 0 || !item) {
    return -1;
  }

  // Ưu tiên khớp theo nội dung văn bản `selectedText` (an toàn khi client xáo trộn đáp án)
  if (Object.prototype.hasOwnProperty.call(item, "selectedText")) {
    if (!item.selectedText) {
      return -1;
    }
    const targetText = String(item.selectedText);
    const exactIdx = dbOptions.indexOf(targetText);
    if (exactIdx >= 0) {
      return exactIdx;
    }
    // Fallback so khớp sau khi loại bỏ thẻ HTML và khoảng trắng thừa
    const cleanedTarget = stripHTMLTags(targetText);
    if (cleanedTarget) {
      const normalizedIdx = dbOptions.findIndex(
        (opt) => stripHTMLTags(opt) === cleanedTarget
      );
      if (normalizedIdx >= 0) {
        return normalizedIdx;
      }
    }
    return -1;
  }

  // Tương thích ngược với các bản ghi lịch sử cũ chưa có trường `selectedText`
  if (
    typeof item.selected === "number" &&
    item.selected >= 0 &&
    item.selected < dbOptions.length
  ) {
    return item.selected;
  }
  return -1;
}
