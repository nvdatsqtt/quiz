/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Hàm tiện ích thuần xử lý tiến trình câu hỏi, đảm bảo không bao giờ ghi đè
 * câu đã trả lời (isAnswered: true) thành trạng thái bỏ qua (isSkipped: true).
 */

/**
 * Đánh dấu câu hiện tại là bỏ qua nếu và chỉ nếu người dùng chưa chọn đáp án và chưa bỏ qua trước đó.
 * @param {object} params
 * @param {Record<number, object>} params.quizProgress - Bản đồ tiến trình hiện tại theo chỉ số câu hỏi.
 * @param {number} params.currentQuestionIndex - Chỉ số câu hỏi hiện tại.
 * @param {boolean} params.isAnswered - Trạng thái đã trả lời trên UI.
 * @param {number} params.timePerQuestion - Thời gian đã dừng ở câu hiện tại (giây).
 * @returns {{ nextProgress: Record<number, object>, didSkip: boolean }} Tiến trình mới và cờ báo có đánh dấu bỏ qua hay không.
 */
export function applySkipIfUnanswered({
  quizProgress = {},
  currentQuestionIndex,
  isAnswered,
  timePerQuestion = 0,
}) {
  const existing = quizProgress?.[currentQuestionIndex];
  const alreadyAnswered = Boolean(isAnswered || existing?.isAnswered);
  const alreadySkipped = Boolean(existing?.isSkipped);

  if (alreadyAnswered || alreadySkipped) {
    return {
      nextProgress: quizProgress,
      didSkip: false,
    };
  }

  return {
    nextProgress: {
      ...quizProgress,
      [currentQuestionIndex]: {
        isAnswered: false,
        isSkipped: true,
        timeSpent: timePerQuestion,
      },
    },
    didSkip: true,
  };
}
