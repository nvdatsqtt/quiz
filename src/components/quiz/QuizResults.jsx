import { useMemo } from "react";
import { scoredRound } from "@/lib/quizReview";
import { buildHierarchicalBreakdown, makeTopicReadKey, resolveSessionScopeAndNextStep } from "@/lib/learningPath";
import dynamic from "next/dynamic";
const Results = dynamic(() => import("@/components/Results"), {
  loading: () => <p role="status" className="p-6 text-center">Đang mở kết quả…</p>,
});

/**
 * @param {object} props Dữ liệu phiên đã chốt và thao tác ôn tiếp.
 * @returns {JSX.Element} Kết quả loại trừ câu lặp tức thì, chỉ tổng hợp sau khi nộp.
 */
export default function QuizResults({
  questions, quizProgress, questionSm2Map, subjectCurriculum, activeSessionMeta,
  topicRepCoverageMap, correctAnswers, totalTimeSpent, ...actions
}) {
  const graded = useMemo(()=>scoredRound(questions,quizProgress),[questions,quizProgress]);
  const percentage = graded.questions.length > 0 ? Math.round((correctAnswers / graded.questions.length) * 100) : 0;
  const averageTimePerQuestion = graded.questions.length > 0 ? (totalTimeSpent / graded.questions.length).toFixed(1) : "0.0";
  const sm2SessionSummary = useMemo(() => {
    const summary = { easy: 0, good: 0, hard: 0, again: 0, total: 0 };
    Object.entries(questionSm2Map).forEach(([index,entry]) => {
      if(questions[index]?.instantRepeat) return;
      if (!entry || typeof entry.quality !== "number") return;
      summary.total += 1;
      if (entry.quality === 5) summary.easy += 1;
      else if (entry.quality === 4) summary.good += 1;
      else if (entry.quality === 3) summary.hard += 1;
      else summary.again += 1;
    });
    return summary;
  }, [questionSm2Map, questions]);

  // Tính toán phân bố độ chính xác phân cấp Chương ⊃ Chuyên đề để truyền sang Results
  const chapterBreakdown = useMemo(() => {
    return buildHierarchicalBreakdown(graded.questions, graded.answers, subjectCurriculum);
  }, [graded, subjectCurriculum]);

  // Xác định phạm vi phiên vừa làm (Ôn Chuyên đề / Ôn toàn Chương / Thi thử) và bước học lý thuyết tiếp theo
  const sessionScopeInfo = useMemo(() => {
    const first=questions[0];
    const oneTopic=activeSessionMeta.planId && first?.topic && questions.every(
      q=>q.chapter===first.chapter && q.topic===first.topic
    );
    return resolveSessionScopeAndNextStep({
      curriculum: subjectCurriculum,
      selectedChapters: oneTopic ? [first.chapter] : activeSessionMeta.selectedChapters,
      selectedTopics: oneTopic ? [first.topic] : activeSessionMeta.selectedTopics,
      studyMode: activeSessionMeta.studyMode,
      practiceMode: activeSessionMeta.practiceMode,
      questions,
    });
  }, [subjectCurriculum, activeSessionMeta, questions]);

  const activeResultTopicCoverage = useMemo(() => {
    if (sessionScopeInfo?.scope?.type !== "topic") return null;
    const key = makeTopicReadKey(sessionScopeInfo.scope.chapter, sessionScopeInfo.scope.topic);
    return topicRepCoverageMap[key] || null;
  }, [sessionScopeInfo, topicRepCoverageMap]);

  const progress=activeResultTopicCoverage?.progress;
  const continueTopic=progress && progress.correct<progress.minimum;
  return (
    <Results {...actions}
      onPracticeRemainingUnseenTopic={activeSessionMeta.planId ? null : actions.onPracticeRemainingUnseenTopic}
      recommendedStep={continueTopic ? {...sessionScopeInfo.scope,currentSubStep:"practice"} : actions.recommendedStep}
      unlockedNextTopic={!continueTopic && actions.unlockedNextTopic}
      correctAnswers={correctAnswers}
      timeSpent={totalTimeSpent}
      totalQuestions={graded.questions.length}
      percentage={percentage}
      averageTimePerQuestion={averageTimePerQuestion}
      chapterBreakdown={chapterBreakdown}
      questions={graded.questions}
      quizProgress={graded.answers}
      sessionScope={sessionScopeInfo.scope}
      nextTheoryStep={continueTopic ? null : sessionScopeInfo.nextTheoryStep}
      isCurriculumEnd={!continueTopic && sessionScopeInfo.isCurriculumEnd}
      sm2Summary={sm2SessionSummary}
      topicCoverage={activeResultTopicCoverage}
    />
  );
}
