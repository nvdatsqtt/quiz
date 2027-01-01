import { masteryEvidence } from "./learningMastery.js";
/**
 * Module phân tích năng lực học tập thuần JavaScript (không phụ thuộc DB).
 * Phân loại 5 trạng thái nắm kiến thức dựa trên CHUỖI diễn biến Đúng/Sai theo thời gian
 * kết hợp tần suất hỏi đáp AI Gia sư (từ `user_ai_chats`):
 *  - unseen          : Chưa gặp
 *  - persistent_weak : Sai dai dẳng (sai liên tiếp hoặc chưa từng làm đúng)
 *  - fragile         : Nắm chưa chắc / Tái sai (từng đúng rồi lại sai, đúng-sai xen kẽ, hoặc hỏi AI nhiều lần)
 *  - recovering      : Đang củng cố (đã từng sai và mới làm đúng lại 1 lần)
 *  - mastered        : Đã vững (làm đúng ổn định / đã khắc phục bền vững sau tái sai)
 */

import { buildGroupMasterySummary } from "./questionGroupUtils.js";

export const MASTERY_LABELS = {
  unseen: "Chưa gặp",
  persistent_weak: "Sai dai dẳng",
  fragile: "Nắm chưa chắc / Tái sai",
  newly_learned: "Mới biết",
  recovering: "Đang củng cố",
  mastered: "Đã vững",
};

/**
 * Chuyển HTML sang văn bản thuần gọn nhẹ phục vụ báo cáo và ngữ cảnh AI Coach.
 * Giữ lại công thức LaTeX ($...$) và nội dung bên trong thẻ code/pre.
 * @param {string} html Chuỗi gốc.
 * @param {number} maxLen Giới hạn độ dài.
 * @returns {string}
 */
export function toCompactPlainText(html, maxLen = 220) {
  if (!html) return "";
  const cleaned = String(html)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?(pre|code)\b[^>]*>/gi, "`")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

/**
 * Phân tích chuỗi làm bài Đúng/Sai của một câu hỏi cụ thể.
 * @param {Array<{isCorrect: boolean|number, answeredAt?: string, selectedText?: string}>} rawAttempts Mảng lịch sử làm câu hỏi.
 * @param {Object|null} statFallback Thống kê gộp cũ từ `users.question_stats`.
 * @param {Object|null} aiChatInfo Thông tin hỏi đáp AI liên quan `{ askCount, recentQuestions }`.
 * @returns {Object} Chỉ số chi tiết và nhãn `masteryStatus`.
 */
