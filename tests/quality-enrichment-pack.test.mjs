import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";

const packPath = path.resolve("src/data/mmt-curriculum/qualityEnrichmentPack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));

test("qualityEnrichmentPack.json chứa đúng 50 câu (10 câu/chương; 20 Dễ, 20 TB, 10 Khó)", () => {
  assert.equal(pack.meta.totalQuestions, 50);
  assert.equal(pack.questions.length, 50);

  const keys = new Set(pack.questions.map((q) => q.external_key));
  assert.equal(keys.size, 50);

  const byDiff = { easy: 0, medium: 0, hard: 0 };
  const byChapterPrefix = {};

  for (const q of pack.questions) {
    assert.equal(q.source_tier, "tier1", `Sai source_tier tại ${q.external_key}`);
    assert.ok(q.difficulty in byDiff, `Độ khó lạ tại ${q.external_key}`);
    byDiff[q.difficulty]++;

    const prefix = q.chapter.slice(0, 8);
    byChapterPrefix[prefix] = (byChapterPrefix[prefix] || 0) + 1;
  }

  assert.deepEqual(byDiff, { easy: 20, medium: 20, hard: 10 });
  assert.deepEqual(byChapterPrefix, {
    "Chủ đề 1": 10,
    "Chủ đề 2": 10,
    "Chủ đề 3": 10,
    "Chủ đề 4": 10,
    "Chủ đề 5": 10
  });
});

test("Mỗi câu trong qualityEnrichmentPack.json đủ 4 options, 1 answer hợp lệ, 4 option_hints và khớp MMT_CURRICULUM", () => {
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
