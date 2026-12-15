import test from "node:test";
import assert from "node:assert/strict";
import { applySkipIfUnanswered } from "../src/lib/quizProgressUtils.js";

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
