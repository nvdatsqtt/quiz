import { useEffect, useRef, useState } from "react";
import { listQuizSessions, removeQuizSession, restoreSessionQuestions, saveQuizSession } from "@/lib/quizSessionStorage";
import { mergeQuizSessionEntries } from "@/lib/theorySync";

/** Ghép các bản lưu theo thời điểm cập nhật, không để phiên tự do chiếm lượt kế hoạch. */
export function useQuizSession({ username,subject,rawQuestions,sessionHydratedRef,applySavedSession,
  setSavedSessions,begin,openTheoryModal,curriculum }) {
  const [launch,setLaunch]=useState({loading:true});
  const actions=useRef({});
  actions.current={applySavedSession,begin,openTheoryModal,rawQuestions};
  const ready=rawQuestions.length>0;
  useEffect(()=>{
    if(!username||!ready)return;
    let canceled=false;
    const params=new URLSearchParams(location.search);
    const planId=params.get("plan"), theory=params.has("theory");
    if(theory&&!curriculum)return;
    const load=async()=>{
      const local=listQuizSessions(localStorage,{username,subject});
      const valid=entry=>restoreSessionQuestions(entry.session,actions.current.rawQuestions);
      const localValid=local.filter(valid);
      for(const e of local)if(!localValid.includes(e))removeQuizSession(localStorage,e.key);
      const query=new URLSearchParams({username,subject});
      const remote=fetch("/api/quiz-sessions?"+query,{signal:AbortSignal.timeout(8000)})
        .then(r=>r.ok?r.json():null).catch(()=>null);
      const plan=planId?fetch("/api/study-plans?"+new URLSearchParams({username,id:planId,minutes:params.get("minutes")||"",topic:params.get("topic")||""}))
        .then(r=>r.json()):null;
      const [saved,view]=await Promise.all([remote,plan]);
      if(canceled)return;
      const entries=mergeQuizSessionEntries(localValid,(saved?.entries||[]).filter(valid));
      setSavedSessions(entries);
      let current=entries.find(e=>(e.session.planId||"")===(planId||""));
      sessionHydratedRef.current=true;
      if(planId){
        if(view.error||view.subject.toLowerCase()!==subject.toLowerCase())throw Error("Không tìm thấy kế hoạch cho môn này.");
        if(view.status==="paused")throw Error("Kế hoạch đang tạm dừng.");
        if(current && (params.has("minutes")||params.has("topic")) && !theory){
          if(window.confirm("Bạn có lượt đang học. Thay lượt dở bằng lượt mới theo lộ trình? Chọn Hủy để tiếp tục lượt dở."))current=null;
        }
        const resumedCount = !theory && current && current.session.updatedAt>=view.next?.start ? Object.entries(current.session.quizProgress || {}).filter(([i,x]) => x.isAnswered && !current.session.repeats?.includes(Number(i))).length : 0;
        setLaunch({loading:false,view:{...view,resumedCount}});
        if(theory||(!current&&!params.has("recap")&&view.next&&view.flow?.lesson)){
          const t=theory?view.pendingTopics[0]:view.flow.lesson;
          if(!curriculum)throw Error("Chưa tải được giáo trình.");
          if(!t) throw Error("Đã hoàn thành phần lý thuyết.");
          actions.current.openTheoryModal(t.chapter,t.topic,"",{guidedMode:false});
          return;
        }
      }else setLaunch({loading:false});
      if(current){
        saveQuizSession(localStorage,current.key,current.session);
        actions.current.applySavedSession(current);
      }else if(planId){
        const bank=new Map(actions.current.rawQuestions.map(q=>[q.id,q]));
        const recap=params.has("recap")?view.recap?.sessions.find(s=>s.start===Number(params.get("recap"))):null;
        if(params.has("recap")&&!recap?.retry.length)throw Error("Không còn câu cần ôn trong buổi này.");
        const questions=(recap?.retry||view.ids).map(id=>bank.get(id)).filter(Boolean);
        if(view.completed&&!recap) return;
        if(!questions.length)throw Error("Chưa có câu cần học. Kiểm tra lại thời hạn và lịch buổi học.");
        if(recap||params.has("topic")){
          params.delete("topic");
          params.delete("recap");
          window.history.replaceState(window.history.state,"",location.pathname+"?"+params);
        }
        actions.current.begin(questions,planId);
      }
    };
    load().catch(e=>{
      if(!canceled){sessionHydratedRef.current=true;setLaunch({loading:false,error:e.message});}
    });
    return ()=>{canceled=true;};
  },[username,subject,ready,sessionHydratedRef,setSavedSessions,curriculum]);
  return launch;
}
