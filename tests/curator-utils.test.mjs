import assert from "node:assert/strict";
import test from "node:test";
import {
  applyTheoryPatchToTopic,
  buildBatchCurateMessages,
  formatTopicTheoryForCurator,
  parseAndValidateBatchCurateJson,
} from "../src/lib/curatorUtils.js";

test("formatTopicTheoryForCurator xuất đủ thông tin chương, chuyên đề, nguyên lý và bẫy thi", () => {
  const text = formatTopicTheoryForCurator(
    { chapter: "Chủ đề 2: Tầng Liên kết Dữ liệu" },
    {
      topic: "Đóng khung và nhồi bit/byte",
      inheritsFrom: "Khái niệm Frame.",
      contextIntro: "Dữ liệu trùng <strong>FLAG</strong> cần xử lý.",
      corePrinciples: ["Chèn ESC trước FLAG hoặc ESC trong byte stuffing."],
      quickFormulas: "<p>Cờ HDLC: <code>01111110</code></p>",
      examTraps: ["Nhầm nhồi bit với nhồi byte."],
    }
  );
  assert.match(text, /CHƯƠNG: Chủ đề 2/);
  assert.match(text, /CHUYÊN ĐỀ: Đóng khung/);
  assert.match(text, /FLAG/);
  assert.match(text, /01111110/);
  assert.match(text, /Nhầm nhồi bit/);
});

test("buildBatchCurateMessages đính kèm nguyên văn lý thuyết và danh sách câu hỏi", () => {
  const msgs = buildBatchCurateMessages({
    subject: "Mạng Máy tính",
    chapter: "Chủ đề 2",
    topic: "Đóng khung",
    theoryText: "Cờ HDLC là 01111110.",
    batchQuestions: [
      {
        id: "q-1",
        question: "Cờ HDLC có dạng nào?",
        options: ["01111110", "10000001", "11111111", "00000000"],
        answer: "01111110",
        hint_text: "",
      },
    ],
  });
  assert.equal(msgs.length, 2);
  assert.equal(msgs[0].role, "system");
  assert.match(msgs[1].content, /Cờ HDLC là 01111110/);
  assert.match(msgs[1].content, /id: q-1/);
});

test("parseAndValidateBatchCurateJson giữ nguyên gốc khi needs_rewrite=false và đóng gói hint_v3 chuẩn", () => {
  const orig = [
    {
      id: "q-1",
      chapter: "Chủ đề 2",
      topic: "Đóng khung",
      question: "Cờ HDLC là gì?",
      options: ["01111110", "10000001", "11111111", "00000000"],
      answer: "01111110",
    },
  ];
  const raw = JSON.stringify({
    items: [
      {
        id: "q-1",
        needs_rewrite: false,
        rewrite_reason: "",
        question: "AI định sửa bừa",
        options: ["x", "y", "z", "w"],
        answerIndex: 2,
        question_highlight: "<strong>Cờ HDLC</strong> là gì?",
        option_hints: [
          "Đúng: 01111110 gồm 0, sáu bit 1 và 0.",
          "Sai: Đảo bit không phải cờ chuẩn.",
          "Sai: Tám bit 1 không phân biệt được ranh giới khung.",
          "Sai: Tám bit 0 dễ nhầm với vùng tín hiệu rảnh.",
        ],
        theory_covered: true,
        theory_missing_point: "",
      },
    ],
  });
  const { results, errors } = parseAndValidateBatchCurateJson(raw, orig);
  assert.equal(errors.length, 0);
  assert.equal(results.length, 1);
  assert.equal(results[0].question, "Cờ HDLC là gì?");
  assert.deepEqual(results[0].options, orig[0].options);
  assert.equal(results[0].answer, "01111110");
  const hint = JSON.parse(results[0].hint_text);
  assert.equal(hint.options.length, 4);
  assert.equal(hint.options[0].text, "01111110");
});

test("parseAndValidateBatchCurateJson từ chối chuỗi lỗi regex cũ và option trùng nhau", () => {
  const orig = [
    {
      id: "q-2",
      question: "Câu 2?",
      options: ["A1", "B1", "C1", "D1"],
      answer: "A1",
    },
  ];
  const badHint = JSON.stringify({
    items: [
      {
        id: "q-2",
        needs_rewrite: false,
        option_hints: [
          "Đúng: đáp án A1 chuẩn.",
          "Sai: Phương án này chứa chi tiết không chính xác (ng, th, nh) so với cơ chế chuẩn.",
          "Sai: không khớp nguyên lý.",
          "Sai: không khớp nguyên lý.",
        ],
      },
    ],
  });
  assert.equal(parseAndValidateBatchCurateJson(badHint, orig).errors.length, 1);

  const dupOpts = JSON.stringify({
    items: [
      {
        id: "q-2",
        needs_rewrite: true,
        question: "Câu 2 sửa?",
        options: ["Trùng", "trùng", "Khác 1", "Khác 2"],
        answerIndex: 0,
        option_hints: ["Đúng 1", "Sai 2", "Sai 3", "Sai 4"],
      },
    ],
  });
  assert.equal(parseAndValidateBatchCurateJson(dupOpts, orig).errors.length, 1);
});

test("applyTheoryPatchToTopic chỉ thêm ý mới chưa trùng và giữ nguyên quickChecks", () => {
  const topicData = {
    topic: "Test",
    order: 3,
    diagramKey: "diag_1",
    corePrinciples: ["Ý đã có."],
    quickFormulas: "<p>F1</p>",
    examTraps: ["Bẫy đã có."],
    quickChecks: [{ question: "QC1" }],
  };
  const out = applyTheoryPatchToTopic(topicData, {
    addPrinciples: [
      { position: "end", text: "Ý đã có." },
      { position: "end", text: "Ý mới." },
    ],
    addExamTraps: ["Bẫy mới."],
    appendQuickFormulas: "<p>F2</p>",
  });
  assert.equal(out.addedPrinciples, 1);
  assert.equal(out.addedTraps, 1);
  assert.equal(out.appendedFormulas, true);
  assert.equal(out.updatedTopic.order, 3);
  assert.equal(out.updatedTopic.diagramKey, "diag_1");
  assert.equal(out.updatedTopic.quickChecks.length, 1);
  assert.deepEqual(out.updatedTopic.corePrinciples, ["Ý đã có.", "Ý mới."]);
});
