import { useMemo } from "react";
import { indexQuestionGroups } from "@/lib/questionGroupUtils";
import { computeGuidedLearningPath, computeRoadmapProgress, computeTopicRepCoverage, filterQuestionsByCriteria, makeTopicReadKey } from "@/lib/learningPath";

/** Tổng hợp chương, chuyên đề và tiến độ từ ngân hàng cùng nhật ký học. */
export function useRoadmapProgress({
    rawQuestions, sourceFilter, practiceStage, questionStatsMap, subjectCurriculum, selectedChapters,
    readTopicsMap, quickChecksMap
}) {
  const sourcePool = useMemo(() => filterQuestionsByCriteria(rawQuestions, {
      selectedChapters: [],
      selectedTopics: [],
      sourceFilter,
      qTypeFilter: "all",
      difficultyFilter: "all",
      roleFilter: practiceStage === "auto" ? "all" : practiceStage,
    }), [rawQuestions, sourceFilter, practiceStage]);
  const sourceGroups = useMemo(
    () => practiceStage === "auto" ? indexQuestionGroups(sourcePool).groupsByRootId : null,
    [sourcePool, practiceStage]
  );

  const availableChapters = useMemo(() => {
    const map = new Map();
    if (practiceStage === "auto") {
      // Ở chế độ tự động, đếm số nhóm kiến thức duy nhất và số câu đại diện chưa gặp để tránh nhân đôi
      for (const group of sourceGroups.values()) {
        const anchor = group.representative || group.all[0];
        const ch = (anchor?.chapter || "").trim();
        if (!ch) continue;
        if (!map.has(ch)) {
          map.set(ch, { name: ch, total: 0, unseen: 0 });
        }
        const item = map.get(ch);
        item.total += 1;
        // Khớp logic answeredQuestionsCount & computeRoadmapProgress: chỉ tính chưa gặp khi cả nhóm đều chưa làm
        const groupHasSeen = group.all.some(
          (m) => ((questionStatsMap[m.id] || questionStatsMap[m.question])?.countMeet || 0) > 0
        );
        if (!groupHasSeen) item.unseen += 1;
      }
    } else {
      for (const q of sourcePool) {
        const ch = (q.chapter || "").trim();
        if (!ch) continue;
        if (!map.has(ch)) {
          map.set(ch, { name: ch, total: 0, unseen: 0 });
        }
        const item = map.get(ch);
        item.total += 1;
        const meet = (questionStatsMap[q.id] || questionStatsMap[q.question])?.countMeet || 0;
        if (meet === 0) item.unseen += 1;
      }
    }
    const list = Array.from(map.values());
    if (subjectCurriculum) {
      const orderMap = new Map(subjectCurriculum.map((c) => [c.chapter, c.stage]));
      return list.sort((a, b) => (orderMap.get(a.name) ?? 99) - (orderMap.get(b.name) ?? 99));
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [sourcePool, sourceGroups, practiceStage, questionStatsMap, subjectCurriculum]);

  // Danh sách chuyên đề con (topic) thuộc các chương đang chọn, sắp xếp theo mạch kế thừa
  const availableTopics = useMemo(() => {
    const pool =
      selectedChapters.length > 0
        ? rawQuestions.filter((q) => selectedChapters.includes((q.chapter || "").trim()))
        : rawQuestions;
    const map = new Map();
    for (const q of pool) {
      const tp = (q.topic || "").trim();
      const ch = (q.chapter || "").trim();
      if (!tp) continue;
      if (!map.has(tp)) {
        map.set(tp, { name: tp, chapter: ch, total: 0 });
      }
      map.get(tp).total += 1;
    }
    const list = Array.from(map.values());
    if (subjectCurriculum) {
      const orderMap = new Map();
      subjectCurriculum.forEach((st) => {
        (st.topics || []).forEach((t, idx) => {
          orderMap.set(t.topic, st.stage * 100 + (t.order ?? idx + 1));
        });
      });
      return list.sort((a, b) => (orderMap.get(a.name) ?? 9999) - (orderMap.get(b.name) ?? 9999));
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [rawQuestions, selectedChapters, subjectCurriculum]);

  const roadmapProgress = useMemo(() => {
    if (!subjectCurriculum) return null;
    return computeRoadmapProgress({
      rawQuestions,
      questionStatsMap,
      readTopicsMap,
      curriculum: subjectCurriculum,
    });
  }, [subjectCurriculum, rawQuestions, questionStatsMap, readTopicsMap]);

  const topicRepCoverageMap = useMemo(() => {
    const map = {};
    if (!subjectCurriculum || rawQuestions.length === 0) return map;
    const pool = filterQuestionsByCriteria(rawQuestions, {
      sourceFilter: sourceFilter === "tier4" ? "tier1_2" : sourceFilter,
      qTypeFilter: "all",
      difficultyFilter: "all",
    });
    for (const stage of subjectCurriculum) {
      for (const tp of stage.topics || []) {
        map[makeTopicReadKey(stage.chapter, tp.topic)] = computeTopicRepCoverage(
          pool,
          stage.chapter,
          tp.topic,
          questionStatsMap
        );
      }
    }
    return map;
  }, [subjectCurriculum, rawQuestions, sourceFilter, questionStatsMap]);

  const guidedPath = useMemo(() => {
    if (!subjectCurriculum) return null;
    return computeGuidedLearningPath({
      curriculum: subjectCurriculum,
      rawQuestions,
      questionStatsMap,
      readTopicsMap,
      quickChecksMap,
    });
  }, [subjectCurriculum, rawQuestions, questionStatsMap, readTopicsMap, quickChecksMap]);

  const unlockedTopicKeysSet = useMemo(
    () => new Set(guidedPath?.unlockedTopicKeys || []),
    [guidedPath?.unlockedTopicKeys]
  );

  const guidedTopicStatusMap = useMemo(() => {
    const map = {};
    (guidedPath?.flatTopics || []).forEach((item) => {
      map[item.readKey] = item;
    });
    return map;
  }, [guidedPath?.flatTopics]);
  return { sourcePool, sourceGroups, availableChapters, availableTopics, roadmapProgress, topicRepCoverageMap, guidedPath, unlockedTopicKeysSet, guidedTopicStatusMap };
}
