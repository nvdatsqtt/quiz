import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@libsql/client";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { migrateLegacyHistoryAndAttempts, migrateHistoryItem } from "../src/lib/historyMigrationServer.js";
import { resolveHistoryDetail } from "../src/lib/historyUtils.js";
import { historyRevisionKey, loadHistoryRevisionMap } from "../src/lib/historyRevisionServer.js";

const revision={id:"q1",question:"Câu cũ",options:["A","B"],answer:"B",option_ids:["ida","idb"],correct_option_id:"idb",content_revision:1,images:[],hint_text:null};
const legacySnapshot={...revision,option_ids:null,correct_option_id:null,content_revision:null,options:["B","A"]};
const migrated = (item,attempt) => migrateHistoryItem({id:"q1",...item},[revision],attempt);

test("chỉ snapshot đầy đủ hoặc revision được lưu mới gắn danh tính",()=>{
  const item=migrated({selected:0,selectedText:"B",isCorrect:true,questionSnapshot:legacySnapshot});
  assert.equal(item.selectedOptionId,"idb");
  assert.equal(item.questionRevision,1);
  assert.equal(item.provenance,"exact_revision");
  assert.equal(item.isCorrect,true);
  assert.deepEqual(item.optionOrderIds,["idb","ida"]);
  const reference=migrated({selected:0,selectedText:"B",isCorrect:true});
  assert.equal(reference.provenance,"legacy_baseline_reference");
  assert.equal(reference.questionRevision,null);
  assert.equal(reference.selectedOptionId,null);
  assert.equal(reference.referenceSelectedOptionId,"idb");
  assert.equal(reference.referenceQuestionRevision,1);
  assert.equal(migrated({selected:0,selectedText:"A",isCorrect:true}).provenance,"legacy_unresolved");
  const unknown=migrated({selected:0,selectedText:"B"});
  assert.equal(unknown.provenance,"legacy_baseline_reference");
  const unknownDetail=resolveHistoryDetail(unknown,null,revision);
  assert.equal(unknownDetail.answer_status,"unknown");
  assert.equal(unknownDetail.user_selected,1);
  assert.equal(unknownDetail.has_historical_content,false);
  assert.equal(unknownDetail.has_reference_content,true);
  assert.equal(unknownDetail.historical_correct_index,-1);
  assert.equal(unknownDetail.reference_correct_index,1);
  assert.equal(historyRevisionKey(unknown),'["q1",1]');
  assert.equal(migrated({selected:0,isCorrect:false}).selectedOptionId,null);
  assert.equal(migrated({selected:-1,selectedText:null}).provenance,"explicit_skip");
  assert.equal(migrated({selected:0,selectedText:"A",questionSnapshot:{...legacySnapshot,question:"Câu khác"}}).provenance,"legacy_unresolved");
});

