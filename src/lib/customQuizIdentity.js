/**
 * Câu hỏi đề cá nhân là nội dung riêng của bộ đề, không phải ID ngân hàng.
 * Lưu lựa chọn đúng theo UUID và revision bất biến, không sao chép trường answer.
 */
import { normalizeOptionText } from "./questionOptionIds.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (value) => typeof value === "string" && UUID.test(value);
const metadataFields = ["explanation", "chapter", "topic", "q_type", "difficulty", "targetWeakness"];

/** Kiểm tra cấu trúc canonical của cả bộ, không dùng text để tìm đáp án đúng. */
export function validateCustomQuizQuestions(questions) {
  if (!Array.isArray(questions) || questions.length === 0) return false;
  const ids = new Set();
  const optionIds = new Set();
  for (const question of questions) {
    if (!question || !isUuid(question.id) || ids.has(question.id) ||
        !Number.isSafeInteger(question.revision) || question.revision < 1 ||
        typeof question.question !== "string" || !question.question.trim() ||
        Object.hasOwn(question, "answer") || Object.hasOwn(question, "answerIndex") ||
        !Array.isArray(question.options) || question.options.length < 2 ||
        !isUuid(question.correct_option_id)) return false;
    ids.add(question.id);
    const normalizedTexts = new Set();
    const available = new Set();
    for (const option of question.options) {
      if (!option || !isUuid(option.id) || optionIds.has(option.id) ||
          typeof option.text !== "string") return false;
      const normalized = normalizeOptionText(option.text);
      if (!normalized || normalizedTexts.has(normalized)) return false;
      normalizedTexts.add(normalized);
      available.add(option.id);
      optionIds.add(option.id);
    }
    if (!available.has(question.correct_option_id)) return false;
  }
  return true;
}

/**
 * Cấp UUID đúng lúc tạo nội dung riêng, không phát sinh UUID khi chỉ hiển thị/chấm đề đã lưu.
 * @param {Array<Object>} drafts Bản nháp AI có text options và answerIndex kiểm định.
 * @param {()=>string} createId Hàm UUID từ máy chủ.
 * @returns {Array<Object>|null} Nội dung canonical hoặc null nếu bản nháp lỗi.
 */
export function createCustomQuizQuestions(drafts, createId) {
  if (!Array.isArray(drafts) || !drafts.length || typeof createId !== "function") return null;
  const questions = [];
  for (const draft of drafts) {
    if (!draft || typeof draft.question !== "string" || !draft.question.trim() ||
      !Array.isArray(draft.options) || draft.options.length < 2 ||
      !draft.options.every((text) => typeof text === "string" && text.trim()) ||
      !Number.isInteger(draft.answerIndex) ||
      draft.answerIndex < 0 || draft.answerIndex >= draft.options.length) return null;
    const options = draft.options.map((text) => ({ id: createId(), text }));
    const row = {
      id: createId(), revision: 1, question: draft.question, options,
      correct_option_id: options[draft.answerIndex].id,
    };
    for (const field of metadataFields) {
      if (typeof draft[field] === "string") row[field] = draft[field];
    }
    questions.push(row);
  }
  return validateCustomQuizQuestions(questions) ? questions : null;
}

/**
 * Chấm một lượt đề cá nhân theo ID từ chính nội dung bất biến trong questions_json.
 * Bỏ qua được biểu diễn tường minh bằng selectedOptionId:null; thiếu bản ghi là lỗi, không tự suy.
 */
export function gradeCustomQuizAnswers(questions, answers) {
  if (!validateCustomQuizQuestions(questions)) return { ok: false, reason: "legacy_unresolved" };
  if (!Array.isArray(answers) || answers.length !== questions.length) return { ok: false, reason: "invalid_answers" };
  const byId = new Map(questions.map((question) => [question.id, question]));
  const seen = new Set();
  let correctCount = 0;
  for (const answer of answers) {
    const question = byId.get(answer?.questionId);
    if (!question || seen.has(question.id) || answer.questionRevision !== question.revision ||
        !Object.hasOwn(answer, "selectedOptionId") ||
        (answer.selectedOptionId !== null && !question.options.some((option) => option.id === answer.selectedOptionId))) {
      return { ok: false, reason: "identity_conflict" };
    }
    seen.add(question.id);
    if (answer.selectedOptionId === question.correct_option_id) correctCount++;
  }
  return { ok: true, correctCount, totalCount: questions.length };
}

/**
 * Chỉ dành cho migration ngoại tuyến của bộ đề cũ.
 * Ánh xạ answer text đúng một lần bằng exact match duy nhất; dữ liệu mơ hồ không thay đổi.
 * Không được gọi trong API GET/PUT hoặc lúc người học chọn đáp án.
 */
export function planLegacyCustomQuizIdentity(questions, createId) {
  if (validateCustomQuizQuestions(questions)) return { status: "already_migrated", questions };
  if (!Array.isArray(questions) || !questions.length) return { status: "legacy_unresolved" };
  const drafts = [];
  for (const legacy of questions) {
    if (!legacy || typeof legacy.answer !== "string" ||
        !Array.isArray(legacy.options) || !legacy.options.every((text) => typeof text === "string")) {
      return { status: "legacy_unresolved" };
    }
    const answerIndex = legacy.options.indexOf(legacy.answer);
    if (answerIndex < 0 || legacy.options.lastIndexOf(legacy.answer) !== answerIndex) {
      return { status: "legacy_unresolved" };
    }
    drafts.push({ ...legacy, answerIndex });
  }
  const canonical = createCustomQuizQuestions(drafts, createId);
  return canonical ? { status: "migrate", questions: canonical } : { status: "legacy_unresolved" };
}
