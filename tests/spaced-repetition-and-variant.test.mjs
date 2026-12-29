import test from "node:test";
import assert from "node:assert/strict";

import {
  computeSm2Update,
  isQuestionDueToday,
  rankDueQuestions,
  MS_PER_DAY,
} from "../src/lib/spacedRepetition.js";
import { buildStudySessionQuestions } from "../src/lib/learningPath.js";
import { sanitizeQuizSession } from "../src/lib/quizSessionStorage.js";
import {
  buildVariantQuestionMessages,
  parseVariantQuestionJson,
} from "../src/lib/aiPrompts.js";

test("computeSm2Update tính đúng khoảng lặp SM-2 khi đúng liên tiếp và reset khi sai", () => {
  const baseNow = new Date("2026-12-29T08:00:00.000Z");

  // Lần đúng 1 -> 1 ngày
  const r1 = computeSm2Update({}, { isCorrect: true, now: baseNow });
  assert.equal(r1.repetitions, 1);
  assert.equal(r1.intervalDays, 1);
  assert.equal(r1.easeFactor, 2.5);
  assert.equal(Date.parse(r1.nextReviewAt), baseNow.getTime() + MS_PER_DAY);

  // Lần đúng 2 -> 6 ngày
  const r2 = computeSm2Update(r1, { isCorrect: true, now: baseNow });
  assert.equal(r2.repetitions, 2);
  assert.equal(r2.intervalDays, 6);

  // Lần đúng 3 -> round(6 * 2.5) = 15 ngày
  const r3 = computeSm2Update(r2, { isCorrect: true, now: baseNow });
  assert.equal(r3.repetitions, 3);
  assert.equal(r3.intervalDays, 15);

  // Trả lời sai -> reset repetitions = 0, intervalDays = 1, easeFactor giảm 0.2 nhưng >= 1.3
  const rFail = computeSm2Update(r3, { isCorrect: false, now: baseNow });
  assert.equal(rFail.repetitions, 0);
  assert.equal(rFail.intervalDays, 1);
  assert.equal(rFail.easeFactor, 2.3);

  const rFloor = computeSm2Update({ easeFactor: 1.35 }, { isCorrect: false, now: baseNow });
  assert.equal(rFloor.easeFactor, 1.3);
});

test("isQuestionDueToday và rankDueQuestions lọc & xếp quá hạn lâu nhất lên đầu", () => {
  const now = new Date("2026-12-29T09:00:00.000Z");
  const questions = [
    { id: "unseen" },
    { id: "future" },
    { id: "today" },
    { id: "overdue" },
    { id: "legacy_wrong" },
    { id: "legacy_good" },
  ];
  const statsMap = {
    future: { countMeet: 2, countCorrect: 2, nextReviewAt: "2027-01-05T08:00:00.000Z", easeFactor: 2.5 },
    today: { countMeet: 2, countCorrect: 1, nextReviewAt: "2026-12-29T14:00:00.000Z", easeFactor: 2.4 },
    overdue: { countMeet: 3, countCorrect: -1, nextReviewAt: "2026-12-25T08:00:00.000Z", easeFactor: 1.9 },
    legacy_wrong: { countMeet: 2, countCorrect: -1 },
    legacy_good: { countMeet: 3, countCorrect: 3 },
  };

  assert.equal(isQuestionDueToday(null, now), false);
  assert.equal(isQuestionDueToday(statsMap.future, now), false);
  assert.equal(isQuestionDueToday(statsMap.today, now), true);
  assert.equal(isQuestionDueToday(statsMap.legacy_wrong, now), true);
  assert.equal(isQuestionDueToday(statsMap.legacy_good, now), false);

  const ranked = rankDueQuestions(questions, statsMap, now);
  assert.deepEqual(
    ranked.map((q) => q.id),
    ["overdue", "legacy_wrong", "today"]
  );
});

test("buildStudySessionQuestions và sanitizeQuizSession hỗ trợ practiceMode due_today", () => {
  const questions = [
    { id: "q1", chapter: "C1", topic: "T1", source_tier: "tier1", difficulty: "easy", q_type: "theory" },
    { id: "q2", chapter: "C1", topic: "T1", source_tier: "tier1", difficulty: "easy", q_type: "theory" },
  ];
  const statsMap = {
    q1: { countMeet: 1, countCorrect: 2, nextReviewAt: "2099-01-01T00:00:00.000Z" },
    q2: { countMeet: 2, countCorrect: -1, nextReviewAt: "2020-01-01T00:00:00.000Z" },
  };

  const sessionQs = buildStudySessionQuestions({
    filteredPool: questions,
    practiceMode: "due_today",
    orderMode: "progressive",
    selectedQuestionCount: 5,
    questionStatsMap: statsMap,
  });
  assert.deepEqual(sessionQs.map((q) => q.id), ["q2"]);

  const sanitized = sanitizeQuizSession({
    version: 1,
    studyMode: "practice",
    practiceMode: "due_today",
    questionKeys: ["id:q2"],
    optionOrders: [["A", "B", "C", "D"]],
    currentQuestionIndex: 0,
  });
  assert.ok(sanitized && sanitized.practiceMode === "due_today");
});

test("buildVariantQuestionMessages và parseVariantQuestionJson kiểm tra chặt dữ liệu biến thể", () => {
  const calcMsgs = buildVariantQuestionMessages({
    subject: "Mạng máy tính",
    question: "Tính $d_{trans}$ khi $L = 1000$ byte, $R = 10$ Mbps",
    options: ["0.8 ms", "8 ms", "0.1 ms", "1 ms"],
    correctAnswer: "0.8 ms",
    qType: "calculation",
  });
  assert.ok(calcMsgs[0].content.includes("đổi số liệu"));
  assert.ok(calcMsgs[1].content.includes("calculation"));

  const validJson = "```json\n" + JSON.stringify({
    question: "Tính $d_{trans}$ khi $L = 500$ byte, $R = 10$ Mbps",
    options: ["0.4 ms", "4 ms", "0.05 ms", "2 ms"],
    answerIndex: 0,
    explanation: "$500 \\times 8 / 10^7 = 0.4$ ms.",
  }) + "\n```";
  const parsed = parseVariantQuestionJson(validJson);
  assert.ok(parsed);
  assert.equal(parsed.answerIndex, 0);
  assert.equal(parsed.options.length, 4);

  // Từ chối khi options trùng lặp
  const dupOpts = JSON.stringify({
    question: "Câu hỏi?",
    options: ["A", "a", "C", "D"],
    answerIndex: 0,
    explanation: "Giải thích",
  });
  assert.equal(parseVariantQuestionJson(dupOpts), null);

  // Từ chối khi answerIndex ngoài [0..3]
  const badIdx = JSON.stringify({
    question: "Câu hỏi?",
    options: ["A", "B", "C", "D"],
    answerIndex: 4,
    explanation: "Giải thích",
  });
  assert.equal(parseVariantQuestionJson(badIdx), null);
});
