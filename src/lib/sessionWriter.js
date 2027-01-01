/**
 * Bộ điều phối đồng bộ Single Active Session lên máy chủ.
 * Không lưu journal cục bộ và không khóa hàng đợi khi 1 lần gửi lỗi mạng:
 * luôn gửi thẳng ảnh chụp mới nhất kèm activeToken của tab hiện tại.
 * @param {Function} send Hàm gửi payload lên API, trả về Promise<boolean>.
 * @param {Function} later Hàm đặt hẹn giờ (mặc định setTimeout).
 * @param {Function} cancel Hàm hủy hẹn giờ (mặc định clearTimeout).
 * @returns {{schedule:Function,flush:Function,clear:Function,cancelPending:Function,waitForIdle:Function}}
 */
export function createSessionWriter(send, later = setTimeout, cancel = clearTimeout) {
  let timer = null;
  let latest = null;
  let urgent = false;
  let chain = Promise.resolve();

  function discard() {
    if (timer !== null) cancel(timer);
    timer = null;
    latest = null;
    urgent = false;
  }

  async function deliver(data) {
    if (!data?.session) return send(data);
    let result = { status: "unavailable" };
    const wrappedOnResult = (value) => {
      result = value || { status: "unavailable" };
    };
    try {
      await send({ ...data, onResult: wrappedOnResult });
    } catch {
      result = { status: "unavailable" };
    }
    if (result.status === "superseded") {
      // Tab đã bị tiến trình mới thay thế: hủy toàn bộ các bản gửi đang chờ.
      discard();
    }
    try {
      data.onResult?.(result);
    } catch {
      // Lỗi trong callback giao diện không được làm vỡ chuỗi gửi nền.
    }
    return result.status === "saved";
  }

  function flush() {
    if (latest === null) return chain;
    const data = latest;
    discard();
    chain = chain.then(() => deliver(data)).catch(() => false);
    return chain;
  }

  function schedule(data, priority = false) {
    latest = data;
    if (timer !== null) {
      if (urgent || !priority) return;
      cancel(timer);
    }
    urgent = Boolean(priority);
    // Gom các cập nhật state trong cùng 1 thao tác người dùng (150ms) rồi đồng bộ ngay.
    timer = later(flush, urgent ? 150 : 15000);
  }

  function clear(remove) {
    discard();
    chain = chain.then(async () => (typeof remove === "function" ? remove() : true)).catch(() => false);
    return chain;
  }

  return {
    schedule,
    flush,
    clear,
    cancelPending: discard,
    waitForIdle: () => chain,
  };
}

/**
 * Gửi snapshot Single Active Session lên PUT /api/quiz-sessions.
 * Phân loại rõ mã SESSION_SUPERSEDED để dừng ngay tab cũ.
 * @param {Object} data Dữ liệu gồm username, subject, session, activeToken, mode, onResult.
 * @param {Function} request Hàm fetch tùy chọn để phục vụ kiểm thử.
 * @returns {Promise<boolean>} true nếu máy chủ xác nhận đã lưu.
 */
export function sendSession(data, request = fetch) {
  const { onResult, username, subject, session, activeToken, mode = "sync" } = data || {};
  const payload = {
    username,
    subject,
    session,
    activeToken: activeToken || session?.activeToken || "",
    mode,
  };
  const body = JSON.stringify(payload);
  const report = (value) => {
    try {
      if (typeof onResult === "function") onResult(value);
    } catch {
      // Không để lỗi callback giao diện che mất kết quả thực từ máy chủ.
    }
  };
  return request("/api/quiz-sessions", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: typeof Blob !== "undefined" ? new Blob([body]).size < 60000 : false,
    signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
  })
    .then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (response.ok) {
        report({
          status: "saved",
          sessionVersion: result.sessionVersion,
          sessionId: result.sessionId,
          activeToken: result.activeToken,
          key: result.key,
        });
        return true;
      }
      if (response.status === 409 && result.code === "SESSION_SUPERSEDED") {
        report({
          status: "superseded",
          code: result.code,
          reason: typeof result.error === "string" ? result.error.slice(0, 250) : undefined,
        });
        return false;
      }
      if (response.status === 409 && result.code === "SESSION_ALREADY_COMPLETED") {
        report({
          status: "completed",
          code: result.code,
          reason: typeof result.error === "string" ? result.error.slice(0, 250) : undefined,
        });
        return false;
      }
      report({
        status: response.status < 500 ? "rejected" : "unavailable",
        reason: typeof result.error === "string" ? result.error.slice(0, 250) : undefined,
      });
      return false;
    })
    .catch(() => {
      report({ status: "unavailable" });
      return false;
    });
}

/**
 * Xóa phiên làm bài dở trên máy chủ; thử lại tối đa 2 lần nếu lỗi mạng hoặc 5xx.
 * @param {URLSearchParams|string} params Tham số truy vấn DELETE.
 * @param {Function} request Hàm fetch tùy chọn để phục vụ kiểm thử.
 * @returns {Promise<{ok:boolean,skipped?:boolean,reason?:string}>}
 */
export async function deleteSession(params, request = fetch) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await request(`/api/quiz-sessions?${params}`, {
        method: "DELETE",
        signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok) return { ok: true, skipped: Boolean(body.skipped) };
      if (response.status < 500 || attempt === 1) return { ok: false, reason: body.error };
    } catch {
      if (attempt === 1) return { ok: false, reason: "Chưa xác nhận xóa phiên trên máy chủ." };
    }
  }
  return { ok: false };
}
