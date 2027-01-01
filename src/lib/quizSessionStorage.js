import { hasQuestionIdentityMetadata, makeQuestionSnapshot, parseQuestionArray, readOptionIdentity, readQuestionChoices } from "./questionOptionIds.js";

export const QUIZ_SESSION_VERSION = 1;
export const QUIZ_SESSION_PREFIX = "quiz-progress-v1";

const STUDY_MODES = new Set(["practice", "exam", "flashcard"]);
const PRACTICE_MODES = new Set(["normal", "unseen", "wrong", "deep_dive", "due_today"]);
const SOURCE_FILTERS = new Set(["all", "core", "tier1", "tier1_2", "tier2", "tier3", "tier4"]);
const Q_TYPE_FILTERS = new Set(["all", "theory", "calculation", "packet_analysis", "scenario_cli"]);
const DIFFICULTY_FILTERS = new Set(["all", "easy", "medium", "hard"]);
const ORDER_MODES = new Set(["progressive", "random"]);

const asFiniteNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};
const asNonNegativeInt = (value, fallback = 0) =>
  Math.max(0, Math.floor(asFiniteNumber(value, fallback)));
const asString = (value, fallback = "") => (typeof value === "string" ? value : fallback);
const asStringArray = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const sameOrder = (left, right) =>
  Array.isArray(left) && Array.isArray(right) &&
  left.length === right.length && left.every((value, index) => value === right[index]);
const cloneJson = (value) => JSON.parse(JSON.stringify(value));
const hasIdentity = hasQuestionIdentityMetadata;

/**
 * Chụp nội dung đã hiển thị, không giữ tham chiếu tới ngân hàng để lần sửa nội dung
 * tiếp theo không làm thay câu hỏi trong phiên. ID rỗng ở dữ liệu legacy hợp lệ.
 * @param {Object} question Câu hỏi theo đúng thứ tự đang hiển thị.
 * @returns {Object|null} Snapshot độc lập, hoặc null khi metadata mâu thuẫn.
 */
function captureQuestion(question) {
  if (!question || typeof question !== "object") return null;
  if (hasIdentity(question) && !readOptionIdentity(question)) return null;
  let snapshot = makeQuestionSnapshot(question);
  if (!snapshot && !hasIdentity(question)) {
    // Ngân hàng legacy cũ có thể dùng khóa text thay ID; không sinh UUID giả.
    const choices = readQuestionChoices(question);
    const stem = asString(question.question || question.question_text);
    if (!questionKey(question) || !stem.trim() || !choices) return null;
    snapshot = {
      ...(question.id != null ? { id: question.id } : {}),
      ...(typeof question.question_text === "string" ? { question_text: question.question_text } : {}),
      question: stem, options: choices.options, answer: question.answer,
      option_ids: null, correct_option_id: null, content_revision: null,
      hint_text: typeof question.hint_text === "string" ? question.hint_text : null,
      images: parseQuestionArray(question.images) || [],
      theory_refs: parseQuestionArray(question.theory_refs) || [],
    };
    for (const field of ["subject_id", "chapter", "topic", "difficulty", "q_type", "source_tier",
      "question_role", "concept_tag", "external_key", "parent_question_id"]) {
      if (typeof question[field] === "string" || question[field] === null) snapshot[field] = question[field];
    }
  }
  if (!snapshot) return null;
  return cloneJson({
    ...snapshot,
    ...(typeof question.sessionProvenance === "string" ? {
      sessionProvenance: question.sessionProvenance,
    } : {}),
  });
}


export function questionKey(question) {
  if (!question || typeof question !== "object") return "";
  if (question.id !== undefined && question.id !== null && String(question.id)) {
    return `id:${String(question.id)}`;
  }
  const text = asString(question.question_text || question.question).trim();
  return text ? `text:${text}` : "";
}

export function quizSessionStorageKey({ username, subject, studyMode, practiceMode }) {
  return [
    QUIZ_SESSION_PREFIX,
    encodeURIComponent(asString(username, "guest")),
    encodeURIComponent(asString(subject).trim().toLowerCase()),
    STUDY_MODES.has(studyMode) ? studyMode : "practice",
    PRACTICE_MODES.has(practiceMode) ? practiceMode : "normal",
  ].join(":");
}

