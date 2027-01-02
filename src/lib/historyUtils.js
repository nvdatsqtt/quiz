/**
 * Tập hợp hàm thuần chuẩn hóa dữ liệu câu trả lời trong lịch sử lượt thi.
 * Giúp bảo toàn chính xác phương án học viên đã chọn bất kể thứ tự options
 * đã bị xáo trộn ở client khi làm bài.
 */

import { makeQuestionSnapshot, readOptionIdentity } from "./questionOptionIds.js";

/** Lưu định danh phương án và revision, không suy từ text. */
export function serializeAttemptQuestions(questions, progressObj) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q, idx) => {
    const progress = progressObj?.[idx];
    const identity = readOptionIdentity(q);
    const id = progress?.selectedOptionId ?? progress?.selected_option_id ?? null;
    const answered = Boolean(progress?.isAnswered);
    const valid = Boolean(identity && (!answered || identity.optionIds.includes(id)));
    return {
      id:q?.id, selectedOptionId:valid && answered ? id : null,
      correctOptionId:valid ? identity.correctOptionId : null,
      questionRevision:valid ? identity.revision : null,
      optionOrderIds:valid ? identity.optionIds : undefined,
      provenance:!answered ? "explicit_skip" : valid ? "exact_revision" : "legacy_unresolved",
      isCorrect:answered && typeof progress?.isCorrect === "boolean" ? progress.isCorrect : null,
      ...(!valid && answered ? {legacyEvidence:{reason:"missing_identity",questionSnapshot:makeQuestionSnapshot(q)}} : {}),
    };
  });
}

/** Đọc revision lịch sử, không tự mặc định revision 1. */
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

/** Chỉ đối chiếu theo ID; không dùng text hoặc vị trí cũ. */
export function resolveHistoryChoiceIndex(dbOptions,item,{optionIds=null}={}) {
  if (!Array.isArray(dbOptions) || !Array.isArray(optionIds) || optionIds.length !== dbOptions.length || !item?.selectedOptionId) return -1;
  const idx = optionIds.indexOf(item.selectedOptionId);
  return idx>=0 && optionIds.lastIndexOf(item.selectedOptionId)===idx ? idx : -1;
}

/** Kiểm tra lượt mới dựa trên revision thực tế; không nhận lịch sử dạng text/index. */
export function validateNewHistoryItem(item,revisionSnapshot) {
  const revision=readHistoryRevision(item);
  const identity=readOptionIdentity(revisionSnapshot);
  if (!item?.id || !revision || !identity || identity.revision!==revision || revisionSnapshot.id!==item.id ||
      item.correctOptionId!==identity.correctOptionId || !Array.isArray(item.optionOrderIds) ||
      item.optionOrderIds.length!==identity.optionIds.length || new Set(item.optionOrderIds).size!==identity.optionIds.length ||
      !item.optionOrderIds.every(id=>identity.optionIds.includes(id)) ||
      Object.hasOwn(item,"selectedText") || Object.hasOwn(item,"selected") || Object.hasOwn(item,"legacyEvidence") || Object.hasOwn(item,"referenceQuestionRevision") || Object.hasOwn(item,"referenceSelectedOptionId")) return false;
  if (item.provenance==="explicit_skip") return item.selectedOptionId===null && item.isCorrect===null;
  return item.provenance==="exact_revision" && identity.optionIds.includes(item.selectedOptionId) &&
    typeof item.isCorrect==="boolean" && item.isCorrect===(item.selectedOptionId===identity.correctOptionId);
}