export function analyzeQuestionTrajectory(rawAttempts = [], statFallback = null, aiChatInfo = null) {
  const aiAskCount = Math.max(0, Number(aiChatInfo?.askCount || 0));
  const aiRecentQuestions = Array.isArray(aiChatInfo?.recentQuestions)
    ? aiChatInfo.recentQuestions.slice(-2)
    : [];

  // Sắp xếp lịch sử tăng dần theo thời gian để phát hiện chính xác chuyển đổi C -> W và W -> C
  const sorted = Array.isArray(rawAttempts)
    ? [...rawAttempts]
        .filter((a) => a && (a.isCorrect === true || a.isCorrect === false || a.isCorrect === 1 || a.isCorrect === 0))
        .sort((a, b) => {
          const ta = Date.parse(String(a.answeredAt || "")) || 0;
          const tb = Date.parse(String(b.answeredAt || "")) || 0;
          return ta - tb;
        })
    : [];

  if (sorted.length > 0) {
    let correctCount = 0;
    let wrongCount = 0;
    let regressedCount = 0;
    let recoveredCount = 0;
    let prev = null;
    const outcomes = [];

    for (const att of sorted) {
      const ok = att.isCorrect === true || Number(att.isCorrect) === 1;
      const code = ok ? "C" : "W";
      outcomes.push(code);
      if (ok) correctCount += 1;
      else wrongCount += 1;

      if (prev === "C" && code === "W") regressedCount += 1;
      else if (prev === "W" && code === "C") recoveredCount += 1;
      prev = code;
    }

    const lastOutcome = outcomes[outcomes.length - 1];
    let currentCorrectStreak = 0;
    let currentWrongStreak = 0;
    for (let i = outcomes.length - 1; i >= 0; i -= 1) {
      if (outcomes[i] === "C") {
        if (currentWrongStreak > 0) break;
        currentCorrectStreak += 1;
      } else {
        if (currentCorrectStreak > 0) break;
        currentWrongStreak += 1;
      }
    }

    let masteryStatus;
    const evidence = masteryEvidence(sorted);
    if (lastOutcome === "W") masteryStatus = regressedCount ? "fragile" : "persistent_weak";
    else if (evidence.mastered) masteryStatus = "mastered";
    else if (regressedCount || !evidence.independentCorrect) masteryStatus = "fragile";
    else if (wrongCount || evidence.independentCorrect > 1) masteryStatus = "recovering";
    else masteryStatus = "newly_learned";

    return {
      totalAttempts: sorted.length,
      correctCount,
      wrongCount,
      recentOutcomes: outcomes.slice(-10),
      regressedCount,
      recoveredCount,
      currentCorrectStreak,
      currentWrongStreak,
      lastOutcome,
      lastAnsweredAt: String(sorted[sorted.length - 1]?.answeredAt || ""),
      aiAskCount,
      aiRecentQuestions,
      masteryStatus,
      usedFallback: false,
    };
  }

  // Fallback tương thích ngược cho câu hỏi chỉ có thống kê gộp trong users.question_stats
  const meet = Number(statFallback?.countMeet ?? statFallback?.appears_count ?? 0);
  const netCorr = Number(statFallback?.countCorrect ?? 0);
  const fbCorrect = Number(statFallback?.correctCount || 0);
  const fbWrong = Number(statFallback?.wrongCount || 0);
  const fbRegressed = Number(statFallback?.regressedCount || 0);
  const fbOutcomes = Array.isArray(statFallback?.recentOutcomes) ? statFallback.recentOutcomes.slice(-10) : [];

  if (meet <= 0 && fbCorrect === 0 && fbWrong === 0) {
    return {
      totalAttempts: 0,
      correctCount: 0,
      wrongCount: 0,
      recentOutcomes: [],
      regressedCount: 0,
      recoveredCount: 0,
      currentCorrectStreak: 0,
      currentWrongStreak: 0,
      lastOutcome: null,
      lastAnsweredAt: String(statFallback?.lastReviewedAt || ""),
      aiAskCount,
      aiRecentQuestions,
      masteryStatus: "unseen",
      usedFallback: false,
    };
  }

  let masteryStatus = "mastered";
  if (fbRegressed >= 1) masteryStatus = "fragile";
  else if (netCorr < 0) masteryStatus = "persistent_weak";
  else if (netCorr === 0) masteryStatus = "fragile";
  else masteryStatus = netCorr === 1 ? "newly_learned" : "recovering";

  return {
    totalAttempts: fbCorrect + fbWrong > 0 ? fbCorrect + fbWrong : meet,
    correctCount: fbCorrect > 0 ? fbCorrect : Math.max(0, netCorr),
    wrongCount: fbWrong > 0 ? fbWrong : Math.max(0, -netCorr),
    recentOutcomes: fbOutcomes,
    regressedCount: fbRegressed,
    recoveredCount: 0,
    currentCorrectStreak: netCorr > 0 ? netCorr : 0,
    currentWrongStreak: netCorr < 0 ? -netCorr : 0,
    lastOutcome: fbOutcomes.length > 0 ? fbOutcomes[fbOutcomes.length - 1] : netCorr < 0 ? "W" : netCorr > 0 ? "C" : null,
    lastAnsweredAt: String(statFallback?.lastReviewedAt || ""),
    aiAskCount,
    aiRecentQuestions,
    masteryStatus,
    usedFallback: true,
  };
}

/**
 * Tạo bucket rỗng cho thống kê theo Chương / Chuyên đề / Dạng câu / Độ khó.
 */
