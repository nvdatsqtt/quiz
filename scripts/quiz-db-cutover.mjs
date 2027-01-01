import { createClient } from '@libsql/client';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { snapshotDatabase, loadSnapshot, manifest } from './quiz-db-snapshot.mjs';
import { migrateQuestionIdentitySchema, questionContentHash, writeQuestionRevisionsBatch, parseQuestionRevisionRow } from '../src/lib/questionRevisionStore.js';
import { readOptionIdentity } from '../src/lib/questionOptionIds.js';
import { migrateLegacyHistoryAndAttempts } from '../src/lib/historyMigrationServer.js';
import { migrateLegacyQuizSessions } from '../src/lib/quizSessionMigrationServer.js';

const q=n=>'"'+n.replaceAll('"','""')+'"';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const numeric=v=>v && typeof v==='object' && 'int64' in v ? (()=>{const n=Number(v.int64);assert(Number.isSafeInteger(n),'Số nguyên quá lớn, không cho phép migration qua client number');return n;})():v;
const comparable=t=>hash(t.rows.map(r=>JSON.stringify(r.map(numeric))).sort());
const tableMap=s=>new Map(s.tables.map(t=>[t.name,t]));
const rowObjects=t=>t.rows.map(r=>Object.fromEntries(t.columns.map((c,i)=>[c,numeric(r[i])])));
const exactRows=(before,after,ignore=[])=>{
 const a=rowObjects(before).map(r=>JSON.stringify(Object.fromEntries(Object.keys(r).filter(k=>!ignore.includes(k)).sort().map(k=>[k,r[k]])))).sort();
 const b=rowObjects(after).map(r=>JSON.stringify(Object.fromEntries(Object.keys(r).filter(k=>!ignore.includes(k) && before.columns.includes(k)).sort().map(k=>[k,r[k]])))).sort();
 assert.equal(hash(b),hash(a),`Dữ liệu gốc bị thay đổi ở ${before.name}`);
};

/** Tất cả module migration cùng một transaction; commit/rollback chỉ do caller ngoài quyết định. */
function scoped(tx) {
 let failed=false;
 const api={execute:(...a)=>tx.execute(...a),batch:(...a)=>tx.batch(...a),executeMultiple:(...a)=>tx.executeMultiple(...a),commit:async()=>{if(failed)throw new Error('Giao dịch con báo lỗi');},rollback:async()=>{failed=true;},close:()=>{},get failed(){return failed;}};
 api.transaction=async()=>api;
 return api;
}

/** So sánh chính xác snapshot đã sao lưu với dữ liệu dưới khóa ghi trước khi thay schema. */
function checkBaseline(expected,actual){
 assert.equal(hash(expected.schema),hash(actual.schema),'Schema đã thay đổi sau khi backup');
 const a=tableMap(expected),b=tableMap(actual);assert.equal(a.size,b.size,'Danh sách bảng đã đổi');
 for(const [name,t]of a){const n=b.get(name);assert(n,`Thiếu bảng ${name}`);assert.deepEqual(n.columns,t.columns);assert.equal(comparable(n),comparable(t),`Dữ liệu thay đổi sau backup: ${name}`);}
}

