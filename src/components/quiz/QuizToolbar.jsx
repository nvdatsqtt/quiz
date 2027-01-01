import QuestionTimer from "@/components/QuestionTimer";
import { resolveQuestionTheoryRefs } from "@/lib/theoryAnchorUtils";
import { FaBookOpen, FaClock, FaFlag, FaBookmark, FaRegBookmark, FaForward, FaChevronDown, FaRobot, FaCalculator, FaBars } from "react-icons/fa";

export default function QuizToolbar({
    progressTitle, currentQuestionIndex, questions, studyMode, autoNextEnabled, handleToggleAutoNext,
    cancelAutoNext, examTimeLeft, flaggedQuestions, setFlaggedQuestions, isEditingHint,
    currQ, metadataExpanded, setMetadataExpanded, topicLabel, isAiTutorOpen, getQuestionSignals,
    isAnswered, setIsAiTutorOpen, subjectCurriculum, setCheatSheetOpen, openTheoryModal,
    deepDiveMap, handleToggleDeepDive, setTimePerQuestion, flashcardRevealed, activeSessionIdRef,
    questionSignalsRef, quizProgress, restoredNotice, timePerQuestion, theoryModalState,
    editingQuestion, showHintForm, showAssessmentModal, showSm2TimingModal, handleTimerPauseChange,
    mobileToolsOpen, setMobileToolsOpen
}) {
  return (
    <div className="quiz-toolbar mt-0.5 mb-2.5 flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 min-w-0" aria-label="Thanh trạng thái và công cụ làm bài">
      <span
        className="shrink-0 inline-flex h-8 sm:h-9 items-center rounded-full bg-slate-100 px-2.5 text-xs font-black tabular-nums text-slate-700"
        title={progressTitle}
      >
        {currentQuestionIndex + 1}/{questions.length}
      </span>

      {studyMode === "practice" ? (
        <div className="relative group shrink-0">
          <button
            type="button"
            aria-pressed={autoNextEnabled}
            aria-label={`Tự động chuyển câu sau 3 giây: ${autoNextEnabled ? "đang bật" : "đang tắt"}`}
            onClick={(e) => {
              e.stopPropagation();
              handleToggleAutoNext();
              cancelAutoNext();
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
              autoNextEnabled
                ? "border-blue-400 bg-blue-600 text-white"
                : "border-slate-300 bg-white text-slate-400 hover:text-slate-600"
            }`}
          >
            <FaForward aria-hidden="true" />
          </button>
          <span
            role="tooltip"
            className="pointer-events-none hidden sm:block absolute left-0 top-full mt-1.5 z-50 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
          >
            Tự động chuyển câu sau 3s: {autoNextEnabled ? "Đang bật (bấm để tắt)" : "Đang tắt (bấm để bật)"}
          </span>
        </div>
      ) : studyMode === "exam" ? (
        <div className="flex shrink-0 items-center gap-1">
          <span
            className={`inline-flex h-8 sm:h-9 items-center gap-1 rounded-full border px-2 text-xs font-black tabular-nums ${
              examTimeLeft <= 60
                ? "border-red-200 bg-red-50 text-red-700 animate-pulse"
                : "border-purple-200 bg-purple-50 text-purple-800"
            }`}
            title="Thời gian còn lại"
          >
            <FaClock className="text-[11px]" aria-hidden="true" />
            {String(Math.floor(examTimeLeft / 60)).padStart(2, "0")}:{String(examTimeLeft % 60).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-pressed={Boolean(flaggedQuestions[currentQuestionIndex])}
            aria-label={flaggedQuestions[currentQuestionIndex] ? "Bỏ cắm cờ câu này" : "Cắm cờ câu này"}
            onClick={(e) => {
              e.stopPropagation();
              setFlaggedQuestions((prev) => ({ ...prev, [currentQuestionIndex]: !prev[currentQuestionIndex] }));
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
              flaggedQuestions[currentQuestionIndex]
                ? "border-amber-400 bg-amber-400 text-white"
                : "border-slate-300 bg-white text-slate-500"
            }`}
            title={flaggedQuestions[currentQuestionIndex] ? "Đã cắm cờ" : "Cắm cờ câu hỏi"}
          >
            <FaFlag aria-hidden="true" />
          </button>
        </div>
      ) : (
        <span className="hidden sm:inline-flex h-9 shrink-0 items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 text-[11px] font-black text-teal-800">
          Thẻ ghi nhớ
        </span>
      )}

      {/* Pill Chủ đề trên PC (giãn đầy khoảng giữa 1 hàng ngang) */}
      {!isEditingHint && (currQ?.chapter || currQ?.topic || currQ?.q_type) ? (
        <button
          type="button"
          aria-expanded={metadataExpanded}
          aria-controls="quiz-question-metadata"
          aria-label={metadataExpanded ? "Thu gọn chủ đề và phân loại" : "Mở rộng chủ đề và phân loại"}
          onClick={(e) => {
            e.stopPropagation();
            setMetadataExpanded((prev) => !prev);
          }}
          className="hidden sm:flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-indigo-50 px-3 text-left text-[11px] font-bold text-indigo-900 transition hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          title={topicLabel}
        >
          <span className="min-w-0 flex-1 truncate">{topicLabel}</span>
          <FaChevronDown
            aria-hidden="true"
            className={`shrink-0 text-[10px] transition-transform ${metadataExpanded ? "rotate-180" : ""}`}
          />
        </button>
      ) : (
        <span className="hidden sm:block flex-1" />
      )}

      {/* Cụm công cụ & điều khiển bên phải */}
      <div className="quiz-tools ml-auto flex flex-wrap items-center justify-end gap-1">
        {!isEditingHint && studyMode !== "exam" && currQ && (
          <button
            type="button"
            aria-pressed={isAiTutorOpen}
            onClick={(e) => {
              e.stopPropagation();
              cancelAutoNext();
              const nextOpen = !isAiTutorOpen;
              if (nextOpen) {
                const sig = getQuestionSignals(currentQuestionIndex);
                if (!isAnswered) sig.openedAiTutor = true;
              }
              setIsAiTutorOpen(nextOpen);
            }}
            className={`flex h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-full border px-2 lg:px-2.5 text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${
              isAiTutorOpen
                ? "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700"
                : "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
            }`}
            aria-label={isAiTutorOpen?"Đóng gia sư AI":"Hỏi AI"}
            title={isAiTutorOpen ? "Ẩn cột AI Gia sư" : "Mở cột AI Gia sư bên phải"}
          >
            <FaRobot aria-hidden="true" className={isAiTutorOpen ? "text-yellow-300" : "text-indigo-600"} />
            <span className="sm:hidden lg:inline">Hỏi AI</span>
          </button>
        )}
        {!isEditingHint && subjectCurriculum && studyMode !== "exam" && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              cancelAutoNext();
              setCheatSheetOpen(true);
            }}
            className="flex h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-full border border-cyan-300 bg-cyan-50 px-2 xl:px-2.5 text-xs font-black text-cyan-900 transition hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-1"
            aria-label="Công thức và máy tính nháp"
            title="Mở Bảng công thức nhanh & Máy tính nháp"
          >
            <FaCalculator aria-hidden="true" className="text-cyan-700" />
            <span className="hidden xl:inline">Nháp</span>
          </button>
        )}
        {!isEditingHint && subjectCurriculum && studyMode !== "exam" && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              cancelAutoNext();
              const sig = getQuestionSignals(currentQuestionIndex);
              if (!isAnswered) sig.openedTheory = true;
              const linkedRefs = subjectCurriculum
                ? resolveQuestionTheoryRefs(currQ, subjectCurriculum)
                : [];
              const primaryRef = linkedRefs[0] || null;
              openTheoryModal(
                primaryRef?.chapter || currQ?.chapter || "",
                primaryRef?.topic || currQ?.topic || "",
                primaryRef?.anchor || "",
                { guidedMode: false }
              );
            }}
            className="flex h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 lg:px-2.5 text-xs font-black text-amber-900 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1"
            aria-label="Lý thuyết liên quan"
            title="Mở nhanh Bảng Lý thuyết & Công thức của chuyên đề này"
          >
            <FaBookOpen aria-hidden="true" className="text-amber-600" />
            <span className="hidden lg:inline">Lý thuyết</span>
          </button>
        )}
        {!isEditingHint && currQ?.id && (
          <button
            type="button"
            aria-pressed={Boolean(deepDiveMap[currQ.id])}
            aria-label={deepDiveMap[currQ.id] ? "Bỏ đánh dấu Cần tìm hiểu thêm" : "Đánh dấu Cần tìm hiểu thêm"}
            onClick={(e) => handleToggleDeepDive(e, currQ.id)}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
              deepDiveMap[currQ.id]
                ? "border-amber-400 bg-amber-400 text-white"
                : "border-slate-300 bg-white text-slate-500 hover:border-amber-400 hover:text-amber-700"
            }`}
            title={deepDiveMap[currQ.id] ? "Đã gắn: Cần tìm hiểu thêm" : "Cần tìm hiểu thêm"}
          >
            {deepDiveMap[currQ.id] ? <FaBookmark aria-hidden="true" /> : <FaRegBookmark aria-hidden="true" />}
          </button>
        )}

        <QuestionTimer
          compact={true}
          setTimePerQuestion={setTimePerQuestion}
          isAnswered={studyMode === "practice" ? isAnswered : studyMode === "flashcard" ? flashcardRevealed : false}
          resetTimer={`${activeSessionIdRef.current}-${currentQuestionIndex}`}
          initialSeconds={
            studyMode === "exam"
              ? Number(questionSignalsRef.current[currentQuestionIndex]?.thinkingSeconds || quizProgress[currentQuestionIndex]?.timeSpent || 0)
              : quizProgress[currentQuestionIndex]?.timeSpent || (restoredNotice ? timePerQuestion : 0)
          }
          externalPaused={Boolean(
            theoryModalState.open ||
            isAiTutorOpen ||
            isEditingHint ||
            editingQuestion ||
            showHintForm ||
            showAssessmentModal ||
            showSm2TimingModal
          )}
          allowManualPause={true}
          onPauseStateChange={handleTimerPauseChange}
        />

        {/* Menu công cụ phụ dùng chung */}
        <button
          type="button"
          aria-expanded={mobileToolsOpen}
          aria-label={mobileToolsOpen?"Đóng menu tùy chọn khác":"Mở menu tùy chọn khác"}
          aria-controls={mobileToolsOpen?"quiz-more-tools":undefined}
          disabled={isEditingHint}
          onClick={(e) => {
            e.stopPropagation();
            cancelAutoNext();
            setMobileToolsOpen((prev) => !prev);
          }}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xs transition ${
            mobileToolsOpen
              ? "border-blue-500 bg-blue-600 text-white"
              : "border-slate-300 bg-white text-slate-600"
          }`}
        >
          <FaBars aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
