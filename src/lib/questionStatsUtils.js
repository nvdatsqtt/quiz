/**
 * Module hàm thuần xử lý, chuẩn hóa và đối soát thống kê câu hỏi giữa
 * `users.question_stats` (JSON) và bảng nhật ký `user_question_attempts`.
 * Tách riêng không phụ thuộc Next.js/Turso để kiểm thử tự động độc lập 100%.
 */

import { computeSm2Update } from "./spacedRepetition.js";
import { readOptionIdentity, makeQuestionSnapshot, hasQuestionIdentityMetadata, readQuestionChoices } from "./questionOptionIds.js";

const OPTION_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Kiểm tra các bí danh trong giai đoạn chuyển tiếp, không im lặng chọn một giá trị khi chúng mâu thuẫn.
function readAlias(item, names) {
  const values = names.map((name) => item?.[name]).filter((value) => value !== undefined);
  const value = values.length ? values[0] : null;
  return { value, conflict: values.some((other) => other !== value) };
}

function readStatIdentity(rawItem) {
  const selected = readAlias(rawItem, ["selectedOptionId", "selected_option_id"]);
  const correct = readAlias(rawItem, ["correctOptionId", "correct_option_id"]);
  const revision = readAlias(rawItem, ["questionRevision", "contentRevision", "question_revision", "content_revision"]);
  const selectedOptionId = typeof selected.value === "string" && OPTION_UUID.test(selected.value) ? selected.value : null;
  const correctOptionId = typeof correct.value === "string" && OPTION_UUID.test(correct.value) ? correct.value : null;
  const questionRevision = Number.isSafeInteger(revision.value) && revision.value > 0 ? revision.value : null;
  return {
    selectedOptionId,
    correctOptionId,
    questionRevision,
    identityProvided: selected.value !== null || correct.value !== null || revision.value !== null ||
      selected.conflict || correct.conflict || revision.conflict,
    identityMalformed: selected.conflict || correct.conflict || revision.conflict ||
      (selected.value !== null && selectedOptionId === null) ||
      (correct.value !== null && correctOptionId === null) ||
      (revision.value !== null && questionRevision === null),
  };
}

/**
 * Chuẩn hóa một bản ghi thống kê câu hỏi gửi từ client lên `POST /api/question-stats`.
 * Đảm bảo các caller chỉ gửi `isCorrect: true/false` (như panel câu biến thể) vẫn được
 * nhận diện là đã trả lời (`isAnswered: true`, `isEncountered: true`).
 * @param {Object} rawItem Bản ghi thô từ payload client.
 * @returns {{
 *   isAnswered: boolean,
 *   isEncountered: boolean,
 *   isCorrect: boolean|null,
 *   attemptIndex: number|null,
 *   selectedText: string,
 *   selectedOptionId: string|null,
 *   correctOptionId: string|null,
 *   questionRevision: number|null,
 *   identityProvided: boolean,
 *   identityMalformed: boolean,
 * }}
 */
export function normalizeStatInput(rawItem = {}) {
  const isCorrect =
    rawItem?.isCorrect === true
      ? true
      : rawItem?.isCorrect === false
      ? false
      : null;

  const isAnswered =
    rawItem?.isAnswered === true ||
    (rawItem?.isAnswered !== false && isCorrect !== null);

  const isEncountered = rawItem?.isEncountered === true || isAnswered;
  const attemptIndex = Number.isInteger(rawItem?.attemptIndex)
    ? rawItem.attemptIndex
    : null;

  const rawQuality = Number(rawItem?.quality);
  const quality =
    rawItem?.quality !== null &&
    rawItem?.quality !== undefined &&
    rawItem?.quality !== "" &&
    Number.isFinite(rawQuality)
      ? Math.min(5, Math.max(0, Math.round(rawQuality)))
      : null;

  const rawSeconds = Number(rawItem?.thinkingSeconds);
  const thinkingSeconds =
    rawItem?.thinkingSeconds !== null &&
    rawItem?.thinkingSeconds !== undefined &&
    rawItem?.thinkingSeconds !== "" &&
    Number.isFinite(rawSeconds) &&
    rawSeconds >= 0
      ? Math.round(rawSeconds)
      : null;

  return {
    isAnswered,
    isEncountered,
    isCorrect,
    attemptIndex,
    selectedText: String(rawItem?.selectedText ?? "").slice(0, 400),
    ...readStatIdentity(rawItem),
    quality,
    thinkingSeconds,
    finalizeOnly: Boolean(rawItem?.finalizeOnly),
  };
}

