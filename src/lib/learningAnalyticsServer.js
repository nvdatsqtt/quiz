/**
 * Module Server-side hỗ trợ:
 *  1. Tự động trích xuất ngược (backfill) lịch sử Đúng/Sai từ `quiz_history.list_questions`
 *     sang bảng `user_question_attempts` (idempotent, chống trùng lặp bằng `source_ref = "history:<id>"`).
 *  2. Tải dữ liệu tổng hợp từ Turso DB và gọi `buildLearningAnalyticsReport`.
 */

import client, { initDb } from "@/lib/turso";
import { backfillHistoryAttempts } from "@/lib/historyRevisionServer";
import { buildLearningAnalyticsReport } from "@/lib/learningAnalytics";

/** Đảm bảo schema rồi backfill bằng cùng bộ xử lý revision của API lịch sử. */
export async function ensureUserAttemptsBackfilled(username) {
  if (!String(username || "").trim()) return 0;
  await initDb();
  return backfillHistoryAttempts(client, username);
}

/**
 * Tải toàn bộ dữ liệu học tập của một người dùng và trả về báo cáo đã phân tích.
 * @param {{username: string, subject?: string}} params Tham số truy vấn.
 * @returns {Promise<{subjects: Array<{id: string, name: string}>, report: Object}>}
 */
export async function loadUserLearningReport({ username, subject = "all" }) {
  const cleanUser = String(username || "").trim();
  const cleanSubject = String(subject || "all").trim() || "all";
  const isAll = cleanSubject.toLowerCase() === "all";

  if (!cleanUser) {
    return {
      subjects: [],
      report: buildLearningAnalyticsReport({ username: "", subject: cleanSubject }),
    };
  }

  await initDb();
  // Đảm bảo dữ liệu cũ từ quiz_history đã được backfill vào user_question_attempts
  await ensureUserAttemptsBackfilled(cleanUser);

  const [subjectsRes, userRes, attemptsRes, aiChatsRes, historyRes] = await Promise.all([
    client.execute("SELECT id, name FROM subjects WHERE COALESCE(is_hidden, 0) = 0 ORDER BY name ASC;"),
    client.execute({
      sql: "SELECT question_stats FROM users WHERE lower(username) = ? LIMIT 1;",
      args: [cleanUser.toLowerCase()],
    }),
    client.execute(
      isAll
        ? {
            sql: `SELECT question_id, is_correct, selected_text, source_mode, source_ref, answered_at, f.assisted, f.guessed, f.instant_repeat
                  FROM user_question_attempts a LEFT JOIN study_feedback f ON a.id = f.attempt_id
                  WHERE lower(username) = ?
                  ORDER BY answered_at ASC;`,
            args: [cleanUser.toLowerCase()],
          }
        : {
            sql: `SELECT question_id, is_correct, selected_text, source_mode, source_ref, answered_at, f.assisted, f.guessed, f.instant_repeat
                  FROM user_question_attempts a LEFT JOIN study_feedback f ON a.id = f.attempt_id
                  WHERE lower(username) = ? AND lower(subject) = lower(?)
                  ORDER BY answered_at ASC;`,
            args: [cleanUser.toLowerCase(), cleanSubject],
          }
    ),
    client.execute({
      sql: `SELECT scope, subject, context_key, messages_json, updated_at
            FROM user_ai_chats
            WHERE lower(username) = ? AND scope IN ('quiz', 'theory')
            ORDER BY updated_at DESC;`,
      args: [cleanUser.toLowerCase()],
    }),
    client.execute(
      isAll
        ? {
            sql: `SELECT id, subject, date, score, totalQuestions, correctAnswers, wrongAnswers, timeSpent
                  FROM quiz_history
                  WHERE lower(username) = ?
                  ORDER BY date DESC
                  LIMIT 15;`,
            args: [cleanUser.toLowerCase()],
          }
        : {
            sql: `SELECT id, subject, date, score, totalQuestions, correctAnswers, wrongAnswers, timeSpent
                  FROM quiz_history
                  WHERE lower(username) = ? AND lower(subject) = lower(?)
                  ORDER BY date DESC
                  LIMIT 15;`,
            args: [cleanUser.toLowerCase(), cleanSubject],
          }
    ),
  ]);

  const subjects = subjectsRes.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
  }));

  const qRes = await client.execute(
    isAll
      ? `SELECT q.id, q.external_key, q.chapter, q.topic, q.difficulty, q.source_tier, q.q_type,
                q.question_role, q.parent_question_id, q.concept_tag, q.question, q.answer, s.name AS subject_name
         FROM questions q
         JOIN subjects s ON q.subject_id = s.id
         WHERE COALESCE(s.is_hidden, 0) = 0;`
      : {
          sql: `SELECT q.id, q.external_key, q.chapter, q.topic, q.difficulty, q.source_tier, q.q_type,
                       q.question_role, q.parent_question_id, q.concept_tag, q.question, q.answer, s.name AS subject_name
                FROM questions q
                JOIN subjects s ON q.subject_id = s.id
                WHERE lower(s.name) = lower(?);`,
          args: [cleanSubject],
        }
  );

  let userStats = [];
  if (userRes.rows.length > 0) {
    try {
      const parsed = JSON.parse(String(userRes.rows[0].question_stats || "[]"));
      if (Array.isArray(parsed)) userStats = parsed;
    } catch {
      userStats = [];
    }
  }

  const recentSessions = historyRes.rows.map((r) => {
    const total = Number(r.totalQuestions || 0);
    const correct = Number(r.correctAnswers || 0);
    return {
      id: String(r.id),
      subject: String(r.subject || ""),
      date: String(r.date || ""),
      score: Number(r.score || 0),
      total,
      correct,
      wrong: Number(r.wrongAnswers || 0),
      timeSpent: Math.round(Number(r.timeSpent || 0)),
      accuracyPct: total > 0 ? Math.round((correct / total) * 100) : 0,
    };
  });

  const report = buildLearningAnalyticsReport({
    username: cleanUser,
    subject: isAll ? "all" : cleanSubject,
    questions: qRes.rows,
    attempts: attemptsRes.rows,
    userStats,
    aiChats: aiChatsRes.rows,
    recentSessions,
  });

  return { subjects, report };
}
