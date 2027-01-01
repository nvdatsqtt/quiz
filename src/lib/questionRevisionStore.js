import { createHash, randomUUID } from "node:crypto";
import {
  hasQuestionIdentityMetadata, makeQuestionSnapshot, normalizeOptionText,
  parseQuestionArray, readOptionIdentity, readQuestionChoices,
} from "./questionOptionIds.js";

const CONTENT_FIELDS = ["question", "options", "answer", "hint_text", "images"];
const METADATA_FIELDS = ["subject_id", "hint_status", "hint_pending_text", "hint_updated_by", "chapter", "topic", "difficulty", "source_tier", "q_type", "external_key", "theory_refs", "question_role", "parent_question_id", "concept_tag"];
const PATCH_FIELDS = new Set([...CONTENT_FIELDS, ...METADATA_FIELDS]);
const ARRAY_FIELDS = new Set(["options", "images", "theory_refs"]);
const IDENTITY_FIELDS = ["option_ids", "correct_option_id", "content_revision"];
const CAS_FIELDS = [...CONTENT_FIELDS, ...METADATA_FIELDS, ...IDENTITY_FIELDS];
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj || {}, key);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const now = () => new Date().toISOString();

function storeError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}
const invalid = (message) => storeError("QUESTION_IDENTITY_INVALID", message);
const conflict = (message = "Phiên bản câu hỏi đã thay đổi, hãy tải lại.") => storeError("QUESTION_REVISION_CONFLICT", message);

