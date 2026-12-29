import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MMT_CURRICULUM } from "../src/data/mmt-curriculum/index.js";
import {
  TEACHER_KNOWLEDGE_UNITS,
  auditQuestionStructural,
  buildValidAnchorsMap,
  checkKatexBalance,
  classifyMacAddress,
  detectFalseDemotedTier4,
  findRelevantPdfExcerpts,
  parseLayer2Checklist,
  safeExtractJson,
} from "../src/lib/auditMmtUtils.js";

test("parseLayer2Checklist bóc tách đủ 54/54 câu chuẩn từ tài liệu Layer 2", () => {
  const mdPath = path.resolve("docs/54 câu chuẩn - Layer 2.md");
  const md = fs.readFileSync(mdPath, "utf8");
  const items = parseLayer2Checklist(md);
  assert.equal(items.length, 54);
  assert.equal(items[0].id, "L2-01");
  assert.equal(items[53].id, "L2-54");
  assert.ok(items[49].body.includes("23:5A:10:2B:3C:4D"));
  assert.ok(items[22].body.includes("01111110"));
});

test("TEACHER_KNOWLEDGE_UNITS phủ đủ 5 chương, không trùng id và khớp MMT_CURRICULUM", () => {
  const validChapters = new Set(MMT_CURRICULUM.map((s) => s.chapter));
  const ids = new Set();
  const stageCount = new Map();

  for (const ku of TEACHER_KNOWLEDGE_UNITS) {
    assert.ok(!ids.has(ku.id), `Trùng id: ${ku.id}`);
    ids.add(ku.id);
    assert.ok(validChapters.has(ku.chapter), `Chapter không khớp: ${ku.chapter}`);
    stageCount.set(ku.stage, (stageCount.get(ku.stage) || 0) + 1);
  }

  for (let s = 1; s <= 5; s++) {
    assert.ok((stageCount.get(s) || 0) >= 10, `Chương ${s} phải có >= 10 KU`);
  }
});

test("safeExtractJson xử lý code fence, text thừa và chuỗi lỗi", () => {
  assert.deepEqual(safeExtractJson('Đây là kết quả:\n```json\n{"a": 1, "b": "ok"}\n```\nXong.'), { a: 1, b: "ok" });
  assert.deepEqual(safeExtractJson('Prefix [{"id":1}] suffix'), [{ id: 1 }]);
  assert.equal(safeExtractJson("không có json ở đây"), null);
  assert.equal(safeExtractJson("{broken json"), null);
});

test("findRelevantPdfExcerpts tìm trúng đoạn kể cả khi văn bản PDF rụng dấu", () => {
  const samplePdf = [
    "Chuong 1. Gioi thieu chung ve mang may tinh va cac ung dung co ban.",
    "5.7.2. Giao thuc xac thuc tieu de AH su dung gia tri Protocol 51 trong IPv4 va ESP dung gia tri 50.",
    "Chuong 4. Tang lien ket du lieu va mang cuc bo Ethernet.",
  ].join("\n".repeat(12) + "x ".repeat(450));
  const excerpt = findRelevantPdfExcerpts(samplePdf, ["IPsec", "AH", "ESP", "Protocol 51"], 1200);
  assert.ok(excerpt.includes("Protocol 51"));
});

test("checkKatexBalance và classifyMacAddress phát hiện chính xác", () => {
  assert.equal(checkKatexBalance("Giá trị $a + b = c$ và $$x^2$$").ok, true);
  assert.equal(checkKatexBalance("Lệch dấu $a + b").ok, false);
  assert.equal(checkKatexBalance("Biểu thức <code>$HOME</code> bình thường").ok, true);
  assert.equal(classifyMacAddress("FF:FF:FF:FF:FF:FF"), "broadcast");
  assert.equal(classifyMacAddress("23:5A:10:2B:3C:4D"), "multicast");
  assert.equal(classifyMacAddress("22:5A:10:2B:3C:4D"), "unicast");
});

test("auditQuestionStructural và detectFalseDemotedTier4 bắt đúng lỗi mục tiêu", () => {
  const anchorsMap = buildValidAnchorsMap(MMT_CURRICULUM);
  const badQ = {
    id: "q-bad",
    chapter: MMT_CURRICULUM[0].chapter,
    topic: MMT_CURRICULUM[0].topics[0].topic,
    source_tier: "tier1",
    options: JSON.stringify(["A", "B", "B", "C $unbalanced"]),
    answer: "D",
    hint_text: JSON.stringify({ options: [{ text: "A", hint: "ok" }] }),
    theory_refs: JSON.stringify([{ chapter: MMT_CURRICULUM[0].chapter, topic: MMT_CURRICULUM[0].topics[0].topic, anchor: "p999" }]),
  };
  const res = auditQuestionStructural(badQ, anchorsMap);
  assert.ok(res.issues.includes("answer_not_in_options"));
  assert.ok(res.issues.includes("duplicate_options"));
  assert.ok(res.issues.includes("hint_options_mismatch"));
  assert.ok(res.issues.includes("katex_unbalanced_option"));
  assert.ok(res.issues.includes("broken_theory_refs"));

  const demoted = detectFalseDemotedTier4([
    {
      id: "t4-1",
      external_key: "mmt-layer2-review-20261218-q57",
      chapter: MMT_CURRICULUM[4].chapter,
      topic: "Switch và chuyển mạch LAN",
      question: "Một switch nối 4 máy tính không chia VLAN...",
    },
    {
      id: "t4-2",
      external_key: "mmt-other",
      chapter: "Chủ đề 7: Bổ trợ Tầng Vật lý & An toàn mạng",
      topic: "Mã hóa đường truyền",
      question: "Mã Manchester khác NRZ ở điểm nào?",
    },
  ]);
  assert.equal(demoted.length, 1);
  assert.equal(demoted[0].id, "t4-1");
});
