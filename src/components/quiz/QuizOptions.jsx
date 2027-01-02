import RichContent from "@/components/RichContent";
import {FaChevronDown,FaPen,FaBookOpen} from "react-icons/fa";
import QuestionImageGallery from "@/components/QuestionImageGallery";
import { resolveQuizChoice } from "@/lib/quizChoiceIdentity";

export default function QuizOptions({question,parsedHintData,
  currentQuestionIndex, markOptionsShown, studyMode, isAnswered, quizProgress, selectedOptionId, pendingClick, focusedOptionIndex, expandedOptionHints, cancelAutoNext, setExpandedOptionHints, confirmOption, setFocusedOptionIndex, handleAnswer, optionPrefixes, handleStartEditHint, user}) {
  const selectedProgress = quizProgress[currentQuestionIndex];
  return (
    <div
      key={`${currentQuestionIndex}:${question?.id}`}
      ref={markOptionsShown}
      className="mt-3 space-y-3 [&_button]:min-h-11"
    >
      {question?.options?.map((option, index) => {
        const optionId = option.id;
        const choice = resolveQuizChoice(question, optionId);
        const isCorrect = choice?.isCorrect === true;
        const isPicked = Boolean(choice) && (selectedProgress?.selectedOptionId ?? selectedOptionId) === optionId;

        const showReveal = studyMode === "practice" && isAnswered;
        const isExamPicked = studyMode === "exam" && isPicked;
        const isPending = pendingClick?.index === index && !showReveal;
        const isKeyboardFocused =
          focusedOptionIndex === index &&
          (studyMode === "exam" || (studyMode === "practice" && !isAnswered));
        const optionHintText = parsedHintData.options[index]?.hint;
        const canExpandHint = showReveal && (Boolean(optionHintText) || isCorrect);
        const isHintOpen = canExpandHint && Boolean(expandedOptionHints[index]);

        const toggleOptionHint = (e) => {
          e.stopPropagation();
          cancelAutoNext();
          setExpandedOptionHints((prev) => ({
            ...prev,
            [index]: !prev[index],
          }));
        };

        return (
          <div key={optionId} className="flex flex-col gap-1.5">
            <button
              type="button"
              data-keyboard-focused={isKeyboardFocused ? "true" : undefined}
              aria-pressed={isPending || isPicked || isExamPicked}
              aria-expanded={canExpandHint ? isHintOpen : undefined}
              onClick={(e) => {
                if (!choice) return;
                if (canExpandHint) {
                  toggleOptionHint(e);
                } else if (studyMode === "exam" || (studyMode === "practice" && !isAnswered)) {
                  if (!confirmOption(index)) {
                    setFocusedOptionIndex(null);
                    return;
                  }
                  handleAnswer(optionId);
                }
              }}
              className={`relative flex min-h-[52px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[15px] font-normal leading-snug transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 sm:min-h-[50px] sm:gap-3 sm:px-4 sm:py-2.5 sm:text-base ${showReveal && isCorrect
                  ? "bg-green-800 text-white border-green-800"
                  : showReveal && isPicked
                    ? "bg-red-800 text-white border-red-800"
                    : isExamPicked
                      ? `bg-purple-600 text-white border-purple-600 shadow-purple-100${isKeyboardFocused ? " ring-2 ring-blue-500 ring-offset-2" : ""}`
                      : isKeyboardFocused || isPending
                        ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500 ring-offset-1 text-slate-900 shadow-sm"
                        : "bg-slate-50 hover:bg-blue-50 hover:border-blue-300 focus:bg-blue-50 text-slate-800 border-slate-200 hover:shadow-sm"
                }`}
            >
              <span className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-sm font-black transition ${showReveal && isCorrect
                  ? "bg-white text-green-800 border-white font-extrabold"
                  : showReveal && isPicked
                    ? "bg-white text-red-800 border-white font-extrabold"
                    : isExamPicked
                      ? "bg-white text-purple-600 border-white font-extrabold"
                      : isKeyboardFocused || isPending
                        ? "bg-blue-600 text-white border-blue-600 font-extrabold"
                        : "bg-white text-blue-600 border-blue-100"
                }`}>
                {optionPrefixes[index]}
              </span>
              <span id={`option-text-${index}`} className="flex-1 min-w-0 leading-relaxed">
                {showReveal ? (
                  <RichContent content={parsedHintData.options[index]?.text || option.text} />
                ) : (
                  <RichContent content={option.text} hideHighlights={true} />
                )}
              </span>
              {showReveal && (isCorrect || isPicked) && (
                <span className="inline-flex shrink-0 items-center gap-1 font-bold">
                  <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                    <path d={isCorrect ? "M3 10l5 5 9-10" : "M5 5l10 10M15 5L5 15"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="sr-only sm:not-sr-only">{isCorrect ? "Đúng" : "Sai"}</span>
                </span>
              )}
              {isPending && (
                <span className="absolute right-2 -top-2.5 rounded-full bg-blue-700 px-2 py-0.5 text-center text-[11px] font-bold text-white" role="status">Chạm lại để xác nhận</span>
              )}
              {isKeyboardFocused && !canExpandHint && (
                <span className="hidden sm:inline-flex shrink-0 items-center rounded-md border border-blue-200 bg-white/90 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                  Enter / Space
                </span>
              )}
              {canExpandHint && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold transition ${
                    showReveal && (isCorrect || isPicked)
                      ? "bg-black/15 text-white"
                      : "bg-slate-200/80 text-slate-600"
                  }`}
                  title={isHintOpen ? "Thu gọn giải thích" : "Mở xem giải thích"}
                >
                  <span className="hidden sm:inline">{isHintOpen ? "Ẩn" : "Giải thích"}</span>
                  <FaChevronDown
                    aria-hidden="true"
                    className={`text-[10px] transition-transform duration-200 ${isHintOpen ? "rotate-180" : ""}`}
                  />
                </span>
              )}
            </button>

            {/* Khối giải thích tự động mở cho đáp án đúng (và đáp án sai vừa chọn), vẫn cho phép bấm thu gọn/mở rộng */}
            {isHintOpen && isCorrect && (
              <div
                data-option-hint-panel="true"
                className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-left text-sm relative z-10 shadow-sm leading-relaxed"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-extrabold text-emerald-800 flex items-center gap-1.5 text-xs sm:text-sm">
                    <FaBookOpen className="text-emerald-600" /> Gợi ý giải thích đáp án
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartEditHint();
                    }}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                  >
                    <FaPen size={10} /> Sửa gợi ý &amp; Highlight
                  </button>
                </div>
                <div>
                  {optionHintText ? (
                    <RichContent
                      as="div"
                      content={optionHintText}
                      className="text-slate-800 font-medium whitespace-pre-line leading-relaxed text-sm"
                    />
                  ) : (
                    <p className="text-slate-500 italic font-bold text-xs">Chưa có gợi ý nào</p>
                  )}
                  <QuestionImageGallery
                    images={question?.images}
                    placement="hint"
                  />
                </div>
              </div>
            )}

            {isHintOpen && !isCorrect && optionHintText && (
              <div
                data-option-hint-panel="true"
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left text-sm relative z-10 shadow-sm leading-relaxed"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5 text-xs sm:text-sm">
                    <FaBookOpen className="text-blue-500" /> Giải thích vì sao sai
                  </span>
                </div>
                <RichContent
                  as="div"
                  content={optionHintText}
                  className="text-slate-700 font-medium whitespace-pre-line leading-relaxed text-sm"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>

  );
}
