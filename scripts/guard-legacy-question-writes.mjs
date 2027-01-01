/**
 * Chỉ đọc schema để chặn script lịch sử có thể ghi đè/xóa câu sau migration ID phương án.
 * Không gọi initDb hoặc tự đổi schema. Dùng trước mọi thao tác ghi, kể cả backup/metadata.
 */
export async function hasQuestionRevisionSchema(client) {
  const result = await client.execute({
    sql: "SELECT name FROM sqlite_master WHERE type='table' AND name=? LIMIT 1",
    args: ["question_revisions"],
  });
  return Boolean(result.rows.length);
}

/** Ném lỗi khi đã có registry; cho phép stage/read-only giữ workflow cũ. */
export async function guardLegacyQuestionWrites(client, { scriptName = "script lịch sử", readOnly = false } = {}) {
  if (readOnly) return;
  if (await hasQuestionRevisionSchema(client)) {
    const error = new Error(`${scriptName}: cơ sở dữ liệu đã có revision ID phương án. Dừng trước mọi thao tác ghi; chuyển sang questionRevisionStore hoặc tạo patch staging đã kiểm định.`);
    error.code = "LEGACY_QUESTION_WRITE_BLOCKED";
    throw error;
  }
}


/** Quan hệ chỉ đọc để tương thích dữ liệu legacy trước cutover và projection sau cutover. */
export async function questionReadRelation(client) {
  const view=await client.execute("SELECT 1 FROM sqlite_master WHERE type='view' AND name='question_current'");
  return view.rows.length ? "question_current" : "questions";
}
