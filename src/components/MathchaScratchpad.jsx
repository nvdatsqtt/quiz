"use client";

/**
 * Component Giấy nháp công thức trực quan kiểu Mathcha sử dụng thư viện MathLive (<math-field>).
 * - Bắt buộc nạp qua next/dynamic(..., { ssr: false }) để tránh lỗi SSR trên Next.js 14.
 * - Hỗ trợ nhiều dòng công thức (blocks), thanh công cụ nút bấm chèn nhanh phân số, căn, mũ,
 *   ký hiệu đặc biệt, tổ hợp, logarit và đơn vị mạng máy tính.
 * - Mọi nút trên thanh công cụ dùng onMouseDown preventDefault để không làm mất con trỏ đang gõ.
 */

import { useEffect, useRef, useState } from "react";
import { FaPlus, FaTrash, FaKeyboard, FaRedo, FaCalculator } from "react-icons/fa";
import "mathlive/fonts.css";

// Danh sách nhóm nút chèn nhanh theo phong cách Mathcha
const TOOLBAR_GROUPS = [
  {
    id: "basic",
    label: "Cơ bản",
    items: [
      { label: "a/b", title: "Phân số", latex: "\\frac{#@}{#?}" },
      { label: "√□", title: "Căn bậc hai", latex: "\\sqrt{#@}" },
      { label: "ⁿ√□", title: "Căn bậc n", latex: "\\sqrt[#?]{#@}" },
      { label: "xⁿ", title: "Lũy thừa", latex: "{#@}^{#?}" },
      { label: "xₙ", title: "Chỉ số dưới", latex: "{#@}_{#?}" },
      { label: "( )", title: "Ngoặc tròn co giãn", latex: "\\left(#@\\right)" },
      { label: "|x|", title: "Giá trị tuyệt đối", latex: "\\left|#@\\right|" },
      { label: "2×2", title: "Ma trận 2×2", latex: "\\begin{pmatrix}#? & #? \\\\ #? & #?\\end{pmatrix}" },
    ],
  },
  {
    id: "symbols",
    label: "Ký hiệu",
    items: [
      { label: "×", title: "Nhân", latex: "\\times " },
      { label: "÷", title: "Chia", latex: "\\div " },
      { label: "±", title: "Cộng trừ", latex: "\\pm " },
      { label: "≈", title: "Xấp xỉ", latex: "\\approx " },
      { label: "≠", title: "Khác", latex: "\\neq " },
      { label: "≤", title: "Nhỏ hơn hoặc bằng", latex: "\\le " },
      { label: "≥", title: "Lớn hơn hoặc bằng", latex: "\\ge " },
      { label: "→", title: "Suy ra / ánh xạ", latex: "\\to " },
      { label: "⇒", title: "Kéo theo", latex: "\\Rightarrow " },
      { label: "⇔", title: "Tương đương", latex: "\\Leftrightarrow " },
      { label: "∞", title: "Vô cực", latex: "\\infty " },
      { label: "π", title: "Số Pi", latex: "\\pi " },
      { label: "°", title: "Độ", latex: "^\\circ " },
      { label: "∈", title: "Thuộc", latex: "\\in " },
      { label: "∪", title: "Hợp", latex: "\\cup " },
      { label: "∩", title: "Giao", latex: "\\cap " },
    ],
  },
  {
    id: "netcalc",
    label: "Mạng & GT",
    items: [
      { label: "log₂", title: "Logarit cơ số 2", latex: "\\log_{2}\\left(#@\\right)" },
      { label: "logₐ", title: "Logarit cơ số bất kỳ", latex: "\\log_{#?}\\left(#@\\right)" },
      { label: "Σ", title: "Tổng Sigma", latex: "\\sum_{#?}^{#?}" },
      { label: "∫", title: "Tích phân", latex: "\\int_{#?}^{#?}" },
      { label: "lim", title: "Giới hạn", latex: "\\lim_{#? \\to #?}" },
      { label: "Cₙᵏ", title: "Tổ hợp", latex: "\\binom{#?}{#?}" },
      { label: "2ⁿ-2", title: "Số host khả dụng", latex: "2^{#?}-2" },
      { label: "bit", title: "Đơn vị bit", latex: "\\text{bit}" },
      { label: "Byte", title: "Đơn vị Byte", latex: "\\text{Byte}" },
      { label: "bps", title: "Đơn vị bps", latex: "\\text{bps}" },
      { label: "Mbps", title: "Đơn vị Mbps", latex: "\\text{Mbps}" },
    ],
  },
];

/**
 * Tạo một dòng nháp mới với ID duy nhất.
 * @param {string} latex Nội dung LaTeX khởi tạo.
 * @returns {{id: string, latex: string}}
 */
