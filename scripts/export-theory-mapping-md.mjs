import { questionReadRelation } from "./guard-legacy-question-writes.mjs";
/**
 * Script xuất toàn bộ bản đồ ánh xạ & nội dung Lý thuyết hiện có từ Turso DB SSOT
 * ra 1 tệp Markdown duy nhất để chia sẻ cho AI nắm trọn hiện trạng hệ thống.
 *
 * Cách chạy:
 *   node --env-file=.env.local scripts/export-theory-mapping-md.mjs
 *
 * Tùy chọn biến môi trường:
 *   EXPORT_SUBJECT="Mạng Máy tính"
 *   EXPORT_OUT="exports/mmt_theory_mapping_snapshot.md"
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { assembleCurriculumFromDbRows } from "../src/lib/theoryDb.js";

const TARGET_SUBJECT = String(process.env.EXPORT_SUBJECT || "Mạng Máy tính").trim();
const OUTPUT_PATH = path.resolve(
  process.cwd(),
  process.env.EXPORT_OUT || "exports/mmt_theory_mapping_snapshot.md"
);

// Bảng ánh xạ đối chiếu giữa Chương thi trên Web và giáo trình MMT.pdf
const BOOK_CHAPTER_MAPPING = {
  1: "Chương 1 + Chương 2 sách `MMT.pdf`",
  2: "Chương 7 sách `MMT.pdf` (Tầng Ứng dụng)",
  3: "Chương 6 sách `MMT.pdf` (Tầng Giao vận)",
  4: "Chương 5 sách `MMT.pdf` (Tầng Mạng, gồm mục 5.7 IPsec)",
  5: "Chương 4 sách `MMT.pdf` (Tầng Liên kết dữ liệu)",
};

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

/**
 * Giải mã các HTML entity cơ bản sang ký tự Unicode thuần.
 * @param {string} text Chuỗi đầu vào có thể chứa entity HTML.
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
 * Tạm ẩn các khối công thức LaTeX (`$$...$$` và `$...$`) bằng placeholder để
 * tránh bị biến đổi nhầm khi parse/strip các thẻ HTML.
 * @param {string} raw Văn bản thô có thể chứa LaTeX.
 * @returns {{ text: string, restore: (input: string) => string }}
 */
function protectLatexBlocks(raw) {
  const store = [];
  const makeToken = (val) => {
    const idx = store.push(val) - 1;
    return `\u0000LATEX_${idx}\u0000`;
  };

  let text = String(raw || "");
  // Bảo vệ khối display math trước
  text = text.replace(/\$\$[\s\S]*?\$\$/g, (m) => makeToken(m));
  // Bảo vệ inline math (không nuốt ký tự \$ đã escape)
  text = text.replace(/(?<!\\)\$(?!\s)((?:\\.|[^$\n\\])+?)(?<!\s)\$/g, (m) => makeToken(m));

  return {
    text,
    restore: (input) =>
      String(input || "").replace(/\u0000LATEX_(\d+)\u0000/g, (_, idx) => store[Number(idx)] ?? ""),
  };
}

/**
 * Chuyển 1 ô nội dung bảng HTML sang text 1 dòng an toàn cho bảng Markdown.
 * @param {string} cellHtml HTML bên trong `<th>` hoặc `<td>`.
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
 * Chuyển khối `<table>...</table>` đơn giản sang bảng Markdown chuẩn.
 * @param {string} tableHtml Chuỗi HTML của 1 bảng.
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
      cells.push({
        isHeader: match[1].toLowerCase() === "th",
        text: normalizeTableCell(match[2]),
      });
    }
    if (cells.length > 0) rows.push(cells);
  }

  if (rows.length === 0) return "";
  const colCount = Math.max(...rows.map((r) => r.length));
  const padRow = (r) => {
    const arr = r.map((c) => c.text);
    while (arr.length < colCount) arr.push("");
    return `| ${arr.join(" | ")} |`;
  };

  const lines = [];
  lines.push(padRow(rows[0]));
  lines.push(`| ${Array(colCount).fill("---").join(" | ")} |`);
  for (let i = 1; i < rows.length; i += 1) {
    lines.push(padRow(rows[i]));
  }
  return `\n\n${lines.join("\n")}\n\n`;
}

/**
 * Chuyển các thẻ inline HTML phổ biến sang Markdown gọn gàng.
 * @param {string} raw HTML cần chuyển.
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
 * Chuyển đổi HTML trong dữ liệu lý thuyết sang Markdown sạch mà vẫn bảo vệ nguyên vẹn
 * các biểu thức KaTeX `$...$` và `$$...$$`.
 * @param {string} html Chuỗi HTML/Markdown gốc.
 * @returns {string} Chuỗi Markdown sạch.
 */
