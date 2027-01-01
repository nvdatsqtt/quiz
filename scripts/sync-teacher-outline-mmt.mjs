/**
 * Script đồng bộ toàn diện Ngân hàng Câu hỏi Mạng Máy tính theo Đề cương Chính thức 5 Chương
 * (ngày 29/12/2026) lên Turso DB:
 * - Pha 1: Auto-Backup bắt buộc toàn bộ bảng questions (MMT) & theory_overrides + file .sha256.
 * - Pha 2: Tái phân loại (đưa IPsec về Chủ đề 3, nâng SDN/QoS, tách ARP/DHCP/AP/CSMA/CA),
 *          gỡ theory_overrides chứa phần VLAN ngoài đề cương, hạ câu ngoài đề cương xuống tier4.
 * - Pha 3: Vá sạch 5 câu có hint trùng hoặc ngắn (< 15 ký tự).
 * - Pha 4: Upsert idempotent 75 câu hỏi mới từ teacherOutlinePack.json.
 * - Pha 5: Kiểm chứng tự động 0 lỗi dữ liệu và 100% câu core thuộc đúng 5 chương · 35 chuyên đề.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";
import { MMT_CURRICULUM } from "../src/data/mmt-curriculum/index.js";

// Nạp biến môi trường từ .env.local / .env
for (const envName of [".env.local", ".env"]) {
  const envPath = path.resolve(envName);
  if (!fs.existsSync(envPath)) continue;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const packPath = path.resolve("src/data/mmt-curriculum/teacherOutlinePack.json");
const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
const SUBJECT_ID = pack.meta.subjectId;

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "",
});

const CH1 = "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng";
const CH2 = "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ";
const CH3 = "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến";
const CH4 = "Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)";
const CH5 = "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket";

const VALID_TOPICS = new Set();
for (const st of MMT_CURRICULUM) {
  for (const t of st.topics) {
    VALID_TOPICS.add(`${st.chapter}|||${t.topic}`);
  }
}

const REMOVED_TOPICS = new Set([
  "Môi trường và chế độ truyền dẫn",
  "Công cụ mô phỏng và phân tích gói tin",
  "Đóng khung và nhồi bit/byte",
  "HDLC và PPP",
  "WLAN và VLAN",
  "ARP, DHCP, ICMP & IGMP",
  "NAT & dịch địa chỉ",
  "TCP: kiểm soát tắc nghẽn",
  "Lập trình socket",
]);

const OUT_OF_SCOPE_REGEX =
  /(\bATM\b.*53\s*byte|53\s*byte.*\bATM\b|\bBGP\b|\bEIGRP\b|802\.1Q|\bVLAN\b|\bSTP\b|Spanning Tree|\bSCTP\b|\bcwnd\b|\bssthresh\b|\bTahoe\b|\bReno\b|\bCUBIC\b|\bCSR\b|\bSSR\b|\bSEO\b)/i;

// Bản vá chuẩn Hint v3 (4 giải thích độc lập, chi tiết) cho 5 câu còn tồn đọng hint ngắn/trùng
const FIXED_HINTS_BY_KEY = {
  "mmt-b6-0101": (q) => ({
    question_highlight: q.question,
    options: JSON.parse(q.options).map((opt) => {
      if (opt === q.answer) {
        return {
          text: opt,
          hint: "Đúng: Sau khi gửi ACK cuối cho FIN, bên chủ động đóng giữ TIME_WAIT trong 2MSL để gửi lại ACK nếu FIN bị lặp và tránh segment cũ gây nhiễu phiên mới.",
        };
      }
      if (/vĩnh viễn/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: TIME_WAIT chỉ duy trì tạm thời trong đúng 2MSL rồi giải phóng cổng, không giữ cổng vĩnh viễn.",
        };
      }
      if (/giải phóng|ngay lập tức/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Nếu giải phóng ngay mà ACK cuối bị thất lạc thì bên kia gửi lại FIN sẽ không còn trạng thái đóng chuẩn.",
        };
      }
      if (/tăng tốc|mã hóa|băng thông/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: TIME_WAIT không phục vụ tăng tốc truyền hay mã hóa mà nhằm bảo vệ quá trình đóng kết nối TCP an toàn.",
        };
      }
      return {
        text: opt,
        hint: `Sai: Phương án "${opt.slice(0, 45)}..." không mô tả đúng hai mục đích cốt lõi của trạng thái TIME_WAIT (2MSL) trong TCP.`,
      };
    }),
  }),
  "mmt-b6-0112": (q) => ({
    question_highlight: q.question,
    options: JSON.parse(q.options).map((opt) => {
      if (opt === q.answer) {
        return {
          text: opt,
          hint: "Đúng: Tường lửa (firewall) lọc lưu lượng và thực thi chính sách kiểm soát truy cập giữa các vùng mạng tin cậy/không tin cậy.",
        };
      }
      if (/DNS|tên miền/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Phân giải tên miền sang địa chỉ IP là nhiệm vụ của máy chủ DNS (cổng 53), không phải tường lửa.",
        };
      }
      if (/MAC|switch|chuyển mạch/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Học bảng MAC và chuyển khung nội bộ trong LAN là nhiệm vụ của Switch tầng Liên kết dữ liệu.",
        };
      }
      return {
        text: opt,
        hint: "Sai: Khuếch đại tín hiệu quang hay vật lý là chức năng của bộ lặp Repeater, không phải Firewall.",
      };
    }),
  }),
  "mmt-c4-0014": (q) => ({
    question_highlight: q.question,
    options: JSON.parse(q.options).map((opt) => {
      if (opt === q.answer) {
        return {
          text: opt,
          hint: "Đúng: Header TCP cố định 20 byte (Options tối đa 40 byte); Data Offset tính theo từ 4-byte nên nhận giá trị 5–15 (tương ứng 20–60 byte).",
        };
      }
      if (/đơn vị byte/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Data Offset không đếm trực tiếp theo byte mà đếm theo đơn vị từ 32-bit (4 byte).",
        };
      }
      if (/40.*byte/i.test(opt) && /20/i.test(opt) === false) {
        return {
          text: opt,
          hint: "Sai: Chiều dài tối thiểu cố định của TCP Header chỉ là 20 byte (Data Offset = 5), không phải 40 byte.",
        };
      }
      return {
        text: opt,
        hint: "Sai: Khoảng giá trị Data Offset 4 bit hợp lệ cho TCP là 5–15 (nhân 4 ra 20–60 byte), không phải giá trị khác.",
      };
    }),
  }),
  "mmt-c4-0035": (q) => ({
    question_highlight: q.question,
    options: JSON.parse(q.options).map((opt) => {
      if (opt === q.answer) {
        return {
          text: opt,
          hint: "Đúng: TCP Server chuẩn luôn gọi lần lượt socket() → bind() → listen() → accept() để tạo socket kết nối riêng cho mỗi client.",
        };
      }
      if (/connect/i.test(opt) && /listen/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Hàm connect() chỉ dùng phía TCP Client để chủ động kết nối tới Server, không nằm trong chuỗi khởi tạo TCP Server.",
        };
      }
      if (/accept.*bind/i.test(opt) || /listen.*bind/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Thứ tự bị đảo ngược; Server bắt buộc gọi bind() gắn IP/Port trước rồi mới listen() và accept().",
        };
      }
      return {
        text: opt,
        hint: "Sai: TCP Server cần cả bind(), listen() và accept() đúng thứ tự thay vì bỏ sót bước lắng nghe/chấp nhận.",
      };
    }),
  }),
  "mmt-c7g-0034": (q) => ({
    question_highlight: q.question,
    options: JSON.parse(q.options).map((opt) => {
      if (opt === q.answer) {
        return {
          text: opt,
          hint: "Đúng: Diffie–Hellman dựa trên độ khó bài toán logarit rời rạc: hai bên tính chung g^(ab) mod p mà không cần gửi khóa bí mật a, b.",
        };
      }
      if (/nguyên tố|thừa số|RSA/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Độ khó phân tích thừa số số nguyên lớn là nền tảng của mật mã RSA, không phải trao đổi khóa Diffie–Hellman.",
        };
      }
      if (/hoán vị|thay thế|DES|AES/i.test(opt)) {
        return {
          text: opt,
          hint: "Sai: Hoán vị và thay thế bit theo vòng lặp là nguyên lý của mã khối đối xứng như DES/AES.",
        };
      }
      return {
        text: opt,
        hint: "Sai: Diffie–Hellman tuyệt đối giữ bí mật số mũ riêng (a, b), chỉ trao đổi giá trị công khai g^a mod p và g^b mod p.",
      };
    }),
  }),
};

function buildHintV3Json(q) {
  return JSON.stringify({
    question_highlight: q.question_highlight || q.question,
    options: q.options.map((opt, idx) => ({
      text: opt === q.answer ? opt : `<s>${opt}</s>`,
      hint: q.option_hints[idx] || "",
    })),
  });
}

async function main() {
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "sync-teacher-outline-mmt.mjs" });
  // ===== PHA 1: AUTO-BACKUP TOÀN DIỆN =====
  const existingQRes = await client.execute({
    sql: "SELECT * FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });
  const existingOverridesRes = await client.execute("SELECT * FROM theory_overrides");

  fs.mkdirSync("backups", { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join("backups", `db_backup_mmt_teacher_outline_${ts}.json`);
  const backupPayload = JSON.stringify(
    {
      createdAt: new Date().toISOString(),
      subjectId: SUBJECT_ID,
      questionsCount: existingQRes.rows.length,
      overridesCount: existingOverridesRes.rows.length,
      questions: existingQRes.rows,
      theory_overrides: existingOverridesRes.rows,
    },
    null,
    2
  );
  fs.writeFileSync(backupPath, backupPayload, "utf8");
  const sha256 = crypto.createHash("sha256").update(backupPayload).digest("hex");
  fs.writeFileSync(`${backupPath}.sha256`, `${sha256}  ${path.basename(backupPath)}\n`, "utf8");
  console.log(`[Pha 1 - Auto-Backup]: Đã sao lưu ${existingQRes.rows.length} câu + ${existingOverridesRes.rows.length} theory_overrides -> ${backupPath}`);

  // ===== PHA 2: TÁI PHÂN LOẠI & LOẠI BỎ PHẦN NGOÀI ĐỀ CƯƠNG GV =====
  const overrideIdToDelete =
    "mạng máy tính|||Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ|||Switch và chuyển mạch LAN";
  await client.execute({
    sql: "DELETE FROM theory_overrides WHERE id = ?",
    args: [overrideIdToDelete],
  });
  console.log("[Pha 2 - Overrides]: Đã gỡ bản override Switch/VLAN cũ (đã sao lưu trong file backup).");

  const reclassStats = {
    ipsecMoved: 0,
    sdnPromoted: 0,
    qosPromoted: 0,
    arpMoved: 0,
    dhcpMoved: 0,
    ttlMoved: 0,
    wlanSplit: 0,
    demotedToTier4: 0,
  };
  const updateStmts = [];
  const existingByExtKey = new Map();

  for (const row of existingQRes.rows) {
    const extKey = String(row.external_key || "");
    if (extKey) existingByExtKey.set(extKey, row.id);
    if (extKey.startsWith("mmt-teacher-20261229-")) continue;

    const text = `${row.question} ${row.options} ${row.answer}`;
    let nextChapter = row.chapter;
    let nextTopic = row.topic;
    let nextTier = row.source_tier;

    // 1. Đưa IPsec ở Chủ đề 7 về thẳng Chủ đề 3 (Tầng Mạng)
    if (row.chapter.startsWith("Chủ đề 7:") && /\b(IPsec|ESP|AH)\b/i.test(text)) {
      nextChapter = CH3;
      nextTopic = "Bảo mật tầng mạng (IPsec)";
      nextTier = "tier1";
      reclassStats.ipsecMoved += 1;
    }
    // 2. Nâng câu SDN và QoS ở Chủ đề 1 lên tier1
    else if (row.chapter === CH1 && /\bSDN\b|Software[- ]Defined/i.test(text)) {
      nextTopic = "Mô hình ứng dụng mạng";
      nextTier = "tier1";
      reclassStats.sdnPromoted += 1;
    } else if (row.chapter === CH1 && /\bQoS\b|Quality of Service|chất lượng dịch vụ/i.test(text)) {
      nextTopic = "Kỹ thuật chuyển mạch";
      nextTier = "tier1";
      reclassStats.qosPromoted += 1;
    }
    // 3. Tách câu ARP / DHCP / ICMP-TTL từ chuyên đề cũ "ARP, DHCP, ICMP & IGMP"
    else if (row.chapter === CH3 && row.topic === "ARP, DHCP, ICMP & IGMP") {
      if (/\b(IGMP|MLD|Proxy ARP)\b/i.test(text)) {
        nextTier = "tier4";
        reclassStats.demotedToTier4 += 1;
      } else if (/\bARP\b/i.test(text) && !/\bDHCP\b/i.test(text)) {
        nextChapter = CH2;
        nextTopic = "Ethernet và địa chỉ MAC";
        reclassStats.arpMoved += 1;
      } else if (/\bDHCP\b|\bDORA\b/i.test(text)) {
        nextChapter = CH5;
        nextTopic = "DHCP";
        reclassStats.dhcpMoved += 1;
      } else if (/\b(ICMP|TTL)\b/i.test(text)) {
        nextTopic = "Tổng quan tầng mạng & chuyển tiếp";
        reclassStats.ttlMoved += 1;
      } else {
        nextTier = "tier4";
        reclassStats.demotedToTier4 += 1;
      }
    }
    // 4. Tách câu thuần Access Point / CSMA/CA từ chuyên đề cũ "WLAN và VLAN"
    else if (row.chapter === CH2 && row.topic === "WLAN và VLAN") {
      if (/VLAN|802\.1Q|Trunk/i.test(text)) {
        nextTier = "tier4";
        reclassStats.demotedToTier4 += 1;
      } else if (/Access Point|\bAP\b/i.test(text)) {
        nextTopic = "Switch và chuyển mạch LAN";
        reclassStats.wlanSplit += 1;
      } else if (/CSMA\/CA|RTS\/CTS/i.test(text)) {
        nextTopic = "Đa truy cập kênh truyền";
        reclassStats.wlanSplit += 1;
      } else {
        nextTier = "tier4";
        reclassStats.demotedToTier4 += 1;
      }
    }
    // 5. Hạ các câu thuộc chủ đề bị lược bỏ hoặc chứa khái niệm ngoài đề cương GV xuống tier4
    else if (
      row.chapter.startsWith("Chủ đề 6:") ||
      row.chapter.startsWith("Chủ đề 7:") ||
      REMOVED_TOPICS.has(row.topic) ||
      OUT_OF_SCOPE_REGEX.test(text)
    ) {
      if (nextTier !== "tier4") {
        nextTier = "tier4";
        reclassStats.demotedToTier4 += 1;
      }
    }

    if (
      nextChapter !== row.chapter ||
      nextTopic !== row.topic ||
      nextTier !== row.source_tier
    ) {
      updateStmts.push({
        sql: "UPDATE questions SET chapter = ?, topic = ?, source_tier = ? WHERE id = ?",
        args: [nextChapter, nextTopic, nextTier, row.id],
      });
    }
  }

  // ===== PHA 3: VÁ SẠCH 5 CÂU HINT LỖI =====
  let hintsFixed = 0;
  for (const row of existingQRes.rows) {
    const fixer = FIXED_HINTS_BY_KEY[row.external_key];
    if (!fixer) continue;
    const newHint = JSON.stringify(fixer(row));
    updateStmts.push({
      sql: "UPDATE questions SET hint_text = ?, hint_status = 'done' WHERE id = ?",
      args: [newHint, row.id],
    });
    hintsFixed += 1;
  }

  for (let i = 0; i < updateStmts.length; i += 50) {
    await client.batch(updateStmts.slice(i, i + 50), "write");
  }
  console.log("[Pha 2 & 3 - Reclassify + Fix Hints]:", { ...reclassStats, hintsFixed, statementsExecuted: updateStmts.length });

  // ===== PHA 4: UPSERT 75 CÂU HỎI MỚI =====
  let inserted = 0;
  let updated = 0;
  const upsertStmts = [];
  for (const q of pack.questions) {
    const hintText = buildHintV3Json(q);
    const optionsJson = JSON.stringify(q.options);
    const existingId = existingByExtKey.get(q.external_key);
    if (existingId) {
      updated += 1;
      upsertStmts.push({
        sql: `UPDATE questions
              SET question = ?, options = ?, answer = ?, hint_text = ?, hint_status = 'done',
                  chapter = ?, topic = ?, difficulty = ?, source_tier = ?, q_type = ?
              WHERE id = ?`,
        args: [
          q.question,
          optionsJson,
          q.answer,
          hintText,
          q.chapter,
          q.topic,
          q.difficulty,
          q.source_tier,
          q.q_type,
          existingId,
        ],
      });
    } else {
      inserted += 1;
      upsertStmts.push({
        sql: `INSERT INTO questions (
                id, subject_id, question, options, answer, hint_text, hint_status,
                chapter, topic, difficulty, source_tier, q_type, external_key, images
              ) VALUES (?, ?, ?, ?, ?, ?, 'done', ?, ?, ?, ?, ?, ?, '[]')`,
        args: [
          crypto.randomUUID(),
          SUBJECT_ID,
          q.question,
          optionsJson,
          q.answer,
          hintText,
          q.chapter,
          q.topic,
          q.difficulty,
          q.source_tier,
          q.q_type,
          q.external_key,
        ],
      });
    }
  }
  for (let i = 0; i < upsertStmts.length; i += 50) {
    await client.batch(upsertStmts.slice(i, i + 50), "write");
  }
  console.log("[Pha 4 - Upsert 75 câu mới]:", { inserted, updated });

  // ===== PHA 5: KIỂM CHỨNG TỰ ĐỘNG SAU ĐỒNG BỘ =====
  const allAfter = await client.execute({
    sql: "SELECT id, external_key, chapter, topic, difficulty, source_tier, question, options, answer, hint_text FROM questions WHERE subject_id = ?",
    args: [SUBJECT_ID],
  });

  let badAnswer = 0;
  let dupOptions = 0;
  let badHint = 0;
  let shortHint = 0;
  let dupOptionHints = 0;
  let orphanCoreTopic = 0;
  const byChapterCore = {};
  const byChapterTier4 = {};

  for (const q of allAfter.rows) {
    const isCore = q.source_tier !== "tier4";
    if (isCore) {
      byChapterCore[q.chapter] = (byChapterCore[q.chapter] || 0) + 1;
      if (!VALID_TOPICS.has(`${q.chapter}|||${q.topic}`)) {
        orphanCoreTopic += 1;
        console.warn("ORPHAN_CORE:", q.external_key, q.chapter, "|", q.topic);
      }
    } else {
      byChapterTier4[q.chapter] = (byChapterTier4[q.chapter] || 0) + 1;
    }

    let opts = [];
    try {
      opts = JSON.parse(q.options);
    } catch {
      badAnswer += 1;
      continue;
    }
    if (!Array.isArray(opts) || opts.length !== 4 || !opts.includes(q.answer)) badAnswer += 1;
    if (new Set(opts.map((x) => String(x).trim())).size !== opts.length) dupOptions += 1;

    try {
      const h = JSON.parse(q.hint_text || "{}");
      if (!Array.isArray(h.options) || h.options.length !== 4) badHint += 1;
      else {
        const hs = h.options.map((o) => String(o.hint || "").trim());
        if (hs.some((x) => x.length < 15)) shortHint += 1;
        if (new Set(hs).size < 4) dupOptionHints += 1;
      }
    } catch {
      badHint += 1;
    }
  }

  console.log("=== [Pha 5 - VERIFY TURSO DB] ===");
  console.log("Tổng số câu trong DB:", allAfter.rows.length);
  console.log("Chất lượng:", { badAnswer, dupOptions, badHint, shortHint, dupOptionHints, orphanCoreTopic });
  console.log("Số câu ĐỀ CƯƠNG CHÍNH THỨC (tier1..tier3) theo 5 chương:");
  for (const st of MMT_CURRICULUM) {
    console.log(`  - ${st.shortTitle}: ${byChapterCore[st.chapter] || 0} câu`);
  }
  console.log("Số câu NGOÀI ĐỀ CƯƠNG (tier4 - ẩn mặc định):", Object.values(byChapterTier4).reduce((a, b) => a + b, 0));
  console.log("Chi tiết tier4:", byChapterTier4);
}

main().catch((err) => {
  console.error("[Sync Error]:", err);
  process.exit(1);
});
