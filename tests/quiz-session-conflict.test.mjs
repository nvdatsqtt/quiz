import test from "node:test";
import assert from "node:assert/strict";
import {createClient} from "@libsql/client";
import {mkdtempSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {createQuizSessionSnapshot,quizSessionStorageKey,reconcileSessionWrite} from "../src/lib/quizSessionStorage.js";
import {compareSessionVersions,strictlyDominatesSession,safeSessionPreference,uniqueInstanceMap} from "../src/lib/quizSessionConflict.js";
import {migrateSessionConflictSchema,resolveSessionConflict,autoAdvanceSessionConflict,checkHistoryGeneration} from "../src/lib/quizSessionConflictServer.js";
import {resolveSessionConflictClient,conflictBackupKey} from "../src/lib/quizSessionConflictClient.js";
import {ensureSessionIdentitySchema} from "../src/lib/quizSessionMigrationServer.js";

const q=(id)=>({id,question:"Câu "+id,options:[{id:id+"A",text:"A"},{id:id+"B",text:"B"}],correct_option_id:id+"A",content_revision:1});
const questions=[q("q1"),q("q2"),q("q3")];
const p=(qId,correct=true)=>({selectedOptionId:qId+(correct?"A":"B"),isCorrect:correct,isAnswered:true,isSkipped:false,timeSpent:4});
function snap(overrides={},time=1000){
 return createQuizSessionSnapshot({username:"fixture",subject:"mmt",studyMode:"practice",practiceMode:"normal",
  sessionId:"s",sessionVersion:0,historyId:"h",questions,currentQuestionIndex:0,
  quizProgress:{0:p("q1")},correctAnswers:1,wrongAnswers:0,totalTimeSpent:4,ratingMap:{0:{quality:4}},...overrides},time);
}
function memoryStorage(){
 const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
}
async function fixture(t,remote){
 const dir=mkdtempSync(join(tmpdir(),"quiz-conflict-fixture-")),db=createClient({url:`file:${join(dir,"db.sqlite")}`});
 t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 await db.execute("CREATE TABLE user_quiz_sessions(session_key TEXT PRIMARY KEY,username TEXT,subject TEXT,session_json TEXT,updated_at TEXT)");
 await db.execute("CREATE TABLE quiz_history(id TEXT PRIMARY KEY,username TEXT,subject TEXT)");
 await db.execute("CREATE TABLE user_question_attempts(id TEXT PRIMARY KEY,username TEXT,subject TEXT,question_id TEXT,is_correct INTEGER,selected_option_id TEXT,question_revision INTEGER,provenance TEXT,source_ref TEXT)");
 await db.execute("CREATE TABLE study_feedback(attempt_id TEXT PRIMARY KEY,quality INTEGER)");
 await db.execute("CREATE TABLE study_receipts(username TEXT,request_id TEXT,PRIMARY KEY(username,request_id))");
 await ensureSessionIdentitySchema(db);await migrateSessionConflictSchema(db);
 const key=quizSessionStorageKey(remote);
 await db.execute({sql:"INSERT INTO user_quiz_sessions VALUES(?,?,?,?,?)",args:[key,remote.username,remote.subject,JSON.stringify(remote),"fixture"]});
 return {db,key};
}
const request=(key,local,remote,choice="local",resolutionId="r1")=>({key,local,remote,choice,resolutionId,username:"fixture",subject:"mmt"});
const row=async(db,key)=>JSON.parse((await db.execute({sql:"SELECT session_json FROM user_quiz_sessions WHERE session_key=?",args:[key]})).rows[0].session_json);
const count=async(db,table)=>Number((await db.execute("SELECT COUNT(*) AS n FROM "+table)).rows[0].n);
test("Diff cùng phiên giữ riêng lượt repeat; chặn ghép khi repeat giống snapshot có nhiều ánh xạ",()=>{
 const repeat={...questions[0],instantRepeat:true};
 const before=snap({questions:[questions[0],repeat,questions[1]],quizProgress:{0:p("q1"),1:p("q1",false)},correctAnswers:1,wrongAnswers:1});
 const after=snap({questions:[questions[0],repeat,repeat,questions[1]],quizProgress:{0:p("q1"),1:p("q1",false),2:p("q1")},correctAnswers:2,wrongAnswers:1},2000);
 assert.equal(uniqueInstanceMap(before,after),null);
 assert.equal(compareSessionVersions(before,after).aligned,false);
 assert.equal(compareSessionVersions(before,after).rows.length,7);
 assert.equal(strictlyDominatesSession(before,after),false);
 const other={...before,sessionId:"other"};
 assert.equal(compareSessionVersions(before,other).aligned,false);
});
test("Strict superset bảo toàn answer, rating, flag, snapshot; timer-only, đổi exam choice và stale generation đều chặn",()=>{
 const before=snap({studyMode:"exam",examTotalDuration:20,examTimeLeft:19,flaggedQuestions:{0:true}});
 const after=snap({studyMode:"exam",examTotalDuration:20,examTimeLeft:18,flaggedQuestions:{0:true},quizProgress:{0:p("q1"),1:p("q2",false)},correctAnswers:1,wrongAnswers:1,totalTimeSpent:8},2000);
 assert.ok(strictlyDominatesSession(before,after));
 assert.equal(safeSessionPreference(after,{...before,sessionVersion:2}),"local");
 assert.equal(strictlyDominatesSession(before,{...after,quizProgress:{0:p("q1",false),1:p("q2")}}),false);
 assert.equal(strictlyDominatesSession(before,{...after,ratingMap:{0:{quality:3}}}),false);
 assert.equal(strictlyDominatesSession(before,{...after,flaggedQuestions:{}}),false);
 assert.equal(strictlyDominatesSession(before,{...before,updatedAt:3000,timePerQuestion:9}),false);
 assert.equal(strictlyDominatesSession(before,{...after,sessionGeneration:"other"}),false);
});
test("Manual conflict fresh generation, archive 2 bản, tombstones; retry không tạo điểm/phiên mới",async t=>{
 const remote=snap({sessionVersion:4,quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1});
 const local=snap({quizProgress:{0:p("q1")}},2000),{db,key}=await fixture(t,remote);
 const input=request(key,local,remote);
 const result=await resolveSessionConflict(db,input);
 assert.equal(result.ok,true);assert.notEqual(result.session.sessionId,"s");assert.equal(result.session.historyId,"h");
 assert.equal(result.session.sessionVersion,1);assert.ok(result.session.sessionGeneration);
 assert.equal((await row(db,key)).quizProgress[0].selectedOptionId,"q1A");
 assert.equal(await count(db,"quiz_session_resolution_archive"),1);assert.equal(await count(db,"quiz_session_tombstones"),1);
 assert.equal(await count(db,"user_question_attempts"),0);assert.equal(await count(db,"quiz_history"),0);
 assert.equal((await checkHistoryGeneration(db,{username:"fixture",subject:"mmt",historyId:"h",sessionId:"s"})).ok,false);
 assert.equal((await checkHistoryGeneration(db,{username:"fixture",subject:"mmt",historyId:"h",sessionId:result.session.sessionId,sessionGeneration:result.session.sessionGeneration})).ok,true);
 assert.equal((await checkHistoryGeneration(db,{username:"fixture",subject:"mmt",historyId:"other",sessionId:"s"})).ok,true);
 const retry=await resolveSessionConflict(db,input);assert.equal(retry.idempotent,true);assert.equal(retry.session.sessionId,result.session.sessionId);
 assert.equal(await count(db,"quiz_session_resolution_archive"),1);
 assert.equal((await resolveSessionConflict(db,{...input,resolutionId:"r2"})).ok,false);
});
test("Committed attempt hoặc quality khác bản chọn, completed history và skip bất nhất: fail closed, không archive/điểm sửa",async t=>{
 const remote=snap({sessionVersion:3,quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1});
 const local=snap({},2000),{db,key}=await fixture(t,remote);
 await db.execute("INSERT INTO user_question_attempts VALUES('history:h:0:q1','fixture','mmt','q1',0,'q1B',1,'exact_revision','history:h')");
 await db.execute("INSERT INTO study_feedback VALUES('history:h:0:q1',4)");
 assert.equal((await resolveSessionConflict(db,request(key,local,remote))).code,"SESSION_RECORDED_DIVERGENCE");
 assert.equal(await count(db,"quiz_session_resolution_archive"),0);
 assert.equal((await row(db,key)).sessionVersion,3);
 await db.execute("INSERT INTO quiz_history VALUES('h','fixture','mmt')");
 assert.equal((await resolveSessionConflict(db,request(key,local,remote,"remote"))).code,"SESSION_ALREADY_COMPLETED");
 assert.equal(await count(db,"user_question_attempts"),1);
});
test("Auto stale watermark strict superset, cùng ID + generation mới; committed data giữ nguyên, không ảnh hưởng mode/subject khác",async t=>{
 const remote=snap({sessionVersion:5});
 const local=snap({quizProgress:{0:p("q1"),1:p("q2",false)},correctAnswers:1,wrongAnswers:1,totalTimeSpent:8},2000);
 const {db,key}=await fixture(t,remote);
 const other=snap({sessionId:"other",historyId:"other",studyMode:"exam",sessionVersion:7});
 const otherKey=quizSessionStorageKey(other);
 await db.execute({sql:"INSERT INTO user_quiz_sessions VALUES(?,?,?,?,?)",args:[otherKey,other.username,other.subject,JSON.stringify(other),"fixture"]});
 await db.execute("INSERT INTO user_question_attempts VALUES('history:h:0:q1','fixture','mmt','q1',1,'q1A',1,'exact_revision','history:h')");
 await db.execute("INSERT INTO study_feedback VALUES('history:h:0:q1',4)");
 const r=await autoAdvanceSessionConflict(db,request(key,local,remote));
 assert.equal(r.ok,true);assert.equal(r.session.sessionId,"s");assert.equal(r.session.sessionVersion,6);assert.ok(r.session.sessionGeneration);
 assert.equal(r.session.quizProgress[1].selectedOptionId,"q2B");assert.equal(await count(db,"quiz_session_tombstones"),0);
 assert.equal(await count(db,"user_question_attempts"),1);assert.equal(await count(db,"quiz_history"),0);
 assert.equal((await row(db,otherKey)).sessionVersion,7);
 assert.equal((await checkHistoryGeneration(db,{username:"fixture",subject:"mmt",historyId:"h",sessionId:"s"})).ok,false);
 assert.equal((await checkHistoryGeneration(db,{username:"fixture",subject:"mmt",historyId:"h",sessionId:"s",sessionGeneration:r.session.sessionGeneration})).ok,true);
 assert.equal((await checkHistoryGeneration(db,{username:"fixture",subject:"mmt",historyId:"other",sessionId:"other"})).ok,true);
 assert.equal(reconcileSessionWrite(r.session,{...local,sessionVersion:6,updatedAt:r.session.updatedAt+1}).status,"conflict");
 assert.equal((await autoAdvanceSessionConflict(db,request(key,local,remote))).idempotent,true);
});
test("Auto không tiến nếu server đổi hoặc có lịch sử hoàn tất/tombstone",async t=>{
 const remote=snap({sessionVersion:4}),local=snap({quizProgress:{0:p("q1"),1:p("q2")},correctAnswers:2},2000);
 const {db,key}=await fixture(t,remote);
 const changed={...remote,updatedAt:remote.updatedAt+1};
 await db.execute({sql:"UPDATE user_quiz_sessions SET session_json=? WHERE session_key=?",args:[JSON.stringify(changed),key]});
 assert.equal((await autoAdvanceSessionConflict(db,request(key,local,remote))).ok,false);
 await db.execute("INSERT INTO quiz_history VALUES('h','fixture','mmt')");
 assert.equal((await autoAdvanceSessionConflict(db,request(key,local,changed))).code,"SESSION_ALREADY_COMPLETED");
 assert.equal(await count(db,"quiz_session_resolution_archive"),0);
});
test("Hai yêu cầu chọn đồng thời chỉ một CAS thành công",async t=>{
 const remote=snap({sessionVersion:3}),local=snap({quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1},2000);
 const {db,key}=await fixture(t,remote);
 const responses=await Promise.allSettled([resolveSessionConflict(db,request(key,local,remote,"local","x1")),resolveSessionConflict(db,request(key,local,remote,"remote","x2"))]);
 assert.equal(responses.filter(x=>x.status==="fulfilled"&&x.value.ok).length,1);
 assert.equal(await count(db,"quiz_session_resolution_archive"),1);
});
test("Client backup trước request, giữ cache nếu CAS local đổi giữa chừng; API retry idempotent",async t=>{
 const remote=snap({sessionVersion:3}),local=snap({quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1},2000);
 const {db,key}=await fixture(t,remote),storage=memoryStorage();
 storage.setItem(key,JSON.stringify(local));
 const result=await resolveSessionConflictClient({storage,key,local,remote,choice:"local",resolutionId:"cli",lock:async(_k,fn)=>fn(),
   request:async(url,opts)=>{assert.equal(url,"/api/quiz-sessions/resolve");assert.ok(storage.getItem(conflictBackupKey(key,"cli")));
     const r=await resolveSessionConflict(db,JSON.parse(opts.body));return {ok:r.ok,status:r.ok?200:409,json:async()=>r};}});
 assert.equal(result.ok,true);assert.equal(JSON.parse(storage.getItem(key)).sessionId,result.session.sessionId);
 assert.ok(storage.getItem(conflictBackupKey(key,"cli")));
 const failed=await resolveSessionConflictClient({storage,key,local,remote,choice:"remote",resolutionId:"stale",lock:async(_k,fn)=>fn(),
   request:async()=>{throw Error("Không được gửi khi local khác")}});assert.equal(failed.ok,false);
});
test("Client giữ lại bản cục bộ vừa thay đổi sau khi server đã commit",async t=>{
 const remote=snap({sessionVersion:3}),local=snap({quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1},2000);
 const {db,key}=await fixture(t,remote),storage=memoryStorage();
 storage.setItem(key,JSON.stringify(local));
 const newest={...local,timePerQuestion:99,updatedAt:3000};
 const r=await resolveSessionConflictClient({storage,key,local,remote,choice:"local",resolutionId:"race",lock:async(_k,fn)=>fn(),
   request:async(_u,opts)=>{const v=await resolveSessionConflict(db,JSON.parse(opts.body));storage.setItem(key,JSON.stringify(newest));
      return {ok:v.ok,status:200,json:async()=>v};}});
 assert.equal(r.ok,false);assert.equal(r.serverResolved,true);assert.deepEqual(JSON.parse(storage.getItem(key)),newest);
 assert.ok(storage.getItem(conflictBackupKey(key,"race")));
});

test("Sau auto, thiết bị generation cũ chỉ được nhận bản server; không tái sinh hoặc xoay generation",async t=>{
 const remote=snap({sessionVersion:5}),local=snap({quizProgress:{0:p("q1"),1:p("q2")},correctAnswers:2,totalTimeSpent:8},2000);
 const {db,key}=await fixture(t,remote);
 const r=await autoAdvanceSessionConflict(db,request(key,local,remote));
 assert.ok(r.ok);
 const wrong=await resolveSessionConflict(db,request(key,local,r.session,"local","old-choice"));
 assert.equal(wrong.code,"SESSION_GENERATION_RETIRED");
 const adopted=await resolveSessionConflict(db,request(key,local,r.session,"remote","adopt"));
 assert.ok(adopted.ok,adopted.error);
 assert.deepEqual(adopted.session,r.session);
 assert.equal(await count(db,"quiz_session_resolution_archive"),2);
 assert.equal(await count(db,"quiz_session_tombstones"),0);
});
test("Exam có nhiều đáp án hơn nhưng kéo dài đồng hồ không tự ưu tiên",()=>{
 const before=snap({studyMode:"exam",examTotalDuration:20,examTimeLeft:19});
 const after=snap({studyMode:"exam",examTotalDuration:20,examTimeLeft:20,quizProgress:{0:p("q1"),1:p("q2")},correctAnswers:2,totalTimeSpent:8},2000);
 assert.equal(strictlyDominatesSession(before,after),false);
});
test("Xóa local không được làm mất tiến trình cùng ID/version vừa thay đổi",async()=>{
 const {removeQuizSession,inspectSessionRestore}=await import("../src/lib/quizSessionStorage.js");
 const local=snap({sessionVersion:5,sessionGeneration:"gen"});
 const newer=snap({sessionVersion:5,sessionGeneration:"gen",timePerQuestion:9},2000);
 const key=quizSessionStorageKey(local),storage=memoryStorage();
 storage.setItem(key,JSON.stringify(newer));
 assert.equal(removeQuizSession(storage,key,"s",5,"gen",local),false);
 assert.deepEqual(JSON.parse(storage.getItem(key)),newer);
 const restored=inspectSessionRestore(local);
 assert.equal(restored.quizProgress[0].questionRevision,1);
});
test("Outbox variant của phiên chặn resolution, payload retired được giữ trong quarantine",async t=>{
 const {queueQuizStats,pendingSessionOutbox,quarantinedQuizOutbox,flushQuizOutbox}=await import("../src/lib/quizOutbox.js");
 const storage=memoryStorage();
 globalThis.localStorage=storage;
 t.after(()=>delete globalThis.localStorage);
 const body={username:"fixture",subject:"mmt",sourceRef:"variant:some:h:0",sessionId:"s",sessionGeneration:"old"};
 assert.equal(await queueQuizStats(body,async()=>({ok:false,status:500,json:async()=>({})})),false);
 assert.equal(pendingSessionOutbox("fixture",["h"]).length,1);
 assert.equal(pendingSessionOutbox("other",["h"]).length,0);
 assert.equal(pendingSessionOutbox("fixture",["unrelated"]).length,0);
 assert.ok(await flushQuizOutbox("fixture",async()=>({ok:false,status:409,json:async()=>({code:"SESSION_GENERATION_RETIRED",error:"retired"})})));
 assert.equal(pendingSessionOutbox("fixture",["h"]).length,0);
 const keys=quarantinedQuizOutbox("fixture");
 assert.equal(keys.length,1);
 assert.equal(JSON.parse(JSON.parse(storage.getItem(keys[0])).body).sourceRef,body.sourceRef);
});

test("UI đối chiếu render fixture: hai bản, lựa chọn khác, yêu cầu chọn và cảnh báo",async()=>{
 const {readFileSync}=await import("node:fs");
 const {createRequire}=await import("node:module");
 const require=createRequire(import.meta.url);
 const React=require("react"),{renderToStaticMarkup}=require("react-dom/server");
 const {transformSync}=require("next/dist/build/swc");
 const conflict=await import("../src/lib/quizSessionConflict.js");
 const client=await import("../src/lib/quizSessionConflictClient.js");
 const outbox=await import("../src/lib/quizOutbox.js");
 const source=readFileSync(new URL("../src/components/quiz/QuizSessionConflictReview.jsx",import.meta.url),"utf8");
 const {code}=transformSync(source,{filename:"QuizSessionConflictReview.jsx",jsc:{parser:{syntax:"ecmascript",jsx:true},transform:{react:{runtime:"automatic"}}},module:{type:"commonjs"}});
 const exports={},mod={exports};
 const aliases={"@/lib/quizSessionConflict":conflict,"@/lib/quizSessionConflictClient":client,"@/lib/quizOutbox":outbox};
 new Function("require","module","exports",code)(name=>aliases[name]??require(name),mod,exports);
 const local=snap(),remote=snap({quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1});
 const key=quizSessionStorageKey(local);
 const markup=renderToStaticMarkup(React.createElement(mod.exports.default,{localEntry:{key,session:local},remoteEntry:{key,session:remote},sessionWriter:{}}));
 for(const label of ["Đối chiếu hai bản tiến trình","Thiết bị này","Máy chủ","Đã chọn: A","Đã chọn: B","Giữ bản thiết bị","Giữ bản máy chủ"])assert.ok(markup.includes(label),label);
 assert.ok(markup.includes('role="dialog"'));
});

test("Auto đã chờ khóa rồi tab mở phiên: không gửi resolution",async()=>{
 const local=snap(),remote=snap({quizProgress:{0:p("q1",false)},correctAnswers:0,wrongAnswers:1});
 const storage=memoryStorage(),key=quizSessionStorageKey(local);storage.setItem(key,JSON.stringify(local));
 let active=false;
 const r=await resolveSessionConflictClient({storage,key,local,remote,choice:"local",resolutionId:"guard",action:"auto",
   shouldProceed:()=>!active,lock:async(_key,fn)=>{active=true;return fn()},request:async()=>{throw Error("Không được gửi")}});
 assert.equal(r.ok,false);assert.ok(r.reason.includes("hoạt động"));assert.deepEqual(JSON.parse(storage.getItem(key)),local);
});

test("Hydration hook không đọc mạng khi tab đang làm phiên được mở thủ công",async()=>{
 const {readFileSync}=await import("node:fs");
 const {createRequire}=await import("node:module");
 const require=createRequire(import.meta.url),{transformSync}=require("next/dist/build/swc");
 const source=readFileSync(new URL("../src/hooks/useQuizSession.js",import.meta.url),"utf8");
 const {code}=transformSync(source,{filename:"useQuizSession.js",jsc:{parser:{syntax:"ecmascript"}},module:{type:"commonjs"}});
 const refs=[],effects=[];let refIndex=0;
 const React={useRef(value){const index=refIndex++;return refs[index]??(refs[index]={current:value})},useState(value){return [value,()=>{}]},useEffect(fn){effects.push(fn)}};
 const exports={},mod={exports};
 new Function("require","module","exports",code)(name=>name==="react"?React:{},mod,exports);
 const props={username:"fixture",subject:"mmt",rawQuestions:[],sessionHydratedRef:{current:true},activeSessionIdRef:{current:"manual"},curriculum:false};
 mod.exports.useQuizSession(props);assert.doesNotThrow(()=>effects.shift()());
 // Bank và giáo trình có dữ liệu sau khi người học đã mở phiên: vẫn không fetch/resolve.
 refIndex=0;props.rawQuestions=questions;props.curriculum=true;
 mod.exports.useQuizSession(props);assert.doesNotThrow(()=>effects.shift()());
});
