/**
 * Kiểm thử trực tiếp các route Next.js với SQLite fixture riêng.
 * Ép URL file trong thư mục tạm và mock duy nhất upstream AI; không có kết nối production.
 */
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "quiz-question-api-test-"));
process.env.TURSO_DATABASE_URL = `file:${join(dir, "test.db")}`;
delete process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN;
process.env.AUTH_SALT = "fixture-only";
const sourceRoot = new URL("../src/", import.meta.url);
const fixtureVariant = {
  question: "Câu biến thể fixture?",
  options: ["Giá trị một", "Giá trị hai", "Giá trị ba", "Giá trị bốn"],
  answerIndex: 1,
  explanation: "Fixture giải thích.",
  option_hints: ["Sai 1", "Đúng 2", "Sai 3", "Sai 4"],
};
const aiMock = `
export const buildAiUserIdentity = () => ({ username:"fixture", fullName:"Fixture", userId:"fixture" });
export const streamChatCompletion = async () => new ReadableStream({
  start(controller) {
    controller.enqueue(new TextEncoder().encode("data: "+JSON.stringify({type:"token",text:${JSON.stringify(JSON.stringify(fixtureVariant))}})+"\\n\\n"));
    controller.close();
  }
});
`;
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/aiClient") {
      return { shortCircuit: true, url: "data:text/javascript," + encodeURIComponent(aiMock) };
    }
    if (specifier.startsWith("@/")) {
      const tail = specifier.slice(2);
      const url = new URL(tail.endsWith(".js") ? tail : tail + ".js", sourceRoot);
      return { shortCircuit: true, url: url.href };
    }
    if (specifier === "next/server") return nextResolve("next/server.js", context);
    return nextResolve(specifier, context);
  },
});
const { default: client, initDb } = await import("../src/lib/turso.js");
const apiBank = await import("../src/app/api/questions/route.js");
const apiOne = await import("../src/app/api/questions/[id]/route.js");
const apiHint = await import("../src/app/api/questions/[id]/hint/route.js");
const apiAdmin = await import("../src/app/api/admin/questions/route.js");
const apiReview = await import("../src/app/api/admin/hints/review/route.js");
const apiVariant = await import("../src/app/api/ai/variant/route.js");
const { readQuestionRevision } = await import("../src/lib/questionRevisionStore.js");
const { questionIdentityFields } = await import("../src/lib/questionApiUtils.js");
after(() => {
  client.close();
  hooks.deregister();
  rmSync(dir, { recursive: true, force: true });
});

await initDb();
await client.execute({ sql: "INSERT INTO subjects(id,name,image) VALUES(?,?,?)", args: ["fixture-subject", "Fixture Quiz", ""] });

const request = (path, method = "GET", body) => new Request("http://local.test" + path, {
  method,
  ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
});
const hint = (question, options, label = "Giải thích") => JSON.stringify({
  question_highlight: question,
  options: options.map((text) => ({ text, hint: label + " " + text })),
});
const stem = "Phân biệt cơ chế chuyển tiếp?";
const defaultOptions = ["Tra MAC", "Tra IP", "Tra cổng TCP", "Tra DNS"];
async function createQuestion({ question = stem, options = defaultOptions, answer = options[1], hint_text = "" } = {}) {
  const response = await apiAdmin.POST(request("/api/admin/questions", "POST", {
    role: "Admin", data: { subject_id: "fixture-subject", question, options, answer, hint_text },
  }));
  const payload = await response.json();
  assert.equal(response.status, 200, JSON.stringify(payload));
  return payload.question;
}
async function updateQuestion(q, data, extra = {}) {
  const res = await apiOne.PUT(request("/api/questions/" + q.id, "PUT", {
    role: "Admin", expectedRevision: q.content_revision, data, ...extra,
  }), { params: { id: q.id } });
  return { status: res.status, body: await res.json() };
}
async function hintRequest(q, role, new_hint, extra = {}) {
  const res = await apiHint.POST(request("/api/questions/" + q.id + "/hint", "POST", {
    role, new_hint, username: "fixture", expectedRevision: q.content_revision, ...extra,
  }), { params: { id: q.id } });
  return { status: res.status, body: await res.json() };
}
async function review(q, action, extra = {}) {
  const res = await apiReview.POST(request("/api/admin/hints/review", "POST", {
    role: "Admin",
    questionId: q.id,
    action,
    hintStatus: q.hint_status,
    expectedRevision: q.content_revision,
    expectedContentHash: q.content_hash,
    expectedPendingHintText: q.hint_pending_text ?? null,
    expectedHintStatus: q.hint_status,
    ...extra,
  }));
  return { status: res.status, body: await res.json() };
}

