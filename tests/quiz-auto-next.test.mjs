import test from "node:test";
import assert from "node:assert/strict";
import { applySkipIfUnanswered, canSubmitOptionClick } from "../src/lib/quizProgressUtils.js";

test("Trong 3 giây đầu chỉ xác nhận hai lần bấm nhanh cùng đáp án", () => {
  const first = { index: 1, at: 1100 };
  assert.equal(canSubmitOptionClick(1000, null, 1, 1100), false);
  assert.equal(canSubmitOptionClick(1000, first, 2, 1200), false);
  assert.equal(canSubmitOptionClick(1000, first, 1, 1600), true);
  assert.equal(canSubmitOptionClick(1000, first, 1, 1601), false);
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
