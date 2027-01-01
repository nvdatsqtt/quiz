import test from "node:test";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import { readOptionIdentity, shuffleQuestionOptions, isOptionCorrect, makeQuestionSnapshot } from "../src/lib/questionOptionIds.js";
import { ensureQuestionIdentitySchema, migrateQuestionIdentitySchema, backfillQuestionIdentities, createQuestionWithIdentity, writeQuestionRevision, writeQuestionRevisionsBatch, readQuestionRevision, deleteQuestionsWithRevisions, parseQuestionRevisionRow, questionContentHash } from "../src/lib/questionRevisionStore.js";

const base = { id: "q1", subject_id: "mmt", question: "Câu hỏi?", options: ["A", "B", "C"], answer: "B" };
const hint = (question, options) => JSON.stringify({ question_highlight: question, options: options.map(text => ({text, hint:`Giải thích ${text}`})) });
async function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "quiz-revision-test-"));
  const db = createClient({url:`file:${join(dir,"test.db")}`});
  t.after(() => { db.close(); rmSync(dir,{recursive:true,force:true}); });
  await db.execute(`CREATE TABLE questions(id TEXT PRIMARY KEY, subject_id TEXT NOT NULL, question TEXT NOT NULL, options TEXT NOT NULL, answer TEXT NOT NULL, hint_text TEXT, hint_pending_text TEXT, hint_status TEXT, hint_updated_by TEXT, images TEXT DEFAULT '[]', theory_refs TEXT DEFAULT '[]', chapter TEXT, topic TEXT, difficulty TEXT, source_tier TEXT, q_type TEXT, external_key TEXT, question_role TEXT, parent_question_id TEXT, concept_tag TEXT)`);
  await db.execute(`CREATE TABLE user_question_attempts(id TEXT PRIMARY KEY, selected_text TEXT, is_correct INTEGER)`);
  return db;
}
async function seed(db,row=base) {
  await db.execute({sql:"INSERT INTO questions(id,subject_id,question,options,answer,hint_text) VALUES(?,?,?,?,?,?)",args:[row.id,row.subject_id,row.question,JSON.stringify(row.options),row.answer,row.hint_text??null]});
}
async function getRow(db,id="q1") {return (await db.execute({sql:"SELECT * FROM question_current WHERE id=?",args:[id]})).rows[0];}

test("helper: ID đi cùng text khi shuffle, chấm theo ID và giữ snapshot thứ tự thực tế",()=>{
  const q={...base,option_ids:["a","b","c"],correct_option_id:"b",content_revision:1};
  const shuffled=shuffleQuestionOptions(q,items=>[...items].reverse());
  assert.deepEqual(shuffled.options,["C","B","A"]);
  assert.deepEqual(shuffled.option_ids,["c","b","a"]);
  assert.equal(isOptionCorrect(shuffled,"b"),true);
  assert.equal(isOptionCorrect({...shuffled,answer:"A"},"b"),true);
  assert.equal(isOptionCorrect(shuffled,"a"),false);
  assert.equal(isOptionCorrect(base,"B"),false);
  assert.equal(isOptionCorrect({...base,identity_status:"invalid"},"B"),false);
  assert.deepEqual(makeQuestionSnapshot(shuffled).option_ids,["c","b","a"]);
  assert.equal(readOptionIdentity({...q,option_ids:["a","a","c"]}),null);
  assert.equal(readOptionIdentity({...q,answer:"không có"}).correctOptionId,"b");
  const malformed={...q,options:[{id:"a",text:"A"},{text:"B"}],option_ids:undefined};
  assert.equal(shuffleQuestionOptions(malformed,items=>items).identity_status,"invalid");
  assert.deepEqual(shuffleQuestionOptions(base,items=>items).options,[]);
  assert.equal(readOptionIdentity(shuffleQuestionOptions(malformed,items=>items)),null);
});