test("GET hỗ trợ legacy và identity; summary và quyền Admin giữ tương thích", async () => {
  await client.execute({
    sql: "INSERT INTO questions(id,subject_id,question,options,answer) VALUES(?,?,?,?,?)",
    args: ["fixture-legacy", "fixture-subject", "Câu legacy?", '["Một","Hai","Ba"]', "Hai"],
  });
  const migrated = await createQuestion();
  assert.equal(migrated.content_revision, 1);
  assert.equal(migrated.option_ids.length, 4);
  assert.equal(migrated.correct_option_id, migrated.option_ids[1]);

  const payload = await (await apiBank.GET(request("/api/questions?subject=fixture-subject"))).json();
  const legacy = payload.subjects[0].questions.find(q => q.id === "fixture-legacy");
  const q = payload.subjects[0].questions.find(q => q.id === migrated.id);
  assert.deepEqual(legacy.options, ["Một", "Hai", "Ba"]);
  assert.equal(legacy.identity_status, "legacy");
  assert.equal(legacy.option_ids, null);
  assert.match(legacy.content_hash, /^[a-f0-9]{64}$/);
  assert.deepEqual(q.option_ids, migrated.option_ids);
  assert.equal(q.content_hash, migrated.content_hash);
  // Legacy revision vẫn null, nhưng nội dung thay đổi; CAS hash phải phát hiện bản nhìn cũ.
  await client.execute({ sql: "UPDATE questions SET question=? WHERE id=?", args: ["Câu legacy đã thay đổi?", legacy.id] });
  const staleLegacy = await updateQuestion(legacy, { chapter: "Không được ghi" }, { expectedContentHash: legacy.content_hash });
  assert.equal(staleLegacy.status, 409);

  assert.equal(q.identity_status, "ready");
  const invalid = questionIdentityFields({ ...migrated, correct_option_id: "sai" });
  assert.equal(invalid.identity_status, "invalid");
  assert.equal(invalid.option_ids, null);

  const summary = await (await apiBank.GET(request("/api/questions?summary=1"))).json();
  assert.equal(summary.subjects.find(s => s.id === "fixture-subject").questionCount, 2);
  assert.equal((await apiAdmin.GET(request("/api/admin/questions?role=User"))).status, 403);
  const admin = await (await apiAdmin.GET(request("/api/admin/questions?role=Admin&subject_id=fixture-subject"))).json();
  assert.deepEqual(admin.questions.find(q => q.id === migrated.id).option_ids, migrated.option_ids);
});

test("POST từ chối phương án trùng; tạo câu ít hơn 4 phương án vẫn bảo toàn môn cũ", async () => {
  const response = await apiAdmin.POST(request("/api/admin/questions", "POST", {
    role: "Admin", data: { subject_id: "fixture-subject", question: stem, options: ["A","A","B"], answer: "A" },
  }));
  assert.equal(response.status, 422);
  const q = await createQuestion({ options: ["Một","Hai","Ba"], answer: "Hai" });
  assert.equal(q.option_ids.length, 3);
  assert.equal(q.correct_option_id, q.option_ids[1]);
  assert.equal((await readQuestionRevision(client, q.id, 1)).answer, "Hai");
});

