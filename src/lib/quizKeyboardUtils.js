/**
 * Các hàm thuần hỗ trợ điều hướng và chọn đáp án bằng bàn phím trong trang làm bài Quiz.
 * Tách riêng logic khỏi React component để dễ kiểm thử tự động (Tier 1) và tái sử dụng.
 */

/**
 * Ánh xạ phím tắt `1–4` sang mức chất lượng SM-2 sau khi đã trả lời câu hỏi hoặc đã lật Flashcard.
 */
export const SM2_SHORTCUT_QUALITY_MAP = {
  1: 1, // Quên
  2: 3, // Khó
  3: 4, // Ổn
  4: 5, // Dễ
};

/**
 * Tính chỉ số đáp án kế tiếp khi người dùng nhấn các phím mũi tên trên bàn phím.
 * Hỗ trợ di chuyển vòng tròn: từ đáp án cuối về đầu và từ đầu về cuối.
 *
 * @param {number|null|undefined} currentIndex Chỉ số đáp án đang được highlight tạm (hoặc null nếu chưa chọn)
 * @param {string} key Giá trị `e.key` của sự kiện bàn phím
 * @param {number} optionsCount Tổng số đáp án của câu hỏi hiện tại
 * @returns {number|null} Chỉ số đáp án mới, hoặc null nếu danh sách đáp án rỗng
 */
export function getNextFocusedOptionIndex(currentIndex, key, optionsCount) {
  const count = Number(optionsCount) || 0;
  if (count <= 0) return null;

  const isValidCurrent =
    typeof currentIndex === "number" &&
    Number.isInteger(currentIndex) &&
    currentIndex >= 0 &&
    currentIndex < count;

  if (key === "ArrowDown" || key === "ArrowRight") {
    return isValidCurrent ? (currentIndex + 1) % count : 0;
  }

  if (key === "ArrowUp" || key === "ArrowLeft") {
    return isValidCurrent ? (currentIndex - 1 + count) % count : count - 1;
  }

  return isValidCurrent ? currentIndex : null;
}

/**
 * Phân giải hành động bàn phím trong trang làm bài Quiz.
 * Bảo toàn toàn bộ phím tắt cũ (`A-F`, `1-6`, `Space`, `P`, `N`) và bổ sung
 * điều hướng bằng 4 phím mũi tên kết hợp `Space` / `Enter` để xác nhận chọn đáp án.
 *
 * @param {object} params Ngữ cảnh sự kiện bàn phím và trạng thái câu hỏi hiện tại
 * @param {string} params.key Giá trị `e.key`
 * @param {string} [params.code] Giá trị `e.code`
 * @param {boolean} [params.ctrlKey] Trạng thái giữ Ctrl
 * @param {boolean} [params.metaKey] Trạng thái giữ Meta/Cmd
 * @param {boolean} [params.altKey] Trạng thái giữ Alt
 * @param {number} params.optionsCount Số lượng phương án của câu hiện tại
 * @param {number|null} params.focusedOptionIndex Chỉ số phương án đang được trỏ bằng bàn phím
 * @param {string} params.studyMode Chế độ học: `"practice"` | `"exam"` | `"flashcard"`
 * @param {boolean} [params.isAnswered] Trạng thái đã trả lời câu hỏi hiện tại
 * @param {boolean} [params.flashcardRevealed] Trạng thái đã lật đáp án ở chế độ Flashcard
 * @param {number|null} params.autoNextCountdown Số giây đếm ngược tự chuyển câu (hoặc null)
 * @param {boolean} [params.isInteractiveElementFocused] Có đang focus button/link/select trên DOM hay không
 * @returns {{ type: "none" | "focus_option" | "answer_option" | "rate_sm2" | "cancel_auto_next" | "next" | "previous", index?: number, quality?: number, checkSelection?: boolean }}
 */
export function resolveQuizKeyAction({
  key = "",
  code = "",
  ctrlKey = false,
  metaKey = false,
  altKey = false,
  optionsCount = 0,
  focusedOptionIndex = null,
  studyMode = "practice",
  isAnswered = false,
  flashcardRevealed = false,
  autoNextCountdown = null,
  isInteractiveElementFocused = false,
}) {
  // Không can thiệp vào các tổ hợp phím tắt của trình duyệt/hệ điều hành (Ctrl+C, Ctrl+P, Alt+Left...)
  if (ctrlKey || metaKey || altKey) {
    return { type: "none" };
  }

  if(key==="ArrowRight" && studyMode==="practice" && isAnswered && autoNextCountdown!==null){
    return {type:"advance_now"};
  }
  const count = Number(optionsCount) || 0;
  const canAnswer =
    count > 0 &&
    (studyMode === "exam" || (studyMode === "practice" && !isAnswered));

  const hasValidFocus =
    canAnswer &&
    typeof focusedOptionIndex === "number" &&
    Number.isInteger(focusedOptionIndex) &&
    focusedOptionIndex >= 0 &&
    focusedOptionIndex < count;

  if (
    key === "ArrowUp" ||
    key === "ArrowDown" ||
    key === "ArrowLeft" ||
    key === "ArrowRight"
  ) {
    if (!canAnswer) return { type: "none" };
    return {
      type: "focus_option",
      index: getNextFocusedOptionIndex(focusedOptionIndex, key, count),
    };
  }

  if (code === "Space" || key === " ") {
    if (hasValidFocus) {
      return { type: "answer_option", index: focusedOptionIndex };
    }
    if (autoNextCountdown !== null) {
      return { type: "cancel_auto_next", checkSelection: true };
    }
    return { type: "next", checkSelection: true };
  }

  if (key === "Enter") {
    if (hasValidFocus) {
      return { type: "answer_option", index: focusedOptionIndex };
    }
    // Tránh cướp Enter khi người dùng đang focus trực tiếp vào nút bấm, liên kết hoặc select
    if (!isInteractiveElementFocused) {
      if (autoNextCountdown !== null) {
        return { type: "cancel_auto_next", checkSelection: false };
      }
      if (isAnswered) {
        return { type: "next", checkSelection: false };
      }
    }
    return { type: "none" };
  }

  const lowerKey = String(key).toLowerCase();

  const canRateSm2 =
    (studyMode === "practice" && isAnswered) ||
    (studyMode === "flashcard" && flashcardRevealed);

  if (["1", "2", "3", "4"].includes(lowerKey) && canRateSm2) {
    return {
      type: "rate_sm2",
      quality: SM2_SHORTCUT_QUALITY_MAP[lowerKey],
    };
  }

  if (["1", "2", "3", "4", "5", "6"].includes(lowerKey)) {
    const index = parseInt(lowerKey, 10) - 1;
    if (canAnswer && index >= 0 && index < count) {
      return { type: "answer_option", index };
    }
    return { type: "none" };
  }

  if (["a", "b", "c", "d", "e", "f"].includes(lowerKey)) {
    const index = lowerKey.charCodeAt(0) - 97;
    if (canAnswer && index >= 0 && index < count) {
      return { type: "answer_option", index };
    }
    return { type: "none" };
  }

  if (lowerKey === "p") {
    return { type: "previous" };
  }

  if (lowerKey === "n") {
    return { type: "next", checkSelection: false };
  }

  return { type: "none" };
}
