import Link from "next/link";
import {timeText} from "./PlanForm";

export default function SessionProgress({view,answered=0,results=false}) {
  if(!view)return null;
  const slot=view.next;
  const count=x=>x.rep+x.variant+x.review;
  const finished=slot?count(slot.actual)+Math.max(0,answered-(view.resumedCount||0)):0;
  const goal=slot?count(slot.quota):0;
  return <div className="mb-3 mt-1 flex w-full flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-950">
    <Link href="/" className="rounded-lg bg-white px-3 py-3 text-blue-800">← Kế hoạch</Link>
    {slot&&<div className="min-w-0 flex-1">
      {view.flow?.current&&<span className="block">{view.flow.current.topic}</span>}
      <span>Buổi {timeText(slot.start)}–{timeText(slot.end)} · {finished}/{goal} lượt</span>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-blue-100"><div className="h-full bg-blue-600" style={{width:Math.min(100,100*finished/Math.max(1,goal))+"%"}}/></div>
    </div>}
    {results&&<button type="button" className="rounded-lg bg-blue-700 px-4 py-3 text-white" onClick={()=>window.location.reload()}>Học lượt tiếp →</button>}
  </div>;
}
