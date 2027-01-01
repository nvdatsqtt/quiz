/**
 * Tập hợp hàm tiện ích dùng chung cho xử lý HTML gợi ý (Hint v1/v2/v3)
 * và so khớp phương án sau khi xáo trộn thứ tự.
 */

/**
 * Kiểm tra chuỗi HTML có trống hoặc chỉ chứa thẻ xuống dòng/khoảng trắng hay không.
 * @param {string} html Chuỗi HTML đầu vào.
 * @returns {boolean} True nếu không còn nội dung văn bản thực.
 */
export function isEmptyHTML(html) {
  if (!html) return true;
  const cleanText = String(html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();
  return cleanText === '';
}

/**
 * Gỡ toàn bộ thẻ HTML để lấy chuỗi văn bản thuần phục vụ so khớp đáp án.
 * @param {string} html Chuỗi HTML đầu vào.
 * @returns {string} Văn bản thuần đã chuẩn hóa khoảng trắng.
 */
export function stripHTMLTags(html) {
  if (!html) return '';
  return String(html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

/**
 * Tạm tách các khối kỹ thuật (`<pre>`, `<code>`, công thức LaTeX `$$...$$` và `$...$`)
 * để phép biến đổi Markdown / gỡ highlight không làm hỏng mã lệnh hay công thức toán học.
 * @param {string} raw Chuỗi nội dung gốc.
 * @param {(safeText: string) => string} transformFn Hàm biến đổi chạy trên phần văn bản thường.
 * @returns {string} Chuỗi đã được phục hồi đầy đủ các khối kỹ thuật.
 */
function withProtectedTechBlocks(raw, transformFn) {
  if (!raw) return '';
  const protectedBlocks = [];
  const stash = (match) => {
    const token = `@@TECH_BLOCK_${protectedBlocks.length}@@`;
    protectedBlocks.push(match);
    return token;
  };

  let text = String(raw);
  // 1. Bảo vệ các khối <pre>...</pre> và <code>...</code>
  text = text.replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, stash);
  // 2. Bảo vệ công thức LaTeX khối ($$ ... $$)
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, stash);
  // 3. Bảo vệ công thức LaTeX nội dòng ($ ... $), tránh bắt nhầm tiền tệ có khoảng trắng sát dấu $
  text = text.replace(/(?<!\\)\$([^\n$]+?)(?<!\\)\$/g, (full, expr) => {
    if (!expr || expr.startsWith(' ') || expr.endsWith(' ')) return full;
    return stash(full);
  });

  text = transformFn(text);

  return text.replace(/@@TECH_BLOCK_(\d+)@@/g, (_, idx) => protectedBlocks[Number(idx)] || '');
}

/**
 * Gỡ các thẻ trang trí gợi ý (HTML in đậm, in nghiêng, tô đỏ, gạch chân, gạch ngang)
 * và cú pháp Markdown nhấn mạnh (`**...**`, `__...__`, `~~...~~`, `*...*`) khi đang đọc đề,
 * nhưng vẫn giữ nguyên các thẻ cấu trúc (`pre`, `code`, `` `code` ``, `table`, `br`, `sup`, `sub`) và công thức LaTeX.
 * @param {string} html Chuỗi nội dung câu hỏi hoặc phương án.
 * @returns {string} Chuỗi đã loại bỏ highlight gợi ý nhưng giữ cấu trúc kỹ thuật.
 */
export function stripHintDecorations(html) {
  if (!html) return '';
  return withProtectedTechBlocks(html, (safeText) =>
    safeText
      .replace(/<\/?(span|strong|b|em|i|u|s|del|mark|font)(\s+[^>]*)?>/gi, '')
      .replace(/`([^`\n]+?)`/g, '<code>$1</code>')
      .replace(/\*\*([^\n*]+?)\*\*/g, '$1')
      .replace(/__([^\n_]+?)__/g, '$1')
      .replace(/~~([^\n~]+?)~~/g, '$1')
      .replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, '$1')
      .replace(/&nbsp;/g, ' ')
  ).trim();
}

/**
 * Chuyển đổi cú pháp Markdown inline (`**bold**`, `__bold__`, `*italic*`, `~~strike~~`, `` `code` ``)
 * sang HTML tương ứng sau khi đã trả lời, bảo vệ an toàn khối `<pre>`, `<code>` và công thức LaTeX.
 * @param {string} html Chuỗi nội dung câu hỏi, phương án hoặc giải thích.
 * @returns {string} Chuỗi HTML đã chuẩn hóa cú pháp Markdown inline.
 */
export function formatInlineMarkdown(html) {
  if (!html) return '';
  return withProtectedTechBlocks(html, (safeText) =>
    safeText
      .replace(/`([^`\n]+?)`/g, '<code>$1</code>')
      .replace(/\*\*([^\n*]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^\n_]+?)__/g, '<strong>$1</strong>')
      .replace(/~~([^\n~]+?)~~/g, '<del>$1</del>')
      .replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, '<em>$1</em>')
  );
}