test("PUT đổi thứ tự giữ ID, đổi nhiễu tạo ID mới, mapping tường minh và CAS", async () => {
  const first = await createQuestion({ hint_text: hint(stem, defaultOptions) });
  const reordered = [defaultOptions[2], defaultOptions[0], defaultOptions[1], defaultOptions[3]];
  const reorderedRes = await updateQuestion(first, { options: reordered, answer: first.answer });
  assert.equal(reorderedRes.status, 200, JSON.stringify(reorderedRes.body));
  const second = reorderedRes.body.question;
  assert.deepEqual(second.option_ids, [first.option_ids[2], first.option_ids[0], first.option_ids[1], first.option_ids[3]]);
  assert.equal(second.correct_option_id, first.correct_option_id);
  assert.equal(second.content_revision, 2);

  const changed = [reordered[0], "Một quan niệm sai mới", reordered[2], reordered[3]];
  const bad = await updateQuestion(second, { options: changed, answer: second.answer, hint_text: second.hint_text });
  assert.equal(bad.status, 422);
  const updated = await updateQuestion(second, {
    options: changed, answer: second.answer, hint_text: hint(stem, changed), option_ids: first.option_ids,
  });
  assert.equal(updated.status, 200, JSON.stringify(updated.body));
  const third = updated.body.question;
  assert.equal(third.content_revision, 3);
  assert.notEqual(third.option_ids[1], second.option_ids[1]);
  assert.deepEqual([third.option_ids[0], third.option_ids[2], third.option_ids[3]], [second.option_ids[0], second.option_ids[2], second.option_ids[3]]);
  assert.deepEqual((await readQuestionRevision(client, third.id, 1)).options, defaultOptions);

  const stale = await updateQuestion(second, { answer: second.answer, chapter: "Dữ liệu chưa cập nhật" });
  assert.equal(stale.status, 409);
  const staleHash = await updateQuestion(third, { chapter: "Dữ liệu chưa cập nhật" }, { expectedContentHash: second.content_hash });
  assert.equal(staleHash.status, 409);
  const changeCorrect = await updateQuestion(third, { answer: changed[0] });
  assert.equal(changeCorrect.status, 409);
  const clarified = changed.map((value, index) => index === 0 ? value + " (làm rõ)" : value);
  const fourth = await updateQuestion(third, { options: clarified, answer: third.answer, hint_text: hint(stem, clarified) }, {
    optionIdMapping: third.option_ids,
  });
  assert.equal(fourth.status, 200, JSON.stringify(fourth.body));
  assert.deepEqual(fourth.body.question.option_ids, third.option_ids);
  assert.equal(fourth.body.question.content_revision, 4);
});

test("Hint auto-accepted, pending và approve/reject bảo toàn revision và chống stale", async () => {
  const first = await createQuestion();
  const initial = await hintRequest(first, "User", hint(stem, defaultOptions, "Gợi ý đầu"));
  assert.equal(initial.status, 200, JSON.stringify(initial.body));
  const second = initial.body.question;
  assert.equal(second.hint_status, "auto_accepted");
  assert.equal(second.content_revision, 2);
  const approved = await review(second, "approve");
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  const third = approved.body.question;
  assert.equal(third.hint_status, "approved");
  assert.equal(third.content_revision, second.content_revision); // duyệt trạng thái không đổi bài

  const wrongPending = await hintRequest(third, "User", hint(stem, ["Sai","B","C","D"]));
  assert.equal(wrongPending.status, 422);
  const pendingText = hint(stem, defaultOptions, "Gợi ý mới");
  const proposal = await hintRequest(third, "User", pendingText);
  assert.equal(proposal.status, 200, JSON.stringify(proposal.body));
  const pending = proposal.body.question;
  assert.equal(pending.hint_text, third.hint_text);
  assert.equal(pending.hint_pending_text, pendingText);
  assert.equal(pending.content_revision, third.content_revision);
  assert.equal((await hintRequest(pending, "Admin", hint(stem, defaultOptions, "Ghi đè"))).status, 409);
  assert.equal((await hintRequest(pending, "User", hint(stem, defaultOptions, "Ghi đè lần 2"))).status, 409);
  const stalePending = await review(pending, "approve", { expectedPendingHintText: "Nội dung cũ" });
  assert.equal(stalePending.status, 409);
  const stale = await updateQuestion(pending, { question: "Nội dung khác" });
  assert.equal(stale.status, 409);
  const pendingList = await (await apiReview.GET(request("/api/admin/hints/review?role=Admin"))).json();
  const listed = pendingList.pendingHints.find(q => q.id === pending.id);
  assert.equal(listed.hint_pending_text, pendingText);
  assert.equal(listed.content_revision, pending.content_revision);
  assert.equal(listed.content_hash, pending.content_hash);
  assert.deepEqual(listed.option_ids, pending.option_ids);

  const accepted = await review(pending, "approve");
  assert.equal(accepted.status, 200, JSON.stringify(accepted.body));
  const published = accepted.body.question;
  assert.equal(published.hint_text, pendingText);
  assert.equal(published.hint_pending_text, null);
  assert.equal(published.content_revision, pending.content_revision + 1);
  assert.equal((await readQuestionRevision(client, published.id, 2)).hint_text, second.hint_text);

  const again = (await hintRequest(published, "User", hint(stem, defaultOptions, "Từ chối đề xuất"))).body.question;
  const rejected = await review(again, "reject");
  assert.equal(rejected.status, 200, JSON.stringify(rejected.body));
  assert.equal(rejected.body.question.content_revision, published.content_revision);
  assert.equal(rejected.body.question.hint_pending_text, null);
  assert.equal(rejected.body.question.hint_text, published.hint_text);

  const auto = await createQuestion();
  const autoAccepted = (await hintRequest(auto, "User", hint(stem, defaultOptions))).body.question;
  const rejectedAuto = await review(autoAccepted, "reject");
  assert.equal(rejectedAuto.status, 200, JSON.stringify(rejectedAuto.body));
  assert.equal(rejectedAuto.body.question.content_revision, autoAccepted.content_revision + 1);
  assert.equal(rejectedAuto.body.question.hint_text, null);
});