test("legacy migration atomic: invalid rows block, normalized options and repeat",async t=>{
  const db=await fixture(t);await seed(db);
  await seed(db,{...base,id:"bad",options:["A","A","C"],answer:"A"});
  const dry=await migrateQuestionIdentitySchema(db);assert.equal(dry.eligible,1);assert.equal(dry.invalid.length,1);
  await assert.rejects(migrateQuestionIdentitySchema(db,{apply:true}),{code:"QUESTION_IDENTITY_INVALID"});
  assert.equal((await db.execute("PRAGMA table_info(questions)")).rows.some(r=>r.name==="options"),true);
  await db.execute("DELETE FROM questions WHERE id='bad'");
  await db.execute("UPDATE questions SET question='Câu hỏi mới?' WHERE id='q1'");
  const done=await migrateQuestionIdentitySchema(db,{apply:true});assert.equal(done.migrated,1);
  await ensureQuestionIdentitySchema(db);await ensureQuestionIdentitySchema(db);
  const row=await getRow(db);const identity=readOptionIdentity(row);
  assert.equal(identity.revision,1);assert.equal(identity.optionIds.length,3);assert.equal(row.answer,"B");
  const revision=await readQuestionRevision(db,"q1",1);assert.equal(revision.question,"Câu hỏi mới?");
  assert.equal(revision.correct_option_id,identity.correctOptionId);
  const second=await migrateQuestionIdentitySchema(db,{apply:true});assert.equal(second.migrated,0);assert.equal(second.alreadyMigrated,1);
  assert.deepEqual(readOptionIdentity(await getRow(db)),identity);
  assert.equal((await db.execute("PRAGMA table_info(questions)")).rows.some(r=>["options","answer","option_ids"].includes(r.name)),false);
});

test("writer giữ ID cho reorder, đổi nghĩa cấp ID mới, key cũ/revision bất biến; CAS conflict và retry",async t=>{
  const db=await fixture(t);await migrateQuestionIdentitySchema(db,{apply:true});
  const first=await createQuestionWithIdentity(db,{...base,hint_text:hint(base.question,base.options)});
  const ids=readOptionIdentity(first).optionIds;
  const reordered=await writeQuestionRevision(db,{id:"q1",expectedRevision:1,patch:{options:["C","A","B"],answer:"B",hint_text:hint(base.question,["C","A","B"])}});
  assert.deepEqual(readOptionIdentity(reordered).optionIds,[ids[2],ids[0],ids[1]]);
  const changed=await writeQuestionRevision(db,{id:"q1",expectedRevision:2,patch:{options:["C","A mới","B"],answer:"C",hint_text:hint(base.question,["C","A mới","B"])}});
  assert.notEqual(readOptionIdentity(changed).optionIds[1],ids[0]);
  assert.equal(readOptionIdentity(changed).correctOptionId,ids[2]);
  const old=await readQuestionRevision(db,"q1",1);assert.equal(old.answer,"B");assert.deepEqual(old.options,base.options);
  await assert.rejects(writeQuestionRevision(db,{id:"q1",expectedRevision:2,patch:{question:"Khác"}}),{code:"QUESTION_REVISION_CONFLICT"});
  const retry=await writeQuestionRevision(db,{id:"q1",expectedRevision:2,patch:{options:["C","A mới","B"],answer:"C",hint_text:hint(base.question,["C","A mới","B"])}});
  assert.equal(retry.content_revision,3);
  await assert.rejects(writeQuestionRevision(db,{id:"q1",expectedRevision:3,expectedContentHash:"x",patch:{topic:"Khác"}}),{code:"QUESTION_REVISION_CONFLICT"});
  assert.equal(questionContentHash(changed),questionContentHash(retry));
  const explicit=await writeQuestionRevision(db,{id:"q1",expectedRevision:3,optionIdMapping:readOptionIdentity(changed).optionIds,patch:{options:["C","A diễn đạt","B"],hint_text:hint(base.question,["C","A diễn đạt","B"])}});
  assert.deepEqual(readOptionIdentity(explicit).optionIds,readOptionIdentity(changed).optionIds);
  const suppliedMapping=[ids[2],null,ids[1]];
  const freshPatch={options:["C","Nhiễu khác","B"],hint_text:hint(base.question,["C","Nhiễu khác","B"])};
  const fresh=await writeQuestionRevision(db,{id:"q1",expectedRevision:4,optionIdMapping:suppliedMapping,patch:freshPatch});
  const freshRetry=await writeQuestionRevision(db,{id:"q1",expectedRevision:4,optionIdMapping:suppliedMapping,patch:freshPatch});
  assert.equal(freshRetry.content_revision,5);
  assert.deepEqual(readOptionIdentity(freshRetry).optionIds,readOptionIdentity(fresh).optionIds);

});

