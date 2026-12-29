import test from "node:test";
import assert from "node:assert/strict";

import {
  makeTheoryOverrideId,
  applyTheoryOverrides,
  applyTheoryPatch,
  mergeReadTopicsMaps,
  mergeQuickChecksMaps,
  mergeQuizSessionEntries,
  reconcileTheoryProgressFromChecks,
} from "../src/lib/theorySync.js";
import { isValidHttpUrl } from "../src/lib/aiClient.js";
import {
  buildTheoryTutorMessages,
  buildTheoryEditSuggestionMessages,
  parseTheorySuggestionJson,
} from "../src/lib/aiPrompts.js";

test("makeTheoryOverrideId chuẩn hóa subject và giữ nguyên chapter/topic", () => {
  assert.equal(
    makeTheoryOverrideId("  Mạng Máy Tính ", "Chương 1", "Nút cổ chai"),
    "mạng máy tính|||Chương 1|||Nút cổ chai"
  );
});

test("applyTheoryOverrides ghi đè đúng chuyên đề, giữ bản gốc _original và tương thích bản ghi cũ thiếu context_intro", () => {
  const curriculum = [
    {
      stage: 1,
      chapter: "Chương 1",
      topics: [
        {
          topic: "Thông lượng",
          order: 1,
          inheritsFrom: "Gốc",
          contextIntro: "Mở đầu gốc của Thông lượng.",
          corePrinciples: ["Ý gốc"],
          quickFormulas: "$R$",
          examTraps: ["Bẫy gốc"],
        },
        {
          topic: "Độ trễ",
          order: 2,
          inheritsFrom: "Gốc 2",
          contextIntro: "Mở đầu gốc của Độ trễ.",
          corePrinciples: ["Ý gốc 2"],
          quickFormulas: "$d$",
          examTraps: ["Bẫy gốc 2"],
        },
      ],
    },
  ];

  const merged = applyTheoryOverrides(curriculum, [
    {
      chapter: "Chương 1",
      topic: "Thông lượng",
      inherits_from: "Đã cập nhật",
      context_intro: "Mở đầu đã tùy chỉnh.",
      core_principles: JSON.stringify(["Ý mới 1", "Ý mới 2"]),
      quick_formulas: "$\\min(R_1, R_2)$",
      exam_traps: JSON.stringify(["Bẫy mới"]),
      updated_by: "Admin",
      updated_at: "2026-12-28T10:00:00.000Z",
    },
    {
      chapter: "Chương 1",
      topic: "Độ trễ",
      inherits_from: "Ghi đè cũ",
      context_intro: null,
      core_principles: JSON.stringify(["Ý mới 2"]),
      quick_formulas: "$d_{trans}$",
      exam_traps: JSON.stringify(["Bẫy mới 2"]),
      updated_by: "Admin",
      updated_at: "2026-12-27T10:00:00.000Z",
    },
  ]);

  const item = merged[0].topics[0];
  assert.equal(item.inheritsFrom, "Đã cập nhật");
  assert.equal(item.contextIntro, "Mở đầu đã tùy chỉnh.");
  assert.deepEqual(item.corePrinciples, ["Ý mới 1", "Ý mới 2"]);
  assert.equal(item.quickFormulas, "$\\min(R_1, R_2)$");
  assert.equal(item._isCustomized, true);
  assert.equal(item._updatedBy, "Admin");
  assert.equal(item._original.inheritsFrom, "Gốc");
  assert.equal(item._original.contextIntro, "Mở đầu gốc của Thông lượng.");
  // Bản ghi cũ chưa có cột context_intro (null) phải giữ nguyên mở đầu gốc
  assert.equal(merged[0].topics[1].contextIntro, "Mở đầu gốc của Độ trễ.");
  // Không biến đổi object gốc
  assert.equal(curriculum[0].topics[0].inheritsFrom, "Gốc");
});

test("mergeReadTopicsMaps, mergeQuickChecksMaps và mergeQuizSessionEntries hợp nhất đúng", () => {
  const mergedRead = mergeReadTopicsMaps({ a: true, b: false }, { c: true });
  assert.deepEqual(mergedRead, { c: true, a: true });

  const mergedChecks = mergeQuickChecksMaps(
    { t1: { 0: 2 }, t2: { 0: 1 } },
    { t1: { 0: 0, 1: 3 } }
  );
  assert.deepEqual(mergedChecks, { t1: { 0: 0, 1: 3 }, t2: { 0: 1 } });

  const mergedSessions = mergeQuizSessionEntries(
    [{ key: "k1", session: { updatedAt: 100 }, updatedAt: 100 }],
    [
      { key: "k1", session: { updatedAt: 250 }, updatedAt: 250 },
      { key: "k2", session: { updatedAt: 200 }, updatedAt: 200 },
    ]
  );
  assert.equal(mergedSessions.length, 2);
  assert.equal(mergedSessions[0].key, "k1");
  assert.equal(mergedSessions[0].session.updatedAt, 250);
  assert.equal(mergedSessions[1].key, "k2");
});

