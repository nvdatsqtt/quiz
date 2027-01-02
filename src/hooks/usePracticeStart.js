import { useCallback } from "react";
import { topicRound, buildBalancedExamQuestions, buildStudySessionQuestions, computeTopicRepCoverage, filterQuestionsByCriteria, resolveQuickStartCumulativeReview, resolveTopicPracticeTargetCount } from "@/lib/learningPath";

/** Chọn câu theo cấu hình hoặc mục tiêu ôn nhanh và khởi tạo phiên. */
export function usePracticeStart({
    filteredQuestions, studyMode, subjectCurriculum, practiceMode, selectedTopics, sourceFilter,
    qTypeFilter, difficultyFilter, practiceStage, selectedChapters, selectedQuestionCount,
    questionStatsMap, rawQuestions, orderMode, cumulativeReview, deepDiveMap, startConfiguredSession,
    setStudyMode, setPracticeMode, activeSessionMeta, setSelectedChapters, setSelectedTopics,
    setOrderMode, setSourceFilter, topicPracticeSizePref, setSelectedQuestionCount
}) {
  const handleStartQuiz = () => {
    if (filteredQuestions.length === 0) {
      alert("Không có câu hỏi nào khớp với bộ lọc hiện tại.");
      return;
    }

    if(studyMode==="practice" && practiceMode==="normal" && practiceStage==="auto" && selectedTopics.length===1){
      const items=topicRound(filteredQuestions,questionStatsMap,{size:selectedQuestionCount});
      if(!items.length) return alert("Không còn câu phù hợp trong chuyên đề này.");
      setSelectedQuestionCount(items.length);
      startConfiguredSession(items,{studyMode,practiceMode,selectedChapters,selectedTopics});
      return;
    }

    const useBalancedExam =
      studyMode === "exam" &&
      Boolean(subjectCurriculum) &&
      practiceMode === "normal" &&
      selectedTopics.length === 0 &&
      sourceFilter !== "tier4" &&
      qTypeFilter === "all" &&
      difficultyFilter === "all";

    const examRoleFilter =
      practiceStage === "representative" || practiceStage === "variant" ? practiceStage : "all";

    const selectedQuestions = useBalancedExam
      ? buildBalancedExamQuestions({
          rawQuestions: filteredQuestions,
          curriculum: subjectCurriculum,
          selectedChapters,
          questionCount: selectedQuestionCount,
          questionStatsMap,
          roleFilter: examRoleFilter,
        })
      : buildStudySessionQuestions({
          filteredPool: filteredQuestions,
          allQuestions: rawQuestions,
          selectedChapters,
          selectedTopics,
          practiceMode,
          orderMode: studyMode === "exam" ? "random" : orderMode,
          cumulativeReview: studyMode === "exam" ? false : cumulativeReview,
          selectedQuestionCount,
          questionStatsMap,
          deepDiveMap,
          curriculum: subjectCurriculum,
          groupRandomVariant: practiceStage === "auto" && practiceMode === "normal",
          unseenRepresentativeOnly: practiceStage !== "variant",
        });

    startConfiguredSession(selectedQuestions, {
      studyMode,
      practiceMode,
      selectedChapters,
      selectedTopics,
    });
  };

  // Bắt đầu ngay một phiên học theo bộ lọc truyền vào (1-Click từ Lý thuyết / Lộ trình) hoặc danh sách câu chỉ định
  const handleQuickStartQuiz = useCallback(
    (overrides = {}) => {
      if (Array.isArray(overrides.customQuestions) && overrides.customQuestions.length > 0) {
        const nextStudyMode = overrides.studyMode || "practice";
        const nextPracticeMode = overrides.practiceMode || "wrong";
        setStudyMode(nextStudyMode);
        setPracticeMode(nextPracticeMode);
        // Giữ nguyên ngữ cảnh Chương/Chuyên đề của phiên trước khi ôn lại các câu sai trong lượt đó
        startConfiguredSession(overrides.customQuestions, {
          studyMode: nextStudyMode,
          practiceMode: nextPracticeMode,
          selectedChapters: activeSessionMeta.selectedChapters,
          selectedTopics: activeSessionMeta.selectedTopics,
        });
        return;
      }

      const nextChapters = Array.isArray(overrides.chapters) ? overrides.chapters : selectedChapters;
      const nextTopics = Array.isArray(overrides.topics) ? overrides.topics : selectedTopics;
      const nextPracticeMode = overrides.practiceMode || "normal";
      const nextStudyMode = overrides.studyMode || "practice";
      const nextOrderMode = overrides.orderMode || "progressive";
      const nextSourceFilter =
        overrides.sourceFilter || (sourceFilter === "tier4" ? "tier1_2" : sourceFilter);

      setSelectedChapters(nextChapters);
      setSelectedTopics(nextTopics);
      setPracticeMode(nextPracticeMode);
      setStudyMode(nextStudyMode);
      setOrderMode(nextOrderMode);
      setSourceFilter(nextSourceFilter);

      let pool = filterQuestionsByCriteria(rawQuestions, {
        selectedChapters: nextChapters,
        selectedTopics: nextTopics,
        sourceFilter: nextSourceFilter,
        qTypeFilter: "all",
        difficultyFilter: "all",
      });
      // Fallback sang toàn bộ lớp học liệu nếu chuyên đề không có câu ở lớp đang chọn
      if (pool.length === 0) {
        pool = filterQuestionsByCriteria(rawQuestions, {
          selectedChapters: nextChapters,
          selectedTopics: nextTopics,
          sourceFilter: "all",
          qTypeFilter: "all",
          difficultyFilter: "all",
        });
        setSourceFilter("all");
      }

      if(nextTopics.length===1 && nextStudyMode==="practice" && nextPracticeMode==="normal"){
        const scope=filterQuestionsByCriteria(rawQuestions,{
          selectedChapters:nextChapters,selectedTopics:nextTopics,sourceFilter:"all",
          qTypeFilter:"all",difficultyFilter:"all",
        });
        const items=topicRound(scope,questionStatsMap,{
          size:overrides.questionCount??overrides.topicSizePref??topicPracticeSizePref,
          unseenOnly:Boolean(overrides.preferUnseenGroups),
        });
        if(!items.length) return alert("Không còn câu phù hợp trong chuyên đề này.");
        setSelectedQuestionCount(items.length);
        startConfiguredSession(items,{studyMode:nextStudyMode,practiceMode:nextPracticeMode,
          selectedChapters:nextChapters,selectedTopics:nextTopics,isGuidedSession:Boolean(overrides.isGuidedSession)});
        return;
      }

      // Tính số câu mục tiêu thông minh theo Phương án A khi luyện tập trung chuyên đề
      let targetCount;
      let preferUnseenGroups = Boolean(overrides.preferUnseenGroups);
      if (typeof overrides.questionCount === "number" && overrides.questionCount > 0) {
        targetCount = Math.min(overrides.questionCount, pool.length);
      } else if (nextTopics.length > 0) {
        const cov = computeTopicRepCoverage(
          pool,
          nextChapters.length === 1 ? nextChapters[0] : "",
          nextTopics.length === 1 ? nextTopics[0] : "",
          questionStatsMap
        );
        targetCount = resolveTopicPracticeTargetCount({
          totalReps: cov.totalReps,
          unseenReps: cov.unseenReps,
          poolLength: pool.length,
          sizePref: overrides.topicSizePref ?? topicPracticeSizePref,
        });
        preferUnseenGroups = true;
      } else {
        targetCount = Math.min(20, pool.length);
      }
      setSelectedQuestionCount(targetCount);

      const selectedQuestions = buildStudySessionQuestions({
        filteredPool: pool,
        allQuestions: rawQuestions,
        selectedChapters: nextChapters,
        selectedTopics: nextTopics,
        practiceMode: nextPracticeMode,
        orderMode: nextStudyMode === "exam" ? "random" : nextOrderMode,
        cumulativeReview: resolveQuickStartCumulativeReview({
          studyMode: nextStudyMode,
          isGuidedSession: overrides.isGuidedSession,
          selectedTopics: nextTopics,
          cumulativeReview,
          explicitCumulativeReview: overrides.cumulativeReview,
        }),
        selectedQuestionCount: targetCount,
        questionStatsMap,
        deepDiveMap,
        curriculum: subjectCurriculum,
        groupRandomVariant: practiceStage === "auto" && nextPracticeMode === "normal",
        unseenRepresentativeOnly: practiceStage !== "variant",
        preferUnseenGroups,
      });

      startConfiguredSession(selectedQuestions, {
        studyMode: nextStudyMode,
        practiceMode: nextPracticeMode,
        selectedChapters: nextChapters,
        selectedTopics: nextTopics,
        isGuidedSession: Boolean(overrides.isGuidedSession),
      });
    },
    [
      activeSessionMeta.selectedChapters,
      activeSessionMeta.selectedTopics,
      selectedChapters,
      selectedTopics,
      sourceFilter,
      rawQuestions,
      cumulativeReview,
      questionStatsMap,
      topicPracticeSizePref,
      deepDiveMap,
      subjectCurriculum,
      practiceStage,
      startConfiguredSession, setSelectedChapters, setSelectedTopics, setPracticeMode, setStudyMode, setOrderMode, setSourceFilter, setSelectedQuestionCount]
  );
  return { handleStartQuiz, handleQuickStartQuiz };
}
