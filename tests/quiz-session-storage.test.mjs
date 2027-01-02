import test from "node:test";
import assert from "node:assert/strict";
import {createClient} from "@libsql/client";
import {createHash} from "node:crypto";
import {makeQuestionSnapshot} from "../src/lib/questionOptionIds.js";
import {createQuizSessionSnapshot,inspectSessionRestore,listQuizSessions,mergeRetainedQuizSessions,
  reconcileSessionWrite,removeQuizSession,parseQuizSession,quizSessionStorageKey,restoreSessionQuestions,
  saveQuizSession} from "../src/lib/quizSessionStorage.js";
import {migrateLegacyQuizSession} from "../src/lib/legacyQuizSessionMigration.js";
import {ensureSessionIdentitySchema,migrateLegacyQuizSessions} from "../src/lib/quizSessionMigrationServer.js";

const ids=["e4e627cd-fd52-4513-a697-eb67e5d85c6b","b756ed3f-cefa-4a1e-a66f-ec355d7891aa",
  "50d7963f-a87a-4c65-8708-a73b0d937675","daa12503-ec4d-4642-abb9-2fa03a17162c"];
const questions=[
  {id:"q1",question:"Một?",options:[{id:ids[0],text:"B"},{id:ids[1],text:"A"}],correct_option_id:ids[1],content_revision:1,hint_text:"Gợi ý cũ",images:["old-image"]},
  {id:"q2",question:"Hai?",options:[{id:ids[2],text:"D"},{id:ids[3],text:"C"}],correct_option_id:ids[3],content_revision:1},
];
function snapshot(overrides={}){
  return createQuizSessionSnapshot({sessionId:"s1",sessionVersion:0,username:"dat",subject:"mmt",studyMode:"exam",
    practiceMode:"wrong",selectedQuestionCount:2,selectedChapters:["Chương 1"],sourceFilter:"core",
    qTypeFilter:"calculation",autoNextEnabled:false,questions,currentQuestionIndex:1,selectedOptionId:ids[2],
    quizProgress:{0:{selectedOptionId:ids[1],isAnswered:true,isCorrect:true,timeSpent:4},
      1:{selectedOptionId:ids[2],isAnswered:true,isCorrect:false,timeSpent:7}},
    flaggedQuestions:{1:true,8:true},points:4,correctAnswers:1,wrongAnswers:1,totalTimeSpent:11,examTotalDuration:180,examTimeLeft:120,
    ...overrides},1_000_000);
}
function legacySnapshot(){
  const saved=snapshot();
  const {questionSnapshots,questionRevisions,optionIdOrders,selectedOptionId,sessionVersion,...legacy}=saved;
  return {...legacy,version:1,optionOrders:questionSnapshots.map(q=>q.options.map(x=>x.text)),selectedOption:"D",
    quizProgress:{0:{selectedOption:"A",isAnswered:true,isCorrect:true,timeSpent:4},1:{selectedOption:"D",isAnswered:true,isCorrect:false,timeSpent:7}}};
}
function memoryStorage(){
 const values=new Map();
 return {get length(){return values.size},key:i=>[...values.keys()][i]??null,getItem:k=>values.get(k)??null,
 setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
test("snapshot v2 dùng ID và cặp nội dung, giữ bộ lọc/thời hạn",()=>{
  const saved=snapshot();
  assert.equal(saved.version,2);
  assert.deepEqual(saved.questionKeys,["id:q1","id:q2"]);
  assert.deepEqual(saved.optionIdOrders,[ids.slice(0,2),ids.slice(2)]);
  assert.equal(saved.questionSnapshots[0].answer,undefined);
  assert.equal(saved.questionSnapshots[0].option_ids,undefined);
  assert.equal(saved.optionOrders,undefined);
  assert.equal(saved.selectedOption,undefined);
  assert.equal(saved.quizProgress[0].selectedOption,undefined);
  assert.deepEqual(saved.flaggedQuestions,{1:true});
  assert.equal(saved.examEndsAt,1120000);
  assert.equal(saved.sourceFilter,"core");
});
test("khôi phục offline snapshot cũ dù ngân hàng đã sửa, không đổi nội dung",()=>{
 const original=structuredClone(questions);
 const saved=snapshot({questions:original});
 original[0].options[0].text="Đã sửa";
 original[0].images[0]="new";
 const restored=restoreSessionQuestions(saved,original);
 assert.deepEqual(restored[0].options,questions[0].options);
 assert.deepEqual(restored[0].images,["old-image"]);
 assert.equal(restored[0].hint_text,"Gợi ý cũ");
 assert.equal(inspectSessionRestore(saved,[]).status,"ready");
});
test("snapshot hoặc lựa chọn sai ID/revision bị giữ unresolved",()=>{
 for(const alter of [
   x=>x.optionIdOrders[0].reverse(),x=>x.questionRevisions[0]=7,
   x=>x.questionSnapshots[0].id="different",
   x=>x.quizProgress[0].selectedOptionId=ids[0],
   x=>x.questionSnapshots[1].options[0].id="alien",
   x=>x.selectedOptionId="alien",
 ]){
   const saved=snapshot();alter(saved);
   assert.equal(inspectSessionRestore(saved,questions).status,"unresolved");
   assert.ok(parseQuizSession(JSON.stringify(saved)));
 }
});
test("legacy không runtime fallback; chỉ migration exact nguồn gốc",()=>{
 const old=legacySnapshot();
 assert.equal(inspectSessionRestore(old,questions).status,"unresolved");
 const result=migrateLegacyQuizSession(old,questions);
 assert.equal(result.status,"migrated");
 assert.equal(result.session.quizProgress[0].selectedOptionId,ids[1]);
 assert.equal(inspectSessionRestore(result.session).status,"ready");
 assert.equal(migrateLegacyQuizSession(old,[{...questions[0],content_revision:2},questions[1]]).status,"unresolved");
 assert.equal(migrateLegacyQuizSession({...old,optionOrders:[["B","X"],["D","C"]]},questions).status,"unresolved");
 assert.equal(migrateLegacyQuizSession({...old,quizProgress:{0:{selectedOption:"A",isCorrect:false,isAnswered:true}}},questions).status,"unresolved");
});
test("phiên legacy không ID không tạo snapshot mới",()=>{
 assert.equal(snapshot({questions:questions.map(q=>({...q,correct_option_id:null}))}),null);
 assert.equal(parseQuizSession("not-json"),null);
 assert.equal(parseQuizSession(JSON.stringify({...snapshot(),version:99})),null);
});
test("cache giữ legacy và version tương lai, không ghi đè",()=>{
 const storage=memoryStorage();
 const key=quizSessionStorageKey({username:"dat",subject:"mmt",studyMode:"exam",practiceMode:"wrong"});
 storage.setItem(key,JSON.stringify(legacySnapshot()));
 storage.setItem(key+":future",JSON.stringify({...snapshot(),version:9}));
 assert.equal(listQuizSessions(storage,{username:"dat",subject:"mmt"}).length,1);
 assert.equal(saveQuizSession(storage,key,snapshot()),false);
 const remote={...snapshot(),sessionId:"s2"};
 const entries=mergeRetainedQuizSessions(listQuizSessions(storage,{username:"dat",subject:"mmt"}),[{key,session:remote}],[]);
 assert.equal(entries.length,2);
 assert.ok(entries.every(e=>e.restoreStatus==="unresolved"&&e.conflict));
 assert.ok(storage.getItem(key+":future"));
});
test("CAS từ chối revision thấp, timestamp thấp, phiên khác; retry idempotent",()=>{
 const first=snapshot();
 const next={...first,sessionVersion:1,updatedAt:first.updatedAt+1,timePerQuestion:8};
 assert.equal(reconcileSessionWrite(first,next).status,"write");
 assert.equal(reconcileSessionWrite(next,next).status,"idempotent");
 assert.equal(reconcileSessionWrite(next,{...first,updatedAt:next.updatedAt+2}).status,"conflict");
 assert.equal(reconcileSessionWrite(next,{...next,timePerQuestion:99}).status,"conflict");
 assert.equal(reconcileSessionWrite(next,{...next,sessionId:"s-khac",updatedAt:next.updatedAt+1}).status,"conflict");
 assert.equal(reconcileSessionWrite(next,legacySnapshot()).status,"invalid");
});
test("phiên snapshot bất biến, chèn lượt ôn tức thì được",()=>{
 const before=snapshot();
 const repeat={...questions[0],options:[...questions[0].options].reverse(),instantRepeat:true};
 const after=snapshot({questions:[questions[0],repeat,questions[1]],currentQuestionIndex:2,
   quizProgress:{0:before.quizProgress[0],2:before.quizProgress[1]}});
 assert.equal(reconcileSessionWrite(before,{...after,updatedAt:before.updatedAt+1}).status,"write");
 const changed=snapshot({questions:[{...questions[0],hint_text:"hint mới"},questions[1]]});
 assert.equal(reconcileSessionWrite(before,{...changed,updatedAt:before.updatedAt+1}).status,"conflict");
});
test("đáp án đã chấm không bị ghi đè trong luyện tập; thi thử cho đổi ID hợp lệ",()=>{
 const practice=snapshot({studyMode:"practice"});
 const change=old=>({...old,updatedAt:old.updatedAt+1,quizProgress:{...old.quizProgress,0:{...old.quizProgress[0],
   selectedOptionId:ids[0],isCorrect:false}}});
 assert.equal(reconcileSessionWrite(practice,change(practice)).status,"conflict");
 const exam=snapshot();
 assert.equal(reconcileSessionWrite(exam,change(exam)).status,"write");
 assert.equal(reconcileSessionWrite(exam,{...exam,updatedAt:exam.updatedAt+1,quizProgress:{0:exam.quizProgress[0]}}).status,"conflict");
});
test("tombstone local ngăn phiên đã kết thúc tự hồi sinh; không xóa revision mới hơn",()=>{
 const storage=memoryStorage(), key="session";
 const first={...snapshot(),sessionVersion:2};
 assert.equal(saveQuizSession(storage,key,first),true);
 assert.equal(removeQuizSession(storage,key,"wrong",2),false);
 assert.equal(removeQuizSession(storage,key,"s1",1),false);
 assert.equal(removeQuizSession(storage,key,"s1",2),true);
 assert.equal(saveQuizSession(storage,key,{...first,updatedAt:first.updatedAt+10}),false);
 assert.equal(saveQuizSession(storage,key,{...first,sessionId:"s2"}),true);
});
test("hàng rào SQLite loại client v1 và tombstone không cho hồi sinh phiên",async()=>{
 const db=createClient({url:"file::memory:"});
 try{
   await db.execute("CREATE TABLE user_quiz_sessions(session_key TEXT PRIMARY KEY, username TEXT, subject TEXT, session_json TEXT,updated_at TEXT)");
   const first=snapshot(), insert=value=>db.execute({sql:"INSERT INTO user_quiz_sessions VALUES('session','dat','mmt',?,'')",args:[JSON.stringify(value)]});
   await ensureSessionIdentitySchema(db);
   await assert.rejects(insert(legacySnapshot()),/QUIZ_SESSION_RELOAD_REQUIRED/);
   await insert(first);
   await db.execute("DELETE FROM user_quiz_sessions WHERE session_key='session'");
   assert.equal((await db.execute("SELECT * FROM quiz_session_tombstones")).rows[0].session_id,"s1");
   await assert.rejects(insert(first),/QUIZ_SESSION_RELOAD_REQUIRED/);
   await insert({...first,sessionId:"s2"});
 }finally{db.close();}
});


test("migration server dry-run và apply từ archive revision gốc, giữ nguyên dòng unresolved",async()=>{
 const db=createClient({url:"file::memory:"});
 try{
   await db.execute("CREATE TABLE user_quiz_sessions(session_key TEXT PRIMARY KEY, username TEXT, subject TEXT, session_json TEXT,updated_at TEXT)");
   await db.execute("CREATE TABLE question_revision_projection(question_id TEXT,revision INTEGER,content_json TEXT,content_sha256 TEXT)");
   for(const q of questions){
     const content=JSON.stringify(makeQuestionSnapshot(q));
     await db.execute({sql:"INSERT INTO question_revision_projection VALUES(?,?,?,?)",args:[q.id,1,content,createHash("sha256").update(content).digest("hex")]});
   }
   const old=legacySnapshot(), broken={...old,sessionId:"other",optionOrders:[["B","X"],["D","C"]]};
   for(const [key,value] of [["good",old],["bad",broken]])await db.execute({sql:"INSERT INTO user_quiz_sessions VALUES(?,'dat','mmt',?,'')",args:[key,JSON.stringify(value)]});
   const dry=await migrateLegacyQuizSessions(db);
   assert.equal(dry.migrated,1);assert.equal(dry.unresolved,1);
   assert.equal((await db.execute("SELECT session_json FROM user_quiz_sessions WHERE session_key='good'")).rows[0].session_json,JSON.stringify(old));
   const apply=await migrateLegacyQuizSessions(db,{apply:true});
   assert.equal(apply.migrated,1);assert.equal(apply.unresolved,1);
   const after=(await db.execute("SELECT session_key,session_json FROM user_quiz_sessions")).rows;
   assert.equal(inspectSessionRestore(JSON.parse(after.find(r=>r.session_key==="good").session_json)).status,"ready");
   assert.equal(after.find(r=>r.session_key==="bad").session_json,JSON.stringify(broken));
 }finally{db.close();}
});

test("Reload giữ hai bản khác tiến độ timer; journal chính xác chỉ hòa bản payload giống nhau",async()=>{
 const {rememberSessionWrite}=await import("../src/lib/quizSessionStorage.js");
 const storage=memoryStorage();
 const pending=snapshot(),key=quizSessionStorageKey(pending),remote={...pending,sessionVersion:1};
 const local={...pending,updatedAt:pending.updatedAt+10,timePerQuestion:9};
 rememberSessionWrite(storage,{key,username:"dat",subject:"mmt",session:pending});
 const entry=(session)=>({key,session});
 const restored=mergeRetainedQuizSessions([entry(local)],[entry(remote)],[],storage);
 assert.equal(restored.length,2);
 assert.ok(restored.every(e=>e.conflict));
 assert.equal(restored.find(e=>e.origin==="local").session.timePerQuestion,9);
 assert.equal(mergeRetainedQuizSessions([entry(local)],[entry({...remote,timePerQuestion:15})],[],storage).length,2);
 assert.equal(mergeRetainedQuizSessions([entry(local)],[entry(remote)],[],memoryStorage()).length,2);
 assert.equal(mergeRetainedQuizSessions([entry(pending)],[entry(remote)]).length,1);
});

test("Journal giới hạn một payload, không ghi đè khi tab khác chưa xác nhận; xóa đúng ID dọn journal",async()=>{
 const {rememberSessionWrite,readSessionWriteJournal}=await import("../src/lib/quizSessionStorage.js");
 const storage=memoryStorage(),pending=snapshot(),key=quizSessionStorageKey(pending);
 const journal={key,username:"dat",subject:"mmt",session:pending};
 assert.equal(rememberSessionWrite(storage,journal),true);
 assert.equal(rememberSessionWrite(storage,{...journal,session:{...pending,updatedAt:pending.updatedAt+1}}),false);
 assert.deepEqual(readSessionWriteJournal(storage,key,"s1"),journal);
 assert.equal(readSessionWriteJournal(storage,key,"other"),null);
 assert.equal(rememberSessionWrite({getItem:()=>null,setItem:()=>{throw Error("Quota")}},journal),false);
 assert.equal(saveQuizSession(storage,key,pending),true);
 assert.equal(removeQuizSession(storage,key,"s1",0),true);
 assert.equal(readSessionWriteJournal(storage,key,"s1"),null);
});

test("Journal phục hồi phiên có kế hoạch, không đọc nhầm kế hoạch khác/cơ chế mặc định",async()=>{
 const {rememberSessionWrite,readSessionWriteJournal}=await import("../src/lib/quizSessionStorage.js");
 const storage=memoryStorage(),pending=snapshot({planId:"plan-42"});
 const key=quizSessionStorageKey(pending),base=quizSessionStorageKey({...pending,planId:""});
 assert.equal(key,base+":plan:plan-42");
 const journal={key,username:"dat",subject:"mmt",session:pending};
 assert.equal(rememberSessionWrite(storage,journal),true);
 assert.deepEqual(readSessionWriteJournal(storage,key,"s1"),journal);
 const wrong=quizSessionStorageKey({...pending,planId:"plan-43"});
 assert.equal(rememberSessionWrite(storage,{...journal,key:wrong}),true);
 assert.equal(readSessionWriteJournal(storage,wrong,"s1"),null);
 assert.equal(rememberSessionWrite(storage,{...journal,key:base}),true);
 assert.equal(readSessionWriteJournal(storage,base,"s1"),null);
 const local={...pending,updatedAt:pending.updatedAt+20},remote={...pending,sessionVersion:1};
 const restored=mergeRetainedQuizSessions([{key,session:local}],[{key,session:remote}],[],storage);
 assert.equal(restored.length,2);
 assert.ok(restored.every(e=>e.conflict));
});

test("Không chuyển phiên thẻ cũ thành lượt luyện tập", () => {
  assert.equal(parseQuizSession(JSON.stringify({...snapshot(), studyMode:"flashcard"})), null);
});