function createBucket(key, extra = {}) {
  return {
    key,
    ...extra,
    total: 0,
    encountered: 0,
    unseen: 0,
    newly_learned: 0,
    mastered: 0,
    recovering: 0,
    fragile: 0,
    persistent_weak: 0,
    regressions: 0,
    aiQuestions: 0,
  };
}

/**
 * Tính phần trăm và sắp xếp bucket ưu tiên nhóm cần ôn tập lên trước.
 */
function finalizeBuckets(map, labelField) {
  return Array.from(map.values())
    .map((b) => {
      const coveragePct = b.total > 0 ? Number(((b.encountered / b.total) * 100).toFixed(1)) : 0;
      const stableCount = b.mastered;
      const masteryPct = b.encountered > 0 ? Number(((stableCount / b.encountered) * 100).toFixed(1)) : 0;
      const riskScore = b.persistent_weak * 3 + b.fragile * 2 + b.regressions * 2 + b.aiQuestions * 0.5;

      let status = "CHƯA HỌC";
      if (b.encountered > 0) {
        if (b.persistent_weak / b.encountered >= 0.25 || masteryPct < 45) status = "KHẨN CẤP";
        else if (b.fragile > 0 || masteryPct < 75 || b.recovering > 0) status = "CẦN CỦNG CỐ";
        else status = "VỮNG";
      }

      return {
        [labelField]: b.key,
        ...(b.chapter ? { chapter: b.chapter } : {}),
        total: b.total,
        encountered: b.encountered,
        unseen: b.unseen,
        newly_learned: b.newly_learned,
        mastered: b.mastered,
        recovering: b.recovering,
        fragile: b.fragile,
        persistent_weak: b.persistent_weak,
        regressions: b.regressions,
        aiQuestions: b.aiQuestions,
        coveragePct,
        masteryPct,
        riskScore: Number(riskScore.toFixed(1)),
        status,
      };
    })
    .sort((a, b) => {
      if (a.encountered === 0 && b.encountered > 0) return 1;
      if (b.encountered === 0 && a.encountered > 0) return -1;
      return b.riskScore - a.riskScore || a.masteryPct - b.masteryPct;
    });
}

/**
 * Xây dựng báo cáo phân tích năng lực học tập đầy đủ cho 1 tài khoản (theo 1 môn hoặc tất cả môn).
 * @param {Object} params Dữ liệu thô từ Turso DB.
 * @returns {Object} Báo cáo hoàn chỉnh kèm `markdownSummary` cho AI Coach Tổng.
 */