test("trigger chặn UPDATE nội dung trực tiếp và sửa/xóa revision; metadata-only vẫn hợp lệ",async t=>{
  const db=await fixture(t);await migrateQuestionIdentitySchema(db,{apply:true});await createQuestionWithIdentity(db,base);
  await assert.rejects(db.execute("UPDATE questions SET options='[\"A\",\"B\",\"D\"]' WHERE id='q1'"),/no such column|QUESTION_IDENTITY_REVISION_REQUIRED/);
  await assert.rejects(db.execute("UPDATE questions SET content_revision=2 WHERE id='q1'"),/QUESTION_IDENTITY_REVISION_REQUIRED/);
  await assert.rejects(db.execute("UPDATE questions SET id='q2' WHERE id='q1'"),/QUESTION_IDENTITY_REVISION_REQUIRED/);
  await assert.rejects(db.execute("UPDATE questions SET content_revision=NULL WHERE id='q1'"),/QUESTION_IDENTITY_REVISION_REQUIRED/);
  await assert.rejects(db.execute("DELETE FROM question_revisions WHERE question_id='q1'"),/QUESTION_REVISION_IMMUTABLE/);
  await assert.rejects(db.execute("UPDATE question_revisions SET content_sha256='other' WHERE question_id='q1'"),/QUESTION_REVISION_IMMUTABLE/);
  await assert.rejects(db.execute({sql:"INSERT OR REPLACE INTO questions(id,subject_id,content_revision) VALUES(?,?,?)",args:["q1","mmt",1]}),/QUESTION_IDENTITY_REVISION_REQUIRED/);
  await db.execute("UPDATE questions SET topic='Phân loại mới' WHERE id='q1'");
  assert.equal((await getRow(db)).content_revision,1);
  await writeQuestionRevision(db,{id:"q1",expectedRevision:1,patch:{options:["A","B","D"]}});
  assert.equal((await getRow(db)).content_revision,2);
});

test("hint pending và hint v3 stale được chặn; phê duyệt đúng pending mới sinh revision; transaction rollback",async t=>{
  const db=await fixture(t);await migrateQuestionIdentitySchema(db,{apply:true});
  await createQuestionWithIdentity(db,{...base,hint_text:hint(base.question,base.options)});
  await assert.rejects(writeQuestionRevision(db,{id:"q1",expectedRevision:1,patch:{options:["A","B","D"]}}),{code:"QUESTION_IDENTITY_INVALID"});
  const pending=hint(base.question,base.options);
  await writeQuestionRevision(db,{id:"q1",expectedRevision:1,patch:{hint_pending_text:pending,hint_status:"pending"}});
  await assert.rejects(writeQuestionRevision(db,{id:"q1",expectedRevision:1,patch:{question:"Khác"}}),{code:"QUESTION_HINT_PENDING"});
  await assert.rejects(writeQuestionRevision(db,{id:"q1",expectedRevision:1,expectedPendingHintText:"sai",allowPendingHintResolution:true,patch:{hint_pending_text:null,hint_status:"approved"}}),{code:"QUESTION_REVISION_CONFLICT"});
  assert.equal((await db.execute("SELECT count(*) n FROM question_revisions")).rows[0].n,1);
  await writeQuestionRevision(db,{id:"q1",expectedRevision:1,expectedPendingHintText:pending,allowPendingHintResolution:true,patch:{hint_pending_text:null,hint_status:"approved"}});
  assert.equal((await getRow(db)).hint_status,"approved");
});

test("xóa batch atomic, baseline legacy còn truy lại được kể cả sau xóa",async t=>{
  const db=await fixture(t);await seed(db);await seed(db,{...base,id:"q2"});await migrateQuestionIdentitySchema(db,{apply:true});
  await assert.rejects(deleteQuestionsWithRevisions(db,{ids:["q1","q2"],expectedContentHashes:{q1:questionContentHash(await getRow(db)),q2:"hash sai"}}),{code:"QUESTION_REVISION_CONFLICT"});
  await assert.rejects(deleteQuestionsWithRevisions(db,{ids:["q1","missing"]}),{code:"QUESTION_NOT_FOUND"});
  assert.equal((await db.execute("SELECT count(*) n FROM questions")).rows[0].n,2);
  assert.equal((await db.execute("SELECT count(*) n FROM question_revisions")).rows[0].n,2);
  const result=await deleteQuestionsWithRevisions(db,{ids:["q1","q2","q1"]});assert.deepEqual(result.deletedIds,["q1","q2"]);
  assert.equal((await readQuestionRevision(db,"q1",1)).answer,"B");
  const row=(await db.execute("SELECT * FROM question_revision_projection WHERE question_id='q1'")).rows[0];
  assert.equal(parseQuestionRevisionRow({...row,content_sha256:"bad"}),null);
  await assert.rejects(db.execute("INSERT INTO questions(id,subject_id,content_revision) VALUES('q1','mmt',1)"),/QUESTION_IDENTITY_REVISION_REQUIRED/);
  await assert.rejects(createQuestionWithIdentity(db,base),{code:"QUESTION_REVISION_CONFLICT"});
});


