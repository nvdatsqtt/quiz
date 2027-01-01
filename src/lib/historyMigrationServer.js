/**
 * Migration một lần, không được gọi từ API/runtime. Chỉ gắn revision khi có
 * bằng chứng phiên bản; lưu bản gốc và kết quả đã chấm, không tính lại điểm.
 */
import { makeQuestionSnapshot, readOptionIdentity } from "./questionOptionIds.js";
import { parseQuestionRevisionRow } from "./questionRevisionStore.js";
import { readHistoryRevision } from "./historyUtils.js";

const parse = (value) => { try { return JSON.parse(value); } catch { return null; } };
const str = (value) => typeof value === "string" && value.length ? value : null;
const outcome = (value) => value === true || value === 1 ? true : value === false || value === 0 ? false : null;

function sameContent(snapshot, revision) {
  const a = makeQuestionSnapshot(snapshot), b = makeQuestionSnapshot(revision);
  return !!a && !!b && a.id === b.id && a.question === b.question && a.answer === b.answer &&
    a.hint_text === b.hint_text && JSON.stringify(a.images) === JSON.stringify(b.images) &&
    a.options.length === b.options.length && new Set(a.options).size === a.options.length &&
    a.options.every(text => b.options.includes(text));
}

/**
 * Tham chiếu duy nhất tới baseline 1, không khẳng định đó là đề từng làm.
 * Nếu đã lưu kết quả gốc, không tạo tham chiếu mâu thuẫn kết quả ấy.
 */
export function legacyBaselineReference(revisions,text,savedOutcome=null) {
  const baseline=revisions.find(r=>r.content_revision===1);
  const identity=readOptionIdentity(baseline);
  if (!identity || !str(text)) return null;
  const i=identity.options.indexOf(text);
  if (i<0 || identity.options.lastIndexOf(text)!==i) return null;
  const selectedId=identity.optionIds[i];
  if (savedOutcome!==null && savedOutcome!==(selectedId===identity.correctOptionId)) return null;
  return {referenceQuestionRevision:identity.revision,referenceSelectedOptionId:selectedId};
}

/** Đối chiếu chỉ trong migration; index chỉ có giá trị khi snapshot thật lưu thứ tự. */
export function migrateHistoryItem(item, revisions, attempt = null) {
  if (!item || !item.id) return item;
  const oldText = str(item.selectedText) ?? str(item.legacyEvidence?.selectedText);
  const oldIndex = Number.isInteger(item.selected) ? item.selected : null;
  const snapshot = makeQuestionSnapshot(item.questionSnapshot);
  const known = outcome(item.isCorrect);
  const explicitRev = readHistoryRevision(item);
  const explicitId = str(item.selectedOptionId);
  const verifiedAttempt = attempt && String(attempt.question_id) === String(item.id) &&
    ((explicitId && attempt.selected_option_id === explicitId && Number(attempt.question_revision) === explicitRev) ||
     (oldText && oldText.length < 400 && oldText === attempt.selected_text));
  const savedOutcome = known ?? (verifiedAttempt ? outcome(attempt.is_correct) : null);
  const skipped = !explicitId && !oldText && oldIndex === -1 && savedOutcome === null &&
    !["unresolved","legacy_unresolved"].includes(item.provenance);
  let candidate = null;
  // Metadata đã lưu cùng phiên là bằng chứng chính; legacy snapshot phải match đúng nội dung duy nhất.
  if (explicitRev) candidate = revisions.find(r => r.content_revision === explicitRev) ?? null;
  else if (snapshot && item.questionRevision == null && item.contentRevision == null && item.question_revision == null) {
    const candidates = revisions.filter(r => sameContent(snapshot,r));
    if (candidates.length === 1) candidate = candidates[0];
  }
  const identity = readOptionIdentity(candidate);
  const order = (snapshot && sameContent(snapshot,candidate))
    ? snapshot.options.map(text => identity?.optionIds[identity.options.indexOf(text)])
    : item.optionOrderIds;
  let choice = explicitId;
  if (!choice && identity && oldText && (explicitRev || snapshot)) {
    const i = identity.options.indexOf(oldText);
    if (i >= 0 && identity.options.lastIndexOf(oldText) === i) choice = identity.optionIds[i];
  }
  if (!choice && identity && (snapshot || explicitRev) && Array.isArray(order) && order.length===identity.optionIds.length &&
      new Set(order).size===order.length && order.every(id=>identity.optionIds.includes(id)) &&
      Number.isInteger(oldIndex) && oldIndex >= 0) choice = order[oldIndex];
  const i = identity?.optionIds.indexOf(choice) ?? -1;
  const matches = identity && (!oldText || identity.options[i] === oldText) &&
    (!item.correctOptionId || item.correctOptionId === identity.correctOptionId) &&
    (!snapshot || sameContent(snapshot,candidate)) &&
    (skipped || i >= 0);
  const newItem = { id: item.id, selectedOptionId: matches && !skipped ? choice : null,
    questionRevision: matches ? identity.revision : null,
    correctOptionId: matches ? identity.correctOptionId : null,
    provenance: skipped ? "explicit_skip" : matches ? "exact_revision" : "legacy_unresolved",
    isCorrect: savedOutcome };
  if (!matches && !skipped && !explicitRev && !explicitId && !snapshot) {
    const reference=legacyBaselineReference(revisions,oldText,savedOutcome);
    if (reference) Object.assign(newItem,reference,{provenance:"legacy_baseline_reference"});
  }
  if (matches && Array.isArray(order) && order.length === identity.optionIds.length &&
    new Set(order).size === order.length && order.every(id => identity.optionIds.includes(id))) newItem.optionOrderIds = order;
  // Văn bản cũ chỉ trưng bày, không dùng để chấm/match trong runtime.
  if (!matches || savedOutcome === null) newItem.legacyEvidence = {
    selectedText: oldText, selectedIndex: oldIndex,
    questionSnapshot: snapshot ?? null, reason: skipped ? "explicit_skip_no_revision" : matches ? "outcome_not_recorded" : newItem.provenance==="legacy_baseline_reference" ? "baseline_reference_only" : "historical_revision_unproven",
  };
  return newItem;
}

