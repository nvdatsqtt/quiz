/**
 * Module thuật toán Lộ trình Học Cuốn Chiếu Có Tính Kế Thừa (Sequential & Cumulative Learning Path).
 * Thiết kế thuần JavaScript (không phụ thuộc React/DOM) để kiểm thử tự động độc lập 100%.
 */

import { rankDueQuestions } from "./spacedRepetition.js";

const DIFFICULTY_RANK = { easy: 0, medium: 1, hard: 2 };
const TIER_RANK = { tier1: 0, tier2: 1, tier3: 2, tier4: 3 };
const QTYPE_RANK = {
  theory: 0,
  calculation: 1,
  packet_analysis: 2,
  scenario_cli: 3,
};

/**
 * Tra cứu chỉ số thống kê của một câu hỏi từ bản đồ thống kê người dùng.
 * @param {Object} q Bản ghi câu hỏi.
 * @param {Object} statsMap Bản đồ thống kê theo id hoặc question_text.
 * @returns {{countMeet: number, countCorrect: number}}
 */
export function getQuestionStat(q, statsMap) {
  if (!q || !statsMap) {
    return {
      countMeet: 0,
      countCorrect: 0,
      nextReviewAt: null,
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
    };
  }
  const st = statsMap[q.id] || statsMap[q.question] || null;
  return {
    countMeet: Number(st?.countMeet ?? st?.appears_count ?? 0),
    countCorrect: Number(st?.countCorrect ?? 0),
    nextReviewAt: st?.nextReviewAt || null,
    intervalDays: Number.isFinite(Number(st?.intervalDays)) ? Number(st.intervalDays) : 0,
    easeFactor: Number.isFinite(Number(st?.easeFactor)) ? Number(st.easeFactor) : 2.5,
    repetitions: Number.isFinite(Number(st?.repetitions)) ? Number(st.repetitions) : 0,
  };
}

/**
 * Tạo khóa lưu trạng thái "Đã đọc hiểu Lý thuyết" cho cặp (chương, chuyên đề).
 * @param {string} chapter Tên chương.
 * @param {string} topic Tên chuyên đề.
 * @returns {string}
 */
export function makeTopicReadKey(chapter, topic) {
  return `${String(chapter || "").trim()}|||${String(topic || "").trim()}`;
}

/**
 * Lọc danh sách câu hỏi theo toàn bộ bộ lọc Chương, Chuyên đề con, Tầng học liệu, Dạng bài và Độ khó.
 * @param {Array} rawQuestions Toàn bộ câu hỏi của môn học.
 * @param {Object} criteria Tập bộ lọc hiện tại.
 * @returns {Array} Danh sách câu hỏi khớp điều kiện.
 */
export function filterQuestionsByCriteria(
  rawQuestions,
  {
    selectedChapters = [],
    selectedTopics = [],
    sourceFilter = "all",
    qTypeFilter = "all",
    difficultyFilter = "all",
    roleFilter = "all",
  } = {}
) {
  if (!Array.isArray(rawQuestions)) return [];
  return rawQuestions.filter((q) => {
    const ch = (q.chapter || "").trim();
    const tp = (q.topic || "").trim();
    const tier = q.source_tier || "tier1";
    const qt = q.q_type || "theory";
    const diff = q.difficulty || "medium";
    const role = (q.question_role || "representative").trim().toLowerCase();

    if (roleFilter === "representative" && role === "variant") return false;
    if (roleFilter === "variant" && role !== "variant") return false;

    if (selectedChapters.length > 0 && !selectedChapters.includes(ch)) {
      return false;
    }
    if (selectedTopics.length > 0 && !selectedTopics.includes(tp)) {
      return false;
    }

    if (sourceFilter === "tier1" && tier !== "tier1") return false;
    if (sourceFilter === "tier1_2" && tier !== "tier1" && tier !== "tier2") return false;
    if (sourceFilter === "core" && tier === "tier4") return false;
    if (sourceFilter === "tier4" && tier !== "tier4") return false;
    if (sourceFilter === "tier2" && tier !== "tier2") return false;
    if (sourceFilter === "tier3" && tier !== "tier3") return false;

    if (qTypeFilter !== "all" && qt !== qTypeFilter) return false;
    if (difficultyFilter !== "all" && diff !== difficultyFilter) return false;

    return true;
  });
}

