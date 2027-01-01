/**
 * Tập hợp hàm thuần chuẩn hóa dữ liệu câu trả lời trong lịch sử lượt thi.
 * Giúp bảo toàn chính xác phương án học viên đã chọn bất kể thứ tự options
 * đã bị xáo trộn ở client khi làm bài.
 */

import { stripHTMLTags } from "./hintUtils.js";
import { makeQuestionSnapshot, readOptionIdentity, parseQuestionArray } from "./questionOptionIds.js";

/**
 * Lưu đúng lựa chọn theo thứ tự hiển thị và bản nội dung học viên thực sự đã thấy.
 * Trường legacy được giữ nguyên; phiên có định danh sử dụng ID và revision.
 * @param {Array<Object>} questions Danh sách câu hỏi của phiên.
 * @param {Record<number, Object>} progressObj Tiến trình theo vị trí câu hỏi.
 * @returns {Array<Object>} Các mục lịch sử có snapshot nếu đủ dữ liệu.
 */
export function serializeAttemptQuestions(questions, progressObj) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q, idx) => {
    const progress = progressObj?.[idx];
    const identity = readOptionIdentity(q);
    const options = identity?.options ?? parseQuestionArray(q?.options) ?? [];
    const rawText = progress?.selectedOption;
    const hasText = rawText !== null && rawText !== undefined && rawText !== "";
    const rawId = progress?.selectedOptionId ?? progress?.selected_option_id;
    const hasAnswer = Boolean(progress?.isAnswered && (hasText || rawId));
    let selectedIndex = -1;
    if (hasAnswer) {
      if (rawId && identity) {
        selectedIndex = identity.optionIds.indexOf(rawId);
        // Nếu ID và văn bản cùng có nhưng mâu thuẫn, giữ bằng chứng cũ, không đoán vị trí.
        if (selectedIndex >= 0 && hasText && options[selectedIndex] !== rawText) {
          selectedIndex = -1;
        }
      } else if (hasText) {
        selectedIndex = uniqueTextIndex(options, String(rawText), false);
      }
    }
    const item = {
      id: q?.id,
      selected: hasAnswer ? selectedIndex : -1,
      selectedText: hasAnswer
        ? (hasText ? String(rawText) : options[selectedIndex] ?? null)
        : null,
    };
    const snapshot = makeQuestionSnapshot(q);
    if (snapshot) {
      item.questionSnapshot = snapshot;
      if (hasAnswer && typeof progress.isCorrect === "boolean") {
        item.isCorrect = progress.isCorrect;
      }
    }
    // Không dùng -1 để đánh đồng lựa chọn không đối chiếu được với câu thực sự bỏ qua.
    if (hasAnswer && selectedIndex < 0) item.provenance = "unresolved";
    if (identity) {
      item.selectedOptionId = hasAnswer && selectedIndex >= 0
        ? identity.optionIds[selectedIndex]
        : (hasAnswer && typeof rawId === "string" ? rawId : null);
      item.correctOptionId = identity.correctOptionId;
      item.contentRevision = identity.revision;
      item.questionRevision = identity.revision;
      item.optionOrderIds = [...identity.optionIds];
    }
    return item;
  });
}

/** Khớp văn bản duy nhất, không suy vị trí khi nội dung cũ đã thay đổi. */
function uniqueTextIndex(options, text, allowNormalization) {
  if (!Array.isArray(options) || typeof text !== "string" || !text) return -1;
  const matches = options.flatMap((option, idx) => option === text ? [idx] : []);
  if (matches.length) return matches.length === 1 ? matches[0] : -1;
  if (!allowNormalization) return -1;
  const cleaned = stripHTMLTags(text);
  if (!cleaned) return -1;
  const normalized = options.flatMap((option, idx) => stripHTMLTags(option) === cleaned ? [idx] : []);
  return normalized.length === 1 ? normalized[0] : -1;
}

/** Đọc revision lịch sử; giá trị không hợp lệ hoặc mâu thuẫn không được coi là một phiên bản. */
export function readHistoryRevision(item) {
  if (!item || typeof item !== "object") return null;
  const raw = item.questionRevision ?? item.contentRevision ?? item.question_revision;
  const revision = Number(raw);
  if (!Number.isSafeInteger(revision) || revision < 1) return null;
  for (const value of [item.questionRevision, item.contentRevision, item.question_revision]) {
    if (value != null && Number(value) !== revision) return null;
  }
  return revision;
}

