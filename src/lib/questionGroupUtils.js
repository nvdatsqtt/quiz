/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Module thuần JavaScript quản lý nhóm câu hỏi Đại diện (representative) <-> Biến thể (variant),
 * xếp thứ tự câu tương tự trong cùng nhóm và đánh giá mức độ Hiểu thực chất (chống học vẹt).
 */

/**
 * Lấy mã định danh nhóm (root ID) của một câu hỏi.
 * Câu biến thể luôn trỏ về `parent_question_id`, câu đại diện dùng chính `id` của mình.
 * @param {Object|null} question Bản ghi câu hỏi.
 * @returns {string}
 */
export function getQuestionGroupRootId(question) {
  if (!question) return "";
  const parentId = question.parent_question_id ? String(question.parent_question_id).trim() : "";
  if (parentId) return parentId;
  return question.id ? String(question.id).trim() : "";
}

/**
 * Kiểm tra câu hỏi có phải câu biến thể (Giai đoạn 2) hay không.
 * @param {Object|null} question
 * @returns {boolean}
 */
export function isVariantQuestion(question) {
  return String(question?.question_role || "representative").trim().toLowerCase() === "variant";
}

/**
 * Trích xuất số lượt đúng/sai chính xác từ bảng thống kê câu hỏi phía client hoặc server.
 * Ưu tiên cặp `correctAttempts`/`wrongAttempts` từ `user_question_attempts` nếu có.
 * @param {Object|null} stat
 * @returns {{correct: number, wrong: number, total: number, lastOutcome: "C"|"W"|null}}
 */
export function resolveAttemptCounts(stat) {
  if (!stat) return { correct: 0, wrong: 0, total: 0, lastOutcome: null };
  const hasExact =
    stat.correctAttempts !== undefined || stat.wrongAttempts !== undefined ||
    stat.correctCount !== undefined || stat.wrongCount !== undefined;
  if (hasExact) {
    const correct = Math.max(0, Number(stat.correctAttempts ?? stat.correctCount ?? 0));
    const wrong = Math.max(0, Number(stat.wrongAttempts ?? stat.wrongCount ?? 0));
    const lastOutcome =
      stat.lastOutcome === "C" || stat.lastOutcome === "W"
        ? stat.lastOutcome
        : wrong > 0 && correct === 0
        ? "W"
        : correct > 0 && wrong === 0
        ? "C"
        : null;
    return { correct, wrong, total: correct + wrong, lastOutcome };
  }
  const meet = Math.max(0, Number(stat.countMeet ?? stat.appears_count ?? 0));
  const net = Number(stat.countCorrect ?? 0);
  if (meet === 0) return { correct: 0, wrong: 0, total: 0, lastOutcome: null };
  const approxCorrect = Math.max(0, Math.min(meet, Math.round((meet + net) / 2)));
  const approxWrong = Math.max(0, meet - approxCorrect);
  return {
    correct: approxCorrect,
    wrong: approxWrong,
    total: meet,
    lastOutcome: net < 0 ? "W" : net > 0 ? "C" : null,
  };
}

/**
 * Lập chỉ mục toàn bộ nhóm câu hỏi theo `rootId`.
 * @param {Array<Object>} questions Toàn bộ câu hỏi của môn học.
 * @returns {{groupsByRootId: Map<string, {rootId: string, representative: Object|null, variants: Array<Object>, all: Array<Object>}>, rootIdByQuestionId: Map<string, string>}}
 */
export function indexQuestionGroups(questions) {
  const groupsByRootId = new Map();
  const rootIdByQuestionId = new Map();
  if (!Array.isArray(questions)) return { groupsByRootId, rootIdByQuestionId };

  for (const q of questions) {
    if (!q || !q.id) continue;
    const qid = String(q.id);
    const rootId = getQuestionGroupRootId(q);
    if (!rootId) continue;
    rootIdByQuestionId.set(qid, rootId);
    if (!groupsByRootId.has(rootId)) {
      groupsByRootId.set(rootId, {
        rootId,
        representative: null,
        variants: [],
        all: [],
      });
    }
    const group = groupsByRootId.get(rootId);
    group.all.push(q);
    if (isVariantQuestion(q) && qid !== rootId) {
      group.variants.push(q);
    } else if (!group.representative || qid === rootId) {
      group.representative = q;
    } else {
      group.variants.push(q);
    }
  }

  return { groupsByRootId, rootIdByQuestionId };
}

