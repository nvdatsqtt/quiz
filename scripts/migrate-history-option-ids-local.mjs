/** Chạy migration lịch sử trên DB file local đã sao lưu; mặc định dry-run. */
import { createClient } from "@libsql/client";
import { realpathSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { migrateLegacyHistoryAndAttempts } from "../src/lib/historyMigrationServer.js";

const args=process.argv.slice(2);
const input=args.find(arg=>arg.startsWith("--db="))?.slice(5);
if (!input || !statSync(input).isFile()) throw new Error("Cần --db=/đường/dẫn/bản-sao-local.db");
const apply=args.includes("--apply");
if (apply && !args.includes("--backup-confirmed")) throw new Error("Cần --backup-confirmed khi apply.");
const db=createClient({url:pathToFileURL(realpathSync(input)).href});
try {
  console.log(JSON.stringify(await migrateLegacyHistoryAndAttempts(db,{apply}),null,2));
} finally { db.close(); }