/**
 * Xây dựng bản đồ vị trí (stageOrder, topicOrder) từ giáo trình để sắp xếp câu hỏi theo mạch kế thừa.
 * @param {Array|null} curriculum Giáo trình lộ trình của môn học.
 * @returns {{stageMap: Map<string, number>, topicMap: Map<string, number>}}
 */
function buildOrderLookup(curriculum) {
  const stageMap = new Map();
  const topicMap = new Map();
  if (!Array.isArray(curriculum)) return { stageMap, topicMap };
  for (const st of curriculum) {
    stageMap.set(st.chapter, st.stage);
    (st.topics || []).forEach((t, idx) => {
      topicMap.set(makeTopicReadKey(st.chapter, t.topic), t.order ?? idx + 1);
    });
  }
  return { stageMap, topicMap };
}

/**
 * Sắp xếp danh sách câu hỏi theo thứ tự sư phạm cuốn chiếu:
 * Chặng (1→7) → Chuyên đề con trong chặng → Tầng nguồn (Lớp 1→4) → Độ khó (Dễ→Khó) → Dạng bài (Lý thuyết→Tính toán) → Ít gặp trước.
 * @param {Array} questions Danh sách câu hỏi đầu vào.
 * @param {Array|null} curriculum Giáo trình môn học.
 * @param {Object} questionStatsMap Bản đồ thống kê câu hỏi của học viên.
 * @returns {Array} Mảng câu hỏi mới đã sắp xếp.
 */
export function sortQuestionsProgressively(questions, curriculum, questionStatsMap = {}) {
  const { stageMap, topicMap } = buildOrderLookup(curriculum);
  return [...questions].sort((a, b) => {
    const stA = stageMap.get(a.chapter) ?? 99;
    const stB = stageMap.get(b.chapter) ?? 99;
    if (stA !== stB) return stA - stB;

    const tpA = topicMap.get(makeTopicReadKey(a.chapter, a.topic)) ?? 99;
    const tpB = topicMap.get(makeTopicReadKey(b.chapter, b.topic)) ?? 99;
    if (tpA !== tpB) return tpA - tpB;

    const trA = TIER_RANK[a.source_tier] ?? 1;
    const trB = TIER_RANK[b.source_tier] ?? 1;
    if (trA !== trB) return trA - trB;

    const dA = DIFFICULTY_RANK[a.difficulty] ?? 1;
    const dB = DIFFICULTY_RANK[b.difficulty] ?? 1;
    if (dA !== dB) return dA - dB;

    const qA = QTYPE_RANK[a.q_type] ?? 0;
    const qB = QTYPE_RANK[b.q_type] ?? 0;
    if (qA !== qB) return qA - qB;

    const mA = getQuestionStat(a, questionStatsMap).countMeet;
    const mB = getQuestionStat(b, questionStatsMap).countMeet;
    if (mA !== mB) return mA - mB;

    return String(a.external_key || a.id || "").localeCompare(String(b.external_key || b.id || ""));
  });
}

/**
 * Xáo trộn Fisher-Yates thuần không làm biến đổi mảng gốc.
 * @param {Array} list Mảng đầu vào.
 * @param {Function} rng Bộ sinh số ngẫu nhiên (mặc định Math.random).
 * @returns {Array}
 */
