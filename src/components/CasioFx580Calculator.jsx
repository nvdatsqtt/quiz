"use client";

/**
 * Component máy tính khoa học mô phỏng giao diện và luồng phím Casio fx-580VN X (ClassWiz).
 * - Màn hình LCD 2 dòng hiển thị tự nhiên MathIO bằng KaTeX
 * - Chế độ COMP: đầy đủ lượng giác (DEG/RAD), căn/mũ/log/ln/logₐ(b), nCr/nPr, giai thừa, S⇔D phân số, Ans/M
 * - Chế độ BASE-N: quy đổi trực tiếp 4 hệ DEC / BIN / OCT / HEX và toán tử bit AND / OR / XOR / NOT
 * - Toàn bộ state được quản lý từ component cha (state + onChange) để chuyển đổi Drawer ↔ Cửa sổ nổi không mất dữ liệu
 */

import { useCallback, useMemo, useRef } from "react";
import katex from "katex";
import {
  evaluateBaseN,
  evaluateCasioExpression,
  expressionToLatex,
  formatCasioNumber,
} from "@/lib/casioEngine";

export const INITIAL_CASIO_STATE = {
  expr: "",
  cursor: 0,
  mode: "COMP", // "COMP" | "BASE-N"
  base: "DEC", // "DEC" | "BIN" | "OCT" | "HEX"
  angleMode: "DEG", // "DEG" | "RAD"
  shift: false,
  alpha: false,
  ans: 0,
  memory: 0,
  fractionMode: true,
  lastResult: null, // { ok, value?, formatted?, fraction?, bases?, error? }
  history: [], // [{ id, mode, base, expr, formatted, value, fraction }]
  historyIdx: -1,
};

const BASE_OPTIONS = ["DEC", "BIN", "OCT", "HEX"];
const HEX_KEYS = ["A", "B", "C", "D", "E", "F"];
const BIT_OPS = ["AND", "OR", "XOR", "NOT"];

/**
 * Render chuỗi LaTeX sang HTML an toàn bằng KaTeX (không throw lỗi khi biểu thức đang gõ dở).
 * @param {string} latex Chuỗi LaTeX.
 * @returns {string} Chuỗi HTML.
 */
function safeRenderKatex(latex) {
  if (!latex) return "";
  try {
    return katex.renderToString(latex, {
      displayMode: false,
      throwOnError: false,
      strict: "ignore",
    });
  } catch {
    return latex;
  }
}

