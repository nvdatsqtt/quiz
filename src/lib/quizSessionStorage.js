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
    currentQuestionIndex,
    selectedOption:
      typeof value.selectedOption === "string" ? value.selectedOption : null,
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
  return sanitizeQuizSession({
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
    optionOrders: questions.map((question) =>
      Array.isArray(question.options) ? question.options.map(String) : []
    ),
    currentQuestionIndex: state.currentQuestionIndex,
    selectedOption: state.selectedOption,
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
}

export function parseQuizSession(raw) {
  if (!raw || typeof raw !== "string") return null;
  try {
    return sanitizeQuizSession(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function restoreSessionQuestions(session, rawQuestions) {
  const clean = sanitizeQuizSession(session);
  if (!clean || !Array.isArray(rawQuestions)) return null;
  const byKey = new Map();
  for (const question of rawQuestions) {
    const key = questionKey(question);
    if (key && !byKey.has(key)) byKey.set(key, question);
  }
  const restored = [];
  for (let index = 0; index < clean.questionKeys.length; index += 1) {
    const question = byKey.get(clean.questionKeys[index]);
    if (!question || !Array.isArray(question.options)) return null;
    const savedOptions = clean.optionOrders[index];
    const currentOptions = question.options.map(String);
    if (savedOptions.length !== currentOptions.length) return null;
    const remaining = [...currentOptions];
    for (const option of savedOptions) {
      const optionIndex = remaining.indexOf(option);
      if (optionIndex < 0) return null;
      remaining.splice(optionIndex, 1);
    }
    restored.push({ ...question, ...(clean.repeats.includes(index) ? {instantRepeat:true}:{}), options: [...savedOptions] });
  }
  return restored;
}

export function saveQuizSession(storage, key, session) {
  const clean = sanitizeQuizSession(session);
  if (!storage || !key || !clean) return false;
  try {
    storage.setItem(key, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function removeQuizSession(storage, key) {
  if (!storage || !key) return false;
  try {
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
      const session = parseQuizSession(storage.getItem(key));
      if (session) sessions.push({ key, session });
      else removeQuizSession(storage, key);
    }
  } catch {
    return [];
  }
  return sessions.sort((a, b) => b.session.updatedAt - a.session.updatedAt);
}
