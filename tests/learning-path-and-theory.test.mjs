import test from "node:test";
import assert from "node:assert/strict";
import {
  MMT_CURRICULUM,
  getCurriculumForSubject,
  getTopicTheory,
} from "../src/data/mmt-curriculum/index.js";
import {
  buildStudySessionQuestions,
  computeRoadmapProgress,
  filterQuestionsByCriteria,
  makeTopicReadKey,
  sortQuestionsProgressively,
} from "../src/lib/learningPath.js";

test("MMT curriculum covers all 7 chapters and 52 topics with complete theory & balanced KaTeX", () => {
  assert.equal(MMT_CURRICULUM.length, 7);
  assert.equal(getCurriculumForSubject("Mạng Máy tính"), MMT_CURRICULUM);
  assert.equal(getCurriculumForSubject("Kiểm tra chính trị 2026"), null);

  let topicCount = 0;
  for (const stage of MMT_CURRICULUM) {
    assert.ok(stage.chapterSummary.length > 20);
    assert.ok(stage.masterFormulaSheet.length > 20);
    assert.equal(stage.topics.length, stage.topicOrder.length);

    for (const t of stage.topics) {
      topicCount += 1;
      assert.ok(Array.isArray(t.corePrinciples) && t.corePrinciples.length >= 2, `Thiếu nguyên lý ở ${t.topic}`);
      assert.ok(typeof t.quickFormulas === "string" && t.quickFormulas.length > 15, `Thiếu công thức ở ${t.topic}`);
      assert.ok(Array.isArray(t.examTraps) && t.examTraps.length >= 1, `Thiếu bẫy thi ở ${t.topic}`);

      // Kiểm tra cân bằng dấu $ KaTeX trong nội dung lý thuyết
      const combined = [t.inheritsFrom, ...t.corePrinciples, t.quickFormulas, ...t.examTraps].join(" ");
      const inlineDollars = (combined.replace(/\$\$[\s\S]+?\$\$/g, "").match(/(?<!\\)\$/g) || []).length;
      assert.equal(inlineDollars % 2, 0, `Lệch cặp dấu $ KaTeX tại chuyên đề: ${t.topic}`);
    }
  }

  assert.equal(topicCount, 52);
  const sample = getTopicTheory(
    MMT_CURRICULUM,
    "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến",
    "CIDR, chia mạng con & VLSM"
  );
  assert.ok(sample && sample.stage.stage === 3);
});

test("filterQuestionsByCriteria supports 5-level sourceFilter, selectedTopics and difficultyFilter", () => {
  const bank = [
    { id: "1", chapter: "C1", topic: "T1", source_tier: "tier1", q_type: "theory", difficulty: "easy" },
    { id: "2", chapter: "C1", topic: "T1", source_tier: "tier2", q_type: "calculation", difficulty: "medium" },
    { id: "3", chapter: "C1", topic: "T2", source_tier: "tier3", q_type: "calculation", difficulty: "hard" },
    { id: "4", chapter: "C2", topic: "T3", source_tier: "tier4", q_type: "theory", difficulty: "medium" },
  ];

  assert.deepEqual(
    filterQuestionsByCriteria(bank, { sourceFilter: "tier1_2" }).map((q) => q.id),
    ["1", "2"]
  );
  assert.deepEqual(
    filterQuestionsByCriteria(bank, { sourceFilter: "core", difficultyFilter: "hard" }).map((q) => q.id),
    ["3"]
  );
  assert.deepEqual(
    filterQuestionsByCriteria(bank, { selectedTopics: ["T1"] }).map((q) => q.id),
    ["1", "2"]
  );
});

test("sortQuestionsProgressively orders by stage -> topic -> tier -> difficulty -> q_type", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const ch3 = MMT_CURRICULUM[2].chapter;
  const unsorted = [
    { id: "q4", chapter: ch3, topic: "CIDR, chia mạng con & VLSM", source_tier: "tier3", difficulty: "hard", q_type: "calculation" },
    { id: "q2", chapter: ch1, topic: "Giao thức và chuẩn hóa", source_tier: "tier1", difficulty: "medium", q_type: "theory" },
    { id: "q3", chapter: ch3, topic: "Địa chỉ IPv4 & phân lớp", source_tier: "tier1", difficulty: "easy", q_type: "theory" },
    { id: "q1", chapter: ch1, topic: "Giao thức và chuẩn hóa", source_tier: "tier1", difficulty: "easy", q_type: "theory" },
  ];

  const sorted = sortQuestionsProgressively(unsorted, MMT_CURRICULUM, {});
  assert.deepEqual(sorted.map((q) => q.id), ["q1", "q2", "q3", "q4"]);
});

test("buildStudySessionQuestions mixes ~20% cumulative prerequisite review when studying Stage >= 2", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const ch3 = MMT_CURRICULUM[2].chapter;
  const ch1Questions = Array.from({ length: 5 }, (_, i) => ({
    id: `c1-${i}`,
    chapter: ch1,
    topic: "Giao thức và chuẩn hóa",
    source_tier: "tier1",
    difficulty: "easy",
    q_type: "theory",
  }));
  const ch3Questions = Array.from({ length: 12 }, (_, i) => ({
    id: `c3-${i}`,
    chapter: ch3,
    topic: "CIDR, chia mạng con & VLSM",
    source_tier: "tier1",
    difficulty: i < 6 ? "easy" : "medium",
    q_type: "calculation",
  }));
  const allQuestions = [...ch1Questions, ...ch3Questions];
  const stats = {
    "c1-0": { countMeet: 2, countCorrect: -2 }, // câu yếu nhất ở Chặng 1 phải được ưu tiên kéo vào ôn kế thừa
    "c1-1": { countMeet: 1, countCorrect: 0 },
  };

  const session = buildStudySessionQuestions({
    filteredPool: ch3Questions,
    allQuestions,
    selectedChapters: [ch3],
    practiceMode: "normal",
    orderMode: "progressive",
    cumulativeReview: true,
    selectedQuestionCount: 10,
    questionStatsMap: stats,
    curriculum: MMT_CURRICULUM,
    rng: () => 0.5,
  });

  assert.equal(session.length, 10);
  const reviewItems = session.filter((q) => q._isCumulativeReview);
  assert.equal(reviewItems.length, 2);
  assert.equal(reviewItems[0].id, "c1-0");
});

test("computeRoadmapProgress tracks theory read & recommends next unmastered topic sequentially", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const t1 = MMT_CURRICULUM[0].topics[0].topic;
  const t2 = MMT_CURRICULUM[0].topics[1].topic;
  const sampleBank = [
    { id: "a", chapter: ch1, topic: t1, source_tier: "tier1", difficulty: "easy", q_type: "theory" },
    { id: "b", chapter: ch1, topic: t2, source_tier: "tier1", difficulty: "easy", q_type: "theory" },
  ];
  const stats = { a: { countMeet: 1, countCorrect: 1 } };
  const readMap = { [makeTopicReadKey(ch1, t1)]: true };

  const progress = computeRoadmapProgress({
    rawQuestions: sampleBank,
    questionStatsMap: stats,
    readTopicsMap: readMap,
    curriculum: MMT_CURRICULUM,
  });

  assert.equal(progress.stages.length, 7);
  assert.equal(progress.recommendedStep.chapter, ch1);
  assert.equal(progress.recommendedStep.topic, t2);
  assert.equal(progress.recommendedStep.isTheoryRead, false);
});