test("DELETE lô nguyên tử, delete legacy và giữ snapshot sau xóa", async () => {
  const a = await createQuestion();
  const b = await createQuestion();
  const stale = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", {
    role: "Admin", ids: [a.id, b.id], expectedRevisions: { [a.id]: 1, [b.id]: 999 },
  }));
  assert.equal(stale.status, 409);
  const remaining = await client.execute({ sql: "SELECT id FROM questions WHERE id IN (?,?)", args: [a.id, b.id] });
  assert.equal(remaining.rows.length, 2);
  // Lô cũng phải rollback nếu hash của một phần tử không còn khớp.
  const staleHash = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", {
    role: "Admin", ids: [a.id, b.id], expectedRevisions: { [a.id]: 1, [b.id]: 1 },
    expectedContentHashes: { [a.id]: a.content_hash, [b.id]: "a".repeat(64) },
  }));
  assert.equal(staleHash.status, 409);
  assert.equal((await client.execute({ sql: "SELECT id FROM questions WHERE id IN (?,?)", args: [a.id, b.id] })).rows.length, 2);
  const deleted = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", {
    role: "Admin", ids: [a.id, b.id], expectedRevisions: { [a.id]: 1, [b.id]: 1 },
    expectedContentHashes: { [a.id]: a.content_hash, [b.id]: b.content_hash },
  }));
  assert.equal(deleted.status, 200);
  assert.equal((await deleted.json()).deletedIds.length, 2);
  assert.deepEqual((await readQuestionRevision(client, a.id, 1)).options, defaultOptions);
  assert.deepEqual((await readQuestionRevision(client, b.id, 1)).options, defaultOptions);

  const legacy = await apiOne.DELETE(request("/api/questions/fixture-legacy?role=Admin&expectedRevision=null", "DELETE"), {
    params: { id: "fixture-legacy" },
  });
  assert.equal(legacy.status, 200);
  assert.deepEqual((await readQuestionRevision(client, "fixture-legacy", 1)).options, ["Một", "Hai", "Ba"]);
});

test("AI biến thể chỉ dùng stream fixture, lưu câu cùng group qua writer và trả ID", async () => {
  const parent = await createQuestion();
  const res = await apiVariant.POST(request("/api/ai/variant", "POST", {
    subject: "Fixture Quiz", question: parent.question, options: parent.options, correctAnswer: parent.answer,
    questionId: parent.id, username: "fixture",
  }));
  assert.equal(res.status, 200);
  const events = (await res.text()).split("\n").filter(line => line.startsWith("data: ")).map(line => JSON.parse(line.slice(6)));
  const data = events.find(event => event.type === "variant")?.data;
  assert.equal(data?.saved, true, JSON.stringify(events));
  assert.equal(data.savedQuestion.parent_question_id, parent.id);
  assert.equal(data.savedQuestion.content_revision, 1);
  assert.equal(data.savedQuestion.correct_option_id, data.savedQuestion.option_ids[1]);
  assert.deepEqual((await readQuestionRevision(client, data.savedQuestion.id, 1)).options, fixtureVariant.options);
});
