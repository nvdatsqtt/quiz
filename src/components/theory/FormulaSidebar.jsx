import { FaBookmark, FaCalculator, FaExclamationTriangle, FaTimes } from "react-icons/fa";
import RichContent from "@/components/RichContent";

export default function FormulaSidebar({
    setPinnedFormulaOpen, activeTopicData, setShowChapterMasterSheet, setAiPanelOpen
}) {
  return (
    <aside className="hidden lg:flex lg:w-[340px] xl:w-[390px] shrink-0 flex-col border-l border-slate-200 bg-amber-50/20 overflow-y-auto p-4 space-y-4 text-left">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/80">
        <span className="text-xs font-black uppercase text-amber-950 flex items-center gap-1.5">
          <FaBookmark className="text-amber-600 text-[11px]" /> Ghim tra cứu nhanh
        </span>
        <button
          type="button"
          onClick={() => setPinnedFormulaOpen(false)}
          aria-label="Đóng cột ghim công thức"
          className="w-7 h-7 rounded-lg hover:bg-amber-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition"
        >
          <FaTimes size={12} />
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-white p-3 space-y-1.5 shadow-sm">
        <h6 className="text-[11px] font-black uppercase text-amber-900 flex items-center gap-1.5">
          <FaCalculator className="text-amber-600" /> Công thức cần nhớ
        </h6>
        <RichContent
          as="div"
          content={activeTopicData.quickFormulas}
          className="text-xs text-slate-800 leading-relaxed overflow-x-auto"
        />
      </div>

      {Array.isArray(activeTopicData.examTraps) && activeTopicData.examTraps.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 space-y-1.5">
          <h6 className="text-[11px] font-black uppercase text-rose-900 flex items-center gap-1.5">
            <FaExclamationTriangle className="text-rose-600" /> Bẫy thi cần tránh
          </h6>
          <ul className="list-disc pl-4 space-y-1 text-xs text-rose-950 leading-relaxed">
            {activeTopicData.examTraps.map((trap, idx) => (
              <li key={idx}>
                <RichContent content={trap} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => setShowChapterMasterSheet(true)}
          className="flex-1 min-h-9 px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black transition"
        >
          Công thức cả chương
        </button>
        <button
          type="button"
          onClick={() => {
            setPinnedFormulaOpen(false);
            setAiPanelOpen(true);
          }}
          className="flex-1 min-h-9 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition"
        >
          Hỏi AI bài này
        </button>
      </div>
    </aside>
  );
}
