import { readSessionWriteJournal, rememberSessionWrite, forgetSessionWrite, tombstoneKey } from "./quizSessionStorage.js";

/**
 * Gom các bản lưu liên tiếp của một phiên, giữ thời hạn gửi sớm nhất.
 * @param {Function} send Gửi một bản lưu, trả về Promise.
 * @param {Function} later Đặt hẹn giờ.
 * @param {Function} cancel Hủy hẹn giờ.
 * @returns {{schedule:Function,flush:Function,clear:Function,cancelPending:Function}} Các thao tác theo thứ tự ghi.
 */
export function createSessionWriter(send,later=setTimeout,cancel=clearTimeout) {
  let timer=null, latest=null, urgent=false, chain=Promise.resolve();
  const versions=new Map();
  const token=(key,id,generation="")=>JSON.stringify([key,id,generation]);
  // Chỉ nâng watermark sau ACK của chính payload. Nếu mất phản hồi, giữ
  // payload nguyên vẹn để API phân biệt retry idempotent với ghi từ thiết bị khác.
  const pending=new Map();
  const getStorage=()=>{try{return globalThis.localStorage}catch{return null}};
  const getPending=(key,id,generation)=>pending.get(token(key,id,generation))??readSessionWriteJournal(getStorage(),key,id,generation);
  async function attempt(data,base) {
    const k=token(data.key,data.session.sessionId,data.session.sessionGeneration);
    const journal={key:data.key,username:data.username,subject:data.subject,
      session:{...data.session,sessionVersion:base}};
    const storage=getStorage();
    try{
      if(storage?.getItem(tombstoneKey(journal.key,journal.session.sessionId))!==null&&storage){
        const result={status:"conflict",reason:"Phiên đã kết thúc. Không khôi phục bản cũ."};
        data.onResult?.(result);
        return result;
      }
    }catch{/* vẫn có hàng rào tombstone ở máy chủ */}
    pending.set(k,journal);
    rememberSessionWrite(storage,journal);
    let result={status:"unavailable"};
    try{
      await send({...journal,getExpectedVersion:()=>base,onResult:value=>{result=value}});
    }catch{/* phản hồi chưa xác nhận */}
    if(result.status==="saved"&&(!Number.isSafeInteger(result.sessionVersion)||result.sessionVersion<base||result.sessionVersion>base+1))result={status:"unavailable"};
    if(result.status==="saved"){
      versions.set(k,result.sessionVersion);
      pending.delete(k);
      forgetSessionWrite(storage,journal);
    }else if(result.status==="rejected"){
      // 4xx không phải CAS: máy chủ đã từ chối, không có commit chưa rõ.
      pending.delete(k);
      forgetSessionWrite(storage,journal);
    }
    try{data.onResult?.(result)}catch{/* không làm mất ACK đã xác minh */}
    return result;
  }
  async function settlePending(key,id,generation,notify) {
    const prior=getPending(key,id,generation);
    if(!prior)return true;
    const result=await attempt({...prior,onResult:notify},prior.session.sessionVersion);
    return result.status==="saved";
  }
  async function sendOrdered(data){
    if(!data?.session)return send(data);
    const {key,session}=data;
    const k=token(key,session.sessionId,session.sessionGeneration);
    if(!await settlePending(key,session.sessionId,session.sessionGeneration,data.onResult))return false;
    const base=Math.max(session.sessionVersion??0,versions.get(k)??0);
    const result=await attempt(data,base);
    return result.status==="saved";
  }
  function discard() {
    if(timer!==null)cancel(timer);
    timer=null;
    latest=null;
    urgent=false;
  }
  function flush() {
    if(latest===null)return chain;
    const data=latest;
    discard();
    // Bản cục bộ vẫn tồn tại khi mất mạng. Lần ghi sau gửi lại toàn bộ phiên.
    chain=chain.then(()=>sendOrdered(data)).catch(()=>false);
    return chain;
  }
  function schedule(data,priority) {
    latest=data;
    if(timer!==null){
      if(urgent || !priority)return;
      cancel(timer);
    }
    urgent=priority;
    timer=later(flush,priority?600:15000);
  }
  function clear(remove,identity) {
    discard();
    chain=chain.then(async()=>{
      if(!identity)return remove();
      const {key,sessionId,sessionVersion,sessionGeneration}=identity;
      if(!await settlePending(key,sessionId,sessionGeneration))return false;
      return remove(Math.max(sessionVersion??0,versions.get(token(key,sessionId,sessionGeneration))??0));
    }).catch(()=>false);
    return chain;
  }
  return {schedule,flush,clear,cancelPending:discard,waitForIdle:()=>chain};
}

/** Gửi bản lưu có giới hạn chờ để sự cố mạng không chặn lượt tiếp theo. */
export function sendSession(data) {
  // Callback phản hồi chỉ nằm ở client; tuyệt đối không đưa vào JSON API.
  const { onResult, getExpectedVersion, ...payload } = data;
  // Đọc watermark khi tới lượt gửi, không đọc tại thời điểm hẹn giờ.
  const expectedVersion = typeof getExpectedVersion === "function" ? getExpectedVersion() : payload.session?.sessionVersion;
  payload.baseSessionVersion=expectedVersion;
  if(payload.session)payload.session={...payload.session,sessionVersion:expectedVersion};
  const body=JSON.stringify(payload);
  const report = (value) => {
    try { if (typeof onResult === "function") onResult(value); } catch {
      // Callback giao diện không thay đổi kết quả đã xác nhận của request.
    }
  };
  return fetch("/api/quiz-sessions",{
    method:"PUT",headers:{"Content-Type":"application/json"},body,
    keepalive:new Blob([body]).size<60000,signal:AbortSignal.timeout(10000),
  }).then(async response=>{
    const result=await response.json().catch(()=>({}));
    report({ status: response.ok ? "saved" : response.status === 409 ? "conflict" : response.status < 500 ? "rejected" : "failed",sessionVersion:result.sessionVersion,reason:typeof result.error==="string"?result.error.slice(0,250):undefined });
    return response.ok;
  }).catch(()=>{
    report({ status: "unavailable" });
    return false;
  });
}

/** Retry đúng DELETE khi chưa nhận phản hồi; không retry xung đột CAS thực. */
export async function deleteSession(params, request=fetch){
  for(let attempt=0;attempt<2;attempt++){
    try{
      const response=await request(`/api/quiz-sessions?${params}`,{
        method:"DELETE",signal:AbortSignal.timeout(10000)
      });
      const body=await response.json().catch(()=>({}));
      if(response.ok)return {ok:true};
      if(response.status<500||attempt===1)return {ok:false,reason:body.error};
    }catch{
      if(attempt===1)return {ok:false,reason:"Chưa xác nhận xóa phiên trên máy chủ."};
    }
  }
  return {ok:false};
}
