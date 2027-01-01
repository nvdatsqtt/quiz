import test from "node:test";
import assert from "node:assert/strict";
import {
  buildEditedOptionIdMapping,
  canPreserveEditedOptionId,
  createOptionEditBasis,
  reconcileHintV3ForQuestionEdit,
  resetEditedOptionPreservations,
} from "../src/lib/questionOptionEditMapping.js";

const question = {
  question: "Câu hỏi fixture?",
  options: ["Mệnh đề A", "Mệnh đề B", "Mệnh đề C", "Mệnh đề D"],
  answer: "Mệnh đề B",
  option_ids: ["id-a", "id-b", "id-c", "id-d"],
  correct_option_id: "id-b",
  content_revision: 1,
};
const basis = createOptionEditBasis(question);

test("chụp basis canon độc lập với form và bỏ mapping cho câu legacy/metadata lỗi", () => {
  assert.deepEqual(basis, { options: question.options, ids: question.option_ids });
  assert.notEqual(basis.options, question.options);
  assert.notEqual(basis.ids, question.option_ids);
  assert.equal(createOptionEditBasis({ ...question, option_ids: null }), null);
  assert.equal(createOptionEditBasis({ ...question, correct_option_id: "id-not-in-question" }), null);
  // ID đáp án là nguồn chuẩn; text dư thừa từ view không quyết định danh tính.
  assert.deepEqual(createOptionEditBasis({ ...question, answer: "văn bản cũ" }), basis);
  assert.equal(buildEditedOptionIdMapping(null, question.options, [true]), undefined);
});

test("trùng nguyên văn giữ ID tự động dù đổi vị trí; không tự giữ khi sửa chữ/markup", () => {
  assert.deepEqual(buildEditedOptionIdMapping(basis, ["Mệnh đề D", "Mệnh đề B", "Mệnh đề A", "Mệnh đề C"]), ["id-d", "id-b", "id-a", "id-c"]);
  const next = ["Mệnh đề A (viết khác)", "Mệnh đề B", "Mệnh đề C ", "<strong>Mệnh đề D</strong>"];
  assert.deepEqual(buildEditedOptionIdMapping(basis, next), [null, "id-b", null, null]);
  assert.deepEqual(buildEditedOptionIdMapping(basis, next, [true, false, true, false]), ["id-a", "id-b", "id-c", null]);
  assert.equal(canPreserveEditedOptionId(basis, next, 0), true);
  assert.equal(canPreserveEditedOptionId(basis, next, 1), false);
});

test("ID trùng nguyên văn ở vị trí khác được ưu tiên; checkbox không chiếm lại ID đó", () => {
  const next = ["Nội dung mới A", "Mệnh đề A", "Mệnh đề C", "Mệnh đề D"];
  assert.equal(canPreserveEditedOptionId(basis, next, 0), false);
  assert.equal(canPreserveEditedOptionId(basis, next, 1), false);
  assert.deepEqual(buildEditedOptionIdMapping(basis, next, [true, true, false, false]), [null, "id-a", "id-c", "id-d"]);
  // Trùng phương án sẽ bị API từ chối, helper không phát lại cùng ID hai lần.
  const duplicated = buildEditedOptionIdMapping(basis, ["Mệnh đề A", "Mệnh đề A", "Mệnh đề C"], [false, true]);
  assert.deepEqual(duplicated, ["id-a", null, "id-c"]);
  assert.equal(new Set(duplicated.filter(Boolean)).size, duplicated.filter(Boolean).length);
});

test("phương án mới không có slot ID cũ; bỏ phương án không dùng lại ID cũ", () => {
  assert.deepEqual(buildEditedOptionIdMapping(basis, ["Mệnh đề A", "Mệnh đề D"]), ["id-a", "id-d"]);
  const next = [...question.options, "Mệnh đề E"];
  assert.equal(canPreserveEditedOptionId(basis, next, 4), false);
  assert.deepEqual(buildEditedOptionIdMapping(basis, next, [false, false, false, false, true]), ["id-a", "id-b", "id-c", "id-d", null]);
});

