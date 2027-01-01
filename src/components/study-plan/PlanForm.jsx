"use client";

import { useState } from "react";
import { defaultSlots, dateSlots } from "@/lib/studyPlan";
import { learningDay } from "@/lib/learningTime";

export const labels={theory:"Chuyên đề",rep:"Câu đại diện",variant:"Biến thể",mastery:"Đại diện đã vững",review:"Ôn lại"};
export const timeText=ms=>new Date(ms).toLocaleTimeString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour:"2-digit",minute:"2-digit"});
export const dateText=date=>date.split("-").reverse().join("/");
export const durationText=n=>Math.floor(n/60)+" giờ "+Math.round(n%60)+" phút";
export const button="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 disabled:opacity-50";
export const primary="rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50";
const field="mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 text-base font-normal text-slate-950";

export async function requestPlan(path="",method="GET",data) {
  const r=await fetch("/api/study-plans"+path,{method,cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const json=await r.json();
  if(!r.ok)throw Error(json.error||"Không thể tải kế hoạch.");
  return json;
}

function Hours({value,onChange}) {
  return <div className="space-y-2">
    {value.map((pair,i)=><div key={i} className="flex items-center gap-2">
      {pair.map((hour,j)=><input key={j} aria-label={`${j?"Kết thúc":"Bắt đầu"} khung ${i+1}`} className={field} type="time" value={hour}
        onChange={e=>onChange(value.map((a,k)=>k===i?a.map((v,l)=>l===j?e.target.value:v):a))}/>)}
      <button className={button} onClick={()=>onChange(value.filter((_,k)=>k!==i))}>Bỏ</button>
    </div>)}
    <button className={button} onClick={()=>onChange([...value,["18:00","19:00"]])}>+ Thêm khung giờ</button>
  </div>;
}

export function Forecast({view}) {
  return <div className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">
    <p>Còn <b>{durationText(view.minutes)}</b> · Tốc độ ước tính {Math.round(view.seconds)} giây/câu.</p>
    <p>Lịch cơ sở cần {durationText(view.needed)} gồm nghỉ và sửa sai.</p>
    {view.needed>view.minutes && <p className="font-bold text-rose-800">Thiếu {durationText(view.needed-view.minutes)}. Ưu tiên đại diện và lý thuyết, cân nhắc thêm buổi.</p>}
    {view.fullNeeded>view.minutes && view.remaining.mastery>0 && <p className="font-semibold text-amber-800">Để đạt cả mức vững cần thêm ít nhất {durationText(view.fullNeeded-view.minutes)} so với quỹ giờ hiện có.</p>}
    {view.remaining.mastery>0 && <p className="text-xs text-slate-600">Đúng liên tiếp 3 phiên độc lập, không đoán hay dùng trợ giúp, được tính tạm vững trong ngày. Sang ngày tiếp theo, cần trả lời đúng thêm để xác nhận vững.</p>}
  </div>;
}

export default function PlanForm({username,subjects,existing,onClose,onSaved}) {
  const today=learningDay();
  const future=existing?.schedule.filter(s=>s.end>Date.now())||[];
  const [subject,setSubject]=useState(existing?.subject||subjects.find(s=>s.name==="Mạng Máy tính")?.name||subjects[0]?.name||"");
  const [form,setForm]=useState(()=>({
    name:existing?.name||"Kế hoạch ôn tập",inherit:existing?.inherit??true,
    start:future[0]?.date||today,end:future.at(-1)?.date||learningDay(Date.now()+6*86400000),
    goals:existing?.goals||{rep:100,variant:80,theory:100,mastery:80},slots:defaultSlots,
    overrides:Object.fromEntries([...new Set(future.map(s=>s.date))].map(day=>[day,future.filter(s=>s.date===day&&!s.busy).map(s=>[timeText(s.start),timeText(s.end)])])),
  }));
  const [date,setDate]=useState(form.start);
  const [preview,setPreview]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  function update(patch) {setForm({...form,...patch});setPreview(null);setError("");}
  async function submit() {
    setBusy(true);setError("");
    try {
      dateSlots(form);
      const edit=!!existing;
      const result=await requestPlan("",edit?"PATCH":"POST",{
        username,subject,input:form,preview:!preview,id:existing?.id,version:existing?.version,action:"adjust",
      });
      if(!preview)setPreview(result);
      else onSaved(existing?.id||result.id);
    } catch(e){setError(e.message);}
    finally{setBusy(false);}
  }
  return <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">{existing?"Điều chỉnh lịch học":"Tạo kế hoạch học tập"}</h2>
      <button className={button} onClick={onClose}>Hủy</button></div>
    <div className="mt-4 grid gap-6 text-sm font-semibold md:grid-cols-2">
      <div className="space-y-3">
        <label className="block">Tên kế hoạch<input className={field} value={form.name} onChange={e=>update({name:e.target.value})}/></label>
        <label className="block">Môn học<select className={field} value={subject} disabled={!!existing} onChange={e=>{setSubject(e.target.value);setPreview(null);}}>
          {subjects.map(s=><option key={s.id}>{s.name}</option>)}</select></label>
        <div className="grid gap-3 sm:grid-cols-2">{["start","end"].map((k,i)=><label key={k}>{i?"Ngày kết thúc":"Ngày bắt đầu"}<input type="date" min={today} className={field} value={form[k]} onChange={e=>{update({[k]:e.target.value});if(!i)setDate(e.target.value);}}/></label>)}</div>
        <p className="pt-2 text-blue-800">Mục tiêu theo phần trăm</p>
        {Object.entries(form.goals).map(([k,n])=><label className="flex items-center justify-between gap-3" key={k}>{labels[k]}
          <input type="number" min="0" max="100" className="h-11 w-20 rounded-lg border border-slate-300 px-2 text-base" value={n} onChange={e=>update({goals:{...form.goals,[k]:Number(e.target.value)}})}/></label>)}
        <label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" disabled={!!existing} checked={form.inherit} onChange={e=>update({inherit:e.target.checked})}/> Kế thừa tiến độ đã có</label>
      </div>
      <div className="space-y-3">
        <p className="text-blue-800">Khung giờ hằng ngày · GMT+7</p>
        <Hours value={form.slots} onChange={slots=>update({slots,overrides:{}})}/>
        <details className="rounded-xl border p-3">
          <summary className="cursor-pointer py-2">Chỉnh riêng theo ngày ({Object.keys(form.overrides).length})</summary>
          <input aria-label="Ngày cần đổi lịch" type="date" className={field} value={date} min={form.start} max={form.end} onChange={e=>setDate(e.target.value)}/>
          <Hours value={form.overrides[date]??form.slots} onChange={v=>update({overrides:{...form.overrides,[date]:v}})}/>
          <button className={button+" mt-2"} onClick={()=>update({overrides:{...form.overrides,[date]:[]}})}>Nghỉ cả ngày</button>
        </details>
        <p className="text-xs font-normal text-slate-500">Hạn học là giờ kết thúc buổi cuối. Sửa khung giờ hằng ngày sẽ thay các ngoại lệ theo ngày. Chỉ tiêu giữ nguyên khi ngân hàng có câu mới.</p>
      </div>
    </div>
    {preview && <div className="mt-5 space-y-3"><h3 className="font-bold">{preview.schedule.length} buổi · Còn {preview.remaining.theory} chuyên đề, {preview.remaining.rep} đại diện, {preview.remaining.variant} biến thể và {preview.remaining.mastery} đại diện cần đạt vững</h3>
      <Forecast view={preview}/>
      <details><summary className="cursor-pointer py-3 text-sm font-bold">Xem phân bổ từng buổi</summary>
        {preview.schedule.map(s=><p key={s.start} className="border-b py-2 text-sm">{dateText(s.date)} · {timeText(s.start)}–{timeText(s.end)} · {Object.entries(s.quota).map(([k,n])=>n+" "+labels[k].toLowerCase()).join(" · ")}</p>)}
      </details></div>}
    {error&&<p role="alert" className="mt-3 text-rose-800">{error}</p>}
    <button className={primary+" mt-4 w-full"} disabled={busy} onClick={submit}>{busy?"Đang tính…":preview?"Xác nhận lưu kế hoạch":"Tính và xem trước"}</button>
  </section>;
}
