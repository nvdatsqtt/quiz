import { FaCheckCircle, FaLock, FaSearch } from "react-icons/fa";
import { makeTopicReadKey } from "@/lib/learningPath";

export default function TheoryContents({
    activeStage, searchQuery, setSearchQuery, filteredTopics, readTopicsMap, isStepUnlocked,
    showChapterMasterSheet, activeTopicData, activeStageProgress, setActiveTopicName,
    setShowChapterMasterSheet, setSidebarOpen
}) {
  return (
    <aside className="absolute md:static inset-y-0 left-0 z-30 w-64 md:w-60 lg:w-64 border-r border-slate-200 bg-slate-50 flex flex-col shrink-0 shadow-xl md:shadow-none">
      <div className="p-2 border-b border-slate-200 space-y-1.5">
        <p className="text-[10px] font-black uppercase tracking-wider text-indigo-700 px-0.5 truncate">
          Chuyên đề trong {activeStage.shortTitle} ({activeStage.topics?.length || 0})
        </p>
        <div className="relative">
          <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Lọc chuyên đề..."
            className="w-full pl-7 pr-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <nav className="overflow-y-auto p-1.5 space-y-1 flex-1" aria-label="Danh sách chuyên đề">
        {filteredTopics.map((t) => {
          const rKey = makeTopicReadKey(activeStage.chapter, t.topic);
          const isRead = Boolean(readTopicsMap[rKey]);
          const isUnlocked = isStepUnlocked(activeStage.chapter, t.topic);
          const isCurr = !showChapterMasterSheet && activeTopicData?.topic === t.topic;
          const tProg = activeStageProgress?.topicsProgress?.find((x) => x.topic === t.topic);
          return (
            <button
              key={t.topic}
              type="button"
              disabled={!isUnlocked}
              title={!isUnlocked ? "Hoàn thành chuyên đề trước để mở khóa" : t.topic}
              onClick={() => {
                if (!isUnlocked) return;
                setActiveTopicName(t.topic);
                setShowChapterMasterSheet(false);
                if (typeof window !== "undefined" && window.innerWidth < 768) {
                  setSidebarOpen(false);
                }
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition flex items-center gap-2 ${
                isCurr
                  ? "bg-blue-600 text-white font-bold shadow-sm"
                  : !isUnlocked
                  ? "text-slate-400 bg-slate-100/70 cursor-not-allowed opacity-75"
                  : "text-slate-700 hover:bg-slate-200/70 font-medium"
              }`}
            >
              <span
                className={`w-4 text-center text-[11px] font-black shrink-0 tabular-nums ${
                  isCurr
                    ? "text-amber-300"
                    : !isUnlocked
                    ? "text-slate-400"
                    : isRead
                    ? "text-emerald-600"
                    : "text-slate-400"
                }`}
              >
                {!isUnlocked ? (
                  <FaLock className="inline text-[10px]" />
                ) : isRead ? (
                  <FaCheckCircle className="inline text-xs" />
                ) : (
                  `${t.order}.`
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{t.topic}</span>
              {tProg && (
                <span
                  className={`text-[10px] font-bold tabular-nums shrink-0 ${
                    isCurr ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {tProg.totalQuestions}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
