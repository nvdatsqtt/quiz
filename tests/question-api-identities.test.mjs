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
export const streamChatCompletion = async ({messages}={}) => new ReadableStream({
  start(controller) {
    const prompt=JSON.stringify(messages||[]);
    const value=prompt.includes("optionHints") ? {optionHints:["Hint một","Hint hai","Hint ba","Hint bốn"]} : ${JSON.stringify(fixtureVariant)};
    controller.enqueue(new TextEncoder().encode("data: "+JSON.stringify({type:"token",text:JSON.stringify(value)})+"\\n\\n"));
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
const apiHintAI = await import("../src/app/api/ai/hint-v3/route.js");
const { readQuestionRevision } = await import("../src/lib/questionRevisionStore.js");
const { normalizeQuestionWriteChoices } = await import("../src/lib/questionApiUtils.js");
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
const newOptions = (texts) => texts.map(text => ({ id: null, text }));
const texts = (rows) => rows.map(row => typeof row === "string" ? row : row.text);
const ids = (q) => q.options.map(option => option.id);
const hint = (question, options, label = "Giải thích") => JSON.stringify({
  question_highlight: question,
  options: options.map((option) => ({ option_id: option.id, text: option.text, hint: label + " " + option.text })),
});
const stem = "Phân biệt cơ chế chuyển tiếp?";
const defaultTexts = ["Tra MAC", "Tra IP", "Tra cổng TCP", "Tra DNS"];
async function createQuestion({ question = stem, options = newOptions(defaultTexts), correctIndex = 1, hint_text = "" } = {}) {
  const response = await apiAdmin.POST(request("/api/admin/questions", "POST", {
    role: "Admin", data: {
      subject_id: "fixture-subject", question, options,
      correct_option_id: null, correct_option_index: correctIndex, hint_text,
    },
  }));
  const payload = await response.json();
  assert.equal(response.status, 200, JSON.stringify(payload));
  return payload.question;
}
function selection(options, correctIndex) {
  return { options, correct_option_id: options[correctIndex].id, correct_option_index: correctIndex };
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
test("GET chỉ trả phương án object ID; không còn cột text cũ trong bảng thật", async () => {
  const migrated = await createQuestion();
  assert.equal(migrated.content_revision, 1);
  assert.equal(migrated.options.length, 4);
  assert.equal(migrated.correct_option_id, migrated.options[1].id);
  assert.equal(Object.hasOwn(migrated, "answer"), false);
  assert.equal(Object.hasOwn(migrated, "option_ids"), false);
  assert.equal(migrated.option_schema_version, 2);

  const payload = await (await apiBank.GET(request("/api/questions?subject=fixture-subject"))).json();
  const q = payload.subjects[0].questions.find(q => q.id === migrated.id);
  assert.deepEqual(q.options, migrated.options);
  assert.equal(q.identity_status, "ready");
  assert.equal(q.content_hash, migrated.content_hash);
  assert.equal(payload.option_schema_version, 2);
  assert.equal(Object.hasOwn(q, "answer"), false);
  assert.equal(Object.hasOwn(q, "option_ids"), false);
  const columns = (await client.execute("PRAGMA table_info(questions)")).rows.map(row => row.name);
  assert.equal(columns.includes("options"), false);
  assert.equal(columns.includes("answer"), false);
  assert.equal(columns.includes("option_ids"), false);

  const summary = await (await apiBank.GET(request("/api/questions?summary=1"))).json();
  assert.equal(summary.subjects.find(s => s.id === "fixture-subject").questionCount, 1);
  assert.equal((await apiAdmin.GET(request("/api/admin/questions?role=User"))).status, 403);
  const admin = await (await apiAdmin.GET(request("/api/admin/questions?role=Admin&subject_id=fixture-subject"))).json();
  assert.deepEqual(admin.questions.find(q => q.id === migrated.id).options, migrated.options);
});

test("POST từ chối text-array cũ và ID ngoại lai; câu 3 phương án vẫn hợp lệ", async () => {
  const old = await apiAdmin.POST(request("/api/admin/questions", "POST", {
    role: "Admin", data: { subject_id: "fixture-subject", question: stem, options: ["A","B","C"], answer: "A" },
  }));
  assert.equal(old.status, 409);
  const duplicated = await apiAdmin.POST(request("/api/admin/questions", "POST", {
    role: "Admin", data: { subject_id: "fixture-subject", question: stem, options: newOptions(["A","A","B"]), correct_option_id: null, correct_option_index: 0 },
  }));
  assert.equal(duplicated.status, 422);
  const q = await createQuestion({ options: newOptions(["Một","Hai","Ba"]) });
  assert.equal(q.options.length, 3);
  assert.equal(q.correct_option_id, q.options[1].id);
  const revision = await readQuestionRevision(client, q.id, 1);
  assert.deepEqual(texts(revision.options), ["Một","Hai","Ba"]);
  const badMapping = () => normalizeQuestionWriteChoices({ options: [{id:"a",text:"Một"},{id:"b",text:"Hai"}], correct_option_id:"a", correct_option_index:1 });
  assert.throws(badMapping, { code:"QUESTION_REQUEST_INVALID" });
});

test("PUT đổi thứ tự giữ ID, nhiễu mới cấp ID mới, xác nhận cùng mệnh đề và CAS", async () => {
  const first = await createQuestion({ hint_text: hint(stem, newOptions(defaultTexts)) });
  const reordered = [first.options[2], first.options[0], first.options[1], first.options[3]];
  const reorderedRes = await updateQuestion(first, selection(reordered, 2));
  assert.equal(reorderedRes.status, 200, JSON.stringify(reorderedRes.body));
  const second = reorderedRes.body.question;
  assert.deepEqual(ids(second), [ids(first)[2], ids(first)[0], ids(first)[1], ids(first)[3]]);
  assert.equal(second.correct_option_id, first.correct_option_id);
  assert.equal(second.content_revision, 2);

  const changed = [second.options[0], {id:null,text:"Một quan niệm sai mới"}, second.options[2], second.options[3]];
  const bad = await updateQuestion(second, { ...selection(changed, 2), hint_text: second.hint_text });
  assert.equal(bad.status, 422);
  const updated = await updateQuestion(second, { ...selection(changed, 2), hint_text: hint(stem, changed) });
  assert.equal(updated.status, 200, JSON.stringify(updated.body));
  const third = updated.body.question;
  assert.equal(third.content_revision, 3);
  assert.notEqual(ids(third)[1], ids(second)[1]);
  assert.deepEqual([ids(third)[0], ids(third)[2], ids(third)[3]], [ids(second)[0], ids(second)[2], ids(second)[3]]);
  assert.deepEqual(texts((await readQuestionRevision(client, third.id, 1)).options), defaultTexts);

  const old = await updateQuestion(third, { options: defaultTexts, answer: defaultTexts[1] });
  assert.equal(old.status, 409);
  const stale = await updateQuestion(second, { chapter: "Dữ liệu chưa cập nhật" });
  assert.equal(stale.status, 409);
  const staleHash = await updateQuestion(third, { chapter: "Dữ liệu chưa cập nhật" }, { expectedContentHash: second.content_hash });
  assert.equal(staleHash.status, 409);
  const changeCorrect = await updateQuestion(third, { correct_option_id: third.options[0].id });
  assert.equal(changeCorrect.status, 409);
  const clarified = third.options.map((option, index) => index === 0 ? { ...option, text: option.text + " (làm rõ)" } : option);
  const fourth = await updateQuestion(third, { ...selection(clarified, 2), hint_text: hint(stem, clarified) });
  assert.equal(fourth.status, 200, JSON.stringify(fourth.body));
  assert.deepEqual(ids(fourth.body.question), ids(third));
  assert.equal(fourth.body.question.content_revision, 4);
  assert.equal((await updateQuestion(fourth.body.question, { chapter: "Phiên cũ" }, { expectedRevision: undefined })).status, 409);
});

test("Hint pending và duyệt có CAS revision/content/đề xuất; không ghi đè", async () => {
  const first = await createQuestion();
  const initial = await hintRequest(first, "User", hint(stem, first.options, "Gợi ý đầu"));
  assert.equal(initial.status, 200, JSON.stringify(initial.body));
  const second = initial.body.question;
  assert.equal(second.hint_status, "auto_accepted");
  assert.equal(second.content_revision, 2);
  const approved = await review(second, "approve");
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  const third = approved.body.question;
  assert.equal(third.hint_status, "approved");
  assert.equal(third.content_revision, second.content_revision);

  const wrongPending = await hintRequest(third, "User", hint(stem, newOptions(["Sai","B","C","D"])));
  assert.equal(wrongPending.status, 422);
  const pendingText = hint(stem, third.options, "Gợi ý mới");
  const proposal = await hintRequest(third, "User", pendingText);
  assert.equal(proposal.status, 200, JSON.stringify(proposal.body));
  const pending = proposal.body.question;
  assert.equal(pending.hint_text, third.hint_text);
  assert.ok(pending.hint_pending_text);
  assert.equal(pending.content_revision, third.content_revision);
  assert.equal((await hintRequest(pending, "Admin", hint(stem, pending.options, "Ghi đè"))).status, 409);
  assert.equal((await hintRequest(pending, "User", hint(stem, pending.options, "Ghi đè lần 2"))).status, 409);
  assert.equal((await review(pending, "approve", { expectedPendingHintText: "Nội dung cũ" })).status, 409);
  assert.equal((await review(pending, "approve", { expectedPendingHintText: undefined })).status, 409);
  const stale = await updateQuestion(pending, { question: "Nội dung khác" });
  assert.equal(stale.status, 409);
  const pendingList = await (await apiReview.GET(request("/api/admin/hints/review?role=Admin"))).json();
  const listed = pendingList.pendingHints.find(q => q.id === pending.id);
  assert.equal(listed.hint_pending_text, pending.hint_pending_text);
  assert.equal(listed.content_revision, pending.content_revision);
  assert.equal(listed.content_hash, pending.content_hash);
  assert.deepEqual(listed.options, pending.options);

  const accepted = await review(pending, "approve");
  assert.equal(accepted.status, 200, JSON.stringify(accepted.body));
  const published = accepted.body.question;
  assert.ok(published.hint_text);
  assert.equal(published.hint_pending_text, null);
  assert.equal(published.content_revision, pending.content_revision + 1);
  assert.equal((await readQuestionRevision(client, published.id, 2)).hint_text, second.hint_text);

  const again = (await hintRequest(published, "User", hint(stem, published.options, "Từ chối đề xuất"))).body.question;
  const rejected = await review(again, "reject");
  assert.equal(rejected.status, 200, JSON.stringify(rejected.body));
  assert.equal(rejected.body.question.content_revision, published.content_revision);
  assert.equal(rejected.body.question.hint_pending_text, null);
  assert.equal(rejected.body.question.hint_text, published.hint_text);

  const auto = await createQuestion();
  const autoAccepted = (await hintRequest(auto, "User", hint(stem, auto.options))).body.question;
  const rejectedAuto = await review(autoAccepted, "reject");
  assert.equal(rejectedAuto.status, 200, JSON.stringify(rejectedAuto.body));
  assert.equal(rejectedAuto.body.question.content_revision, autoAccepted.content_revision + 1);
  assert.equal(rejectedAuto.body.question.hint_text, null);
});

test("DELETE lô nguyên tử, yêu cầu revision quan sát và giữ snapshot sau xóa", async () => {
  const a = await createQuestion();
  const b = await createQuestion();
  const oldDelete = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", { role: "Admin", ids: [a.id] }));
  assert.equal(oldDelete.status, 409);
  const stale = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", {
    role: "Admin", ids: [a.id, b.id], expectedRevisions: { [a.id]: 1, [b.id]: 999 },
  }));
  assert.equal(stale.status, 409);
  const remaining = await client.execute({ sql: "SELECT id FROM question_current WHERE id IN (?,?)", args: [a.id, b.id] });
  assert.equal(remaining.rows.length, 2);
  const staleHash = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", {
    role: "Admin", ids: [a.id, b.id], expectedRevisions: { [a.id]: 1, [b.id]: 1 },
    expectedContentHashes: { [a.id]: a.content_hash, [b.id]: "a".repeat(64) },
  }));
  assert.equal(staleHash.status, 409);
  assert.equal((await client.execute({ sql: "SELECT id FROM question_current WHERE id IN (?,?)", args: [a.id, b.id] })).rows.length, 2);
  const deleted = await apiAdmin.DELETE(request("/api/admin/questions", "DELETE", {
    role: "Admin", ids: [a.id, b.id], expectedRevisions: { [a.id]: 1, [b.id]: 1 },
    expectedContentHashes: { [a.id]: a.content_hash, [b.id]: b.content_hash },
  }));
  assert.equal(deleted.status, 200);
  assert.equal((await deleted.json()).deletedIds.length, 2);
  assert.deepEqual(texts((await readQuestionRevision(client, a.id, 1)).options), defaultTexts);
  assert.deepEqual(texts((await readQuestionRevision(client, b.id, 1)).options), defaultTexts);
  const c = await createQuestion();
  assert.equal((await apiOne.DELETE(request("/api/questions/" + c.id + "?role=Admin", "DELETE"), { params: { id: c.id } })).status, 409);
  assert.equal((await apiOne.DELETE(request("/api/questions/" + c.id + "?role=Admin&expectedRevision=1", "DELETE"), { params: { id: c.id } })).status, 200);
});

