import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@libsql/client";
import { createCustomQuizQuestions, gradeCustomQuizAnswers, validateCustomQuizQuestions } from "../src/lib/customQuizIdentity.js";
import { migrateLegacyCustomQuizzes, installCustomQuizIdentityGuards } from "../src/lib/customQuizIdentityMigration.js";

test("Đề cá nhân cấp định danh riêng, chấm ID/revision, không nhận text hoặc lượt thiếu", () => {
  const drafts = [
    {question:"Câu A",options:["a","b"],answerIndex:1},
    {question:"Câu B",options:["c","d"],answerIndex:0},
  ];
  const questions = createCustomQuizQuestions(drafts, randomUUID);
  assert.ok(validateCustomQuizQuestions(questions));
  assert.equal(Object.hasOwn(questions[0],"answer"),false);
  const answer = (q, id) => ({questionId:q.id,questionRevision:q.revision,selectedOptionId:id});
  const answers = [answer(questions[0],questions[0].correct_option_id), answer(questions[1],null)];
  assert.deepEqual(gradeCustomQuizAnswers(questions,answers), {ok:true, correctCount:1,totalCount:2});
  assert.equal(gradeCustomQuizAnswers(questions,[{...answers[0], questionRevision:2}, answers[1]]).ok,false);
  assert.equal(gradeCustomQuizAnswers(questions,[{...answers[0], selectedOptionId:"b"},answers[1]]).ok,false);
  assert.equal(gradeCustomQuizAnswers(questions,[answers[0],answers[0]]).ok,false);
  assert.equal(gradeCustomQuizAnswers(questions,[answers[0]]).ok,false);
  assert.equal(createCustomQuizQuestions([{question:"Câu?",options:["a","b"],answerIndex:3}],randomUUID),null);
});

test("Migration đề cá nhân ngoại tuyến giữ nguyên bộ mơ hồ, SQL guard chặn writer cũ", async () => {
  const db = createClient({url:"file::memory:"});
  try {
    await db.execute("CREATE TABLE user_custom_quizzes(id TEXT PRIMARY KEY, questions_json TEXT, attempts_count INTEGER DEFAULT 0)");
    const legacy = [{question:"Câu cũ",options:["A","B"],answer:"B",explanation:"Giải thích"}];
    const unresolved = [{question:"Câu mơ hồ",options:["A","A"],answer:"A"}];
    const insert = (id, questions) => db.execute({sql:"INSERT INTO user_custom_quizzes(id,questions_json) VALUES(?,?)",args:[id,JSON.stringify(questions)]});
    const read = async (id) => JSON.parse((await db.execute({sql:"SELECT questions_json FROM user_custom_quizzes WHERE id=?",args:[id]})).rows[0].questions_json);
    await insert("old", legacy); await insert("unresolved", unresolved);
    assert.deepEqual(await migrateLegacyCustomQuizzes(db), {scanned:2,alreadyMigrated:0,ready:1,applied:0,unresolved:["unresolved"]});
    assert.deepEqual(await read("old"),legacy);
    const migrated = await migrateLegacyCustomQuizzes(db,{apply:true});
    assert.equal(migrated.applied,1);
    const canonical = await read("old");
    assert.ok(validateCustomQuizQuestions(canonical));
    assert.equal(canonical[0].options[1].id,canonical[0].correct_option_id);
    assert.deepEqual(await read("unresolved"),unresolved);
    assert.equal((await migrateLegacyCustomQuizzes(db,{apply:true})).alreadyMigrated,1);
    assert.deepEqual(await read("old"),canonical);
    await installCustomQuizIdentityGuards(db);
    await assert.rejects(insert("bad",legacy));
    await assert.rejects(insert("bad2", [{...canonical[0],correct_option_id:randomUUID()}]));
    await assert.rejects(insert("bad3", [{...canonical[0],answer:"B"}]));
    await insert("new",createCustomQuizQuestions([{question:"Mới",options:["a","b"],answerIndex:0}],randomUUID));
    await assert.rejects(db.execute({sql:"UPDATE user_custom_quizzes SET questions_json=? WHERE id='old'",args:[JSON.stringify(unresolved)]}));
    await db.execute("UPDATE user_custom_quizzes SET attempts_count=attempts_count+1 WHERE id='old'");
    assert.equal(Number((await db.execute("SELECT attempts_count FROM user_custom_quizzes WHERE id='old'")).rows[0].attempts_count),1);
  } finally {db.close();}
});
