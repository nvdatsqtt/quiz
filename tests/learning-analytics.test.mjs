/**
 * Unit test Tier 1 cho module phân tích năng lực học tập (src/lib/learningAnalytics.js).
 * Kiểm chứng phân loại 5 trạng thái dựa trên chuỗi Đúng/Sai và lịch sử hỏi đáp AI.
 */

import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeQuestionTrajectory,
  buildLearningAnalyticsReport,
} from "../src/lib/learningAnalytics.js";
import {
  buildGlobalCoachMessages,
  parseTargetedPracticeJson,
} from "../src/lib/aiPrompts.js";

const makeAttempts = (codes) =>
  codes.map((c, idx) => ({
    isCorrect: c === "C",
    answeredAt: new Date(Date.UTC(2026, 11, 20 + idx, 10, 0, 0)).toISOString(),
  }));

test("phân loại đúng chuỗi W->W là persistent_weak", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["W", "W"]));
  assert.equal(res.masteryStatus, "persistent_weak");
  assert.equal(res.wrongCount, 2);
  assert.equal(res.correctCount, 0);
  assert.equal(res.regressedCount, 0);
  assert.equal(res.currentWrongStreak, 2);
});

test("phân loại đúng chuỗi C->W là fragile (tái sai)", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["C", "W"]));
  assert.equal(res.masteryStatus, "fragile");
  assert.equal(res.regressedCount, 1);
  assert.equal(res.lastOutcome, "W");
});

test("phân loại đúng chuỗi W->C->W là fragile", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["W", "C", "W"]));
  assert.equal(res.masteryStatus, "fragile");
  assert.equal(res.regressedCount, 1);
  assert.equal(res.recoveredCount, 1);
});

test("phân loại đúng chuỗi W->W->C là recovering", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["W", "W", "C"]));
  assert.equal(res.masteryStatus, "recovering");
  assert.equal(res.currentCorrectStreak, 1);
  assert.equal(res.recoveredCount, 1);
});

test("phân loại đúng chuỗi W->C->C chưa đủ ba lần xác nhận", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["W", "C", "C"]));
  assert.equal(res.masteryStatus, "recovering");
  assert.equal(res.currentCorrectStreak, 2);
});

test("phân loại đúng chuỗi C->W->C->C->C là mastered (khắc phục bền vững sau tái sai)", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["C", "W", "C", "C", "C"]));
  assert.equal(res.masteryStatus, "mastered");
  assert.equal(res.regressedCount, 1);
  assert.equal(res.currentCorrectStreak, 3);
});

test("không hạ mức chỉ vì đọc thêm sau khi trả lời", () => {
  const res = analyzeQuestionTrajectory(makeAttempts(["C"]), null, {
    askCount: 2,
    recentQuestions: ["Sao đáp án không phải A?", "Giải thích thêm phần này"],
  });
  assert.equal(res.masteryStatus, "newly_learned");
  assert.equal(res.aiAskCount, 2);
});

test("buildLearningAnalyticsReport tổng hợp chuẩn 5 nhóm, byChapter, aiConfusionSummary và markdownSummary", () => {
  const questions = [
    { id: "q1", chapter: "Chương 1", topic: "IP", q_type: "calculation", difficulty: "medium", question: "Câu 1?", answer: "A" },
    { id: "q2", chapter: "Chương 1", topic: "IP", q_type: "theory", difficulty: "easy", question: "Câu 2?", answer: "B" },
    { id: "q3", chapter: "Chương 2", topic: "TCP", q_type: "theory", difficulty: "hard", question: "Câu 3?", answer: "C" },
    { id: "q4", chapter: "Chương 2", topic: "UDP", q_type: "theory", difficulty: "easy", question: "Câu 4?", answer: "D" },
  ];
  const attempts = [
    { question_id: "q1", is_correct: 0, answered_at: "2026-12-20T10:00:00Z" },
    { question_id: "q1", is_correct: 0, answered_at: "2026-12-21T10:00:00Z" },
    { question_id: "q2", is_correct: 1, answered_at: "2026-12-20T10:00:00Z" },
    { question_id: "q2", is_correct: 0, answered_at: "2026-12-22T10:00:00Z" },
    { question_id: "q3", is_correct: 0, answered_at: "2026-12-20T10:00:00Z" },
    { question_id: "q3", is_correct: 1, answered_at: "2026-12-23T10:00:00Z" },
  ];
  const aiChats = [
    {
      scope: "quiz",
      subject: "Mạng máy tính",
      context_key: "q1",
      updated_at: "2026-12-21T12:00:00Z",
      messages_json: JSON.stringify([
        { role: "user", content: "Tính subnet sao cho nhanh?" },
        { role: "assistant", content: "Dùng công thức 2^h - 2..." },
      ]),
    },
    {
      scope: "theory",
      subject: "Mạng máy tính",
      context_key: "Mạng máy tính|||Chương 2|||TCP",
      updated_at: "2026-12-22T12:00:00Z",
      messages_json: JSON.stringify([
        { role: "user", content: "3-way handshake khác gì 4-way?" },
      ]),
    },
  ];

  const report = buildLearningAnalyticsReport({
    username: "Admin",
    subject: "Mạng máy tính",
    questions,
    attempts,
    userStats: [],
    aiChats,
  });

  assert.equal(report.overall.totalQuestions, 4);
  assert.equal(report.overall.persistent_weak, 1);
  assert.equal(report.overall.fragile, 1);
  assert.equal(report.overall.recovering, 1);
  assert.equal(report.overall.unseen, 1);
  assert.equal(report.overall.totalRegressions, 1);
  assert.equal(report.overall.totalAiUserQuestions, 2);
  assert.equal(report.aiConfusionSummary.length, 2);
  assert.ok(report.markdownSummary.includes("Sai dai dẳng"));
  assert.ok(report.markdownSummary.includes("Tính subnet sao cho nhanh?"));
});

test("buildGlobalCoachMessages và parseTargetedPracticeJson hoạt động chuẩn xác", () => {
  const msgs = buildGlobalCoachMessages({
    subject: "Mạng máy tính",
    username: "Admin",
    learningSummaryMarkdown: "# HỒ SƠ\n- Sai dai dẳng: 3",
    userMessage: "Tôi còn yếu phần nào?",
  });
  assert.equal(msgs[0].role, "system");
  assert.ok(msgs[0].content.includes("Sai dai dẳng: 3"));
  assert.equal(msgs[msgs.length - 1].content, "Tôi còn yếu phần nào?");

  const rawAi = "```json\n" + JSON.stringify({
    title: "Ôn nhanh Subnet",
    focusSummary: "Khắc phục lỗi chia IP",
    questions: [
      {
        question: "Mạng /26 có bao nhiêu host khả dụng?",
        options: ["30", "62", "64", "126"],
        answerIndex: 1,
        explanation: "2^6 - 2 = 62.",
        chapter: "Tầng Mạng",
        topic: "Subnetting",
      },
    ],
  }) + "\n```";
  const parsed = parseTargetedPracticeJson(rawAi);
  assert.ok(parsed);
  assert.equal(parsed.questions.length, 1);
  assert.equal(parsed.questions[0].answerIndex, 1);
  assert.equal(Object.hasOwn(parsed.questions[0], "answer"), false);
});
