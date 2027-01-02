/** Bảng bổ sung độc lập với câu hỏi và lịch sử gốc. Không đổi dữ liệu của phiên cũ. */
export const studySchema = [
  `CREATE TABLE IF NOT EXISTS study_extra_reviews (
    username TEXT NOT NULL COLLATE NOCASE, subject TEXT NOT NULL COLLATE NOCASE,
    kind TEXT NOT NULL, item_key TEXT NOT NULL, run_id TEXT NOT NULL,
    answered_at TEXT NOT NULL, selected TEXT NOT NULL, correct INTEGER NOT NULL,
    quality INTEGER NOT NULL, schedule TEXT NOT NULL,
    PRIMARY KEY(username,subject,kind,item_key,run_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_extra_review_time ON study_extra_reviews
    (username,subject,kind,item_key,answered_at,run_id)`,
  "CREATE TABLE IF NOT EXISTS study_topic_checks (username TEXT COLLATE NOCASE, topic_id TEXT, completed_at INTEGER NOT NULL, PRIMARY KEY(username,topic_id))",
  `CREATE TABLE IF NOT EXISTS study_plans (
    id TEXT PRIMARY KEY, username TEXT NOT NULL COLLATE NOCASE, subject TEXT NOT NULL,
    plan_json TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS idx_study_plans_user ON study_plans(username, updated_at DESC)",
  `CREATE TABLE IF NOT EXISTS study_feedback (
    attempt_id TEXT PRIMARY KEY REFERENCES user_question_attempts(id) ON DELETE CASCADE,
    assisted INTEGER NOT NULL DEFAULT 0, guessed INTEGER NOT NULL DEFAULT 0,
    instant_repeat INTEGER NOT NULL DEFAULT 0, reason TEXT NOT NULL DEFAULT '',
    seconds INTEGER NOT NULL DEFAULT 0, quality INTEGER
  )`,
  "CREATE TABLE IF NOT EXISTS study_receipts (username TEXT NOT NULL, request_id TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(username, request_id))",
];
