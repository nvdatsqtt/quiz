import { resolveQuizProgressCorrectness } from "./quizChoiceIdentity.js";
import { needsReview, resolveStageSmartTargetCount, topicScore, topicProgress, stageCandidates } from "./learningMastery.js";
/**
 * Module thuật toán Lộ trình Học Cuốn Chiếu Có Tính Kế Thừa (Sequential & Cumulative Learning Path).
 * Thiết kế thuần JavaScript (không phụ thuộc React/DOM) để kiểm thử tự động độc lập 100%.
 */

import { learningDay } from "./learningTime.js";
import { isQuestionDueToday, rankDueQuestions } from "./spacedRepetition.js";
import {
  getQuestionGroupRootId,
  indexQuestionGroups,
  isVariantQuestion,
} from "./questionGroupUtils.js";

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
 * Gom danh sách câu hỏi theo nhóm kiến thức (đại diện + các biến thể cùng `rootId`)
 * và bốc ngẫu nhiên đúng 1 câu đại diện hoặc 1 biến thể trong mỗi nhóm.
 * Giữ lại `anchor` (câu đại diện gốc nếu có) để thứ tự sư phạm ổn định theo vị trí gốc.
 * @param {Array} pool Tập câu hỏi đầu vào.
 * @param {Object} questionStatsMap Bản đồ thống kê câu hỏi.
 * @param {Function} rng Bộ sinh số ngẫu nhiên.
 * @returns {Array<{picked: Object, anchor: Object, groupMeet: number, rootId: string, groupAll: Array}>}
 */
function pickRandomRepresentativeOrVariantPerGroup(pool, questionStatsMap = {}, rng = Math.random) {
  const { groupsByRootId } = indexQuestionGroups(pool);
  const items = [];
  for (const [rootId, group] of groupsByRootId.entries()) {
    if (!group.all.length) continue;
    const pickIdx = Math.min(group.all.length - 1, Math.floor(rng() * group.all.length));
    const picked = group.all[pickIdx];
    const anchor = group.representative || group.all[0];
    const groupMeet = group.all.reduce(
      (sum, item) => sum + getQuestionStat(item, questionStatsMap).countMeet,
      0
    );
    items.push({ picked, anchor, groupMeet, rootId, groupAll: group.all });
  }
  return items;
}

/**
 * Sắp xếp danh sách mục nhóm theo thứ tự sư phạm của câu đại diện (`anchor`),
 * nhưng dùng tổng lượt gặp của cả nhóm (`groupMeet`) làm tiêu chí phụ để phủ đều.
 * @param {Array} groupItems Danh sách phần tử từ `pickRandomRepresentativeOrVariantPerGroup`.
 * @param {Array|null} curriculum Giáo trình lộ trình.
 * @returns {Array}
 */
function sortGroupItemsProgressively(groupItems, curriculum) {
  const { stageMap, topicMap } = buildOrderLookup(curriculum);
  return [...groupItems].sort((a, b) => {
    const stA = stageMap.get(a.anchor.chapter) ?? 99;
    const stB = stageMap.get(b.anchor.chapter) ?? 99;
    if (stA !== stB) return stA - stB;

    const tpA = topicMap.get(makeTopicReadKey(a.anchor.chapter, a.anchor.topic)) ?? 99;
    const tpB = topicMap.get(makeTopicReadKey(b.anchor.chapter, b.anchor.topic)) ?? 99;
    if (tpA !== tpB) return tpA - tpB;

    const trA = TIER_RANK[a.anchor.source_tier] ?? 1;
    const trB = TIER_RANK[b.anchor.source_tier] ?? 1;
    if (trA !== trB) return trA - trB;

    const dA = DIFFICULTY_RANK[a.anchor.difficulty] ?? 1;
    const dB = DIFFICULTY_RANK[b.anchor.difficulty] ?? 1;
    if (dA !== dB) return dA - dB;

    const qA = QTYPE_RANK[a.anchor.q_type] ?? 0;
    const qB = QTYPE_RANK[b.anchor.q_type] ?? 0;
    if (qA !== qB) return qA - qB;

    if (a.groupMeet !== b.groupMeet) return a.groupMeet - b.groupMeet;

    return String(a.anchor.external_key || a.anchor.id || "").localeCompare(
      String(b.anchor.external_key || b.anchor.id || "")
    );
  });
}