/** Thêm đúng cột thiếu; nếu tiến trình khác thêm đồng thời, xác minh cột thực sự tồn tại. */
async function ensureColumns(client, table, definitions) {
  let result = await client.execute(`PRAGMA table_info(${table})`);
  if (!result.rows.length) throw invalid(`Thiếu bảng ${table}.`);
  let names = new Set(result.rows.map((row) => row.name));
  for (const [name, type] of definitions) {
    if (!names.has(name)) {
      try {
        await client.execute(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
      } catch (error) {
        result = await client.execute(`PRAGMA table_info(${table})`);
        names = new Set(result.rows.map((row) => row.name));
        if (!names.has(name)) throw error;
      }
    }
  }
  result = await client.execute(`PRAGMA table_info(${table})`);
  names = new Set(result.rows.map((row) => row.name));
  if (definitions.some(([name]) => !names.has(name))) throw invalid(`Schema ${table} chưa đầy đủ.`);
}

/**
 * Tạo schema additive và chặn writer legacy sửa nội dung câu đã migrate.
 * Câu legacy chưa có metadata vẫn hoạt động; thay đổi metadata không tạo revision.
 * @param {object} client Client libSQL đã có bảng questions và user_question_attempts.
 */
export async function ensureQuestionIdentitySchema(client) {
  await ensureColumns(client, "questions", [["option_ids", "TEXT"], ["correct_option_id", "TEXT"], ["content_revision", "INTEGER"]]);
  await ensureColumns(client, "user_question_attempts", [["selected_option_id", "TEXT"], ["question_revision", "INTEGER"]]);
  await client.execute(`CREATE TABLE IF NOT EXISTS question_revisions (
    question_id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision >= 1),
    content_json TEXT NOT NULL CHECK(json_valid(content_json)), content_sha256 TEXT NOT NULL,
    created_at TEXT NOT NULL, PRIMARY KEY(question_id,revision)
  )`);
  // Khớp payload bất biến theo dữ liệu nội dung, không theo thứ tự serialization của DB.
  const matchesRevision = `EXISTS (SELECT 1 FROM question_revisions r
    WHERE r.question_id=NEW.id AND r.revision=NEW.content_revision
    AND json_extract(r.content_json,'$.id') IS NEW.id
    AND json_extract(r.content_json,'$.content_revision') IS NEW.content_revision
    AND json_extract(r.content_json,'$.question') IS NEW.question
    AND json_extract(r.content_json,'$.answer') IS NEW.answer
    AND json_extract(r.content_json,'$.hint_text') IS NEW.hint_text
    AND json_extract(r.content_json,'$.correct_option_id') IS NEW.correct_option_id
    AND json(json_extract(r.content_json,'$.options')) IS json(NEW.options)
    AND json(json_extract(r.content_json,'$.option_ids')) IS json(NEW.option_ids)
    AND json(json_extract(r.content_json,'$.images')) IS json(COALESCE(NEW.images,'[]')))`;
  const anyIdentity = "NEW.content_revision IS NOT NULL OR NEW.option_ids IS NOT NULL OR NEW.correct_option_id IS NOT NULL";
  const invalidNew = `NEW.content_revision IS NULL OR NEW.content_revision < 1 OR NEW.option_ids IS NULL OR NEW.correct_option_id IS NULL OR NOT (${matchesRevision})`;
  const changed = [...CONTENT_FIELDS, ...IDENTITY_FIELDS].map((field) => `OLD.${field} IS NOT NEW.${field}`).join(" OR ");
  // Lưu dấu ID đã xóa để một writer cũ không thể tạo lại câu đã nghỉ sử dụng.
  // Baseline revision của câu mới được insert trước row questions trong cùng giao dịch.
  await client.execute(`CREATE TABLE IF NOT EXISTS question_identity_tombstones (
    question_id TEXT PRIMARY KEY, deleted_at TEXT NOT NULL
  )`);
  await client.execute(`CREATE TRIGGER IF NOT EXISTS question_identity_guard_insert_v2
    BEFORE INSERT ON questions WHEN
      EXISTS (SELECT 1 FROM question_identity_tombstones t WHERE t.question_id=NEW.id)
      OR EXISTS (SELECT 1 FROM questions q WHERE q.id=NEW.id AND q.content_revision IS NOT NULL)
      OR ( ((${anyIdentity}) OR EXISTS (SELECT 1 FROM question_revisions r WHERE r.question_id=NEW.id)) AND (${invalidNew}) )
    BEGIN SELECT RAISE(ABORT,'QUESTION_IDENTITY_REVISION_REQUIRED'); END`);
  await client.execute(`CREATE TRIGGER IF NOT EXISTS question_identity_record_deleted_v1
    AFTER DELETE ON questions WHEN OLD.content_revision IS NOT NULL OR EXISTS (SELECT 1 FROM question_revisions r WHERE r.question_id=OLD.id)
    BEGIN INSERT OR IGNORE INTO question_identity_tombstones(question_id,deleted_at) VALUES(OLD.id,strftime('%Y-%m-%dT%H:%M:%fZ','now')); END`);
  await client.execute(`CREATE TRIGGER IF NOT EXISTS question_identity_guard_update_v2
    BEFORE UPDATE ON questions
    WHEN (OLD.content_revision IS NOT NULL AND OLD.id IS NOT NEW.id)
      OR ( ((OLD.content_revision IS NOT NULL AND (${changed})) OR
          (OLD.content_revision IS NULL AND (${anyIdentity})))
      AND ((${invalidNew}) OR (OLD.content_revision IS NOT NULL AND NEW.content_revision IS NOT OLD.content_revision+1)) )
    BEGIN SELECT RAISE(ABORT,'QUESTION_IDENTITY_REVISION_REQUIRED'); END`);
  await client.execute(`CREATE TRIGGER IF NOT EXISTS question_revision_immutable_update_v1 BEFORE UPDATE ON question_revisions
    BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`);
  await client.execute(`CREATE TRIGGER IF NOT EXISTS question_revision_immutable_delete_v1 BEFORE DELETE ON question_revisions
    BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`);
}

function canonicalValue(value, field) {
  if (ARRAY_FIELDS.has(field)) {
    if (value === null && field !== "options") return "[]";
    const parsed = parseQuestionArray(value);
    if (!parsed) throw invalid(`Trường ${field} không phải mảng JSON hợp lệ.`);
    return JSON.stringify(parsed);
  }
  if (field === "hint_text" || field === "hint_pending_text") {
    if (value === null) return null;
    if (typeof value === "object") return JSON.stringify(value);
  }
  if (value === null || typeof value === "string") return value;
  throw invalid(`Trường ${field} không hợp lệ.`);
}

function normalizePatch(patch = {}) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw invalid("Dữ liệu chỉnh sửa không hợp lệ.");
  const result = {};
  for (const [key, value] of Object.entries(patch)) {
    if (!PATCH_FIELDS.has(key)) throw invalid(`Trường chỉnh sửa không được hỗ trợ: ${key}.`);
    if (value !== undefined) result[key] = canonicalValue(value, key);
  }
  return result;
}

