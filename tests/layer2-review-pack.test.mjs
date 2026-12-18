import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";

const packPath = path.resolve("src/data/mmt-curriculum/layer2ReviewPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));

test("layer2ReviewPack phủ đủ 54 câu nguồn bằng 59 câu trắc nghiệm", () => {
  assert.equal(pack.meta.sourceQuestionCount, 54);
  assert.equal(pack.meta.totalQuestions, 59);
  assert.equal(pack.questions.length, 59);

  const externalKeys = new Set(pack.questions.map((q) => q.external_key));
  assert.equal(externalKeys.size, 59);

  const sourceNumbers = [...new Set(pack.questions.map((q) => q.source_number))].sort(
    (a, b) => a - b,
  );
  assert.deepEqual(sourceNumbers, Array.from({ length: 54 }, (_, index) => index + 1));
});

test("Mỗi câu Layer 2 đủ 4 phương án, đáp án, gợi ý và khớp chuyên đề lý thuyết", () => {
  let uniquelyLongestAnswers = 0;

  for (const question of pack.questions) {
    assert.equal(question.chapter, "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ");
    assert.equal(question.source_tier, "tier1");
    assert.equal(question.options.length, 4, `Không đủ phương án tại ${question.external_key}`);
    assert.equal(new Set(question.options).size, 4, `Trùng phương án tại ${question.external_key}`);
    assert.ok(question.options.includes(question.answer), `Đáp án sai tại ${question.external_key}`);
    assert.equal(question.option_hints.length, 4, `Không đủ gợi ý tại ${question.external_key}`);
    assert.ok(question.option_hints.every((hint) => hint.trim().length > 0));

    const theory = getTopicTheory(MMT_CURRICULUM, question.chapter, question.topic);
    assert.ok(theory?.topicData, `Không khớp chuyên đề tại ${question.external_key}`);

    const lengths = question.options.map((option) => option.length);
    const answerLength = question.answer.length;
    if (answerLength === Math.max(...lengths) && lengths.filter((length) => length === answerLength).length === 1) {
      uniquelyLongestAnswers += 1;
    }
  }

  assert.ok(
    uniquelyLongestAnswers / pack.questions.length < 0.35,
    `Đáp án đúng là phương án dài nhất duy nhất ở ${uniquelyLongestAnswers}/${pack.questions.length} câu`,
  );
});
