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

/**
 * @param {Array} pool Câu trong chuyên đề, mỗi câu mang kết quả độc lập gần nhất.
 * @param {number} threshold Tỷ lệ đúng đại diện để mở biến thể.
 * @returns {object} Độ phủ nhóm và từng loại câu, không chuyển điểm giữa các mã câu.
 */
export function topicProgress(pool, threshold=80) {
  const reps=pool.filter(q=>!q.variant);
  const variants=pool.filter(q=>q.variant);
  const roots=new Set();
  const covered=new Set();
  for(const q of pool) {
    // Biến thể có thể thuộc chuyên đề khác câu gốc. Chỉ đếm nhóm, không cấp điểm cho gốc.
    const root=q.variant && q.parent ? q.parent : q.id;
    roots.add(root);
    if(q.seen) covered.add(root);
  }
  return {...topicScore(reps,threshold),groupsTotal:roots.size,groupsSeen:covered.size,
    variants:variants.length,variantsSeen:variants.filter(q=>q.seen).length,
    mastered:reps.filter(q=>q.mastered).length,provisional:reps.filter(q=>q.provisional).length};
}

/**
 * @param {Array} pool Kết quả của các câu trong phạm vi được phép luyện.
 * @param {string} phase Giai đoạn học.
 * @returns {Array} Danh sách mới theo ưu tiên, không thay đổi lịch ôn.
 */
export function stageCandidates(pool,phase) {
  if(phase==="variants") return pool.filter(q=>q.variant&&!q.seen);
  if(phase==="review") {
    const weight=q=>Number(q.due)*4+Number(q.weak||(q.quality!=null&&q.quality<=3))*2+Number(!q.mastered);
    return pool.filter(q=>q.seen && (q.due || (!q.variant&&!q.mastered&&!q.provisional)))
      .sort((a,b)=>weight(b)-weight(a)||a.last-b.last);
  }
  return pool.filter(q=>!q.variant&&!q.correct)
    .sort((a,b)=>Number(a.seen)-Number(b.seen)||a.last-b.last);
}

/**
 * Xác định số câu mục tiêu cho chế độ luyện tập thông minh theo mục tiêu giai đoạn:
 * - Quy tắc 1: nếu số câu đại diện chưa đúng <= smartThreshold (25), chọn đủ toàn bộ câu chưa đúng
 *   để tránh tạo phiên quá ngắn khi chỉ còn thiếu 1-3 câu để chạm mốc.
 * - Quy tắc 2: nếu số câu đại diện chưa đúng > smartThreshold (> 25), chỉ chọn vừa đủ số câu
 *   cần để đạt mục tiêu giai đoạn (thường 80%); nếu không còn thiếu mục tiêu thì dùng batch vừa sức.
 * @param {object} params
 * @param {number} params.missingCount Số câu đại diện chưa đúng gần nhất.
 * @param {number} params.needToGoal Số câu còn thiếu để đạt mốc giai đoạn.
 * @param {number} params.smartThreshold Ngưỡng tối đa để gộp trọn trong 1 lượt (mặc định 25).
 * @param {number} params.smartBatchSize Kích thước lượt dự phòng khi không còn thiếu mục tiêu (mặc định 20).
 * @returns {number}
 */
export function resolveStageSmartTargetCount({
  missingCount = 0,
  needToGoal = 0,
  smartThreshold = 25,
  smartBatchSize = 20,
} = {}) {
  const safeMissing = Math.max(0, Number(missingCount) || 0);
  if (safeMissing === 0) return 0;
  if (safeMissing <= smartThreshold) {
    return safeMissing;
  }
  const safeNeed = Math.max(0, Number(needToGoal) || 0);
  if (safeNeed > 0) {
    return Math.min(safeNeed, safeMissing);
  }
  return Math.min(smartBatchSize, safeMissing);
}
