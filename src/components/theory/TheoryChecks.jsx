import { FaCheckCircle, FaPlay, FaRedo, FaTimesCircle } from "react-icons/fa";
import RichContent from "@/components/RichContent";

export default function TheoryChecks({
    quickChecks, allChecksPassed, isCurrentTopicRead, correctCheckCount, topicSelections,
    handleResetQuickChecks, handleSelectQuickCheck, OPTION_LETTERS, inQuizQuickLookup,
    onStartPracticeTopic, onPracticeTopic, handleStartTopicNow
}) {
  return (
    <section id="theory-sec-check" className="scroll-mt-20 p-3.5 sm:p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h5 className="text-xs sm:text-sm font-black uppercase text-blue-900 tracking-wide flex items-center gap-2">
            <FaCheckCircle className="text-blue-600" /> Kiểm tra nhanh xác nhận nắm vững
          </h5>
          <p className="text-xs text-slate-600 mt-0.5">
            Trả lời đúng toàn bộ {quickChecks.length} câu hỏi trực tiếp từ phần trên để tự động xác nhận hoàn thành chuyên đề này.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-black tabular-nums ${
              allChecksPassed || isCurrentTopicRead
                ? "bg-emerald-100 text-emerald-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {allChecksPassed
              ? `Đạt ${correctCheckCount}/${quickChecks.length}`
              : isCurrentTopicRead
              ? "Đã xác nhận"
              : `Đúng ${correctCheckCount}/${quickChecks.length}`}
          </span>
          {Object.keys(topicSelections).length > 0 && (
            <button
              type="button"
              onClick={handleResetQuickChecks}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-600 flex items-center gap-1 transition"
            >
              <FaRedo className="text-[10px]" /> Làm lại
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {quickChecks.map((qc, qIdx) => {
          const picked = topicSelections[qIdx];
          const hasPicked = picked !== undefined;
          const isRight = picked === qc.answerIndex;

          return (
            <div
              key={qIdx}
              className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
            >
              <div className="text-sm sm:text-[15px] font-normal text-slate-900 leading-snug">
                <span className="text-blue-700 font-black mr-1.5">Câu {qIdx + 1}:</span>
                <RichContent content={qc.question} hideHighlights={!hasPicked} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {qc.options.map((opt, optIdx) => {
                  const isSelected = picked === optIdx;
                  const isCorrectOpt = optIdx === qc.answerIndex;
                  let btnClass =
                    "bg-slate-50 hover:bg-blue-50 border-slate-200 hover:border-blue-300 text-slate-800";
                  if (isSelected && isCorrectOpt) {
                    btnClass =
                      "bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500";
                  } else if (isSelected && !isCorrectOpt) {
                    btnClass =
                      "bg-rose-50 border-rose-400 text-rose-900 ring-1 ring-rose-400";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectQuickCheck(qIdx, optIdx)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs sm:text-sm font-normal transition flex items-start gap-2 ${btnClass}`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected && isCorrectOpt
                            ? "bg-emerald-600 text-white"
                            : isSelected && !isCorrectOpt
                            ? "bg-rose-600 text-white"
                            : "bg-white border border-slate-300 text-slate-700"
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="leading-snug flex-1">
                        <RichContent content={opt} hideHighlights={!hasPicked} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {hasPicked && isRight && (
                <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 flex items-start gap-2">
                  <FaCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <strong className="font-bold">Chính xác! </strong>
                    <RichContent content={qc.explanation} />
                  </div>
                </div>
              )}

              {hasPicked && !isRight && (
                <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-900 flex items-start gap-2">
                  <FaTimesCircle className="text-rose-600 mt-0.5 shrink-0" />
                  <span>
                    Chưa chính xác — hãy đối chiếu lại phần <strong>Nguyên lý / Bảng Công thức</strong> ngay phía trên rồi bấm chọn lại đáp án đúng.
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allChecksPassed && (
        <div className="px-3.5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <FaCheckCircle className="shrink-0" />
            <span>
              Đã vượt qua kiểm tra nhanh ({quickChecks.length}/{quickChecks.length}) — đã tự động ghi nhận nắm vững!
            </span>
          </span>
          {!inQuizQuickLookup && (onStartPracticeTopic || onPracticeTopic) && (
            <button
              type="button"
              onClick={handleStartTopicNow}
              className="px-3 py-1.5 rounded-lg bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-black inline-flex items-center gap-1.5 transition shrink-0"
            >
              <FaPlay className="text-[10px]" /> Luyện ngay chuyên đề này
            </button>
          )}
        </div>
      )}
    </section>
  );
}
