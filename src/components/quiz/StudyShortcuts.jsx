import { optionDisplayText, correctOptionText } from "@/lib/quizChoiceIdentity";
import {useMemo, useState} from "react";
import {quickRound,transferRound} from "@/lib/quizReview";
import {needsReview} from "@/lib/learningMastery";
import RichContent from "@/components/RichContent";

const reasons = ["Chưa hiểu","Quên kiến thức","Nhầm khái niệm","Tính sai","Đọc nhầm đề","Đoán đáp án"];
const button = "inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 transition whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";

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
  const [expanded, setExpanded] = useState(false);
  const weak = useMemo(() => bank.filter(q => {
    const stat = stats[q.id];
    return needsReview(stat) || (stat?.lastQuality != null && stat.lastQuality <= 3);
  }), [bank, stats]);
  return <section className="mb-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4 text-slate-800 space-y-3" aria-label="Luyện nhanh theo thời lượng">
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-auto text-xs font-bold uppercase tracking-wider text-slate-500">Luyện nhanh</span>
      {[5,15,30].map(m=><button type="button" className={button} key={m} disabled={loading||!bank.length} onClick={()=>timed(m)}>{m} phút</button>)}
      <button type="button" className={button} disabled={!bank.length} onClick={()=>start({studyMode:"exam",practiceMode:"normal",customQuestions:[...bank].sort(()=>Math.random()-.5).slice(0,30)})}>Thi thử · {Math.min(30,bank.length)} câu</button>
    </div>
    {error&&<p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
      <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs sm:text-sm font-medium text-slate-700">
        <input type="checkbox" className="h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-600" checked={recall} onChange={e=>onRecall(e.target.checked)}/>
        <span>Tự nhớ trước khi hiện đáp án khi luyện</span>
      </label>
    </div>
    <details onToggle={event => setExpanded(event.currentTarget.open)} className="rounded-xl border border-slate-200/80 bg-white px-3.5">
      <summary className="flex cursor-pointer items-center justify-between gap-2 py-2.5 text-sm font-bold text-slate-800">
        <span>Sổ sai</span>
        <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 ring-1 ring-rose-200/70 tabular-nums whitespace-nowrap">
          {weak.length} câu cần củng cố
        </span>
      </summary>
      {expanded && <ReviewList {...{weak, bank, stats, start}} />}
    </details>
  </section>;
}

/** Ghi lý do độc lập với điểm. */
export function Reflect({question,selectedOptionId,hints,onReason,cancel,reason}) {
  if (selectedOptionId === question.correct_option_id) return null;
  const explanation=id=>hints.options[question.options.findIndex(option=>option.id===id)]?.hint;
  return <div data-reflection className="mt-3 space-y-2 text-sm text-slate-800">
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
  </div>;
}

/**
 * @param {object} props Câu yếu, toàn bộ ngân hàng, thống kê và hàm mở lượt luyện.
 * @returns {JSX.Element} Danh sách theo lý do, giới hạn số nút dựng cùng lúc.
 */
function ReviewList({weak, bank, stats, start}) {
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(30);
  const {counts, selected, variants} = useMemo(() => {
    const counts = new Map();
    const selected = [];
    for (const q of weak) {
      const reason = group(q, stats);
      counts.set(reason, (counts.get(reason) || 0) + 1);
      if (!filter || reason === filter) selected.push(q);
    }
    return {counts, selected, variants: transferRound(bank, selected, stats)};
  }, [weak, bank, stats, filter]);

  function group(q, stats) {
    return stats[q.id]?.guessed ? "Đoán đáp án" : stats[q.id]?.reason || "Chưa phân loại";
  }

  return <>
      <div className="flex flex-wrap gap-2 pb-3 pt-1">
        <select aria-label="Lọc lý do sai" className={button} value={filter} onChange={e=>{setFilter(e.target.value);setLimit(30);}}>
          <option value="">Tất cả lý do</option>
          {[...counts].map(([r, count])=><option key={r} value={r}>{r} ({count})</option>)}
        </select>
        {!!variants.length && <button type="button" className={button} onClick={()=>start({practiceMode:"normal",customQuestions:variants})}>Thử {variants.length} biến thể chưa gặp</button>}
        {!!selected.length && <button type="button" className={button} onClick={()=>start({customQuestions:selected.slice(0,20)})}>Ôn {Math.min(20,selected.length)} câu</button>}
      </div>
      <div className="max-h-64 overflow-auto divide-y divide-slate-100">{selected.slice(0, limit).map(q=><button type="button" key={q.id} onClick={()=>start({customQuestions:[q]})} className="block min-h-11 w-full py-2.5 text-left text-sm hover:bg-slate-50 transition"><strong className="text-amber-800">{group(q, stats)} · </strong>{String(q.question || q.question_text).replace(/<[^>]*>/g,"")}</button>)}
        {selected.length > limit && (
          <button type="button" className={button} onClick={() => setLimit(n => n + 30)}>
            Xem thêm {Math.min(30, selected.length - limit)} câu
          </button>
        )}
      </div>
  </>;
}