/** Soát toàn vẹn và giữ điểm/lịch sử/metadata. Chỉ các bảng migration có quyền khác đúng cột. */
async function verifyMigrated(db,before,patches){
 const after=await snapshotDatabase(db),a=tableMap(before),b=tableMap(after);
 const changed=new Set(['questions','quiz_history','user_question_attempts','user_quiz_sessions','user_custom_quizzes']);
 for(const [name,t]of a){if(!changed.has(name)){assert(b.has(name),`Thiếu bảng ${name}`);assert.equal(comparable(b.get(name)),comparable(t),`Bảng ngoài phạm vi bị sửa: ${name}`);}}
 exactRows(a.get('questions'),b.get('questions'),['question','options','answer','hint_text','images','option_ids','correct_option_id','content_revision']);
 exactRows(a.get('quiz_history'),b.get('quiz_history'),['list_questions']);
 exactRows(a.get('user_question_attempts'),b.get('user_question_attempts'),['selected_text','selected_option_id','question_revision','provenance','legacy_evidence_json']);
 exactRows(a.get('user_quiz_sessions'),b.get('user_quiz_sessions'),['session_json']);
 exactRows(a.get('user_custom_quizzes'),b.get('user_custom_quizzes'),['questions_json']);
 const fields=b.get('questions').columns;for(const forbidden of ['question','options','answer','option_ids','correct_option_id','hint_text','images'])assert(!fields.includes(forbidden),`Cột legacy chưa xóa: ${forbidden}`);
 assert(!b.get('user_question_attempts').columns.includes('selected_text'),'Chưa xóa selected_text khỏi attempt');
 const check=await db.execute('PRAGMA quick_check');assert(check.rows.every(r=>Object.values(r)[0]==='ok'),'quick_check thất bại');
 assert.equal((await db.execute('PRAGMA foreign_key_check')).rows.length,0,'Vi phạm khóa ngoại');
 const current=(await db.execute('SELECT * FROM question_current')).rows;assert.equal(current.length,a.get('questions').rows.length);
 const revs=(await db.execute('SELECT * FROM question_revision_projection')).rows;assert(revs.every(r=>parseQuestionRevisionRow(r)),'Revision/hash không hợp lệ');
 assert(current.every(r=>readOptionIdentity(r)),'Option ID hiện hành không hợp lệ');
 assert.equal(revs.length,a.get('questions').rows.length+patches,'Số revision ngoài dự kiến');
 return {questions:current.length,revisions:revs.length,options:Number((await db.execute('SELECT count(*) n FROM question_options')).rows[0].n),links:b.get('question_theory_links').rows.length,histories:b.get('quiz_history').rows.length,attempts:b.get('user_question_attempts').rows.length,sessions:b.get('user_quiz_sessions').rows.length,unaffectedTables:a.size-changed.size};
}

/** Chỉ áp dụng patch đã duyệt nếu mọi trường old khớp và không có hint chờ duyệt. */
async function buildPatches(db,file) {
 const data=JSON.parse(await readFile(file,'utf8'));
 assert.equal(data.patches.length,280,'Sai số lượng bản sửa đã kiểm định');
 const rows=new Map((await db.execute('SELECT * FROM question_current')).rows.map(r=>[r.id,r]));
 return data.patches.map(p=>{
  const row=rows.get(p.id);assert(row,'Không có câu được chuẩn hóa');
  assert.equal(row.question,p.old_question,'Câu đã thay đổi sau kiểm định'); assert.deepEqual(JSON.parse(row.options),p.old_options,'Phương án đổi sau kiểm định'); assert.equal(row.answer,p.old_answer,'Đáp án đổi sau kiểm định');
  assert(!row.hint_pending_text,'Còn hint chờ duyệt');assert.equal(row.hint_status??null,p.old_hint_status??null,'Trạng thái hint đã thay đổi');
  const identity=readOptionIdentity(row);assert(identity,'Thiếu ID');
  const mapping=p.new_options.map(text=>{const matches=identity.options.flatMap((t,i)=>t===text?[i]:[]);return matches.length===1?identity.optionIds[matches[0]]:null;});
  return {id:p.id,expectedRevision:identity.revision,expectedContentHash:questionContentHash(row),optionIdMapping:mapping,patch:{question:p.new_question,options:p.new_options,answer:p.new_answer,hint_text:typeof p.new_hint_text==='string'?p.new_hint_text:JSON.stringify(p.new_hint_text??p.hint_text??p.hint_v3??p.hint)}};
 });
}

