"use client";

/**
 * Thẻ luyện câu hỏi tương tự (Câu đại diện <-> Biến thể) ngay dưới câu hỏi hiện tại.
 * - Hiển thị ngay các câu hỏi cùng nhóm đã lưu sẵn trong Turso DB kèm số lần Đúng/Sai (`✓ X · ✗ Y`).
 * - Hỗ trợ làm trực tiếp từng câu tương tự và ghi nhận lịch sử vào `user_question_attempts`
 *   để đánh giá Hiểu thực chất / phát hiện học vẹt.
 * - Giữ nút "Tạo thêm câu tương tự (AI)" (SSE streaming) và tự động lưu vào DB cùng nhóm.
 */

import {useAnswerGuard} from "@/hooks/useAnswerGuard";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaBolt,
  FaCheckCircle,
  FaLayerGroup,
  FaLightbulb,
  FaPlus,
  FaTimes,
  FaTimesCircle,
  FaTrash,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { getQuestionGroupRootId, resolveAttemptCounts } from "@/lib/questionGroupUtils";
import { readOptionIdentity } from "@/lib/questionOptionIds";
import { buildVariantAttempt } from "@/lib/questionStatsUtils";
import { parseHint } from "@/lib/hintUtils";

const OPTION_LETTERS = ["A", "B", "C", "D"];

/**
 * Trích lời giải đúng từ chuỗi JSON Hint v3 hoặc fallback sang `explanation`.
 */
function getCorrectExplanation(qObj) {
  if (!qObj) return "";
  if (qObj.explanation) return String(qObj.explanation);
  const identity = readOptionIdentity(qObj);
  if (!identity) return "";
  const ansIdx = identity.optionIds.indexOf(identity.correctOptionId);
  const rawHint = typeof qObj.hint_text === "string" ? qObj.hint_text : JSON.stringify(qObj.hint_text || "");
  return String(parseHint(rawHint, qObj)?.options?.[ansIdx]?.hint || "");
}