/** Bỏ qua thực sự phải có bằng chứng rõ; bản ghi không khớp thuộc nhóm không xác định. */
function isExplicitSkip(item) {
  if (!item || item.provenance === "unresolved" || item.provenance === "legacy_unresolved" ||
      item.selectedOptionId || typeof item.isCorrect === "boolean") return false;
  if (item.selectedText != null && item.selectedText !== "") return false;
  return item.selected === -1;
}

/**
 * Chỉ khớp theo ID hoặc văn bản duy nhất; index legacy chỉ hợp lệ khi có thứ tự phiên thi.
 * @param {string[]} dbOptions Mảng phương án.
 * @param {Object} item Mục lịch sử.
 * @param {Object} [settings] ID song song và tùy chọn xác minh thứ tự phiên.
 * @returns {number} Chỉ số phương án hoặc -1 nếu chưa xác minh được.
 */
export function resolveHistoryChoiceIndex(dbOptions, item, {
  optionIds = null, allowIndex = false, allowNormalization = true,
} = {}) {
  if (!Array.isArray(dbOptions) || dbOptions.length === 0 || !item || isExplicitSkip(item)) return -1;
  if (item.selectedOptionId) {
    if (!Array.isArray(optionIds)) return -1;
    const idx = optionIds.indexOf(item.selectedOptionId);
    if (idx < 0 || optionIds.lastIndexOf(item.selectedOptionId) !== idx) return -1;
    if (typeof item.selectedText === "string" && item.selectedText &&
        dbOptions[idx] !== item.selectedText) return -1;
    return idx;
  }
  if (typeof item.selectedText === "string" && item.selectedText) {
    return uniqueTextIndex(dbOptions, item.selectedText, allowNormalization);
  }
  if (Object.prototype.hasOwnProperty.call(item, "selectedText") && item.selectedText == null) {
    return -1;
  }
  // optionOrderIds là thứ tự hiển thị thật đã lưu, không phải thứ tự DB hiện tại.
  if (Array.isArray(item.optionOrderIds) && Array.isArray(optionIds) &&
      Number.isInteger(item.selected) && item.selected >= 0 && item.selected < item.optionOrderIds.length) {
    const id = item.optionOrderIds[item.selected];
    const index = optionIds.indexOf(id);
    return id && index >= 0 && optionIds.lastIndexOf(id) === index ? index : -1;
  }
  if (allowIndex && Number.isInteger(item.selected) && item.selected >= 0 &&
      item.selected < dbOptions.length) return item.selected;
  return -1;
}

/**
 * Đối chiếu nhật ký đã được lưu đúng mục, không tính lại điểm đã chấm.
 * Khi text đã cắt hoặc không cùng revision/ID thì không suy luận từ khớp tiền tố.
 */
function verifiedStoredOutcome(item, attempt) {
  if (!item || !attempt || String(attempt.question_id) !== String(item.id)) return null;
  const value = Number(attempt.is_correct);
  if (attempt.is_correct == null || (value !== 0 && value !== 1)) return null;
  const revision = readHistoryRevision(item);
  const byId = item.selectedOptionId && attempt.selected_option_id === item.selectedOptionId &&
    revision && Number(attempt.question_revision) === revision;
  const byText = typeof item.selectedText === "string" && item.selectedText.length > 0 &&
    item.selectedText === attempt.selected_text && item.selectedText.length < 400;
  return byId || byText ? Boolean(value) : null;
}

/**
 * Dựng câu lịch sử từ revision bất biến (ưu tiên) hoặc snapshot của phiên.
 * Revision 1 chỉ là bản tham chiếu đối với lịch sử legacy; không chấm lại bằng nội dung hiện hành.
 * @param {Object} item Mục lịch sử.
 * @param {Object|null} current Câu hỏi hiện hành, dùng làm tham chiếu khi không có phiên bản.
 * @param {Object|null} revisionSnapshot Revision cần đọc (baseline 1 cho legacy).
 * @param {Object|null} storedAttempt Nhật ký đáp án đã lưu đúng mục.
 * @returns {Object} Nội dung, trạng thái và nguồn bằng chứng cho API/UI.
 */
