import test from "node:test";
import assert from "node:assert/strict";
import { sessionSummary } from "../src/lib/sessionSummary.js";
import { studyRecap } from "../src/lib/studyRecap.js";
import { nextPlanUrl, studyFlow } from "../src/lib/studyFlow.js";

test("Sau lý thuyết giữ buổi ôn, ưu tiên đúng chuyên đề và bỏ chế độ xem lại", () => {
  const topics = ["A", "B"].map((chapter,id)=>({chapter,id,topic:"TCP"}));
  const view = {id:"afternoon",flow:{topics}};
  const href = "https://example.org/quiz/MMT?plan=old&minutes=15&topic=old&theory=1&recap=2";
  const params = nextPlanUrl(href,view,"B","TCP").searchParams;
  assert.deepEqual(Object.fromEntries(params),{plan:"afternoon",minutes:"15",topic:"1"});
  const pool = topics.map(t=>({id:t.chapter,topicId:t.id,correct:false}));
  const flow = studyFlow({topics,goals:{rep:100}},
    {pool,pendingTopics:[topics[0]],remaining:{rep:2}},Date.now(),params.get("topic"));
  assert.equal(flow.items[0].id,"B");
  pool[1].correct=true;
  pool.push({id:"v",parent:"B",topicId:1,variant:true});
  const expanded=studyFlow({topics,goals:{rep:100}},
    {pool,pendingTopics:[topics[0]],remaining:{rep:1,variant:1}},Date.now(),params.get("topic"));
  assert.equal(expanded.phase,"variants");
  assert.deepEqual(expanded.items.map(q=>q.id),["v"]);
  assert.equal(nextPlanUrl(href,view,"C","TCP").searchParams.has("topic"),false);
});
import { planView, createPlan, adminSchedule, defaultSlots, dateSlots, selectRound } from "../src/lib/studyPlan.js";

const now = Date.parse("2026-12-31T22:00:00+07:00");

test("Lượt ngoài giờ giảm phần còn học, không làm tăng số lượt buổi chính hoặc đếm lặp",()=>{
  const facts=fixture(), plan=createPlan(opts,facts,now);
  const start=plan.slots[0].start;
  plan.slots[1].busy=true;
  const times=[start-1,start,plan.slots[0].end,plan.slots[1].start];
  times.forEach((t,i)=>facts.evidence.set(String(120+i),{attempts:[
    {answeredAt:new Date(t).toISOString(),isCorrect:true},
    {answeredAt:new Date(t+1).toISOString(),instantRepeat:true,isCorrect:true}
  ]}));
  const snapshot=JSON.stringify(plan);
  const view=planView(plan,facts,times.at(-1)+1);
  assert.equal(view.attempts,4);
  assert.equal(view.outsideAttempts,3);
  assert.equal(view.remaining.rep,670);
  assert.equal(view.schedule[0].actual.rep,1);
  assert.equal(view.schedule[1].actual.rep,0);
  assert.equal(view.schedule.slice(2).reduce((n,s)=>n+s.quota.rep,0),670);
  assert.equal(JSON.stringify(plan),snapshot);
  assert.equal(sessionSummary(view,[],times.at(-1)).outside,3);
  assert.deepEqual(studyRecap(plan,facts,times.at(-1)+1).sessions.map(s=>s.answered),[1]);
});

test("Sau khi tải lại, câu sai ngoài giờ và câu đúng trong giờ không mất hoặc nhân đôi",()=>{
  const facts=fixture(), plan=createPlan(opts,facts,now);
  const start=plan.slots[0].start;
  const original=planView(plan,facts,start-2000);
  const times=[start-1000,start+1000];
  const live=sessionSummary(original,times,start+2000);
  facts.evidence.set("120",{attempts:times.map((time,i)=>({
    answeredAt:new Date(time).toISOString(),isCorrect:i===1,sourceRef:"history:"+i
  }))});
  const restored=planView(plan,facts,start+2000);
  const summary=sessionSummary(restored,[],start+2000);
  assert.deepEqual([live.outside,live.finished],[1,1]);
  assert.deepEqual([summary.outside,summary.finished],[1,1]);
  assert.equal(restored.attempts,2);
  assert.equal(restored.remaining.rep,original.remaining.rep-1);
  assert.equal(restored.review,original.review-1);
});

