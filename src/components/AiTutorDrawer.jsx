"use client";

import { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaExclamationCircle,
  FaLightbulb,
  FaRedoAlt,
  FaRobot,
  FaStopCircle,
  FaTimes,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { markdownToHtml } from "@/lib/markdownToHtml";

const QUICK_PROMPTS_UNANSWERED = [
  "Gợi ý hướng tư duy",
  "Nhắc lại công thức liên quan",
  "Giải thích thuật ngữ trong đề",
];

const QUICK_PROMPTS_ANSWERED = [
  "Tại sao đáp án này đúng/sai?",
  "Giải thích bằng ví dụ đời thường",
  "Phân biệt với dạng bài dễ nhầm",
];

/**
 * Đọc luồng SSE chuẩn hóa từ `/api/ai/*` và phát từng sự kiện `{ type, text, message }`.
 */
async function readAiSseStream(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const raw = trimmed.slice(5).trim();
        if (!raw) continue;
        try {
          onEvent(JSON.parse(raw));
        } catch {
          // Bỏ qua chunk JSON không hợp lệ
        }
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Bỏ qua nếu reader đã đóng
    }
  }
}

/**
 * Ngăn kéo (Drawer) AI Gia sư trực tiếp ngay trong màn hình làm bài trắc nghiệm.
 * Tự động giữ lịch sử hội thoại riêng theo từng câu hỏi và chuyển chế độ Socratic / Giải thích sâu.
 */
