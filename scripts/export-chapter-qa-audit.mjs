import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Script xuất 5 tệp Markdown ánh xạ chi tiết Lý thuyết ↔ Câu hỏi (cả câu đại diện & câu mở rộng)
 * theo từng chương từ Turso DB SSOT, kèm 1 tệp Prompt kiểm định chuẩn cho NotebookLM.
 *
 * Cách chạy:
 *   node --env-file=.env.local scripts/export-chapter-qa-audit.mjs
 *
 * Tùy chọn biến môi trường:
 *   EXPORT_SUBJECT="Mạng Máy tính"
 *   EXPORT_OUT_DIR="exports/mmt_chapter_qa_audit"
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { assembleCurriculumFromDbRows } from "../src/lib/theoryDb.js";

const TARGET_SUBJECT = String(process.env.EXPORT_SUBJECT || "Mạng Máy tính").trim();
const OUTPUT_DIR = path.resolve(
  process.cwd(),
  process.env.EXPORT_OUT_DIR || "exports/mmt_chapter_qa_audit"
);

// Ánh xạ chương thi trên Web ↔ chương trong giáo trình MMT.pdf
const BOOK_CHAPTER_MAPPING = {
  1: "Chương 1 + Chương 2 sách `MMT.pdf`",
  2: "Chương 7 sách `MMT.pdf` (Tầng Ứng dụng)",
  3: "Chương 6 sách `MMT.pdf` (Tầng Giao vận)",
  4: "Chương 5 sách `MMT.pdf` (Tầng Mạng, gồm mục 5.7 IPsec)",
  5: "Chương 4 sách `MMT.pdf` (Tầng Liên kết dữ liệu)",
};

const KIND_LABELS = {
  principle: "Nguyên lý cốt lõi",
  formula: "Công thức & Bảng quy tắc nhanh",
  trap: "Bẫy thi thường gặp",
};

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];
const MAX_HINT_LEN = 450;

/**
 * Giải mã các thực thể HTML thông dụng sang ký tự Unicode thuần.
 * @param {string} text Chuỗi đầu vào.
 * @returns {string}
 */
function decodeHtmlEntities(text) {
  return String(text || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, "&");
}

/**
 * Tạm ẩn các biểu thức KaTeX (`$$...$$`, `$...$`) bằng token để không bị hỏng khi strip HTML.
 * @param {string} raw Văn bản gốc.
 * @returns {{ text: string, restore: (input: string) => string }}
 */
function protectLatexBlocks(raw) {
  const store = [];
  const makeToken = (val) => {
    const idx = store.push(val) - 1;
    return `\u0000LATEX_${idx}\u0000`;
  };
  let text = String(raw || "");
  text = text.replace(/\$\$[\s\S]*?\$\$/g, (m) => makeToken(m));
  text = text.replace(/(?<!\\)\$(?!\s)((?:\\.|[^$\n\\])+?)(?<!\s)\$/g, (m) => makeToken(m));
  return {
    text,
    restore: (input) =>
      String(input || "").replace(/\u0000LATEX_(\d+)\u0000/g, (_, idx) => store[Number(idx)] ?? ""),
  };
}

/**
 * Chuyển thẻ inline HTML phổ biến sang Markdown gọn sạch.
 * @param {string} raw Chuỗi HTML inline.
 * @returns {string}
 */
function convertInlineHtml(raw) {
  return String(raw || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => {
      const clean = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")).trim();
      return clean ? `\`${clean.replace(/`/g, "\\`")}\`` : "";
    })
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => {
      const clean = inner.trim();
      return clean ? `**${clean}**` : "";
    })
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => {
      const clean = inner.trim();
      return clean ? `*${clean}*` : "";
    })
    .replace(/<span\b[^>]*>([\s\S]*?)<\/span>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[ \t]+\n/g, "\n");
}

/**
 * Chuyển ô bảng HTML về 1 dòng an toàn cho bảng Markdown.
 * @param {string} cellHtml HTML trong thẻ `<th>`/`<td>`.
 * @returns {string}
 */
