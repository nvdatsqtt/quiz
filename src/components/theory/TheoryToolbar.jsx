import { FaArrowLeft, FaArrowRight, FaBars, FaCalculator, FaCompress, FaExpandAlt, FaLock, FaPen, FaQuestionCircle, FaRobot, FaTimes } from "react-icons/fa";

export default function TheoryToolbar({
    setSidebarOpen, sidebarOpen, activeStage, curriculum, isStepUnlocked, isGuidedLocked,
    setActiveStageNum, setActiveTopicName, setShowChapterMasterSheet, stageProgressMap,
    canGoPrev, handleNavigateFlat, prevStep, activeTopicData, canGoNext, nextStep, showChapterMasterSheet,
    isAdmin, isEditingTheory, setIsEditingTheory, openEditorWithData, aiPanelOpen, setAiPanelOpen,
    setPinnedFormulaOpen, inQuizQuickLookup, setForceFullModal, forceFullModal, theoryStats,
    onClose
}) {
  return (
    <header className="theory-toolbar min-h-14 px-2 py-1.5 sm:px-3.5 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center gap-1.5 shrink-0">
      {/* Nút ẩn/hiện Mục lục */}
      <button
        type="button"
        onClick={() => setSidebarOpen((prev) => !prev)}
        aria-label={sidebarOpen ? "Ẩn mục lục chuyên đề" : "Hiện mục lục chuyên đề"}
        title={sidebarOpen ? "Ẩn mục lục để đọc rộng toàn màn hình" : "Mở mục lục chuyên đề"}
        className={`h-11 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
          sidebarOpen
            ? "bg-slate-700 text-white hover:bg-slate-600"
            : "bg-blue-600 text-white hover:bg-blue-500"
        }`}
      >
        <FaBars className="text-[11px]" />
        <span className="hidden sm:inline">{sidebarOpen ? "Ẩn mục lục" : "Mục lục"}</span>
      </button>

      {/* Dropdown chọn 7 Chặng — thay thế hoàn toàn thanh cuộn ngang chiếm chỗ */}
      <div className="theory-stage min-w-0 flex-1 max-w-md">
        <select
          aria-label="Chọn chặng lý thuyết"
          value={activeStage.stage}
          onChange={(e) => {
            const nextNum = Number(e.target.value);
            const target = curriculum.find((c) => c.stage === nextNum);
            if (target) {
              const firstUnlockedTopic =
                (target.topics || []).find((t) => isStepUnlocked(target.chapter, t.topic));
              if (isGuidedLocked && !firstUnlockedTopic) return;
              setActiveStageNum(target.stage);
              setActiveTopicName(
                (firstUnlockedTopic ? firstUnlockedTopic.topic : target.topics[0]?.topic) || ""
              );
              setShowChapterMasterSheet(false);
            }
          }}
          className="h-11 w-full px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white outline-none focus:ring-2 focus:ring-blue-500 truncate"
        >
          {curriculum.map((st) => {
            const prog = stageProgressMap.get(st.stage);
            const stageUnlocked =
              !isGuidedLocked ||
              (st.topics || []).some((t) => isStepUnlocked(st.chapter, t.topic));
            const suffix = prog ? ` (${prog.theoryReadCount}/${prog.theoryTotalCount})` : "";
            return (
              <option key={st.stage} value={st.stage} disabled={!stageUnlocked}>
                {!stageUnlocked ? "🔒 " : ""}
                {st.shortTitle}
                {suffix}
              </option>
            );
          })}
        </select>
      </div>

      {/* Điều hướng nhanh Trước / Tiếp */}
      <div className="hidden md:flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => handleNavigateFlat(prevStep)}
          title="Chuyên đề trước"
          className="h-11 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-bold flex items-center gap-1 transition"
        >
          <FaArrowLeft className="text-[10px]" />
          <span className="hidden lg:inline">Trước</span>
        </button>
        <span className="px-1.5 text-[11px] font-bold text-slate-300 tabular-nums">
          {activeTopicData ? `${activeTopicData.order}/${activeStage.topics.length}` : ""}
        </span>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => handleNavigateFlat(nextStep)}
          title={
            nextStep && !canGoNext
              ? "Hoàn thành chuyên đề hiện tại để mở khóa chuyên đề tiếp theo"
              : "Chuyên đề tiếp theo"
          }
          className="h-11 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-bold flex items-center gap-1 transition"
        >
          <span className="hidden lg:inline">Tiếp</span>
          {nextStep && !canGoNext ? (
            <FaLock className="text-[10px]" />
          ) : (
            <FaArrowRight className="text-[10px]" />
          )}
        </button>
      </div>

      {/* Nút bật/tắt Bảng Công thức Tổng hợp Chương */}
      <button
        type="button"
        onClick={() => setShowChapterMasterSheet((prev) => !prev)}
        className={`h-11 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
          showChapterMasterSheet
            ? "bg-amber-500 text-slate-950"
            : "bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700"
        }`}
        title={`Bảng Công thức Tổng hợp Chặng ${activeStage.stage}`}
      >
        <FaCalculator className="text-[11px]" />
        <span className="hidden sm:inline">
          {showChapterMasterSheet ? "Về bài học" : "Công thức"}
        </span>
      </button>

      {/* Nút Sửa lý thuyết (chỉ Admin) */}
      {isAdmin && activeTopicData && !showChapterMasterSheet && (
        <button
          type="button"
          onClick={() => {
            if (isEditingTheory) {
              setIsEditingTheory(false);
            } else {
              openEditorWithData(activeTopicData);
            }
          }}
          className={`h-11 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
            isEditingTheory
              ? "bg-emerald-600 text-white"
              : "bg-slate-800 text-emerald-300 hover:bg-slate-700 border border-slate-700"
          }`}
          title="Chỉnh sửa nội dung lý thuyết"
        >
          <FaPen className="text-[11px]" />
          <span className="hidden md:inline">
            {isEditingTheory ? "Hủy sửa" : "Sửa"}
          </span>
        </button>
      )}

      {/* Nút bật/tắt cột Hỏi AI bên phải */}
      {activeTopicData && (
        <button
          type="button"
          aria-pressed={aiPanelOpen}
          onClick={() => {
            setAiPanelOpen((prev) => {
              const next = !prev;
              if (next) {
                setPinnedFormulaOpen(false);
                if (typeof window !== "undefined" && window.innerWidth < 1280) {
                  setSidebarOpen(false);
                }
              }
              return next;
            });
          }}
          className={`h-11 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
            aiPanelOpen
              ? "bg-indigo-600 text-white hover:bg-indigo-500"
              : "bg-slate-800 text-indigo-200 hover:bg-slate-700 border border-slate-700"
          }`}
          title="Mở cột Hỏi AI bên phải"
        >
          <FaRobot className={`text-[11px] ${aiPanelOpen ? "text-yellow-300" : ""}`} />
          <span className="hidden sm:inline">Hỏi AI</span>
        </button>
      )}

      {/* Nút chuyển đổi giữa Quick-Lookup Drawer và Toàn màn hình khi mở từ trong Quiz */}
      {inQuizQuickLookup && (
        <button
          type="button"
          onClick={() => {
            setForceFullModal((prev) => {
              const next = !prev;
              if (next && typeof window !== "undefined") {
                setSidebarOpen(window.innerWidth >= 1024);
              } else {
                setSidebarOpen(false);
              }
              setPinnedFormulaOpen(false);
              return next;
            });
          }}
          className="h-11 px-2.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition shrink-0"
          title={forceFullModal ? "Thu gọn thành ngăn kéo bên phải" : "Mở rộng toàn màn hình"}
          aria-label={forceFullModal ? "Thu gọn thành ngăn kéo bên phải" : "Mở rộng toàn màn hình"}
        >
          {forceFullModal ? <FaCompress className="text-[11px]" /> : <FaExpandAlt className="text-[11px]" />}
          <span className="hidden md:inline">{forceFullModal ? "Thu gọn" : "Mở rộng"}</span>
        </button>
      )}

      {/* Tiến độ lý thuyết toàn môn kèm tooltip giải thích khi hover/focus */}
      {!inQuizQuickLookup && (
        <div
          tabIndex={0}
          className="relative group hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-emerald-300 tabular-nums shrink-0 cursor-help focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          title={`Đã hoàn thành Kiểm tra nhanh ${theoryStats.completedTopics}/${theoryStats.totalTopics} chuyên đề toàn môn (${theoryStats.pct}%).`}
        >
          <span>
            Lý thuyết {theoryStats.pct}% ({theoryStats.completedTopics}/{theoryStats.totalTopics})
          </span>
          <FaQuestionCircle className="text-[10px] text-slate-400 group-hover:text-emerald-200 transition" aria-hidden="true" />
          <div
            role="tooltip"
            className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0 top-full mt-2 w-72 z-50 rounded-xl border border-slate-700 bg-slate-900 p-3 text-left text-xs font-normal text-slate-200 shadow-2xl whitespace-normal leading-relaxed"
          >
            <p className="font-black text-white mb-1">
              Tiến độ lý thuyết toàn môn ({theoryStats.completedTopics}/{theoryStats.totalTopics} chuyên đề)
            </p>
            <p className="text-slate-300">
              Tỉ lệ chuyên đề bạn đã hoàn thành bài Kiểm tra nhanh (đúng 100%). Con số này chỉ tăng khi bạn hoàn thành thêm một chuyên đề mới.
            </p>
            {activeStage && (
              <p className="mt-2 pt-2 border-t border-slate-700/80 font-bold text-emerald-300">
                Chương hiện tại: {theoryStats.activeStageCompleted}/{theoryStats.activeStageTotal} chuyên đề
              </p>
            )}
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng cửa sổ lý thuyết"
        className="w-11 h-11 rounded-lg hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition shrink-0"
      >
        <FaTimes />
      </button>
    </header>
  );
}
