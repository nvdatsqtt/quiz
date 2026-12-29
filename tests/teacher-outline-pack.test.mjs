import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MMT_CURRICULUM } from "../src/data/mmt-curriculum/index.js";

const packPath = path.resolve("src/data/mmt-curriculum/teacherOutlinePack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));

test("teacherOutlinePack.json chứa đúng 75 câu hỏi duy nhất khớp 5 chương đề cương giáo viên", () => {
  assert.equal(pack.meta.totalQuestions, 75);
  assert.equal(pack.questions.length, 75);

  const keys = new Set(pack.questions.map((q) => q.external_key));
  assert.equal(keys.size, 75);

  const byChapter = {};
  for (const q of pack.questions) {
    assert.ok(q.source_tier === "tier1" || q.source_tier === "tier2", `source_tier lạ tại ${q.external_key}`);
    const prefix = q.chapter.slice(0, 8);
    byChapter[prefix] = (byChapter[prefix] || 0) + 1;
  }

  assert.deepEqual(byChapter, {
    "Chủ đề 1": 16,
    "Chủ đề 2": 13,
    "Chủ đề 3": 17,
    "Chủ đề 4": 16,
    "Chủ đề 5": 13,
  });
});

test("Mỗi câu trong teacherOutlinePack.json đủ 4 options, 4 hints độc lập, cân bằng KaTeX và khớp chính xác 5 chương · 35 chuyên đề", () => {
  const validPairs = new Set();
  for (const st of MMT_CURRICULUM) {
    for (const t of st.topics) {
      validPairs.add(`${st.chapter}|||${t.topic}`);
    }
  }

  let uniquelyLongestAnswers = 0;

  for (const q of pack.questions) {
    assert.equal(Array.isArray(q.options), true);
    assert.equal(q.options.length, 4, `Không đủ 4 phương án tại ${q.external_key}`);
    assert.equal(new Set(q.options).size, 4, `Trùng phương án tại ${q.external_key}`);
    assert.ok(q.options.includes(q.answer), `Đáp án không nằm trong options tại ${q.external_key}`);

    assert.equal(Array.isArray(q.option_hints), true);
    assert.equal(q.option_hints.length, 4, `Không đủ 4 hints tại ${q.external_key}`);
    assert.equal(new Set(q.option_hints.map((h) => h.trim())).size, 4, `Trùng hint tại ${q.external_key}`);
    for (const h of q.option_hints) {
      assert.ok(String(h || "").trim().length >= 20, `Hint quá ngắn (<20 ký tự) tại ${q.external_key}`);
    }

    assert.ok(
      validPairs.has(`${q.chapter}|||${q.topic}`),
      `Cặp chapter/topic không tồn tại trực tiếp trong MMT_CURRICULUM tại ${q.external_key}: ${q.chapter} / ${q.topic}`
    );

    const combined = [q.question, ...q.options, ...q.option_hints].join(" ");
    const inlineDollars = (combined.replace(/\$\$[\s\S]+?\$\$/g, "").match(/(?<!\\)\$/g) || []).length;
    assert.equal(inlineDollars % 2, 0, `Lệch cặp dấu $ KaTeX tại ${q.external_key}`);

    const lengths = q.options.map((o) => o.length);
    const ansLen = q.answer.length;
    if (ansLen === Math.max(...lengths) && lengths.filter((l) => l === ansLen).length === 1) {
      uniquelyLongestAnswers += 1;
    }
  }

  assert.ok(
    uniquelyLongestAnswers / pack.questions.length < 0.75,
    `Tỉ lệ đáp án đúng dài nhất quá cao: ${uniquelyLongestAnswers}/${pack.questions.length}`
  );
});
