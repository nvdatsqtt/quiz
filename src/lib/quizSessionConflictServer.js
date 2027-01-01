import {randomUUID} from "node:crypto";
import {sanitizeQuizSession,inspectSessionRestore,quizSessionStorageKey} from "./quizSessionStorage.js";
import {conflictEqual,validConflictPair,safeSessionPreference,strictlyDominatesSession} from "./quizSessionConflict.js";
const normalized=v=>String(v??"").trim().toLowerCase();
const fail=(message,code="SESSION_CONFLICT")=>({ok:false,status:409,code,error:message});

/** Migration tách biệt: chỉ gọi trên fixture hoặc trong migration đã được phê duyệt, không chạy startup. */
export async function migrateSessionConflictSchema(db){
  await db.execute(`CREATE TABLE IF NOT EXISTS quiz_session_resolution_archive(
    resolution_id TEXT PRIMARY KEY, username TEXT NOT NULL, subject TEXT NOT NULL, session_key TEXT NOT NULL,
    local_json TEXT NOT NULL, remote_json TEXT NOT NULL, chosen_origin TEXT NOT NULL CHECK(chosen_origin IN ('local','remote')),
    result_json TEXT NOT NULL, created_at TEXT NOT NULL)`);
  await db.execute(`CREATE TABLE IF NOT EXISTS quiz_session_history_fences(
    username TEXT NOT NULL, subject TEXT NOT NULL, history_id TEXT NOT NULL, allowed_session_id TEXT, allowed_generation TEXT,
    resolution_id TEXT NOT NULL, PRIMARY KEY(username,subject,history_id))`);
  for(const op of ["UPDATE","DELETE"])await db.execute(`CREATE TRIGGER IF NOT EXISTS quiz_session_archive_immutable_${op.toLowerCase()}
    BEFORE ${op} ON quiz_session_resolution_archive BEGIN SELECT RAISE(ABORT,'SESSION_ARCHIVE_IMMUTABLE'); END`);
}
/** Dùng trong cùng transaction với mọi thao tác ghi stats hoặc lịch sử. */
export async function checkHistoryGeneration(db,{username,subject,historyId,sessionId,sessionGeneration}){
  if(!historyId)return {ok:true};
  const row=(await db.execute({sql:"SELECT allowed_session_id,allowed_generation FROM quiz_session_history_fences WHERE username=? AND subject=? AND history_id=?",args:[normalized(username),normalized(subject),String(historyId)]})).rows[0];
  if(row&&(!row.allowed_session_id||sessionId!==row.allowed_session_id||(row.allowed_generation&&sessionGeneration!==row.allowed_generation)))return fail("Phiên cũ đã được thay thế. Lượt ghi không được áp dụng; giữ dữ liệu để đối chiếu.","SESSION_GENERATION_RETIRED");
  return {ok:true};
}
async function checkHistoryEvidence(tx,winner,loser){
  const historyIds=[...new Set([winner.historyId,loser.historyId])];
  for(const historyId of historyIds){
    const completed=(await tx.execute({sql:"SELECT id FROM quiz_history WHERE id=? LIMIT 1",args:[historyId]})).rows[0];
    if(completed)return fail("Có lịch sử đã hoàn tất cho phiên này. Không thể chọn lại hoặc mở lại điểm đã chốt.","SESSION_ALREADY_COMPLETED");
    const sourceRef=`history:${historyId}`;
    const attempts=(await tx.execute({sql:`SELECT a.id,a.question_id,a.is_correct,a.selected_option_id,a.question_revision,a.provenance,
      f.quality FROM user_question_attempts a LEFT JOIN study_feedback f ON f.attempt_id=a.id
      WHERE LOWER(a.username)=? AND LOWER(a.subject)=? AND a.source_ref=?`,args:[normalized(winner.username),normalized(winner.subject),sourceRef]})).rows;
    const skipPrefix=`skip:${sourceRef}:`;
    const skips=(await tx.execute({sql:"SELECT request_id FROM study_receipts WHERE LOWER(username)=? AND substr(request_id,1,?)=?",args:[normalized(winner.username),skipPrefix.length,skipPrefix]})).rows;
    if(historyId!==winner.historyId&&(attempts.length||skips.length))return fail("Bản không chọn đã có lượt làm/bỏ qua được ghi nhận. Không thể loại bỏ phiên có dữ liệu đã chốt.","SESSION_RECORDED_DIVERGENCE");
    const questions=winner.questionSnapshots;
    const expectedAttempts=new Map(questions.map((q,i)=>[`${sourceRef}:${i}:${q.id}`,i]));
    for(const a of attempts){
      const i=expectedAttempts.get(String(a.id)),q=questions[i],p=winner.quizProgress?.[i];
      const rating=winner.ratingMap?.[i]?.quality;
      const flash=winner.studyMode==="flashcard"&&a.provenance==="flashcard"&&Number.isFinite(rating)&&a.selected_option_id==null&&
        (rating>=3)===(Number(a.is_correct)===1);
      const answered=Boolean(p?.isAnswered&&!p.isSkipped&&(a.selected_option_id??null)===(p.selectedOptionId??null)&&p.isCorrect===(Number(a.is_correct)===1));
      if(i===undefined||(!answered&&!flash)||q.id!==a.question_id||Number(a.question_revision)!==q.content_revision||
         (a.quality!==null&&a.quality!==undefined&&Number(rating)!==Number(a.quality))){
        return fail("Lựa chọn, revision, thứ tự lượt hoặc đánh giá SM-2 mâu thuẫn với lượt đã ghi. Không sửa điểm/lịch sử.","SESSION_RECORDED_DIVERGENCE");
      }
    }
    for(const s of skips){
      const i=expectedAttempts.get(String(s.request_id).slice("skip:".length));
      if(i===undefined||!winner.quizProgress?.[i]?.isSkipped||winner.quizProgress[i].isAnswered)return fail("Bản chọn không giữ một lượt bỏ qua đã ghi nhận. Không tự thay đổi thống kê.","SESSION_RECORDED_DIVERGENCE");
    }
  }
  return {ok:true};
}
/** Giải quyết đúng một cặp đã được người học xác nhận; mọi thay đổi trong một transaction. */
export async function resolveSessionConflict(db,input){
  const {key,local,remote,choice,resolutionId}=input||{};
  const username=normalized(input?.username),subject=normalized(input?.subject);
  if(!username||!subject||!["local","remote"].includes(choice)||typeof resolutionId!=="string"||!resolutionId||
     resolutionId.length>100||!validConflictPair(key,local,remote)||normalized(local.username)!==username||
     normalized(remote.username)!==username||normalized(local.subject)!==subject||normalized(remote.subject)!==subject){
    return {ok:false,status:400,error:"Cần hai bản phiên v2 có danh tính/lịch sử hợp lệ và cùng khóa."};
  }
  const cleanLocal=sanitizeQuizSession(local),cleanRemote=sanitizeQuizSession(remote);
  const chosen=choice==="local"?cleanLocal:cleanRemote,other=choice==="local"?cleanRemote:cleanLocal;
  if(inspectSessionRestore(chosen).status!=="ready")return fail("Bản chọn không thể khôi phục.");
  let tx;
  try{
    tx=await db.transaction("write");
    const oldArchive=(await tx.execute({sql:"SELECT * FROM quiz_session_resolution_archive WHERE resolution_id=?",args:[resolutionId]})).rows[0];
    const row=(await tx.execute({sql:"SELECT username,subject,session_json,updated_at FROM user_quiz_sessions WHERE session_key=?",args:[key]})).rows[0];
    if(!row||normalized(row.username)!==username||normalized(row.subject)!==subject)return fail("Bản máy chủ không còn đúng phiên đã xem. Tải lại.");
    let actual;
    try{actual=sanitizeQuizSession(JSON.parse(String(row.session_json)));}catch{return fail("Bản máy chủ chưa xác minh được.");}
    if(oldArchive){
      const result=JSON.parse(oldArchive.result_json);
      if(oldArchive.username===username&&oldArchive.subject===subject&&oldArchive.session_key===key&&oldArchive.chosen_origin===choice&&
        conflictEqual(JSON.parse(oldArchive.local_json),cleanLocal)&&conflictEqual(JSON.parse(oldArchive.remote_json),cleanRemote)&&conflictEqual(actual,result)){
        return {ok:true,session:result,archiveId:resolutionId,idempotent:true};
      }
      return fail("Lần chọn trước hoặc phiên hiện tại đã thay đổi. Tải lại.");
    }
    if(!conflictEqual(actual,cleanRemote))return fail("Máy chủ đã cập nhật sau khi mở đối chiếu. Không ghi đè.");
    const retired=(await tx.execute({sql:"SELECT session_id FROM quiz_session_tombstones WHERE session_key=? AND session_id IN (?,?)",args:[key,cleanLocal.sessionId,cleanRemote.sessionId]})).rows.map(r=>String(r.session_id));
    if(retired.includes(cleanRemote.sessionId)||retired.includes(chosen.sessionId))return fail("Phiên đã kết thúc hoặc được thay thế. Không mở lại.","SESSION_ALREADY_COMPLETED");
    let retiredLocalGeneration=false;
    if(cleanLocal.sessionId===cleanRemote.sessionId&&cleanLocal.historyId===cleanRemote.historyId&&
      (cleanLocal.sessionGeneration??"")!==(cleanRemote.sessionGeneration??"")){
      if(choice!=="remote")return fail("Thế hệ bản thiết bị đã bị thay thế. Chỉ có thể đối chiếu và nhận bản máy chủ.","SESSION_GENERATION_RETIRED");
      const remoteGate=await checkHistoryGeneration(tx,{...cleanRemote,historyId:cleanRemote.historyId});
      const archived=(await tx.execute({sql:`SELECT 1 FROM quiz_session_resolution_archive WHERE username=? AND subject=? AND session_key=?
        AND ((json_extract(local_json,'$.sessionId')=? AND COALESCE(json_extract(local_json,'$.sessionGeneration'),'')=?)
        OR (json_extract(remote_json,'$.sessionId')=? AND COALESCE(json_extract(remote_json,'$.sessionGeneration'),'')=?)) LIMIT 1`,
        args:[username,subject,key,cleanLocal.sessionId,cleanLocal.sessionGeneration??"",cleanLocal.sessionId,cleanLocal.sessionGeneration??""]})).rows.length;
      if(!remoteGate.ok||!archived)return fail("Không chứng minh được thế hệ cũ đã được lưu. Giữ nguyên để đối chiếu.");
      retiredLocalGeneration=true;
    }
    const checked=await checkHistoryEvidence(tx,chosen,other);
    if(!checked.ok)return checked;
    for(const s of [cleanLocal,cleanRemote]){
      if(retired.includes(s.sessionId)||(retiredLocalGeneration&&s===cleanLocal))continue;
      const gate=await checkHistoryGeneration(tx,{...s,historyId:s.historyId});
      if(!gate.ok)return gate;
    }
    const now=new Date().toISOString();
    // Nếu bản local đã bị thay thế nhưng chưa kịp đồng bộ cache, chỉ nhận bản server hiện hữu.
    const adoptExisting=(retired.includes(cleanLocal.sessionId)||retiredLocalGeneration)&&choice==="remote";
    const result=adoptExisting?cleanRemote:{...chosen,sessionId:randomUUID(),sessionVersion:1,sessionGeneration:randomUUID(),updatedAt:Date.now()};
    await tx.execute({sql:`INSERT INTO quiz_session_resolution_archive(resolution_id,username,subject,session_key,local_json,remote_json,chosen_origin,result_json,created_at)
      VALUES(?,?,?,?,?,?,?,?,?)`,args:[resolutionId,username,subject,key,JSON.stringify(cleanLocal),JSON.stringify(cleanRemote),choice,JSON.stringify(result),now]});
    if(!adoptExisting){
      // Fence chặn gửi lại stats/lịch sử từ thiết bị vẫn giữ thế hệ trước.
      for(const historyId of new Set([cleanLocal.historyId,cleanRemote.historyId])){
        await tx.execute({sql:`INSERT INTO quiz_session_history_fences(username,subject,history_id,allowed_session_id,allowed_generation,resolution_id)
          VALUES(?,?,?,?,?,?) ON CONFLICT(username,subject,history_id) DO UPDATE SET allowed_session_id=excluded.allowed_session_id,allowed_generation=excluded.allowed_generation,resolution_id=excluded.resolution_id`,
          args:[username,subject,historyId,historyId===chosen.historyId?result.sessionId:null,historyId===chosen.historyId?result.sessionGeneration:null,resolutionId]});
      }
      for(const old of [cleanLocal,cleanRemote])await tx.execute({sql:`INSERT INTO quiz_session_tombstones(session_key,session_id,username,subject,deleted_at)
        VALUES(?,?,?,?,?) ON CONFLICT(session_key,session_id) DO NOTHING`,args:[key,old.sessionId,row.username,row.subject,now]});
      const written=await tx.execute({sql:`UPDATE user_quiz_sessions SET session_json=?,updated_at=? WHERE session_key=? AND username=? AND session_json IS ? AND updated_at IS ?`,
        args:[JSON.stringify(result),now,key,row.username,row.session_json,row.updated_at]});
      if(written.rowsAffected!==1)return fail("Phiên thay đổi trong khi đối chiếu. Giữ nguyên cả hai.");
    }
    await tx.commit();
    return {ok:true,session:result,archiveId:resolutionId,retiredIds:adoptExisting?(retiredLocalGeneration?[]:[cleanLocal.sessionId]):[...new Set([cleanLocal.sessionId,cleanRemote.sessionId])]};
  }finally{if(tx&&!tx.closed)await tx.rollback().catch(()=>{});}
}