/** Nội dung chỉ đọc revision đã lưu; outcome có sẵn không chấm lại. */
export function resolveHistoryDetail(item,current=null,revisionSnapshot=null,storedAttempt=null) {
  const revision = readHistoryRevision(item);
  const archived = revisionSnapshot && String(revisionSnapshot.id)===String(item?.id) ? makeQuestionSnapshot(revisionSnapshot) : null;
  const identity = readOptionIdentity(archived);
  const exact = !!(revision && identity?.revision===revision &&
    (!item?.correctOptionId || item.correctOptionId===identity.correctOptionId));
  const reference = !exact && item?.provenance==="legacy_baseline_reference" && item.referenceQuestionRevision===1 &&
    identity?.revision===1 && identity.optionIds.includes(item.referenceSelectedOptionId);
  let question = exact || reference ? archived : null;
  if (exact && Array.isArray(item.optionOrderIds) && item.optionOrderIds.length===identity.optionIds.length &&
      new Set(item.optionOrderIds).size===identity.optionIds.length &&
      item.optionOrderIds.every(id=>identity.optionIds.includes(id))) {
    question={...archived,options:item.optionOrderIds.map(id=>identity.options[identity.optionIds.indexOf(id)]),option_ids:[...item.optionOrderIds]};
  }
  const displayedIdentity = readOptionIdentity(question);
  const index=resolveHistoryChoiceIndex(question?.options,reference?{selectedOptionId:item.referenceSelectedOptionId}:item,{optionIds:displayedIdentity?.optionIds});
  const correctIndex=displayedIdentity?.optionIds.indexOf(displayedIdentity.correctOptionId)??-1;
  const storedMatch=exact && item?.selectedOptionId && storedAttempt?.question_id===item.id &&
    storedAttempt.selected_option_id===item.selectedOptionId && Number(storedAttempt.question_revision)===revision;
  let status = "unknown";
  if (item?.provenance==="explicit_skip") status="skipped";
  else if (typeof item?.isCorrect==="boolean") status=item.isCorrect?"correct":"wrong";
  else if (storedMatch && [0,1].includes(Number(storedAttempt.is_correct)) && storedAttempt.is_correct!=null)
    status=Number(storedAttempt.is_correct)?"correct":"wrong";
  const legacySnapshot=makeQuestionSnapshot(item?.legacyEvidence?.questionSnapshot);
  const displaySnapshot=legacySnapshot && legacySnapshot.id===item?.id ? legacySnapshot : null;
  return {
    ...(question||displaySnapshot||{id:item?.id,question:"Không tìm thấy nội dung câu hỏi đúng phiên bản tại thời điểm làm bài.",options:[],answer:"",images:[]}),
    user_selected:index,user_selected_text:item?.legacyEvidence?.selectedText??null,user_selected_option_id:item?.selectedOptionId??null,
    answer_status:status,history_provenance:exact?"exact_revision":item?.provenance??"legacy_unresolved",
    historical_correct_index:exact?correctIndex:-1,reference_correct_index:reference?correctIndex:-1,
    has_reference_content:!!reference,is_deleted:!question&&!current,has_historical_content:exact,
  };
}

/**
 * Chính sách hiển thị lịch sử: tách rõ đề gốc, bản tham chiếu và thiếu nội dung.
 * Không dùng nhãn đáp án đúng của baseline cho kết quả lịch sử.
 */
export function historyDisplayPolicy(detail) {
  if (detail?.has_historical_content) return {
    notice:null,showExplanation:true,referenceKeyIndex:-1,explanationLabel:"giải thích chi tiết",
  };
  if (detail?.has_reference_content) return {
    notice:"Bản tham chiếu lúc chuyển đổi, không xác minh phiên bản gốc. Kết quả cũ được giữ nguyên.",
    showExplanation:true,referenceKeyIndex:detail.reference_correct_index??-1,explanationLabel:"giải thích tham chiếu",
  };
  return {
    notice:detail?.is_deleted?"Câu hỏi đã bị xóa; không còn bản nội dung của lượt này.":"Chưa xác minh được bản nội dung của lượt này.",
    showExplanation:false,referenceKeyIndex:-1,explanationLabel:null,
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

/**
 * Chuẩn hóa kết quả tổng hợp điểm/xu cá nhân từ truy vấn SUM(score) trên quiz_history.
 * Đảm bảo luôn trả số nguyên an toàn >= 0 để giao diện Header không gặp NaN hoặc null.
 *
 * @param {Object|null|undefined} row Hàng dữ liệu SQL `{ totalPoints, totalSessions }`.
 * @returns {{totalPoints: number, totalSessions: number}}
 */
export function normalizeHistoryPointsSummary(row = null) {
  const rawPoints = Number(row?.totalPoints ?? 0);
  const rawSessions = Number(row?.totalSessions ?? 0);
  return {
    totalPoints: Number.isFinite(rawPoints) ? Math.max(0, Math.round(rawPoints)) : 0,
    totalSessions: Number.isFinite(rawSessions) ? Math.max(0, Math.floor(rawSessions)) : 0,
  };
}
