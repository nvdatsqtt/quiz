"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaExclamationCircle,
  FaRedoAlt,
  FaRobot,
  FaStopCircle,
  FaTimes,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { markdownToHtml } from "@/lib/markdownToHtml";

const QUICK_PROMPTS = [
  "Giải thích bằng ví dụ đời thường",
  "Tóm tắt 3 ý cốt lõi dễ nhớ",
  "Bẫy hay gặp khi thi phần này",
  "Cho 1 ví dụ tính toán áp dụng",
];

/**
 * Đọc luồng SSE chuẩn hóa từ `/api/ai/theory-*` và phát từng sự kiện.
 */
async function readSse(response, onEvent) {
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
          // Bỏ qua dòng không phải JSON hợp lệ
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
 * Cột Hỏi AI chuyên biệt nằm bên phải bên trong `TheoryStudyModal` (không che nội dung bài học).
 * Nếu `isAdmin === true`, bổ sung thêm khung để AI đề xuất chỉnh sửa/bổ sung Lý thuyết rồi nạp vào trình sửa.
 */
export default function TheoryAiPanel({
  onClose,
  subject,
  chapter,
  topicData,
  username,
  isAdmin = false,
  onApplySuggestion,
  onSaveDirectly,
}) {
  const topicKey = `${chapter || ""}|||${topicData?.topic || ""}`;
  const [threadsByTopic, setThreadsByTopic] = useState({});
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState("");

  // State riêng cho tính năng AI đề xuất chỉnh sửa Lý thuyết (chỉ Admin)
  const [editInstruction, setEditInstruction] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestProgressChars, setSuggestProgressChars] = useState(0);
  const [suggestError, setSuggestError] = useState("");
  const [pendingSuggestion, setPendingSuggestion] = useState(null);
  const [isApplyingDirect, setIsApplyingDirect] = useState(false);

  const chatAbortRef = useRef(null);
  const suggestAbortRef = useRef(null);
  const bottomRef = useRef(null);

  const messages = useMemo(
    () => threadsByTopic[topicKey] || [],
    [threadsByTopic, topicKey]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  // Xóa đề xuất tạm & hủy stream khi đổi chuyên đề
  useEffect(() => {
    setPendingSuggestion(null);
    setSuggestError("");
    setStreamError("");
    return () => {
      chatAbortRef.current?.abort();
      chatAbortRef.current = null;
      suggestAbortRef.current?.abort();
      suggestAbortRef.current = null;
    };
  }, [topicKey]);

  const stopChat = () => {
    chatAbortRef.current?.abort();
    chatAbortRef.current = null;
    setIsStreaming(false);
  };

  const resetThread = () => {
    stopChat();
    setStreamError("");
    setThreadsByTopic((prev) => ({ ...prev, [topicKey]: [] }));
  };

  const sendMessage = async (rawText) => {
    const text = String(rawText || "").trim();
    if (!text || isStreaming || !topicData?.topic) return;

    setStreamError("");
    setInputText("");

    const priorHistory = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const userMsg = { id: `u-${Date.now()}`, role: "user", content: text, reasoning: "" };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholder = { id: assistantId, role: "assistant", content: "", reasoning: "" };

    setThreadsByTopic((prev) => ({
      ...prev,
      [topicKey]: [...(prev[topicKey] || []), userMsg, placeholder],
    }));

    const controller = new AbortController();
    chatAbortRef.current = controller;
    setIsStreaming(true);

    try {
      const res = await fetch("/api/ai/theory-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          subject: subject || "",
          chapter: chapter || "",
          topicData,
          history: priorHistory,
          userMessage: text,
          username: username || "anon",
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Lỗi máy chủ AI (HTTP ${res.status}).`);
      }

      await readSse(res, (event) => {
        if (event.type === "error") {
          setStreamError(event.message || "Lỗi khi nhận dữ liệu từ AI.");
          return;
        }
        if (event.type === "token" && event.text) {
          setThreadsByTopic((prev) => {
            const list = [...(prev[topicKey] || [])];
            const idx = list.findIndex((m) => m.id === assistantId);
            if (idx !== -1) {
              list[idx] = { ...list[idx], content: list[idx].content + event.text };
            }
            return { ...prev, [topicKey]: list };
          });
        } else if (event.type === "reasoning" && event.text) {
          setThreadsByTopic((prev) => {
            const list = [...(prev[topicKey] || [])];
            const idx = list.findIndex((m) => m.id === assistantId);
            if (idx !== -1) {
              list[idx] = { ...list[idx], reasoning: list[idx].reasoning + event.text };
            }
            return { ...prev, [topicKey]: list };
          });
        }
      });
    } catch (err) {
      if (err?.name !== "AbortError") {
        setStreamError(err?.message || "Không thể kết nối tới AI.");
      }
    } finally {
      if (chatAbortRef.current === controller) {
        chatAbortRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleRequestSuggestion = async () => {
    if (!isAdmin || isSuggesting || !topicData?.topic) return;
    setSuggestError("");
    setPendingSuggestion(null);
    setSuggestProgressChars(0);

    const controller = new AbortController();
    suggestAbortRef.current = controller;
    setIsSuggesting(true);

    // Đính kèm vài trao đổi gần nhất nếu Admin vừa hỏi AI để đề xuất sát ý hơn
    const chatContext = messages
      .slice(-4)
      .map((m) => `${m.role === "user" ? "Học viên" : "AI"}: ${m.content.slice(0, 400)}`)
      .join("\n");

    try {
      const res = await fetch("/api/ai/theory-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          actorUsername: username || "",
          actorRole: isAdmin ? "Admin" : "User",
          subject: subject || "",
          chapter: chapter || "",
          topicData,
          instruction: editInstruction.trim(),
          chatContext,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Không thể yêu cầu AI đề xuất (HTTP ${res.status}).`);
      }

      await readSse(res, (event) => {
        if (event.type === "progress") {
          setSuggestProgressChars(Number(event.chars || 0));
        } else if (event.type === "suggestion" && event.data) {
          setPendingSuggestion(event.data);
        } else if (event.type === "error") {
          setSuggestError(event.message || "Lỗi khi tạo đề xuất chỉnh sửa.");
        }
      });
    } catch (err) {
      if (err?.name !== "AbortError") {
        setSuggestError(err?.message || "Không thể kết nối AI.");
      }
    } finally {
      if (suggestAbortRef.current === controller) {
        suggestAbortRef.current = null;
      }
      setIsSuggesting(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-white border-l border-slate-200">
      {/* Header cột AI */}
      <div className="flex items-center justify-between gap-2 bg-indigo-700 px-3 py-2.5 text-white shrink-0">
        <div className="flex min-w-0 items-center gap-2">
          <FaRobot aria-hidden="true" className="text-yellow-300 shrink-0" />
          <div className="min-w-0">
            <h4 className="truncate text-xs font-black sm:text-sm">AI Gia sư Lý thuyết</h4>
            <p className="truncate text-[10px] font-semibold text-indigo-100">
              {topicData?.topic || ""}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={resetThread}
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/20 transition"
              title="Làm mới hội thoại chuyên đề này"
            >
              <FaRedoAlt size={11} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/20 transition"
            title="Ẩn cột Hỏi AI"
          >
            <FaTimes size={13} />
          </button>
        </div>
      </div>

      {/* Khung AI đề xuất chỉnh sửa Lý thuyết (chỉ Admin) */}
      {isAdmin && (
        <div className="border-b border-amber-200 bg-amber-50/80 px-3 py-2.5 space-y-2 shrink-0">
          <p className="text-[11px] font-black uppercase text-amber-900 flex items-center gap-1.5">
            <FaBolt className="text-amber-600" /> AI đề xuất sửa lý thuyết (Admin)
          </p>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={editInstruction}
              onChange={(e) => setEditInstruction(e.target.value)}
              placeholder="VD: Thêm ví dụ tính nút cổ chai..."
              className="min-w-0 flex-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-amber-400"
            />
            {isSuggesting ? (
              <button
                type="button"
                onClick={() => {
                  suggestAbortRef.current?.abort();
                  setIsSuggesting(false);
                }}
                className="shrink-0 rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-black text-white"
              >
                Dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRequestSuggestion}
                className="shrink-0 rounded-lg bg-amber-600 hover:bg-amber-700 px-2.5 py-1.5 text-[11px] font-black text-white transition"
              >
                Đề xuất
              </button>
            )}
          </div>

          {isSuggesting && (
            <p className="text-[11px] font-semibold text-amber-800">
              AI đang soạn bản nháp... ({suggestProgressChars} ký tự)
            </p>
          )}
          {suggestError && (
            <p className="text-[11px] font-bold text-rose-700">{suggestError}</p>
          )}
          {pendingSuggestion && (
            <div className="rounded-lg border border-emerald-200 bg-white p-2.5 space-y-2 text-xs text-slate-800">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-emerald-950 leading-snug">
                  {pendingSuggestion.changeSummary}
                </p>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                  {pendingSuggestion.diffs?.length || 0} thay đổi
                </span>
              </div>

              {Array.isArray(pendingSuggestion.diffs) && pendingSuggestion.diffs.length > 0 && (
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {pendingSuggestion.diffs.map((d, idx) => {
                    const cls =
                      d.type === "added"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                        : d.type === "removed"
                        ? "border-rose-200 bg-rose-50 text-rose-900"
                        : "border-amber-200 bg-amber-50 text-amber-950";
                    const tag =
                      d.type === "added"
                        ? "+ Thêm"
                        : d.type === "removed"
                        ? "- Gỡ"
                        : "~ Sửa";
                    return (
                      <div key={idx} className={`rounded-md border p-2 text-[11px] space-y-1 ${cls}`}>
                        <p className="font-black">
                          {tag} · {d.fieldLabel}
                        </p>
                        {d.before && (
                          <p className="line-through opacity-75 break-words">{d.before}</p>
                        )}
                        {d.after && (
                          <p className="font-semibold break-words">{d.after}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {onSaveDirectly && (
                  <button
                    type="button"
                    disabled={isApplyingDirect}
                    onClick={async () => {
                      setIsApplyingDirect(true);
                      setSuggestError("");
                      try {
                        await onSaveDirectly(
                          pendingSuggestion.nextData || pendingSuggestion
                        );
                        setPendingSuggestion(null);
                      } catch (err) {
                        setSuggestError(err?.message || "Không thể lưu bản vá lên DB.");
                      } finally {
                        setIsApplyingDirect(false);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-2.5 py-1.5 text-[11px] font-black text-white transition"
                  >
                    <FaCheck /> {isApplyingDirect ? "Đang lưu..." : "Lưu ngay lên DB"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isApplyingDirect}
                  onClick={() => {
                    if (onApplySuggestion) {
                      onApplySuggestion(
                        pendingSuggestion.nextData || pendingSuggestion,
                        pendingSuggestion.changeSummary || ""
                      );
                    }
                    setPendingSuggestion(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 transition"
                >
                  Mở trình sửa
                </button>
                <button
                  type="button"
                  disabled={isApplyingDirect}
                  onClick={() => setPendingSuggestion(null)}
                  className="ml-auto rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  Bỏ qua
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Vùng hội thoại */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5 text-left">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-800">Hỏi đáp ngay trên bài học</p>
            <p>AI đã nắm toàn bộ nguyên lý, bảng công thức và bẫy thi của chuyên đề này.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[94%] rounded-2xl px-3 py-2 text-xs sm:text-[13px] ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white font-medium"
                    : "border border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                {msg.role === "assistant" && msg.reasoning && (
                  <details className="mb-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600">
                    <summary className="cursor-pointer font-bold text-indigo-700">
                      Quá trình suy luận
                    </summary>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed">{msg.reasoning}</p>
                  </details>
                )}
                {msg.role === "user" ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                ) : msg.content ? (
                  <RichContent content={markdownToHtml(msg.content)} as="div" />
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                    AI đang suy nghĩ...
                  </span>
                )}
              </div>
            </div>
          ))
        )}

        {streamError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2 text-xs font-bold text-red-700">
            <FaExclamationCircle className="mt-0.5 shrink-0" />
            <span>{streamError}</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Nút hỏi nhanh */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-2 shrink-0">
        <div className="flex flex-wrap gap-1">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isStreaming}
              onClick={() => sendMessage(q)}
              className="rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Ô nhập câu hỏi */}
      <div className="border-t border-slate-200 bg-white p-2.5 shrink-0">
        <div className="flex items-end gap-1.5">
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(inputText);
              }
            }}
            placeholder="Hỏi thêm về chuyên đề này..."
            className="flex-1 resize-none rounded-xl border border-slate-300 px-2.5 py-2 text-xs sm:text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={stopChat}
              className="flex h-10 shrink-0 items-center gap-1 rounded-xl bg-rose-600 px-3 text-xs font-black text-white hover:bg-rose-700"
            >
              <FaStopCircle /> Dừng
            </button>
          ) : (
            <button
              type="button"
              disabled={!inputText.trim()}
              onClick={() => sendMessage(inputText)}
              className="flex h-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-3 text-white hover:bg-indigo-700 disabled:opacity-40"
              aria-label="Gửi câu hỏi"
            >
              <FaArrowRight />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
