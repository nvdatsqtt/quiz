import { FaArrowRight, FaStopCircle } from "react-icons/fa";

/** Nhận nội dung và thao tác gửi, dừng từ khung chat. Giữ bộ gõ tiếng Việt hoàn tất trước khi gửi. */
export default function ChatComposer({value,onChange,onSend,onStop,streaming,expanded,label}) {
  const canSend=Boolean(value.trim())&&!streaming;
  return (
    <div className="flex shrink-0 items-end gap-2 border-t border-slate-200 bg-white p-2.5 pb-[max(.625rem,env(safe-area-inset-bottom))]">
      <textarea
        rows={expanded?2:1}
        aria-label={label}
        placeholder={label}
        title="Enter để gửi, Shift+Enter để xuống dòng"
        value={value}
        onChange={e=>onChange(e.target.value)}
        onKeyDown={e=>{
          if(e.key!=="Enter" || e.shiftKey || e.nativeEvent.isComposing)return;
          e.preventDefault();
          if(canSend)onSend(value);
        }}
        className="min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-base leading-5 text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:text-sm"
      />
      {streaming ? (
        <button type="button" onClick={onStop} className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700">
          <FaStopCircle aria-hidden="true"/> Dừng
        </button>
      ) : (
        <button type="button" disabled={!canSend} onClick={()=>onSend(value)} aria-label="Gửi câu hỏi"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm text-white hover:bg-indigo-700 disabled:opacity-40">
          <FaArrowRight aria-hidden="true"/>
        </button>
      )}
    </div>
  );
}
