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

/** Kiểm tra nội dung phương án; chấp nhận mảng nội bộ hoặc API cặp ID/text. */
function readOptionTexts(question) {
  const raw=parseQuestionArray(question?.options);
  const pairs=Boolean(raw?.length&&raw.every(item=>item&&typeof item==="object"&&typeof item.id==="string"&&typeof item.text==="string"));
  const options=pairs?raw.map(item=>item.text):raw;
  if(!options||options.length<2||options.some(text=>typeof text!=="string"||!text.trim()))return null;
  const normalized=options.map(normalizeOptionText);
  if(normalized.some(text=>!text)||new Set(normalized).size!==options.length)return null;
  return {raw,pairs,options};
}

/** Adapter nội bộ duy nhất cho authoring/migration text-array; không dùng để chấm. */
export function readQuestionChoices(question) {
  const parsed=readOptionTexts(question);
  if(!parsed)return null;
  const {raw,pairs,options}=parsed;
  const correctIndex=pairs?raw.findIndex(item=>item.id===question.correct_option_id):options.indexOf(question?.answer);
  if(correctIndex<0||(!pairs&&options.lastIndexOf(question.answer)!==correctIndex)||
     (pairs&&new Set(raw.map(item=>item.id)).size!==raw.length))return null;
  return {options,correctIndex};
}

/** Nhận diện API canonical bị hỏng, kể cả khi thiếu tất cả trường revision. */
export function hasQuestionIdentityMetadata(question) {
  return question?.identity_status==="invalid"||[question?.option_ids,question?.correct_option_id,question?.content_revision].some(v=>v!==null&&v!==undefined)||
    Boolean(parseQuestionArray(question?.options)?.some(item=>item&&typeof item==="object"));
}

/**
 * Đọc danh tính từ API cặp ID/text hoặc projection nội bộ. Khóa đúng luôn được xác định
 * bằng correct_option_id; answer hiển thị dẫn xuất, không có fallback text.
 * @returns {{options:string[],optionIds:string[],correctOptionId:string,revision:number}|null}
 */
export function readOptionIdentity(question) {
  const parsed=readOptionTexts(question);
  if(!parsed||question?.identity_status==="invalid")return null;
  const {raw,pairs,options}=parsed;
  const optionIds=pairs?raw.map(item=>item.id):parseQuestionArray(question?.option_ids);
  const revision=Number(question?.content_revision);
  if(!optionIds||optionIds.length!==options.length||optionIds.some(id=>typeof id!=="string"||!id.trim())||
    new Set(optionIds).size!==optionIds.length||!Number.isSafeInteger(revision)||revision<1||
    typeof question?.correct_option_id!=="string"||!optionIds.includes(question.correct_option_id))return null;
  return {options,optionIds,correctOptionId:question.correct_option_id,revision};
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

/**
 * Xáo trộn một mảng cặp ID/text rồi giải nén; giữ nguyên metadata đáp án đúng.
 * @param {object} question Câu hỏi từ ngân hàng hoặc phiên đã lưu.
 * @param {(pairs:Array, count:number)=>Array} shuffleFn Hàm xáo trộn duy nhất.
 * @returns {object} Câu hỏi giữ đúng cặp ID/text hoặc identity_status invalid để loại khỏi phiên.
 */
export function shuffleQuestionOptions(question, shuffleFn) {
  const options = parseQuestionArray(question?.options) || [];
  const identity = readOptionIdentity(question);
  // Không xáo trộn hoặc phát câu thiếu ID. Caller nhận marker invalid rõ ràng.
  if(!identity)return {...question,identity_status:"invalid",options:[],option_ids:null,correct_option_id:null};
  if(typeof shuffleFn!=="function")return {...question};
  const pairs = identity.options.map((text, index) => ({ text, id: identity.optionIds[index] }));
  const shuffled = shuffleFn(pairs, pairs.length);
  const byId = new Map(pairs.map((pair) => [pair.id, pair.text]));
  if (!Array.isArray(shuffled) || shuffled.length !== pairs.length ||
      new Set(shuffled.map((pair) => pair?.id)).size !== pairs.length ||
      shuffled.some((pair) => !pair || byId.get(pair.id) !== pair.text)) return {...question,identity_status:"invalid",options:[],option_ids:null,correct_option_id:null};
  return options.every(item=>item&&typeof item==="object")
    ? {...question,options:shuffled}
    : { ...question, options: shuffled.map((pair) => pair.text), option_ids: shuffled.map((pair) => pair.id) };
}

/** Chấm ID duy nhất; câu thiếu danh tính không được chấm. */
export function isOptionCorrect(question, selectedOptionId) {
  const identity = readOptionIdentity(question);
  // Chỉ chấm khi người học gửi ID của đúng revision; text chỉ hiển thị.
  return Boolean(identity && typeof selectedOptionId === "string" &&
    identity.optionIds.includes(selectedOptionId) && selectedOptionId === identity.correctOptionId);
}

/**
 * Bản nội dung bất biến phục vụ session/lịch sử. Giữ thứ tự hiển thị thực tế của input.
 * @param {object} question Câu hỏi canonical hoặc đã xáo trộn.
 * @returns {object|null} Snapshot snake_case (legacy có ID/revision null), không chứa dữ liệu tài khoản.
 */
export function makeQuestionSnapshot(question) {
  if (!question || typeof question.id !== "string" || !question.id || typeof question.question !== "string" || !question.question.trim()) return null;
  const identity = readOptionIdentity(question);
  const choices = identity ? {options:identity.options,correctIndex:identity.optionIds.indexOf(identity.correctOptionId)} : readQuestionChoices(question);
  if (!choices || (!identity && hasQuestionIdentityMetadata(question))) return null;
  const snapshot = {
    id: question.id,
    question: question.question,
    options: choices.options,
    answer: choices.options[choices.correctIndex],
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
