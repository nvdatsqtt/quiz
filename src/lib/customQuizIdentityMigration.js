/**
 * Migration đề cá nhân chạy trong giao dịch cutover do người gọi quản lý.
 * Không đọc thông tin tài khoản, không chạy từ request luyện tập.
 */
import { randomUUID } from "node:crypto";
import { planLegacyCustomQuizIdentity } from "./customQuizIdentity.js";

/** Chế độ dry-run chỉ báo số lượng; apply đòi caller đã sao lưu và giữ transaction. */
export async function migrateLegacyCustomQuizzes(client, { apply = false } = {}) {
  const { rows } = await client.execute("SELECT id, questions_json FROM user_custom_quizzes ORDER BY id");
  const result = { scanned: rows.length, alreadyMigrated: 0, ready: 0, applied: 0, unresolved: [] };
  for (const row of rows) {
    let questions;
    try { questions = JSON.parse(row.questions_json); } catch { questions = null; }
    const planned = planLegacyCustomQuizIdentity(questions, randomUUID);
    if (planned.status === "already_migrated") {
      result.alreadyMigrated++;
    } else if (planned.status === "legacy_unresolved") {
      // Không sửa một phần rồi mất nội dung/schema cũ, chỉ ghi ID bộ cần rà.
      result.unresolved.push(String(row.id));
    } else {
      result.ready++;
      if (apply) {
        const changed = await client.execute({
          sql: "UPDATE user_custom_quizzes SET questions_json=? WHERE id=? AND questions_json IS ?",
          args: [JSON.stringify(planned.questions), row.id, row.questions_json],
        });
        if (changed.rowsAffected !== 1) throw new Error("Bộ đề cá nhân đã đổi trong lúc migration.");
        result.applied++;
      }
    }
  }
  return result;
}

function invalidUuid(expression) {
  return `(${expression} IS NULL OR typeof(${expression}) <> 'text' OR length(${expression}) <> 36
    OR substr(${expression},9,1) <> '-' OR substr(${expression},14,1) <> '-'
    OR substr(${expression},19,1) <> '-' OR substr(${expression},24,1) <> '-'
    OR length(replace(${expression},'-','')) <> 32
    OR lower(replace(${expression},'-','')) GLOB '*[^0-9a-f]*')`;
}

/**
 * Cổng chặn writer SQL cũ sau cutover. Không can thiệp UPDATE thành tích;
 * bộ đề đã ghi câu hỏi là bất biến, thay thế nội dung phải tạo bộ đề mới.
 */
export async function installCustomQuizIdentityGuards(client) {
  const qId = "json_extract(q.value,'$.id')";
  const oId = "json_extract(o.value,'$.id')";
  const key = "json_extract(q.value,'$.correct_option_id')";
  await client.execute(`CREATE TRIGGER IF NOT EXISTS guard_custom_quiz_identity_insert
    BEFORE INSERT ON user_custom_quizzes
    WHEN NOT json_valid(NEW.questions_json) OR json_type(NEW.questions_json) <> 'array'
      OR json_array_length(NEW.questions_json) < 1
      OR EXISTS (
        SELECT 1 FROM json_each(NEW.questions_json) q
        WHERE q.type <> 'object' OR ${invalidUuid(qId)} OR ${invalidUuid(key)}
          OR json_type(q.value,'$.question') IS NOT 'text'
          OR trim(json_extract(q.value,'$.question')) = ''
          OR json_type(q.value,'$.revision') IS NOT 'integer'
          OR json_extract(q.value,'$.revision') < 1
          OR json_type(q.value,'$.answer') IS NOT NULL
          OR json_type(q.value,'$.answerIndex') IS NOT NULL
          OR json_type(q.value,'$.options') IS NOT 'array'
          OR json_array_length(q.value,'$.options') < 2
          OR (SELECT count(*) FROM json_each(q.value,'$.options') o
              WHERE ${oId} = ${key}) <> 1
          OR EXISTS (
            SELECT 1 FROM json_each(q.value,'$.options') o
            WHERE o.type <> 'object' OR ${invalidUuid(oId)}
              OR json_type(o.value,'$.text') IS NOT 'text'
              OR trim(json_extract(o.value,'$.text')) = ''
          )
      )
      OR EXISTS (SELECT 1 FROM json_each(NEW.questions_json) q GROUP BY ${qId} HAVING count(*) > 1)
      OR EXISTS (SELECT 1 FROM json_each(NEW.questions_json) q, json_each(q.value,'$.options') o
                  GROUP BY ${oId} HAVING count(*) > 1)
    BEGIN SELECT RAISE(ABORT,'Bộ đề cá nhân thiếu identity chuẩn'); END`);
  await client.execute(`CREATE TRIGGER IF NOT EXISTS guard_custom_quiz_identity_update
    BEFORE UPDATE OF questions_json ON user_custom_quizzes
    WHEN OLD.questions_json IS NOT NEW.questions_json
    BEGIN SELECT RAISE(ABORT,'Nội dung bộ đề cá nhân là bất biến'); END`);
}
