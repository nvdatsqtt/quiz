import { readOptionIdentity } from "./questionOptionIds.js";

/** Lấy văn bản chỉ để trình bày; không dùng text làm khóa. */
export function optionDisplayText(question, optionId) {
  const option = question?.options?.find?.(item => item?.id === optionId);
  return typeof option?.text === "string" ? option.text : "";
}

export function correctOptionText(question) {
  return optionDisplayText(question, question?.correct_option_id);
}

/** Xác minh ID thuộc chính phiên bản đang làm; tuyệt đối không suy từ text hoặc vị trí. */
export function resolveQuizChoice(question, selectedOptionId) {
  const identity = readOptionIdentity(question);
  if (!identity || typeof selectedOptionId !== "string" || !identity.optionIds.includes(selectedOptionId)) return null;
  return {
    selectedOptionId,
    questionRevision: identity.revision,
    isCorrect: selectedOptionId === identity.correctOptionId,
  };
}

/** Phiên đã trả lời phải có ID + revision hợp lệ; null nghĩa là không thể xác minh. */
export function resolveQuizProgressCorrectness(question, progress) {
  if (!progress?.isAnswered) return null;
  const choice = resolveQuizChoice(question, progress.selectedOptionId);
  if (!choice || Number(progress.questionRevision) !== choice.questionRevision) return null;
  return choice.isCorrect;
}

/** Metadata attempt đủ cho lịch sử/đồng bộ. Flashcard tự đánh giá và bỏ qua không mang ID phương án chọn. */
export function quizAttemptIdentity(question, selectedOptionId = null) {
  const identity = readOptionIdentity(question);
  return {
    selectedOptionId: identity?.optionIds.includes(selectedOptionId) ? selectedOptionId : null,
    questionRevision: identity?.revision ?? null,
  };
}

/** Chỉ kết quả có thể xác minh mới được chấm; nhắc lại tức thì không tính điểm. */
export function calculateQuizSessionStats(questions, progress = {}) {
  let correct = 0, wrong = 0, unattempted = 0;
  const invalid = [];
  questions.forEach((question, index) => {
    if (question.instantRepeat) return;
    const entry = progress[index];
    if (!entry?.isAnswered) {
      unattempted += 1;
      return;
    }
    const isCorrect = resolveQuizProgressCorrectness(question, entry);
    if (isCorrect === true) correct += 1;
    else if (isCorrect === false) wrong += 1;
    else invalid.push(index);
  });
  return { correct, wrong, unattempted, score: correct * 4, invalid };
}

/**
 * Xác định các chỉ số phương án cần tự động mở giải thích ngay sau khi trả lời ở chế độ ôn luyện.
 * Luôn mở đáp án đúng; nếu người dùng chọn sai thì mở thêm phương án sai vừa chọn.
 * @param {Object|null} question Câu hỏi hiện tại theo thứ tự phương án đang hiển thị.
 * @param {string|null} selectedOptionId ID phương án người dùng vừa chọn.
 * @returns {Record<number, boolean>} Bản đồ chỉ số phương án cần mở rộng giải thích.
 */
export function computeAutoExpandedOptionHints(question, selectedOptionId = null) {
  if (!question || !Array.isArray(question.options)) return {};
  const expanded = {};
  question.options.forEach((option, index) => {
    const choice = resolveQuizChoice(question, option?.id);
    if (!choice) return;
    if (choice.isCorrect === true) {
      expanded[index] = true;
    } else if (selectedOptionId != null && option?.id === selectedOptionId && choice.isCorrect === false) {
      expanded[index] = true;
    }
  });
  return expanded;
}

/** Kiểm tra phiên bản trước khi cho phép sửa bản canonical từ cache ngân hàng, không lấy thứ tự trộn. */
export function canEditQuizQuestion(active, canonical) {
  if (!active || !canonical || active.id !== canonical.id || active.question !== canonical.question ||
      active.hint_text !== canonical.hint_text ||
      (active.content_hash && canonical.content_hash && active.content_hash !== canonical.content_hash)) return false;
  const ai = readOptionIdentity(active), bi = readOptionIdentity(canonical);
  return Boolean(ai && bi && ai.revision === bi.revision && ai.correctOptionId === bi.correctOptionId &&
    ai.options.length === bi.options.length &&
    ai.optionIds.every((id, i) => bi.options[bi.optionIds.indexOf(id)] === ai.options[i]));
}
