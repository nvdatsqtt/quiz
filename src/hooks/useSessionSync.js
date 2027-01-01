import { useEffect, useRef } from "react";
import { createQuizSessionSnapshot, quizSessionStorageKey, saveQuizSession } from "@/lib/quizSessionStorage";

/** Đồng bộ ảnh chụp phiên khi tiến độ thay đổi. Hủy bộ hẹn khi rời phiên. */
export function useSessionSync({
    sessionHydratedRef, isConfigured, showResults, questions, user, activeSessionKeyRef,
    decodedSubject, studyMode, practiceMode, activeSessionIdRef, activeSessionMeta,
    questionSm2Map, sessionHistoryIdRef, selectedQuestionCount, selectedChapters, selectedTopics,
    sourceFilter, qTypeFilter, difficultyFilter, orderMode, cumulativeReview, autoNextEnabled,
    currentQuestionIndex, selectedOption, isAnswered, quizProgress, flaggedQuestions,
    flashcardRevealed, points, correctAnswers, wrongAnswers, unattemptedQuestions, totalTimeSpent,
    timePerQuestion, examTotalDuration, examTimeLeft, sessionWriter
}) {
  const previous=useRef({});
  useEffect(()=>{
    const flush=()=>sessionWriter.flush();
    const hide=()=>{if(document.visibilityState==="hidden")flush()};
    window.addEventListener("pagehide",flush);
    document.addEventListener("visibilitychange",hide);
    return ()=>{
      window.removeEventListener("pagehide",flush);
      document.removeEventListener("visibilitychange",hide);
      flush();
    };
  },[sessionWriter]);

  useEffect(() => {
    if (!sessionHydratedRef.current || !isConfigured || showResults || questions.length === 0 || !user?.username) return;
    const key = activeSessionKeyRef.current || quizSessionStorageKey({
      username: user.username,
      subject: decodedSubject,
      studyMode,
      practiceMode,
    });
    activeSessionKeyRef.current = key;
    if (!activeSessionIdRef.current) activeSessionIdRef.current = `${Date.now()}`;
    const snapshot = createQuizSessionSnapshot({
      sessionId: activeSessionIdRef.current,
      planId: activeSessionMeta.planId,
      ratingMap: questionSm2Map,
      historyId: sessionHistoryIdRef.current,
      username: user.username,
      subject: decodedSubject,
      studyMode,
      practiceMode,
      selectedQuestionCount,
      selectedChapters,
      selectedTopics,
      sourceFilter,
      qTypeFilter,
      difficultyFilter,
      orderMode,
      cumulativeReview,
      autoNextEnabled,
      questions,
      currentQuestionIndex,
      selectedOption,
      isAnswered,
      quizProgress,
      flaggedQuestions,
      flashcardRevealed,
      points,
      correctAnswers,
      wrongAnswers,
      unattemptedQuestions,
      totalTimeSpent,
      timePerQuestion,
      examTotalDuration,
      examTimeLeft,
    });
    if (snapshot) {
      saveQuizSession(window.localStorage, key, snapshot);
      const old=previous.current;
      const priority=old.key!==key || old.index!==currentQuestionIndex || old.progress!==quizProgress ||
        old.rating!==questionSm2Map || old.flags!==flaggedQuestions;
      previous.current={key,index:currentQuestionIndex,progress:quizProgress,rating:questionSm2Map,flags:flaggedQuestions};
      sessionWriter.schedule({key,username:user.username,subject:decodedSubject,session:snapshot},priority);
    }
  }, [
    sessionHydratedRef, activeSessionKeyRef, activeSessionIdRef, sessionHistoryIdRef, sessionWriter,
    activeSessionMeta.planId, questionSm2Map, isConfigured, showResults, questions, user?.username, decodedSubject, studyMode,
    practiceMode, selectedQuestionCount, selectedChapters, selectedTopics, sourceFilter, qTypeFilter,
    difficultyFilter, orderMode, cumulativeReview, autoNextEnabled, currentQuestionIndex, selectedOption, isAnswered, quizProgress,
    flaggedQuestions, flashcardRevealed, points, correctAnswers, wrongAnswers,
    unattemptedQuestions, totalTimeSpent, timePerQuestion, examTotalDuration, examTimeLeft,
  ]);
}