test("AI Hint-v3 chỉ nhận canonical IDs/editor draft, không cần gọi provider thật", async () => {
  const q = await createQuestion();
  const old = await apiHintAI.POST(request("/api/ai/hint-v3", "POST", {
    question: q.question, options: defaultTexts, correctAnswer: defaultTexts[1],
  }));
  assert.equal(old.status, 409);
  const good = await apiHintAI.POST(request("/api/ai/hint-v3", "POST", {
    question: q.question, options: q.options, correct_option_id: q.correct_option_id,
  }));
  assert.equal(good.status, 200);
  const events = (await good.text()).split("\n").filter(line => line.startsWith("data: ")).map(line => JSON.parse(line.slice(6)));
  assert.equal(events.find(e => e.type === "hints")?.data.optionHints.length, 4);
});

test("AI biến thể dùng fixture, lưu câu cùng group qua writer và trả object option IDs", async () => {
  const parent = await createQuestion();
  const res = await apiVariant.POST(request("/api/ai/variant", "POST", {
    subject: "Fixture Quiz", question: parent.question, options: parent.options, correct_option_id: parent.correct_option_id,
    questionId: parent.id, questionRevision: parent.content_revision, username: "fixture",
  }));
  assert.equal(res.status, 200);
  const events = (await res.text()).split("\n").filter(line => line.startsWith("data: ")).map(line => JSON.parse(line.slice(6)));
  const data = events.find(event => event.type === "variant")?.data;
  assert.equal(data?.saved, true, JSON.stringify(events));
  assert.equal(data.savedQuestion.parent_question_id, parent.id);
  assert.equal(data.savedQuestion.content_revision, 1);
  assert.equal(data.savedQuestion.correct_option_id, data.savedQuestion.options[1].id);
  assert.equal(Object.hasOwn(data.savedQuestion, "answer"), false);
  assert.equal(Object.hasOwn(data.savedQuestion, "option_ids"), false);
  assert.deepEqual(texts((await readQuestionRevision(client, data.savedQuestion.id, 1)).options), fixtureVariant.options);
});
