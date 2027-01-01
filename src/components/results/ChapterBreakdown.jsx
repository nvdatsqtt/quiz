

export default function ChapterBreakdown({
    chapterBreakdown, totalBreakdownTopics, onOpenChapterTheory, onPracticeChapter, onOpenTopicTheory,
    onPracticeTopic
}) {
  return (
    <div className="w-full bg-white border border-slate-100 shadow-md rounded-2xl p-4 sm:p-6 mb-5 sm:mb-8 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Phân tích phân cấp Chương ⊃ Chuyên đề
          </p>
          <h3 className="text-lg sm:text-xl font-black text-slate-800">
            Độ chính xác theo Chương và Chuyên đề
          </h3>
        </div>
        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full w-fit tabular-nums">
          {chapterBreakdown.length} Chương · {totalBreakdownTopics} Chuyên đề
        </span>
      </div>
      <div className="space-y-4">
        {chapterBreakdown.map((item) => {
          const barColor =
            item.accuracy >= 80
              ? "bg-emerald-500"
              : item.accuracy >= 50
              ? "bg-amber-500"
              : "bg-red-500";
          const badgeColor =
            item.accuracy >= 80
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : item.accuracy >= 50
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-red-50 text-red-700 border-red-200";
          const isCumulativeOnlyChapter =
            item.isPrimaryChapter === false && Boolean(item.hasCumulativeReview);
          return (
            <div
              key={item.chapter}
              className={`p-3.5 sm:p-4 rounded-xl border ${
                isCumulativeOnlyChapter
                  ? "border-purple-200 bg-purple-50/30"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="min-w-0 flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wide shrink-0">
                    Chương
                  </span>
                  <span className="font-black text-slate-900 text-sm sm:text-base">
                    {item.chapter}
                  </span>
                  {isCumulativeOnlyChapter && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-black shrink-0">
                      Ôn kế thừa chặng trước
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full border tabular-nums ${badgeColor}`}>
                    {item.correct}/{item.total} câu ({item.accuracy}%)
                  </span>
                  {onOpenChapterTheory && (
                    <button
                      type="button"
                      onClick={() => onOpenChapterTheory(item.chapter)}
                      className="min-h-9 text-xs font-black px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition shadow-sm"
                    >
                      Lý thuyết chương
                    </button>
                  )}
                  {onPracticeChapter && (
                    <button
                      type="button"
                      onClick={() => onPracticeChapter(item.chapter)}
                      className="min-h-9 text-xs font-black px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm"
                    >
                      Ôn cả chương
                    </button>
                  )}
                </div>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${barColor} transition-all duration-500`}
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>

              {/* Danh sách các Chuyên đề con trực thuộc Chương */}
              {Array.isArray(item.topics) && item.topics.length > 0 && (
                <div className="mt-3 pl-3 border-l-2 border-indigo-200 space-y-2">
                  {item.topics.map((tp) => {
                    const tpBadge =
                      tp.accuracy >= 80
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : tp.accuracy >= 50
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-red-50 text-red-700 border-red-200";
                    return (
                      <div
                        key={`${item.chapter}|||${tp.topic}`}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-slate-200/80"
                      >
                        <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 text-[10px] font-black uppercase shrink-0">
                            Chuyên đề
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-800">
                            {tp.topic}
                          </span>
                          {tp.hasCumulativeReview && tp.primaryCount === 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold shrink-0">
                              Ôn kế thừa
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border tabular-nums ${tpBadge}`}>
                            {tp.correct}/{tp.total} ({tp.accuracy}%)
                          </span>
                          {onOpenTopicTheory && (
                            <button
                              type="button"
                              onClick={() => onOpenTopicTheory(item.chapter, tp.topic)}
                              className="min-h-8 text-[11px] font-bold px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition"
                            >
                              Lý thuyết
                            </button>
                          )}
                          {onPracticeTopic && (
                            <button
                              type="button"
                              onClick={() => onPracticeTopic(item.chapter, tp.topic)}
                              className="min-h-8 text-[11px] font-bold px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 transition"
                            >
                              Ôn chuyên đề
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
