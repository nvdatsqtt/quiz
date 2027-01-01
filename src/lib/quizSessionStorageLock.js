/** Các client hỗ trợ Web Locks dùng chung khóa với đường lưu phiên. Không giả vờ atomic khi trình duyệt không hỗ trợ. */
export async function withSessionStorageLock(key,work,{required=false,locks=globalThis.navigator?.locks}={}){
  if(typeof locks?.request==="function")return locks.request("quiz-session:"+key,{mode:"exclusive"},work);
  if(required)throw Error("Trình duyệt chưa hỗ trợ khóa lưu phiên giữa các tab. Không tự thay thế dữ liệu.");
  return work();
}