/**
 * Tổng hợp bộ câu hỏi cho một phiên học, hỗ trợ cả chế độ Tuần tự (progressive),
 * cơ chế bốc ngẫu nhiên câu đại diện/biến thể theo nhóm (`groupRandomVariant`),
 * giữ chế độ "Chưa gặp" chỉ lấy câu đại diện (`unseenRepresentativeOnly`),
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
  groupRandomVariant = false,
  unseenRepresentativeOnly = true,
  preferUnseenGroups = false,
  rng = Math.random,
}) {
  if (!Array.isArray(filteredPool) || filteredPool.length === 0 || selectedQuestionCount <= 0) {
    return [];
  }

  // 1. Lọc tập nguồn chính theo chế độ ôn tập (normal / unseen / wrong / deep_dive / due_today)
  let primaryCandidates = filteredPool;
  if (practiceMode === "wrong") {
    primaryCandidates = filteredPool.filter(
      (q) => needsReview(questionStatsMap[q.id] || questionStatsMap[q.question])
    );
  } else if (practiceMode === "unseen") {
    primaryCandidates = filteredPool.filter((q) => {
      if (unseenRepresentativeOnly && isVariantQuestion(q)) return false;
      return getQuestionStat(q, questionStatsMap).countMeet === 0;
    });
  } else if (practiceMode === "deep_dive") {
    primaryCandidates = filteredPool.filter((q) => Boolean(deepDiveMap[q.id]));
  } else if (practiceMode === "due_today") {
    primaryCandidates = rankDueQuestions(filteredPool, questionStatsMap);
  }

  if (primaryCandidates.length === 0) return [];

  const useGroupRandom = practiceMode === "normal" && Boolean(groupRandomVariant);
  const primaryGroupItems = useGroupRandom
    ? pickRandomRepresentativeOrVariantPerGroup(primaryCandidates, questionStatsMap, rng)
    : [];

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
      const primaryRootSet = new Set(primaryCandidates.map((q) => getQuestionGroupRootId(q)));

      // Lấy các câu thuộc các chặng tiên quyết (< minActiveStage), ưu tiên câu sai -> lưng chừng -> tier1 đã gặp
      const priorPool = allQuestions.filter((q) => {
        const st = stageMap.get(q.chapter);
        if (typeof st !== "number" || st >= minActiveStage) return false;
        if (primaryIdSet.has(q.id)) return false;
        if (practiceMode === "unseen" && unseenRepresentativeOnly && isVariantQuestion(q)) {
          return false;
        }
        if (useGroupRandom && primaryRootSet.has(getQuestionGroupRootId(q))) {
          return false;
        }
        const stat = getQuestionStat(q, questionStatsMap);
        return stat.countMeet > 0 || q.source_tier === "tier1";
      });

      if (useGroupRandom) {
        // Gom theo nhóm kiến thức để mỗi nhóm tiên quyết chỉ lấy 1 câu (ngẫu nhiên đại diện/biến thể)
        const priorGroups = pickRandomRepresentativeOrVariantPerGroup(
          priorPool,
          questionStatsMap,
          rng
        );
        const rankedPriorGroups = priorGroups
          .map((item) => {
            let bucket = 3;
            let corr = 0;
            for (const member of item.groupAll) {
              const stat = getQuestionStat(member, questionStatsMap);
              corr += stat.countCorrect;
              let mb = 3;
              if (stat.countMeet > 0 && stat.countCorrect < 0) mb = 0;
              else if (stat.countMeet > 0 && stat.countCorrect === 0) mb = 1;
              else if (stat.countMeet > 0) mb = 2;
              if (mb < bucket) bucket = mb;
            }
            return { q: item.picked, bucket, corr, meet: item.groupMeet, r: rng() };
          })
          .sort((a, b) => a.bucket - b.bucket || a.corr - b.corr || a.meet - b.meet || a.r - b.r);

        reviewQuestions = rankedPriorGroups
          .slice(0, targetReviewCount)
          .map((item) => ({ ...item.q, _isCumulativeReview: true }));
      } else {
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
  }

  // 3. Chọn phần câu hỏi chính (80% hoặc 100%)
  const candidatePoolSize = useGroupRandom ? primaryGroupItems.length : primaryCandidates.length;
  const primaryLimit = Math.min(
    Math.max(1, selectedQuestionCount - reviewQuestions.length),
    candidatePoolSize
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
  } else if (useGroupRandom) {
    if (orderMode === "progressive") {
      const sortedGroups = sortGroupItemsProgressively(primaryGroupItems, curriculum);
      // Khi ưu tiên phủ câu đại diện chưa gặp, đưa toàn bộ nhóm groupMeet === 0 lên trước
      const orderedGroups = preferUnseenGroups
        ? [
            ...sortedGroups.filter((item) => item.groupMeet === 0),
            ...sortedGroups.filter((item) => item.groupMeet > 0),
          ]
        : sortedGroups;
      chosenPrimary = orderedGroups.slice(0, primaryLimit).map((item) => item.picked);
    } else {
      chosenPrimary = primaryGroupItems
        .map((item) => ({ item, r: rng() }))
        .sort((a, b) => a.item.groupMeet - b.item.groupMeet || a.r - b.r)
        .slice(0, primaryLimit)
        .map(({ item }) => item.picked);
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
 * Quyết định có pha 20% câu ôn kế thừa từ chương trước khi khởi chạy nhanh một phiên học hay không.
 * Tắt pha ôn kế thừa khi: thi thử (`exam`), phiên học từng bước (`isGuidedSession`),
 * hoặc luyện tập trung theo chuyên đề cụ thể (`selectedTopics.length > 0`) để không mở nhầm câu Chương 1.
 *
 * @param {Object} params Cấu hình khởi chạy nhanh.
 * @returns {boolean}
 */
export function resolveQuickStartCumulativeReview({
  studyMode = "practice",
  isGuidedSession = false,
  selectedTopics = [],
  cumulativeReview = false,
  explicitCumulativeReview,
} = {}) {
  if (typeof explicitCumulativeReview === "boolean") {
    return explicitCumulativeReview;
  }
  if (studyMode === "exam") return false;
  if (Boolean(isGuidedSession)) return false;
  if (Array.isArray(selectedTopics) && selectedTopics.length > 0) return false;
  return Boolean(cumulativeReview);
}

