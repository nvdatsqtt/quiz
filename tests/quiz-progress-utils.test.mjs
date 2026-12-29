import assert from "node:assert/strict";
import test from "node:test";
import { computeProgressSegments } from "../src/lib/quizProgressUtils.js";

test("computeProgressSegments trả về toàn 0 khi tổng số câu <= 0", () => {
  const res = computeProgressSegments({
    totalQuestions: 0,
    quizProgress: { 0: { isAnswered: true, isCorrect: true } },
    studyMode: "practice",
    currentQuestionIndex: 0,
  });
  assert.deepEqual(res, {
    correctCount: 0,
    wrongCount: 0,
    otherCount: 0,
    correctPct: 0,
    wrongPct: 0,
    otherPct: 0,
    answeredCount: 0,
    total: 0,
  });
});

test("computeProgressSegments tính đúng phân đoạn đúng/sai/bỏ qua ở chế độ practice", () => {
  const res = computeProgressSegments({
    totalQuestions: 10,
    quizProgress: {
      0: { isAnswered: true, isCorrect: true },
      1: { isAnswered: true, isCorrect: true },
      2: { isAnswered: true, isCorrect: false },
      3: { isAnswered: false, isSkipped: true },
      // Câu 4..9 chưa làm
      10: { isAnswered: true, isCorrect: true }, // Ngoài phạm vi totalQuestions -> bỏ qua
    },
    studyMode: "practice",
    currentQuestionIndex: 4,
  });
  assert.equal(res.correctCount, 2);
  assert.equal(res.wrongCount, 1);
  assert.equal(res.otherCount, 1);
  assert.equal(res.answeredCount, 3);
  assert.equal(res.correctPct, 20);
  assert.equal(res.wrongPct, 10);
  assert.equal(res.otherPct, 10);
  assert.ok(res.correctPct + res.wrongPct + res.otherPct <= 100);
});

test("computeProgressSegments dồn câu đã chọn vào otherCount ở chế độ exam", () => {
  const res = computeProgressSegments({
    totalQuestions: 8,
    quizProgress: {
      0: { isAnswered: true, isCorrect: true },
      2: { isAnswered: true, isCorrect: false },
      5: { isAnswered: false, isSkipped: true },
    },
    studyMode: "exam",
    currentQuestionIndex: 2,
  });
  assert.equal(res.correctCount, 0);
  assert.equal(res.wrongCount, 0);
  assert.equal(res.otherCount, 2);
  assert.equal(res.answeredCount, 2);
  assert.equal(res.otherPct, 25);
});

test("computeProgressSegments tính theo currentQuestionIndex ở chế độ flashcard", () => {
  const res = computeProgressSegments({
    totalQuestions: 5,
    quizProgress: {},
    studyMode: "flashcard",
    currentQuestionIndex: 2,
  });
  assert.equal(res.correctCount, 0);
  assert.equal(res.wrongCount, 0);
  assert.equal(res.otherCount, 3);
  assert.equal(res.answeredCount, 3);
  assert.equal(res.otherPct, 60);

  const clamped = computeProgressSegments({
    totalQuestions: 5,
    quizProgress: {},
    studyMode: "flashcard",
    currentQuestionIndex: 99,
  });
  assert.equal(clamped.otherCount, 5);
  assert.equal(clamped.otherPct, 100);
});