export function quizSessionPrefix({ username, subject }) {
  return [
    QUIZ_SESSION_PREFIX,
    encodeURIComponent(asString(username, "guest")),
    encodeURIComponent(asString(subject).trim().toLowerCase()),
    "",
  ].join(":");
}

function sanitizeProgress(progress, questionCount) {
  if (!progress || typeof progress !== "object" || Array.isArray(progress)) return {};
  const clean = {};
  for (const [rawIndex, rawState] of Object.entries(progress)) {
    const index = Number(rawIndex);
    if (!Number.isInteger(index) || index < 0 || index >= questionCount) continue;
    if (!rawState || typeof rawState !== "object" || Array.isArray(rawState)) continue;
    clean[index] = {
      selectedOption:
        typeof rawState.selectedOption === "string" ? rawState.selectedOption : null,
      // Giữ dữ liệu ID đã lưu để kiểm tra xung đột sau khi dựng đúng snapshot.
      ...(hasOwn(rawState, "selectedOptionId") ? { selectedOptionId: rawState.selectedOptionId } : {}),
      isAnswered: rawState.isAnswered === true,
      isCorrect:
        typeof rawState.isCorrect === "boolean" ? rawState.isCorrect : null,
      isSkipped: rawState.isSkipped === true,
      timeSpent: asNonNegativeInt(rawState.timeSpent),
    };
  }
  return clean;
}

function sanitizeFlagged(flagged, questionCount) {
  if (!flagged || typeof flagged !== "object" || Array.isArray(flagged)) return {};
  const clean = {};
  for (const [rawIndex, value] of Object.entries(flagged)) {
    const index = Number(rawIndex);
    if (Number.isInteger(index) && index >= 0 && index < questionCount && value === true) {
      clean[index] = true;
    }
  }
  return clean;
}

export function sanitizeQuizSession(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  if (value.version !== QUIZ_SESSION_VERSION) return null;
  if (!STUDY_MODES.has(value.studyMode) || !PRACTICE_MODES.has(value.practiceMode)) return null;
  if (!Array.isArray(value.questionKeys) || value.questionKeys.length === 0) return null;
  if (!value.questionKeys.every((key) => typeof key === "string" && key)) return null;
  if (!Array.isArray(value.optionOrders) || value.optionOrders.length !== value.questionKeys.length) {
    return null;
  }
  if (
    !value.optionOrders.every(
      (options) =>
        Array.isArray(options) &&
        options.length > 0 &&
        options.every((option) => typeof option === "string")
    )
  ) {
    return null;
  }

  const questionCount = value.questionKeys.length;
  const currentQuestionIndex = Math.min(
    questionCount - 1,
    asNonNegativeInt(value.currentQuestionIndex)
  );
  return {
    version: QUIZ_SESSION_VERSION,
    sessionId: asString(value.sessionId),
    planId: asString(value.planId),
    ratingMap: value.ratingMap && typeof value.ratingMap==="object" ? value.ratingMap : {},
    repeats: Array.isArray(value.repeats) ? value.repeats.filter(Number.isInteger) : [],
    historyId: asString(value.historyId),
    username: asString(value.username),
    subject: asString(value.subject),
    studyMode: value.studyMode,
    practiceMode: value.practiceMode,
    selectedQuestionCount: asNonNegativeInt(value.selectedQuestionCount, questionCount),
    selectedChapters: asStringArray(value.selectedChapters),
    selectedTopics: asStringArray(value.selectedTopics),
    sourceFilter: SOURCE_FILTERS.has(value.sourceFilter) ? value.sourceFilter : "all",
    qTypeFilter: Q_TYPE_FILTERS.has(value.qTypeFilter) ? value.qTypeFilter : "all",
    difficultyFilter: DIFFICULTY_FILTERS.has(value.difficultyFilter) ? value.difficultyFilter : "all",
    orderMode: ORDER_MODES.has(value.orderMode) ? value.orderMode : "progressive",
    cumulativeReview: value.cumulativeReview === true,
    autoNextEnabled: value.autoNextEnabled !== false,
    questionKeys: [...value.questionKeys],
    optionOrders: value.optionOrders.map((options) => [...options]),
    // Không bỏ trường lỗi rồi fallback sang text: giữ bằng chứng cho bước phân loại unresolved.
    ...(hasOwn(value, "optionIdOrders") ? { optionIdOrders: cloneJson(value.optionIdOrders) } : {}),
    ...(hasOwn(value, "questionRevisions") ? { questionRevisions: cloneJson(value.questionRevisions) } : {}),
    ...(hasOwn(value, "questionSnapshots") ? { questionSnapshots: cloneJson(value.questionSnapshots) } : {}),
    currentQuestionIndex,
    selectedOption:
      typeof value.selectedOption === "string" ? value.selectedOption : null,
    ...(hasOwn(value, "selectedOptionId") ? { selectedOptionId: value.selectedOptionId } : {}),
    isAnswered: value.isAnswered === true,
    quizProgress: sanitizeProgress(value.quizProgress, questionCount),
    flaggedQuestions: sanitizeFlagged(value.flaggedQuestions, questionCount),
    flashcardRevealed: value.flashcardRevealed === true,
    points: asFiniteNumber(value.points),
    correctAnswers: asNonNegativeInt(value.correctAnswers),
    wrongAnswers: asNonNegativeInt(value.wrongAnswers),
    unattemptedQuestions: asNonNegativeInt(value.unattemptedQuestions),
    totalTimeSpent: asNonNegativeInt(value.totalTimeSpent),
    timePerQuestion: asNonNegativeInt(value.timePerQuestion),
    examTotalDuration: asNonNegativeInt(value.examTotalDuration),
    examTimeLeft: asNonNegativeInt(value.examTimeLeft),
    examEndsAt:
      value.examEndsAt === null || value.examEndsAt === undefined
        ? null
        : asFiniteNumber(value.examEndsAt, null),
    updatedAt: asFiniteNumber(value.updatedAt, 0),
  };
}

