import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";

const packPath = path.resolve("src/data/mmt-curriculum/hardQuestionsPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));

test("hardQuestionsPack.json chứa đúng 45 câu hỏi mức Khó với phân bố chuẩn 5 chương", () => {
  assert.equal(pack.meta.totalQuestions, 45);
  assert.equal(pack.questions.length, 45);

  const keys = new Set(pack.questions.map((q) => q.external_key));
  assert.equal(keys.size, 45);

  const byChapterPrefix = {};
  for (const q of pack.questions) {
    assert.equal(q.difficulty, "hard", `Sai difficulty tại ${q.external_key}`);
    assert.equal(q.source_tier, "tier1", `Sai source_tier tại ${q.external_key}`);
    const prefix = q.chapter.slice(0, 8);
    byChapterPrefix[prefix] = (byChapterPrefix[prefix] || 0) + 1;
  }

  assert.deepEqual(byChapterPrefix, {
    "Chủ đề 1": 8,
    "Chủ đề 2": 8,
    "Chủ đề 3": 10,
    "Chủ đề 4": 10,
    "Chủ đề 5": 9
  });
});

test("Mỗi câu trong hardQuestionsPack.json có đủ 4 options, 1 answer hợp lệ, 4 option_hints và khớp MMT_CURRICULUM", () => {
  for (const q of pack.questions) {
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
