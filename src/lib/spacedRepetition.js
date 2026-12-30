/**
 * Module thuần JavaScript cài đặt thuật toán Lặp lại ngắt quãng (Spaced Repetition — SM-2)
 * trên dữ liệu `users.question_stats` sẵn có (không làm thay đổi schema bảng `users`).
 */

import { getEffectiveTimingMultipliers } from "./sm2AdaptiveTiming.js";

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const MAX_EASE_FACTOR = 3.0;
export const MS_PER_DAY = 86_400_000;

/**
 * Siêu dữ liệu hiển thị cho các mức chất lượng SM-2 (0–5).
 * Dùng thống nhất giữa bộ chấm Auto-SM-2, badge sửa nhanh 1 chạm và Flashcard 4 nút.
 */
export const SM2_RATING_META = {
  0: {
    quality: 0,
    key: "blackout",
    label: "Quên hẳn",
    shortLabel: "Quên hẳn",
    tone: "rose",
  },
  1: {
    quality: 1,
    key: "again",
    label: "Quên",
    shortLabel: "Quên",
    tone: "rose",
  },
  3: {
    quality: 3,
    key: "hard",
    label: "Khó",
    shortLabel: "Khó",
    tone: "amber",
  },
  4: {
    quality: 4,
    key: "good",
    label: "Ổn",
    shortLabel: "Ổn",
    tone: "blue",
  },
  5: {
    quality: 5,
    key: "easy",
    label: "Dễ",
    shortLabel: "Dễ",
    tone: "emerald",
  },
};

/**
 * Đếm số từ thuần trong chuỗi văn bản có thể chứa thẻ HTML hoặc công thức LaTeX.
 * @param {string} raw Chuỗi đầu vào.
 * @returns {number}
 */
