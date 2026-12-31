import {useEffect} from "react";

/** Đếm giây khi phiên thi hoạt động, dừng lúc tạm nghỉ và nộp một lần khi hết giờ. */
export function useExamTimer(active,seconds,setSeconds,submit,submitting) {
  useEffect(()=>{
    if (!active) return;
    if (seconds<=0) {
      if (!submitting.current) submit();
      return;
    }
    const timer=setTimeout(()=>setSeconds(n=>Math.max(0,n-1)),1000);
    return ()=>clearTimeout(timer);
  },[active,seconds,setSeconds,submit,submitting]);
}
