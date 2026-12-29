"use client";

/**
 * Ngăn kéo Bảng công thức nhanh + Máy tính Casio fx-580VN X + Giấy nháp Mathcha (MathLive)
 * Hỗ trợ:
 *  - Chế độ Drawer 3 tab: Bảng công thức | Casio fx-580VN | Giấy nháp Mathcha
 *  - Chế độ Cửa sổ nổi (Floating Window) ghim ngoài Drawer để vừa đọc câu hỏi vừa tính toán:
 *    + 3 chế độ hiển thị: Chỉ Casio | Chỉ Nháp | Cả 2
 *    + Đổi hướng bố cục khi chọn Cả 2: Ngang (2 cột) ↔ Dọc (trên/dưới)
 *    + Kéo thả vị trí, thu gọn thành pill nổi, hoặc dock lại về Drawer mà không mất dữ liệu
 */

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FaCalculator,
  FaLayerGroup,
  FaTimes,
  FaPenFancy,
  FaThumbtack,
  FaWindowMinimize,
  FaColumns,
  FaGripVertical,
  FaExpandAlt,
  FaCompressAlt,
  FaUndo,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import CasioFx580Calculator, { INITIAL_CASIO_STATE } from "@/components/CasioFx580Calculator";

// Nạp động MathLive ở phía client để tránh lỗi SSR với Custom Element <math-field>
const MathchaScratchpad = dynamic(() => import("@/components/MathchaScratchpad"), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
      Đang khởi tạo giấy nháp công thức Mathcha...
    </div>
  ),
});

const INITIAL_LINE = { id: "line-init-1", latex: "" };

/**
 * Chuyển kết quả hiện tại của máy tính Casio thành chuỗi LaTeX gọn để chèn sang Giấy nháp.
 */
function getCasioInsertLatex(calcState) {
  const res = calcState?.lastResult;
  if (!res || !res.ok) return "";
  if (calcState.mode === "BASE-N") {
    return `\\text{${res.formatted}}_{${calcState.base === "BIN" ? 2 : calcState.base === "OCT" ? 8 : calcState.base === "HEX" ? 16 : 10}}`;
  }
  if (calcState.fractionMode && res.fraction && res.fraction.den > 1) {
    return res.fraction.latex;
  }
  return res.formatted || "";
}