test("Bài qua giờ bắt đầu, kết thúc, buổi bận và hết lịch chỉ cộng câu mới đúng khung",()=>{
  const slot={start:100,end:200,actual:{rep:1,variant:0,review:0},quota:{rep:2,variant:0,review:0}};
  const view={schedule:[slot,{...slot,start:210,end:220,busy:true}],outsideAttempts:4};
  const before=sessionSummary(view,[99],99);
  assert.equal(before.outside,5);
  assert.equal(before.next,slot);
  assert.equal(before.current,null);
  const at=sessionSummary(view,[99,100],100);
  assert.equal(at.finished,2);
  assert.equal(at.complete,true);
  assert.equal(at.extra,0);
  assert.equal(sessionSummary(view,[99,100,199],199).extra,1);
  const after=sessionSummary(view,[99,100,199,200,210],220);
  assert.equal(after.outside,7);
  assert.equal(after.next,null);
  assert.equal(after.current,null);
  assert.equal(sessionSummary({schedule:[{...slot,quota:{rep:0}}]},[],101).complete,false);
});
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
  // Chuyên đề t0 có 21 câu, đã đúng 4 -> còn 17 câu chưa đúng (<= 25) nên lấy trọn 17 câu.
  assert.equal(new Set(ids).size,17);
  assert(ids.every(id=>Number(id)%38===0&&!facts.evidence.has(id)));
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

test("Lượt 30 phút dừng để học lý thuyết, đúng 80% từng chuyên đề mới quay lại",()=>{
  const topics=["A","B","C"].map(id=>({id,chapter:id,topic:id,passed:false}));
  const questions=Array.from({length:11},(_,i)=>({id:String(i),topicId:i<5?"A":"B",variant:i===10}));
  const facts={topics,questions,evidence:new Map(),seconds:15};
  const plan=createPlan(opts,facts,now);
  const next=()=>publicPlan(plan,facts,now,30);
  const answer=ids=>ids.forEach(id=>facts.evidence.set(id,{attempts:[{answeredAt:new Date(now).toISOString(),sourceRef:"a",isCorrect:true}]}));
  answer(["0"]);
  assert.equal(next().flow.lesson.id,"A");
  topics[0].passed=true;
  // A có 5 câu, đúng 1 -> còn 4 câu chưa đúng (<= 25) nên lấy trọn ["1","2","3","4"].
  assert.deepEqual(next().ids,["1","2","3","4"]);
  answer(next().ids);
  assert.equal(next().flow.lesson.id,"B");
  topics[1].passed=true;
  // B có 5 câu, đúng 0 -> còn 5 câu chưa đúng (<= 25) nên lấy trọn ["5","6","7","8","9"].
  assert.deepEqual(next().ids,["5","6","7","8","9"]);
  answer(next().ids);
  assert.equal(next().flow.lesson.id,"C");
  topics[2].passed=true;
  assert.deepEqual(next().ids,["10"]);
  answer(next().ids);
  assert.equal(next().flow.phase,"review");
  assert.equal(next().ids.length,10);
});

test("Lượt trộn tính riêng từng chuyên đề, sai lại làm giảm tiến độ và ưu tiên câu mới",()=>{
  const topics=["a","b"].map(id=>({id,chapter:"C",topic:id,passed:true}));
  const questions=Array.from({length:10},(_,i)=>({id:String(i),topicId:i<5?"a":"b"}));
  const facts={topics,questions,evidence:new Map(),seconds:30};
  const plan=createPlan(opts,facts,now);
  const attempt=(i,isCorrect=true)=>({answeredAt:new Date(now+i*60000).toISOString(),sourceRef:"s"+i,isCorrect});
  for(const q of questions)if(q.id!=="4")facts.evidence.set(q.id,{attempts:[attempt(0)]});
  const view=()=>publicPlan(plan,facts,now+600000,30);
  assert.equal(view().flow.phase,"representatives");
  facts.evidence.get("1").attempts.push(attempt(1,false),{...attempt(2),instantRepeat:true});
  assert.equal(view().done.rep,8);
  assert.equal(view().flow.phase,"coverage");
  // Chuyên đề "a" còn 2 câu chưa đúng (<= 25) nên lấy đủ cả ["4","1"].
  assert.deepEqual(view().ids,["4","1"]);
  facts.evidence.get("2").attempts.push(attempt(1,false));
  assert.deepEqual(view().ids,["4","1","2"]);
  assert.equal(view().flow.topics[1].correct,5);
  facts.evidence.get("5").attempts.push(attempt(1),attempt(2));
  assert.equal(view().flow.provisional,1);
  assert.equal(view().done.mastery,1);
  const tomorrow=now+86400000;
  assert.equal(publicPlan(plan,facts,tomorrow).done.mastery,0);
  const confirm={...attempt(3),answeredAt:new Date(tomorrow).toISOString()};
  facts.evidence.get("5").attempts.push(confirm);
  assert.equal(publicPlan(plan,facts,tomorrow).done.mastery,1);
  assert.equal(publicPlan(plan,facts,tomorrow).flow.provisional,0);
  facts.evidence.get("5").attempts.pop();
  facts.evidence.get("5").attempts.push(attempt(3,false));
  assert.equal(view().done.mastery,0);
  facts.evidence.get("6").attempts.push(attempt(3,false));
  assert.deepEqual(publicPlan(plan,facts,now+600000,30,"b").ids,["5","6"]);
});

