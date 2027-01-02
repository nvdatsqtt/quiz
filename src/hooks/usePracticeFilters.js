import { useEffect, useMemo } from "react";

/**
 * @param {object} filters Trạng thái chọn bài và danh sách đã lọc theo từng chế độ.
 * @returns {object} Giới hạn số câu và thao tác đổi phạm vi khi cấu hình bài.
 */
export function usePracticeFilters({
    practiceMode, isConfigured, wrongQuestionsList, unseenQuestionsList, deepDiveQuestionsList,
    dueTodayQuestionsList, totalFilterUnitsCount, setPracticeMode, setSelectedQuestionCount,
    setSelectedChapters, setSelectedTopics
}) {
  const currentMaxSelectCount = useMemo(() => {
    if (practiceMode === "wrong") return wrongQuestionsList.length;
    if (practiceMode === "unseen") return unseenQuestionsList.length;
    if (practiceMode === "deep_dive") return deepDiveQuestionsList.length;
    if (practiceMode === "due_today") return dueTodayQuestionsList.length;
    return totalFilterUnitsCount;
  }, [practiceMode, wrongQuestionsList.length, unseenQuestionsList.length, deepDiveQuestionsList.length, dueTodayQuestionsList.length, totalFilterUnitsCount]);

  // Tự động đồng bộ lại giới hạn slider khi người dùng thay đổi bộ lọc Chương/Nguồn/Chế độ
  useEffect(() => {
    if (isConfigured) return;
    if (currentMaxSelectCount === 0) {
      setSelectedQuestionCount(0);
      return;
    }
    const minCount = Math.min(5, currentMaxSelectCount);
    setSelectedQuestionCount((prev) => {
      if (prev === 0) return Math.min(20, currentMaxSelectCount);
      if (prev > currentMaxSelectCount) return currentMaxSelectCount;
      if (prev < minCount) return minCount;
      return prev;
    });
  }, [currentMaxSelectCount, isConfigured, setSelectedQuestionCount]);

  const handleToggleChapter = (chapterName) => {
    setSelectedTopics([]);
    setSelectedChapters((prev) =>
      prev.includes(chapterName)
        ? prev.filter((c) => c !== chapterName)
        : [...prev, chapterName]
    );
  };

  const handleToggleTopic = (topicName) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName)
        ? prev.filter((t) => t !== topicName)
        : [...prev, topicName]
    );
  };

  // Hàm chuyển đổi chế độ làm bài và điều chỉnh slider tương ứng cho đủ cả 5 chế độ
  const handleModeChange = (mode) => {
    setPracticeMode(mode);
    const poolCount =
      mode === "wrong"
        ? wrongQuestionsList.length
        : mode === "unseen"
        ? unseenQuestionsList.length
        : mode === "deep_dive"
        ? deepDiveQuestionsList.length
        : mode === "due_today"
        ? dueTodayQuestionsList.length
        : totalFilterUnitsCount;

    if (mode === "wrong" || mode === "deep_dive") {
      setSelectedQuestionCount(poolCount > 10 ? 10 : poolCount >= 5 ? 5 : poolCount);
    } else {
      setSelectedQuestionCount(poolCount > 20 ? 20 : poolCount);
    }
  };

  return { currentMaxSelectCount, handleToggleChapter, handleToggleTopic, handleModeChange };
}
