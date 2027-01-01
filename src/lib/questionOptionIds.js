import { stripHintDecorations } from "./hintUtils.js";

/** Đọc mảng JSON từ DB hoặc mảng đã chuẩn hóa trong client; không ép kiểu dữ liệu lỗi. */
export function parseQuestionArray(value) {
  if (Array.isArray(value)) return [...value];
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Chuẩn hóa trang trí/khoảng trắng, giữ phân biệt hoa thường và khối mã/KaTeX. */
export function normalizeOptionText(value) {
  return typeof value === "string"
    ? stripHintDecorations(value).normalize("NFC").trim()
    : "";
}

/** Kiểm tra phương án hợp lệ và chỉ một đáp án đúng; không áp cố định bốn lựa chọn cho mọi môn. */
export function readQuestionChoices(question) {
  const options = parseQuestionArray(question?.options);
  if (!options || options.length < 2 || options.some((text) => typeof text !== "string" || !text.trim())) return null;
  const normalized = options.map(normalizeOptionText);
  if (normalized.some((text) => !text) || new Set(normalized).size !== options.length) return null;
  if (typeof question?.answer !== "string") return null;
  const correctIndex = options.indexOf(question.answer);
  if (correctIndex < 0 || options.lastIndexOf(question.answer) !== correctIndex) return null;
  return { options, correctIndex };
}

/** Phân biệt câu legacy chưa có ID với câu đã có metadata nhưng dữ liệu không còn nhất quán. */
export function hasQuestionIdentityMetadata(question) {
  return question?.identity_status === "invalid" || [question?.option_ids, question?.correct_option_id, question?.content_revision]
    .some((value) => value !== null && value !== undefined);
}

/**
 * Đọc bộ danh tính từ một câu hỏi dạng DB hoặc API.
 * @param {object} question Câu hỏi có options, answer và metadata ID tùy chọn.
 * @returns {{options:string[],optionIds:string[],correctOptionId:string,revision:number}|null}
 */
export function readOptionIdentity(question) {
  const choices = readQuestionChoices(question);
  const optionIds = parseQuestionArray(question?.option_ids);
  const revision = Number(question?.content_revision);
  if (!choices || !optionIds || optionIds.length !== choices.options.length ||
      optionIds.some((id) => typeof id !== "string" || !id.trim()) || new Set(optionIds).size !== optionIds.length ||
      !Number.isSafeInteger(revision) || revision < 1 ||
      typeof question?.correct_option_id !== "string" || optionIds[choices.correctIndex] !== question.correct_option_id) return null;
  return { options: choices.options, optionIds, correctOptionId: question.correct_option_id, revision };
}

/** Trả metadata snake_case cho API; dữ liệu không hợp lệ không được quảng bá là có ID. */
export function readQuestionIdentity(question) {
  const identity = readOptionIdentity(question);
  return {
    option_ids: identity?.optionIds ?? null,
    correct_option_id: identity?.correctOptionId ?? null,
    content_revision: identity?.revision ?? null,
  };
}

/** Chỉ nhận diện ID nếu nội dung khớp đúng, duy nhất. Không dùng chỉ số đã xáo trộn. */
export function resolveSelectedOptionId(question, selectedText) {
  const identity = readOptionIdentity(question);
  if (!identity || typeof selectedText !== "string") return null;
  const index = identity.options.indexOf(selectedText);
  return index >= 0 && identity.options.lastIndexOf(selectedText) === index ? identity.optionIds[index] : null;
}

/**
 * Xáo trộn một mảng cặp ID/text rồi giải nén; giữ nguyên metadata đáp án đúng.
 * @param {object} question Câu hỏi từ ngân hàng hoặc phiên đã lưu.
 * @param {(pairs:Array, count:number)=>Array} shuffleFn Hàm xáo trộn duy nhất.
 * @returns {object} Câu hỏi có options/option_ids giữ tương ứng từng phần tử.
 */
export function shuffleQuestionOptions(question, shuffleFn) {
  if (typeof shuffleFn !== "function") return { ...question };
  const options = parseQuestionArray(question?.options) || [];
  const identity = readOptionIdentity(question);
  if (!identity) {
    // Không tự gắn ID sai từ một mảng metadata đã lệch. Giữ null cho legacy.
    if (hasQuestionIdentityMetadata(question)) return { ...question, options };
    return { ...question, options: shuffleFn(options, options.length) };
  }
  const pairs = identity.options.map((text, index) => ({ text, id: identity.optionIds[index] }));
  const shuffled = shuffleFn(pairs, pairs.length);
  const byId = new Map(pairs.map((pair) => [pair.id, pair.text]));
  if (!Array.isArray(shuffled) || shuffled.length !== pairs.length ||
      new Set(shuffled.map((pair) => pair?.id)).size !== pairs.length ||
      shuffled.some((pair) => !pair || byId.get(pair.id) !== pair.text)) return { ...question, options };
  return { ...question, options: shuffled.map((pair) => pair.text), option_ids: shuffled.map((pair) => pair.id) };
}

/** Chấm theo ID khi có danh tính; chỉ fallback text cho câu legacy thật sự. */
export function isOptionCorrect(question, selectedText, selectedOptionId) {
  const identity = readOptionIdentity(question);
  if (identity) {
    const resolved = resolveSelectedOptionId(question, selectedText);
    // Caller cũ có thể chỉ truyền text. Khi ID đã được gửi, text và ID phải nhất quán.
    const id = selectedOptionId ?? resolved;
    return Boolean(id && id === identity.correctOptionId &&
      (selectedText === null || selectedText === undefined || resolved === id));
  }
  if (hasQuestionIdentityMetadata(question) || selectedOptionId !== null && selectedOptionId !== undefined) return false;
  return Boolean(typeof selectedText === "string" && selectedText && readQuestionChoices(question) && selectedText === question.answer);
}

/**
 * Bản nội dung bất biến phục vụ session/lịch sử. Giữ thứ tự hiển thị thực tế của input.
 * @param {object} question Câu hỏi canonical hoặc đã xáo trộn.
 * @returns {object|null} Snapshot snake_case (legacy có ID/revision null), không chứa dữ liệu tài khoản.
 */
export function makeQuestionSnapshot(question) {
  if (!question || typeof question.id !== "string" || !question.id || typeof question.question !== "string" || !question.question.trim()) return null;
  const choices = readQuestionChoices(question);
  const identity = readOptionIdentity(question);
  if (!choices || (!identity && hasQuestionIdentityMetadata(question))) return null;
  const snapshot = {
    id: question.id,
    question: question.question,
    options: choices.options,
    answer: question.answer,
    ...readQuestionIdentity(question),
    hint_text: typeof question.hint_text === "string" ? question.hint_text : null,
    images: parseQuestionArray(question.images) || [],
    theory_refs: parseQuestionArray(question.theory_refs) || [],
  };
  for (const field of ["subject_id", "chapter", "topic", "difficulty", "q_type", "source_tier", "question_role", "concept_tag", "external_key", "parent_question_id"]) {
    if (typeof question[field] === "string" || question[field] === null) snapshot[field] = question[field];
  }
  return snapshot;
}
