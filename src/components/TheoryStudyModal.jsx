"use client";

/**
 * Module Giao diện Bước 1: Nền tảng Lý thuyết & Bảng Công thức Giải nhanh
 * cho toàn bộ 7 Chương · 52 Chuyên đề môn Mạng Máy tính.
 * Hỗ trợ đánh dấu tiến độ đọc lý thuyết, nhảy thẳng tới chuyên đề đang làm và chuyển sang Bước 2 luyện câu hỏi.
 */

import { useEffect, useMemo, useState } from "react";
import {
  FaBookOpen,
  FaCheckCircle,
  FaExclamationTriangle,
  FaLink,
  FaPlay,
  FaSearch,
  FaTimes,
  FaCalculator,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { makeTopicReadKey } from "@/lib/learningPath";

export default function TheoryStudyModal({
  isOpen,
  onClose,
  curriculum = [],
  roadmapProgress = null,
  initialChapter = "",
  initialTopic = "",
  readTopicsMap = {},
  onToggleReadTopic,
  onPracticeTopic,
  inQuizQuickLookup = false,
}) {
  const [activeStageNum, setActiveStageNum] = useState(1);
  const [activeTopicName, setActiveTopicName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showChapterMasterSheet, setShowChapterMasterSheet] = useState(false);

  // Đồng bộ chặng & chuyên đề đang chọn mỗi khi mở Modal theo ngữ cảnh hiện tại
  useEffect(() => {
    if (!isOpen || !Array.isArray(curriculum) || curriculum.length === 0) return;
    setSearchQuery("");
    setShowChapterMasterSheet(false);

    if (initialChapter) {
      const matchedStage = curriculum.find((c) => c.chapter === initialChapter);
      if (matchedStage) {
        setActiveStageNum(matchedStage.stage);
        const matchedTopic = matchedStage.topics.find((t) => t.topic === initialTopic);
        setActiveTopicName(matchedTopic ? matchedTopic.topic : matchedStage.topics[0]?.topic || "");
        return;
      }
    }

    const defaultStage = curriculum[0];
    setActiveStageNum(defaultStage.stage);
    setActiveTopicName(defaultStage.topics[0]?.topic || "");
  }, [isOpen, curriculum, initialChapter, initialTopic]);

  const activeStage = useMemo(() => {
    return curriculum.find((c) => c.stage === activeStageNum) || curriculum[0] || null;
  }, [curriculum, activeStageNum]);

  const stageProgressMap = useMemo(() => {
    const map = new Map();
    (roadmapProgress?.stages || []).forEach((s) => map.set(s.stage, s));
    return map;
  }, [roadmapProgress]);

  const filteredTopics = useMemo(() => {
    if (!activeStage) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeStage.topics || [];
    return (activeStage.topics || []).filter((t) => {
      const hay = `${t.topic} ${t.inheritsFrom} ${(t.corePrinciples || []).join(" ")} ${t.quickFormulas || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeStage, searchQuery]);

  const activeTopicData = useMemo(() => {
    if (!activeStage) return null;
    return (
      activeStage.topics.find((t) => t.topic === activeTopicName) ||
      filteredTopics[0] ||
      activeStage.topics[0] ||
      null
    );
  }, [activeStage, activeTopicName, filteredTopics]);

  if (!isOpen || !activeStage) return null;

  const activeStageProgress = stageProgressMap.get(activeStage.stage);
  const currentReadKey = activeTopicData
    ? makeTopicReadKey(activeStage.chapter, activeTopicData.topic)
    : "";
  const isCurrentTopicRead = Boolean(readTopicsMap[currentReadKey]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white w-full max-w-6xl max-h-[92vh] rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <FaBookOpen className="text-lg text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base sm:text-lg leading-tight truncate">
                Bước 1: Nền tảng Lý thuyết &amp; Công thức Giải nhanh
              </h3>
              <p className="text-xs text-blue-100 font-medium truncate">
                {inQuizQuickLookup
                  ? "Chế độ tra cứu nhanh nguyên lý & công thức khi luyện tập"
                  : `7 Chặng Cuốn Chiếu · 52 Chuyên đề — Đã nắm lý thuyết ${roadmapProgress?.overallTheoryPct ?? 0}%`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ lý thuyết"
            className="w-10 h-10 rounded-full hover:bg-white/20 flex items-center justify-center transition shrink-0"
          >
            <FaTimes />
          </button>
        </div>

        {/* Thanh chọn 7 Chặng cuốn chiếu */}
        <div className="px-3 py-2.5 sm:px-6 bg-slate-100 border-b border-slate-200 overflow-x-auto shrink-0">
          <div className="flex gap-2 min-w-max">
            {curriculum.map((st) => {
              const prog = stageProgressMap.get(st.stage);
              const isSelected = st.stage === activeStage.stage;
              return (
                <button
                  key={st.stage}
                  type="button"
                  onClick={() => {
                    setActiveStageNum(st.stage);
                    setActiveTopicName(st.topics[0]?.topic || "");
                    setShowChapterMasterSheet(false);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black border transition flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-blue-700 text-white border-blue-700 shadow-sm"
                      : "bg-white text-slate-700 border-slate-200 hover:border-blue-400"
                  }`}
                >
                  <span>{st.shortTitle}</span>
                  {prog && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : prog.theoryReadCount === prog.theoryTotalCount
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {prog.theoryReadCount}/{prog.theoryTotalCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Thân Modal: 2 cột trên Laptop, xếp dọc trên Mobile */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Cột trái: Danh sách chuyên đề con trong Chương */}
          <aside className="w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/70 flex flex-col shrink-0 max-h-52 md:max-h-none">
            <div className="p-3 border-b border-slate-200 space-y-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm chuyên đề / công thức..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowChapterMasterSheet((prev) => !prev)}
                className={`w-full py-2 px-3 rounded-xl text-xs font-black border flex items-center justify-center gap-1.5 transition ${
                  showChapterMasterSheet
                    ? "bg-amber-500 text-white border-amber-500"
                    : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                }`}
              >
                <FaCalculator />
                {showChapterMasterSheet
                  ? "Quay lại chi tiết chuyên đề"
                  : `Bảng Công thức Tổng hợp Chặng ${activeStage.stage}`}
              </button>
            </div>

            <div className="overflow-y-auto p-2 space-y-1 flex-1">
              {filteredTopics.map((t) => {
                const rKey = makeTopicReadKey(activeStage.chapter, t.topic);
                const isRead = Boolean(readTopicsMap[rKey]);
                const isCurr = !showChapterMasterSheet && activeTopicData?.topic === t.topic;
                const tProg = activeStageProgress?.topicsProgress?.find((x) => x.topic === t.topic);
                return (
                  <button
                    key={t.topic}
                    type="button"
                    onClick={() => {
                      setActiveTopicName(t.topic);
                      setShowChapterMasterSheet(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition flex items-start gap-2 ${
                      isCurr
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    <span
                      className={`mt-0.5 text-[11px] font-black shrink-0 ${
                        isCurr ? "text-amber-300" : isRead ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {isRead ? "✓" : `${t.order}.`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-snug">{t.topic}</p>
                      {tProg && (
                        <p
                          className={`text-[10px] mt-0.5 font-semibold ${
                            isCurr ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {tProg.totalQuestions} câu · Đã gặp {tProg.coreSeen}/{tProg.coreTotal} cốt lõi
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Cột phải: Nội dung chi tiết lý thuyết & công thức */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-left">
            {showChapterMasterSheet ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                  <p className="text-xs font-black uppercase text-blue-700 mb-1">
                    Khung xương {activeStage.shortTitle}
                  </p>
                  <h4 className="text-lg sm:text-xl font-black text-slate-900">
                    {activeStage.chapter}
                  </h4>
                  <p className="text-sm text-slate-700 mt-1.5 font-medium">
                    {activeStage.chapterSummary}
                  </p>
                  <p className="text-xs text-indigo-800 mt-2 font-bold flex items-center gap-1.5">
                    <FaLink className="shrink-0" />
                    <RichContent content={activeStage.inheritanceSummary} />
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-amber-200 shadow-sm">
                  <h5 className="font-black text-sm sm:text-base text-amber-900 uppercase mb-3 flex items-center gap-2">
                    <FaCalculator className="text-amber-600" /> Bảng Công thức &amp; Đối chiếu Giải nhanh cả Chương
                  </h5>
                  <RichContent
                    as="div"
                    content={activeStage.masterFormulaSheet}
                    className="text-sm text-slate-800 leading-relaxed"
                  />
                </div>
              </div>
            ) : activeTopicData ? (
              <>
                {/* Tiêu đề chuyên đề & tính kế thừa */}
                <div className="border-b border-slate-200 pb-4">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-black">
                      {activeStage.shortTitle} · Mục {activeTopicData.order}/{activeStage.topics.length}
                    </span>
                    {isCurrentTopicRead && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black flex items-center gap-1">
                        <FaCheckCircle /> Đã đọc hiểu lý thuyết
                      </span>
                    )}
                  </div>
                  <h4 className="text-xl sm:text-2xl font-black text-slate-900">
                    {activeTopicData.topic}
                  </h4>
                  <p className="mt-2 text-xs sm:text-sm font-bold text-indigo-800 bg-indigo-50/80 border border-indigo-100 px-3 py-2 rounded-xl flex items-start gap-2">
                    <FaLink className="mt-0.5 shrink-0 text-indigo-600" />
                    <span>
                      Kế thừa kiến thức:{" "}
                      <RichContent content={activeTopicData.inheritsFrom} className="font-semibold text-slate-700" />
                    </span>
                  </p>
                </div>

                {/* Khối 1: Nguyên lý cốt lõi */}
                <section className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <h5 className="text-xs sm:text-sm font-black uppercase text-blue-800 tracking-wider">
                    1. Nguyên lý Cốt lõi (Cầu nối Bài giảng → Chi tiết thi)
                  </h5>
                  <ul className="space-y-2.5 text-sm sm:text-[15px] text-slate-800 leading-relaxed list-disc pl-5">
                    {(activeTopicData.corePrinciples || []).map((item, idx) => (
                      <li key={idx}>
                        <RichContent content={item} />
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Khối 2: Bảng công thức & Quy tắc giải nhanh */}
                <section className="p-4 sm:p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2.5">
                  <h5 className="text-xs sm:text-sm font-black uppercase text-amber-900 tracking-wider flex items-center gap-2">
                    <FaCalculator className="text-amber-600" /> 2. Bảng Công thức &amp; Quy tắc Giải nhanh 15 giây
                  </h5>
                  <RichContent
                    as="div"
                    content={activeTopicData.quickFormulas}
                    className="text-sm sm:text-[15px] text-slate-800 leading-relaxed"
                  />
                </section>

                {/* Khối 3: Bẫy trắc nghiệm thường gặp */}
                <section className="p-4 sm:p-5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
                  <h5 className="text-xs sm:text-sm font-black uppercase text-rose-800 tracking-wider flex items-center gap-2">
                    <FaExclamationTriangle className="text-rose-600" /> 3. Bẫy Trắc nghiệm Thường gặp
                  </h5>
                  <ul className="space-y-2 text-sm text-rose-950 font-medium list-disc pl-5">
                    {(activeTopicData.examTraps || []).map((trap, idx) => (
                      <li key={idx}>
                        <RichContent content={trap} />
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Thanh hành động cuối chuyên đề */}
                <div className="pt-2 flex flex-wrap gap-3">
                  {onToggleReadTopic && (
                    <button
                      type="button"
                      onClick={() => onToggleReadTopic(activeStage.chapter, activeTopicData.topic)}
                      className={`min-h-11 px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm border flex items-center gap-2 transition ${
                        isCurrentTopicRead
                          ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                          : "bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      }`}
                    >
                      <FaCheckCircle />
                      {isCurrentTopicRead ? "Đã nắm vững Lý thuyết (Bấm để bỏ)" : "Đánh dấu đã nắm Lý thuyết"}
                    </button>
                  )}

                  {!inQuizQuickLookup && onPracticeTopic && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCurrentTopicRead && onToggleReadTopic) {
                          onToggleReadTopic(activeStage.chapter, activeTopicData.topic, true);
                        }
                        onPracticeTopic(activeStage.chapter, activeTopicData.topic);
                        onClose();
                      }}
                      className="min-h-11 flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs sm:text-sm shadow flex items-center justify-center gap-2 transition"
                    >
                      <FaPlay /> Bước 2: Luyện ngay chuyên đề này (Dễ → Khó)
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
