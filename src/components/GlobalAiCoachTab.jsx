"use client";

/**
 * Tab Chatbot Tổng (AI Coach) trong Trung tâm Học tập & AI Coach (/learning-hub).
 * - Không gắn với câu hỏi đơn lẻ; tự động đối chiếu hồ sơ năng lực thực tế trên server.
 * - Lưu và khôi phục lịch sử hội thoại theo tài khoản qua `/api/ai/chats` (scope = 'coach').
 */

import { useEffect, useRef, useState } from "react";
import { FaPlay, FaRobot, FaStopCircle, FaTrash } from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { markdownToHtml } from "@/lib/markdownToHtml";

const QUICK_PROMPTS = [
  "Tôi còn yếu nội dung nào nhất?",
  "Thống kê lại những phần tôi nắm chưa chắc (đúng rồi lại sai).",
  "Chủ đề nào tôi hay phải hỏi AI Gia sư nhiều nhất?",
  "Những câu từng làm sai trước đây tôi đã khắc phục được chưa?",
  "Lập kế hoạch ôn tập trọng tâm 30 phút cho hôm nay.",
];

export default function GlobalAiCoachTab({
  user,
  subject = "all",
  pendingPrompt = "",
  onClearPendingPrompt,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);
  const scrollEndRef = useRef(null);

  const contextKey = subject || "all";

  // Nạp lịch sử hội thoại AI Coach của tài khoản hiện tại theo môn học
  useEffect(() => {
    if (!user?.username) return;
    let cancelled = false;
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        const res = await fetch(
          `/api/ai/chats?username=${encodeURIComponent(user.username)}&scope=coach&contextKey=${encodeURIComponent(contextKey)}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Bỏ qua nếu không tải được lịch sử
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    };
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [user?.username, contextKey]);

  // Cuộn mượt xuống cuối khi có tin nhắn mới
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  // Hủy stream khi unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const persistMessages = async (nextMessages) => {
    if (!user?.username) return;
    try {
      await fetch("/api/ai/chats", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          scope: "coach",
          subject: contextKey,
          contextKey,
          messages: nextMessages,
        }),
      });
    } catch {
      // Không chặn trải nghiệm chat khi lưu cache nền lỗi
    }
  };

  const handleSend = async (customText = null) => {
    const text = String(customText ?? input).trim();
    if (!text || streaming || !user?.username) return;

    setError("");
    setInput("");

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    const botId = `a-${Date.now()}`;
    const placeholderBot = {
      id: botId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };

    const historyToSend = messages.slice(-16).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg, placeholderBot]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let accumulated = "";

    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          username: user.username,
          fullName: user.fullName || "",
          subject: contextKey,
          userMessage: text,
          history: historyToSend,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Lỗi máy chủ AI (HTTP ${res.status}).`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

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
            const evt = JSON.parse(raw);
            if (evt.type === "token" && evt.text) {
              accumulated += evt.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === botId ? { ...m, content: accumulated } : m))
              );
            } else if (evt.type === "error") {
              setError(evt.message || "AI gặp lỗi trong lúc phản hồi.");
            }
          } catch {
            // Bỏ qua dòng SSE không hợp lệ
          }
        }
      }

      const finalMessages = [
        ...messages,
        userMsg,
        ...(accumulated ? [{ ...placeholderBot, content: accumulated }] : []),
      ];
      if (accumulated) {
        await persistMessages(finalMessages);
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(err?.message || "Mất kết nối tới AI Coach.");
        setMessages((prev) => prev.filter((m) => m.id !== botId));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  // Tự gửi câu hỏi chuyển tiếp từ tab Báo cáo năng lực
  useEffect(() => {
    if (pendingPrompt && !loadingHistory && !streaming) {
      handleSend(pendingPrompt);
      onClearPendingPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt, loadingHistory]);

  const handleClearChat = async () => {
    abortRef.current?.abort();
    setMessages([]);
    setError("");
    if (!user?.username) return;
    await fetch(
      `/api/ai/chats?username=${encodeURIComponent(user.username)}&scope=coach&contextKey=${encodeURIComponent(contextKey)}`,
      { method: "DELETE" }
    ).catch(() => {});
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden h-[calc(100vh-260px)] min-h-[480px]">
      {/* Header khung chat */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-indigo-50/70 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <FaRobot className="text-sm" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-indigo-950 truncate">
              AI Coach Tổng ({subject === "all" ? "Tất cả môn" : subject})
            </h3>
            <p className="text-[11px] font-semibold text-indigo-800/80 truncate">
              Tự động đọc chuỗi đúng/sai/tái sai &amp; lịch sử hỏi AI của bạn
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClearChat}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50 transition"
          >
            <FaTrash className="text-[10px]" /> Xóa chat
          </button>
        )}
      </div>

      {/* Nội dung tin nhắn */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60">
        {loadingHistory ? (
          <p className="text-center text-xs font-semibold text-slate-500 py-8">
            Đang tải lịch sử hội thoại AI Coach...
          </p>
        ) : messages.length === 0 ? (
          <div className="mx-auto max-w-xl py-6 space-y-4 text-center">
            <p className="text-sm font-bold text-slate-700">
              Hãy hỏi AI Coach bất kỳ điều gì về tình hình nắm kiến thức của bạn!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => handleSend(qp)}
                  className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50 transition text-left shadow-sm"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white font-semibold"
                    : "bg-white border border-slate-200 text-slate-800"
                }`}
              >
                {msg.role === "assistant" ? (
                  msg.content ? (
                    <RichContent
                      as="div"
                      content={markdownToHtml(msg.content)}
                      className="space-y-1.5"
                    />
                  ) : (
                    <span className="text-slate-400 animate-pulse">AI Coach đang phân tích hồ sơ…</span>
                  )
                ) : (
                  <span>{msg.content}</span>
                )}
              </div>
            </div>
          ))
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Gợi ý nhanh thu gọn khi đã có tin nhắn */}
      {messages.length > 0 && !streaming && (
        <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200 bg-white px-3 py-2">
          {QUICK_PROMPTS.slice(0, 3).map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => handleSend(qp)}
              className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100 transition"
            >
              {qp}
            </button>
          ))}
        </div>
      )}

      {/* Thanh nhập liệu */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="VD: Tôi còn yếu phần nào? Những câu đúng rồi lại sai là gì?"
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-400"
        />
        {streaming ? (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-black text-white hover:bg-rose-700 transition"
          >
            <FaStopCircle /> Dừng
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-40 transition"
          >
            <FaPlay className="text-[10px]" /> Gửi
          </button>
        )}
      </form>
    </div>
  );
}
