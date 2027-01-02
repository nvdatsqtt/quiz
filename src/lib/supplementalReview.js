import { createHash } from "node:crypto";
import { computeSm2Update, evaluateAutoSm2Quality } from "./spacedRepetition.js";

/**
 * Chấm đúng bản câu kiểm tra nhanh đã hiển thị, kể cả khi giáo trình đã đổi.
 * @param {object} check Nội dung, vị trí đáp án và lựa chọn trong chuyên đề.
 * @returns {object|null} Câu có khóa riêng theo nội dung hoặc null nếu dữ liệu thiếu.
 */
export function theoryAnswer(check) {
  const { topicKey, question, options, answerIndex, selected } = check || {};
  if (!topicKey || !question || !Array.isArray(options) || options.length < 2 ||
      ![answerIndex, selected].every(i => Number.isInteger(i) && i >= 0 && i < options.length)) return null;
  const key = createHash("sha256").update(JSON.stringify([topicKey, question, options, answerIndex])).digest("hex");
  return { key, question: { question, options }, selected: String(selected), correct: selected === answerIndex };
}

/**
 * @param {object} quiz Bộ đề lấy từ máy chủ.
 * @param {object} answer ID câu, phiên bản và ID lựa chọn.
 * @returns {object|null} Kết quả theo khóa bất biến, bỏ qua câu chưa chọn.
 */
export function customAnswer(quiz, answer) {
  const q = quiz.questions.find(item => item.id === answer?.questionId);
  if (!q || q.revision !== answer.questionRevision ||
      !q.options.some(option => option.id === answer.selectedOptionId)) return null;
  return {
    key: JSON.stringify([quiz.id, q.id, q.revision]), question: q,
    selected: answer.selectedOptionId, correct: answer.selectedOptionId === q.correct_option_id,
  };
}

/**
 * Ghi trong giao dịch của bên gọi. Một câu chỉ có một lựa chọn đã chốt trong mỗi lượt.
 * @param {object} tx Giao dịch ghi đang mở.
 * @param {object} event Người học, nguồn, mã lượt, thời điểm và câu đã xác minh.
 * @returns {Promise<object>} Lịch ôn của lượt hoặc thông báo xung đột lựa chọn.
 */
export async function recordSupplement(tx, { username, subject, kind, run, answer, at, seconds }) {
  const identity = [username, subject, kind, answer.key];
  const where = "username=? AND subject=? AND kind=? AND item_key=?";
  const previous = await tx.execute({
    sql: `SELECT run_id, selected, schedule FROM study_extra_reviews WHERE ${where} AND run_id=?`,
    args: [...identity, run],
  });
  const prior = previous.rows[0];
  if (prior) return prior.selected === answer.selected
    ? { duplicate: true, schedule: JSON.parse(prior.schedule) } : { conflict: true };

  // Gửi lại sau khi mất mạng có thể đảo thứ tự. Chỉ dựng lại từ thời điểm chèn.
  const earlier = await tx.execute({
    sql: `SELECT schedule, correct FROM study_extra_reviews WHERE ${where}
          AND (answered_at,run_id) < (?,?) ORDER BY answered_at DESC,run_id DESC LIMIT 1`,
    args: [...identity, at, run],
  });
  let base = JSON.parse(earlier.rows[0]?.schedule || "{}");
  const quality = evaluateAutoSm2Quality({
    isCorrect: answer.correct, question: answer.question, thinkingSeconds: seconds ?? 0,
    wasRegressed: !answer.correct && earlier.rows[0]?.correct === 1,
  }).quality;
  const rating = seconds == null && quality === 5 ? 4 : quality;
  const schedule = computeSm2Update(base, { isCorrect: answer.correct, quality: rating, guardSameDay: true, now: at });
  await tx.execute({
    sql: `INSERT INTO study_extra_reviews
          (username,subject,kind,item_key,run_id,answered_at,selected,correct,quality,schedule)
          VALUES(?,?,?,?,?,?,?,?,?,?)`,
    args: [...identity, run, at, answer.selected, Number(answer.correct), rating, JSON.stringify(schedule)],
  });
  const later = await tx.execute({
    sql: `SELECT run_id, answered_at, correct, quality FROM study_extra_reviews WHERE ${where}
          AND (answered_at,run_id) > (?,?) ORDER BY answered_at,run_id`,
    args: [...identity, at, run],
  });
  base = schedule;
  for (const row of later.rows) {
    base = computeSm2Update(base, {
      isCorrect: !!row.correct, quality: row.quality, guardSameDay: true, now: row.answered_at,
    });
    await tx.execute({
      sql: `UPDATE study_extra_reviews SET schedule=? WHERE ${where} AND run_id=?`,
      args: [JSON.stringify(base), ...identity, row.run_id],
    });
  }
  return { duplicate: false, schedule };
}
