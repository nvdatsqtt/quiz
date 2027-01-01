import { makeQuestionSnapshot, readOptionIdentity } from "./questionOptionIds.js";

export const QUIZ_SESSION_VERSION = 2;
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


/** Chỉ chụp câu hỏi có danh tính đủ; text chỉ là nội dung hiển thị. */
export function captureSessionQuestion(question) {
  const identity=readOptionIdentity(question);
  if (!identity) return null;
  const snapshot = makeQuestionSnapshot(question);
  if(!snapshot)return null;
  const content={...snapshot};
  delete content.answer;
  delete content.option_ids;
  return cloneJson({...content,options:identity.options.map((text,i)=>({id:identity.optionIds[i],text})),
    correct_option_id:identity.correctOptionId,content_revision:identity.revision});
}
const captureQuestion=captureSessionQuestion;

export function questionKey(question) {
  return typeof question?.id === "string" && question.id ? `id:${question.id}` : "";
}

export function singleQuizSessionKey({ username, subject }) {
  return [
    "quiz-active-v2",
    encodeURIComponent(asString(username, "guest").trim().toLowerCase()),
    encodeURIComponent(asString(subject).trim().toLowerCase()),
  ].join(":");
}

/**
 * Dọn các bản lưu cục bộ từ cơ chế đồng bộ cũ của đúng cặp (username, subject)
 * để tránh hiển thị lại hai bản xung đột sau khi chuyển sang Single Active Session.
 * @param {Storage|null} storage Bộ nhớ localStorage của trình duyệt.
 * @param {{username:string,subject:string}} scope Phạm vi tài khoản và môn học.
 * @returns {number} Số khóa cục bộ đã dọn.
 */
export function clearLegacyLocalQuizSessions(storage, { username, subject }) {
  if (!storage || !username || !subject) return 0;
  const userEnc = encodeURIComponent(asString(username).trim().toLowerCase());
  const rawUserEnc = encodeURIComponent(asString(username).trim());
  const subjEnc = encodeURIComponent(asString(subject).trim().toLowerCase());
  const legacyBases = [
    `${QUIZ_SESSION_PREFIX}:${rawUserEnc}:${subjEnc}:`,
    `${QUIZ_SESSION_PREFIX}:${userEnc}:${subjEnc}:`,
  ];
  const wrapperPrefixes = [
    "quiz-session-write-v2:",
    "quiz-session-deleted-v2:",
    "quiz-session-conflict-backup:",
  ];
  const toDelete = [];
  try {
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      if (!k) continue;
      const lowerK = k.toLowerCase();
      const matched =
        legacyBases.some((base) => k.startsWith(base) || lowerK.startsWith(base.toLowerCase())) ||
        wrapperPrefixes.some((wp) =>
          legacyBases.some((base) => k.startsWith(wp + base) || lowerK.startsWith((wp + base).toLowerCase()))
        );
      if (matched) toDelete.push(k);
    }
    for (const k of toDelete) storage.removeItem(k);
  } catch {
    // Bỏ qua khi trình duyệt khóa localStorage hoặc hết quota
  }
  return toDelete.length;
}

