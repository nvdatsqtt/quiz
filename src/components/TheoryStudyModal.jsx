"use client";

/**
 * Module Giao diện Bước 1: Nền tảng Lý thuyết, Bảng Công thức Giải nhanh & Kiểm tra Nhanh (Quick Check)
 * cho toàn bộ 7 Chương · 52 Chuyên đề môn Mạng Máy tính.
 * Thiết kế tối ưu diện tích đọc hữu ích (1 thanh điều hướng mỏng gọn, mục lục ẩn/hiện linh hoạt)
 * và xác nhận nắm vững chủ động thông qua câu hỏi trực tiếp ngay sau mỗi phần lý thuyết.
 */

import { queueQuizStats } from "@/lib/quizOutbox";
import ReadingProgress from "@/components/theory/ReadingProgress";
import TheoryQuickView from "@/components/theory/TheoryQuickView";
import TheoryChatPane from "@/components/theory/TheoryChatPane";
import { useTheoryNavigation } from "@/hooks/useTheoryNavigation";
import { useTheoryScroll } from "@/hooks/useTheoryScroll";
import TheoryToolbar from "@/components/theory/TheoryToolbar";
import TheoryContents from "@/components/theory/TheoryContents";
import TheoryEditor from "@/components/theory/TheoryEditor";
import TheoryChecks from "@/components/theory/TheoryChecks";
import TheoryActions from "@/components/theory/TheoryActions";
import FormulaSidebar from "@/components/theory/FormulaSidebar";
import { useEffect, useRef, useState } from "react";
import { FaArrowRight, FaBookOpen, FaCalculator, FaCheckCircle, FaExclamationTriangle, FaLightbulb, FaLink, FaProjectDiagram } from "react-icons/fa";
import RichContent from "@/components/RichContent";
import TheoryDiagram from "@/components/TheoryDiagram";
import QuestionImageGallery from "@/components/QuestionImageGallery";

import TheoryMiniLab from "@/components/TheoryMiniLab";
import { makeTopicReadKey } from "@/lib/learningPath";
import { useChatWidth } from "@/hooks/useChatWidth";

const OPTION_LETTERS = ["A", "B", "C", "D"];
// Danh sách chuyên đề có tích hợp Mini-Lab tương tác để hiển thị đúng nút nhảy mục
const MINI_LAB_TOPICS = new Set([
  "Hiệu năng, độ trễ và thông lượng",
  "CIDR, chia mạng con & VLSM",
  "Địa chỉ IPv4 & phân lớp",
]);

