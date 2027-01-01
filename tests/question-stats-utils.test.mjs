import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeStatInput,
  validateStatOptionIdentity,
  buildVariantAttempt,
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


// Các UUID này là fixture, không lấy dữ liệu người dùng hay ngân hàng thật.
const OPTION_A = "11111111-1111-4111-8111-111111111111";
const OPTION_B = "22222222-2222-4222-8222-222222222222";
const OPTION_C = "33333333-3333-4333-8333-333333333333";
const OPTION_D = "44444444-4444-4444-8444-444444444444";
const oldRevision = {
  id: "q-old", question: "Bản đề trước khi viết lại?",
  options: ["Nhiễu cũ A", "Đúng cũ", "Nhiễu cũ C"],
  answer: "Đúng cũ", option_ids: [OPTION_A, OPTION_B, OPTION_C],
  correct_option_id: OPTION_B, content_revision: 1, hint_text: null,
};
const newRevision = {
  ...oldRevision, question: "Bản đề đã diễn đạt lại?",
  options: ["Đúng đã viết lại", "Nhiễu mới", "Nhiễu cũ C"],
  answer: "Đúng đã viết lại", option_ids: [OPTION_B, OPTION_D, OPTION_C],
  content_revision: 2,
};

test("normalizeStatInput chấp nhận ID/revision nullable, bí danh nhất quán, phát hiện xung đột", () => {
  const legacy = normalizeStatInput({ isCorrect: false, selectedText: "Nội dung cũ", selected: 2 });
  assert.equal(legacy.selectedOptionId, null);
  assert.equal(legacy.questionRevision, null);
  assert.equal(legacy.identityProvided, false);
  assert.equal(normalizeStatInput({
    selectedOptionId: OPTION_B, selected_option_id: OPTION_B,
    contentRevision: 1, questionRevision: 1, correctOptionId: OPTION_B,
  }).identityMalformed, false);
  assert.equal(normalizeStatInput({ selectedOptionId: OPTION_B, selected_option_id: OPTION_C }).identityMalformed, true);
  const conflictingNull = normalizeStatInput({ selectedOptionId: null, selected_option_id: OPTION_C });
  assert.equal(conflictingNull.identityProvided, true);
  assert.equal(conflictingNull.identityMalformed, true);
  assert.equal(normalizeStatInput({ questionRevision: 1, contentRevision: 2 }).identityMalformed, true);
  assert.equal(normalizeStatInput({ selectedOptionId: "A" }).identityMalformed, true);
  assert.equal(normalizeStatInput({ contentRevision: 0 }).identityMalformed, true);
});

function validate(rawItem, revisionSnapshot = oldRevision, sourceMode = "practice") {
  return validateStatOptionIdentity({ rawItem, questionId: oldRevision.id, revisionSnapshot, sourceMode });
}

test("Lượt offline dùng revision cũ giữ ID/text đúng dù đáp án đã đổi chữ và vị trí", () => {
  const raw = {
    id: oldRevision.id, selected: 0, selectedText: "Đúng cũ", selectedOptionId: OPTION_B,
    contentRevision: 1, correctOptionId: OPTION_B, isAnswered: true, isCorrect: true,
  };
  assert.deepEqual(validate(raw), {
    ok: true, selectedOptionId: OPTION_B, questionRevision: 1, selectedText: "Đúng cũ",
  });
  // Không được chấm lại text cũ bằng revision hiện tại, kể cả option ID đúng vẫn được giữ.
  assert.equal(validate(raw, newRevision).ok, false);
  assert.equal(validate(raw, null).ok, false);
  assert.equal(validate({ ...raw, selectedText: "Đúng đã viết lại" }).ok, false);
  assert.equal(validate({ ...raw, isCorrect: false }).ok, false);
  assert.equal(validate({ ...raw, correctOptionId: OPTION_A }).ok, false);
  assert.equal(validate({ ...raw, selectedOptionId: OPTION_D }).ok, false);
  assert.equal(validate({ ...raw, id: undefined }).ok, false);
  assert.equal(validate({ ...raw, selectedOptionId: null }).ok, false);
  // ID từng được retire vẫn hợp lệ khi người học nhìn thấy chính revision cũ.
  assert.equal(validate({
    ...raw, selectedText: "Nhiễu cũ A", selectedOptionId: OPTION_A, isCorrect: false,
  }).ok, true);
});

