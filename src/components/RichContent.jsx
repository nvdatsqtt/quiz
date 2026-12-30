'use client';

import { useMemo } from 'react';
import katex from 'katex';
import { formatInlineMarkdown, stripHintDecorations } from '@/lib/hintUtils';

/**
 * Chuyển đổi an toàn chuỗi chứa HTML + Markdown inline + công thức LaTeX ($...$, $$...$$) sang HTML hoàn chỉnh.
 * Bảo vệ các khối <pre> và <code> khỏi việc nhận diện nhầm ký tự $ thành toán học.
 * @param {string} rawContent Nội dung gốc (HTML, Markdown hoặc text).
 * @param {boolean} hideHighlights True nếu cần ẩn highlight gợi ý trước khi trả lời.
 * @returns {string} Chuỗi HTML sẵn sàng render.
 */
function renderRichHtml(rawContent, hideHighlights) {
  if (!rawContent) return '';

  const base = hideHighlights
    ? stripHintDecorations(rawContent)
    : formatInlineMarkdown(String(rawContent));

  // Tách tạm các khối <pre>...</pre> và <code>...</code> để tránh KaTeX xử lý ký tự $ trong code/CLI
  const protectedBlocks = [];
  let text = base.replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, (match) => {
    const token = `@@RICH_PROTECTED_${protectedBlocks.length}@@`;
    protectedBlocks.push(match);
    return token;
  });

  // Render công thức khối ($$ ... $$)
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (full, expr) => {
    const trimmed = expr.trim();
    if (!trimmed) return full;
    try {
      return katex.renderToString(trimmed, {
        displayMode: true,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch (e) {
      return full;
    }
  });

  // Render công thức nội dòng ($ ... $), tránh bắt nhầm ký hiệu tiền tệ như "$ 100"
  text = text.replace(/(?<!\\)\$([^\n$]+?)(?<!\\)\$/g, (full, expr) => {
    if (!expr || expr.startsWith(' ') || expr.endsWith(' ')) return full;
    try {
      return katex.renderToString(expr, {
        displayMode: false,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch (e) {
      return full;
    }
  });

  // Phục hồi các khối <pre>/<code> đã bảo vệ trước đó
  text = text.replace(/@@RICH_PROTECTED_(\d+)@@/g, (_, idx) => protectedBlocks[Number(idx)] || '');

  return text;
}

/**
 * Component hiển thị nội dung câu hỏi, phương án và giải thích hỗ trợ KaTeX + Code + Table.
 */
export default function RichContent({
  content,
  hideHighlights = false,
  className = '',
  as = 'span',
}) {
  const html = useMemo(() => renderRichHtml(content, hideHighlights), [content, hideHighlights]);
  const Tag = as === 'div' ? 'div' : 'span';

  return (
    <Tag
      className={`rich-content ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