export default function AiTutorDrawer({
  isOpen,
  onClose,
  subject,
  username,
  question,
  selectedOption,
  isAnswered,
}) {
  const questionKey = question?.id || question?.question || "__default__";
  const [threadsByQuestion, setThreadsByQuestion] = useState({});
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState("");
  const abortRef = useRef(null);
  const bottomRef = useRef(null);

  const messages = threadsByQuestion[questionKey] || [];
  const quickPrompts = isAnswered ? QUICK_PROMPTS_ANSWERED : QUICK_PROMPTS_UNANSWERED;

  // Tự cuộn xuống tin nhắn mới nhất khi AI đang stream phản hồi
  useEffect(() => {
    if (!isOpen) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOpen]);

  // Hủy luồng stream đang chạy khi người dùng đóng Drawer hoặc chuyển câu hỏi
  useEffect(() => {
    if (!isOpen && abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsStreaming(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [questionKey]);

  if (!isOpen) return null;

  const stopStreaming = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  };

  const resetThread = () => {
    stopStreaming();
    setStreamError("");
    setThreadsByQuestion((prev) => ({
      ...prev,
      [questionKey]: [],
    }));
  };

  const sendMessage = async (rawPrompt) => {
    const text = String(rawPrompt || "").trim();
    if (!text || isStreaming || !question) return;

    setStreamError("");
    setInputText("");

    const priorHistory = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      reasoning: "",
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantPlaceholder = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      reasoning: "",
    };

    setThreadsByQuestion((prev) => ({
      ...prev,
      [questionKey]: [...(prev[questionKey] || []), userMsg, assistantPlaceholder],
    }));

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          subject: subject || "",
          questionId: question.id || "",
          chapter: question.chapter || "",
          topic: question.topic || "",
          question: question.question || "",
          options: Array.isArray(question.options) ? question.options : [],
          correctAnswer: isAnswered ? question.answer || "" : "",
          selectedOption: isAnswered ? selectedOption || "" : "",
          isAnswered: Boolean(isAnswered),
          hintText: isAnswered ? question.hint_text || "" : "",
          history: priorHistory,
          userMessage: text,
          username: username || "anon",
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Lỗi máy chủ AI (HTTP ${response.status}).`);
      }

      if (!response.body) {
        throw new Error("Trình duyệt không nhận được luồng phản hồi từ AI.");
      }

      await readAiSseStream(response, (event) => {
        if (event.type === "error") {
          setStreamError(event.message || "Lỗi khi nhận dữ liệu từ AI.");
          return;
        }
        if (event.type === "token" && event.text) {
          setThreadsByQuestion((prev) => {
            const list = [...(prev[questionKey] || [])];
            const idx = list.findIndex((m) => m.id === assistantMsgId);
            if (idx !== -1) {
              list[idx] = { ...list[idx], content: list[idx].content + event.text };
            }
            return { ...prev, [questionKey]: list };
          });
        } else if (event.type === "reasoning" && event.text) {
          setThreadsByQuestion((prev) => {
            const list = [...(prev[questionKey] || [])];
            const idx = list.findIndex((m) => m.id === assistantMsgId);
            if (idx !== -1) {
              list[idx] = { ...list[idx], reasoning: list[idx].reasoning + event.text };
            }
            return { ...prev, [questionKey]: list };
          });
        }
      });
    } catch (err) {
      if (err?.name !== "AbortError") {
        setStreamError(err?.message || "Không thể kết nối tới AI Gia sư.");
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleFormKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputText);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px]"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      data-ai-tutor-drawer="true"
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <FaRobot aria-hidden="true" className="text-lg text-yellow-300" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-black leading-tight sm:text-base">
                AI Gia sư
              </h3>
              <p className="truncate text-[11px] font-semibold text-blue-100">
                {isAnswered
                  ? "Chế độ Giải thích sâu"
                  : "Chế độ Gợi mở (không lộ đáp án)"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={resetThread}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/20 transition"
                title="Làm mới cuộc trò chuyện"
                aria-label="Làm mới cuộc trò chuyện"
              >
                <FaRedoAlt size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/20 transition"
              title="Đóng AI Gia sư"
              aria-label="Đóng AI Gia sư"
            >
              <FaTimes size={16} />
            </button>
          </div>
        </div>

        {/* Huy hiệu trạng thái chế độ */}
        <div
          className={`flex items-center gap-2 border-b px-4 py-2 text-xs font-bold ${
            isAnswered
              ? "border-emerald-100 bg-emerald-50 text-emerald-800"
              : "border-amber-100 bg-amber-50 text-amber-800"
          }`}
        >
          <FaLightbulb aria-hidden="true" className="shrink-0" />
          <span className="truncate">
            {isAnswered
              ? "Đã có đáp án — AI phân tích trực diện bản chất và lỗi nhầm."
              : "Bạn chưa chọn đáp án — AI chỉ gợi mở tư duy, không tiết lộ đáp án."}
          </span>
        </div>

        {/* Vùng hội thoại */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-left">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center space-y-2">
              <p className="text-sm font-bold text-slate-800">
                Bắt đầu hỏi nhanh về câu này
              </p>
              <p className="text-xs text-slate-600">
                AI đã nắm sẵn đề bài, các phương án và tóm tắt lý thuyết liên quan.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white font-medium"
                      : "border border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  {msg.role === "assistant" && msg.reasoning && (
                    <details className="mb-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600">
                      <summary className="cursor-pointer font-bold text-indigo-700">
                        Quá trình suy luận
                      </summary>
                      <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                        {msg.reasoning}
                      </p>
                    </details>
                  )}
                  {msg.role === "user" ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  ) : msg.content ? (
                    <RichContent
                      content={markdownToHtml(msg.content)}
                      as="div"
                      className="text-sm text-slate-800"
                    />
                  ) : (
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                      AI đang suy nghĩ...
                    </span>
                  )}
                </div>
              </div>
            ))
          )}

          {streamError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700">
              <FaExclamationCircle aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{streamError}</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Gợi ý hỏi nhanh 1 chạm */}
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 pt-2.5 pb-2">
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((promptText) => (
              <button
                key={promptText}
                type="button"
                disabled={isStreaming}
                onClick={() => sendMessage(promptText)}
                className="rounded-full border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>

        {/* Ô nhập câu hỏi tự do */}
        <div className="border-t border-slate-200 bg-white p-3">
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleFormKeyDown}
              placeholder="Hỏi thêm về câu này (Enter để gửi, Shift+Enter xuống dòng)..."
              className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-black text-white transition hover:bg-rose-700"
                title="Dừng phản hồi"
              >
                <FaStopCircle aria-hidden="true" />
                <span>Dừng</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!inputText.trim()}
                onClick={() => sendMessage(inputText)}
                className="flex h-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-black text-white transition hover:bg-indigo-700 disabled:opacity-40"
                title="Gửi câu hỏi"
                aria-label="Gửi câu hỏi"
              >
                <FaArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
