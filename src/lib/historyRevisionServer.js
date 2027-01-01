/**
 * Đọc các phiên bản câu hỏi lịch sử theo lô nhỏ từ kho bất biến.
 * Không sửa cơ sở dữ liệu; không tải toàn bộ phiên bản ngoài phạm vi cần xem.
 */
import { readHistoryRevision, resolveHistoryDetail } from "./historyUtils.js";
import { parseQuestionRevisionRow } from "./questionRevisionStore.js";

/** Khóa tra cứu revision; lịch sử cũ chỉ đọc baseline 1 làm bản tham chiếu. */
export function historyRevisionKey(item) {
  if (!item?.id) return null;
  const explicit = item.questionRevision != null || item.contentRevision != null || item.question_revision != null;
  const revision = readHistoryRevision(item) ?? (explicit ? null : 1);
  return revision ? JSON.stringify([String(item.id), revision]) : null;
}

/**
 * Thu thập cặp ID câu/revision cần thiết và đọc bằng SELECT theo lô.
 * @param {Object} client Kết nối libSQL.
 * @param {Array<Object>} items Mục lịch sử đã được kiểm tra quyền.
 * @returns {Promise<Map<string,Object>>} Bản nội dung đã kiểm tra tính toàn vẹn.
 */
export async function loadHistoryRevisionMap(client, items) {
  const keys = new Set(items.map(historyRevisionKey).filter(Boolean));
  const pairs = [...keys].map(key => JSON.parse(key));
  const revisions = new Map();
  for (let i = 0; i < pairs.length; i += 100) {
    const chunk = pairs.slice(i, i + 100);
    const result = await client.execute({
      sql: `SELECT question_id, revision, content_json, content_sha256, created_at
            FROM question_revisions
            WHERE ${chunk.map(() => "(question_id = ? AND revision = ?)").join(" OR ")}`,
      args: chunk.flat(),
    });
    for (const row of result.rows) {
      const key = JSON.stringify([String(row.question_id), Number(row.revision)]);
      if (!keys.has(key)) continue;
      const snapshot = parseQuestionRevisionRow(row);
      if (snapshot) revisions.set(key, snapshot);
    }
  }
  return revisions;
}

/** Tải đúng các câu hiện còn tồn tại, chỉ dùng tham chiếu ở nơi không có revision cũ. */
export async function loadHistoryCurrentMap(client, items) {
  const ids = [...new Set(items.filter(item => item?.id).map(item => String(item.id)))];
  const questions = new Map();
  for (let i = 0; i < ids.length; i += 200) {
    const chunk = ids.slice(i, i + 200);
    const result = await client.execute({
      sql: `SELECT * FROM questions WHERE id IN (${chunk.map(() => "?").join(",")})`,
      args: chunk,
    });
    for (const row of result.rows) questions.set(String(row.id), row);
  }
  return questions;
}

/**
 * Tự động backfill các lượt `quiz_history` cũ của người dùng chưa có mặt trong `user_question_attempts`.
 * Dùng `INSERT OR IGNORE` với ID ổn định `${sourceRef}:${idx}:${qid}` để chạy lặp lại hoàn toàn an toàn.
 * @param {Object} client Client libSQL đã khởi tạo schema.
 * @param {string} username Tên đăng nhập.
 * @returns {Promise<number>} Số dòng attempt mới đã chèn.
 */
export async function backfillHistoryAttempts(client, username) {
  const cleanUser = String(username || "").trim();
  if (!cleanUser) return 0;


  // 1. Lấy các source_ref dạng history:* đã tồn tại của người dùng này
  const existingRes = await client.execute({
    sql: `SELECT DISTINCT source_ref
          FROM user_question_attempts
          WHERE lower(username) = ? AND source_ref LIKE 'history:%';`,
    args: [cleanUser.toLowerCase()],
  });
  const existingRefs = new Set(existingRes.rows.map((r) => String(r.source_ref || "")));

  // 2. Lấy toàn bộ lượt thi trong quiz_history của người dùng
  const histRes = await client.execute({
    sql: `SELECT id, username, subject, date, list_questions
          FROM quiz_history
          WHERE lower(username) = ? AND list_questions IS NOT NULL AND LENGTH(list_questions) > 2
          ORDER BY date ASC;`,
    args: [cleanUser.toLowerCase()],
  });

  const missingHistories = histRes.rows.filter((row) => !existingRefs.has(`history:${row.id}`));
  if (missingHistories.length === 0) return 0;

  // 3. Thu thập tất cả question_id cần tra cứu đáp án gốc
  const neededIds = new Set();
  const parsedHistories = [];
  for (const row of missingHistories) {
    let list = [];
    try {
      const parsed = JSON.parse(String(row.list_questions || "[]"));
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
    if (list.length === 0) continue;
    for (const item of list) {
      if (item && item.id) neededIds.add(String(item.id));
    }
    parsedHistories.push({ row, list });
  }
  if (neededIds.size === 0) return 0;

  // 4. Đọc revision bất biến và bản tham chiếu hiện hành theo lô nhỏ.
  const allItems = parsedHistories.flatMap(({ list }) => list);
  const [qMap, revisionMap] = await Promise.all([
    loadHistoryCurrentMap(client, allItems),
    loadHistoryRevisionMap(client, allItems),
  ]);

  // 5. Xây dựng batch INSERT OR IGNORE (mỗi batch tối đa 100 câu lệnh)
  const statements = [];
  for (const { row, list } of parsedHistories) {
    const sourceRef = `history:${row.id}`;
    const answeredAt = String(row.date || new Date().toISOString());
    const subject = String(row.subject || "");
    const owner = String(row.username || cleanUser);

    for (let idx = 0; idx < list.length; idx += 1) {
      const item = list[idx];
      if (!item || !item.id) continue;
      const qid = String(item.id);
      const detail = resolveHistoryDetail(
        item, qMap.get(qid) || null, revisionMap.get(historyRevisionKey(item)) || null,
      );
      // Không có is_correct nullable trong bảng attempt: legacy chưa xác minh
      // được bỏ ngoài backfill thay vì biến câu đã trả lời thành bỏ qua hoặc chấm lại.
      // Tổng lịch sử đã lưu và mọi dòng nhật ký hiện có vẫn giữ nguyên.
      if (detail.answer_status !== "correct" && detail.answer_status !== "wrong") continue;
      const selectedText = detail.user_selected_text ?? detail.options[detail.user_selected] ?? "";

      statements.push({
        sql: `INSERT OR IGNORE INTO user_question_attempts
              (id, username, subject, question_id, is_correct, selected_text, source_mode, source_ref, answered_at,
               selected_option_id, question_revision)
              VALUES (?, ?, ?, ?, ?, ?, 'history_backfill', ?, ?, ?, ?);`,
        args: [
          `${sourceRef}:${idx}:${qid}`,
          owner,
          subject,
          qid,
          detail.answer_status === "correct" ? 1 : 0,
          String(selectedText).slice(0, 400),
          sourceRef,
          answeredAt,
          detail.user_selected_option_id ?? null,
          detail.content_revision ?? null,
        ],
      });
    }
  }

  let inserted = 0;
  for (let i = 0; i < statements.length; i += 100) {
    const batch = statements.slice(i, i + 100);
    await client.batch(batch, "write");
    inserted += batch.length;
  }

  return inserted;
}
