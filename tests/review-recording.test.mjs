import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { createClient } from "@libsql/client";
import { studySchema } from "../src/lib/studySchema.js";
import { createCustomQuizQuestions } from "../src/lib/customQuizIdentity.js";
import { migrateSessionConflictSchema } from "../src/lib/quizSessionConflictServer.js";
import { rebuildAffectedUserStatsAfterDeletion } from "../src/lib/questionStatsUtils.js";
import { computeSm2Update } from "../src/lib/spacedRepetition.js";

// Chỉ thay kết nối và bộ đóng gói HTTP trong tiến trình thử, chạy nguyên logic giao dịch của route.
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/turso") return { shortCircuit: true, url: "data:text/javascript,export default globalThis.fixtureClient;export async function initDb(){}" };
    if (name === "next/server") return { shortCircuit: true, url: "data:text/javascript,export const NextResponse=Response" };
    if (name.startsWith("@/lib/")) return { shortCircuit: true, url: new URL("../src/"+name.slice(2)+".js",import.meta.url).href };
    return next(name, context);
  }
});
const dir = mkdtempSync(join(tmpdir(), "quiz-record-"));
const db = globalThis.fixtureClient = createClient({url:"file:"+join(dir,"test.db")});
test.after(() => {
  db.close();
  delete globalThis.fixtureClient;
  rmSync(dir,{recursive:true,force:true});
});
const {POST} = await import("../src/app/api/question-stats/route.js");
const {PUT} = await import("../src/app/api/custom-quizzes/route.js");
hooks.deregister();
const username="tester", subject="Môn thử", at="2027-01-01T09:00:00.000Z";
const q={id:"q1",question:"Câu thử",content_revision:1,options:["A","B"],answer:"A",option_ids:[randomUUID(),randomUUID()]};
q.correct_option_id=q.option_ids[0];
const row = async sql => (await db.execute(sql)).rows[0];
const post = (data) => POST({json:async()=>({username,subject,answeredAt:at,stats:[],requestId:randomUUID(),...data})});
const stats = async () => JSON.parse((await row("SELECT question_stats FROM users")).question_stats)[0];

test.before(async()=>{
  await db.execute("PRAGMA journal_mode=WAL");
  await db.execute("PRAGMA busy_timeout=5000");
  await db.batch([
    "CREATE TABLE users(username TEXT PRIMARY KEY,question_stats TEXT)",
    "INSERT INTO users VALUES('tester','[]')",
    "CREATE TABLE user_question_attempts(id TEXT PRIMARY KEY,username,subject,question_id,is_correct,source_mode,source_ref,answered_at,selected_option_id,question_revision,provenance)",
    "CREATE TABLE question_revision_projection(question_id,revision,content_json,content_sha256)",
    "CREATE TABLE user_custom_quizzes(id TEXT PRIMARY KEY, username,subject,questions_json,attempts_count,best_score_pct,last_score_pct,last_practiced_at,updated_at)",
    {sql:"INSERT INTO question_revision_projection VALUES(?,?,?,?)",args:[q.id,1,JSON.stringify(q),createHash("sha256").update(JSON.stringify(q)).digest("hex")]},
    ...studySchema,
  ],"write");
  await migrateSessionConflictSchema(db);
});

test("Luyện, nộp lại, sửa mức và ôn lặp không tăng lịch hai lần", async()=>{
  const first={id:q.id,attemptIndex:0,isCorrect:false,quality:1,questionRevision:1,selectedOptionId:q.option_ids[1]};
  const body={sourceMode:"practice",sourceRef:"history:1",stats:[first,first]};
  const initial = await post(body);
  assert.equal(initial.status,200,await initial.text());
  assert.equal((await post(body)).status,200);
  assert.equal((await post({...body,stats:[{...first,selectedOptionId:q.correct_option_id,isCorrect:true}]})).status,409);
  const adjust = (attemptIndex,quality)=>post({...body,answeredAt:"2027-01-02T10:00:00.000Z",
    stats:[{id:q.id,attemptIndex,quality,finalizeOnly:true}]});
  await adjust(0,3);
  await adjust(0,1);
  const expected=computeSm2Update({},{isCorrect:false,quality:1,now:at,guardSameDay:true});
  const before=await stats();
  for(const key of Object.keys(expected))assert.equal(before[key],expected[key]);
  assert.equal(before.countMeet,1);
  const repeat={...first,attemptIndex:5,instantRepeat:true,selectedOptionId:q.correct_option_id,isCorrect:true,quality:5};
  assert.equal((await post({...body,stats:[repeat]})).status,200);
  assert.equal((await adjust(5,4)).status,200);
  assert.deepEqual(await stats(),before);
  assert.equal((await row("SELECT count(*) n FROM user_question_attempts")).n,2);
  for (const sourceMode of ["exam","variant_panel"]) {
    const attempt = {...body,sourceMode,sourceRef:sourceMode==="exam"?"history:2":"variant:run:1:q",
      answeredAt:"2027-01-03T09:00:00.000Z",stats:[{...repeat,instantRepeat:false,quality:3}]};
    assert.equal((await post(attempt)).status,200);
    assert.equal((await post(attempt)).status,200);
  }
  const saved=await stats();
  assert.equal(saved.countMeet,3);
  assert.equal(saved.lastQuality,3);
  assert.equal(saved.repetitions,1);
  const rows=(await db.execute("SELECT a.*,f.quality,f.instant_repeat FROM user_question_attempts a JOIN study_feedback f ON f.attempt_id=a.id ORDER BY a.rowid")).rows;
  const rebuilt=rebuildAffectedUserStatsAfterDeletion([],["q1"],rows).nextStats[0];
  assert.deepEqual(rebuilt,saved);
});

