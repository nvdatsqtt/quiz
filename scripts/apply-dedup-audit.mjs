/**
 * Script thực thi khử trùng lặp toàn môn Mạng Máy tính theo `docs/mmt/qkiemdinh-khutrung.md`.
 * Tuân thủ nghiêm ngặt chính sách Auto-Backup trước khi ghi lên Turso DB:
 *   backups/db_backup_dedup_audit_<timestamp>.json
 *
 * Lưu ý chống xung đột với bản vá Ch.1–5 trước đó:
 *   - KHÔNG xóa `d426f500` (đã chuyển thành ISO/OSI) và `18c2f6a3` (đã chuyển thành ICANN/IANA).
 *   - Cụm ARP 5.7: giữ `599a28c7` (ĐD) + `c2ca74dd` (MR) + gộp `dfa88bc7` vào `599a28c7`; xóa `5b504fa0`, `c2800d96`, `dec20cdd`.
 *   - Giữ độc lập `4f764dd7` (phân mảnh IPv4 Ch.4 4.4) trước khi xóa `a9f6cacb`.
 *
 * Cách chạy:
 *   node --env-file=.env.local scripts/apply-dedup-audit.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

const SUBJECT_NAME = "Mạng Máy tính";

async function main() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) throw new Error("Thiếu cấu hình Turso DB.");

  const client = createClient({ url, authToken });
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "apply-dedup-audit.mjs" });
  const subjRes = await client.execute({
    sql: "SELECT id FROM subjects WHERE LOWER(name) = LOWER(?)",
    args: [SUBJECT_NAME],
  });
  if (!subjRes.rows.length) throw new Error(`Không tìm thấy môn "${SUBJECT_NAME}"`);
  const subjectId = String(subjRes.rows[0].id);

  // Tải toàn bộ questions & question_theory_links của môn để Auto-Backup & tra cứu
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

  // =========================================================================
  // AUTO-BACKUP BẮT BUỘC TRƯỚC KHI GHI
  // =========================================================================
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.resolve(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `db_backup_dedup_audit_${stamp}.json`);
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
  console.log(`[BACKUP] Đã sao lưu ${allQsRes.rows.length} câu & ${allLinksRes.rows.length} liên kết -> ${backupPath}`);

  // Bản đồ tra cứu nhanh UUID đầy đủ từ id8 (cập nhật cục bộ khi xóa)
  const qMap = new Map(allQsRes.rows.map((r) => [String(r.id), { ...r }]));
  const findUuid = (id8) => {
    for (const id of qMap.keys()) {
      if (id.startsWith(id8)) return id;
    }
    return null;
  };

  let mergedCount = 0;
  let deletedCount = 0;
  let promotedCount = 0;

  /** Đảm bảo câu `id` đang ở vai trò `representative` độc lập */
  const ensureRep = async (id) => {
    if (!id || !qMap.has(id)) return;
    const row = qMap.get(id);
    if (row.question_role !== "representative" || row.parent_question_id) {
      await client.execute({
        sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?",
        args: [id],
      });
      row.question_role = "representative";
      row.parent_question_id = null;
      promotedCount += 1;
    }
  };

  /** Gộp câu `fromId8` (và mọi biến thể con của nó) làm variant của `toId8` */
  const mergeInto = async (fromId8, toId8) => {
    const fromId = findUuid(fromId8);
    const toId = findUuid(toId8);
    if (!fromId || !toId || fromId === toId) return;

    await ensureRep(toId);
    const targetRow = qMap.get(toId);

    await client.execute({
      sql: "UPDATE questions SET question_role = 'variant', parent_question_id = ?, chapter = ?, topic = ? WHERE id = ?",
      args: [toId, String(targetRow.chapter), String(targetRow.topic), fromId],
    });
    const fromRow = qMap.get(fromId);
    fromRow.question_role = "variant";
    fromRow.parent_question_id = toId;
    fromRow.chapter = targetRow.chapter;
    fromRow.topic = targetRow.topic;

    // Chuyển toàn bộ con của `fromId` về thẳng `toId` (phẳng 1 cấp, tránh BAD_PARENTS)
    for (const [kidId, kidRow] of qMap.entries()) {
      if (String(kidRow.parent_question_id || "") === fromId && kidId !== toId) {
        await client.execute({
          sql: "UPDATE questions SET parent_question_id = ? WHERE id = ?",
          args: [toId, kidId],
        });
        kidRow.parent_question_id = toId;
      }
    }
    mergedCount += 1;
  };

  /**
   * Xóa an toàn câu `delId8`: trước khi xóa sẽ chuyển mọi biến thể con sang `reparentToId8`
   * (hoặc thăng cấp thành `representative` nếu không chỉ định `reparentToId8`).
   */
  const safeDelete = async (delId8, reparentToId8 = null) => {
    const delId = findUuid(delId8);
    if (!delId) return;
    const toId = reparentToId8 ? findUuid(reparentToId8) : null;
    if (toId && toId !== delId) {
      await ensureRep(toId);
    }

    for (const [kidId, kidRow] of qMap.entries()) {
      if (String(kidRow.parent_question_id || "") === delId && kidId !== delId) {
        if (toId && toId !== kidId) {
          await client.execute({
            sql: "UPDATE questions SET parent_question_id = ? WHERE id = ?",
            args: [toId, kidId],
          });
          kidRow.parent_question_id = toId;
        } else {
          await client.execute({
            sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?",
            args: [kidId],
          });
          kidRow.question_role = "representative";
          kidRow.parent_question_id = null;
        }
      }
    }

    await client.execute({ sql: "DELETE FROM question_theory_links WHERE question_id = ?", args: [delId] });
    await client.execute({ sql: "DELETE FROM questions WHERE id = ?", args: [delId] });
    qMap.delete(delId);
    deletedCount += 1;
  };

  // =========================================================================
  // CHƯƠNG 1 (mmt_ch1) — giữ nguyên d426f500 (ISO) và 18c2f6a3 (ICANN/IANA)
  // =========================================================================
  const ch1Merges = [
    ["597a82e6", "7639cda2"],
    ["78552b85", "016b3757"],
    ["2a71aef7", "30fb89d4"],
    ["f3482755", "60ac4c48"],
    ["d9b7cef6", "3fd2a6c1"],
    ["80d66d2e", "4d934e46"],
    ["c0cab279", "7ee49a36"],
    ["316041dd", "28c728f8"],
    ["40fc5a02", "28c728f8"],
  ];
  for (const [f, t] of ch1Merges) await mergeInto(f, t);

  const ch1Deletes = [
    ["617bd711", "de93c561"],
    ["21143ac8", null],
    ["7de58c43", null],
    ["0e62dd3d", null],
    ["5e0803ac", null],
    ["1f9bb8d5", "adf503b7"],
    ["80ee78a1", "25c33fcc"],
    ["434919f9", "ba1a3b1f"],
    ["d989dd35", "28c728f8"],
  ];
  for (const [d, rp] of ch1Deletes) await safeDelete(d, rp);

  // =========================================================================
  // CHƯƠNG 2 (mmt_ch5)
  // =========================================================================
  const ch2Merges = [
    ["20eb5b50", "1957fd52"],
    ["fc0877c5", "ad3cc11d"],
    ["52d7b32b", "20128343"],
    ["2b74b3bd", "168cc213"],
    ["5d69c01a", "e793bc59"],
    ["7f126b20", "5f5078d0"],
    ["762937a9", "02541f91"],
    ["965e129f", "cca25b44"],
    ["0da8fc71", "905fee27"],
    ["a9349aea", "215b07b4"],
    ["d1ddeb1f", "213f3058"],
    ["a4338333", "02c8a554"],
    ["577f573a", "71106e1a"],
  ];
  for (const [f, t] of ch2Merges) await mergeInto(f, t);

  const ch2Deletes = [
    ["f5b73290", null],
    ["ee6a40d3", "168cc213"],
    ["4916b40b", "6c758fd6"],
    ["ab22ee55", "5f5078d0"],
    ["1db970f7", null],
    ["3a5728b5", null],
    ["060e9197", null],
    ["ed33bd59", null],
    ["42e1354a", null],
    ["fa5f815e", "ca94f3f5"],
    ["894fe9b0", null],
    ["795bcc61", "213f3058"],
    ["e3f6d4f8", "02c8a554"],
    ["6ea6af85", null],
    ["9fb17b8b", null],
    ["f233927f", null],
  ];
  for (const [d, rp] of ch2Deletes) await safeDelete(d, rp);

  // =========================================================================
  // CHƯƠNG 3 (mmt_ch4)
  // =========================================================================
  const ch3Merges = [
    ["1f25a65e", "e21fe1df"],
    ["138c9f2c", "e4df5bac"],
    ["53ce742e", "1c6ead71"],
    ["4ac871ff", "1096db78"],
    ["be32af72", "2a4dd1e4"],
    ["21aa59b8", "e5d74856"],
    ["c895de5f", "d0d14a34"],
    ["a2ee2515", "2f03e6b1"],
    ["61dd4d8b", "b79d1013"],
    ["97edbbd6", "b79d1013"],
    ["7a36df77", "f8e3206e"],
    ["5a280c0f", "1c27ac4e"],
    ["7e27f2cc", "bc2e0050"],
    ["ffc80aa1", "055e3b38"],
    ["eedd90b2", "6949133f"],
    ["a883fdb7", "6056706d"],
    ["be48d119", "6056706d"],
  ];
  for (const [f, t] of ch3Merges) await mergeInto(f, t);

  const ch3Deletes = [
    ["83bf5c29", "e21fe1df"],
    ["5ec73142", "e21fe1df"],
    ["cb16c072", "2a4dd1e4"],
    ["4fca713c", "d0d14a34"],
    ["93af2213", "2f03e6b1"],
    ["f5f4b660", "f8e3206e"],
    ["3edd296b", "bc2e0050"],
    ["b7182a5c", "6949133f"],
  ];
  for (const [d, rp] of ch3Deletes) await safeDelete(d, rp);

  // =========================================================================
  // CHƯƠNG 4 (mmt_ch3)
  // =========================================================================
  const ch4Merges = [
    ["a9d662f8", "592a18d2"],
    ["d13853b0", "1b46ce15"],
    ["1f134d63", "4ca3f515"],
    ["4fb6f944", "cc9d6d10"],
    ["9b9cb8c9", "174d19d9"],
    ["8b259d24", "cedc7895"],
    ["8642b999", "3acd778a"],
    ["750df12e", "e4cafcab"],
    ["60e7fb01", "063e1a8b"],
  ];
  for (const [f, t] of ch4Merges) await mergeInto(f, t);

  const ch4Deletes = [
    ["19ff2cab", "9cc4bf68"],
    ["5caf1207", "671c0d64"],
    ["e11510dc", "3acd778a"],
    ["31020250", "2f975c99"],
    ["b1584c15", "68154dbe"],
    ["0fd97751", "22dff731"],
  ];
  for (const [d, rp] of ch4Deletes) await safeDelete(d, rp);

  // =========================================================================
  // CHƯƠNG 5 (mmt_ch2)
  // =========================================================================
  const ch5Merges = [
    ["687b87a4", "8c027efa"],
    ["3f95009b", "176b30b4"],
    ["675a4322", "5b93589f"],
    ["884a1809", "b69af324"],
    ["3d486a02", "cac42ef9"],
    ["1cc301f1", "4e500426"],
    ["0bcf3d0b", "0fb750b4"],
    ["c9d5e27a", "1b3f60ce"],
    ["6a21d870", "b57b488f"],
    ["5c161a84", "0b5edf9c"],
    ["dfa88bc7", "599a28c7"],
    ["22db3cd6", "05e3b38a"],
    ["2e1cb0ee", "4a93e6f2"],
    ["d238474f", "c7974319"],
    ["dab6a5ac", "79a1e396"],
  ];
  for (const [f, t] of ch5Merges) await mergeInto(f, t);

  const ch5Deletes = [
    ["f4bc2065", "0a5af35c"],
    ["d50a1fa6", "6d839923"],
    ["e4a641cc", "cac42ef9"],
    ["b16b4a15", "4e500426"],
    ["29607ea9", "a9caeffc"],
    ["05db60cd", "22c67337"],
    ["4fa81275", "1b3f60ce"],
    ["6878963c", "1b3f60ce"],
    ["0dcdbb14", "875aaccb"],
    ["4e527dc6", "f31db13c"],
    ["699f9f20", "ff84a2c5"],
    ["9e2c6c75", "0987a7d6"],
    ["5b504fa0", "599a28c7"],
    ["c2800d96", "599a28c7"],
    ["dec20cdd", "599a28c7"],
    ["ff440ebc", "bac76d71"],
    ["9d259b9f", "4a93e6f2"],
    ["f4234b9f", "c8877c54"],
    ["e7ac26ec", "c7974319"],
    ["f8e10465", "79a1e396"],
  ];
  for (const [d, rp] of ch5Deletes) await safeDelete(d, rp);

  // =========================================================================
  // XUYÊN CHƯƠNG (L4)
  // =========================================================================
  await safeDelete("d3351f62", "f31db13c");
  await safeDelete("4cb32c90", "b57b488f");
  await mergeInto("863fb791", "19d6faa0");
  // Giữ độc lập 4f764dd7 (phân mảnh IPv4 Ch.4 4.4) trước khi xóa a9f6cacb
  const id4f = findUuid("4f764dd7");
  if (id4f) await ensureRep(id4f);
  await safeDelete("a9f6cacb", "19d6faa0");

  // =========================================================================
  // AUDIT HẬU KỲ TOÀN MÔN
  // =========================================================================
  const postQs = (
    await client.execute({
      sql: "SELECT id, parent_question_id, options, answer FROM questions WHERE subject_id = ?",
      args: [subjectId],
    })
  ).rows;
  const postMap = new Map(postQs.map((r) => [String(r.id), r]));
  let badParents = 0;
  let badAnswers = 0;
  let reps = 0;
  for (const q of postQs) {
    const p = q.parent_question_id ? String(q.parent_question_id).trim() : "";
    if (p) {
      const pr = postMap.get(p);
      if (!pr || (pr.parent_question_id && String(pr.parent_question_id).trim())) badParents += 1;
    } else {
      reps += 1;
    }
    try {
      const opts = JSON.parse(String(q.options || "[]"));
      if (!opts.includes(String(q.answer || ""))) badAnswers += 1;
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

  console.log(
    JSON.stringify(
      {
        backupPath,
        promotedCount,
        mergedCount,
        deletedCount,
        totalQuestionsAfter: postQs.length,
        representatives: reps,
        variants: postQs.length - reps,
        BAD_PARENTS: badParents,
        BAD_ANSWERS: badAnswers,
        UNLINKED: unlinked,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[apply-dedup-audit Error]:", err);
  process.exit(1);
});
