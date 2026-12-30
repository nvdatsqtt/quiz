import test from "node:test";
import assert from "node:assert/strict";
import {
  assembleCurriculumFromDbRows,
  canHardDeleteBlock,
  computeReorderedBlocks,
  generateBlockAnchorCode,
  makeSeedBlockId,
  makeSeedChapterId,
  makeSeedTopicId,
} from "../src/lib/theoryDb.js";
import { extractTopicAnchors, resolveQuestionTheoryRefs } from "../src/lib/theoryAnchorUtils.js";

test("makeSeed* tạo khóa định danh ổn định và đúng quy ước", () => {
  const chId = makeSeedChapterId("mmt", "ch1");
  const tpId = makeSeedTopicId(chId, 2);
  const blkId = makeSeedBlockId(tpId, "p3");
  assert.equal(chId, "mmt_ch1");
  assert.equal(tpId, "mmt_ch1_t02");
  assert.equal(blkId, "mmt_ch1_t02__p3");
});

test("generateBlockAnchorCode sinh mã mới duy nhất và không trùng mã cũ", () => {
  const existing = new Set(["p1", "p2", "p3", "f1", "t1"]);
  const nextP = generateBlockAnchorCode("principle", existing);
  const nextF = generateBlockAnchorCode("formula", existing);
  const nextT = generateBlockAnchorCode("trap", existing);
  assert.match(nextP, /^p_[a-z0-9]{6}$/);
  assert.match(nextF, /^f_[a-z0-9]{6}$/);
  assert.match(nextT, /^t_[a-z0-9]{6}$/);
  assert.equal(existing.has(nextP), false);
});

test("assembleCurriculumFromDbRows lắp ráp tương thích ngược và ẩn block lưu trữ khi includeArchived=false", () => {
  const chapters = [
    {
      id: "mmt_ch1",
      subject: "Mạng Máy tính",
      stage: 1,
      slug: "ch1",
      short_title: "Chương 1",
      chapter: "Chủ đề 1: Tổng quan",
      inherits_from_stages: "[]",
    },
  ];
  const topics = [
    {
      id: "mmt_ch1_t01",
      chapter_id: "mmt_ch1",
      subject: "Mạng Máy tính",
      topic: "Giao thức",
      topic_order: 1,
      is_archived: 0,
      quick_checks_json: "[]",
    },
  ];
  const blocks = [
    { id: "b1", topic_id: "mmt_ch1_t01", kind: "principle", anchor_code: "p1", sort_order: 1, content: "Nguyên lý A", is_archived: 0 },
    { id: "b_new", topic_id: "mmt_ch1_t01", kind: "principle", anchor_code: "p_abc123", sort_order: 0, content: "Nguyên lý mới chèn đầu", is_archived: 0 },
    { id: "b_arch", topic_id: "mmt_ch1_t01", kind: "principle", anchor_code: "p2", sort_order: 2, content: "Nguyên lý cũ đã ẩn", is_archived: 1 },
    { id: "f1", topic_id: "mmt_ch1_t01", kind: "formula", anchor_code: "f1", sort_order: 0, content: "<table><tr><td>F</td></tr></table>", is_archived: 0 },
  ];

  const activeOnly = assembleCurriculumFromDbRows(chapters, topics, blocks, {
    includeArchived: false,
    linkCountsMap: new Map([["b1", 5]]),
  });
  assert.equal(activeOnly.length, 1);
  const tp = activeOnly[0].topics[0];
  assert.deepEqual(tp.corePrinciples, ["Nguyên lý mới chèn đầu", "Nguyên lý A"]);
  assert.equal(tp.principleBlocks.length, 2);
  assert.equal(tp.principleBlocks[1].id, "b1");
  assert.equal(tp.principleBlocks[1].linkedCount, 5);
  assert.equal(tp.linkedCountTotal, 5);

  const withArchived = assembleCurriculumFromDbRows(chapters, topics, blocks, { includeArchived: true });
  assert.equal(withArchived[0].topics[0].principleBlocks.length, 3);
  // Mảng chuỗi corePrinciples vẫn chỉ chứa block active
  assert.equal(withArchived[0].topics[0].corePrinciples.length, 2);
});

test("resolveQuestionTheoryRefs ưu tiên khớp chính xác blockId dù đã chèn đầu, đảo vị trí hoặc đổi tên chuyên đề", () => {
  const chapters = [
    {
      id: "mmt_ch1",
      subject: "Mạng Máy tính",
      stage: 1,
      slug: "ch1",
      short_title: "Chương 1",
      chapter: "Tên chương đã đổi mới",
    },
  ];
  const topics = [
    {
      id: "mmt_ch1_t01",
      chapter_id: "mmt_ch1",
      subject: "Mạng Máy tính",
      topic: "Tên chuyên đề đã đổi mới",
      topic_order: 1,
    },
  ];
  const blocks = [
    { id: "blk_new", topic_id: "mmt_ch1_t01", kind: "principle", anchor_code: "p_x1y2z3", sort_order: 0, content: "Nội dung mới chèn đầu", is_archived: 0 },
    { id: "mmt_ch1_t01__p1", topic_id: "mmt_ch1_t01", kind: "principle", anchor_code: "p1", sort_order: 1, content: "Nội dung gốc cần neo", is_archived: 0 },
  ];
  const curriculum = assembleCurriculumFromDbRows(chapters, topics, blocks);

  const question = {
    id: "q1",
    chapter: "Chủ đề 1: Tên cũ",
    topic: "Tên chuyên đề cũ",
    theory_refs: JSON.stringify([
      { blockId: "mmt_ch1_t01__p1", chapter: "Chủ đề 1: Tên cũ", topic: "Tên chuyên đề cũ", anchor: "p1", quote: "Trích dẫn" },
    ]),
  };

  const resolved = resolveQuestionTheoryRefs(question, curriculum);
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].blockId, "mmt_ch1_t01__p1");
  assert.equal(resolved[0].anchor, "p1");
  assert.equal(resolved[0].badge, "P2"); // Đã bị đẩy xuống vị trí hiển thị #2 nhưng vẫn trỏ ĐÚNG nội dung gốc!
  assert.equal(resolved[0].fullContent, "Nội dung gốc cần neo");

  const anchors = extractTopicAnchors(curriculum[0].topics[0]);
  assert.equal(anchors[0].anchor, "p_x1y2z3");
  assert.equal(anchors[1].anchor, "p1");
});

test("computeReorderedBlocks và canHardDeleteBlock hoạt động đúng", () => {
  const blocks = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(computeReorderedBlocks(blocks, "a", "up"), null);
  assert.equal(computeReorderedBlocks(blocks, "c", "down"), null);
  assert.deepEqual(computeReorderedBlocks(blocks, "b", "up"), [
    { id: "b", sortOrder: 0 },
    { id: "a", sortOrder: 1 },
    { id: "c", sortOrder: 2 },
  ]);
  assert.equal(canHardDeleteBlock(0), true);
  assert.equal(canHardDeleteBlock(1), false);
});
