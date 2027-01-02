import { useMemo } from "react";
import { indexQuestionGroups, isVariantQuestion } from "@/lib/questionGroupUtils";
import { rankDueQuestions } from "@/lib/spacedRepetition";
import { filterQuestionsByCriteria } from "@/lib/learningPath";
import { needsReview } from "@/lib/learningMastery";

function hasAnswer(stat) {
  return stat?.answered ?? Boolean(stat?.recentOutcomes?.length || stat?.countMeet);
}

/** Lọc câu theo tiêu chí luyện tập, trả về nhóm câu theo trạng thái. */
export function usePracticePool({
    rawQuestions, sourcePool, sourceGroups, selectedChapters, selectedTopics, qTypeFilter, difficultyFilter,
    practiceStage, questionStatsMap, deepDiveMap
}) {
  const availableSourceTiers = useMemo(() => {
    const set = new Set();
    rawQuestions.forEach((q) => {
      if (q.source_tier) set.add(q.source_tier);
    });
    return Array.from(set);
  }, [rawQuestions]);

  const availableQTypes = useMemo(() => {
    const set = new Set();
    rawQuestions.forEach((q) => {
      if (q.q_type) set.add(q.q_type);
    });
    return Array.from(set);
  }, [rawQuestions]);

  // Đếm nhanh số lượng câu đại diện (Giai đoạn 1) và biến thể (Giai đoạn 2) hiện có trong kho
  const roleCounts = useMemo(() => {
    let rep = 0;
    let variant = 0;
    for (const q of rawQuestions) {
      if ((q.question_role || "representative").toLowerCase() === "variant") variant += 1;
      else rep += 1;
    }
    return { rep, variant, all: rawQuestions.length };
  }, [rawQuestions]);

  // Lọc câu hỏi theo Giai đoạn (Tự động / Đại diện / Biến thể / Gộp), Chương, Chuyên đề con, Tầng nguồn, Dạng câu hỏi và Độ khó
  const filteredQuestions = useMemo(() => {
    if (!selectedChapters.length && !selectedTopics.length && qTypeFilter === "all" && difficultyFilter === "all") {
      return sourcePool;
    }
    return filterQuestionsByCriteria(sourcePool, {
      selectedChapters,
      selectedTopics,
      qTypeFilter,
      difficultyFilter,
    });
  }, [sourcePool, selectedChapters, selectedTopics, qTypeFilter, difficultyFilter]);

  // Đếm số nhóm kiến thức duy nhất khi ở chế độ Tự động để thanh Độ phủ và slider không bị phình bởi biến thể
  const filteredGroupsMap = useMemo(() => {
    if (practiceStage !== "auto") return null;
    if (filteredQuestions === sourcePool && sourceGroups) return sourceGroups;
    return indexQuestionGroups(filteredQuestions).groupsByRootId;
  }, [filteredQuestions, sourcePool, sourceGroups, practiceStage]);

  const wrongQuestionsList = useMemo(() => {
    return filteredQuestions.filter(q => needsReview(questionStatsMap[q.id] || questionStatsMap[q.question]));
  }, [filteredQuestions, questionStatsMap]);

  const unseenQuestionsList = useMemo(() => {
    return filteredQuestions.filter((q) => {
      // Chế độ "Chưa gặp" chỉ lấy câu đại diện trừ khi người học chủ động lọc riêng biến thể
      if (practiceStage !== "variant" && isVariantQuestion(q)) return false;
      return !hasAnswer(questionStatsMap[q.id] || questionStatsMap[q.question]);
    });
  }, [filteredQuestions, questionStatsMap, practiceStage]);

  const answeredQuestionsCount = useMemo(() => {
    if (practiceStage === "auto") {
      let seenGroups = 0;
      for (const group of filteredGroupsMap.values()) {
        const hasSeen = group.all.some(
          (m) => hasAnswer(questionStatsMap[m.id] || questionStatsMap[m.question])
        );
        if (hasSeen) seenGroups += 1;
      }
      return seenGroups;
    }
    return filteredQuestions.filter((q) => {
      return hasAnswer(questionStatsMap[q.id] || questionStatsMap[q.question]);
    }).length;
  }, [filteredQuestions, filteredGroupsMap, questionStatsMap, practiceStage]);

  const totalFilterUnitsCount = useMemo(() => {
    return practiceStage === "auto" ? filteredGroupsMap.size : filteredQuestions.length;
  }, [practiceStage, filteredGroupsMap, filteredQuestions.length]);

  const deepDiveQuestionsList = useMemo(() => {
    return filteredQuestions.filter((q) => Boolean(deepDiveMap[q.id]));
  }, [filteredQuestions, deepDiveMap]);

  // Danh sách câu hỏi đến hạn ôn tập theo thuật toán lặp lại ngắt quãng SM-2
  const dueTodayQuestionsList = useMemo(() => {
    return rankDueQuestions(filteredQuestions, questionStatsMap);
  }, [filteredQuestions, questionStatsMap]);
  return { availableSourceTiers, availableQTypes, roleCounts, filteredQuestions, wrongQuestionsList, unseenQuestionsList, answeredQuestionsCount, totalFilterUnitsCount, deepDiveQuestionsList, dueTodayQuestionsList };
}
