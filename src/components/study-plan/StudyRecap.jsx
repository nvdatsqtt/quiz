import {useState} from "react";
import {timeText,dateText,button} from "./PlanForm";
import {learningDay} from "@/lib/learningTime";

const label=s=>dateText(learningDay(s.start))+" · "+timeText(s.start)+"–"+timeText(s.end);

/** Cho xem lại một buổi, giữ mặc định là buổi gần nhất có câu đã làm. */
export default function StudyRecap({recap,link,paused}) {
  const [start,setStart]=useState(null);
  if(!recap?.sessions.length)return null;
  const s=recap.sessions.find(x=>x.start===start)||recap.sessions.at(-1);
  return <section aria-label="Tổng kết buổi học" className="my-4 rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-950">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-base font-bold">{s.end>Date.now()?"Tiến độ buổi này":"Tổng kết buổi học"}</h3>
      <select aria-label="Chọn buổi xem lại" className={button} value={s.start} onChange={e=>setStart(Number(e.target.value))}>
        {recap.sessions.map(x=><option key={x.start} value={x.start}>{label(x)}</option>)}
      </select>
    </div>
    <p className="my-2"><b>Đúng {s.correct}/{s.answered} câu · {s.accuracy}%</b>
      {s.delta!=null && <> · {s.delta>0?"+":""}{s.delta} điểm phần trăm so với buổi có số câu tương đương</>}</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {[["Đã sửa đúng",s.fixed],["Tái sai",s.relapsed],["Chưa chắc",s.uncertain],["Mới vững",s.newlyMastered]].map(([name,n])=>
        <div key={name} className="rounded-xl bg-white p-3"><b className="block text-xl">{n}</b>{name}</div>)}
    </div>
    <p className="mt-2 text-xs">Tính theo lần trả lời độc lập cuối cùng của từng câu trong buổi. Ngày mai có {recap.dueTomorrow} câu đến hạn.</p>
    {s.retry.length>0 && <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <span>{Object.entries(s.reasons).sort((a,b)=>b[1]-a[1]).map(([name,n])=>name+" ("+n+")").join(" · ")}</span>
      {!paused&&<a className={button+" inline-flex items-center"} href={link({recap:s.start})}>Ôn lại {s.retry.length} câu →</a>}
    </div>}
  </section>;
}
