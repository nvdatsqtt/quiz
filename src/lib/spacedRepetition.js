/**
 * Module thuần JavaScript cài đặt thuật toán Lặp lại ngắt quãng (Spaced Repetition — SM-2)
 * trên dữ liệu `users.question_stats` sẵn có (không làm thay đổi schema bảng `users`).
 */

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const MAX_EASE_FACTOR = 3.0;
export const MS_PER_DAY = 86_400_000;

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
 * @param {Object} params `{ isCorrect, quality, now }`.
 * @returns {{repetitions: number, intervalDays: number, easeFactor: number, nextReviewAt: string, lastReviewedAt: string}}
 */
export function computeSm2Update(prevStat = {}, { isCorrect = false, quality, now = new Date() } = {}) {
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

  let repetitions = 0;
  let intervalDays = 1;
  let nextEase = prevEase;

  if (q < 3) {
    // Trả lời sai: đưa số lần lặp liên tiếp về 0 và hẹn ôn lại sau 1 ngày
    repetitions = 0;
    intervalDays = 1;
    nextEase = Math.max(MIN_EASE_FACTOR, Math.round((prevEase - 0.2) * 100) / 100);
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

  const nowMs = toTimestampMs(now);
  return {
    repetitions,
    intervalDays,
    easeFactor: nextEase,
    lastReviewedAt: new Date(nowMs).toISOString(),
    nextReviewAt: new Date(nowMs + intervalDays * MS_PER_DAY).toISOString(),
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