/** Ăn khóa ghi ở DB trong cửa sổ cutover, block cả các deployment/client cũ. */
export async function installCutoverFence(db){
 await db.execute('CREATE TABLE IF NOT EXISTS quiz_cutover_fence(id INTEGER PRIMARY KEY CHECK(id=1),frozen_at TEXT NOT NULL)');
 await db.execute("INSERT INTO quiz_cutover_fence VALUES(1,datetime('now'))");
 const tables=(await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name<>'quiz_cutover_fence'")).rows;
 const ops=[];for(const {name}of tables)for(const verb of ['INSERT','UPDATE','DELETE'])ops.push(`CREATE TRIGGER ${q('cutover_fence_'+name+'_'+verb.toLowerCase())} BEFORE ${verb} ON ${q(name)} BEGIN SELECT RAISE(ABORT,'QUIZ_MIGRATION_MAINTENANCE'); END`);
 for(let i=0;i<ops.length;i+=30)await db.batch(ops.slice(i,i+30));
}
export async function removeCutoverFence(db){
 const marker=(await db.execute("SELECT name FROM sqlite_master WHERE name='quiz_cutover_fence' AND type='table'")).rows;
 assert.equal(marker.length,1,'Không có marker maintenance');
 const triggers=(await db.execute("SELECT name FROM sqlite_master WHERE type='trigger' AND name LIKE 'cutover_fence_%'")).rows;
 assert(triggers.length>0,'Thiếu trigger maintenance');
 await db.batch(triggers.map(({name})=>`DROP TRIGGER ${q(name)}`));await db.execute('DROP TABLE quiz_cutover_fence');
}

/** Khôi phục chỉ khi marker bảo trì còn hiệu lực. Không dùng sau khi người học đã ghi dữ liệu mới. */
export async function restoreFenced(client,backupFile){
 const backup=await loadSnapshot(backupFile);manifest(backup);
 const tx=await client.transaction('write'),db=scoped(tx);
 try {
  const gate=await db.execute("SELECT count(*) AS n FROM quiz_cutover_fence WHERE id=1");
  assert.equal(Number(gate.rows[0].n),1,'Không có marker maintenance, cấm khôi phục ghi đè');
  const objects=(await db.execute("SELECT type,name FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'")).rows;
  assert(objects.some(o=>o.type==='trigger'&&o.name.startsWith('cutover_fence_')),'Thiếu hàng rào maintenance');
  // Khóa transaction toàn vẹn, bỏ trigger trước để không tạo tác động phụ khi restore.
  await db.execute('PRAGMA defer_foreign_keys=ON');
  for(const type of ['trigger','view']){
   const statements=objects.filter(o=>o.type===type).map(o=>`DROP ${type.toUpperCase()} ${q(o.name)}`);
   for(let i=0;i<statements.length;i+=50)await db.batch(statements.slice(i,i+50));
  }
  const tables=objects.filter(o=>o.type==='table').map(o=>o.name);
  // Xóa tất cả bản ghi trong cùng transaction trước khi DROP để tránh vòng khóa ngoại.
  await db.batch(tables.map(n=>`DELETE FROM ${q(n)}`));
  await db.batch(tables.map(n=>`DROP TABLE ${q(n)}`));
  const ddl=backup.schema.filter(x=>x.type==='table').map(x=>x.sql);
  await db.batch(ddl);
  const decode=v=>v&&typeof v==='object'?('int64'in v?BigInt(v.int64):'blob'in v?Buffer.from(v.blob,'base64'):v):v;
  for(const t of backup.tables){
   if(t.name==='sqlite_sequence')await db.execute('DELETE FROM sqlite_sequence');
   const sql=`INSERT INTO ${q(t.name)} (${t.columns.map(q).join(',')}) VALUES (${t.columns.map(()=>'?').join(',')})`;
   for(let i=0;i<t.rows.length;i+=100)await db.batch(t.rows.slice(i,i+100).map(row=>({sql,args:row.map(decode)})));
  }
  for(const type of ['index','view','trigger']){
   const statements=backup.schema.filter(x=>x.type===type).map(x=>x.sql);
   if(statements.length)await db.batch(statements);
  }
  assert.equal((await db.execute('PRAGMA foreign_key_check')).rows.length,0,'Restore vi phạm FK');
  checkBaseline(backup,await snapshotDatabase(db));
  await installCutoverFence(db);
  await tx.commit(); return {restoredTables:backup.tables.length,fence:true};
 }catch(e){try{await tx.rollback();}catch{}throw e;}finally{tx.close();}
}

export async function cutover(client,{backupFile,patchFile,fence=false}){
 const expected=await loadSnapshot(backupFile);manifest(expected);
 const tx=await client.transaction('write'),db=scoped(tx);
 try{
  const before=await snapshotDatabase(db);checkBaseline(expected,before);
  const questions=await migrateQuestionIdentitySchema(db,{apply:true});assert.equal(questions.invalid?.length,0,'Câu legacy không hợp lệ');
  const history=await migrateLegacyHistoryAndAttempts(db,{apply:true});
  const sessions=await migrateLegacyQuizSessions(db,{apply:true});
  const {migrateLegacyCustomQuizzes,installCustomQuizIdentityGuards}=await import('../src/lib/customQuizIdentityMigration.js');
  const customs=await migrateLegacyCustomQuizzes(db,{apply:true});
  await installCustomQuizIdentityGuards(db);
  const changes=await buildPatches(db,patchFile);
  const batch=await writeQuestionRevisionsBatch(db,changes,{transaction:db}); assert.equal(batch.updated.length,changes.length,'Patch chưa đủ');
  const verified=await verifyMigrated(db,before,changes.length);
  if(fence)await installCutoverFence(db);
  assert(!db.failed,'Giao dịch con đã báo rollback'); await tx.commit();
  // Không xuất khóa phiên, tên người học hoặc nội dung bản ghi.
  const {details:ignored,...sessionSummary}=sessions;
  return {questions:{total:questions.total,migrated:questions.migrated},history,sessions:sessionSummary,customs,patches:batch.updated.length,verified,fence};
 }catch(e){try{await tx.rollback();}catch{}throw e;}finally{tx.close();}
}

async function main(){
 const [mode,backupFile,patchFile]=process.argv.slice(2),local=process.env.QUIZ_LOCAL_CUTOVER_DB;
 if(mode==='local'&&!local)throw new Error('Thiếu QUIZ_LOCAL_CUTOVER_DB');
 if(mode==='production'&&process.env.QUIZ_CUTOVER_AUTHORIZATION!=='OWNER_MAINTENANCE_CONFIRMED')throw new Error('Chưa xác nhận cửa sổ maintenance');
 if(!['local','production','unfreeze-local','unfreeze-production','restore-local','restore-production'].includes(mode))throw new Error('Chế độ không được phép');
 const production=mode.includes('production');
 if(production&&process.env.QUIZ_CUTOVER_AUTHORIZATION!=='OWNER_MAINTENANCE_CONFIRMED')throw new Error('Chưa xác nhận maintenance');
 const url=production?process.env.TURSO_DATABASE_URL:pathToFileURL(path.resolve(local)).href;
 assert(url,'Thiếu URL DB'); if(production)assert(url.startsWith('libsql://')||url.startsWith('https://'),'Không phải remote Turso');
 const client=createClient({url,authToken:production?process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN:undefined});
 try{
  if(mode.startsWith('restore')){assert(backupFile,'Thiếu backup');console.log(JSON.stringify(await restoreFenced(client,backupFile)));}
  else if(mode.startsWith('unfreeze')){const tx=await client.transaction('write');try{await removeCutoverFence(tx);await tx.commit();}finally{tx.close();}console.log('Đã gỡ maintenance.');}
  else{assert(backupFile&&patchFile,'Thiếu backup/patch'); console.log(JSON.stringify(await cutover(client,{backupFile,patchFile,fence:true}),null,2));}
 }finally{client.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error('CUTOVER_FAILED',String(e.code??''),e.message?.replace(/(?:libsql|https?):\/\/[^\s]+/g,'[database]'));process.exitCode=1;});
