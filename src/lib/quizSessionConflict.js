import {inspectSessionRestore,sameSessionPayload,quizSessionStorageKey} from "./quizSessionStorage.js";

/** So payload không phụ thuộc thứ tự khóa JSON; dùng chung khi CAS và hiển thị. */
export function conflictCanonical(value){
  if(Array.isArray(value))return "["+value.map(conflictCanonical).join(",")+"]";
  if(value&&typeof value==="object")return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+conflictCanonical(value[k])).join(",")+"}";
  return JSON.stringify(value)??"null";
}
export const conflictEqual=(a,b)=>conflictCanonical(a)===conflictCanonical(b);
const ready=s=>inspectSessionRestore(s).status==="ready";
const payloadMeta=s=>[s.username,s.subject?.trim().toLowerCase(),s.sessionId,s.sessionGeneration??"",s.historyId,s.planId,s.studyMode,s.practiceMode,s.selectedQuestionCount,s.selectedChapters,s.selectedTopics,s.sourceFilter,s.qTypeFilter,s.difficultyFilter,s.orderMode,s.cumulativeReview,s.autoNextEnabled];
const snapshotAt=(s,i)=>[s.questionKeys[i],s.optionIdOrders?.[i],s.questionRevisions?.[i],s.questionSnapshots?.[i],Boolean(s.repeats?.includes(i))];
const instanceKey=(s,i)=>conflictCanonical(snapshotAt(s,i));
/** Ghép subsequence theo thứ tự; nếu hai cách ghép hợp lệ, không suy ra lượt trùng. */
export function uniqueInstanceMap(before,after){
  if(!ready(before)||!ready(after))return null;
  const x=before.questionKeys.map((_,i)=>instanceKey(before,i)),y=after.questionKeys.map((_,i)=>instanceKey(after,i));
  const first=[],last=[];
  let p=0;
  for(let i=0;i<y.length&&p<x.length;i++)if(x[p]===y[i]){first.push(i);p++;}
  if(p!==x.length)return null;
  p=x.length-1;
  for(let i=y.length-1;i>=0&&p>=0;i--)if(x[p]===y[i]){last[p]=i;p--;}
  if(p>=0||first.some((v,i)=>v!==last[i]))return null;
  return new Map(first.map((v,i)=>[i,v]));
}
const state=(s,i)=>s.quizProgress?.[i]??{};
const answerState=p=>[p.selectedOptionId??null,p.isAnswered===true,p.isCorrect??null,p.isSkipped===true];
const progressCount=s=>s?.studyMode==="flashcard"?
  Object.values(s.ratingMap||{}).filter(r=>Number.isFinite(r?.quality)).length:
  Object.values(s?.quizProgress||{}).filter(p=>p?.isAnswered===true).length;
