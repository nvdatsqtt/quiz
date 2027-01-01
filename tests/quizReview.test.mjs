import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scheduleReview,scoredRound,quickRound} from '../src/lib/quizReview.js';
const items = Array.from({length:18},(_,id)=>({id,options:['A','B']}));
const p = {0:{isAnswered:true}};
test('Quên sau 5 câu, Khó ở cuối và không thay đổi điểm',()=>{
  const next=scheduleReview(items,p,0,1);
  assert.equal(next[6].id,0);
  assert.equal(scheduleReview(items,p,0,3).at(-1).id,0);
  assert.equal(scheduleReview(next,p,0,1),next);
  assert.deepEqual(scoredRound(next,{...p,6:p[0],7:p[0]}),{questions:items,answers:{...p,6:p[0]}});
});
test('Không xô lệch tiến độ, giới hạn hai lần và hoãn lượt ngắn',()=>{
  const short=items.slice(0,4);
  assert.equal(scheduleReview(short,p,0,0),short);
  assert.equal(scheduleReview(items,{...p,3:p[0]},0,0),items);
  const twice=scheduleReview(scheduleReview(items,p,0,0),{6:p[0]},6,0);
  assert.equal(twice.length,20);
  assert.equal(scheduleReview(twice,{12:p[0]},12,0),twice);
});
test('Học nhanh ưu tiên câu mới và bỏ ID trùng',()=>{
  const result=quickRound([...items,...items],{16:{recentOutcomes:['W']}},5);
  assert(!result.some(q=>q.id===16));
  assert.equal(new Set(result).size,10);
});
import {sessionInsights} from '../src/lib/sessionInsights.js';
test('So sánh lượt độc lập theo ngày Việt Nam, bỏ câu nhắc ngay',()=>{
  const first={sourceRef:'a',answeredAt:'2027-01-01',isCorrect:true};
  const last={...first,sourceRef:'c',answeredAt:'2027-01-02'};
  const evidence=new Map([[1,{attempts:[first,{...first,sourceRef:'b'},last]}],[2,{attempts:[first,{...last,isCorrect:false},{...last,instantRepeat:true}]}]]);
  assert.deepEqual(sessionInsights(evidence,'c',[{nextReviewAt:'2027-01-02T17:00:00Z'}],Date.parse('2027-01-02')),{newlyMastered:1,fixed:0,relapsed:1,uncertain:0,tomorrow:1});
});
import {transferRound} from '../src/lib/quizReview.js';
import {studyRecap} from '../src/lib/studyRecap.js';

test('Sổ sai chỉ lấy biến thể chưa gặp, tối đa một câu mỗi nhóm đang chọn',()=>{
  const bank=['a','a','a','b','c'].map((parent_question_id,i)=>({id:String(i),question_role:'variant',parent_question_id}));
  assert.deepEqual(transferRound(bank,[{id:'a'},bank[3]],{'0':{answered:true}}),[bank[1]]);
  assert.equal(quickRound(items,Object.fromEntries(items.map(q=>[q.id,{countMeet:1,lastQuality:q.id===17?3:5}])),5)[0].id,17);
});
test('Tổng kết nhiều lượt theo đúng mốc buổi, bỏ lần nhắc tức thì và tính hạn GMT+7',()=>{
  const at=Date.parse('2027-01-01T00:00:00Z');
  const plan={inherit:true,created:at,questions:[{id:'a'},{id:'b'}],slots:[0,1].map(i=>({start:at+1000*i,end:at+1000*(i+1)}))};
  const attempt=(ms,isCorrect,extra={})=>({answeredAt:new Date(at+ms).toISOString(),isCorrect,sourceRef:String(ms),...extra});
  const facts={questions:[{id:'b',nextReviewAt:'2027-01-01T17:00:00Z'}],evidence:new Map([
    ['a',{attempts:[attempt(0,false),attempt(100,true),attempt(1000,false),attempt(1200,true,{instantRepeat:true})]}],
    ['b',{attempts:[attempt(200,true,{guessed:true}),attempt(1001,true),attempt(2000,false)]}],
  ])};
  const {sessions:[first,last],dueTomorrow}=studyRecap(plan,facts,at+3000);
  assert.equal(first.fixed,1);
  assert.equal(first.uncertain,1);
  assert.deepEqual(first.retry,['b']);
  assert.equal(last.relapsed,1);
  assert.equal(last.delta,-50);
  assert.equal(last.answered,2);
  assert.deepEqual(last.retry,['a']);
  assert.equal(dueTomorrow,1);
});