function normalizeTableCell(cellHtml) {
  return convertInlineHtml(cellHtml)
    .replace(/\r?\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

/**
 * Chuyển khối `<table>...</table>` đơn giản sang bảng Markdown.
 * @param {string} tableHtml Chuỗi HTML của bảng.
 * @returns {string}
 */
function convertHtmlTableToMarkdown(tableHtml) {
  const rows = [];
  const rowMatches = tableHtml.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
  for (const rowHtml of rowMatches) {
    const cells = [];
    const cellRegex = /<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    let match;
    while ((match = cellRegex.exec(rowHtml)) !== null) {
      cells.push(normalizeTableCell(match[2]));
    }
    if (cells.length > 0) rows.push(cells);
  }
  if (rows.length === 0) return "";
  const colCount = Math.max(...rows.map((r) => r.length));
  const padRow = (arr) => {
    const out = [...arr];
    while (out.length < colCount) out.push("");
    return `| ${out.join(" | ")} |`;
  };
  const lines = [padRow(rows[0]), `| ${Array(colCount).fill("---").join(" | ")} |`];
  for (let i = 1; i < rows.length; i += 1) {
    lines.push(padRow(rows[i]));
  }
  return `\n\n${lines.join("\n")}\n\n`;
}

/**
 * Chuyển HTML sang Markdown sạch mà vẫn giữ nguyên vẹn biểu thức KaTeX.
 * @param {string} html Chuỗi HTML gốc.
 * @returns {string}
 */
function htmlToCleanMarkdown(html) {
  if (!html) return "";
  const { text: protectedText, restore } = protectLatexBlocks(html);
  let s = protectedText;
  s = s.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (m) => convertHtmlTableToMarkdown(m));
  s = s.replace(/<ul\b[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) => {
    const items = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi) || [];
    const lines = items.map(
      (li) => `- ${convertInlineHtml(li.replace(/^<li\b[^>]*>|<\/li>$/gi, "")).trim()}`
    );
    return `\n\n${lines.join("\n")}\n\n`;
  });
  s = s.replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
    const items = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi) || [];
    const lines = items.map(
      (li, idx) =>
        `${idx + 1}. ${convertInlineHtml(li.replace(/^<li\b[^>]*>|<\/li>$/gi, "")).trim()}`
    );
    return `\n\n${lines.join("\n")}\n\n`;
  });
  s = s.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => {
    const code = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")).trim();
    return `\n\n\`\`\`text\n${code}\n\`\`\`\n\n`;
  });
  s = s.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => `\n\n${convertInlineHtml(inner).trim()}\n\n`);
  s = s.replace(/<div\b[^>]*>([\s\S]*?)<\/div>/gi, (_, inner) => `\n${convertInlineHtml(inner).trim()}\n`);
  s = convertInlineHtml(s);
  s = decodeHtmlEntities(s);
  s = s.replace(/\n{3,}/g, "\n\n").trim();
  return restore(s);
}

/**
 * Parse an toàn cột `options` dạng JSON array từ bảng `questions`.
 * @param {string|Array} raw Dữ liệu cột `options`.
 * @returns {Array<string>}
 */
function parseOptionsSafe(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x ?? ""));
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((x) => String(x ?? "")) : [];
  } catch {
    return [];
  }
}

/**
 * Escape ký tự `|` khi chèn vào ô bảng Markdown.
 * @param {string} val Chuỗi bất kỳ.
 * @returns {string}
 */
