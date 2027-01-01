import {withSessionStorageLock} from "@/lib/quizSessionStorageLock";
import { useEffect, useRef } from "react";
import { createQuizSessionSnapshot, parseQuizSession, quizSessionStorageKey, saveQuizSessionDetailed } from "@/lib/quizSessionStorage";

/** Đồng bộ ảnh chụp phiên khi tiến độ thay đổi. Hủy bộ hẹn khi rời phiên. */
export function useSessionSync({
    sessionHydratedRef, isConfigured, showResults, questions, user, activeSessionKeyRef,
    decodedSubject, studyMode, practiceMode, activeSessionIdRef, activeSessionVersionRef, activeSessionGenerationRef, activeSessionOwnedSnapshotRef, activeSessionMeta,
    questionSm2Map, sessionHistoryIdRef, selectedQuestionCount, selectedChapters, selectedTopics,
    sourceFilter, qTypeFilter, difficultyFilter, orderMode, cumulativeReview, autoNextEnabled,
    currentQuestionIndex, selectedOptionId, isAnswered, quizProgress, flaggedQuestions,
    flashcardRevealed, points, correctAnswers, wrongAnswers, unattemptedQuestions, totalTimeSpent,
    timePerQuestion, examTotalDuration, examTimeLeft, sessionWriter, onSessionConflict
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
      planId: activeSessionMeta.planId,
    });
    activeSessionKeyRef.current = key;
    let canceled=false;
    withSessionStorageLock(key,()=>{
    if(canceled)return;
    if (!activeSessionIdRef.current) activeSessionIdRef.current = `${Date.now()}`;
    const sessionId=activeSessionIdRef.current;
    const generation=activeSessionGenerationRef.current;
    const versionRef=activeSessionVersionRef;
    const old=previous.current;
    let storage, stored;
    try {
      storage=window.localStorage;
      stored=parseQuizSession(storage.getItem(key));
    } catch {
      // Khi bộ nhớ thiết bị không truy cập được vẫn thử lưu máy chủ.
    }
    const sameLocal=old.key===key&&old.sessionId===sessionId&&old.generation===generation;
    if(sameLocal&&stored&&stored.sessionId===sessionId&&stored.updatedAt>old.updatedAt){
      sessionWriter.cancelPending?.();
      onSessionConflict?.("Phiên cục bộ đã được thay đổi ở cửa sổ khác. Bản lưu trước được giữ để đối chiếu.");
      return;
    }
    // Hai thay đổi trong cùng mili giây phải có thứ tự lưu riêng. Chỉ neo thời gian
    // vào đúng phiên đang tiếp tục, tuyệt đối không dùng timestamp của một phiên khác.
    const stamp=Math.max(Date.now(),sameLocal?old.updatedAt+1:0,
      stored&&(!stored.sessionId||stored.sessionId===sessionId)?stored.updatedAt+1:0);
    const snapshot = createQuizSessionSnapshot({
      sessionId,
      sessionVersion: versionRef.current,
      sessionGeneration:activeSessionGenerationRef.current,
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
    },stamp);
    if (!snapshot) {
      sessionWriter.cancelPending?.();
      onSessionConflict?.("Không tạo được snapshot nhất quán của phiên. Bản lưu trước đó chưa bị thay thế.");
      return;
    }
    const local=saveQuizSessionDetailed(storage,key,snapshot);
    if(local.status==="conflict"||local.status==="invalid"){
      sessionWriter.cancelPending?.();
      onSessionConflict?.(local.reason);
      return;
    }
    const localSaved=local.status==="saved"||local.status==="idempotent";
    // ACK watermark có thể đổi, nhưng snapshot sở hữu chỉ cập nhật sau khi cache đã ghi thành công.
    if(localSaved)activeSessionOwnedSnapshotRef.current=snapshot;
    if(!localSaved)onSessionConflict?.("Chưa lưu được phiên trên thiết bị; đang thử lưu máy chủ.");
    const priority=old.key!==key || old.sessionId!==sessionId || old.index!==currentQuestionIndex ||
      old.progress!==quizProgress || old.rating!==questionSm2Map || old.flags!==flaggedQuestions;
    previous.current={key,sessionId,generation,updatedAt:stamp,index:currentQuestionIndex,progress:quizProgress,rating:questionSm2Map,flags:flaggedQuestions};
    sessionWriter.schedule({key,username:user.username,subject:decodedSubject,session:snapshot,
      getExpectedVersion:()=>versionRef.current,
      onResult:({status,sessionVersion,reason})=>{
        if(status==="saved"&&Number.isSafeInteger(sessionVersion)&&activeSessionIdRef.current===sessionId&&activeSessionGenerationRef.current===generation&&activeSessionKeyRef.current===key){
          versionRef.current=sessionVersion;
          withSessionStorageLock(key,()=>{
            const latest=parseQuizSession(storage.getItem(key));
            if(latest?.sessionId===sessionId&&(latest.sessionGeneration??"")===generation&&latest.updatedAt===previous.current.updatedAt&&latest.sessionVersion<sessionVersion){
              storage.setItem(key,JSON.stringify({...latest,sessionVersion}));
            }
          }).catch(()=>{/* giữ bản cục bộ nếu ghi thất bại */});
        }
        // Một phản hồi đến trễ của phiên trước không được sửa cảnh báo phiên mới.
        if(activeSessionIdRef.current!==sessionId||activeSessionGenerationRef.current!==generation||activeSessionKeyRef.current!==key||
            previous.current.updatedAt!==stamp)return;
        if(status==="conflict")onSessionConflict?.(reason || "Máy chủ từ chối đồng bộ. Bản cục bộ chưa bị xóa; hãy tải lại để đối chiếu.");
        else if(status==="saved")onSessionConflict?.(localSaved?"":"Đã lưu trên máy chủ, nhưng chưa lưu được bản offline trên thiết bị.");
        else onSessionConflict?.(localSaved?"Đã lưu trên thiết bị, chưa đồng bộ được máy chủ.":"Chưa lưu được phiên trên thiết bị hoặc máy chủ.");
      }},priority);
    }).catch(()=>onSessionConflict?.("Không xác nhận được khóa lưu phiên; giữ tiến trình để đối chiếu."));
    return ()=>{canceled=true};
  }, [
    sessionHydratedRef, activeSessionKeyRef, activeSessionIdRef, activeSessionVersionRef, activeSessionGenerationRef, activeSessionOwnedSnapshotRef, sessionHistoryIdRef, sessionWriter, onSessionConflict,
    activeSessionMeta.planId, questionSm2Map, isConfigured, showResults, questions, user?.username, decodedSubject, studyMode,
    practiceMode, selectedQuestionCount, selectedChapters, selectedTopics, sourceFilter, qTypeFilter,
    difficultyFilter, orderMode, cumulativeReview, autoNextEnabled, currentQuestionIndex, selectedOptionId, isAnswered, quizProgress,
    flaggedQuestions, flashcardRevealed, points, correctAnswers, wrongAnswers,
    unattemptedQuestions, totalTimeSpent, timePerQuestion, examTotalDuration, examTimeLeft,
  ]);
}