function countPlainWords(raw) {
  const cleaned = String(raw || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " congthuc ")
    .replace(/\$[^$]*\$/g, " congthuc ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned ? cleaned.split(" ").length : 0;
}

/**
 * Tính ngưỡng thời gian suy nghĩ động (giây) theo dạng câu hỏi, độ dài đề + đáp án, độ khó
 * và hệ số thời gian tương đối của người dùng (gồm cả hệ số thích nghi nếu bật).
 * Tránh chấm điểm thấp oan cho bài tập tính toán hoặc câu hỏi phân tích gói tin dài.
 * @param {Object|null} question Đối tượng câu hỏi hiện tại.
 * @param {Object|null} timingConfig Cấu hình hệ số thời gian SM-2 của người dùng.
 * @returns {{fastMax: number, mediumMax: number, wordCount: number, easyMultiplier: number, mediumMultiplier: number}}
 */
export function computeDynamicTimeThresholds(question = null, timingConfig = null) {
  const qType = String(question?.q_type || "theory").trim().toLowerCase();
  const difficulty = String(question?.difficulty || "medium").trim().toLowerCase();

  let baseFast = 12;
  let baseMedium = 30;
  if (qType === "calculation") {
    baseFast = 35;
    baseMedium = 90;
  } else if (qType === "packet_analysis" || qType === "scenario_cli") {
    baseFast = 25;
    baseMedium = 60;
  }

  const questionText = question?.question || question?.question_text || "";
  const optionsText = Array.isArray(question?.options) ? question.options.join(" ") : "";
  const wordCount = countPlainWords(`${questionText} ${optionsText}`);
  const readingBonus = wordCount > 30 ? Math.min(25, Math.round((wordCount - 30) / 18)) : 0;

  const diffFactor = difficulty === "easy" ? 0.85 : difficulty === "hard" ? 1.25 : 1.0;
  const { easyMultiplier, mediumMultiplier } = getEffectiveTimingMultipliers(timingConfig);

  let fastMax;
  let mediumMax;
  if (easyMultiplier === 1 && mediumMultiplier === 1) {
    fastMax = Math.max(6, Math.round((baseFast + readingBonus) * diffFactor));
    mediumMax = Math.max(16, Math.round((baseMedium + readingBonus * 1.5) * diffFactor));
  } else {
    fastMax = Math.max(5, Math.round((baseFast + readingBonus) * diffFactor * easyMultiplier));
    mediumMax = Math.max(
      fastMax + 6,
      Math.round((baseMedium + readingBonus * 1.5) * diffFactor * mediumMultiplier)
    );
  }

  return { fastMax, mediumMax, wordCount, easyMultiplier, mediumMultiplier };
}

/**
 * Đánh giá tự động điểm chất lượng SM-2 (0–5) dựa trên kết quả trả lời và các tín hiệu hành vi.
 * Hỗ trợ đầy đủ cả chế độ Luyện tập (`practice`), Thi thử (`exam`) và gợi ý mức cho `flashcard`.
 * @param {Object} signals Tập tín hiệu hành vi trên câu hỏi hiện tại.
 * @returns {{quality: number, key: string, label: string, shortLabel: string, tone: string, reason: string, thresholds: {fastMax: number, mediumMax: number, wordCount: number}}}
 */
export function evaluateAutoSm2Quality(signals = {}) {
  const {
    isCorrect = false,
    thinkingSeconds = 0,
    question = null,
    studyMode = "practice",
    openedExplanation = false,
    openedTheory = false,
    openedAiTutor = false,
    canceledAutoNext = false,
    answerChangeCount = 0,
    flagged = false,
    markedDeepDive = false,
    wasRegressed = false,
    isSkipped = false,
    timingConfig = null,
  } = signals || {};

  const safeSeconds = Math.max(0, Math.round(Number(thinkingSeconds) || 0));
  const safeChanges = Math.max(0, Math.floor(Number(answerChangeCount) || 0));
  const thresholds = computeDynamicTimeThresholds(question, timingConfig);

  // Trường hợp trả lời sai hoặc bỏ qua
  if (isSkipped || !isCorrect) {
    let quality = 1;
    let reason = isSkipped ? "Bỏ qua câu hỏi" : "Trả lời chưa đúng";

    if (wasRegressed) {
      quality = 0;
      reason = "Tái sai câu từng làm đúng";
    } else if (isSkipped && safeSeconds > thresholds.fastMax) {
      quality = 0;
      reason = `Suy nghĩ lâu (${safeSeconds}s) rồi bỏ qua`;
    } else if (openedTheory && openedAiTutor) {
      quality = 0;
      reason = "Cần tra cứu cả lý thuyết và AI";
    }

    const meta = SM2_RATING_META[quality];
    return { ...meta, reason, thresholds };
  }

  // Trường hợp trả lời đúng: xét từ mức nặng nhất (Khó) về nhẹ nhất (Dễ)
  const hardReasons = [];
  if (openedTheory) hardReasons.push("xem lại lý thuyết");
  if (openedAiTutor) hardReasons.push("hỏi AI gia sư");
  if (markedDeepDive) hardReasons.push("đánh dấu cần tìm hiểu");
  if (flagged) hardReasons.push("cắm cờ nghi ngờ");
  if (safeChanges >= 2) hardReasons.push(`đổi đáp án ${safeChanges} lần`);
  if (openedExplanation && safeSeconds > thresholds.mediumMax) {
    hardReasons.push(`suy nghĩ lâu (${safeSeconds}s) & xem giải thích`);
  } else if (safeSeconds > Math.round(thresholds.mediumMax * 1.6)) {
    hardReasons.push(`suy nghĩ rất lâu (${safeSeconds}s)`);
  }

  if (hardReasons.length > 0) {
    const meta = SM2_RATING_META[3];
    return { ...meta, reason: `Đúng nhưng ${hardReasons[0]}`, thresholds };
  }

  const goodReasons = [];
  if (openedExplanation) goodReasons.push("mở xem giải thích");
  if (canceledAutoNext) goodReasons.push("dừng tự chuyển để xem lại");
  if (safeChanges === 1) goodReasons.push("đổi đáp án 1 lần");
  if (safeSeconds > thresholds.fastMax) goodReasons.push(`suy nghĩ ${safeSeconds}s`);

  if (goodReasons.length > 0) {
    const meta = SM2_RATING_META[4];
    return { ...meta, reason: `Đúng, ${goodReasons[0]}`, thresholds };
  }

  const meta = SM2_RATING_META[5];
  const easyReason =
    studyMode === "flashcard"
      ? `Nhớ nhanh (${safeSeconds}s)`
      : `Đúng nhanh (${safeSeconds}s), không cần trợ giúp`;
  return { ...meta, reason: easyReason, thresholds };
}

/**
 * Giới hạn một giá trị số trong khoảng `[min, max]`.
 * @param {number} val Giá trị cần kẹp.
 * @param {number} min Biên dưới.
 * @param {number} max Biên trên.
 * @returns {number}
 */
function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Chuẩn hóa mốc thời gian đầu vào sang timestamp (ms).
 * @param {Date|string|number} raw Thời điểm đầu vào.
 * @returns {number}
 */
function toTimestampMs(raw) {
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const parsed = Date.parse(String(raw || ""));
  return Number.isFinite(parsed) ? parsed : Date.now();
}

/**
 * Tính toán các trường SM-2 kế tiếp sau một lượt trả lời câu hỏi.
 * @param {Object} prevStat Bản ghi thống kê trước đó của câu hỏi.
 * @param {Object} params `{ isCorrect, quality, now, guardSameDay }`.
 * @returns {{repetitions: number, intervalDays: number, easeFactor: number, nextReviewAt: string, lastReviewedAt: string, lastQuality: number}}
 */
export function computeSm2Update(
  prevStat = {},
  { isCorrect = false, quality, now = new Date(), guardSameDay = false } = {}
) {
  const q = Number.isFinite(Number(quality))
    ? clamp(Math.round(Number(quality)), 0, 5)
    : isCorrect
    ? 4
    : 1;

  const rawEase = Number(prevStat?.easeFactor);
  const prevEase = clamp(Number.isFinite(rawEase) ? rawEase : DEFAULT_EASE_FACTOR, MIN_EASE_FACTOR, MAX_EASE_FACTOR);

  const rawInterval = Number(prevStat?.intervalDays);
  const prevInterval = Number.isFinite(rawInterval) && rawInterval > 0 ? rawInterval : 0;

  const rawReps = Number(prevStat?.repetitions);
  const fallbackReps = Number(prevStat?.countCorrect) > 0 ? Math.min(Number(prevStat.countCorrect), 2) : 0;
  const prevReps = Number.isFinite(rawReps) && rawReps >= 0 ? Math.floor(rawReps) : fallbackReps;

  const nowMs = toTimestampMs(now);
  const nowIso = new Date(nowMs).toISOString();
  const prevDayKey = prevStat?.lastReviewedAt
    ? new Date(toTimestampMs(prevStat.lastReviewedAt)).toISOString().slice(0, 10)
    : "";
  const isSameDay = Boolean(guardSameDay && prevDayKey && prevDayKey === nowIso.slice(0, 10));

  let repetitions = 0;
  let intervalDays = 1;
  let nextEase = prevEase;

  if (q < 3) {
    // Trả lời sai: đưa số lần lặp liên tiếp về 0 và hẹn ôn lại sau 1 ngày
    repetitions = 0;
    intervalDays = 1;
    nextEase = Math.max(MIN_EASE_FACTOR, Math.round((prevEase - 0.2) * 100) / 100);
  } else if (isSameDay && prevReps >= 1 && prevInterval >= 1) {
    // Chống lạm phát khoảng lặp khi làm đúng nhiều lần trong cùng một ngày
    repetitions = prevReps;
    intervalDays = prevInterval;
    const rawDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    const deltaEase = q === 5 ? Math.min(0.05, rawDelta) : rawDelta;
    nextEase = clamp(Math.round((prevEase + deltaEase) * 100) / 100, MIN_EASE_FACTOR, MAX_EASE_FACTOR);
  } else {
    repetitions = prevReps + 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      const baseInterval = prevInterval > 0 ? prevInterval : 6;
      intervalDays = Math.max(1, Math.round(baseInterval * prevEase));
    }
    const deltaEase = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    nextEase = clamp(Math.round((prevEase + deltaEase) * 100) / 100, MIN_EASE_FACTOR, MAX_EASE_FACTOR);
  }

  return {
    repetitions,
    intervalDays,
    easeFactor: nextEase,
    lastReviewedAt: nowIso,
    nextReviewAt: new Date(nowMs + intervalDays * MS_PER_DAY).toISOString(),
    lastQuality: q,
  };
}