/**
 * Chặn writer legacy ở tầng SQL, sau khi dữ liệu cũ đã migrate.
 * @param {Object} client Client hoặc transaction libSQL.
 */
export async function ensureStrictHistorySchema(client) {
  const columns=new Set((await client.execute("PRAGMA table_info(user_question_attempts)")).rows.map(row=>row.name));
  if (columns.has("selected_text") || !["selected_option_id","question_revision","provenance","legacy_evidence_json","reference_question_revision","reference_selected_option_id"].every(name=>columns.has(name)))
    throw new Error("HISTORY_IDENTITY_MIGRATION_REQUIRED");
  const attemptValid = `EXISTS(
    SELECT 1 FROM question_revisions r
    WHERE r.question_id=NEW.question_id AND r.revision=NEW.question_revision
    AND ((NEW.source_mode='flashcard' AND NEW.provenance='flashcard' AND NEW.selected_option_id IS NULL)
      OR (NEW.provenance='exact_revision' AND EXISTS (SELECT 1 FROM question_revision_options o
        WHERE o.question_id=r.question_id AND o.revision=r.revision AND o.option_id=NEW.selected_option_id)
        AND NEW.is_correct=(NEW.selected_option_id=r.correct_option_id)))
  )`;
  const historyInvalid = `CASE WHEN NEW.list_questions IS NULL OR NOT json_valid(NEW.list_questions) THEN 1
    WHEN json_type(NEW.list_questions)<>'array' OR json_array_length(NEW.list_questions)=0 THEN 1
    ELSE EXISTS (SELECT 1 FROM json_each(NEW.list_questions) j WHERE j.type<>'object' OR NOT EXISTS (
      SELECT 1 FROM question_revisions r WHERE r.question_id=json_extract(j.value,'$.id')
        AND r.revision=json_extract(j.value,'$.questionRevision')
        AND r.correct_option_id=json_extract(j.value,'$.correctOptionId')
        AND json_type(j.value,'$.selectedText') IS NULL AND json_type(j.value,'$.selected') IS NULL
        AND json_type(j.value,'$.legacyEvidence') IS NULL AND json_type(j.value,'$.referenceQuestionRevision') IS NULL
        AND json_type(j.value,'$.referenceSelectedOptionId') IS NULL
        AND json_type(j.value,'$.optionOrderIds')='array'
        AND json_array_length(j.value,'$.optionOrderIds')=r.option_count
        AND (SELECT count(DISTINCT value) FROM json_each(j.value,'$.optionOrderIds'))=r.option_count
        AND NOT EXISTS (SELECT 1 FROM json_each(j.value,'$.optionOrderIds') i
          WHERE NOT EXISTS (SELECT 1 FROM question_revision_options o WHERE o.question_id=r.question_id AND o.revision=r.revision AND o.option_id=i.value))
        AND (
         (json_extract(j.value,'$.provenance')='explicit_skip' AND json_type(j.value,'$.selectedOptionId')='null' AND json_type(j.value,'$.isCorrect')='null')
          OR (json_extract(j.value,'$.provenance')='exact_revision'
           AND json_type(j.value,'$.isCorrect') IN ('true','false')
           AND EXISTS (SELECT 1 FROM question_revision_options o WHERE o.question_id=r.question_id AND o.revision=r.revision AND o.option_id=json_extract(j.value,'$.selectedOptionId'))
           AND json_extract(j.value,'$.isCorrect')=(json_extract(j.value,'$.selectedOptionId')=r.correct_option_id))
        )
    )) END`;
  const statements=[
    `CREATE TRIGGER IF NOT EXISTS user_attempt_identity_insert_v1 BEFORE INSERT ON user_question_attempts
      WHEN NEW.legacy_evidence_json IS NOT NULL OR NEW.reference_question_revision IS NOT NULL OR NEW.reference_selected_option_id IS NOT NULL OR NOT (${attemptValid})
      BEGIN SELECT RAISE(ABORT,'ATTEMPT_IDENTITY_REQUIRED'); END`,
    `CREATE TRIGGER IF NOT EXISTS user_attempt_identity_update_v1 BEFORE UPDATE OF question_id,selected_option_id,question_revision,is_correct,provenance,legacy_evidence_json,source_mode,reference_question_revision,reference_selected_option_id ON user_question_attempts
      WHEN OLD.question_id IS NOT NEW.question_id OR OLD.selected_option_id IS NOT NEW.selected_option_id OR
        OLD.question_revision IS NOT NEW.question_revision OR OLD.is_correct IS NOT NEW.is_correct OR
        OLD.provenance IS NOT NEW.provenance OR OLD.legacy_evidence_json IS NOT NEW.legacy_evidence_json OR OLD.source_mode IS NOT NEW.source_mode OR OLD.reference_question_revision IS NOT NEW.reference_question_revision OR
        OLD.reference_selected_option_id IS NOT NEW.reference_selected_option_id
      BEGIN SELECT RAISE(ABORT,'ATTEMPT_IDENTITY_REQUIRED'); END`,
    `CREATE TRIGGER IF NOT EXISTS quiz_history_identity_insert_v1 BEFORE INSERT ON quiz_history WHEN ${historyInvalid}
      BEGIN SELECT RAISE(ABORT,'HISTORY_IDENTITY_REQUIRED'); END`,
    `CREATE TRIGGER IF NOT EXISTS quiz_history_identity_update_v1 BEFORE UPDATE OF list_questions ON quiz_history WHEN ${historyInvalid}
      BEGIN SELECT RAISE(ABORT,'HISTORY_IDENTITY_REQUIRED'); END`
  ];
  for (const sql of statements) await client.execute(sql);
}