/**
 * Phân tách dữ liệu gợi ý ở các phiên bản v1 (text), v2, và v3 (JSON object)
 * và ánh xạ đúng về danh sách phương án hiện tại (kể cả khi đã xáo trộn).
 * @param {string} hintString Giá trị cột hint_text từ DB.
 * @param {{question?: string, options?: string[], answer?: string}} q Dữ liệu câu hỏi.
 * @returns {{question_highlight: string, options: Array<{text: string, hint: string}>}}
 */
export function parseHint(hintString, q) {
  const safeOptions = Array.isArray(q?.options) ? q.options : [];
  // V3 lịch sử có text trang trí; chỉ đối chiếu để hiển thị lời giải, không chấm điểm.
  const idField = option => typeof option === "object" && option?.id ? {option_id:option.id} : {};
  const textOf = option => typeof option === "object" ? option?.text || "" : option;
  const isCorrectOption = option => typeof option === "object" ? option?.id === q?.correct_option_id : option === q?.answer;
  const defaultStructure = {
    question_highlight: q?.question || '',
    options: safeOptions.map((opt) => ({ ...idField(opt), text: textOf(opt), hint: '' })),
  };

  if (!hintString) return defaultStructure;

  try {
    const parsed = JSON.parse(hintString);
    if (parsed && typeof parsed === 'object') {
      // Định dạng v3: chứa question_highlight và mảng options kèm hint từng phương án
      if ('question_highlight' in parsed || 'options' in parsed) {
        const qHighlight =
          !parsed.question_highlight || isEmptyHTML(parsed.question_highlight)
            ? q?.question || ''
            : parsed.question_highlight;

        const mappedOptions = safeOptions.map((opt) => {
          const optClean = stripHTMLTags(textOf(opt));
          const foundSavedOpt = (typeof opt === "object" ? parsed.options?.find(o => (o.option_id ?? o.id) === opt.id) : null) ??
            parsed.options?.find(o => !(o.option_id ?? o.id) && stripHTMLTags(o.text || "") === optClean);
          return {
            ...idField(opt),
            text: foundSavedOpt ? foundSavedOpt.text : textOf(opt),
            hint: foundSavedOpt ? foundSavedOpt.hint : '',
          };
        });

        return {
          question_highlight: qHighlight,
          options: mappedOptions,
        };
      }

      // Định dạng v2: chứa text giải thích chung và mảng highlightedOptions
      if ('text' in parsed) {
        const options = safeOptions.map((opt) => {
          const isCorrect = isCorrectOption(opt);
          const optClean = stripHTMLTags(textOf(opt));
          const highlightedText =
            parsed.highlightedOptions?.find(
              (hOpt) => stripHTMLTags(hOpt || '') === optClean
            ) || textOf(opt);
          const optText =
            !highlightedText || isEmptyHTML(highlightedText) ? textOf(opt) : highlightedText;
          return {
            ...idField(opt),
            text: optText,
            hint: isCorrect ? parsed.text : '',
          };
        });

        const qHighlight =
          !parsed.highlightedQuestion || isEmptyHTML(parsed.highlightedQuestion)
            ? q?.question || ''
            : parsed.highlightedQuestion;

        return {
          question_highlight: qHighlight,
          options,
        };
      }
    }
  } catch (e) {
    // Fallback sang v1 nếu hintString không phải JSON hợp lệ
  }

  // Định dạng v1: văn bản thuần gán cho đáp án đúng
  return {
    question_highlight: q?.question || '',
    options: safeOptions.map((opt) => ({
      ...idField(opt),
      text: textOf(opt),
      hint: isCorrectOption(opt) ? hintString : '',
    })),
  };
}