/**
 * Kiểm tra một câu hỏi đã gặp có đến hạn ôn tập SM-2 trong ngày hôm nay hay chưa.
 * Dữ liệu cũ chưa có `nextReviewAt` sẽ rơi về heuristic: câu sai hoặc hòa (`countCorrect <= 0`).
 * @param {Object|null} stat Bản ghi thống kê của câu hỏi.
 * @param {Date|string|number} now Thời điểm đối chiếu.
 * @param {Object} options `{ exactNow?: boolean }`.
 * @returns {boolean}
 */
export function isQuestionDueToday(stat, now = new Date(), { exactNow = false } = {}) {
  if (!stat || typeof stat !== "object") return false;
  const meet = Number(stat.countMeet ?? stat.appears_count ?? 0);
  if (meet <= 0) return false;

  const nowDate = new Date(toTimestampMs(now));
  const cutoffMs = exactNow
    ? nowDate.getTime()
    : new Date(
        nowDate.getFullYear(),
        nowDate.getMonth(),
        nowDate.getDate(),
        23,
        59,
        59,
        999
      ).getTime();

  if (stat.nextReviewAt) {
    const dueMs = Date.parse(String(stat.nextReviewAt));
    if (Number.isFinite(dueMs)) {
      return dueMs <= cutoffMs;
    }
  }

  // Fallback tương thích ngược cho câu cũ chưa có trường SM-2
  return Number(stat.countCorrect ?? 0) <= 0;
}