test("sửa lại chữ hoặc xung đột slot làm mất xác nhận cùng mệnh đề", () => {
  const first = ["A đã sửa", "B đã sửa", "Mệnh đề C", "Mệnh đề D"];
  const confirmed = [true, true, false, false];
  const changedAgain = ["A sửa lần hai", first[1], first[2], first[3]];
  assert.deepEqual(resetEditedOptionPreservations(basis, changedAgain, confirmed, 0), [false, true, false, false]);
  const conflict = [first[0], "Mệnh đề A", first[2], first[3]];
  assert.deepEqual(resetEditedOptionPreservations(basis, conflict, confirmed, 1), [false, false, false, false]);
  assert.equal(canPreserveEditedOptionId(basis, ["", ...first.slice(1)], 0), false);
});

test("reconcileHintV3ForQuestionEdit đồng bộ question_highlight khi chỉ sửa đề bài", () => {
  const hintV3 = JSON.stringify({
    question_highlight: "Theo giáo trình <strong>MMT.pdf</strong>, Câu hỏi fixture?",
    options: [
      { text: "Mệnh đề A", hint: "Giải thích A" },
      { text: "<strong>Mệnh đề B</strong>", hint: "Giải thích B" },
      { text: "Mệnh đề C", hint: "Giải thích C" },
      { text: "Mệnh đề D", hint: "Giải thích D" },
    ],
  });
  const next = reconcileHintV3ForQuestionEdit({
    hintText: hintV3,
    newQuestion: "Câu hỏi fixture?",
    basis,
    newOptions: question.options,
    preserveEditedOptionIds: [false, false, false, false],
  });
  const parsed = JSON.parse(next);
  assert.equal(parsed.question_highlight, "Câu hỏi fixture?");
  assert.equal(parsed.options[1].text, "<strong>Mệnh đề B</strong>");
  assert.equal(parsed.options[1].hint, "Giải thích B");
});

test("reconcileHintV3ForQuestionEdit giữ highlight gốc khi không sửa đề bài và đồng bộ phương án giữ ID", () => {
  const hintV3 = JSON.stringify({
    question_highlight: "<strong>Câu hỏi</strong> fixture?",
    options: question.options.map((text) => ({ text, hint: `Giải thích ${text}` })),
  });
  const unchanged = reconcileHintV3ForQuestionEdit({
    hintText: hintV3,
    newQuestion: "Câu hỏi fixture?",
    basis,
    newOptions: question.options,
    preserveEditedOptionIds: [false, false, false, false],
  });
  assert.equal(unchanged, hintV3);

  const editedOpts = ["Mệnh đề A (đã sửa)", "Mệnh đề B", "Mệnh đề C", "Mệnh đề D"];
  const updatedWithPreserve = JSON.parse(
    reconcileHintV3ForQuestionEdit({
      hintText: hintV3,
      newQuestion: "Câu hỏi fixture?",
      basis,
      newOptions: editedOpts,
      preserveEditedOptionIds: [true, false, false, false],
    })
  );
  assert.equal(updatedWithPreserve.question_highlight, "<strong>Câu hỏi</strong> fixture?");
  assert.equal(updatedWithPreserve.options[0].text, "Mệnh đề A (đã sửa)");
  assert.equal(updatedWithPreserve.options[0].hint, "Giải thích Mệnh đề A");

  // Không tick giữ ID -> giữ nguyên entry.text cũ để server validateCurrentHint vẫn chặn
  const withoutPreserve = reconcileHintV3ForQuestionEdit({
    hintText: hintV3,
    newQuestion: "Câu hỏi fixture?",
    basis,
    newOptions: editedOpts,
    preserveEditedOptionIds: [false, false, false, false],
  });
  assert.equal(withoutPreserve, hintV3);
});

test("reconcileHintV3ForQuestionEdit bỏ qua Hint v1 thuần và giá trị rỗng", () => {
  assert.equal(reconcileHintV3ForQuestionEdit({ hintText: "Giải thích thuần", newQuestion: "Mới?" }), "Giải thích thuần");
  assert.equal(reconcileHintV3ForQuestionEdit({ hintText: "", newQuestion: "Mới?" }), "");
  assert.equal(reconcileHintV3ForQuestionEdit({ hintText: null, newQuestion: "Mới?" }), null);
});
