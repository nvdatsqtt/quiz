import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import {
  ensureQuestionIdentitySchema, createQuestionWithIdentity,
  writeQuestionRevision, deleteQuestionsWithRevisions,
} from "../src/lib/questionRevisionStore.js";
import { readOptionIdentity, shuffleQuestionOptions } from "../src/lib/questionOptionIds.js";
import { serializeAttemptQuestions, resolveHistoryDetail } from "../src/lib/historyUtils.js";
import {
  historyRevisionKey, loadHistoryCurrentMap, loadHistoryRevisionMap,
  backfillHistoryAttempts,
} from "../src/lib/historyRevisionServer.js";

/** CSDL fixture riêng hoàn toàn: không đọc env, không gọi mạng hay database của dự án. */
async function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "quiz-history-revision-"));
  const db = createClient({ url: `file:${join(dir, "fixture.db")}` });
  t.after(() => { db.close(); rmSync(dir, { recursive: true, force: true }); });
  await db.execute(`CREATE TABLE questions(
    id TEXT PRIMARY KEY, subject_id TEXT NOT NULL, question TEXT NOT NULL, options TEXT NOT NULL, answer TEXT NOT NULL,
    hint_text TEXT, hint_pending_text TEXT, hint_status TEXT, hint_updated_by TEXT,
    images TEXT DEFAULT '[]', theory_refs TEXT DEFAULT '[]', chapter TEXT, topic TEXT, difficulty TEXT,
    source_tier TEXT, q_type TEXT, external_key TEXT, question_role TEXT, parent_question_id TEXT, concept_tag TEXT
  )`);
  await db.execute(`CREATE TABLE user_question_attempts(
    id TEXT PRIMARY KEY, username TEXT NOT NULL, subject TEXT NOT NULL, question_id TEXT NOT NULL,
    is_correct INTEGER NOT NULL, selected_text TEXT NOT NULL, source_mode TEXT NOT NULL,
    source_ref TEXT NOT NULL, answered_at TEXT NOT NULL
  )`);
  await db.execute(`CREATE TABLE quiz_history(
    id TEXT PRIMARY KEY, username TEXT NOT NULL, subject TEXT NOT NULL, date TEXT NOT NULL,
    score INTEGER NOT NULL, totalQuestions INTEGER NOT NULL, correctAnswers INTEGER NOT NULL,
    wrongAnswers INTEGER NOT NULL, unattemptedQuestions INTEGER NOT NULL, list_questions TEXT NOT NULL
  )`);
  await ensureQuestionIdentitySchema(db);
  return db;
}

const hint = (question, options) => JSON.stringify({
  question_highlight: question, theory_summary: question,
  options: options.map(text => ({ text, hint: `Giải thích ${text}` })),
});
const base = {
  id: "q-revision",
  subject_id: "mmt",
  question: "Câu trong đề cũ?",
  options: ["A cũ", "B", "C"],
  answer: "B",
  hint_text: hint("Câu trong đề cũ?", ["A cũ", "B", "C"]),
};

async function saveHistory(db, id, items, correct, wrong, skipped = 0, owner = "alice") {
  await db.execute({
    sql: `INSERT INTO quiz_history(id,username,subject,date,score,totalQuestions,
          correctAnswers,wrongAnswers,unattemptedQuestions,list_questions)
          VALUES(?,?,?,?,?,?,?,?,?,?)`,
    args: [id, owner, "mmt", "2027-01-01T00:00:00Z", correct * 4,
      items.length, correct, wrong, skipped, JSON.stringify(items)],
  });
}

