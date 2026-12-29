import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGroupMasterySummary,
  buildHintV3FromVariant,
  evaluateGroupMastery,
  getQuestionGroupRootId,
  getSiblingQuestions,
  indexQuestionGroups,
} from "../src/lib/questionGroupUtils.js";

test("getQuestionGroupRootId và indexQuestionGroups gom nhóm đúng đại diện <-> biến thể", () => {
  const qs = [
    { id: "rep-1", question_role: "representative", parent_question_id: null, question: "Gốc 1", chapter: "Ch1", topic: "T1" },
    { id: "var-1a", question_role: "variant", parent_question_id: "rep-1", question: "Biến thể 1A", chapter: "Ch1", topic: "T1" },
    { id: "var-1b", question_role: "variant", parent_question_id: "rep-1", question: "Biến thể 1B", chapter: "Ch1", topic: "T1" },
    { id: "rep-2", question_role: "representative", parent_question_id: null, question: "Gốc 2", chapter: "Ch1", topic: "T1" },
  ];

  assert.equal(getQuestionGroupRootId(qs[0]), "rep-1");
  assert.equal(getQuestionGroupRootId(qs[1]), "rep-1");

  const { groupsByRootId } = indexQuestionGroups(qs);
  assert.equal(groupsByRootId.size, 2);
  assert.equal(groupsByRootId.get("rep-1").variants.length, 2);
  assert.equal(groupsByRootId.get("rep-2").variants.length, 0);
});

test("getSiblingQuestions loại bỏ chính câu đang xem và ưu tiên chưa làm -> sai -> đúng", () => {
  const qs = [
    { id: "rep-1", question_role: "representative", parent_question_id: null, question: "Gốc 1" },
    { id: "var-1a", question_role: "variant", parent_question_id: "rep-1", question: "Đã đúng" },
    { id: "var-1b", question_role: "variant", parent_question_id: "rep-1", question: "Đang sai" },
    { id: "var-1c", question_role: "variant", parent_question_id: "rep-1", question: "Chưa làm" },
  ];
  const stats = {
    "var-1a": { correctAttempts: 2, wrongAttempts: 0, lastOutcome: "C" },
    "var-1b": { correctAttempts: 0, wrongAttempts: 1, lastOutcome: "W" },
  };

  const siblings = getSiblingQuestions(qs[0], qs, stats);
  assert.equal(siblings.length, 3);
  assert.equal(siblings[0].id, "var-1c");
  assert.equal(siblings[1].id, "var-1b");
  assert.equal(siblings[2].id, "var-1a");
});

test("evaluateGroupMastery phát hiện chính xác học vẹt (rote_memorized) và hiểu thực chất", () => {
  const rep = { id: "rep-1", question_role: "representative", chapter: "Ch3", topic: "Header TCP", question: "Gốc" };
  const v1 = { id: "var-1", question_role: "variant", parent_question_id: "rep-1", question: "V1" };
  const group = { rootId: "rep-1", representative: rep, variants: [v1], all: [rep, v1] };

  // Đúng câu gốc nhưng sai biến thể -> cảnh báo học vẹt
  const rote = evaluateGroupMastery(group, {
    "rep-1": { correctAttempts: 2, wrongAttempts: 0, lastOutcome: "C" },
    "var-1": { correctAttempts: 0, wrongAttempts: 1, lastOutcome: "W" },
  });
  assert.equal(rote.status, "rote_memorized");

  // Đúng cả gốc lẫn biến thể -> hiểu thực chất
  const mastered = evaluateGroupMastery(group, {
    "rep-1": { correctAttempts: 2, wrongAttempts: 0, lastOutcome: "C" },
    "var-1": { correctAttempts: 1, wrongAttempts: 0, lastOutcome: "C" },
  });
  assert.equal(mastered.status, "true_mastered");

  // Mới đúng gốc, chưa thử biến thể -> untested_variants
  const untested = evaluateGroupMastery(group, {
    "rep-1": { correctAttempts: 1, wrongAttempts: 0, lastOutcome: "C" },
  });
  assert.equal(untested.status, "untested_variants");

  const summary = buildGroupMasterySummary([rep, v1], {
    "rep-1": { correctAttempts: 1, wrongAttempts: 0, lastOutcome: "C" },
    "var-1": { correctAttempts: 0, wrongAttempts: 1, lastOutcome: "W" },
  });
  assert.equal(summary.roteMemorizedCount, 1);
  assert.equal(summary.groupsWithVariants, 1);

  // Câu đơn không có biến thể không được cộng vào KPI "Hiểu thực chất (Gốc <-> Biến thể)"
  const soloCorrect = { id: "solo-1", question_role: "representative", source_tier: "tier1", question: "Câu đơn đúng" };
  const soloWrong = { id: "solo-2", question_role: "representative", source_tier: "tier1", question: "Câu đơn sai" };
  const summaryWithSolos = buildGroupMasterySummary(
    [rep, v1, soloCorrect, soloWrong],
    {
      "rep-1": { correctAttempts: 1, wrongAttempts: 0, lastOutcome: "C" },
      "var-1": { correctAttempts: 1, wrongAttempts: 0, lastOutcome: "C" },
      "solo-1": { correctAttempts: 2, wrongAttempts: 0, lastOutcome: "C" },
      "solo-2": { correctAttempts: 0, wrongAttempts: 2, lastOutcome: "W" },
    }
  );
  assert.equal(summaryWithSolos.groupsWithVariants, 1);
  assert.equal(summaryWithSolos.trueMasteredCount, 1);
  assert.equal(summaryWithSolos.weakCount, 0);
});

test("buildHintV3FromVariant tạo JSON Hint v3 hợp lệ khớp số phương án", () => {
  const hintStr = buildHintV3FromVariant({
    question: "Next Header nằm ở byte nào?",
    options: ["Byte 6", "Byte 7", "Byte 8", "Byte 9"],
    answerIndex: 1,
    explanation: "Next Header nằm ở byte 7 (bit 48–55).",
  });
  const parsed = JSON.parse(hintStr);
  assert.equal(parsed.options.length, 4);
  assert.ok(parsed.options[1].hint.startsWith("Đúng:"));
  assert.ok(parsed.options[0].hint.startsWith("Sai:"));
});