function htmlToCleanMarkdown(html) {
  if (!html) return "";
  const { text: protectedText, restore } = protectLatexBlocks(html);
  let s = protectedText;

  // Chuyển bảng HTML trước khi xử lý các thẻ khối khác
  s = s.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (m) => convertHtmlTableToMarkdown(m));

  // Chuyển danh sách ul/ol
  s = s.replace(/<ul\b[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) => {
    const items = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi) || [];
    const lines = items.map((li) => `- ${convertInlineHtml(li.replace(/^<li\b[^>]*>|<\/li>$/gi, "")).trim()}`);
    return `\n\n${lines.join("\n")}\n\n`;
  });
  s = s.replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
    const items = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi) || [];
    const lines = items.map(
      (li, idx) => `${idx + 1}. ${convertInlineHtml(li.replace(/^<li\b[^>]*>|<\/li>$/gi, "")).trim()}`
    );
    return `\n\n${lines.join("\n")}\n\n`;
  });

  // Chuyển thẻ đoạn văn / div / pre / heading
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
 * Chuẩn hóa chuỗi khóa tra cứu `(chapter, topic)` để ghép số lượng câu hỏi với chuyên đề.
 * @param {string} chapter Tên chương.
 * @param {string} topic Tên chuyên đề.
 * @returns {string}
 */
function makeTopicKey(chapter, topic) {
  return `${String(chapter || "").trim().toLowerCase()}|||${String(topic || "").trim().toLowerCase()}`;
}

/**
 * Escape ký tự `|` khi chèn chuỗi vào ô bảng Markdown.
 * @param {string} val Giá trị bất kỳ.
 * @returns {string}
 */