/**
 * Thống kê độ phủ câu đại diện (nhóm kiến thức) của một chuyên đề cụ thể.
 * Một nhóm được xem là "đã phủ" khi có ít nhất 1 câu (đại diện hoặc biến thể) đạt `countMeet > 0`.
 *
 * @param {Array} questions Danh sách câu hỏi đã lọc theo lớp học liệu.
 * @param {string} chapter Tên chương (rỗng nếu chỉ lọc theo topic).
 * @param {string} topic Tên chuyên đề.
 * @param {Object} questionStatsMap Bản đồ thống kê câu hỏi của người học.
 * @returns {{ totalReps: number, seenReps: number, unseenReps: number, totalAll: number }}
 */
export function computeTopicRepCoverage(
  questions = [],
  chapter = "",
  topic = "",
  questionStatsMap = {}
) {
  if (!Array.isArray(questions) || questions.length === 0 || !topic) {
    return { totalReps: 0, seenReps: 0, unseenReps: 0, totalAll: 0 };
  }
  const chNorm = String(chapter || "").trim();
  const tpNorm = String(topic || "").trim();
  const scoped = questions.filter((q) => {
    if (!q) return false;
    if (String(q.topic || "").trim() !== tpNorm) return false;
    if (chNorm && String(q.chapter || "").trim() !== chNorm) return false;
    return true;
  });
  if (scoped.length === 0) {
    return { totalReps: 0, seenReps: 0, unseenReps: 0, totalAll: 0 };
  }

  const progress=topicProgress(topicEvidence(scoped,questionStatsMap));
  const {total:totalReps,seen:seenReps}=progress;

  return {
    totalReps,
    seenReps,
    unseenReps: Math.max(0, totalReps - seenReps),
    totalAll: scoped.length, progress,
  };
}

/**
 * Tính số câu mục tiêu thông minh cho phiên luyện tập chuyên đề theo Phương án A:
 * - `"all"`: lấy toàn bộ số câu đại diện.
 * - `15 | 20 | 30`: lấy đúng mức người dùng chọn (chặn trên bởi `baseTotal` và `poolLength`).
 * - `"smart"` (mặc định):
 *   - Nếu truyền `minimumCorrect` (mục tiêu giai đoạn): áp dụng 2 quy tắc qua `resolveStageSmartTargetCount`
 *     (`missing <= 25` lấy trọn `missing`; `missing > 25` lấy đúng `minimumCorrect - correctReps`).
 *   - Nếu không truyền `minimumCorrect`: giữ hành vi tương thích ngược (`<= 25` lấy 100%, `> 25` chia 20 câu/lượt).
 *
 * @param {Object} params
 * @returns {number}
 */
export function resolveTopicPracticeTargetCount({
  totalReps = 0,
  unseenReps = 0,
  poolLength = 0,
  sizePref = "smart",
  smartThreshold = 25,
  smartBatchSize = 20,
  minimumCorrect = null,
  correctReps = null,
} = {}) {
  const safePool = Math.max(0, Number(poolLength) || 0);
  if (safePool === 0) return 0;

  const baseTotal = Number(totalReps) > 0 ? Number(totalReps) : safePool;
  if (sizePref === "all") {
    return Math.min(baseTotal, safePool);
  }
  const numericPref = Number(sizePref);
  if (Number.isFinite(numericPref) && numericPref > 0 && sizePref !== "smart") {
    return Math.min(numericPref, baseTotal, safePool);
  }

  // Chế độ "smart" có mục tiêu giai đoạn (Guided Learning): bám sát ngưỡng 80%
  if (minimumCorrect !== null && Number.isFinite(Number(minimumCorrect))) {
    const missingCount = Math.max(0, Number(unseenReps) || safePool);
    const needToGoal = Math.max(0, Number(minimumCorrect) - Math.max(0, Number(correctReps) || 0));
    return Math.min(
      safePool,
      resolveStageSmartTargetCount({
        missingCount,
        needToGoal,
        smartThreshold,
        smartBatchSize,
      })
    );
  }

  // Chế độ "smart" mặc định (tương thích ngược khi không có mục tiêu giai đoạn)
  if (baseTotal <= smartThreshold) {
    return Math.min(baseTotal, safePool);
  }
  const safeUnseen = Math.max(0, Number(unseenReps) || 0);
  if (safeUnseen > 0 && safeUnseen <= smartThreshold) {
    return Math.min(safeUnseen, safePool);
  }
  return Math.min(smartBatchSize, baseTotal, safePool);
}

/**
 * Xây dựng đề Thi thử cân bằng đều giữa các chương theo đúng cơ cấu đề thi chính thức của giảng viên
 * (mặc định 40 câu dàn đều cho 5 chương = 8 câu/chương, chỉ lấy nguồn đề cương chính thức tier1..tier3).
 * Ở chế độ mặc định `roleFilter = "all"`, mỗi nhóm kiến thức chỉ xuất hiện tối đa 1 lần và sẽ bốc
 * ngẫu nhiên 1 câu trong `{câu đại diện, các biến thể}` của nhóm đó để chống học vẹt đáp án.
 * @param {Object} params Cấu hình bốc đề thi thử.
 * @returns {Array} Danh sách câu hỏi đã được chia đều theo chương và xáo trộn thứ tự.
 */
