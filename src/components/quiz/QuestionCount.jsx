

export default function QuestionCount({
    maxSelectCount, setSelectedQuestionCount, selectedQuestionCount
}) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">3</span>
          <span className="text-sm font-black text-slate-800">Số lượng câu hỏi</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[10, 20, 40].filter((n) => n < maxSelectCount).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setSelectedQuestionCount(preset)}
              className={`h-7 rounded-full border px-2.5 text-xs font-bold tabular-nums transition ${
                selectedQuestionCount === preset
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white text-slate-600 hover:border-blue-400"
              }`}
            >
              {preset}
            </button>
          ))}
          {maxSelectCount > 0 && (
            <button
              type="button"
              onClick={() => setSelectedQuestionCount(maxSelectCount)}
              className={`h-7 rounded-full border px-2.5 text-xs font-bold tabular-nums transition ${
                selectedQuestionCount === maxSelectCount
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white text-slate-600 hover:border-blue-400"
              }`}
            >
              Tất cả ({maxSelectCount})
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold tabular-nums text-slate-400">
          {maxSelectCount === 0 ? 0 : Math.min(5, maxSelectCount)}
        </span>
        <input
          type="range"
          min={maxSelectCount === 0 ? 0 : Math.min(5, maxSelectCount)}
          max={maxSelectCount}
          value={selectedQuestionCount}
          disabled={maxSelectCount === 0}
          onChange={(e) => setSelectedQuestionCount(parseInt(e.target.value))}
          className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-600 disabled:opacity-50"
        />
        <span className="shrink-0 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-black tabular-nums text-white shadow-sm">
          {selectedQuestionCount}/{maxSelectCount}
        </span>
      </div>
    </div>
  );
}
