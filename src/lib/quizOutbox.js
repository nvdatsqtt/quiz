// Gửi tuần tự để đánh giá sửa tay không vượt trước lượt trả lời gốc.
const inFlight = new Map();
const memory = new Map();
const prefix = user => "quiz:pending:" + encodeURIComponent(user.toLowerCase()) + ":";

function pending(user) {
  const keys = new Set(memory.keys());
  try {
    for (let i = 0; i < localStorage.length; i++) keys.add(localStorage.key(i));
  } catch {}
  return [...keys].filter(k => k?.startsWith(prefix(user))).sort();
}

function notify(user) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quiz-sync", { detail: { user, count: pending(user).length } }));
  }
}

/** Thử gửi lại theo thứ tự tạo. Chỉ xóa sau khi API xác nhận giao dịch đã hoàn tất. */
export async function flushQuizOutbox(user, send = fetch) {
  if (!user) return false;
  const userKey = user.toLowerCase();
  if (inFlight.has(userKey)) return inFlight.get(userKey);
  const flush = async () => {
    for (const key of pending(user)) {
      const body = memory.get(key) || localStorage.getItem(key);
      if (!body) continue;
      const res = await send("/api/question-stats", {
        method: "POST", headers: { "Content-Type": "application/json" }, body,
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok || !(await res.json()).success) return false;
      try { localStorage.removeItem(key); } catch {}
      memory.delete(key);
    }
    return true;
  };
  const task = flush().catch(() => false).finally(() => {
    inFlight.delete(userKey);
    notify(user);
  });
  inFlight.set(userKey, task);
  return task;
}

let seq = 0;
/** Ghi nội dung POST vào bộ nhớ đệm trước khi gửi. Trả về trạng thái lưu của riêng lượt này. */
export async function queueQuizStats(payload, send = fetch) {
  const { username } = payload;
  const requestId = Date.now() + "-" + String(seq++).padStart(8, "0") + "-" + crypto.randomUUID();
  const key = prefix(username) + requestId;
  const answeredAt = payload.answeredAt && Number.isFinite(Date.parse(payload.answeredAt))
    ? new Date(payload.answeredAt).toISOString() : new Date().toISOString();
  // Lưu nguyên payload của phiên (text, ID phương án và revision/snapshot) trước khi gửi.
  // Retry luôn dùng chính chuỗi này và requestId cũ, không tạo lại lựa chọn từ câu đang hiển thị.
  const body = JSON.stringify({ ...payload, requestId, answeredAt });
  memory.set(key, body);
  try { localStorage.setItem(key, body); } catch {}
  if (await flushQuizOutbox(username, send) && memory.has(key)) await flushQuizOutbox(username, send);
  return !memory.has(key);
}