/**
 * Xác thực định danh của một lượt trả lời theo đúng bản nội dung bất biến đã hiển thị.
 * Không dùng vị trí lựa chọn hoặc text của ngân hàng hiện hành để suy ra ID lịch sử.
 * @param {Object} params
 * @param {Object} params.rawItem Lượt trả lời trước khi rút gọn selectedText.
 * @param {Object} params.normalized Kết quả normalizeStatInput.
 * @param {string} params.questionId ID câu do lượt trả lời chỉ định.
 * @param {Object|null} params.revisionSnapshot Bản nội dung đọc từ kho revision đã xác thực hash.
 * @param {string} params.sourceMode Chế độ làm bài; flashcard là tự đánh giá, không chọn phương án.
 * @returns {{ok: boolean, selectedOptionId?: string|null, questionRevision?: number|null, selectedText?: string, error?: string}}
 */
export function validateStatOptionIdentity({
  rawItem = {}, normalized = normalizeStatInput(rawItem),
  questionId = "", revisionSnapshot = null, sourceMode = "quiz",
} = {}) {
  const { selectedOptionId, correctOptionId, questionRevision, identityProvided,
    identityMalformed, isAnswered, isCorrect, selectedText, finalizeOnly } = normalized;
  const conflict = (error) => ({ ok: false, error });
  // Lượt đánh giá bổ sung không được ghi đè identity/text/outcome của attempt đã ghi.
  if (finalizeOnly || !identityProvided) {
    return { ok: true, selectedOptionId: null, questionRevision: null, selectedText };
  }
  if (identityMalformed || !questionRevision || !rawItem.id || String(rawItem.id) !== String(questionId)) {
    return conflict("Định danh phương án hoặc phiên bản câu hỏi không hợp lệ.");
  }
  const identity = readOptionIdentity(revisionSnapshot);
  if (!identity || String(revisionSnapshot.id) !== String(questionId) || identity.revision !== questionRevision) {
    return conflict("Không xác minh được phiên bản câu hỏi đã làm.");
  }
  if (correctOptionId !== null && correctOptionId !== identity.correctOptionId) {
    return conflict("Định danh đáp án đúng không khớp phiên bản câu hỏi đã làm.");
  }
  if (!isAnswered || sourceMode === "flashcard") {
    if (selectedOptionId !== null) {
      return conflict("Lượt bỏ qua hoặc tự đánh giá không được ghi nhận một phương án đã chọn.");
    }
    return { ok: true, selectedOptionId: null, questionRevision, selectedText };
  }
  if (selectedOptionId === null) {
    return conflict("Thiếu định danh phương án đã chọn của phiên bản câu hỏi.");
  }
  const selectedIndex = identity.optionIds.indexOf(selectedOptionId);
  if (selectedIndex < 0) return conflict("Phương án không tồn tại trong phiên bản câu hỏi đã làm.");
  const versionText = identity.options[selectedIndex];
  // So khớp toàn bộ text trước khi rút gọn cho nhật ký; không dùng prefix hay index của đề đã shuffle.
  if (typeof rawItem.selectedText !== "string" || rawItem.selectedText !== versionText) {
    return conflict("Nội dung phương án đã chọn không khớp phiên bản câu hỏi đã làm.");
  }
  if (isCorrect !== (selectedOptionId === identity.correctOptionId)) {
    return conflict("Kết quả lượt làm không khớp đáp án đúng của phiên bản câu hỏi.");
  }
  return { ok: true, selectedOptionId, questionRevision, selectedText };
}

/**
 * Ghi nhận lựa chọn từ chính câu biến thể đang hiển thị, giữ cặp text-ID và revision.
 * Dữ liệu legacy/bản AI tạm chưa có ID chỉ được dùng text duy nhất, không tự tạo UUID.
 * @param {Object} question Câu biến thể đang hiển thị.
 * @param {number} index Vị trí người dùng vừa chọn trên chính câu này.
 * @returns {Object|null} Định danh lựa chọn và kết quả, null khi dữ liệu không đủ nhất quán.
 */