test("migration SQLite giao dịch, lưu archive, giữ deleted records/outcome, idempotent", async t=>{
  const dir=mkdtempSync(join(tmpdir(),"quiz-history-strict-"));
  const db=createClient({url:"file:"+join(dir,"test.db")});
  t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
  await db.batch([
    "CREATE TABLE questions(id TEXT PRIMARY KEY)",
    "CREATE TABLE question_revisions(question_id TEXT,revision INTEGER,content_json TEXT,content_sha256 TEXT,created_at TEXT,correct_option_id TEXT,option_count INTEGER)",
    "CREATE VIEW question_revision_projection AS SELECT * FROM question_revisions",
    "CREATE TABLE question_revision_options(question_id TEXT,revision INTEGER,option_id TEXT)",
    "CREATE TABLE quiz_history(id TEXT PRIMARY KEY,username TEXT,score INTEGER,correctAnswers INTEGER,wrongAnswers INTEGER,list_questions TEXT)",
    "CREATE TABLE user_question_attempts(id TEXT PRIMARY KEY,username TEXT,question_id TEXT,is_correct INTEGER NOT NULL,selected_text TEXT NOT NULL,source_ref TEXT,selected_option_id TEXT,question_revision INTEGER,source_mode TEXT DEFAULT 'quiz')",
  ],"write");
  const json=JSON.stringify(revision);
  await db.execute({sql:"INSERT INTO question_revisions VALUES(?,?,?,?,?,?,?)",args:["q1",1,json,createHash("sha256").update(json).digest("hex"),"2027-01-01","idb",2]});
  await db.execute("INSERT INTO question_revision_options VALUES('q1',1,'ida'),('q1',1,'idb')");
  const list=[{id:"q1",selected:0,selectedText:"B",isCorrect:true,questionSnapshot:legacySnapshot},
    {id:"q1",selected:0,selectedText:"A",isCorrect:false},{id:"deleted",selected:1,selectedText:"gone"},{id:"q1",selected:-1,selectedText:null}];
  await db.execute({sql:"INSERT INTO quiz_history VALUES(?,?,?,?,?,?)",args:["h1","u",4,1,2,JSON.stringify(list)]});
  await db.execute("INSERT INTO user_question_attempts VALUES('history:h1:0:q1','u','q1',1,'B','history:h1',NULL,NULL,'quiz')");
  await db.execute("INSERT INTO user_question_attempts VALUES('history:h1:1:q1','u','q1',0,'A','history:h1',NULL,NULL,'quiz')");
  await db.execute("INSERT INTO user_question_attempts VALUES('history:h1:2:deleted','u','deleted',0,'gone','history:h1',NULL,NULL,'quiz')");
  const dry=await migrateLegacyHistoryAndAttempts(db);
  assert.equal(dry.histories,1); assert.equal(dry.attempts,3);
  assert.equal(dry.resolvedHistory,1);assert.equal(dry.unresolvedHistory,1); assert.equal(dry.referenceHistory,1); assert.equal(dry.referenceAttempts,1);
  assert.equal((await db.execute("PRAGMA table_info(user_question_attempts)")).rows.some(r=>r.name==="selected_text"),true);
  const result=await migrateLegacyHistoryAndAttempts(db,{apply:true});assert.deepEqual(result,dry);
  assert.equal((await db.execute("PRAGMA table_info(user_question_attempts)")).rows.some(r=>r.name==="selected_text"),false);
  const row=(await db.execute("SELECT * FROM quiz_history")).rows[0];
  assert.equal(row.score,4);assert.equal(row.correctAnswers,1);assert.equal(row.wrongAnswers,2);
  const items=JSON.parse(row.list_questions);assert.equal(items.length,4);
  assert.equal(items[2].isCorrect,false);
  assert.equal(items[2].legacyEvidence.selectedText,"gone");
  const revs=await loadHistoryRevisionMap(db,items);
  assert.equal(resolveHistoryDetail(items[0],null,revs.get(historyRevisionKey(items[0]))).user_selected,0);
  assert.equal(resolveHistoryDetail(items[1],null,revs.get(historyRevisionKey(items[1]))).answer_status,"wrong");
  assert.equal(items[1].provenance,"legacy_baseline_reference");
  assert.equal(items[1].referenceSelectedOptionId,"ida");
  assert.equal(resolveHistoryDetail(items[2],null,null).is_deleted,true);
  const attempts=(await db.execute("SELECT * FROM user_question_attempts ORDER BY id")).rows;
  assert.deepEqual(attempts.map(r=>Number(r.is_correct)),[1,0,0]);
  assert.equal(attempts[0].selected_option_id,"idb");assert.equal(attempts[1].selected_option_id,null);
  assert.equal(attempts[1].reference_selected_option_id,"ida");
  assert.equal(attempts[1].reference_question_revision,1);
  assert.equal(attempts[2].question_id,"deleted");
  assert.equal((await db.execute("SELECT COUNT(*) n FROM legacy_history_migration_archive")).rows[0].n,4);
  await assert.rejects(db.execute("INSERT INTO user_question_attempts(id,username,question_id,is_correct,source_ref,source_mode) VALUES('new','u','q1',1,'h','quiz')"),/ATTEMPT_IDENTITY_REQUIRED/);
  await db.execute("INSERT INTO user_question_attempts(id,username,question_id,is_correct,source_ref,source_mode,selected_option_id,question_revision,provenance) VALUES('good','u','q1',1,'h','quiz','idb',1,'exact_revision')");
  await assert.rejects(db.execute("INSERT INTO user_question_attempts(id,username,question_id,is_correct,source_ref,source_mode,selected_option_id,question_revision,provenance) VALUES('bad','u','q1',1,'h','quiz','ida',1,'exact_revision')"),/ATTEMPT_IDENTITY_REQUIRED/);
  await assert.rejects(db.execute({sql:"INSERT INTO quiz_history VALUES(?,?,?,?,?,?)",args:["bad","u",4,1,0,JSON.stringify(list)]}),/HISTORY_IDENTITY_REQUIRED/);
  await db.execute({sql:"INSERT INTO quiz_history VALUES(?,?,?,?,?,?)",args:["good","u",4,1,0,JSON.stringify([items[0]])]});
  assert.equal((await migrateLegacyHistoryAndAttempts(db,{apply:true})).alreadyMigrated,true);
});
