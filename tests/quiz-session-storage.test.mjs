import test from "node:test";
import assert from "node:assert/strict";
import {
  createQuizSessionSnapshot,
  inspectSessionRestore,
  listQuizSessions,
  mergeRetainedQuizSessions,
  reconcileSessionWrite,
  removeQuizSession,
  parseQuizSession,
  quizSessionStorageKey,
  restoreSessionQuestions,
  saveQuizSession,
} from "../src/lib/quizSessionStorage.js";

const questions = [
  { id: "q1", question: "Một?", options: ["B", "A"], answer: "A" },
  { id: "q2", question: "Hai?", options: ["D", "C"], answer: "C" },
];

function snapshot(overrides = {}) {
  return createQuizSessionSnapshot({
    sessionId: "s1",
    username: "dat",
    subject: "Mạng máy tính",
    studyMode: "exam",
    practiceMode: "wrong",
    selectedQuestionCount: 2,
    selectedChapters: ["Chương 1"],
    sourceFilter: "core",
    qTypeFilter: "calculation",
    autoNextEnabled: false,
    questions,
    currentQuestionIndex: 1,
    selectedOption: "D",
    isAnswered: false,
    quizProgress: {
      0: { selectedOption: "A", isAnswered: true, isCorrect: true, timeSpent: 4 },
      1: { selectedOption: "D", isAnswered: true, isCorrect: false, timeSpent: 7 },
      99: { selectedOption: "x", isAnswered: true },
    },
    flaggedQuestions: { 1: true, 8: true },
    flashcardRevealed: false,
    points: 4,
    correctAnswers: 1,
    wrongAnswers: 1,
    unattemptedQuestions: 0,
    totalTimeSpent: 11,
    timePerQuestion: 7,
    examTotalDuration: 180,
    examTimeLeft: 120,
    ...overrides,
  }, 1_000_000);
}

test("snapshot preserves order, progress, filters and exam deadline", () => {
  const saved = snapshot();
  assert.deepEqual(saved.questionKeys, ["id:q1", "id:q2"]);
  assert.deepEqual(saved.optionOrders, [["B", "A"], ["D", "C"]]);
  assert.equal(saved.currentQuestionIndex, 1);
  assert.equal(saved.quizProgress[99], undefined);
  assert.deepEqual(saved.flaggedQuestions, { 1: true });
  assert.equal(saved.examEndsAt, 1_120_000);
  assert.equal(saved.sourceFilter, "core");
});

test("restore reconstructs exact shuffled questions from raw bank", () => {
  const restored = restoreSessionQuestions(snapshot(), [
    { ...questions[1], options: ["C", "D"] },
    { ...questions[0], options: ["A", "B"] },
  ]);
  assert.deepEqual(restored.map((q) => q.id), ["q1", "q2"]);
  assert.deepEqual(restored.map((q) => q.options), [["B", "A"], ["D", "C"]]);
});

// Bản v1 thật sự cũ chưa có snapshot/ID; không giả vờ khôi phục khi nội dung ngân hàng đã đổi.
function legacySnapshot(overrides = {}) {
  const saved = JSON.parse(JSON.stringify(snapshot(overrides)));
  for (const key of ["optionIdOrders", "questionRevisions", "questionSnapshots", "selectedOptionId"]) delete saved[key];
  for (const item of Object.values(saved.quizProgress)) delete item.selectedOptionId;
  return saved;
}

test("JSON hỏng/sai version bị từ chối; legacy stale cần đối chiếu thay vì mất phiên", () => {
  assert.equal(parseQuizSession("not-json"), null);
  assert.equal(parseQuizSession(JSON.stringify({ ...snapshot(), version: 99 })), null);
  assert.equal(restoreSessionQuestions(legacySnapshot(), [questions[0]]), null);
  const stale = inspectSessionRestore(legacySnapshot(), [
    questions[0], { ...questions[1], options: ["C", "X"] },
  ]);
  assert.equal(stale.status, "unresolved");
  assert.equal(stale.questions, null);
  assert.match(stale.reason, /snapshot cũ/);
});

