import test from "node:test";
import assert from "node:assert/strict";
import { applySkipIfUnanswered, canSubmitOptionClick } from "../src/lib/quizProgressUtils.js";

test("Trong 3 giây đầu chỉ xác nhận hai lần bấm cùng đáp án", () => {
  const first = { index: 1, at: 1100 };
  assert.equal(canSubmitOptionClick(1000, null, 1, 1100), false);
  assert.equal(canSubmitOptionClick(1000, first, 2, 1200), false);
  assert.equal(canSubmitOptionClick(1000, first, 1, 1600), true);
  assert.equal(canSubmitOptionClick(1000, first, 1, 3999), true);
  assert.equal(canSubmitOptionClick(1000, null, 1, 3999), false);
  assert.equal(canSubmitOptionClick(1000, null, 2, 4000), true);
});

test("applySkipIfUnanswered KHÔNG ghi đè câu đã trả lời đúng (kể cả khi isAnswered state bị trễ)", () => {
  const quizProgress = {
    0: {
      selectedOption: "Đáp án A",
      isAnswered: true,
      isCorrect: true,
      timeSpent: 5,
      isSkipped: false,
    },
  };

  const result = applySkipIfUnanswered({
    quizProgress,
    currentQuestionIndex: 0,
    isAnswered: false, // Giả lập state UI chưa kịp đồng bộ
    timePerQuestion: 5,
  });

  assert.equal(result.didSkip, false);
  assert.equal(result.nextProgress[0].isAnswered, true);
  assert.equal(result.nextProgress[0].isCorrect, true);
  assert.equal(result.nextProgress[0].isSkipped, false);
  assert.equal(result.nextProgress[0].selectedOption, "Đáp án A");
});

test("applySkipIfUnanswered đánh dấu isSkipped khi câu thực sự chưa trả lời và chưa bỏ qua", () => {
  const quizProgress = {};

  const result = applySkipIfUnanswered({
    quizProgress,
    currentQuestionIndex: 2,
    isAnswered: false,
    timePerQuestion: 12,
  });

  assert.equal(result.didSkip, true);
  assert.deepEqual(result.nextProgress[2], {
    isAnswered: false,
    isSkipped: true,
    timeSpent: 12,
  });
});

test("applySkipIfUnanswered không ghi đè lại câu đã đánh dấu isSkipped trước đó", () => {
  const quizProgress = {
    1: {
      isAnswered: false,
      isSkipped: true,
      timeSpent: 8,
    },
  };

  const result = applySkipIfUnanswered({
    quizProgress,
    currentQuestionIndex: 1,
    isAnswered: false,
    timePerQuestion: 20,
  });

  assert.equal(result.didSkip, false);
  assert.equal(result.nextProgress[1].timeSpent, 8);
});

import {burstClock,createCountdown,stepRating} from "../src/lib/quizCountdown.js";
import {resolveQuizKeyAction} from "../src/lib/quizKeyboardUtils.js";

test("Đổi mức nhớ từng bậc, giữ mã Quên và dừng tại hai đầu",()=>{
  assert.equal(stepRating(4,1,4),5);
  assert.equal(stepRating(4,-1,4),3);
  assert.equal(stepRating(3,-1,4),1);
  assert.equal(stepRating(3,-1,0),0);
  assert.equal(stepRating(0,1,0),3);
  assert.equal(stepRating(5,1,4),5);
  assert.equal(stepRating(1,-1,1),1);
});

function timerFixture() {
  let now = 0, advances = 0, shown;
  const pending = [];
  const timer = createCountdown(value => { shown = value; }, () => advances++, {
    now: () => now,
    schedule: fn => pending.push(fn),
    // Cố ý giữ callback cũ để mô phỏng sự kiện đã xếp hàng.
    clear: () => {},
  });
  return { timer, pending, move: ms => { now += ms; }, state: () => [shown, advances] };
}

test("Bấm Tiếp hủy hạn cũ, không tự nhảy thêm câu", () => {
  const {timer, pending, state, move} = timerFixture();
  timer.start();
  assert.deepEqual(state(), [3, 0]);
  move(1000);
  pending.shift()();
  assert.deepEqual(state(), [2, 0]);
  timer.cancel();
  move(3000);
  pending.shift()();
  assert.deepEqual(state(), [null, 0]);
});

test("Giữ thời gian khi rê chuột, đổi mức thay thế hẹn giờ và chỉ chuyển một lần", () => {
  const {timer, pending, state, move} = timerFixture();
  timer.start();
  move(800);
  timer.pause();
  move(4000);
  timer.resume();
  assert.deepEqual(state(), [3, 0]);
  timer.start(1200);
  move(200);
  pending.splice(0).forEach(fn => fn());
  assert.deepEqual(state(), [1, 0]);
  move(1000);
  pending.shift()();
  assert.deepEqual(state(), [null, 1]);
});

test("Chỉ chuyển ngay bằng phím phải khi đếm ngược sau trả lời",()=>{
  const args={key:"ArrowRight",isAnswered:true,autoNextCountdown:2};
  assert.equal(resolveQuizKeyAction(args).type,"advance_now");
  assert.equal(resolveQuizKeyAction({...args,autoNextCountdown:null}).type,"none");
  assert.equal(resolveQuizKeyAction({...args,altKey:true}).type,"none");
  assert.equal(resolveQuizKeyAction({...args,studyMode:"flashcard"}).type,"none");
});

test("Huy hiệu giữ thời gian còn lại khi hover và thêm ít nhất một giây sau chỉnh",()=>{
  let t=0;
  const auto=burstClock(true,()=>t);
  const manual=burstClock(false,()=>t);
  assert.equal(auto.remaining(),1200);
  assert.equal(manual.remaining(),3000);
  t=1100;
  auto.pause();
  t=2400;
  assert.equal(auto.remaining(),100);
  auto.change();
  manual.change();
  auto.resume();
  t=3200;
  assert.equal(auto.remaining(),200);
  assert.equal(manual.remaining(),200);
  auto.change();
  t=3400;
  assert.equal(manual.remaining(),0);
  assert.equal(auto.remaining(),800);
});
