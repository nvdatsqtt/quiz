import assert from "node:assert/strict";
import test from "node:test";
import { queueQuizStats, flushQuizOutbox } from "../src/lib/quizOutbox.js";

test("Giữ lượt gặp HTTP 500 và dùng lại đúng mã khi mạng phục hồi", async () => {
  const ids = [];
  const send = async (_, {body}) => {
    ids.push(JSON.parse(body).requestId);
    return { ok: ids.length > 1, json: async () => ({success:true}) };
  };
  assert.equal(await queueQuizStats({username:"test"},send), false);
  assert.equal(await flushQuizOutbox("test",send), true);
  assert.equal(ids.length,2);
  assert.equal(ids[0],ids[1]);
});
