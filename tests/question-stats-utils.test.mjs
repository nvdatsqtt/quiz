import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeStatInput,
  mergeQuestionStatsWithAttempts,
  reconcileUserStatsFromAttempts,
  rebuildAffectedUserStatsAfterDeletion,
} from "../src/lib/questionStatsUtils.js";

test("normalizeStatInput nhận diện đã trả lời khi chỉ gửi isCorrect (panel biến thể)", () => {
  const fromVariantCorrect = normalizeStatInput({
    id: "v1",
    isCorrect: true,
    selectedText: "TCP",
  });
  assert.equal(fromVariantCorrect.isAnswered, true);
  assert.equal(fromVariantCorrect.isEncountered, true);
  assert.equal(fromVariantCorrect.isCorrect, true);
  assert.equal(fromVariantCorrect.attemptIndex, null);

  const fromVariantWrong = normalizeStatInput({
    id: "v2",
    isCorrect: false,
    selectedText: "UDP",
    attemptIndex: 4,
  });
  assert.equal(fromVariantWrong.isAnswered, true);
  assert.equal(fromVariantWrong.isEncountered, true);
  assert.equal(fromVariantWrong.isCorrect, false);
  assert.equal(fromVariantWrong.attemptIndex, 4);

  const skipped = normalizeStatInput({
    id: "q3",
    isAnswered: false,
    isEncountered: true,
    isCorrect: null,
  });
  assert.equal(skipped.isAnswered, false);
  assert.equal(skipped.isEncountered, true);
  assert.equal(skipped.isCorrect, null);
});

test("mergeQuestionStatsWithAttempts hợp nhất stats và user_question_attempts không mất dữ liệu", () => {
  const subjectQuestions = [
    { id: "q1", question: "Câu 1?" },
    { id: "q2", question: "Câu 2?" },
    { id: "q3", question: "Câu 3?" },
  ];
  const stats = [
    { id: "q1", countMeet: 2, countCorrect: 2, intervalDays: 6, easeFactor: 2.6, repetitions: 2 },
    { id: "q2", countMeet: 1, countCorrect: 1 },
  ];
  const exactAttemptsMap = new Map([
    ["q1", { correct: 2, wrong: 0 }],
    ["q2", { correct: 1, wrong: 2 }], // Nhật ký có nhiều lượt hơn JSON cũ
    ["q3", { correct: 0, wrong: 1 }], // Chỉ có trong user_question_attempts
  ]);

  const merged = mergeQuestionStatsWithAttempts({
    stats,
    subjectQuestions,
    exactAttemptsMap,
  });

  assert.equal(merged.length, 3);
  const m1 = merged.find((x) => x.id === "q1");
  const m2 = merged.find((x) => x.id === "q2");
  const m3 = merged.find((x) => x.id === "q3");

  assert.equal(m1.countMeet, 2);
  assert.equal(m1.correctAttempts, 2);
  assert.equal(m1.wrongAttempts, 0);
  assert.equal(m1.intervalDays, 6);

  assert.equal(m2.countMeet, 3);
  assert.equal(m2.countCorrect, -1);
  assert.equal(m2.wrong_count, 1);

  assert.equal(m3.countMeet, 1);
  assert.equal(m3.countCorrect, -1);
  assert.equal(m3.wrong_count, 1);
  assert.equal(m3.correctAttempts, 0);
  assert.equal(m3.wrongAttempts, 1);
});

test("reconcileUserStatsFromAttempts tái dựng thống kê & SM-2 mà không ghi đè mục đã đủ", () => {
  const existingStats = [
    { id: "q1", countMeet: 2, countCorrect: 2, repetitions: 2, intervalDays: 6, easeFactor: 2.6 },
    { id: "q2", countMeet: 1, countCorrect: 1, skipCount: 2 },
  ];
  const attemptRows = [
    { question_id: "q1", is_correct: 1, answered_at: "2026-12-28T10:00:00.000Z" },
    { question_id: "q1", is_correct: 1, answered_at: "2026-12-29T10:00:00.000Z" },
    { question_id: "q2", is_correct: 1, answered_at: "2026-12-28T10:00:00.000Z" },
    { question_id: "q2", is_correct: 0, answered_at: "2026-12-29T10:00:00.000Z" },
    { question_id: "q3", is_correct: 1, answered_at: "2026-12-30T01:00:00.000Z" },
  ];

  const { nextStats, updatedCount } = reconcileUserStatsFromAttempts(
    existingStats,
    attemptRows
  );

  assert.equal(updatedCount, 2); // Chỉ q2 (thiếu) và q3 (mới)
  assert.equal(nextStats.length, 3);

  const s1 = nextStats.find((x) => x.id === "q1");
  assert.equal(s1.intervalDays, 6); // Giữ nguyên bản cũ đã đủ

  const s2 = nextStats.find((x) => x.id === "q2");
  assert.equal(s2.countMeet, 2);
  assert.equal(s2.countCorrect, 0);
  assert.equal(s2.correctCount, 1);
  assert.equal(s2.wrongCount, 1);
  assert.equal(s2.regressedCount, 1);
  assert.equal(s2.skipCount, 2);
  assert.deepEqual(s2.recentOutcomes, ["C", "W"]);
  assert.ok(s2.nextReviewAt);

  const s3 = nextStats.find((x) => x.id === "q3");
  assert.equal(s3.countMeet, 1);
  assert.equal(s3.countCorrect, 1);
  assert.equal(s3.repetitions, 1);
});

test("rebuildAffectedUserStatsAfterDeletion: xóa câu không còn attempt, tính lại câu còn attempt và giữ nguyên câu không liên quan", () => {
  const existingStats = [
    { id: "q_keep", countMeet: 5, countCorrect: 5, intervalDays: 10 },
    { id: "q_remove", countMeet: 1, countCorrect: 1, repetitions: 1 },
    { id: "q_rebuild", countMeet: 3, countCorrect: 3, correctCount: 3, wrongCount: 0 },
  ];
  const affectedQuestionIds = ["q_remove", "q_rebuild"];
  const remainingAttemptRows = [
    { question_id: "q_rebuild", is_correct: 1, answered_at: "2026-12-29T10:00:00.000Z" },
    { question_id: "q_rebuild", is_correct: 0, answered_at: "2026-12-30T10:00:00.000Z" },
  ];

  const result = rebuildAffectedUserStatsAfterDeletion(
    existingStats,
    affectedQuestionIds,
    remainingAttemptRows
  );

  assert.equal(result.removedCount, 1);
  assert.equal(result.rebuiltCount, 1);
  assert.equal(result.nextStats.length, 2);

  // Câu không liên quan giữ nguyên tuyệt đối
  const keep = result.nextStats.find((x) => x.id === "q_keep");
  assert.equal(keep.countMeet, 5);
  assert.equal(keep.intervalDays, 10);

  // Câu không còn attempt bị loại khỏi question_stats (quay về Chưa gặp)
  assert.equal(result.nextStats.find((x) => x.id === "q_remove"), undefined);

  // Câu còn 2 attempt được tính lại đầy đủ cả SM-2
  const rebuilt = result.nextStats.find((x) => x.id === "q_rebuild");
  assert.equal(rebuilt.countMeet, 2);
  assert.equal(rebuilt.countCorrect, 0);
  assert.equal(rebuilt.correctCount, 1);
  assert.equal(rebuilt.wrongCount, 1);
  assert.equal(rebuilt.regressedCount, 1);
  assert.deepEqual(rebuilt.recentOutcomes, ["C", "W"]);
  assert.ok(rebuilt.nextReviewAt);
});