test("Hint v3 tô đậm trong code không phá mapping, phân biệt dấu phép so sánh",async t=>{
  const db=await fixture(t);await migrateQuestionIdentitySchema(db,{apply:true});
  const row={...base,question:"<code>URL</code> đúng?",options:["<code>URL</code>","$a \lt b$","$a \gt b$"],answer:"<code>URL</code>"};
  const h=JSON.stringify({question_highlight:"<code><strong>URL</strong></code> đúng?",options:row.options.map((text,i)=>({text:i===0?"<code><strong>URL</strong></code>":text,hint:"Giải thích phương án"}))});
  await createQuestionWithIdentity(db,{...row,hint_text:h});
  assert.equal((await readQuestionRevision(db,"q1",1)).answer,"<code>URL</code>");
});

test("transitional migration retains archived revisions, IDs, link FK; rejects stale normalized writes",async t=>{
  const db=await fixture(t);
  await db.execute("CREATE TABLE links(question_id TEXT REFERENCES questions(id) ON DELETE CASCADE)");
  await seed(db);
  await db.execute("INSERT INTO links VALUES('q1')");
  await db.execute("ALTER TABLE questions ADD COLUMN option_ids TEXT");
  await db.execute("ALTER TABLE questions ADD COLUMN correct_option_id TEXT");
  await db.execute("ALTER TABLE questions ADD COLUMN content_revision INTEGER");
  await db.execute("CREATE TABLE question_revisions(question_id TEXT,revision INTEGER,content_json TEXT,content_sha256 TEXT,created_at TEXT,PRIMARY KEY(question_id,revision))");
  await db.execute(`UPDATE questions SET option_ids='["a","b","c"]',correct_option_id='b',content_revision=1`);
  for(const id of ["q1","deleted"]){
    const snapshot=makeQuestionSnapshot({...base,id,option_ids:id==="q1"?["a","b","c"]:["d","e","f"],correct_option_id:id==="q1"?"b":"e",content_revision:1});
    const json=JSON.stringify(snapshot);
    await db.execute({sql:"INSERT INTO question_revisions VALUES(?,?,?,?,?)",args:[id,1,json,createHash("sha256").update(json).digest("hex"),"2027-01-01"]});
  }
  await db.execute("CREATE TABLE question_identity_tombstones(question_id TEXT PRIMARY KEY,deleted_at TEXT)");
  await db.execute("INSERT INTO question_identity_tombstones VALUES('deleted','2027-01-01')");
  await migrateQuestionIdentitySchema(db,{apply:true});
  assert.equal((await db.execute("SELECT COUNT(*) AS n FROM links")).rows[0].n,1);
  assert.deepEqual(readOptionIdentity(await getRow(db)).optionIds,["a","b","c"]);
  assert.equal((await readQuestionRevision(db,"deleted",1)).correct_option_id,"e");
  await assert.rejects(db.execute("UPDATE question_revision_options SET text='X' WHERE option_id='a'"),/QUESTION_REVISION_IMMUTABLE/);
  await assert.rejects(db.execute("INSERT OR REPLACE INTO question_revision_options VALUES('q1',1,'a','X',0)"),/QUESTION_REVISION_IMMUTABLE/);
  await assert.rejects(createQuestionWithIdentity(db,{...base,id:"deleted"}),{code:"QUESTION_REVISION_CONFLICT"});
});

test("batch curated patch atomic CAS, giữ ID cũ và archive",async t=>{
  const db=await fixture(t);await seed(db);await seed(db,{...base,id:"q2"});await migrateQuestionIdentitySchema(db,{apply:true});
  const row=await getRow(db);const before2=await getRow(db,"q2");const ids=readOptionIdentity(row).optionIds;
  const changes=[{id:"q1",expectedRevision:1,expectedContentHash:questionContentHash(row),patch:{options:["A","B","D"]}},
    {id:"q2",expectedRevision:1,expectedContentHash:"bad",patch:{question:"Khác?"}}];
  await assert.rejects(writeQuestionRevisionsBatch(db,changes),{code:"QUESTION_REVISION_CONFLICT"});
  assert.equal((await getRow(db)).content_revision,1);
  changes[1].expectedContentHash=questionContentHash(before2);
  const result=await writeQuestionRevisionsBatch(db,changes);assert.deepEqual(result.updated,["q1","q2"]);
  assert.equal((await getRow(db,"q2")).question,"Khác?");
  assert.deepEqual(readOptionIdentity(await getRow(db)).optionIds.slice(0,2),ids.slice(0,2));
  assert.deepEqual((await readQuestionRevision(db,"q1",1)).options,base.options);
});
