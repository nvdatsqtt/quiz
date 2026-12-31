"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowRight,
  FaCompress,
  FaExclamationCircle,
  FaExpandAlt,
  FaLightbulb,
  FaRobot,
  FaStopCircle,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { markdownToHtml } from "@/lib/markdownToHtml";
import {
  makeAiChatLocalKey,
  makeAiChatLocalPrefix,
  normalizeAiChatUsername,
  sanitizeAiChatMessages,
} from "@/lib/aiChatStorage";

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
 * Đọc danh sách tin nhắn đã lưu cục bộ cho câu hỏi hiện tại.
 */
function readLocalChat(localKey) {
  if (typeof window === "undefined" || !localKey) return [];
  try {
    const raw = window.localStorage.getItem(localKey);
    if (!raw) return [];
    return sanitizeAiChatMessages(JSON.parse(raw));
  } catch {
    return [];
  }
}

/**
 * Ghi danh sách tin nhắn vào `localStorage` để khôi phục tức thì khi quay lại câu hỏi.
 */
function writeLocalChat(localKey, messages) {
  if (typeof window === "undefined" || !localKey) return;
  try {
    const cleaned = sanitizeAiChatMessages(messages);
    if (cleaned.length === 0) {
      window.localStorage.removeItem(localKey);
    } else {
      window.localStorage.setItem(localKey, JSON.stringify(cleaned));
    }
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt đầy
  }
}

/**
 * Ngăn kéo (Drawer) AI Gia sư trực tiếp ngay trong màn hình làm bài trắc nghiệm.
 * Hỗ trợ lưu/xóa lịch sử theo từng tài khoản (Turso DB + cache localStorage),
 * gửi đầy đủ ngữ cảnh hỏi đáp qua lại và phóng to toàn màn hình.
 */
