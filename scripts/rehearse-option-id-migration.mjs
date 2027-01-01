/**
 * Diễn tập migration trên file libSQL mới, dùng snapshot chỉ có câu hỏi.
 * Không đọc .env, không kết nối DB từ xa, không ghi dữ liệu người học thật.
 */
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createClient } from "@libsql/client";
import {
  migrateQuestionIdentitySchema,
  backfillQuestionIdentities,
  writeQuestionRevision,
  readQuestionRevision,
} from "../src/lib/questionRevisionStore.js";
import { readOptionIdentity } from "../src/lib/questionOptionIds.js";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localRoot = path.join(repo, "backups");

function arg(name, fallback) {
  const prefix = "--" + name + "=";
  return process.argv.find((item) => item.startsWith(prefix))?.slice(prefix.length) || fallback;
}

const bankDir = path.resolve(arg("bank-dir", path.join(repo, "../quiz/backups/quiz-quality-20270101")));
const legacyBank = path.resolve(arg("legacy-bank", path.join(repo, "../quiz/backups/db_temp.json")));
const label = arg("label", new Date().toISOString().replace(/[^0-9A-Za-z]/g, "-"));
if (!/^[0-9A-Za-z_-]+$/.test(label)) throw new Error("Nhãn thư mục diễn tập không hợp lệ.");
const outputDir = path.join(localRoot, "option-id-rehearsal-" + label);
await fs.mkdir(localRoot, { recursive: true, mode: 0o700 });
// Không dùng lại file cũ hoặc đường dẫn symlink trỏ sang môi trường khác.
assert.equal(await fs.realpath(localRoot), localRoot, "Thư mục local không được là symlink.");
await fs.mkdir(outputDir, { mode: 0o700 });
const filePath = path.join(outputDir, "rehearsal.db");
const db = createClient({ url: pathToFileURL(filePath).href });

const contentFields = [
  "id", "subject_id", "question", "options", "answer", "hint_text", "hint_status",
  "hint_pending_text", "hint_updated_by", "chapter", "topic", "difficulty",
  "source_tier", "q_type", "external_key", "images", "theory_refs",
  "question_role", "parent_question_id", "concept_tag",
];
const mutableFields = ["question", "options", "answer", "hint_text", "images"];
const json = (value) => typeof value === "string" ? JSON.parse(value) : value;
const input = (name) => fs.readFile(path.join(bankDir, name), "utf8").then(JSON.parse);

/** Chuẩn hóa bản ghi DB thành danh sách cặp khóa/giá trị để kiểm tra metadata. */
function baseline(row) {
  return Object.fromEntries(contentFields.map((field) => [field, row[field] ?? null]));
}

/** Tạo schema tối thiểu giống cấu trúc dữ liệu của phiên bản trước migration. */
async function seedOldSchema() {
  await db.batch([
    "CREATE TABLE subjects (id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, image TEXT, is_hidden INTEGER DEFAULT 0)",
    "CREATE TABLE questions (" + contentFields.map((field) => field === "id" ? "id TEXT PRIMARY KEY" : field + " TEXT").join(", ") + ")",
    "CREATE TABLE user_question_attempts (id TEXT PRIMARY KEY, username TEXT NOT NULL, subject TEXT DEFAULT '', question_id TEXT NOT NULL, is_correct INTEGER NOT NULL, selected_text TEXT DEFAULT '', source_mode TEXT DEFAULT 'quiz', source_ref TEXT DEFAULT '', answered_at TEXT NOT NULL)",
    "CREATE TABLE quiz_history (id TEXT PRIMARY KEY, score INTEGER, list_questions TEXT)",
    "CREATE TABLE user_quiz_sessions (session_key TEXT PRIMARY KEY, username TEXT, subject TEXT, session_json TEXT, updated_at TEXT)",
  ], "write");
}