function escPipe(val) {
  return String(val ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

/**
 * Định dạng ngày giờ hiện tại theo định dạng dễ đọc tại Việt Nam.
 * @param {Date} date Đối tượng Date.
 * @returns {string}
 */
function formatLocalTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) {
    throw new Error("Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN trong môi trường.");
  }

  const client = createClient({ url, authToken });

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

  // Đếm số câu hỏi liên kết theo từng block và toàn môn
  const linkByBlockRes = await client.execute({
    sql: `SELECT qtl.block_id, COUNT(*) AS cnt
          FROM question_theory_links qtl
          INNER JOIN theory_blocks tb ON tb.id = qtl.block_id
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          WHERE LOWER(tt.subject) = LOWER(?)
          GROUP BY qtl.block_id`,
    args: [TARGET_SUBJECT],
  });
  const linkCountsMap = new Map();
  let totalLinks = 0;
  for (const row of linkByBlockRes.rows || []) {
    const cnt = Number(row.cnt || 0);
    linkCountsMap.set(String(row.block_id), cnt);
    totalLinks += cnt;
  }

  const distinctLinkedRes = await client.execute({
    sql: `SELECT COUNT(DISTINCT qtl.question_id) AS distinct_q,
                 COUNT(DISTINCT qtl.block_id) AS distinct_b
          FROM question_theory_links qtl
          INNER JOIN theory_blocks tb ON tb.id = qtl.block_id
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          WHERE LOWER(tt.subject) = LOWER(?)`,
    args: [TARGET_SUBJECT],
  });
  const distinctLinkedQuestions = Number(distinctLinkedRes.rows?.[0]?.distinct_q || 0);
  const distinctLinkedBlocks = Number(distinctLinkedRes.rows?.[0]?.distinct_b || 0);

  // Thống kê câu hỏi thực tế trong bảng questions theo (chapter, topic)
  const qStatsRes = await client.execute({
    sql: `SELECT q.chapter, q.topic,
                 COUNT(*) AS total_q,
                 SUM(CASE WHEN q.parent_question_id IS NULL OR TRIM(q.parent_question_id) = '' THEN 1 ELSE 0 END) AS rep_q
          FROM ${await questionReadRelation(client)} q
          INNER JOIN subjects s ON s.id = q.subject_id
          WHERE LOWER(s.name) = LOWER(?)
          GROUP BY q.chapter, q.topic`,
    args: [TARGET_SUBJECT],
  });
  const qByTopicMap = new Map();
  let totalQuestions = 0;
  let totalRepQuestions = 0;
  for (const row of qStatsRes.rows || []) {
    const total = Number(row.total_q || 0);
    const reps = Number(row.rep_q || 0);
    totalQuestions += total;
    totalRepQuestions += reps;
    qByTopicMap.set(makeTopicKey(row.chapter, row.topic), { total, reps });
  }

  // Đếm block active vs archived
  const activeBlocksCount = blockRows.filter((b) => !Number(b.is_archived || 0)).length;
  const archivedBlocksCount = blockRows.length - activeBlocksCount;

  // Lắp ráp dữ liệu theo đúng cấu trúc giao diện (chỉ lấy mục active)
  const curriculum = assembleCurriculumFromDbRows(chapterRows, topicRows, blockRows, {
    includeArchived: false,
    linkCountsMap,
  });

  // Thống kê chi tiết từng loại block
  let totalTopics = 0;
  let totalPrinciples = 0;
  let totalFormulas = 0;
  let totalTraps = 0;
  let totalQuickChecks = 0;
  let totalSvgDiagrams = 0;

  for (const ch of curriculum) {
    for (const t of ch.topics || []) {
      totalTopics += 1;
      const blks = t.blocks || [];
      totalPrinciples += blks.filter((b) => b.kind === "principle").length;
      totalFormulas += blks.filter((b) => b.kind === "formula").length;
      totalTraps += blks.filter((b) => b.kind === "trap").length;
      totalQuickChecks += (t.quickChecks || []).length;
      if (t.diagramKey) totalSvgDiagrams += 1;
    }
  }

  // Bắt đầu lắp ráp tài liệu Markdown
  const lines = [];
  lines.push(`# BẢN ĐỒ ÁNH XẠ & TOÀN BỘ LÝ THUYẾT — ${TARGET_SUBJECT.toUpperCase()}`);
  lines.push("");
  lines.push(`- **Thời điểm xuất:** \`${formatLocalTimestamp()}\``);
  lines.push(
    "- **Nguồn dữ liệu:** Truy vấn trực tiếp từ **Turso DB SSOT** (`theory_chapters`, `theory_topics`, `theory_blocks`, `question_theory_links`, `questions`)."
  );
  lines.push(
    `- **Cấu trúc đề cương hiện có:** **${curriculum.length} Chương · ${totalTopics} Chuyên đề**`
  );
  lines.push(
    `- **Blocks lý thuyết:** **${activeBlocksCount} active** / **${archivedBlocksCount} archived** (**${totalPrinciples}** nguyên lý · **${totalFormulas}** bảng/khối công thức · **${totalTraps}** bẫy thi)`
  );
  lines.push(
    `- **Tương tác bổ trợ:** **${totalQuickChecks}** câu kiểm tra nhanh · **${totalSvgDiagrams}** sơ đồ minh họa SVG`
  );
  lines.push(
    `- **Độ phủ liên kết câu hỏi ↔ lý thuyết:** **${totalLinks}** liên kết \`question_theory_links\` phủ **${distinctLinkedQuestions}/${totalQuestions}** câu hỏi (**${totalRepQuestions}** câu đại diện) trên **${distinctLinkedBlocks}/${activeBlocksCount}** blocks đang hoạt động.`
  );
  lines.push("");
  lines.push(
    "> **Ghi chú cho AI đọc tệp này:** Mọi block đều giữ nguyên mã neo bất biến `[anchor_code]`, khóa định danh `block_id`, và số lượng câu hỏi đang liên kết `(🔗 N câu)`. Toàn bộ công thức toán được bảo toàn theo chuẩn KaTeX (`$...$` / `$$...$$`)."
  );
  lines.push("");

  // Phần 1: Bảng ánh xạ cấp Chương
  lines.push("## 1. Bảng ánh xạ cấp Chương");
  lines.push("");
  lines.push(
    "| Chương | `chapter_id` | Tên chương trên Web | Ánh xạ giáo trình `MMT.pdf` | Số chuyên đề | Số block active | Liên kết câu hỏi |"
  );
  lines.push("| :---: | :--- | :--- | :--- | :---: | :---: | :---: |");
  for (const ch of curriculum) {
    const chStage = Number(ch.stage || 0);
    const chTopics = ch.topics || [];
    const chBlocks = chTopics.reduce((acc, t) => acc + (t.blocks?.length || 0), 0);
    const chLinks = chTopics.reduce(
      (acc, t) => acc + (t.blocks || []).reduce((bAcc, b) => bAcc + Number(b.linkedCount || 0), 0),
      0
    );
    const bookRef = BOOK_CHAPTER_MAPPING[chStage] || "—";
    lines.push(
      `| Chương ${chStage} | \`${ch.id}\` | ${escPipe(ch.chapter)} | ${bookRef} | ${chTopics.length} | ${chBlocks} | ${chLinks} |`
    );
  }
  lines.push("");

  // Phần 2: Ma trận ánh xạ chi tiết 38 chuyên đề
  lines.push("## 2. Ma trận ánh xạ chi tiết toàn bộ Chuyên đề");
  lines.push("");
  lines.push(
    "| Mã | `topic_id` | Chuyên đề | Nguyên lý | Công thức | Bẫy thi | QuickCheck | SVG | Câu ĐD / Tổng | Liên kết (`links`) |"
  );
  lines.push("| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |");
  for (const ch of curriculum) {
    const chStage = Number(ch.stage || 0);
    for (const t of ch.topics || []) {
      const blks = t.blocks || [];
      const pCnt = blks.filter((b) => b.kind === "principle").length;
      const fCnt = blks.filter((b) => b.kind === "formula").length;
      const tCnt = blks.filter((b) => b.kind === "trap").length;
      const qcCnt = (t.quickChecks || []).length;
      const qStats = qByTopicMap.get(makeTopicKey(ch.chapter, t.topic)) || { reps: 0, total: 0 };
      const topicLinks = blks.reduce((acc, b) => acc + Number(b.linkedCount || 0), 0);
      lines.push(
        `| ${chStage}.${t.order} | \`${t.id}\` | ${escPipe(t.topic)} | ${pCnt} | ${fCnt} | ${tCnt} | ${qcCnt} | ${
          t.diagramKey ? `\`${t.diagramKey}\`` : "—"
        } | ${qStats.reps} / ${qStats.total} | ${topicLinks} |`
      );
    }
  }
  lines.push("");

  // Phần 3: Nội dung chi tiết từng chương, chuyên đề, block
  lines.push("## 3. Nội dung chi tiết toàn bộ Lý thuyết (kèm mã neo & liên kết)");
  lines.push("");

  for (const ch of curriculum) {
    const chStage = Number(ch.stage || 0);
    const chBookRef = BOOK_CHAPTER_MAPPING[chStage] || "";
    lines.push("---");
    lines.push("");
    lines.push(`## Chương ${chStage}: ${ch.chapter}`);
    lines.push("");
    lines.push(`- **\`chapter_id\`:** \`${ch.id}\``);
    if (chBookRef) lines.push(`- **Ánh xạ sách \`MMT.pdf\`:** ${chBookRef}`);
    if (ch.prerequisiteNote) {
      lines.push(`- **Kế thừa kiến thức:** ${htmlToCleanMarkdown(ch.prerequisiteNote)}`);
    }
    if (ch.summary) {
      lines.push(`- **Tóm tắt chương:** ${htmlToCleanMarkdown(ch.summary)}`);
    }
    lines.push("");

    if (Array.isArray(ch.quickFormulas) && ch.quickFormulas.length > 0) {
      lines.push(`### Bảng tổng hợp công thức nhanh — Chương ${chStage}`);
      lines.push("");
      lines.push("| Chủ đề | Công thức / Quy tắc trọng tâm | Lưu ý thi |");
      lines.push("| --- | --- | --- |");
      for (const qf of ch.quickFormulas) {
        lines.push(
          `| ${escPipe(htmlToCleanMarkdown(qf.title || qf.topic || ""))} | ${escPipe(
            htmlToCleanMarkdown(qf.formula || qf.rule || "")
          )} | ${escPipe(htmlToCleanMarkdown(qf.note || qf.tip || ""))} |`
        );
      }
      lines.push("");
    }

    for (const t of ch.topics || []) {
      const blks = t.blocks || [];
      const pBlocks = blks.filter((b) => b.kind === "principle");
      const fBlocks = blks.filter((b) => b.kind === "formula");
      const tBlocks = blks.filter((b) => b.kind === "trap");
      const qStats = qByTopicMap.get(makeTopicKey(ch.chapter, t.topic)) || { reps: 0, total: 0 };
      const topicLinks = blks.reduce((acc, b) => acc + Number(b.linkedCount || 0), 0);

      lines.push(`### ${chStage}.${t.order}. ${t.topic}`);
      lines.push("");
      lines.push(
        `- **Metadata:** \`topic_id=${t.id}\` · SVG: ${
          t.diagramKey ? `\`${t.diagramKey}\`` : "không"
        } · Câu hỏi: **${qStats.reps} đại diện / ${qStats.total} tổng** · Liên kết: **${topicLinks}**`
      );

      if (t.contextIntro) {
        lines.push("");
        lines.push(`> **Bối cảnh:** ${htmlToCleanMarkdown(t.contextIntro).replace(/\n/g, "\n> ")}`);
      }
      if (t.summary) {
        lines.push("");
        lines.push(`**Tóm tắt:** ${htmlToCleanMarkdown(t.summary)}`);
      }

      if (pBlocks.length > 0) {
        lines.push("");
        lines.push(`#### Nguyên lý cốt lõi (${pBlocks.length})`);
        lines.push("");
        for (const blk of pBlocks) {
          const contentMd = htmlToCleanMarkdown(blk.content);
          lines.push(
            `- **\`[${blk.anchorCode}]\`** (\`${blk.id}\` · 🔗 ${blk.linkedCount || 0} câu)`
          );
          if (contentMd) {
            const indented = contentMd
              .split("\n")
              .map((line) => (line ? `  ${line}` : ""))
              .join("\n");
            lines.push(indented);
          }
          lines.push("");
        }
      }

      if (fBlocks.length > 0) {
        lines.push(`#### Công thức & Bảng quy tắc nhanh (${fBlocks.length})`);
        lines.push("");
        for (const blk of fBlocks) {
          const contentMd = htmlToCleanMarkdown(blk.content);
          lines.push(
            `- **\`[${blk.anchorCode}]\`** (\`${blk.id}\` · 🔗 ${blk.linkedCount || 0} câu)`
          );
          if (contentMd) {
            const indented = contentMd
              .split("\n")
              .map((line) => (line ? `  ${line}` : ""))
              .join("\n");
            lines.push(indented);
          }
          lines.push("");
        }
      }

      if (tBlocks.length > 0) {
        lines.push(`#### Bẫy thi thường gặp (${tBlocks.length})`);
        lines.push("");
        for (const blk of tBlocks) {
          const contentMd = htmlToCleanMarkdown(blk.content);
          lines.push(
            `- **\`[${blk.anchorCode}]\`** (\`${blk.id}\` · 🔗 ${blk.linkedCount || 0} câu)`
          );
          if (contentMd) {
            const indented = contentMd
              .split("\n")
              .map((line) => (line ? `  ${line}` : ""))
              .join("\n");
            lines.push(indented);
          }
          lines.push("");
        }
      }

      if (Array.isArray(t.quickChecks) && t.quickChecks.length > 0) {
        lines.push(`#### Kiểm tra nhanh (${t.quickChecks.length} câu)`);
        lines.push("");
        t.quickChecks.forEach((qc, idx) => {
          const qText = htmlToCleanMarkdown(qc.question || "");
          lines.push(`${idx + 1}. **Câu hỏi:** ${qText}`);
          if (Array.isArray(qc.options) && qc.options.length > 0) {
            qc.options.forEach((opt, optIdx) => {
              const label = OPTION_LABELS[optIdx] || String(optIdx + 1);
              const isCorrect = opt === qc.answer || optIdx === qc.answerIndex;
              lines.push(
                `   - ${label}. ${htmlToCleanMarkdown(opt)}${isCorrect ? " ✅ **(Đúng)**" : ""}`
              );
            });
          } else if (qc.answer) {
            lines.push(`   - **Đáp án:** ${htmlToCleanMarkdown(qc.answer)}`);
          }
          if (qc.explain || qc.explanation) {
            lines.push(`   - *Giải thích:* ${htmlToCleanMarkdown(qc.explain || qc.explanation)}`);
          }
        });
        lines.push("");
      }
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  const finalContent = `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
  fs.writeFileSync(OUTPUT_PATH, finalContent, "utf8");

  console.log(
    JSON.stringify(
      {
        output: OUTPUT_PATH,
        bytes: Buffer.byteLength(finalContent, "utf8"),
        lines: finalContent.split("\n").length,
        subject: TARGET_SUBJECT,
        chapters: curriculum.length,
        topics: totalTopics,
        activeBlocks: activeBlocksCount,
        archivedBlocks: archivedBlocksCount,
        principles: totalPrinciples,
        formulas: totalFormulas,
        traps: totalTraps,
        quickChecks: totalQuickChecks,
        svgDiagrams: totalSvgDiagrams,
        totalLinks,
        distinctLinkedQuestions,
        totalQuestions,
        totalRepQuestions,
        distinctLinkedBlocks,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[export-theory-mapping-md Error]:", err);
  process.exit(1);
});
