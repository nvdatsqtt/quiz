import { useCallback } from "react";
import { scoredRound } from "@/lib/quizReview";
import { evaluateAutoSm2Quality } from "@/lib/spacedRepetition";
import { serializeAttemptQuestions } from "@/lib/historyUtils";
import { queueQuizStats } from "@/lib/quizOutbox";
import { calculateQuizSessionStats, quizAttemptIdentity, resolveQuizProgressCorrectness } from "@/lib/quizChoiceIdentity";

/** Tính điểm phiên và lưu lịch sử cùng nhật ký từng câu. */
export function useQuizScoring({
    user, quizProgress, questions, subject, points, correctAnswers, wrongAnswers, unattemptedQuestions,
    totalTimeSpent, activeSessionIdRef, activeSessionTokenRef, activeSessionGenerationRef, syncedAnswersRef, questionSignalsRef, questionSm2MapRef, questionStatsMap,
    studyMode, autoNextEnabled, flaggedQuestions, deepDiveMap, sm2TimingConfig
}) {
  const saveResultToHistory = useCallback(async (overrideUnattempted, overrideTimeSpent, overrideSummary = null, overrideProgress = null, overrideId = null) => {
    if (!user) return; // Bảo vệ nếu user chưa được tải

    const effectiveProgress = overrideProgress || quizProgress;
    if (calculateQuizSessionStats(questions, effectiveProgress).invalid.length) {
      throw new Error("Không thể xác minh phương án đã chọn, giữ lại tiến trình để đối chiếu.");
    }
    // Lưu ID, text và revision từ nội dung phiên, không dựa vào vị trí canonical hiện tại.
    const graded = scoredRound(questions,effectiveProgress);
    const list_questions = serializeAttemptQuestions(graded.questions, graded.answers);

    const record = {
      id: overrideId || Date.now().toString(),
      sessionId: activeSessionIdRef.current,
      activeToken: activeSessionTokenRef?.current || "",
      sessionGeneration:activeSessionGenerationRef.current,
      username: user.username,
      subject: decodeURIComponent(subject || ""),
      date: new Date().toISOString(),
      score: overrideSummary ? overrideSummary.score : points,
      totalQuestions: list_questions.length,
      correctAnswers: overrideSummary ? overrideSummary.correct : correctAnswers,
      wrongAnswers: overrideSummary ? overrideSummary.wrong : wrongAnswers,
      unattemptedQuestions: overrideUnattempted !== undefined ? overrideUnattempted : unattemptedQuestions,
      timeSpent: overrideTimeSpent !== undefined ? overrideTimeSpent : totalTimeSpent,
      averageTime: ((overrideTimeSpent !== undefined ? overrideTimeSpent : totalTimeSpent) / list_questions.length).toFixed(1),
      list_questions: list_questions
    };

    try {
      // Gửi yêu cầu chèn kết quả thi lên Turso Database qua API Route
      const res = await fetch("/api/history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(record),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const err = new Error(body?.error || "Chưa lưu lịch sử làm bài lên máy chủ.");
        if (body?.code) err.code = body.code;
        throw err;
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi cố gắng lưu lịch sử thi:", err);
      throw err;
    }
  }, [user, subject, activeSessionIdRef, activeSessionTokenRef, activeSessionGenerationRef, points, questions, quizProgress, correctAnswers, wrongAnswers, unattemptedQuestions, totalTimeSpent]);

  // 4. Hàm đồng bộ thống kê tần suất xuất hiện, diễn biến đúng/sai và số lần làm sai của từng câu hỏi lên Turso Database
  const saveQuestionStats = useCallback(async (overrideProgress = null, meta = {}) => {
    if (!user || !subject || questions.length === 0) return;

    const effectiveProgress = overrideProgress || quizProgress;
    if (calculateQuizSessionStats(questions, effectiveProgress).invalid.length) {
      throw new Error("Không thể xác minh phương án đã chọn, giữ lại tiến trình để đối chiếu.");
    }
    // Tổng hợp tiến trình từng câu, bỏ qua các câu đã đồng bộ tức thì trong phiên practice để tránh cộng trùng
    const stats = [];
    questions.forEach((q, idx) => {
      if (syncedAnswersRef.current.has(idx)) return;
      const progress = effectiveProgress[idx];
      const isCorrect = resolveQuizProgressCorrectness(q, progress);
      if (progress?.isAnswered && isCorrect === null) {
        throw new Error("Không thể xác minh phương án đã chọn để cập nhật thống kê.");
      }
      let quality = undefined;
      let thinkingSeconds = undefined;
      if (progress?.isAnswered) {
        const sig = questionSignalsRef.current[idx] || {};
        thinkingSeconds = Number(sig.thinkingSeconds || progress.timeSpent || 0);
        const existingSm2 = questionSm2MapRef.current[idx];
        // Lượt luyện đã chấm trước khi đóng trang phải giữ mức gốc khi gửi bù.
        if (studyMode === "practice" && Number.isInteger(existingSm2?.quality)) {
          quality = existingSm2.quality;
        } else {
          const oldStat = questionStatsMap[q.id] || questionStatsMap[q.question] || {};
          const recent = Array.isArray(oldStat.recentOutcomes) ? oldStat.recentOutcomes : [];
          const wasRegressed = !isCorrect && recent[recent.length - 1] === "C";
          const evalRes = evaluateAutoSm2Quality({
            isCorrect,
            thinkingSeconds,
            question: q,
            studyMode: meta?.sourceMode || studyMode || "practice",
            openedExplanation: Boolean(sig.openedExplanation),
            openedTheory: Boolean(sig.openedTheory),
            openedAiTutor: Boolean(sig.openedAiTutor),
            canceledAutoNext: Boolean(sig.canceledAutoNext),
            autoNextEnabled,
            answerChangeCount: Number(sig.answerChangeCount || 0),
            flagged: Boolean(flaggedQuestions[idx]),
            markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[q.id]),
            wasRegressed,
            timingConfig: sm2TimingConfig,
          });
          quality = evalRes.quality;
        }
      }
      stats.push({
        id: q.id, // Gửi kèm UUID câu hỏi trực tiếp lên API để đối chiếu an toàn tuyệt đối
        question_text: q.question,
        isCorrect, // true nếu đúng, false nếu sai, null nếu chưa làm/bỏ qua
        isAnswered: progress ? progress.isAnswered : false, // true nếu đã chọn đáp án, false nếu bỏ qua
        isEncountered: progress !== undefined, // Đánh dấu đã gặp nếu người dùng đã thực sự đi qua câu hỏi này (làm hoặc bỏ qua)
        ...quizAttemptIdentity(q, progress?.selectedOptionId),
        assisted: Boolean(questionSignalsRef.current[idx]?.openedTheory || questionSignalsRef.current[idx]?.openedAiTutor),
        instantRepeat: Boolean(q.instantRepeat),
        attemptIndex: idx,
        ...(quality !== undefined ? { quality } : {}),
        ...(thinkingSeconds !== undefined ? { thinkingSeconds } : {}),
      });
    });

    if (stats.length === 0) return;

    try {
      const decodedSubject = decodeURIComponent(subject || "");
      const res = await queueQuizStats({
          username: user.username,
          subject: decodedSubject,
          sourceMode: meta?.sourceMode || studyMode || "quiz",
          sourceRef: meta?.sourceRef || "",
          sessionId: activeSessionIdRef.current,
      sessionGeneration:activeSessionGenerationRef.current,
          stats: stats,
        });

      if (!res) {
        throw new Error("Chưa xác nhận đồng bộ thống kê câu hỏi.");
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi cố gắng lưu thống kê câu hỏi:", err);
      throw err;
    }
  }, [user, subject, activeSessionIdRef, activeSessionGenerationRef, questions, quizProgress, studyMode, questionStatsMap, autoNextEnabled, flaggedQuestions, deepDiveMap, sm2TimingConfig, syncedAnswersRef, questionSignalsRef, questionSm2MapRef]);

  // Tính toán nhất quán số câu Đúng / Sai / Bỏ qua và Điểm trực tiếp từ quizProgress
  const computeSessionStats = useCallback(
    (progressObj) => {
      return calculateQuizSessionStats(questions, progressObj);
    },
    [questions]
  );
  return { saveResultToHistory, saveQuestionStats, computeSessionStats };
}
