

export default function PracticeScope({
    unseenQuestionsList, wrongQuestionsList, dueTodayQuestionsList, deepDiveQuestionsList,
    practiceMode, handleModeChange
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">2</span>
        <span className="text-sm font-black text-slate-800">Chọn tập câu hỏi cần ôn</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {[
          {
            key: "normal",
            label: "Ôn tập thông minh",
            count: null,
            disabled: false,
            activeCls: "border-blue-600 bg-blue-600 text-white shadow-sm",
            badgeCls: "bg-white/20 text-white",
            desc: "Ưu tiên các câu hỏi ít gặp và đa dạng cách hỏi để ôn tập hiệu quả.",
          },
          {
            key: "unseen",
            label: "Chưa gặp",
            count: unseenQuestionsList.length,
            disabled: unseenQuestionsList.length === 0,
            activeCls: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
            badgeCls: "bg-emerald-100 text-emerald-800",
            desc:
              unseenQuestionsList.length === 0
                ? "Bạn đã gặp hết câu hỏi trong bộ lọc này."
                : "Chỉ lấy các câu hỏi mới bạn chưa từng làm.",
          },
          {
            key: "wrong",
            label: "Cần củng cố",
            count: wrongQuestionsList.length,
            disabled: wrongQuestionsList.length === 0,
            activeCls: "border-rose-600 bg-rose-600 text-white shadow-sm",
            badgeCls: "bg-rose-100 text-rose-800",
            desc:
              wrongQuestionsList.length === 0
                ? "Bạn chưa có câu hỏi nào trả lời sai trong bộ lọc."
                : "Làm lại các câu đã trả lời sai, ưu tiên câu sai nhiều nhất.",
          },
          {
            key: "due_today",
            label: "Đến hạn SM-2",
            count: dueTodayQuestionsList.length,
            disabled: dueTodayQuestionsList.length === 0,
            activeCls: "border-indigo-600 bg-indigo-600 text-white shadow-sm",
            badgeCls: "bg-indigo-100 text-indigo-800",
            desc:
              dueTodayQuestionsList.length === 0
                ? "Không có câu nào đến hạn ôn tập hôm nay."
                : "Lặp lại ngắt quãng các câu quá hạn hoặc dễ quên theo thuật toán SM-2.",
          },
          {
            key: "deep_dive",
            label: "Cần tìm hiểu",
            count: deepDiveQuestionsList.length,
            disabled: deepDiveQuestionsList.length === 0,
            activeCls: "border-amber-500 bg-amber-500 text-white shadow-sm",
            badgeCls: "bg-amber-100 text-amber-900",
            desc:
              deepDiveQuestionsList.length === 0
                ? "Chưa có câu nào được gắn nhãn trong bộ lọc này."
                : "Ôn lại các câu bạn đã đánh dấu để nghiên cứu sâu.",
          },
        ].map((mode) => {
          const isActive = practiceMode === mode.key;
          return (
            <button
              key={mode.key}
              type="button"
              disabled={mode.disabled}
              onClick={() => handleModeChange(mode.key)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                mode.disabled
                  ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                  : isActive
                    ? mode.activeCls
                    : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50/40"
              }`}
            >
              <span>{mode.label}</span>
              {mode.count !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-black tabular-nums ${
                    mode.disabled
                      ? "bg-slate-200 text-slate-400"
                      : isActive
                        ? "bg-white/25 text-white"
                        : mode.badgeCls
                  }`}
                >
                  {mode.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs font-medium text-slate-500">
        {practiceMode === "unseen"
          ? unseenQuestionsList.length === 0
            ? "Bạn đã gặp hết câu hỏi trong bộ lọc này."
            : "Chỉ lấy các câu hỏi mới bạn chưa từng làm."
          : practiceMode === "wrong"
            ? wrongQuestionsList.length === 0
              ? "Bạn chưa có câu hỏi nào trả lời sai trong bộ lọc."
              : "Làm lại các câu đã trả lời sai, ưu tiên câu sai nhiều nhất."
            : practiceMode === "due_today"
              ? dueTodayQuestionsList.length === 0
                ? "Không có câu nào đến hạn ôn tập hôm nay."
                : "Lặp lại ngắt quãng các câu quá hạn hoặc dễ quên theo thuật toán SM-2."
              : practiceMode === "deep_dive"
                ? deepDiveQuestionsList.length === 0
                  ? "Chưa có câu nào được gắn nhãn trong bộ lọc này."
                  : "Ôn lại các câu bạn đã đánh dấu để nghiên cứu sâu."
                : "Ưu tiên các câu hỏi ít gặp và đa dạng cách hỏi để ôn tập hiệu quả."}
      </p>
    </div>
  );
}
