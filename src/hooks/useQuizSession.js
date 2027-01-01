import { useEffect, useRef, useState } from "react";
import {migrateLegacyQuizSession} from "@/lib/legacyQuizSessionMigration";
import { listQuizSessions, mergeRetainedQuizSessions, saveQuizSession, tombstoneKey, sameSessionPayload, parseQuizSession } from "@/lib/quizSessionStorage";

/**
 * Hợp nhất các bản lưu nhưng không xóa/ghi đè phiên đang thiếu snapshot hoặc có xung đột.
 * Snapshot đầy đủ có thể tiếp tục khi ngân hàng hiện hành chưa tải được.
 */
export function useQuizSession({ username,subject,rawQuestions,sessionHydratedRef,applySavedSession,
  setSavedSessions,begin,openTheoryModal,curriculum }) {
  const [launch,setLaunch]=useState({loading:true});
  const actions=useRef({});
  const autoStarted=useRef("");
  const currentScope=useRef("");
  actions.current={applySavedSession,begin,openTheoryModal,rawQuestions};
  const ready=rawQuestions.length>0;
  useEffect(()=>{
    if(!username)return;
    let canceled=false;
    const scope=JSON.stringify([username,subject]);
    if(currentScope.current!==scope){
      currentScope.current=scope;
      autoStarted.current="";
      sessionHydratedRef.current=false;
    }
    const params=new URLSearchParams(location.search);
    const planId=params.get("plan"), theory=params.has("theory");
    if(theory&&!curriculum)return;
    const load=async()=>{
      const local=listQuizSessions(localStorage,{username,subject});
      const query=new URLSearchParams({username,subject});
      const remote=fetch("/api/quiz-sessions?"+query,{signal:AbortSignal.timeout(8000)})
        .then(r=>r.ok?r.json():null).catch(()=>null);
      const plan=planId?fetch("/api/study-plans?"+new URLSearchParams({username,id:planId,minutes:params.get("minutes")||"",topic:params.get("topic")||""}),{signal:AbortSignal.timeout(8000)})
        .then(r=>r.json()).catch(()=>({error:"Chưa tải được kế hoạch học."})):null;
      const [saved,view]=await Promise.all([remote,plan]);
      if(canceled)return;
      const stopped=new Set((saved?.tombstones||[]).map(t=>JSON.stringify([t.key,t.sessionId])));
      for(const t of saved?.tombstones||[]){
        try{localStorage.setItem(tombstoneKey(t.key,t.sessionId),"1");}catch{/* giữ cache */}
      }
      // Chuyển cache legacy duy nhất khi bản đã chuyển đổi trên máy chủ chứng minh
      // cùng phiên, thứ tự, lựa chọn và tiến độ. Divergent/offline giữ nguyên.
      for(const entry of local){
        if(entry.session.version!==1)continue;
        const server=saved?.entries?.find(r=>r.key===entry.key&&r.session.version===2&&r.session.sessionId===entry.session.sessionId);
        if(!server)continue;
        const originals=[...new Map((server.session.questionSnapshots||[]).map(q=>[q.id,q])).values()];
        const converted=migrateLegacyQuizSession(entry.session,originals);
        if(converted.status!=="migrated"||!sameSessionPayload(converted.session,server.session))continue;
        try{
          const current=parseQuizSession(localStorage.getItem(entry.key));
          if(JSON.stringify(current)!==JSON.stringify(entry.session))continue;
          localStorage.setItem(entry.key,JSON.stringify(server.session));
          entry.session=server.session;
        }catch{/* giữ cả hai bản gốc */}
      }
      const entries=mergeRetainedQuizSessions(local,saved?.entries||[],actions.current.rawQuestions,localStorage).map(entry=>
        stopped.has(JSON.stringify([entry.key,entry.session.sessionId]))?{
          ...entry,restoreStatus:"unresolved",restoreReason:"Phiên này đã kết thúc trên máy chủ. Bản cục bộ được giữ để đối chiếu."
        }:entry);
      setSavedSessions(entries);
      const current=entries.find(e=>(e.session.planId||"")===(planId||""));
      sessionHydratedRef.current=true;
      const planReady=planId && view && !view.error &&
        typeof view.subject==="string" && view.subject.toLowerCase()===subject.toLowerCase();
      const resumedCount=planReady&&!theory&&current&&current.session.updatedAt>=view.next?.start
        ? Object.entries(current.session.quizProgress||{}).filter(([i,x])=>x.isAnswered&&!current.session.repeats?.includes(Number(i))).length : 0;
      const launchView=planReady?{...view,resumedCount}:undefined;
      const warn=(error)=>setLaunch({loading:false,view:launchView,error});
      setLaunch({loading:false,view:launchView});

      // Khi bank vừa tải xong sau lần restore bằng snapshot offline, không dựng lại/lật tiến độ.
      if(autoStarted.current===scope)return;
      if(current&&current.restoreStatus!=="ready"&&!theory){
        warn(current.restoreReason||"Phiên đang cần đối chiếu; bản lưu vẫn được giữ.");
        return;
      }
      if(planReady&&view.status==="paused"){
        warn("Kế hoạch đang tạm dừng. Phiên dở vẫn được giữ.");
        return;
      }

      // Không tự thay lượt dở bằng lượt mới từ URL phút/chuyên đề.
      // Khi plan chưa tải được nhưng snapshot cũ đầy đủ, vẫn có thể mở để tiếp tục.
      if(current&&!theory){
        saveQuizSession(localStorage,current.key,current.session);
        if(actions.current.applySavedSession(current)){
          autoStarted.current=scope;
          return;
        }
        warn("Chưa khôi phục được phiên đã lưu. Bản lưu được giữ để kiểm tra lại.");
        return;
      }
      if(planId&&!planReady){
        warn(view?.error||"Không tìm thấy kế hoạch cho môn này.");
        return;
      }
      if(planReady&&(theory||(!current&&!params.has("recap")&&view.next&&view.flow?.lesson))){
        const t=theory?view.pendingTopics?.[0]:view.flow.lesson;
        if(!curriculum)throw Error("Chưa tải được giáo trình.");
        if(!t)throw Error("Đã hoàn thành phần lý thuyết.");
        actions.current.openTheoryModal(t.chapter,t.topic,"",{guidedMode:false});
        autoStarted.current=scope;
        return;
      }
      if(!ready){
        warn("Chưa tải được ngân hàng câu hỏi. Bản lưu phiên dở vẫn được bảo toàn.");
        return;
      }
      if(planReady){
        // Tuy không cùng planId, một phiên xung đột cùng khóa có thể bị ghi đè khi bắt đầu.
        // Việc hủy/đổi phiên cần thao tác rõ từ người học thay vì tự động.
        const blocked=entries.find(e=>e.session.studyMode==="practice"&&e.session.practiceMode==="normal");
        if(blocked){
          warn("Đã có phiên ôn luyện cùng chế độ. Hãy tiếp tục hoặc chủ động xử lý phiên dở trước.");
          return;
        }
        const bank=new Map(actions.current.rawQuestions.map(q=>[q.id,q]));
        const recap=params.has("recap")?view.recap?.sessions.find(s=>s.start===Number(params.get("recap"))):null;
        if(params.has("recap")&&!recap?.retry.length)throw Error("Không còn câu cần ôn trong buổi này.");
        const questions=(recap?.retry||view.ids||[]).map(id=>bank.get(id)).filter(Boolean);
        if(view.completed&&!recap)return;
        if(!questions.length)throw Error("Chưa có câu cần học. Kiểm tra lại thời hạn và lịch buổi học.");
        if(recap||params.has("topic")){
          params.delete("topic");
          params.delete("recap");
          window.history.replaceState(window.history.state,"",location.pathname+"?"+params);
        }
        autoStarted.current=scope;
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
