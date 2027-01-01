import { FaSlidersH, FaBookOpen } from "react-icons/fa";

export default function StudyModeTabs({
    hubMode, setHubMode, guidedPath, dueTodayQuestionsList, wrongQuestionsList
}) {
  return (
    <div
      role="tablist"
      aria-label="Chọn chế độ học môn này"
      className="mb-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-slate-100 p-1.5 border border-slate-200"
    >
      <button
        type="button"
        role="tab"
        aria-selected={hubMode === "learn"}
        onClick={() => setHubMode("learn")}
        className={`rounded-xl px-4 py-3 text-left transition flex items-start gap-3 ${
          hubMode === "learn"
            ? "bg-white text-blue-700 shadow-sm ring-1 ring-blue-200"
            : "text-slate-600 hover:bg-white/60"
        }`}
      >
        <span
          className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
            hubMode === "learn" ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600"
          }`}
        >
          <FaBookOpen />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm sm:text-base font-black leading-tight">
            Học tập từng bước
          </span>
          <span className="block mt-0.5 text-[11px] sm:text-xs font-medium text-slate-500">
            Lý thuyết → Kiểm tra nhanh → Luyện chuyên đề ({guidedPath.completedTopicsCount}/{guidedPath.totalTopicsCount})
          </span>
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={hubMode === "review"}
        onClick={() => setHubMode("review")}
        className={`rounded-xl px-4 py-3 text-left transition flex items-start gap-3 ${
          hubMode === "review"
            ? "bg-white text-indigo-700 shadow-sm ring-1 ring-indigo-200"
            : "text-slate-600 hover:bg-white/60"
        }`}
      >
        <span
          className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
            hubMode === "review" ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"
          }`}
        >
          <FaSlidersH />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm sm:text-base font-black leading-tight">
            Ôn tập tự do
          </span>
          <span className="block mt-0.5 text-[11px] sm:text-xs font-medium text-slate-500">
            Bộ lọc, Ôn thông minh, SM-2 ({dueTodayQuestionsList.length}), Cần củng cố ({wrongQuestionsList.length}), Thi thử
          </span>
        </span>
      </button>
    </div>
  );
}