test("buildTheoryTutorMessages và buildTheoryEditSuggestionMessages chèn đúng ngữ cảnh", () => {
  const topicData = {
    topic: "Thông lượng",
    inheritsFrom: "Chuyển mạch gói",
    corePrinciples: ["Tính theo nút cổ chai."],
    quickFormulas: "$T = F / \\min(R)$",
    examTraps: ["Nhầm MB với Mb"],
  };

  const tutorMsgs = buildTheoryTutorMessages({
    subject: "Mạng máy tính",
    chapter: "Chương 1",
    topicData,
    userMessage: "Giải thích dễ hiểu hơn",
  });
  assert.ok(tutorMsgs[0].content.includes("Thông lượng"));
  assert.ok(tutorMsgs[0].content.includes("Nhầm MB với Mb"));
  assert.equal(tutorMsgs[1].content, "Giải thích dễ hiểu hơn");

  const editMsgs = buildTheoryEditSuggestionMessages({
    subject: "Mạng máy tính",
    chapter: "Chương 1",
    topicData,
    instruction: "Thêm ví dụ 4 MB",
  });
  assert.ok(editMsgs[0].content.includes("changeSummary"));
  assert.ok(editMsgs[1].content.includes("Thêm ví dụ 4 MB"));
});

test("parseTheorySuggestionJson đọc được JSON thuần, markdown fence và từ chối chuỗi lỗi", () => {
  const fenced = "```json\n" + JSON.stringify({
    inheritsFrom: "Kế thừa",
    corePrinciples: ["A", "  B  ", ""],
    quickFormulas: "$x$",
    examTraps: ["Trap 1"],
    changeSummary: "Thêm ví dụ",
  }) + "\n```";

  const parsed = parseTheorySuggestionJson(fenced);
  assert.equal(parsed.inheritsFrom, "Kế thừa");
  assert.deepEqual(parsed.corePrinciples, ["A", "B"]);
  assert.equal(parsed.changeSummary, "Thêm ví dụ");

  assert.equal(parseTheorySuggestionJson("không phải json"), null);
});

test("isValidHttpUrl chặn giá trị AI_BASE_URL sai định dạng", () => {
  assert.equal(isValidHttpUrl("https://muse.sqtt.site/v1"), true);
  assert.equal(isValidHttpUrl("http://127.0.0.1:18610/v1"), true);
  assert.equal(isValidHttpUrl("cd /mnt/Data-SSD/personal/quiz"), false);
  assert.equal(isValidHttpUrl(""), false);
});

test("parseTheorySuggestionJson và applyTheoryPatch giữ nguyên phần không sửa và sinh diffs đúng", () => {
  const current = {
    inheritsFrom: "Đóng khung, CRC",
    contextIntro: "Mở đầu gốc.",
    corePrinciples: ["Ý 0 gốc", "Ý 1 gốc"],
    quickFormulas: "<table>A</table>",
    examTraps: ["Bẫy 0 gốc"],
  };

  const patchText = JSON.stringify({
    changeSummary: "Chèn câu dẫn nhập đầu bài và thêm 1 bẫy thi",
    inheritsFrom: null,
    contextIntro: "Mở đầu mới dễ hiểu hơn.",
    addPrinciples: [{ position: "start", text: "Mục tiêu: hiểu rõ Ethernet II." }],
    replacePrinciples: [{ index: 1, text: "Ý 1 đã làm rõ" }],
    removePrincipleIndexes: [],
    appendQuickFormulas: "<p>Mẹo nhớ 48-bit.</p>",
    replaceQuickFormulas: null,
    addExamTraps: ["Nhầm MAC Unicast và Multicast"],
    replaceExamTraps: [],
  });

  const parsed = parseTheorySuggestionJson(patchText);
  assert.equal(parsed.mode, "patch");

  const result = applyTheoryPatch(current, parsed);
  assert.equal(result.mode, "patch");
  assert.equal(result.nextData.inheritsFrom, "Đóng khung, CRC");
  assert.equal(result.nextData.contextIntro, "Mở đầu mới dễ hiểu hơn.");
  assert.deepEqual(result.nextData.corePrinciples, [
    "Mục tiêu: hiểu rõ Ethernet II.",
    "Ý 0 gốc",
    "Ý 1 đã làm rõ",
  ]);
  assert.ok(result.nextData.quickFormulas.includes("<table>A</table>"));
  assert.ok(result.nextData.quickFormulas.includes("Mẹo nhớ 48-bit."));
  assert.deepEqual(result.nextData.examTraps, [
    "Bẫy 0 gốc",
    "Nhầm MAC Unicast và Multicast",
  ]);
  assert.equal(result.diffs.length, 5);
  assert.ok(result.diffs.some((d) => d.field === "contextIntro" && d.fieldLabel === "Mở đầu & Đặt vấn đề"));
  assert.ok(result.diffs.some((d) => d.type === "added" && d.field === "corePrinciples"));
  assert.ok(result.diffs.some((d) => d.type === "modified" && d.before === "Ý 1 gốc"));
  // Không biến đổi mảng gốc
  assert.equal(current.corePrinciples.length, 2);
});

test("reconcileTheoryProgressFromChecks tự động bù dấu tích khi đã đúng 100% Quick Check", () => {
  const curriculum = [
    {
      chapter: "Chương 2",
      topics: [
        {
          topic: "Ethernet",
          quickChecks: [{ answerIndex: 1 }, { answerIndex: 1 }],
        },
        {
          topic: "Switch",
          quickChecks: [{ answerIndex: 0 }, { answerIndex: 2 }],
        },
      ],
    },
  ];

  const checks = {
    "Chương 2|||Ethernet": { 0: 1, 1: 1 }, // đạt 2/2 -> phải đánh dấu true
    "Chương 2|||Switch": { 0: 0, 1: 1 }, // mới đúng 1/2 -> giữ false
  };

  const { readTopicsMap, repairedCount } = reconcileTheoryProgressFromChecks(
    curriculum,
    {},
    checks
  );
  assert.equal(repairedCount, 1);
  assert.equal(readTopicsMap["Chương 2|||Ethernet"], true);
  assert.equal(readTopicsMap["Chương 2|||Switch"], undefined);
});
