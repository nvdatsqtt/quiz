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
test('Học nhanh ưu tiên câu sai và bỏ ID trùng',()=>{
  const result=quickRound([...items,...items],{16:{recentOutcomes:['W']}},5);
  assert.equal(result[0].id,16);
  assert.equal(new Set(result).size,10);
});
import {sessionInsights} from '../src/lib/sessionInsights.js';
test('So sánh lượt độc lập theo ngày Việt Nam, bỏ câu nhắc ngay',()=>{
  const first={sourceRef:'a',answeredAt:'2027-01-01',isCorrect:true};
  const last={...first,sourceRef:'c',answeredAt:'2027-01-02'};
  const evidence=new Map([[1,{attempts:[first,{...first,sourceRef:'b'},last]}],[2,{attempts:[first,{...last,isCorrect:false},{...last,instantRepeat:true}]}]]);
  assert.deepEqual(sessionInsights(evidence,'c',[{nextReviewAt:'2027-01-02T17:00:00Z'}],Date.parse('2027-01-02')),{newlyMastered:1,fixed:0,relapsed:1,uncertain:0,tomorrow:1});
});
