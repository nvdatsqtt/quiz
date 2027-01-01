import {migrateLegacyQuizSession} from "./legacyQuizSessionMigration.js";
import {readQuestionRevision} from "./questionRevisionStore.js";

/** Thiết lập hàng rào DB sau migration; nhận client hoặc transaction do caller sở hữu. */
export async function ensureSessionIdentitySchema(db){
  await db.execute(`CREATE TABLE IF NOT EXISTS quiz_session_tombstones (
    session_key TEXT NOT NULL, session_id TEXT NOT NULL, username TEXT NOT NULL, subject TEXT NOT NULL,
    deleted_at TEXT NOT NULL, PRIMARY KEY(session_key,session_id))`);
  const valid=`json_valid(NEW.session_json) AND json_extract(NEW.session_json,'$.version')=2
    AND json_type(NEW.session_json,'$.sessionVersion')='integer'
    AND json_extract(NEW.session_json,'$.sessionVersion')>=0
    AND json_type(NEW.session_json,'$.sessionId')='text'
    AND length(json_extract(NEW.session_json,'$.sessionId'))>0
    AND json_type(NEW.session_json,'$.selectedOption') IS NULL
    AND json_type(NEW.session_json,'$.optionOrders') IS NULL
    AND NOT EXISTS(SELECT 1 FROM quiz_session_tombstones WHERE session_key=NEW.session_key
      AND session_id=json_extract(NEW.session_json,'$.sessionId'))`;
  for(const event of ["INSERT","UPDATE"]){
    await db.execute(`CREATE TRIGGER IF NOT EXISTS quiz_session_v2_${event.toLowerCase()} BEFORE ${event} ON user_quiz_sessions
      WHEN COALESCE((${valid}),0)=0 BEGIN SELECT RAISE(ABORT,'QUIZ_SESSION_RELOAD_REQUIRED'); END`);
  }
  await db.execute(`CREATE TRIGGER IF NOT EXISTS quiz_session_remember_delete AFTER DELETE ON user_quiz_sessions
    WHEN json_valid(OLD.session_json) AND length(json_extract(OLD.session_json,'$.sessionId'))>0
    BEGIN INSERT INTO quiz_session_tombstones(session_key,session_id,username,subject,deleted_at)
    VALUES(OLD.session_key,json_extract(OLD.session_json,'$.sessionId'),OLD.username,OLD.subject,datetime('now'))
    ON CONFLICT(session_key,session_id) DO NOTHING; END`);
}

/**
 * Đối chiếu từng phiên với revision bất biến đã backfill. Không xóa hoặc sửa
 * phiên không đủ bằng chứng. Caller giữ transaction tổng khi apply=true.
 */
export async function migrateLegacyQuizSessions(db,{apply=false}={}){
  const rows=(await db.execute("SELECT session_key,session_json FROM user_quiz_sessions")).rows;
  const report={total:rows.length,migrated:0,alreadyV2:0,unresolved:0,details:[]};
  for(const row of rows){
    let value;
    try{value=JSON.parse(String(row.session_json));}catch{
      report.unresolved++;report.details.push({key:String(row.session_key),reason:"JSON hỏng; giữ nguyên."});continue;
    }
    if(value?.version===2){report.alreadyV2++;continue;}
    const bank=[];
    for(let i=0;i<(value?.questionKeys?.length||0);i++){
      const key=value.questionKeys[i];
      if(typeof key!=="string"||!key.startsWith("id:"))continue;
      const id=key.slice(3);
      if(bank.some(q=>q.id===id))continue;
      const revision=value.questionRevisions?.[i]??value.questionSnapshots?.[i]?.content_revision??1;
      if(!Number.isSafeInteger(revision)||revision<1)continue;
      const q=await readQuestionRevision(db,id,revision);
      if(q)bank.push(q);
    }
    const result=migrateLegacyQuizSession(value,bank);
    if(result.status!=="migrated"){
      report.unresolved++;report.details.push({key:String(row.session_key),reason:result.reason});continue;
    }
    if(apply){
      const res=await db.execute({sql:"UPDATE user_quiz_sessions SET session_json=? WHERE session_key=? AND session_json IS ?",args:[JSON.stringify(result.session),row.session_key,row.session_json]});
      if(res.rowsAffected!==1)throw Error("Phiên thay đổi trong khi migration; hủy toàn bộ transaction.");
    }
    report.migrated++;
  }
  if(apply)await ensureSessionIdentitySchema(db);
  return report;
}