export function quizSessionStorageKey({ username, subject, studyMode, practiceMode, planId }) {
  return [
    QUIZ_SESSION_PREFIX,
    encodeURIComponent(asString(username, "guest")),
    encodeURIComponent(asString(subject).trim().toLowerCase()),
    STUDY_MODES.has(studyMode) ? studyMode : "practice",
    PRACTICE_MODES.has(practiceMode) ? practiceMode : "normal",
  ].join(":") + (typeof planId === "string" && planId ? ":plan:" + planId : "");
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
      selectedOptionId: rawState.selectedOptionId ?? null,
      ...(rawState.questionRevision!==undefined?{questionRevision:rawState.questionRevision}:{}),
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
  if (value.version === 1) {
    // Giữ nguyên bằng chứng legacy; chỉ migration ngoại tuyến được quy đổi.
    return Array.isArray(value.questionKeys) && value.questionKeys.length > 0 &&
      STUDY_MODES.has(value.studyMode) && PRACTICE_MODES.has(value.practiceMode) ? cloneJson(value) : null;
  }
  if (value.version !== QUIZ_SESSION_VERSION || !value.sessionId ||
      !Number.isSafeInteger(value.sessionVersion) || value.sessionVersion < 0 ||
      hasOwn(value, "selectedOption") || hasOwn(value, "optionOrders") ||
      Object.values(value.quizProgress || {}).some(item => item && hasOwn(item, "selectedOption"))) return null;
  if (!STUDY_MODES.has(value.studyMode) || !PRACTICE_MODES.has(value.practiceMode)) return null;
  if (!Array.isArray(value.questionKeys) || value.questionKeys.length === 0) return null;
  if (!value.questionKeys.every((key) => typeof key === "string" && key)) return null;
  if (!["optionIdOrders", "questionRevisions", "questionSnapshots"].every(key =>
      Array.isArray(value[key]) && value[key].length === value.questionKeys.length)) return null;
  if (!value.optionIdOrders.every(ids => Array.isArray(ids) && ids.length >= 2 &&
      ids.every(id => typeof id === "string" && id) && new Set(ids).size === ids.length) ||
      !value.questionRevisions.every(rev => Number.isSafeInteger(rev) && rev >= 1)) return null;

  const questionCount = value.questionKeys.length;
  const currentQuestionIndex = Math.min(
    questionCount - 1,
    asNonNegativeInt(value.currentQuestionIndex)
  );
  return {
    version: QUIZ_SESSION_VERSION,
    sessionId: asString(value.sessionId),
    sessionVersion: value.sessionVersion,
    ...(typeof value.sessionGeneration==="string"&&value.sessionGeneration?{sessionGeneration:value.sessionGeneration}:{}),
    ...(typeof value.activeToken==="string"&&value.activeToken?{activeToken:value.activeToken}:{}),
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
    optionIdOrders: cloneJson(value.optionIdOrders),
    questionRevisions: cloneJson(value.questionRevisions),
    questionSnapshots: cloneJson(value.questionSnapshots),
    currentQuestionIndex,
    selectedOptionId: value.selectedOptionId ?? null,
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
    sessionVersion: state.sessionVersion ?? 0,
    ...(state.sessionGeneration?{sessionGeneration:state.sessionGeneration}:{}),
    ...(typeof state.activeToken==="string"&&state.activeToken?{activeToken:state.activeToken}:{}),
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
    optionIdOrders: questions.map(question => readOptionIdentity(question).optionIds),
    questionRevisions: questions.map(question => readOptionIdentity(question).revision),
    questionSnapshots,
    currentQuestionIndex: state.currentQuestionIndex,
    selectedOptionId: state.selectedOptionId ?? null,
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
  // Chỉ chấp nhận ID đã xác minh trong snapshot.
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

/** Khôi phục duy nhất từ ID và phiên bản đã chụp; không dùng ngân hàng hiện tại. */
export function inspectSessionRestore(session) {
  let clean;
  try { clean = sanitizeQuizSession(session); } catch { clean = null; }
  if (!clean) return { status: "invalid", questions: null, reason: "Bản lưu phiên không hợp lệ." };
  const unresolved = reason => ({ status: "unresolved", questions: null, reason });
  if (clean.version === 1) return unresolved("Phiên cũ chưa được đối chiếu ID. Bản lưu được giữ; hãy tải lại để nhận bản chuyển đổi từ máy chủ.");
  const restored = [];
  for (let i=0;i<clean.questionKeys.length;i++) {
    const saved=clean.questionSnapshots[i];
    if(!Array.isArray(saved?.options)||saved.options.some(item=>typeof item?.text!=="string"||typeof item?.id!=="string")||
       hasOwn(saved,"answer")||hasOwn(saved,"option_ids")) return unresolved(`Câu ${i+1} chưa lưu dạng cặp ID/text.`);
    const q = captureQuestion(saved);
    const identity = readOptionIdentity(q);
    if (!q || !identity || questionKey(q) !== clean.questionKeys[i] ||
        !sameOrder(identity.optionIds, clean.optionIdOrders[i]) ||
        identity.revision !== clean.questionRevisions[i]) return unresolved(`Snapshot ID/phiên bản câu ${i+1} không khớp.`);
    restored.push({...q, ...(clean.repeats.includes(i) ? {instantRepeat:true} : {})});
  }
  for (const [i,p] of Object.entries(clean.quizProgress)) {
    const identity = readOptionIdentity(restored[Number(i)]);
    const selected = p.selectedOptionId;
    if(p.questionRevision!=null&&p.questionRevision!==identity.revision)return unresolved(`Revision lựa chọn câu ${Number(i)+1} không khớp snapshot.`);
    if ((selected !== null && !identity.optionIds.includes(selected)) ||
        (selected === null && p.isCorrect === true) ||
        (selected !== null && p.isCorrect !== null && p.isCorrect !== (selected === identity.correctOptionId))) {
      return unresolved(`Lựa chọn/điểm đã lưu của câu ${Number(i)+1} không nhất quán.`);
    }
  }
  const current = readOptionIdentity(restored[clean.currentQuestionIndex]);
  if (clean.selectedOptionId !== null && !current.optionIds.includes(clean.selectedOptionId)) return unresolved("Lựa chọn hiện tại không thuộc snapshot.");
  const quizProgress=Object.fromEntries(Object.entries(clean.quizProgress).map(([i,p])=>[i,{...p,questionRevision:readOptionIdentity(restored[Number(i)]).revision}]));
  return {status:"ready",questions:restored,reason:"",quizProgress,selectedOptionId:clean.selectedOptionId};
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

/** Chỉ bỏ watermark máy chủ khi so hai bản payload; không bỏ tiến độ hay timestamp. */
export function sameSessionPayload(left,right){
  const a={...left},b={...right};
  delete a.sessionVersion;
  delete b.sessionVersion;
  return canonicalJson(a)===canonicalJson(b);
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
  canonicalJson([session.questionKeys[i], session.optionIdOrders[i], session.questionRevisions[i]]);
const snapshotKey = (session, i) => canonicalJson([
  orderKey(session,i), session.questionSnapshots[i],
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

  if (clean.version !== QUIZ_SESSION_VERSION) return refuse("invalid", "Client cũ cần tải lại trước khi lưu.");
  const check = inspectSessionRestore(clean);
  if (check.status !== "ready") return refuse("invalid", check.reason);
  if (existing === null || existing === undefined) return { status: "write", reason: "", session: clean };

  let before;
  try {
    before = sanitizeQuizSession(existing);
  } catch {
    before = null;
  }
  if (!before || before.version !== QUIZ_SESSION_VERSION) return refuse("conflict", "Bản phiên cũ chưa xác minh được, không ghi đè.");
  if ((before.username && clean.username !== before.username) ||
      (before.subject && clean.subject.trim().toLowerCase() !== before.subject.trim().toLowerCase()) ||
      clean.studyMode !== before.studyMode || clean.practiceMode !== before.practiceMode) {
    return refuse("conflict", "Khóa phiên hiện thuộc người dùng, môn hoặc chế độ khác.");
  }
  if (canonicalJson(before) === canonicalJson(clean)) {
    return { status: "idempotent", reason: "", session: before };
  }
  if((clean.sessionGeneration??"")!==(before.sessionGeneration??""))return refuse("conflict","Thế hệ phiên đã được thay thế; tải lại.");
  if (clean.sessionVersion < before.sessionVersion) return refuse("conflict", "Bản phiên máy chủ đã mới hơn.");
  if (clean.sessionVersion>before.sessionVersion&&sameSessionPayload(before,clean)) return {status:"write",reason:"",session:clean};
  if (clean.updatedAt <= before.updatedAt) {
    return refuse("conflict", "Một bản phiên cùng khóa đã được cập nhật bằng hoặc mới hơn. Tải lại để đối chiếu.");
  }

  const explicitReplace = before.sessionId !== clean.sessionId &&
    hasOwn(options, "replaceSessionId") && options.replaceSessionId === before.sessionId;
  if (explicitReplace) return { status: "write", reason: "", session: clean };
  if (before.sessionId !== clean.sessionId) return refuse("conflict", "Đã có phiên khác cùng chế độ.");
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
    if (!next?.isAnswered || next.isSkipped || (prior.selectedOptionId != null && next.selectedOptionId == null)) {
      return refuse("conflict", "Bản ghi mới làm mất đáp án đã chọn của phiên.");
    }
    if (before.studyMode !== "exam" && (
        next.selectedOptionId !== prior.selectedOptionId ||
        (prior.isCorrect != null && next.isCorrect !== prior.isCorrect))) {
      return refuse("conflict", "Đáp án đã chấm trong phiên luyện tập không khớp. Giữ kết quả cũ để kiểm tra.");
    }
  }
  if (inspectSessionRestore(before).status !== "ready" || !containsEveryInstance(before, clean, snapshotKey)) {
    return refuse("conflict", "Snapshot gốc của phiên không khớp. Giữ lại phiên đã lưu.");
  }
  return { status: "write", reason: "", session: clean };
}

const writeJournalKey=(key,id,generation="")=>`quiz-session-write-v2:${key}:${encodeURIComponent(id??"")}`+(generation?":generation:"+encodeURIComponent(generation):"");

/** Lưu bằng chứng PUT chưa có ACK, riêng với snapshot tiến độ mới nhất. */
export function readSessionWriteJournal(storage,key,id,generation=""){
  try{
    const data=JSON.parse(storage?.getItem(writeJournalKey(key,id,generation))??"null");
    if(data?.key!==key||data?.session?.sessionId!==id||(data.session.sessionGeneration??"")!==generation||!sanitizeQuizSession(data.session)||
       data.username!==data.session.username||String(data.subject).trim().toLowerCase()!==data.session.subject.trim().toLowerCase()||
       quizSessionStorageKey(data.session)!==key)return null;
    return data;
  }catch{return null}
}
export function rememberSessionWrite(storage,data){
  try{
    if(!storage)return false;
    const key=writeJournalKey(data.key,data.session.sessionId,data.session.sessionGeneration);
    const prior=storage.getItem(key);
    // Không ghi đè bằng chứng của tab khác khi chưa có ACK; phiên chỉ có
    // một journal dung lượng tối đa một snapshot, tách khỏi cache tiến độ.
    if(prior!==null&&canonicalJson(JSON.parse(prior))!==canonicalJson(data))return false;
    storage.setItem(key,JSON.stringify(data));
    return true;
  }catch{return false} // quota/cache bị khóa: writer giữ bản PUT trong bộ nhớ phiên
}
export function forgetSessionWrite(storage,data){
  try{
    const current=readSessionWriteJournal(storage,data.key,data.session.sessionId,data.session.sessionGeneration);
    if(current&&canonicalJson(current)===canonicalJson(data))storage.removeItem(writeJournalKey(data.key,data.session.sessionId,data.session.sessionGeneration));
  }catch{/* retry vẫn idempotent */}
}

/** Chỉ đối chiếu watermark đã mất ACK bằng bản PUT nguyên vẹn, không đoán phiên bản. */
export function recoverAcknowledgedSession(local,remote,journal){
  if(!local||!remote||local.sessionId!==remote.sessionId)return null;
  if(sameSessionPayload(local,remote))return remote.sessionVersion>=local.sessionVersion?{...local,sessionVersion:remote.sessionVersion}:null;
  if(!journal?.session||journal.session.sessionId!==remote.sessionId||
     journal.session.sessionVersion+1!==remote.sessionVersion||
     !sameSessionPayload(journal.session,remote)||local.sessionVersion!==journal.session.sessionVersion)return null;
  const rebased={...local,sessionVersion:remote.sessionVersion};
  const decision=reconcileSessionWrite(remote,rebased);
  return decision.status==="write"||decision.status==="idempotent"?rebased:null;
}

/**
 * Hợp nhất bản local và remote, không che giấu hai phiên cùng khóa đang xung đột.
 * Chỉ ưu tiên bản mới khi cùng một tiến trình và vẫn bảo toàn snapshot trước đó.
 */
export function mergeRetainedQuizSessions(localEntries = [], remoteEntries = [], rawQuestions = [], storage = null) {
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
    const local=sorted.find(item=>item.origin==="local");
    const remote=sorted.find(item=>item.origin==="remote");
    const recovered=local&&remote&&recoverAcknowledgedSession(local.session,remote.session,
      readSessionWriteJournal(storage,local.key,local.session.sessionId,local.session.sessionGeneration));
    if(recovered&&sameSessionPayload(remote.session,recovered)){
      result.push({...local,session:recovered});
      continue;
    }
    // Bản có tiến độ khác nhau cần CAS ở máy chủ; hook có thể đề cử tự động
    // nhưng không chọn offline chỉ vì timestamp/counter mới hơn.
    for (const item of sorted) result.push({
      ...item, conflict: true, restoreStatus: "unresolved",
      restoreReason: "Có các bản phiên cục bộ và máy chủ cùng khóa nhưng không khớp. Cả hai được giữ để đối chiếu.",
    });
  }
  return result.sort((a, b) => b.session.updatedAt - a.session.updatedAt);
}

export function saveQuizSessionDetailed(storage, key, session, options = {}) {
  if (!storage || !key) return { status: "unavailable", reason: "Chưa mở được bộ nhớ phiên trên thiết bị." };
  try {
    if (storage.getItem(tombstoneKey(key, session.sessionId)) !== null) return {status:"conflict",reason:"Phiên đã kết thúc. Không khôi phục bản cũ."};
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

export const tombstoneKey = (key, id) => `quiz-session-deleted-v2:${key}:${encodeURIComponent(id ?? "")}`;

/** Chỉ xóa phiên khớp ID khi hoàn tất/hủy, không xóa nhầm một phiên thay thế mới hơn. */
export function removeQuizSession(storage, key, expectedSessionId, expectedSessionVersion, expectedGeneration="", observedSession=undefined) {
  if (!storage || !key) return false;
  try {
    if (expectedSessionId !== undefined) {
      const raw = storage.getItem(key);
      const stored=raw===null?null:parseQuizSession(raw);
      // ACK chỉ có thể nâng version; payload khác là bản cục bộ mới chưa xác minh.
      if(observedSession!==undefined&&((stored===null)!==(observedSession===null)||
         stored&&observedSession&&!sameSessionPayload(stored,observedSession)))return false;
      if (raw!==null&&(!stored||stored.sessionId!==expectedSessionId||(stored.sessionGeneration??"")!==expectedGeneration||
         (expectedSessionVersion!==undefined&&(stored.sessionVersion??0)>expectedSessionVersion))) return false;
      storage.setItem(tombstoneKey(key,expectedSessionId),"1");
      // Người dùng đã xác nhận xóa phiên này; không giữ request PUT hồi sinh.
      storage.removeItem(writeJournalKey(key,expectedSessionId,expectedGeneration));
      if(raw===null)return true;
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
