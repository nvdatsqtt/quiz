"use client";
import StudyRecap from "./StudyRecap";
import { useState, useEffect, useCallback } from "react";
import { listQuizSessions } from "@/lib/quizSessionStorage";
import PlanForm,{labels,button,primary,requestPlan,dateText,timeText,Forecast} from "./PlanForm";

function Slot({item,onBusy}) {
  const past=item.end<=Date.now();
  return <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-3 text-sm">
    <div><b className={item.busy?"text-slate-400 line-through":""}>{timeText(item.start)} – {timeText(item.end)}</b>
      {item.busy?<span> · Nghỉ</span>:<p className="mt-1 text-slate-600">
        {Object.entries(item.quota).map(([k,n])=><span className="mr-3 inline-block" key={k}>{labels[k]} <b>{item.actual[k]}/{n}</b></span>)}
      </p>}
    </div>
    {!past&&<button className={button} onClick={onBusy}>{item.busy?"Học lại buổi này":"Báo bận"}</button>}
  </div>;
}

/** Trang chủ chỉ tải chi tiết đợt đang chọn. Chọn lại kế hoạch sau khi quay về từ phiên học. */
export default function StudyDashboard({username,subjects}) {
  const [plans,setPlans]=useState([]);
  const [view,setView]=useState(null);
  const [mode,setMode]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [resume,setResume]=useState(false);
  const load=useCallback(async chosen=>{
    setError("");setLoading(true);
    try {
      const {plans}=await requestPlan("?"+new URLSearchParams({username}));
      setPlans(plans);
      const id=chosen||plans.find(x=>x.id===sessionStorage.getItem("current-plan:"+username))?.id||plans.find(x=>x.status==="active")?.id||plans[0]?.id;
      if(!id){setView(null);return;}
      const data=await requestPlan("?"+new URLSearchParams({username,id}));
      sessionStorage.setItem("current-plan:"+username,id);
      setView(data);
      const local=listQuizSessions(localStorage,{username,subject:data.subject});
      setResume(local.some(e=>e.session.planId===id));
      const r=await fetch("/api/quiz-sessions?"+new URLSearchParams({username,subject:data.subject}));
      if(r.ok && (await r.json()).entries?.some(e=>e.session.planId===id))setResume(true);
    } catch(e){setError(e.message);}
    finally{setLoading(false);}
  },[username]);
  useEffect(()=>{
    load();
    const refresh=()=>{if(document.visibilityState==="visible")load();};
    document.addEventListener("visibilitychange",refresh);
    const timer=setInterval(refresh,60000);
    return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",refresh);};
  },[load]);
  async function change(action,index) {
    if(loading)return;
    if(action==="refresh"&&!confirm("Thay danh sách đã chốt bằng ngân hàng hiện tại và tính lại mục tiêu theo tỷ lệ đã chọn?"))return;
    setLoading(true);
    try {
      await requestPlan("","PATCH",{username,id:view.id,version:view.version,action,index});
      await load(view.id);
    } catch(e){setError(e.message);setLoading(false);}
  }
  if(mode)return <PlanForm username={username} subjects={subjects} existing={mode==="edit"?view:null}
    onClose={()=>setMode("")} onSaved={id=>{setMode("");load(id);}}/>;
  const slot=view?.next;
  const previous=view?.schedule.filter(s=>!s.busy&&s.end<=Date.now()).at(-1);
  const link=extra=>"/quiz/"+encodeURIComponent(view.subject.toLowerCase())+"?"+new URLSearchParams({plan:view.id,...extra});
  const paused=view?.status==="paused";
  const dates=[...new Set(view?.schedule.map(s=>s.date))];
  const drift=view?.drift;
  return <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6" aria-label="Kế hoạch học tập">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-widest text-blue-700">Kế hoạch học tập</p>
        <h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl">{view?.name||(loading?"Đang tải…":"Bạn muốn học xong khi nào?")}</h2>
        {view&&<p className="mt-1 text-sm text-slate-600">{view.subject} · Hạn {timeText(view.schedule.at(-1).end)} ngày {dateText(view.schedule.at(-1).date)}</p>}
      </div>
      <div className="flex max-w-full flex-wrap gap-2">
        {plans.length>1&&<select className="max-w-full rounded-xl border px-2 text-sm" aria-label="Chọn kế hoạch" value={view?.id||""} onChange={e=>load(e.target.value)}>
          {plans.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>}
        <button className={button} disabled={!subjects.length} onClick={()=>setMode("create")}>+ Tạo kế hoạch</button>
      </div>
    </div>
    {error&&<p role="alert" className="mt-4 text-rose-800">{error} <button className="underline" onClick={()=>load()}>Tải lại</button></p>}
    {view&&<>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {Object.entries(view.target).map(([k,n])=>n>0&&<div key={k}>
            <div className="mb-1.5 flex justify-between gap-2 text-sm"><span>{labels[k]} <span className="text-xs text-slate-500">· {view.goals[k]}%</span></span>
              <b className="tabular-nums">{view.done[k]} / {n}</b></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${k==="mastery"?"bg-emerald-500":"bg-blue-600"}`} style={{width:Math.min(100,100*view.done[k]/n)+"%"}}/>
            </div></div>)}
          <p className="text-xs text-slate-500">Số đã đạt / mục tiêu · {view.total.rep} đại diện và {view.total.variant} biến thể trong phạm vi đã chốt.</p>
        </div>
        <div className="rounded-2xl bg-blue-50 p-4">
          <h3 className="font-bold text-blue-950">{paused?"Đang tạm dừng":view.completed?"Đã đạt mục tiêu":!slot?"Đã hết thời gian":(slot.start>Date.now()?"Buổi tiếp theo":"Đang trong buổi học")+" · "+dateText(slot.date)+" · "+timeText(slot.start)+"–"+timeText(slot.end)}</h3>
          {view.flow&&<div className="mt-3 text-sm text-blue-950">
            <strong>{{coverage:"1 · Học lý thuyết và làm 80% đại diện từng chương",representatives:"2 · Hoàn tất câu đại diện",variants:"3 · Luyện biến thể mới",review:"4 · Ôn để nắm vững",complete:"Hoàn thành"}[view.flow.phase]}</strong>
            <details><summary className="cursor-pointer py-2">Tiến độ từng chương</summary>
              {view.flow.chapters.map(c=><p key={c.chapter} className="mb-2">{c.chapter} · <b>{c.seen}/{c.total}</b> đại diện (mốc {c.minimum}) · còn {c.pending} chuyên đề</p>)}
            </details>
          </div>}
          {slot&&!paused&&!view.completed&&<>
            <div className="my-3 grid grid-cols-2 gap-2 text-sm text-slate-700">
              {Object.entries(slot.quota).map(([k,n])=><span key={k}>{labels[k]} <b>{slot.actual[k]}/{n}</b></span>)}
            </div>
            {view.pendingTopics[0]&&!view.flow?.lesson&&<a href={link({theory:"1"})} className="mb-3 block rounded-xl bg-white px-3 py-3 text-sm font-semibold text-blue-800">Đọc và kiểm tra · {view.pendingTopics[0].topic} →</a>}
            {(resume||view.flow?.lesson||view.ids.length>0)&&<a className={primary+" block text-center"} href={link({})}>{resume?"Tiếp tục lượt học":view.flow?.lesson?"Đọc và kiểm tra · "+view.flow.lesson.topic:"Bắt đầu buổi học · "+view.ids.length+" câu"}</a>}
            <p className="mt-2 text-xs">Thời lượng dự kiến. Lượt có thể ngắn hơn khi đến chuyên đề mới.</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {[5,15,30].map(m=><a key={m} className={button} href={link({minutes:m})}>{m} phút</a>)}
            </div>
          </>}
          {(!slot||paused)&&!view.completed&&<p className="mt-2 text-sm">Bạn có thể đổi thời hạn hoặc mở lại một buổi đã báo bận.</p>}
        </div>
      </div>
      <StudyRecap key={view.id} recap={view.recap} link={link} paused={paused||resume}/>
      {previous&&<p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">Buổi trước · {dateText(previous.date)} {timeText(previous.start)} · {Object.keys(previous.quota).map(k=>labels[k]+" còn "+Math.max(0,previous.quota[k]-previous.actual[k])).join(" · ")}. {slot?"Lịch tiếp theo đã tính phần còn thiếu.":"Đã hết khung học."}</p>}
      <div className="my-4"><Forecast view={view}/></div>
      {(drift.added+drift.removed+drift.changed)>0&&<div className="mb-3 rounded-xl bg-amber-50 p-3 text-sm">Ngân hàng thay đổi · thêm {drift.added}, thiếu {drift.removed}, đã sửa {drift.changed}. Mục tiêu vẫn giữ nguyên. <button className={button} onClick={()=>change("refresh")}>Cập nhật phạm vi</button></div>}
      <details>
        <summary className="cursor-pointer py-3 font-bold text-blue-800">Lịch {view.schedule.length} buổi và tiến độ từng ngày</summary>
        {dates.map(day=>{
          const rows=view.schedule.filter(s=>s.date===day);
          return <div key={day} className="my-3 rounded-xl border p-3">
            <h4 className="mb-2 font-bold">{dateText(day)}</h4>
            <p className="mb-3 text-xs text-slate-600">{Object.keys(labels).filter(k=>k!=="mastery").map(k=>labels[k]+" "+rows.reduce((n,s)=>n+s.actual[k],0)+"/"+rows.reduce((n,s)=>n+s.quota[k],0)).join(" · ")}</p>
            {rows.map(s=><Slot key={s.start} item={s} onBusy={()=>change("busy",view.schedule.indexOf(s))}/>)}
          </div>;
        })}
      </details>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className={button} onClick={()=>setMode("edit")}>Điều chỉnh</button>
        <button className={button} onClick={()=>change("status")}>{paused?"Tiếp tục kế hoạch":"Tạm dừng"}</button>
        <button className={button} disabled={loading} onClick={()=>load(view.id)}>Cập nhật tiến độ</button>
      </div>
    </>}
  </section>;
}