function validateContent(question) {
  if (typeof question.question !== "string" || !question.question.trim() || !readQuestionChoices(question)) {
    throw invalid("Câu hỏi, phương án hoặc đáp án không hợp lệ/không duy nhất.");
  }
}

// Hint có thể tô đậm ngay bên trong <code>; chỉ gỡ thẻ trang trí đã biết,
// không gỡ dấu so sánh, nội dung mã hay biểu thức KaTeX. Đây không phải normalize ID.
function normalizeHintComparison(value) {
  return normalizeOptionText(typeof value === "string"
    ? value.replace(/<\/?(?:span|strong|b|em|i|u|s|del|mark|font)(?:\s+[^>]*)?>/gi, "")
    : value);
}

function validateCurrentHint(row) {
  if (!row.hint_text) return;
  let hint;
  try { hint = JSON.parse(row.hint_text); } catch { return; } // Hint v1 văn bản thuần
  if (!hint || typeof hint !== "object" || (!own(hint, "options") && !own(hint, "question_highlight"))) return;
  const options = readQuestionChoices(row)?.options;
  if (!options || !Array.isArray(hint.options) || hint.options.length !== options.length ||
      hint.options.some((entry) => typeof entry?.text !== "string" || typeof entry?.hint !== "string")) {
    throw invalid("Hint v3 không đủ phương án; hãy cập nhật hint cùng nội dung câu hỏi.");
  }
  const texts = hint.options.map((entry) => normalizeHintComparison(entry.text));
  const normalized = options.map(normalizeHintComparison);
  if (new Set(texts).size !== texts.length || normalized.some((text) => !texts.includes(text)) ||
      typeof hint.question_highlight !== "string" || normalizeHintComparison(hint.question_highlight) !== normalizeHintComparison(row.question)) {
    throw invalid("Hint v3 không khớp câu hỏi/phương án mới; cần gửi hint đã đối chiếu.");
  }
}

function assignInitialIdentity(row) {
  validateContent(row);
  const choices = readQuestionChoices(row);
  const ids = choices.options.map(() => randomUUID());
  return { ...row, option_ids: JSON.stringify(ids), correct_option_id: ids[choices.correctIndex], content_revision: 1 };
}

function changeIdentity(previous, next, mapping) {
  const old = readOptionIdentity(previous);
  const choices = readQuestionChoices(next);
  if (!old || !choices) throw invalid("Không thể xác định danh tính phương án.");
  if (mapping !== undefined && (!Array.isArray(mapping) || mapping.length !== choices.options.length)) throw invalid("Mapping ID phải cùng số lượng phương án.");
  const reused = new Set();
  const ids = choices.options.map((text, index) => {
    let oldId;
    if (mapping !== undefined) {
      oldId = mapping[index];
      if (oldId !== null && (typeof oldId !== "string" || !old.optionIds.includes(oldId))) throw invalid("Mapping không được sử dụng ID ngoài phiên bản trước.");
    } else {
      const exact = old.options.indexOf(text);
      oldId = exact >= 0 ? old.optionIds[exact] : null;
    }
    if (oldId === null) return randomUUID();
    if (reused.has(oldId)) throw invalid("Hai phương án mới không được cùng dùng một ID cũ.");
    reused.add(oldId);
    return oldId;
  });
  return { ...next, option_ids: JSON.stringify(ids), correct_option_id: ids[choices.correctIndex], content_revision: old.revision + 1 };
}