export function buildVariantAttempt(question, index) {
  const options = Array.isArray(question?.options) ? question.options : [];
  if (!question?.id || !Number.isInteger(index) || index < 0 || index >= options.length) return null;
  const selectedText = options[index];
  if (typeof selectedText !== "string") return null;
  const identity = readOptionIdentity(question);
  if (hasQuestionIdentityMetadata(question) && !identity) return null;
  if (!identity && !readQuestionChoices(question)) return null;
  const selectedOptionId = identity ? identity.optionIds[index] : null;
  if (identity && (!OPTION_UUID.test(selectedOptionId) || !OPTION_UUID.test(identity.correctOptionId))) return null;
  return {
    selectedText,
    selectedOptionId,
    questionRevision: identity?.revision ?? null,
    correctOptionId: identity?.correctOptionId ?? null,
    questionSnapshot: identity ? makeQuestionSnapshot(question) : null,
    isCorrect: identity ? selectedOptionId === identity.correctOptionId : selectedText === question.answer,
  };
}

/**
 * Gộp dữ liệu `users.question_stats` với bản đồ tổng hợp `exactAttemptsMap`
 * từ bảng `user_question_attempts` cho toàn bộ câu hỏi của một môn học.
 * Ưu tiên giữ đồng bộ số lượt tối đa để màn chọn đề và Learning Hub luôn khớp nhau.
 * @param {Object} params
 * @param {Array<Object>} params.stats Mảng bản ghi từ `users.question_stats`.
 * @param {Array<Object>} params.subjectQuestions Danh sách câu hỏi của môn (`{ id, question }`).
 * @param {Map<string, {correct: number, wrong: number}>} params.exactAttemptsMap Tổng số lượt đúng/sai theo `question_id`.
 * @returns {Array<Object>} Mảng thống kê trả về cho API GET `/api/question-stats`.
 */
export function mergeQuestionStatsWithAttempts({
  stats = [],
  subjectQuestions = [],
  exactAttemptsMap = new Map(),
} = {}) {
  const qById = new Map(
    (Array.isArray(subjectQuestions) ? subjectQuestions : []).map((q) => [
      String(q.id),
      q,
    ])
  );
  const seenIds = new Set();
  const statsResponse = [];

  (Array.isArray(stats) ? stats : []).forEach((item) => {
    if (!item || !item.id) return;
    const qid = String(item.id);
    const qMatch = qById.get(qid);
    if (!qMatch) return;

    seenIds.add(qid);
    const exact = exactAttemptsMap.get(qid);
    const exactCorrect = exact ? Math.max(0, Number(exact.correct || 0)) : null;
    const exactWrong = exact ? Math.max(0, Number(exact.wrong || 0)) : null;
    const exactTotal = exact ? exactCorrect + exactWrong : 0;

    const storedMeet = Math.max(0, Number(item.countMeet || 0));
    const storedNet = Number(item.countCorrect || 0);
    // Nếu bảng nhật ký có nhiều lượt hơn JSON cũ thì lấy theo số lượt thực tế đầy đủ hơn
    const useExactTotals = exact !== undefined && exactTotal > storedMeet;
    const countMeet = useExactTotals ? exactTotal : storedMeet;
    const countCorrect = useExactTotals ? exactCorrect - exactWrong : storedNet;

    statsResponse.push({
      id: qMatch.id,
      question_text: qMatch.question,
      appears_count: countMeet,
      wrong_count: countCorrect < 0 ? -countCorrect : 0,
      countMeet,
      countCorrect,
      correctAttempts: exact ? exactCorrect : undefined,
      wrongAttempts: exact ? exactWrong : undefined,
      nextReviewAt: item.nextReviewAt || null,
      intervalDays: Number.isFinite(Number(item.intervalDays))
        ? Number(item.intervalDays)
        : 0,
      easeFactor: Number.isFinite(Number(item.easeFactor))
        ? Number(item.easeFactor)
        : 2.5,
      repetitions: Number.isFinite(Number(item.repetitions))
        ? Number(item.repetitions)
        : 0,
      recentOutcomes: item.recentOutcomes || [],
      lastReviewedAt: item.lastReviewedAt || null,
      lastQuality: Number.isFinite(Number(item.lastQuality))
        ? Number(item.lastQuality)
        : null,
    });
  });

  // Bổ sung các câu chỉ mới có lượt làm trong user_question_attempts (ví dụ backfill hoặc làm biến thể)
  for (const [qid, exact] of exactAttemptsMap.entries()) {
    if (seenIds.has(qid)) continue;
    const qMatch = qById.get(qid);
    if (!qMatch) continue;

    const correct = Math.max(0, Number(exact.correct || 0));
    const wrong = Math.max(0, Number(exact.wrong || 0));
    const total = correct + wrong;
    const net = correct - wrong;

    statsResponse.push({
      id: qMatch.id,
      question_text: qMatch.question,
      appears_count: total,
      wrong_count: net < 0 ? -net : 0,
      countMeet: total,
      countCorrect: net,
      correctAttempts: correct,
      wrongAttempts: wrong,
      nextReviewAt: null,
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      lastReviewedAt: null,
    });
  }

  return statsResponse;
}

