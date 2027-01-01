import {checkHistoryGeneration} from "@/lib/quizSessionConflictServer";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { reconcileSessionWrite, sanitizeQuizSession } from "@/lib/quizSessionStorage";

export const dynamic = "force-dynamic";

/**
 * API GET /api/quiz-sessions?username=<user>&subject=<subject>
 * Lấy danh sách phiên làm bài dở của học viên để đồng bộ đa thiết bị.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const subject = String(searchParams.get("subject") || "").trim().toLowerCase();

    if (!username || !subject) {
      return NextResponse.json(
        { error: "Thiếu tham số username hoặc subject." },
        { status: 400 }
      );
    }

    const res = await client.execute({
      sql: `SELECT session_key, session_json, updated_at
            FROM user_quiz_sessions
            WHERE username = ? AND LOWER(subject) = ?
            ORDER BY updated_at DESC`,
      args: [username, subject],
    });

    const entries = [];
    for (const row of res.rows || []) {
      try {
        const parsed = JSON.parse(String(row.session_json || ""));
        const cleanSession = sanitizeQuizSession(parsed);
        if (cleanSession) {
          entries.push({
            key: String(row.session_key),
            session: cleanSession,
            updatedAt: row.updated_at || "",
          });
        }
      } catch {
        // Bỏ qua bản ghi JSON hỏng
      }
    }

    const deleted=await client.execute({sql:"SELECT session_key,session_id FROM quiz_session_tombstones WHERE username=? AND LOWER(subject)=?",args:[username,subject]});
    return NextResponse.json({ entries,tombstones:deleted.rows.map(r=>({key:String(r.session_key),sessionId:String(r.session_id)})) });
  } catch (error) {
    console.error("[API GET /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể tải phiên làm bài đã lưu." }, { status: 500 });
  }
}

/**
 * API PUT /api/quiz-sessions
 * Lưu hoặc cập nhật snapshot phiên làm bài dở của học viên lên Turso DB.
 */
export async function PUT(request) {
  let tx;
  try {
    await initDb();
    const body = await request.json();
    const key = String(body?.key || "").trim();
    const username = String(body?.username || "").trim();
    const subject = String(body?.subject || "").trim().toLowerCase();
    if (!key || !username || !subject) {
      return NextResponse.json(
        { error: "Dữ liệu phiên làm bài không hợp lệ." },
        { status: 400 }
      );
    }

    const base=body?.baseSessionVersion;
    if(!Number.isSafeInteger(base)||base<0||body?.session?.sessionVersion!==base||
       body?.session?.version!==2||!body?.session?.sessionId) return NextResponse.json({error:"Client cần tải lại phiên bản mới."},{status:400});
    tx=await client.transaction("write");
    const historyGate=await checkHistoryGeneration(tx,{username,subject,historyId:body.session.historyId,sessionId:body.session.sessionId,sessionGeneration:body.session.sessionGeneration});
    if(!historyGate.ok)return NextResponse.json(historyGate,{status:historyGate.status});
    const tombstone=await tx.execute({sql:"SELECT 1 FROM quiz_session_tombstones WHERE session_key=? AND session_id=? LIMIT 1",args:[key,body.session.sessionId]});
    if(tombstone.rows.length) return NextResponse.json({error:"Phiên đã kết thúc. Không khôi phục bản cũ."},{status:409});
    // Không tin key do client gửi để ghi đè phiên của người khác.
    const prior = await tx.execute({
      sql: "SELECT username, subject, session_json, updated_at FROM user_quiz_sessions WHERE session_key = ? LIMIT 1",
      args: [key],
    });
    const row = prior.rows?.[0];
    if (row && (String(row.username) !== username || String(row.subject).toLowerCase() !== subject)) {
      return NextResponse.json({ error: "Khóa phiên đã được dùng." }, { status: 409 });
    }
    let before = null;
    if (row) {
      try {
        before = JSON.parse(String(row.session_json));
      } catch {
        return NextResponse.json({ error: "Bản phiên đã lưu chưa kiểm tra được; không ghi đè." }, { status: 409 });
      }
      if (!before) return NextResponse.json({ error: "Bản phiên cũ không hợp lệ." }, { status: 409 });
    }
    if (row && before.version !== 2) return NextResponse.json({error:"Phiên cũ chưa được đối chiếu."},{status:409});
    if ((before?.sessionVersion??0)!==base) {
      // Retry sau khi mất phản hồi: chấp nhận duy nhất cùng payload đã commit.
      if(before?.sessionVersion===base+1 && reconcileSessionWrite(before,{...body.session,sessionVersion:before.sessionVersion}).status==="idempotent"){
        return NextResponse.json({success:true,key,sessionVersion:before.sessionVersion,idempotent:true});
      }
      return NextResponse.json({error:"Phiên đã thay đổi trên máy chủ. Tải lại để đối chiếu."},{status:409});
    }
    const checked = reconcileSessionWrite(before,body.session);
    if (checked.status === "invalid" || checked.status === "conflict") {
      return NextResponse.json({ error: checked.reason }, { status: checked.status === "conflict" ? 409 : 400 });
    }
    const cleanSession = {...checked.session,sessionVersion:base+1};
    if (cleanSession.username!==username || cleanSession.subject.trim().toLowerCase()!==subject) {
      return NextResponse.json({ error: "Phiên không khớp người dùng hoặc môn học." }, { status: 400 });
    }
    if (checked.status === "idempotent") {
      return NextResponse.json({ success: true, key, updatedAt: row.updated_at, sessionVersion:base,idempotent:true });
    }

    const updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(cleanSession);
    // CAS cả nội dung và timestamp: nếu thiết bị khác lưu giữa SELECT và UPDATE,
    // không ghi đè bằng phiên đã đọc cũ. Client giữ bản cục bộ để tự tải lại.
    const written = row
      ? await tx.execute({
          sql: `UPDATE user_quiz_sessions SET session_json = ?, updated_at = ?
                WHERE session_key = ? AND username = ? AND LOWER(subject) = ?
                  AND session_json IS ? AND updated_at IS ?`,
          args: [serialized, updatedAt, key, username, subject, row.session_json, row.updated_at],
        })
      : await tx.execute({
          sql: `INSERT INTO user_quiz_sessions
                (session_key, username, subject, session_json, updated_at)
                VALUES (?, ?, ?, ?, ?) ON CONFLICT(session_key) DO NOTHING`,
          args: [key, username, subject, serialized, updatedAt],
        });
    if (written.rowsAffected !== 1) {
      return NextResponse.json({ error: "Phiên vừa được thiết bị khác thay đổi. Tải lại để đối chiếu." }, { status: 409 });
    }

    await tx.commit();
    return NextResponse.json({ success: true, key, updatedAt,sessionVersion:cleanSession.sessionVersion });
  } catch (error) {
    console.error("[API PUT /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể lưu phiên làm bài." }, { status: 500 });
  } finally { if(tx&&!tx.closed) await tx.rollback().catch(()=>{}); }
}

