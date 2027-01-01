import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { historyRevisionKey, loadHistoryCurrentMap, loadHistoryRevisionMap } from "../src/lib/historyRevisionServer.js";

function archived(id, revision) {
  const content_json = JSON.stringify({
    id, question: `Câu ${id}`, options: ["A", "B"], answer: "A",
    option_ids: [`${id}-a`, `${id}-b`], correct_option_id: `${id}-a`,
    content_revision: revision, images: [], hint_text: ""
  });
  return {
    question_id: id, revision, content_json,
    content_sha256: createHash("sha256").update(content_json).digest("hex"),
    created_at: "2027-01-01T00:00:00Z",
  };
}

test("historyRevisionKey: legacy không đọc baseline; revision mâu thuẫn không được mặc định", () => {
  assert.equal(historyRevisionKey({ id: "q1" }), null);
  assert.equal(historyRevisionKey({ id: "q1", contentRevision: 2 }), '["q1",2]');
  assert.equal(historyRevisionKey({ id: "q1", contentRevision: 2, questionRevision: 1 }), null);
  assert.equal(historyRevisionKey({ id: "q1", contentRevision: -1 }), null);
});

test("loadHistoryRevisionMap: SELECT đúng cặp ID/revision, lọc row hash hỏng và không đọc nhầm phiên", async () => {
  const valid = archived("q1", 1);
  const badHash = { ...archived("q2", 2), content_sha256: "sai" };
  const otherRevision = archived("q1", 2);
  let called = 0;
  const client = { async execute({ sql, args }) {
    called++;
    assert.match(sql, /^SELECT /);
    assert.deepEqual(args, ["q1", 1, "q2", 2]);
    return { rows: [valid, badHash, otherRevision] };
  }};
  const map = await loadHistoryRevisionMap(client, [
    { id: "q1" }, { id: "q1", contentRevision: 1 }, { id: "q2", questionRevision: 2 },
  ]);
  assert.equal(called, 1);
  assert.equal(map.size, 1);
  assert.equal(map.get('["q1",1]').question, "Câu q1");
  assert.equal(map.get('["q1",2]'), undefined);
});

test("loadHistoryRevisionMap: chia lô tối đa 100 cặp, không gửi truy vấn nếu không có ID", async () => {
  const items = Array.from({length: 201}, (_, i) => ({ id: `q${i}`, questionRevision: 1 }));
  const lengths = [];
  const client = { async execute({ args }) {
    lengths.push(args.length);
    return { rows: [] };
  }};
  await loadHistoryRevisionMap(client, items);
  await loadHistoryRevisionMap(client, []);
  assert.deepEqual(lengths, [200, 200, 2]);
});

test("loadHistoryCurrentMap: SELECT theo ID không lặp, giữ JSON row cho snapshot parser", async () => {
  const row = { id: "q1", options: '["A","B"]' };
  const map = await loadHistoryCurrentMap({ async execute({ sql,args }) {
    assert.match(sql, /^SELECT /);
    assert.deepEqual(args, ["q1","q2"]);
    return { rows: [row] };
  }}, [{id:"q1"}, {id:"q1"}, {id:"q2"}]);
  assert.deepEqual(map.get("q1"), row);
  assert.equal(map.get("q2"), undefined);
});
