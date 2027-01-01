import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@libsql/client";
import {
  clearLegacyLocalQuizSessions,
  createQuizSessionSnapshot,
  singleQuizSessionKey,
} from "../src/lib/quizSessionStorage.js";
import { ensureSessionIdentitySchema } from "../src/lib/quizSessionMigrationServer.js";

function makeSnapshot({ username = "alice", subject = "mmt", sessionId, historyId, activeToken, updatedAt }) {
  const o1 = randomUUID();
  const o2 = randomUUID();
  return createQuizSessionSnapshot(
    {
      username,
      subject,
      sessionId,
      sessionVersion: 0,
      historyId,
      activeToken,
      studyMode: "practice",
      practiceMode: "normal",
      selectedQuestionCount: 1,
      selectedChapters: ["Ch1"],
      selectedTopics: ["T1"],
      questions: [
        {
          id: "q1",
          question: "1+1=?",
          options: [
            { id: o1, text: "2" },
            { id: o2, text: "3" },
          ],
          correct_option_id: o1,
          content_revision: 1,
        },
      ],
      currentQuestionIndex: 0,
      quizProgress: {},
      flaggedQuestions: {},
      points: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      unattemptedQuestions: 1,
      totalTimeSpent: 0,
      timePerQuestion: 0,
      examTotalDuration: 0,
      examTimeLeft: 0,
    },
    updatedAt
  );
}

test("singleQuizSessionKey gộp về duy nhất 1 khóa cho mỗi cặp (username, subject)", () => {
  const k1 = singleQuizSessionKey({ username: "Alice", subject: "Mạng Máy Tính" });
  const k2 = singleQuizSessionKey({ username: "alice", subject: "mạng máy tính" });
  assert.equal(k1, k2);
  assert.ok(k1.startsWith("quiz-active-v2:"));
});

test("clearLegacyLocalQuizSessions chỉ xóa cache cũ của đúng môn học", () => {
  const store = new Map([
    ["quiz-progress-v1:Alice:mmt:practice:normal", "{}"],
    ["quiz-session-write-v2:quiz-progress-v1:Alice:mmt:practice:normal:sid1", "{}"],
    ["quiz-session-deleted-v2:quiz-progress-v1:Alice:mmt:practice:normal:sid1", "1"],
    ["quiz-session-conflict-backup:quiz-progress-v1:Alice:mmt:practice:normal:r1", "{}"],
    ["quiz-progress-v1:Alice:toan:practice:normal", "{}"],
    ["quiz_ui_prefs_v1:Alice", "{}"],
  ]);
  const storage = {
    get length() {
      return store.size;
    },
    key: (i) => Array.from(store.keys())[i] ?? null,
    removeItem: (k) => store.delete(k),
  };
  const removed = clearLegacyLocalQuizSessions(storage, { username: "Alice", subject: "mmt" });
  assert.equal(removed, 4);
  assert.equal(store.has("quiz-progress-v1:Alice:toan:practice:normal"), true);
  assert.equal(store.has("quiz_ui_prefs_v1:Alice"), true);
});

test("Trigger quiz_session_v2 chấp nhận snapshot có activeToken và chặn trùng tombstone", async () => {
  const db = createClient({ url: ":memory:" });
  await db.execute(`CREATE TABLE user_quiz_sessions (
    session_key TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    subject TEXT NOT NULL,
    session_json TEXT NOT NULL,
    updated_at TEXT
  )`);
  await ensureSessionIdentitySchema(db);

  const key = singleQuizSessionKey({ username: "alice", subject: "mmt" });
  const sid1 = randomUUID();
  const s1 = makeSnapshot({ sessionId: sid1, historyId: "h1", activeToken: "tok-1", updatedAt: 1000 });
  assert.equal(s1.activeToken, "tok-1");

  await db.execute({
    sql: "INSERT INTO user_quiz_sessions(session_key,username,subject,session_json,updated_at) VALUES(?,?,?,?,?)",
    args: [key, "alice", "mmt", JSON.stringify({ ...s1, sessionVersion: 1 }), new Date().toISOString()],
  });

  // Cập nhật tại chỗ cùng session_key với activeToken mới (giả lập GET ?claim=1) phải thành công.
  const sClaimed = { ...s1, sessionVersion: 2, activeToken: "tok-2", updatedAt: 2000 };
  await db.execute({
    sql: "UPDATE user_quiz_sessions SET session_json=?, updated_at=? WHERE session_key=?",
    args: [JSON.stringify(sClaimed), new Date().toISOString(), key],
  });

  const tombstonesBefore = await db.execute("SELECT COUNT(*) AS cnt FROM quiz_session_tombstones");
  assert.equal(Number(tombstonesBefore.rows[0].cnt), 0);

  // Xóa phiên cũ sẽ tạo tombstone cho (key, sid1). Chèn lại sid1 trên cùng key bị trigger chặn.
  await db.execute({ sql: "DELETE FROM user_quiz_sessions WHERE session_key=?", args: [key] });
  await assert.rejects(
    () =>
      db.execute({
        sql: "INSERT INTO user_quiz_sessions(session_key,username,subject,session_json,updated_at) VALUES(?,?,?,?,?)",
        args: [key, "alice", "mmt", JSON.stringify({ ...s1, sessionVersion: 1 }), new Date().toISOString()],
      }),
    /QUIZ_SESSION_RELOAD_REQUIRED/
  );

  // Sinh sessionId mới trên cùng key phải chèn thành công.
  const s2 = makeSnapshot({ sessionId: randomUUID(), historyId: "h2", activeToken: "tok-3", updatedAt: 3000 });
  await db.execute({
    sql: "INSERT INTO user_quiz_sessions(session_key,username,subject,session_json,updated_at) VALUES(?,?,?,?,?)",
    args: [key, "alice", "mmt", JSON.stringify({ ...s2, sessionVersion: 1 }), new Date().toISOString()],
  });
  const countAfter = await db.execute("SELECT COUNT(*) AS cnt FROM user_quiz_sessions");
  assert.equal(Number(countAfter.rows[0].cnt), 1);
});