export function createQuizSessionSnapshot(state, now = Date.now()) {
  const questions = Array.isArray(state.questions) ? state.questions : [];
  const questionSnapshots = questions.map(captureQuestion);
  if (questionSnapshots.some((snapshot) => !snapshot)) return null;
  const clean = sanitizeQuizSession({
    version: QUIZ_SESSION_VERSION,
    sessionId: state.sessionId,
    planId: state.planId,
    ratingMap: state.ratingMap,
    repeats: questions.flatMap((q,i)=>q.instantRepeat?[i]:[]),
    historyId: state.historyId,
    username: state.username,
    subject: state.subject,
    studyMode: state.studyMode,
    practiceMode: state.practiceMode,
    selectedQuestionCount: state.selectedQuestionCount,
    selectedChapters: state.selectedChapters,
    selectedTopics: state.selectedTopics,
    sourceFilter: state.sourceFilter,
    qTypeFilter: state.qTypeFilter,
    difficultyFilter: state.difficultyFilter,
    orderMode: state.orderMode,
    cumulativeReview: state.cumulativeReview,
    autoNextEnabled: state.autoNextEnabled,
    questionKeys: questions.map(questionKey),
    optionOrders: questionSnapshots.map((question) => question.options),
    optionIdOrders: questionSnapshots.map((question) => question.option_ids ?? null),
    questionRevisions: questionSnapshots.map((question) => question.content_revision ?? null),
    questionSnapshots,
    currentQuestionIndex: state.currentQuestionIndex,
    selectedOption: state.selectedOption,
    ...(hasOwn(state, "selectedOptionId") ? { selectedOptionId: state.selectedOptionId } : {}),
    isAnswered: state.isAnswered,
    quizProgress: state.quizProgress,
    flaggedQuestions: state.flaggedQuestions,
    flashcardRevealed: state.flashcardRevealed,
    points: state.points,
    correctAnswers: state.correctAnswers,
    wrongAnswers: state.wrongAnswers,
    unattemptedQuestions: state.unattemptedQuestions,
    totalTimeSpent: state.totalTimeSpent,
    timePerQuestion: state.timePerQuestion,
    examTotalDuration: state.examTotalDuration,
    examTimeLeft: state.examTimeLeft,
    examEndsAt:
      state.studyMode === "exam" && state.examTimeLeft > 0
        ? now + state.examTimeLeft * 1000
        : null,
    updatedAt: now,
  });
  // Chỉ suy ID từ text đang thấy trong snapshot hiện tại; không chấm lại isCorrect cũ.
  const inspected = inspectSessionRestore(clean, []);
  if (inspected.status !== "ready") return null;
  return {
    ...clean,
    quizProgress: inspected.quizProgress,
    selectedOptionId: inspected.selectedOptionId,
  };
}

