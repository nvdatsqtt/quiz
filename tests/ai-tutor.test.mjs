import test from "node:test";
import assert from "node:assert/strict";

import {
  resolveAiConfig,
  parseSseLine,
  buildAiUserIdentity,
  sanitizeAsciiHeaderId,
  buildChatCompletionRequest,
  streamChatCompletion,
} from "../src/lib/aiClient.js";
import {
  buildTutorMessages,
  buildTheoryTutorMessages,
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

test("buildAiUserIdentity và buildChatCompletionRequest gắn đúng user & X-User-Id cho Muse AI", () => {
  assert.deepEqual(buildAiUserIdentity(""), {
    userId: "",
    username: "",
    fullName: "",
    displayName: "",
  });
  assert.deepEqual(buildAiUserIdentity("anon"), {
    userId: "",
    username: "",
    fullName: "",
    displayName: "",
  });

  const id = buildAiUserIdentity("NguyenDat", "Nguyễn Văn Đạt");
  assert.equal(id.userId, "quiz:nguyendat");
  assert.equal(id.displayName, "Nguyễn Văn Đạt (@NguyenDat)");

  const req = buildChatCompletionRequest(
    { baseUrl: "https://muse.sqtt.site/v1", apiKey: "m2a_key", model: "muse-spark" },
    {
      messages: [{ role: "user", content: "Chào" }],
      sessionId: "quiz-tutor-1",
      userId: id.userId,
      temperature: 0.4,
    }
  );
  assert.equal(req.headers["X-User-Id"], "quiz:nguyendat");
  assert.equal(req.headers["X-Session-Id"], "quiz-tutor-1");
  assert.equal(req.headers["X-Muse-Ephemeral"], undefined);
  assert.equal(req.body.user, "quiz:nguyendat");

  const ephReq = buildChatCompletionRequest(
    { baseUrl: "https://muse.sqtt.site/v1", apiKey: "m2a_key", model: "muse-spark" },
    {
      messages: [{ role: "user", content: "One-shot" }],
      sessionId: "quiz-hintv3-1",
      userId: id.userId,
      ephemeral: true,
    }
  );
  assert.equal(ephReq.headers["X-Muse-Ephemeral"], "1");

  const guestReq = buildChatCompletionRequest(
    { baseUrl: "https://muse.sqtt.site/v1", apiKey: "m2a_key", model: "muse-spark" },
    { messages: [{ role: "user", content: "Chào" }] }
  );
  assert.equal(guestReq.headers["X-User-Id"], undefined);
  assert.equal(guestReq.body.user, undefined);
});

test("buildTutorMessages và buildTheoryTutorMessages gắn định danh cô lập bộ nhớ theo học viên", () => {
  const tutorMsgs = buildTutorMessages({
    subject: "Mạng máy tính",
    username: "User2",
    fullName: "Trần Thị B",
    question: "TCP là gì?",
    options: ["Hướng kết nối", "Không kết nối"],
    isAnswered: false,
    userMessage: "Gợi ý giúp mình",
  });
  assert.ok(tutorMsgs[0].content.includes("Trần Thị B (@User2)"));
  assert.ok(tutorMsgs[0].content.includes("user_id: quiz:user2"));
  assert.ok(tutorMsgs[0].content.includes("[quiz:user2]"));
  assert.ok(tutorMsgs[0].content.includes("KHÔNG trộn lẫn"));

  const theoryMsgs = buildTheoryTutorMessages({
    subject: "Mạng máy tính",
    username: "guest",
    chapter: "Chương 1",
    topicData: { topic: "Chuyển mạch gói" },
    userMessage: "Tóm tắt giúp",
  });
  assert.ok(theoryMsgs[0].content.includes("Phiên khách"));
  assert.ok(!theoryMsgs[0].content.includes("user_id: quiz:"));
});

test("sanitizeAsciiHeaderId và buildChatCompletionRequest chống lỗi ByteString với tiếng Việt có dấu", () => {
  assert.equal(sanitizeAsciiHeaderId("quiz:nguyendat", 96), "quiz:nguyendat");
  assert.equal(sanitizeAsciiHeaderId("quiz-tutor-1", 128), "quiz-tutor-1");
  assert.equal(
    sanitizeAsciiHeaderId("Chương 2: Chủ đề Tầng Ứng dụng — DHCP & Đ", 128),
    "Chuong-2:-Chu-de-Tang-Ung-dung-DHCP-D"
  );

  const req = buildChatCompletionRequest(
    { baseUrl: "https://muse.sqtt.site/v1", apiKey: "m2a_key", model: "muse-spark" },
    {
      messages: [{ role: "user", content: "Giải thích RARP, BOOTP" }],
      sessionId: "quiz-theory-quiz:admin-Chương 2: Chủ đề Tầng Ứng dụng-DHCP-0",
      userId: "quiz:nguyễn_đạt",
      temperature: 0.4,
    }
  );

  for (const key of ["X-Session-Id", "X-User-Id"]) {
    const val = req.headers[key];
    assert.ok(val && val.length > 0, `${key} không được rỗng`);
    for (let i = 0; i < val.length; i += 1) {
      assert.ok(val.charCodeAt(i) <= 127, `${key} chứa ký tự ngoài ASCII tại index ${i}: ${val[i]}`);
    }
  }
  assert.doesNotThrow(() => new Headers(req.headers));
  assert.equal(req.headers["X-User-Id"], "quiz:nguyen_dat");
  assert.equal(req.body.user, "quiz:nguyen_dat");
  assert.equal(req.headers["X-Session-Id"], "quiz-theory-quiz:admin-Chuong-2:-Chu-de-Tang-Ung-dung-DHCP-0");
});

test("parseSseLine và streamChatCompletion phát hiện lỗi nhúng trong HTTP 200 SSE và luồng rỗng", async () => {
  assert.deepEqual(
    parseSseLine('data: {"error": {"message": "Noise /chat/stream HTTP 502: startup_not_ready"}}'),
    {
      done: false,
      content: "",
      reasoning: "",
      error: "Noise /chat/stream HTTP 502: startup_not_ready",
    }
  );
  assert.deepEqual(parseSseLine('data: {"error": "Upstream busy"}'), {
    done: false,
    content: "",
    reasoning: "",
    error: "Upstream busy",
  });

  const env = {
    AI_BASE_URL: "https://mock-ai.local/v1",
    AI_API_KEY: "test_key",
    AI_MODEL: "muse-spark",
  };

  async function collectEvents(sseText) {
    const originalFetch = globalThis.fetch;
    const encoder = new TextEncoder();
    globalThis.fetch = async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode(sseText));
            controller.close();
          },
        }),
        { status: 200, headers: { "Content-Type": "text/event-stream" } }
      );
    try {
      const stream = await streamChatCompletion({
        messages: [{ role: "user", content: "Chào" }],
        sessionId: "quiz-theory-test",
        env,
      });
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let raw = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        raw += decoder.decode(value, { stream: true });
      }
      return raw
        .split(/\r?\n/)
        .filter((l) => l.startsWith("data:"))
        .map((l) => JSON.parse(l.slice(5).trim()));
    } finally {
      globalThis.fetch = originalFetch;
    }
  }

  // Trường hợp 1: HTTP 200 nhưng nhúng error object trong SSE
  const errEvents = await collectEvents(
    [
      'data: {"choices":[{"delta":{"role":"assistant"}}]}',
      'data: {"error":{"message":"Noise /chat/stream HTTP 502: startup_not_ready"}}',
      "data: [DONE]",
      "",
    ].join("\n\n")
  );
  assert.equal(errEvents.some((e) => e.type === "error"), true);
  assert.equal(errEvents.some((e) => e.type === "done"), false);

  // Trường hợp 2: HTTP 200 nhưng kết thúc với 0 nội dung
  const emptyEvents = await collectEvents(
    [
      'data: {"choices":[{"delta":{"role":"assistant"}}]}',
      "data: [DONE]",
      "",
    ].join("\n\n")
  );
  assert.equal(emptyEvents.some((e) => e.type === "error"), true);
  assert.equal(emptyEvents.some((e) => e.type === "done"), false);
});