export function createScratchLine(latex = "") {
  return {
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    latex,
  };
}

/**
 * Bọc custom element <math-field> của MathLive để đồng bộ an toàn với React 18.
 */
function MathFieldRow({
  line,
  index,
  isActive,
  canDelete,
  mlReady,
  registerRef,
  onFocusLine,
  onChangeLatex,
  onAddBelow,
  onDelete,
}) {
  const mfRef = useRef(null);

  useEffect(() => {
    const mf = mfRef.current;
    if (!mf || !mlReady) return;
    registerRef(line.id, mf);

    // Không tự động bật bàn phím ảo che mất màn hình trên desktop
    mf.mathVirtualKeyboardPolicy = "manual";
    mf.smartMode = true;
    mf.smartSuperscript = true;

    const handleInput = () => {
      onChangeLatex(line.id, mf.value);
    };

    const handleFocus = () => {
      onFocusLine(line.id);
    };

    const handleKeyDown = (e) => {
      // Cô lập sự kiện phím khỏi trình lắng nghe phím tắt của trang Quiz
      e.stopPropagation();
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onAddBelow(line.id);
      }
    };

    mf.addEventListener("input", handleInput);
    mf.addEventListener("focus", handleFocus);
    mf.addEventListener("keydown", handleKeyDown);

    return () => {
      mf.removeEventListener("input", handleInput);
      mf.removeEventListener("focus", handleFocus);
      mf.removeEventListener("keydown", handleKeyDown);
      registerRef(line.id, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line.id, mlReady]);

  // Đồng bộ khi state latex thay đổi từ bên ngoài (VD: chèn kết quả Casio hoặc xóa nháp)
  useEffect(() => {
    const mf = mfRef.current;
    if (mf && mf.value !== line.latex) {
      mf.value = line.latex;
    }
  }, [line.latex]);

  return (
    <div
      className={`group flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition ${
        isActive
          ? "border-blue-400 bg-white ring-2 ring-blue-100"
          : "border-slate-200 bg-slate-50/70 hover:border-slate-300"
      }`}
    >
      <span className="w-5 shrink-0 text-center font-mono text-[10px] font-bold text-slate-400 select-none">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <math-field
          ref={mfRef}
          style={{
            width: "100%",
            display: "block",
            fontSize: "1rem",
            padding: "4px 6px",
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#0f172a",
          }}
        >
          {line.latex}
        </math-field>
      </div>
      {canDelete && (
        <button
          type="button"
          onClick={() => onDelete(line.id)}
          title="Xóa dòng này"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition opacity-70 group-hover:opacity-100"
        >
          <FaTrash className="text-[10px]" />
        </button>
      )}
    </div>
  );
}

export default function MathchaScratchpad({
  lines = [],
  onLinesChange,
  activeLineId,
  onActiveLineChange,
  casioInsertLatex = "",
  pendingInsertRef = null,
}) {
  const [activeGroup, setActiveGroup] = useState("basic");
  const [mlReady, setMlReady] = useState(
    () => typeof window !== "undefined" && Boolean(window.customElements?.get("math-field"))
  );
  const fieldRefs = useRef(new Map());

  // Nạp module mathlive phía trình duyệt để tránh lỗi webpack node:null của mathlive@0.112+ khi SSR
  useEffect(() => {
    let mounted = true;
    const initMathLive = async () => {
      if (typeof window === "undefined") return;
      if (!window.customElements?.get("math-field")) {
        await import(/* webpackIgnore: false */ "mathlive");
      }
      if (window.MathfieldElement) {
        window.MathfieldElement.soundsDirectory = null;
      }
      if (mounted) setMlReady(true);
    };
    initMathLive().catch((err) => {
      console.error("Không thể khởi tạo MathLive:", err);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const currentLineId = activeLineId || lines[0]?.id || null;

  const registerRef = (id, node) => {
    if (node) fieldRefs.current.set(id, node);
    else fieldRefs.current.delete(id);
  };

  // Chèn đoạn LaTeX vào dòng đang được chọn (tự focus nếu cần)
  const insertLatexAtActive = (latex) => {
    if (!latex) return;
    let targetId = currentLineId;
    if (!targetId && lines.length > 0) targetId = lines[0].id;
    const mf = targetId ? fieldRefs.current.get(targetId) : null;
    if (mf && typeof mf.executeCommand === "function") {
      mf.focus();
      mf.executeCommand(["insert", latex, { focus: true, feedback: true }]);
      onLinesChange?.((prev) =>
        prev.map((l) => (l.id === targetId ? { ...l, latex: mf.value } : l))
      );
    } else if (lines.length === 0) {
      const nl = createScratchLine(latex.replace(/#@|#\?/g, ""));
      onLinesChange?.([nl]);
      onActiveLineChange?.(nl.id);
    }
  };

  // Cho phép component cha (nút "→ Nháp" trên Casio) chèn trực tiếp vào dòng hiện tại
  useEffect(() => {
    if (!pendingInsertRef) return;
    pendingInsertRef.current = insertLatexAtActive;
  });

  const handleToggleVirtualKeyboard = () => {
    if (typeof window === "undefined" || !window.mathVirtualKeyboard) return;
    const targetId = currentLineId || lines[0]?.id;
    const mf = targetId ? fieldRefs.current.get(targetId) : null;
    if (mf) mf.focus();
    const kb = window.mathVirtualKeyboard;
    if (kb.visible) kb.hide();
    else kb.show();
  };

  const handleAddLine = (afterId = null) => {
    const newLine = createScratchLine("");
    onLinesChange?.((prev) => {
      if (!afterId) return [...prev, newLine];
      const idx = prev.findIndex((l) => l.id === afterId);
      if (idx === -1) return [...prev, newLine];
      return [...prev.slice(0, idx + 1), newLine, ...prev.slice(idx + 1)];
    });
    onActiveLineChange?.(newLine.id);
    // Focus dòng mới sau khi DOM kịp gắn <math-field>
    setTimeout(() => {
      fieldRefs.current.get(newLine.id)?.focus();
    }, 30);
  };

  const handleDeleteLine = (id) => {
    onLinesChange?.((prev) => {
      if (prev.length <= 1) return [createScratchLine("")];
      const next = prev.filter((l) => l.id !== id);
      if (currentLineId === id && next.length > 0) {
        onActiveLineChange?.(next[0].id);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    const fresh = createScratchLine("");
    onLinesChange?.([fresh]);
    onActiveLineChange?.(fresh.id);
    setTimeout(() => {
      fieldRefs.current.get(fresh.id)?.focus();
    }, 30);
  };

  const groupObj = TOOLBAR_GROUPS.find((g) => g.id === activeGroup) || TOOLBAR_GROUPS[0];

  return (
    <div
      className="flex flex-col gap-2.5 text-left"
      onKeyDown={(e) => e.stopPropagation()}
    >
      {/* Thanh công cụ Mathcha */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            {TOOLBAR_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setActiveGroup(g.id)}
                className={`rounded-md px-2 py-1 text-[11px] font-black transition ${
                  activeGroup === g.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-blue-100"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {casioInsertLatex && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertLatexAtActive(casioInsertLatex)}
                className="inline-flex items-center gap-1 rounded-md border border-cyan-300 bg-cyan-50 px-2 py-1 text-[10px] font-black text-cyan-900 hover:bg-cyan-100 transition"
                title="Chèn kết quả mới nhất từ máy tính Casio"
              >
                <FaCalculator className="text-[9px]" /> Chèn KQ
              </button>
            )}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleToggleVirtualKeyboard}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-100 transition"
              title="Bật/tắt bàn phím toán học ảo MathLive"
            >
              <FaKeyboard className="text-[10px]" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {groupObj.items.map((item) => (
            <button
              key={item.label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertLatexAtActive(item.latex)}
              title={item.title}
              className="min-w-[34px] rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-100/70 active:scale-95 transition"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách các dòng công thức nháp */}
      <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-0.5">
        {lines.map((line, idx) => (
          <MathFieldRow
            key={line.id}
            line={line}
            index={idx}
            isActive={currentLineId === line.id}
            canDelete={lines.length > 1 || Boolean(line.latex)}
            mlReady={mlReady}
            registerRef={registerRef}
            onFocusLine={(id) => onActiveLineChange?.(id)}
            onChangeLatex={(id, val) =>
              onLinesChange?.((prev) =>
                prev.map((l) => (l.id === id ? { ...l, latex: val } : l))
              )
            }
            onAddBelow={(id) => handleAddLine(id)}
            onDelete={handleDeleteLine}
          />
        ))}
      </div>

      {/* Thanh tác vụ dưới cùng */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => handleAddLine(currentLineId)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1.5 text-[11px] font-black text-blue-800 hover:bg-blue-100 transition"
        >
          <FaPlus className="text-[9px]" /> Dòng mới
        </button>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[10px] font-semibold text-slate-400">
            Mẹo: gõ `/` tạo phân số, `Enter` thêm dòng
          </span>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
          >
            <FaRedo className="text-[9px]" /> Xóa nháp
          </button>
        </div>
      </div>
    </div>
  );
}