test("storage keys separate user, subject and modes; listing removes corrupt data", () => {
  const values = new Map();
  const storage = {
    get length() { return values.size; },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const key = quizSessionStorageKey({
    username: "dat", subject: "Mạng máy tính", studyMode: "exam", practiceMode: "wrong",
  });
  assert.equal(saveQuizSession(storage, key, snapshot()), true);
  values.set(`${key}:broken`, "{");
  const listed = listQuizSessions(storage, { username: "dat", subject: "Mạng máy tính" });
  assert.equal(listed.length, 1);
  assert.equal(listed[0].key, key);
  assert.equal(values.has(`${key}:broken`), false);
  assert.notEqual(key, quizSessionStorageKey({
    username: "other", subject: "Mạng máy tính", studyMode: "exam", practiceMode: "wrong",
  }));
});

test("extended roadmap filters (tier1_2, selectedTopics, difficultyFilter, orderMode, cumulativeReview) are preserved and backward-compatible", () => {
  const saved = snapshot({
    sourceFilter: "tier1_2",
    selectedTopics: ["CIDR, chia mạng con & VLSM"],
    difficultyFilter: "easy",
    orderMode: "progressive",
    cumulativeReview: true,
  });
  assert.equal(saved.sourceFilter, "tier1_2");
  assert.deepEqual(saved.selectedTopics, ["CIDR, chia mạng con & VLSM"]);
  assert.equal(saved.difficultyFilter, "easy");
  assert.equal(saved.orderMode, "progressive");
  assert.equal(saved.cumulativeReview, true);

  // Kiểm tra tương thích ngược với snapshot v1 cũ không có các trường mới
  const legacyRaw = JSON.parse(JSON.stringify(snapshot()));
  delete legacyRaw.selectedTopics;
  delete legacyRaw.difficultyFilter;
  delete legacyRaw.orderMode;
  delete legacyRaw.cumulativeReview;
  const parsedLegacy = parseQuizSession(JSON.stringify(legacyRaw));
  assert.deepEqual(parsedLegacy.selectedTopics, []);
  assert.equal(parsedLegacy.difficultyFilter, "all");
  assert.equal(parsedLegacy.orderMode, "progressive");
  assert.equal(parsedLegacy.cumulativeReview, false);
});

const ids = [
  "e4e627cd-fd52-4513-a697-eb67e5d85c6b",
  "b756ed3f-cefa-4a1e-a66f-ec355d7891aa",
  "50d7963f-a87a-4c65-8708-a73b0d937675",
  "daa12503-ec4d-4642-abb9-2fa03a17162c",
];
const versioned = [
  { ...questions[0], option_ids: [ids[0], ids[1]], correct_option_id: ids[1], content_revision: 1,
    hint_text: "Gợi ý cũ Q1", images: ["old-image"], chapter: "Chương 1" },
  { ...questions[1], option_ids: [ids[2], ids[3]], correct_option_id: ids[3], content_revision: 2,
    hint_text: "Gợi ý cũ Q2", chapter: "Chương 2" },
];

test("phiên mới giữ toàn bộ nội dung/ID/revision đã thấy, kể cả câu bị sửa hoặc xóa khỏi ngân hàng", () => {
  const original = structuredClone(versioned);
  const saved = snapshot({ questions: original });
  assert.ok(saved);
  assert.deepEqual(saved.optionIdOrders, [[ids[0], ids[1]], [ids[2], ids[3]]]);
  assert.deepEqual(saved.questionRevisions, [1, 2]);
  assert.equal(saved.quizProgress[0].selectedOptionId, ids[1]);
  assert.equal(saved.selectedOptionId, ids[2]);
  original[0].options[0] = "Text sửa sau khi chụp";
  original[0].images[0] = "new-image";
  const currentBank = [{
    ...versioned[0], question: "Câu mới", options: ["Text mới", "A"],
    answer: "Text mới", correct_option_id: ids[0], content_revision: 3, hint_text: "Gợi ý mới",
  }];
  const restored = inspectSessionRestore(saved, currentBank);
  assert.equal(restored.status, "ready");
  assert.deepEqual(restored.questions[0].options, ["B", "A"]);
  assert.equal(restored.questions[0].answer, "A");
  assert.equal(restored.questions[0].question, "Một?");
  assert.equal(restored.questions[0].hint_text, "Gợi ý cũ Q1");
  assert.deepEqual(restored.questions[0].images, ["old-image"]);
  assert.equal(restored.questions[0].content_revision, 1);
  assert.equal(restored.questions[1].content_revision, 2);
  assert.equal(restored.quizProgress[0].isCorrect, true);
  assert.equal(restored.quizProgress[1].isCorrect, false);
  assert.equal(inspectSessionRestore(saved, []).status, "ready");
});

test("ID, revision, stem key hoặc lựa chọn trong snapshot mâu thuẫn thì unresolved, không fallback ngân hàng", () => {
  const saved = snapshot({ questions: versioned });
  for (const alter of [
    (value) => { value.optionIdOrders[0].reverse(); },
    (value) => { value.questionRevisions[1] = 7; },
    (value) => { value.questionSnapshots[0].id = "q-khac"; },
    (value) => { value.quizProgress[0].selectedOptionId = ids[0]; },
    (value) => { value.questionSnapshots[1].options[0] = "Đáp án mới"; },
  ]) {
    const changed = structuredClone(saved);
    alter(changed);
    assert.equal(inspectSessionRestore(changed, versioned).status, "unresolved");
    assert.ok(parseQuizSession(JSON.stringify(changed)), "metadata mâu thuẫn vẫn được giữ");
  }
});

test("legacy exact text có thể khôi phục và ánh xạ ID baseline; revision cao hơn cần snapshot cũ", () => {
  const saved = legacySnapshot();
  const current = [
    { ...versioned[0], options: ["A", "B"], option_ids: [ids[1], ids[0]] },
    { ...versioned[1], content_revision: 1 },
  ];
  const restored = inspectSessionRestore(saved, current);
  assert.equal(restored.status, "ready");
  assert.deepEqual(restored.questions[0].options, ["B", "A"]);
  assert.deepEqual(restored.questions[0].option_ids, [ids[0], ids[1]]);
  assert.equal(restored.questions[0].sessionProvenance, "pre_migration_baseline");
  assert.equal(restored.quizProgress[0].selectedOptionId, ids[1]);
  assert.equal(restored.selectedOptionId, ids[2]);
  assert.equal(inspectSessionRestore(saved, versioned).status, "unresolved");
  assert.equal(inspectSessionRestore(saved, [...questions, questions[0]]).status, "unresolved");
});

test("khóa text không ID legacy vẫn có thể tạo và khôi phục snapshot độc lập", () => {
  const noId = questions.map(({id, ...question}) => question);
  const saved = snapshot({ questions:noId });
  assert.deepEqual(saved.questionKeys, ["text:Một?", "text:Hai?"]);
  assert.equal(inspectSessionRestore(saved, []).status, "ready");
  const old = legacySnapshot({ questions:noId });
  assert.equal(inspectSessionRestore(old,noId).status, "ready");
});

function memoryStorage() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.get(key) ?? null; },
    setItem(key,value) { values.set(key,value); },
    removeItem(key) { values.delete(key); },
  };
}

