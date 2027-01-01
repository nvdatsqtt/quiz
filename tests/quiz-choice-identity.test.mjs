import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffleQuestionOptions } from '../src/lib/questionOptionIds.js';
import {
  resolveQuizChoice, resolveQuizProgressCorrectness, calculateQuizSessionStats,
  quizAttemptIdentity, canEditQuizQuestion,
} from '../src/lib/quizChoiceIdentity.js';

const q = {
  id: 'q1', question: 'Chọn giao thức truyền tải.', options: ['IP', 'TCP', 'ARP', 'ICMP'],
  answer: 'TCP', option_ids: ['ip-id', 'tcp-id', 'arp-id', 'icmp-id'], correct_option_id: 'tcp-id',
  content_revision: 2, hint_text: '{}',
};
const shuffled = shuffleQuestionOptions(q, options => [options[1], options[3], options[0], options[2]]);
const correct = { ...resolveQuizChoice(shuffled, 'TCP', 0), isAnswered: true };
const wrong = { ...resolveQuizChoice(shuffled, 'ARP', 3), isAnswered: true };

test('shuffle giữ đúng ID, click và chấm đúng thứ tự đã hiển thị', () => {
  assert.deepEqual(shuffled.option_ids, ['tcp-id', 'icmp-id', 'ip-id', 'arp-id']);
  assert.equal(correct.selectedOptionId, 'tcp-id');
  assert.equal(resolveQuizChoice(shuffled, 'TCP', 1), null);
  assert.equal(resolveQuizProgressCorrectness(shuffled, correct), true);
  assert.equal(resolveQuizProgressCorrectness(shuffled, wrong), false);
  assert.equal(resolveQuizProgressCorrectness(shuffled, {...wrong, selectedOptionId:'tcp-id'}), null);
  assert.equal(resolveQuizProgressCorrectness(shuffled, {...correct, selectedOptionId:null}), null);
  assert.equal(resolveQuizProgressCorrectness({...shuffled, content_revision:3}, correct), null);
});
test('legacy exact text hợp lệ, metadata lỗi không được fallback index/text', () => {
  const legacy = {...q, option_ids:null, correct_option_id:null, content_revision:null};
  assert.equal(resolveQuizProgressCorrectness(legacy, {...resolveQuizChoice(legacy,'TCP',1), isAnswered:true}), true);
  assert.equal(resolveQuizChoice({...q, option_ids:['tcp-id','ip-id','arp-id','icmp-id']}, 'TCP'), null);
  assert.equal(resolveQuizChoice({...legacy, options:['TCP','TCP']},'TCP'), null);
});
test('stats tách câu không thể xác minh khỏi sai/bỏ qua, câu ôn tức thì không tăng điểm', () => {
  const stats = calculateQuizSessionStats([shuffled, shuffled, shuffled, shuffled, {...shuffled, instantRepeat:true}],
    {0:correct, 1:wrong, 2:{...correct, selectedOptionId:'ip-id'}, 4:correct});
  assert.deepEqual(stats, {correct:1, wrong:1, unattempted:1, score:4, invalid:[2]});
});
test('payload giữ snapshot gốc và admin chỉ sửa canonical cùng phiên bản', () => {
  const payload = quizAttemptIdentity(shuffled, 'tcp-id');
  assert.equal(payload.selectedOptionId, 'tcp-id');
  assert.equal(payload.correctOptionId, 'tcp-id');
  assert.equal(payload.contentRevision, 2);
  assert.deepEqual(payload.questionSnapshot.option_ids, shuffled.option_ids);
  assert.equal(quizAttemptIdentity(shuffled).selectedOptionId, null);
  assert.equal(canEditQuizQuestion(shuffled, q), true);
  assert.equal(canEditQuizQuestion(shuffled, {...q, content_revision:3}), false);
  assert.equal(canEditQuizQuestion({...q, content_hash:'old'}, {...q, content_hash:'new'}), false);
});
