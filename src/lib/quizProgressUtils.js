/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Hàm tiện ích thuần xử lý tiến trình câu hỏi, đảm bảo không bao giờ ghi đè
 * câu đã trả lời (isAnswered: true) thành trạng thái bỏ qua (isSkipped: true).
 */

/**
 * Chặn cú bấm vào vùng giải thích khi câu vừa đổi. Các mốc cùng dùng performance.now().
 * @param {number} shownAt Thời điểm hiển thị đáp án, tính bằng mili giây.
 * @param {{index:number, at:number}|null} pending Lần bấm tạm của riêng câu hiện tại.
 * @param {number} index Vị trí đáp án vừa bấm.
 * @param {number} now Thời điểm bấm.
 * @returns {boolean} Có thể chuyển sang luồng ghi nhận câu trả lời.
 */
export function canSubmitOptionClick(shownAt, pending, index, now) {
  return now - shownAt >= 3000 ||
    (pending?.index === index && now - pending.at <= 500);
}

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

/**
 * Tính toán tỷ lệ các phân đoạn màu trên thanh tiến trình (đúng / sai / bỏ qua hoặc đã chọn).
 * @param {object} params
 * @param {number} params.totalQuestions - Tổng số câu hỏi trong phiên.
 * @param {Record<number, object>} params.quizProgress - Bản đồ tiến trình theo chỉ số câu hỏi.
 * @param {"practice"|"exam"|"flashcard"} params.studyMode - Chế độ học tập hiện tại.
 * @param {number} params.currentQuestionIndex - Chỉ số câu hỏi hiện tại (0-based).
 * @returns {{
 *   correctCount: number,
 *   wrongCount: number,
 *   otherCount: number,
 *   correctPct: number,
 *   wrongPct: number,
 *   otherPct: number,
 *   answeredCount: number,
 *   total: number
 * }} Số lượng và phần trăm của từng phân đoạn màu.
 */
export function computeProgressSegments({
  totalQuestions = 0,
  quizProgress = {},
  studyMode = "practice",
  currentQuestionIndex = 0,
}) {
  const total = Math.max(0, Number(totalQuestions) || 0);
  if (total === 0) {
    return {
      correctCount: 0,
      wrongCount: 0,
      otherCount: 0,
      correctPct: 0,
      wrongPct: 0,
      otherPct: 0,
      answeredCount: 0,
      total: 0,
    };
  }

  let correctCount = 0;
  let wrongCount = 0;
  let otherCount = 0;
  let answeredCount = 0;

  if (studyMode === "flashcard") {
    const safeIndex = Math.max(0, Number(currentQuestionIndex) || 0);
    otherCount = Math.min(total, safeIndex + 1);
    answeredCount = otherCount;
  } else if (studyMode === "exam") {
    for (let i = 0; i < total; i += 1) {
      if (quizProgress?.[i]?.isAnswered) {
        otherCount += 1;
        answeredCount += 1;
      }
    }
  } else {
    for (let i = 0; i < total; i += 1) {
      const entry = quizProgress?.[i];
      if (!entry) continue;
      if (entry.isAnswered) {
        answeredCount += 1;
        if (entry.isCorrect) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      } else if (entry.isSkipped) {
        otherCount += 1;
      }
    }
  }

  const correctPct = (correctCount / total) * 100;
  const wrongPct = (wrongCount / total) * 100;
  const otherPct = (otherCount / total) * 100;

  return {
    correctCount,
    wrongCount,
    otherCount,
    correctPct,
    wrongPct,
    otherPct,
    answeredCount,
    total,
  };
}
