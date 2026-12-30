/**
 * Tập hợp hàm thuần chuẩn hóa dữ liệu câu trả lời trong lịch sử lượt thi.
 * Giúp bảo toàn chính xác phương án học viên đã chọn bất kể thứ tự options
 * đã bị xáo trộn ở client khi làm bài.
 */

import { stripHTMLTags } from "./hintUtils.js";

/**
 * Tuần tự hóa danh sách câu hỏi và tiến trình làm bài để lưu vào `quiz_history.list_questions`.
 * Lưu kèm cả `selected` (chỉ số theo mảng lúc thi để tương thích ngược) và `selectedText`
 * (nội dung gốc của phương án để đối chiếu chính xác với mảng options trong DB).
 *
 * @param {Array<{id: string, options?: string[]}>} questions Danh sách câu hỏi của phiên thi.
 * @param {Record<number, {isAnswered?: boolean, selectedOption?: string|null}>} progressObj Tiến trình theo chỉ số câu hỏi.
 * @returns {Array<{id: string, selected: number, selectedText: string|null}>}
 */
export function serializeAttemptQuestions(questions, progressObj) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q, idx) => {
    const progress = progressObj?.[idx];
    const hasAnswer = Boolean(
      progress &&
        progress.isAnswered &&
        progress.selectedOption !== null &&
        progress.selectedOption !== undefined &&
        progress.selectedOption !== ""
    );
    const options = Array.isArray(q?.options) ? q.options : [];
    const selectedIndex = hasAnswer ? options.indexOf(progress.selectedOption) : -1;
    return {
      id: q?.id,
      selected: selectedIndex,
      selectedText: hasAnswer ? String(progress.selectedOption) : null,
    };
  });
}

/**
 * Đối chiếu bản ghi đáp án đã lưu trong `list_questions` với mảng `options` gốc từ DB
 * để trả về đúng chỉ số `user_selected` (hoặc -1 nếu bỏ qua / không khớp).
 *
 * @param {string[]} dbOptions Mảng phương án gốc lưu trong bảng `questions`.
 * @param {{selected?: number, selectedText?: string|null}} item Bản ghi đáp án của 1 câu hỏi trong lịch sử.
 * @returns {number} Chỉ số phương án trong `dbOptions`, hoặc `-1` nếu học viên bỏ qua.
 */
export function resolveHistoryChoiceIndex(dbOptions, item) {
  if (!Array.isArray(dbOptions) || dbOptions.length === 0 || !item) {
    return -1;
  }

  // Ưu tiên khớp theo nội dung văn bản `selectedText` (an toàn khi client xáo trộn đáp án)
  if (Object.prototype.hasOwnProperty.call(item, "selectedText")) {
    if (!item.selectedText) {
      return -1;
    }
    const targetText = String(item.selectedText);
    const exactIdx = dbOptions.indexOf(targetText);
    if (exactIdx >= 0) {
      return exactIdx;
    }
    // Fallback so khớp sau khi loại bỏ thẻ HTML và khoảng trắng thừa
    const cleanedTarget = stripHTMLTags(targetText);
    if (cleanedTarget) {
      const normalizedIdx = dbOptions.findIndex(
        (opt) => stripHTMLTags(opt) === cleanedTarget
      );
      if (normalizedIdx >= 0) {
        return normalizedIdx;
      }
    }
    return -1;
  }

  // Tương thích ngược với các bản ghi lịch sử cũ chưa có trường `selectedText`
  if (
    typeof item.selected === "number" &&
    item.selected >= 0 &&
    item.selected < dbOptions.length
  ) {
    return item.selected;
  }
  return -1;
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
