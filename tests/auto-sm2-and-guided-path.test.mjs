import test from "node:test";
import assert from "node:assert/strict";
import {
  computeDynamicTimeThresholds,
  computeSm2Update,
  evaluateAutoSm2Quality,
} from "../src/lib/spacedRepetition.js";
import { normalizeStatInput } from "../src/lib/questionStatsUtils.js";
import {
  computeGuidedLearningPath,
  makeTopicPracticedKey,
  makeTopicReadKey,
  resolveRecommendedNextStep,
} from "../src/lib/learningPath.js";

test("computeDynamicTimeThresholds mở rộng ngưỡng theo dạng bài, độ dài đề và độ khó", () => {
  const shortTheory = computeDynamicTimeThresholds({
    q_type: "theory",
    difficulty: "easy",
    question: "TCP thuộc tầng nào?",
    options: ["Ứng dụng", "Giao vận", "Mạng", "Liên kết"],
  });
  const longCalc = computeDynamicTimeThresholds({
    q_type: "calculation",
    difficulty: "hard",
    question:
      "Một liên kết mạng tốc độ 100 Mbps truyền các gói tin có kích thước L bằng 1500 byte qua khoảng cách vật lý 2000 km với vận tốc lan truyền 2e8 m/s. Hãy tính tổng thời gian trễ truyền tải và trễ lan truyền cho 10 gói tin liên tiếp theo mô hình pipelining.",
    options: ["1.2 ms", "11.2 ms", "10.12 ms", "21.2 ms"],
  });

  assert.ok(longCalc.fastMax > shortTheory.fastMax);
  assert.ok(longCalc.mediumMax > shortTheory.mediumMax);
  assert.ok(longCalc.wordCount > shortTheory.wordCount);
});

test("evaluateAutoSm2Quality phân loại chính xác đủ 5 mức SM-2 (5, 4, 3, 1, 0)", () => {
  const qTheory = { q_type: "theory", difficulty: "medium", question: "Giao thức HTTP dùng cổng nào?", options: ["80", "443", "21", "22"] };

  // Đúng nhanh, không xem giải thích, không trợ giúp -> Dễ (5)
  const easy = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 5,
    question: qTheory,
    studyMode: "practice",
  });
  assert.equal(easy.quality, 5);
  assert.equal(easy.label, "Dễ");

  // Đúng nhưng đọc giải thích sau đó vẫn Dễ
  const goodExplain = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 8,
    question: qTheory,
    openedExplanation: true,
  });
  assert.equal(goodExplain.quality, 5);

  // Đúng nhưng dừng tự chuyển vẫn Dễ
  const goodCancel = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 6,
    question: qTheory,
    canceledAutoNext: true,
  });
  assert.equal(goodCancel.quality, 5);

  // Đúng nhưng mở lại lý thuyết -> Khó (3)
  const hardTheory = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 8,
    question: qTheory,
    openedTheory: true,
  });
  assert.equal(hardTheory.quality, 3);

  // Đúng trong thi thử nhưng đổi đáp án >= 2 lần hoặc cắm cờ -> Khó (3)
  const hardExam = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 10,
    question: qTheory,
    studyMode: "exam",
    answerChangeCount: 2,
    flagged: true,
  });
  assert.equal(hardExam.quality, 3);

  // Sai thông thường -> Quên (1)
  const again = evaluateAutoSm2Quality({
    isCorrect: false,
    thinkingSeconds: 10,
    question: qTheory,
  });
  assert.equal(again.quality, 1);

  // Tái sai câu từng đúng -> Quên hẳn (0)
  const blackout = evaluateAutoSm2Quality({
    isCorrect: false,
    thinkingSeconds: 10,
    question: qTheory,
    wasRegressed: true,
  });
  assert.equal(blackout.quality, 0);
});

test("computeSm2Update với guardSameDay chống lạm phát khoảng lặp trong cùng 1 ngày", () => {
  const now = new Date("2026-12-30T10:00:00.000Z");
  const first = computeSm2Update({}, { isCorrect: true, quality: 5, now, guardSameDay: true });
  assert.equal(first.repetitions, 1);
  assert.equal(first.intervalDays, 1);
  assert.equal(first.lastQuality, 5);

  const sameDayAgain = computeSm2Update(first, {
    isCorrect: true,
    quality: 5,
    now: new Date("2026-12-30T11:30:00.000Z"),
    guardSameDay: true,
  });
  assert.equal(sameDayAgain.repetitions, 1);
  assert.equal(sameDayAgain.intervalDays, 1);

  const sameDayFail = computeSm2Update(sameDayAgain, {
    isCorrect: false,
    quality: 1,
    now: new Date("2026-12-30T12:00:00.000Z"),
    guardSameDay: true,
  });
  assert.equal(sameDayFail.repetitions, 0);
  assert.equal(sameDayFail.intervalDays, 1);
  assert.equal(sameDayFail.lastQuality, 1);
});

