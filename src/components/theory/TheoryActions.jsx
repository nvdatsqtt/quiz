import { FaArrowLeft, FaArrowRight, FaLock, FaPlay } from "react-icons/fa";
import { makeTopicReadKey } from "@/lib/learningPath";

export default function TheoryActions({
    prevStep, canGoPrev, handleNavigateFlat, nextStep, canGoNext, activeStage, inQuizQuickLookup,
    onStartPracticeTopic, onPracticeTopic, onChangeTopicPracticeSizePref, topicRepCoverageMap,
    activeTopicData, topicPracticeSizePref, isGuidedLocked, onClose, mustPassQuickCheckFirst,
    scrollToSection, correctCheckCount, quickChecks, handleStartTopicNow
}) {
  return (
    <div className="pt-2 pb-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2">
        {prevStep && canGoPrev && (
          <button
            type="button"
            onClick={() => handleNavigateFlat(prevStep)}
            className="min-h-10 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition"
          >
            <FaArrowLeft className="text-xs" /> Mục trước
          </button>
        )}
        {nextStep && canGoNext && (
          <button
            type="button"
            onClick={() => handleNavigateFlat(nextStep)}
            className="min-h-10 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition"
          >
            {nextStep.stage !== activeStage.stage
              ? "Sang Chương tiếp theo"
              : "Chuyên đề tiếp theo"}{" "}
            <FaArrowRight className="text-xs" />
          </button>
        )}
      </div>

      {!inQuizQuickLookup && (onStartPracticeTopic || onPracticeTopic) && (
        <div className="flex flex-col items-end gap-2">
          {onChangeTopicPracticeSizePref && (
            <div className="flex flex-wrap items-center justify-end gap-1.5 text-[11px]">
              {(() => {
                const cov = topicRepCoverageMap?.[makeTopicReadKey(activeStage.chapter, activeTopicData.topic)];
                if (!cov || cov.totalReps <= 0) return null;
                return (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-600 tabular-nums">
                    Đã phủ {cov.seenReps}/{cov.totalReps} đại diện
                  </span>
                );
              })()}
              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                {[
                  { value: "smart", label: "Thông minh" },
                  { value: 15, label: "15" },
                  { value: 20, label: "20" },
                  { value: 30, label: "30" },
                  { value: "all", label: "Tất cả" },
                ].map((opt) => {
                  const active = topicPracticeSizePref === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => onChangeTopicPracticeSizePref(opt.value)}
                      className={`px-2 py-1 rounded-md font-bold transition ${
                        active
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-white hover:text-slate-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
          {!isGuidedLocked && onPracticeTopic && onStartPracticeTopic && (
            <button
              type="button"
              onClick={() => {
                onPracticeTopic(activeStage.chapter, activeTopicData.topic);
                onClose();
              }}
              className="min-h-10 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition"
            >
              Chọn vào bộ lọc
            </button>
          )}
          {mustPassQuickCheckFirst ? (
            <button
              type="button"
              onClick={() => scrollToSection("theory-sec-check")}
              className="min-h-10 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-sm flex items-center gap-2 transition"
            >
              <FaLock className="text-xs" /> Hoàn thành Kiểm tra nhanh ({correctCheckCount}/{quickChecks.length}) để mở Bước 3
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartTopicNow}
              className="min-h-10 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm shadow-sm flex items-center gap-2 transition"
            >
              <FaPlay className="text-xs" />{" "}
              {isGuidedLocked
                ? "Bước 3: Luyện tập câu hỏi chuyên đề này"
                : "Bước 2: Luyện ngay chuyên đề này"}
            </button>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