export function resolveHistoryDetail(item, current = null, revisionSnapshot = null, storedAttempt = null) {
  const revision = readHistoryRevision(item);
  const declaresRevision = item?.questionRevision != null || item?.contentRevision != null ||
    item?.question_revision != null;
  const safeSnapshot = (value) => {
    if (!value || String(value.id) !== String(item?.id)) return null;
    return makeQuestionSnapshot(value);
  };
  const saved = safeSnapshot(item?.questionSnapshot);
  const archived = safeSnapshot(revisionSnapshot);
  const archiveIdentity = readOptionIdentity(archived);
  const savedIdentity = readOptionIdentity(saved);
  let question = null;
  let provenance = "unresolved";
  let allowIndex = false;
  let authoritative = false;
  if (revision && archiveIdentity?.revision === revision) {
    question = archived;
    // Tái dựng đúng thứ tự từng phương án đã hiển thị nếu phiên lưu đủ bộ ID.
    if (Array.isArray(item.optionOrderIds) &&
        item.optionOrderIds.length === archiveIdentity.optionIds.length &&
        new Set(item.optionOrderIds).size === archiveIdentity.optionIds.length &&
        item.optionOrderIds.every(id => archiveIdentity.optionIds.includes(id))) {
      question = {
        ...archived,
        options: item.optionOrderIds.map(id => archiveIdentity.options[archiveIdentity.optionIds.indexOf(id)]),
        option_ids: [...item.optionOrderIds],
      };
    }
    provenance = "exact_revision";
    authoritative = true;
  } else if (saved && (!declaresRevision || savedIdentity?.revision === revision) &&
      (!declaresRevision || revision !== null)) {
    question = saved;
    provenance = "session_snapshot";
    allowIndex = true;
    authoritative = true;
  } else if (!declaresRevision && archived && archiveIdentity?.revision === 1) {
    question = archived;
    provenance = "pre_migration_baseline";
  } else if (!declaresRevision && current && (current.content_revision == null ||
      Number(current.content_revision) === 1)) {
    question = safeSnapshot(current);
    if (question) provenance = "pre_migration_baseline";
  }
  const identity = readOptionIdentity(question);
  // Không khớp mờ hoặc đoán text: bản ghi cũ phải khớp chính xác với nội dung đã lưu.
  const index = resolveHistoryChoiceIndex(question?.options, item, {
    optionIds: identity?.optionIds ?? null,
    allowIndex,
    allowNormalization: false,
  });
  const correctIndex = question
    ? (identity ? identity.optionIds.indexOf(identity.correctOptionId)
      : uniqueTextIndex(question.options, question.answer, false))
    : -1;
  const savedOutcome = verifiedStoredOutcome(item, storedAttempt);
  let status = "unknown";
  if (isExplicitSkip(item)) status = "skipped";
  else if (savedOutcome !== null) status = savedOutcome ? "correct" : "wrong";
  else if (authoritative && index >= 0 && correctIndex >= 0 &&
      (!item?.correctOptionId || item.correctOptionId === identity?.correctOptionId)) {
    status = typeof item?.isCorrect === "boolean"
      ? (item.isCorrect ? "correct" : "wrong")
      : (index === correctIndex ? "correct" : "wrong");
  }
  // Khi không có nội dung đúng phiên, không tô xanh key hiện tại như thể đó là key ngày thi.
  return {
    ...(question || {
      id: item?.id,
      question: "Không tìm thấy nội dung câu hỏi đúng phiên bản tại thời điểm làm bài.",
      options: [], answer: "", images: [],
    }),
    user_selected: index,
    user_selected_text: item?.selectedText ?? null,
    user_selected_option_id: item?.selectedOptionId ?? identity?.optionIds[index] ?? null,
    answer_status: status,
    history_provenance: provenance,
    historical_correct_index: authoritative ? correctIndex : -1,
    is_deleted: !question && !current,
    has_historical_content: authoritative,
  };
}

