import { learningDay } from "./learningTime.js";

/** Trả về số phiên đúng độc lập liên tiếp và mức vững từ lịch sử theo thứ tự thời gian. */
export function masteryEvidence(attempts = []) {
  const sessions = new Set();
  const days = new Set();
  for (let i = attempts.length - 1; i >= 0; i--) {
    const a = attempts[i];
    if (a.sourceMode === "flashcard") continue;
    if (!a.isCorrect || a.guessed || a.assisted) break;
    if (a.instantRepeat) continue;
    const date = learningDay(a.answeredAt || NaN);
    const session = a.sourceRef || a.answeredAt;
    if (!date || !session || sessions.has(session)) continue;
    sessions.add(session);
    days.add(date);
    if (sessions.size >= 3 && days.size >= 2) break;
  }
  return { independentCorrect: sessions.size, provisional: sessions.size>=3 && days.size<2, mastered: sessions.size >= 3 && days.size >= 2 };
}

/** Nhận thống kê một câu. Ưu tiên diễn biến gần đây, dùng điểm ròng khi thiếu nhật ký. */
export function needsReview(stat = {}) {
  const recent = stat?.recentOutcomes || [];
  if (stat?.guessed || stat?.assisted) return true;
  if (!recent.length) return Number(stat?.countCorrect) < 0;
  if (recent.at(-1) === "W" || recent.slice(-5).filter(x => x === "W").length >= 2) return true;
  return recent.join("").includes("CW") && recent.slice(-3).includes("W");
}

/**
 * @param {Array} reps Các câu đại diện riêng biệt kèm kết quả mới nhất.
 * @param {number} percent Tỷ lệ cần đạt ở giai đoạn đầu.
 * @returns {object} Số câu đã gặp, đúng gần nhất và ngưỡng làm tròn lên.
 */
export function topicScore(reps,percent=80){
  const total=reps.length;
  const seen=reps.filter(q=>q.seen).length;
  const correct=reps.filter(q=>q.correct).length;
  return {total,seen,correct,minimum:Math.ceil(total*percent/100)};
}
