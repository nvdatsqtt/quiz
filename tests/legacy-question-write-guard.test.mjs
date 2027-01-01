import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import { hasQuestionRevisionSchema, guardLegacyQuestionWrites } from "../scripts/guard-legacy-question-writes.mjs";
import legacyImport from "../scripts/import-questions.js";
import { ensureQuestionIdentitySchema, backfillQuestionIdentities, readQuestionRevision } from "../src/lib/questionRevisionStore.js";
import { readOptionIdentity } from "../src/lib/questionOptionIds.js";

async function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),"quiz-import-local-"));
  const db=createClient({url:`file:${join(dir,"bank.db")}`});
  t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
  return {db, backupDir:join(dir,"backups")};
}
const item={question:"Q",options:["a","b","c"],answer:"b",external_key:"key-1"};
const subjects=(questions=[item])=>[{name:"Mạng",questions}];
async function all(db,table) {return (await db.execute(`SELECT * FROM ${table} ORDER BY 1`)).rows;}

test("guard chỉ đọc; schema legacy cho phép, migrated chặn cả khi chưa backfill, stage không ghi",async t=>{
  const {db}=await fixture(t);
  assert.equal(await hasQuestionRevisionSchema(db),false);
  await guardLegacyQuestionWrites(db,{scriptName:"legacy"});
  await db.execute("CREATE TABLE question_revisions (question_id TEXT)");
  assert.equal(await hasQuestionRevisionSchema(db),true);
  await assert.rejects(guardLegacyQuestionWrites(db,{scriptName:"legacy"}),{code:"LEGACY_QUESTION_WRITE_BLOCKED"});
  await guardLegacyQuestionWrites(db,{readOnly:true});
  assert.equal((await all(db,"question_revisions")).length,0);
});

test("import dry-run legacy blank không tạo bảng; apply backup trước schema, không skip backup",async t=>{
  const {db,backupDir}=await fixture(t);
  const dry=await legacyImport.importSubjects(db,subjects(),{dryRun:true},backupDir);
  assert.equal(dry.subjects[0].insertedCount,1);
  assert.equal((await db.execute("SELECT name FROM sqlite_master WHERE type='table'")).rows.length,0);
  await assert.rejects(legacyImport.importSubjects(db,subjects(),{skipBackup:true},backupDir),/skip-backup/);
  const first=await legacyImport.importSubjects(db,subjects(),{},backupDir);
  const backup=JSON.parse(readFileSync(first.backupPath,"utf8"));
  assert.equal(backup.questions.length,0);
  assert.equal((await all(db,"questions")).length,1);
  assert.equal(await hasQuestionRevisionSchema(db),false);
});

test("import trên schema active dùng revision writer và CAS; backup chứa revision, tombstone; reimport no-op, dry-run không ghi, prune bị khóa",async t=>{
  const {db,backupDir}=await fixture(t);
  await legacyImport.importSubjects(db,subjects(),{},backupDir);
  await db.execute("CREATE TABLE user_question_attempts(id TEXT PRIMARY KEY)");
  await ensureQuestionIdentitySchema(db);
  const baseline=await backfillQuestionIdentities(db,{dryRun:false});
  assert.equal(baseline.migrated,1);
  const before=(await all(db,"questions"))[0];
  const ids=readOptionIdentity(before).optionIds;
  const draft={...item,options:["c","b","d"],answer:"b"};
  const dry=await legacyImport.importSubjects(db,subjects([draft]),{dryRun:true,prune:true},backupDir);
  assert.equal(dry.backupPath,null);
  assert.deepEqual(readOptionIdentity((await all(db,"questions"))[0]).optionIds,ids);
  await assert.rejects(legacyImport.importSubjects(db,subjects([draft]),{prune:true},backupDir),/Prune bị khóa/);
  await assert.rejects(legacyImport.importSubjects(db,subjects([draft]),{skipBackup:true},backupDir),/skip-backup/);
  const done=await legacyImport.importSubjects(db,subjects([draft,{...item,question:"Q2",external_key:"key-2"}]),{},backupDir);
  const backup=JSON.parse(readFileSync(done.backupPath,"utf8"));
  assert.equal(backup.question_revisions.length,1);
  assert.deepEqual(backup.question_identity_tombstones,[]);
  assert.ok(readdirSync(backupDir).some(name=>name.endsWith(".sha256")));
  const updated=(await all(db,"questions")).find(q=>q.id===before.id);
  assert.equal(updated.content_revision,2);
  assert.equal(readOptionIdentity(updated).optionIds[0],ids[2]);
  assert.equal(readOptionIdentity(updated).optionIds[1],ids[1]);
  assert.equal((await readQuestionRevision(db,before.id,1)).answer,"b");
  const again=await legacyImport.importSubjects(db,subjects([draft,{...item,question:"Q2",external_key:"key-2"}]),{},backupDir);
  assert.equal(again.subjects[0].insertedCount,0);
  assert.equal((await all(db,"question_revisions")).length,3);
});