/** Kiểm hash và cấu trúc của hàng lịch sử bất biến trước khi dùng dữ liệu. */
export function parseQuestionRevisionRow(row) {
  if (!row || typeof row.content_json !== "string" || digest(row.content_json) !== row.content_sha256) return null;
  try {
    const snapshot = JSON.parse(row.content_json);
    const identity = readOptionIdentity(snapshot);
    if (!identity || snapshot.id !== row.question_id || identity.revision !== Number(row.revision) || !makeQuestionSnapshot(snapshot)) return null;
    return snapshot;
  } catch { return null; }
}

/** Đọc snapshot lịch sử theo cặp ID câu và revision, không bao giờ lấy mặc định bản hiện tại. */
export async function readQuestionRevision(client, id, revision) {
  const rev = Number(revision);
  if (!id || !Number.isSafeInteger(rev) || rev < 1) return null;
  const result = await client.execute({ sql: "SELECT question_id,revision,content_json,content_sha256 FROM question_revisions WHERE question_id=? AND revision=?", args: [id, rev] });
  return parseQuestionRevisionRow(result.rows[0]);
}

function snapshotContent(snapshot) {
  return JSON.stringify([snapshot.question, snapshot.options, snapshot.answer, snapshot.hint_text,
    snapshot.images, snapshot.option_ids, snapshot.correct_option_id, snapshot.content_revision]);
}

/** Hash phạm vi nội dung của câu hiện hành, không tính metadata chỉ phục vụ phân loại. */
export function questionContentHash(row) {
  const snapshot = makeQuestionSnapshot(row);
  return snapshot ? digest(snapshotContent(snapshot)) : null;
}

async function assertOrInsertRevision(tx, row, allowInsert) {
  const snapshot = makeQuestionSnapshot(row);
  if (!snapshot || !readOptionIdentity(snapshot)) throw invalid("Snapshot revision không hợp lệ.");
  const existingResult = await tx.execute({ sql: "SELECT question_id,revision,content_json,content_sha256 FROM question_revisions WHERE question_id=? AND revision=?", args: [row.id, snapshot.content_revision] });
  if (existingResult.rows.length) {
    const existing = parseQuestionRevisionRow(existingResult.rows[0]);
    if (!existing || snapshotContent(existing) !== snapshotContent(snapshot)) throw conflict("Revision bất biến khác dữ liệu hiện hành.");
    return existing;
  }
  if (!allowInsert) throw conflict("Thiếu revision bất biến của câu hỏi đã migrate.");
  const json = JSON.stringify(snapshot);
  await tx.execute({ sql: "INSERT INTO question_revisions(question_id,revision,content_json,content_sha256,created_at) VALUES (?,?,?,?,?)",
    args: [row.id, snapshot.content_revision, json, digest(json), now()] });
  return snapshot;
}

async function loadQuestion(tx, id) {
  const result = await tx.execute({ sql: "SELECT * FROM questions WHERE id=? LIMIT 1", args: [id] });
  if (!result.rows.length) throw storeError("QUESTION_NOT_FOUND", "Không tìm thấy câu hỏi.");
  return { ...result.rows[0] };
}

function comparable(row, key) {
  if (ARRAY_FIELDS.has(key)) return JSON.stringify(parseQuestionArray(row[key]) ?? (key === "options" ? null : []));
  return row[key] ?? null;
}
function equalField(a, b, key) { return comparable(a, key) === comparable(b, key); }
function compareRevision(old, expected) {
  if (expected === undefined) return true;
  if (expected === null) return old.content_revision == null;
  return Number.isSafeInteger(Number(expected)) && Number(expected) >= 1 && Number(old.content_revision) === Number(expected);
}

