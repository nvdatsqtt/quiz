import { FaBookmark, FaRegBookmark } from "react-icons/fa";

export default function ReadingProgress({
    hasDiagramOrImages, hasMiniLab, quickChecks, correctCheckCount, activeSectionId, scrollToSection,
    readScrollPct, setPinnedFormulaOpen, setAiPanelOpen, showPinnedFormulaCol
}) {
  return (
    <div className="sticky top-0 z-20 -mx-4 sm:-mx-7 px-4 sm:px-7 pt-2 pb-2 mb-4 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 shrink-0">
          {[
            { id: "theory-sec-principles", label: "Nguyên lý" },
            ...(hasDiagramOrImages ? [{ id: "theory-sec-diagram", label: "Sơ đồ" }] : []),
            { id: "theory-sec-formulas", label: "Công thức" },
            ...(hasMiniLab ? [{ id: "theory-sec-lab", label: "Mô phỏng" }] : []),
            { id: "theory-sec-traps", label: "Bẫy thi" },
            ...(quickChecks.length > 0
              ? [
                  {
                    id: "theory-sec-check",
                    label: `Kiểm tra nhanh (${correctCheckCount}/${quickChecks.length})`,
                  },
                ]
              : []),
          ].map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition whitespace-nowrap ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-[11px] font-bold text-slate-400 tabular-nums">
            {readScrollPct}%
          </span>
          <button
            type="button"
            onClick={() => {
              setPinnedFormulaOpen((prev) => {
                const next = !prev;
                if (next) setAiPanelOpen(false);
                return next;
              });
            }}
            className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition whitespace-nowrap ${
              showPinnedFormulaCol
                ? "bg-amber-100 border-amber-300 text-amber-900"
                : "bg-white border-slate-300 text-slate-600 hover:border-amber-300 hover:text-amber-800"
            }`}
            title="Ghim bảng công thức & bẫy thi sang bên phải để tiện đối chiếu khi học"
          >
            {showPinnedFormulaCol ? <FaBookmark className="text-[10px]" /> : <FaRegBookmark className="text-[10px]" />}
            <span>Ghim Công thức</span>
          </button>
        </div>
      </div>
      <div className="mt-1.5 h-0.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-150"
          style={{ width: `${readScrollPct}%` }}
        />
      </div>
    </div>
  );
}