export default function CheatSheetScratchpadDrawer({
  isOpen = false,
  onClose,
  curriculum = [],
  initialChapter = "",
}) {
  const [activeTab, setActiveTab] = useState("formulas"); // "formulas" | "casio" | "scratchpad"
  const [selectedStage, setSelectedStage] = useState(1);
  const [isWideDrawer, setIsWideDrawer] = useState(false);

  // State dùng chung cho cả Drawer và Cửa sổ nổi để bảo toàn dữ liệu khi chuyển layout
  const [calcState, setCalcState] = useState(INITIAL_CASIO_STATE);
  const [scratchLines, setScratchLines] = useState([INITIAL_LINE]);
  const [activeLineId, setActiveLineId] = useState(INITIAL_LINE.id);
  const pendingInsertRef = useRef(null);

  // State quản lý Cửa sổ nổi: null | "casio" | "scratchpad" | "both"
  const [floatingMode, setFloatingMode] = useState(null);
  const [floatingLayout, setFloatingLayout] = useState("horizontal"); // "horizontal" | "vertical"
  const [floatingMinimized, setFloatingMinimized] = useState(false);
  const [floatingPos, setFloatingPos] = useState({ x: 24, y: 80 });
  const dragStateRef = useRef(null);
  const floatingRef = useRef(null);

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

  // Đặt vị trí ban đầu hợp lý bên phải viewport khi mở cửa sổ nổi lần đầu
  useEffect(() => {
    if (!floatingMode || typeof window === "undefined") return;
    const estWidth = floatingMode === "both" && floatingLayout === "horizontal" ? 720 : 380;
    setFloatingPos((prev) => {
      const maxX = Math.max(8, window.innerWidth - Math.min(estWidth, window.innerWidth - 16) - 8);
      const maxY = Math.max(8, window.innerHeight - 120);
      return {
        x: Math.min(Math.max(8, prev.x === 24 ? window.innerWidth - Math.min(estWidth, window.innerWidth - 16) - 24 : prev.x), maxX),
        y: Math.min(Math.max(8, prev.y), maxY),
      };
    });
  }, [floatingMode, floatingLayout]);

  // Xử lý kéo thả thanh tiêu đề cửa sổ nổi bằng pointer events (hỗ trợ cả chuột & cảm ứng)
  useEffect(() => {
    const handlePointerMove = (e) => {
      const d = dragStateRef.current;
      if (!d) return;
      const winW = window.innerWidth;
      const winH = window.innerHeight;
      const boxW = floatingRef.current?.offsetWidth || 340;
      const nextX = Math.max(4, Math.min(winW - Math.min(boxW, winW - 8) - 4, d.startX + (e.clientX - d.originX)));
      const nextY = Math.max(4, Math.min(winH - 52, d.startY + (e.clientY - d.originY)));
      setFloatingPos({ x: nextX, y: nextY });
    };
    const handlePointerUp = () => {
      dragStateRef.current = null;
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const startDrag = (e) => {
    if (e.target.closest("button")) return;
    dragStateRef.current = {
      originX: e.clientX,
      originY: e.clientY,
      startX: floatingPos.x,
      startY: floatingPos.y,
    };
  };

  const activeStageObj = useMemo(() => {
    if (!Array.isArray(curriculum) || curriculum.length === 0) return null;
    return curriculum.find((st) => st.stage === selectedStage) || curriculum[0];
  }, [curriculum, selectedStage]);

  const casioInsertLatex = useMemo(() => getCasioInsertLatex(calcState), [calcState]);

  // Chèn kết quả từ Casio sang Giấy nháp (nếu Mathcha đang mount thì chèn trực tiếp, nếu không thì thêm dòng mới)
  const handleSendCasioToScratchpad = (latexStr) => {
    if (!latexStr) return;
    if (typeof pendingInsertRef.current === "function" && (activeTab === "scratchpad" || floatingMode === "scratchpad" || floatingMode === "both")) {
      pendingInsertRef.current(latexStr);
      return;
    }
    const newId = `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setScratchLines((prev) => {
      // Nếu chỉ có duy nhất 1 dòng trống thì ghi thẳng vào dòng đó cho gọn
      if (prev.length === 1 && !prev[0].latex.trim()) {
        return [{ ...prev[0], latex: latexStr }];
      }
      return [...prev, { id: newId, latex: latexStr }];
    });
    setActiveLineId(newId);
    if (!floatingMode) {
      setActiveTab("scratchpad");
    }
  };

  // Ghim công cụ ra cửa sổ nổi và đóng Drawer
  const handlePinFloating = (mode) => {
    setFloatingMode(mode);
    setFloatingMinimized(false);
    if (onClose) onClose();
  };

  // Thu hồi cửa sổ nổi về lại Drawer
  const handleDockToDrawer = () => {
    if (floatingMode === "casio") setActiveTab("casio");
    else if (floatingMode === "scratchpad" || floatingMode === "both") setActiveTab("scratchpad");
    setFloatingMode(null);
    setFloatingMinimized(false);
  };

  if (!isOpen && !floatingMode) return null;

  const drawerWidthClass = isWideDrawer
    ? "max-w-3xl"
    : activeTab === "casio"
      ? "max-w-md"
      : activeTab === "scratchpad"
        ? "max-w-xl"
        : "max-w-lg";

  return (
    <>
      {/* ===== 1. CHẾ ĐỘ NGĂN KÉO (DRAWER) ===== */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[120] flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
          onClick={onClose}
        >
          <aside
            data-floating-tool="true"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className={`flex h-full w-full ${drawerWidthClass} flex-col bg-white shadow-2xl border-l border-slate-200 text-left transition-all duration-200`}
          >
            {/* Header Drawer */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3.5 py-2.5 bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
                  <FaCalculator className="text-sm" />
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-slate-900 truncate">
                    Công thức, Casio &amp; Nháp
                  </h4>
                  <p className="text-[11px] font-semibold text-slate-500 truncate">
                    Ghim nổi để vừa đọc đề vừa bấm máy / viết nháp
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handlePinFloating(activeTab === "casio" ? "casio" : activeTab === "scratchpad" ? "scratchpad" : "both")}
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-cyan-300 bg-cyan-50 px-2 py-1.5 text-[11px] font-black text-cyan-900 hover:bg-cyan-100 transition"
                  title="Ghim thành cửa sổ nổi bên trên câu hỏi"
                >
                  <FaThumbtack className="text-[10px]" /> Ghim nổi
                </button>
                <button
                  type="button"
                  onClick={() => setIsWideDrawer((v) => !v)}
                  aria-label={isWideDrawer ? "Thu hẹp ngăn kéo" : "Mở rộng ngăn kéo"}
                  className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                  title={isWideDrawer ? "Thu hẹp" : "Mở rộng"}
                >
                  {isWideDrawer ? <FaCompressAlt className="text-xs" /> : <FaExpandAlt className="text-xs" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng bảng công thức và nháp"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                >
                  <FaTimes className="text-sm" />
                </button>
              </div>
            </div>

            {/* Thanh chọn nhanh ghim nổi theo bố cục */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 bg-cyan-50/60 px-3 py-1.5 text-[10px]">
              <span className="font-bold text-slate-600 flex items-center gap-1">
                <FaThumbtack className="text-cyan-700 text-[9px]" /> Ghim cửa sổ nổi:
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handlePinFloating("casio")}
                  className="rounded-md border border-cyan-200 bg-white px-2 py-0.5 font-black text-cyan-900 hover:bg-cyan-100 transition"
                >
                  Chỉ Casio
                </button>
                <button
                  type="button"
                  onClick={() => handlePinFloating("scratchpad")}
                  className="rounded-md border border-blue-200 bg-white px-2 py-0.5 font-black text-blue-900 hover:bg-blue-100 transition"
                >
                  Chỉ Nháp
                </button>
                <button
                  type="button"
                  onClick={() => handlePinFloating("both")}
                  className="rounded-md border border-indigo-300 bg-indigo-600 px-2 py-0.5 font-black text-white hover:bg-indigo-700 transition"
                >
                  Cả 2
                </button>
              </div>
            </div>

            {/* 3 Tab chính */}
            <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-100 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab("formulas")}
                className={`min-h-9 rounded-lg text-[11px] font-black transition flex items-center justify-center gap-1 ${
                  activeTab === "formulas"
                    ? "bg-white text-amber-800 shadow-sm"
                    : "text-slate-600 hover:bg-white/60"
                }`}
              >
                <FaLayerGroup className="text-[10px]" /> Công thức
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("casio")}
                className={`min-h-9 rounded-lg text-[11px] font-black transition flex items-center justify-center gap-1 ${
                  activeTab === "casio"
                    ? "bg-white text-cyan-900 shadow-sm"
                    : "text-slate-600 hover:bg-white/60"
                }`}
              >
                <FaCalculator className="text-[10px]" /> Casio 580
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("scratchpad")}
                className={`min-h-9 rounded-lg text-[11px] font-black transition flex items-center justify-center gap-1 ${
                  activeTab === "scratchpad"
                    ? "bg-white text-blue-800 shadow-sm"
                    : "text-slate-600 hover:bg-white/60"
                }`}
              >
                <FaPenFancy className="text-[10px]" /> Nháp Mathcha
              </button>
            </div>

            {/* Nội dung Tab */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {activeTab === "formulas" &&
                (activeStageObj ? (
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
                ))}

              {activeTab === "casio" && (
                <CasioFx580Calculator
                  state={calcState}
                  onChange={setCalcState}
                  onSendToScratchpad={handleSendCasioToScratchpad}
                />
              )}

              {activeTab === "scratchpad" && (
                <MathchaScratchpad
                  lines={scratchLines}
                  onLinesChange={setScratchLines}
                  activeLineId={activeLineId}
                  onActiveLineChange={setActiveLineId}
                  casioInsertLatex={casioInsertLatex}
                  pendingInsertRef={pendingInsertRef}
                />
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ===== 2. CHẾ ĐỘ CỬA SỔ NỔI ĐA BỐ CỤC ===== */}
      {floatingMode && (
        <div
          ref={floatingRef}
          data-floating-tool="true"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          style={
            floatingMinimized
              ? undefined
              : {
                  left: `${floatingPos.x}px`,
                  top: `${floatingPos.y}px`,
                }
          }
          className={
            floatingMinimized
              ? "fixed bottom-4 right-4 z-[130]"
              : `fixed z-[130] flex flex-col rounded-2xl border border-slate-300 bg-white/95 backdrop-blur-md shadow-2xl overflow-hidden max-w-[calc(100vw-16px)] max-h-[calc(100vh-16px)] ${
                  floatingMode === "both" && floatingLayout === "horizontal"
                    ? "w-[740px]"
                    : floatingMode === "scratchpad"
                      ? "w-[420px]"
                      : "w-[360px]"
                }`
          }
        >
          {floatingMinimized ? (
            <button
              type="button"
              onClick={() => setFloatingMinimized(false)}
              className="flex items-center gap-2 rounded-full border border-cyan-400 bg-slate-900 px-3.5 py-2 text-xs font-black text-white shadow-xl hover:bg-slate-800 transition"
            >
              <FaCalculator className="text-cyan-300" />
              <span>
                {floatingMode === "casio"
                  ? "Casio 580"
                  : floatingMode === "scratchpad"
                    ? "Nháp Mathcha"
                    : "Casio + Nháp"}
              </span>
              <FaExpandAlt className="text-[10px] text-slate-300" />
            </button>
          ) : (
            <>
              {/* Thanh tiêu đề kéo thả & chuyển đổi layout */}
              <div
                onPointerDown={startDrag}
                className="flex flex-wrap items-center justify-between gap-1.5 bg-slate-900 px-2.5 py-1.5 text-white cursor-move select-none"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <FaGripVertical className="text-[10px] text-slate-400 shrink-0" />
                  <div className="flex items-center gap-0.5 rounded-lg bg-slate-800 p-0.5 text-[10px] font-black">
                    <button
                      type="button"
                      onClick={() => setFloatingMode("casio")}
                      className={`rounded-md px-1.5 py-0.5 transition ${
                        floatingMode === "casio"
                          ? "bg-cyan-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Casio
                    </button>
                    <button
                      type="button"
                      onClick={() => setFloatingMode("scratchpad")}
                      className={`rounded-md px-1.5 py-0.5 transition ${
                        floatingMode === "scratchpad"
                          ? "bg-blue-500 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Nháp
                    </button>
                    <button
                      type="button"
                      onClick={() => setFloatingMode("both")}
                      className={`rounded-md px-1.5 py-0.5 transition ${
                        floatingMode === "both"
                          ? "bg-indigo-500 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Cả 2
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {floatingMode === "both" && (
                    <button
                      type="button"
                      onClick={() =>
                        setFloatingLayout((l) => (l === "horizontal" ? "vertical" : "horizontal"))
                      }
                      className="hidden md:inline-flex items-center gap-1 rounded-md bg-slate-800 hover:bg-slate-700 px-1.5 py-1 text-[10px] font-bold text-cyan-200 transition"
                      title={
                        floatingLayout === "horizontal"
                          ? "Đổi sang bố cục xếp dọc"
                          : "Đổi sang bố cục 2 cột ngang"
                      }
                    >
                      <FaColumns className="text-[10px]" />
                      {floatingLayout === "horizontal" ? "Ngang" : "Dọc"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDockToDrawer}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200"
                    title="Gỡ ghim (đưa về ngăn kéo)"
                  >
                    <FaUndo className="text-[9px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFloatingMinimized(true)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200"
                    title="Thu gọn xuống góc màn hình"
                  >
                    <FaWindowMinimize className="text-[9px] -mt-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFloatingMode(null)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-rose-600/90 hover:bg-rose-500 text-white"
                    title="Đóng cửa sổ nổi"
                  >
                    <FaTimes className="text-[10px]" />
                  </button>
                </div>
              </div>

              {/* Thân cửa sổ nổi */}
              <div
                className={`overflow-y-auto p-2.5 gap-2.5 ${
                  floatingMode === "both"
                    ? floatingLayout === "horizontal"
                      ? "grid grid-cols-1 md:grid-cols-[330px_1fr] items-start"
                      : "flex flex-col"
                    : "flex flex-col"
                }`}
              >
                {(floatingMode === "casio" || floatingMode === "both") && (
                  <CasioFx580Calculator
                    state={calcState}
                    onChange={setCalcState}
                    onSendToScratchpad={handleSendCasioToScratchpad}
                    compact
                  />
                )}
                {(floatingMode === "scratchpad" || floatingMode === "both") && (
                  <div className="min-w-0">
                    <MathchaScratchpad
                      lines={scratchLines}
                      onLinesChange={setScratchLines}
                      activeLineId={activeLineId}
                      onActiveLineChange={setActiveLineId}
                      casioInsertLatex={casioInsertLatex}
                      pendingInsertRef={pendingInsertRef}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
