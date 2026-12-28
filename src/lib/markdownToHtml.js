/**
 * Bộ chuyển đổi Markdown tối giản sang HTML an toàn (chống XSS),
 * bảo vệ nguyên vẹn các khối công thức KaTeX ($...$, $$...$$) và khối mã (```...```)
 * để truyền trực tiếp vào component `RichContent`.
 */

/**
 * Escape ký tự HTML nhạy cảm nhằm triệt tiêu nguy cơ chèn mã độc (XSS).
 * @param {string} str Chuỗi đầu vào.
 * @returns {string} Chuỗi đã escape.
 */
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Định dạng các cú pháp Markdown nội dòng (đậm, nghiêng, inline code) sau khi đã escape HTML.
 * @param {string} text Dòng văn bản đã escape.
 * @returns {string} HTML nội dòng.
 */
function formatInline(text) {
  const inlineCodes = [];
  let out = text.replace(/`([^`\n]+)`/g, (_, code) => {
    const token = `@@MD_CODE_${inlineCodes.length}@@`;
    inlineCodes.push(
      `<code class="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] text-indigo-800">${code}</code>`
    );
    return token;
  });

  // Đậm (**text**) trước, nghiêng (*text*) sau để tránh xung đột dấu sao
  out = out.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");

  out = out.replace(/@@MD_CODE_(\d+)@@/g, (_, idx) => inlineCodes[Number(idx)] || "");
  return out;
}

/**
 * Chuyển đổi văn bản Markdown (từ phản hồi AI) sang HTML sạch, giữ nguyên LaTeX cho `RichContent`.
 * @param {string} markdown Chuỗi Markdown gốc.
 * @returns {string} Chuỗi HTML sẵn sàng render.
 */
export function markdownToHtml(markdown) {
  if (!markdown) return "";

  const protectedBlocks = [];
  const protect = (htmlFragment) => {
    const token = `@@MD_BLK_${protectedBlocks.length}@@`;
    protectedBlocks.push(htmlFragment);
    return token;
  };

  // 1. Bảo vệ khối code ```lang ... ``` trước khi escape
  let src = String(markdown).replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const safeCode = escapeHtml(code.replace(/\n$/, ""));
    const langAttr = lang ? ` data-lang="${escapeHtml(lang)}"` : "";
    return protect(
      `<pre class="my-2 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100"><code${langAttr}>${safeCode}</code></pre>`
    );
  });

  // 2. Bảo vệ công thức khối $$...$$ và nội dòng $...$ (chỉ escape HTML bên trong để không hỏng KaTeX)
  src = src.replace(/\$\$([\s\S]+?)\$\$/g, (full, expr) => {
    if (!expr.trim()) return full;
    return protect(`$$${expr}$$`);
  });
  src = src.replace(/(?<!\\)\$([^\n$]+?)(?<!\\)\$/g, (full, expr) => {
    if (!expr || expr.startsWith(" ") || expr.endsWith(" ")) return full;
    return protect(`$${expr}$`);
  });

  // 3. Escape toàn bộ HTML còn lại để ngăn chặn XSS
  src = escapeHtml(src);

  // 4. Chuyển đổi tiêu đề, danh sách và đoạn văn theo từng dòng
  const lines = src.split(/\r?\n/);
  const result = [];
  let listType = null; // "ul" | "ol" | null

  const closeList = () => {
    if (listType) {
      result.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }

    if (/^@@MD_BLK_\d+@@$/.test(line)) {
      closeList();
      result.push(line);
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1].length;
      const content = formatInline(headingMatch[2]);
      const cls =
        level <= 2
          ? "mt-3 mb-1 text-sm font-black text-indigo-900"
          : "mt-2.5 mb-1 text-[13px] font-extrabold text-slate-900";
      result.push(`<h${Math.min(level + 1, 4)} class="${cls}">${content}</h${Math.min(level + 1, 4)}>`);
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (listType !== "ul") {
        closeList();
        listType = "ul";
        result.push('<ul class="my-1.5 list-disc space-y-1 pl-5">');
      }
      result.push(`<li>${formatInline(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listType !== "ol") {
        closeList();
        listType = "ol";
        result.push('<ol class="my-1.5 list-decimal space-y-1 pl-5">');
      }
      result.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    result.push(`<p class="my-1.5 leading-relaxed">${formatInline(line)}</p>`);
  }

  closeList();

  // 5. Khôi phục các khối code và công thức KaTeX đã bảo vệ
  return result
    .join("")
    .replace(/@@MD_BLK_(\d+)@@/g, (_, idx) => protectedBlocks[Number(idx)] || "");
}
