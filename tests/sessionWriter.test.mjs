import test from "node:test";
import assert from "node:assert/strict";
import { createSessionWriter, deleteSession, sendSession } from "../src/lib/sessionWriter.js";

test("Đồng hồ không đẩy lùi lần lưu, thao tác ưu tiên gửi ngay sau 150ms", async () => {
  const sent = [];
  let delay;
  let fire;
  const writer = createSessionWriter(
    async (data) => sent.push(data),
    (fn, ms) => {
      fire = fn;
      delay = ms;
      return 1;
    },
    () => {}
  );
  writer.schedule(1, false);
  const first = fire;
  writer.schedule(2, false);
  assert.equal(first, fire);
  assert.equal(delay, 15000);
  await fire();
  writer.schedule(3, false);
  writer.schedule(4, true);
  assert.equal(delay, 150);
  writer.schedule(5, false);
  await fire();
  assert.deepEqual(sent, [2, 5]);
});

test("Xóa phiên đợi ghi xong và hủy bản đang chờ", async () => {
  const sent = [];
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const writer = createSessionWriter(async (data) => {
    await gate;
    sent.push(data);
  });
  writer.schedule(1, true);
  const saving = writer.flush();
  writer.schedule(2, true);
  const clearing = writer.clear(() => sent.push("xóa"));
  assert.deepEqual(sent, []);
  release();
  await Promise.all([saving, clearing]);
  await writer.flush();
  assert.deepEqual(sent, [1, "xóa"]);
});

test("Lỗi mạng tạm thời không khóa hàng đợi: lần sau gửi thẳng snapshot mới nhất", async () => {
  const calls = [];
  let failOnce = true;
  const writer = createSessionWriter(async (data) => {
    calls.push(data.session.updatedAt);
    if (failOnce) {
      failOnce = false;
      data.onResult({ status: "unavailable" });
      return false;
    }
    data.onResult({ status: "saved", sessionVersion: 2 });
    return true;
  });

  const payload = (updatedAt) => ({
    username: "u1",
    subject: "mmt",
    activeToken: "tok-1",
    session: { sessionId: "sid-1", sessionVersion: 1, updatedAt },
  });

  writer.schedule(payload(100), true);
  assert.equal(await writer.flush(), false);
  writer.schedule(payload(200), true);
  assert.equal(await writer.flush(), true);
  assert.deepEqual(calls, [100, 200]);
});

test("Khi máy chủ trả superseded thì hủy mọi hẹn giờ đang chờ và báo dừng tab cũ", async () => {
  let canceled = 0;
  let notified = "";
  const writer = createSessionWriter(
    async (data) => {
      data.onResult({ status: "superseded", reason: "Đã mở ở tab khác" });
      return false;
    },
    () => 99,
    () => {
      canceled += 1;
    }
  );
  writer.schedule(
    {
      username: "u1",
      subject: "mmt",
      activeToken: "old-tok",
      session: { sessionId: "sid-1", sessionVersion: 1, updatedAt: 10 },
      onResult: (res) => {
        notified = res.status;
      },
    },
    true
  );
  const ok = await writer.flush();
  assert.equal(ok, false);
  assert.equal(notified, "superseded");
  assert.ok(canceled >= 1);
});

test("sendSession phân loại đúng saved, superseded, completed và rejected", async () => {
  const cases = [
    { status: 200, ok: true, body: { sessionVersion: 3, sessionId: "s1", activeToken: "t1" }, expected: "saved" },
    { status: 409, ok: false, body: { code: "SESSION_SUPERSEDED", error: "sup" }, expected: "superseded" },
    { status: 409, ok: false, body: { code: "SESSION_ALREADY_COMPLETED", error: "done" }, expected: "completed" },
    { status: 400, ok: false, body: { error: "bad" }, expected: "rejected" },
  ];
  for (const c of cases) {
    let seen = null;
    await sendSession(
      {
        username: "u1",
        subject: "mmt",
        activeToken: "t1",
        session: { sessionId: "s1" },
        onResult: (res) => {
          seen = res.status;
        },
      },
      async () => ({
        ok: c.ok,
        status: c.status,
        json: async () => c.body,
      })
    );
    assert.equal(seen, c.expected);
  }
});

test("DELETE mất ACK retry cùng tham số, không retry lỗi 4xx", async () => {
  const calls = [];
  const first = await deleteSession("username=u&subject=mmt&activeToken=t", async (url, options) => {
    calls.push([url, options.method]);
    if (calls.length === 1) throw Error("mất ACK");
    return { ok: true, json: async () => ({ success: true }) };
  });
  assert.equal(first.ok, true);
  assert.deepEqual(calls[0], calls[1]);
  let count = 0;
  const clash = await deleteSession("username=u&subject=mmt", async () => {
    count += 1;
    return { ok: false, status: 400, json: async () => ({ error: "Thiếu tham số" }) };
  });
  assert.deepEqual(clash, { ok: false, reason: "Thiếu tham số" });
  assert.equal(count, 1);
});
