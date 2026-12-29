"use client";

/**
 * Hộp Kiểm tra hiểu sâu Feynman (dùng chung cho TheoryStudyModal và chế độ Flashcard):
 * Học viên tự diễn đạt bằng lời của mình -> AI chấm điểm 0–100%, chỉ ra ý đúng, ý thiếu và câu chốt chuẩn.
 */

import { useEffect, useRef, useState } from "react";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaLightbulb,
  FaRobot,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";

export default function FeynmanCheckBox({
  subject = "",
  title = "",
  referenceContent = "",
  username = "",
  fullName = "",
  compact = false,
}) {
  const [expanded, setExpanded] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progressChars, setProgressChars] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setText("");
    setError("");
    setResult(null);
    setLoading(false);
    setProgressChars(0);
  }, [title]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleEvaluate = async () => {
    if (text.trim().length < 10) {
      setError("Hãy viết ít nhất 10 ký tự diễn đạt lại bằng lời của bạn.");
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setProgressChars(0);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/ai/feynman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          subject,
          title,
          referenceContent,
          userExplanation: text.trim(),
          username: username || "guest",
          fullName: fullName || "",
        }),
      });
      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Không thể gọi AI chấm hiểu sâu.");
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
            if (evt.type === "progress") {
              setProgressChars(Number(evt.chars) || 0);
            } else if (evt.type === "evaluation" && evt.data) {
              setResult(evt.data);
            } else if (evt.type === "error") {
              setError(evt.message || "AI không thể chấm bài lúc này.");
            }
          } catch {
            // Bỏ qua chunk không hợp lệ
          }
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(err?.message || "Mất kết nối khi chấm hiểu sâu Feynman.");
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  };

  const scoreBadgeClass =
    !result
      ? ""
      : result.score >= 80
      ? "bg-emerald-600 text-white"
      : result.score >= 50
      ? "bg-amber-500 text-white"
      : "bg-rose-600 text-white";

  return (
    <section
      onClick={(e) => e.stopPropagation()}
      className={`rounded-xl border border-teal-200 bg-teal-50/50 text-left ${compact ? "p-3 mt-3" : "p-3.5 sm:p-4"} space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FaRobot className="text-teal-700 shrink-0" />
          <span className="text-xs sm:text-sm font-black text-teal-950 truncate">
            Kiểm tra hiểu sâu Feynman (tự diễn đạt bằng lời của bạn)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="rounded-lg border border-teal-300 bg-white px-3 py-1 text-xs font-bold text-teal-800 hover:bg-teal-100"
        >
          {expanded ? "Thu gọn" : "Thử tự giải thích"}
        </button>
      </div>

      {expanded && (
        <div className="space-y-2.5 pt-1">
          <textarea
            rows={compact ? 2 : 3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Hãy tưởng tượng bạn đang giảng lại khái niệm/câu hỏi này cho người mới học..."
            className="w-full rounded-lg border border-teal-200 bg-white p-2.5 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-teal-400"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleEvaluate}
              className="rounded-lg bg-teal-700 hover:bg-teal-800 px-4 py-1.5 text-xs font-black text-white disabled:opacity-50"
            >
              {loading
                ? `Đang chấm${progressChars > 0 ? ` (${progressChars} ký tự)...` : "..."}`
                : "Chấm độ hiểu sâu"}
            </button>
            {loading && (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
              >
                Hủy
              </button>
            )}
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {error}
            </p>
          )}

          {result && (
            <div className="rounded-xl border border-teal-200 bg-white p-3 space-y-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${scoreBadgeClass}`}>
                  {result.score}%
                </span>
                <span className="font-bold text-slate-900">{result.verdict}</span>
              </div>
              {result.strengths.length > 0 && (
                <div>
                  <p className="text-xs font-black text-emerald-800 flex items-center gap-1">
                    <FaCheckCircle /> Ý bạn hiểu đúng:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-0.5 mt-0.5">
                    {result.strengths.map((s, i) => (
                      <li key={i}><RichContent content={s} /></li>
                    ))}
                  </ul>
                </div>
              )}
              {result.missingPoints.length > 0 && (
                <div>
                  <p className="text-xs font-black text-amber-800 flex items-center gap-1">
                    <FaExclamationTriangle /> Ý còn thiếu / cần lưu ý:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-0.5 mt-0.5">
                    {result.missingPoints.map((m, i) => (
                      <li key={i}><RichContent content={m} /></li>
                    ))}
                  </ul>
                </div>
              )}
              {result.conciseSummary && (
                <div className="rounded-lg border border-sky-200 bg-sky-50 p-2 text-xs text-sky-950">
                  <p className="font-black flex items-center gap-1 mb-0.5">
                    <FaLightbulb className="text-sky-600" /> Câu chốt dễ nhớ:
                  </p>
                  <RichContent content={result.conciseSummary} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