/** Không dùng lại ID đã nghỉ; chỉ tự giữ ID nếu phương án mới khớp chính xác duy nhất. */
function conservativeMapping(row, newOptions) {
  const identity = readOptionIdentity(row);
  assert(identity, "Phải backfill trước khi chỉnh học liệu.");
  const oldOptions = json(row.options);
  return newOptions.map((option) => {
    const matches = oldOptions.flatMap((text, index) => text === option ? [index] : []);
    return matches.length === 1 ? identity.optionIds[matches[0]] : null;
  });
}

async function getRows() {
  const {questionReadRelation}=await import("./guard-legacy-question-writes.mjs");
  return (await db.execute(`SELECT * FROM ${await questionReadRelation(db)} ORDER BY id`)).rows;
}

async function getQuestion(id) {
  const rows = (await db.execute({ sql: "SELECT * FROM question_current WHERE id = ?", args: [id] })).rows;
  assert.equal(rows.length, 1);
  return rows[0];
}

try {
  const live = await input("snapshot.json");
  const patchSet = await input("patches.json");
  const old = JSON.parse(await fs.readFile(legacyBank, "utf8"));
  const hiddenSubjectIds = new Set(old.subjects.filter((subject) => subject.is_hidden).map((subject) => subject.id));
  const hiddenQuestions = old.questions.filter((question) => hiddenSubjectIds.has(question.subject_id));
  const subjects = old.subjects;
  const questions = [...live.questions, ...hiddenQuestions];
  assert.equal(live.questions.length, 1850, "Snapshot MMT khác phạm vi đã duyệt.");
  assert.equal(hiddenQuestions.length, 212, "Bản sao môn ẩn khác số lượng đã kiểm kê.");
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  assert.equal(patchSet.patches.length, 280);
  await seedOldSchema();
  await db.batch(subjects.map((subject) => ({
    sql: "INSERT INTO subjects (id,name,image,is_hidden) VALUES (?,?,?,?)",
    args: [subject.id, subject.name, subject.image ?? null, subject.is_hidden ?? 0],
  })), "write");
  // Không giả lập tài khoản thực, không lấy dữ liệu lịch sử từ backup người dùng.
  const placeholders = contentFields.map(() => "?").join(",");
  for (let start = 0; start < questions.length; start += 100) {
    await db.batch(questions.slice(start,start+100).map((row) => ({
      sql: "INSERT INTO questions (" + contentFields.join(",") + ") VALUES (" + placeholders + ")",
      args: contentFields.map((key) => row[key] ?? null),
    })), "write");
  }
  const baselineRows = new Map((await getRows()).map((row) => [row.id, baseline(row)]));
  const samplePatch = patchSet.patches[0];
  const sampleOriginal = baselineRows.get(samplePatch.id);
  const sampleCorrect = sampleOriginal.answer;
  const sampleWrong = json(sampleOriginal.options).find((item) => item !== sampleCorrect);
  const historyBefore = JSON.stringify([{id: samplePatch.id,selected: 3,selectedText: sampleWrong}]);
  await db.execute({sql:"INSERT INTO quiz_history(id,score,list_questions) VALUES (?,?,?)",args:["fixture-history",0,historyBefore]});
  await db.execute({sql:"INSERT INTO user_question_attempts(id,username,subject,question_id,is_correct,selected_text,answered_at) VALUES(?,?,?,?,?,?,?)",args:["fixture-attempt","fixture","Mạng Máy tính",samplePatch.id,0,sampleWrong,"2027-01-01T00:00:00Z"]});

  // Chạy migration additive và backfill hai lần để kiểm tra tính idempotent.
  const dry = await migrateQuestionIdentitySchema(db);
  assert.equal(dry.invalid.length,0);
  const first = await migrateQuestionIdentitySchema(db,{apply:true});
  assert.equal(first.migrated,questions.length);
  const migrated = await getRows();
  assert.equal(migrated.length, questions.length);
  const identities = new Map();
  const allOptionIds = new Set();
  for (const row of migrated) {
    assert.deepEqual(baseline(row), baselineRows.get(row.id), "Backfill không được sửa nội dung gốc.");
    const identity = readOptionIdentity(row);
    assert(identity, "Thiếu identity hợp lệ: " + row.id);
    for (const id of identity.optionIds) {
      assert(!allOptionIds.has(id), "ID lựa chọn bị dùng ở hai câu.");
      allOptionIds.add(id);
    }
    const revision = await readQuestionRevision(db, row.id, identity.revision);
    assert(revision, "Không tạo revision baseline.");
    identities.set(row.id, identity);
  }
  const repeated = await backfillQuestionIdentities(db, { dryRun: false });
  for (const row of await getRows()) assert.deepEqual(readOptionIdentity(row), identities.get(row.id), "Backfill lại đã đổi ID hoặc revision.");

  // Nhập bản chỉnh MMT trên DB thử nghiệm, precondition từng câu, giữ metadata.
  let changed = 0;
  let retired = 0;
  for (const p of patchSet.patches) {
    const row = await getQuestion(p.id);
    assert.equal(row.question, p.old_question);
    assert.deepEqual(json(row.options), p.old_options);
    assert.equal(row.answer, p.old_answer);
    assert(!row.hint_pending_text, "Có hint chờ duyệt.");
    const before = readOptionIdentity(row);
    const hint = p.new_hint_text ?? p.hint_text ?? p.hint_v3 ?? p.hint;
    const hintText = typeof hint === "string" ? hint : JSON.stringify(hint);
    const optionIdMapping = conservativeMapping(row, p.new_options);
    const revised = await writeQuestionRevision(db, {
      id: p.id,
      expectedRevision: before.revision,
      optionIdMapping,
      patch: { question: p.new_question, options: p.new_options, answer: p.new_answer, hint_text: hintText },
    });
    const liveRow = await getQuestion(p.id);
    const after = readOptionIdentity(liveRow);
    assert.equal(after.revision, before.revision + 1);
    assert.deepEqual(json(liveRow.options), p.new_options);
    assert.equal(liveRow.answer, p.new_answer);
    assert.equal(liveRow.question,p.new_question);
    assert.equal(json(liveRow.options).indexOf(liveRow.answer), p.old_options.indexOf(p.old_answer));
    for (const field of contentFields) if (!mutableFields.includes(field)) assert.equal(liveRow[field], row[field], "Thay đổi metadata ngoài phạm vi.");
    const oldRevision = await readQuestionRevision(db,p.id,before.revision);
    assert(oldRevision);
    assert.deepEqual(json(oldRevision.options),p.old_options);
    assert.equal(oldRevision.answer,p.old_answer);
    retired += before.optionIds.filter(id=>!after.optionIds.includes(id)).length;
    changed++;
  }
  const history = (await db.execute("SELECT score,list_questions FROM quiz_history WHERE id='fixture-history'")).rows[0];
  assert.deepEqual({score:history.score,list_questions:history.list_questions},{score:0,list_questions:historyBefore});
  const attempt = (await db.execute("SELECT is_correct, selected_text FROM user_question_attempts WHERE id='fixture-attempt'")).rows[0];
  assert.deepEqual({is_correct:attempt.is_correct,selected_text:attempt.selected_text},{is_correct:0,selected_text:sampleWrong});
  assert.equal((await getRows()).length,questions.length);
  const countRevision=Number((await db.execute("SELECT COUNT(*) AS n FROM question_revisions")).rows[0].n);
  assert.equal(countRevision, questions.length+changed);
  const report = {
    database: filePath, localOnly: true, subjectCount: subjects.length,
    questionCount: questions.length, hiddenQuestionCount: hiddenQuestions.length,
    baselineOptionIds: allOptionIds.size, revisedQuestions: changed, retiredOptionIds: retired,
    revisionCount: countRevision, backfillIdempotent: true, historicalFixtureUnchanged: true,
    note: "Các option sửa nội dung được cấp ID mới thận trọng nếu không khớp exact; mapping tương đương ngữ nghĩa cần phê duyệt riêng. Không thực thi production.",
  };
  await fs.writeFile(path.join(outputDir,"report.json"),JSON.stringify(report,null,2)+"\n",{mode:0o600});
  console.log(JSON.stringify(report,null,2));
} finally {
  db.close();
}
