/**
 * Đọc các phiên bản câu hỏi lịch sử theo lô nhỏ từ kho bất biến.
 * Không sửa cơ sở dữ liệu; không tải toàn bộ phiên bản ngoài phạm vi cần xem.
 */
import { readHistoryRevision } from "./historyUtils.js";
import { parseQuestionRevisionRow } from "./questionRevisionStore.js";

/** Khóa tra cứu revision được chứng minh. */
export function historyRevisionKey(item) {
  if (!item?.id) return null;
  const revision = readHistoryRevision(item) ?? (item.provenance==="legacy_baseline_reference" && item.referenceQuestionRevision===1 ? 1 : null);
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
            FROM question_revision_projection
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

/** Chỉ xác định câu còn tồn tại; không dùng nội dung hiện tại để dựng lịch sử. */
export async function loadHistoryCurrentMap(client, items) {
  const ids = [...new Set(items.filter(item => item?.id).map(item => String(item.id)))];
  const questions = new Map();
  for (let i = 0; i < ids.length; i += 200) {
    const chunk = ids.slice(i, i + 200);
    const result = await client.execute({
      sql: `SELECT id FROM questions WHERE id IN (${chunk.map(() => "?").join(",")})`,
      args: chunk,
    });
    for (const row of result.rows) questions.set(String(row.id), row);
  }
  return questions;
}
