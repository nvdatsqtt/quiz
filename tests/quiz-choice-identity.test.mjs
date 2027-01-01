import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffleQuestionOptions } from '../src/lib/questionOptionIds.js';
import {
  resolveQuizChoice, resolveQuizProgressCorrectness, calculateQuizSessionStats,
  quizAttemptIdentity, canEditQuizQuestion,
} from '../src/lib/quizChoiceIdentity.js';

const q = {
  id: 'q1', question: 'Chọn giao thức truyền tải.', options: [{id:'ip-id',text:'IP'}, {id:'tcp-id',text:'TCP'}, {id:'arp-id',text:'ARP'}, {id:'icmp-id',text:'ICMP'}],
  correct_option_id: 'tcp-id',
  content_revision: 2, hint_text: '{}',
};
const shuffled = shuffleQuestionOptions(q, options => [options[1], options[3], options[0], options[2]]);
const correct = { ...resolveQuizChoice(shuffled, 'tcp-id'), isAnswered: true };
const wrong = { ...resolveQuizChoice(shuffled, 'arp-id'), isAnswered: true };

test('shuffle giữ đúng ID, click và chấm đúng thứ tự đã hiển thị', () => {
  assert.deepEqual(shuffled.options.map(option=>option.id), ['tcp-id', 'icmp-id', 'ip-id', 'arp-id']);
  assert.equal(correct.selectedOptionId, 'tcp-id');
  assert.equal(resolveQuizChoice(shuffled, 'TCP'), null);
  assert.equal(resolveQuizProgressCorrectness(shuffled, correct), true);
  assert.equal(resolveQuizProgressCorrectness(shuffled, wrong), false);
  assert.equal(resolveQuizProgressCorrectness(shuffled, {...wrong, selectedOptionId:'not-found'}), null);
  assert.equal(resolveQuizProgressCorrectness(shuffled, {...correct, selectedOptionId:null}), null);
  assert.equal(resolveQuizProgressCorrectness({...shuffled, content_revision:3}, correct), null);
});
test('không chấm legacy hoặc lựa chọn text/index, yêu cầu ID và revision', () => {
  const legacy = {id:q.id, question:q.question, options:['IP','TCP'],answer:'TCP'};
  assert.equal(resolveQuizProgressCorrectness(legacy, {selectedOption:'TCP',isAnswered:true}), null);
  assert.equal(resolveQuizChoice(q, 'TCP'), null);
  assert.equal(resolveQuizChoice(q, 1), null);
  assert.equal(resolveQuizProgressCorrectness(q, {selectedOptionId:'tcp-id',isAnswered:true}), null);
  assert.equal(resolveQuizChoice({...q, correct_option_id:'wrong-id'}, 'tcp-id'), null);
});
test('stats tách câu không thể xác minh khỏi sai/bỏ qua, câu ôn tức thì không tăng điểm', () => {
  const stats = calculateQuizSessionStats([shuffled, shuffled, shuffled, shuffled, {...shuffled, instantRepeat:true}],
    {0:correct, 1:wrong, 2:{...correct, selectedOptionId:'not-found'}, 4:correct});
  assert.deepEqual(stats, {correct:1, wrong:1, unattempted:1, score:4, invalid:[2]});
});
test('payload chỉ ID và revision, admin chỉ sửa canonical cùng phiên bản', () => {
  const payload = quizAttemptIdentity(shuffled, 'tcp-id');
  assert.equal(payload.selectedOptionId, 'tcp-id');
  assert.deepEqual(payload, {selectedOptionId:'tcp-id',questionRevision:2});
  assert.equal(quizAttemptIdentity(shuffled).selectedOptionId, null);
  assert.equal(canEditQuizQuestion(shuffled, q), true);
  assert.equal(canEditQuizQuestion(shuffled, {...q, content_revision:3}), false);
  assert.equal(canEditQuizQuestion({...q, content_hash:'old'}, {...q, content_hash:'new'}), false);
});