export function buildLearningAnalyticsReport({
  username = "",
  subject = "all",
  questions = [],
  attempts = [],
  userStats = [],
  aiChats = [],
  recentSessions = [],
}) {
  const safeQuestions = Array.isArray(questions) ? questions : [];
  const questionById = new Map(safeQuestions.map((q) => [String(q.id), q]));

  // Gom lịch sử attempts theo question_id
  const attemptsByQid = new Map();
  let totalAttempts = 0;
  for (const att of Array.isArray(attempts) ? attempts : []) {
    if (att?.instant_repeat || att?.instantRepeat || (att?.source_mode || att?.sourceMode)==="flashcard") continue;
    const qid = String(att?.question_id || att?.questionId || "");
    if (!qid) continue;
    if (safeQuestions.length > 0 && !questionById.has(qid)) continue;
    if (!attemptsByQid.has(qid)) attemptsByQid.set(qid, []);
    attemptsByQid.get(qid).push({
      isCorrect: att.is_correct === 1 || att.is_correct === true || att.isCorrect === true,
      sourceRef: att.source_ref || att.sourceRef,
      sourceMode: att.source_mode || att.sourceMode,
      assisted: Boolean(att.assisted),
      guessed: Boolean(att.guessed),
      instantRepeat: Boolean(att.instant_repeat || att.instantRepeat),
      answeredAt: String(att.answered_at || att.answeredAt || ""),
      selectedOptionId: att.selected_option_id ?? att.selectedOptionId ?? null,
    });
    totalAttempts += 1;
  }

  // Map userStats theo question id
  const statsByQid = new Map();
  for (const st of Array.isArray(userStats) ? userStats : []) {
    if (st && st.id) statsByQid.set(String(st.id), st);
  }

  // Gom lịch sử hỏi đáp AI từ user_ai_chats (scope = 'quiz' & 'theory')
  const aiByQid = new Map();
  const aiConfusionItems = [];
  let totalAiUserQuestions = 0;
  let aiChatThreadCount = 0;

  for (const chat of Array.isArray(aiChats) ? aiChats : []) {
    const scope = String(chat?.scope || "").toLowerCase();
    if (scope !== "quiz" && scope !== "theory") continue;

    let messages = [];
    if (Array.isArray(chat.messages)) {
      messages = chat.messages;
    } else if (typeof chat.messages_json === "string") {
      try {
        const parsed = JSON.parse(chat.messages_json);
        if (Array.isArray(parsed)) messages = parsed;
      } catch {
        messages = [];
      }
    }

    const userMsgs = messages
      .filter((m) => m && m.role === "user" && typeof m.content === "string" && m.content.trim())
      .map((m) => toCompactPlainText(m.content, 160));
    if (userMsgs.length === 0) continue;

    const contextKey = String(chat.context_key || chat.contextKey || "");
    const chatSubject = String(chat.subject || "");

    if (scope === "quiz") {
      const qObj = questionById.get(contextKey);
      if (safeQuestions.length > 0 && !qObj) continue;

      totalAiUserQuestions += userMsgs.length;
      aiChatThreadCount += 1;

      const prevInfo = aiByQid.get(contextKey) || { askCount: 0, recentQuestions: [] };
      prevInfo.askCount += userMsgs.length;
      prevInfo.recentQuestions = [...prevInfo.recentQuestions, ...userMsgs].slice(-3);
      aiByQid.set(contextKey, prevInfo);

      aiConfusionItems.push({
        scope: "quiz",
        subject: chatSubject,
        contextKey,
        chapter: String(qObj?.chapter || "Chủ đề chung").trim() || "Chủ đề chung",
        topic: String(qObj?.topic || "Chuyên đề chung").trim() || "Chuyên đề chung",
        label: toCompactPlainText(qObj?.question || contextKey, 140),
        askCount: userMsgs.length,
        recentQuestions: userMsgs.slice(-2),
        updatedAt: String(chat.updated_at || chat.updatedAt || ""),
      });
    } else if (scope === "theory") {
      const parts = contextKey.split("|||");
      const thSubject = parts[0] || chatSubject;
      if (
        subject &&
        subject !== "all" &&
        thSubject &&
        thSubject.toLowerCase() !== subject.toLowerCase()
      ) {
        continue;
      }
      const ch = (parts[1] || "Lý thuyết chung").trim();
      const tp = (parts[2] || "Chuyên đề").trim();

      totalAiUserQuestions += userMsgs.length;
      aiChatThreadCount += 1;

      aiConfusionItems.push({
        scope: "theory",
        subject: thSubject,
        contextKey,
        chapter: ch,
        topic: tp,
        label: `Lý thuyết: ${tp}`,
        askCount: userMsgs.length,
        recentQuestions: userMsgs.slice(-2),
        updatedAt: String(chat.updated_at || chat.updatedAt || ""),
      });
    }
  }

  aiConfusionItems.sort(
    (a, b) => b.askCount - a.askCount || String(b.updatedAt).localeCompare(String(a.updatedAt))
  );

  // Cộng tổng số lượt hỏi AI theo chuyên đề/chương để gắn vào bảng phân tích
  const chapterAiCount = new Map();
  const topicAiCount = new Map();
  for (const item of aiConfusionItems) {
    chapterAiCount.set(item.chapter, (chapterAiCount.get(item.chapter) || 0) + item.askCount);
    const tpKey = `${item.chapter}|||${item.topic}`;
    topicAiCount.set(tpKey, (topicAiCount.get(tpKey) || 0) + item.askCount);
  }

  // Duyệt từng câu hỏi và phân loại 5 trạng thái
  const counts = {
    totalQuestions: safeQuestions.length,
    encountered: 0,
    unseen: 0,
    newly_learned: 0,
    mastered: 0,
    recovering: 0,
    fragile: 0,
    persistent_weak: 0,
    totalAttempts,
    totalRegressions: 0,
    totalAiUserQuestions,
    aiChatThreadCount,
  };

  const chapterMap = new Map();
  const topicMap = new Map();
  const qTypeMap = new Map();
  const diffMap = new Map();

  const persistentWeakQuestions = [];
  const fragileQuestions = [];
  const recoveringQuestions = [];

  for (const q of safeQuestions) {
    const qid = String(q.id);
    const traj = analyzeQuestionTrajectory(
      attemptsByQid.get(qid) || [],
      statsByQid.get(qid) || null,
      aiByQid.get(qid) || null
    );

    const ch = String(q.chapter || "Chủ đề chung").trim() || "Chủ đề chung";
    const tp = String(q.topic || "Chuyên đề chung").trim() || "Chuyên đề chung";
    const qt = String(q.q_type || "theory").trim() || "theory";
    const df = String(q.difficulty || "medium").trim() || "medium";

    counts[traj.masteryStatus] += 1;
    if (traj.masteryStatus !== "unseen") counts.encountered += 1;
    counts.totalRegressions += traj.regressedCount;

    const ensure = (map, key, extra) => {
      if (!map.has(key)) map.set(key, createBucket(key, extra));
      return map.get(key);
    };

    const buckets = [
      ensure(chapterMap, ch),
      ensure(topicMap, tp, { chapter: ch }),
      ensure(qTypeMap, qt),
      ensure(diffMap, df),
    ];

    for (const b of buckets) {
      b.total += 1;
      if (traj.masteryStatus !== "unseen") b.encountered += 1;
      b[traj.masteryStatus] += 1;
      b.regressions += traj.regressedCount;
      b.aiQuestions += traj.aiAskCount;
    }

    const detailItem = {
      id: qid,
      externalKey: q.external_key || qid.slice(0, 8),
      chapter: ch,
      topic: tp,
      qType: qt,
      difficulty: df,
      questionPlain: toCompactPlainText(q.question, 220),
      answerPlain: toCompactPlainText(q.answer, 140),
      ...traj,
    };

    if (traj.masteryStatus === "persistent_weak") persistentWeakQuestions.push(detailItem);
    else if (traj.masteryStatus === "fragile") fragileQuestions.push(detailItem);
    else if (traj.masteryStatus === "recovering") recoveringQuestions.push(detailItem);
  }

  // Cộng thêm câu hỏi AI phần Lý thuyết (không gắn question_id) vào bucket chương/chuyên đề
  for (const item of aiConfusionItems) {
    if (item.scope !== "theory") continue;
    if (chapterMap.has(item.chapter)) {
      chapterMap.get(item.chapter).aiQuestions += item.askCount;
    }
    if (topicMap.has(item.topic)) {
      topicMap.get(item.topic).aiQuestions += item.askCount;
    }
  }

  persistentWeakQuestions.sort(
    (a, b) => b.wrongCount - a.wrongCount || b.currentWrongStreak - a.currentWrongStreak || b.aiAskCount - a.aiAskCount
  );
  fragileQuestions.sort(
    (a, b) => b.regressedCount - a.regressedCount || b.wrongCount - a.wrongCount || b.aiAskCount - a.aiAskCount
  );
  recoveringQuestions.sort(
    (a, b) => b.wrongCount - a.wrongCount || String(b.lastAnsweredAt).localeCompare(String(a.lastAnsweredAt))
  );

  const byChapter = finalizeBuckets(chapterMap, "chapter");
  const byTopic = finalizeBuckets(topicMap, "topic");
  const byQType = finalizeBuckets(qTypeMap, "qType");
  const byDifficulty = finalizeBuckets(diffMap, "difficulty");

  const coveragePct =
    counts.totalQuestions > 0
      ? Number(((counts.encountered / counts.totalQuestions) * 100).toFixed(1))
      : 0;
  const masteryPctOnSeen =
    counts.encountered > 0
      ? Number(((counts.mastered / counts.encountered) * 100).toFixed(1))
      : 0;

  const overall = {
    ...counts,
    coveragePct,
    masteryPctOnSeen,
  };

  // Tổng hợp năng lực hiểu thực chất theo nhóm câu đại diện <-> biến thể
  const attemptStatsByQid = {};
  for (const att of Array.isArray(attempts) ? attempts : []) {
    if (att?.instant_repeat || att?.instantRepeat || (att?.source_mode || att?.sourceMode)==="flashcard") continue;
    const qid = String(att?.question_id || "");
    if (!qid) continue;
    if (!attemptStatsByQid[qid]) {
      attemptStatsByQid[qid] = { correctAttempts: 0, wrongAttempts: 0, lastOutcome: null };
    }
    const ok = att.is_correct === true || Number(att.is_correct) === 1;
    if (ok) attemptStatsByQid[qid].correctAttempts += 1;
    else attemptStatsByQid[qid].wrongAttempts += 1;
    attemptStatsByQid[qid].lastOutcome = ok ? "C" : "W";
  }
  const groupMastery = buildGroupMasterySummary(questions, attemptStatsByQid);

  // Sinh tóm tắt Markdown gọn nhẹ (< 10.000 ký tự) phục vụ trực tiếp cho AI Coach Tổng & xuất file .md
  const fmtOutcomes = (arr) =>
    arr && arr.length > 0 ? arr.map((c) => (c === "C" ? "✓" : "✗")).join(" ") : "—";

  const mdLines = [
    `# HỒ SƠ NĂNG LỰC HỌC TẬP: ${subject === "all" ? "TẤT CẢ MÔN HỌC" : subject.toUpperCase()}`,
    `- **Học viên:** ${username || "Học viên"}`,
    `- **Tổng quan:** Đã gặp ${overall.encountered}/${overall.totalQuestions} câu (${overall.coveragePct}%) | Độ vững trên câu đã gặp: **${overall.masteryPctOnSeen}%**`,
    `- **Phân nhóm 6 trạng thái:** Mới biết: **${overall.newly_learned}** | Sai dai dẳng: **${overall.persistent_weak}** | Nắm chưa chắc / Tái sai: **${overall.fragile}** | Đang củng cố: **${overall.recovering}** | Đã vững: **${overall.mastered}** | Chưa gặp: **${overall.unseen}**`,
    `- **Tín hiệu bổ sung:** Tổng lượt trả lời đã ghi nhận: ${overall.totalAttempts} | Tổng lần đúng→sai (tái sai): **${overall.totalRegressions}** | Lượt hỏi AI Gia sư: **${overall.totalAiUserQuestions}** (trên ${overall.aiChatThreadCount} chủ đề/câu hỏi)`,
    `- **Hiểu thực chất (Câu đại diện ↔ Biến thể):** Hiểu sâu: **${groupMastery.trueMasteredCount}** nhóm | **Cảnh báo học vẹt (đúng gốc, sai biến thể): ${groupMastery.roteMemorizedCount} nhóm** | Chưa kiểm chứng biến thể: **${groupMastery.untestedVariantsCount}** nhóm | Yếu cả nhóm: **${groupMastery.weakCount}** nhóm`,
    ``,
    `## 1. Thống kê theo Chương (Ưu tiên rủi ro cao nhất)`,
    `| Chương | Đã gặp/Tổng | Sai dai dẳng | Chưa chắc/Tái sai | Đang củng cố | Đã vững | Hỏi AI | Độ vững |`,
    `| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |`,
    ...byChapter
      .slice(0, 12)
      .map(
        (c) =>
          `| ${c.chapter} | ${c.encountered}/${c.total} | ${c.persistent_weak} | ${c.fragile} | ${c.recovering} | ${c.mastered} | ${c.aiQuestions} | ${c.masteryPct}% |`
      ),
    ``,
    `## 2. Chuyên đề yếu & dễ nhầm nhất`,
    ...byTopic
      .filter((t) => t.persistent_weak > 0 || t.fragile > 0 || t.aiQuestions > 0)
      .slice(0, 12)
      .map(
        (t) =>
          `- **${t.topic}** *(${t.chapter})*: Sai dai dẳng ${t.persistent_weak}, Chưa chắc/Tái sai ${t.fragile}, Hỏi AI ${t.aiQuestions}, Độ vững ${t.masteryPct}%`
      ),
    ``,
    `## 3. Câu Sai dai dẳng tiêu biểu (Top 10)`,
    ...(persistentWeakQuestions.length > 0
      ? persistentWeakQuestions
          .slice(0, 10)
          .map(
            (q, idx) =>
              `${idx + 1}. **[${q.chapter} — ${q.topic}]** (Sai ${q.wrongCount}, Đúng ${q.correctCount}, Chuỗi: \`${fmtOutcomes(q.recentOutcomes)}\`${q.aiAskCount > 0 ? `, Hỏi AI: ${q.aiAskCount}` : ""}): ${q.questionPlain}`
          )
      : [`- Hiện không có câu Sai dai dẳng.`]),
    ``,
    `## 4. Câu Nắm chưa chắc / Từng đúng rồi lại sai (Top 10)`,
    ...(fragileQuestions.length > 0
      ? fragileQuestions
          .slice(0, 10)
          .map(
            (q, idx) =>
              `${idx + 1}. **[${q.chapter} — ${q.topic}]** (Tái sai ${q.regressedCount} lần, Sai ${q.wrongCount}/Đúng ${q.correctCount}, Chuỗi: \`${fmtOutcomes(q.recentOutcomes)}\`${q.aiAskCount > 0 ? `, Hỏi AI: ${q.aiAskCount}` : ""}): ${q.questionPlain}`
          )
      : [`- Hiện chưa phát hiện câu nào bị tái sai (đúng → sai).`]),
    ``,
    `## 5. Câu Đang củng cố (đã từng sai, mới làm đúng lại — Top 8)`,
    ...(recoveringQuestions.length > 0
      ? recoveringQuestions
          .slice(0, 8)
          .map(
            (q, idx) =>
              `${idx + 1}. **[${q.chapter} — ${q.topic}]** (Chuỗi: \`${fmtOutcomes(q.recentOutcomes)}\`): ${q.questionPlain}`
          )
      : [`- Chưa có câu thuộc nhóm đang khắc phục.`]),
    ``,
    `## 6. Chủ đề & Câu hỏi hay phải hỏi AI Gia sư (Top 8)`,
    ...(aiConfusionItems.length > 0
      ? aiConfusionItems.slice(0, 8).map(
          (item, idx) =>
            `${idx + 1}. **[${item.chapter} — ${item.topic}]** (${item.askCount} lượt hỏi): ${item.label}\n   - Câu học viên hỏi gần đây: ${item.recentQuestions.map((rq) => `"${rq}"`).join(" | ")}`
        )
      : [`- Chưa có lịch sử hỏi đáp AI cho môn học này.`]),
  ];

  const markdownSummary = mdLines.join("\n").slice(0, 9800);

  return {
    generatedAt: new Date().toISOString(),
    username,
    subject,
    overall,
    groupMastery,
    byChapter,
    byTopic,
    byQType,
    byDifficulty,
    persistentWeakQuestions: persistentWeakQuestions.slice(0, 30),
    fragileQuestions: fragileQuestions.slice(0, 30),
    recoveringQuestions: recoveringQuestions.slice(0, 20),
    aiConfusionSummary: aiConfusionItems.slice(0, 20),
    recentSessions: Array.isArray(recentSessions) ? recentSessions.slice(0, 10) : [],
    markdownSummary,
  };
}