/**
 * Kiểm tra bản ghi tài khoản lấy trực tiếp từ CSDL có phải là Quản trị viên đang hoạt động hay không.
 * @param {{role?: string, is_active?: number|boolean}|null} userRow Bản ghi từ bảng `users`.
 * @returns {boolean}
 */
export function isVerifiedAdminRow(userRow) {
  if (!userRow || typeof userRow !== "object") return false;
  const role = String(userRow.role || "").trim();
  const isActive = Number(userRow.is_active ?? 1) !== 0;
  return role === "Admin" && isActive;
}

/**
 * Xác định phạm vi quyền truy cập khi xem danh sách lịch sử làm bài hoặc chi tiết một lượt thi.
 * Thành viên thường chỉ được xem dữ liệu của chính mình; chỉ Admin đang hoạt động mới xem được tất cả.
 * @param {Object} params `{ viewer, viewerRow, requestedUsername, recordUsername }`.
 * @returns {{allowed: boolean, status: number, error: string|null, isAdmin: boolean, effectiveUsername: string|null, canListUsers: boolean}}
 */
export function resolveHistoryAccessScope({
  viewer = "",
  viewerRow = null,
  requestedUsername = "",
  recordUsername = undefined,
} = {}) {
  const cleanViewer = String(viewer || "").trim();
  if (!cleanViewer) {
    return {
      allowed: false,
      status: 401,
      error: "Vui lòng đăng nhập để xem lịch sử làm bài.",
      isAdmin: false,
      effectiveUsername: null,
      canListUsers: false,
    };
  }

  const isAdmin = isVerifiedAdminRow(viewerRow);

  // Nhánh kiểm tra quyền xem chi tiết một lượt làm bài cụ thể
  if (recordUsername !== undefined) {
    const isOwner = String(recordUsername || "").trim().toLowerCase() === cleanViewer.toLowerCase();
    if (!isAdmin && !isOwner) {
      return {
        allowed: false,
        status: 403,
        error: "Bạn không có quyền xem lượt làm bài của thành viên khác.",
        isAdmin: false,
        effectiveUsername: cleanViewer,
        canListUsers: false,
      };
    }
    return {
      allowed: true,
      status: 200,
      error: null,
      isAdmin,
      effectiveUsername: isAdmin ? null : cleanViewer,
      canListUsers: isAdmin,
    };
  }

  // Nhánh truy vấn danh sách lịch sử làm bài
  if (isAdmin) {
    const cleanReq = String(requestedUsername || "").trim();
    const effectiveUsername = cleanReq && cleanReq !== "all" ? cleanReq : null;
    return {
      allowed: true,
      status: 200,
      error: null,
      isAdmin: true,
      effectiveUsername,
      canListUsers: true,
    };
  }

  return {
    allowed: true,
    status: 200,
    error: null,
    isAdmin: false,
    effectiveUsername: cleanViewer,
    canListUsers: false,
  };
}

/**
 * Kiểm tra bản ghi lịch sử sắp lưu có bị trùng lặp với các bản ghi gần đây hay không.
 * Phát hiện trùng theo `id` hoặc trùng toàn bộ nội dung chính (`username`, `subject`, điểm số,
 * số câu đúng/sai, `list_questions`) trong cửa sổ thời gian `windowMs`.
 *
 * @param {Object} incoming Bản ghi lịch sử chuẩn bị ghi vào DB.
 * @param {Array<Object>} recentRows Các bản ghi gần đây truy vấn từ `quiz_history`.
 * @param {number} [windowMs=60000] Cửa sổ thời gian chống nộp lặp (mặc định 60 giây).
 * @returns {Object|null} Trả về bản ghi gốc bị trùng nếu có, ngược lại trả về `null`.
 */