export function buildBalancedExamQuestions({
  rawQuestions = [],
  curriculum = [],
  selectedChapters = [],
  questionCount = 40,
  questionStatsMap = {},
  roleFilter = "all",
  rng = Math.random,
}) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0 || questionCount <= 0) {
    return [];
  }

  // Chỉ sử dụng câu thuộc đề cương chính thức (loại bỏ lớp 4 mở rộng); tôn trọng roleFilter nếu truyền tường minh
  const corePool = rawQuestions.filter((q) => {
    if ((q.source_tier || "tier1") === "tier4") return false;
    const isVar = isVariantQuestion(q);
    if (roleFilter === "representative" && isVar) return false;
    if (roleFilter === "variant" && !isVar) return false;
    return true;
  });

  const validChapters = Array.isArray(curriculum) ? curriculum.map((st) => st.chapter) : [];
  const targetChapters =
    Array.isArray(selectedChapters) && selectedChapters.length > 0
      ? selectedChapters.filter((ch) => validChapters.length === 0 || validChapters.includes(ch))
      : validChapters.length > 0
      ? validChapters
      : [...new Set(corePool.map((q) => (q.chapter || "").trim()).filter(Boolean))];

  if (targetChapters.length === 0) {
    const grouped = pickRandomRepresentativeOrVariantPerGroup(corePool, questionStatsMap, rng);
    return shuffleList(grouped.map((g) => g.picked), rng).slice(0, questionCount);
  }

  const chapterGroupMap = new Map();
  let totalUniqueGroups = 0;
  for (const ch of targetChapters) {
    const chQuestions = corePool.filter((q) => q.chapter === ch);
    const groups = pickRandomRepresentativeOrVariantPerGroup(chQuestions, questionStatsMap, rng);
    chapterGroupMap.set(ch, groups);
    totalUniqueGroups += groups.length;
  }

  const totalTarget = Math.min(questionCount, totalUniqueGroups);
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
  const chosenRootIds = new Set();
  const leftoverByChapter = [];

  for (const ch of targetChapters) {
    const chGroups = chapterGroupMap.get(ch) || [];
    // Ưu tiên nhóm ít gặp hơn trong từng chương nhưng vẫn xáo trộn trong cùng mức groupMeet
    const ranked = chGroups
      .map((item) => ({ item, r: rng() }))
      .sort((a, b) => a.item.groupMeet - b.item.groupMeet || a.r - b.r)
      .map(({ item }) => item);

    const quota = quotaMap.get(ch) || 0;
    const picked = ranked.slice(0, quota);
    picked.forEach((item) => {
      if (chosenRootIds.has(item.rootId)) return;
      chosen.push(item.picked);
      chosenRootIds.add(item.rootId);
    });
    if (ranked.length > quota) {
      leftoverByChapter.push(...ranked.slice(quota));
    }
  }

  // Bù câu nếu bất kỳ chương nào không đủ số lượng nhóm theo quota (vẫn bảo đảm không trùng nhóm)
  if (chosen.length < totalTarget && leftoverByChapter.length > 0) {
    const fillRanked = shuffleList(
      leftoverByChapter.filter((item) => !chosenRootIds.has(item.rootId)),
      rng
    );
    for (const item of fillRanked) {
      if (chosen.length >= totalTarget) break;
      if (chosenRootIds.has(item.rootId)) continue;
      chosen.push(item.picked);
      chosenRootIds.add(item.rootId);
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

  // Biến thể không thay thế bằng chứng đã làm hoặc nắm vững câu đại diện.
  const computeGroupProgressCounts = (repList) => {
    let seen = 0;
    let mastered = 0;
    let weak = 0;
    for (const rep of repList) {
      const stat = questionStatsMap[rep.id] || questionStatsMap[rep.question];
      if (!stat) continue;
      if (stat.answered ?? (stat.countMeet > 0)) seen++;
      if (stat.mastered) mastered++;
      if (needsReview(stat)) weak++;
    }
    return { seen, mastered, weak };
  };

  const stages = curriculum.map((stageMeta) => {
    const stageQuestions = rawQuestions.filter((q) => q.chapter === stageMeta.chapter);
    const coreQuestions = stageQuestions.filter(
      (q) =>
        !isVariantQuestion(q) &&
        (q.source_tier === "tier1" || q.source_tier === "tier2")
    );

    const {
      seen: coreSeen,
      mastered: coreMastered,
      weak: weakCount,
    } = computeGroupProgressCounts(coreQuestions);

    const topicsProgress = (stageMeta.topics || []).map((t) => {
      totalTopics += 1;
      const readKey = makeTopicReadKey(stageMeta.chapter, t.topic);
      const isTheoryRead = Boolean(readTopicsMap[readKey]);
      if (isTheoryRead) totalReadTopics += 1;

      const tQs = stageQuestions.filter((q) => q.topic === t.topic);
      const tCore = tQs.filter(
        (q) =>
          !isVariantQuestion(q) &&
          (q.source_tier === "tier1" || q.source_tier === "tier2")
      );
      const {
        seen: tSeen,
        mastered: tMastered,
        weak: tWeak,
      } = computeGroupProgressCounts(tCore);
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

/**
 * Xác định phạm vi phiên làm bài hiện tại (Chuyên đề / Toàn Chương / Thi thử / Tổng hợp)
 * và tính toán bước học lý thuyết kế tiếp theo đúng thứ tự Chương ⊃ Chuyên đề trong giáo trình.
 * @param {Object} params Ngữ cảnh phiên học vừa hoàn thành.
 * @returns {{scope: Object, nextTheoryStep: Object|null, isCurriculumEnd: boolean}}
 */
export function resolveSessionScopeAndNextStep({
  curriculum = null,
  selectedChapters = [],
  selectedTopics = [],
  studyMode = "practice",
  practiceMode = "normal",
  questions = [],
} = {}) {
  const chapters = Array.isArray(selectedChapters)
    ? selectedChapters.map((c) => String(c || "").trim()).filter(Boolean)
    : [];
  const topics = Array.isArray(selectedTopics)
    ? selectedTopics.map((t) => String(t || "").trim()).filter(Boolean)
    : [];

  const flatTopics = [];
  if (Array.isArray(curriculum)) {
    curriculum.forEach((st, stageIndex) => {
      const chTopics = Array.isArray(st.topics) ? st.topics : [];
      chTopics.forEach((t, topicIndex) => {
        flatTopics.push({
          stage: st.stage,
          shortTitle: st.shortTitle || st.chapter,
          chapter: st.chapter,
          topic: t.topic,
          topicOrder: t.order ?? topicIndex + 1,
          chapterTopicCount: chTopics.length,
          stageIndex,
          topicIndex,
        });
      });
    });
  }

  let scope = null;
  let nextTheoryStep = null;
  let isCurriculumEnd = false;

  if (studyMode === "exam") {
    scope = {
      type: "exam",
      badgeLabel: "Thi thử",
      unitLabel: "bài thi này",
      chapter: chapters.length === 1 ? chapters[0] : "",
      topic: "",
      title: "Thi thử tổng hợp",
      subtitle: chapters.length === 1 ? chapters[0] : "Toàn bộ đề cương",
      practiceMode,
    };
  } else if (topics.length === 1) {
    const topicName = topics[0];
    const matchedFlat =
      (chapters.length === 1
        ? flatTopics.find((item) => item.chapter === chapters[0] && item.topic === topicName)
        : null) ||
      flatTopics.find((item) => item.topic === topicName) ||
      null;
    const chapterName =
      chapters[0] ||
      matchedFlat?.chapter ||
      questions.find((q) => !q?._isCumulativeReview && (q?.topic || "").trim() === topicName)?.chapter ||
      questions[0]?.chapter ||
      "";

    scope = {
      type: "topic",
      badgeLabel: "Ôn Chuyên đề",
      unitLabel: "chuyên đề này",
      chapter: chapterName,
      shortTitle: matchedFlat?.shortTitle || "",
      stage: matchedFlat?.stage ?? null,
      topic: topicName,
      topicOrder: matchedFlat?.topicOrder ?? null,
      chapterTopicCount: matchedFlat?.chapterTopicCount ?? null,
      title: topicName,
      subtitle: matchedFlat
        ? `${matchedFlat.shortTitle} · Chuyên đề ${matchedFlat.topicOrder}/${matchedFlat.chapterTopicCount}`
        : chapterName,
      practiceMode,
    };
  } else if (topics.length > 1) {
    scope = {
      type: "topics_multi",
      badgeLabel: "Ôn nhiều Chuyên đề",
      unitLabel: "các chuyên đề này",
      chapter: chapters.length === 1 ? chapters[0] : "",
      topics,
      title: `${topics.length} chuyên đề đã chọn`,
      subtitle: chapters.length === 1 ? chapters[0] : `Thuộc ${chapters.length || "nhiều"} chương`,
      practiceMode,
    };
  } else if (chapters.length === 1) {
    const chapterName = chapters[0];
    const matchedStage = Array.isArray(curriculum)
      ? curriculum.find((st) => st.chapter === chapterName) || null
      : null;
    scope = {
      type: "chapter",
      badgeLabel: "Ôn toàn Chương",
      unitLabel: "chương này",
      chapter: chapterName,
      shortTitle: matchedStage?.shortTitle || "",
      stage: matchedStage?.stage ?? null,
      chapterTopicCount: matchedStage?.topics?.length ?? null,
      topic: "",
      title: chapterName,
      subtitle: matchedStage
        ? `${matchedStage.shortTitle} · Toàn bộ ${matchedStage.topics?.length || 0} chuyên đề`
        : "Toàn bộ chuyên đề trong chương",
      practiceMode,
    };
  } else if (chapters.length > 1) {
    scope = {
      type: "chapters_multi",
      badgeLabel: "Ôn nhiều Chương",
      unitLabel: "các chương này",
      chapters,
      title: `${chapters.length} chương đã chọn`,
      subtitle: chapters.join(" · "),
      practiceMode,
    };
  } else {
    scope = {
      type: "all",
      badgeLabel: "Ôn tổng hợp toàn môn",
      unitLabel: "lượt ôn tập này",
      title: "Tổng hợp toàn môn",
      subtitle: "Tất cả chương và chuyên đề",
      practiceMode,
    };
  }

  // Tính toán bước học lý thuyết tiếp theo khi phiên vừa ôn là 1 Chuyên đề hoặc toàn bộ 1 Chương
  if (flatTopics.length > 0) {
    if (scope.type === "topic") {
      const idx = flatTopics.findIndex(
        (item) =>
          (scope.chapter ? item.chapter === scope.chapter : true) &&
          item.topic === scope.topic
      );
      const resolvedIdx =
        idx >= 0 ? idx : flatTopics.findIndex((item) => item.topic === scope.topic);

      if (resolvedIdx >= 0 && resolvedIdx < flatTopics.length - 1) {
        const currItem = flatTopics[resolvedIdx];
        const nextItem = flatTopics[resolvedIdx + 1];
        const isNewChapter = nextItem.chapter !== currItem.chapter;
        nextTheoryStep = {
          kind: isNewChapter ? "next_chapter_first_topic" : "next_topic_in_chapter",
          isNewChapter,
          buttonLabel: isNewChapter
            ? "Học lý thuyết Chương tiếp theo"
            : "Học lý thuyết chuyên đề tiếp theo",
          chapter: nextItem.chapter,
          shortTitle: nextItem.shortTitle,
          stage: nextItem.stage,
          topic: nextItem.topic,
          topicOrder: nextItem.topicOrder,
          chapterTopicCount: nextItem.chapterTopicCount,
        };
      } else if (resolvedIdx === flatTopics.length - 1) {
        isCurriculumEnd = true;
      }
    } else if (scope.type === "chapter" && Array.isArray(curriculum)) {
      const stageIdx = curriculum.findIndex((st) => st.chapter === scope.chapter);
      if (stageIdx >= 0 && stageIdx < curriculum.length - 1) {
        const nextStage = curriculum[stageIdx + 1];
        const firstTopic = nextStage.topics?.[0] || null;
        nextTheoryStep = {
          kind: "next_chapter_first_topic",
          isNewChapter: true,
          buttonLabel: "Học lý thuyết Chương tiếp theo",
          chapter: nextStage.chapter,
          shortTitle: nextStage.shortTitle || nextStage.chapter,
          stage: nextStage.stage,
          topic: firstTopic?.topic || "",
          topicOrder: firstTopic?.order ?? 1,
          chapterTopicCount: nextStage.topics?.length || 0,
        };
      } else if (stageIdx === curriculum.length - 1) {
        isCurriculumEnd = true;
      }
    }
  }

  return { scope, nextTheoryStep, isCurriculumEnd };
}

/**
 * Tổng hợp kết quả phân cấp 2 tầng Chương ⊃ Chuyên đề từ danh sách câu hỏi và tiến độ trả lời.
 * Tự động phân biệt Chương chính của phiên học với Chương chỉ chứa câu ôn kế thừa (`_isCumulativeReview`).
 * @param {Array} questions Danh sách câu hỏi trong phiên vừa kết thúc.
 * @param {Object} quizProgress Bản đồ trạng thái trả lời theo chỉ số câu hỏi.
 * @param {Array|null} curriculum Giáo trình lộ trình để sắp xếp đúng thứ tự sư phạm.
 * @returns {Array<Object>} Danh sách thống kê theo từng Chương, kèm mảng `topics` bên trong.
 */
export function buildHierarchicalBreakdown(questions = [], quizProgress = {}, curriculum = null) {
  if (!Array.isArray(questions) || questions.length === 0) return [];

  const stageInfoMap = new Map();
  const topicOrderMap = new Map();
  if (Array.isArray(curriculum)) {
    curriculum.forEach((st) => {
      stageInfoMap.set(st.chapter, {
        stage: st.stage,
        shortTitle: st.shortTitle || st.chapter,
      });
      (st.topics || []).forEach((t, idx) => {
        topicOrderMap.set(makeTopicReadKey(st.chapter, t.topic), t.order ?? idx + 1);
      });
    });
  }

  const chapterMap = new Map();

  questions.forEach((q, idx) => {
    const ch = (q?.chapter || "").trim() || "Chương chung";
    const tp = (q?.topic || "").trim() || "Chuyên đề chung";
    const isCumulative = Boolean(q?._isCumulativeReview);

    if (!chapterMap.has(ch)) {
      const meta = stageInfoMap.get(ch);
      chapterMap.set(ch, {
        chapter: ch,
        shortTitle: meta?.shortTitle || "",
        stage: meta?.stage ?? 99,
        total: 0,
        correct: 0,
        wrong: 0,
        unattempted: 0,
        unresolved: 0,
        hasCumulativeReview: false,
        primaryCount: 0,
        topicsMap: new Map(),
      });
    }

    const chEntry = chapterMap.get(ch);
    chEntry.total += 1;
    if (isCumulative) chEntry.hasCumulativeReview = true;
    else chEntry.primaryCount += 1;

    if (!chEntry.topicsMap.has(tp)) {
      chEntry.topicsMap.set(tp, {
        topic: tp,
        topicOrder: topicOrderMap.get(makeTopicReadKey(ch, tp)) ?? 99,
        total: 0,
        correct: 0,
        wrong: 0,
        unattempted: 0,
        unresolved: 0,
        hasCumulativeReview: false,
        primaryCount: 0,
      });
    }

    const tpEntry = chEntry.topicsMap.get(tp);
    tpEntry.total += 1;
    if (isCumulative) tpEntry.hasCumulativeReview = true;
    else tpEntry.primaryCount += 1;

    const p = quizProgress?.[idx];
    if (p && p.isAnswered) {
      const result = resolveQuizProgressCorrectness(q, p);
      if (result === true) {
        chEntry.correct += 1;
        tpEntry.correct += 1;
      } else if (result === false) {
        chEntry.wrong += 1;
        tpEntry.wrong += 1;
      } else {
        chEntry.unresolved += 1;
        tpEntry.unresolved += 1;
      }
    } else {
      chEntry.unattempted += 1;
      tpEntry.unattempted += 1;
    }
  });

  return Array.from(chapterMap.values())
    .map((chEntry) => {
      const topics = Array.from(chEntry.topicsMap.values())
        .map((tp) => ({
          topic: tp.topic,
          topicOrder: tp.topicOrder,
          total: tp.total,
          correct: tp.correct,
          wrong: tp.wrong,
          unattempted: tp.unattempted,
          unresolved: tp.unresolved,
          accuracy: tp.total > tp.unresolved ? Math.round((tp.correct / (tp.total - tp.unresolved)) * 100) : 0,
          hasCumulativeReview: tp.hasCumulativeReview,
          primaryCount: tp.primaryCount,
        }))
        .sort(
          (a, b) =>
            a.topicOrder - b.topicOrder ||
            a.accuracy - b.accuracy ||
            a.topic.localeCompare(b.topic, "vi")
        );

      return {
        chapter: chEntry.chapter,
        shortTitle: chEntry.shortTitle,
        stage: chEntry.stage,
        total: chEntry.total,
        correct: chEntry.correct,
        wrong: chEntry.wrong,
        unattempted: chEntry.unattempted,
        unresolved: chEntry.unresolved,
        accuracy: chEntry.total > chEntry.unresolved ? Math.round((chEntry.correct / (chEntry.total - chEntry.unresolved)) * 100) : 0,
        hasCumulativeReview: chEntry.hasCumulativeReview,
        isPrimaryChapter: chEntry.primaryCount > 0,
        topics,
      };
    })
    .sort((a, b) => {
      if (a.isPrimaryChapter !== b.isPrimaryChapter) {
        return a.isPrimaryChapter ? -1 : 1;
      }
      if (a.stage !== b.stage) return a.stage - b.stage;
      if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
      return a.chapter.localeCompare(b.chapter, "vi");
    });
}

/**
 * Tạo khóa lưu trạng thái "Đã hoàn thành 1 phiên luyện tập chuyên đề" trong `readTopicsMap`
 * (mở rộng additive trên cột `read_topics_json` sẵn có, không thay đổi schema DB).
 * @param {string} chapter Tên chương.
 * @param {string} topic Tên chuyên đề.
 * @returns {string}
 */
export function makeTopicPracticedKey(chapter, topic) {
  return `__practiced__|||${makeTopicReadKey(chapter, topic)}`;
}

/**
 * Tính toán lộ trình Học tập tuyến tính từng bước (Guided Learning):
 * - Mỗi chuyên đề gồm 3 bước: Đọc lý thuyết -> Qua 100% Kiểm tra nhanh -> Hoàn thành 1 phiên luyện tập chuyên đề.
 * - Các chuyên đề đã hoàn thành và chuyên đề hiện tại đều mở khóa (cho phép học lại/luyện lại cũ tự do).
 * - Các chuyên đề đứng sau chuyên đề hiện tại bị khóa cho tới khi hoàn thành chuyên đề trước.
 * @param {Object} params Dữ liệu giáo trình, câu hỏi và tiến độ học viên.
 * @returns {{
 *   stages: Array,
 *   flatTopics: Array,
 *   unlockedTopicKeys: Array<string>,
 *   currentStep: Object|null,
 *   completedTopicsCount: number,
 *   totalTopicsCount: number,
 *   overallPct: number,
 *   isAllCompleted: boolean
 * }}
 */
export function computeGuidedLearningPath({
  curriculum = [],
  rawQuestions = [],
  questionStatsMap = {},
  readTopicsMap = {},
  quickChecksMap = {},
} = {}) {
  if (!Array.isArray(curriculum) || curriculum.length === 0) {
    return {
      stages: [],
      flatTopics: [],
      unlockedTopicKeys: [],
      currentStep: null,
      completedTopicsCount: 0,
      totalTopicsCount: 0,
      overallPct: 0,
      isAllCompleted: false,
    };
  }

  const baseProgress = computeRoadmapProgress({
    rawQuestions,
    questionStatsMap,
    readTopicsMap,
    curriculum,
  });

  const flatTopics = [];
  let currentAssigned = false;

  const stages = baseProgress.stages.map((st) => {
    const topics = (st.topicsProgress || []).map((t) => {
      const readKey = makeTopicReadKey(st.chapter, t.topic);
      const practicedKey = makeTopicPracticedKey(st.chapter, t.topic);
      const quickChecks = Array.isArray(t.quickChecks) ? t.quickChecks : [];
      const selMap = quickChecksMap?.[readKey] || {};

      const quickCheckPassed =
        quickChecks.length > 0
          ? quickChecks.every(
              (qc, idx) =>
                selMap[idx] !== undefined && Number(selMap[idx]) === Number(qc.answerIndex)
            )
          : Boolean(readTopicsMap?.[readKey]);

      const isTheoryAndCheckDone = quickCheckPassed;
      const scope=rawQuestions.filter(q=>makeTopicReadKey(q.chapter,q.topic)===readKey);
      const score=topicScore(representativeResults(scope,questionStatsMap));
      const isPracticeDone=score.correct>=score.minimum;
      const isCompleted = isTheoryAndCheckDone && isPracticeDone;

      let status = "locked";
      let isUnlocked = false;
      let currentSubStep = "done";

      if (isCompleted && !currentAssigned) {
        status = "completed";
        isUnlocked = true;
        currentSubStep = "done";
      } else if (!currentAssigned) {
        currentAssigned = true;
        status = "current";
        isUnlocked = true;
        currentSubStep = isTheoryAndCheckDone ? "practice" : "theory_check";
      } else if (isCompleted) {
        // Trường hợp người dùng đã từng làm vượt cấp ở chế độ Ôn tập: vẫn giữ mở khóa để không khóa mất thành quả cũ
        status = "completed";
        isUnlocked = true;
        currentSubStep = "done";
      }

      const item = {
        ...t,
        stage: st.stage,
        shortTitle: st.shortTitle,
        chapter: st.chapter,
        readKey,
        practicedKey,
        score,
        quickCheckPassed,
        isTheoryAndCheckDone,
        isPracticeDone,
        isCompleted,
        isUnlocked,
        status,
        currentSubStep,
      };
      flatTopics.push(item);
      return item;
    });

    const completedCount = topics.filter((t) => t.isCompleted).length;
    let stageStatus = "locked";
    if (topics.length > 0 && completedCount === topics.length) {
      stageStatus = "completed";
    } else if (topics.some((t) => t.status === "current")) {
      stageStatus = "current";
    } else if (topics.some((t) => t.isUnlocked)) {
      stageStatus = "completed";
    }

    return {
      ...st,
      topics,
      completedCount,
      stageStatus,
    };
  });

  const currentStep = flatTopics.find((t) => t.status === "current") || null;
  const completedTopicsCount = flatTopics.filter((t) => t.isCompleted).length;
  const totalTopicsCount = flatTopics.length;
  const unlockedTopicKeys = flatTopics.filter((t) => t.isUnlocked).map((t) => t.readKey);

  return {
    stages,
    flatTopics,
    unlockedTopicKeys,
    currentStep,
    completedTopicsCount,
    totalTopicsCount,
    overallPct:
      totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0,
    isAllCompleted: totalTopicsCount > 0 && completedTopicsCount === totalTopicsCount,
  };
}


/**
 * Chọn bước học đề xuất thống nhất giữa màn hình chọn môn và màn hình kết quả.
 * Ưu tiên `guidedPath.currentStep` (nguồn sự thật của Lộ trình đề xuất);
 * khi học viên đã hoàn thành toàn bộ lộ trình (`guidedPath.currentStep === null`),
 * trả về `null` thay vì rơi về `roadmapProgress.recommendedStep` (tránh trỏ ngược về Chương 1).
 *
 * @param {{ guidedPath?: Object|null, roadmapProgress?: Object|null }} params
 * @returns {Object|null}
 */
export function resolveRecommendedNextStep({ guidedPath = null, roadmapProgress = null } = {}) {
  if (guidedPath) {
    return guidedPath.currentStep || null;
  }
  return roadmapProgress?.recommendedStep || null;
}

/**
 * @param {Array} questions Câu hỏi cùng chuyên đề, kể cả biến thể.
 * @param {object} stats Kết quả độc lập theo mã câu, không suy từ điểm ròng.
 * @returns {Array} Câu đại diện chưa gặp trước, sau đó là câu sai và câu đúng.
 */
export function representativeResults(questions,stats){
  return topicEvidence(questions,stats).filter(q=>!q.variant)
    .sort((a,b)=>Number(a.seen)-Number(b.seen)||Number(a.correct)-Number(b.correct));
}

/**
 * @param {Array} questions Câu hỏi gốc và biến thể.
 * @param {object} stats Lịch sử theo mã câu, ưu tiên bằng chứng trả lời thay vì lượt bỏ qua.
 * @returns {Array} Dữ liệu đọc dùng chung với bộ chọn của kế hoạch.
 */
function topicEvidence(questions,stats){
  const now=Date.now();
  return questions.map(question=>{
    const s=stats[question.id]||{};
    const outcome=s.recentOutcomes?.at(-1);
    const last=Date.parse(s.lastAnswer||s.lastReviewedAt)||0;
    return {question,id:question.id,parent:getQuestionGroupRootId(question),variant:isVariantQuestion(question),
      seen:s.answered??Boolean(outcome||s.countMeet),correct:outcome==="C",last,
      mastered:s.mastered,provisional:s.provisional&&learningDay(last)===learningDay(now),
      due:isQuestionDueToday(s,now),weak:needsReview(s),quality:s.lastQuality};
  });
}

/**
 * @param {Array} questions Ngân hàng của một chuyên đề.
 * @param {object} stats Thống kê theo mã câu.
 * @param {object} options Cỡ lượt và yêu cầu luyện riêng câu gốc chưa gặp.
 * @returns {Array} Câu hỏi của một giai đoạn, không bù bằng biến thể khi chưa đạt mốc.
 */
export function topicRound(questions,stats,{size="smart",unseenOnly=false}={}){
  const pool=topicEvidence(questions,stats);
  const score=topicProgress(pool);
  let items=stageCandidates(pool,"coverage");
  const coverage=score.correct<score.minimum;
  if(unseenOnly) items=items.filter(q=>!q.seen);
  else if(!coverage){
    const variants=stageCandidates(pool,"variants");
    if(variants.length) items=variants;
    else if(!items.length) {
      items=stageCandidates(pool,"review");
      if(!items.length) items=pool.filter(q=>q.seen).sort((a,b)=>a.last-b.last);
    }
  }
  const count=resolveTopicPracticeTargetCount({totalReps:items.length,unseenReps:items.length,
    poolLength:items.length,sizePref:size,minimumCorrect:coverage?score.minimum:null,correctReps:score.correct});
  return items.slice(0,count).map(q=>q.question);
}
