/**
 * Kiểm thử đơn vị cho các hàm thuần trong `src/lib/historyUtils.js`.
 * Đảm bảo cơ chế lưu `selectedText` và đối chiếu `resolveHistoryChoiceIndex`
 * không bị lệch đáp án khi client xáo trộn mảng `options`.
 */

import test from "node:test";
import assert from "node:assert/strict";
import {
  serializeAttemptQuestions,
  resolveHistoryChoiceIndex,
} from "../src/lib/historyUtils.js";

test("serializeAttemptQuestions: trả về mảng rỗng khi đầu vào không hợp lệ", () => {
  assert.deepEqual(serializeAttemptQuestions(null, {}), []);
  assert.deepEqual(serializeAttemptQuestions(undefined, {}), []);
});

test("serializeAttemptQuestions: lưu đúng selected index và selectedText theo options đã xáo trộn", () => {
  const questions = [
    { id: "q1", options: ["C", "A", "D", "B"] },
    { id: "q2", options: ["Đáp án 1", "Đáp án 2"] },
    { id: "q3", options: ["X", "Y"] },
  ];
  const progress = {
    0: { isAnswered: true, selectedOption: "A" },
    1: { isAnswered: false, selectedOption: null },
    2: { isAnswered: true, selectedOption: "" },
  };

  const result = serializeAttemptQuestions(questions, progress);
  assert.deepEqual(result, [
    { id: "q1", selected: 1, selectedText: "A" },
    { id: "q2", selected: -1, selectedText: null },
    { id: "q3", selected: -1, selectedText: null },
  ]);
});

test("resolveHistoryChoiceIndex: khớp chính xác selectedText bất kể thứ tự xáo trộn", () => {
  const dbOptions = ["A", "B", "C", "D"];
  // Khi thi, "A" nằm ở vị trí 1 sau khi shuffle nên selected = 1,
  // nhưng đối chiếu lại dbOptions gốc phải trả về index 0.
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 1, selectedText: "A" }),
    0
  );
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 0, selectedText: "D" }),
    3
  );
});

test("resolveHistoryChoiceIndex: ưu tiên selectedText null (bỏ qua) ngay cả khi selected hợp lệ", () => {
  const dbOptions = ["A", "B", "C", "D"];
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 2, selectedText: null }),
    -1
  );
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 2, selectedText: "" }),
    -1
  );
});

test("resolveHistoryChoiceIndex: fallback stripHTMLTags khi khác biệt thẻ HTML hoặc &nbsp;", () => {
  const dbOptions = [
    "<p>Tầng&nbsp;<b>Transport</b></p>",
    "<span>Tầng Network</span>",
  ];
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, {
      selected: 1,
      selectedText: "  Tầng Transport  ",
    }),
    0
  );
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, {
      selected: 0,
      selectedText: "Không tồn tại",
    }),
    -1
  );
});

test("resolveHistoryChoiceIndex: tương thích ngược bản ghi cũ chưa có trường selectedText", () => {
  const dbOptions = ["Opt 0", "Opt 1", "Opt 2"];
  assert.equal(resolveHistoryChoiceIndex(dbOptions, { selected: 2 }), 2);
  assert.equal(resolveHistoryChoiceIndex(dbOptions, { selected: -1 }), -1);
  assert.equal(resolveHistoryChoiceIndex(dbOptions, { selected: 5 }), -1);
  assert.equal(resolveHistoryChoiceIndex([], { selected: 0 }), -1);
  assert.equal(resolveHistoryChoiceIndex(dbOptions, null), -1);
});