test("normalizeStatInput đọc đúng quality, thinkingSeconds và finalizeOnly", () => {
  const normalized = normalizeStatInput({
    id: "q-10",
    isCorrect: true,
    quality: 3,
    thinkingSeconds: 42.7,
    finalizeOnly: true,
  });
  assert.equal(normalized.quality, 3);
  assert.equal(normalized.thinkingSeconds, 43);
  assert.equal(normalized.finalizeOnly, true);

  const clamped = normalizeStatInput({
    id: "q-11",
    isCorrect: true,
    quality: 9,
    thinkingSeconds: -5,
  });
  assert.equal(clamped.quality, 5);
  assert.equal(clamped.thinkingSeconds, null);
  assert.equal(clamped.finalizeOnly, false);
});

test("computeGuidedLearningPath khóa tuần tự từng chuyên đề và mở khóa sau Quick Check + 1 phiên luyện", () => {
  const curriculum = [
    {
      stage: 1,
      shortTitle: "Chương 1",
      chapter: "Ch1",
      topics: [
        {
          order: 1,
          topic: "T1",
          quickChecks: [{ question: "Q?", options: ["A", "B", "C", "D"], answerIndex: 1, explanation: "ok" }],
        },
        {
          order: 2,
          topic: "T2",
          quickChecks: [{ question: "Q2?", options: ["A", "B", "C", "D"], answerIndex: 0, explanation: "ok" }],
        },
      ],
    },
  ];
  const rawQuestions = [
    { id: "q1", chapter: "Ch1", topic: "T1", source_tier: "tier1" },
    { id: "q2", chapter: "Ch1", topic: "T2", source_tier: "tier1" },
  ];

  // Ban đầu: T1 ở bước theory_check, T2 bị khóa
  const p0 = computeGuidedLearningPath({ curriculum, rawQuestions });
  assert.equal(p0.currentStep.topic, "T1");
  assert.equal(p0.currentStep.currentSubStep, "theory_check");
  assert.deepEqual(p0.unlockedTopicKeys, [makeTopicReadKey("Ch1", "T1")]);

  // Qua Quick Check 100% ở T1 nhưng chưa luyện câu hỏi -> T1 chuyển sang bước practice, T2 vẫn khóa
  const p1 = computeGuidedLearningPath({
    curriculum,
    rawQuestions,
    quickChecksMap: { [makeTopicReadKey("Ch1", "T1")]: { 0: 1 } },
  });
  assert.equal(p1.currentStep.topic, "T1");
  assert.equal(p1.currentStep.currentSubStep, "practice");
  assert.equal(p1.flatTopics[1].isUnlocked, false);

  // Đọc và luyện chưa thay thế kết quả kiểm tra nhanh.
  const pending = computeGuidedLearningPath({
    curriculum, rawQuestions,
    readTopicsMap: {
      [makeTopicReadKey("Ch1", "T1")]: true,
      [makeTopicPracticedKey("Ch1", "T1")]: true,
    },
  });
  assert.equal(pending.flatTopics[0].isPracticeDone, false);
  assert.equal(pending.flatTopics[0].isCompleted, false);
  assert.equal(pending.currentStep.currentSubStep, "theory_check");

  // Khi đã qua kiểm tra và luyện xong, chuyển đề xuất sang T2.
  const p2 = computeGuidedLearningPath({
    questionStatsMap:{q1:{recentOutcomes:["W","C"]}},
    quickChecksMap: { [makeTopicReadKey("Ch1", "T1")]: { 0: 1 } },
    curriculum,
    rawQuestions,
    readTopicsMap: {
      [makeTopicReadKey("Ch1", "T1")]: true,
      [makeTopicPracticedKey("Ch1", "T1")]: true,
    },
  });
  assert.equal(p2.flatTopics[0].status, "completed");
  assert.equal(p2.flatTopics[0].isUnlocked, true);
  assert.equal(p2.currentStep.topic, "T2");
  assert.equal(p2.currentStep.currentSubStep, "theory_check");
  assert.equal(p2.completedTopicsCount, 1);
  assert.equal(p2.totalTopicsCount, 2);
});

test("resolveRecommendedNextStep ưu tiên guidedPath.currentStep và không rơi về roadmapProgress cũ khi đã hoàn tất", () => {
  const guidedStep = {
    chapter: "Chương 3: Tầng Giao vận (TCP & UDP)",
    topic: "TCP: segment, số thứ tự và cờ điều khiển",
    order: 3,
    currentSubStep: "theory_check",
  };
  const legacyStep = {
    chapter: "Chương 1: Tổng quan & Phân tầng",
    topic: "Giao thức và chuẩn hóa",
  };

  // Khi đang học dở lộ trình: luôn trả về bước hiện tại của guidedPath
  assert.deepEqual(
    resolveRecommendedNextStep({
      guidedPath: { currentStep: guidedStep, isAllCompleted: false },
      roadmapProgress: { recommendedStep: legacyStep },
    }),
    guidedStep
  );

  // Khi đã hoàn tất toàn bộ lộ trình: trả về null thay vì trỏ ngược về Chương 1
  assert.equal(
    resolveRecommendedNextStep({
      guidedPath: { currentStep: null, isAllCompleted: true },
      roadmapProgress: { recommendedStep: legacyStep },
    }),
    null
  );

  // Khi không có guidedPath: fallback sang roadmapProgress.recommendedStep
  assert.deepEqual(
    resolveRecommendedNextStep({
      guidedPath: null,
      roadmapProgress: { recommendedStep: legacyStep },
    }),
    legacyStep
  );
});