/**
 * Lấy danh sách các câu hỏi tương tự trong cùng nhóm với câu hiện tại (trừ chính nó).
 * Sắp xếp ưu tiên: chưa làm -> đang sai -> ít gặp -> đã đúng ổn định.
 * @param {Object|null} currentQuestion Câu hỏi hiện tại.
 * @param {Array<Object>} allQuestions Toàn bộ câu hỏi môn học.
 * @param {Object} attemptStatsMap Bản đồ thống kê theo `question.id`.
 * @returns {Array<Object>}
 */
export function getSiblingQuestions(currentQuestion, allQuestions, attemptStatsMap = {}) {
  if (!currentQuestion || !currentQuestion.id || !Array.isArray(allQuestions)) return [];
  const rootId = getQuestionGroupRootId(currentQuestion);
  const currId = String(currentQuestion.id);

  const siblings = allQuestions
    .filter((q) => q && q.id && String(q.id) !== currId && getQuestionGroupRootId(q) === rootId)
    .map((q) => {
      const counts = resolveAttemptCounts(attemptStatsMap[q.id] || attemptStatsMap[q.question] || null);
      return {
        ...q,
        isRepresentative: !isVariantQuestion(q) || String(q.id) === rootId,
        attemptCounts: counts,
      };
    });

  // Ưu tiên: câu chưa làm (0) -> câu sai nhiều hơn đúng (1) -> còn lại (2)
  siblings.sort((a, b) => {
    const rank = (item) => {
      if (item.attemptCounts.total === 0) return 0;
      if (item.attemptCounts.wrong > item.attemptCounts.correct || item.attemptCounts.lastOutcome === "W") return 1;
      return 2;
    };
    const rA = rank(a);
    const rB = rank(b);
    if (rA !== rB) return rA - rB;
    if (a.attemptCounts.total !== b.attemptCounts.total) return a.attemptCounts.total - b.attemptCounts.total;
    if (a.isRepresentative !== b.isRepresentative) return a.isRepresentative ? -1 : 1;
    return String(a.external_key || a.id).localeCompare(String(b.external_key || b.id));
  });

  return siblings;
}

/**
 * Đánh giá mức độ hiểu thực chất của một nhóm câu hỏi (đại diện + các biến thể).
 * @param {{rootId: string, representative: Object|null, variants: Array<Object>}} group
 * @param {Object|Map} attemptStatsByQid Bản đồ thống kê theo `question.id`.
 * @returns {Object}
 */
export function evaluateGroupMastery(group, attemptStatsByQid = {}) {
  const getStat = (qid) => {
    if (!qid) return null;
    if (attemptStatsByQid instanceof Map) return attemptStatsByQid.get(qid) || null;
    return attemptStatsByQid[qid] || null;
  };

  const rep = group?.representative || null;
  const variants = Array.isArray(group?.variants) ? group.variants : [];
  const repCounts = rep ? resolveAttemptCounts(getStat(rep.id)) : { correct: 0, wrong: 0, total: 0, lastOutcome: null };

  let varTestedCount = 0;
  let varCorrectCount = 0;
  let varWrongCount = 0;
  let varLastWrongCount = 0;

  for (const v of variants) {
    const vc = resolveAttemptCounts(getStat(v.id));
    if (vc.total > 0) {
      varTestedCount += 1;
      varCorrectCount += vc.correct;
      varWrongCount += vc.wrong;
      if (vc.lastOutcome === "W" || vc.wrong > vc.correct) {
        varLastWrongCount += 1;
      }
    }
  }

  let status = "unseen";
  const repStrong = repCounts.total > 0 && (repCounts.lastOutcome === "C" || repCounts.correct >= repCounts.wrong) && repCounts.correct > 0;
  const repWeak = repCounts.total > 0 && !repStrong;

  if (repCounts.total === 0 && varTestedCount === 0) {
    status = "unseen";
  } else if (repStrong && varLastWrongCount > 0) {
    // Đúng câu đại diện nhưng sai câu biến thể -> dấu hiệu học vẹt đáp án
    status = "rote_memorized";
  } else if (repWeak || (repCounts.total === 0 && varLastWrongCount > 0)) {
    status = "weak";
  } else if (repStrong && variants.length > 0 && varTestedCount === 0) {
    status = "untested_variants";
  } else if (repStrong || (varTestedCount > 0 && varLastWrongCount === 0)) {
    status = "true_mastered";
  }

  return {
    rootId: group?.rootId || "",
    chapter: rep?.chapter || variants[0]?.chapter || "",
    topic: rep?.topic || variants[0]?.topic || "",
    conceptTag: rep?.concept_tag || variants[0]?.concept_tag || "",
    questionPreview: rep?.question || variants[0]?.question || "",
    status,
    repCorrect: repCounts.correct,
    repWrong: repCounts.wrong,
    totalVariants: variants.length,
    varTestedCount,
    varCorrectCount,
    varWrongCount,
    varLastWrongCount,
  };
}

