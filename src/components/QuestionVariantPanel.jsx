"use client";

/**
 * Thẻ luyện thử câu hỏi biến thể do AI sinh tức thì (SSE streaming) ngay dưới câu hỏi hiện tại.
 * Hoàn toàn độc lập với `quizProgress` và điểm số của phiên thi chính để học viên rèn tư duy
 * chống học vẹt mà không ảnh hưởng lịch sử làm bài.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FaBolt,
  FaCheckCircle,
  FaLightbulb,
  FaRedo,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function QuestionVariantPanel({
  subject = "",
  questionObj = null,
  isOpen = false,
  onClose,
  username = "",
  fullName = "",
}) {
  const [loading, setLoading] = useState(false);
  const [progressChars, setProgressChars] = useState(0);
  const [error, setError] = useState("");
  const [variant, setVariant] = useState(null);
  const [pickedIndex, setPickedIndex] = useState(null);
  const abortRef = useRef(null);
  const lastQuestionIdRef = useRef(null);

  const stopStream = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const generateVariant = useCallback(async () => {
    if (!questionObj?.question_text && !questionObj?.question) return;
    stopStream();

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setProgressChars(0);
    setError("");
    setVariant(null);
    setPickedIndex(null);

    try {
      const res = await fetch("/api/ai/variant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          subject,
          chapter: questionObj.chapter || "",
          topic: questionObj.topic || "",
          question: questionObj.question_text || questionObj.question || "",
          options: Array.isArray(questionObj.options) ? questionObj.options : [],
          correctAnswer: questionObj.answer || "",
          hintText: questionObj.hint_text || "",
          qType: questionObj.q_type || "theory",
          username: username || "guest",
          fullName: fullName || "",
        }),
      });

      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Không thể gọi AI sinh câu hỏi biến thể.");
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
            } else if (evt.type === "variant" && evt.data) {
              setVariant(evt.data);
            } else if (evt.type === "error") {
              setError(evt.message || "AI không thể tạo câu biến thể lúc này.");
            }
          } catch {
            // Bỏ qua chunk SSE không hợp lệ
          }
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(err?.message || "Mất kết nối khi sinh câu hỏi biến thể.");
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setLoading(false);
    }
  }, [questionObj, subject, username, fullName, stopStream]);

  // Tự động sinh biến thể khi mở panel lần đầu cho một câu hỏi mới
  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }
    const qKey = questionObj?.id || questionObj?.question || "";
    if (qKey && lastQuestionIdRef.current !== qKey) {
      lastQuestionIdRef.current = qKey;
      generateVariant();
    }
  }, [isOpen, questionObj?.id, questionObj?.question, generateVariant, stopStream]);

  // Dọn dẹp AbortController khi unmount
  useEffect(() => () => stopStream(), [stopStream]);

  if (!isOpen) return null;

  const isAnsweredVariant = pickedIndex !== null;
  const isVariantCorrect = variant && pickedIndex === variant.answerIndex;

  return (
    <section
      onClick={(e) => e.stopPropagation()}
      className="mt-4 rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 p-4 sm:p-5 text-left shadow-sm space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <FaBolt className="text-sm" />
          </span>
          <div>
            <h5 className="text-sm font-black text-indigo-950 leading-tight">
              Thử 1 câu tương tự (Biến thể AI — không tính điểm lượt thi)
            </h5>
            <p className="text-[11px] font-semibold text-indigo-700">
              {questionObj?.q_type === "calculation"
                ? "Đổi số liệu đầu vào, giữ nguyên bản chất công thức để chống học vẹt."
                : "Đổi tình huống & cách hỏi để kiểm chứng hiểu sâu nguyên lý gốc."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={loading}
            onClick={generateVariant}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 text-xs font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-50"
          >
            <FaRedo className="text-[10px]" /> Sinh câu khác
          </button>
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose?.();
            }}
            aria-label="Đóng câu biến thể"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          >
            <FaTimes className="text-xs" />
          </button>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-indigo-200 bg-white/80 p-4 flex flex-wrap items-center justify-between gap-2 text-sm text-indigo-900">
          <span className="font-bold">
            Đang nhờ AI biên soạn câu biến thể{progressChars > 0 ? ` (${progressChars} ký tự...)` : "..."}
          </span>
          <button
            type="button"
            onClick={stopStream}
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            Hủy
          </button>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs sm:text-sm font-bold text-rose-700">
          {error}
        </div>
      )}

      {!loading && variant && (
        <div className="space-y-3">
          <div className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
            <RichContent content={variant.question} />
          </div>

          <div className="grid grid-cols-1 gap-2">
            {variant.options.map((opt, idx) => {
              const isCorrectOpt = idx === variant.answerIndex;
              const isPickedOpt = idx === pickedIndex;

              let cls = "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50";
              if (isAnsweredVariant) {
                if (isCorrectOpt) {
                  cls = "border-emerald-600 bg-emerald-600 text-white";
                } else if (isPickedOpt) {
                  cls = "border-rose-600 bg-rose-600 text-white";
                } else {
                  cls = "border-slate-200 bg-slate-50 text-slate-500 opacity-80";
                }
              }

              return (
                <button
                  key={`${idx}-${opt.slice(0, 12)}`}
                  type="button"
                  disabled={isAnsweredVariant}
                  onClick={() => setPickedIndex(idx)}
                  className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-semibold transition ${cls}`}
                >
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                      isAnsweredVariant && (isCorrectOpt || isPickedOpt)
                        ? "border-white bg-white text-slate-900"
                        : "border-indigo-200 bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1 leading-snug">
                    <RichContent content={opt} />
                  </span>
                  {isAnsweredVariant && isCorrectOpt && (
                    <FaCheckCircle className="shrink-0 text-white" />
                  )}
                  {isAnsweredVariant && isPickedOpt && !isCorrectOpt && (
                    <FaTimesCircle className="shrink-0 text-white" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnsweredVariant && (
            <div
              className={`rounded-xl border p-3 sm:p-4 text-xs sm:text-sm leading-relaxed space-y-1 ${
                isVariantCorrect
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-amber-200 bg-amber-50 text-amber-950"
              }`}
            >
              <p className="font-black flex items-center gap-1.5">
                <FaLightbulb className={isVariantCorrect ? "text-emerald-600" : "text-amber-600"} />
                {isVariantCorrect
                  ? "Chính xác! Bạn đã nắm vững bản chất bài toán."
                  : `Chưa đúng. Đáp án chính xác là ${OPTION_LETTERS[variant.answerIndex]}.`}
              </p>
              <RichContent as="div" content={variant.explanation} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