/** Dry-run không ghi; apply transaction duy nhất, giữ nguyên số dòng/điểm. */
export async function migrateLegacyHistoryAndAttempts(client, {apply = false} = {}) {
  const conn = apply ? await client.transaction("write") : client;
  try {
    const columns = new Set((await conn.execute("PRAGMA table_info(user_question_attempts)")).rows.map(r=>r.name));
    const oldColumn = columns.has("selected_text");
    const hist = (await conn.execute("SELECT * FROM quiz_history")).rows;
    const attempts = (await conn.execute("SELECT * FROM user_question_attempts")).rows;
    const report = { histories: hist.length, attempts: attempts.length, historyItems: 0, resolvedHistory: 0,
      unresolvedHistory: 0, referenceHistory:0, skippedHistory: 0, resolvedAttempts: 0, referenceAttempts:0, unresolvedAttempts: 0, preserveAttempts: 0, malformedHistories: 0, alreadyMigrated: !oldColumn };
    if (!oldColumn) {
      if(apply) { await ensureStrictHistorySchema(conn); await conn.commit(); }
      return report;
    }
    const views = await conn.execute("SELECT name FROM sqlite_master WHERE name='question_revision_projection'");
    const revisionTable = views.rows.length ? "question_revision_projection" : "question_revisions";
    const revRows = (await conn.execute("SELECT * FROM " + revisionTable)).rows;
    const revMap = new Map();
    for (const row of revRows) {
      const snap = parseQuestionRevisionRow(row);
      if (!snap) throw new Error("Revision không hợp lệ trong kho lưu trữ.");
      if (!revMap.has(snap.id)) revMap.set(snap.id,[]);
      revMap.get(snap.id).push(snap);
    }
    const attemptMap = new Map(attempts.map(row => [String(row.id),row]));
    const migratedHist = [], knownAttempts = new Map();
    for (const row of hist) {
      const list = parse(row.list_questions);
      if (!Array.isArray(list)) {
        if (row.list_questions != null) report.malformedHistories++;
        continue;
      }
      const items = list.map((item,index) => {
        if (!item?.id) return item;
        report.historyItems++;
        const attemptId = "history:" + row.id + ":" + index + ":" + item.id;
        const found = attemptMap.get(attemptId);
        const exactAttempt = found && found.username?.toLowerCase() === row.username?.toLowerCase() &&
          found.source_ref === "history:" + row.id ? found : null;
        const migrated = migrateHistoryItem(item,revMap.get(item.id)||[],exactAttempt);
        if (migrated.provenance === "explicit_skip") report.skippedHistory++;
        else if (migrated.provenance === "exact_revision") report.resolvedHistory++;
        else if (migrated.provenance === "legacy_baseline_reference") report.referenceHistory++;
        else report.unresolvedHistory++;
        if (exactAttempt && migrated.selectedOptionId && migrated.questionRevision &&
            (exactAttempt.selected_option_id === migrated.selectedOptionId ||
             exactAttempt.selected_text === item.selectedText && item.selectedText?.length < 400))
          knownAttempts.set(attemptId,migrated);
        return migrated;
      });
      migratedHist.push([row, JSON.stringify(items)]);
    }
    const migratedAttempts = attempts.map(row => {
      const explicit = revMap.get(row.question_id)?.find(r => r.content_revision === Number(row.question_revision));
      const identity = readOptionIdentity(explicit);
      const proven = identity && identity.optionIds.includes(row.selected_option_id);
      const linked = knownAttempts.get(String(row.id));
      const selectedId = proven ? row.selected_option_id : linked?.selectedOptionId ?? null;
      const revision = proven ? identity.revision : linked?.questionRevision ?? null;
      const reference = !selectedId && row.question_revision==null && row.selected_option_id==null &&
        row.source_mode!=="flashcard" && row.selected_text?.length<400 &&
        outcome(row.is_correct)!==null
        ? legacyBaselineReference(revMap.get(row.question_id)||[],row.selected_text,outcome(row.is_correct)) : null;
      const provenance = selectedId && revision ? "exact_revision" : reference ? "legacy_baseline_reference" : "legacy_unresolved";
      if (provenance === "exact_revision") report.resolvedAttempts++;
      else if (reference) report.referenceAttempts++;
      else report.unresolvedAttempts++;
      report.preserveAttempts++;
      return [row,selectedId,revision,provenance,
        provenance !== "exact_revision" ? JSON.stringify({selectedText:row.selected_text, reason:reference?"baseline_reference_only":"historical_revision_unproven", originalSelectedOptionId:row.selected_option_id??null, originalQuestionRevision:row.question_revision??null}) : null,
        reference?.referenceSelectedOptionId??null,reference?.referenceQuestionRevision??null];
    });
    if (apply) {
      await conn.execute("CREATE TABLE IF NOT EXISTS legacy_history_migration_archive (kind TEXT NOT NULL, id TEXT NOT NULL, original_json TEXT NOT NULL CHECK(json_valid(original_json)), PRIMARY KEY(kind,id))");
      for (const [name,type] of [["selected_option_id","TEXT"],["question_revision","INTEGER"],["provenance","TEXT"],["legacy_evidence_json","TEXT"],["reference_selected_option_id","TEXT"],["reference_question_revision","INTEGER"]]) {
        if (!columns.has(name)) await conn.execute("ALTER TABLE user_question_attempts ADD COLUMN "+name+" "+type);
      }
      const writes=[];
      for (const row of hist) writes.push({sql:"INSERT OR IGNORE INTO legacy_history_migration_archive VALUES('history',?,?)",args:[row.id,JSON.stringify(row)]});
      for (const [row,json] of migratedHist) writes.push({sql:"UPDATE quiz_history SET list_questions=? WHERE id=?",args:[json,row.id]});
      for (const [row,selectedId,revision,provenance,evidence,referenceId,referenceRev] of migratedAttempts) {
        writes.push({sql:"INSERT OR IGNORE INTO legacy_history_migration_archive VALUES('attempt',?,?)",args:[row.id,JSON.stringify(row)]});
        writes.push({sql:"UPDATE user_question_attempts SET selected_option_id=?, question_revision=?, provenance=?, legacy_evidence_json=?, reference_selected_option_id=?, reference_question_revision=? WHERE id=?",args:[selectedId,revision,provenance,evidence,referenceId,referenceRev,row.id]});
      }
      for (let i=0;i<writes.length;i+=100) await conn.batch(writes.slice(i,i+100));
      await conn.execute("ALTER TABLE user_question_attempts DROP COLUMN selected_text");
      await ensureStrictHistorySchema(conn);
      await conn.commit();
    }
    return report;
  } catch (error) { if(apply) await conn.rollback(); throw error; }
  finally { if(apply) conn.close(); }
}
