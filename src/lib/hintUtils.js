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
 * Gỡ các thẻ trang trí gợi ý (in đậm, tô đỏ, gạch chân, gạch ngang) khi đang đọc đề,
 * nhưng vẫn giữ nguyên các thẻ cấu trúc (pre, code, table, br, sup, sub) và công thức LaTeX.
 * @param {string} html Chuỗi nội dung câu hỏi hoặc phương án.
 * @returns {string} Chuỗi đã loại bỏ highlight gợi ý nhưng giữ cấu trúc kỹ thuật.
 */
export function stripHintDecorations(html) {
  if (!html) return '';
  return String(html)
    .replace(/<\/?(span|strong|b|u|s|del|mark|font)(\s+[^>]*)?>/gi, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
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
  const defaultStructure = {
    question_highlight: q?.question || '',
    options: safeOptions.map((opt) => ({ text: opt, hint: '' })),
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
          const optClean = stripHTMLTags(opt);
          const foundSavedOpt = parsed.options?.find(
            (o) => stripHTMLTags(o.text || '') === optClean
          );
          return {
            text: foundSavedOpt ? foundSavedOpt.text : opt,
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
          const isCorrect = opt === q?.answer;
          const optClean = stripHTMLTags(opt);
          const highlightedText =
            parsed.highlightedOptions?.find(
              (hOpt) => stripHTMLTags(hOpt || '') === optClean
            ) || opt;
          const optText =
            !highlightedText || isEmptyHTML(highlightedText) ? opt : highlightedText;
          return {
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
      text: opt,
      hint: opt === q?.answer ? hintString : '',
    })),
  };
}
