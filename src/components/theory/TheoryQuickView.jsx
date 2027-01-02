import { FaCalculator, FaExclamationTriangle, FaProjectDiagram } from "react-icons/fa";
import RichContent from "@/components/RichContent";
import TheoryDiagram from "@/components/TheoryDiagram";
import QuestionImageGallery from "@/components/QuestionImageGallery";
import TheoryMiniLab from "@/components/TheoryMiniLab";

export default function TheoryQuickView({
    activeTopicData, highlightedAnchor, hasMiniLab, hasDiagramOrImages, headerImage, otherImages = []
}) {
  return (
    <div className="space-y-4">
      <section
        id={`theory-anchor-${activeTopicData.formulaBlocks?.[0]?.anchorCode || "f1"}`}
        data-block-id={activeTopicData.formulaBlocks?.[0]?.id || ""}
        className={`p-3.5 sm:p-4 rounded-xl border space-y-2 transition ${
          highlightedAnchor.startsWith("f")
            ? "bg-amber-100/85 border-amber-400 ring-2 ring-amber-400"
            : "bg-amber-50/65 border-amber-200"
        }`}
      >
        <h5 className="text-xs sm:text-sm font-black uppercase text-amber-950 tracking-wide flex items-center gap-2">
          <FaCalculator className="text-amber-600" />
          <span>Bảng công thức &amp; Quy tắc giải nhanh</span>
        </h5>
        <RichContent
          as="div"
          content={activeTopicData.quickFormulas}
          className="text-sm text-slate-800 leading-relaxed"
        />
      </section>

      <section className="p-3.5 sm:p-4 rounded-xl bg-rose-50/55 border border-rose-200 space-y-1.5">
        <h5 className="text-xs sm:text-sm font-black uppercase text-rose-900 tracking-wide flex items-center gap-2">
          <FaExclamationTriangle className="text-rose-600" /> Bẫy Trắc nghiệm Thường gặp
        </h5>
        <ul className="space-y-1.5 text-sm text-rose-950 leading-relaxed list-none pl-0">
          {(activeTopicData.examTraps || []).map((trap, idx) => {
            const blk = activeTopicData.trapBlocks?.[idx];
            const code = blk?.anchorCode || `t${idx + 1}`;
            const isHl = highlightedAnchor === code;
            return (
              <li
                key={blk?.id || idx}
                id={`theory-anchor-${code}`}
                data-block-id={blk?.id || ""}
                className={`flex items-start gap-2 rounded-lg px-2 py-1 transition ${
                  isHl ? "bg-amber-100/90 ring-2 ring-amber-400" : ""
                }`}
              >
                <span className="mt-0.5 shrink-0 rounded bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-black text-rose-900">
                  {idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <RichContent content={trap} />
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {hasMiniLab && <TheoryMiniLab topic={activeTopicData.topic} />}

      {hasDiagramOrImages && (
        <section className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
          <h5 className="text-xs font-black uppercase text-slate-700 tracking-wide flex items-center gap-2">
            <FaProjectDiagram className="text-blue-600" /> Sơ đồ &amp; Hình minh họa
          </h5>
          {headerImage && <QuestionImageGallery images={[headerImage]} placement="question" />}
          {activeTopicData.diagramKey && (
            <TheoryDiagram diagramKey={activeTopicData.diagramKey} />
          )}
          {otherImages.length > 0 && (
            <QuestionImageGallery images={otherImages} placement="question" />
          )}
        </section>
      )}

      <details
        open={highlightedAnchor.startsWith("p")}
        className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
      >
        <summary className="cursor-pointer text-xs sm:text-sm font-black text-slate-700 select-none">
          Xem thêm: Mở đầu &amp; Nguyên lý cốt lõi chi tiết
        </summary>
        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-800">
          {activeTopicData.contextIntro && (
            <div className="border-l-4 border-blue-600 pl-3 py-1 bg-white rounded-r-lg">
              <RichContent as="div" content={activeTopicData.contextIntro} />
            </div>
          )}
          <ul className="space-y-2 list-none pl-0">
            {(activeTopicData.corePrinciples || []).map((item, idx) => {
              const blk = activeTopicData.principleBlocks?.[idx];
              const code = blk?.anchorCode || `p${idx + 1}`;
              const isHl = highlightedAnchor === code;
              return (
                <li
                  key={blk?.id || idx}
                  id={`theory-anchor-${code}`}
                  data-block-id={blk?.id || ""}
                  className={`flex items-start gap-2 rounded-lg px-2 py-1 transition ${
                    isHl ? "bg-amber-100/90 ring-2 ring-amber-400" : ""
                  }`}
                >
                  <span className="mt-1 shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-black text-blue-800">
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <RichContent content={item} />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </details>
    </div>
  );
}
