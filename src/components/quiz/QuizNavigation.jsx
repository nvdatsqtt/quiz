import { resolveQuizProgressCorrectness } from "@/lib/quizChoiceIdentity";
import { FaChevronLeft, FaChevronRight, FaStopCircle, FaQuestionCircle, FaTimes } from "react-icons/fa";

export default function QuizNavigation({
    currentQuestionIndex, isSubmittingQuiz, quizProgress, questionSm2Map, studyMode, flaggedQuestions,
    handlePrevious, handleForceFinish, handleNext, questions, isAnswered, autoNextCountdown,
    shortcutHintVisible, shortcutHelpRef, shortcutHelpOpen, setShortcutHelpOpen, handleSetShortcutHintVisible,
    toolbarState, applyHighlight, clearHighlight
}) {
  const finalQuestion=studyMode!=="flashcard" && currentQuestionIndex===questions.length-1;
  return (
    <div className="quiz-actionbar select-none">
      <div className="flex items-center gap-2">
        <div className={`quiz-nav-grid grid flex-1 items-center gap-1.5 sm:gap-2.5 ${finalQuestion?"grid-cols-2":"grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.35fr)]"}`}>
          {(() => {
            const prevIdx = currentQuestionIndex - 1;
            const prevDisabled = currentQuestionIndex === 0 || isSubmittingQuiz;
            let prevPill = null;
            if (prevIdx >= 0) {
              const prevProg = quizProgress[prevIdx];
              const prevSm2 = questionSm2Map[prevIdx];
              const toneClsMap = {
                emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
                blue: "bg-blue-100 text-blue-800 border-blue-200",
                amber: "bg-amber-100 text-amber-900 border-amber-200",
                rose: "bg-rose-100 text-rose-800 border-rose-200",
                purple: "bg-purple-100 text-purple-800 border-purple-200",
                slate: "bg-slate-100 text-slate-600 border-slate-200",
              };
              if (studyMode === "practice") {
                if (prevProg?.isAnswered) {
                  const ok = resolveQuizProgressCorrectness(questions[prevIdx], prevProg) === true;
                  const sm2Label = prevSm2?.shortLabel || (ok ? "Ổn" : "Quên");
                  const tone = prevSm2?.tone || (ok ? "blue" : "rose");
                  prevPill = {
                    cls: toneClsMap[tone] || toneClsMap.slate,
                    short: `${ok ? "✓" : "✕"} ${sm2Label}`,
                    full: `${ok ? "✓ Đúng" : "✕ Sai"} · ${sm2Label}`,
                    title: `Câu ${prevIdx + 1}: ${ok ? "Đúng" : "Sai"} — Mức SM-2: ${sm2Label}`,
                  };
                } else {
                  prevPill = {
                    cls: toneClsMap.slate,
                    short: "Bỏ qua",
                    full: "Bỏ qua",
                    title: `Câu ${prevIdx + 1}: Đã bỏ qua`,
                  };
                }
              } else if (studyMode === "flashcard" && prevSm2) {
                prevPill = {
                  cls: toneClsMap[prevSm2.tone] || toneClsMap.slate,
                  short: prevSm2.shortLabel,
                  full: prevSm2.shortLabel,
                  title: `Thẻ ${prevIdx + 1}: ${prevSm2.shortLabel}`,
                };
              } else if (studyMode === "exam") {
                if (flaggedQuestions[prevIdx]) {
                  prevPill = {
                    cls: toneClsMap.amber,
                    short: "Cờ",
                    full: "Cắm cờ",
                    title: `Câu ${prevIdx + 1}: Đã cắm cờ nghi ngờ`,
                  };
                } else if (prevProg?.isAnswered) {
                  prevPill = {
                    cls: toneClsMap.purple,
                    short: "Đã chọn",
                    full: "Đã chọn",
                    title: `Câu ${prevIdx + 1}: Đã chọn đáp án`,
                  };
                }
              }
            }
            return (
              <button
                type="button"
                onClick={handlePrevious}
                disabled={prevDisabled}
                aria-label={prevPill ? `Quay lại câu trước (${prevPill.title})` : "Quay lại câu trước"}
                title={prevPill ? prevPill.title : "Quay lại câu trước"}
                className={`flex h-11 min-w-0 items-center justify-center gap-1 sm:gap-1.5 rounded-xl border px-2 sm:px-3 text-sm font-black shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-base ${
                  prevDisabled
                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                    : "cursor-pointer border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50"
                }`}
              >
                <FaChevronLeft aria-hidden="true" className="shrink-0 text-xs sm:text-sm" />
                <span className={prevPill ? "hidden md:inline shrink-0" : "truncate"}>Trước</span>
                {prevPill && (
                  <span className={`inline-flex max-w-full items-center truncate rounded-full border px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black leading-none ${prevPill.cls}`}>
                    <span className="sm:hidden truncate">{prevPill.short}</span>
                    <span className="hidden sm:inline truncate">{prevPill.full}</span>
                  </span>
                )}
              </button>
            );
          })()}
          {!finalQuestion && <button
            type="button"
            onClick={handleForceFinish}
            disabled={isSubmittingQuiz}
            aria-label={studyMode === "exam" ? "Nộp bài và chấm điểm" : studyMode === "flashcard" ? "Thoát bộ thẻ" : "Kết thúc ôn tập"}
            title={studyMode === "exam" ? "Nộp bài & Chấm điểm" : studyMode === "flashcard" ? "Thoát bộ thẻ" : "Kết thúc ôn tập"}
            className="flex h-11 min-w-0 items-center justify-center gap-1 rounded-xl border border-red-200 bg-white px-2 text-sm font-black text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 sm:text-base"
          >
            <FaStopCircle aria-hidden="true" className="shrink-0" />
            <span className="truncate">{studyMode === "exam" ? "Nộp" : studyMode === "flashcard" ? "Thoát" : "Kết thúc"}</span>
          </button>}
          <button
            type="button"
            onClick={handleNext}
            disabled={isSubmittingQuiz}
            aria-label={studyMode === "flashcard" ? (currentQuestionIndex === questions.length - 1 ? "Hoàn tất bộ thẻ" : "Thẻ tiếp theo") : studyMode === "exam" ? (currentQuestionIndex === questions.length - 1 ? "Nộp bài thi" : "Câu tiếp theo") : isAnswered ? (currentQuestionIndex === questions.length - 1 ? "Nộp bài và xem kết quả" : autoNextCountdown !== null ? `Đang chuyển câu tiếp theo (${autoNextCountdown} giây)` : "Câu hỏi tiếp theo") : (currentQuestionIndex === questions.length - 1 ? "Bỏ qua và xem kết quả" : "Bỏ qua và câu tiếp theo")}
            title={finalQuestion?"Nộp bài":"Câu tiếp theo"}
            className="flex h-11 min-w-0 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-2 text-sm font-black text-white shadow-md transition hover:from-blue-600 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 sm:text-base"
          >
            <span className="truncate">
              {currentQuestionIndex === questions.length - 1
                ? (studyMode === "flashcard" ? "Hoàn tất" : "Nộp bài")
                : autoNextCountdown !== null
                  ? `Tiếp (${autoNextCountdown}s)`
                  : isAnswered || studyMode !== "practice"
                    ? "Tiếp"
                    : "Bỏ qua"}
            </span>
            <FaChevronRight aria-hidden="true" className="shrink-0" />
          </button>
        </div>

        {/* Nút Help Icon thu gọn hướng dẫn phím tắt PC (chỉ hiện khi người dùng đã ẩn thanh hướng dẫn dưới chân trang) */}
        {!shortcutHintVisible && (
        <div ref={shortcutHelpRef} data-shortcut-popover="true" className="relative hidden sm:block shrink-0">
          <button
            type="button"
            aria-expanded={shortcutHelpOpen}
            aria-label="Hướng dẫn phím tắt bàn phím"
            title="Hướng dẫn phím tắt"
            onClick={(e) => {
              e.stopPropagation();
              setShortcutHelpOpen((prev) => !prev);
            }}
            className={`flex h-11 w-11 items-center justify-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              shortcutHelpOpen
                ? "border-blue-500 bg-blue-600 text-white shadow-sm"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaQuestionCircle className="text-base" aria-hidden="true" />
          </button>
          {shortcutHelpOpen && (
            <div
              role="dialog"
              aria-label="Hướng dẫn phím tắt"
              className="absolute bottom-full right-0 mb-2 w-72 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl z-50 text-xs text-slate-600"
            >
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5">
                <span className="font-black text-slate-800 uppercase tracking-wide">Phím tắt bàn phím</span>
                <button
                  type="button"
                  aria-label="Đóng hướng dẫn phím tắt"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShortcutHelpOpen(false);
                  }}
                  className="grid h-11 w-11 place-items-center text-slate-500 hover:text-slate-700"
                >
                  <FaTimes className="text-[11px]" aria-hidden="true" />
                </button>
              </div>
              <ul className="space-y-1.5">
                <li className="flex items-center justify-between gap-2">
                  <span>Di chuyển đáp án</span>
                  <span className="flex gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">↑</kbd>
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">↓</kbd>
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">←</kbd>
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">→</kbd>
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Xác nhận đáp án đang chọn</span>
                  <span className="flex gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Space</kbd>
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Enter</kbd>
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Chọn nhanh đáp án</span>
                  <span className="flex gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">A–D</kbd>
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">1–4</kbd>
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Đánh giá lại SM-2 (sau khi trả lời)</span>
                  <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">1–4</kbd>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Tiếp / Dừng tự chuyển</span>
                  <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Space</kbd>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Câu trước</span>
                  <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">P</kbd>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Câu sau</span>
                  <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">N</kbd>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>Đóng bảng hướng dẫn</span>
                  <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Esc</kbd>
                </li>
              </ul>
              <div className="mt-2.5 border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSetShortcutHintVisible(true);
                  }}
                  className="w-full rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100 transition"
                >
                  Hiện cố định ở cuối trang
                </button>
              </div>
            </div>
          )}
        </div>
        )}
      </div>
      {/* Dải note hướng dẫn thao tác phím tắt cố định ở footer (mặc định hiển thị, có nút ẩn thành biểu tượng ?) */}
      {shortcutHintVisible && (
        <div
          data-shortcut-popover="true"
          className="hidden sm:flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">↑↓←→</kbd>
              <span>Chọn đáp án</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">Space/Enter</kbd>
              <span>Xác nhận</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">A–D</kbd>
              <span>/</span>
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">1–4</kbd>
              <span>Chọn nhanh</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">1–4</kbd>
              <span>Đánh giá lại SM-2</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">Space</kbd>
              <span>Tiếp / Dừng</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">P / N</kbd>
              <span>Trước / Sau</span>
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSetShortcutHintVisible(false);
            }}
            aria-label="Ẩn hướng dẫn phím tắt"
            title="Ẩn xuống biểu tượng ?"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <FaTimes className="text-[9px]" aria-hidden="true" />
            <span>Ẩn</span>
          </button>
        </div>
      )}
      <p className="sr-only" role="status">
        {autoNextCountdown !== null ? `Đang tự chuyển câu sau ${autoNextCountdown} giây.` : isAnswered && resolveQuizProgressCorrectness(questions[currentQuestionIndex], quizProgress[currentQuestionIndex]) === false ? "Trả lời sai. Bấm Tiếp để tiếp tục." : ""}
      </p>

      {/* Floating Selection Toolbar (Fixed Position) — chỉ hiển thị khi KHÔNG ở chế độ edit hint */}
      {toolbarState.show && (
        <div
          className="fixed z-[9999] flex gap-1 bg-slate-800 p-1.5 rounded-lg shadow-2xl transition-all duration-200"
          style={{
            top: `${toolbarState.top}px`,
            left: `${toolbarState.left}px`,
            transform: "translateX(-50%)",
          }}
        >
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("strong")} className="px-3 py-1.5 text-white hover:bg-slate-700 rounded font-black text-xs" title="In đậm">B</button>
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("red")} className="px-3 py-1.5 text-red-400 hover:bg-slate-700 rounded font-black text-xs" title="Chữ đỏ">Red</button>
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("u")} className="px-3 py-1.5 text-white hover:bg-slate-700 rounded font-black text-xs underline" title="Gạch chân">U</button>
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("s")} className="px-3 py-1.5 text-slate-300 hover:bg-slate-700 rounded font-black text-xs line-through" title="Gạch ngang">S</button>
          <div className="w-[1px] bg-slate-600 mx-1"></div>
          <button onMouseDown={(e) => e.preventDefault()} onClick={clearHighlight} className="px-3 py-1.5 text-emerald-400 hover:bg-slate-700 rounded font-bold text-xs" title="Xóa định dạng">Clear</button>
        </div>
      )}
    </div>
  );
}
