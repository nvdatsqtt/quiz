import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSm2Update, isQuestionDueToday } from '../src/lib/spacedRepetition.js';
import { buildStudySessionQuestions } from '../src/lib/learningPath.js';
import { analyzeQuestionTrajectory } from '../src/lib/learningAnalytics.js';

test('SM-2 dùng nửa đêm Việt Nam cả khi máy chạy UTC', () => {
  const correct = (old, time) => computeSm2Update(old, {
    isCorrect: true, guardSameDay: true, now: new Date('2027-01-' + time + ':00+07:00'),
  });
  const first = correct({}, '01T23:30');
  assert.equal(correct(first, '02T06:30').intervalDays, 6);
  assert.equal(correct(correct({}, '02T06:30'), '02T07:30').intervalDays, 1);
  assert.equal(isQuestionDueToday({ countMeet: 1, nextReviewAt: '2027-01-02T00:00:00+07:00' }, new Date('2027-01-01T23:59:00+07:00')), false);
});

test('Không bỏ sót tái sai khi tổng điểm vẫn dương', () => {
  const list = buildStudySessionQuestions({
    filteredPool: [{id:'q'}], practiceMode:'wrong',
    questionStatsMap:{ q:{countMeet:5,countCorrect:1,recentOutcomes:[...'CCCWW']} }
  });
  assert.equal(list.length,1);
});

test('Ba phiên qua hai ngày, không đoán hoặc nhận trợ giúp, mới đạt vững', () => {
  const sample = [1,2,3].map(i=>({isCorrect:true,sourceRef:String(i),answeredAt:'2027-01-0'+i+'T15:00:00Z'}));
  const status = rows=>analyzeQuestionTrajectory(rows).masteryStatus;
  assert.equal(status(sample.slice(0,1)), 'newly_learned');
  assert.equal(status(sample), 'mastered');
  for (const extra of [{guessed:true},{assisted:true},{instantRepeat:true},{sourceRef:'2'}]) {
    assert.notEqual(status([...sample.slice(0,2),{...sample[2],...extra}]),'mastered');
  }
  assert.notEqual(status(sample.map(x=>({...x,answeredAt:sample[0].answeredAt}))), 'mastered');
});
