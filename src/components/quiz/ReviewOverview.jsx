

export default function ReviewOverview({
    progressPercentage, answeredQuestionsCount, totalInFilter, wrongQuestionsList, studyMode,
    setStudyMode, handleModeChange, practiceMode, dueTodayQuestionsList, deepDiveQuestionsList
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
      <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
        <span className="shrink-0 text-[11px] font-black uppercase tracking-wider text-indigo-700">
          Độ phủ
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <span className="shrink-0 text-xs font-black tabular-nums text-slate-800">
          {answeredQuestionsCount}/{totalInFilter}{" "}
          <span className="text-indigo-600">({progressPercentage}%)</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={wrongQuestionsList.length === 0}
          onClick={() => {
            if (studyMode === "exam") setStudyMode("practice");
            handleModeChange("wrong");
          }}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            studyMode !== "exam" && practiceMode === "wrong"
              ? "border-rose-500 bg-rose-600 text-white"
              : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
          }`}
        >
          <span>Cần củng cố</span>
          <span className="tabular-nums font-black">{wrongQuestionsList.length}</span>
        </button>
        <button
          type="button"
          disabled={dueTodayQuestionsList.length === 0}
          onClick={() => {
            if (studyMode === "exam") setStudyMode("practice");
            handleModeChange("due_today");
          }}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            studyMode !== "exam" && practiceMode === "due_today"
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
          }`}
        >
          <span>SM-2</span>
          <span className="tabular-nums font-black">{dueTodayQuestionsList.length}</span>
        </button>
        <button
          type="button"
          disabled={deepDiveQuestionsList.length === 0}
          onClick={() => {
            if (studyMode === "exam") setStudyMode("practice");
            handleModeChange("deep_dive");
          }}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            studyMode !== "exam" && practiceMode === "deep_dive"
              ? "border-amber-500 bg-amber-500 text-white"
              : "border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
          }`}
        >
          <span>Đánh dấu</span>
          <span className="tabular-nums font-black">{deepDiveQuestionsList.length}</span>
        </button>
      </div>
    </div>
  );
}