export default function QuestionVariantPanel({
  subject = "",
  questionObj = null,
  siblingQuestions = [],
  recall = false,
  questionStatsMap = {},
  isOpen = false,
  isAdmin = false,
  onClose,
  onRecordVariantAttempt,
  onVariantCreated,
  onDeleteVariant,
  username = "",
  fullName = "",
}) {
  const {pendingClick,markOptionsShown,confirmOption,elapsedSeconds}=useAnswerGuard();
  const [revealed,setRevealed]=useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progressChars, setProgressChars] = useState(0);
  const [error, setError] = useState("");
  const [pickedByQid, setPickedByQid] = useState({});
  const pickedGuardRef = useRef(new Set());
  const [savedNotice, setSavedNotice] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const abortRef = useRef(null);
  const lastRootIdRef = useRef(null);

  const stopStream = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  // Chọn mặc định câu tương tự đầu tiên khi mở panel hoặc đổi sang câu hỏi khác
  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }
    const qKey = questionObj?.id || "";
    if (qKey && lastRootIdRef.current !== qKey) {
      lastRootIdRef.current = qKey;
      setError("");
      setSavedNotice("");
      setPickedByQid({});
      pickedGuardRef.current.clear();
      setSelectedId(siblingQuestions[0]?.id || null);
    } else if (!selectedId && siblingQuestions.length > 0) {
      setSelectedId(siblingQuestions[0].id);
    }
  }, [isOpen, questionObj?.id, siblingQuestions, selectedId, stopStream]);

  // Dọn dẹp AbortController khi unmount
  useEffect(() => () => stopStream(), [stopStream]);

  const activeQuestion = useMemo(() => {
    const question = selectedId
      ? siblingQuestions.find((q) => q.id === selectedId) || siblingQuestions[0] || null
      : siblingQuestions[0] || null;
    // Giữ phiên bản người học vừa làm khi kho câu cập nhật, không chuyển đáp án review sang revision mới.
    return question ? pickedByQid[question.id]?.displayQuestion || question : null;
  }, [siblingQuestions, selectedId, pickedByQid]);

  const generateAndSaveVariant = useCallback(async () => {
    const sourceIdentity = readOptionIdentity(questionObj);
    if (!questionObj?.id || !sourceIdentity) {
      setError("Câu gốc chưa có phiên bản xác thực; không thể tạo biến thể ngân hàng.");
      return;
    }
    stopStream();

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setProgressChars(0);
    setError("");
    setSavedNotice("");

    try {
      const rootId = getQuestionGroupRootId(questionObj);
      const existingStems = [
        questionObj.question,
        ...siblingQuestions.map((s) => s.question),
      ].slice(0, 6);

      const res = await fetch("/api/ai/variant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          subject,
          chapter: questionObj.chapter || "",
          topic: questionObj.topic || "",
          questionId: questionObj.id,
          questionRevision: sourceIdentity.revision,
          parentQuestionId: rootId,
          existingStems,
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
              const savedQ = evt.data.savedQuestion;
              if (savedQ) {
                onVariantCreated?.(savedQ);
                setSelectedId(savedQ.id);
                setSavedNotice("Đã tạo và tự động lưu câu biến thể mới vào kho cùng nhóm.");
              } else {
                setSavedNotice("Đã tạo câu biến thể (lưu kho tạm chưa hoàn tất).");
              }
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
  }, [questionObj, siblingQuestions, subject, username, fullName, onVariantCreated, stopStream]);

  const handlePickOption = (qObj, selectedOptionId) => {
    if (!qObj || pickedGuardRef.current.has(qObj.id)) return;
    const attempt = buildVariantAttempt(qObj, selectedOptionId);
    if (!attempt) {
      setError("Không xác minh được ID phương án của phiên bản này. Vui lòng tải lại câu.");
      return;
    }
    // Khóa ngay để hai thao tác nhanh trước lần React render kế tiếp không ghi trùng attempt.
    pickedGuardRef.current.add(qObj.id);
    attempt.run = crypto.randomUUID();
    attempt.thinkingSeconds = elapsedSeconds();
    const identity = readOptionIdentity(qObj);
    const displayQuestion = {
      ...qObj,
      options: identity.optionIds.map((id, index) => ({ id, text: identity.options[index] })),
      correct_option_id: identity.correctOptionId,
      content_revision: identity.revision,
    };
    setPickedByQid((prev) => ({ ...prev, [qObj.id]: { ...attempt, displayQuestion } }));
    onRecordVariantAttempt?.(displayQuestion, attempt.isCorrect, attempt.selectedOptionId, attempt);
  };

  const handleDelete = async (qObj) => {
    if (!isAdmin || !qObj?.id || qObj.question_role !== "variant") return;
    if (typeof window !== "undefined" && !window.confirm("Xóa câu biến thể này khỏi kho Turso DB?")) {
      return;
    }
    setDeletingId(qObj.id);
    setError("");
    try {
      const res = await fetch(`/api/questions/${encodeURIComponent(qObj.id)}?role=Admin`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Không thể xóa câu biến thể.");
      }
      onDeleteVariant?.(qObj.id);
      const remaining = siblingQuestions.filter((s) => s.id !== qObj.id);
      setSelectedId(remaining[0]?.id || null);
      setSavedNotice("Đã xóa câu biến thể khỏi kho.");
    } catch (err) {
      setError(err?.message || "Lỗi khi xóa câu biến thể.");
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  const activeIdentity = readOptionIdentity(activeQuestion);
  const activeOptions = activeIdentity
    ? activeIdentity.optionIds.map((id, index) => ({ id, text: activeIdentity.options[index] })) : [];
  const pickedAttempt = activeQuestion ? pickedByQid[activeQuestion.id] : undefined;
  const isAnsweredVariant = pickedAttempt !== undefined;
  const isVariantCorrect = isAnsweredVariant && pickedAttempt.isCorrect;
  const explanationText = getCorrectExplanation(activeQuestion);

  return (
    <section
      onClick={(e) => e.stopPropagation()}
      className="mt-4 rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 p-4 sm:p-5 text-left shadow-sm space-y-3"
    >
      {/* Header panel */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <FaLayerGroup className="text-sm" />
          </span>
          <div>
            <h5 className="text-sm font-black text-indigo-950 leading-tight">
              Câu hỏi tương tự cùng nhóm ({siblingQuestions.length})
            </h5>
            <p className="text-[11px] font-semibold text-indigo-700">
              Luyện biến thể đã lưu sẵn để kiểm chứng hiểu sâu — tự động lưu lịch sử Đúng/Sai.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={loading}
            onClick={generateAndSaveVariant}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-indigo-600 bg-indigo-600 px-3 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <FaPlus className="text-[10px]" /> Tạo thêm câu tương tự (AI)
          </button>
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose?.();
            }}
            aria-label="Đóng panel câu tương tự"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          >
            <FaTimes className="text-xs" />
          </button>
        </div>
      </div>

      {/* Thanh chọn nhanh các câu tương tự trong nhóm kèm huy hiệu Đúng/Sai */}
      {siblingQuestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {siblingQuestions.map((sq, idx) => {
            const isActive = activeQuestion?.id === sq.id;
            const counts = resolveAttemptCounts(questionStatsMap[sq.id] || sq.attemptCounts || null);
            const label = sq.isRepresentative ? "Câu đại diện" : `Biến thể ${idx + 1}`;
            return (
              <button
                key={sq.id}
                type="button"
                onClick={() => {
                  setSelectedId(sq.id);
                  setSavedNotice("");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  isActive
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                }`}
              >
                <span>{label}</span>
                {counts.total > 0 ? (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-black tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : counts.wrong > counts.correct
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    ✓{counts.correct} · ✗{counts.wrong}
                  </span>
                ) : (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    Mới
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {savedNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
          {savedNotice}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-indigo-200 bg-white/80 p-4 flex flex-wrap items-center justify-between gap-2 text-sm text-indigo-900">
          <span className="font-bold flex items-center gap-2">
            <FaBolt className="text-amber-500" />
            Đang nhờ AI biên soạn &amp; lưu câu biến thể{progressChars > 0 ? ` (${progressChars} ký tự...)` : "..."}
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

      {!loading && !activeQuestion && siblingQuestions.length === 0 && (
        <div className="rounded-xl border border-dashed border-indigo-300 bg-white/70 p-4 text-center text-xs sm:text-sm text-slate-600">
          Chưa có câu tương tự lưu sẵn cho câu hỏi này. Hãy bấm <strong>Tạo thêm câu tương tự (AI)</strong> để sinh và lưu ngay vào kho!
        </div>
      )}

      {activeQuestion && (
        <div className="space-y-3 rounded-xl border border-indigo-100 bg-white/90 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="text-sm sm:text-base font-normal text-slate-900 leading-relaxed flex-1">
              <RichContent content={activeQuestion.question} hideHighlights={!isAnsweredVariant} />
            </div>
            {isAdmin && activeQuestion.question_role === "variant" && (
              <button
                type="button"
                disabled={deletingId === activeQuestion.id}
                onClick={() => handleDelete(activeQuestion)}
                title="Xóa câu biến thể này (Admin)"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 disabled:opacity-50"
              >
                <FaTrash className="text-xs" />
              </button>
            )}
          </div>

          {!activeIdentity && <p role="alert" className="rounded-lg bg-amber-50 p-2 text-xs font-semibold text-amber-900">Câu này chưa có ID phiên bản hợp lệ. Chưa thể ghi điểm; cần cập nhật dữ liệu ngoại tuyến.</p>}
          {activeIdentity && (recall && !isAnsweredVariant && revealed!==activeQuestion.id ?
            <button type="button" className="min-h-11 w-full rounded-xl bg-indigo-700 px-3 text-sm font-bold text-white"
              onClick={()=>setRevealed(activeQuestion.id)}>Tự nhớ rồi hiện các phương án</button> :
          <div key={activeQuestion.id} ref={markOptionsShown} className="grid grid-cols-1 gap-2">
            {activeOptions.map((opt, idx) => {
              const isCorrectOpt = opt.id === activeIdentity.correctOptionId;
              const isPickedOpt = opt.id === pickedAttempt?.selectedOptionId;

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
                  key={opt.id}
                  type="button"
                  disabled={isAnsweredVariant}
                  aria-pressed={isPickedOpt||pendingClick?.index===idx}
                  onClick={() => {if(confirmOption(idx))handlePickOption(activeQuestion, opt.id)}}
                  className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-normal transition ${cls} ${!isAnsweredVariant&&pendingClick?.index===idx?"ring-2 ring-indigo-600":""}`}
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
                    <RichContent content={opt.text} hideHighlights={!isAnsweredVariant} />
                    {!isAnsweredVariant && pendingClick?.index===idx && <span className="block font-bold text-indigo-800" role="status">Bấm lại để xác nhận</span>}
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
          </div>)}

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
                  ? "Chính xác! Đã ghi nhận lượt đúng cho nhóm kiến thức này."
                  : `Chưa đúng. Đáp án chính xác là ${OPTION_LETTERS[activeOptions.findIndex((option) => option.id === activeIdentity?.correctOptionId)] || "?"}.`}
              </p>
              {explanationText && <RichContent as="div" content={explanationText} />}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