export default function CasioFx580Calculator({
  state = INITIAL_CASIO_STATE,
  onChange,
  onSendToScratchpad,
  compact = false,
}) {
  const inputRef = useRef(null);

  const update = useCallback(
    (updater) => {
      if (!onChange) return;
      onChange((prev) => (typeof updater === "function" ? updater(prev) : { ...prev, ...updater }));
    },
    [onChange]
  );

  // Chèn chuỗi vào đúng vị trí con trỏ hiện tại và tự động tắt SHIFT/ALPHA sau khi dùng
  const insertText = useCallback(
    (text, cursorOffsetFromEnd = 0) => {
      update((prev) => {
        const cur = Math.max(0, Math.min(prev.cursor ?? prev.expr.length, prev.expr.length));
        const nextExpr = `${prev.expr.slice(0, cur)}${text}${prev.expr.slice(cur)}`;
        const nextCursor = Math.max(0, cur + text.length + cursorOffsetFromEnd);
        return {
          ...prev,
          expr: nextExpr,
          cursor: nextCursor,
          shift: false,
          alpha: false,
          historyIdx: -1,
        };
      });
    },
    [update]
  );

  // Thực thi phép tính khi nhấn phím '=' hoặc phím Enter
  const handleEvaluate = useCallback(() => {
    update((prev) => {
      const exprToEval = (prev.expr || "").trim();
      if (!exprToEval) {
        return { ...prev, shift: false, alpha: false };
      }

      if (prev.mode === "BASE-N") {
        const res = evaluateBaseN(exprToEval, prev.base);
        const entry = res.ok
          ? {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              mode: "BASE-N",
              base: prev.base,
              expr: exprToEval,
              formatted: `${res.formatted} (${prev.base})`,
              latex: exprToEval,
              bases: res.bases,
            }
          : null;
        return {
          ...prev,
          lastResult: res,
          shift: false,
          alpha: false,
          history: entry ? [entry, ...prev.history].slice(0, 12) : prev.history,
          historyIdx: -1,
        };
      }

      const res = evaluateCasioExpression(exprToEval, {
        angleMode: prev.angleMode,
        ans: prev.ans,
        memory: prev.memory,
      });

      const entry = res.ok
        ? {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            mode: "COMP",
            angleMode: prev.angleMode,
            expr: exprToEval,
            formatted: res.formatted,
            latex: res.fraction && res.fraction.den > 1 ? res.fraction.latex : res.formatted,
            value: res.value,
            fraction: res.fraction,
          }
        : null;

      return {
        ...prev,
        ans: res.ok ? res.value : prev.ans,
        lastResult: res,
        fractionMode: true,
        shift: false,
        alpha: false,
        history: entry ? [entry, ...prev.history].slice(0, 12) : prev.history,
        historyIdx: -1,
      };
    });
  }, [update]);

  // Xóa 1 ký tự trước con trỏ (DEL)
  const handleDelete = useCallback(() => {
    update((prev) => {
      const cur = Math.max(0, Math.min(prev.cursor ?? prev.expr.length, prev.expr.length));
      if (cur === 0) return { ...prev, shift: false, alpha: false };
      const nextExpr = `${prev.expr.slice(0, cur - 1)}${prev.expr.slice(cur)}`;
      return {
        ...prev,
        expr: nextExpr,
        cursor: cur - 1,
        shift: false,
        alpha: false,
      };
    });
  }, [update]);

  // Xóa sạch biểu thức (AC)
  const handleAllClear = useCallback(() => {
    update((prev) => ({
      ...prev,
      expr: "",
      cursor: 0,
      lastResult: null,
      shift: false,
      alpha: false,
      historyIdx: -1,
    }));
  }, [update]);

  // Cộng/trừ bộ nhớ M (chỉ áp dụng ở chế độ COMP)
  const handleMemoryOp = useCallback(
    (sign) => {
      update((prev) => {
        if (prev.mode !== "COMP") return { ...prev, shift: false, alpha: false };
        let val = null;
        if (prev.expr.trim()) {
          const r = evaluateCasioExpression(prev.expr, {
            angleMode: prev.angleMode,
            ans: prev.ans,
            memory: prev.memory,
          });
          if (r.ok) val = r.value;
        } else if (prev.lastResult?.ok && typeof prev.lastResult.value === "number") {
          val = prev.lastResult.value;
        }
        if (val === null) return { ...prev, shift: false, alpha: false };
        return {
          ...prev,
          memory: prev.memory + sign * val,
          shift: false,
          alpha: false,
        };
      });
    },
    [update]
  );

  // Chuyển đổi hệ cơ số ở chế độ BASE-N (nếu đang có kết quả thì tự chuyển giá trị sang hệ mới)
  const handleSwitchBase = useCallback(
    (targetBase) => {
      update((prev) => {
        if (prev.base === targetBase) return prev;
        let nextExpr = prev.expr;
        let nextRes = prev.lastResult;
        if (prev.mode === "BASE-N" && prev.lastResult?.ok && prev.lastResult?.bases) {
          const converted = prev.lastResult.bases[targetBase.toLowerCase()];
          nextExpr = converted;
          nextRes = { ...prev.lastResult, formatted: converted };
        } else if (prev.mode === "BASE-N" && prev.expr.trim()) {
          const curRes = evaluateBaseN(prev.expr, prev.base);
          if (curRes.ok) {
            const converted = curRes.bases[targetBase.toLowerCase()];
            nextExpr = converted;
            nextRes = { ...curRes, formatted: converted };
          }
        }
        return {
          ...prev,
          base: targetBase,
          expr: nextExpr,
          cursor: nextExpr.length,
          lastResult: nextRes,
          shift: false,
          alpha: false,
        };
      });
    },
    [update]
  );

  // Điều hướng lịch sử hoặc con trỏ bằng cụm phím mũi tên
  const handleMoveCursor = (delta) => {
    update((prev) => {
      const cur = Math.max(0, Math.min(prev.cursor ?? prev.expr.length, prev.expr.length));
      return {
        ...prev,
        cursor: Math.max(0, Math.min(prev.expr.length, cur + delta)),
      };
    });
  };

  const handleHistoryNav = (dir) => {
    update((prev) => {
      if (!prev.history.length) return prev;
      const nextIdx =
        prev.historyIdx === -1
          ? dir > 0
            ? 0
            : -1
          : Math.max(-1, Math.min(prev.history.length - 1, prev.historyIdx + dir));
      if (nextIdx === -1) return { ...prev, historyIdx: -1 };
      const item = prev.history[nextIdx];
      return {
        ...prev,
        historyIdx: nextIdx,
        expr: item.expr,
        cursor: item.expr.length,
        mode: item.mode,
        base: item.base || prev.base,
      };
    });
  };

  // HTML MathIO cho dòng biểu thức đang nhập
  const exprLatexHtml = useMemo(() => {
    if (!state.expr) return "";
    if (state.mode === "BASE-N") return "";
    return safeRenderKatex(expressionToLatex(state.expr));
  }, [state.expr, state.mode]);

  // HTML kết quả (hỗ trợ chuyển đổi qua lại giữa phân số đẹp S⇔D và số thập phân)
  const resultDisplay = useMemo(() => {
    const res = state.lastResult;
    if (!res) return null;
    if (!res.ok) return { isError: true, text: res.error };

    if (state.mode === "BASE-N") {
      return {
        isError: false,
        isLatex: false,
        text: res.formatted,
        plain: res.formatted,
        latex: res.formatted,
      };
    }

    const useFrac = state.fractionMode && res.fraction && res.fraction.den > 1;
    if (useFrac) {
      return {
        isError: false,
        isLatex: true,
        html: safeRenderKatex(res.fraction.latex),
        plain: res.fraction.text,
        latex: res.fraction.latex,
      };
    }

    return {
      isError: false,
      isLatex: false,
      text: res.formatted,
      plain: res.formatted,
      latex: res.formatted,
    };
  }, [state.lastResult, state.mode, state.fractionMode]);

  // Hỗ trợ gõ bàn phím vật lý ngay trên ô input ẩn/tùy chọn của LCD
  const handleLcdKeyDown = (e) => {
    // Ngăn sự kiện phím nổi lên trang Quiz để không kích hoạt phím tắt A-D/1-4/Space/P/N
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      handleEvaluate();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleAllClear();
    }
  };

  // Xác định phím số có hợp lệ theo hệ cơ số hiện hành ở chế độ BASE-N
  const isDigitDisabled = (d) => {
    if (state.mode !== "BASE-N") return false;
    if (state.base === "BIN") return d !== "0" && d !== "1";
    if (state.base === "OCT") return Number(d) >= 8;
    return false;
  };

  const sciBtnClass =
    "relative flex flex-col items-center justify-center rounded-md bg-slate-800 hover:bg-slate-700 active:scale-95 text-white border border-slate-900 shadow-sm transition select-none";
  const numBtnClass =
    "flex items-center justify-center rounded-md bg-slate-100 hover:bg-white active:scale-95 text-slate-900 font-bold border border-slate-300 shadow-sm transition select-none disabled:opacity-35 disabled:pointer-events-none";
  const opBtnClass =
    "flex items-center justify-center rounded-md bg-slate-200 hover:bg-slate-100 active:scale-95 text-slate-900 font-black border border-slate-300 shadow-sm transition select-none";

  return (
    <div
      className={`rounded-2xl border-2 border-slate-800 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-2.5 shadow-xl text-white ${
        compact ? "text-[11px]" : "text-xs"
      }`}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {/* Header thương hiệu mô phỏng ClassWiz */}
      <div className="flex items-center justify-between px-1 pb-1.5">
        <div className="leading-none">
          <span className="font-black tracking-widest text-[11px] text-slate-100">CASIO</span>
          <span className="ml-1.5 text-[10px] font-semibold italic text-cyan-300">
            fx-580VN X
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-300">
          <span className="rounded bg-slate-700/80 px-1.5 py-0.5 text-cyan-200">
            CLASSWIZ
          </span>
          <button
            type="button"
            onClick={() =>
              update((prev) => ({
                ...prev,
                mode: prev.mode === "COMP" ? "BASE-N" : "COMP",
                lastResult: null,
                shift: false,
                alpha: false,
              }))
            }
            className="rounded border border-cyan-400/50 bg-cyan-950/70 px-1.5 py-0.5 text-cyan-200 hover:bg-cyan-800/70 transition"
            title="Chuyển nhanh giữa Tính toán thường (COMP) và Đổi hệ cơ số (BASE-N)"
          >
            {state.mode}
          </button>
        </div>
      </div>

      {/* Màn hình LCD 2 dòng kiểu Natural-V.P.A.M. */}
      <div
        className="rounded-xl border-2 border-slate-600 bg-[#dce6d5] text-slate-900 px-2.5 py-2 shadow-inner cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Thanh trạng thái LCD */}
        <div className="flex items-center justify-between gap-1 text-[9px] font-black tracking-wider border-b border-slate-500/25 pb-1 mb-1">
          <div className="flex items-center gap-1">
            <span
              className={`px-1 rounded ${
                state.shift ? "bg-slate-900 text-amber-300" : "text-slate-400/60"
              }`}
            >
              S
            </span>
            <span
              className={`px-1 rounded ${
                state.alpha ? "bg-slate-900 text-rose-300" : "text-slate-400/60"
              }`}
            >
              A
            </span>
            <span
              className={`px-1 rounded ${
                state.memory !== 0 ? "bg-slate-900 text-white" : "text-slate-400/60"
              }`}
              title={`Bộ nhớ M = ${formatCasioNumber(state.memory)}`}
            >
              M
            </span>
            <span className="px-1 rounded bg-slate-900/10 text-slate-800">
              {state.mode === "COMP" ? (state.angleMode === "DEG" ? "D" : "R") : state.base}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700">
            <span>{state.mode === "COMP" ? "Math ▲▼" : "BASE-N"}</span>
          </div>
        </div>

        {/* Dòng 1: Biểu thức MathIO (kèm ô input hỗ trợ gõ bàn phím trực tiếp) */}
        <div className="relative min-h-[28px] flex flex-col justify-center">
          {exprLatexHtml && (
            <div
              className="overflow-x-auto text-sm leading-snug text-slate-900 pb-0.5"
              dangerouslySetInnerHTML={{ __html: exprLatexHtml }}
            />
          )}
          <input
            ref={inputRef}
            type="text"
            value={state.expr}
            onChange={(e) =>
              update({
                expr: e.target.value,
                cursor: e.target.selectionStart ?? e.target.value.length,
                historyIdx: -1,
              })
            }
            onSelect={(e) => update({ cursor: e.currentTarget.selectionStart ?? state.expr.length })}
            onKeyDown={handleLcdKeyDown}
            placeholder={
              state.mode === "COMP"
                ? "Nhập biểu thức hoặc bấm phím..."
                : `Nhập số hệ ${state.base} (VD: ${state.base === "HEX" ? "FF AND 0F" : state.base === "BIN" ? "1100 AND 1010" : "255"})`
            }
            aria-label="Màn hình nhập biểu thức Casio"
            className="w-full bg-transparent font-mono text-[11px] text-slate-700/90 placeholder:text-slate-500/70 outline-none"
          />
        </div>

        {/* Dòng 2: Kết quả căn phải */}
        <div className="mt-1 flex items-end justify-between gap-2 min-h-[26px]">
          <div className="flex items-center gap-1">
            {onSendToScratchpad && resultDisplay && !resultDisplay.isError && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSendToScratchpad(resultDisplay.latex || resultDisplay.plain);
                }}
                className="rounded border border-emerald-700/40 bg-emerald-700/15 px-1.5 py-0.5 text-[9px] font-black text-emerald-950 hover:bg-emerald-700/25 transition"
                title="Chèn kết quả này vào dòng đang chọn của Giấy nháp Mathcha"
              >
                → Nháp
              </button>
            )}
          </div>
          <div className="text-right overflow-x-auto max-w-full">
            {resultDisplay ? (
              resultDisplay.isError ? (
                <span className="font-mono text-[11px] font-black text-rose-700">
                  {resultDisplay.text}
                </span>
              ) : resultDisplay.isLatex ? (
                <span
                  className="text-base font-bold text-slate-950"
                  dangerouslySetInnerHTML={{ __html: resultDisplay.html }}
                />
              ) : (
                <span className="font-mono text-base font-black text-slate-950">
                  {resultDisplay.text}
                </span>
              )
            ) : (
              <span className="font-mono text-sm font-bold text-slate-500/50">0</span>
            )}
          </div>
        </div>

        {/* Bảng quy đổi đồng thời 4 hệ khi ở chế độ BASE-N */}
        {state.mode === "BASE-N" && state.lastResult?.ok && state.lastResult?.bases && (
          <div className="mt-1.5 grid grid-cols-2 gap-1 border-t border-slate-500/25 pt-1.5 font-mono text-[10px]">
            {BASE_OPTIONS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSwitchBase(b);
                }}
                className={`flex items-center justify-between gap-1 rounded px-1.5 py-0.5 text-left transition ${
                  state.base === b
                    ? "bg-slate-900 text-[#dce6d5] font-black"
                    : "bg-slate-900/10 text-slate-900 hover:bg-slate-900/20"
                }`}
              >
                <span className="opacity-75">{b}:</span>
                <span className="truncate font-bold">{state.lastResult.bases[b.toLowerCase()]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hàng phím điều khiển trên cùng: SHIFT, ALPHA, Mũi tên, MODE, DEG/RAD */}
      <div className="mt-2 grid grid-cols-5 gap-1.5 items-center">
        <button
          type="button"
          onClick={() => update((p) => ({ ...p, shift: !p.shift, alpha: false }))}
          className={`h-7 rounded-full text-[9px] font-black border transition ${
            state.shift
              ? "bg-amber-400 text-slate-950 border-amber-200 shadow-md shadow-amber-400/30"
              : "bg-slate-700 text-amber-300 border-slate-600 hover:bg-slate-600"
          }`}
        >
          SHIFT
        </button>
        <button
          type="button"
          onClick={() => update((p) => ({ ...p, alpha: !p.alpha, shift: false }))}
          className={`h-7 rounded-full text-[9px] font-black border transition ${
            state.alpha
              ? "bg-rose-400 text-slate-950 border-rose-200 shadow-md shadow-rose-400/30"
              : "bg-slate-700 text-rose-300 border-slate-600 hover:bg-slate-600"
          }`}
        >
          ALPHA
        </button>
        {/* Cụm phím điều hướng mũi tên Replay */}
        <div className="grid grid-cols-3 gap-0.5 rounded-full bg-slate-700/80 p-0.5 border border-slate-600 text-[9px]">
          <button
            type="button"
            onClick={() => handleMoveCursor(-1)}
            className="rounded-full hover:bg-slate-600 text-slate-200"
            title="Lùi con trỏ"
          >
            ◄
          </button>
          <div className="flex flex-col leading-none">
            <button
              type="button"
              onClick={() => handleHistoryNav(1)}
              className="hover:text-cyan-300"
              title="Lịch sử trước"
            >
              ▲
            </button>
            <button
              type="button"
              onClick={() => handleHistoryNav(-1)}
              className="hover:text-cyan-300"
              title="Lịch sử sau"
            >
              ▼
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleMoveCursor(1)}
            className="rounded-full hover:bg-slate-600 text-slate-200"
            title="Tiến con trỏ"
          >
            ►
          </button>
        </div>
        <button
          type="button"
          onClick={() =>
            update((p) => ({
              ...p,
              mode: p.mode === "COMP" ? "BASE-N" : "COMP",
              lastResult: null,
              shift: false,
              alpha: false,
            }))
          }
          className="h-7 rounded-full bg-slate-700 hover:bg-slate-600 text-[9px] font-black text-cyan-200 border border-slate-600"
          title="Chuyển chế độ COMP ↔ BASE-N"
        >
          MODE
        </button>
        <button
          type="button"
          onClick={() =>
            update((p) => ({
              ...p,
              angleMode: p.angleMode === "DEG" ? "RAD" : "DEG",
              shift: false,
              alpha: false,
            }))
          }
          className="h-7 rounded-full bg-slate-700 hover:bg-slate-600 text-[9px] font-black text-emerald-200 border border-slate-600"
          title="Chuyển đơn vị góc Độ (DEG) ↔ Radian (RAD)"
        >
          {state.angleMode}
        </button>
      </div>

      {/* Bàn phím chức năng khoa học (COMP) hoặc hệ cơ số/bit (BASE-N) */}
      {state.mode === "BASE-N" ? (
        <div className="mt-2 space-y-1">
          <div className="grid grid-cols-4 gap-1">
            {BASE_OPTIONS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => handleSwitchBase(b)}
                className={`h-7 rounded-md text-[10px] font-black border transition ${
                  state.base === b
                    ? "bg-cyan-400 text-slate-950 border-cyan-200"
                    : "bg-slate-800 text-cyan-200 border-slate-700 hover:bg-slate-700"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1">
            {HEX_KEYS.map((hk) => (
              <button
                key={hk}
                type="button"
                disabled={state.base !== "HEX"}
                onClick={() => insertText(hk)}
                className="h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-mono font-bold text-amber-200 border border-slate-900 disabled:opacity-30 disabled:pointer-events-none"
              >
                {hk}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1">
            {BIT_OPS.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => insertText(op === "NOT" ? "NOT " : ` ${op} `)}
                className="h-7 rounded-md bg-indigo-950 hover:bg-indigo-900 text-[10px] font-black text-indigo-200 border border-indigo-700/70"
              >
                {op}
              </button>
            ))}
            <button
              type="button"
              onClick={() => insertText("(")}
              className="h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-bold border border-slate-900"
            >
              (
            </button>
            <button
              type="button"
              onClick={() => insertText(")")}
              className="h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-bold border border-slate-900"
            >
              )
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-6 gap-1">
          {/* Hàng khoa học 1 */}
          <button
            type="button"
            onClick={() => insertText("frac(,)", -2)}
            className={`${sciBtnClass} h-8`}
            title="Phân số a/b"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">a/b</span>
            <span className="text-[11px] font-bold leading-none mt-0.5">□⁄□</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("cbrt()", -1) : insertText("sqrt()", -1))}
            className={`${sciBtnClass} h-8`}
            title="Căn bậc 2 (SHIFT: căn bậc 3)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">³√</span>
            <span className="text-[11px] font-bold leading-none mt-0.5">√□</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("^3") : insertText("^2"))}
            className={`${sciBtnClass} h-8`}
            title="Bình phương (SHIFT: lập phương)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">x³</span>
            <span className="text-[11px] font-bold leading-none mt-0.5">x²</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("root(,)", -2) : insertText("^()", -1))}
            className={`${sciBtnClass} h-8`}
            title="Lũy thừa x^□ (SHIFT: căn bậc n)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">□√□</span>
            <span className="text-[11px] font-bold leading-none mt-0.5">x^□</span>
          </button>
          <button
            type="button"
            onClick={() => insertText("logbase(,)", -2)}
            className={`${sciBtnClass} h-8`}
            title="Logarit cơ số bất kỳ logₐ(b)"
          >
            <span className="text-[8px] leading-none text-cyan-300 opacity-90">2,b</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">logₐ□</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("exp()", -1) : insertText("ln()", -1))}
            className={`${sciBtnClass} h-8`}
            title="ln (SHIFT: e^x)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">e^□</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">ln</span>
          </button>

          {/* Hàng khoa học 2 */}
          <button
            type="button"
            onClick={() => (state.shift ? insertText("pow10()", -1) : insertText("log()", -1))}
            className={`${sciBtnClass} h-8`}
            title="log₁₀ (SHIFT: 10^x)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">10^□</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">log</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("abs()", -1) : insertText("!"))}
            className={`${sciBtnClass} h-8`}
            title="Giai thừa x! (SHIFT: trị tuyệt đối Abs)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">Abs</span>
            <span className="text-[11px] font-bold leading-none mt-0.5">x!</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("asin()", -1) : insertText("sin()", -1))}
            className={`${sciBtnClass} h-8`}
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">sin⁻¹</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">sin</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("acos()", -1) : insertText("cos()", -1))}
            className={`${sciBtnClass} h-8`}
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">cos⁻¹</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">cos</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("atan()", -1) : insertText("tan()", -1))}
            className={`${sciBtnClass} h-8`}
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">tan⁻¹</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">tan</span>
          </button>
          <button
            type="button"
            onClick={() => (state.shift ? insertText("P") : insertText("C"))}
            className={`${sciBtnClass} h-8`}
            title="Tổ hợp nCr (SHIFT: chỉnh hợp nPr)"
          >
            <span className="text-[8px] leading-none text-amber-300 opacity-90">nPr</span>
            <span className="text-[10px] font-bold leading-none mt-0.5">nCr</span>
          </button>

          {/* Hàng khoa học 3 */}
          <button
            type="button"
            onClick={() => update((p) => ({ ...p, fractionMode: !p.fractionMode }))}
            className={`${sciBtnClass} h-7 bg-slate-700 hover:bg-slate-600`}
            title="Chuyển đổi kết quả giữa Phân số ↔ Số thập phân (S⇔D)"
          >
            <span className="text-[10px] font-black text-cyan-200">S⇔D</span>
          </button>
          <button
            type="button"
            onClick={() => insertText(",")}
            className={`${sciBtnClass} h-7`}
            title="Dấu phẩy ngăn đối số hàm"
          >
            <span className="text-[11px] font-bold">,</span>
          </button>
          <button
            type="button"
            onClick={() => insertText("(")}
            className={`${sciBtnClass} h-7`}
          >
            <span className="text-[11px] font-bold">(</span>
          </button>
          <button
            type="button"
            onClick={() => insertText(")")}
            className={`${sciBtnClass} h-7`}
          >
            <span className="text-[11px] font-bold">)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              state.shift
                ? update({ memory: 0, shift: false, alpha: false })
                : insertText("M")
            }
            className={`${sciBtnClass} h-7`}
            title="Gọi bộ nhớ M (SHIFT: xóa bộ nhớ MC)"
          >
            <span className="text-[8px] leading-none text-amber-300">MC</span>
            <span className="text-[9px] font-bold leading-none">RCL M</span>
          </button>
          <button
            type="button"
            onClick={() => handleMemoryOp(state.shift ? -1 : 1)}
            className={`${sciBtnClass} h-7`}
            title="Cộng vào bộ nhớ M+ (SHIFT: M-)"
          >
            <span className="text-[8px] leading-none text-amber-300">M-</span>
            <span className="text-[10px] font-bold leading-none">M+</span>
          </button>
        </div>
      )}

      {/* Bàn phím số chuẩn 5 cột */}
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {["7", "8", "9"].map((d) => (
          <button
            key={d}
            type="button"
            disabled={isDigitDisabled(d)}
            onClick={() => insertText(d)}
            className={`${numBtnClass} h-9 text-sm`}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={handleDelete}
          className="h-9 rounded-md bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs border border-amber-600 shadow-sm transition"
        >
          DEL
        </button>
        <button
          type="button"
          onClick={handleAllClear}
          className="h-9 rounded-md bg-rose-500 hover:bg-rose-400 active:scale-95 text-white font-black text-xs border border-rose-600 shadow-sm transition"
        >
          AC
        </button>

        {["4", "5", "6"].map((d) => (
          <button
            key={d}
            type="button"
            disabled={isDigitDisabled(d)}
            onClick={() => insertText(d)}
            className={`${numBtnClass} h-9 text-sm`}
          >
            {d}
          </button>
        ))}
        <button type="button" onClick={() => insertText("×")} className={`${opBtnClass} h-9 text-base`}>
          ×
        </button>
        <button type="button" onClick={() => insertText("÷")} className={`${opBtnClass} h-9 text-base`}>
          ÷
        </button>

        {["1", "2", "3"].map((d) => (
          <button
            key={d}
            type="button"
            disabled={isDigitDisabled(d)}
            onClick={() => insertText(d)}
            className={`${numBtnClass} h-9 text-sm`}
          >
            {d}
          </button>
        ))}
        <button type="button" onClick={() => insertText("+")} className={`${opBtnClass} h-9 text-base`}>
          +
        </button>
        <button type="button" onClick={() => insertText("−")} className={`${opBtnClass} h-9 text-base`}>
          −
        </button>

        <button
          type="button"
          onClick={() => insertText("0")}
          className={`${numBtnClass} h-9 text-sm`}
        >
          0
        </button>
        <button
          type="button"
          disabled={state.mode === "BASE-N"}
          onClick={() =>
            state.shift ? insertText(Math.random().toFixed(3)) : insertText(".")
          }
          className={`${numBtnClass} h-9 text-base flex-col leading-none`}
          title="Dấu chấm thập phân (SHIFT: số ngẫu nhiên)"
        >
          <span className="text-[7px] font-bold text-amber-700">Ran#</span>
          <span>.</span>
        </button>
        <button
          type="button"
          disabled={state.mode === "BASE-N"}
          onClick={() => {
            if (state.shift) insertText("π");
            else if (state.alpha) insertText("e");
            else insertText("*10^");
          }}
          className={`${numBtnClass} h-9 text-[10px] flex-col leading-none`}
          title="×10^x (SHIFT: π, ALPHA: e)"
        >
          <span className="text-[7px] font-bold">
            <span className="text-amber-700">π</span>{" "}
            <span className="text-rose-600">e</span>
          </span>
          <span>×10ˣ</span>
        </button>
        <button
          type="button"
          disabled={state.mode === "BASE-N"}
          onClick={() => insertText("Ans")}
          className={`${numBtnClass} h-9 text-[11px]`}
          title={`Chèn kết quả gần nhất (Ans = ${formatCasioNumber(state.ans)})`}
        >
          Ans
        </button>
        <button
          type="button"
          onClick={handleEvaluate}
          className="h-9 rounded-md bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-slate-950 font-black text-base border border-cyan-600 shadow-sm transition"
        >
          =
        </button>
      </div>

      {/* Lịch sử phép tính rút gọn */}
      {state.history.length > 0 && (
        <div className="mt-2 border-t border-slate-700/80 pt-1.5">
          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 mb-1 px-0.5">
            <span>Lịch sử gần đây</span>
            <button
              type="button"
              onClick={() => update({ history: [], historyIdx: -1 })}
              className="hover:text-rose-300 transition"
            >
              Xóa
            </button>
          </div>
          <div className="max-h-20 overflow-y-auto space-y-1 pr-0.5">
            {state.history.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-md bg-slate-800/80 hover:bg-slate-700/80 px-2 py-1 text-[10px] font-mono cursor-pointer transition"
                onClick={() =>
                  update({
                    expr: item.expr,
                    cursor: item.expr.length,
                    mode: item.mode,
                    base: item.base || state.base,
                  })
                }
                title="Bấm để nạp lại biểu thức"
              >
                <span className="truncate text-slate-300">{item.expr}</span>
                <span className="shrink-0 font-bold text-cyan-300">= {item.formatted}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
