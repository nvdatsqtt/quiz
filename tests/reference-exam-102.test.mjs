import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";

const examPath = path.resolve("src/data/mmt-curriculum/referenceExam102.json");
const exam = JSON.parse(fs.readFileSync(examPath, "utf8"));

test("referenceExam102.json chứa đúng 20 câu hỏi chuẩn với external_key duy nhất", () => {
  assert.equal(exam.meta.examCode, "102");
  assert.equal(exam.meta.totalQuestions, 20);
  assert.equal(exam.questions.length, 20);

  const keys = new Set(exam.questions.map((q) => q.external_key));
  assert.equal(keys.size, 20);
});

test("Mỗi câu trong referenceExam102.json có đủ 4 options, 1 answer hợp lệ, 4 option_hints và khớp MMT_CURRICULUM", () => {
  for (const q of exam.questions) {
    assert.equal(Array.isArray(q.options), true, `Thiếu options tại ${q.external_key}`);
    assert.equal(q.options.length, 4, `Không đủ 4 options tại ${q.external_key}`);
    assert.equal(
      q.options.includes(q.answer),
      true,
      `Đáp án không nằm trong options tại ${q.external_key}`
    );
    assert.equal(Array.isArray(q.option_hints), true, `Thiếu option_hints tại ${q.external_key}`);
    assert.equal(q.option_hints.length, 4, `Không đủ 4 option_hints tại ${q.external_key}`);
    for (const h of q.option_hints) {
      assert.ok(String(h || "").trim().length > 0, `Hint rỗng tại ${q.external_key}`);
    }

    const theory = getTopicTheory(MMT_CURRICULUM, q.chapter, q.topic);
    assert.ok(
      theory && theory.topicData,
      `Không tìm thấy chuyên đề (${q.chapter} / ${q.topic}) trong MMT_CURRICULUM tại ${q.external_key}`
    );
  }
});
