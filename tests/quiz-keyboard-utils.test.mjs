import test from "node:test";
import assert from "node:assert/strict";
import {
  getNextFocusedOptionIndex,
  resolveQuizKeyAction,
} from "../src/lib/quizKeyboardUtils.js";

test("getNextFocusedOptionIndex di chuyển vòng tròn theo cả 4 phím mũi tên", () => {
  assert.equal(getNextFocusedOptionIndex(null, "ArrowDown", 4), 0);
  assert.equal(getNextFocusedOptionIndex(null, "ArrowRight", 4), 0);
  assert.equal(getNextFocusedOptionIndex(0, "ArrowDown", 4), 1);
  assert.equal(getNextFocusedOptionIndex(3, "ArrowRight", 4), 0);

  assert.equal(getNextFocusedOptionIndex(null, "ArrowUp", 4), 3);
  assert.equal(getNextFocusedOptionIndex(null, "ArrowLeft", 4), 3);
  assert.equal(getNextFocusedOptionIndex(2, "ArrowUp", 4), 1);
  assert.equal(getNextFocusedOptionIndex(0, "ArrowLeft", 4), 3);

  assert.equal(getNextFocusedOptionIndex(0, "ArrowDown", 0), null);
});

test("resolveQuizKeyAction xác nhận đáp án đang focus bằng Space và Enter", () => {
  assert.deepEqual(
    resolveQuizKeyAction({
      key: " ",
      code: "Space",
      optionsCount: 4,
      focusedOptionIndex: 2,
      studyMode: "practice",
      isAnswered: false,
      autoNextCountdown: null,
    }),
    { type: "answer_option", index: 2 }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "Enter",
      code: "Enter",
      optionsCount: 4,
      focusedOptionIndex: 1,
      studyMode: "exam",
      isAnswered: false,
      autoNextCountdown: null,
    }),
    { type: "answer_option", index: 1 }
  );
});

test("resolveQuizKeyAction giữ nguyên hành vi Space và Enter khi chưa focus đáp án", () => {
  assert.deepEqual(
    resolveQuizKeyAction({
      key: " ",
      code: "Space",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: true,
      autoNextCountdown: 2,
    }),
    { type: "cancel_auto_next", checkSelection: true }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: " ",
      code: "Space",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: true,
      autoNextCountdown: null,
    }),
    { type: "next", checkSelection: true }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "Enter",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: true,
      autoNextCountdown: null,
      isInteractiveElementFocused: true,
    }),
    { type: "none" }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "Enter",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: true,
      autoNextCountdown: null,
      isInteractiveElementFocused: false,
    }),
    { type: "next", checkSelection: false }
  );
});

test("resolveQuizKeyAction bỏ qua phím mũi tên khi đã trả lời practice, flashcard hoặc giữ phím bổ trợ", () => {
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "ArrowDown",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: true,
    }),
    { type: "none" }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "ArrowUp",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "flashcard",
      isAnswered: false,
    }),
    { type: "none" }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "ArrowRight",
      ctrlKey: true,
      optionsCount: 4,
      focusedOptionIndex: 0,
      studyMode: "practice",
      isAnswered: false,
    }),
    { type: "none" }
  );
});

test("resolveQuizKeyAction tương thích ngược đầy đủ với các phím tắt A-D, 1-4, P, N", () => {
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "3",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: false,
    }),
    { type: "answer_option", index: 2 }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "D",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "exam",
      isAnswered: false,
    }),
    { type: "answer_option", index: 3 }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "p",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: false,
    }),
    { type: "previous" }
  );

  assert.deepEqual(
    resolveQuizKeyAction({
      key: "N",
      optionsCount: 4,
      focusedOptionIndex: null,
      studyMode: "practice",
      isAnswered: false,
    }),
    { type: "next", checkSelection: false }
  );
});

test("resolveQuizKeyAction cho phép bấm 1-4 đánh giá lại SM-2 sau khi trả lời hoặc lật Flashcard", () => {
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "1",
      optionsCount: 4,
      studyMode: "practice",
      isAnswered: true,
    }),
    { type: "rate_sm2", quality: 1 }
  );
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "2",
      optionsCount: 4,
      studyMode: "practice",
      isAnswered: true,
    }),
    { type: "rate_sm2", quality: 3 }
  );
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "3",
      optionsCount: 4,
      studyMode: "flashcard",
      isAnswered: false,
      flashcardRevealed: true,
    }),
    { type: "rate_sm2", quality: 4 }
  );
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "4",
      optionsCount: 4,
      studyMode: "flashcard",
      isAnswered: false,
      flashcardRevealed: true,
    }),
    { type: "rate_sm2", quality: 5 }
  );

  // Khi chưa lật thẻ Flashcard, phím 1-4 không kích hoạt đánh giá SM-2
  assert.deepEqual(
    resolveQuizKeyAction({
      key: "2",
      optionsCount: 4,
      studyMode: "flashcard",
      isAnswered: false,
      flashcardRevealed: false,
    }),
    { type: "none" }
  );
});