/**
 * Tổng hợp KPI hiểu thực chất trên toàn bộ môn học.
 * @param {Array<Object>} questions Danh sách câu hỏi môn học (cả đại diện & biến thể).
 * @param {Object|Map} attemptStatsByQid Bản đồ thống kê theo `question.id`.
 * @returns {Object}
 */
export function buildGroupMasterySummary(questions, attemptStatsByQid = {}) {
  const { groupsByRootId } = indexQuestionGroups(questions);
  const summary = {
    totalGroups: groupsByRootId.size,
    groupsWithVariants: 0,
    totalVariants: 0,
    trueMasteredCount: 0,
    roteMemorizedCount: 0,
    untestedVariantsCount: 0,
    weakCount: 0,
    unseenCount: 0,
    roteMemorizedGroups: [],
    weakGroups: [],
  };

  for (const group of groupsByRootId.values()) {
    // Bỏ qua các câu tier4 độc lập không thuộc bộ Core khi thống kê nhóm đại diện nếu muốn giữ gọn
    if (group.representative?.source_tier === "tier4" && group.variants.length === 0) {
      continue;
    }
    const ev = evaluateGroupMastery(group, attemptStatsByQid);
    if (ev.totalVariants > 0) summary.groupsWithVariants += 1;
    summary.totalVariants += ev.totalVariants;

    if (ev.status === "true_mastered") summary.trueMasteredCount += 1;
    else if (ev.status === "rote_memorized") {
      summary.roteMemorizedCount += 1;
      summary.roteMemorizedGroups.push(ev);
    } else if (ev.status === "untested_variants") summary.untestedVariantsCount += 1;
    else if (ev.status === "weak") {
      summary.weakCount += 1;
      summary.weakGroups.push(ev);
    } else {
      summary.unseenCount += 1;
    }
  }

  summary.roteMemorizedGroups.sort((a, b) => b.varLastWrongCount - a.varLastWrongCount);
  summary.weakGroups.sort((a, b) => (b.repWrong + b.varWrongCount) - (a.repWrong + a.varWrongCount));
  summary.roteMemorizedGroups = summary.roteMemorizedGroups.slice(0, 15);
  summary.weakGroups = summary.weakGroups.slice(0, 15);
  return summary;
}

/**
 * Chuyển đổi đối tượng biến thể từ AI sang định dạng JSON Hint v3 chuẩn của ứng dụng.
 * @param {{question: string, options: string[], answerIndex: number, explanation?: string, optionHints?: string[]}} variant
 * @returns {string}
 */
export function buildHintV3FromVariant(variant) {
  const options = Array.isArray(variant?.options) ? variant.options : [];
  const answerIndex = Number(variant?.answerIndex ?? -1);
  const explanation = String(variant?.explanation || "").trim();
  const rawOptionHints = Array.isArray(variant?.optionHints) ? variant.optionHints : [];

  const hintOptions = options.map((opt, idx) => {
    const isCorrect = idx === answerIndex;
    const customHint = String(rawOptionHints[idx] || "").trim();
    let hint = customHint;
    if (!hint) {
      hint = isCorrect
        ? (explanation ? `Đúng: ${explanation}` : "Đúng: Đây là phương án chính xác theo nguyên lý bài học.")
        : `Sai: Không phù hợp với điều kiện bài toán. ${explanation ? `Gợi ý đúng: ${explanation.slice(0, 160)}` : ""}`.trim();
    }
    return {
      text: String(opt),
      hint,
    };
  });

  return JSON.stringify({
    question_highlight: String(variant?.question || ""),
    options: hintOptions,
  });
}