/** Auto-advance chỉ khi máy chủ kiểm chứng strict superset; CAS nguyên bản đã đọc. */
export async function autoAdvanceSessionConflict(db,input){
  const {key,local,remote,resolutionId}=input||{};
  const username=normalized(input?.username),subject=normalized(input?.subject);
  if(!username||!subject||!validConflictPair(key,local,remote)||normalized(local.username)!==username||
     normalized(remote.username)!==username||normalized(local.subject)!==subject||normalized(remote.subject)!==subject||
     typeof resolutionId!=="string"||!resolutionId||resolutionId.length>100){
    return {ok:false,status:400,error:"Cặp phiên không đủ bằng chứng."};
  }
  const l=sanitizeQuizSession(local),r=sanitizeQuizSession(remote),preference=safeSessionPreference(l,r);
  // Hai payload giống nhau không cần ghi; chọn tự động chỉ cho strict superset.
  if(!preference||conflictEqual({...l,sessionVersion:0},{...r,sessionVersion:0}))return fail("Chưa chứng minh bản nào có tiến độ vượt trội mà không mất lượt cũ.");
  let tx;
  try{
    tx=await db.transaction("write");
    const row=(await tx.execute({sql:"SELECT username,subject,session_json,updated_at FROM user_quiz_sessions WHERE session_key=?",args:[key]})).rows[0];
    if(!row||normalized(row.username)!==username||normalized(row.subject)!==subject)return fail("Phiên máy chủ đã thay đổi.");
    const actual=sanitizeQuizSession(JSON.parse(row.session_json));
    const existingArchive=(await tx.execute({sql:"SELECT * FROM quiz_session_resolution_archive WHERE resolution_id=?",args:[resolutionId]})).rows[0];
    if(existingArchive){
      const result=JSON.parse(existingArchive.result_json);
      if(existingArchive.username===username&&existingArchive.subject===subject&&existingArchive.session_key===key&&existingArchive.chosen_origin===preference&&
        conflictEqual(JSON.parse(existingArchive.local_json),l)&&conflictEqual(JSON.parse(existingArchive.remote_json),r)&&conflictEqual(actual,result)){
        return {ok:true,session:result,archiveId:resolutionId,idempotent:true,retiredIds:[]};
      }
      return fail("Phiên đã thay đổi sau lần tự đồng bộ. Tải lại.");
    }
    if(!conflictEqual(actual,r))return fail("Máy chủ đã thay đổi; phải đối chiếu lại.");
    const stopped=(await tx.execute({sql:"SELECT 1 FROM quiz_session_tombstones WHERE session_key=? AND session_id=?",args:[key,r.sessionId]})).rows.length;
    if(stopped)return fail("Phiên đã kết thúc.","SESSION_ALREADY_COMPLETED");
    const winner=preference==="local"?l:r,loser=preference==="local"?r:l;
    const evidence=await checkHistoryEvidence(tx,winner,loser);
    if(!evidence.ok)return evidence;
    const generation=await checkHistoryGeneration(tx,{...winner,historyId:winner.historyId});
    if(!generation.ok)return generation;
    const result={...winner,sessionVersion:r.sessionVersion+1,sessionGeneration:randomUUID(),updatedAt:Date.now()};
    if(preference==="local"&&!strictlyDominatesSession(r,{...winner,sessionVersion:r.sessionVersion}))return fail("Bản local không giữ mọi lựa chọn của máy chủ.");
    const now=new Date().toISOString();
    await tx.execute({sql:`INSERT INTO quiz_session_resolution_archive(resolution_id,username,subject,session_key,local_json,remote_json,chosen_origin,result_json,created_at)
      VALUES(?,?,?,?,?,?,?,?,?)`,args:[resolutionId,username,subject,key,JSON.stringify(l),JSON.stringify(r),preference,JSON.stringify(result),now]});
    // Cả hai hướng đều xoay generation trong cùng ID phiên, chặn outbox của tab cũ.
    await tx.execute({sql:`INSERT INTO quiz_session_history_fences(username,subject,history_id,allowed_session_id,allowed_generation,resolution_id)
      VALUES(?,?,?,?,?,?) ON CONFLICT(username,subject,history_id) DO UPDATE SET allowed_session_id=excluded.allowed_session_id,allowed_generation=excluded.allowed_generation,resolution_id=excluded.resolution_id`,
      args:[username,subject,winner.historyId,result.sessionId,result.sessionGeneration,resolutionId]});
    {
      const written=await tx.execute({sql:"UPDATE user_quiz_sessions SET session_json=?,updated_at=? WHERE session_key=? AND session_json IS ? AND updated_at IS ?",
        args:[JSON.stringify(result),now,key,row.session_json,row.updated_at]});
      if(written.rowsAffected!==1)return fail("Phiên máy chủ thay đổi khi ghi.");
    }
    await tx.commit();
    return {ok:true,session:result,archiveId:resolutionId,retiredIds:[]};
  }finally{if(tx&&!tx.closed)await tx.rollback().catch(()=>{});}
}
