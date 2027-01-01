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


test("Retry giữ nguyên nội dung lựa chọn, revision, ID và thời điểm từ phiên offline", async () => {
  const calls = [];
  const send = async (_, { body }) => {
    calls.push(body);
    return { ok: calls.length > 1, json: async () => ({ success: true }) };
  };
  const stats = [{
    id: "q-old", selectedOptionId: "11111111-1111-4111-8111-111111111111",
    questionRevision: 1, selectedText: "Phương án trước khi sửa", isCorrect: true,
    questionSnapshot: { id: "q-old", content_revision: 1, options: ["Phương án trước khi sửa", "Nhiễu"] },
  }];
  const answeredAt = "2027-01-01T02:14:36.000Z";
  assert.equal(await queueQuizStats({ username: "retry-id", stats, answeredAt, sourceRef: "history:offline-1" }, send), false);
  // Mô phỏng kho câu hỏi đổi khi request chưa tới được server.
  stats[0].selectedText = "Phương án sau khi sửa";
  stats[0].questionRevision = 2;
  stats[0].questionSnapshot.options[0] = "Phương án sau khi sửa";
  assert.equal(await flushQuizOutbox("RETRY-ID", send), true);
  assert.equal(calls[0], calls[1]);
  const retried = JSON.parse(calls[1]);
  assert.equal(retried.stats[0].questionRevision, 1);
  assert.equal(retried.stats[0].selectedText, "Phương án trước khi sửa");
  assert.equal(retried.answeredAt, answeredAt);
  assert.equal(retried.sourceRef, "history:offline-1");
});

test("HTTP 409 xung đột phiên bản không được xóa lượt học khỏi hàng đợi", async () => {
  const calls = [];
  const rejected = async (_, { body }) => {
    calls.push(body);
    return { ok: false, status: 409, json: async () => ({ success: false, conflict: true }) };
  };
  assert.equal(await queueQuizStats({ username: "conflict-id", stats: [{ id: "q", questionRevision: 1 }] }, rejected), false);
  assert.equal(await flushQuizOutbox("conflict-id", rejected), false);
  assert.equal(calls[0], calls[1]);
  // Dọn fixture trong bộ nhớ bằng phản hồi mô phỏng sau khi máy chủ xác nhận đã xử lý xung đột.
  assert.equal(await flushQuizOutbox("conflict-id", async () => ({
    ok: true, json: async () => ({ success: true }),
  })), true);
});
