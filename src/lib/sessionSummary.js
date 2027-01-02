const count = value => (value?.rep || 0) + (value?.variant || 0) + (value?.review || 0);

/**
 * Tổng hợp lịch tại thời điểm xem, kể cả khi bài kéo dài qua nhiều buổi.
 * @param {object} view Lịch và số lượt đã ghi nhận khi mở kế hoạch.
 * @param {number[]} times Mốc trả lời mới trong phiên, không gồm câu khôi phục.
 * @param {number} now Thời điểm xem theo mili giây.
 * @returns {object} Buổi hiện tại, buổi tới, số lượt ngoài giờ và vượt chỉ tiêu.
 */
export function sessionSummary(view, times = [], now = Date.now()) {
  const slots = view.schedule || (view.next ? [view.next] : []);
  const next = slots.find(s => !s.busy && s.end > now) || null;
  const current = next && next.start <= now ? next : null;
  let outside = view.outsideAttempts || 0;
  let finished = count(current?.actual);
  for (const time of times) {
    const slot = slots.find(s => !s.busy && s.start <= time && time < s.end);
    if (!slot) outside++;
    else if (slot === current) finished++;
  }
  const goal = count(current?.quota);
  const complete = goal > 0 && finished >= goal;
  return { next, current, outside, finished, goal, complete, extra: complete ? finished - goal : 0 };
}
