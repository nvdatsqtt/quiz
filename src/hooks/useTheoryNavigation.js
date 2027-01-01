import { useEffect, useMemo } from "react";
import { makeTopicReadKey } from "../lib/learningPath.js";

/** Xác định chuyên đề, quyền điều hướng và phím tắt từ giáo trình và tiến độ. */
export function useTheoryNavigation({
    curriculum, activeStageNum, roadmapProgress, readTopicsMap, searchQuery, activeTopicName,
    guidedMode, inQuizQuickLookup, unlockedTopicKeys, isOpen, onClose, setActiveStageNum,
    setActiveTopicName, setShowChapterMasterSheet
}) {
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
  }, [isOpen, onClose, prevStep, nextStep, canGoPrev, canGoNext, setActiveStageNum, setActiveTopicName, setShowChapterMasterSheet]);

  return { activeStage, stageProgressMap, theoryStats, filteredTopics, activeTopicData, prevStep, nextStep, isGuidedLocked, isStepUnlocked, canGoPrev, canGoNext };
}
