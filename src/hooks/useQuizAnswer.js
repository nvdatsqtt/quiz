import { useCallback, useRef } from "react";
import { computeAutoExpandedOptionHints, quizAttemptIdentity, resolveQuizChoice } from "@/lib/quizChoiceIdentity";
import { reviewUpdate } from "@/lib/questionStatsUtils";
import { evaluateAutoSm2Quality } from "@/lib/spacedRepetition";
import { queueQuizStats } from "@/lib/quizOutbox";

/**
 * @param {object} context Câu hiện tại, tín hiệu học, trạng thái phiên và hàm ghi tiến độ.
 * @returns {Function} Nhận ID phương án, lưu lựa chọn khi thi hoặc chấm và đồng bộ khi luyện.
 */
export function useQuizAnswer({
    onPlanAnswer,
    questions, currentQuestionIndex, studyMode, quizProgress, isAnswered, selectedOptionId,
    timePerQuestion, totalTimeSpent, getQuestionSignals, questionStatsMap, flaggedQuestions,
    deepDiveMap, sm2TimingConfig, autoNextEnabled, setSm2Burst, computeSessionStats,
    user, decodedSubject, syncedAnswersRef, sessionHistoryIdRef, activeSessionIdRef,
    activeSessionGenerationRef, setQuestionStatsMap, setPendingClick, setFocusedOptionIndex,
    setSelectedOptionId, setQuizProgress, setIsAnswered, setExpandedOptionHints, setTotalTimeSpent,
    setQuestionSm2Map, setSessionScore, setCorrectAnswers, setWrongAnswers, setUnattemptedQuestions
}) {
  const lastPick = useRef(null);
  return useCallback((optionId) => {
    setPendingClick(null);
    setFocusedOptionIndex(null);
    const currQ = questions[currentQuestionIndex];
    const choice = resolveQuizChoice(currQ, optionId);
    if (!choice) {
      alert("Không thể xác minh phương án này với phiên bản câu hỏi. Tiến trình được giữ nguyên.");
      return;
    }
    const { isCorrect } = choice;

    // Ở chế độ Thi thử bấm giờ: cho phép chọn/đổi đáp án tự do, chưa chấm đúng/sai ngay
    if (studyMode === "exam") {
      const prevPicked = quizProgress[currentQuestionIndex]?.selectedOptionId || selectedOptionId;
      const sig = getQuestionSignals(currentQuestionIndex);
      if (prevPicked && prevPicked !== optionId) {
        sig.answerChangeCount = Number(sig.answerChangeCount || 0) + 1;
      }
      sig.thinkingSeconds = Math.max(Number(sig.thinkingSeconds || 0), Number(timePerQuestion || 0));
      setSelectedOptionId(optionId);
      setQuizProgress((prev) => ({
        ...prev,
        [currentQuestionIndex]: {
          ...choice,
          isAnswered: true,
          timeSpent: sig.thinkingSeconds,
          isSkipped: false,
        },
      }));
      return;
    }

    // Phím tắt và chạm có thể cùng tới trước khi React khóa các phương án.
    const pickKey = JSON.stringify([activeSessionIdRef.current, currentQuestionIndex, currQ.id]);
    if (isAnswered || lastPick.current === pickKey) return;
    lastPick.current = pickKey;
    setSelectedOptionId(optionId);
    setIsAnswered(true);
    // Tự động mở phần giải thích của đáp án đúng (và đáp án sai vừa chọn) mà không ảnh hưởng tín hiệu openedExplanation của Auto-SM-2.
    setExpandedOptionHints(computeAutoExpandedOptionHints(currQ, optionId));
    setTotalTimeSpent(totalTimeSpent + timePerQuestion);

    const sig = getQuestionSignals(currentQuestionIndex);
    sig.thinkingSeconds = Math.max(0, Number(timePerQuestion || 0));

    // Pha 1 Auto-SM-2: đánh giá sơ bộ ngay khi chọn đáp án
    const oldStatForEval = questionStatsMap[currQ?.id] || questionStatsMap[currQ?.question] || {};
    const recentForEval = Array.isArray(oldStatForEval.recentOutcomes) ? oldStatForEval.recentOutcomes : [];
    const autoSm2 = evaluateAutoSm2Quality({
      isCorrect,
      thinkingSeconds: sig.thinkingSeconds,
      question: currQ,
      studyMode,
      openedExplanation: sig.openedExplanation,
      openedTheory: sig.openedTheory,
      openedAiTutor: sig.openedAiTutor,
      canceledAutoNext: sig.canceledAutoNext,
      autoNextEnabled,
      answerChangeCount: sig.answerChangeCount,
      flagged: Boolean(flaggedQuestions[currentQuestionIndex]),
      markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[currQ?.id]),
      wasRegressed: !isCorrect && recentForEval[recentForEval.length - 1] === "C",
      timingConfig: sm2TimingConfig,
    });
    setQuestionSm2Map((prev) => ({
      ...prev,
      [currentQuestionIndex]: {
        ...autoSm2,
        autoQuality: autoSm2.quality,
        isManualOverride: false,
        syncedQuality: autoSm2.quality,
      },
    }));

    const isAlreadyAnswered = quizProgress[currentQuestionIndex]?.isAnswered;
    const newProgress = { ...quizProgress };
    newProgress[currentQuestionIndex] = {
      ...choice,
      isAnswered: true,
      timeSpent: sig.thinkingSeconds,
      isSkipped: false
    };
    setQuizProgress(newProgress);

    const stats = computeSessionStats(newProgress);
    if (stats.invalid.length) {
      alert("Không thể xác minh một số phương án trong phiên. Đã giữ tiến trình, chưa đồng bộ điểm.");
      return;
    }
    if (!isAlreadyAnswered) {
      setSm2Burst({ ...autoSm2, advance: isCorrect && autoNextEnabled });
    }
    setSessionScore(stats.score);
    setCorrectAnswers(stats.correct);
    setWrongAnswers(stats.wrong);
    setUnattemptedQuestions(stats.unattempted);

    // Đồng bộ tức thì câu vừa trả lời trong chế độ ôn tập để không mất dữ liệu nếu người dùng thoát giữa chừng
    if (!isAlreadyAnswered && user?.username && currQ?.id && !syncedAnswersRef.current.has(currentQuestionIndex)) {
      if (!sessionHistoryIdRef.current) {
        sessionHistoryIdRef.current = Date.now().toString();
      }
      const historyRef = `history:${sessionHistoryIdRef.current}`;
      const answeredAt = new Date().toISOString();
      queueQuizStats({
          answeredAt,
          username: user.username,
          subject: decodedSubject,
          sourceMode: studyMode || "practice",
          sourceRef: historyRef,
          sessionId: activeSessionIdRef.current,
          sessionGeneration:activeSessionGenerationRef.current,
          stats: [
            {
              id: currQ.id,
              question_text: currQ.question,
              isAnswered: true,
              isEncountered: true,
              isCorrect,
              ...quizAttemptIdentity(currQ, optionId),
              assisted: Boolean(sig.openedTheory || sig.openedAiTutor),
              instantRepeat: Boolean(currQ.instantRepeat),
              attemptIndex: currentQuestionIndex,
              quality: autoSm2.quality,
              thinkingSeconds: sig.thinkingSeconds,
            },
          ],
        }).then(saved => {
        if (saved && historyRef === `history:${sessionHistoryIdRef.current}`) {
          syncedAnswersRef.current.add(currentQuestionIndex);
        }
      });

      if (currQ.instantRepeat) return;
      onPlanAnswer?.(historyRef, currentQuestionIndex, Date.parse(answeredAt));
      setQuestionStatsMap((prev) => {
        const old = prev[currQ.id] || prev[currQ.question] || {
          countMeet: 0,
          countCorrect: 0,
          appears_count: 0,
          wrong_count: 0,
        };
        const nextMeet = Number(old.countMeet || 0) + 1;
        const nextNet = Number(old.countCorrect || 0) + (isCorrect ? 1 : -1);
        const sm2Updated = reviewUpdate(old, {
          id: `${historyRef}:${currentQuestionIndex}:${currQ.id}`, now: answeredAt,
          isCorrect,
          quality: autoSm2.quality,
        });
        const payload = {
          ...old,
          ...sm2Updated,
          countMeet: nextMeet,
          appears_count: nextMeet,
          countCorrect: nextNet,
          recentOutcomes: [...(old.recentOutcomes || []), isCorrect ? "C" : "W"].slice(-15),
          wrong_count: nextNet < 0 ? -nextNet : 0,
          correctAttempts:
            old.correctAttempts !== undefined
              ? Number(old.correctAttempts) + (isCorrect ? 1 : 0)
              : undefined,
          wrongAttempts:
            old.wrongAttempts !== undefined
              ? Number(old.wrongAttempts) + (isCorrect ? 0 : 1)
              : undefined,
        };
        return {
          ...prev,
          [currQ.id]: payload,
          ...(currQ.question ? { [currQ.question]: payload } : {}),
        };
      });
    }

  }, [
    onPlanAnswer,
    questions, currentQuestionIndex, studyMode, quizProgress, isAnswered, selectedOptionId,
    timePerQuestion, totalTimeSpent, getQuestionSignals, questionStatsMap, flaggedQuestions,
    deepDiveMap, sm2TimingConfig, autoNextEnabled, setSm2Burst, computeSessionStats,
    user, decodedSubject, syncedAnswersRef, sessionHistoryIdRef, activeSessionIdRef,
    activeSessionGenerationRef, setQuestionStatsMap, setPendingClick, setFocusedOptionIndex,
    setSelectedOptionId, setQuizProgress, setIsAnswered, setExpandedOptionHints, setTotalTimeSpent,
    setQuestionSm2Map, setSessionScore, setCorrectAnswers, setWrongAnswers, setUnattemptedQuestions
  ]);
}
