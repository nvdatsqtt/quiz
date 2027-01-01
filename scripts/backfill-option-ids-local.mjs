#!/usr/bin/env node
/**
 * Migration ID phương án CHỈ trên SQLite cục bộ đã được chuẩn bị cô lập.
 * Mặc định dry-run; --apply tạo backup VACUUM INTO trước khi thêm schema/ID.
 * Không đọc .env, không nhận libsql/HTTP URL, không nhắm thư mục repo production.
 * Ví dụ: node scripts/backfill-option-ids-local.mjs --db=/tmp/quiz-quality-20270101/rehearsal.db
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { createClient } from "@libsql/client";
import { migrateQuestionIdentitySchema } from "../src/lib/questionRevisionStore.js";

const worktree = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const allowedRoots = [path.join(worktree, "local-db"), "/tmp/quiz-quality-20270101"];
const args = process.argv.slice(2);
const dbArg = args.find((arg) => arg.startsWith("--db="))?.slice(5);
const subjectId = args.find((arg) => arg.startsWith("--subject-id="))?.slice(13);
const apply = args.includes("--apply");
if (args.some((arg) => !["--apply", "--dry-run"].includes(arg) && !arg.startsWith("--db=") && !arg.startsWith("--subject-id=")) ||
    (apply && args.includes("--dry-run")) || !dbArg || !path.isAbsolute(dbArg) || dbArg.includes("\0")) {
  throw new Error("Cần --db=/đường/dẫn/SQLite-cô-lập (dry-run mặc định); tùy chọn --apply hoặc --subject-id=ID.");
}
const selected = fs.realpathSync(dbArg);
const within = (file, root) => file.startsWith(`${root}${path.sep}`);
const allowed = allowedRoots.some((root) => {
  try { return within(selected, fs.realpathSync(root)); } catch { return false; }
});
if (!allowed || !fs.statSync(selected).isFile() || fs.lstatSync(dbArg).isSymbolicLink()) throw new Error("Chỉ chấp nhận file SQLite thật trong local-db hoặc thư mục staging đã chỉ định.");
const db = createClient({ url:`file:${selected}` });
try {
  if (!apply) await db.execute("PRAGMA query_only=ON");
  if (apply) {
    const before = await db.execute("PRAGMA quick_check");
    if (before.rows[0]?.quick_check !== "ok") throw new Error("Database thử không qua quick_check.");
    const backup = `${selected}.before-option-id-${new Date().toISOString().replace(/[:.]/g,"-")}.bak`;
    await db.execute({ sql:"VACUUM INTO ?", args:[backup] });
    fs.chmodSync(backup,0o600);
    const backupDB = createClient({ url:`file:${backup}` });
    try {
      const check = await backupDB.execute("PRAGMA quick_check");
      if (check.rows[0]?.quick_check !== "ok") throw new Error("Backup không qua quick_check, dừng migration.");
    } finally { backupDB.close(); }
    console.log(JSON.stringify({ backup, sha256:createHash("sha256").update(fs.readFileSync(backup)).digest("hex") }));

  }
  if (subjectId) throw new Error("Migration chuẩn hóa không hỗ trợ một phần theo môn.");
  const result = await migrateQuestionIdentitySchema(db,{apply});
  console.log(JSON.stringify(result,null,2));
  if (result.invalid.length || result.conflicts.length) process.exitCode = 1;
} finally { db.close(); }
