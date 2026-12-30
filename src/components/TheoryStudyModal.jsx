"use client";

/**
 * Module Giao diện Bước 1: Nền tảng Lý thuyết, Bảng Công thức Giải nhanh & Kiểm tra Nhanh (Quick Check)
 * cho toàn bộ 7 Chương · 52 Chuyên đề môn Mạng Máy tính.
 * Thiết kế tối ưu diện tích đọc hữu ích (1 thanh điều hướng mỏng gọn, mục lục ẩn/hiện linh hoạt)
 * và xác nhận nắm vững chủ động thông qua câu hỏi trực tiếp ngay sau mỗi phần lý thuyết.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBars,
  FaBookmark,
  FaBookOpen,
  FaCalculator,
  FaCheckCircle,
  FaCompress,
  FaExclamationTriangle,
  FaExpandAlt,
  FaLightbulb,
  FaLink,
  FaLock,
  FaPen,
  FaPlay,
  FaProjectDiagram,
  FaQuestionCircle,
  FaRedo,
  FaRegBookmark,
  FaRobot,
  FaSearch,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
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
        passedAll && !isCurrentTopicRead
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
      className={`fixed inset-0 z-50 ${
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
        {/* THANH ĐIỀU HƯỚNG DUY NHẤT SIÊU GỌN (46px) — Giải phóng tối đa chiều cao vùng đọc */}
        <header className="min-h-[46px] px-2.5 py-1.5 sm:px-3.5 bg-slate-900 text-white border-b border-slate-800 flex items-center gap-2 shrink-0">
          {/* Nút ẩn/hiện Mục lục */}
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? "Ẩn mục lục chuyên đề" : "Hiện mục lục chuyên đề"}
            title={sidebarOpen ? "Ẩn mục lục để đọc rộng toàn màn hình" : "Mở mục lục chuyên đề"}
            className={`h-8 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
              sidebarOpen
                ? "bg-slate-700 text-white hover:bg-slate-600"
                : "bg-blue-600 text-white hover:bg-blue-500"
            }`}
          >
            <FaBars className="text-[11px]" />
            <span className="hidden sm:inline">{sidebarOpen ? "Ẩn mục lục" : "Mục lục"}</span>
          </button>

          {/* Dropdown chọn 7 Chặng — thay thế hoàn toàn thanh cuộn ngang chiếm chỗ */}
          <div className="min-w-0 flex-1 max-w-md">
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
              className="h-8 w-full px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white outline-none focus:ring-2 focus:ring-blue-500 truncate"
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
              className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-bold flex items-center gap-1 transition"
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
              className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-bold flex items-center gap-1 transition"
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
            className={`h-8 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
              showChapterMasterSheet
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700"
            }`}
            title={`Bảng Công thức Tổng hợp Chặng ${activeStage.stage}`}
          >
            <FaCalculator className="text-[11px]" />
            <span className="hidden sm:inline">
              {showChapterMasterSheet ? "Về bài học" : "Công thức chương"}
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
              className={`h-8 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                isEditingTheory
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-emerald-300 hover:bg-slate-700 border border-slate-700"
              }`}
              title="Chỉnh sửa nội dung lý thuyết"
            >
              <FaPen className="text-[11px]" />
              <span className="hidden md:inline">
                {isEditingTheory ? "Đang sửa" : "Sửa"}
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
              className={`h-8 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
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
              className="h-8 px-2.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition shrink-0"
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
            className="w-8 h-8 rounded-lg hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition shrink-0"
          >
            <FaTimes />
          </button>
        </header>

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
            <aside className="absolute md:static inset-y-0 left-0 z-30 w-64 md:w-60 lg:w-64 border-r border-slate-200 bg-slate-50 flex flex-col shrink-0 shadow-xl md:shadow-none">
              <div className="p-2 border-b border-slate-200 space-y-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-indigo-700 px-0.5 truncate">
                  Chuyên đề trong {activeStage.shortTitle} ({activeStage.topics?.length || 0})
                </p>
                <div className="relative">
                  <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Lọc chuyên đề..."
                    className="w-full pl-7 pr-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <nav className="overflow-y-auto p-1.5 space-y-1 flex-1" aria-label="Danh sách chuyên đề">
                {filteredTopics.map((t) => {
                  const rKey = makeTopicReadKey(activeStage.chapter, t.topic);
                  const isRead = Boolean(readTopicsMap[rKey]);
                  const isUnlocked = isStepUnlocked(activeStage.chapter, t.topic);
                  const isCurr = !showChapterMasterSheet && activeTopicData?.topic === t.topic;
                  const tProg = activeStageProgress?.topicsProgress?.find((x) => x.topic === t.topic);
                  return (
                    <button
                      key={t.topic}
                      type="button"
                      disabled={!isUnlocked}
                      title={!isUnlocked ? "Hoàn thành chuyên đề trước để mở khóa" : t.topic}
                      onClick={() => {
                        if (!isUnlocked) return;
                        setActiveTopicName(t.topic);
                        setShowChapterMasterSheet(false);
                        if (typeof window !== "undefined" && window.innerWidth < 768) {
                          setSidebarOpen(false);
                        }
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition flex items-center gap-2 ${
                        isCurr
                          ? "bg-blue-600 text-white font-bold shadow-sm"
                          : !isUnlocked
                          ? "text-slate-400 bg-slate-100/70 cursor-not-allowed opacity-75"
                          : "text-slate-700 hover:bg-slate-200/70 font-medium"
                      }`}
                    >
                      <span
                        className={`w-4 text-center text-[11px] font-black shrink-0 tabular-nums ${
                          isCurr
                            ? "text-amber-300"
                            : !isUnlocked
                            ? "text-slate-400"
                            : isRead
                            ? "text-emerald-600"
                            : "text-slate-400"
                        }`}
                      >
                        {!isUnlocked ? (
                          <FaLock className="inline text-[10px]" />
                        ) : isRead ? (
                          <FaCheckCircle className="inline text-xs" />
                        ) : (
                          `${t.order}.`
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{t.topic}</span>
                      {tProg && (
                        <span
                          className={`text-[10px] font-bold tabular-nums shrink-0 ${
                            isCurr ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {tProg.totalQuestions}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </aside>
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
                    <section className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h5 className="text-sm font-black text-emerald-950 flex items-center gap-2">
                          <FaPen className="text-emerald-700" /> Chỉnh sửa nội dung lý thuyết
                        </h5>
                        {activeTopicData._isCustomized && (
                          <button
                            type="button"
                            disabled={savingTheory}
                            onClick={handleResetTheory}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          >
                            <FaRedo className="text-[10px]" /> Khôi phục bản gốc
                          </button>
                        )}
                      </div>

                      {editDraft.changeSummary && (
                        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900">
                          Đề xuất từ AI: {editDraft.changeSummary}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                          Kế thừa / Dẫn nhập
                        </label>
                        <input
                          type="text"
                          value={editDraft.inheritsFrom}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, inheritsFrom: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                          Mở đầu &amp; Đặt vấn đề (Bối cảnh bài học)
                        </label>
                        <textarea
                          rows={3}
                          value={editDraft.contextIntro}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, contextIntro: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                          Nguyên lý cốt lõi (mỗi dòng 1 ý)
                        </label>
                        <textarea
                          rows={5}
                          value={editDraft.corePrinciplesText}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, corePrinciplesText: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                          Bảng công thức &amp; Quy tắc giải nhanh (hỗ trợ công thức toán)
                        </label>
                        <textarea
                          rows={5}
                          value={editDraft.quickFormulas}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, quickFormulas: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
                        />
                        {editDraft.quickFormulas && (
                          <div className="mt-2 rounded-lg border border-amber-200 bg-white p-3">
                            <p className="text-[10px] font-black uppercase text-amber-700 mb-1">
                              Xem trước bảng công thức
                            </p>
                            <RichContent as="div" content={editDraft.quickFormulas} className="text-xs sm:text-sm" />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-black text-slate-700 mb-1">
                          Bẫy trắc nghiệm thường gặp (mỗi dòng 1 ý)
                        </label>
                        <textarea
                          rows={3}
                          value={editDraft.examTrapsText}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, examTrapsText: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingTheory(false)}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          disabled={savingTheory}
                          onClick={handleSaveTheory}
                          className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-black text-white shadow-sm disabled:opacity-50"
                        >
                          {savingTheory ? "Đang lưu..." : "Lưu thay đổi"}
                        </button>
                      </div>
                    </section>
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
                  )}

                  {/* Thanh điều hướng hành động cuối chuyên đề */}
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
                    </>
                  )}
                </>
              ) : null}
            </div>
          </main>

          {/* Cột Ghim Công thức & Bẫy thi bên phải (chống Yo-Yo Scrolling khi làm Lab/Feynman/Quick Check) */}
          {showPinnedFormulaCol && (
            <aside className="hidden lg:flex lg:w-[340px] xl:w-[390px] shrink-0 flex-col border-l border-slate-200 bg-amber-50/20 overflow-y-auto p-4 space-y-4 text-left">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/80">
                <span className="text-xs font-black uppercase text-amber-950 flex items-center gap-1.5">
                  <FaBookmark className="text-amber-600 text-[11px]" /> Ghim tra cứu nhanh
                </span>
                <button
                  type="button"
                  onClick={() => setPinnedFormulaOpen(false)}
                  aria-label="Đóng cột ghim công thức"
                  className="w-7 h-7 rounded-lg hover:bg-amber-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition"
                >
                  <FaTimes size={12} />
                </button>
              </div>

              <div className="rounded-xl border border-amber-200 bg-white p-3 space-y-1.5 shadow-sm">
                <h6 className="text-[11px] font-black uppercase text-amber-900 flex items-center gap-1.5">
                  <FaCalculator className="text-amber-600" /> Công thức cần nhớ
                </h6>
                <RichContent
                  as="div"
                  content={activeTopicData.quickFormulas}
                  className="text-xs text-slate-800 leading-relaxed overflow-x-auto"
                />
              </div>

              {Array.isArray(activeTopicData.examTraps) && activeTopicData.examTraps.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 space-y-1.5">
                  <h6 className="text-[11px] font-black uppercase text-rose-900 flex items-center gap-1.5">
                    <FaExclamationTriangle className="text-rose-600" /> Bẫy thi cần tránh
                  </h6>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-rose-950 leading-relaxed">
                    {activeTopicData.examTraps.map((trap, idx) => (
                      <li key={idx}>
                        <RichContent content={trap} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowChapterMasterSheet(true)}
                  className="flex-1 min-h-9 px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black transition"
                >
                  Công thức cả chương
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPinnedFormulaOpen(false);
                    setAiPanelOpen(true);
                  }}
                  className="flex-1 min-h-9 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition"
                >
                  Hỏi AI bài này
                </button>
              </div>
            </aside>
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