/**
 * API DELETE /api/quiz-sessions?username=<user>&key=<session_key>
 * Xóa một phiên làm bài dở trên Turso DB khi người dùng hoàn thành hoặc hủy phiên.
 */
export async function DELETE(request) {
  let tx;
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const key = String(searchParams.get("key") || "").trim();

    if (!username || !key) {
      return NextResponse.json(
        { error: "Thiếu tham số username hoặc key." },
        { status: 400 }
      );
    }

    const expectedSessionId = searchParams.get("sessionId");
    const expectedGeneration=searchParams.get("sessionGeneration")??"";
    const versionParam=searchParams.get("sessionVersion");
    const expectedVersion=versionParam===null?null:Number(versionParam);
    const subject=String(searchParams.get("subject")||"").trim().toLowerCase();
    if(!expectedSessionId||!subject||!Number.isSafeInteger(expectedVersion)||expectedVersion<0) return NextResponse.json({error:"Thiếu ID/phiên bản xác nhận kết thúc."},{status:400});
    tx=await client.transaction("write");
    // Retry sau khi mất phản hồi DELETE chỉ xác nhận đúng tombstone; không
    // đụng phiên mới có cùng khóa đã được người dùng tạo sau đó.
    const prior=await tx.execute({sql:"SELECT 1 FROM quiz_session_tombstones WHERE session_key=? AND session_id=? AND username=? AND LOWER(subject)=?",args:[key,expectedSessionId,username,subject]});
    if(prior.rows.length)return NextResponse.json({success:true,key,idempotent:true});
    const existing = await tx.execute({
      sql: "SELECT username,subject,session_json,updated_at FROM user_quiz_sessions WHERE session_key = ? LIMIT 1",
      args: [key],
    });
    const row = existing.rows?.[0];
    if(row){
      if(String(row.username)!==username||String(row.subject).toLowerCase()!==subject) return NextResponse.json({error:"Khóa thuộc phiên khác."},{status:409});
      let before;
      try{before=sanitizeQuizSession(JSON.parse(String(row.session_json)));}catch{before=null;}
      if(!before||before.sessionId!==expectedSessionId||(before.sessionGeneration??"")!==expectedGeneration||(before.sessionVersion??0)!==expectedVersion) return NextResponse.json({error:"ID/phiên bản không khớp; giữ bản đã lưu."},{status:409});
      const deleted=await tx.execute({sql:`DELETE FROM user_quiz_sessions WHERE session_key=? AND username=? AND session_json IS ? AND updated_at IS ?`,args:[key,username,row.session_json,row.updated_at]});
      if(deleted.rowsAffected!==1) return NextResponse.json({error:"Phiên vừa thay đổi."},{status:409});
    }else if(expectedVersion!==0){
      // Không có row chỉ nhận idempotent nếu đúng tombstone của người dùng.
      return NextResponse.json({error:"Không xác minh được phiên đã kết thúc."},{status:409});
    }
    await tx.execute({sql:`INSERT INTO quiz_session_tombstones(session_key,session_id,username,subject,deleted_at)
      VALUES(?,?,?,?,?) ON CONFLICT(session_key,session_id) DO NOTHING`,args:[key,expectedSessionId,username,subject,new Date().toISOString()]});
    await tx.commit();
    return NextResponse.json({ success: true, key });
  } catch (error) {
    console.error("[API DELETE /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể xóa phiên làm bài." }, { status: 500 });
  } finally { if(tx&&!tx.closed) await tx.rollback().catch(()=>{}); }
}
