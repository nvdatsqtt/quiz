import test from "node:test";
import assert from "node:assert/strict";

import { resolveAiConfig, parseSseLine } from "../src/lib/aiClient.js";
import {
  buildTutorMessages,
  buildAssessmentAnalysisMessages,
  summarizeTheoryForPrompt,
} from "../src/lib/aiPrompts.js";
import { markdownToHtml } from "../src/lib/markdownToHtml.js";

test("resolveAiConfig chuẩn hóa URL, mặc định model và đọc fallback", () => {
  const cfg = resolveAiConfig({
    AI_BASE_URL: "https://muse.sqtt.site/v1///",
    AI_API_KEY: "m2a_test_key",
    AI_MODEL: "",
    AI_FALLBACK_BASE_URL: "https://api.deepseek.com/v1/",
    AI_FALLBACK_API_KEY: "sk_test",
  });

  assert.equal(cfg.primary.baseUrl, "https://muse.sqtt.site/v1");
  assert.equal(cfg.primary.apiKey, "m2a_test_key");
  assert.equal(cfg.primary.model, "muse-spark");
  assert.equal(cfg.fallback.baseUrl, "https://api.deepseek.com/v1");
  assert.equal(cfg.fallback.model, "deepseek-chat");

  const empty = resolveAiConfig({});
  assert.equal(empty.primary, null);
  assert.equal(empty.fallback, null);
});

test("parseSseLine phân tích đúng token, reasoning, DONE và bỏ qua dòng rác", () => {
  assert.deepEqual(parseSseLine("data: [DONE]"), {
    done: true,
    content: "",
    reasoning: "",
  });

  assert.deepEqual(
    parseSseLine('data: {"choices":[{"delta":{"content":"Xin chào"}}]}'),
    { done: false, content: "Xin chào", reasoning: "" }
  );

  assert.deepEqual(
    parseSseLine('data: {"choices":[{"delta":{"reasoning_content":"Đang tính..."}}]}'),
    { done: false, content: "", reasoning: "Đang tính..." }
  );

  assert.equal(parseSseLine(": keep-alive"), null);
  assert.equal(parseSseLine("data: {khong-hop-le"), null);
});

test("buildTutorMessages KHÔNG lộ đáp án đúng khi chưa trả lời (Socratic)", () => {
  const msgs = buildTutorMessages({
    subject: "Mạng máy tính",
    question: "Tệp 4 MB qua 20, 8, 40 Mb/s mất bao lâu?",
    options: ["2 giây", "4 giây", "6 giây", "8 giây"],
    correctAnswer: "4 giây",
    selectedOption: "",
    isAnswered: false,
    hintText: "Gợi ý bí mật chỉ hiện sau khi trả lời: đáp án 4 giây",
    theorySummary: "Thông lượng bằng min(R1, R2, R3).",
    userMessage: "Gợi ý hướng tư duy giúp tôi",
  });

  assert.equal(msgs[0].role, "system");
  assert.ok(msgs[0].content.includes("CHẾ ĐỘ GỢI MỞ"));
  assert.ok(!msgs[0].content.includes("Đáp án đúng:"));
  assert.ok(!msgs[0].content.includes("Gợi ý bí mật"));
  assert.equal(msgs[msgs.length - 1].content, "Gợi ý hướng tư duy giúp tôi");
});

test("buildTutorMessages đưa đủ ngữ cảnh khi đã trả lời và giới hạn lịch sử 20 tin", () => {
  const longHistory = Array.from({ length: 24 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `Tin nhắn ${i + 1}`,
  }));

  const msgs = buildTutorMessages({
    subject: "Mạng máy tính",
    question: "Tệp 4 MB?",
    options: ["2 giây", "4 giây"],
    correctAnswer: "4 giây",
    selectedOption: "2 giây",
    isAnswered: true,
    hintText: "<strong>Chia cho 8 Mb/s</strong>",
    history: longHistory,
    userMessage: "Tại sao tôi sai?",
  });

  assert.ok(msgs[0].content.includes("Đáp án đúng: 4 giây"));
  assert.ok(msgs[0].content.includes("Phương án học viên đã chọn: 2 giây"));
  assert.ok(msgs[0].content.includes("Chia cho 8 Mb/s"));
  // system + 20 tin lịch sử gần nhất + 1 userMessage mới = 22 phần tử
  assert.equal(msgs.length, 22);
  assert.equal(msgs[1].content, "Tin nhắn 5");
});

test("summarizeTheoryForPrompt và buildAssessmentAnalysisMessages hoạt động chuẩn", () => {
  const summary = summarizeTheoryForPrompt({
    topicData: {
      topic: "Hiệu năng mạng",
      summary: "<p>Tính thông lượng theo nút cổ chai.</p>",
      formulas: [{ label: "Throughput", expr: "$\\min(R_1, R_2)$" }],
    },
  });
  assert.ok(summary.includes("Hiệu năng mạng"));
  assert.ok(summary.includes("$\\min(R_1, R_2)$"));

  const reportMsgs = buildAssessmentAnalysisMessages({
    subject: "Mạng máy tính",
    username: "dat",
    markdownReport: "# Báo cáo\nTỷ lệ đúng 60%.",
  });
  assert.equal(reportMsgs.length, 2);
  assert.ok(reportMsgs[0].content.includes("### 1. Lỗ hổng tư duy gốc"));
  assert.ok(reportMsgs[1].content.includes("Tỷ lệ đúng 60%."));
});

test("markdownToHtml chống XSS, bảo vệ KaTeX và chuyển đổi heading/bold/list", () => {
  const raw = [
    "### 1. Phân tích",
    "Dùng công thức $T = \\frac{F}{R}$ và **nút cổ chai**.",
    "<script>alert(1)</script>",
    "- Ý thứ nhất",
    "- Ý thứ hai",
  ].join("\n");

  const html = markdownToHtml(raw);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(html.includes("$T = \\frac{F}{R}$"));
  assert.ok(html.includes("<strong>nút cổ chai</strong>"));
  assert.ok(html.includes("<ul"));
  assert.ok(html.includes("<li>Ý thứ nhất</li>"));
});
