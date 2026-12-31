"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaCompress,
  FaExclamationCircle,
  FaExpandAlt,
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

function readLocalTheoryChat(localKey) {
  if (typeof window === "undefined" || !localKey) return [];
  try {
    const raw = window.localStorage.getItem(localKey);
    if (!raw) return [];
    return sanitizeAiChatMessages(JSON.parse(raw));
  } catch {
    return [];
  }
}

function writeLocalTheoryChat(localKey, messages) {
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
 * Cột Hỏi AI chuyên biệt nằm bên phải bên trong `TheoryStudyModal` (không che nội dung bài học).
 * Hỗ trợ lưu/xóa lịch sử theo tài khoản (Turso DB + cache localStorage), phóng to toàn màn hình
 * và nếu `isAdmin === true` bổ sung khung để AI đề xuất chỉnh sửa/bổ sung Lý thuyết.
 */
export default function TheoryAiPanel({
  onClose,
  subject,
  chapter,
  topicData,
  username,
  fullName = "",
  isAdmin = false,
  onApplySuggestion,
  onSaveDirectly,
}) {
  const safeUser = normalizeAiChatUsername(username);
  const topicKey = `${subject || ""}|||${chapter || ""}|||${topicData?.topic || ""}`;
  const localKey = makeAiChatLocalKey(username, "theory", topicKey);

  const [threadsByTopic, setThreadsByTopic] = useState({});
  const [sessionEpochByTopic, setSessionEpochByTopic] = useState({});
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streamError, setStreamError] = useState("");
  const [syncNotice, setSyncNotice] = useState("");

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
  const loadedKeysRef = useRef(new Set());

  const messages = useMemo(
    () => threadsByTopic[topicKey] || [],
    [threadsByTopic, topicKey]
  );

  // Nạp lịch sử hội thoại Lý thuyết từ localStorage và đồng bộ từ Turso DB theo tài khoản
  useEffect(() => {
    if (!topicData?.topic) return;
    const cacheTag = `${safeUser || "guest"}::${topicKey}`;
    if (loadedKeysRef.current.has(cacheTag)) return;
    loadedKeysRef.current.add(cacheTag);

    const cached = readLocalTheoryChat(localKey);
    if (cached.length > 0) {
      setThreadsByTopic((prev) => ({ ...prev, [topicKey]: cached }));
    }

    if (!safeUser) return;
    let cancelled = false;
    setIsSyncing(true);
    fetch(
      `/api/ai/chats?username=${encodeURIComponent(safeUser)}&scope=theory&contextKey=${encodeURIComponent(topicKey)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.messages)) return;
        const remote = sanitizeAiChatMessages(data.messages);
        if (remote.length > 0) {
          setThreadsByTopic((prev) => ({ ...prev, [topicKey]: remote }));
          writeLocalTheoryChat(localKey, remote);
        }
      })
      .catch(() => {
        // Giữ dữ liệu cục bộ nếu mạng tạm lỗi
      })
      .finally(() => {
        if (!cancelled) setIsSyncing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [topicData?.topic, topicKey, safeUser, localKey]);

  // Làm sạch cache trong RAM khi đổi tài khoản
  useEffect(() => {
    loadedKeysRef.current = new Set();
    setThreadsByTopic({});
    setSessionEpochByTopic({});
    setSyncNotice("");
  }, [safeUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isFullscreen]);

  // Nhấn Escape khi đang phóng to chỉ thoát Fullscreen, không đóng TheoryStudyModal
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isFullscreen]);

  // Xóa đề xuất tạm & hủy stream khi đổi chuyên đề
  useEffect(() => {
    setPendingSuggestion(null);
    setSuggestError("");
    setStreamError("");
    setSyncNotice("");
    return () => {
      chatAbortRef.current?.abort();
      chatAbortRef.current = null;
      suggestAbortRef.current?.abort();
      suggestAbortRef.current = null;
    };
  }, [topicKey]);

  const persistThread = useCallback(
    async (targetKey, targetLocalKey, list) => {
      const cleaned = sanitizeAiChatMessages(list);
      writeLocalTheoryChat(targetLocalKey, cleaned);
      if (!safeUser) return;
      try {
        await fetch("/api/ai/chats", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: safeUser,
            scope: "theory",
            subject: subject || "",
            contextKey: targetKey,
            messages: cleaned,
          }),
        });
      } catch {
        // Đã lưu cục bộ trên localStorage
      }
    },
    [safeUser, subject]
  );

  const stopChat = () => {
    chatAbortRef.current?.abort();
    chatAbortRef.current = null;
    setIsStreaming(false);
  };

  const deleteCurrentThread = async () => {
    stopChat();
    setStreamError("");
    setThreadsByTopic((prev) => ({ ...prev, [topicKey]: [] }));
    setSessionEpochByTopic((prev) => ({
      ...prev,
      [topicKey]: (prev[topicKey] || 0) + 1,
    }));
    writeLocalTheoryChat(localKey, []);
    setSyncNotice("Đã xóa lịch sử chuyên đề này.");

    if (safeUser) {
      try {
        await fetch(
          `/api/ai/chats?username=${encodeURIComponent(safeUser)}&scope=theory&contextKey=${encodeURIComponent(topicKey)}`,
          { method: "DELETE" }
        );
      } catch {
        // Đã xóa cục bộ
      }
    }
  };

  const deleteAllTheoryChats = async () => {
    if (typeof window !== "undefined") {
      const confirmed = window.confirm(
        "Bạn có chắc muốn xóa TOÀN BỘ lịch sử chat AI Lý thuyết của tài khoản này không?"
      );
      if (!confirmed) return;
    }
    stopChat();
    setStreamError("");
    setThreadsByTopic({});
    setSessionEpochByTopic((prev) => ({
      ...prev,
      [topicKey]: (prev[topicKey] || 0) + 1,
    }));
    loadedKeysRef.current = new Set();

    if (typeof window !== "undefined") {
      const prefix = makeAiChatLocalPrefix(username, "theory");
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(prefix)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    }

    setSyncNotice("Đã xóa toàn bộ lịch sử chat AI Lý thuyết.");
    if (safeUser) {
      try {
        await fetch(
          `/api/ai/chats?username=${encodeURIComponent(safeUser)}&scope=theory&all=1`,
          { method: "DELETE" }
        );
      } catch {
        // Đã xóa cục bộ
      }
    }
  };

  const sendMessage = async (rawText) => {
    const text = String(rawText || "").trim();
    if (!text || isStreaming || !topicData?.topic) return;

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
    const userMsg = { id: `u-${Date.now()}`, role: "user", content: text, reasoning: "", createdAt: nowIso };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholder = { id: assistantId, role: "assistant", content: "", reasoning: "", createdAt: nowIso };

    const nextBaseList = [...(threadsByTopic[topicKey] || []), userMsg, placeholder];
    let latestList = nextBaseList;
    setThreadsByTopic((prev) => ({
      ...prev,
      [topicKey]: nextBaseList,
    }));

    const controller = new AbortController();
    chatAbortRef.current = controller;
    setIsStreaming(true);
    let receivedContent = false;
    let receivedError = false;
    let wasAborted = false;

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
          fullName: fullName || "",
          sessionEpoch: sessionEpochByTopic[topicKey] || 0,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Lỗi máy chủ AI (HTTP ${res.status}).`);
      }

      await readSse(res, (event) => {
        if (event.type === "error") {
          receivedError = true;
          setStreamError(event.message || "Lỗi khi nhận dữ liệu từ AI.");
          return;
        }
        if (event.type === "token" && event.text) {
          receivedContent = true;
          latestList = latestList.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + event.text } : m
          );
          setThreadsByTopic((prev) => {
            const list = [...(prev[topicKey] || [])];
            const idx = list.findIndex((m) => m.id === assistantId);
            if (idx !== -1) {
              list[idx] = { ...list[idx], content: list[idx].content + event.text };
            }
            return { ...prev, [topicKey]: list };
          });
        } else if (event.type === "reasoning" && event.text) {
          latestList = latestList.map((m) =>
            m.id === assistantId ? { ...m, reasoning: m.reasoning + event.text } : m
          );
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
      if (err?.name === "AbortError") {
        wasAborted = true;
      } else {
        receivedError = true;
        setStreamError(err?.message || "Không thể kết nối tới AI.");
      }
    } finally {
      if (chatAbortRef.current === controller) {
        chatAbortRef.current = null;
      }
      // Loại bỏ bong bóng assistant rỗng để tránh treo mãi dòng "AI đang suy nghĩ..." sau khi stream kết thúc
      if (!receivedContent) {
        latestList = latestList.filter((m) => m.id !== assistantId);
        setThreadsByTopic((prev) => ({
          ...prev,
          [topicKey]: (prev[topicKey] || []).filter((m) => m.id !== assistantId),
        }));
        if (!receivedError && !wasAborted) {
          setStreamError(
            "AI chưa trả về nội dung (máy chủ có thể đang bận). Hãy thử gửi lại."
          );
        }
      }
      setIsStreaming(false);
      persistThread(topicKey, localKey, latestList);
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
      .slice(-6)
      .map((m) => `${m.role === "user" ? "Học viên" : "AI"}: ${m.content.slice(0, 500)}`)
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

  const panelContent = (
    <div
      className={
        isFullscreen
          ? "fixed inset-2 sm:inset-4 z-[70] flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl"
          : "flex h-full w-full flex-col bg-white border-l border-slate-200"
      }
      data-theory-ai-fullscreen={isFullscreen ? "true" : "false"}
    >
      {/* Header cột AI tinh gọn 1 dòng hiện đại */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shrink-0">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <FaRobot aria-hidden="true" className="text-sm" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5">
            <h4 className="shrink-0 text-sm font-bold text-slate-900">AI Lý thuyết</h4>
            <span className="truncate rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              {isSyncing ? "Đồng bộ..." : topicData?.topic || ""}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {safeUser && messages.length > 0 && (
            <button
              type="button"
              onClick={deleteAllTheoryChats}
              className="mr-0.5 rounded-md px-1.5 py-1 text-[10px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition"
              title="Xóa toàn bộ lịch sử chat AI Lý thuyết của tài khoản này"
            >
              Xóa hết
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={deleteCurrentThread}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-rose-600 transition"
              title="Xóa lịch sử chuyên đề này"
              aria-label="Xóa lịch sử chuyên đề này"
            >
              <FaTrash size={11} />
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
            title="Ẩn cột Hỏi AI"
            aria-label="Ẩn cột Hỏi AI"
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
        {syncNotice && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-center text-[11px] font-semibold text-slate-600">
            {syncNotice}
          </div>
        )}
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2.5 px-2 py-4 text-center text-xs text-slate-500">
            <p className="text-sm font-bold text-slate-800">Hỏi đáp ngay trên bài học</p>
            <p className="max-w-xs leading-relaxed">
              {safeUser
                ? `Lưu lịch sử riêng cho "${safeUser}" (tối đa 20 tin ngữ cảnh).`
                : "AI đã nắm toàn bộ nguyên lý, công thức và bẫy thi của chuyên đề này."}
            </p>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-indigo-200 bg-indigo-50/50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  {q}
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
                className={`${isFullscreen ? "max-w-[78ch]" : "max-w-[94%]"} rounded-2xl px-3 py-2 text-xs sm:text-[13px] ${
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
                ) : isStreaming ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                    AI đang suy nghĩ...
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-400">
                    Không có nội dung phản hồi.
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

      {/* Ô nhập câu hỏi gọn gàng luôn ghim đáy khung chat */}
      <div className="border-t border-slate-200 bg-white p-2.5 shrink-0">
        <div className="flex items-end gap-1.5">
          <textarea
            rows={isFullscreen ? 2 : 1}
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
              className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
            >
              <FaStopCircle /> Dừng
            </button>
          ) : (
            <button
              type="button"
              disabled={!inputText.trim()}
              onClick={() => sendMessage(inputText)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40"
              aria-label="Gửi câu hỏi"
            >
              <FaArrowRight />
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
          className="fixed inset-0 z-[65] bg-slate-900/50 backdrop-blur-[1px]"
          onClick={() => setIsFullscreen(false)}
          aria-hidden="true"
        />
        {panelContent}
      </>
    );
  }

  return panelContent;
}