async function updateCas(tx, before, values) {
  const keys = Object.keys(values);
  if (!keys.length) return before;
  // So sánh null an toàn cả nội dung, metadata và trạng thái hint đã đọc.
  const guards = CAS_FIELDS.filter((key) => own(before, key));
  const result = await tx.execute({ sql: `UPDATE questions SET ${keys.map((key) => `${key}=?`).join(",")} WHERE id=? ${guards.map((key) => `AND ${key} IS ?`).join(" ")}`,
    args: [...keys.map((key) => values[key]), before.id, ...guards.map((key) => before[key] ?? null)] });
  if (result.rowsAffected !== 1) throw conflict();
  return loadQuestion(tx, before.id);
}

async function inTransaction(client, work) {
  const tx = await client.transaction("write");
  try {
    const result = await work(tx);
    await tx.commit();
    return result;
  } catch (error) {
    try { await tx.rollback(); } catch { /* Giao dịch có thể đã được rollback bởi SQLite. */ }
    throw error;
  } finally { tx.close(); }
}

/**
 * Tạo câu mới + revision baseline trong cùng giao dịch. Tương thích options/images dạng mảng hoặc JSON.
 * @returns {Promise<object>} Hàng DB đã ghi (mảng được lưu dạng JSON chuỗi).
 */
export async function createQuestionWithIdentity(client, row) {
  if (!row || typeof row.id !== "string" || !row.id.trim()) throw invalid("Thiếu ID câu hỏi.");
  const { id, ...patch } = row;
  const values = normalizePatch(patch);
  if (typeof values.subject_id !== "string" || !values.subject_id.trim()) throw invalid("Thiếu môn học.");
  validateContent(values);
  validateCurrentHint(values);
  return inTransaction(client, async (tx) => {
    const prior = await tx.execute({ sql: "SELECT * FROM questions WHERE id=?", args: [id] });
    if (prior.rows.length) {
      const existing = { ...prior.rows[0] };
      if (Object.keys(values).every((key) => equalField(existing, values, key)) && readOptionIdentity(existing)) {
        await assertOrInsertRevision(tx, existing, false);
        return existing;
      }
      throw conflict("ID câu hỏi đã tồn tại với nội dung khác.");
    }
    const oldRevision = await tx.execute({ sql: "SELECT 1 FROM question_revisions WHERE question_id=? LIMIT 1", args: [id] });
    if (oldRevision.rows.length) throw conflict("Không tái sử dụng ID câu hỏi đã xóa.");
    const next = assignInitialIdentity({ id, ...values, images: values.images ?? "[]" });
    await assertOrInsertRevision(tx, next, true);
    const fields = Object.keys(next);
    await tx.execute({ sql: `INSERT INTO questions(${fields.join(",")}) VALUES (${fields.map(() => "?").join(",")})`, args: fields.map((key) => next[key]) });
    return loadQuestion(tx, id);
  });
}
export function createQuestionRevision(client, { id, patch }) {
  return createQuestionWithIdentity(client, { ...patch, id });
}

/**
 * Cập nhật nội dung qua immutable revision và CAS trong một transaction.
 * optionIdMapping: mảng ID cũ/null song song options mới; null cấp ID mới.
 * Nếu không có mapping, chỉ giữ ID cho text khớp chính xác. Không suy tương đồng ngữ nghĩa.
 */
