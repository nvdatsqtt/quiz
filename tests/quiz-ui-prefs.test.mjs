import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_QUIZ_UI_PREFS,
  loadQuizUiPrefs,
  normalizeQuizUiPrefs,
  quizUiPrefsStorageKey,
  saveQuizUiPrefs,
} from "../src/lib/quizUiPrefs.js";

test("mặc định tắt tự chuyển câu, hiện hướng dẫn phím tắt và chọn số câu thông minh", () => {
  assert.deepEqual(DEFAULT_QUIZ_UI_PREFS, {
    autoNextEnabled: false,
    shortcutHintVisible: true,
    topicPracticeSizePref: "smart",
  });
});

test("normalizeQuizUiPrefs chuẩn hóa an toàn dữ liệu thiếu hoặc sai kiểu", () => {
  assert.deepEqual(normalizeQuizUiPrefs(null), DEFAULT_QUIZ_UI_PREFS);
  assert.deepEqual(normalizeQuizUiPrefs({}), DEFAULT_QUIZ_UI_PREFS);
  assert.deepEqual(
    normalizeQuizUiPrefs({ autoNextEnabled: "yes", shortcutHintVisible: 0, topicPracticeSizePref: 999 }),
    DEFAULT_QUIZ_UI_PREFS
  );
  assert.deepEqual(
    normalizeQuizUiPrefs({ autoNextEnabled: true, shortcutHintVisible: false, topicPracticeSizePref: "all" }),
    { autoNextEnabled: true, shortcutHintVisible: false, topicPracticeSizePref: "all" }
  );
  assert.deepEqual(
    normalizeQuizUiPrefs({ topicPracticeSizePref: "30" }),
    { autoNextEnabled: false, shortcutHintVisible: true, topicPracticeSizePref: 30 }
  );
});

test("quizUiPrefsStorageKey phân tách riêng theo username không phân biệt hoa thường", () => {
  assert.equal(quizUiPrefsStorageKey("Admin"), "quiz_ui_prefs_v1:admin");
  assert.equal(quizUiPrefsStorageKey("  admin  "), "quiz_ui_prefs_v1:admin");
  assert.equal(quizUiPrefsStorageKey("User2"), "quiz_ui_prefs_v1:user2");
  assert.equal(quizUiPrefsStorageKey(""), "quiz_ui_prefs_v1:guest");
});

test("loadQuizUiPrefs và saveQuizUiPrefs lưu độc lập giữa các tài khoản", () => {
  // Môi trường không có window (SSR) trả về mặc định an toàn
  assert.deepEqual(loadQuizUiPrefs("Admin"), DEFAULT_QUIZ_UI_PREFS);

  const store = new Map();
  const prevWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, v),
    },
  };

  try {
    saveQuizUiPrefs("Admin", { autoNextEnabled: true, shortcutHintVisible: false, topicPracticeSizePref: "all" });
    saveQuizUiPrefs("User2", { autoNextEnabled: false, shortcutHintVisible: true, topicPracticeSizePref: 15 });

    assert.deepEqual(loadQuizUiPrefs("admin"), {
      autoNextEnabled: true,
      shortcutHintVisible: false,
      topicPracticeSizePref: "all",
    });
    assert.deepEqual(loadQuizUiPrefs("USER2"), {
      autoNextEnabled: false,
      shortcutHintVisible: true,
      topicPracticeSizePref: 15,
    });
    assert.deepEqual(loadQuizUiPrefs("NewUser"), DEFAULT_QUIZ_UI_PREFS);
  } finally {
    globalThis.window = prevWindow;
  }
});
