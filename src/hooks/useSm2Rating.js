import { useEffect, useCallback } from "react";
import { computeSm2Update, evaluateAutoSm2Quality, SM2_RATING_META } from "@/lib/spacedRepetition";
import { applyAdaptiveSm2Feedback } from "@/lib/sm2AdaptiveTiming";
import { queueQuizStats } from "@/lib/quizOutbox";
import { resolveQuizProgressCorrectness } from "@/lib/quizChoiceIdentity";

/** Xử lý đánh giá tự động và thủ công theo chỉ số câu. Trả về các thao tác chốt và sửa mức nhớ. */
export function useSm2Rating({
    questions, questionSm2MapRef, quizProgress, currentQuestionIndex, getQuestionSignals,
    timePerQuestion, questionStatsMap, studyMode, autoNextEnabled, flaggedQuestions,
    deepDiveMap, sm2TimingConfig, setQuestionSm2Map, showSm2TimingModal, isConfigured,
    showResults, isAnswered, user, decodedSubject, sessionHistoryIdRef, activeSessionIdRef, activeSessionGenerationRef, setQuestionStatsMap,
    setSm2Burst, cancelAutoNext, calibratedQuestionsRef, sm2TimingConfigRef, updateSm2TimingConfig,
    isSubmittingQuizRef, hasSubmittedSessionRef, setAutoNextCountdown, autoNextTimerRef,
    handleNextRef
}) {
  const recomputeAutoSm2ForIndex = useCallback(
    (idx, overrideIsCorrect = null, overrideThinkingSeconds = null) => {
      const currQ = questions[idx];
      if (!currQ) return null;
      const existing = questionSm2MapRef.current[idx];
      if (existing?.isManualOverride) return existing;

      const prog = quizProgress[idx];
      const resolvedCorrect =
        overrideIsCorrect !== null
          ? overrideIsCorrect
          : resolveQuizProgressCorrectness(currQ, prog);
      if (resolvedCorrect === null) return null;

      const sig = getQuestionSignals(idx);
      const seconds =
        overrideThinkingSeconds !== null
          ? overrideThinkingSeconds
          : Number(sig.thinkingSeconds || prog?.timeSpent || timePerQuestion || 0);
      const oldStat = questionStatsMap[currQ.id] || questionStatsMap[currQ.question] || {};
      const recent = Array.isArray(oldStat.recentOutcomes) ? oldStat.recentOutcomes : [];
      const wasRegressed = !resolvedCorrect && recent[recent.length - 1] === "C";

      const evalResult = evaluateAutoSm2Quality({
        isCorrect: resolvedCorrect,
        thinkingSeconds: seconds,
        question: currQ,
        studyMode,
        openedExplanation: sig.openedExplanation,
        openedTheory: sig.openedTheory,
        openedAiTutor: sig.openedAiTutor,
        canceledAutoNext: sig.canceledAutoNext,
        autoNextEnabled,
        answerChangeCount: sig.answerChangeCount,
        flagged: Boolean(flaggedQuestions[idx]),
        markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[currQ.id]),
        wasRegressed,
        timingConfig: sm2TimingConfig,
      });

      const entry = {
        ...evalResult,
        autoQuality: evalResult.quality,
        isManualOverride: false,
        syncedQuality: existing?.syncedQuality ?? null,
      };
      setQuestionSm2Map((prev) => ({ ...prev, [idx]: entry }));
      return entry;
    },
    [
      questionSm2MapRef, setQuestionSm2Map, questions,
      quizProgress,
      getQuestionSignals,
      timePerQuestion,
      questionStatsMap,
      studyMode,
      autoNextEnabled,
      flaggedQuestions,
      deepDiveMap,
      sm2TimingConfig,
    ]
  );

  // Cập nhật ngay mức Auto-SM-2 của câu đang mở khi người dùng điều chỉnh hệ số thời gian
  useEffect(() => {
    if (!showSm2TimingModal || !isConfigured || showResults || studyMode !== "practice" || !isAnswered) {
      return;
    }
    const existing = questionSm2MapRef.current[currentQuestionIndex];
    if (existing?.isManualOverride) return;
    recomputeAutoSm2ForIndex(currentQuestionIndex);
  }, [questionSm2MapRef, sm2TimingConfig, showSm2TimingModal, isConfigured, showResults, studyMode, isAnswered, currentQuestionIndex, recomputeAutoSm2ForIndex]);

  // Pha 2 đồng bộ SM-2: chỉ cập nhật lại chất lượng SM-2 cuối cùng (finalizeOnly=true), không cộng trùng lượt làm
  const finalizeQuestionSm2 = useCallback(
    (idx) => {
      if (!user?.username || !decodedSubject) return;
      const currQ = questions[idx];
      const sm2State = questionSm2MapRef.current[idx];
      const prog = quizProgress[idx];
      if (!currQ?.id || !sm2State || !prog?.isAnswered) return;
      const isCorrect = resolveQuizProgressCorrectness(currQ, prog);
      if (isCorrect === null) return;
      if (sm2State.syncedQuality === sm2State.quality) return;

      const sig = getQuestionSignals(idx);
      const nextQuality = sm2State.quality;
      const historyRef = sessionHistoryIdRef.current
        ? `history:${sessionHistoryIdRef.current}`
        : "";

      setQuestionSm2Map((prev) =>
        prev[idx] ? { ...prev, [idx]: { ...prev[idx], syncedQuality: nextQuality } } : prev
      );

      queueQuizStats({
          username: user.username,
          subject: decodedSubject,
          sourceMode: studyMode || "practice",
          sourceRef: historyRef,
          sessionId:activeSessionIdRef.current,sessionGeneration:activeSessionGenerationRef.current,
          stats: [
            {
              id: currQ.id,
              question_text: currQ.question,
              isCorrect,
              isAnswered: true,
              isEncountered: true,
              quality: nextQuality,
              thinkingSeconds: Number(sig.thinkingSeconds || prog.timeSpent || 0),
              finalizeOnly: true, attemptIndex: idx, guessed: sig.guessed, reason: sig.reason,
            },
          ],
        });

      setQuestionStatsMap((prev) => {
        const old = prev[currQ.id] || prev[currQ.question] || {};
        const sm2Updated = computeSm2Update(old, {
          isCorrect,
          quality: nextQuality,
          guardSameDay: true,
        });
        const payload = { ...old, ...sm2Updated };
        return {
          ...prev,
          [currQ.id]: payload,
          ...(currQ.question ? { [currQ.question]: payload } : {}),
        };
      });
    },
    [questionSm2MapRef, sessionHistoryIdRef,activeSessionIdRef,activeSessionGenerationRef,setQuestionSm2Map, setQuestionStatsMap, user?.username, decodedSubject, questions, quizProgress, getQuestionSignals, studyMode]
  );

  const handleManualSm2Override = useCallback(
    (quality, guessed = false, fromBurst = false) => {
      setSm2Burst(null);
      const idx = currentQuestionIndex;
      const currQ = questions[idx];
      const prog = quizProgress[idx];
      const meta = SM2_RATING_META[quality];
      if (!currQ || !meta || !prog?.isAnswered) return;
      const isCorrect = resolveQuizProgressCorrectness(currQ, prog);
      if (isCorrect === null) return;

      cancelAutoNext();
      const sig = getQuestionSignals(idx);
      if (guessed) {
        sig.guessed = true;
        sig.reason = "Đoán đáp án";
      }
      const historyRef = sessionHistoryIdRef.current
        ? `history:${sessionHistoryIdRef.current}`
        : "";
      const prevEntry = questionSm2MapRef.current[idx] || null;
      const autoQuality = prevEntry?.autoQuality ?? prevEntry?.quality ?? null;
      const autoThresholds = prevEntry?.thresholds ?? null;
      const thinkingSecs = Number(sig.thinkingSeconds || prog.timeSpent || timePerQuestion || 0);

      // Tự động co/giãn ngưỡng thời gian SM-2 khi người dùng đổi mức khác với gợi ý hệ thống (1 lần/câu/phiên)
      let adaptiveNote = prevEntry?.adaptiveNote || "";
      if (
        !guessed && !calibratedQuestionsRef.current.has(idx) &&
        autoQuality !== null &&
        autoQuality !== quality
      ) {
        calibratedQuestionsRef.current.add(idx);
        const hasNonTimeSignal = Boolean(
          sig.openedTheory ||
            sig.openedAiTutor ||
            flaggedQuestions[idx] ||
            sig.markedDeepDive ||
            deepDiveMap[currQ.id]
        );
        const adaptRes = applyAdaptiveSm2Feedback(sm2TimingConfigRef.current, {
          autoQuality,
          manualQuality: quality,
          thinkingSeconds: thinkingSecs,
          thresholds: autoThresholds,
          hasNonTimeSignal,
        });
        if (adaptRes.adjusted) {
          updateSm2TimingConfig(adaptRes.config);
          adaptiveNote = adaptRes.summary;
        }
      }

      setQuestionSm2Map((prev) => ({
        ...prev,
        [idx]: {
          ...meta,
          reason: guessed ? "Đúng do đoán · cần củng cố" : "Bạn tự đánh giá",
          guessed: sig.guessed,
          autoQuality,
          thresholds: autoThresholds,
          adaptiveNote,
          isManualOverride: true,
          syncedQuality: quality,
        },
      }));

      if (user?.username && decodedSubject) {
        queueQuizStats({
            username: user.username,
            subject: decodedSubject,
            sourceMode: studyMode || "practice",
            sourceRef: historyRef,
          sessionId:activeSessionIdRef.current,sessionGeneration:activeSessionGenerationRef.current,
            stats: [
              {
                id: currQ.id,
                question_text: currQ.question,
                isCorrect,
                isAnswered: true,
                isEncountered: true,
                quality,
                thinkingSeconds: thinkingSecs,
                finalizeOnly: true, attemptIndex: idx, guessed: sig.guessed, reason: sig.reason,
              },
            ],
          });

        setQuestionStatsMap((prev) => {
          const old = prev[currQ.id] || prev[currQ.question] || {};
          const sm2Updated = computeSm2Update(old, {
            isCorrect,
            quality,
            guardSameDay: true,
          });
          const payload = { ...old, ...sm2Updated, guessed:Boolean(sig.guessed), reason:sig.reason };
          return {
            ...prev,
            [currQ.id]: payload,
            ...(currQ.question ? { [currQ.question]: payload } : {}),
          };
        });
      }

      if (fromBurst || guessed || !autoNextEnabled) return;
      // Chờ tối thiểu 1.2 giây sau khi tự đánh giá SM-2 để người dùng kịp nhìn rõ trạng thái trước khi tự chuyển câu
      if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) {
        return;
      }
      setAutoNextCountdown(1);
      autoNextTimerRef.current = setTimeout(() => {
        if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current) return;
        handleNextRef.current?.({ fromAutoNext: true });
      }, 1200);
    },
    [
      autoNextTimerRef, calibratedQuestionsRef, handleNextRef, hasSubmittedSessionRef,
      isSubmittingQuizRef, questionSm2MapRef, sessionHistoryIdRef,activeSessionIdRef,activeSessionGenerationRef,setAutoNextCountdown,
      setQuestionSm2Map, setQuestionStatsMap, setSm2Burst, sm2TimingConfigRef,
      currentQuestionIndex,
      questions,
      quizProgress,
      cancelAutoNext,
      getQuestionSignals,
      user?.username,
      decodedSubject,
      studyMode,
      timePerQuestion,
      flaggedQuestions,
      deepDiveMap,
      updateSm2TimingConfig,
      autoNextEnabled,
      showResults,
    ]
  );
  return { recomputeAutoSm2ForIndex, finalizeQuestionSm2, handleManualSm2Override };
}
