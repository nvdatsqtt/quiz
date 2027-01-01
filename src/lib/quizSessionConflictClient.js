import {withSessionStorageLock} from "./quizSessionStorageLock.js";
import {conflictEqual} from "./quizSessionConflict.js";
import {parseQuizSession,readSessionWriteJournal,forgetSessionWrite,tombstoneKey} from "./quizSessionStorage.js";

export const conflictBackupKey=(key,id)=>`quiz-session-conflict-backup:${key}:${id}`;
/** CAS local trước và sau request; giữ backup ngay cả khi máy chủ hoặc thiết bị mất phản hồi. */
export async function resolveSessionConflictClient({storage,key,local,remote,choice,resolutionId,action="manual",request=fetch,lock=withSessionStorageLock,shouldProceed=()=>true}){
  const getLocal=()=>parseQuizSession(storage.getItem(key));
  try{
    // Cùng Web Lock với lưu phiên, giữ độc quyền trên cache trong yêu cầu chọn.
    return await lock(key,async()=>{
    if(!shouldProceed())return {ok:false,reason:"Tab đang hoạt động; không tự thay thế generation."};
    if(!conflictEqual(getLocal(),local))return {ok:false,reason:"Bản cục bộ đã thay đổi. Tải lại trước khi chọn."};
    const journal=readSessionWriteJournal(storage,key,local.sessionId,local.sessionGeneration);
    const archive={key,resolutionId,local,remote,choice,action,journal};
    const backupKey=conflictBackupKey(key,resolutionId),prior=storage.getItem(backupKey);
    if(prior!==null&&!conflictEqual(JSON.parse(prior),archive))return {ok:false,reason:"Bản sao lần chọn này không khớp."};
    if(prior===null)storage.setItem(backupKey,JSON.stringify(archive));
    if(!conflictEqual(JSON.parse(storage.getItem(backupKey)),archive))return {ok:false,reason:"Chưa xác nhận backup cục bộ; không gửi yêu cầu."};
    if(!shouldProceed())return {ok:false,reason:"Tab đang hoạt động; giữ bản đã sao lưu."};
    const body=JSON.stringify({key,local,remote,choice,action,resolutionId,username:local.username,subject:local.subject});
    let result;
    for(let i=0;i<2;i++){
      try{
        const res=await request("/api/quiz-sessions/resolve",{method:"POST",headers:{"Content-Type":"application/json"},body,signal:AbortSignal.timeout(10000)});
        result=await res.json();
        if(res.ok&&result.ok)break;
        if(res.status<500)return {ok:false,reason:result.error||"Bản máy chủ đã thay đổi."};
      }catch{/* retry cùng resolutionId */}
    }
    if(!result?.ok||!result.session)return {ok:false,reason:"Chưa xác nhận máy chủ. Hai bản gốc vẫn nằm trong backup; hãy tải lại."};
    // Nếu người dùng đổi tab và tiếp tục học khi request đang chạy, tuyệt đối không ghi đè.
    if(!conflictEqual(getLocal(),local))return {ok:false,serverResolved:true,backupKey,reason:"Máy chủ đã xử lý nhưng bản cục bộ vừa đổi. Giữ cả bản đang làm và backup; hãy tải lại."};
    const retired=[...new Set(result.retiredIds??[local.sessionId,remote.sessionId])].filter(id=>id!==result.session.sessionId);
    for(const id of retired)storage.setItem(tombstoneKey(key,id),"1");
    // Journal cũ chỉ được loại khỏi hàng gửi khi đã lưu chính xác trong archive.
    if(journal&&(retired.includes(local.sessionId)||action==="auto"||(result.session.sessionGeneration??"")!==(local.sessionGeneration??"")))forgetSessionWrite(storage,journal);
    if(!conflictEqual(getLocal(),local))return {ok:false,serverResolved:true,backupKey,reason:"Bản cục bộ vừa đổi. Giữ backup, hãy tải lại."};
    storage.setItem(key,JSON.stringify(result.session));
    if(!conflictEqual(getLocal(),result.session))return {ok:false,serverResolved:true,backupKey,reason:"Chưa xác minh được cache mới. Hãy tải lại."};
    return {ok:true,session:result.session,backupKey,archiveId:result.archiveId};
    },{required:true});
  }catch(error){return {ok:false,reason:error.message||"Không lưu được bản sao hoặc xác minh cache. Không tự thay thế tiến trình."};}
}
