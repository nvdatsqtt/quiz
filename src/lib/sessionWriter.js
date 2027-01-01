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
  const token=(key,id)=>JSON.stringify([key,id]);
  function sendOrdered(data){
    if(!data?.session)return send(data);
    const k=token(data.key,data.session.sessionId);
    const own=versions.get(k);
    const base=Math.max(data.session.sessionVersion??0,own??0);
    return send({...data,getExpectedVersion:()=>base,onResult:result=>{
      if(result.status==="saved"&&Number.isSafeInteger(result.sessionVersion))versions.set(k,result.sessionVersion);
      data.onResult?.(result);
    }});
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
    chain=chain.then(()=>{
      if(!identity)return remove();
      const {key,sessionId,sessionVersion}=identity;
      return remove(Math.max(sessionVersion??0,versions.get(token(key,sessionId))??0));
    }).catch(()=>false);
    return chain;
  }
  return {schedule,flush,clear,cancelPending:discard};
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
    report({ status: response.ok ? "saved" : response.status === 409 ? "conflict" : "failed",sessionVersion:result.sessionVersion });
    return response.ok;
  }).catch(()=>{
    report({ status: "unavailable" });
    return false;
  });
}