async function readDetails(db, id) {
  const record = (await db.execute({ sql: "SELECT * FROM quiz_history WHERE id=?", args: [id] })).rows[0];
  const items = JSON.parse(record.list_questions);
  const [current, revisions, attempts] = await Promise.all([
    loadHistoryCurrentMap(db, items), loadHistoryRevisionMap(db, items),
    db.execute({
      sql: "SELECT * FROM user_question_attempts WHERE lower(username)=lower(?) AND source_ref=?",
      args: [record.username, `history:${record.id}`],
    }),
  ]);
  const byId = new Map(attempts.rows.map(row => [String(row.id), row]));
  return {
    record,
    details: items.map((item, idx) => resolveHistoryDetail(
      item, current.get(item.id), revisions.get(historyRevisionKey(item)),
      byId.get(`history:${record.id}:${idx}:${item.id}`),
    )),
  };
}

test("Lịch sử hiển thị immutable revision cũ sau đổi đáp án và thứ tự; analytics backfill theo revision, không theo key mới", async t => {
  const db = await fixture(t);
  const before = await createQuestionWithIdentity(db, base);
  const identity = readOptionIdentity(before);
  const shown = shuffleQuestionOptions(before, options => [options[2], options[0], options[1]]);
  const [serialized] = serializeAttemptQuestions([shown], {
    0: { isAnswered: true, selectedOption: "B", selectedOptionId: identity.correctOptionId, isCorrect: true },
  });
  assert.equal(serialized.selected, 2);
  // Bỏ snapshot để chứng minh đường đọc thực sự lấy revision từ SQLite.
  const { questionSnapshot, ...historyItem } = serialized;
  assert.equal(questionSnapshot.content_revision, 1);
  await saveHistory(db, "h-exact", [historyItem], 1, 0);
  const revised = await writeQuestionRevision(db, {
    id: base.id, expectedRevision: 1,
    patch: {
      question: "Câu trong đề mới?",
      options: ["C", "B", "A thay nghĩa"],
      answer: "C",
      hint_text: hint("Câu trong đề mới?", ["C", "B", "A thay nghĩa"]),
    },
  });
  assert.equal(readOptionIdentity(revised).revision, 2);
  assert.equal(revised.answer, "C");
  const { record, details: [detail] } = await readDetails(db, "h-exact");
  assert.equal(record.score, 4);
  assert.equal(record.correctAnswers, 1);
  assert.equal(detail.question, base.question);
  assert.equal(detail.answer, "B");
  assert.deepEqual(detail.options, shown.options);
  assert.equal(detail.user_selected, 2);
  assert.equal(detail.historical_correct_index, 2);
  assert.equal(detail.answer_status, "correct");
  assert.equal(detail.history_provenance, "exact_revision");
  assert.equal(detail.hint_text, base.hint_text);
  assert.equal(await backfillHistoryAttempts(db, "alice"), 1);
  const { rows: [attempt] } = await db.execute("SELECT * FROM user_question_attempts");
  assert.equal(attempt.is_correct, 1);
  assert.equal(attempt.selected_text, "B");
  assert.equal(attempt.selected_option_id, identity.correctOptionId);
  assert.equal(attempt.question_revision, 1);
  assert.equal(await backfillHistoryAttempts(db, "alice"), 0);
  // Xóa câu khỏi ngân hàng không làm mất nội dung hay kết quả đúng phiên đã thi.
  await deleteQuestionsWithRevisions(db, { ids: [base.id] });
  const afterDelete = await readDetails(db, "h-exact");
  assert.equal(afterDelete.details[0].question, base.question);
  assert.equal(afterDelete.details[0].is_deleted, false);
  assert.equal(afterDelete.details[0].answer_status, "correct");
  assert.equal(afterDelete.record.score, 4);
  assert.equal((await db.execute("SELECT count(*) n FROM user_question_attempts")).rows[0].n, 1);
});

