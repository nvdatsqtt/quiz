import { makeTopicReadKey } from "@/lib/learningPath";
import { FaCheckCircle, FaSlidersH, FaPlay, FaBookOpen, FaChartBar } from "react-icons/fa";

export default function GuidedRoadmap({
    guidedPath, setShowSm2TimingModal, effectiveSm2Multipliers, setShowAssessmentModal,
    openTheoryModal, topicRepCoverageMap, handleChangeTopicPracticeSizePref, topicPracticeSizePref,
    handleQuickStartQuiz, setHubMode
}) {
  return (
    <section className="mb-6 space-y-4" aria-label="Lộ trình học tập từng bước">
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-indigo-50/40 to-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">
              Lộ trình đề xuất
            </p>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Hoàn thành {guidedPath.completedTopicsCount}/{guidedPath.totalTopicsCount} chuyên đề ({guidedPath.overallPct}%)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSm2TimingModal(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 transition tabular-nums"
              title="Cài đặt hệ số thời gian đánh giá SM-2 và tự động thích nghi"
            >
              <FaSlidersH className="text-indigo-600" aria-hidden="true" />
              Thời gian SM-2 ({effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)
            </button>
            <button
              type="button"
              onClick={() => setShowAssessmentModal(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition"
            >
              <FaChartBar className="text-yellow-300" /> Xuất đánh giá
            </button>
          </div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
            style={{ width: `${guidedPath.overallPct}%` }}
          />
        </div>

        {guidedPath.currentStep ? (
          <div className="rounded-2xl border border-blue-300 bg-white p-4 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-black uppercase text-white">
                  Vị trí học tiếp theo
                </span>
                <p className="mt-1.5 text-xs font-bold text-slate-500">
                  {guidedPath.currentStep.shortTitle}
                </p>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Chuyên đề {guidedPath.currentStep.order}: {guidedPath.currentStep.topic}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {guidedPath.currentStep.currentSubStep === "theory_check" ? (
                  <button
                    type="button"
                    onClick={() =>
                      openTheoryModal(
                        guidedPath.currentStep.chapter,
                        guidedPath.currentStep.topic,
                        "",
                        { guidedMode: true }
                      )
                    }
                    className="min-h-11 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-black text-white shadow-md inline-flex items-center justify-center gap-2 transition"
                  >
                    <FaBookOpen /> Học lý thuyết &amp; Kiểm tra nhanh
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        openTheoryModal(
                          guidedPath.currentStep.chapter,
                          guidedPath.currentStep.topic,
                          "",
                          { guidedMode: true }
                        )
                      }
                      className="min-h-11 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs sm:text-sm font-black text-amber-950 transition"
                    >
                      Xem lại lý thuyết
                    </button>
                    <div className="flex flex-col items-end gap-1.5">
                      {(() => {
                        const cov = topicRepCoverageMap[makeTopicReadKey(guidedPath.currentStep.chapter, guidedPath.currentStep.topic)];
                        if (!cov || cov.totalReps <= 0) return null;
                        return (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
                            Đúng gần nhất {guidedPath.currentStep.score.correct}/{guidedPath.currentStep.score.total} đại diện · Cần {guidedPath.currentStep.score.minimum}
                          </span>
                        );
                      })()}
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                        {[
                          { value: "smart", label: "Thông minh" },
                          { value: 15, label: "15" },
                          { value: 20, label: "20" },
                          { value: 30, label: "30" },
                          { value: "all", label: "Tất cả" },
                        ].map((opt) => (
                          <button
                            key={String(opt.value)}
                            type="button"
                            onClick={() => handleChangeTopicPracticeSizePref(opt.value)}
                            className={`px-2 py-1 rounded-md font-bold transition ${
                              topicPracticeSizePref === opt.value
                                ? "bg-blue-600 text-white shadow-sm"
                                : "text-slate-600 hover:bg-white hover:text-slate-900"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickStartQuiz({
                          chapters: [guidedPath.currentStep.chapter],
                          topics: [guidedPath.currentStep.topic],
                          practiceMode: "normal",
                          studyMode: "practice",
                          orderMode: "progressive",
                          isGuidedSession: true,
                        })
                      }
                      className="min-h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-black text-white shadow-md inline-flex items-center justify-center gap-2 transition"
                    >
                      <FaPlay className="text-xs" /> Luyện tập chuyên đề này
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Stepper 3 bước cho chuyên đề hiện tại */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs font-bold">
              <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${
                guidedPath.currentStep.isTheoryAndCheckDone
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-blue-300 bg-blue-50 text-blue-900"
              }`}>
                <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${
                  guidedPath.currentStep.isTheoryAndCheckDone ? "bg-emerald-600" : "bg-blue-600"
                }`}>
                  {guidedPath.currentStep.isTheoryAndCheckDone ? "✓" : "1"}
                </span>
                <span>Đọc lý thuyết</span>
              </div>
              <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${
                guidedPath.currentStep.isTheoryAndCheckDone
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }`}>
                <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${
                  guidedPath.currentStep.isTheoryAndCheckDone ? "bg-emerald-600" : "bg-amber-500"
                }`}>
                  {guidedPath.currentStep.isTheoryAndCheckDone ? "✓" : "2"}
                </span>
                <span>Kiểm tra nhanh (100%)</span>
              </div>
              <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${
                guidedPath.currentStep.isPracticeDone
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : guidedPath.currentStep.isTheoryAndCheckDone
                  ? "border-blue-300 bg-blue-50 text-blue-900"
                  : "border-slate-200 bg-slate-50 text-slate-500"
              }`}>
                <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${
                  guidedPath.currentStep.isPracticeDone
                    ? "bg-emerald-600"
                    : guidedPath.currentStep.isTheoryAndCheckDone
                    ? "bg-blue-600"
                    : "bg-slate-400"
                }`}>
                  {guidedPath.currentStep.isPracticeDone ? "✓" : "3"}
                </span>
                <span>Luyện tập chuyên đề</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm sm:text-base font-black text-emerald-900">
                Chúc mừng! Bạn đã hoàn thành toàn bộ {guidedPath.totalTopicsCount} chuyên đề trong lộ trình.
              </p>
              <p className="text-xs font-medium text-emerald-800 mt-0.5">
                Bạn có thể học lại bất kỳ chuyên đề nào bên dưới hoặc chuyển sang Ôn tập tự do / Thi thử tổng hợp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHubMode("review")}
              className="min-h-10 shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs sm:text-sm font-black text-white transition"
            >
              Sang Ôn tập &amp; Thi thử
            </button>
          </div>
        )}
      </div>

      {/* Danh sách Chương -> Chuyên đề với 3 trạng thái: Hoàn thành / Đang học / Học trước */}
      <div className="space-y-3">
        {guidedPath.stages.map((st) => (
          <div key={st.stage} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`inline-flex h-6 px-2 items-center justify-center rounded-full text-[11px] font-black shrink-0 ${
                    st.stageStatus === "completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : st.stageStatus === "current"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  Ch.{st.stage}
                </span>
                <h3 className="text-sm font-black text-slate-900 truncate">{st.shortTitle}</h3>
              </div>
              <span className="text-xs font-bold text-slate-600 tabular-nums shrink-0">
                {st.completedCount}/{st.topics.length} hoàn thành
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {st.topics.map((tp) => {
                const isLocked = !tp.isUnlocked;
                const isCurrent = tp.status === "current";
                return (
                  <div
                    key={tp.readKey}
                    className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      isCurrent
                        ? "bg-blue-50/60"
                        : isLocked
                        ? "bg-slate-50/60 opacity-75"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                          tp.isCompleted
                            ? "bg-emerald-100 text-emerald-700"
                            : isCurrent
                            ? "bg-blue-600 text-white"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {tp.isCompleted ? (
                          <FaCheckCircle />
                        ) : (
                          tp.order
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold leading-snug ${isLocked ? "text-slate-500" : "text-slate-900"}`}>
                          {tp.topic}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                          {tp.isTheoryRead?"Đã đọc":"Chưa đọc"} · {tp.quickCheckPassed?"Đạt kiểm tra":"Chưa đạt kiểm tra"} · Đã làm {tp.score.seen}/{tp.score.total} đại diện · Đúng gần nhất {tp.score.correct}/{tp.score.total} · {tp.isPracticeDone?"Đạt mốc":"Cần đúng thêm "+(tp.score.minimum-tp.score.correct)}
                        </p>
                      </div>
                    </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
                        <button
                          type="button"
                          onClick={() =>
                            openTheoryModal(st.chapter, tp.topic, "", { guidedMode: !isLocked })
                          }
                          className={`min-h-11 rounded-lg px-3 py-1.5 text-xs font-bold border transition ${
                            isCurrent && tp.currentSubStep === "theory_check"
                              ? "bg-blue-600 border-blue-600 text-white hover:bg-blue-700"
                              : "bg-white border-amber-300 text-amber-900 hover:bg-amber-50"
                          }`}
                        >
                          {tp.isCompleted ? "Học lại" : "Lý thuyết"}
                        </button>
                        <button
                          type="button"
                          disabled={!tp.totalQuestions}
                          title={
                            !tp.isTheoryAndCheckDone && !tp.isCompleted
                              ? "Có thể luyện trước và quay lại kiểm tra lý thuyết sau"
                              : "Luyện tập câu hỏi chuyên đề này"
                          }
                          onClick={() =>
                            handleQuickStartQuiz({
                              chapters: [st.chapter],
                              topics: [tp.topic],
                              practiceMode: "normal",
                              studyMode: "practice",
                              orderMode: "progressive",
                              isGuidedSession: true,
                            })
                          }
                          className={`min-h-11 rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                            isCurrent && tp.currentSubStep === "practice"
                              ? "bg-emerald-600 text-white hover:bg-emerald-700"
                              : "bg-slate-800 text-white hover:bg-slate-900"
                          }`}
                        >
                          {tp.isCompleted ? "Luyện lại" : "Luyện tập"}
                        </button>
                      </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