test("không lọc/xóa phiên stale hoặc bản client chưa hỗ trợ; giữ cả local/remote xung đột", () => {
  const storage = memoryStorage();
  const key = quizSessionStorageKey({username:"dat",subject:"Mạng máy tính",studyMode:"exam",practiceMode:"wrong"});
  const stale = legacySnapshot();
  storage.setItem(key, JSON.stringify(stale));
  storage.setItem(key+":future",JSON.stringify({...stale,version:9}));
  const local = listQuizSessions(storage,{username:"dat",subject:"Mạng máy tính"});
  assert.equal(local.length,1);
  assert.ok(storage.getItem(key));
  assert.ok(storage.getItem(key+":future"));
  const remote = {...snapshot({ questions:versioned }), sessionId:"session-khac", updatedAt:stale.updatedAt+1};
  const entries = mergeRetainedQuizSessions(local,[{key,session:remote}],[]);
  assert.equal(entries.length,2);
  assert.ok(entries.every(e=>e.conflict&&e.restoreStatus==="unresolved"));
  assert.deepEqual(new Set(entries.map(e=>e.origin)),new Set(["local","remote"]));
  assert.notEqual(entries[0].entryId,entries[1].entryId);
  assert.equal(storage.getItem(key),JSON.stringify(stale));
});

