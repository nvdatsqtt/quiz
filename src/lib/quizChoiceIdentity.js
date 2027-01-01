import {
  hasQuestionIdentityMetadata, readOptionIdentity, readQuestionChoices,
  resolveSelectedOptionId, isOptionCorrect, makeQuestionSnapshot,
} from "./questionOptionIds.js";

/** Xác minh phương án người học vừa chọn thuộc đúng thứ tự hiển thị; không suy đoán index khi có xung đột. */
export function resolveQuizChoice(question, selectedText, clickedIndex = undefined) {
  const choices = readQuestionChoices(question);
  const identity = readOptionIdentity(question);
  if (!choices || (!identity && hasQuestionIdentityMetadata(question))) return null;
  const index = choices.options.indexOf(selectedText);
  if (index < 0 || choices.options.lastIndexOf(selectedText) !== index ||
      (clickedIndex !== undefined && clickedIndex !== index)) return null;
  const selectedOptionId = identity ? resolveSelectedOptionId(question, selectedText) : null;
  if (identity && (!selectedOptionId || selectedOptionId !== identity.optionIds[index])) return null;
  return {
    selectedOption: selectedText,
    selectedOptionId,
    correctOptionId: identity?.correctOptionId ?? null,
    questionRevision: identity?.revision ?? null,
    isCorrect: isOptionCorrect(question, selectedText, selectedOptionId),
  };
}

/** Đọc kết quả từ phiên đã cố định; null là không đủ bằng chứng, không được coi là sai hoặc bỏ qua. */
export function resolveQuizProgressCorrectness(question, progress) {
  if (!progress?.isAnswered) return null;
  const choice = resolveQuizChoice(question, progress.selectedOption);
  if (!choice) return null;
  // Phiên đã có ID phải chứa chính ID của phương án được chọn. Phiên legacy không nhận ID lạ.
  if ((progress.selectedOptionId ?? null) !== choice.selectedOptionId ||
      (progress.questionRevision != null && Number(progress.questionRevision) !== choice.questionRevision) ||
      (progress.correctOptionId != null && progress.correctOptionId !== choice.correctOptionId)) return null;
  return choice.isCorrect;
}

/** Metadata attempt đủ cho lịch sử/đồng bộ. Flashcard tự đánh giá và bỏ qua không mang ID phương án chọn. */
export function quizAttemptIdentity(question, selectedOptionId = null) {
  const identity = readOptionIdentity(question);
  return {
    selectedOptionId: identity?.optionIds.includes(selectedOptionId) ? selectedOptionId : null,
    correctOptionId: identity?.correctOptionId ?? null,
    questionRevision: identity?.revision ?? null,
    contentRevision: identity?.revision ?? null,
    questionSnapshot: makeQuestionSnapshot(question),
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

/** Kiểm tra phiên bản trước khi cho phép sửa bản canonical từ cache ngân hàng, không lấy thứ tự trộn. */
export function canEditQuizQuestion(active, canonical) {
  if (!active || !canonical || active.id !== canonical.id || active.question !== canonical.question ||
      active.answer !== canonical.answer || active.hint_text !== canonical.hint_text ||
      (active.content_hash && canonical.content_hash && active.content_hash !== canonical.content_hash)) return false;
  const a = readQuestionChoices(active), b = readQuestionChoices(canonical);
  if (!a || !b || a.options.length !== b.options.length || a.options.some(text => !b.options.includes(text))) return false;
  const ai = readOptionIdentity(active), bi = readOptionIdentity(canonical);
  if (!ai && !bi) return !hasQuestionIdentityMetadata(active) && !hasQuestionIdentityMetadata(canonical);
  return Boolean(ai && bi && ai.revision === bi.revision && ai.correctOptionId === bi.correctOptionId &&
    ai.optionIds.every((id, i) => bi.optionIds[bi.options.indexOf(ai.options[i])] === id));
}