/**
 * Đối soát và bổ sung `users.question_stats` từ chuỗi `attemptRows` (đã sắp xếp `answered_at ASC`).
 * Giữ nguyên các bản ghi cũ đã đủ/lớn hơn; chỉ tái tính những câu bị thiếu hoặc có
 * `countMeet < attempts.length` để bảo toàn hoàn toàn lịch SM-2 đã ghi nhận.
 * @param {Array<Object>} existingStats Mảng thống kê hiện tại trong `users.question_stats`.
 * @param {Array<Object>} attemptRows Các dòng từ `user_question_attempts` của người dùng (`answered_at ASC`).
 * @returns {{ nextStats: Array<Object>, updatedCount: number }}
 */
export function reconcileUserStatsFromAttempts(
  existingStats = [],
  attemptRows = []
) {
  const nextStats = (Array.isArray(existingStats) ? existingStats : []).map(
    (entry) => ({ ...entry })
  );
  const indexById = new Map();
  nextStats.forEach((entry, idx) => {
    if (entry && entry.id) indexById.set(String(entry.id), idx);
  });

  // Gom nhóm attempt theo question_id nhưng giữ thứ tự thời gian tăng dần
  const attemptsByQid = new Map();
  for (const row of Array.isArray(attemptRows) ? attemptRows : []) {
    if (!row || !row.question_id) continue;
    const qid = String(row.question_id);
    if (!attemptsByQid.has(qid)) attemptsByQid.set(qid, []);
    attemptsByQid.get(qid).push(row);
  }

  let updatedCount = 0;

  for (const [qid, rows] of attemptsByQid.entries()) {
    const existingIdx = indexById.get(qid);
    const existing = existingIdx !== undefined ? nextStats[existingIdx] : null;
    const existingMeet = existing ? Number(existing.countMeet || 0) : 0;

    if (existing && existingMeet >= rows.length) {
      continue;
    }

    // Tái tính chỉ số tổng hợp và lịch SM-2 từ chuỗi attempt đã sắp xếp theo thời gian
    const rebuilt = {
      id: qid,
      countMeet: 0,
      countCorrect: 0,
      correctCount: 0,
      wrongCount: 0,
      skipCount: Number(existing?.skipCount || 0),
      regressedCount: 0,
      recentOutcomes: [],
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
    };

    for (const row of rows) {
      const isCorrect = Number(row.is_correct) === 1;
      rebuilt.countMeet += 1;
      if (isCorrect) {
        rebuilt.countCorrect += 1;
        rebuilt.correctCount += 1;
        rebuilt.recentOutcomes.push("C");
      } else {
        const prev = rebuilt.recentOutcomes[rebuilt.recentOutcomes.length - 1];
        if (prev === "C") rebuilt.regressedCount += 1;
        rebuilt.countCorrect -= 1;
        rebuilt.wrongCount += 1;
        rebuilt.recentOutcomes.push("W");
      }
      if (rebuilt.recentOutcomes.length > 15) {
        rebuilt.recentOutcomes = rebuilt.recentOutcomes.slice(-15);
      }

      const sm2Date = row.answered_at ? new Date(row.answered_at) : new Date();
      const sm2Now = Number.isNaN(sm2Date.getTime()) ? new Date() : sm2Date;
      const sm2 = computeSm2Update(rebuilt, { isCorrect, now: sm2Now });
      Object.assign(rebuilt, sm2);
    }

    if (existingIdx !== undefined) {
      nextStats[existingIdx] = rebuilt;
    } else {
      indexById.set(qid, nextStats.length);
      nextStats.push(rebuilt);
    }
    updatedCount += 1;
  }

  return { nextStats, updatedCount };
}

