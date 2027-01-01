import { FaLayerGroup, FaChevronDown } from "react-icons/fa";

export default function ExamMap({
    quizProgress, questions, setExamMapExpanded, examMapExpanded, flaggedQuestions, currentQuestionIndex,
    setCurrentQuestionIndex, setSelectedOptionId, setIsAnswered
}) {
  return (
    <div className="mb-3 border-y border-slate-200 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-xs font-bold text-slate-600 uppercase">
          Câu đã chọn: {Object.keys(quizProgress).filter((k) => quizProgress[k]?.isAnswered).length}/{questions.length}
        </span>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[11px] font-semibold text-amber-700">
            Vàng: Cắm cờ | Xanh: Đã chọn
          </span>
          <button
            type="button"
            onClick={() => setExamMapExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <FaLayerGroup className="text-purple-600 text-[10px]" />
            <span>{examMapExpanded ? "Thu gọn bản đồ" : `Bản đồ ${questions.length} câu`}</span>
            <FaChevronDown className={`text-[10px] transition-transform ${examMapExpanded ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      <div className={`flex gap-1.5 pb-1 ${examMapExpanded ? "flex-wrap max-h-52 overflow-y-auto" : "overflow-x-auto"}`}>
        {questions.map((_, qIdx) => {
          const answered = Boolean(quizProgress[qIdx]?.isAnswered);
          const flagged = Boolean(flaggedQuestions[qIdx]);
          const isCurr = qIdx === currentQuestionIndex;
          return (
            <button
              key={qIdx}
              type="button"
              onClick={() => {
                setCurrentQuestionIndex(qIdx);
                setSelectedOptionId(quizProgress[qIdx]?.selectedOptionId || null);
                setIsAnswered(false);
              }}
              className={`h-11 w-11 shrink-0 rounded-lg text-xs font-black border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isCurr ? "ring-2 ring-blue-500 border-blue-600" : "border-slate-200"
              } ${
                flagged
                  ? "bg-amber-400 text-white"
                  : answered
                  ? "bg-emerald-500 text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {qIdx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