test("PUT cùng phiên mới hơn và retry giống nhau; timestamp cũ, tie khác payload, phiên khác phải từ chối", () => {
  const first = snapshot({ questions:versioned });
  const next = {...first,updatedAt:first.updatedAt+1,timePerQuestion:8};
  assert.equal(reconcileSessionWrite(first,next).status,"write");
  assert.equal(reconcileSessionWrite(next,next).status,"idempotent");
  assert.equal(reconcileSessionWrite(next,first).status,"conflict");
  assert.equal(reconcileSessionWrite(next,{...next,timePerQuestion:99}).status,"conflict");
  const different = {...next,sessionId:"session-khac",updatedAt:next.updatedAt+1};
  assert.equal(reconcileSessionWrite(next,different).status,"conflict");
  assert.equal(reconcileSessionWrite(next,different,{replaceSessionId:"wrong"}).status,"conflict");
  assert.equal(reconcileSessionWrite(next,different,{replaceSessionId:next.sessionId}).status,"write");
});

test("phiên có snapshot không bị client legacy ghi đè; cho phép legacy exact upgrade", () => {
  const before = legacySnapshot();
  const current = snapshot({questions:versioned});
  const upgrade = {...current,updatedAt:before.updatedAt+1};
  assert.equal(reconcileSessionWrite(before,upgrade).status,"write");
  const downgrade = {...before,updatedAt:upgrade.updatedAt+1};
  assert.equal(reconcileSessionWrite(upgrade,downgrade).status,"conflict");
  const legacyId = {...before,sessionId:""};
  const newId = {...upgrade,sessionId:"session-khoi-phuc"};
  assert.equal(reconcileSessionWrite(legacyId,newId).status,"write");
});

test("snapshot immutable; cho phép chèn instantRepeat nhưng không đảo câu hay sửa bản gốc", () => {
  const before = snapshot({questions:versioned});
  const repeat = {...versioned[0],options:["A","B"],option_ids:[ids[1],ids[0]],instantRepeat:true};
  const withRepeat = snapshot({
    questions:[versioned[0],repeat,versioned[1]], currentQuestionIndex:2,
    quizProgress:{0:before.quizProgress[0],2:before.quizProgress[1]},
  });
  const after={...withRepeat,updatedAt:before.updatedAt+1};
  assert.equal(reconcileSessionWrite(before,after).status,"write");
  const changed = snapshot({questions:[{...versioned[0],hint_text:"hint sửa"},versioned[1]]});
  assert.equal(reconcileSessionWrite(before,{...changed,updatedAt:before.updatedAt+1}).status,"conflict");
  const reordered = snapshot({
    questions:[versioned[1],versioned[0]],currentQuestionIndex:0,
    quizProgress:{0:before.quizProgress[1],1:before.quizProgress[0]},
  });
  assert.equal(reconcileSessionWrite(before,{...reordered,updatedAt:before.updatedAt+1}).status,"conflict");
});

test("không làm mất đáp án đã chọn/chấm; thi thử vẫn được đổi đáp án hợp lệ", () => {
  const practice = snapshot({questions:versioned,studyMode:"practice"});
  assert.equal(reconcileSessionWrite(practice,{
    ...practice,updatedAt:practice.updatedAt+1,quizProgress:{0:practice.quizProgress[0]},
  }).status,"conflict");
  const changeChoice = original => ({
    ...original,updatedAt:original.updatedAt+1,
    quizProgress:{...original.quizProgress,0:{
      ...original.quizProgress[0],selectedOption:"B",selectedOptionId:ids[0],isCorrect:false,
    }},
  });
  assert.equal(reconcileSessionWrite(practice,changeChoice(practice)).status,"conflict");
  const exam = snapshot({questions:versioned});
  assert.equal(reconcileSessionWrite(exam,changeChoice(exam)).status,"write");
});

test("xóa/lưu cục bộ có guard ID, không đụng phiên khác", () => {
  const storage = memoryStorage();
  const key = "session";
  const first = snapshot({questions:versioned});
  assert.equal(saveQuizSession(storage,key,first),true);
  assert.equal(removeQuizSession(storage,key,"wrong"),false);
  assert.ok(storage.getItem(key));
  const other={...first,sessionId:"s2",updatedAt:first.updatedAt+1};
  assert.equal(saveQuizSession(storage,key,other),false);
  assert.equal(saveQuizSession(storage,key,other,{replaceSessionId:first.sessionId}),true);
  assert.equal(removeQuizSession(storage,key,first.sessionId),false);
  assert.equal(removeQuizSession(storage,key,other.sessionId),true);
  assert.equal(storage.getItem(key),null);
});
