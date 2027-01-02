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
  buildHierarchicalBreakdown,
  buildStudySessionQuestions,
  computeRoadmapProgress,
  computeTopicRepCoverage,
  topicRound,
  filterQuestionsByCriteria,
  makeTopicReadKey,
  resolveQuickStartCumulativeReview,
  resolveSessionScopeAndNextStep,
  resolveTopicPracticeTargetCount,
  sortQuestionsProgressively,
} from "../src/lib/learningPath.js";
import { getQuestionGroupRootId, isVariantQuestion } from "../src/lib/questionGroupUtils.js";

test("MMT curriculum covers exact 5 chapters and 38 topics matching teacher outline with balanced KaTeX", () => {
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

  assert.equal(topicCount, 38);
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
  const stats = { a: { countMeet: 3, countCorrect: 3, mastered: true } };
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

test("buildBalancedExamQuestions bốc ngẫu nhiên đại diện hoặc biến thể mà không trùng nhóm kiến thức", () => {
  const bank = [];
  for (const st of MMT_CURRICULUM) {
    for (let i = 0; i < 10; i += 1) {
      const repId = `${st.slug}-rep-${i}`;
      bank.push({
        id: repId,
        chapter: st.chapter,
        topic: st.topics[0].topic,
        source_tier: "tier1",
        question_role: "representative",
        parent_question_id: null,
        difficulty: "medium",
        q_type: "theory",
      });
      bank.push({
        id: `${st.slug}-var-${i}`,
        chapter: st.chapter,
        topic: st.topics[0].topic,
        source_tier: "tier1",
        question_role: "variant",
        parent_question_id: repId,
        difficulty: "medium",
        q_type: "theory",
      });
    }
    bank.push({
      id: `${st.slug}-t4`,
      chapter: st.chapter,
      topic: st.topics[0].topic,
      source_tier: "tier4",
      question_role: "representative",
      difficulty: "hard",
      q_type: "theory",
    });
  }

  // Dùng bộ sinh số giả ngẫu nhiên tuần tự xác định để chắc chắn xuất hiện cả đại diện lẫn biến thể
  let seed = 1;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const exam = buildBalancedExamQuestions({
    rawQuestions: bank,
    curriculum: MMT_CURRICULUM,
    questionCount: 40,
    rng,
  });

  assert.equal(exam.length, 40);
  assert.equal(exam.some((q) => q.source_tier === "tier4"), false);
  const rootIds = exam.map((q) => getQuestionGroupRootId(q));
  assert.equal(new Set(rootIds).size, 40, "Không được trùng 2 câu cùng 1 nhóm kiến thức trong đề thi");
  assert.ok(exam.some((q) => !isVariantQuestion(q)), "Đề thi phải có thể bốc được câu đại diện");
  assert.ok(exam.some((q) => isVariantQuestion(q)), "Đề thi phải có thể bốc được câu biến thể");
  for (const st of MMT_CURRICULUM) {
    assert.equal(exam.filter((q) => q.chapter === st.chapter).length, 8);
  }
});

test("buildStudySessionQuestions: Ôn tập thông minh bốc ngẫu nhiên theo nhóm, Chưa gặp chỉ lấy câu đại diện", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const t1 = MMT_CURRICULUM[0].topics[0].topic;
  const pool = [];
  for (let i = 0; i < 6; i += 1) {
    const repId = `g-${i}`;
    pool.push({
      id: repId,
      chapter: ch1,
      topic: t1,
      source_tier: "tier1",
      question_role: "representative",
      difficulty: "easy",
      q_type: "theory",
    });
    pool.push({
      id: `g-${i}-v1`,
      chapter: ch1,
      topic: t1,
      source_tier: "tier1",
      question_role: "variant",
      parent_question_id: repId,
      difficulty: "easy",
      q_type: "theory",
    });
  }

  let toggle = 0;
  const altRng = () => {
    toggle = (toggle + 1) % 2;
    return toggle === 0 ? 0.1 : 0.9;
  };

  // Chế độ Ôn tập thông minh (normal + groupRandomVariant): tối đa 1 câu/nhóm, trộn đại diện & biến thể
  const smartSession = buildStudySessionQuestions({
    filteredPool: pool,
    allQuestions: pool,
    practiceMode: "normal",
    orderMode: "random",
    selectedQuestionCount: 6,
    groupRandomVariant: true,
    curriculum: MMT_CURRICULUM,
    rng: altRng,
  });
  assert.equal(smartSession.length, 6);
  assert.equal(new Set(smartSession.map((q) => getQuestionGroupRootId(q))).size, 6);
  assert.ok(smartSession.some((q) => isVariantQuestion(q)));
  assert.ok(smartSession.some((q) => !isVariantQuestion(q)));

  // Chế độ Chưa gặp (unseen + unseenRepresentativeOnly): CHỈ lấy câu đại diện
  const unseenSession = buildStudySessionQuestions({
    filteredPool: pool,
    allQuestions: pool,
    practiceMode: "unseen",
    orderMode: "progressive",
    selectedQuestionCount: 10,
    unseenRepresentativeOnly: true,
    curriculum: MMT_CURRICULUM,
    rng: altRng,
  });
  assert.equal(unseenSession.length, 6);
  assert.equal(unseenSession.every((q) => !isVariantQuestion(q)), true);
});

test("computeRoadmapProgress không để biến thể làm phình mẫu số coreTotal hoặc thay thế đại diện", () => {
  const ch1 = MMT_CURRICULUM[0].chapter;
  const t1 = MMT_CURRICULUM[0].topics[0].topic;
  const bank = [
    { id: "r1", chapter: ch1, topic: t1, source_tier: "tier1", question_role: "representative" },
    { id: "r1-v1", chapter: ch1, topic: t1, source_tier: "tier1", question_role: "variant", parent_question_id: "r1" },
    { id: "r2", chapter: ch1, topic: t1, source_tier: "tier1", question_role: "representative" },
  ];
  // Làm đúng biến thể chưa xác nhận đã vững đại diện
  const stats = {
    "r1-v1": { countMeet: 1, countCorrect: 1 },
  };
  const progress = computeRoadmapProgress({
    rawQuestions: bank,
    questionStatsMap: stats,
    curriculum: MMT_CURRICULUM,
  });
  const stage1 = progress.stages[0];
  assert.equal(stage1.coreTotal, 2);
  assert.equal(stage1.coreSeen, 0);
  assert.equal(stage1.coreMastered, 0);
  assert.equal(stage1.topicsProgress[0].coreTotal, 2);
  assert.equal(stage1.topicsProgress[0].coreSeen, 0);
  assert.equal(stage1.topicsProgress[0].coreMastered, 0);
});

test("resolveSessionScopeAndNextStep phân định rõ Ôn Chuyên đề / Ôn toàn Chương / Thi thử và tính đúng bước học lý thuyết tiếp theo", () => {
  const ch1 = MMT_CURRICULUM[0];
  const ch2 = MMT_CURRICULUM[1];
  const lastCh = MMT_CURRICULUM[MMT_CURRICULUM.length - 1];

  // 1. Ôn 1 chuyên đề giữa Chương 1 -> trỏ đúng chuyên đề kế tiếp trong cùng Chương 1
  const midTopicRes = resolveSessionScopeAndNextStep({
    curriculum: MMT_CURRICULUM,
    selectedChapters: [ch1.chapter],
    selectedTopics: [ch1.topics[0].topic],
    studyMode: "practice",
  });
  assert.equal(midTopicRes.scope.type, "topic");
  assert.equal(midTopicRes.scope.badgeLabel, "Ôn Chuyên đề");
  assert.equal(midTopicRes.scope.chapter, ch1.chapter);
  assert.equal(midTopicRes.scope.topic, ch1.topics[0].topic);
  assert.equal(midTopicRes.isCurriculumEnd, false);
  assert.ok(midTopicRes.nextTheoryStep);
  assert.equal(midTopicRes.nextTheoryStep.isNewChapter, false);
  assert.equal(midTopicRes.nextTheoryStep.buttonLabel, "Học lý thuyết chuyên đề tiếp theo");
  assert.equal(midTopicRes.nextTheoryStep.chapter, ch1.chapter);
  assert.equal(midTopicRes.nextTheoryStep.topic, ch1.topics[1].topic);

  // 2. Ôn chuyên đề cuối cùng của Chương 1 -> chuyển sang chuyên đề đầu tiên của Chương 2
  const ch1LastTopic = ch1.topics[ch1.topics.length - 1].topic;
  const endCh1Res = resolveSessionScopeAndNextStep({
    curriculum: MMT_CURRICULUM,
    selectedChapters: [ch1.chapter],
    selectedTopics: [ch1LastTopic],
    studyMode: "practice",
  });
  assert.equal(endCh1Res.scope.type, "topic");
  assert.equal(endCh1Res.isCurriculumEnd, false);
  assert.ok(endCh1Res.nextTheoryStep);
  assert.equal(endCh1Res.nextTheoryStep.isNewChapter, true);
  assert.equal(endCh1Res.nextTheoryStep.buttonLabel, "Học lý thuyết Chương tiếp theo");
  assert.equal(endCh1Res.nextTheoryStep.chapter, ch2.chapter);
  assert.equal(endCh1Res.nextTheoryStep.topic, ch2.topics[0].topic);

  // 3. Ôn chuyên đề cuối cùng của Chương cuối cùng -> báo hoàn tất lộ trình lý thuyết
  const veryLastTopic = lastCh.topics[lastCh.topics.length - 1].topic;
  const endAllRes = resolveSessionScopeAndNextStep({
    curriculum: MMT_CURRICULUM,
    selectedChapters: [lastCh.chapter],
    selectedTopics: [veryLastTopic],
    studyMode: "practice",
  });
  assert.equal(endAllRes.nextTheoryStep, null);
  assert.equal(endAllRes.isCurriculumEnd, true);

  // 4. Ôn toàn bộ Chương 1 -> gợi ý học lý thuyết Chương 2
  const wholeCh1Res = resolveSessionScopeAndNextStep({
    curriculum: MMT_CURRICULUM,
    selectedChapters: [ch1.chapter],
    selectedTopics: [],
    studyMode: "practice",
  });
  assert.equal(wholeCh1Res.scope.type, "chapter");
  assert.equal(wholeCh1Res.scope.badgeLabel, "Ôn toàn Chương");
  assert.ok(wholeCh1Res.nextTheoryStep);
  assert.equal(wholeCh1Res.nextTheoryStep.isNewChapter, true);
  assert.equal(wholeCh1Res.nextTheoryStep.chapter, ch2.chapter);
  assert.equal(wholeCh1Res.nextTheoryStep.topic, ch2.topics[0].topic);

  // 5. Thi thử -> gắn đúng nhãn Thi thử
  const examRes = resolveSessionScopeAndNextStep({
    curriculum: MMT_CURRICULUM,
    selectedChapters: [],
    selectedTopics: [],
    studyMode: "exam",
  });
  assert.equal(examRes.scope.type, "exam");
  assert.equal(examRes.scope.badgeLabel, "Thi thử");
});

test("buildHierarchicalBreakdown gom đúng 2 cấp Chương -> Chuyên đề và tách biệt câu ôn kế thừa", () => {
  const ch1 = MMT_CURRICULUM[0];
  const ch2 = MMT_CURRICULUM[1];
  const t1a = ch1.topics[0].topic;
  const t2a = ch2.topics[0].topic;
  const t2b = ch2.topics[1].topic;

  const sessionQuestions = [
    { id: "rev1", chapter: ch1.chapter, topic: t1a, options: [{id:"A-id",text:"A"}, {id:"A-x-id",text:"X"}], correct_option_id:"A-id",content_revision:1, _isCumulativeReview: true },
    { id: "q1", chapter: ch2.chapter, topic: t2a, options: [{id:"B-id",text:"B"}, {id:"B-x-id",text:"X"}], correct_option_id:"B-id",content_revision:1 },
    { id: "q2", chapter: ch2.chapter, topic: t2a, options: [{id:"C-id",text:"C"}, {id:"C-x-id",text:"X"}], correct_option_id:"C-id",content_revision:1 },
    { id: "q3", chapter: ch2.chapter, topic: t2b, options: [{id:"D-id",text:"D"}, {id:"D-x-id",text:"X"}], correct_option_id:"D-id",content_revision:1 },
  ];
  const progress = {
    0: { isAnswered: true, selectedOptionId:"A-id",questionRevision:1 },
    1: { isAnswered: true, selectedOptionId:"B-id",questionRevision:1 },
    2: { isAnswered: true, selectedOptionId:"C-x-id",questionRevision:1 },
    3: { isAnswered: false, selectedOptionId:null },
  };

  const breakdown = buildHierarchicalBreakdown(sessionQuestions, progress, MMT_CURRICULUM);
  assert.equal(breakdown.length, 2);

  // Chương chính (ch2) phải đứng trước chương chỉ có câu ôn kế thừa (ch1)
  assert.equal(breakdown[0].chapter, ch2.chapter);
  assert.equal(breakdown[0].isPrimaryChapter, true);
  assert.equal(breakdown[0].total, 3);
  assert.equal(breakdown[0].correct, 1);
  assert.equal(breakdown[0].wrong, 1);
  assert.equal(breakdown[0].unattempted, 1);
  assert.equal(breakdown[0].accuracy, 33);
  assert.equal(breakdown[0].topics.length, 2);
  assert.equal(breakdown[0].topics[0].topic, t2a);
  assert.equal(breakdown[0].topics[0].accuracy, 50);
  assert.equal(breakdown[0].topics[1].topic, t2b);
  assert.equal(breakdown[0].topics[1].accuracy, 0);

  assert.equal(breakdown[1].chapter, ch1.chapter);
  assert.equal(breakdown[1].isPrimaryChapter, false);
  assert.equal(breakdown[1].hasCumulativeReview, true);
  assert.equal(breakdown[1].correct, 1);
  assert.equal(breakdown[1].accuracy, 100);
});

test("resolveQuickStartCumulativeReview tắt pha câu Chương 1 khi luyện tập trung từng chuyên đề hoặc Học tập từng bước", () => {
  assert.equal(
    resolveQuickStartCumulativeReview({
      studyMode: "practice",
      isGuidedSession: true,
      selectedTopics: ["DNS"],
      cumulativeReview: true,
    }),
    false
  );
  assert.equal(
    resolveQuickStartCumulativeReview({
      studyMode: "practice",
      isGuidedSession: false,
      selectedTopics: ["DNS"],
      cumulativeReview: true,
    }),
    false
  );
  assert.equal(
    resolveQuickStartCumulativeReview({
      studyMode: "practice",
      isGuidedSession: false,
      selectedTopics: [],
      cumulativeReview: true,
    }),
    true
  );
  assert.equal(
    resolveQuickStartCumulativeReview({
      studyMode: "exam",
      isGuidedSession: false,
      selectedTopics: [],
      cumulativeReview: true,
    }),
    false
  );
  assert.equal(
    resolveQuickStartCumulativeReview({
      studyMode: "practice",
      isGuidedSession: true,
      selectedTopics: ["DNS"],
      cumulativeReview: false,
      explicitCumulativeReview: true,
    }),
    true
  );

  // Xác minh buildStudySessionQuestions cho chuyên đề DNS (Chương 2) trả về 100% câu DNS, không chèn câu Chương 1
  const ch1 = MMT_CURRICULUM[0].chapter;
  const ch2 = MMT_CURRICULUM[1].chapter;
  const ch1Qs = Array.from({ length: 6 }, (_, i) => ({
    id: `c1-${i}`,
    chapter: ch1,
    topic: "Giao thức và chuẩn hóa",
    source_tier: "tier1",
    difficulty: "easy",
    q_type: "theory",
  }));
  const dnsQs = Array.from({ length: 8 }, (_, i) => ({
    id: `dns-${i}`,
    chapter: ch2,
    topic: "DNS",
    source_tier: "tier1",
    difficulty: "easy",
    q_type: "theory",
  }));

  const shouldMix = resolveQuickStartCumulativeReview({
    studyMode: "practice",
    isGuidedSession: true,
    selectedTopics: ["DNS"],
    cumulativeReview: true,
  });
  const session = buildStudySessionQuestions({
    filteredPool: dnsQs,
    allQuestions: [...ch1Qs, ...dnsQs],
    selectedChapters: [ch2],
    selectedTopics: ["DNS"],
    practiceMode: "normal",
    orderMode: "progressive",
    cumulativeReview: shouldMix,
    selectedQuestionCount: 5,
    curriculum: MMT_CURRICULUM,
  });
  assert.equal(session.length, 5);
  assert.ok(session.every((q) => q.chapter === ch2 && q.topic === "DNS"));
});

test("computeTopicRepCoverage, resolveTopicPracticeTargetCount và preferUnseenGroups hoạt động chuẩn Phương án A", () => {
  const ch2 = MMT_CURRICULUM[1].chapter;
  // Tạo 28 nhóm (mỗi nhóm 1 câu đại diện + 1 biến thể cho 2 nhóm đầu)
  const reps = Array.from({ length: 28 }, (_, i) => ({
    id: `dns-rep-${i}`,
    chapter: ch2,
    topic: "DNS",
    question_role: "representative",
    parent_question_id: null,
    source_tier: "tier1",
    difficulty: "easy",
    q_type: "theory",
  }));
  const vars = [
    {
      id: "dns-var-0",
      chapter: ch2,
      topic: "DNS",
      question_role: "variant",
      parent_question_id: "dns-rep-0",
      source_tier: "tier1",
      difficulty: "easy",
      q_type: "theory",
    },
  ];
  const all = [...reps, ...vars];

  // Ban đầu chưa gặp nhóm nào
  const cov0 = computeTopicRepCoverage(all, ch2, "DNS", {});
  assert.deepEqual(cov0, { totalReps: 28, seenReps: 0, unseenReps: 28, totalAll: 29,
    progress:{total:28,seen:0,correct:0,minimum:23,groupsTotal:28,groupsSeen:0,variants:1,variantsSeen:0,mastered:0,provisional:0} });

  // Chế độ smart với 28 đại diện (> 25) -> lượt 1 lấy 20
  assert.equal(
    resolveTopicPracticeTargetCount({ totalReps: 28, unseenReps: 28, poolLength: 29, sizePref: "smart" }),
    20
  );
  // Chuyên đề <= 25 đại diện -> nạp 100%
  assert.equal(
    resolveTopicPracticeTargetCount({ totalReps: 23, unseenReps: 23, poolLength: 40, sizePref: "smart" }),
    23
  );
  // Tùy chọn "all" -> nạp trọn 28 đại diện
  assert.equal(
    resolveTopicPracticeTargetCount({ totalReps: 28, unseenReps: 28, poolLength: 29, sizePref: "all" }),
    28
  );
  // Tùy chọn số cụ thể
  assert.equal(
    resolveTopicPracticeTargetCount({ totalReps: 28, unseenReps: 28, poolLength: 29, sizePref: 15 }),
    15
  );

  // Lượt 1 bốc 20 nhóm không trùng nhau
  const round1 = buildStudySessionQuestions({
    filteredPool: all,
    allQuestions: all,
    selectedChapters: [ch2],
    selectedTopics: ["DNS"],
    practiceMode: "normal",
    orderMode: "progressive",
    cumulativeReview: false,
    selectedQuestionCount: 20,
    questionStatsMap: {},
    curriculum: MMT_CURRICULUM,
    groupRandomVariant: true,
    preferUnseenGroups: true,
    rng: () => 0,
  });
  assert.equal(round1.length, 20);

  // Giả lập đã làm xong lượt 1
  const statsAfterRound1 = {};
  for (const q of round1) {
    statsAfterRound1[q.id] = { countMeet: 1, countCorrect: 1 };
  }
  const cov1 = computeTopicRepCoverage(all, ch2, "DNS", statsAfterRound1);
  assert.equal(cov1.totalReps, 28);
  assert.equal(cov1.seenReps, 20);
  assert.equal(cov1.unseenReps, 8);

  // Chế độ smart lượt 2 tự đề xuất làm nốt đúng 8 câu đại diện chưa gặp còn lại
  assert.equal(
    resolveTopicPracticeTargetCount({ totalReps: cov1.totalReps, unseenReps: cov1.unseenReps, poolLength: 29, sizePref: "smart" }),
    8
  );

  const round2 = buildStudySessionQuestions({
    filteredPool: all,
    allQuestions: all,
    selectedChapters: [ch2],
    selectedTopics: ["DNS"],
    practiceMode: "normal",
    orderMode: "progressive",
    cumulativeReview: false,
    selectedQuestionCount: 8,
    questionStatsMap: statsAfterRound1,
    curriculum: MMT_CURRICULUM,
    groupRandomVariant: true,
    preferUnseenGroups: true,
    rng: () => 0,
  });
  assert.equal(round2.length, 8);
  const round1Ids = new Set(round1.map((q) => q.id));
  assert.ok(round2.every((q) => !round1Ids.has(q.id)));
});

test("resolveTopicPracticeTargetCount áp dụng 2 quy tắc mục tiêu giai đoạn khi truyền minimumCorrect", () => {
  // Quy tắc 1: chuyên đề 19 câu, đúng 15, mốc 80% = 16 (thiếu 1), còn 4 câu chưa đúng (<= 25) -> lấy đủ 4
  assert.equal(
    resolveTopicPracticeTargetCount({
      totalReps: 19,
      unseenReps: 4,
      poolLength: 4,
      sizePref: "smart",
      minimumCorrect: 16,
      correctReps: 15,
    }),
    4
  );

  // Quy tắc 2: chuyên đề 35 câu, đúng 0, mốc 80% = 28, còn 35 câu chưa đúng (> 25) -> lấy đủ 28 (80%)
  assert.equal(
    resolveTopicPracticeTargetCount({
      totalReps: 35,
      unseenReps: 35,
      poolLength: 35,
      sizePref: "smart",
      minimumCorrect: 28,
      correctReps: 0,
    }),
    28
  );

  // Quy tắc 2 (đã đúng một phần): chuyên đề 35 câu, đúng 6, mốc 80% = 28 (thiếu 22), còn 29 (> 25) -> lấy 22
  assert.equal(
    resolveTopicPracticeTargetCount({
      totalReps: 35,
      unseenReps: 29,
      poolLength: 29,
      sizePref: "smart",
      minimumCorrect: 28,
      correctReps: 6,
    }),
    22
  );

  // Biên chuyển tiếp: chuyên đề 35 câu, đúng 10, còn đúng 25 câu chưa đúng (<= 25) -> lấy đủ 25
  assert.equal(
    resolveTopicPracticeTargetCount({
      totalReps: 35,
      unseenReps: 25,
      poolLength: 25,
      sizePref: "smart",
      minimumCorrect: 28,
      correctReps: 10,
    }),
    25
  );
});
