/**
 * Module thuần JavaScript quản lý cài đặt giao diện làm bài lưu riêng theo từng tài khoản:
 * - `autoNextEnabled`: tự động chuyển câu sau khi trả lời đúng (mặc định TẮT).
 * - `shortcutHintVisible`: hiển thị dải hướng dẫn phím tắt ở chân trang Quiz (mặc định HIỆN).
 */

export const DEFAULT_QUIZ_UI_PREFS = {
  autoNextEnabled: false,
  shortcutHintVisible: true,
  topicPracticeSizePref: "smart",
};

const ALLOWED_TOPIC_SIZE_PREFS = new Set(["smart", "all", 15, 20, 30]);

/**
 * Chuẩn hóa tùy chọn số câu khi luyện chuyên đề (`"smart" | 15 | 20 | 30 | "all"`).
 * @param {string|number|null|undefined} raw Giá trị đầu vào.
 * @returns {"smart"|"all"|15|20|30}
 */
export function normalizeTopicPracticeSizePref(raw) {
  if (raw === "smart" || raw === "all") return raw;
  const num = Number(raw);
  if (ALLOWED_TOPIC_SIZE_PREFS.has(num)) return num;
  return "smart";
}

/**
 * Tạo khóa `localStorage` phân tách theo tên đăng nhập (không phân biệt hoa/thường).
 * @param {string} username Tên đăng nhập người dùng hiện tại.
 * @returns {string}
 */
export function quizUiPrefsStorageKey(username = "") {
  const safeUser = String(username || "guest").trim().toLowerCase() || "guest";
  return `quiz_ui_prefs_v1:${safeUser}`;
}

/**
 * Chuẩn hóa đối tượng cài đặt giao diện Quiz, rơi về mặc định an toàn nếu thiếu hoặc sai kiểu.
 * @param {Object|null} raw Dữ liệu đọc từ `localStorage` hoặc state.
 * @returns {{autoNextEnabled: boolean, shortcutHintVisible: boolean}}
 */
export function normalizeQuizUiPrefs(raw = null) {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_QUIZ_UI_PREFS };
  }
  return {
    autoNextEnabled:
      typeof raw.autoNextEnabled === "boolean"
        ? raw.autoNextEnabled
        : DEFAULT_QUIZ_UI_PREFS.autoNextEnabled,
    shortcutHintVisible:
      typeof raw.shortcutHintVisible === "boolean"
        ? raw.shortcutHintVisible
        : DEFAULT_QUIZ_UI_PREFS.shortcutHintVisible,
    topicPracticeSizePref: normalizeTopicPracticeSizePref(raw.topicPracticeSizePref),
  };
}

/**
 * Đọc cài đặt giao diện Quiz của một tài khoản từ `localStorage` (an toàn trên SSR).
 * @param {string} username Tên đăng nhập.
 * @returns {{autoNextEnabled: boolean, shortcutHintVisible: boolean}}
 */
export function loadQuizUiPrefs(username = "") {
  if (typeof window === "undefined" || !window.localStorage) {
    return { ...DEFAULT_QUIZ_UI_PREFS };
  }
  try {
    const raw = window.localStorage.getItem(quizUiPrefsStorageKey(username));
    if (!raw) return { ...DEFAULT_QUIZ_UI_PREFS };
    return normalizeQuizUiPrefs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_QUIZ_UI_PREFS };
  }
}

/**
 * Lưu cài đặt giao diện Quiz của một tài khoản vào `localStorage` (an toàn trên SSR).
 * @param {string} username Tên đăng nhập.
 * @param {Object} prefs Cấu hình cần lưu.
 * @returns {{autoNextEnabled: boolean, shortcutHintVisible: boolean}}
 */
export function saveQuizUiPrefs(username = "", prefs = null) {
  const normalized = normalizeQuizUiPrefs(prefs);
  if (typeof window === "undefined" || !window.localStorage) {
    return normalized;
  }
  try {
    window.localStorage.setItem(quizUiPrefsStorageKey(username), JSON.stringify(normalized));
  } catch {
    // Bỏ qua lỗi khi trình duyệt chặn localStorage hoặc đầy bộ nhớ
  }
  return normalized;
}