export function isDuplicateHistorySubmission(incoming, recentRows = [], windowMs = 60000) {
  if (!incoming || !Array.isArray(recentRows) || recentRows.length === 0) {
    return null;
  }

  const incomingId = String(incoming.id ?? "").trim();
  const incomingUser = String(incoming.username ?? "").trim().toLowerCase();
  const incomingSubject = String(incoming.subject ?? "").trim().toLowerCase();
  const incomingScore = Number(incoming.score ?? 0);
  const incomingTotal = Number(incoming.totalQuestions ?? 0);
  const incomingCorrect = Number(incoming.correctAnswers ?? 0);
  const incomingWrong = Number(incoming.wrongAnswers ?? 0);
  const incomingList =
    incoming.list_questions === null || incoming.list_questions === undefined
      ? null
      : typeof incoming.list_questions === "string"
      ? incoming.list_questions
      : JSON.stringify(incoming.list_questions);
  const incomingTs = incoming.date ? new Date(incoming.date).getTime() : NaN;
  const safeWindow = Number.isFinite(windowMs) && windowMs >= 0 ? windowMs : 60000;

  for (const row of recentRows) {
    if (!row) continue;
    // Trùng khóa chính id thì chắc chắn là request nộp lặp lại
    if (incomingId && String(row.id ?? "").trim() === incomingId) {
      return row;
    }

    const rowUser = String(row.username ?? "").trim().toLowerCase();
    const rowSubject = String(row.subject ?? "").trim().toLowerCase();
    if (rowUser !== incomingUser || rowSubject !== incomingSubject) {
      continue;
    }

    const rowScore = Number(row.score ?? 0);
    const rowTotal = Number(row.totalQuestions ?? 0);
    const rowCorrect = Number(row.correctAnswers ?? 0);
    const rowWrong = Number(row.wrongAnswers ?? 0);
    const rowList =
      row.list_questions === null || row.list_questions === undefined
        ? null
        : typeof row.list_questions === "string"
        ? row.list_questions
        : JSON.stringify(row.list_questions);

    if (
      rowScore === incomingScore &&
      rowTotal === incomingTotal &&
      rowCorrect === incomingCorrect &&
      rowWrong === incomingWrong &&
      rowList === incomingList
    ) {
      const rowTs = row.date ? new Date(row.date).getTime() : NaN;
      if (Number.isFinite(incomingTs) && Number.isFinite(rowTs)) {
        if (Math.abs(incomingTs - rowTs) <= safeWindow) {
          return row;
        }
      }
    }
  }

  return null;
}

/**
 * Xác định quyền xóa lịch sử làm bài ở tầng server dựa trên bản ghi `users` trong CSDL.
 * - Xóa toàn bộ (`isBulkDelete = true`): chỉ Admin đang hoạt động.
 * - Xóa từng bản ghi (`isBulkDelete = false`): Admin đang hoạt động hoặc chính chủ sở hữu bản ghi.
 *
 * @param {Object} params `{ actor, actorRow, recordUsername, isBulkDelete }`.
 * @returns {{allowed: boolean, status: number, error: string|null, isAdmin: boolean}}
 */
export function resolveHistoryDeleteScope({
  actor = "",
  actorRow = null,
  recordUsername = undefined,
  isBulkDelete = false,
} = {}) {
  const cleanActor = String(actor || "").trim();
  if (!cleanActor) {
    return {
      allowed: false,
      status: 401,
      error: "Vui lòng đăng nhập để thực hiện thao tác xóa.",
      isAdmin: false,
    };
  }

  if (!actorRow || typeof actorRow !== "object" || Number(actorRow.is_active ?? 1) === 0) {
    return {
      allowed: false,
      status: 403,
      error: "Tài khoản không hợp lệ hoặc đã bị khóa.",
      isAdmin: false,
    };
  }

  const isAdmin = isVerifiedAdminRow(actorRow);

  if (isBulkDelete) {
    if (!isAdmin) {
      return {
        allowed: false,
        status: 403,
        error: "Chỉ Quản trị viên (Admin) đang hoạt động mới có quyền xóa toàn bộ lịch sử thi.",
        isAdmin: false,
      };
    }
    return {
      allowed: true,
      status: 200,
      error: null,
      isAdmin: true,
    };
  }

  const actorUsername = String(actorRow.username || cleanActor).trim().toLowerCase();
  const ownerUsername = String(recordUsername || "").trim().toLowerCase();
  const isOwner = Boolean(ownerUsername) && actorUsername === ownerUsername;

  if (!isAdmin && !isOwner) {
    return {
      allowed: false,
      status: 403,
      error: "Bạn chỉ có quyền xóa lượt làm bài của chính mình.",
      isAdmin: false,
    };
  }

  return {
    allowed: true,
    status: 200,
    error: null,
    isAdmin,
  };
}