/**
 * Lọc và xếp hạng các câu hỏi đến hạn ôn hôm nay:
 * ưu tiên quá hạn lâu nhất -> hệ số dễ (easeFactor) thấp nhất -> countCorrect thấp nhất.
 * @param {Array} questions Danh sách câu hỏi đầu vào.
 * @param {Object} statsMap Bản đồ thống kê câu hỏi theo id hoặc nội dung.
 * @param {Date|string|number} now Thời điểm đối chiếu.
 * @returns {Array}
 */
export function rankDueQuestions(questions = [], statsMap = {}, now = new Date()) {
  if (!Array.isArray(questions) || !statsMap || typeof statsMap !== "object") return [];
  const nowMs = toTimestampMs(now);

  return questions
    .map((q) => {
      const stat = statsMap[q?.id] || statsMap[q?.question] || null;
      if (!isQuestionDueToday(stat, nowMs)) return null;
      const parsedDue = stat?.nextReviewAt ? Date.parse(String(stat.nextReviewAt)) : NaN;
      const dueMs = Number.isFinite(parsedDue) ? parsedDue : nowMs;
      const ease = Number.isFinite(Number(stat?.easeFactor)) ? Number(stat.easeFactor) : DEFAULT_EASE_FACTOR;
      const corr = Number(stat?.countCorrect ?? 0);
      return { q, dueMs, ease, corr };
    })
    .filter(Boolean)
    .sort((a, b) => a.dueMs - b.dueMs || a.ease - b.ease || a.corr - b.corr)
    .map((item) => item.q);
}