function shuffleList(list, rng = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Tổng hợp bộ câu hỏi cho một phiên học, hỗ trợ cả chế độ Tuần tự (progressive)
 * lẫn cơ chế Kế thừa cuốn chiếu (80% bài đang học + 20% ôn câu từ các chặng tiên quyết trước đó).
 * @param {Object} params Cấu hình phiên học.
 * @returns {Array} Danh sách câu hỏi đã chọn (có thể gắn cờ `_isCumulativeReview: true`).
 */
export function buildStudySessionQuestions({
  filteredPool = [],
  allQuestions = [],
  selectedChapters = [],
  practiceMode = "normal",
  orderMode = "progressive",
  cumulativeReview = false,
  selectedQuestionCount = 15,
  questionStatsMap = {},
  deepDiveMap = {},
  curriculum = null,
  rng = Math.random,
}) {
  if (!Array.isArray(filteredPool) || filteredPool.length === 0 || selectedQuestionCount <= 0) {
    return [];
  }

  // 1. Lọc tập nguồn chính theo chế độ ôn tập (normal / unseen / wrong / deep_dive / due_today)
  let primaryCandidates = filteredPool;
  if (practiceMode === "wrong") {
    primaryCandidates = filteredPool.filter(
      (q) => getQuestionStat(q, questionStatsMap).countCorrect < 0
    );
  } else if (practiceMode === "unseen") {
    primaryCandidates = filteredPool.filter(
      (q) => getQuestionStat(q, questionStatsMap).countMeet === 0
    );
  } else if (practiceMode === "deep_dive") {
    primaryCandidates = filteredPool.filter((q) => Boolean(deepDiveMap[q.id]));
  } else if (practiceMode === "due_today") {
    primaryCandidates = rankDueQuestions(filteredPool, questionStatsMap);
  }

  if (primaryCandidates.length === 0) return [];

  // 2. Xác định số lượng câu ôn kế thừa (20%) khi học từ Chặng 2 trở đi và bật cumulativeReview
  let reviewQuestions = [];
  const allowCumulative =
    Boolean(cumulativeReview) &&
    Array.isArray(curriculum) &&
    selectedChapters.length > 0 &&
    (practiceMode === "normal" || practiceMode === "unseen") &&
    selectedQuestionCount >= 5;

  if (allowCumulative) {
    const { stageMap } = buildOrderLookup(curriculum);
    const activeStages = selectedChapters
      .map((ch) => stageMap.get(ch))
      .filter((n) => typeof n === "number");
    const minActiveStage = activeStages.length > 0 ? Math.min(...activeStages) : 1;

    if (minActiveStage > 1) {
      const targetReviewCount = Math.max(
        1,
        Math.min(Math.round(selectedQuestionCount * 0.2), selectedQuestionCount - 1)
      );
      const primaryIdSet = new Set(primaryCandidates.map((q) => q.id));

      // Lấy các câu thuộc các chặng tiên quyết (< minActiveStage), ưu tiên câu sai -> lưng chừng -> tier1 đã gặp
      const priorPool = allQuestions.filter((q) => {
        const st = stageMap.get(q.chapter);
        if (typeof st !== "number" || st >= minActiveStage) return false;
        if (primaryIdSet.has(q.id)) return false;
        const stat = getQuestionStat(q, questionStatsMap);
        return stat.countMeet > 0 || q.source_tier === "tier1";
      });

      const rankedPrior = priorPool
        .map((q) => {
          const stat = getQuestionStat(q, questionStatsMap);
          // Điểm ưu tiên nhỏ hơn được chọn trước: câu sai (0) -> lưng chừng (1) -> đã gặp (2) -> tier1 chưa gặp (3)
          let bucket = 3;
          if (stat.countMeet > 0 && stat.countCorrect < 0) bucket = 0;
          else if (stat.countMeet > 0 && stat.countCorrect === 0) bucket = 1;
          else if (stat.countMeet > 0) bucket = 2;
          return { q, bucket, corr: stat.countCorrect, meet: stat.countMeet, r: rng() };
        })
        .sort((a, b) => a.bucket - b.bucket || a.corr - b.corr || a.meet - b.meet || a.r - b.r);

      reviewQuestions = rankedPrior
        .slice(0, targetReviewCount)
        .map((item) => ({ ...item.q, _isCumulativeReview: true }));
    }
  }

  // 3. Chọn phần câu hỏi chính (80% hoặc 100%)
  const primaryLimit = Math.min(
    Math.max(1, selectedQuestionCount - reviewQuestions.length),
    primaryCandidates.length
  );

  let chosenPrimary = [];
  if (practiceMode === "due_today") {
    // Giữ thứ tự ưu tiên quá hạn lâu nhất của rankDueQuestions, trừ khi chọn ngẫu nhiên
    const baseDue = orderMode === "random" ? shuffleList(primaryCandidates, rng) : primaryCandidates;
    chosenPrimary = baseDue.slice(0, primaryLimit);
  } else if (practiceMode === "wrong") {
    chosenPrimary = [...primaryCandidates]
      .map((q) => ({ q, corr: getQuestionStat(q, questionStatsMap).countCorrect, r: rng() }))
      .sort((a, b) => a.corr - b.corr || a.r - b.r)
      .slice(0, primaryLimit)
      .map((item) => item.q);
    if (orderMode === "progressive") {
      chosenPrimary = sortQuestionsProgressively(chosenPrimary, curriculum, questionStatsMap);
    }
  } else if (orderMode === "progressive") {
    // Sắp xếp toàn bộ ứng viên theo trình tự sư phạm, ưu tiên câu chưa gặp trước trong từng cấp
    const ordered = sortQuestionsProgressively(primaryCandidates, curriculum, questionStatsMap);
    chosenPrimary = ordered.slice(0, primaryLimit);
  } else {
    // Chế độ ngẫu nhiên vẫn ưu tiên câu ít gặp hơn để phủ đều ngân hàng
    chosenPrimary = primaryCandidates
      .map((q) => ({ q, meet: getQuestionStat(q, questionStatsMap).countMeet, r: rng() }))
      .sort((a, b) => a.meet - b.meet || a.r - b.r)
      .slice(0, primaryLimit)
      .map((item) => item.q);
  }

  // 4. Ghép câu chính và câu ôn kế thừa (đặt câu kế thừa ở đầu phiên để khởi động nhớ lại nền tảng)
  if (reviewQuestions.length === 0) return chosenPrimary;
  if (orderMode === "random") {
    return shuffleList([...chosenPrimary, ...reviewQuestions], rng);
  }
  return [...reviewQuestions, ...chosenPrimary];
}

/**
 * Xây dựng đề Thi thử cân bằng đều giữa các chương theo đúng cơ cấu đề thi chính thức của giảng viên
 * (mặc định 40 câu dàn đều cho 5 chương = 8 câu/chương, chỉ lấy nguồn đề cương chính thức tier1..tier3).
 * @param {Object} params Cấu hình bốc đề thi thử.
 * @returns {Array} Danh sách câu hỏi đã được chia đều theo chương và xáo trộn thứ tự.
 */
export function buildBalancedExamQuestions({
  rawQuestions = [],
  curriculum = [],
  selectedChapters = [],
  questionCount = 40,
  questionStatsMap = {},
  rng = Math.random,
}) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0 || questionCount <= 0) {
    return [];
  }

  // Chỉ sử dụng câu hỏi đại diện thuộc đề cương chính thức (loại bỏ lớp 4 mở rộng và không bốc trùng biến thể)
  const corePool = rawQuestions.filter(
    (q) =>
      (q.source_tier || "tier1") !== "tier4" &&
      String(q.question_role || "representative").toLowerCase() !== "variant"
  );
  const validChapters = Array.isArray(curriculum) ? curriculum.map((st) => st.chapter) : [];
  const targetChapters =
    Array.isArray(selectedChapters) && selectedChapters.length > 0
      ? selectedChapters.filter((ch) => validChapters.length === 0 || validChapters.includes(ch))
      : validChapters.length > 0
      ? validChapters
      : [...new Set(corePool.map((q) => (q.chapter || "").trim()).filter(Boolean))];

  if (targetChapters.length === 0) {
    return shuffleList(corePool, rng).slice(0, questionCount);
  }

  const totalTarget = Math.min(questionCount, corePool.filter((q) => targetChapters.includes(q.chapter)).length);
  if (totalTarget <= 0) return [];

  // Chia chỉ tiêu đều cho từng chương (phần dư phân ngẫu nhiên cho các chương khác nhau)
  const baseQuota = Math.floor(totalTarget / targetChapters.length);
  const remainder = totalTarget % targetChapters.length;
  const shuffledChapters = shuffleList(targetChapters, rng);
  const quotaMap = new Map();
  shuffledChapters.forEach((ch, idx) => {
    quotaMap.set(ch, baseQuota + (idx < remainder ? 1 : 0));
  });

  const chosen = [];
  const chosenIds = new Set();
  const leftoverByChapter = [];

  for (const ch of targetChapters) {
    const chQuestions = corePool.filter((q) => q.chapter === ch);
    // Ưu tiên câu ít gặp hơn trong từng chương nhưng vẫn xáo trộn trong cùng mức countMeet
    const ranked = chQuestions
      .map((q) => ({ q, meet: getQuestionStat(q, questionStatsMap).countMeet, r: rng() }))
      .sort((a, b) => a.meet - b.meet || a.r - b.r)
      .map((item) => item.q);

    const quota = quotaMap.get(ch) || 0;
    const picked = ranked.slice(0, quota);
    picked.forEach((q) => {
      chosen.push(q);
      chosenIds.add(q.id);
    });
    if (ranked.length > quota) {
      leftoverByChapter.push(...ranked.slice(quota));
    }
  }

  // Bù câu nếu bất kỳ chương nào không đủ số lượng theo quota
  if (chosen.length < totalTarget && leftoverByChapter.length > 0) {
    const fillRanked = shuffleList(
      leftoverByChapter.filter((q) => !chosenIds.has(q.id)),
      rng
    );
    for (const q of fillRanked) {
      if (chosen.length >= totalTarget) break;
      chosen.push(q);
      chosenIds.add(q.id);
    }
  }

  return shuffleList(chosen, rng);
}