export default function AiTutorDrawer({
  isOpen,
  onClose,
  subject,
  username,
  fullName = "",
  question,
  selectedOption,
  isAnswered,
}) {
  const safeUser = normalizeAiChatUsername(username);
  const questionKey = question?.id || question?.question || "__default__";
  const localKey = makeAiChatLocalKey(username, "quiz", questionKey);

  const [threadsByQuestion, setThreadsByQuestion] = useState({});
  const [sessionEpochByQuestion, setSessionEpochByQuestion] = useState({});
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streamError, setStreamError] = useState("");
  const [syncNotice, setSyncNotice] = useState("");
  const abortRef = useRef(null);
  const bottomRef = useRef(null);
  const loadedKeysRef = useRef(new Set());

  const messages = useMemo(
    () => threadsByQuestion[questionKey] || [],
    [threadsByQuestion, questionKey]
  );
  const quickPrompts = isAnswered ? QUICK_PROMPTS_ANSWERED : QUICK_PROMPTS_UNANSWERED;

  // Đồng bộ lịch sử chat từ localStorage trước, sau đó nạp từ Turso DB theo tài khoản
  useEffect(() => {
    if (!isOpen || !questionKey) return;
    const cacheTag = `${safeUser || "guest"}::${questionKey}`;
    if (loadedKeysRef.current.has(cacheTag)) return;
    loadedKeysRef.current.add(cacheTag);

    const cached = readLocalChat(localKey);
    if (cached.length > 0) {
      setThreadsByQuestion((prev) => ({ ...prev, [questionKey]: cached }));
    }

    if (!safeUser) return;
    let cancelled = false;
    setIsSyncing(true);
    fetch(
      `/api/ai/chats?username=${encodeURIComponent(safeUser)}&scope=quiz&contextKey=${encodeURIComponent(questionKey)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.messages)) return;
        const remote = sanitizeAiChatMessages(data.messages);
        if (remote.length > 0) {
          setThreadsByQuestion((prev) => ({ ...prev, [questionKey]: remote }));
          writeLocalChat(localKey, remote);
        }
      })
      .catch(() => {
        // Giữ nguyên dữ liệu cục bộ nếu mạng tạm gián đoạn
      })
      .finally(() => {
        if (!cancelled) setIsSyncing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, questionKey, safeUser, localKey]);

  // Reset bộ nhớ đệm đã tải khi đổi tài khoản đăng nhập
  useEffect(() => {
    loadedKeysRef.current = new Set();
    setThreadsByQuestion({});
    setSessionEpochByQuestion({});
    setSyncNotice("");
  }, [safeUser]);

  // Tự cuộn xuống tin nhắn mới nhất khi AI đang stream phản hồi
  useEffect(() => {
    if (!isOpen) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOpen, isFullscreen]);

  // Hủy luồng stream và thoát phóng to khi đóng Drawer
  useEffect(() => {
    if (!isOpen) {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
        setIsStreaming(false);
      }
      setIsFullscreen(false);
    }
  }, [isOpen]);

  // Cho phép nhấn Escape để thoát chế độ phóng to mà không đóng khung làm bài
  useEffect(() => {
    if (!isOpen || !isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isOpen, isFullscreen]);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [questionKey]);

  // Lưu lịch sử hội thoại sau khi kết thúc lượt hỏi đáp (chạy ngầm không chặn UI)
  const persistThread = useCallback(
    async (targetKey, targetLocalKey, list) => {
      const cleaned = sanitizeAiChatMessages(list);
      writeLocalChat(targetLocalKey, cleaned);
      if (!safeUser) return;
      try {
        await fetch("/api/ai/chats", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: safeUser,
            scope: "quiz",
            subject: subject || "",
            contextKey: targetKey,
            messages: cleaned,
          }),
        });
      } catch {
        // Đã lưu an toàn trên localStorage nếu mất mạng
      }
    },
    [safeUser, subject]
  );

  if (!isOpen) return null;

  const stopStreaming = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  };

  const deleteCurrentThread = async () => {
    stopStreaming();
    setStreamError("");
    setThreadsByQuestion((prev) => ({ ...prev, [questionKey]: [] }));
    setSessionEpochByQuestion((prev) => ({
      ...prev,
      [questionKey]: (prev[questionKey] || 0) + 1,
    }));
    writeLocalChat(localKey, []);
    setSyncNotice("Đã xóa lịch sử câu này.");

    if (safeUser) {
      try {
        await fetch(
          `/api/ai/chats?username=${encodeURIComponent(safeUser)}&scope=quiz&contextKey=${encodeURIComponent(questionKey)}`,
          { method: "DELETE" }
        );
      } catch {
        // Đã xóa cục bộ
      }
    }
  };

  const deleteAllQuizChats = async () => {
    if (typeof window !== "undefined") {
      const confirmed = window.confirm(
        "Bạn có chắc muốn xóa TOÀN BỘ lịch sử chat AI làm bài của tài khoản này không?"
      );
      if (!confirmed) return;
    }
    stopStreaming();
    setStreamError("");
    setThreadsByQuestion({});
    setSessionEpochByQuestion((prev) => ({
      ...prev,
      [questionKey]: (prev[questionKey] || 0) + 1,
    }));
    loadedKeysRef.current = new Set();

    if (typeof window !== "undefined") {
      const prefix = makeAiChatLocalPrefix(username, "quiz");
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(prefix)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    }

    setSyncNotice("Đã xóa toàn bộ lịch sử chat AI làm bài.");
    if (safeUser) {
      try {
        await fetch(
          `/api/ai/chats?username=${encodeURIComponent(safeUser)}&scope=quiz&all=1`,
          { method: "DELETE" }
        );
      } catch {
        // Đã xóa cục bộ
      }
    }
  };

  const sendMessage = async (rawPrompt) => {
    const text = String(rawPrompt || "").trim();
    if (!text || isStreaming || !question) return;

    setStreamError("");
    setSyncNotice("");
    setInputText("");

    const priorHistory = messages
      .filter((m) => m && typeof m.content === "string" && m.content.trim().length > 0)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    const nowIso = new Date().toISOString();
    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      reasoning: "",
      createdAt: nowIso,
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantPlaceholder = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      reasoning: "",
      createdAt: nowIso,
    };

    const nextBaseList = [...(threadsByQuestion[questionKey] || []), userMsg, assistantPlaceholder];
    let latestList = nextBaseList;
    setThreadsByQuestion((prev) => ({
      ...prev,
      [questionKey]: nextBaseList,
    }));

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);
    let receivedContent = false;
    let receivedError = false;
    let wasAborted = false;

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
          fullName: fullName || "",
          sessionEpoch: sessionEpochByQuestion[questionKey] || 0,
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
          receivedError = true;
          setStreamError(event.message || "Lỗi khi nhận dữ liệu từ AI.");
          return;
        }
        if (event.type === "token" && event.text) {
          receivedContent = true;
          latestList = latestList.map((m) =>
            m.id === assistantMsgId ? { ...m, content: m.content + event.text } : m
          );
          setThreadsByQuestion((prev) => {
            const list = [...(prev[questionKey] || [])];
            const idx = list.findIndex((m) => m.id === assistantMsgId);
            if (idx !== -1) {
              list[idx] = { ...list[idx], content: list[idx].content + event.text };
            }
            return { ...prev, [questionKey]: list };
          });
        } else if (event.type === "reasoning" && event.text) {
          latestList = latestList.map((m) =>
            m.id === assistantMsgId ? { ...m, reasoning: m.reasoning + event.text } : m
          );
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
      if (err?.name === "AbortError") {
        wasAborted = true;
      } else {
        receivedError = true;
        setStreamError(err?.message || "Không thể kết nối tới AI Gia sư.");
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      // Loại bỏ bong bóng assistant rỗng để tránh treo mãi dòng "AI đang suy nghĩ..." sau khi stream kết thúc
      if (!receivedContent) {
        latestList = latestList.filter((m) => m.id !== assistantMsgId);
        setThreadsByQuestion((prev) => ({
          ...prev,
          [questionKey]: (prev[questionKey] || []).filter((m) => m.id !== assistantMsgId),
        }));
        if (!receivedError && !wasAborted) {
          setStreamError(
            "AI chưa trả về nội dung (máy chủ có thể đang bận). Hãy thử gửi lại."
          );
        }
      }
      setIsStreaming(false);
      persistThread(questionKey, localKey, latestList);
    }
  };

  const handleFormKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputText);
    }
  };

  const panelBody = (
    <div
      className={
        isFullscreen
          ? "fixed inset-2 sm:inset-4 z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl"
          : "flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:shadow-lg"
      }
      onClick={(e) => e.stopPropagation()}
      data-ai-tutor-drawer="true"
      data-ai-fullscreen={isFullscreen ? "true" : "false"}
    >
      {/* Header tinh gọn 1 dòng theo phong cách tối giản hiện đại */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shrink-0">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <FaRobot aria-hidden="true" className="text-sm" />
          </div>
          <h3 className="truncate text-sm font-bold text-slate-900">AI Gia sư</h3>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isSyncing
                ? "bg-slate-100 text-slate-600"
                : isAnswered
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isSyncing ? "Đồng bộ..." : isAnswered ? "Giải thích" : "Gợi mở"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {safeUser && messages.length > 0 && (
            <button
              type="button"
              onClick={deleteAllQuizChats}
              className="mr-0.5 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition"
              title="Xóa toàn bộ lịch sử chat AI làm bài của tài khoản này"
            >
              Xóa hết
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={deleteCurrentThread}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-rose-600 transition"
              title="Xóa lịch sử câu này"
              aria-label="Xóa lịch sử câu này"
            >
              <FaTrash size={12} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
            title={isFullscreen ? "Thu nhỏ khung chat" : "Phóng to toàn màn hình"}
            aria-label={isFullscreen ? "Thu nhỏ khung chat" : "Phóng to toàn màn hình"}
          >
            {isFullscreen ? <FaCompress size={12} /> : <FaExpandAlt size={12} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
            title="Đóng AI Gia sư"
            aria-label="Đóng AI Gia sư"
          >
            <FaTimes size={14} />
          </button>
        </div>
      </div>

      {/* Vùng hội thoại */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 space-y-3 text-left">
        {syncNotice && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-600">
            {syncNotice}
          </div>
        )}
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-2 py-6 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <FaLightbulb aria-hidden="true" className="text-base" />
            </div>
            <div className="space-y-1 max-w-xs">
              <p className="text-sm font-bold text-slate-800">
                {isAnswered ? "Giải thích sâu câu hỏi này" : "Gợi mở hướng tư duy"}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                {safeUser
                  ? `Lưu lịch sử riêng cho "${safeUser}" (tối đa 20 tin ngữ cảnh).`
                  : "AI đã nắm sẵn đề bài, phương án và lý thuyết liên quan."}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {quickPrompts.map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => sendMessage(promptText)}
                  className="rounded-full border border-indigo-200 bg-indigo-50/50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
                >
                  {promptText}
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
                className={`${isFullscreen ? "max-w-[78ch]" : "max-w-[92%]"} rounded-2xl px-3.5 py-2.5 text-sm ${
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
                ) : isStreaming ? (
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                    AI đang suy nghĩ...
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-slate-400">
                    Không có nội dung phản hồi.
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

      {/* Ô nhập câu hỏi tự do gọn gàng luôn ghim đáy khung chat */}
      <div className="border-t border-slate-200 bg-white p-2.5 shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            rows={isFullscreen ? 2 : 1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleFormKeyDown}
            placeholder="Hỏi thêm về câu này (Enter gửi, Shift+Enter xuống dòng)..."
            className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={stopStreaming}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white transition hover:bg-rose-700"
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
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm text-white transition hover:bg-indigo-700 disabled:opacity-40"
              title="Gửi câu hỏi"
              aria-label="Gửi câu hỏi"
            >
              <FaArrowRight aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <>
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px]"
          onClick={() => setIsFullscreen(false)}
          aria-hidden="true"
        />
        {panelBody}
      </>
    );
  }

  return panelBody;
}
