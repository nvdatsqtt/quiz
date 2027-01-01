/**
 * Script áp dụng đề xuất tinh chỉnh bộ tái kiểm định `q2` (`docs/mmt/q2-ch1.md`..`q2-ch5.md`)
 * cho môn "Mạng Máy tính" trên Turso DB.
 *
 * Phạm vi thực hiện:
 * 1. Kiểm tra tồn tại toàn bộ `block_id` mục tiêu trước khi ghi.
 * 2. Auto-Backup toàn bộ `questions` và `question_theory_links` môn "Mạng Máy tính"
 *    vào `backups/db_backup_q2_refinement_<timestamp>.json`.
 * 3. Gắn `source_tier = 'tier3'` (không xóa, giữ ôn tự do, ẩn khỏi đề thi thử 40 phút)
 *    cho 16 câu `[OUT-OF-SCOPE]` cùng các biến thể con của chúng (không đụng `dbf3765f`).
 * 4. Chèn 7 câu `[CORE]` mới (`source_tier = 'tier1'`, `question_role = 'representative'`),
 *    chống trùng theo `external_key`, xoay vòng đáp án A/B/C/D và đồng bộ liên kết lý thuyết.
 * 5. Chạy audit hậu kỳ (`BAD_PARENTS`, `BAD_ANSWERS`, `UNLINKED`, phân bổ `source_tier`).
 *
 * Cách chạy:
 *   node --env-file=.env.local scripts/apply-q2-refinement.mjs
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

const SUBJECT_NAME = "Mạng Máy tính";
const CH1 = "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng";
const CH2 = "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket";
const CH3 = "Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)";
const CH4 = "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến";

// Danh sách 16 câu [OUT-OF-SCOPE] cần hạ xuống tier3 (tuyệt đối không đưa dbf3765f vào đây
// vì câu này đã được trung lập hóa thành lý thuyết RIPv2 hỗ trợ VLSM/CIDR).
const OUT_OF_SCOPE_ID8_LIST = [
  // Chương 1: Lập trình Web Client-side / Server-side
  "baeca471",
  "710244c0",
  // Chương 2: Redis và Postman
  "6764e260",
  "6008fa3d",
  "cccdd900",
  "5a14b4d0",
  "8da7a7b1",
  // Chương 3: Tệp /etc/services trên Linux
  "a96aeb74",
  "0ca29d77",
  // Chương 4: CLI Cisco và lệnh netstat -rn
  "f0c4324a",
  "dabe7274",
  "a74212e2",
  // Chương 5: Mã hóa vật lý và bấm cáp T568A/B
  "5afbaa30",
  "8047205d",
  "1ac05d5a",
  "b1ea261c",
];

// Danh sách 7 câu [CORE] bổ sung từ báo cáo tái kiểm định q2-ch1..q2-ch4.
const NEW_CORE_QUESTIONS = [
  {
    externalKey: "mmt_q2_20261231_q01",
    chapter: CH1,
    topic: "Hiệu năng, độ trễ và thông lượng",
    blockIds: ["mmt_ch1_t07__p11"],
    difficulty: "medium",
    qType: "calculation",
    question:
      "Truyền một gói $L = 1000\\text{ Byte}$ trên liên kết $R = 8\\text{ Mbps}$ có độ trễ lan truyền một chiều $d_{prop} = 2\\text{ ms}$ theo cơ chế gửi–chờ (Stop-and-Wait). Hiệu suất truyền tin $\\eta = \\frac{1}{1+2a}$ bằng bao nhiêu?",
    options: ["$20\\%$", "$33{,}3\\%$", "$50\\%$", "$80\\%$"],
    answer: "$20\\%$",
    explain:
      "$d_{trans} = \\frac{1000 \\times 8}{8 \\times 10^6} = 1\\text{ ms} \\Rightarrow a = \\frac{d_{prop}}{d_{trans}} = \\frac{2}{1} = 2 \\Rightarrow \\eta = \\frac{1}{1 + 2(2)} = \\frac{1}{5} = 20\\%$.",
  },
  {
    externalKey: "mmt_q2_20261231_q02",
    chapter: CH2,
    topic: "Thư điện tử",
    blockIds: ["mmt_ch5_t04__p7"],
    difficulty: "medium",
    qType: "theory",
    question:
      "Trong một phiên gửi thư **SMTP** tiêu chuẩn trên TCP cổng 25 (`MMT.pdf` Bảng 7.5–7.6), trình tự đúng của các lệnh do máy khách gửi đi từ lúc nhận mã `220` đến khi đóng phiên (`221`) là gì?",
    options: [
      "`HELO/EHLO` → `MAIL FROM:` → `RCPT TO:` → `DATA` → nội dung + `.` → `QUIT`.",
      "`MAIL FROM:` → `HELO/EHLO` → `DATA` → `RCPT TO:` → nội dung + `.` → `QUIT`.",
      "`USER` → `PASS` → `RETR` → `DATA` → `QUIT`.",
      "`HELO/EHLO` → `DATA` → `MAIL FROM:` → `RCPT TO:` → `QUIT`.",
    ],
    answer: "`HELO/EHLO` → `MAIL FROM:` → `RCPT TO:` → `DATA` → nội dung + `.` → `QUIT`.",
    explain:
      "Chuỗi lệnh SMTP chuẩn: nhận `220` → `HELO/EHLO` (chào) → `MAIL FROM:` (người gửi) → `RCPT TO:` (người nhận, lặp lại nếu có nhiều người nhận) → `DATA` (nhận `354`) → thân thư + `<CRLF>.<CRLF>` (nhận `250`) → `QUIT` (`221`).",
  },
  {
    externalKey: "mmt_q2_20261231_q03",
    chapter: CH2,
    topic: "Thư điện tử",
    blockIds: ["mmt_ch5_t04__p7"],
    difficulty: "medium",
    qType: "theory",
    question:
      "Khi gửi cùng một bức thư tới **3 người nhận** trên cùng máy chủ đích bằng SMTP, máy khách thực hiện thế nào và lệnh `RSET` dùng để làm gì?",
    options: [
      "Gửi lệnh `RCPT TO:` 3 lần liên tiếp trước khi gửi `DATA` một lần; `RSET` hủy giao dịch thư hiện tại mà không đóng kết nối TCP.",
      "Phải mở 3 kết nối TCP cổng 25 riêng biệt; `RSET` đóng ngay kết nối TCP và xóa hộp thư trên máy chủ.",
      "Gửi lệnh `MAIL FROM:` 3 lần liên tiếp; `RSET` yêu cầu máy chủ gửi lại toàn bộ thư cũ trong mailbox.",
      "Gửi 3 người nhận trong cùng một lệnh `HELO`; `RSET` chuyển kết nối từ SMTP sang POP3.",
    ],
    answer:
      "Gửi lệnh `RCPT TO:` 3 lần liên tiếp trước khi gửi `DATA` một lần; `RSET` hủy giao dịch thư hiện tại mà không đóng kết nối TCP.",
    explain:
      "SMTP cho phép lặp `RCPT TO:` nhiều lần cho các người nhận rồi chỉ truyền phần `DATA` 1 lần. Lệnh `RSET` (Reset) xóa trạng thái giao dịch thư đang dở để bắt đầu thư mới trên cùng kết nối TCP.",
  },
  {
    externalKey: "mmt_q2_20261231_q04",
    chapter: CH2,
    topic: "Thư điện tử",
    blockIds: ["mmt_ch5_t04__t7", "mmt_ch5_t04__p8"],
    difficulty: "hard",
    qType: "trap",
    question:
      "Trong bảo mật thư điện tử đầu–cuối bằng **PGP** (`MMT.pdf` Mục 7.9.2), khi Alice gửi một email **vừa ký số vừa mã hóa bí mật** cho Bob, Alice sử dụng cặp khóa nào để ký và để mã hóa khóa phiên?",
    options: [
      "Ký số bằng Private Key của Alice; mã hóa khóa phiên đối xứng bằng Public Key của Bob.",
      "Ký số bằng Public Key của Bob; mã hóa khóa phiên đối xứng bằng Private Key của Alice.",
      "Ký số bằng Public Key của Alice; mã hóa toàn bộ nội dung thư trực tiếp bằng Private Key của Bob.",
      "Dùng trực tiếp giao thức SSL/TLS hai chiều giữa máy Alice và máy Bob mà không cần cặp khóa PGP.",
    ],
    answer: "Ký số bằng Private Key của Alice; mã hóa khóa phiên đối xứng bằng Public Key của Bob.",
    explain:
      "Quy tắc mật mã khóa công khai trong PGP: ký số bằng khóa bí mật người gửi (Private Key của Alice — ai cũng kiểm chứng được bằng Public Key của Alice); bảo mật khóa phiên bằng khóa công khai người nhận (Public Key của Bob — chỉ Private Key của Bob giải mã được).",
  },
  {
    externalKey: "mmt_q2_20261231_q05",
    chapter: CH2,
    topic: "Thư điện tử",
    blockIds: ["mmt_ch5_t04__p3"],
    difficulty: "medium",
    qType: "theory",
    question:
      "Ngoài khả năng đồng bộ thư mục và trạng thái đã đọc giữa nhiều thiết bị, ưu điểm kỹ thuật nổi bật nào giúp **IMAP4** tiết kiệm băng thông hơn **POP3** khi người dùng đọc thư qua mạng chậm?",
    options: [
      "IMAP4 cho phép tìm kiếm ngay trên máy chủ và chỉ tải phần tiêu đề hoặc từng phần nội dung thư cần xem thay vì tải trọn bức thư.",
      "IMAP4 truyền thư qua giao thức UDP cổng 143 không cần bắt tay TCP nên luôn nhanh hơn POP3.",
      "IMAP4 tự động xóa mọi tệp đính kèm có kích thước lớn hơn 1 MB ngay trên máy chủ thư.",
      "IMAP4 cho phép người dùng gửi thư trực tiếp tới máy chủ miền khác mà không cần dùng SMTP.",
    ],
    answer:
      "IMAP4 cho phép tìm kiếm ngay trên máy chủ và chỉ tải phần tiêu đề hoặc từng phần nội dung thư cần xem thay vì tải trọn bức thư.",
    explain:
      "IMAP4 hỗ trợ xử lý phía máy chủ (server-side search) và tải từng phần (partial fetch — chỉ tải header hoặc phần văn bản trước khi tải tệp đính kèm lớn).",
  },
  {
    externalKey: "mmt_q2_20261231_q06",
    chapter: CH3,
    topic: "TCP: segment, số thứ tự và cờ điều khiển",
    blockIds: ["mmt_ch4_t03__f1"],
    difficulty: "medium",
    qType: "packet_analysis",
    question:
      "Trong phần cố định 20 byte của Header TCP (đánh số byte từ 1, bit từ 0), ba trường **Data Offset (4 bit)**, **Reserved (6 bit)** và **6 cờ điều khiển (`URG..FIN`)** lần lượt chiếm khoảng bit nào?",
    options: [
      "Bit `96–99`, Bit `100–105` và Bit `106–111` (nằm trong Byte 13–14).",
      "Bit `64–67`, Bit `68–73` và Bit `74–79` (nằm trong Byte 9–10).",
      "Bit `112–115`, Bit `116–121` và Bit `122–127` (nằm trong Byte 15–16).",
      "Bit `32–35`, Bit `36–41` và Bit `42–47` (nằm trong Byte 5–6).",
    ],
    answer: "Bit `96–99`, Bit `100–105` và Bit `106–111` (nằm trong Byte 13–14).",
    explain:
      "12 byte đầu (bit `0–95`) gồm Port (4B) + Seq (4B) + Ack (4B). Tiếp theo ở Byte 13–14 là Data Offset (`96–99`), Reserved 6 bit (`100–105`) và 6 cờ điều khiển (`106–111`).",
  },
  {
    externalKey: "mmt_q2_20261231_q07",
    chapter: CH4,
    topic: "Header IPv4 & phân mảnh",
    blockIds: ["mmt_ch3_t04__f1"],
    difficulty: "medium",
    qType: "packet_analysis",
    question:
      "Trong phần cố định 20 byte của Header IPv4 (đánh số byte từ 1, bit từ 0), hai trường **Service Type / ToS (8 bit)** và **Identification (16 bit)** lần lượt nằm ở vị trí nào?",
    options: [
      "Byte 2 (Bit `8–15`) và Byte 5–6 (Bit `32–47`).",
      "Byte 1 (Bit `0–7`) và Byte 3–4 (Bit `16–31`).",
      "Byte 3 (Bit `16–23`) và Byte 7–8 (Bit `48–63`).",
      "Byte 9 (Bit `64–71`) và Byte 11–12 (Bit `80–95`).",
    ],
    answer: "Byte 2 (Bit `8–15`) và Byte 5–6 (Bit `32–47`).",
    explain:
      "Hàng 1 (Byte 1–4): Version+HLEN (Byte 1), Service Type/ToS (Byte 2, bit `8–15`), Total Length (Byte 3–4). Hàng 2 (Byte 5–8): Identification (Byte 5–6, bit `32–47`), Flags+Offset (Byte 7–8).",
  },
];

/**
 * Xoay vòng vị trí đáp án đúng trong mảng options 4 phần tử để cân bằng A/B/C/D.
 * @param {Array<string>} options Mảng phương án gốc.
 * @param {string} answer Đáp án đúng.
 * @param {number} targetIdx Vị trí đích (0..3).
 * @returns {{ options: Array<string>, answer: string }}
 */