export default function TheoryStudyModal({
  isOpen,
  onClose,
  curriculum = [],
  roadmapProgress = null,
  initialChapter = "",
  initialTopic = "",
  readTopicsMap = {},
  onToggleReadTopic,
  onContinuePlan,
  onPracticeTopic,
  onStartPracticeTopic,
  inQuizQuickLookup = false,
  initialAnchor = "",
  subject = "",
  username = "",
  fullName = "",
  isAdmin = false,
  initialCheckSelections = {},
  onQuickChecksChange,
  onSaveTheoryOverride,
  onResetTheoryOverride,
  guidedMode = false,
  unlockedTopicKeys = null,
  guidedTopicStatusMap = null,
  topicPracticeSizePref = "smart",
  onChangeTopicPracticeSizePref = null,
  topicRepCoverageMap = null,
}) {
  const [activeStageNum, setActiveStageNum] = useState(1);
  const [activeTopicName, setActiveTopicName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showChapterMasterSheet, setShowChapterMasterSheet] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiPanelWidth, setAiPanelWidth, handleStartTheoryAiResize] = useChatWidth("theory_ai_panel_width_v1", 400);
  // Điều khiển chế độ Drawer gọn bên phải khi tra cứu nhanh trong Quiz và cột ghim công thức
  const [forceFullModal, setForceFullModal] = useState(false);
  const [pinnedFormulaOpen, setPinnedFormulaOpen] = useState(false);
  const [readScrollPct, setReadScrollPct] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState("theory-sec-principles");
  const [highlightedAnchor, setHighlightedAnchor] = useState("");
  // State chỉnh sửa lâu dài dành cho Admin
  const [isEditingTheory, setIsEditingTheory] = useState(false);
  const [editDraft, setEditDraft] = useState({
    inheritsFrom: "",
    contextIntro: "",
    corePrinciplesText: "",
    quickFormulas: "",
    examTrapsText: "",
    changeSummary: "",
  });
  const [savingTheory, setSavingTheory] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");
  const [saveError, setSaveError] = useState("");
  // Lưu lựa chọn kiểm tra nhanh theo từng chuyên đề: { [readKey]: { [qIdx]: selectedOptIdx } }
  const [continuing,setContinuing]=useState(false);
  const [continueError,setContinueError]=useState(false);
  const [checkSelections, setCheckSelections] = useState({});
  const recordedChecks = useRef(new Set());
  const mainScrollRef = useRef(null);

  // Đồng bộ lựa chọn kiểm tra nhanh khi dữ liệu từ Turso DB được tải về
  useEffect(() => {
    if (initialCheckSelections && typeof initialCheckSelections === "object") {
      setCheckSelections(initialCheckSelections);
    }
  }, [initialCheckSelections]);

  // Tự động cấu hình bố cục khi mở Modal: Quick-Lookup thu gọn sidebar, luôn tắt ghim công thức mặc định
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;
    setForceFullModal(false);
    setAiPanelOpen(false);
    setPinnedFormulaOpen(false);
    if (inQuizQuickLookup) {
      setSidebarOpen(false);
    } else {
      setSidebarOpen(window.innerWidth >= 1024);
    }
  }, [isOpen, inQuizQuickLookup]);

  // Đồng bộ chặng & chuyên đề đang chọn mỗi khi mở Modal theo ngữ cảnh hiện tại
  useEffect(() => {
    if (!isOpen || !Array.isArray(curriculum) || curriculum.length === 0) return;
    setSearchQuery("");
    setShowChapterMasterSheet(false);
    setHighlightedAnchor(String(initialAnchor || "").trim().toLowerCase());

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
  }, [isOpen, curriculum, initialChapter, initialTopic, initialAnchor]);

  // Tự động cuộn mượt tới đúng đoạn lý thuyết đang được liên kết từ câu hỏi (tự mở <details> nếu bị gập)
  const { handleMainScroll, scrollToSection } = useTheoryScroll({
    isOpen, highlightedAnchor, mainScrollRef, activeStageNum, activeTopicName, setIsEditingTheory,
    setSaveNotice, setSaveError, setReadScrollPct, setActiveSectionId, showChapterMasterSheet
  });

  const { activeStage, stageProgressMap, theoryStats, filteredTopics, activeTopicData, prevStep, nextStep, isGuidedLocked, isStepUnlocked, canGoPrev, canGoNext } = useTheoryNavigation({
    curriculum, activeStageNum, roadmapProgress, readTopicsMap, searchQuery, activeTopicName,
    guidedMode, inQuizQuickLookup, unlockedTopicKeys, isOpen, onClose, setActiveStageNum,
    setActiveTopicName, setShowChapterMasterSheet
  });

  if (!isOpen || !activeStage) return null;

  const isDrawerMode = Boolean(inQuizQuickLookup && !forceFullModal);
  const showPinnedFormulaCol =
    !isDrawerMode &&
    pinnedFormulaOpen &&
    !aiPanelOpen &&
    !showChapterMasterSheet &&
    !isEditingTheory &&
    Boolean(activeTopicData);
  // Gắn hình theo chuyên đề để cả giáo trình đóng gói và bản tải từ máy chủ cùng hiển thị.
  const headerImage = HEADER_IMAGES.get(activeTopicData?.topic);
  const otherImages = (Array.isArray(activeTopicData?.images) ? activeTopicData.images : [])
    .filter(image => image?.url !== headerImage?.url);
  const hasDiagramOrImages = Boolean(
    headerImage || activeTopicData?.diagramKey || otherImages.length
  );
  const hasMiniLab = Boolean(activeTopicData && MINI_LAB_TOPICS.has(activeTopicData.topic));

  const activeStageProgress = stageProgressMap.get(activeStage.stage);
  const currentReadKey = activeTopicData
    ? makeTopicReadKey(activeStage.chapter, activeTopicData.topic)
    : "";
  const isCurrentTopicRead = Boolean(readTopicsMap[currentReadKey]);
  const quickChecks = activeTopicData?.quickChecks || [];
  const topicSelections = checkSelections[currentReadKey] || {};

  const correctCheckCount = quickChecks.reduce((acc, qc, idx) => {
    return acc + (topicSelections[idx] === qc.answerIndex ? 1 : 0);
  }, 0);
  const allChecksPassed = quickChecks.length > 0 && correctCheckCount === quickChecks.length;

  const handleNavigateFlat = (step) => {
    if (!step) return;
    if (!isStepUnlocked(step.chapter, step.topic)) return;
    setActiveStageNum(step.stage);
    setActiveTopicName(step.topic);
    setShowChapterMasterSheet(false);
  };

  const currentGuidedStatus = guidedTopicStatusMap
    ? guidedTopicStatusMap instanceof Map
      ? guidedTopicStatusMap.get(currentReadKey)
      : guidedTopicStatusMap[currentReadKey]
    : null;
  const mustPassQuickCheckFirst = Boolean(
    isGuidedLocked &&
      quickChecks.length > 0 &&
      !allChecksPassed &&
      !isCurrentTopicRead
  );

  // Xử lý khi học viên chọn đáp án cho một câu hỏi kiểm tra nhanh
  const handleSelectQuickCheck = (qIdx, optIdx) => {
    if (!currentReadKey) return;
    const check = quickChecks[qIdx];
    const key = JSON.stringify([username, subject, currentReadKey, qIdx]);
    // Sau khi hiện giải thích, sửa lựa chọn chỉ cập nhật điều kiện qua bài.
    if (username && subject && topicSelections[qIdx] === undefined && !recordedChecks.current.has(key)) {
      recordedChecks.current.add(key);
      queueQuizStats({
        username, subject, stats: [],
        supplement: {
          kind: "quick_check", run: crypto.randomUUID(),
          answer: {
            topicKey: currentReadKey, question: check.question, options: check.options,
            answerIndex: check.answerIndex, selected: optIdx,
          },
        },
      });
    }
    const nextTopicSel = { ...topicSelections, [qIdx]: optIdx };
    const nextChecks = { ...checkSelections, [currentReadKey]: nextTopicSel };
    setCheckSelections(nextChecks);

    // Tự động ghi nhận đã nắm vững lý thuyết ngay khi trả lời đúng đủ 100% câu kiểm tra nhanh
    const nextCorrectCount = quickChecks.reduce((acc, qc, idx) => {
      return acc + (nextTopicSel[idx] === qc.answerIndex ? 1 : 0);
    }, 0);
    const passedAll = quickChecks.length > 0 && nextCorrectCount === quickChecks.length;

    if (onQuickChecksChange) {
      onQuickChecksChange(
        nextChecks,
        passedAll
          ? { chapter: activeStage.chapter, topic: activeTopicData.topic }
          : null
      );
    } else if (passedAll && !isCurrentTopicRead && onToggleReadTopic) {
      onToggleReadTopic(activeStage.chapter, activeTopicData.topic, true);
    }
  };

  const handleResetQuickChecks = () => {
    if (!currentReadKey) return;
    quickChecks.forEach((_, idx) => {
      recordedChecks.current.delete(JSON.stringify([username, subject, currentReadKey, idx]));
    });
    const next = { ...checkSelections };
    delete next[currentReadKey];
    setCheckSelections(next);
    onQuickChecksChange?.(next);
  };

  const openEditorWithData = (sourceData, changeSummary = "") => {
    if (!sourceData) return;
    setEditDraft({
      inheritsFrom: sourceData.inheritsFrom || "",
      contextIntro: sourceData.contextIntro || "",
      corePrinciplesText: Array.isArray(sourceData.corePrinciples)
        ? sourceData.corePrinciples.join("\n")
        : "",
      quickFormulas: sourceData.quickFormulas || "",
      examTrapsText: Array.isArray(sourceData.examTraps)
        ? sourceData.examTraps.join("\n")
        : "",
      changeSummary,
    });
    setSaveNotice("");
    setSaveError("");
    setShowChapterMasterSheet(false);
    setIsEditingTheory(true);
  };

  const handleSaveTheory = async () => {
    if (!isAdmin || !onSaveTheoryOverride || !activeTopicData || savingTheory) return;
    setSavingTheory(true);
    setSaveError("");
    setSaveNotice("");
    try {
      const payload = {
        chapter: activeStage.chapter,
        topic: activeTopicData.topic,
        inheritsFrom: editDraft.inheritsFrom.trim(),
        contextIntro: editDraft.contextIntro.trim(),
        corePrinciples: editDraft.corePrinciplesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        quickFormulas: editDraft.quickFormulas.trim(),
        examTraps: editDraft.examTrapsText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await onSaveTheoryOverride(payload);
      setIsEditingTheory(false);
      setSaveNotice("Đã lưu thay đổi nội dung lý thuyết.");
    } catch (err) {
      setSaveError(err?.message || "Không thể lưu nội dung lý thuyết.");
    } finally {
      setSavingTheory(false);
    }
  };

  const handleResetTheory = async () => {
    if (!isAdmin || !onResetTheoryOverride || !activeTopicData || savingTheory) return;
    if (!window.confirm("Khôi phục chuyên đề này về nội dung gốc ban đầu?")) return;
    setSavingTheory(true);
    setSaveError("");
    setSaveNotice("");
    try {
      await onResetTheoryOverride(activeStage.chapter, activeTopicData.topic);
      setIsEditingTheory(false);
      setSaveNotice("Đã khôi phục về nội dung gốc.");
    } catch (err) {
      setSaveError(err?.message || "Không thể khôi phục nội dung gốc.");
    } finally {
      setSavingTheory(false);
    }
  };

  const handleStartTopicNow = () => {
    if (!activeTopicData) return;
    if (onStartPracticeTopic) {
      onStartPracticeTopic(activeStage.chapter, activeTopicData.topic);
    } else if (onPracticeTopic) {
      onPracticeTopic(activeStage.chapter, activeTopicData.topic);
    }
    onClose();
  };

  return (
    <div
      className={`theory-reader fixed inset-0 z-50 ${
        isDrawerMode
          ? "bg-slate-900/35 backdrop-blur-[1px] flex justify-end"
          : "bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-2"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={
          isDrawerMode
            ? "bg-white w-full max-w-2xl xl:max-w-3xl h-[100dvh] shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden"
            : "bg-white w-screen h-[100dvh] sm:w-[98vw] sm:h-[96vh] max-w-[1600px] sm:rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        }
        onClick={(e) => e.stopPropagation()}
      >
        {/* Điều hướng theo chiều rộng của cửa sổ lý thuyết */}
        <TheoryToolbar {...{
          setSidebarOpen, sidebarOpen, activeStage, curriculum, isStepUnlocked, isGuidedLocked,
          setActiveStageNum, setActiveTopicName, setShowChapterMasterSheet, stageProgressMap,
          canGoPrev, handleNavigateFlat, prevStep, activeTopicData, canGoNext, nextStep, showChapterMasterSheet,
          isAdmin, isEditingTheory, setIsEditingTheory, openEditorWithData, aiPanelOpen, setAiPanelOpen,
          setPinnedFormulaOpen, inQuizQuickLookup, setForceFullModal, forceFullModal, theoryStats,
          onClose
        }} />

        {/* THÂN MODAL: Vùng đọc rộng rãi, Mục lục gọn có thể ẩn hoàn toàn */}
        <div className="flex-1 min-h-0 flex relative overflow-hidden">
          {/* Backdrop cho drawer trên mobile */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 z-20 bg-slate-900/40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Mục lục chuyên đề (Desktop: cột gọn 240px có thể ẩn; Mobile: slide-over drawer) */}
          {sidebarOpen && (
            <TheoryContents {...{
              activeStage, searchQuery, setSearchQuery, filteredTopics, readTopicsMap, isStepUnlocked,
              showChapterMasterSheet, activeTopicData, activeStageProgress, setActiveTopicName,
              setShowChapterMasterSheet, setSidebarOpen
            }} />
          )}

          {/* VÙNG ĐỌC CHÍNH — Hỗ trợ Sticky Section Bar, chuẩn độ dài dòng 72ch và Quick-Lookup Drawer */}
          <main
            ref={mainScrollRef}
            onScroll={handleMainScroll}
            className="flex-1 min-w-0 overflow-y-auto px-4 pb-16 pt-0 sm:px-7 text-left bg-white"
          >
            {/* Thanh neo mục lục dính trên đỉnh + thanh mảnh báo tiến độ đọc */}
            {!showChapterMasterSheet && activeTopicData && !isEditingTheory && !isDrawerMode && (
              <ReadingProgress {...{
                hasDiagramOrImages, hasMiniLab, quickChecks, correctCheckCount, activeSectionId, scrollToSection,
                readScrollPct, setPinnedFormulaOpen, setAiPanelOpen, showPinnedFormulaCol
              }} />
            )}

            <div className={`mx-auto space-y-5 ${isDrawerMode ? "pt-3.5 max-w-full" : showChapterMasterSheet || isEditingTheory ? "pt-4 max-w-4xl" : "max-w-[78ch]"}`}>
              {/* Thanh tiến độ 3 bước dành riêng cho Chế độ Học tập tuyến tính */}
              {isGuidedLocked && activeTopicData && !showChapterMasterSheet && !isEditingTheory && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5 text-blue-800">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-black text-white">1</span>
                    Đọc lý thuyết
                  </span>
                  <FaArrowRight className="text-[10px] text-slate-400" />
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      allChecksPassed || isCurrentTopicRead ? "text-emerald-700" : "text-amber-800"
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-white ${
                        allChecksPassed || isCurrentTopicRead ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                    >
                      {allChecksPassed || isCurrentTopicRead ? "✓" : "2"}
                    </span>
                    Kiểm tra nhanh ({correctCheckCount}/{quickChecks.length || 0})
                  </span>
                  <FaArrowRight className="text-[10px] text-slate-400" />
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      currentGuidedStatus?.isPracticeDone ? "text-emerald-700" : "text-slate-600"
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-white ${
                        currentGuidedStatus?.isPracticeDone ? "bg-emerald-600" : "bg-slate-400"
                      }`}
                    >
                      {currentGuidedStatus?.isPracticeDone ? "✓" : "3"}
                    </span>
                    Luyện tập chuyên đề
                  </span>
                </div>
              )}
              {showChapterMasterSheet ? (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-slate-200">
                    <h4 className="text-xl sm:text-2xl font-black text-slate-900">
                      {activeStage.chapter}
                    </h4>
                    <p className="text-sm text-slate-700 mt-1">{activeStage.chapterSummary}</p>
                    <p className="text-xs text-blue-800 mt-1.5 font-semibold flex items-center gap-1.5">
                      <FaLink className="shrink-0 text-blue-600" />
                      <RichContent content={activeStage.inheritanceSummary} />
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-amber-50/50 border border-amber-200">
                    <h5 className="font-black text-sm text-amber-950 uppercase mb-3 flex items-center gap-2">
                      <FaCalculator className="text-amber-600" /> Bảng công thức tổng hợp chương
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
                  {/* Tiêu đề chuyên đề cô đọng (1 khối gọn, không chiếm nhiều chiều cao) */}
                  <div className="border-b border-slate-200 pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                          {activeTopicData.order}. {activeTopicData.topic}
                        </h4>
                        {isAdmin && activeTopicData._isCustomized && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold">
                            Đã tùy chỉnh{activeTopicData._updatedBy ? ` · ${activeTopicData._updatedBy}` : ""}
                          </span>
                        )}
                      </div>
                      {isCurrentTopicRead && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold shrink-0">
                          <FaCheckCircle /> Đã vượt qua kiểm tra nhanh
                        </span>
                      )}
                    </div>
                    {saveNotice && (
                      <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                        {saveNotice}
                      </p>
                    )}
                    {saveError && (
                      <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
                        {saveError}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 flex items-start gap-1.5">
                      <FaLink className="mt-1 shrink-0 text-blue-600 text-[11px]" />
                      <span>
                        <strong className="text-slate-700">Liên kết kiến thức:</strong>{" "}
                        <RichContent content={activeTopicData.inheritsFrom} />
                      </span>
                    </p>
                  </div>

                  {/* Form chỉnh sửa Lý thuyết lâu dài (chỉ Admin) */}
                  {isAdmin && isEditingTheory && (
                    <TheoryEditor {...{
                      activeTopicData, savingTheory, handleResetTheory, editDraft, setEditDraft, setIsEditingTheory,
                      handleSaveTheory
                    }} />
                  )}

                  {/* Chế độ Quick-Lookup Drawer trong lúc làm Quiz: ưu tiên Công thức 15s & Bẫy thi lên đầu (0px cuộn) */}
                  {isDrawerMode && !isEditingTheory ? (
                    <TheoryQuickView {...{
                      activeTopicData, highlightedAnchor, hasMiniLab, hasDiagramOrImages, headerImage, otherImages
                    }} />
                  ) : (
                    <>
                  {/* Khối 0: Mở đầu & Đặt vấn đề giúp nhận định bối cảnh bài học */}
                  {activeTopicData.contextIntro && (
                    <section className="border-l-4 border-blue-600 bg-slate-50/75 pl-4 pr-4 py-3 rounded-r-xl space-y-1">
                      <h5 className="text-xs font-black uppercase text-blue-800 tracking-wide flex items-center gap-1.5">
                        <FaLightbulb className="text-blue-600" /> Mở đầu &amp; Đặt vấn đề
                      </h5>
                      <RichContent
                        as="div"
                        content={activeTopicData.contextIntro}
                        className="text-[15px] sm:text-base text-slate-800 leading-7 max-w-[72ch]"
                      />
                    </section>
                  )}

                  {/* Khối 1: Nguyên lý cốt lõi (nền trắng sạch tối ưu đọc dài) */}
                  <section id="theory-sec-principles" className="scroll-mt-20 space-y-2.5 pt-1">
                    <h5 className="text-xs sm:text-sm font-black uppercase text-slate-900 tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2">
                      <FaBookOpen className="text-blue-600" /> Nguyên lý cốt lõi
                    </h5>
                    <ul className="space-y-2.5 text-[15px] sm:text-base text-slate-800 leading-7 list-none pl-0 max-w-[72ch]">
                      {(activeTopicData.corePrinciples || []).map((item, idx) => {
                        const blk = activeTopicData.principleBlocks?.[idx];
                        const code = blk?.anchorCode || `p${idx + 1}`;
                        const isHl = highlightedAnchor === code;
                        return (
                          <li
                            key={blk?.id || idx}
                            id={`theory-anchor-${code}`}
                            data-block-id={blk?.id || ""}
                            className={`flex items-start gap-2.5 rounded-lg px-2 py-1 transition scroll-mt-24 ${
                              isHl ? "bg-amber-100/90 ring-2 ring-amber-400" : ""
                            }`}
                          >
                            <span className="mt-1.5 shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-black text-blue-800">
                              {idx + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <RichContent content={item} />
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Khối 1.5: Sơ đồ & Minh họa Trực quan (Vector SVG + Hình thực tế có phóng to Lightbox) */}
                  {hasDiagramOrImages && (
                    <section id="theory-sec-diagram" className="scroll-mt-20 p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h5 className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wide flex items-center gap-2">
                          <FaProjectDiagram className="text-blue-600" /> Sơ đồ &amp; Hình minh họa Trực quan
                        </h5>
                        <span className="text-[11px] font-semibold text-slate-500">
                          Bấm vào sơ đồ hoặc hình để phóng to
                        </span>
                      </div>
                      {headerImage && <QuestionImageGallery images={[headerImage]} placement="question" />}
                      {activeTopicData.diagramKey && (
                        <TheoryDiagram diagramKey={activeTopicData.diagramKey} />
                      )}
                      {otherImages.length > 0 && (
                        <QuestionImageGallery images={otherImages} placement="question" />
                      )}
                    </section>
                  )}

                  {/* Khối 2: Bảng công thức & Quy tắc giải nhanh */}
                  <section
                    id="theory-sec-formulas"
                    className={`scroll-mt-20 p-3.5 sm:p-4 rounded-xl border space-y-2 transition ${
                      highlightedAnchor.startsWith("f")
                        ? "bg-amber-100/85 border-amber-400 ring-2 ring-amber-400"
                        : "bg-amber-50/55 border-amber-200"
                    }`}
                  >
                    <h5
                      id={`theory-anchor-${activeTopicData.formulaBlocks?.[0]?.anchorCode || "f1"}`}
                      data-block-id={activeTopicData.formulaBlocks?.[0]?.id || ""}
                      className="text-xs sm:text-sm font-black uppercase text-amber-950 tracking-wide flex items-center gap-2 scroll-mt-24"
                    >
                      <FaCalculator className="text-amber-600" />
                      <span>Bảng công thức &amp; Quy tắc giải nhanh</span>
                    </h5>
                    <RichContent
                      as="div"
                      content={activeTopicData.quickFormulas}
                      className="text-sm sm:text-[15px] text-slate-800 leading-relaxed"
                    />
                  </section>

                  {/* Khối 2.5: Interactive Mini-Lab trực quan (tự ẩn với các chuyên đề không áp dụng) */}
                  {hasMiniLab && (
                    <div id="theory-sec-lab" className="scroll-mt-20">
                      <TheoryMiniLab topic={activeTopicData.topic} />
                    </div>
                  )}

                  {/* Khối 3: Bẫy trắc nghiệm thường gặp */}
                  <section id="theory-sec-traps" className="scroll-mt-20 p-3.5 sm:p-4 rounded-xl bg-rose-50/50 border border-rose-200 space-y-1.5">
                    <h5 className="text-xs sm:text-sm font-black uppercase text-rose-900 tracking-wide flex items-center gap-2">
                      <FaExclamationTriangle className="text-rose-600" /> Bẫy Trắc nghiệm Thường gặp
                    </h5>
                    <ul className="space-y-1.5 text-sm sm:text-[15px] text-rose-950 leading-relaxed list-none pl-0 max-w-[72ch]">
                      {(activeTopicData.examTraps || []).map((trap, idx) => {
                        const blk = activeTopicData.trapBlocks?.[idx];
                        const code = blk?.anchorCode || `t${idx + 1}`;
                        const isHl = highlightedAnchor === code;
                        return (
                          <li
                            key={blk?.id || idx}
                            id={`theory-anchor-${code}`}
                            data-block-id={blk?.id || ""}
                            className={`flex items-start gap-2 rounded-lg px-2 py-1 transition scroll-mt-24 ${
                              isHl ? "bg-amber-100/90 ring-2 ring-amber-400" : ""
                            }`}
                          >
                            <span className="mt-1 shrink-0 rounded bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-black text-rose-900">
                              {idx + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <RichContent content={trap} />
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Khối 4: Kiểm tra nhanh xác nhận nắm vững (thay thế nút bấm thụ động) */}
                  {quickChecks.length > 0 && (
                    <TheoryChecks {...{
                      quickChecks, allChecksPassed, isCurrentTopicRead, correctCheckCount, topicSelections,
                      handleResetQuickChecks, handleSelectQuickCheck, OPTION_LETTERS, inQuizQuickLookup,
                      onStartPracticeTopic:!onContinuePlan && onStartPracticeTopic, onPracticeTopic:!onContinuePlan && onPracticeTopic, handleStartTopicNow
                    }} />
                  )}

                  {/* Thanh điều hướng hành động cuối chuyên đề */}
                  {onContinuePlan ? <div className="border-t py-4">
                    <button type="button" className="min-h-12 w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-60"
                      disabled={continuing}
                      onClick={async()=>{
                        if(quickChecks.length&&!allChecksPassed)return scrollToSection("theory-sec-check");
                        setContinuing(true);
                        setContinueError(false);
                        if(!quickChecks.length)onToggleReadTopic(activeStage.chapter,activeTopicData.topic,true);
                        if(!await onContinuePlan(activeStage.chapter,activeTopicData.topic)){
                          setContinuing(false);
                          setContinueError(true);
                        }
                      }}>
                      {continuing?"Đang lưu…":!quickChecks.length?"Đã đọc · Tiếp tục lộ trình →":allChecksPassed?"Tiếp tục lộ trình →":"Hoàn thành kiểm tra nhanh để tiếp tục"}
                    </button>
                    {continueError&&<p role="alert">Chưa lưu được tiến độ. Hãy thử lại.</p>}
                  </div> : <TheoryActions {...{
                    prevStep, canGoPrev, handleNavigateFlat, nextStep, canGoNext, activeStage, inQuizQuickLookup,
                    onStartPracticeTopic, onPracticeTopic, onChangeTopicPracticeSizePref, topicRepCoverageMap,
                    activeTopicData, topicPracticeSizePref, isGuidedLocked, onClose, mustPassQuickCheckFirst,
                    scrollToSection, correctCheckCount, quickChecks, handleStartTopicNow
                  }} />}
                    </>
                  )}
                </>
              ) : null}
            </div>
          </main>

          {/* Cột Ghim Công thức & Bẫy thi bên phải (chống Yo-Yo Scrolling khi làm Lab/Quick Check) */}
          {showPinnedFormulaCol && (
            <FormulaSidebar {...{
              setPinnedFormulaOpen, activeTopicData, setShowChapterMasterSheet, setAiPanelOpen
            }} />
          )}

          {/* Cột Hỏi AI bên phải (không che nội dung bài học, hỗ trợ kéo resize trên desktop) */}
          {aiPanelOpen && activeTopicData && (
            <TheoryChatPane {...{
              aiPanelWidth, handleStartTheoryAiResize, setAiPanelWidth, setAiPanelOpen, subject,
              activeStage, activeTopicData, username, fullName, isAdmin, openEditorWithData, onSaveTheoryOverride,
              setSaveNotice, setSaveError
            }} />
          )}
        </div>
      </div>
    </div>
  );
}

const HEADER_IMAGES = new Map([
  ["Header IPv4 & phân mảnh", {
    url: "/images/questions/mmt/ipv4-header-mmt-5-15.png",
    alt: "Tiêu đề IPv4 gồm năm hàng 32 bit bắt buộc và tối đa 40 byte tùy chọn và đệm.",
    caption: "Hình 5.15. Cấu trúc gói tin IPv4 (MMT.pdf, trang in 194). HLEN (IHL) đếm số từ 32 bit. Ví dụ, HLEN = 6 nghĩa là tiêu đề dài 24 byte. Nếu Total Length = 1.500 byte thì dữ liệu chiếm 1.476 byte.",
  }],
  ["IPv6 & chuyển đổi IPv4/IPv6", {
    url: "/images/questions/mmt/ipv6-header-rfc8200.svg",
    alt: "Tiêu đề IPv6 gồm Version, Traffic Class, Flow Label, Payload Length, Next Header, Hop Limit và hai địa chỉ 128 bit.",
    caption: "Tiêu đề cơ bản IPv6 theo RFC 8200, mục 3. Payload Length tính cả tiêu đề mở rộng nhưng loại trừ 40 byte tiêu đề cơ bản. Gói dài 1.500 byte có Payload Length = 1.460 byte. Next Header cho biết ngay sau tiêu đề này là tiêu đề mở rộng hay giao thức tầng trên như TCP hoặc UDP.",
  }],
  ["TCP: segment, số thứ tự và cờ điều khiển", {
  url: "/images/questions/mmt/tcp-header-mmt-6-11.png",
  placement: "question",
  alt: "Tiêu đề TCP gồm cổng nguồn và đích, số thứ tự, số xác nhận, HLEN, vùng dự phòng, sáu cờ, cửa sổ, checksum, con trỏ khẩn và tuỳ chọn.",
  caption: "Hình 6.11. Cấu trúc gói tin TCP (MMT.pdf, tr. 255). HLEN là Data Offset. Tiêu đề dài 20–60 byte, mỗi hàng rộng 32 bit.",
  }],
]);
