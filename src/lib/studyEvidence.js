import { masteryEvidence } from "./learningMastery.js";

/** Đọc nhật ký theo môn để màn hình ôn và kế hoạch dùng cùng bằng chứng, loại tự chấm thẻ. */
export async function readEvidence(db, username, subject) {
  const { rows } = await db.execute({
    sql: `SELECT a.question_id, a.answered_at, a.source_ref, a.is_correct, a.source_mode,
                 f.assisted, f.guessed, f.instant_repeat, f.seconds, f.reason, f.quality
          FROM user_question_attempts a LEFT JOIN study_feedback f ON f.attempt_id = a.id
          WHERE LOWER(a.username) = LOWER(?) AND LOWER(a.subject) = LOWER(?)
          AND a.source_mode <> 'flashcard' ORDER BY a.answered_at, a.id`,
    args: [username, subject],
  });
  const grouped = new Map();
  for (const r of rows) {
    if (!grouped.has(r.question_id)) grouped.set(r.question_id, []);
    grouped.get(r.question_id).push({
      ...r, isCorrect: Boolean(r.is_correct), answeredAt: r.answered_at,
      sourceRef: r.source_ref, instantRepeat: Boolean(r.instant_repeat),
    });
  }
  return new Map([...grouped].map(([id, attempts]) => {
    const last = attempts.at(-1);
    return [id, {
      ...masteryEvidence(attempts), answered: true,
      correct: attempts.filter(x => x.isCorrect).length,
      wrong: attempts.filter(x => !x.isCorrect).length,
      lastAnswer: last.answeredAt, assisted: Boolean(last.assisted), guessed: Boolean(last.guessed),
      recentOutcomes: attempts.slice(-15).map(x => x.isCorrect ? "C" : "W"),
      attempts,
    }];
  }));
}
