import assert from "node:assert/strict";
import test from "node:test";
import {
  buildTheoryLinkBatchMessages,
  extractTopicAnchors,
  parseAndValidateTheoryLinkJson,
  resolveQuestionTheoryRefs,
} from "../src/lib/theoryAnchorUtils.js";

const SAMPLE_CURRICULUM = [
  {
    stage: 1,
    slug: "ch1",
    chapter: "Chủ đề 1: Tổng quan Mạng",
    topics: [
      {
        order: 1,
        topic: "Giao thức và chuẩn hóa",
        corePrinciples: [
          "Giao thức gồm 3 yếu tố: Cú pháp, Ngữ nghĩa và Định thời.",
          "IETF phát hành RFC; IEEE chuẩn hóa 802.3 Ethernet và 802.11 Wi-Fi.",
        ],
        quickFormulas: "<table><tr><td>IETF</td><td>RFC</td></tr></table>",
        examTraps: ["Nhầm lẫn IETF với IEEE."],
      },
    ],
  },
];

test("extractTopicAnchors sinh đúng mã p1..pN, f1, t1..tM", () => {
  const anchors = extractTopicAnchors(SAMPLE_CURRICULUM[0].topics[0]);
  assert.deepEqual(
    anchors.map((a) => `${a.anchor}:${a.badge}`),
    ["p1:P1", "p2:P2", "f1:F", "t1:T1"]
  );
  assert.equal(anchors[0].kind, "principle");
  assert.equal(anchors[2].kind, "formula");
  assert.equal(anchors[3].kind, "trap");
});

test("resolveQuestionTheoryRefs ưu tiên theory_refs và fallback selectBestPrinciple khi rỗng", () => {
  const qWithRef = {
    chapter: "Chủ đề 1: Tổng quan Mạng",
    topic: "Giao thức và chuẩn hóa",
    question: "Tổ chức nào ban hành RFC?",
    answer: "IETF",
    theory_refs: JSON.stringify([
      {
        chapter: "Chủ đề 1: Tổng quan Mạng",
        topic: "Giao thức và chuẩn hóa",
        anchor: "p2",
        quote: "IETF phát hành loạt tài liệu RFC.",
      },
    ]),
  };
  const resolved = resolveQuestionTheoryRefs(qWithRef, SAMPLE_CURRICULUM);
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].anchor, "p2");
  assert.equal(resolved[0].badge, "P2");
  assert.equal(resolved[0].quote, "IETF phát hành loạt tài liệu RFC.");

  const qNoRef = {
    chapter: "Chủ đề 1: Tổng quan Mạng",
    topic: "Giao thức và chuẩn hóa",
    question: "Tổ chức nào chuẩn hóa 802.3 Ethernet và RFC?",
    answer: "IEEE và IETF",
    theory_refs: "[]",
  };
  const fallback = resolveQuestionTheoryRefs(qNoRef, SAMPLE_CURRICULUM);
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0].anchor, "p2");
});

test("buildTheoryLinkBatchMessages đính kèm đầy đủ danh sách mã neo", () => {
  const anchors = extractTopicAnchors(SAMPLE_CURRICULUM[0].topics[0]);
  const msgs = buildTheoryLinkBatchMessages({
    subject: "Mạng Máy tính",
    chapter: "Chủ đề 1",
    topic: "Giao thức và chuẩn hóa",
    anchors,
    batchQuestions: [
      { id: "q1", question: "RFC do ai ban hành?", options: ["IETF", "ISO", "IEEE", "ITU"], answer: "IETF" },
    ],
  });
  assert.equal(msgs.length, 2);
  assert.match(msgs[1].content, /\[p1\]/);
  assert.match(msgs[1].content, /\[f1\]/);
  assert.match(msgs[1].content, /\[t1\]/);
  assert.match(msgs[1].content, /id: q1/);
});

test("parseAndValidateTheoryLinkJson lọc chặt mã neo hợp lệ và từ chối mã ảo", () => {
  const validSet = new Set(["p1", "p2", "f1", "t1"]);
  const raw = JSON.stringify({
    items: [
      { id: "q1", anchors: ["[P2]", "p99", "t1", "f1"], quote: "IETF ban hành RFC." },
      { id: "q2", anchors: ["p99"], quote: "Không hợp lệ." },
    ],
  });
  const { results, errors } = parseAndValidateTheoryLinkJson(
    raw,
    [{ id: "q1" }, { id: "q2" }],
    validSet,
    "Chủ đề 1: Tổng quan Mạng",
    "Giao thức và chuẩn hóa"
  );
  assert.equal(results.length, 1);
  assert.deepEqual(
    results[0].refs.map((r) => r.anchor),
    ["p2", "t1"]
  );
  assert.equal(errors.length, 1);
  assert.equal(errors[0].id, "q2");
});