const sameState=(s,t,i,j)=>conflictEqual(answerState(state(s,i)),answerState(state(t,j)));
/** Chỉ ưu tiên bản mới hơn, tiến độ trả lời tăng thật, không đổi lựa chọn, kết quả, skip, rating hay flag đã ghi. */
export function strictlyDominatesSession(before,after,{journalCausal=false,allowStaleWatermark=false}={}){
  if(!ready(before)||!ready(after)||!conflictEqual(payloadMeta(before),payloadMeta(after))||
     !before.sessionId||!before.historyId||after.updatedAt<=before.updatedAt||
     (!allowStaleWatermark&&after.sessionVersion<before.sessionVersion)||(journalCausal?progressCount(after)<progressCount(before):progressCount(after)<=progressCount(before)))return false;
  if(before.studyMode==="exam"&&(before.examTotalDuration!==after.examTotalDuration||
    after.examTimeLeft>before.examTimeLeft||!Number.isFinite(before.examEndsAt)||!Number.isFinite(after.examEndsAt)||after.examEndsAt>before.examEndsAt))return false;
  const mapping=uniqueInstanceMap(before,after);
  if(!mapping)return false;
  const mapped=new Set(mapping.values());
  // Chỉ thêm instantRepeat, không tự thay hoặc chèn câu gốc.
  for(let i=0;i<after.questionKeys.length;i++)if(!mapped.has(i)&&!after.repeats?.includes(i))return false;
  for(const [i,j]of mapping){
    const prior=state(before,i),next=state(after,j);
    if((prior.isAnswered||prior.isSkipped||prior.selectedOptionId!=null)&&!sameState(before,after,i,j))return false;
    if((prior.timeSpent??0)>(next.timeSpent??0))return false;
    if(before.ratingMap?.[i]!==undefined&&!conflictEqual(before.ratingMap[i],after.ratingMap?.[j]))return false;
    if(before.flaggedQuestions?.[i]&&!after.flaggedQuestions?.[j])return false;
  }
  // Lựa chọn hiện tại chưa chấm vẫn là dữ liệu phải giữ.
  const index=mapping.get(before.currentQuestionIndex);
  if(before.selectedOptionId!=null&&before.selectedOptionId!==state(after,index).selectedOptionId&&
    !(after.currentQuestionIndex===index&&before.selectedOptionId===after.selectedOptionId))return false;
  if(after.currentQuestionIndex===index){
    if(before.isAnswered&&!after.isAnswered||before.flashcardRevealed&&!after.flashcardRevealed||after.timePerQuestion<before.timePerQuestion)return false;
  }
  if(after.totalTimeSpent<before.totalTimeSpent||after.points<before.points||after.correctAnswers<before.correctAnswers||after.wrongAnswers<before.wrongAnswers)return false;
  return true;
}
export function safeSessionPreference(local,remote){
  if(!ready(local)||!ready(remote)||local.sessionId!==remote.sessionId)return null;
  if(sameSessionPayload(local,remote))return remote.sessionVersion>=local.sessionVersion?"remote":null;
  // Chỉ là đề cử hướng ưu tiên; caller phải kiểm tra CAS và dữ liệu đã ghi phía server.
  if(local.sessionVersion<=remote.sessionVersion&&strictlyDominatesSession(remote,local,{allowStaleWatermark:true}))return "local";
  if(strictlyDominatesSession(local,remote))return "remote";
  return null;
}
export function summarizeConflictSession(s){
  const progress=Object.values(s?.quizProgress||{});
  return {id:s?.sessionId??"",historyId:s?.historyId??"",version:s?.sessionVersion??null,updatedAt:s?.updatedAt??null,
    total:s?.questionKeys?.length??0,current:Number.isInteger(s?.currentQuestionIndex)?s.currentQuestionIndex+1:null,
    answered:progress.filter(p=>p?.isAnswered===true).length,skipped:progress.filter(p=>p?.isSkipped===true).length,
    rated:Object.keys(s?.ratingMap||{}).length,repeats:s?.repeats?.length??0,ready:ready(s)};
}
function detail(s,i){
  if(i==null)return null;
  const q=s.questionSnapshots?.[i],p=state(s,i);
  return {index:i+1,questionId:s.questionKeys?.[i]??"",revision:s.questionRevisions?.[i]??null,
    repeat:Boolean(s.repeats?.includes(i)),question:q?.question??"",selectedId:p.selectedOptionId??null,
    selectedText:q?.options?.find?.(o=>o?.id===p.selectedOptionId)?.text??null,
    answered:p.isAnswered===true,skipped:p.isSkipped===true,correct:p.isCorrect??null,
    rating:s.ratingMap?.[i]??null,flagged:Boolean(s.flaggedQuestions?.[i]),timeSpent:p.timeSpent??0};
}
/** Ghép chỉ khi có bằng chứng cùng phiên + snapshot bất biến. Không ghép theo câu hỏi trùng text. */
export function compareSessionVersions(local,remote){
  let map=null;
  if(local?.sessionId&&local.sessionId===remote?.sessionId&&local.historyId===remote.historyId){
    map=uniqueInstanceMap(local,remote);
    if(!map){
      const reverse=uniqueInstanceMap(remote,local);
      if(reverse)map=new Map([...reverse].map(([i,j])=>[j,i]));
    }
  }
  const rows=[];
  const remaining=new Set(remote?.questionKeys?.map((_,i)=>i)||[]);
  for(let i=0;i<(local?.questionKeys?.length??0);i++){
    const j=map?.get(i);
    if(j!==undefined)remaining.delete(j);
    const l=detail(local,i),r=detail(remote,j);
    const equal=Boolean(r&&sameState(local,remote,i,j)&&conflictEqual(l.rating,r.rating)&&l.flagged===r.flagged&&l.timeSpent===r.timeSpent);
    rows.push({local:l,remote:r,kind:r?(equal?"same":"changed"):"local_only"});
  }
  for(const j of remaining)rows.push({local:null,remote:detail(remote,j),kind:"remote_only"});
  return {local:summarizeConflictSession(local),remote:summarizeConflictSession(remote),aligned:Boolean(map),rows};
}
export function validConflictPair(key,local,remote){
  return Boolean(local&&remote&&ready(local)&&ready(remote)&&local.sessionId&&remote.sessionId&&
    local.historyId&&remote.historyId&&quizSessionStorageKey(local)===key&&quizSessionStorageKey(remote)===key);
}
