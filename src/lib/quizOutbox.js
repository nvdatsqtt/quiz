// Gửi tuần tự để đánh giá sửa tay không vượt trước lượt trả lời gốc.
const inFlight = new Map();
const memory = new Map();
const quarantinePrefix=user=>"quiz:quarantined:"+encodeURIComponent(user.toLowerCase())+":";
const prefix = user => "quiz:pending:" + encodeURIComponent(user.toLowerCase()) + ":";

function pending(user) {
  const keys = new Set(memory.keys());
  try {
    for (let i = 0; i < localStorage.length; i++) keys.add(localStorage.key(i));
  } catch {}
  return [...keys].filter(k => k?.startsWith(prefix(user))).sort();
}

/** Phiên conflict không được chọn khi còn lượt ghi chưa thể xác minh. */
export function pendingSessionOutbox(user,historyIds){
  if(!user)return [];
  const refs=new Set(historyIds.map(id=>"history:"+id));
  return pending(user).flatMap(key=>{
    try{
      const body=memory.get(key)||localStorage.getItem(key);
      if(!body)return [];
      const parsed=JSON.parse(body);
      const ref=typeof parsed.sourceRef==="string"&&parsed.sourceRef.startsWith("variant:")?"history:"+parsed.sourceRef.split(":")[2]:parsed.sourceRef;
      return refs.has(ref)?[{key,sourceRef:parsed.sourceRef}]:[];
    }catch{return [{key,sourceRef:"unknown"}]}
  });
}
export function quarantinedQuizOutbox(user){
  if(!user)return [];
  try{
    return Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k?.startsWith(quarantinePrefix(user)));
  }catch{return [];}
}
function notify(user) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quiz-sync", { detail: { user, count: pending(user).length,quarantined:quarantinedQuizOutbox(user).length } }));
  }
}

/** Thử gửi lại theo thứ tự tạo. Chỉ xóa sau khi API xác nhận giao dịch đã hoàn tất. */
export async function flushQuizOutbox(user, send = fetch) {
  if (!user) return false;
  const userKey = user.toLowerCase();
  if (inFlight.has(userKey)) return inFlight.get(userKey);
  const flush = async () => {
    for (const key of pending(user)) {
      const body = memory.get(key) || localStorage.getItem(key);
      if (!body) continue;
      const res = await send("/api/question-stats", {
        method: "POST", headers: { "Content-Type": "application/json" }, body,
        signal: AbortSignal.timeout(15000),
      });
      const response=await res.json();
      if(res.status===409&&["SESSION_GENERATION_RETIRED","REVIEW_CONFLICT"].includes(response.code)){
        // Giữ nguyên payload cũ trong vùng đối chiếu, không thử lại lên generation mới.
        // Nếu không thể xác nhận đã lưu backup thì tuyệt đối không xóa pending.
        try{
          const backupKey=quarantinePrefix(user)+key.slice(prefix(user).length);
          const previous=localStorage.getItem(backupKey);
          if(previous!==null&&JSON.parse(previous).body!==body)return false;
          if(previous===null)localStorage.setItem(backupKey,JSON.stringify({body,reason:response.error,quarantinedAt:new Date().toISOString()}));
          if(JSON.parse(localStorage.getItem(backupKey)).body!==body)return false;
          localStorage.removeItem(key);
          memory.delete(key);
          continue;
        }catch{return false;}
      }
      if (!res.ok || !response.success) return false;
      try { localStorage.removeItem(key); } catch {}
      memory.delete(key);
    }
    return true;
  };
  const task = flush().catch(() => false).finally(() => {
    inFlight.delete(userKey);
    notify(user);
  });
  inFlight.set(userKey, task);
  return task;
}

let seq = 0;
/** Ghi nội dung POST vào bộ nhớ đệm trước khi gửi. Trả về trạng thái lưu của riêng lượt này. */
export async function queueQuizStats(payload, send = fetch) {
  const { username } = payload;
  const requestId = Date.now() + "-" + String(seq++).padStart(8, "0") + "-" + crypto.randomUUID();
  const key = prefix(username) + requestId;
  const answeredAt = payload.answeredAt && Number.isFinite(Date.parse(payload.answeredAt))
    ? new Date(payload.answeredAt).toISOString() : new Date().toISOString();
  // Lưu nguyên payload của phiên (ID phương án và revision) trước khi gửi.
  // Retry luôn dùng chính chuỗi này và requestId cũ, không tạo lại lựa chọn từ câu đang hiển thị.
  const body = JSON.stringify({ ...payload, requestId, answeredAt });
  memory.set(key, body);
  try { localStorage.setItem(key, body); } catch {}
  if (await flushQuizOutbox(username, send) && memory.has(key)) await flushQuizOutbox(username, send);
  // Bản bị fence đã chuyển sang quarantine, không được báo "đã ghi" cho caller.
  return !memory.has(key)&&!quarantinedQuizOutbox(username).includes(quarantinePrefix(username)+requestId);
}
