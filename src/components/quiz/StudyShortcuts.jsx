import { optionDisplayText, correctOptionText } from "@/lib/quizChoiceIdentity";
import {useState} from "react";
import {quickRound,transferRound} from "@/lib/quizReview";
import {needsReview} from "@/lib/learningMastery";
import RichContent from "@/components/RichContent";
import FeynmanCheckBox from "@/components/FeynmanCheckBox";

const reasons = ["Chưa hiểu","Quên kiến thức","Nhầm khái niệm","Tính sai","Đọc nhầm đề","Đoán đáp án"];
const button = "min-h-11 rounded-xl border border-blue-200 bg-white px-3 text-sm font-bold text-blue-800 hover:bg-blue-100";

/** Chọn phiên theo thời lượng hoặc luyện lại những câu chưa chắc trong môn. */
export function StudyShortcuts({username,subject,bank,stats,start,recall,onRecall}) {
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  async function timed(minutes){
    setLoading(true);
    setError("");
    try{
      const response=await fetch("/api/study-plans?"+new URLSearchParams({username}));
      if(!response.ok)throw Error();
      const {plans}=await response.json();
      const active=plans.filter(p=>p.status==="active"&&p.subject.toLowerCase()===subject.toLowerCase());
      const plan=active.find(p=>p.id===sessionStorage.getItem("current-plan:"+username))||active[0];
      if(plan){
        window.location.assign(location.pathname+"?"+new URLSearchParams({plan:plan.id,minutes}));
        return;
      }
      start({practiceMode:"normal",customQuestions:quickRound(bank,stats,minutes)});
    }catch{setError("Chưa tải được kế hoạch. Hãy thử lại.");}
    finally{setLoading(false);}
  }
  const [filter,setFilter]=useState("");
  const weak=bank.filter(q=>needsReview(stats[q.id]) || (stats[q.id]?.lastQuality!=null && stats[q.id].lastQuality<=3));
  const group=q=>stats[q.id]?.guessed?"Đoán đáp án":stats[q.id]?.reason || "Chưa phân loại";
  const selected=weak.filter(q=>!filter || group(q)===filter);
  const variants=transferRound(bank,selected,stats);
  return <section className="mb-4 rounded-2xl bg-blue-50 p-3 text-slate-800">
    <div className="flex flex-wrap items-center gap-2">
      <strong className="mr-auto">Học ngay</strong>
      {[5,15,30].map(m=><button className={button} key={m} disabled={loading||!bank.length} onClick={()=>timed(m)}>{m} phút</button>)}
      <button className={button} disabled={!bank.length} onClick={()=>start({studyMode:"exam",practiceMode:"normal",customQuestions:[...bank].sort(()=>Math.random()-.5).slice(0,30)})}>Thi thử · {Math.min(30,bank.length)} câu</button>
    </div>
    {error&&<p role="alert">{error}</p>}
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={recall} onChange={e=>onRecall(e.target.checked)}/>Tự nhớ trước khi hiện đáp án khi luyện</label>
    <details className="rounded-xl bg-white px-3">
      <summary className="cursor-pointer py-3 text-sm font-bold">Sổ sai · {weak.length} câu cần củng cố</summary>
      <div className="flex flex-wrap gap-2 pb-3">
        <select aria-label="Lọc lý do sai" className={button} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">Tất cả lý do</option>
          {[...new Set(weak.map(group))].map(r=><option key={r} value={r}>{r} ({weak.filter(q=>group(q)===r).length})</option>)}
        </select>
        {!!variants.length && <button className={button} onClick={()=>start({practiceMode:"normal",customQuestions:variants})}>Thử {variants.length} biến thể chưa gặp</button>}
        {!!selected.length && <button className={button} onClick={()=>start({customQuestions:selected.slice(0,20)})}>Ôn {Math.min(20,selected.length)} câu</button>}
      </div>
      <div className="max-h-64 overflow-auto">{selected.map(q=><button key={q.id} onClick={()=>start({customQuestions:[q]})} className="block min-h-11 w-full border-t py-3 text-left text-sm"><strong className="text-amber-800">{group(q)} · </strong>{String(q.question || q.question_text).replace(/<[^>]*>/g,"")}</button>)}</div>
    </details>
  </section>;
}

/** Ghi lý do độc lập với điểm. Chỉ mở công cụ tự giải thích khi cần. */
export function Reflect({question,selectedOptionId,hints,onReason,cancel,subject,username,reason}) {
  const wrong=selectedOptionId!==question.correct_option_id;
  const explanation=id=>hints.options[question.options.findIndex(option=>option.id===id)]?.hint;
  return <div data-reflection className="mt-3 space-y-2 text-sm text-slate-800">
    {wrong && <>
      <div className="flex flex-wrap gap-1.5">
        <span className="w-full font-bold">Vì sao sai? <span className="font-normal">(có thể bỏ qua)</span></span>
        {reasons.map(r=><button key={r} aria-pressed={reason===r} className={button+" aria-pressed:ring-2 aria-pressed:ring-blue-600"} onClick={()=>{cancel();onReason(reason===r?"":r)}}>{r}</button>)}
      </div>
      <details onToggle={e=>{if(e.currentTarget.open)cancel()}} className="rounded-xl bg-amber-50 px-3">
        <summary className="cursor-pointer py-3 font-bold">Đối chiếu đáp án</summary>
        <p className="font-bold text-rose-800">Lựa chọn của bạn</p><RichContent content={explanation(selectedOptionId)||optionDisplayText(question,selectedOptionId)}/>
        <p className="mt-2 font-bold text-green-800">Đáp án đúng</p><RichContent content={correctOptionText(question)}/>
        {explanation(question.correct_option_id)&&<><p className="mt-2 font-bold">Ý cần nhớ</p><RichContent content={explanation(question.correct_option_id)}/></>}
      </details>
    </>}
    <details className="rounded-xl bg-slate-50 px-3" onToggle={e=>{if(e.currentTarget.open)cancel()}}>
      <summary className="cursor-pointer py-3 font-bold">Tự giải thích bằng lời của mình</summary>
      <FeynmanCheckBox compact subject={subject} username={username} title={question.question} referenceContent={[correctOptionText(question),question.hint_text].join("\n")}/>
    </details>
  </div>;
}
