import Link from "next/link";
import {useEffect, useState} from "react";
import {dateText, timeText} from "./PlanForm";
import {sessionSummary} from "@/lib/sessionSummary";

export default function SessionProgress({view,results=false}) {
  const [tick, refresh] = useState(0);
  const now = Date.now();
  const {current, next, outside, finished, goal, complete, extra} = sessionSummary(view || {}, view?.liveTimes, now);
  const boundary = current?.end ?? next?.start;
  useEffect(() => {
    if (!boundary) return;
    // Đổi nhãn ngay tại ranh giới buổi, kể cả khi đang đọc lời giải hoặc vừa mở lại tab.
    const update = () => refresh(n => n + 1);
    const timer = setTimeout(update, Math.min(2147483647, Math.max(0, boundary - Date.now())));
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [boundary, tick]);
  if(!view)return null;
  return <div className="mb-3 mt-1 flex w-full flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-950">
    <Link href="/" className="rounded-lg bg-white px-3 py-3 text-blue-800">← Kế hoạch</Link>
    <div className="min-w-0 flex-1">
      {view.flow?.current&&<span className="block">{view.flow.current.topic}</span>}
      {!current ? <>
        <span className="block text-teal-800">Học ngoài giờ · Tổng cộng {outside} lượt trong kế hoạch</span>
        {next && <span className="block">Buổi tiếp theo · {dateText(next.date)} · {timeText(next.start)}–{timeText(next.end)}</span>}
        <span className="block text-slate-600">Kết quả được tính vào kế hoạch</span>
      </> : <>
        <span>Buổi {timeText(current.start)}–{timeText(current.end)} · {complete ? "Đạt mục tiêu lượt · " : ""}
          {goal ? Math.min(finished, goal)+"/"+goal : finished} lượt{extra > 0 && " · Học thêm "+extra+" lượt"}
        </span>
        {goal > 0 && <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-blue-100">
          <div className={complete ? "h-full bg-teal-600" : "h-full bg-blue-600"} style={{width:Math.min(100,100*finished/goal)+"%"}}/>
        </div>}
      </>}
    </div>
    {results&&<button type="button" className="rounded-lg bg-blue-700 px-4 py-3 text-white" onClick={()=>window.location.reload()}>Học lượt tiếp →</button>}
  </div>;
}
