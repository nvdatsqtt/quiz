/**
 * Module helper thuần dùng chung cho lưu trữ lịch sử hội thoại AI theo từng tài khoản
 * (Turso DB + cache localStorage) và giới hạn kích thước khung chat có thể kéo giãn.
 */

export const MAX_STORED_CHAT_MESSAGES = 40;
export const MAX_CHAT_CONTENT_LENGTH = 6000;
export const MAX_CHAT_REASONING_LENGTH = 4000;

export const ALLOWED_AI_CHAT_SCOPES = new Set(["quiz", "theory", "coach"]);

const ANONYMOUS_USERNAMES = new Set(["", "anon", "anonymous", "guest"]);

/**
 * Chuẩn hóa username phục vụ lưu lịch sử chat AI.
 * Trả chuỗi rỗng nếu chưa đăng nhập hoặc là tài khoản ẩn danh để tránh lưu rác lên DB.
 * @param {string} username Tên đăng nhập thô.
 * @returns {string}
 */
export function normalizeAiChatUsername(username) {
  const cleaned = String(username || "").trim();
  if (ANONYMOUS_USERNAMES.has(cleaned.toLowerCase())) {
    return "";
  }
  return cleaned;
}

/**
 * Tạo khóa chính lưu trong bảng `user_ai_chats` trên Turso DB.
 * @param {string} username Tên đăng nhập.
 * @param {string} scope Phạm vi (`'quiz'` hoặc `'theory'`).
 * @param {string} contextKey Mã câu hỏi hoặc khóa chuyên đề.
 * @returns {string}
 */
export function makeAiChatKey(username, scope, contextKey) {
  const userPart = normalizeAiChatUsername(username).toLowerCase();
  const scopePart = String(scope || "").trim().toLowerCase();
  const ctxPart = String(contextKey || "").trim();
  if (!userPart || !ALLOWED_AI_CHAT_SCOPES.has(scopePart) || !ctxPart) {
    return "";
  }
  return `${userPart}|||${scopePart}|||${ctxPart}`;
}

/**
 * Tạo prefix khóa `localStorage` cho 1 tài khoản và phạm vi để xóa toàn bộ khi cần.
 * @param {string} username Tên đăng nhập.
 * @param {string} scope Phạm vi (`'quiz'` hoặc `'theory'`).
 * @returns {string}
 */
export function makeAiChatLocalPrefix(username, scope) {
  const userPart = normalizeAiChatUsername(username).toLowerCase() || "guest";
  const scopePart = String(scope || "").trim().toLowerCase() || "quiz";
  return `quiz_ai_chat_v1:${userPart}:${scopePart}:`;
}

/**
 * Tạo khóa `localStorage` cho 1 luồng chat cụ thể theo tài khoản.
 * @param {string} username Tên đăng nhập.
 * @param {string} scope Phạm vi (`'quiz'` hoặc `'theory'`).
 * @param {string} contextKey Mã câu hỏi hoặc khóa chuyên đề.
 * @returns {string}
 */
export function makeAiChatLocalKey(username, scope, contextKey) {
  return `${makeAiChatLocalPrefix(username, scope)}${String(contextKey || "").trim()}`;
}

/**
 * Làm sạch danh sách tin nhắn chat AI trước khi lưu DB / localStorage.
 * Chỉ giữ `role` hợp lệ (`user` | `assistant`), bỏ tin rỗng, cắt độ dài an toàn
 * và giữ tối đa `maxMessages` tin gần nhất.
 * @param {Array<Object>} messages Danh sách tin nhắn thô.
 * @param {number} [maxMessages=40] Số tin nhắn tối đa giữ lại.
 * @returns {Array<{id: string, role: string, content: string, reasoning: string, createdAt: string}>}
 */
export function sanitizeAiChatMessages(messages, maxMessages = MAX_STORED_CHAT_MESSAGES) {
  if (!Array.isArray(messages)) return [];
  const limit = Number.isFinite(maxMessages) && maxMessages > 0 ? Math.floor(maxMessages) : MAX_STORED_CHAT_MESSAGES;
  const cleaned = [];

  for (let i = 0; i < messages.length; i += 1) {
    const item = messages[i];
    if (!item || (item.role !== "user" && item.role !== "assistant")) continue;
    const content = typeof item.content === "string" ? item.content.trim() : "";
    if (!content) continue;
    const reasoning = typeof item.reasoning === "string" ? item.reasoning.trim() : "";
    const id =
      typeof item.id === "string" && item.id.trim()
        ? item.id.trim().slice(0, 80)
        : `${item.role}-${i}`;
    const createdAt =
      typeof item.createdAt === "string" && item.createdAt.trim()
        ? item.createdAt.trim().slice(0, 40)
        : "";

    cleaned.push({
      id,
      role: item.role,
      content: content.slice(0, MAX_CHAT_CONTENT_LENGTH),
      reasoning: reasoning.slice(0, MAX_CHAT_REASONING_LENGTH),
      createdAt,
    });
  }

  return cleaned.slice(-limit);
}

/**
 * Giới hạn độ rộng khung chat AI khi kéo resize trên màn hình lớn.
 * @param {number} width Độ rộng mong muốn (px).
 * @param {number} [viewportWidth=1280] Chiều rộng cửa sổ hiện tại (px).
 * @returns {number} Độ rộng hợp lệ (px).
 */
export function clampChatPanelWidth(width, viewportWidth = 1280) {
  const num = Number(width);
  if (!Number.isFinite(num)) return 420;
  const vp = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 1280;
  const minW = 340;
  const maxW = Math.min(820, Math.max(420, Math.floor(vp * 0.65)));
  return Math.min(maxW, Math.max(minW, Math.round(num)));
}
