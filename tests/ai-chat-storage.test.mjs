/**
 * Kiểm thử đơn vị cho `src/lib/aiChatStorage.js`.
 * Đảm bảo khóa lưu trữ cô lập theo từng tài khoản, làm sạch tin nhắn an toàn
 * và giới hạn kích thước khung chat hợp lý trên desktop.
 */

import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_CHAT_CONTENT_LENGTH,
  clampChatPanelWidth,
  makeAiChatKey,
  makeAiChatLocalKey,
  normalizeAiChatUsername,
  sanitizeAiChatMessages,
} from "../src/lib/aiChatStorage.js";

test("normalizeAiChatUsername loại bỏ rỗng và tài khoản ẩn danh", () => {
  assert.equal(normalizeAiChatUsername(""), "");
  assert.equal(normalizeAiChatUsername("  anon "), "");
  assert.equal(normalizeAiChatUsername("GUEST"), "");
  assert.equal(normalizeAiChatUsername("  Admin "), "Admin");
});

test("makeAiChatKey và makeAiChatLocalKey cô lập chặt theo username & scope", () => {
  assert.equal(makeAiChatKey("anon", "quiz", "q1"), "");
  assert.equal(makeAiChatKey("Admin", "invalid", "q1"), "");
  assert.equal(makeAiChatKey("Admin", "quiz", ""), "");
  assert.equal(makeAiChatKey("Admin", "quiz", "q-123"), "admin|||quiz|||q-123");
  assert.equal(makeAiChatKey("User2", "theory", "c1|||t1"), "user2|||theory|||c1|||t1");

  assert.equal(
    makeAiChatLocalKey("Admin", "quiz", "q-123"),
    "quiz_ai_chat_v1:admin:quiz:q-123"
  );
});

test("sanitizeAiChatMessages lọc role/rỗng, cắt độ dài và giữ tối đa 40 tin gần nhất", () => {
  const dirty = [
    { role: "system", content: "bỏ qua" },
    { role: "user", content: "   " },
    { role: "user", content: "A".repeat(MAX_CHAT_CONTENT_LENGTH + 200), reasoning: "r1" },
    ...Array.from({ length: 45 }, (_, idx) => ({
      id: `m-${idx}`,
      role: idx % 2 === 0 ? "user" : "assistant",
      content: `Tin ${idx}`,
      reasoning: "",
    })),
  ];

  const cleaned = sanitizeAiChatMessages(dirty);
  assert.equal(cleaned.length, 40);
  assert.equal(cleaned[0].content, "Tin 5");
  assert.equal(cleaned[cleaned.length - 1].content, "Tin 44");

  const truncated = sanitizeAiChatMessages([
    { role: "assistant", content: "B".repeat(MAX_CHAT_CONTENT_LENGTH + 150) },
  ]);
  assert.equal(truncated.length, 1);
  assert.equal(truncated[0].content.length, MAX_CHAT_CONTENT_LENGTH);
});

test("clampChatPanelWidth giới hạn độ rộng hợp lý theo viewport", () => {
  assert.equal(clampChatPanelWidth(100, 1280), 340);
  assert.equal(clampChatPanelWidth(520, 1280), 520);
  assert.equal(clampChatPanelWidth(1500, 1280), 820);
  assert.equal(clampChatPanelWidth(900, 1000), 650);
  assert.equal(clampChatPanelWidth(NaN, 1280), 420);
});
