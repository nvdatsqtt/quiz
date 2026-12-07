import test from "node:test";
import assert from "node:assert/strict";
import {
  createQuizSessionSnapshot,
  listQuizSessions,
  parseQuizSession,
  quizSessionStorageKey,
  restoreSessionQuestions,
  saveQuizSession,
} from "../src/lib/quizSessionStorage.js";

const questions = [
  { id: "q1", question: "Một?", options: ["B", "A"], answer: "A" },
  { id: "q2", question: "Hai?", options: ["D", "C"], answer: "C" },
];

function snapshot(overrides = {}) {
  return createQuizSessionSnapshot({
    sessionId: "s1",
    username: "dat",
    subject: "Mạng máy tính",
    studyMode: "exam",
    practiceMode: "wrong",
    selectedQuestionCount: 2,
    selectedChapters: ["Chương 1"],
    sourceFilter: "core",
    qTypeFilter: "calculation",
    autoNextEnabled: false,
    questions,
    currentQuestionIndex: 1,
    selectedOption: "D",
    isAnswered: false,
    quizProgress: {
      0: { selectedOption: "A", isAnswered: true, isCorrect: true, timeSpent: 4 },
      1: { selectedOption: "D", isAnswered: true, isCorrect: false, timeSpent: 7 },
      99: { selectedOption: "x", isAnswered: true },
    },
    flaggedQuestions: { 1: true, 8: true },
    flashcardRevealed: false,
    points: 4,
    correctAnswers: 1,
    wrongAnswers: 1,
    unattemptedQuestions: 0,
    totalTimeSpent: 11,
    timePerQuestion: 7,
    examTotalDuration: 180,
    examTimeLeft: 120,
    ...overrides,
  }, 1_000_000);
}

test("snapshot preserves order, progress, filters and exam deadline", () => {
  const saved = snapshot();
  assert.deepEqual(saved.questionKeys, ["id:q1", "id:q2"]);
  assert.deepEqual(saved.optionOrders, [["B", "A"], ["D", "C"]]);
  assert.equal(saved.currentQuestionIndex, 1);
  assert.equal(saved.quizProgress[99], undefined);
  assert.deepEqual(saved.flaggedQuestions, { 1: true });
  assert.equal(saved.examEndsAt, 1_120_000);
  assert.equal(saved.sourceFilter, "core");
});

test("restore reconstructs exact shuffled questions from raw bank", () => {
  const restored = restoreSessionQuestions(snapshot(), [
    { ...questions[1], options: ["C", "D"] },
    { ...questions[0], options: ["A", "B"] },
  ]);
  assert.deepEqual(restored.map((q) => q.id), ["q1", "q2"]);
  assert.deepEqual(restored.map((q) => q.options), [["B", "A"], ["D", "C"]]);
});

test("corrupt, wrong-version and stale sessions are rejected", () => {
  assert.equal(parseQuizSession("not-json"), null);
  assert.equal(parseQuizSession(JSON.stringify({ ...snapshot(), version: 99 })), null);
  assert.equal(restoreSessionQuestions(snapshot(), [questions[0]]), null);
  assert.equal(
    restoreSessionQuestions(snapshot(), [questions[0], { ...questions[1], options: ["C", "X"] }]),
    null
  );
});

test("storage keys separate user, subject and modes; listing removes corrupt data", () => {
  const values = new Map();
  const storage = {
    get length() { return values.size; },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const key = quizSessionStorageKey({
    username: "dat", subject: "Mạng máy tính", studyMode: "exam", practiceMode: "wrong",
  });
  assert.equal(saveQuizSession(storage, key, snapshot()), true);
  values.set(`${key}:broken`, "{");
  const listed = listQuizSessions(storage, { username: "dat", subject: "Mạng máy tính" });
  assert.equal(listed.length, 1);
  assert.equal(listed[0].key, key);
  assert.equal(values.has(`${key}:broken`), false);
  assert.notEqual(key, quizSessionStorageKey({
    username: "other", subject: "Mạng máy tính", studyMode: "exam", practiceMode: "wrong",
  }));
});

test("extended roadmap filters (tier1_2, selectedTopics, difficultyFilter, orderMode, cumulativeReview) are preserved and backward-compatible", () => {
  const saved = snapshot({
    sourceFilter: "tier1_2",
    selectedTopics: ["CIDR, chia mạng con & VLSM"],
    difficultyFilter: "easy",
    orderMode: "progressive",
    cumulativeReview: true,
  });
  assert.equal(saved.sourceFilter, "tier1_2");
  assert.deepEqual(saved.selectedTopics, ["CIDR, chia mạng con & VLSM"]);
  assert.equal(saved.difficultyFilter, "easy");
  assert.equal(saved.orderMode, "progressive");
  assert.equal(saved.cumulativeReview, true);

  // Kiểm tra tương thích ngược với snapshot v1 cũ không có các trường mới
  const legacyRaw = JSON.parse(JSON.stringify(snapshot()));
  delete legacyRaw.selectedTopics;
  delete legacyRaw.difficultyFilter;
  delete legacyRaw.orderMode;
  delete legacyRaw.cumulativeReview;
  const parsedLegacy = parseQuizSession(JSON.stringify(legacyRaw));
  assert.deepEqual(parsedLegacy.selectedTopics, []);
  assert.equal(parsedLegacy.difficultyFilter, "all");
  assert.equal(parsedLegacy.orderMode, "progressive");
  assert.equal(parsedLegacy.cumulativeReview, false);
});