function rotateOptions(options, answer, targetIdx) {
  const cleanOpts = options.map((o) => String(o).trim());
  const cleanAns = String(answer).trim();
  const curIdx = cleanOpts.findIndex((o) => o === cleanAns);
  if (curIdx === -1) {
    throw new Error(`Không tìm thấy đáp án đúng "${cleanAns}" trong options.`);
  }
  const others = cleanOpts.filter((_, i) => i !== curIdx);
  const rotated = [...others];
  rotated.splice(targetIdx % cleanOpts.length, 0, cleanAns);
  return { options: rotated, answer: cleanAns };
}

/**
 * Tạo chuỗi JSON Hint v3 gọn sạch từ nội dung câu hỏi, danh sách phương án, đáp án và giải thích.
 * @param {string} question Văn bản câu hỏi.
 * @param {Array<string>} options Mảng phương án.
 * @param {string} answer Đáp án đúng.
 * @param {string} explain Giải thích trọng tâm.
 * @returns {string}
 */
function buildHintV3(question, options, answer, explain) {
  return JSON.stringify({
    question_highlight: question,
    options: options.map((text) => ({
      text,
      hint: text === answer ? explain : "Không đúng với kiến thức trọng tâm của câu hỏi này.",
    })),
    theory_summary: explain,
  });
}