function escPipe(val) {
  return String(val ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

/**
 * Chuẩn hóa khóa `(chapter, topic)` để ghép câu hỏi về đúng chuyên đề.
 * @param {string} chapter Tên chương.
 * @param {string} topic Tên chuyên đề.
 * @returns {string}
 */
function makeTopicKey(chapter, topic) {
  return `${String(chapter || "").trim().toLowerCase()}|||${String(topic || "").trim().toLowerCase()}`;
}

/**
 * Rút gọn chuỗi 1 dòng cho các mục tham chiếu chéo.
 * @param {string} text Chuỗi gốc.
 * @param {number} maxLen Độ dài tối đa.
 * @returns {string}
 */
function truncateSingleLine(text, maxLen = 120) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

/**
 * Rút gọn và làm sạch phần giải thích `hint_text` (hỗ trợ cả JSON Hint v3 lẫn chuỗi HTML/Markdown thường).
 * @param {string} rawHint Giá trị `hint_text` thô từ DB.
 * @param {string} correctAnswer Văn bản đáp án đúng để ưu tiên trích đúng lời giải.
 * @returns {string}
 */
function formatHintSnippet(rawHint, correctAnswer = "") {
  const rawStr = String(rawHint || "").trim();
  if (!rawStr) return "";

  let extracted = rawStr;
  if (rawStr.startsWith("{")) {
    try {
      const parsed = JSON.parse(rawStr);
      const parts = [];
      const ansLower = String(correctAnswer || "").trim().toLowerCase();
      if (Array.isArray(parsed?.options)) {
        const rightOpt = parsed.options.find(
          (o) => String(o?.text || "").trim().toLowerCase() === ansLower
        );
        if (rightOpt?.hint) {
          parts.push(`Đáp án đúng: ${String(rightOpt.hint).trim()}`);
        }
      }
      if (parsed?.theory_summary || parsed?.summary || parsed?.core_concept) {
        parts.push(String(parsed.theory_summary || parsed.summary || parsed.core_concept).trim());
      }
      if (parts.length > 0) {
        extracted = parts.join(" | ");
      } else if (parsed?.question_highlight) {
        extracted = String(parsed.question_highlight).trim();
      }
    } catch {
      // Nếu không phải JSON hợp lệ thì fallback xử lý như chuỗi thường
    }
  }

  const md = htmlToCleanMarkdown(extracted).replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
  if (!md) return "";
  if (md.length <= MAX_HINT_LEN) return md;
  return `${md.slice(0, MAX_HINT_LEN - 1).trim()}…`;
}

/**
 * Định dạng thời gian cục bộ dạng `YYYY-MM-DD HH:mm:ss`.
 * @param {Date} date Đối tượng Date.
 * @returns {string}
 */
function formatLocalTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Tạo nội dung Markdown đầy đủ cho 1 câu hỏi (hoặc 1 dòng tham chiếu chéo nếu đã in trước đó).
 * @param {Object} q Bản ghi câu hỏi đã chuẩn hóa.
 * @param {string} currentAnchor Mã neo đang hiển thị.
 * @param {Map<string, string>} printedAnchorMap Bản đồ `question.id -> anchor_code` đã in đầy đủ trong chương.
 * @param {Map<string, Array<string>>} qAnchorsMap Bản đồ `question.id -> danh sách mã neo đã gắn`.
 * @param {string} indent Tiền tố thụt lề Markdown (`""` hoặc `"  "`).
 * @returns {Array<string>}
 */
function renderQuestionMarkdown(q, currentAnchor, printedAnchorMap, qAnchorsMap, indent = "") {
  const id8 = q.id.slice(0, 8);
  const roleTag = q.isRepresentative
    ? "`[ĐẠI DIỆN]`"
    : `\`[MỞ RỘNG của ${q.parentId ? q.parentId.slice(0, 8) : "?"}]\``;
  const qClean = htmlToCleanMarkdown(q.question).replace(/\n+/g, " ").trim();

  // Tránh phình dung lượng khi 1 câu hỏi gắn vào nhiều block trong cùng chương
  if (printedAnchorMap.has(q.id)) {
    const firstAnchor = printedAnchorMap.get(q.id);
    return [
      `${indent}- ↪ *(Xem đầy đủ tại \`${firstAnchor}\`)* ${roleTag} \`id:${id8}\` — ${truncateSingleLine(
        qClean,
        120
      )}`,
    ];
  }

  printedAnchorMap.set(q.id, currentAnchor);
  const anchorsList = (qAnchorsMap.get(q.id) || []).map((a) => `\`${a}\``).join(", ") || "chưa gắn";
  const metaParts = [
    `id:\`${id8}\``,
    q.difficulty ? `diff:\`${q.difficulty}\`` : "",
    q.qType ? `type:\`${q.qType}\`` : "",
    q.sourceTier ? `tier:\`${q.sourceTier}\`` : "",
    `neo:[${anchorsList}]`,
  ]
    .filter(Boolean)
    .join(" · ");

  const lines = [];
  lines.push(`${indent}- ${roleTag} (${metaParts})`);
  lines.push(`${indent}  **Câu hỏi:** ${qClean}`);

  if (q.options.length > 0) {
    q.options.forEach((opt, idx) => {
      const label = OPTION_LABELS[idx] || String(idx + 1);
      const isCorrect =
        String(opt).trim() === String(q.answer).trim() ||
        String(opt).trim().toLowerCase() === String(q.answer).trim().toLowerCase();
      const optMd = htmlToCleanMarkdown(opt).replace(/\n+/g, " ").trim();
      lines.push(`${indent}  - ${label}. ${optMd}${isCorrect ? " ✅" : ""}`);
    });
  } else if (q.answer) {
    lines.push(`${indent}  - **Đáp án:** ${htmlToCleanMarkdown(q.answer)} ✅`);
  }

  const hint = formatHintSnippet(q.hintText, q.answer);
  if (hint) {
    lines.push(`${indent}  - *Giải thích:* ${hint}`);
  }
  return lines;
}

/**
 * Xây dựng tệp Prompt chuẩn để người dùng copy dán vào NotebookLM kiểm định từng chương.
 * @param {Array<Object>} chapterSummaries Tóm tắt thống kê 5 chương vừa xuất.
 * @returns {string}
 */
function buildNotebookLmPromptMarkdown(chapterSummaries) {
  const rows = chapterSummaries.map(
    (s) =>
      `| Chương ${s.stage} | \`${s.filename}\` | ${s.topics} | ${s.blocksWithQ}/${s.totalBlocks} | **${s.gapBlocks}** | ${s.repCount} + ${s.varCount} = **${s.totalQ}** | ${s.unlinkedCount} |`
  );

  return `# PROMPT KIỂM ĐỊNH CHẤT LƯỢNG & ĐỘ PHỦ CÂU HỎI TỪNG CHƯƠNG (NOTEBOOKLM)

## 1. Cách sử dụng (làm việc từng chương 1)
1. Đảm bảo trong NotebookLM đã có nguồn giáo trình gốc \`MMT.pdf\` (và đề cương GV nếu có).
2. Nạp **1 tệp chương** tương ứng trong thư mục \`exports/mmt_chapter_qa_audit/\` (không nạp dồn cả 5 chương cùng lúc để AI kiểm định sâu nhất).
3. Dán khối **Prompt Kiểm định** ở mục 2 (thay \`<SỐ CHƯƠNG>\` và \`<TÊN FILE>\`).
4. Sau khi duyệt kết quả chương đó, chuyển sang chương tiếp theo.

### Bảng tổng quan 5 tệp chương vừa xuất

| Chương | Tệp Markdown | Chuyên đề | Block có câu / Tổng | Block GAP (0 câu) | Câu ĐD + MR = Tổng | Câu chưa gắn neo |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
${rows.join("\n")}

---

## 2. Prompt chuẩn để copy dán vào NotebookLM

\`\`\`text
Bạn là Chuyên gia Khảo thí & Kiểm định Đề thi đại học môn Mạng Máy tính.
Tôi đã nạp tệp ánh xạ Lý thuyết ↔ Câu hỏi của **Chương <SỐ CHƯƠNG>** (\`<TÊN FILE>\`) cùng giáo trình gốc \`MMT.pdf\`.

Hãy thực hiện **kiểm định toàn diện chỉ riêng Chương <SỐ CHƯƠNG>**, đối chiếu trực tiếp với từng \`[anchor_code]\` / \`block_id\` trong tệp Markdown và giáo trình \`MMT.pdf\`.

YÊU CẦU ĐẦU RA GỒM ĐÚNG 5 PHẦN SAU:

### Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)
- Liệt kê TẤT CẢ các block đang bị **GAP (0 câu hỏi)** và các block chỉ có câu dễ/nhớ máy móc nhưng **chưa có câu hiểu bản chất / bẫy thi / tính toán** (nếu áp dụng).
- Phân loại mức độ ưu tiên:
  - **[P0 - Bắt buộc bổ sung]**: Nguyên lý trọng tâm, công thức tính toán hoặc bẫy thi hay ra đề.
  - **[P1 - Nên bổ sung]**: Khái niệm phân biệt dễ nhầm, biến thể vận dụng.
  - **[P2 - Có thể bỏ qua]**: Nội dung nền phụ hoặc đã được kiểm tra gián tiếp qua block khác.
- Trình bày dạng bảng: \`| Chuyên đề | block_id | [anchor_code] | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |\`

### Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)
Chỉ ra cụ thể theo \`id:<8 ký tự>\` mọi câu hỏi có vấn đề (cả câu \`[ĐẠI DIỆN]\` lẫn \`[MỞ RỘNG]\`):
- **Sai kiến thức / Sai đáp án đúng** (bắt buộc trích dẫn bằng chứng từ \`MMT.pdf\` hoặc công thức).
- **Câu mơ hồ / 2 đáp án đều đúng / Lộ đáp án qua độ dài hoặc từ khóa**.
- **Câu mở rộng bị trùng lặp hoàn toàn** với câu đại diện hoặc lệch mục tiêu kiến thức của cụm.
- **Giải thích (\`hint_text\`) sai, thiếu công thức, hoặc mâu thuẫn với đáp án đúng**.
- **Đề xuất gán lại \`block_id\`** nếu câu hỏi hiện đang gắn nhầm block.
Trình bày dạng bảng: \`| id8 | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |\`

### Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo (nếu tệp có mục này)
- Với mỗi câu trong mục "CHƯA gắn mã neo lý thuyết", chỉ định chính xác \`block_id\` (1 hoặc tối đa 2 block phù hợp nhất) trong cùng chuyên đề.
- Trình bày dạng bảng: \`| id8 | Chuyên đề | block_id đề xuất | Lý do ngắn gọn |\`

### Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)
- Với mỗi block GAP **P0** (và các **P1** quan trọng nhất), soạn mới **1–2 câu hỏi trắc nghiệm 4 phương án A/B/C/D**.
- Yêu cầu chất lượng nghiêm ngặt:
  - Phải bám sát \`MMT.pdf\` và đúng nội dung block mục tiêu.
  - Các phương án nhiễu hợp lý, **độ dài tương đương** (không để đáp án đúng luôn dài nhất).
  - Đủ định dạng chuẩn để tôi nạp thẳng vào database:
    - \`target_block_id\`: \`<block_id>\`
    - \`chapter\`: \`<tên chương chính xác trong tệp>\`
    - \`topic\`: \`<tên chuyên đề chính xác trong tệp>\`
    - \`difficulty\`: \`easy | medium | hard\`
    - \`q_type\`: \`theory | calculation | packet_analysis | trap\`
    - \`question\`: (giữ công thức chuẩn KaTeX \`$...$\`)
    - \`options\`: [A, B, C, D]
    - \`answer\`: <chính xác văn bản đáp án đúng>
    - \`hint_text\`: <giải thích ngắn gọn 2–4 câu, có công thức/bẫy thi>

### Phần 5: Kết luận & Điểm Chất lượng Chương
- Chấm điểm **Độ phủ lý thuyết (0–10)**, **Độ chính xác đáp án (0–10)**, **Chất lượng câu nhiễu & câu mở rộng (0–10)**.
- Tóm tắt 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương <SỐ CHƯƠNG>.
\`\`\`

---

## 3. Gợi ý thứ tự rà soát
- Nên kiểm định lần lượt: **Chương 1 → Chương 2 → Chương 3 → Chương 4 → Chương 5** (hoặc ưu tiên chương có nhiều block GAP nhất trước).
- Nếu 1 chương quá dài và NotebookLM trả lời bị cắt ngắn ở Phần 4, bạn chỉ cần nhắn tiếp:
  > \`Tiếp tục xuất Phần 4 cho các block GAP P0/P1 còn lại từ [mã neo] trở đi theo đúng định dạng trên.\`
`;
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) {
    throw new Error("Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN trong môi trường.");
  }

  const client = createClient({ url, authToken });

  // 1. Nạp toàn bộ chương, chuyên đề, block lý thuyết của môn
  const chRes = await client.execute({
    sql: `SELECT * FROM theory_chapters WHERE LOWER(subject) = LOWER(?) ORDER BY sort_order ASC, stage ASC`,
    args: [TARGET_SUBJECT],
  });
  const chapterRows = chRes.rows || [];
  if (chapterRows.length === 0) {
    throw new Error(`Không tìm thấy dữ liệu theory_chapters cho môn "${TARGET_SUBJECT}".`);
  }

  const topicRes = await client.execute({
    sql: `SELECT * FROM theory_topics WHERE LOWER(subject) = LOWER(?) ORDER BY topic_order ASC, id ASC`,
    args: [TARGET_SUBJECT],
  });
  const topicRows = topicRes.rows || [];
  const topicIds = topicRows.map((r) => String(r.id));

  let blockRows = [];
  if (topicIds.length > 0) {
    const placeholders = topicIds.map(() => "?").join(", ");
    const blockRes = await client.execute({
      sql: `SELECT * FROM theory_blocks WHERE topic_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
      args: topicIds,
    });
    blockRows = blockRes.rows || [];
  }

  // 2. Nạp toàn bộ câu hỏi của môn (kèm join subjects để lấy đúng môn)
  const qRes = await client.execute({
    sql: `SELECT q.id, q.question, q.options, q.answer, q.hint_text, q.chapter, q.topic,
                 q.difficulty, q.source_tier, q.q_type, q.question_role, q.parent_question_id
          FROM ${await questionReadRelation(client)} q
          INNER JOIN subjects s ON s.id = q.subject_id
          WHERE LOWER(s.name) = LOWER(?)
          ORDER BY q.chapter ASC, q.topic ASC, q.parent_question_id ASC, q.id ASC`,
    args: [TARGET_SUBJECT],
  });

  const questionsMap = new Map();
  const allQuestions = [];
  for (const row of qRes.rows || []) {
    const parentId = row.parent_question_id ? String(row.parent_question_id).trim() : "";
    const qObj = {
      id: String(row.id),
      question: String(row.question || ""),
      options: parseOptionsSafe(row.options),
      answer: String(row.answer || ""),
      hintText: String(row.hint_text || ""),
      chapter: String(row.chapter || "").trim(),
      topic: String(row.topic || "").trim(),
      difficulty: String(row.difficulty || "").trim(),
      sourceTier: String(row.source_tier || "").trim(),
      qType: String(row.q_type || "").trim(),
      questionRole: String(row.question_role || "").trim(),
      parentId,
      isRepresentative: !parentId,
    };
    questionsMap.set(qObj.id, qObj);
    allQuestions.push(qObj);
  }

  // 3. Nạp toàn bộ liên kết question_theory_links của môn
  const linksRes = await client.execute({
    sql: `SELECT qtl.question_id, qtl.block_id, tb.anchor_code
          FROM question_theory_links qtl
          INNER JOIN theory_blocks tb ON tb.id = qtl.block_id
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          WHERE LOWER(tt.subject) = LOWER(?)`,
    args: [TARGET_SUBJECT],
  });

  const blockQuestionsMap = new Map(); // block_id -> Array<questionObj>
  const qAnchorsMap = new Map(); // question_id -> Array<anchor_code>
  const qBlockIdsMap = new Map(); // question_id -> Set<block_id>

  for (const row of linksRes.rows || []) {
    const qId = String(row.question_id);
    const bId = String(row.block_id);
    const anchor = String(row.anchor_code || "").trim().toLowerCase();
    const qObj = questionsMap.get(qId);
    if (!qObj) continue;

    if (!blockQuestionsMap.has(bId)) blockQuestionsMap.set(bId, []);
    blockQuestionsMap.get(bId).push(qObj);

    if (!qAnchorsMap.has(qId)) qAnchorsMap.set(qId, []);
    if (anchor && !qAnchorsMap.get(qId).includes(anchor)) {
      qAnchorsMap.get(qId).push(anchor);
    }

    if (!qBlockIdsMap.has(qId)) qBlockIdsMap.set(qId, new Set());
    qBlockIdsMap.get(qId).add(bId);
  }

  // Lắp ráp giáo trình active
  const curriculum = assembleCurriculumFromDbRows(chapterRows, topicRows, blockRows, {
    includeArchived: false,
  });

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const exportTime = formatLocalTimestamp();
  const chapterSummaries = [];
  let grandTotalExportedQ = 0;

  for (const ch of curriculum) {
    const stage = Number(ch.stage || 0);
    const filename = `${String(stage).padStart(2, "0")}_chuong_${stage}_qa_mapping.md`;
    const filePath = path.join(OUTPUT_DIR, filename);
    const bookRef = BOOK_CHAPTER_MAPPING[stage] || "—";

    const chNameLower = String(ch.chapter || "").trim().toLowerCase();
    const chQuestions = allQuestions.filter((q) => q.chapter.toLowerCase() === chNameLower);
    const chRepCount = chQuestions.filter((q) => q.isRepresentative).length;
    const chVarCount = chQuestions.length - chRepCount;
    const chUnlinkedQuestions = chQuestions.filter((q) => !qBlockIdsMap.has(q.id));
    grandTotalExportedQ += chQuestions.length;

    // Thu thập thống kê block/GAP theo từng chuyên đề
    const topics = ch.topics || [];
    let chTotalBlocks = 0;
    let chBlocksWithQ = 0;
    const topicStatsRows = [];
    const matchedTopicKeys = new Set();

    for (const t of topics) {
      const tKey = makeTopicKey(ch.chapter, t.topic);
      matchedTopicKeys.add(tKey);

      const blks = t.blocks || [];
      const gapCodes = [];
      let tBlocksWithQ = 0;
      for (const blk of blks) {
        const linked = blockQuestionsMap.get(blk.id) || [];
        if (linked.length > 0) {
          tBlocksWithQ += 1;
        } else {
          gapCodes.push(`\`${blk.anchorCode}\``);
        }
      }
      chTotalBlocks += blks.length;
      chBlocksWithQ += tBlocksWithQ;

      const tQuestions = chQuestions.filter((q) => makeTopicKey(q.chapter, q.topic) === tKey);
      const tRep = tQuestions.filter((q) => q.isRepresentative).length;
      const tVar = tQuestions.length - tRep;
      const tUnlinked = tQuestions.filter((q) => !qBlockIdsMap.has(q.id)).length;

      topicStatsRows.push(
        `| ${stage}.${t.order} | ${escPipe(t.topic)} | ${tBlocksWithQ}/${blks.length} | ${
          gapCodes.length > 0 ? gapCodes.join(", ") : "—"
        } | ${tRep} | ${tVar} | ${tUnlinked > 0 ? `**${tUnlinked}**` : "0"} |`
      );
    }

    const chGapBlocks = chTotalBlocks - chBlocksWithQ;
    const printedAnchorMap = new Map(); // Đảm bảo mỗi câu hỏi chỉ in đầy đủ 1 lần trong chương
    const lines = [];

    // Header thống kê chương
    lines.push(`# CHƯƠNG ${stage}: ${ch.chapter}`);
    lines.push("");
    lines.push(`- **Thời điểm xuất:** \`${exportTime}\``);
    lines.push(`- **Môn học:** ${TARGET_SUBJECT} · **\`chapter_id\`:** \`${ch.id}\``);
    lines.push(`- **Ánh xạ giáo trình \`MMT.pdf\`:** ${bookRef}`);
    lines.push(
      `- **Độ phủ block lý thuyết:** **${chBlocksWithQ}/${chTotalBlocks}** block có câu hỏi · **${chGapBlocks} block GAP (0 câu hỏi)**`
    );
    lines.push(
      `- **Quy mô câu hỏi của chương:** **${chQuestions.length} câu** (**${chRepCount}** \`[ĐẠI DIỆN]\` + **${chVarCount}** \`[MỞ RỘNG]\`) · Đã gắn neo: **${
        chQuestions.length - chUnlinkedQuestions.length
      }** · **Chưa gắn neo: ${chUnlinkedQuestions.length}**`
    );
    lines.push("");
    lines.push(
      "> **Quy ước đọc tệp:** Mỗi câu hỏi xuất hiện đầy đủ 1 lần (ở block đầu tiên nó gắn tới) kèm phương án, đáp án đúng (`✅`), giải thích và metadata. Nếu câu hỏi gắn vào thêm block khác trong cùng chương, tệp ghi 1 dòng tham chiếu chéo `↪ Xem đầy đủ tại [anchor]` để tránh lặp nhưng vẫn bảo toàn 100% ánh xạ."
    );
    lines.push("");

    // Bảng tổng quan độ phủ theo chuyên đề
    lines.push("## Tổng quan độ phủ câu hỏi theo Chuyên đề");
    lines.push("");
    lines.push(
      "| Mã | Chuyên đề | Block có câu / Tổng | Mã neo GAP (0 câu) | Câu ĐD | Câu MR | Chưa gắn neo |"
    );
    lines.push("| :---: | :--- | :---: | :--- | :---: | :---: | :---: |");
    lines.push(...topicStatsRows);
    lines.push("");

    // Chi tiết từng chuyên đề & từng block lý thuyết
    for (const t of topics) {
      const tKey = makeTopicKey(ch.chapter, t.topic);
      const blks = t.blocks || [];
      const tUnlinked = chUnlinkedQuestions.filter((q) => makeTopicKey(q.chapter, q.topic) === tKey);

      lines.push("---");
      lines.push("");
      lines.push(`## ${stage}.${t.order}. ${t.topic}`);
      lines.push("");
      lines.push(
        `- **\`topic_id\`:** \`${t.id}\` · **\`topic\` (tên chuẩn DB):** \`${t.topic}\` · **Blocks:** ${blks.length}`
      );
      lines.push("");

      for (const blk of blks) {
        const linked = blockQuestionsMap.get(blk.id) || [];
        const kindLabel = KIND_LABELS[blk.kind] || blk.kind;
        const repInBlock = linked.filter((q) => q.isRepresentative);
        const varInBlock = linked.filter((q) => !q.isRepresentative);

        lines.push(
          `### \`[${blk.anchorCode}]\` ${kindLabel} — \`${blk.id}\` (${repInBlock.length} đại diện + ${varInBlock.length} mở rộng)`
        );
        lines.push("");
        const blkMd = htmlToCleanMarkdown(blk.content);
        if (blkMd) {
          lines.push(blkMd);
          lines.push("");
        }

        if (linked.length === 0) {
          lines.push(
            "> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp."
          );
          lines.push("");
          continue;
        }

        // Gom nhóm theo cụm: Đại diện → các Mở rộng có parent_question_id = id của Đại diện
        const repIdsInBlock = new Set(repInBlock.map((q) => q.id));
        const variantsByParent = new Map();
        const orphanVariantsInBlock = [];

        for (const v of varInBlock) {
          if (v.parentId && repIdsInBlock.has(v.parentId)) {
            if (!variantsByParent.has(v.parentId)) variantsByParent.set(v.parentId, []);
            variantsByParent.get(v.parentId).push(v);
          } else {
            orphanVariantsInBlock.push(v);
          }
        }

        for (const rep of repInBlock) {
          lines.push(...renderQuestionMarkdown(rep, blk.anchorCode, printedAnchorMap, qAnchorsMap, ""));
          const children = variantsByParent.get(rep.id) || [];
          for (const child of children) {
            lines.push(
              ...renderQuestionMarkdown(child, blk.anchorCode, printedAnchorMap, qAnchorsMap, "  ")
            );
          }
        }

        if (orphanVariantsInBlock.length > 0) {
          lines.push("");
          lines.push(
            `- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*`
          );
          for (const ov of orphanVariantsInBlock) {
            lines.push(
              ...renderQuestionMarkdown(ov, blk.anchorCode, printedAnchorMap, qAnchorsMap, "  ")
            );
          }
        }
        lines.push("");
      }

      if (tUnlinked.length > 0) {
        lines.push(
          `### ⚠️ Câu hỏi thuộc chuyên đề \`${t.topic}\` nhưng CHƯA gắn mã neo lý thuyết (${tUnlinked.length} câu)`
        );
        lines.push("");
        for (const uq of tUnlinked) {
          lines.push(
            ...renderQuestionMarkdown(uq, `UNLINKED-${stage}.${t.order}`, printedAnchorMap, qAnchorsMap, "")
          );
        }
        lines.push("");
      }
    }

    // Mục dự phòng: câu hỏi thuộc chương nhưng tên topic không khớp chuyên đề nào
    const unmatchedTopicQuestions = chQuestions.filter(
      (q) => !matchedTopicKeys.has(makeTopicKey(q.chapter, q.topic))
    );
    if (unmatchedTopicQuestions.length > 0) {
      lines.push("---");
      lines.push("");
      lines.push(
        `## ⚠️ Câu hỏi thuộc chương nhưng chưa khớp chuyên đề (${unmatchedTopicQuestions.length} câu)`
      );
      lines.push("");
      for (const mq of unmatchedTopicQuestions) {
        lines.push(
          `- **topic hiện tại:** \`${mq.topic || "(trống)"}\``
        );
        lines.push(
          ...renderQuestionMarkdown(mq, `UNMATCHED-CH${stage}`, printedAnchorMap, qAnchorsMap, "  ")
        );
      }
      lines.push("");
    }

    const content = `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
    fs.writeFileSync(filePath, content, "utf8");

    chapterSummaries.push({
      stage,
      chapter: ch.chapter,
      filename,
      filePath,
      bytes: Buffer.byteLength(content, "utf8"),
      lines: content.split("\n").length,
      topics: topics.length,
      totalBlocks: chTotalBlocks,
      blocksWithQ: chBlocksWithQ,
      gapBlocks: chGapBlocks,
      repCount: chRepCount,
      varCount: chVarCount,
      totalQ: chQuestions.length,
      unlinkedCount: chUnlinkedQuestions.length,
      unmatchedTopicCount: unmatchedTopicQuestions.length,
    });
  }

  // Ghi tệp Prompt chuẩn cho NotebookLM
  const promptPath = path.join(OUTPUT_DIR, "PROMPT_NOTEBOOKLM_KIEM_DINH.md");
  const promptContent = buildNotebookLmPromptMarkdown(chapterSummaries);
  fs.writeFileSync(promptPath, promptContent, "utf8");

  console.log(
    JSON.stringify(
      {
        outputDir: OUTPUT_DIR,
        subject: TARGET_SUBJECT,
        totalQuestionsInDb: allQuestions.length,
        grandTotalExportedQ,
        promptFile: promptPath,
        chapters: chapterSummaries,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[export-chapter-qa-audit Error]:", err);
  process.exit(1);
});
