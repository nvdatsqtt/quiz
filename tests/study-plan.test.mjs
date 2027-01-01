import test from "node:test";
import assert from "node:assert/strict";
import { planView, createPlan, adminSchedule, defaultSlots, dateSlots, selectRound } from "../src/lib/studyPlan.js";

const now = Date.parse("2026-12-31T22:00:00+07:00");
const opts = {name:"Ôn tập", start:"2027-01-01", end:"2027-01-03", slots:defaultSlots,
  goals:{ rep:100, variant:80, mastery:80, theory:100 }, inherit:true };
function fixture() {
  const questions = Array.from({length:1850}, (_,i)=>({id:String(i),variant:i>=791,topicId:"t"+i%38, fingerprint:"x"}));
  const topics = Array.from({length:38},(_,i)=>({id:"t"+i,topic:"T"+i,chapter:"C",passed:i<12,read:i<24}));
  const evidence = new Map();
  for (let i of [...questions.slice(0,117), ...questions.slice(791,928)]) {
    evidence.set(i.id,{attempts:[{answeredAt:"2026-12-30T01:00:00Z",isCorrect:true,sourceRef:"a"}]});
  }
  return {questions,topics,evidence,seconds:32.84};
}

test("Lịch ba ngày giữ mục tiêu Admin và chia lại khi bỏ buổi",()=>{
  const facts=fixture(), plan=createPlan(opts,facts,now,adminSchedule);
  const view=planView(plan,facts,now);
  assert.deepEqual(view.remaining,{rep:674,variant:711,theory:26,mastery:633});
  assert.equal(view.schedule.length,12);
  assert(view.next.quota.theory>0 && view.next.quota.rep>0);
  assert.equal(view.next.quota.variant,0);
  assert.equal(view.next.quota.review,0);
  assert.equal(view.schedule.at(-1).quota.rep,0);
  assert(view.schedule.at(-1).quota.review>0);
  assert.equal(view.minutes,1650);
  assert.equal(view.schedule.reduce((n,s)=>n+s.quota.review,0),415);
  plan.slots[1].busy=true;
  const updated=planView(plan,facts,now);
  assert.equal(updated.minutes,1610);
  assert.equal(updated.schedule[1].quota.rep,0);
  for(const k of ['rep','variant','theory'])assert.equal(updated.schedule.reduce((n,s)=>n+s.quota[k],0),updated.remaining[k]);
});
test("Cố định mẫu số và đếm ID riêng, báo nội dung thay đổi",()=>{
  const facts=fixture(), plan=createPlan(opts,facts,now);
  facts.questions.pop();
  facts.questions.push({id:"other",variant:true});
  facts.questions[7].fingerprint="changed";
  const view=planView(plan,facts,now);
  assert.equal(view.target.variant,848);
  assert.deepEqual(view.drift,{added:1,removed:1,changed:1});
  const ids=selectRound(plan,facts,Date.parse("2027-01-01T07:00:00+07:00"),20);
  assert.equal(new Set(ids).size,20);
  assert(!ids.includes("other"));
});
test("Tính lại sau lượt học, không mở lại buổi cũ hay hạ mục tiêu",()=>{
  const facts=fixture(),plan=createPlan(opts,facts,now);
  facts.evidence.set("600",{attempts:[1,2].map(i=>({answeredAt:"2027-01-01T01:00:0"+i+"Z",isCorrect:true,sourceRef:"a"}))});
  const v=planView(plan,facts,Date.parse("2027-01-01T10:30:00+07:00"));
  assert.equal(v.remaining.rep,673);
  assert.equal(v.schedule[0].actual.rep,1);
  assert.equal(v.schedule[0].actual.review,1);
  assert.equal(v.schedule[0].quota.rep,plan.slots[0].quota.rep);
  assert.equal(v.schedule.slice(1).reduce((n,s)=>n+s.quota.rep,0),673);
});
test("Đợt mới không kế thừa và môn không có lý thuyết hay biến thể",()=>{
  const facts=fixture();
  facts.questions=facts.questions.slice(0,10);facts.topics=[];
  const plan=createPlan({...opts,inherit:false},facts,now);
  const v=planView(plan,facts,now);
  assert.equal(v.remaining.rep,10);
  assert.equal(v.target.theory,0);
  assert.equal(v.target.variant,0);
  assert.equal(planView(plan,facts,Date.parse("2027-01-04")).minutes,0);
  assert.throws(()=>dateSlots({...opts,slots:[["07:00","09:00"],["08:00","10:00"]]}));
});

import {publicPlan} from "../src/lib/studyPlanServer.js";

test("Lượt 30 phút dừng để học lý thuyết, đủ 80% từng chương mới quay lại",()=>{
  const topics=["A","B","C"].map(id=>({id,chapter:id,topic:id,passed:false}));
  const questions=Array.from({length:11},(_,i)=>({id:String(i),topicId:i<5?"A":"B",variant:i===10}));
  const facts={topics,questions,evidence:new Map(),seconds:15};
  const plan=createPlan(opts,facts,now);
  const next=()=>publicPlan(plan,facts,now,30);
  const answer=ids=>ids.forEach(id=>facts.evidence.set(id,{attempts:[{answeredAt:new Date(now).toISOString(),sourceRef:"a",isCorrect:false}]}));
  answer(["0"]);
  assert.equal(next().flow.lesson.id,"A");
  topics[0].passed=true;
  assert.deepEqual(next().ids,["1","2","3"]);
  answer(next().ids);
  assert.equal(next().flow.lesson.id,"B");
  topics[1].passed=true;
  assert.deepEqual(next().ids,["5","6","7","8"]);
  answer(next().ids);
  assert.equal(next().flow.lesson.id,"C");
  topics[2].passed=true;
  assert.deepEqual(next().ids,["4","9"]);
  answer(next().ids);
  assert.deepEqual(next().ids,["10"]);
  answer(next().ids);
  assert.equal(next().flow.phase,"review");
  assert.equal(next().ids.length,10);
});