/**
 * Tính toán tiến độ chi tiết của Lộ trình Học Cuốn Chiếu các Chương và Chuyên đề,
 * đồng thời trả về gợi ý bước học tiếp theo tối ưu nhất cho học viên.
 * @param {Object} params Dữ liệu câu hỏi, thống kê và bản đồ lý thuyết đã đọc.
 * @returns {{stages: Array, overallTheoryPct: number, overallMasteryPct: number, recommendedStep: Object|null}}
 */
export function computeRoadmapProgress({
  rawQuestions = [],
  questionStatsMap = {},
  readTopicsMap = {},
  curriculum = [],
}) {
  if (!Array.isArray(curriculum) || curriculum.length === 0) {
    return {
      stages: [],
      overallTheoryPct: 0,
      overallMasteryPct: 0,
      recommendedStep: null,
    };
  }

  let totalTopics = 0;
  let totalReadTopics = 0;
  let totalCoreQuestions = 0;
  let totalCoreMastered = 0;
  let firstUnmasteredStageFound = false;

  const stages = curriculum.map((stageMeta) => {
    const stageQuestions = rawQuestions.filter((q) => q.chapter === stageMeta.chapter);
    const coreQuestions = stageQuestions.filter(
      (q) => q.source_tier === "tier1" || q.source_tier === "tier2"
    );

    let coreSeen = 0;
    let coreMastered = 0;
    let weakCount = 0;
    for (const q of coreQuestions) {
      const st = getQuestionStat(q, questionStatsMap);
      if (st.countMeet > 0) coreSeen += 1;
      if (st.countMeet > 0 && st.countCorrect >= 1) coreMastered += 1;
      if (st.countMeet > 0 && st.countCorrect < 0) weakCount += 1;
    }

    const topicsProgress = (stageMeta.topics || []).map((t) => {
      totalTopics += 1;
      const readKey = makeTopicReadKey(stageMeta.chapter, t.topic);
      const isTheoryRead = Boolean(readTopicsMap[readKey]);
      if (isTheoryRead) totalReadTopics += 1;

      const tQs = stageQuestions.filter((q) => q.topic === t.topic);
      const tCore = tQs.filter((q) => q.source_tier === "tier1" || q.source_tier === "tier2");
      let tSeen = 0;
      let tMastered = 0;
      let tWeak = 0;
      for (const q of tCore) {
        const st = getQuestionStat(q, questionStatsMap);
        if (st.countMeet > 0) tSeen += 1;
        if (st.countMeet > 0 && st.countCorrect >= 1) tMastered += 1;
        if (st.countMeet > 0 && st.countCorrect < 0) tWeak += 1;
      }
      const coveragePct = tCore.length > 0 ? Math.round((tSeen / tCore.length) * 100) : 0;
      const masteryPct = tSeen > 0 ? Math.round((tMastered / tSeen) * 100) : 0;
      const isMastered = tCore.length > 0 && coveragePct >= 70 && masteryPct >= 75;

      return {
        ...t,
        readKey,
        isTheoryRead,
        totalQuestions: tQs.length,
        coreTotal: tCore.length,
        coreSeen: tSeen,
        coreMastered: tMastered,
        weakCount: tWeak,
        coveragePct,
        masteryPct,
        isMastered,
      };
    });

    totalCoreQuestions += coreQuestions.length;
    totalCoreMastered += coreMastered;

    const readCount = topicsProgress.filter((t) => t.isTheoryRead).length;
    const coveragePct =
      coreQuestions.length > 0 ? Math.round((coreSeen / coreQuestions.length) * 100) : 0;
    const masteryPct = coreSeen > 0 ? Math.round((coreMastered / coreSeen) * 100) : 0;
    const isStageMastered = coreQuestions.length > 0 && coveragePct >= 70 && masteryPct >= 75;

    let status = "upcoming";
    if (isStageMastered) {
      status = "mastered";
    } else if (!firstUnmasteredStageFound) {
      firstUnmasteredStageFound = true;
      status = coreSeen > 0 || readCount > 0 ? "in_progress" : "recommended_next";
    } else if (coreSeen > 0 || readCount > 0) {
      status = "in_progress";
    }

    return {
      ...stageMeta,
      totalQuestions: stageQuestions.length,
      coreTotal: coreQuestions.length,
      coreSeen,
      coreMastered,
      weakCount,
      coveragePct,
      masteryPct,
      theoryReadCount: readCount,
      theoryTotalCount: topicsProgress.length,
      status,
      topicsProgress,
    };
  });

  // Chọn chuyên đề ưu tiên tiếp theo nằm trong chặng đang khuyến nghị đầu tiên
  let recommendedStep = null;
  const targetStage =
    stages.find((s) => s.status === "recommended_next" || s.status === "in_progress") ||
    stages[0];

  if (targetStage) {
    const nextTopic =
      targetStage.topicsProgress.find((t) => !t.isMastered) || targetStage.topicsProgress[0];
    if (nextTopic) {
      recommendedStep = {
        stage: targetStage.stage,
        shortTitle: targetStage.shortTitle,
        chapter: targetStage.chapter,
        topic: nextTopic.topic,
        isTheoryRead: nextTopic.isTheoryRead,
        coreTotal: nextTopic.coreTotal,
        coreSeen: nextTopic.coreSeen,
        weakCount: nextTopic.weakCount,
        actionLabel: nextTopic.isTheoryRead
          ? "Bước 2: Luyện trắc nghiệm chuyên đề này"
          : "Bước 1: Đọc Lý thuyết & Công thức trước",
      };
    }
  }

  return {
    stages,
    overallTheoryPct: totalTopics > 0 ? Math.round((totalReadTopics / totalTopics) * 100) : 0,
    overallMasteryPct:
      totalCoreQuestions > 0 ? Math.round((totalCoreMastered / totalCoreQuestions) * 100) : 0,
    recommendedStep,
  };
}