test("Legacy text sai phiên và index-only là unknown, câu bỏ qua được giữ riêng; không tạo attempt suy diễn hay sửa aggregate", async t => {
  const db = await fixture(t);
  await createQuestionWithIdentity(db, base);
  await writeQuestionRevision(db, {
    id: base.id, expectedRevision: 1,
    patch: { question: "Câu đã chỉnh?", options: ["A mới", "B", "C"], answer: "A mới",
      hint_text: hint("Câu đã chỉnh?", ["A mới", "B", "C"]) },
  });
  const staleItems = [
    { id: base.id, selected: 2, selectedText: "Văn bản từng có nhưng không còn ở baseline" },
    { id: base.id, selected: 1 },
    { id: base.id, selected: -1, selectedText: null },
    { id: base.id, selected: 0, selectedText: "B" },
    { id: "deleted-before-migration", selected: 0, selectedText: "Văn bản đã xóa" },
  ];
  await saveHistory(db, "h-legacy", staleItems, 2, 2, 1);
  const original = await readDetails(db, "h-legacy");
  assert.deepEqual(original.details.map(x => x.answer_status), ["unknown", "unknown", "skipped", "unknown", "unknown"]);
  assert.equal(original.details[0].user_selected_text, staleItems[0].selectedText);
  assert.equal(original.details[0].user_selected, -1);
  assert.equal(original.details[3].history_provenance, "pre_migration_baseline");
  assert.equal(original.details[3].historical_correct_index, -1);
  assert.equal(original.details[4].is_deleted, true);
  assert.equal(await backfillHistoryAttempts(db, "alice"), 0);
  assert.equal(await backfillHistoryAttempts(db, "alice"), 0);
  assert.equal((await db.execute("SELECT count(*) n FROM user_question_attempts")).rows[0].n, 0);
  const after = await readDetails(db, "h-legacy");
  assert.deepEqual(after.record, original.record);
  assert.equal(after.record.score, 8);
  assert.equal(after.record.correctAnswers, 2);
  assert.equal(after.record.wrongAnswers, 2);
  assert.equal(after.record.unattemptedQuestions, 1);
  // Nếu nhật ký đã tồn tại, dùng đúng bằng chứng is_correct, không ghi lại hoặc đổi điểm.
  await db.execute({
    sql: `INSERT INTO user_question_attempts
      (id,username,subject,question_id,is_correct,selected_text,source_mode,source_ref,answered_at)
      VALUES(?,?,?,?,?,?,?,?,?)`,
    args: [`history:h-legacy:3:${base.id}`, "alice", "mmt", base.id, 1, "B", "quiz", "history:h-legacy", "2027-01-01T00:00:00Z"],
  });
  const saved = await readDetails(db, "h-legacy");
  assert.equal(saved.details[3].answer_status, "correct");
  assert.equal(saved.details[3].historical_correct_index, -1);
  assert.deepEqual(saved.record, original.record);
  assert.equal(await backfillHistoryAttempts(db, "alice"), 0);
  const { rows } = await db.execute("SELECT is_correct, selected_text FROM user_question_attempts");
  assert.deepEqual(rows.map(row => [row.is_correct, row.selected_text]), [[1, "B"]]);
});

test("Snapshot phiên legacy có nội dung cũ xác minh được vẫn backfill đúng, không cần gán ID theo phiên bản mới", async t => {
  const db = await fixture(t);
  const [item] = serializeAttemptQuestions([base], {0: {isAnswered:true, selectedOption:"B", isCorrect:true}});
  assert.equal(item.questionSnapshot.content_revision, null);
  await saveHistory(db, "h-snapshot", [item], 1, 0);
  await createQuestionWithIdentity(db, {
    ...base, question: "Đề sau migration", options: ["A mới", "B", "C"], answer: "C",
    hint_text: hint("Đề sau migration", ["A mới", "B", "C"]),
  });
  const result = await readDetails(db, "h-snapshot");
  assert.equal(result.details[0].history_provenance, "session_snapshot");
  assert.equal(result.details[0].answer_status, "correct");
  assert.equal(result.details[0].answer, "B");
  assert.equal(await backfillHistoryAttempts(db, "alice"), 1);
  const { rows: [row] } = await db.execute("SELECT * FROM user_question_attempts");
  assert.equal(row.is_correct, 1);
  assert.equal(row.question_revision, null);
  assert.equal(row.selected_option_id, null);
});