export function parseQuizSession(raw) {
  if (!raw || typeof raw !== "string") return null;
  try {
    return sanitizeQuizSession(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * Quy đổi lựa chọn cũ sang ID khi có đúng một text trong phiên; không đoán theo vị trí.
 * @param {Object} question Câu hiện đúng snapshot.
 * @param {Object} progress Lựa chọn/ID đã ghi.
 * @returns {{ok:boolean,id:string|null}} Dấu xác minh và ID (legacy có thể null).
 */
function resolveSavedChoice(question, progress) {
  const text = progress.selectedOption ?? null;
  const supplied = progress.selectedOptionId ?? null;
  if (text === null) return { ok: supplied === null, id: null };
  const indices = question.options.reduce((matches, option, i) => {
    if (option === text) matches.push(i);
    return matches;
  }, []);
  if (indices.length !== 1) return { ok: false, id: null };
  const identity = readOptionIdentity(question);
  const id = identity?.optionIds[indices[0]] ?? null;
  return { ok: supplied === null || supplied === id, id };
}

/**
 * Phân biệt phiên khôi phục được, phiên cần đối chiếu nội dung và JSON hỏng.
 * Không đọc text của ngân hàng mới khi có snapshot; ID đã retire vẫn hợp lệ với bản cũ.
 * @param {Object} session Bản phiên đã lưu v1.
 * @param {Array} rawQuestions Ngân hàng hiện hành, dùng riêng khi không có snapshot.
 * @returns {{status:string,questions:Array|null,reason:string,quizProgress?:Object,selectedOptionId?:string|null}}
 */
export function inspectSessionRestore(session, rawQuestions = []) {
  let clean;
  try {
    clean = sanitizeQuizSession(session);
  } catch {
    clean = null;
  }
  if (!clean) return { status: "invalid", questions: null, reason: "Bản lưu phiên không hợp lệ." };
  const unresolved = (reason) => ({ status: "unresolved", questions: null, reason });
  const count = clean.questionKeys.length;
  const hasSnapshots = hasOwn(clean, "questionSnapshots");
  const hasIds = hasOwn(clean, "optionIdOrders");
  const hasRevisions = hasOwn(clean, "questionRevisions");
  for (const key of ["questionSnapshots", "optionIdOrders", "questionRevisions"]) {
    if (hasOwn(clean, key) && (!Array.isArray(clean[key]) || clean[key].length !== count)) {
      return unresolved("Metadata nội dung đã lưu không đủ tương ứng từng câu. Phiên được giữ để đối chiếu.");
    }
  }
  const byKey = new Map();
  for (const question of Array.isArray(rawQuestions) ? rawQuestions : []) {
    const key = questionKey(question);
    if (!key) continue;
    // Hai dòng cùng khóa trong ngân hàng hiện hành là mơ hồ, không chọn dòng đầu.
    if (byKey.has(key)) byKey.set(key, null);
    else byKey.set(key, question);
  }

  const restored = [];
  for (let index = 0; index < count; index += 1) {
    const key = clean.questionKeys[index];
    const savedOptions = clean.optionOrders[index];
    let question;
    if (hasSnapshots) {
      question = captureQuestion(clean.questionSnapshots[index]);
      if (!question || questionKey(question) !== key || !sameOrder(question.options, savedOptions)) {
        return unresolved(`Snapshot câu ${index + 1} không khớp khóa hoặc thứ tự phương án. Không dùng nội dung ngân hàng thay thế.`);
      }
    } else {
      const live = byKey.get(key);
      if (!live || !Array.isArray(live.options)) {
        return unresolved(`Câu ${index + 1} không tìm thấy duy nhất trong ngân hàng hiện tại. Bản lưu chưa bị xóa.`);
      }
      const currentOptions = live.options.map(String);
      if (new Set(currentOptions).size !== currentOptions.length ||
          new Set(savedOptions).size !== savedOptions.length ||
          savedOptions.length !== currentOptions.length ||
          !savedOptions.every((option) => currentOptions.includes(option))) {
        return unresolved(`Phương án câu ${index + 1} đã đổi hoặc trùng. Cần snapshot cũ để tiếp tục an toàn.`);
      }
      const identity = readOptionIdentity(live);
      if (hasIdentity(live) && !identity) {
        return unresolved(`ID phương án câu ${index + 1} không hợp lệ.`);
      }
      const idOrder = identity ? savedOptions.map((option) => identity.optionIds[currentOptions.indexOf(option)]) : null;
      const explicitIdOrder = hasIds ? clean.optionIdOrders[index] : null;
      const explicitRevision = hasRevisions ? clean.questionRevisions[index] : null;
      const explicitIdentity = explicitIdOrder != null || explicitRevision != null;
      if (explicitIdentity) {
        if (!identity || explicitRevision !== identity.revision || !sameOrder(explicitIdOrder, idOrder)) {
          return unresolved(`Phiên bản hoặc ID câu ${index + 1} đã đổi. Thiếu snapshot của phiên bản đã học.`);
        }
      } else if (identity && identity.revision !== 1) {
        // Legacy chỉ biết thứ tự text, không chứng minh được stem/key của revision mới.
        return unresolved(`Câu ${index + 1} đã qua chỉnh sửa nội dung. Chưa có snapshot cũ để phục hồi.`);
      }
      question = captureQuestion({
        ...live, options: [...savedOptions],
        ...(identity ? { option_ids: idOrder } : {}),
        sessionProvenance: explicitIdentity ? "exact_revision" :
          (identity ? "pre_migration_baseline" : "legacy_text"),
      });
      if (!question) return unresolved(`Nội dung câu ${index + 1} không thể xác minh.`);
    }

    const identity = readOptionIdentity(question);
    const snapshotIds = identity?.optionIds ?? null;
    const snapshotRevision = identity?.revision ?? null;
    if (hasIds && !(clean.optionIdOrders[index] === null && snapshotIds === null) &&
        !sameOrder(clean.optionIdOrders[index], snapshotIds) &&
        // V1 nâng cấp từ legacy có trường nullable; chỉ map baseline có exact text.
        !( !hasSnapshots && clean.optionIdOrders[index] === null && identity?.revision === 1 &&
            (!hasRevisions || clean.questionRevisions[index] === null) )) {
      return unresolved(`Thứ tự ID của câu ${index + 1} không khớp snapshot.`);
    }
    if (hasRevisions && clean.questionRevisions[index] !== snapshotRevision &&
        !( !hasSnapshots && clean.questionRevisions[index] === null && identity?.revision === 1 &&
            (!hasIds || clean.optionIdOrders[index] === null) )) {
      return unresolved(`Phiên bản nội dung của câu ${index + 1} không khớp snapshot.`);
    }
    restored.push({
      ...question,
      ...(clean.repeats.includes(index) ? { instantRepeat: true } : {}),
    });
  }

  const quizProgress = {};
  for (const [index, progress] of Object.entries(clean.quizProgress)) {
    const choice = resolveSavedChoice(restored[Number(index)], progress);
    if (!choice.ok) return unresolved(`Lựa chọn đã lưu ở câu ${Number(index) + 1} không khớp nội dung/ID.`);
    quizProgress[index] = { ...progress, selectedOptionId: choice.id };
  }
  const selected = resolveSavedChoice(restored[clean.currentQuestionIndex], clean);
  if (!selected.ok) return unresolved("Lựa chọn hiện tại không khớp nội dung/ID đã lưu.");
  return {
    status: "ready", questions: restored, reason: "",
    quizProgress, selectedOptionId: selected.id,
  };
}

/** Giữ kiểu trả về cũ cho nơi gọi chưa chuyển sang phân loại chi tiết. */
export function restoreSessionQuestions(session, rawQuestions) {
  return inspectSessionRestore(session, rawQuestions).questions;
}

// Chuẩn hóa thứ tự khóa object để retry cùng payload được nhận là idempotent.
function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) =>
      `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function mapInstances(previous, next, keyOf) {
  // Lượt ôn lại tức thì chỉ có thể chèn vào danh sách; không được đảo/xóa
  // các lần xuất hiện cũ vì quizProgress vẫn dùng chỉ số tại thời điểm lưu.
  let oldIndex = 0;
  const indexMap = new Map();
  const beforeRepeats = new Set(previous.repeats || []);
  const afterRepeats = new Set(next.repeats || []);
  for (let i = 0; i < next.questionKeys.length; i += 1) {
    if (oldIndex < previous.questionKeys.length &&
        beforeRepeats.has(oldIndex) === afterRepeats.has(i) &&
        keyOf(previous, oldIndex) === keyOf(next, i)) {
      indexMap.set(oldIndex, i);
      oldIndex += 1;
    } else if (!afterRepeats.has(i)) return null;
  }
  return oldIndex === previous.questionKeys.length ? indexMap : null;
}
const containsEveryInstance = (before, after, keyOf) => Boolean(mapInstances(before, after, keyOf));

const orderKey = (session, i) =>
  canonicalJson([session.questionKeys[i], session.optionOrders[i]]);
const snapshotKey = (session, i) => canonicalJson([
  session.questionKeys[i], session.optionOrders[i], session.questionSnapshots[i],
]);

/**
 * Kiểm tra payload lưu mới, dùng cho cả localStorage và API.
 * Không ghi lại snapshot bị thay thế bởi bản cũ; chèn câu instantRepeat được phép
 * vì không loại bỏ hay sửa các lần xuất hiện đã có trong phiên gốc.
 * @param {Object|null} existing Bản lưu hiện tại.
 * @param {Object} incoming Bản ghi muốn lưu.
 * @param {Object} options Chỉ có replaceSessionId khi đã được xác nhận rõ.
 * @returns {{status:string,reason:string,session?:Object}} Quyết định ghi, idempotent hoặc từ chối.
 */
export function reconcileSessionWrite(existing, incoming, options = {}) {
  const refuse = (status, reason) => ({ status, reason });
  let clean;
  try {
    clean = sanitizeQuizSession(incoming);
  } catch {
    clean = null;
  }
  if (!clean) return refuse("invalid", "Bản ghi phiên không hợp lệ.");

  // Snapshot mới phải xác minh được độc lập, không phụ thuộc ngân hàng hiện hành.
  if (hasOwn(clean, "questionSnapshots")) {
    const check = inspectSessionRestore(clean, []);
    if (check.status !== "ready") return refuse("invalid", check.reason);
  }
  for (const [key, test] of [
    ["optionIdOrders", (item, i) => item === null ||
      (Array.isArray(item) && item.length === clean.optionOrders[i].length &&
        item.every((id) => typeof id === "string" && id) && new Set(item).size === item.length)],
    ["questionRevisions", (item) => item === null || (Number.isInteger(item) && item >= 1)],
  ]) {
    if (hasOwn(clean, key) && (!Array.isArray(clean[key]) ||
        clean[key].length !== clean.questionKeys.length || !clean[key].every(test))) {
      return refuse("invalid", "Metadata ID/phiên bản không hợp lệ.");
    }
  }
  // Trường legacy vẫn có thể lưu, nhưng không suy ra đáp án từ thứ tự ngân hàng hiện tại.
  if (existing === null || existing === undefined) return { status: "write", reason: "", session: clean };

  let before;
  try {
    before = sanitizeQuizSession(existing);
  } catch {
    before = null;
  }
  if (!before) return refuse("conflict", "Bản phiên cũ chưa xác minh được, không ghi đè.");
  if ((before.username && clean.username !== before.username) ||
      (before.subject && clean.subject.trim().toLowerCase() !== before.subject.trim().toLowerCase()) ||
      clean.studyMode !== before.studyMode || clean.practiceMode !== before.practiceMode) {
    return refuse("conflict", "Khóa phiên hiện thuộc người dùng, môn hoặc chế độ khác.");
  }
  if (canonicalJson(before) === canonicalJson(clean)) {
    return { status: "idempotent", reason: "", session: before };
  }
  if (clean.updatedAt <= before.updatedAt) {
    return refuse("conflict", "Một bản phiên cùng khóa đã được cập nhật bằng hoặc mới hơn. Tải lại để đối chiếu.");
  }

  const explicitReplace = before.sessionId !== clean.sessionId &&
    hasOwn(options, "replaceSessionId") && options.replaceSessionId === before.sessionId;
  if (explicitReplace) return { status: "write", reason: "", session: clean };
  const compatibleLegacyId = !before.sessionId && clean.sessionId &&
    (!before.historyId || !clean.historyId || before.historyId === clean.historyId) &&
    containsEveryInstance(before, clean, orderKey);
  if (before.sessionId !== clean.sessionId && !compatibleLegacyId) {
    return refuse("conflict", "Đã có một phiên khác cùng chế độ. Cần xác nhận rõ trước khi thay thế.");
  }
  // Không bỏ ID phiên dù client cũ gửi dữ liệu cùng key và timestamp mới hơn.
  if (before.sessionId && !clean.sessionId) {
    return refuse("conflict", "Thiếu ID của phiên hiện tại.");
  }
  if (before.historyId && clean.historyId !== before.historyId) {
    return refuse("conflict", "ID lịch sử của phiên thay đổi.");
  }
  const indexMap = mapInstances(before, clean, orderKey);
  if (!indexMap) {
    return refuse("conflict", "Không còn đủ câu và thứ tự đã lưu của phiên trước.");
  }
  // Hai thiết bị cùng mở một phiên không được làm mất đáp án đã ghi.
  // Thi thử cho phép đổi lựa chọn hợp lệ; luyện tập/flashcard đã chấm thì bất biến.
  for (const [oldIndex, prior] of Object.entries(before.quizProgress)) {
    if (!prior.isAnswered) continue;
    const next = clean.quizProgress[indexMap.get(Number(oldIndex))];
    if (!next?.isAnswered || next.isSkipped || (prior.selectedOption != null && next.selectedOption == null)) {
      return refuse("conflict", "Bản ghi mới làm mất đáp án đã chọn của phiên.");
    }
    if (before.studyMode !== "exam" && (
        next.selectedOption !== prior.selectedOption ||
        (prior.selectedOptionId != null && next.selectedOptionId !== prior.selectedOptionId) ||
        (prior.isCorrect != null && next.isCorrect !== prior.isCorrect))) {
      return refuse("conflict", "Đáp án đã chấm trong phiên luyện tập không khớp. Giữ kết quả cũ để kiểm tra.");
    }
  }
  if (hasOwn(before, "questionSnapshots")) {
    const check = inspectSessionRestore(before, []);
    if (check.status !== "ready" || !hasOwn(clean, "questionSnapshots") ||
        !containsEveryInstance(before, clean, snapshotKey)) {
      return refuse("conflict", "Snapshot gốc của phiên không khớp. Giữ lại phiên đã lưu.");
    }
  } else {
    // Client cũ không có snapshot nhưng có thể đã lưu ID/revision rời. Không tước mất bằng chứng.
    for (const key of ["optionIdOrders", "questionRevisions"]) {
      if (hasOwn(before, key) && (!hasOwn(clean, key) || !Array.isArray(before[key]) ||
          !containsEveryInstance(before, clean, (session, i) =>
            canonicalJson([orderKey(session, i), session[key][i]])))) {
        return refuse("conflict", "Metadata ID/phiên bản cũ không còn khớp.");
      }
    }
  }
  return { status: "write", reason: "", session: clean };
}

/**
 * Hợp nhất bản local và remote, không che giấu hai phiên cùng khóa đang xung đột.
 * Chỉ ưu tiên bản mới khi cùng một tiến trình và vẫn bảo toàn snapshot trước đó.
 */
export function mergeRetainedQuizSessions(localEntries = [], remoteEntries = [], rawQuestions = []) {
  const byKey = new Map();
  for (const [origin, entries] of [["local", localEntries], ["remote", remoteEntries]]) {
    for (const entry of Array.isArray(entries) ? entries : []) {
      if (!entry?.key || !entry.session) continue;
      const inspection = inspectSessionRestore(entry.session, rawQuestions);
      const item = { ...entry, origin, entryId: `${entry.key}:${origin}`,
        restoreStatus: inspection.status, restoreReason: inspection.reason };
      const group = byKey.get(entry.key) || [];
      group.push(item);
      byKey.set(entry.key, group);
    }
  }
  const result = [];
  for (const items of byKey.values()) {
    const sorted = items.sort((a, b) => a.session.updatedAt - b.session.updatedAt);
    if (sorted.length === 1) {
      result.push(sorted[0]);
      continue;
    }
    const newest = sorted[sorted.length - 1];
    const compatible = sorted.slice(0, -1).every((item) => {
      const decision = reconcileSessionWrite(item.session, newest.session);
      return decision.status === "write" || decision.status === "idempotent";
    });
    if (compatible) result.push(newest);
    else for (const item of sorted) result.push({
      ...item, conflict: true, restoreStatus: "unresolved",
      restoreReason: "Có các bản phiên cục bộ và máy chủ cùng khóa nhưng không khớp. Cả hai được giữ để đối chiếu.",
    });
  }
  return result.sort((a, b) => b.session.updatedAt - a.session.updatedAt);
}

export function saveQuizSessionDetailed(storage, key, session, options = {}) {
  if (!storage || !key) return { status: "unavailable", reason: "Chưa mở được bộ nhớ phiên trên thiết bị." };
  try {
    const raw = storage.getItem(key);
    const before = raw === null ? null : parseQuizSession(raw);
    if (raw !== null && !before) {
      return { status: "conflict", reason: "Bản phiên cục bộ chưa xác minh được. Không ghi đè." };
    }
    const decision = reconcileSessionWrite(before, session, options);
    if (decision.status !== "write") return decision;
    storage.setItem(key, JSON.stringify(decision.session));
    return { ...decision, status: "saved" };
  } catch {
    return { status: "unavailable", reason: "Không ghi được bản phiên vào bộ nhớ thiết bị." };
  }
}

export function saveQuizSession(storage, key, session, options = {}) {
  const result = saveQuizSessionDetailed(storage, key, session, options);
  return result.status === "saved" || result.status === "idempotent";
}

/** Chỉ xóa phiên khớp ID khi hoàn tất/hủy, không xóa nhầm một phiên thay thế mới hơn. */
export function removeQuizSession(storage, key, expectedSessionId) {
  if (!storage || !key) return false;
  try {
    if (expectedSessionId !== undefined) {
      const raw = storage.getItem(key);
      if (raw === null) return true;
      const stored = parseQuizSession(raw);
      if (!stored || stored.sessionId !== expectedSessionId) return false;
    }
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function listQuizSessions(storage, { username, subject }) {
  if (!storage) return [];
  const prefix = quizSessionPrefix({ username, subject });
  const sessions = [];
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (!key || !key.startsWith(prefix)) continue;
      const raw = storage.getItem(key);
      const session = parseQuizSession(raw);
      if (session) sessions.push({ key, session });
      else {
        // Chỉ dọn JSON hỏng cú pháp. Không xóa một phiên thuộc phiên bản client chưa hỗ trợ.
        try { JSON.parse(raw); } catch {
          if (removeQuizSession(storage, key) && storage.getItem(key) === null) index -= 1;
        }
      }
    }
  } catch {
    return [];
  }
  return sessions.sort((a, b) => b.session.updatedAt - a.session.updatedAt);
}
