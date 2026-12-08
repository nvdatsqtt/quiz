"use client";

/**
 * Component hiển thị Sơ đồ Kỹ thuật Vector (SVG) trong Bước 1 Lý thuyết.
 * Hỗ trợ bấm để phóng to toàn màn hình (Lightbox Zoom) và đóng nhanh bằng phím Esc.
 */

import { useEffect, useState } from "react";
import { FaExpandAlt, FaTimes } from "react-icons/fa";
import { DIAGRAM_REGISTRY } from "@/data/mmt-curriculum/diagrams";

export default function TheoryDiagram({ diagramKey }) {
  const [zoomed, setZoomed] = useState(false);
  const entry = diagramKey ? DIAGRAM_REGISTRY[diagramKey] : null;

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setZoomed(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [zoomed]);

  if (!entry) return null;

  return (
    <>
      <figure
        onClick={() => setZoomed(true)}
        title="Bấm để phóng to sơ đồ"
        className="group relative rounded-xl border border-slate-200 bg-white hover:border-blue-400 shadow-sm hover:shadow-md transition cursor-zoom-in overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-slate-50 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-800">{entry.title}</span>
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800/80 text-white text-[11px] font-semibold group-hover:bg-blue-600 transition">
            <FaExpandAlt size={9} /> Phóng to
          </span>
        </div>
        <div className="p-2 sm:p-3 bg-white">{entry.render()}</div>
        {entry.caption && (
          <figcaption className="px-3.5 py-2 text-xs text-slate-600 bg-slate-50/80 border-t border-slate-100 leading-relaxed">
            {entry.caption}
          </figcaption>
        )}
      </figure>

      {/* Lightbox phóng to sơ đồ SVG sắc nét ở kích thước toàn màn hình */}
      {zoomed && (
        <div
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl bg-white rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-900 text-white">
              <span className="text-sm font-bold truncate">{entry.title}</span>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="shrink-0 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                <FaTimes size={12} /> Đóng (Esc)
              </button>
            </div>
            <div className="p-3 sm:p-5 overflow-auto bg-white">{entry.render()}</div>
            {entry.caption && (
              <div className="px-4 py-2.5 bg-slate-100 border-t border-slate-200 text-xs sm:text-sm text-slate-700 font-medium">
                {entry.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
