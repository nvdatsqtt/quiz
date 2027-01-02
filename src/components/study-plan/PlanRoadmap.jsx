import TopicProgress from "../TopicProgress";
/** Hiển thị tiến độ theo kết quả gần nhất, giữ riêng số câu đã gặp và đã đúng. */
export default function PlanRoadmap({view,link,enabled}) {
  const {flow,done,target,goals}=view;
  if(!flow)return null;
  const {topics,phase,current,threshold,provisional}=flow;
  const complete=t=>!t.pending&&t.correct>=t.minimum;
  const stages=[
    ["coverage","Lý thuyết và đúng "+threshold+"% từng chuyên đề",topics.filter(complete).length,topics.length],
    ["variants","Mở rộng "+goals.variant+"% · trộn các chương",done.variant,target.variant],
    ["representatives","Đúng "+goals.rep+"% câu đại diện",done.rep,target.rep],
    ["review","Nắm vững "+goals.mastery+"% đại diện",done.mastery,target.mastery]
  ];
  const practicing=phase==="coverage"||phase==="representatives";
  const goal=t=>phase==="coverage"?t.minimum:t.total;
  const ordered=[...topics].sort((a,b)=>Number(complete(a))-Number(complete(b)));
  return <div className="min-w-0 space-y-3">
    {stages.map(([key,title,n,total],i)=>total>0&&<div key={key} aria-current={phase===key?"step":undefined}
      className={phase===key?"rounded-xl bg-blue-50 p-3 text-blue-950":"px-3 text-slate-700"}>
      <div className="mb-1.5 flex justify-between gap-2 text-sm">
        <span>{i+1}. {title}</span><b className="shrink-0 tabular-nums">{n} / {total}</b>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={n>=total?"h-full bg-emerald-500":"h-full bg-blue-600"} style={{width:Math.min(100,100*n/total)+"%"}}/>
      </div>
    </div>)}
    <p className="px-3 text-xs text-slate-600">Mỗi câu đại diện tính theo lần trả lời gần nhất. Trong {done.mastery} câu đạt mức vững, {provisional} câu đang tạm vững.</p>
    <details className="rounded-xl border border-slate-200 px-3 text-sm">
      <summary className="cursor-pointer py-3 font-bold">Chọn chuyên đề · {topics.filter(t=>!complete(t)).length} chưa đạt bước 1</summary>
      <div className="max-h-96 overflow-y-auto">
        {ordered.map(t=>{
          const canExpand=complete(t)&&view.remaining.variant>0&&t.variantsSeen<t.variants;
          const canStart=enabled&&(canExpand||(practicing&&(t.pending||t.correct<goal(t))));
          const Tag=canStart?"a":"div";
          return <Tag key={t.id} href={canStart?link({topic:t.id}):undefined}
            className={"block border-t py-3 "+(canStart?"text-blue-800 hover:bg-blue-50":"text-slate-600")}>
            <span className="block text-xs">{t.chapter}</span>
            <b>{t.topic}{current?.id===t.id?" · Ưu tiên":""}</b>
            <TopicProgress progress={t} />
            {t.pending?(canStart?"Đọc và kiểm tra →":"Chưa đạt lý thuyết"):canStart?(canExpand?"Luyện biến thể →":"Luyện thêm →"):complete(t)?"Đã đạt bước 1":""}
          </Tag>;
        })}
      </div>
    </details>
  </div>;
}
