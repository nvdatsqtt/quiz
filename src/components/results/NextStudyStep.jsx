import { FaCheckCircle, FaBookOpen, FaPlay, FaArrowRight, FaLayerGroup } from "react-icons/fa";

export default function NextStudyStep({
    unlockedNextTopic, nextTheoryStep, isCurriculumEnd, recommendedStep, onOpenTopicTheory,
    sessionScope, subject, topicCoverage, onPracticeRemainingUnseenTopic, onPracticeTopic,
    onPracticeChapter, onOpenChapterTheory
}) {
  return (
    <div className="w-full bg-gradient-to-br from-amber-50 via-white to-indigo-50/60 border border-amber-200 shadow-sm rounded-2xl p-4 sm:p-5 mb-5 sm:mb-7 text-left space-y-3">
      {unlockedNextTopic && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-black text-emerald-900">
          <FaCheckCircle className="text-emerald-600" />
          <span>Đã luyện chuyên đề. Bạn có thể học tiếp và quay lại ôn các câu chưa vững.</span>
        </div>
      )}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {nextTheoryStep ? (
            <>
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                nextTheoryStep.isNewChapter
                  ? "bg-indigo-600 text-white"
                  : "bg-amber-500 text-slate-950"
              }`}>
                {nextTheoryStep.isNewChapter
                  ? "Chuyển sang Chương tiếp theo"
                  : "Chuyên đề tiếp theo trong Chương"}
              </span>
              <p className="text-xs font-bold text-slate-600">
                Chương: {nextTheoryStep.shortTitle || nextTheoryStep.chapter}
              </p>
              <p className="text-sm sm:text-base font-black text-slate-900">
                Chuyên đề {nextTheoryStep.topicOrder}/{nextTheoryStep.chapterTopicCount}: {nextTheoryStep.topic}
              </p>
            </>
          ) : isCurriculumEnd ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                Hoàn tất lộ trình lý thuyết
              </span>
              <p className="text-sm sm:text-base font-black text-emerald-900">
                Bạn đã đi tới chuyên đề cuối cùng của Chương cuối cùng trong đề cương!
              </p>
              <p className="text-xs text-slate-600 font-medium">
                Hãy chuyển sang chế độ Thi thử tổng hợp hoặc rà soát lại các chuyên đề có độ chính xác thấp.
              </p>
            </>
          ) : recommendedStep && onOpenTopicTheory ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                Đề xuất bước học tiếp theo
              </span>
              <p className="text-xs font-bold text-slate-600">
                Chương: {recommendedStep.shortTitle || recommendedStep.chapter}
              </p>
              <p className="text-sm sm:text-base font-black text-slate-900">
                {recommendedStep.order
                  ? `Chuyên đề ${recommendedStep.order}: ${recommendedStep.topic}`
                  : `Chuyên đề: ${recommendedStep.topic}`}
              </p>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-slate-800 text-white">
                Hành động tiếp theo
              </span>
              <p className="text-sm sm:text-base font-black text-slate-900">
                {sessionScope?.type === "topic"
                  ? `Tiếp tục củng cố Chuyên đề: ${sessionScope.topic}`
                  : `Tiếp tục củng cố Chương: ${sessionScope?.chapter || subject}`}
              </p>
            </>
          )}
        </div>

        {nextTheoryStep && onOpenTopicTheory ? (
          <button
            type="button"
            onClick={() => onOpenTopicTheory(nextTheoryStep.chapter, nextTheoryStep.topic)}
            className={`min-h-11 px-4 sm:px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-black shadow-md inline-flex items-center justify-center gap-2 transition shrink-0 ${
              nextTheoryStep.isNewChapter
                ? "bg-indigo-600 hover:bg-indigo-700"
                : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            <FaBookOpen className="text-xs" />
            <span>{nextTheoryStep.buttonLabel}</span>
            <FaArrowRight className="text-xs" />
          </button>
        ) : !isCurriculumEnd && recommendedStep && onOpenTopicTheory ? (
          recommendedStep.currentSubStep === "practice" && onPracticeTopic ? (
            <button
              type="button"
              onClick={() => onPracticeTopic(recommendedStep.chapter, recommendedStep.topic)}
              className="min-h-11 px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-md inline-flex items-center justify-center gap-2 transition shrink-0"
            >
              <FaPlay className="text-xs" />
              <span>Luyện tập chuyên đề đề xuất</span>
              <FaArrowRight className="text-xs" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenTopicTheory(recommendedStep.chapter, recommendedStep.topic)}
              className="min-h-11 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black shadow-md inline-flex items-center justify-center gap-2 transition shrink-0"
            >
              <FaBookOpen className="text-xs" />
              <span>Học lý thuyết chuyên đề đề xuất</span>
              <FaArrowRight className="text-xs" />
            </button>
          )
        ) : null}
      </div>

      {/* Hàng nút hành động ngữ cảnh ngay cho Chuyên đề / Chương vừa làm */}
      {(sessionScope?.type === "topic" || sessionScope?.type === "chapter") && (
        <div className="pt-2.5 border-t border-amber-200/80 flex flex-wrap items-center gap-2">
          {sessionScope.type === "topic" && (
            <>
              {topicCoverage && topicCoverage.totalReps > 0 && (
                <span className={`min-h-9 px-3 py-1.5 rounded-lg border text-xs font-black inline-flex items-center gap-1.5 tabular-nums ${
                  topicCoverage.unseenReps === 0
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                    : "bg-slate-50 border-slate-200 text-slate-700"
                }`}>
                  <FaCheckCircle className={topicCoverage.unseenReps === 0 ? "text-emerald-600" : "text-slate-400"} />
                  Đã phủ {topicCoverage.seenReps}/{topicCoverage.totalReps} câu đại diện
                </span>
              )}
              {topicCoverage && topicCoverage.unseenReps > 0 && onPracticeRemainingUnseenTopic && (
                <button
                  type="button"
                  onClick={() => {
                    const batch = Math.min(
                      topicCoverage.unseenReps <= 25 ? topicCoverage.unseenReps : 20,
                      topicCoverage.unseenReps
                    );
                    onPracticeRemainingUnseenTopic(sessionScope.chapter, sessionScope.topic, batch);
                  }}
                  className="min-h-9 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm transition"
                >
                  <FaPlay className="text-[10px]" /> Làm tiếp{" "}
                  {Math.min(
                    topicCoverage.unseenReps <= 25 ? topicCoverage.unseenReps : 20,
                    topicCoverage.unseenReps
                  )}{" "}
                  câu đại diện chưa gặp còn lại
                </button>
              )}
              {onPracticeTopic && (
                <button
                  type="button"
                  onClick={() => onPracticeTopic(sessionScope.chapter, sessionScope.topic)}
                  className="min-h-9 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-1.5 transition"
                >
                  <FaPlay className="text-[10px]" /> Ôn lại chuyên đề này
                </button>
              )}
              {onOpenTopicTheory && (
                <button
                  type="button"
                  onClick={() => onOpenTopicTheory(sessionScope.chapter, sessionScope.topic)}
                  className="min-h-9 px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black inline-flex items-center gap-1.5 transition"
                >
                  <FaBookOpen className="text-[10px]" /> Xem lại lý thuyết chuyên đề này
                </button>
              )}
              {onPracticeChapter && sessionScope.chapter && (
                <button
                  type="button"
                  onClick={() => onPracticeChapter(sessionScope.chapter)}
                  className="min-h-9 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-black inline-flex items-center gap-1.5 transition"
                >
                  <FaLayerGroup className="text-[10px]" /> Ôn toàn bộ Chương này
                </button>
              )}
            </>
          )}
          {sessionScope.type === "chapter" && (
            <>
              {onPracticeChapter && (
                <button
                  type="button"
                  onClick={() => onPracticeChapter(sessionScope.chapter)}
                  className="min-h-9 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-1.5 transition"
                >
                  <FaPlay className="text-[10px]" /> Ôn lại Chương này
                </button>
              )}
              {onOpenChapterTheory && (
                <button
                  type="button"
                  onClick={() => onOpenChapterTheory(sessionScope.chapter)}
                  className="min-h-9 px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black inline-flex items-center gap-1.5 transition"
                >
                  <FaBookOpen className="text-[10px]" /> Xem lý thuyết Chương này
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
