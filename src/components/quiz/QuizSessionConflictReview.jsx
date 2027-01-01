"use client";
import {useMemo,useState} from "react";
import {compareSessionVersions,validConflictPair} from "@/lib/quizSessionConflict";
import {resolveSessionConflictClient} from "@/lib/quizSessionConflictClient";
import {pendingSessionOutbox} from "@/lib/quizOutbox";
function formatTime(ms){
  return Number.isFinite(ms)&&ms>0?new Intl.DateTimeFormat("vi-VN",{dateStyle:"short",timeStyle:"medium"}).format(new Date(ms)):"Không rõ";
}
function Summary({title,value}){
  return <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
    <p className="font-bold text-slate-900">{title}</p>
    <p>Cập nhật: <strong>{formatTime(value.updatedAt)}</strong></p>
    <p>Câu hiện tại: {value.current??"?"}/{value.total} · Đã trả lời: {value.answered} · Bỏ qua: {value.skipped}</p>
    <p>Đánh giá: {value.rated} · Lượt ôn lại: {value.repeats} · Revision phiên: {value.version??"?"}</p>
    <p className="break-all text-xs text-slate-600">ID phiên: {value.id||"Không rõ"} · ID lịch sử: {value.historyId||"Không rõ"}</p>
  </div>;
}
function Detail({row}){
  if(!row)return <p className="text-slate-400">Không ghép được lượt tương ứng</p>;
  return <div className="min-w-0 space-y-1">
    <p className="font-bold">Lượt {row.index}{row.repeat?" · ôn lại":""} · revision {row.revision??"?"}</p>
    <p className="break-words">{row.question||"Không có snapshot nội dung để đối chiếu"}</p>
    <p>{row.skipped?"Bỏ qua":row.answered?"Đã trả lời":"Chưa trả lời"}{row.correct===true?" · Đúng":row.correct===false?" · Sai":""}{row.flagged?" · Đánh dấu":""}</p>
    {row.selectedText&&<p className="break-words">Đã chọn: {row.selectedText}</p>}
    {row.selectedId&&!row.selectedText&&<p className="text-xs text-amber-800">Không xác minh được text của ID đã chọn</p>}
    {row.rating!=null&&<p>Đánh giá: {row.rating?.quality??"Có đánh giá lưu"}</p>}
    <p>Thời gian: {row.timeSpent}s</p>
  </div>;
}
export default function QuizSessionConflictReview({localEntry,remoteEntry,onResolved,onClose,sessionWriter}){
  const local=localEntry.session,remote=remoteEntry.session,key=localEntry.key;
  const comparison=useMemo(()=>compareSessionVersions(local,remote),[local,remote]);
  const [all,setAll]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
  const [resolution,setResolution]=useState(null);
  const [confirmChoice,setConfirmChoice]=useState(null);
  const canChoose=validConflictPair(key,local,remote);
  const visible=all?comparison.rows:comparison.rows.filter(r=>r.kind!=="same");
  async function choose(choice){
    if(busy||!canChoose)return;
    if(pendingSessionOutbox(local.username,[local.historyId,remote.historyId]).length){
      setMessage("Còn lượt thống kê chưa xác minh trong hàng chờ. Giữ nguyên hai bản; hãy kiểm tra đồng bộ trước khi chọn.");
      return;
    }
    if(confirmChoice!==choice){setConfirmChoice(choice);return;}
    const attempt=resolution??{id:crypto.randomUUID(),choice};
    if(attempt.choice!==choice){setMessage("Đã gửi lần chọn trước; hãy tải lại để xác minh trước khi đổi lựa chọn.");return;}
    setResolution(attempt);setBusy(true);setMessage("");
    try{
      sessionWriter.cancelPending?.();
      await sessionWriter.waitForIdle?.();
      const result=await resolveSessionConflictClient({storage:window.localStorage,key,local,remote,choice,resolutionId:attempt.id});
      if(result.ok){onResolved(result);return;}
      setMessage(result.reason);
    }finally{setBusy(false);setConfirmChoice(null);}
  }
  return <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-900/60 p-2 sm:p-6" role="dialog" aria-modal="true" aria-label="Đối chiếu tiến trình">
    <section className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-4 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-black text-slate-900">Đối chiếu hai bản tiến trình</h2><p className="text-sm text-slate-600">Bản lưu trên thiết bị và bản máy chủ chưa đồng nhất. Không tự cộng điểm hoặc ghép câu trùng tên.</p></div>
        <button disabled={busy} type="button" onClick={onClose} className="rounded-lg border px-3 py-2">Đóng</button>
      </header>
      <div className="my-4 grid gap-2 sm:grid-cols-2"><Summary title="Thiết bị này" value={comparison.local}/><Summary title="Máy chủ" value={comparison.remote}/></div>
      {!comparison.aligned&&<p className="mb-3 rounded bg-amber-50 p-2 text-sm text-amber-900">Hai bản khác danh tính/nội dung hoặc thứ tự lượt không xác minh được. Hiển thị riêng từng lượt, không so sánh sai câu.</p>}
      <label className="mb-2 flex gap-2 text-sm"><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/> Hiện cả {comparison.rows.length} lượt (mặc định chỉ hiển thị khác biệt)</label>
      <div className="space-y-2 text-sm">{visible.length?visible.map((r,i)=><div key={i} className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-2"><Detail row={r.local}/><Detail row={r.remote}/></div>):<p>Không khác lựa chọn từng lượt trong phần đã ghép.</p>}</div>
      {!canChoose&&<p className="mt-3 text-amber-900">Bản lưu thiếu danh tính hoặc lịch sử; chỉ xem, chưa thể chọn tự động.</p>}
      {message&&<p role="alert" className="mt-3 rounded bg-amber-100 p-3 text-sm text-amber-950">{message}</p>}
      {confirmChoice&&<div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
        <p className="font-bold">Xác nhận giữ bản {confirmChoice==="local"?"thiết bị":"máy chủ"}?</p>
        <p className="text-sm">Cả hai bản được sao lưu. Phiên đã chốt điểm hoặc lượt đã ghi mâu thuẫn sẽ bị từ chối; thiết bị cũ không được ghi đè.</p>
        <button disabled={busy} type="button" onClick={()=>choose(confirmChoice)} className="mr-2 mt-2 rounded bg-amber-800 px-3 py-2 font-bold text-white">Xác nhận lựa chọn</button>
        <button disabled={busy} type="button" onClick={()=>setConfirmChoice(null)} className="mt-2 rounded border px-3 py-2">Hủy</button>
      </div>}
      <footer className="mt-4 flex flex-wrap gap-2">
        <button disabled={!canChoose||busy||(resolution&&resolution.choice!=="local")} type="button" onClick={()=>setConfirmChoice("local")} className="min-h-11 rounded-lg bg-blue-700 px-4 font-bold text-white disabled:opacity-40">Giữ bản thiết bị</button>
        <button disabled={!canChoose||busy||(resolution&&resolution.choice!=="remote")} type="button" onClick={()=>setConfirmChoice("remote")} className="min-h-11 rounded-lg border border-blue-700 px-4 font-bold text-blue-800 disabled:opacity-40">Giữ bản máy chủ</button>
      </footer>
    </section>
  </div>;
}
