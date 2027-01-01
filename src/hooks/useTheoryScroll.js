import { useEffect } from "react";

/** Theo dõi vị trí đọc và cuộn tới phần liên kết khi mở chuyên đề. */
export function useTheoryScroll({
    isOpen, highlightedAnchor, mainScrollRef, activeStageNum, activeTopicName, setIsEditingTheory,
    setSaveNotice, setSaveError, setReadScrollPct, setActiveSectionId, showChapterMasterSheet
}) {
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
  }, [isOpen, highlightedAnchor, activeStageNum, activeTopicName, mainScrollRef]);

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
  }, [activeStageNum, activeTopicName, showChapterMasterSheet, mainScrollRef, setActiveSectionId, setIsEditingTheory, setReadScrollPct, setSaveError, setSaveNotice]);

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
  return { handleMainScroll, scrollToSection };
}