/**
 * Tái tính lại `users.question_stats` cho đúng tập câu hỏi bị ảnh hưởng sau khi xóa một lượt làm bài.
 * - Các câu hỏi không thuộc `affectedQuestionIds` được giữ nguyên hoàn toàn.
 * - Với câu hỏi bị ảnh hưởng nhưng không còn dòng nào trong `remainingAttemptRows`: xóa khỏi `nextStats`
 *   để quay về trạng thái *Chưa gặp*.
 * - Với câu hỏi vẫn còn lượt làm trong `remainingAttemptRows` (đã sắp xếp `answered_at ASC`):
 *   tính lại đầy đủ chỉ số đếm, chuỗi kết quả gần đây và lịch SM-2.
 *
 * @param {Array<Object>} existingStats Mảng thống kê hiện tại trong `users.question_stats`.
 * @param {Array<string>} affectedQuestionIds Danh sách UUID câu hỏi thuộc lượt làm vừa xóa.
 * @param {Array<Object>} remainingAttemptRows Các dòng `user_question_attempts` còn lại của những câu đó (`answered_at ASC`).
 * @returns {{ nextStats: Array<Object>, removedCount: number, rebuiltCount: number }}
 */
export function rebuildAffectedUserStatsAfterDeletion(
  existingStats = [],
  affectedQuestionIds = [],
  remainingAttemptRows = []
) {
  const affectedSet = new Set(
    (Array.isArray(affectedQuestionIds) ? affectedQuestionIds : [])
      .map((id) => String(id || "").trim())
      .filter(Boolean)
  );

  if (affectedSet.size === 0) {
    return {
      nextStats: Array.isArray(existingStats) ? [...existingStats] : [],
      removedCount: 0,
      rebuiltCount: 0,
    };
  }

  // Giữ nguyên các câu hỏi không liên quan đến lượt thi vừa xóa
  const nextStats = (Array.isArray(existingStats) ? existingStats : [])
    .filter((entry) => entry && entry.id && !affectedSet.has(String(entry.id)))
    .map((entry) => ({ ...entry }));

  const existingIdSet = new Set(
    (Array.isArray(existingStats) ? existingStats : [])
      .filter((entry) => entry && entry.id)
      .map((entry) => String(entry.id))
  );

  // Gom các dòng attempt còn lại theo từng question_id giữ thứ tự thời gian tăng dần
  const remainingByQid = new Map();
  for (const row of Array.isArray(remainingAttemptRows) ? remainingAttemptRows : []) {
    if (!row || !row.question_id) continue;
    const qid = String(row.question_id);
    if (!affectedSet.has(qid)) continue;
    if (!remainingByQid.has(qid)) remainingByQid.set(qid, []);
    remainingByQid.get(qid).push(row);
  }

  let removedCount = 0;
  let rebuiltCount = 0;

  for (const qid of affectedSet) {
    const rows = remainingByQid.get(qid) || [];
    if (rows.length === 0) {
      if (existingIdSet.has(qid)) {
        removedCount += 1;
      }
      continue;
    }

    // Dựng lại toàn bộ chỉ số và lịch SM-2 từ các lần trả lời còn tồn tại
    const rebuilt = {
      id: qid,
      countMeet: 0,
      countCorrect: 0,
      correctCount: 0,
      wrongCount: 0,
      skipCount: 0,
      regressedCount: 0,
      recentOutcomes: [],
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
    };

    for (const row of rows) {
      const isCorrect = Number(row.is_correct) === 1;
      rebuilt.countMeet += 1;
      if (isCorrect) {
        rebuilt.countCorrect += 1;
        rebuilt.correctCount += 1;
        rebuilt.recentOutcomes.push("C");
      } else {
        const prev = rebuilt.recentOutcomes[rebuilt.recentOutcomes.length - 1];
        if (prev === "C") rebuilt.regressedCount += 1;
        rebuilt.countCorrect -= 1;
        rebuilt.wrongCount += 1;
        rebuilt.recentOutcomes.push("W");
      }
      if (rebuilt.recentOutcomes.length > 15) {
        rebuilt.recentOutcomes = rebuilt.recentOutcomes.slice(-15);
      }

      const sm2Date = row.answered_at ? new Date(row.answered_at) : new Date();
      const sm2Now = Number.isNaN(sm2Date.getTime()) ? new Date() : sm2Date;
      const sm2 = computeSm2Update(rebuilt, { isCorrect, now: sm2Now });
      Object.assign(rebuilt, sm2);
    }

    nextStats.push(rebuilt);
    rebuiltCount += 1;
  }

  return { nextStats, removedCount, rebuiltCount };
}
