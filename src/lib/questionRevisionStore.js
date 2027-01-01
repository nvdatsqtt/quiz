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

const PHYSICAL_FIELDS = new Set([...METADATA_FIELDS, "content_revision", "id"]);
const ARCHIVE_FIELDS = ["theory_refs","subject_id","chapter","topic","difficulty","q_type","source_tier","question_role","concept_tag","external_key","parent_question_id"];
const cols = async (db, table) => new Set((await db.execute(`PRAGMA table_info(${table})`)).rows.map(r=>r.name));
const tableExists = async (db, name) => Boolean((await db.execute({sql:"SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",args:[name]})).rows.length);
const legacyError = () => storeError("LEGACY_QUESTION_SCHEMA_MIGRATION_REQUIRED","Cần migration ID phương án có backup trước khi khởi động ứng dụng.");

/** Tạo kho chuẩn hóa. Các phương án chỉ lưu tại revision_options; questions trỏ revision hiện hành. */
async function createNormalizedSchema(db) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS question_identity_registry(question_id TEXT PRIMARY KEY)`,
    `CREATE TABLE IF NOT EXISTS question_identity_tombstones(question_id TEXT PRIMARY KEY, deleted_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS question_options(
      id TEXT PRIMARY KEY, question_id TEXT NOT NULL, UNIQUE(question_id,id),
      FOREIGN KEY(question_id) REFERENCES question_identity_registry(question_id))`,
    `CREATE TABLE IF NOT EXISTS question_revisions(
      question_id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision>=1),
      question TEXT NOT NULL CHECK(length(trim(question))>0), hint_text TEXT, images TEXT NOT NULL CHECK(json_valid(images) AND json_type(images)='array'),
      metadata_json TEXT NOT NULL CHECK(json_valid(metadata_json) AND json_type(metadata_json)='object'),
      correct_option_id TEXT NOT NULL, option_count INTEGER NOT NULL CHECK(option_count>=2),
      content_sha256 TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(question_id,revision),
      FOREIGN KEY(question_id) REFERENCES question_identity_registry(question_id),
      FOREIGN KEY(question_id,correct_option_id) REFERENCES question_options(question_id,id),
      FOREIGN KEY(question_id,revision,correct_option_id) REFERENCES question_revision_options(question_id,revision,option_id) DEFERRABLE INITIALLY DEFERRED)`,
    `CREATE TABLE IF NOT EXISTS question_revision_options(
      question_id TEXT NOT NULL, revision INTEGER NOT NULL, option_id TEXT NOT NULL, text TEXT NOT NULL CHECK(length(trim(text))>0),
      position INTEGER NOT NULL CHECK(position>=0), PRIMARY KEY(question_id,revision,option_id),
      UNIQUE(question_id,revision,position), UNIQUE(question_id,revision,text),
      FOREIGN KEY(question_id,revision) REFERENCES question_revisions(question_id,revision),
      FOREIGN KEY(question_id,option_id) REFERENCES question_options(question_id,id))`,
    `CREATE VIEW IF NOT EXISTS question_revision_projection AS
      SELECT r.question_id,r.revision,r.created_at,r.content_sha256,
      json_patch(json_object('id',r.question_id,'question',r.question,
      'options',json((SELECT json_group_array(text) FROM (SELECT text FROM question_revision_options WHERE question_id=r.question_id AND revision=r.revision ORDER BY position))),
      'answer',(SELECT text FROM question_revision_options WHERE question_id=r.question_id AND revision=r.revision AND option_id=r.correct_option_id),
      'option_ids',json((SELECT json_group_array(option_id) FROM (SELECT option_id FROM question_revision_options WHERE question_id=r.question_id AND revision=r.revision ORDER BY position))),
      'correct_option_id',r.correct_option_id,'content_revision',r.revision,'hint_text',r.hint_text,'images',json(r.images)),
      r.metadata_json) AS content_json
      FROM question_revisions r`,
    `CREATE VIEW IF NOT EXISTS question_current AS
      SELECT q.*,r.question,r.hint_text,r.images,r.correct_option_id,
      (SELECT json_group_array(text) FROM (SELECT text FROM question_revision_options WHERE question_id=q.id AND revision=q.content_revision ORDER BY position)) AS options,
      (SELECT json_group_array(option_id) FROM (SELECT option_id FROM question_revision_options WHERE question_id=q.id AND revision=q.content_revision ORDER BY position)) AS option_ids,
      (SELECT text FROM question_revision_options WHERE question_id=q.id AND revision=q.content_revision AND option_id=r.correct_option_id) AS answer
      FROM questions q JOIN question_revisions r ON r.question_id=q.id AND r.revision=q.content_revision`,
    `CREATE TRIGGER IF NOT EXISTS question_revision_immutable_update BEFORE UPDATE ON question_revisions BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`,
    `CREATE TRIGGER IF NOT EXISTS question_revision_immutable_delete BEFORE DELETE ON question_revisions BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`,
    ...["question_options","question_revision_options","question_identity_registry","question_identity_tombstones"].flatMap(table=>["UPDATE","DELETE"].map(op=>`CREATE TRIGGER IF NOT EXISTS ${table}_immutable_${op.toLowerCase()} BEFORE ${op} ON ${table} BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`)),
    `CREATE TRIGGER IF NOT EXISTS question_revision_options_insert_guard BEFORE INSERT ON question_revision_options WHEN
      NOT EXISTS (SELECT 1 FROM question_revisions r WHERE r.question_id=NEW.question_id AND r.revision=NEW.revision AND NEW.position<r.option_count)
      OR EXISTS (SELECT 1 FROM question_revision_options o WHERE o.question_id=NEW.question_id AND o.revision=NEW.revision AND (o.option_id=NEW.option_id OR o.position=NEW.position OR o.text=NEW.text))
      BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`,
    `CREATE TRIGGER IF NOT EXISTS question_options_insert_guard BEFORE INSERT ON question_options WHEN EXISTS (SELECT 1 FROM question_options WHERE id=NEW.id) BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`,
    `CREATE TRIGGER IF NOT EXISTS question_revisions_insert_guard BEFORE INSERT ON question_revisions WHEN EXISTS (SELECT 1 FROM question_revisions WHERE question_id=NEW.question_id AND revision=NEW.revision) BEGIN SELECT RAISE(ABORT,'QUESTION_REVISION_IMMUTABLE'); END`
  ];
  for (const statement of statements) await db.execute(statement);
}

async function installCurrentGuards(db) {
  const valid = `EXISTS (SELECT 1 FROM question_revisions r WHERE r.question_id=NEW.id AND r.revision=NEW.content_revision AND
      r.option_count=(SELECT COUNT(*) FROM question_revision_options o WHERE o.question_id=r.question_id AND o.revision=r.revision) AND
      EXISTS(SELECT 1 FROM question_revision_options o WHERE o.question_id=r.question_id AND o.revision=r.revision AND o.option_id=r.correct_option_id))`;
  for(const statement of [
    `CREATE TRIGGER IF NOT EXISTS question_current_guard_insert BEFORE INSERT ON questions WHEN NEW.content_revision IS NULL OR NOT (${valid})
      OR EXISTS(SELECT 1 FROM questions WHERE id=NEW.id) OR EXISTS(SELECT 1 FROM question_identity_tombstones WHERE question_id=NEW.id)
      BEGIN SELECT RAISE(ABORT,'QUESTION_IDENTITY_REVISION_REQUIRED'); END`,
    `CREATE TRIGGER IF NOT EXISTS question_current_guard_update BEFORE UPDATE ON questions WHEN NEW.id IS NOT OLD.id OR
      (NEW.content_revision IS NOT OLD.content_revision AND (NEW.content_revision IS NOT OLD.content_revision+1 OR NOT (${valid})))
      BEGIN SELECT RAISE(ABORT,'QUESTION_IDENTITY_REVISION_REQUIRED'); END`,
    `CREATE TRIGGER IF NOT EXISTS question_current_record_delete AFTER DELETE ON questions
      BEGIN INSERT OR IGNORE INTO question_identity_tombstones(question_id,deleted_at) VALUES(OLD.id,strftime('%Y-%m-%dT%H:%M:%fZ','now')); END`
  ]) await db.execute(statement);
}

/** Khởi tạo schema mới; không tự động chuyển dữ liệu cũ trong request đầu tiên. */
export async function ensureQuestionIdentitySchema(client) {
  const columns = await cols(client,"questions");
  if (!columns.has("content_revision") || columns.has("options") || columns.has("answer")) throw legacyError();
  await createNormalizedSchema(client);
  await installCurrentGuards(client);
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
  if (!row || typeof row.content_json !== "string") return null;
  try {
    const snapshot = JSON.parse(row.content_json);
    const identity = readOptionIdentity(snapshot);
    const canonical = makeQuestionSnapshot(snapshot);
    // Legacy revision payload had redundant answer; reject inconsistent archived evidence.
    if (typeof snapshot.answer==="string" && canonical?.answer!==snapshot.answer) return null;
    if (!identity || snapshot.id !== row.question_id || identity.revision !== Number(row.revision) || !canonical || (digest(JSON.stringify(canonical)) !== row.content_sha256 && digest(row.content_json) !== row.content_sha256)) return null;
    return canonical;
  } catch { return null; }
}

/** Đọc snapshot lịch sử theo cặp ID câu và revision, không bao giờ lấy mặc định bản hiện tại. */
export async function readQuestionRevision(client, id, revision) {
  const rev = Number(revision);
  if (!id || !Number.isSafeInteger(rev) || rev < 1) return null;
  const result = await client.execute({ sql: "SELECT question_id,revision,content_json,content_sha256 FROM question_revision_projection WHERE question_id=? AND revision=?", args: [id, rev] });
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
  const existingResult = await tx.execute({ sql: "SELECT question_id,revision,content_json,content_sha256 FROM question_revision_projection WHERE question_id=? AND revision=?", args: [row.id, snapshot.content_revision] });
  if (existingResult.rows.length) {
    const existing = parseQuestionRevisionRow(existingResult.rows[0]);
    if (!existing || snapshotContent(existing) !== snapshotContent(snapshot)) throw conflict("Revision bất biến khác dữ liệu hiện hành.");
    return existing;
  }
  if (!allowInsert) throw conflict("Thiếu revision bất biến của câu hỏi đã migrate.");
  await insertNormalizedRevision(tx,snapshot,now());
  return snapshot;
}

/** Viết một revision hoàn chỉnh; ID đã có phải thuộc đúng câu hỏi. */
async function insertNormalizedRevision(tx,snapshot,createdAt) {
  const identity = readOptionIdentity(snapshot);
  if (!identity) throw invalid("Snapshot không có ID hợp lệ.");
  await tx.execute({sql:"INSERT OR IGNORE INTO question_identity_registry(question_id) VALUES(?)",args:[snapshot.id]});
  for (const id of identity.optionIds) {
    const existing = (await tx.execute({sql:"SELECT question_id FROM question_options WHERE id=?",args:[id]})).rows[0];
    if (existing && existing.question_id!==snapshot.id) throw invalid("ID phương án đã thuộc câu hỏi khác.");
    if (!existing) await tx.execute({sql:"INSERT INTO question_options(id,question_id) VALUES(?,?)",args:[id,snapshot.id]});
  }
  await tx.execute({sql:"INSERT INTO question_revisions(question_id,revision,question,hint_text,images,metadata_json,correct_option_id,option_count,content_sha256,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
    args:revisionValues(snapshot,createdAt)});
  for (let position=0;position<identity.options.length;position++) await tx.execute({sql:"INSERT INTO question_revision_options(question_id,revision,option_id,text,position) VALUES(?,?,?,?,?)",args:[snapshot.id,identity.revision,identity.optionIds[position],identity.options[position],position]});
}

/** Tách payload normalized thành values; không lưu mảng đáp án/ID trong revision. */
function revisionValues(snapshot,createdAt) {
  const identity=readOptionIdentity(snapshot);
  if(!identity)throw invalid("Snapshot không có ID hợp lệ.");
  const metadata=Object.fromEntries(ARCHIVE_FIELDS.filter(k=>own(snapshot,k)&&snapshot[k]!==null).map(k=>[k,snapshot[k]]));
  const canonical={...snapshot};
  for(const k of ARCHIVE_FIELDS)if(canonical[k]===null)delete canonical[k];
  return [snapshot.id,identity.revision,snapshot.question,snapshot.hint_text??null,JSON.stringify(snapshot.images||[]),JSON.stringify(metadata),identity.correctOptionId,identity.options.length,digest(JSON.stringify(makeQuestionSnapshot(canonical))),createdAt];
}

/** Insert nhiều hàng một lần, giới hạn bind và kích thước request để không nổ tải Turso. */
async function bulkInsert(tx,table,fields,rows) {
  const batch=[];let chunk=[],bytes=0;
  const push=()=>{
    if(!chunk.length)return;
    batch.push({sql:`INSERT INTO ${table}(${fields.join(",")}) VALUES ${chunk.map(()=>`(${fields.map(()=>"?").join(",")})`).join(",")}`,args:chunk.flat()});
    chunk=[];bytes=0;
  };
  for(const row of rows){
    const len=Buffer.byteLength(JSON.stringify(row));
    if(chunk.length*fields.length+fields.length>900||bytes+len>192*1024)push();
    chunk.push(row);bytes+=len;
  }
  push();
  // Một statement multi-row mỗi request, không tạo quá nhiều payload hoặc RTT.
  for(const item of batch)await tx.execute(item);
}

/** Legacy migration bulk: registry/mỗi ID chỉ ghi một lần, FK tham chiếu đúng câu. */
async function insertMigrationRevisions(tx,items,{existingOwners=new Map(),existingRegistry=new Set()}={}) {
  const owners=new Map(),registry=new Set(),revisions=[],options=[];
  for(const {snapshot,createdAt}of items){
    const identity=readOptionIdentity(snapshot);
    if(!identity)throw invalid("Revision migration không hợp lệ.");
    registry.add(snapshot.id);
    revisions.push(revisionValues(snapshot,createdAt));
    identity.optionIds.forEach((id,pos)=>{
      if((owners.has(id)&&owners.get(id)!==snapshot.id)||(existingOwners.has(id)&&existingOwners.get(id)!==snapshot.id))throw invalid("ID phương án trùng qua hai câu.");
      owners.set(id,snapshot.id);
      options.push([snapshot.id,identity.revision,id,identity.options[pos],pos]);
    });
  }
  await bulkInsert(tx,"question_identity_registry",["question_id"],[...registry].filter(id=>!existingRegistry.has(id)).map(id=>[id]));
  await bulkInsert(tx,"question_options",["id","question_id"],[...owners].filter(([id])=>!existingOwners.has(id)));
  await bulkInsert(tx,"question_revisions",["question_id","revision","question","hint_text","images","metadata_json","correct_option_id","option_count","content_sha256","created_at"],revisions);
  await bulkInsert(tx,"question_revision_options",["question_id","revision","option_id","text","position"],options);
}

async function loadQuestion(tx, id) {
  const result = await tx.execute({ sql: "SELECT * FROM question_current WHERE id=? LIMIT 1", args: [id] });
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
  const keys = Object.keys(values).filter(k=>PHYSICAL_FIELDS.has(k));
  if (!keys.length) return before;
  // BEGIN IMMEDIATE/write transaction serializes content and metadata changes.
  const guards = CAS_FIELDS.filter((key) => PHYSICAL_FIELDS.has(key) && own(before,key));
  const result = await tx.execute({sql:`UPDATE questions SET ${keys.map(k=>`${k}=?`).join(",")} WHERE id=? ${guards.map(k=>`AND ${k} IS ?`).join(" ")}`,
    args:[...keys.map(k=>values[k]),before.id,...guards.map(k=>before[k]??null)]});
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
    const prior = await tx.execute({ sql: "SELECT * FROM question_current WHERE id=?", args: [id] });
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
    const fields = Object.keys(next).filter(k=>PHYSICAL_FIELDS.has(k));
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

/**
 * Áp dụng patch nội dung đã kiểm duyệt theo lô, atomic. Chỉ nhận revision expected,
 * content hash và explicit mapping như writer thường; metadata phải dùng writer riêng.
 * Không chạy lại lô cũ sau commit với expected revision cũ: báo conflict để đối chiếu.
 */
export async function writeQuestionRevisionsBatch(client,changes,{transaction}={}){
  if(!Array.isArray(changes)||!changes.length||new Set(changes.map(c=>c.id)).size!==changes.length)throw invalid("Lô patch thiếu câu hoặc trùng ID.");
  const work=async tx=>{
    const current=new Map((await tx.execute("SELECT * FROM question_current")).rows.map(row=>[row.id,row]));
    const registry=new Set((await tx.execute("SELECT question_id FROM question_identity_registry")).rows.map(row=>row.question_id));
    const owners=new Map((await tx.execute("SELECT id,question_id FROM question_options")).rows.map(row=>[row.id,row.question_id]));
    const archived=new Map((await tx.execute("SELECT * FROM question_revision_projection")).rows.map(row=>[`${row.question_id}:${row.revision}`,parseQuestionRevisionRow(row)]));
    const items=[],updated=[],unchanged=[];
    for(const change of changes){
      const {id,patch,expectedRevision,expectedContentHash,optionIdMapping}=change;
      const before=current.get(id);
      if(!before)throw storeError("QUESTION_NOT_FOUND","Không tìm thấy câu "+id);
      const identity=readOptionIdentity(before);
      if(!identity||!Number.isSafeInteger(expectedRevision)||identity.revision!==expectedRevision||
        typeof expectedContentHash!=="string"||expectedContentHash!==questionContentHash(before))throw conflict("Revision/hash không khớp: "+id);
      if(before.hint_pending_text)throw storeError("QUESTION_HINT_PENDING","Câu có hint chờ duyệt: "+id);
      const old=archived.get(`${id}:${identity.revision}`);
      if(!old||snapshotContent(old)!==snapshotContent(makeQuestionSnapshot(before)))throw conflict("Revision lưu trữ không khớp: "+id);
      const values=normalizePatch(patch);
      if(Object.keys(values).some(k=>!CONTENT_FIELDS.includes(k)))throw invalid("Batch chỉ hỗ trợ nội dung.");
      const next={...before,...values};
      const changed=Object.keys(values).some(k=>!equalField(before,next,k));
      const mappingChanges=optionIdMapping!==undefined&&(!Array.isArray(optionIdMapping)||optionIdMapping.length!==identity.optionIds.length||optionIdMapping.some((x,i)=>x!==identity.optionIds[i]));
      if(!changed&&!mappingChanges){unchanged.push(id);continue;}
      validateContent(next);validateCurrentHint(next);
      const versioned=changeIdentity(before,next,optionIdMapping);
      items.push({snapshot:makeQuestionSnapshot(versioned),createdAt:now()});updated.push(id);
    }
    await insertMigrationRevisions(tx,items,{existingOwners:owners,existingRegistry:registry});
    for(let i=0;i<items.length;i+=200){
      const chunk=items.slice(i,i+200);
      const args=chunk.flatMap(item=>[item.snapshot.id,item.snapshot.content_revision]);
      const result=await tx.execute({sql:`UPDATE questions SET content_revision=CASE id ${chunk.map(()=>"WHEN ? THEN ?").join(" ")} END WHERE id IN (${chunk.map(()=>"?").join(",")})`,args:[...args,...chunk.map(item=>item.snapshot.id)]});
      if(result.rowsAffected!==chunk.length)throw conflict();
    }
    return {updated,unchanged};
  };
  return transaction?work(transaction):inTransaction(client,work);
}

/** Chuyển toàn bộ ngân hàng trong một giao dịch, sau backup bên ngoài. Không tự chạy trên startup. */
export async function migrateQuestionIdentitySchema(client,{apply=false}={}) {
  const columns=await cols(client,"questions");
  const normalized=!columns.has("options")&&!columns.has("answer")&&columns.has("content_revision");
  if(normalized) return backfillQuestionIdentities(client);
  const preview=async(db)=>{
    const rows=(await db.execute("SELECT * FROM questions ORDER BY id")).rows;
    const revisions=await tableExists(db,"question_revisions")?(await db.execute("SELECT * FROM question_revisions ORDER BY question_id,revision")).rows:[];
    const invalidRows=[], parsed=[];
    for(const r of revisions){
      const snapshot=parseQuestionRevisionRow(r);
      if(!snapshot) invalidRows.push({id:r.question_id,reason:"Revision cũ lỗi hash/ID."});
      else parsed.push({snapshot,createdAt:r.created_at});
    }
    const archived=new Map(parsed.map(r=>[`${r.snapshot.id}:${r.snapshot.content_revision}`,r.snapshot]));
    const baselines=[];
    for(const row of rows){
      if(!readQuestionChoices(row)||!row.question?.trim()||(hasQuestionIdentityMetadata(row)&&!readOptionIdentity(row))) {
        invalidRows.push({id:row.id,reason:"Câu hỏi cũ không hợp lệ."});continue;
      }
      const existing=readOptionIdentity(row);
      if(existing) {
        if(row.answer!==existing.options[existing.optionIds.indexOf(existing.correctOptionId)]){invalidRows.push({id:row.id,reason:"Đáp án legacy không khớp ID."});continue;}
        const old=archived.get(`${row.id}:${existing.revision}`);
        if (!old||snapshotContent(old)!==snapshotContent(makeQuestionSnapshot(row))) invalidRows.push({id:row.id,reason:"Revision hiện hành không khớp."});
      }else if(parsed.some(r=>r.snapshot.id===row.id))invalidRows.push({id:row.id,reason:"Câu legacy có revision mồ côi."});
      baselines.push({row,existing});
    }
    return {rows,revisions:parsed,baselines,invalid:invalidRows};
  };
  const report=(p,dryRun)=>({dryRun,total:p.rows.length,eligible:p.baselines.filter(r=>!r.existing).length,migrated:dryRun?0:p.rows.length,alreadyMigrated:0,revisions:p.revisions.length,invalid:p.invalid,conflicts:[]});
  if(!apply)return report(await preview(client),true);
  return inTransaction(client,async tx=>{
    const p=await preview(tx);
    if(p.invalid.length)throw invalid(`Dừng migration: ${p.invalid.length} lỗi (chạy dry-run để đối chiếu).`);
    const triggers=(await tx.execute("SELECT name FROM sqlite_master WHERE type='trigger' AND (tbl_name='questions' OR tbl_name='question_revisions')")).rows;
    for(const {name}of triggers){
      if(!/^question_(identity|revision)_/.test(name))throw invalid("Có trigger chưa được migration kiểm tra: "+name);
      await tx.execute(`DROP TRIGGER "${name}"`);
    }
    if(await tableExists(tx,"question_revisions"))await tx.execute("ALTER TABLE question_revisions RENAME TO _question_revisions_legacy");
    if(!columns.has("content_revision"))await tx.execute("ALTER TABLE questions ADD COLUMN content_revision INTEGER");
    // Drop column không rebuild bảng hay đổi FK từ question_theory_links.
    for(const field of ["question","options","answer","hint_text","images","option_ids","correct_option_id"])if(columns.has(field))await tx.execute(`ALTER TABLE questions DROP COLUMN ${field}`);
    await createNormalizedSchema(tx);
    const newItems=p.baselines.filter(item=>!item.existing).map(item=>({snapshot:makeQuestionSnapshot(assignInitialIdentity(item.row)),createdAt:now()}));
    await insertMigrationRevisions(tx,[...p.revisions,...newItems]);
    // Mọi câu chưa có identity được gán revision 1 (legacy không có historical revision).
    await tx.execute("UPDATE questions SET content_revision=1 WHERE content_revision IS NULL");
    if(await tableExists(tx,"_question_revisions_legacy"))await tx.execute("DROP TABLE _question_revisions_legacy");
    await installCurrentGuards(tx);
    const result=(await tx.execute("SELECT COUNT(*) AS n FROM question_current")).rows[0];
    if(Number(result.n)!==p.rows.length)throw invalid("Thiếu câu sau migration.");
    const expected=new Map([...p.revisions,...newItems].map(item=>[`${item.snapshot.id}:${item.snapshot.content_revision}`,snapshotContent(item.snapshot)]));
    const projected=(await tx.execute("SELECT * FROM question_revision_projection")).rows;
    if(projected.length!==expected.size||projected.some(row=>{
      const snapshot=parseQuestionRevisionRow(row);
      return !snapshot||expected.get(`${row.question_id}:${row.revision}`)!==snapshotContent(snapshot);
    }))throw invalid("Revision normalized không khớp snapshot trước migration.");
    const fk=await tx.execute("PRAGMA foreign_key_check");
    if(fk.rows.length)throw invalid("Vi phạm foreign key sau migration.");
    return report(p,false);
  });
}

/** Kiểm kê migration; schema cũ chỉ preview, không backfill từng phần. */
export async function backfillQuestionIdentities(client,{subjectId,ids,dryRun=true}={}){
  const columns=await cols(client,"questions");
  if(columns.has("options")){
    if(!dryRun)throw legacyError();
    if(subjectId!==undefined||ids!==undefined)throw invalid("Migration chuẩn hóa phải kiểm kê toàn bộ ngân hàng.");
    return migrateQuestionIdentitySchema(client);
  }
  const found=await client.execute({sql:`SELECT * FROM question_current ${subjectId===undefined?"":"WHERE subject_id=?"}`,args:subjectId===undefined?[]:[subjectId]});
  const result={dryRun,total:0,eligible:0,migrated:0,alreadyMigrated:0,invalid:[],conflicts:[]};
  const wanted=ids===undefined?null:new Set(ids);
  for(const row of found.rows){
    if(wanted&&!wanted.has(row.id))continue;
    result.total++;
    const rev=await readQuestionRevision(client,row.id,row.content_revision);
    if(!rev||snapshotContent(rev)!==snapshotContent(makeQuestionSnapshot(row)))result.invalid.push({id:row.id,reason:"Revision không khớp."});
    else result.alreadyMigrated++;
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
