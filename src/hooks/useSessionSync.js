import { useEffect, useRef } from "react";
import { createQuizSessionSnapshot, singleQuizSessionKey } from "@/lib/quizSessionStorage";

/**
 * Đồng bộ trực tiếp ảnh chụp tiến trình duy nhất (Single Active Session) lên máy chủ.
 * Không lưu bản sao cạnh tranh ở localStorage; khi bị thay thế bởi tab/thiết bị mới,
 * kích hoạt ngay callback onSessionSuperseded để dừng tiến trình cũ.
 */
export function useSessionSync({
  sessionHydratedRef,
  sessionSuperseded,
  isConfigured,
  showResults,
  questions,
  user,
  activeSessionKeyRef,
  decodedSubject,
  studyMode,
  practiceMode,
  activeSessionIdRef,
  activeSessionVersionRef,
  activeSessionTokenRef,
  activeSessionGenerationRef,
  activeSessionOwnedSnapshotRef,
  activeSessionMeta,
  questionSm2Map,
  sessionHistoryIdRef,
  selectedQuestionCount,
  selectedChapters,
  selectedTopics,
  sourceFilter,
  qTypeFilter,
  difficultyFilter,
  orderMode,
  cumulativeReview,
  autoNextEnabled,
  currentQuestionIndex,
  selectedOptionId,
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
  sessionWriter,
  onSessionConflict,
  onSessionSuperseded,
}) {
  const previous = useRef({});

  useEffect(() => {
    const flush = () => {
      if (!sessionSuperseded) sessionWriter.flush();
    };
    const hide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hide);
      flush();
    };
  }, [sessionWriter, sessionSuperseded]);

  useEffect(() => {
    if (
      sessionSuperseded ||
      !sessionHydratedRef.current ||
      !isConfigured ||
      showResults ||
      questions.length === 0 ||
      !user?.username
    ) {
      return;
    }

    const activeToken = activeSessionTokenRef?.current || "";
    const sessionId = activeSessionIdRef.current || "";
    if (!activeToken || !sessionId) return;

    const key = singleQuizSessionKey({ username: user.username, subject: decodedSubject });
    activeSessionKeyRef.current = key;

    const old = previous.current;
    const sameLocal =
      old.key === key && old.sessionId === sessionId && old.token === activeToken;
    const stamp = Math.max(Date.now(), sameLocal ? old.updatedAt + 1 : 0);

    const snapshot = createQuizSessionSnapshot(
      {
        sessionId,
        sessionVersion: activeSessionVersionRef.current,
        sessionGeneration: activeSessionGenerationRef.current,
        activeToken,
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
        selectedOptionId,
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
      },
      stamp
    );

    if (!snapshot) return;

    activeSessionOwnedSnapshotRef.current = snapshot;
    const priority =
      !sameLocal ||
      old.index !== currentQuestionIndex ||
      old.progress !== quizProgress ||
      old.rating !== questionSm2Map ||
      old.flags !== flaggedQuestions;

    previous.current = {
      key,
      sessionId,
      token: activeToken,
      updatedAt: stamp,
      index: currentQuestionIndex,
      progress: quizProgress,
      rating: questionSm2Map,
      flags: flaggedQuestions,
    };

    sessionWriter.schedule(
      {
        username: user.username,
        subject: decodedSubject,
        session: snapshot,
        activeToken,
        mode: "sync",
        onResult: ({ status, sessionVersion, reason }) => {
          // Bỏ qua phản hồi đến trễ của phiên đã đóng hoặc đã chuyển token mới.
          if (
            activeSessionIdRef.current !== sessionId ||
            activeSessionTokenRef.current !== activeToken
          ) {
            return;
          }
          if (status === "saved") {
            if (Number.isSafeInteger(sessionVersion)) {
              activeSessionVersionRef.current = sessionVersion;
            }
            if (previous.current.updatedAt === stamp) {
              onSessionConflict?.("");
            }
            return;
          }
          if (status === "superseded" || status === "completed") {
            onSessionSuperseded?.(
              reason ||
                "Tiến trình làm bài này đã bị dừng vì bạn đã mở phiên mới ở tab hoặc thiết bị khác."
            );
            return;
          }
          if (previous.current.updatedAt === stamp) {
            onSessionConflict?.(
              status === "unavailable"
                ? "Mất kết nối tạm thời. Trạng thái vẫn được giữ trên màn hình để đồng bộ lại."
                : reason || "Chưa đồng bộ được tiến trình lên máy chủ."
            );
          }
        },
      },
      priority
    );
  }, [
    sessionSuperseded,
    sessionHydratedRef,
    activeSessionKeyRef,
    activeSessionIdRef,
    activeSessionVersionRef,
    activeSessionTokenRef,
    activeSessionGenerationRef,
    activeSessionOwnedSnapshotRef,
    sessionHistoryIdRef,
    sessionWriter,
    onSessionConflict,
    onSessionSuperseded,
    activeSessionMeta.planId,
    questionSm2Map,
    isConfigured,
    showResults,
    questions,
    user?.username,
    decodedSubject,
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
    currentQuestionIndex,
    selectedOptionId,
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
  ]);
}