test("studyFlow giới hạn vừa đủ mốc 80% khi chuyên đề có > 25 câu đại diện chưa đúng",()=>{
  const topics=[{id:"big",chapter:"C",topic:"Chuyên đề lớn",passed:true}];
  const questions=Array.from({length:35},(_,i)=>({id:"q"+i,topicId:"big"}));
  const facts={topics,questions,evidence:new Map(),seconds:30};
  const plan=createPlan(opts,facts,now);
  const ids=selectRound(plan,facts,Date.parse("2027-01-01T07:00:00+07:00"),40);
  // 35 câu chưa đúng (> 25) -> chỉ chọn vừa đủ mốc 80% = ceil(35*0.8) = 28 câu.
  assert.equal(ids.length,28);
});

import { topicRound, computeTopicRepCoverage } from "../src/lib/learningPath.js";

test("TCP: 22 lượt, 19 nhóm, 7 đại diện, 12 biến thể và 3 lần làm lại",()=>{
  const topics=[{id:"tcp",topic:"RTT",chapter:"TCP",passed:true}];
  const questions=Array.from({length:65},(_,i)=>({
    id:String(i),chapter:"TCP",topic:"RTT",topicId:"tcp",
    variant:i>=21,question_role:i>=21?"variant":"representative",
    parent:i>=21?String((i-14)%21):null,parent_question_id:i>=21?String((i-14)%21):null,
  }));
  // Một nhóm ngoài chuyên đề đã gặp, một nhóm khác chưa luyện.
  for(const i of [21,64])questions[i].parent=questions[i].parent_question_id="outside-"+i;
  const facts={topics,questions,evidence:new Map(),seconds:30};
  const plan=createPlan(opts,facts,now);
  const stats={};
  const answer=(id,ok=true,repeat=false)=>{
    const attempts=[{isCorrect:ok,answeredAt:new Date(now).toISOString(),sourceRef:"s"}];
    if(repeat) attempts.push({...attempts[0],isCorrect:true,instantRepeat:true});
    facts.evidence.set(String(id),{attempts});
    stats[id]={answered:true,recentOutcomes:[ok?"C":"W"],countMeet:1,nextReviewAt:"2099-01-01"};
  };
  for(let i=0;i<7;i++)answer(i);
  for(let i=21;i<33;i++)answer(i,i<29,i>=29&&i<32);
  stats[7]={answered:false,countMeet:1};
  const original=structuredClone(stats);
  const view=()=>publicPlan(plan,facts,now,30);
  const progress=computeTopicRepCoverage(questions,"TCP","RTT",stats).progress;
  assert.deepEqual(progress,{groupsSeen:19,groupsTotal:23,total:21,seen:7,correct:7,minimum:17,
    variants:44,variantsSeen:12,mastered:0,provisional:0});
  const data=view();
  for(const key of Object.keys(progress))assert.equal(data.flow.current[key],progress[key]);
  assert.equal(data.attempts,19);
  const round=()=>topicRound(questions,stats);
  assert.deepEqual(round().map(q=>q.id),data.ids);
  assert.equal(round().length,14);
  assert.ok(round().every(q=>!q.variant));
  assert.deepEqual(stats,original);
  for(let i=7;i<17;i++)answer(i);
  assert.equal(view().flow.phase,"variants");
  assert.ok(view().ids.every(id=>Number(id)>=33));
  assert.ok(round().length && round().every(q=>q.variant&&!stats[q.id]));
  assert.equal(topicRound(questions,stats,{unseenOnly:true}).length,4);
});

test("Ưu tiên ôn biến thể đến hạn, không thay đổi lịch SM-2",()=>{
  const questions=[{id:"a"},{id:"b",question_role:"variant",parent_question_id:"a"}];
  const stats={a:{recentOutcomes:["C"],countMeet:1,nextReviewAt:"2099-01-01"},
    b:{recentOutcomes:["W"],countMeet:1,nextReviewAt:"2020-01-01"}};
  const before=structuredClone(stats);
  assert.equal(topicRound(questions,stats,{size:1})[0].id,"b");
  assert.deepEqual(stats,before);
});