test("Kiểm tra nhanh tách phiên bản, chống gửi trùng và phát lại đúng thứ tự",async()=>{
  const check={topicKey:"Bài 1",question:"Câu kiểm tra",options:["A","B"],answerIndex:0,selected:0};
  const send=(run,answeredAt,answer=check)=>post({answeredAt,supplement:{kind:"quick_check",run,answer}});
  const later="2027-01-04T09:00:00.000Z";
  assert.equal((await send("b",later)).status,200);
  assert.equal((await (await send("b",later)).json()).duplicate,true);
  assert.equal((await send("b",later,{...check,selected:1})).status,409);
  await send("a",at);
  const schedule=JSON.parse((await row("SELECT schedule FROM study_extra_reviews WHERE run_id='b'")).schedule);
  assert.equal(schedule.repetitions,2);
  assert.equal(schedule.lastQuality,4);
  await send("c",later,{...check,question:"Bản mới"});
  assert.equal((await row("SELECT count(DISTINCT item_key) n FROM study_extra_reviews WHERE kind='quick_check'")).n,2);
});

test("Đề riêng ghi từng câu, nộp chỉ bù phần thiếu, bỏ qua không tính SM-2",async()=>{
  const questions=createCustomQuizQuestions([1,2,3].map(i=>({question:"Câu "+i,options:["A","B"],answerIndex:0})),randomUUID);
  const id=randomUUID(), run=randomUUID();
  await db.execute({sql:"INSERT INTO user_custom_quizzes(id,username,subject,questions_json) VALUES(?,?,?,?)",
    args:[id,username,subject,JSON.stringify(questions)]});
  const answers=questions.map((item,i)=>({questionId:item.id,questionRevision:item.revision,selectedOptionId:item.options[i]?.id??null,seconds:8,answeredAt:at}));
  const first={kind:"custom",run,quizId:id,answer:answers[0],seconds:8};
  assert.equal((await post({supplement:first})).status,200);
  const submit=()=>PUT({json:async()=>({id,username,requestId:run,answers})});
  const result=await (await submit()).json();
  assert.deepEqual(result.ratings,[5,1]);
  assert.equal((await (await submit()).json()).attemptsCount,1);
  answers[2].selectedOptionId=questions[2].correct_option_id;
  assert.equal((await submit()).status,409);
  assert.equal((await (await post({supplement:first})).json()).duplicate,true);
  assert.equal((await row("SELECT count(*) n FROM study_extra_reviews WHERE kind='custom'")).n,2);
});

test("Câu bị bỏ qua và thao tác xem lại không tạo thêm lần ôn", async () => {
  const before = await stats();
  const skip = {id:q.id, attemptIndex:0, isAnswered:false, isEncountered:true,
    selectedOptionId:null, questionRevision:1};
  const payload = {sourceRef:"history:skip", stats:[skip,{...skip,attemptIndex:1,isEncountered:false}]};
  assert.equal((await post(payload)).status,200);
  assert.equal((await post(payload)).status,200);
  const after = await stats();
  assert.equal(after.skipCount,1);
  assert.equal(after.countMeet,before.countMeet+1);
  assert.equal(after.nextReviewAt,before.nextReviewAt);
  assert.equal(after.easeFactor,before.easeFactor);
  assert.equal(after.lastAttemptId,before.lastAttemptId);
});