/**
 * Thực thi toàn bộ quy trình Auto-Backup, phân tầng tier3, nạp câu CORE và audit hậu kỳ.
 */
async function main() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) {
    throw new Error("Thiếu cấu hình TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN.");
  }

  const client = createClient({ url, authToken });
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "apply-q2-refinement.mjs" });
  const subjRes = await client.execute({
    sql: "SELECT id FROM subjects WHERE LOWER(name) = LOWER(?)",
    args: [SUBJECT_NAME],
  });
  if (!subjRes.rows.length) {
    throw new Error(`Không tìm thấy môn "${SUBJECT_NAME}".`);
  }
  const subjectId = String(subjRes.rows[0].id);

  // Tải dữ liệu hiện tại của môn để kiểm tra trước và Auto-Backup.
  const allQsRes = await client.execute({
    sql: "SELECT * FROM questions WHERE subject_id = ?",
    args: [subjectId],
  });
  const allLinksRes = await client.execute({
    sql: `SELECT qtl.question_id, qtl.block_id
          FROM question_theory_links qtl
          INNER JOIN theory_blocks tb ON tb.id = qtl.block_id
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          WHERE LOWER(tt.subject) = LOWER(?)`,
    args: [SUBJECT_NAME],
  });
  const allBlocksRes = await client.execute({
    sql: `SELECT tb.id, tb.anchor_code, tb.content, tt.topic, tc.chapter
          FROM theory_blocks tb
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          INNER JOIN theory_chapters tc ON tc.id = tt.chapter_id
          WHERE LOWER(tt.subject) = LOWER(?) AND tb.is_archived = 0`,
    args: [SUBJECT_NAME],
  });

  const blockMeta = new Map();
  for (const row of allBlocksRes.rows || []) {
    blockMeta.set(String(row.id), {
      blockId: String(row.id),
      anchor: String(row.anchor_code || "").toLowerCase(),
      topic: String(row.topic || ""),
      chapter: String(row.chapter || ""),
      quote: String(row.content || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 140),
    });
  }

  // Kiểm tra tồn tại toàn bộ block_id mục tiêu trước khi tạo backup hay ghi DB.
  const requiredBlockIds = [...new Set(NEW_CORE_QUESTIONS.flatMap((q) => q.blockIds))];
  const missingBlocks = requiredBlockIds.filter((bid) => !blockMeta.has(bid));
  if (missingBlocks.length > 0) {
    throw new Error(`Thiếu theory_blocks mục tiêu: ${missingBlocks.join(", ")}`);
  }

  // =========================================================================
  // AUTO-BACKUP BẮT BUỘC TRƯỚC KHI GHI
  // =========================================================================
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.resolve(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `db_backup_q2_refinement_${stamp}.json`);
  fs.writeFileSync(
    backupPath,
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        subject: SUBJECT_NAME,
        questionsCount: allQsRes.rows.length,
        linksCount: allLinksRes.rows.length,
        questions: allQsRes.rows,
        question_theory_links: allLinksRes.rows,
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`[BACKUP] Đã lưu ${allQsRes.rows.length} câu & ${allLinksRes.rows.length} liên kết tại: ${backupPath}`);

  // =========================================================================
  // 1. HẠ 16 CÂU [OUT-OF-SCOPE] VÀ BIẾN THỂ CON VỀ source_tier = 'tier3'
  // =========================================================================
  let matchedRoots = 0;
  let updatedTier3Rows = 0;
  const missingRoots = [];
  const tier3RootDetails = [];

  for (const id8 of OUT_OF_SCOPE_ID8_LIST) {
    const matched = allQsRes.rows.find((r) => String(r.id).startsWith(id8));
    if (!matched) {
      missingRoots.push(id8);
      continue;
    }
    const rootId = String(matched.id);
    matchedRoots += 1;
    const updRes = await client.execute({
      sql: `UPDATE questions
            SET source_tier = 'tier3'
            WHERE subject_id = ? AND (id = ? OR parent_question_id = ?) AND source_tier != 'tier3'`,
      args: [subjectId, rootId, rootId],
    });
    const familyCountRes = await client.execute({
      sql: "SELECT COUNT(*) AS cnt FROM questions WHERE subject_id = ? AND (id = ? OR parent_question_id = ?)",
      args: [subjectId, rootId, rootId],
    });
    const changed = Number(updRes.rowsAffected || 0);
    updatedTier3Rows += changed;
    tier3RootDetails.push({
      id8,
      prevTier: String(matched.source_tier || ""),
      familySize: Number(familyCountRes.rows?.[0]?.cnt || 0),
      changedToTier3: changed,
    });
  }
  console.log(`[TIER3] Khớp ${matchedRoots}/${OUT_OF_SCOPE_ID8_LIST.length} gốc [OUT-OF-SCOPE], cập nhật ${updatedTier3Rows} dòng sang tier3.`);
  if (missingRoots.length > 0) {
    console.log(`[TIER3] Không tìm thấy gốc: ${missingRoots.join(", ")}`);
  }

  // =========================================================================
  // 2. CHÈN 7 CÂU [CORE] MỚI (IDEMPOTENT THEO external_key)
  // =========================================================================
  let insertedCore = 0;
  let skippedExisting = 0;
  for (let i = 0; i < NEW_CORE_QUESTIONS.length; i += 1) {
    const raw = NEW_CORE_QUESTIONS[i];
    const dup = await client.execute({
      sql: "SELECT id FROM questions WHERE external_key = ?",
      args: [raw.externalKey],
    });
    if (dup.rows.length > 0) {
      skippedExisting += 1;
      continue;
    }

    const newId = crypto.randomUUID();
    const { options, answer } = rotateOptions(raw.options, raw.answer, i % 4);
    const hintText = buildHintV3(raw.question, options, answer, raw.explain);
    const refs = JSON.stringify(
      raw.blockIds.map((bid) => {
        const m = blockMeta.get(bid);
        return {
          chapter: raw.chapter,
          topic: raw.topic,
          anchor: m.anchor,
          quote: m.quote,
          blockId: m.blockId,
        };
      })
    );

    await client.execute({
      sql: `INSERT INTO questions (
              id, subject_id, question, options, answer, hint_text, hint_status, hint_updated_by,
              chapter, topic, difficulty, source_tier, q_type, external_key, images,
              theory_refs, question_role, parent_question_id, concept_tag
            ) VALUES (?, ?, ?, ?, ?, ?, 'approved', 'q2-refinement', ?, ?, ?, 'tier1', ?, ?, '[]', ?, 'representative', NULL, ?)`,
      args: [
        newId,
        subjectId,
        raw.question,
        JSON.stringify(options),
        answer,
        hintText,
        raw.chapter,
        raw.topic,
        raw.difficulty,
        raw.qType,
        raw.externalKey,
        refs,
        raw.externalKey,
      ],
    });

    for (const bid of raw.blockIds) {
      await client.execute({
        sql: "INSERT OR IGNORE INTO question_theory_links (question_id, block_id) VALUES (?, ?)",
        args: [newId, bid],
      });
    }
    insertedCore += 1;
  }
  console.log(`[NEW] Đã chèn mới ${insertedCore}/${NEW_CORE_QUESTIONS.length} câu [CORE] (bỏ qua ${skippedExisting} câu đã có).`);

  // =========================================================================
  // 3. AUDIT HẬU KỲ TOÀN MÔN
  // =========================================================================
  const postQs = (
    await client.execute({
      sql: "SELECT id, question_role, parent_question_id, source_tier, options, answer FROM questions WHERE subject_id = ?",
      args: [subjectId],
    })
  ).rows;
  const postMap = new Map(postQs.map((r) => [String(r.id), r]));
  let badParents = 0;
  let badAnswers = 0;
  let repCount = 0;
  let variantCount = 0;
  const tierCounts = {};

  for (const q of postQs) {
    const role = String(q.question_role || "");
    if (role === "representative") repCount += 1;
    else variantCount += 1;

    const tier = String(q.source_tier || "unknown");
    tierCounts[tier] = (tierCounts[tier] || 0) + 1;

    const p = q.parent_question_id ? String(q.parent_question_id).trim() : "";
    if (p) {
      const pr = postMap.get(p);
      if (!pr || (pr.parent_question_id && String(pr.parent_question_id).trim())) {
        badParents += 1;
      }
    }
    try {
      const opts = JSON.parse(String(q.options || "[]"));
      if (!opts.includes(String(q.answer || ""))) {
        badAnswers += 1;
      }
    } catch {
      badAnswers += 1;
    }
  }

  const unlinkedRes = await client.execute({
    sql: `SELECT COUNT(*) AS cnt
          FROM questions q
          LEFT JOIN question_theory_links qtl ON qtl.question_id = q.id
          WHERE q.subject_id = ? AND qtl.question_id IS NULL`,
    args: [subjectId],
  });
  const unlinked = Number(unlinkedRes.rows?.[0]?.cnt || 0);

  const dbfRes = await client.execute({
    sql: "SELECT id, source_tier FROM questions WHERE subject_id = ? AND id LIKE 'dbf3765f%'",
    args: [subjectId],
  });

  console.log(
    JSON.stringify(
      {
        backupPath,
        matchedTier3Roots: matchedRoots,
        missingTier3Roots: missingRoots,
        updatedTier3Rows,
        tier3RootDetails,
        insertedCore,
        skippedExisting,
        totalQuestionsAfter: postQs.length,
        repCount,
        variantCount,
        tierCounts,
        dbf3765fCheck: dbfRes.rows.map((r) => ({ id: String(r.id).slice(0, 8), source_tier: String(r.source_tier) })),
        BAD_PARENTS: badParents,
        BAD_ANSWERS: badAnswers,
        UNLINKED_ALL: unlinked,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[apply-q2-refinement Error]:", err);
  process.exit(1);
});