test("So khớp toàn văn trước khi lưu text rút gọn; không dùng tiền tố", () => {
  const longer = "A".repeat(400) + " phần quyết định đúng";
  const revision = { ...oldRevision, options: [longer, "Nhiễu khác"], answer: longer,
    option_ids: [OPTION_A, OPTION_B], correct_option_id: OPTION_A };
  const raw = { id: revision.id, selectedText: longer, selectedOptionId: OPTION_A,
    questionRevision: 1, isCorrect: true };
  assert.equal(validate(raw, revision).ok, true);
  assert.equal(validate(raw, revision).selectedText.length, 400);
  assert.equal(validate({ ...raw, selectedText: longer.slice(0, 400) }, revision).ok, false);
});

test("Lượt legacy, flashcard và bỏ qua không bịa ID từ index hay text", () => {
  assert.deepEqual(validate({ id: oldRevision.id, selected: 1, selectedText: "Nội dung đã cũ", isCorrect: false }, newRevision), {
    ok: true, selectedOptionId: null, questionRevision: null, selectedText: "Nội dung đã cũ",
  });
  assert.deepEqual(validate({
    id: oldRevision.id, selectedText: "Khó", isCorrect: true, selectedOptionId: null,
    questionRevision: 1,
  }, oldRevision, "flashcard"), {
    ok: true, selectedOptionId: null, questionRevision: 1, selectedText: "Khó",
  });
  assert.equal(validate({
    id: oldRevision.id, selectedText: "Khó", isCorrect: true, questionRevision: 1,
  }, oldRevision, "practice").ok, false);
  assert.equal(validate({
    id: oldRevision.id, selectedText: null, isAnswered: false, isEncountered: true,
    questionRevision: 1, selectedOptionId: null,
  }).ok, true);
  assert.equal(validate({
    id: oldRevision.id, selectedText: null, isAnswered: false, questionRevision: 1, selectedOptionId: OPTION_A,
  }).ok, false);
  assert.equal(validate({
    id: oldRevision.id, isCorrect: true, finalizeOnly: true, selectedOptionId: OPTION_A, questionRevision: 1,
  }).ok, true);
});

test("Panel biến thể ghi nhận ID theo đúng cặp trên đề xáo trộn, không theo index canonical", () => {
  const shuffled = {
    ...oldRevision, options: ["Đúng cũ", "Nhiễu cũ C", "Nhiễu cũ A"],
    option_ids: [OPTION_B, OPTION_C, OPTION_A],
  };
  const attempt = buildVariantAttempt(shuffled, 0);
  assert.equal(attempt.selectedOptionId, OPTION_B);
  assert.equal(attempt.selectedText, "Đúng cũ");
  assert.equal(attempt.isCorrect, true);
  assert.equal(attempt.questionRevision, 1);
  assert.equal(attempt.questionSnapshot.option_ids[0], OPTION_B);
  assert.equal(validate({ ...attempt, id: shuffled.id }, oldRevision).ok, true);
  assert.equal(buildVariantAttempt(shuffled, 2).isCorrect, false);
  assert.equal(buildVariantAttempt({ ...shuffled, option_ids: [OPTION_A, OPTION_C, OPTION_B] }, 0), null);
  assert.equal(buildVariantAttempt({ ...shuffled, option_ids: null, correct_option_id: null, content_revision: null, identity_status: "invalid" }, 0), null);
  const ephemeral = buildVariantAttempt({
    id: "temporary-question", question: "Câu AI tạm?", options: ["A", "B"], answer: "A",
  }, 0);
  assert.equal(ephemeral.isCorrect, true);
  assert.equal(ephemeral.selectedOptionId, null);
  assert.equal(ephemeral.questionRevision, null);
  assert.equal(ephemeral.questionSnapshot, null);
});