export async function writeQuestionRevision(client, { id, patch, expectedRevision, optionIdMapping, expectedContentHash,
  expectedPendingHintText, expectedHintStatus, allowPendingHintResolution = false }) {
  const values = normalizePatch(patch);
  return inTransaction(client, async (tx) => {
    const before = await loadQuestion(tx, id);
    const existingIdentity = readOptionIdentity(before);
    if (hasQuestionIdentityMetadata(before) && !existingIdentity) throw invalid("Metadata ID hiện tại không nhất quán; cần kiểm tra trước khi sửa.");
    const next = { ...before, ...values };
    const changed = Object.keys(values).filter((key) => !equalField(before, next, key));
    const mappingChanges = optionIdMapping !== undefined && (!existingIdentity ||
      !Array.isArray(optionIdMapping) || optionIdMapping.length !== existingIdentity.optionIds.length ||
      optionIdMapping.some((id, index) => id !== existingIdentity.optionIds[index]));
    if (!compareRevision(before, expectedRevision)) {
      // Retry cùng patch đã hoàn thành: chỉ no-op khi nội dung/trạng thái đúng và mapping xác định khớp.
      if (existingIdentity && !changed.length && expectedRevision !== null && Number(expectedRevision) + 1 === existingIdentity.revision) {
        let retryMappingOk = optionIdMapping === undefined || !mappingChanges;
        if (!retryMappingOk && Array.isArray(optionIdMapping) && optionIdMapping.length === existingIdentity.optionIds.length) {
          const previous = await readQuestionRevision(tx, id, Number(expectedRevision));
          const previousIdentity = readOptionIdentity(previous);
          // null trong mapping là yêu cầu cấp ID mới. Retry chỉ được no-op nếu ID hiện
          // hành đúng là đã sinh mới so với revision trước, không sinh lần thứ hai.
          retryMappingOk = Boolean(previousIdentity && optionIdMapping.every((oldId, index) => oldId === null
            ? !previousIdentity.optionIds.includes(existingIdentity.optionIds[index])
            : oldId === existingIdentity.optionIds[index] && previousIdentity.optionIds.includes(oldId)));
        }
        if (retryMappingOk) {
          await assertOrInsertRevision(tx, before, false);
          return before;
        }
      }
      throw conflict();
    }
    if (expectedContentHash !== undefined && questionContentHash(before) !== expectedContentHash) throw conflict();
    if (expectedPendingHintText !== undefined && before.hint_pending_text !== expectedPendingHintText) throw conflict("Hint chờ duyệt đã thay đổi.");
    if (expectedHintStatus !== undefined && before.hint_status !== expectedHintStatus) throw conflict("Trạng thái hint đã thay đổi.");
    const changesContent = changed.some((key) => CONTENT_FIELDS.includes(key)) || mappingChanges;
    if (before.hint_pending_text && (changesContent || changed.includes("hint_pending_text")) && !allowPendingHintResolution) {
      throw storeError("QUESTION_HINT_PENDING", "Câu hỏi có hint chờ duyệt; không được tự ghi đè nội dung.");
    }
    if (changed.includes("hint_pending_text") && next.hint_pending_text) {
      validateCurrentHint({ ...next, hint_text: next.hint_pending_text });
    }
    if (!changed.length && !mappingChanges) {
      if (existingIdentity) await assertOrInsertRevision(tx, before, false);
      return before;
    }
    if (!changesContent) {
      if (existingIdentity) await assertOrInsertRevision(tx, before, false);
      return updateCas(tx, before, Object.fromEntries(changed.map((key) => [key, next[key]])));
    }
    validateContent(next);
    if (changed.some((key) => ["question", "options", "answer", "hint_text"].includes(key))) validateCurrentHint(next);
    const baseline = existingIdentity ? before : assignInitialIdentity(before);
    await assertOrInsertRevision(tx, baseline, !existingIdentity);
    const versioned = changeIdentity(baseline, next, optionIdMapping);
    await assertOrInsertRevision(tx, versioned, true);
    const update = Object.fromEntries([...new Set([...changed, ...IDENTITY_FIELDS])].map((key) => [key, versioned[key]]));
    return updateCas(tx, before, update);
  });
}

