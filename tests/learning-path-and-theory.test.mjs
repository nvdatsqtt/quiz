import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  MMT_CURRICULUM,
  getCurriculumForSubject,
  getTopicTheory,
} from "../src/data/mmt-curriculum/index.js";
import {
  DIAGRAM_KEYS,
  DIAGRAM_KEY_SET,
} from "../src/data/mmt-curriculum/diagrams/diagramKeys.js";
import {
  buildBalancedExamQuestions,
  buildStudySessionQuestions,
  computeRoadmapProgress,
  filterQuestionsByCriteria,
  makeTopicReadKey,
  sortQuestionsProgressively,
} from "../src/lib/learningPath.js";

test("MMT curriculum covers exact 5 chapters and 35 topics matching teacher outline with balanced KaTeX", () => {
  assert.equal(MMT_CURRICULUM.length, 5);
  assert.equal(getCurriculumForSubject("Mạng Máy tính"), MMT_CURRICULUM);
  assert.equal(getCurriculumForSubject("Kiểm tra chính trị 2026"), null);

  let topicCount = 0;
  for (const stage of MMT_CURRICULUM) {
    assert.ok(stage.chapterSummary.length > 20);
    assert.ok(stage.masterFormulaSheet.length > 20);
    assert.equal(stage.topics.length, stage.topicOrder.length);

    for (const t of stage.topics) {
      topicCount += 1;
      assert.ok(typeof t.contextIntro === "string" && t.contextIntro.trim().length >= 80, `Thiếu mở đầu/đặt vấn đề ở ${t.topic}`);
      assert.ok(Array.isArray(t.corePrinciples) && t.corePrinciples.length >= 3, `Nguyên lý quá mỏng (<3) ở ${t.topic}`);
      assert.ok(typeof t.quickFormulas === "string" && t.quickFormulas.length > 15, `Thiếu công thức ở ${t.topic}`);
      assert.ok(Array.isArray(t.examTraps) && t.examTraps.length >= 2, `Bẫy thi quá mỏng (<2) ở ${t.topic}`);

      // Kiểm tra cân bằng dấu $ KaTeX trong nội dung lý thuyết (kể cả phần mở đầu)
      const combined = [t.inheritsFrom, t.contextIntro, ...t.corePrinciples, t.quickFormulas, ...t.examTraps].join(" ");
      const inlineDollars = (combined.replace(/\$\$[\s\S]+?\$\$/g, "").match(/(?<!\\)\$/g) || []).length;
      assert.equal(inlineDollars % 2, 0, `Lệch cặp dấu $ KaTeX tại chuyên đề: ${t.topic}`);

      // Kiểm tra bộ câu hỏi kiểm tra nhanh (quickChecks) bắt buộc cho mỗi chuyên đề
      assert.ok(Array.isArray(t.quickChecks) && t.quickChecks.length >= 2, `Thiếu quickChecks ở ${t.topic}`);
      for (const [qcIdx, qc] of t.quickChecks.entries()) {
        assert.ok(typeof qc.question === "string" && qc.question.trim().length > 10, `Câu hỏi quickCheck #${qcIdx + 1} rỗng ở ${t.topic}`);
        assert.ok(Array.isArray(qc.options) && qc.options.length === 4, `quickCheck #${qcIdx + 1} phải có đủ 4 phương án ở ${t.topic}`);
        assert.equal(new Set(qc.options).size, 4, `Trùng phương án quickCheck #${qcIdx + 1} ở ${t.topic}`);
        assert.ok(
          Number.isInteger(qc.answerIndex) && qc.answerIndex >= 0 && qc.answerIndex < qc.options.length,
          `answerIndex không hợp lệ ở quickCheck #${qcIdx + 1} của ${t.topic}`
        );
        assert.ok(typeof qc.explanation === "string" && qc.explanation.trim().length > 10, `Thiếu giải thích quickCheck #${qcIdx + 1} ở ${t.topic}`);

        const qcCombined = [qc.question, ...qc.options, qc.explanation].join(" ");
        const qcInlineDollars = (qcCombined.replace(/\$\$[\s\S]+?\$\$/g, "").match(/(?<!\\)\$/g) || []).length;
        assert.equal(qcInlineDollars % 2, 0, `Lệch cặp dấu $ KaTeX ở quickCheck #${qcIdx + 1} của ${t.topic}`);
      }
    }
  }

  assert.equal(topicCount, 35);
  const sample = getTopicTheory(
    MMT_CURRICULUM,
    "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến",
    "Bảo mật tầng mạng (IPsec)"
  );
  assert.ok(sample && sample.stage.stage === 4);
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

test("sortQuestionsProgressively orders by top-down stage (Ch1 -> App -> Trans -> Net -> Link) -> topic -> tier -> difficulty", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const chNet = MMT_CURRICULUM[3].chapter;
  const unsorted = [
    { id: "q4", chapter: chNet, topic: "CIDR, chia mạng con & VLSM", source_tier: "tier3", difficulty: "hard", q_type: "calculation" },
    { id: "q2", chapter: ch1, topic: "Giao thức và chuẩn hóa", source_tier: "tier1", difficulty: "medium", q_type: "theory" },
    { id: "q3", chapter: chNet, topic: "Địa chỉ IPv4 & phân lớp", source_tier: "tier1", difficulty: "easy", q_type: "theory" },
    { id: "q1", chapter: ch1, topic: "Giao thức và chuẩn hóa", source_tier: "tier1", difficulty: "easy", q_type: "theory" },
  ];

  const sorted = sortQuestionsProgressively(unsorted, MMT_CURRICULUM, {});
  assert.deepEqual(sorted.map((q) => q.id), ["q1", "q2", "q3", "q4"]);
});

test("buildStudySessionQuestions mixes ~20% cumulative prerequisite review when studying Stage >= 2", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const chNet = MMT_CURRICULUM[3].chapter;
  const ch1Questions = Array.from({ length: 5 }, (_, i) => ({
    id: `c1-${i}`,
    chapter: ch1,
    topic: "Giao thức và chuẩn hóa",
    source_tier: "tier1",
    difficulty: "easy",
    q_type: "theory",
  }));
  const chNetQuestions = Array.from({ length: 12 }, (_, i) => ({
    id: `c3-${i}`,
    chapter: chNet,
    topic: "CIDR, chia mạng con & VLSM",
    source_tier: "tier1",
    difficulty: i < 6 ? "easy" : "medium",
    q_type: "calculation",
  }));
  const allQuestions = [...ch1Questions, ...chNetQuestions];
  const stats = {
    "c1-0": { countMeet: 2, countCorrect: -2 }, // câu yếu nhất ở Chương 1 phải được ưu tiên kéo vào ôn kế thừa
    "c1-1": { countMeet: 1, countCorrect: 0 },
  };

  const session = buildStudySessionQuestions({
    filteredPool: chNetQuestions,
    allQuestions,
    selectedChapters: [chNet],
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

test("buildBalancedExamQuestions returns exact 40 questions evenly split (8 per chapter) excluding tier4", () => {
  const bank = [];
  for (const st of MMT_CURRICULUM) {
    for (let i = 0; i < 12; i += 1) {
      bank.push({
        id: `${st.slug}-${i}`,
        chapter: st.chapter,
        topic: st.topics[0].topic,
        source_tier: "tier1",
        difficulty: "medium",
        q_type: "theory",
      });
    }
    bank.push({
      id: `${st.slug}-t4`,
      chapter: st.chapter,
      topic: st.topics[0].topic,
      source_tier: "tier4",
      difficulty: "hard",
      q_type: "theory",
    });
  }

  const exam = buildBalancedExamQuestions({
    rawQuestions: bank,
    curriculum: MMT_CURRICULUM,
    questionCount: 40,
    rng: () => 0.37,
  });

  assert.equal(exam.length, 40);
  assert.equal(exam.some((q) => q.source_tier === "tier4"), false);
  for (const st of MMT_CURRICULUM) {
    const cnt = exam.filter((q) => q.chapter === st.chapter).length;
    assert.equal(cnt, 8, `Chương ${st.shortTitle} phải có đúng 8 câu (nhận ${cnt})`);
  }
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

  assert.equal(progress.stages.length, 5);
  assert.equal(progress.recommendedStep.chapter, ch1);
  assert.equal(progress.recommendedStep.topic, t2);
  assert.equal(progress.recommendedStep.isTheoryRead, false);
});

test("Toàn bộ diagramKey và đường dẫn hình .webp đang dùng trong 5 chương đều hợp lệ và tồn tại trên đĩa", () => {
  assert.equal(DIAGRAM_KEYS.length, 30, "Phải giữ đủ 30 định nghĩa SVG kỹ thuật");

  // Kiểm tra 30 khóa trong DIAGRAM_KEYS đều được khai báo trong các tệp diagrams/*.jsx
  const diagramsDir = path.resolve(process.cwd(), "src/data/mmt-curriculum/diagrams");
  const jsxSources = fs
    .readdirSync(diagramsDir)
    .filter((f) => f.endsWith(".jsx"))
    .map((f) => fs.readFileSync(path.join(diagramsDir, f), "utf8"))
    .join("\n");

  for (const key of DIAGRAM_KEYS) {
    const keyRegex = new RegExp(`\\b${key}\\s*:\\s*\\{`);
    assert.ok(keyRegex.test(jsxSources), `Không tìm thấy định nghĩa SVG cho khóa sơ đồ "${key}"`);
  }

  let topicsWithVisuals = 0;
  let totalImagesChecked = 0;

  for (const stage of MMT_CURRICULUM) {
    for (const t of stage.topics) {
      let hasVisual = false;
      if (t.diagramKey) {
        hasVisual = true;
        assert.ok(
          DIAGRAM_KEY_SET.has(t.diagramKey),
          `diagramKey "${t.diagramKey}" tại chuyên đề "${t.topic}" không có trong DIAGRAM_KEYS`
        );
      }
      if (Array.isArray(t.images) && t.images.length > 0) {
        hasVisual = true;
        for (const img of t.images) {
          assert.ok(typeof img.url === "string" && img.url.startsWith("/"), `URL ảnh không hợp lệ ở ${t.topic}`);
          const diskPath = path.resolve(process.cwd(), "public", img.url.replace(/^\//, ""));
          assert.ok(fs.existsSync(diskPath), `Không tìm thấy tệp ảnh trên đĩa: ${diskPath}`);
          totalImagesChecked += 1;
        }
      }
      if (hasVisual) topicsWithVisuals += 1;
    }
  }

  assert.ok(topicsWithVisuals >= 28, `Số chuyên đề có minh họa trực quan quá ít (${topicsWithVisuals})`);
  assert.ok(totalImagesChecked >= 9, `Chưa tận dụng đủ hình minh họa .webp (${totalImagesChecked})`);
});
