import { makeTopicReadKey } from "@/lib/learningPath";
import { FaCheckCircle, FaSlidersH, FaPlay, FaBookOpen, FaChartBar } from "react-icons/fa";

export default function GuidedRoadmap({
    guidedPath, setShowSm2TimingModal, effectiveSm2Multipliers, setShowAssessmentModal,
    openTheoryModal, topicRepCoverageMap, handleChangeTopicPracticeSizePref, topicPracticeSizePref,
    handleQuickStartQuiz, setHubMode
}) {
  return (
    <section className="mb-6 space-y-4" aria-label="Lộ trình học tập từng bước">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-blue-50/60 via-white to-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Lộ trình đề xuất
            </p>
            <h2 className="mt-0.5 flex flex-wrap items-center gap-2 text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
              <span>
                Hoàn thành {guidedPath.completedTopicsCount}/{guidedPath.totalTopicsCount} chuyên đề
              </span>
              <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800 tabular-nums whitespace-nowrap">
                {guidedPath.overallPct}%
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowSm2TimingModal(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 transition tabular-nums whitespace-nowrap"
              title="Cài đặt hệ số thời gian đánh giá SM-2 và tự động thích nghi"
            >
              <FaSlidersH className="text-indigo-600 shrink-0" aria-hidden="true" />
              <span>Thời gian SM-2 ({effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAssessmentModal(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition whitespace-nowrap"
            >
              <FaChartBar className="text-yellow-300 shrink-0" aria-hidden="true" />
              <span>Xuất đánh giá</span>
            </button>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
            style={{ width: `${guidedPath.overallPct}%` }}
          />
        </div>

        {guidedPath.currentStep ? (
          /* Bố cục 3 tầng dọc: tránh ép hẹp tiêu đề khi thanh cấu hình và cụm CTA cùng nằm trên một hàng. */
          <div className="rounded-2xl border border-blue-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
            {/* Tầng 1: Định danh & Tiêu đề chuyên đề chiếm trọn chiều rộng */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                  Vị trí học tiếp theo
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {guidedPath.currentStep.shortTitle}
                </span>
              </div>
              <h3 className="mt-2 text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 leading-snug">
                Chuyên đề {guidedPath.currentStep.order}: {guidedPath.currentStep.topic}
              </h3>
            </div>

            {/* Tầng 2: Stepper 3 bước cho chuyên đề hiện tại */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-semibold">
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

            {/* Tầng 3: Thanh hành động tách biệt */}
            <div className="border-t border-slate-100 pt-4">
              {guidedPath.currentStep.currentSubStep === "theory_check" ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Đọc lý thuyết và đạt 100% kiểm tra nhanh để mở khóa phần luyện tập.
                  </p>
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
                    className="min-h-11 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition shrink-0"
                  >
                    <FaBookOpen aria-hidden="true" />
                    <span>Học lý thuyết &amp; Kiểm tra nhanh</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Hàng cấu hình: kết quả đại diện gần nhất & thanh chọn số câu */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    {(() => {
                      const cov = topicRepCoverageMap[makeTopicReadKey(guidedPath.currentStep.chapter, guidedPath.currentStep.topic)];
                      if (!cov || cov.totalReps <= 0) return <span />;
                      return (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                          Đúng gần nhất {guidedPath.currentStep.score.correct}/{guidedPath.currentStep.score.total} đại diện · Cần {guidedPath.currentStep.score.minimum}
                        </span>
                      );
                    })()}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                        Số câu:
                      </span>
                      <div
                        className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-0.5"
                        role="group"
                        aria-label="Chọn số câu luyện tập"
                      >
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
                            data-segment="true"
                            aria-pressed={topicPracticeSizePref === opt.value}
                            onClick={() => handleChangeTopicPracticeSizePref(opt.value)}
                            className={`min-h-8 px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                              topicPracticeSizePref === opt.value
                                ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200/80"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Hàng nút hành động chính/phụ */}
                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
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
                      className="min-h-11 rounded-xl border border-amber-300 bg-amber-50/80 hover:bg-amber-100 px-4 py-2 text-sm font-bold text-amber-950 inline-flex items-center justify-center gap-2 whitespace-nowrap transition"
                    >
                      <FaBookOpen className="text-amber-700 shrink-0" aria-hidden="true" />
                      <span>Xem lại lý thuyết</span>
                    </button>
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
                      className="min-h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition"
                    >
                      <FaPlay className="text-xs shrink-0" aria-hidden="true" />
                      <span>Luyện tập chuyên đề này</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm sm:text-base font-extrabold text-emerald-900">
                Chúc mừng! Bạn đã hoàn thành toàn bộ {guidedPath.totalTopicsCount} chuyên đề trong lộ trình.
              </p>
              <p className="text-xs font-medium text-emerald-800 mt-0.5">
                Bạn có thể học lại bất kỳ chuyên đề nào bên dưới hoặc chuyển sang Ôn tập tự do / Thi thử tổng hợp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHubMode("review")}
              className="min-h-11 shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs sm:text-sm font-bold text-white whitespace-nowrap transition"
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
                  className={`inline-flex h-6 px-2 items-center justify-center rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${
                    st.stageStatus === "completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : st.stageStatus === "current"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  Ch.{st.stage}
                </span>
                <h3 className="text-sm font-extrabold text-slate-900 truncate">{st.shortTitle}</h3>
              </div>
              <span className="text-xs font-bold text-slate-600 tabular-nums shrink-0 whitespace-nowrap">
                {st.completedCount}/{st.topics.length} hoàn thành
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {st.topics.map((tp) => {
                const isLocked = !tp.isUnlocked;
                const isCurrent = tp.status === "current";
                const remaining = Math.max(0, tp.score.minimum - tp.score.correct);
                return (
                  <div
                    key={tp.readKey}
                    className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      isCurrent
                        ? "bg-blue-50/60"
                        : isLocked
                        ? "bg-slate-50/60 opacity-80"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black tabular-nums ${
                          tp.isCompleted
                            ? "bg-emerald-100 text-emerald-700"
                            : isCurrent
                            ? "bg-blue-600 text-white"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {tp.isCompleted ? (
                          <FaCheckCircle aria-hidden="true" />
                        ) : (
                          tp.order
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold leading-snug ${isLocked ? "text-slate-600" : "text-slate-900"}`}>
                          {tp.topic}
                        </p>
                        {/* Các chip trạng thái ngắn gọn thay cho chuỗi text dài nối bằng dấu chấm */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className={`inline-flex items-center rounded-md px-2 py-0.5 whitespace-nowrap ${
                            tp.isTheoryRead
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                              : "bg-slate-100 text-slate-500"
                          }`}>
                            {tp.isTheoryRead ? "✓ Đã đọc" : "Chưa đọc"}
                          </span>
                          <span className={`inline-flex items-center rounded-md px-2 py-0.5 whitespace-nowrap ${
                            tp.quickCheckPassed
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                              : "bg-slate-100 text-slate-500"
                          }`}>
                            {tp.quickCheckPassed ? "✓ Kiểm tra 100%" : "Chưa kiểm tra"}
                          </span>
                          <span className={`inline-flex items-center rounded-md px-2 py-0.5 tabular-nums whitespace-nowrap ${
                            tp.isPracticeDone
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                              : isCurrent
                              ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {tp.isPracticeDone
                              ? `✓ Đạt mốc ${tp.score.correct}/${tp.score.total}`
                              : `Đúng ${tp.score.correct}/${tp.score.total} · Cần thêm ${remaining}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 pl-8 sm:pl-0">
                      <button
                        type="button"
                        onClick={() =>
                          openTheoryModal(st.chapter, tp.topic, "", { guidedMode: !isLocked })
                        }
                        className={`inline-flex min-h-11 items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-bold border whitespace-nowrap transition ${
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
                        className={`inline-flex min-h-11 items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-45 ${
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
