import { computeSm2Update, evaluateAutoSm2Quality } from "@/lib/spacedRepetition";
import RichContent from "@/components/RichContent";
import QuestionVariantPanel from "@/components/QuestionVariantPanel";
import { getSiblingQuestions } from "@/lib/questionGroupUtils";
import { queueQuizStats } from "@/lib/quizOutbox";
import { resolveQuestionTheoryRefs } from "@/lib/theoryAnchorUtils";
import { FaBookOpen, FaBolt, FaExpandAlt } from "react-icons/fa";

export default function AnswerResources({
    studyMode, isAnswered, isEditingHint, questions, currentQuestionIndex,
    selectedOptionId, subjectCurriculum, rawQuestions, questionStatsMap, cancelAutoNext,
    setTheoryQuickOpen, theoryQuickOpen, setVariantPanelOpen, variantPanelOpen, openTheoryModal,
    decodedSubject, recall, sm2TimingConfig, user, setQuestionStatsMap, sessionHistoryIdRef, activeSessionIdRef, activeSessionGenerationRef,setRawQuestions
}) {
  return (
    <>
    {(studyMode === "practice" && isAnswered) && !isEditingHint && questions[currentQuestionIndex] && (() => {
      const currQ = questions[currentQuestionIndex];
      const isCalc = currQ.q_type === "calculation";
      const isWrong = selectedOptionId && selectedOptionId !== currQ.correct_option_id;
      const highlightVariant = isCalc || isWrong;
      const linkedTheoryRefs = subjectCurriculum ? resolveQuestionTheoryRefs(currQ, subjectCurriculum) : [];
      const refBadges = linkedTheoryRefs.map((r) => r.badge).join(", ");
      const siblingQuestions = getSiblingQuestions(currQ, rawQuestions, questionStatsMap);
      return (
        <div className="mt-2">
          <div className="flex flex-wrap items-center gap-2">
            {linkedTheoryRefs.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cancelAutoNext();
                  setTheoryQuickOpen((prev) => !prev);
                }}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition ${
                  theoryQuickOpen
                    ? "border-amber-500 bg-amber-500 text-white shadow-sm"
                    : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                }`}
              >
                <FaBookOpen className={theoryQuickOpen ? "text-white" : "text-amber-600"} />
                <span>{theoryQuickOpen ? "Ẩn lý thuyết liên quan" : "Lý thuyết liên quan"}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
                    theoryQuickOpen ? "bg-white/25 text-white" : "bg-amber-200/80 text-amber-900"
                  }`}
                >
                  {refBadges}
                </span>
              </button>
            )}
            {studyMode === "practice" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cancelAutoNext();
                  setVariantPanelOpen((prev) => !prev);
                }}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition ${
                  variantPanelOpen
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                    : highlightVariant
                    ? "border-indigo-400 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 shadow-sm"
                    : "border-slate-300 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                }`}
              >
                <FaBolt className={variantPanelOpen ? "text-amber-300" : "text-indigo-600"} />
                {variantPanelOpen
                  ? "Ẩn câu tương tự"
                  : siblingQuestions.length > 0
                  ? `Câu tương tự cùng nhóm (${siblingQuestions.length})`
                  : isCalc
                  ? "Tạo câu tương tự (đổi số liệu)"
                  : isWrong
                  ? "Tạo câu tương tự để nhớ chắc"
                  : "Tạo câu tương tự (AI)"}
              </button>
            )}
          </div>

          {/* Thẻ xem nhanh đoạn Lý thuyết liên kết sau khi trả lời */}
          {theoryQuickOpen && linkedTheoryRefs.length > 0 && (
            <div
              data-option-hint-panel="true"
              className="mt-2 rounded-xl border border-amber-200 bg-amber-50/75 p-3 space-y-2.5 text-left text-xs sm:text-sm shadow-sm"
            >
              {linkedTheoryRefs.map((ref) => (
                <div key={`${ref.chapter}-${ref.topic}-${ref.anchor}`} className="rounded-lg border border-amber-200/80 bg-white p-2.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="shrink-0 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                        {ref.badge}
                      </span>
                      <span className="truncate font-black text-slate-800">
                        {ref.label} · {ref.topic}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cancelAutoNext();
                        openTheoryModal(ref.chapter, ref.topic, ref.anchor);
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-900 hover:bg-amber-200 transition"
                    >
                      <FaExpandAlt className="text-[10px]" aria-hidden="true" />
                      <span>Mở rộng đọc toàn bộ</span>
                    </button>
                  </div>
                  {ref.quote && (
                    <p className="text-xs font-semibold italic text-amber-900 bg-amber-50 rounded px-2 py-1 border-l-2 border-amber-400">
                      Tóm tắt: {ref.quote}
                    </p>
                  )}
                  <RichContent
                    as="div"
                    content={ref.fullContent}
                    className="text-slate-800 leading-relaxed text-xs sm:text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {studyMode === "practice" && (
            <QuestionVariantPanel
              subject={decodedSubject}
              questionObj={currQ}
              recall={recall && studyMode==="practice"}
              siblingQuestions={siblingQuestions}
              questionStatsMap={questionStatsMap}
              isOpen={variantPanelOpen}
              isAdmin={user?.role === "Admin"}
              onClose={() => setVariantPanelOpen(false)}
              onRecordVariantAttempt={(variantQ, isCorrect, selectedOptionId, attempt) => {
                const prior = questionStatsMap[variantQ.id];
                const { quality } = evaluateAutoSm2Quality({
                  question: variantQ, isCorrect, thinkingSeconds: attempt.thinkingSeconds,
                  timingConfig: sm2TimingConfig, wasRegressed: !isCorrect && prior?.recentOutcomes?.at(-1) === "C",
                });
                // Cập nhật lạc quan thống kê ngay trên client để huy hiệu Đúng/Sai đổi tức thì
                setQuestionStatsMap((prev) => {
                  const existing = prev[variantQ.id] || {
                    id: variantQ.id,
                    countMeet: 0,
                    countCorrect: 0,
                    correctAttempts: 0,
                    wrongAttempts: 0,
                  };
                  const nextCorrect = Number(existing.correctAttempts || 0) + (isCorrect ? 1 : 0);
                  const nextWrong = Number(existing.wrongAttempts || 0) + (isCorrect ? 0 : 1);
                  return {
                    ...prev,
                    [variantQ.id]: {
                      ...existing,
                      ...computeSm2Update(existing, {isCorrect, quality, guardSameDay:true}),
                      recentOutcomes: [...(existing.recentOutcomes || []), isCorrect ? "C" : "W"].slice(-15),
                      countMeet: Number(existing.countMeet || 0) + 1,
                      countCorrect: Number(existing.countCorrect || 0) + (isCorrect ? 1 : -1),
                      correctAttempts: nextCorrect,
                      wrongAttempts: nextWrong,
                      lastOutcome: isCorrect ? "C" : "W",
                    },
                  };
                });
                if (user?.username) {
                  queueQuizStats({
                      username: user.username,
                      subject: decodedSubject,
                      sourceMode: "variant_panel",
                      // Đặt UUID của lượt làm trước metadata để không va chạm khi source_ref bị giới hạn độ dài.
                      sourceRef: `variant:${attempt.run}:${sessionHistoryIdRef.current}:${currQ.id}`,
                      sessionId:activeSessionIdRef.current,sessionGeneration:activeSessionGenerationRef.current,
                      answeredAt: new Date().toISOString(),
                      stats: [
                        {
                          id: variantQ.id, quality, thinkingSeconds: attempt.thinkingSeconds, attemptIndex: 0,
                          isAnswered: true,
                          isEncountered: true,
                          isCorrect,
                          selectedOptionId: attempt?.selectedOptionId ?? selectedOptionId,
                          questionRevision: attempt?.questionRevision ?? null,
                        },
                      ],
                  });
                }
              }}
              onVariantCreated={(savedQ) => {
                setRawQuestions((prev) =>
                  prev.some((q) => q.id === savedQ.id) ? prev : [...prev, savedQ]
                );
              }}
              onDeleteVariant={(deletedId) => {
                setRawQuestions((prev) => prev.filter((q) => q.id !== deletedId));
              }}
              username={user?.username || "guest"}
              fullName={user?.fullName || ""}
            />
          )}
        </div>
      );
    })()}
    </>
  );
}