/** Backfill danh tính câu legacy; mặc định chỉ báo số lượng, không ghi DB. */
export async function backfillQuestionIdentities(client, { subjectId, ids, dryRun = true } = {}) {
  if (ids !== undefined && (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || !id.trim()))) throw invalid("Danh sách ID backfill không hợp lệ.");
  const wanted = ids === undefined ? null : new Set(ids);
  const found = await client.execute({ sql: `SELECT * FROM questions ${subjectId === undefined ? "" : "WHERE subject_id=?"} ORDER BY id`, args: subjectId === undefined ? [] : [subjectId] });
  const result = { dryRun, total: 0, eligible: 0, migrated: 0, alreadyMigrated: 0, invalid: [], conflicts: [] };
  for (const row of found.rows) {
    if (wanted && !wanted.has(row.id)) continue;
    result.total++;
    if (readOptionIdentity(row)) {
      const revision = await readQuestionRevision(client, row.id, row.content_revision);
      if (!revision || snapshotContent(revision) !== snapshotContent(makeQuestionSnapshot(row))) result.invalid.push({ id: row.id, reason: "Revision hiện hành không khớp." });
      else result.alreadyMigrated++;
      continue;
    }
    if (hasQuestionIdentityMetadata(row) || !readQuestionChoices(row) || typeof row.question !== "string" || !row.question.trim()) {
      result.invalid.push({ id: row.id, reason: "Câu hỏi hoặc metadata hiện tại không hợp lệ." });
      continue;
    }
    result.eligible++;
    if (dryRun) continue;
    try {
      const migrated = await inTransaction(client, async (tx) => {
        const before = await loadQuestion(tx, row.id);
        if (readOptionIdentity(before)) { await assertOrInsertRevision(tx, before, false); return false; }
        if (hasQuestionIdentityMetadata(before) || CAS_FIELDS.some((key) => !equalField(before, row, key))) throw conflict();
        const baseline = assignInitialIdentity(before);
        await assertOrInsertRevision(tx, baseline, true);
        await updateCas(tx, before, Object.fromEntries(IDENTITY_FIELDS.map((key) => [key, baseline[key]])));
        return true;
      });
      if (migrated) result.migrated++;
      else result.alreadyMigrated++;
    } catch (error) {
      result.conflicts.push({ id: row.id, reason: error.code || error.name });
    }
  }
  return result;
}

/** Lưu baseline nếu legacy, kiểm revision hiện hành, rồi xóa câu nhưng giữ revision lịch sử. */
async function deleteWithinTx(tx, id, expectedRevision, expectedContentHash) {
  const before = await loadQuestion(tx, id);
  if (!compareRevision(before, expectedRevision)) throw conflict();
  if (expectedContentHash !== undefined && questionContentHash(before) !== expectedContentHash) throw conflict();
  const identity = readOptionIdentity(before);
  if (!identity && hasQuestionIdentityMetadata(before)) throw invalid("Metadata ID hiện tại không nhất quán; không thể xóa an toàn.");
  const baseline = identity ? before : assignInitialIdentity(before);
  await assertOrInsertRevision(tx, baseline, !identity);
  const result = await tx.execute({ sql: "DELETE FROM questions WHERE id=? AND content_revision IS ?", args: [id, before.content_revision ?? null] });
  if (result.rowsAffected !== 1) throw conflict();
  return id;
}
export async function deleteQuestionRevision(client, { id, expectedRevision, expectedContentHash }) {
  return inTransaction(client, async (tx) => ({ deletedIds: [await deleteWithinTx(tx, id, expectedRevision, expectedContentHash)] }));
}
export async function deleteQuestionsWithRevisions(client, { ids, expectedRevisions, expectedContentHashes }) {
  if (!Array.isArray(ids) || !ids.length || ids.some((id) => typeof id !== "string" || !id.trim())) throw invalid("Danh sách ID xóa không hợp lệ.");
  return inTransaction(client, async (tx) => {
    const deletedIds = [];
    for (const id of new Set(ids)) deletedIds.push(await deleteWithinTx(tx, id, expectedRevisions instanceof Map ? expectedRevisions.get(id) : expectedRevisions?.[id], expectedContentHashes instanceof Map ? expectedContentHashes.get(id) : expectedContentHashes?.[id]));
    return { deletedIds };
  });
}
