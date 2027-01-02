import { stepRating } from "@/lib/quizCountdown";


export default function Sm2Rating({
    studyMode, isAnswered, isEditingHint, questionSm2Map, currentQuestionIndex, quizProgress,
    handleManualSm2Override, autoNextCountdown, cancelAutoNext, pauseAutoNext, resumeAutoNext
}) {
  return (
    <>
    {studyMode === "practice" && isAnswered && !isEditingHint && questionSm2Map[currentQuestionIndex] && (() => {
      const sm2Info = questionSm2Map[currentQuestionIndex];
      const cardTheme =
        sm2Info.tone === "emerald"
          ? "bg-emerald-50/90 border-emerald-300 border-l-emerald-600"
          : sm2Info.tone === "blue"
          ? "bg-blue-50/90 border-blue-300 border-l-blue-600"
          : sm2Info.tone === "amber"
          ? "bg-amber-50/90 border-amber-300 border-l-amber-500"
          : "bg-rose-50/90 border-rose-300 border-l-rose-600";
      const badgeTone =
        sm2Info.tone === "emerald"
          ? "bg-emerald-700 text-white shadow-sm"
          : sm2Info.tone === "blue"
          ? "bg-blue-600 text-white shadow-sm"
          : sm2Info.tone === "amber"
          ? "bg-amber-500 text-slate-950 shadow-sm"
          : "bg-rose-700 text-white shadow-sm";
      const quickChoices = [
        { keyNum: "1", q: 1, label: "Quên", activeCls: "bg-rose-700 text-white border-rose-700 ring-2 ring-rose-400 ring-offset-1 shadow-sm" },
        { keyNum: "2", q: 3, label: "Khó", activeCls: "bg-amber-500 text-slate-950 border-amber-600 ring-2 ring-amber-400 ring-offset-1 shadow-sm" },
        { keyNum: "3", q: 4, label: "Ổn", activeCls: "bg-blue-600 text-white border-blue-700 ring-2 ring-blue-400 ring-offset-1 shadow-sm" },
        { keyNum: "4", q: 5, label: "Dễ", activeCls: "bg-emerald-700 text-white border-emerald-700 ring-2 ring-emerald-400 ring-offset-1 shadow-sm" },
      ];
      return (
        <div
          data-sm2-bar="true"
          onPointerEnter={e => { if (e.pointerType === "mouse") pauseAutoNext(); }}
          onPointerLeave={resumeAutoNext}
          onClick={(e) => e.stopPropagation()}
          className={`mt-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 rounded-xl border border-l-4 px-3.5 py-2.5 text-xs shadow-sm transition-colors ${cardTheme}`}
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wide text-slate-700">
                Mức nhớ
              </span>
              <span role="status" className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs sm:text-sm font-black ${badgeTone}`}>
                {sm2Info.shortLabel}
              </span>
              {quizProgress[currentQuestionIndex]?.isCorrect && (
                <button type="button" className="min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-3 font-bold text-amber-950"
                  disabled={sm2Info.guessed} onClick={() => handleManualSm2Override(3, true)}>
                  {sm2Info.guessed ? "Đã ghi nhận đoán đúng" : "Đúng do đoán"}
                </button>
              )}
              {autoNextCountdown !== null && (
                <button type="button" onClick={cancelAutoNext}
                  aria-label="Dừng tự chuyển câu" className="min-h-11 rounded-lg px-2 font-bold text-blue-800 underline underline-offset-4">
                  Dừng
                </button>
              )}
              {sm2Info.adaptiveNote && (
                <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                  {sm2Info.adaptiveNote}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-600">
              {sm2Info.reason}<span className="hidden sm:inline">{sm2Info.reason?" · ":""}Phím 1–4 để đánh giá lại</span>
            </p>
          </div>
          <div className="grid grid-cols-4 sm:flex items-center gap-1.5 shrink-0" role="group" aria-label="Đánh giá lại mức nhớ SM-2"
            onKeyDown={event => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
              if (!delta) return;
              event.preventDefault();
              const next = stepRating(sm2Info.quality, delta, sm2Info.autoQuality);
              if (next === sm2Info.quality) return;
              const index = quickChoices.findIndex(choice => choice.q === (next || 1));
              event.currentTarget.children[index]?.focus();
              handleManualSm2Override(next || 1);
            }}>
            {quickChoices.map((ch) => {
              const isActive =
                sm2Info.quality === ch.q || (ch.q === 1 && sm2Info.quality === 0);
              return (
                <button
                  key={ch.q}
                  type="button"
                  aria-pressed={isActive}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleManualSm2Override(ch.q);
                  }}
                  className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border px-2 sm:px-2.5 text-xs font-black transition ${
                    isActive
                      ? ch.activeCls
                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700"
                  }`}
                >
                  <kbd className={`hidden sm:inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                    isActive ? "bg-white/25 text-inherit" : "bg-slate-100 text-slate-500"
                  }`}>
                    {ch.keyNum}
                  </kbd>
                  <span>{ch.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    })()}
    </>
  );
}
