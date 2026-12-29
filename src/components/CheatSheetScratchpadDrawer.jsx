"use client";

/**
 * Ngăn kéo Bảng công thức nhanh (Cheat Sheet) 7 chương & Máy tính / Nháp tính toán an toàn
 * dùng ngay trong màn hình làm Quiz (tự ẩn ở chế độ Thi thử bấm giờ).
 */

import { useEffect, useMemo, useState } from "react";
import { FaCalculator, FaLayerGroup, FaTimes, FaRedo } from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { safeEvalMathExpression } from "@/lib/miniLabs";

const QUICK_SNIPPETS = ["*8", "/8", "2^", "10^6", "256-"];

export default function CheatSheetScratchpadDrawer({
  isOpen = false,
  onClose,
  curriculum = [],
  initialChapter = "",
}) {
  const [activeTab, setActiveTab] = useState("formulas"); // "formulas" | "scratchpad"
  const [selectedStage, setSelectedStage] = useState(1);
  const [expr, setExpr] = useState("");
  const [scratchNote, setScratchNote] = useState("");

  useEffect(() => {
    if (!isOpen || !Array.isArray(curriculum) || curriculum.length === 0) return;
    if (initialChapter) {
      const found = curriculum.find((st) => st.chapter === initialChapter);
      if (found) {
        setSelectedStage(found.stage);
        return;
      }
    }
    setSelectedStage(curriculum[0].stage);
  }, [isOpen, curriculum, initialChapter]);

  const activeStageObj = useMemo(() => {
    if (!Array.isArray(curriculum) || curriculum.length === 0) return null;
    return curriculum.find((st) => st.stage === selectedStage) || curriculum[0];
  }, [curriculum, selectedStage]);

  const calcResult = useMemo(() => {
    if (!expr.trim()) return null;
    return safeEvalMathExpression(expr);
  }, [expr]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200 text-left"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 bg-slate-50">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
              <FaCalculator className="text-sm" />
            </span>
            <div className="min-w-0">
              <h4 className="text-sm font-black text-slate-900 truncate">
                Công thức nhanh &amp; Nháp tính toán
              </h4>
              <p className="text-[11px] font-semibold text-slate-500 truncate">
                Tra cứu nhanh mà không rời câu hỏi hiện tại
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng công thức và nháp"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-2 bg-slate-100 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("formulas")}
            className={`min-h-9 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${
              activeTab === "formulas"
                ? "bg-white text-amber-800 shadow-sm"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <FaLayerGroup className="text-[11px]" /> Bảng công thức
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scratchpad")}
            className={`min-h-9 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${
              activeTab === "scratchpad"
                ? "bg-white text-blue-800 shadow-sm"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <FaCalculator className="text-[11px]" /> Máy tính &amp; Nháp
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === "formulas" ? (
            activeStageObj ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {curriculum.map((st) => (
                    <button
                      key={st.stage}
                      type="button"
                      onClick={() => setSelectedStage(st.stage)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        st.stage === activeStageObj.stage
                          ? "bg-amber-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      Ch.{st.stage}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 space-y-2">
                  <p className="text-xs font-black text-amber-950">
                    {activeStageObj.shortTitle || activeStageObj.chapter}
                  </p>
                  <RichContent
                    as="div"
                    content={activeStageObj.masterFormulaSheet}
                    className="text-xs text-slate-800 leading-relaxed overflow-x-auto"
                  />
                </div>
              </>
            ) : (
              <p className="text-xs font-semibold text-slate-500">
                Môn học này chưa có bảng công thức tổng hợp.
              </p>
            )
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 space-y-2.5">
                <label className="block text-xs font-black text-blue-950">
                  Máy tính biểu thức nhanh (không dùng eval)
                </label>
                <input
                  type="text"
                  value={expr}
                  onChange={(e) => setExpr(e.target.value)}
                  placeholder="Ví dụ: (1000*8)/(10*10^6) hoặc 2^5-2"
                  className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 font-mono text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-400"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SNIPPETS.map((snip) => (
                    <button
                      key={snip}
                      type="button"
                      onClick={() => setExpr((prev) => `${prev}${snip}`)}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] font-bold text-slate-700 hover:bg-blue-100"
                    >
                      {snip}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setExpr("")}
                    className="ml-auto rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                  >
                    Xóa
                  </button>
                </div>
                {calcResult && (
                  <div
                    className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-black ${
                      calcResult.ok
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {calcResult.ok ? `Kết quả = ${calcResult.value}` : calcResult.error}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700">
                    Giấy nháp tính toán (phiên hiện tại)
                  </label>
                  {scratchNote && (
                    <button
                      type="button"
                      onClick={() => setScratchNote("")}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-600"
                    >
                      <FaRedo className="text-[9px]" /> Xóa nháp
                    </button>
                  )}
                </div>
                <textarea
                  rows={8}
                  value={scratchNote}
                  onChange={(e) => setScratchNote(e.target.value)}
                  placeholder={"Ghi nhanh bước giải...\nVD: /27 -> h=5 -> Block=32 -> Host=30"}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
