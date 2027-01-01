"use client";

/**
 * Module Giao diện Bước 1: Nền tảng Lý thuyết, Bảng Công thức Giải nhanh & Kiểm tra Nhanh (Quick Check)
 * cho toàn bộ 7 Chương · 52 Chuyên đề môn Mạng Máy tính.
 * Thiết kế tối ưu diện tích đọc hữu ích (1 thanh điều hướng mỏng gọn, mục lục ẩn/hiện linh hoạt)
 * và xác nhận nắm vững chủ động thông qua câu hỏi trực tiếp ngay sau mỗi phần lý thuyết.
 */

import TheoryToolbar from "@/components/theory/TheoryToolbar";
import TheoryContents from "@/components/theory/TheoryContents";
import TheoryEditor from "@/components/theory/TheoryEditor";
import TheoryChecks from "@/components/theory/TheoryChecks";
import TheoryActions from "@/components/theory/TheoryActions";
import FormulaSidebar from "@/components/theory/FormulaSidebar";
import { useEffect, useMemo, useRef, useState } from "react";
import { FaArrowRight, FaBookmark, FaBookOpen, FaCalculator, FaCheckCircle, FaExclamationTriangle, FaLightbulb, FaLink, FaProjectDiagram, FaRegBookmark } from "react-icons/fa";
import RichContent from "@/components/RichContent";
import TheoryDiagram from "@/components/TheoryDiagram";
import QuestionImageGallery from "@/components/QuestionImageGallery";
import TheoryAiPanel from "@/components/TheoryAiPanel";
import TheoryMiniLab from "@/components/TheoryMiniLab";
import FeynmanCheckBox from "@/components/FeynmanCheckBox";
import { makeTopicReadKey } from "@/lib/learningPath";
import { clampChatPanelWidth } from "@/lib/aiChatStorage";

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
  const [aiPanelWidth, setAiPanelWidth] = useState(400);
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
  const [checkSelections, setCheckSelections] = useState({});
  const mainScrollRef = useRef(null);

  // Đồng bộ lựa chọn kiểm tra nhanh khi dữ liệu từ Turso DB được tải về
  useEffect(() => {
    if (initialCheckSelections && typeof initialCheckSelections === "object") {
      setCheckSelections(initialCheckSelections);
    }
  }, [initialCheckSelections]);

  // Khôi phục độ rộng cột Hỏi AI Lý thuyết đã kéo trước đó trên desktop
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = Number(window.localStorage.getItem("theory_ai_panel_width_v1"));
      if (Number.isFinite(saved) && saved >= 340) {
        setAiPanelWidth(clampChatPanelWidth(saved, window.innerWidth));
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, []);

  const handleStartTheoryAiResize = (e) => {
    if (typeof window === "undefined" || window.innerWidth < 1024) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = aiPanelWidth;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    let latestWidth = startWidth;
    const onPointerMove = (moveEvent) => {
      const delta = startX - moveEvent.clientX;
      latestWidth = clampChatPanelWidth(startWidth + delta, window.innerWidth);
      setAiPanelWidth(latestWidth);
    };
    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      try {
        window.localStorage.setItem("theory_ai_panel_width_v1", String(latestWidth));
      } catch {
        // Bỏ qua lỗi lưu trữ
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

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
  useEffect(() => {
    if (!isOpen || !highlightedAnchor) return;
    const timer = setTimeout(() => {
      const el = mainScrollRef.current;
      if (!el) return;
      const target = el.querySelector(`#theory-anchor-${highlightedAnchor}`);
      if (target) {
        let parent = target.parentElement;
        while (parent && parent !== el) {
          if (parent.tagName === "DETAILS") {
            parent.open = true;
          }
          parent = parent.parentElement;
        }
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, highlightedAnchor, activeStageNum, activeTopicName]);

  // Cuộn vùng đọc lên đầu và reset tiến độ đọc mỗi khi chuyển chuyên đề hoặc mở bảng công thức chương
  useEffect(() => {
    setIsEditingTheory(false);
    setSaveNotice("");
    setSaveError("");
    setReadScrollPct(0);
    setActiveSectionId("theory-sec-principles");
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeStageNum, activeTopicName, showChapterMasterSheet]);

  const handleMainScroll = () => {
    const el = mainScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100)));
    setReadScrollPct(el.scrollHeight <= el.clientHeight + 8 ? 100 : pct);

    const anchorIds = [
      "theory-sec-principles",
      "theory-sec-diagram",
      "theory-sec-formulas",
      "theory-sec-lab",
      "theory-sec-traps",
      "theory-sec-check",
    ];
    const topEdge = el.getBoundingClientRect().top + 96;
    let current = "theory-sec-principles";
    for (const id of anchorIds) {
      const node = el.querySelector(`#${id}`);
      if (!node) continue;
      if (node.getBoundingClientRect().top <= topEdge) {
        current = id;
      }
    }
    setActiveSectionId(current);
  };

  const scrollToSection = (sectionId) => {
    const el = mainScrollRef.current;
    if (!el) return;
    const target = el.querySelector(`#${sectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSectionId(sectionId);
    }
  };

  const activeStage = useMemo(() => {
    return curriculum.find((c) => c.stage === activeStageNum) || curriculum[0] || null;
  }, [curriculum, activeStageNum]);

  const stageProgressMap = useMemo(() => {
    const map = new Map();
    (roadmapProgress?.stages || []).forEach((s) => map.set(s.stage, s));
    return map;
  }, [roadmapProgress]);

  // Tính trực tiếp tiến độ lý thuyết toàn môn & chương hiện tại từ giáo trình + readTopicsMap
  // để hiển thị chính xác X/Y chuyên đề kèm tooltip giải thích cho người dùng
  const theoryStats = useMemo(() => {
    let totalTopics = 0;
    let completedTopics = 0;
    let activeStageTotal = 0;
    let activeStageCompleted = 0;
    for (const st of curriculum || []) {
      const topics = st.topics || [];
      for (const t of topics) {
        totalTopics += 1;
        const done = Boolean(readTopicsMap[makeTopicReadKey(st.chapter, t.topic)]);
        if (done) completedTopics += 1;
        if (activeStage && st.stage === activeStage.stage) {
          activeStageTotal += 1;
          if (done) activeStageCompleted += 1;
        }
      }
    }
    return {
      totalTopics,
      completedTopics,
      pct: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
      activeStageCompleted,
      activeStageTotal,
    };
  }, [curriculum, readTopicsMap, activeStage]);

  const filteredTopics = useMemo(() => {
    if (!activeStage) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeStage.topics || [];
    return (activeStage.topics || []).filter((t) => {
      const hay = `${t.topic} ${t.inheritsFrom} ${t.contextIntro || ""} ${(t.corePrinciples || []).join(" ")} ${t.quickFormulas || ""}`.toLowerCase();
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

  // Danh sách phẳng toàn bộ 52 chuyên đề theo đúng thứ tự cuốn chiếu để điều hướng Trước / Tiếp liền mạch
  const flatSequence = useMemo(() => {
    const list = [];
    for (const st of curriculum) {
      for (const t of st.topics || []) {
        list.push({ stage: st.stage, chapter: st.chapter, topic: t.topic });
      }
    }
    return list;
  }, [curriculum]);

  const currentFlatIndex = useMemo(() => {
    if (!activeStage || !activeTopicData) return -1;
    return flatSequence.findIndex(
      (item) => item.stage === activeStage.stage && item.topic === activeTopicData.topic
    );
  }, [flatSequence, activeStage, activeTopicData]);

  const prevStep = currentFlatIndex > 0 ? flatSequence[currentFlatIndex - 1] : null;
  const nextStep =
    currentFlatIndex >= 0 && currentFlatIndex < flatSequence.length - 1
      ? flatSequence[currentFlatIndex + 1]
      : null;

  // Kiểm tra trạng thái mở khóa chuyên đề khi ở chế độ Học tập tuyến tính (guidedMode)
  const isGuidedLocked = Boolean(guidedMode && !inQuizQuickLookup && unlockedTopicKeys);
  const unlockedKeySet = useMemo(() => {
    if (!unlockedTopicKeys) return null;
    return unlockedTopicKeys instanceof Set ? unlockedTopicKeys : new Set(unlockedTopicKeys);
  }, [unlockedTopicKeys]);
  const isStepUnlocked = (chapterName, topicName) => {
    if (!isGuidedLocked || !unlockedKeySet) return true;
    return unlockedKeySet.has(makeTopicReadKey(chapterName, topicName));
  };
  const canGoPrev = Boolean(prevStep && isStepUnlocked(prevStep.chapter, prevStep.topic));
  const canGoNext = Boolean(nextStep && isStepUnlocked(nextStep.chapter, nextStep.topic));

  // Phím tắt điều hướng trong Lý thuyết: Alt+←/→ chuyển bài, Esc đóng modal (khi không mở Lightbox hay đang gõ chữ)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isTyping =
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.tagName === "SELECT" ||
          activeEl.isContentEditable);

      if (e.key === "Escape") {
        if (document.querySelector('[data-image-lightbox="true"]')) return;
        e.stopPropagation();
        onClose();
        return;
      }
      if (isTyping || !e.altKey) return;
      if (e.key === "ArrowLeft" && canGoPrev && prevStep) {
        e.preventDefault();
        setActiveStageNum(prevStep.stage);
        setActiveTopicName(prevStep.topic);
        setShowChapterMasterSheet(false);
      } else if (e.key === "ArrowRight" && canGoNext && nextStep) {
        e.preventDefault();
        setActiveStageNum(nextStep.stage);
        setActiveTopicName(nextStep.topic);
        setShowChapterMasterSheet(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, prevStep, nextStep, canGoPrev, canGoNext]);

  if (!isOpen || !activeStage) return null;

  const isDrawerMode = Boolean(inQuizQuickLookup && !forceFullModal);
  const showPinnedFormulaCol =
    !isDrawerMode &&
    pinnedFormulaOpen &&
    !aiPanelOpen &&
    !showChapterMasterSheet &&
    !isEditingTheory &&
    Boolean(activeTopicData);
  const hasDiagramOrImages = Boolean(
    activeTopicData?.diagramKey ||
      (Array.isArray(activeTopicData?.images) && activeTopicData.images.length > 0)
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
    setCheckSelections((prev) => {
      const next = { ...prev };
      delete next[currentReadKey];
      if (onQuickChecksChange) onQuickChecksChange(next);
      return next;
    });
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
              <div className="sticky top-0 z-20 -mx-4 sm:-mx-7 px-4 sm:px-7 pt-2 pb-2 mb-4 bg-white/95 backdrop-blur border-b border-slate-200">
                <div className="flex items-center justify-between gap-2 overflow-x-auto">
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[
                      { id: "theory-sec-principles", label: "Nguyên lý" },
                      ...(hasDiagramOrImages ? [{ id: "theory-sec-diagram", label: "Sơ đồ" }] : []),
                      { id: "theory-sec-formulas", label: "Công thức" },
                      ...(hasMiniLab ? [{ id: "theory-sec-lab", label: "Mô phỏng" }] : []),
                      { id: "theory-sec-traps", label: "Bẫy thi" },
                      ...(quickChecks.length > 0
                        ? [
                            {
                              id: "theory-sec-check",
                              label: `Kiểm tra nhanh (${correctCheckCount}/${quickChecks.length})`,
                            },
                          ]
                        : []),
                    ].map((item) => {
                      const isActive = activeSectionId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => scrollToSection(item.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition whitespace-nowrap ${
                            isActive
                              ? "bg-blue-600 text-white shadow-sm"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline text-[11px] font-bold text-slate-400 tabular-nums">
                      {readScrollPct}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPinnedFormulaOpen((prev) => {
                          const next = !prev;
                          if (next) setAiPanelOpen(false);
                          return next;
                        });
                      }}
                      className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition whitespace-nowrap ${
                        showPinnedFormulaCol
                          ? "bg-amber-100 border-amber-300 text-amber-900"
                          : "bg-white border-slate-300 text-slate-600 hover:border-amber-300 hover:text-amber-800"
                      }`}
                      title="Ghim bảng công thức & bẫy thi sang bên phải để tiện đối chiếu khi học"
                    >
                      {showPinnedFormulaCol ? <FaBookmark className="text-[10px]" /> : <FaRegBookmark className="text-[10px]" />}
                      <span>Ghim Công thức</span>
                    </button>
                  </div>
                </div>
                <div className="mt-1.5 h-0.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-150"
                    style={{ width: `${readScrollPct}%` }}
                  />
                </div>
              </div>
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
                    <div className="space-y-4">
                      <section
                        id={`theory-anchor-${activeTopicData.formulaBlocks?.[0]?.anchorCode || "f1"}`}
                        data-block-id={activeTopicData.formulaBlocks?.[0]?.id || ""}
                        className={`p-3.5 sm:p-4 rounded-xl border space-y-2 transition ${
                          highlightedAnchor.startsWith("f")
                            ? "bg-amber-100/85 border-amber-400 ring-2 ring-amber-400"
                            : "bg-amber-50/65 border-amber-200"
                        }`}
                      >
                        <h5 className="text-xs sm:text-sm font-black uppercase text-amber-950 tracking-wide flex items-center gap-2">
                          <FaCalculator className="text-amber-600" />
                          <span>Bảng công thức &amp; Quy tắc giải nhanh</span>
                        </h5>
                        <RichContent
                          as="div"
                          content={activeTopicData.quickFormulas}
                          className="text-sm text-slate-800 leading-relaxed"
                        />
                      </section>

                      <section className="p-3.5 sm:p-4 rounded-xl bg-rose-50/55 border border-rose-200 space-y-1.5">
                        <h5 className="text-xs sm:text-sm font-black uppercase text-rose-900 tracking-wide flex items-center gap-2">
                          <FaExclamationTriangle className="text-rose-600" /> Bẫy Trắc nghiệm Thường gặp
                        </h5>
                        <ul className="space-y-1.5 text-sm text-rose-950 leading-relaxed list-none pl-0">
                          {(activeTopicData.examTraps || []).map((trap, idx) => {
                            const blk = activeTopicData.trapBlocks?.[idx];
                            const code = blk?.anchorCode || `t${idx + 1}`;
                            const isHl = highlightedAnchor === code;
                            return (
                              <li
                                key={blk?.id || idx}
                                id={`theory-anchor-${code}`}
                                data-block-id={blk?.id || ""}
                                className={`flex items-start gap-2 rounded-lg px-2 py-1 transition ${
                                  isHl ? "bg-amber-100/90 ring-2 ring-amber-400" : ""
                                }`}
                              >
                                <span className="mt-0.5 shrink-0 rounded bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-black text-rose-900">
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

                      {hasMiniLab && <TheoryMiniLab topic={activeTopicData.topic} />}

                      {hasDiagramOrImages && (
                        <section className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
                          <h5 className="text-xs font-black uppercase text-slate-700 tracking-wide flex items-center gap-2">
                            <FaProjectDiagram className="text-blue-600" /> Sơ đồ &amp; Hình minh họa
                          </h5>
                          {activeTopicData.diagramKey && (
                            <TheoryDiagram diagramKey={activeTopicData.diagramKey} />
                          )}
                          {Array.isArray(activeTopicData.images) && activeTopicData.images.length > 0 && (
                            <QuestionImageGallery images={activeTopicData.images} placement="question" />
                          )}
                        </section>
                      )}

                      <details
                        open={highlightedAnchor.startsWith("p")}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                      >
                        <summary className="cursor-pointer text-xs sm:text-sm font-black text-slate-700 select-none">
                          Xem thêm: Mở đầu &amp; Nguyên lý cốt lõi chi tiết
                        </summary>
                        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-800">
                          {activeTopicData.contextIntro && (
                            <div className="border-l-4 border-blue-600 pl-3 py-1 bg-white rounded-r-lg">
                              <RichContent as="div" content={activeTopicData.contextIntro} />
                            </div>
                          )}
                          <ul className="space-y-2 list-none pl-0">
                            {(activeTopicData.corePrinciples || []).map((item, idx) => {
                              const blk = activeTopicData.principleBlocks?.[idx];
                              const code = blk?.anchorCode || `p${idx + 1}`;
                              const isHl = highlightedAnchor === code;
                              return (
                                <li
                                  key={blk?.id || idx}
                                  id={`theory-anchor-${code}`}
                                  data-block-id={blk?.id || ""}
                                  className={`flex items-start gap-2 rounded-lg px-2 py-1 transition ${
                                    isHl ? "bg-amber-100/90 ring-2 ring-amber-400" : ""
                                  }`}
                                >
                                  <span className="mt-1 shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-black text-blue-800">
                                    {idx + 1}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <RichContent content={item} />
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </details>
                    </div>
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
                      {activeTopicData.diagramKey && (
                        <TheoryDiagram diagramKey={activeTopicData.diagramKey} />
                      )}
                      {Array.isArray(activeTopicData.images) && activeTopicData.images.length > 0 && (
                        <QuestionImageGallery images={activeTopicData.images} placement="question" />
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

                  {/* Khối 3.5: Kiểm tra hiểu sâu Feynman */}
                  <FeynmanCheckBox
                    subject={subject}
                    title={activeTopicData.topic}
                    referenceContent={[
                      activeTopicData.contextIntro || "",
                      ...(activeTopicData.corePrinciples || []),
                      activeTopicData.quickFormulas || "",
                      ...(activeTopicData.examTraps || []),
                    ].join("\n")}
                    username={username}
                    fullName={fullName}
                  />

                  {/* Khối 4: Kiểm tra nhanh xác nhận nắm vững (thay thế nút bấm thụ động) */}
                  {quickChecks.length > 0 && (
                    <TheoryChecks {...{
                      quickChecks, allChecksPassed, isCurrentTopicRead, correctCheckCount, topicSelections,
                      handleResetQuickChecks, handleSelectQuickCheck, OPTION_LETTERS, inQuizQuickLookup,
                      onStartPracticeTopic, onPracticeTopic, handleStartTopicNow
                    }} />
                  )}

                  {/* Thanh điều hướng hành động cuối chuyên đề */}
                  <TheoryActions {...{
                    prevStep, canGoPrev, handleNavigateFlat, nextStep, canGoNext, activeStage, inQuizQuickLookup,
                    onStartPracticeTopic, onPracticeTopic, onChangeTopicPracticeSizePref, topicRepCoverageMap,
                    activeTopicData, topicPracticeSizePref, isGuidedLocked, onClose, mustPassQuickCheckFirst,
                    scrollToSection, correctCheckCount, quickChecks, handleStartTopicNow
                  }} />
                    </>
                  )}
                </>
              ) : null}
            </div>
          </main>

          {/* Cột Ghim Công thức & Bẫy thi bên phải (chống Yo-Yo Scrolling khi làm Lab/Feynman/Quick Check) */}
          {showPinnedFormulaCol && (
            <FormulaSidebar {...{
              setPinnedFormulaOpen, activeTopicData, setShowChapterMasterSheet, setAiPanelOpen
            }} />
          )}

          {/* Cột Hỏi AI bên phải (không che nội dung bài học, hỗ trợ kéo resize trên desktop) */}
          {aiPanelOpen && activeTopicData && (
            <aside
              style={{ "--theory-ai-w": `${aiPanelWidth}px` }}
              className="absolute lg:relative inset-y-0 right-0 z-30 w-full sm:w-[380px] lg:w-[var(--theory-ai-w)] shrink-0 shadow-2xl lg:shadow-none"
            >
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Kéo để thay đổi độ rộng cột Hỏi AI"
                title="Kéo để thay đổi độ rộng (nhấp đúp đặt lại mặc định)"
                onPointerDown={handleStartTheoryAiResize}
                onDoubleClick={() => {
                  setAiPanelWidth(400);
                  try {
                    window.localStorage.setItem("theory_ai_panel_width_v1", "400");
                  } catch {}
                }}
                className="hidden lg:flex absolute -left-2 top-0 bottom-0 w-3 z-20 cursor-col-resize items-center justify-center group"
              >
                <span className="h-14 w-1 rounded-full bg-slate-300/80 group-hover:bg-indigo-500 transition-colors" />
              </div>
              <TheoryAiPanel
                onClose={() => setAiPanelOpen(false)}
                subject={subject}
                chapter={activeStage.chapter}
                topicData={activeTopicData}
                username={username}
                fullName={fullName}
                isAdmin={isAdmin}
                onApplySuggestion={(nextData, summary) =>
                  openEditorWithData(nextData, summary || "")
                }
                onSaveDirectly={
                  isAdmin && onSaveTheoryOverride
                    ? async (nextData) => {
                        await onSaveTheoryOverride({
                          chapter: activeStage.chapter,
                          topic: activeTopicData.topic,
                          inheritsFrom: String(nextData?.inheritsFrom ?? "").trim(),
                          contextIntro: String(nextData?.contextIntro ?? "").trim(),
                          corePrinciples: Array.isArray(nextData?.corePrinciples)
                            ? nextData.corePrinciples
                            : [],
                          quickFormulas: String(nextData?.quickFormulas ?? "").trim(),
                          examTraps: Array.isArray(nextData?.examTraps)
                            ? nextData.examTraps
                            : [],
                        });
                        setSaveNotice("Đã áp dụng bản vá AI và lưu lâu dài lên cơ sở dữ liệu.");
                        setSaveError("");
                      }
                    : null
                }
              />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
