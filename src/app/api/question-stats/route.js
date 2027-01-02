import { customAnswer, theoryAnswer, recordSupplement } from "@/lib/supplementalReview";
import {checkHistoryGeneration} from "@/lib/quizSessionConflictServer";
import { randomUUID } from "node:crypto";
import {sessionInsights} from "@/lib/sessionInsights";
import { readEvidence } from "@/lib/studyEvidence";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { parseQuestionRevisionRow } from "@/lib/questionRevisionStore";
import {
  mergeQuestionStatsWithAttempts,
  reviewUpdate, reviseReview,
  normalizeStatInput,
  validateStatOptionIdentity,
} from "@/lib/questionStatsUtils";

export const dynamic = 'force-dynamic';

let isDbInitialized = false;

async function ensureDb() {
  if (!isDbInitialized) {
    await initDb();
    // Đảm bảo cột question_stats tồn tại
    try {
      await client.execute("ALTER TABLE users ADD COLUMN question_stats TEXT;");
      console.log("[Turso Database]: Đã tự động thêm cột question_stats vào bảng users!");
    } catch (e) {
      // Bỏ qua lỗi nếu cột đã tồn tại
    }
    isDbInitialized = true;
  }
}


/**
 * API GET: Lấy thống kê câu hỏi của user từ question_stats.
 */
export async function GET(request) {
  try {
    await ensureDb();

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const subjectName = searchParams.get("subject");

    if (!username || !subjectName) {
      return NextResponse.json(
        { error: "Thiếu tham số bắt buộc username hoặc subject" },
        { status: 400 }
      );
    }

    const userResult = await client.execute({
      sql: "SELECT username, question_stats FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
      args: [username]
    });

    const userRow = userResult.rows[0];
    if (!userRow) {
      return NextResponse.json([]);
    }

    const canonicalUsername = String(userRow.username || username);
    let stats = [];
    try {
      stats = JSON.parse(userRow.question_stats || "[]");
      if (!Array.isArray(stats)) stats = [];
    } catch (e) {
      stats = [];
    }

    const qResult = await client.execute({
      sql: `SELECT q.id, q.question
            FROM question_current q
            JOIN subjects s ON q.subject_id = s.id
            WHERE LOWER(s.name) = LOWER(?)`,
      args: [subjectName]
    });
    const subjectQuestions = qResult.rows || [];

    // Tổng hợp thêm số lượt Đúng/Sai chính xác từ bảng user_question_attempts (gồm cả làm câu biến thể)
    const exactAttemptsMap = await readEvidence(client, canonicalUsername, subjectName);
    const statsResponse = mergeQuestionStatsWithAttempts({
      stats,
      subjectQuestions,
      exactAttemptsMap,
    });

    const session=searchParams.get("session");
    if(session) {
      const {rows}=await client.execute({
        sql:`SELECT prev.correctAnswers,prev.totalQuestions FROM quiz_history cur
             JOIN quiz_history prev ON prev.username=cur.username AND lower(prev.subject)=lower(cur.subject)
               AND prev.totalQuestions=cur.totalQuestions AND prev.date<cur.date
             WHERE cur.id=? AND lower(cur.username)=lower(?) AND lower(cur.subject)=lower(?)
             ORDER BY prev.date DESC LIMIT 1`,
        args:[session,canonicalUsername,subjectName],
      });
      const previous=rows[0]?.totalQuestions?Math.round(100*rows[0].correctAnswers/rows[0].totalQuestions):null;
      return NextResponse.json({...sessionInsights(exactAttemptsMap,"history:"+session,statsResponse),previous});
    }
    return NextResponse.json(statsResponse.map(item => {
      const evidence = { ...(exactAttemptsMap.get(item.id) || { answered: false }) };
      delete evidence.attempts;
      return { ...item, ...evidence };
    }));
  } catch (error) {
    console.error("[API GET Question Stats Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * API POST: Cập nhật countMeet và countCorrect vào question_stats
 */
export async function POST(request) {
  let tx;
  try {
    await ensureDb();
    const data = await request.json();

    const {
      username,
      stats: clientStats,
      subject = "",
      sourceMode = "quiz",
      sourceRef = "",
    } = data;

    if (!username || !Array.isArray(clientStats)) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ" },
        { status: 400 }
      );
    }

    if (!data.supplement && clientStats.length === 0) {
      return NextResponse.json({ success: true, message: "Không có thống kê để cập nhật." });
    }

    const cleanSubject = String(subject || "").trim().slice(0, 120);
    const cleanSourceMode = String(sourceMode || "quiz").trim().slice(0, 40) || "quiz";
    const cleanSourceRef = String(sourceRef || "").trim().slice(0, 120);
    if (!data.supplement && !cleanSourceRef && !data.requestId) {
      return NextResponse.json({error:"Thiếu mã lượt làm để chống ghi trùng."}, {status:400});
    }
    const nowIso = data.answeredAt && Number.isFinite(Date.parse(data.answeredAt))
      ? new Date(data.answeredAt).toISOString() : new Date().toISOString();
    const attemptStatements = [];
    tx = await client.transaction("write");
    const userResult = await tx.execute({
      sql: "SELECT username, question_stats FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
      args: [username]
    });

    const userRow = userResult.rows[0];
    if (!userRow) {
      return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
    }

    const canonicalUsername = String(userRow.username || username);
    if (data.supplement) {
      const { kind, run, quizId, answer, seconds } = data.supplement;
      if (!cleanSubject || !run || !["quick_check", "custom"].includes(kind) || clientStats.length) {
        return NextResponse.json({error:"Thiếu thông tin lượt ôn."}, {status:400});
      }
      let item;
      if (kind === "custom") {
        const quiz = (await tx.execute({
          sql: "SELECT questions_json FROM user_custom_quizzes WHERE id=? AND lower(username)=lower(?) AND lower(subject)=lower(?)",
          args: [quizId, canonicalUsername, cleanSubject],
        })).rows[0];
        if (quiz) item = customAnswer({id: quizId, questions: JSON.parse(quiz.questions_json)}, answer);
      } else {
        item = theoryAnswer(answer);
      }
      if (!item) return NextResponse.json({error:"Không xác minh được câu ôn.",code:"REVIEW_CONFLICT"}, {status:409});
      const result = await recordSupplement(tx, {
        username: canonicalUsername, subject: cleanSubject, kind, run, answer: item,
        at: nowIso, seconds: Number.isFinite(seconds) ? seconds : null,
      });
      if (result.conflict) return NextResponse.json({error:"Lượt ôn đã có lựa chọn khác.",code:"REVIEW_CONFLICT"}, {status:409});
      await tx.commit();
      return NextResponse.json({success:true, ...result});
    }
    // Cùng transaction với receipt, attempt và SM-2; thế hệ cũ không thể ghi sau khi chọn phiên.
    const sourceHistory=cleanSourceRef.startsWith("history:")?cleanSourceRef.slice("history:".length):
      cleanSourceRef.startsWith("variant:")?cleanSourceRef.split(":")[2]:"";
    if(sourceHistory){
      const gate=await checkHistoryGeneration(tx,{username:canonicalUsername,subject:cleanSubject,
        historyId:sourceHistory,sessionId:data.sessionId,sessionGeneration:data.sessionGeneration});
      if(!gate.ok)return NextResponse.json(gate,{status:gate.status});
    }
    if (data.requestId) {
      const receipt = await tx.execute({
        sql: "INSERT OR IGNORE INTO study_receipts(username,request_id,created_at) VALUES(?,?,?)",
        args: [canonicalUsername, data.requestId, nowIso],
      });
      if (!receipt.rowsAffected) {
        await tx.rollback();
        return NextResponse.json({success:true, duplicate:true});
      }
    }
    const stats = JSON.parse(userRow.question_stats || "[]");
    if (!Array.isArray(stats)) throw new Error("Thống kê không đúng định dạng");
    // Nếu có sourceRef và có phần tử ghi nhận lượt mới, đọc sẵn các attemptId đã tồn tại để chặn cộng trùng vào question_stats
    const existingAttemptIds = new Set();
    const existingAttemptRows=new Map();
    const hasNonFinalizeItem = clientStats.some((item) => !normalizeStatInput(item).finalizeOnly);
    if (cleanSourceRef && hasNonFinalizeItem) {
      const existingAttRes = await tx.execute({
        sql: "SELECT a.id,a.question_id,a.is_correct,a.selected_option_id,a.question_revision,f.instant_repeat FROM user_question_attempts a LEFT JOIN study_feedback f ON f.attempt_id=a.id WHERE LOWER(a.username) = LOWER(?) AND a.source_ref = ?",
        args: [canonicalUsername, cleanSourceRef],
      });
      for (const row of existingAttRes.rows) {
        if(row?.id){existingAttemptIds.add(String(row.id));existingAttemptRows.set(String(row.id),row);}
      }
    }

    // Nạp theo lô đúng các revision người học đã thấy. Không lấy đáp án ngân hàng hiện hành
    // để chấm lại một lượt offline, và không tải bản hiện hành thay thế khi thiếu revision.
    const revisionKey = (id, revision) => JSON.stringify([String(id), Number(revision)]);
    const revisionTargets = new Map();
    const normalizedStats = clientStats.map((item) => normalizeStatInput(item));
    clientStats.forEach((item, idx) => {
      const normalized = normalizedStats[idx];
      if (normalized.finalizeOnly || !normalized.isEncountered || !normalized.questionRevision || !item?.id) return;
      const attemptId = `${cleanSourceRef}:${normalized.attemptIndex ?? idx}:${item.id}`;
      if (cleanSourceRef && existingAttemptIds.has(attemptId)) return;
      revisionTargets.set(revisionKey(item.id, normalized.questionRevision),
        [String(item.id), normalized.questionRevision]);
    });
    const revisionSnapshots = new Map();
    const targets = [...revisionTargets.values()];
    for (let i = 0; i < targets.length; i += 100) {
      const chunk = targets.slice(i, i + 100);
      const result = await tx.execute({
        sql: `SELECT question_id, revision, content_json, content_sha256 FROM question_revision_projection
              WHERE ${chunk.map(() => "(question_id = ? AND revision = ?)").join(" OR ")}`,
        args: chunk.flat(),
      });
      for (const row of result.rows) {
        const snapshot = parseQuestionRevisionRow(row);
        if (snapshot) revisionSnapshots.set(revisionKey(row.question_id, row.revision), snapshot);
      }
    }

    for (const [idx, s] of clientStats.entries()) {
      const normalized = normalizedStats[idx];
      // Không tạo thống kê cho câu chưa thực sự gặp. Lượt học cũ thiếu ID phải giữ ở outbox.
      if (!normalized.finalizeOnly && !normalized.isEncountered) continue;
      const qId = typeof s?.id === "string" ? s.id : "";
      if (!qId) {
        return NextResponse.json({ error: "Thiếu ID câu hỏi cho lượt làm có phiên bản.", conflict: true }, { status: 409 });
      }

      // Chặn cộng dồn lặp lại nếu attemptId của lượt làm này đã được ghi nhận trước đó trong user_question_attempts.
      if (!normalized.finalizeOnly && cleanSourceRef) {
        const checkIdx = normalized.attemptIndex !== null ? normalized.attemptIndex : idx;
        const candidateAttemptId = `${cleanSourceRef}:${checkIdx}:${qId}`;
        if (existingAttemptIds.has(candidateAttemptId)){
          const prior=existingAttemptRows.get(candidateAttemptId);
          if(!prior||!normalized.isAnswered||normalized.identityMalformed||prior.question_id!==qId||
             Number(prior.question_revision)!==normalized.questionRevision||
             Boolean(prior.instant_repeat)!==(s.instantRepeat === true)||
             (prior.selected_option_id??null)!==normalized.selectedOptionId||
             (Number(prior.is_correct)===1)!==normalized.isCorrect){
            return NextResponse.json({error:"Lượt làm cùng ID đã ghi với lựa chọn/kết quả khác. Giữ lại để đối chiếu.",code:"ATTEMPT_DIVERGENCE",conflict:true},{status:409});
          }
          continue;
        }
      }

      const attemptIdentity = validateStatOptionIdentity({
        rawItem: s, normalized, questionId: qId, sourceMode: cleanSourceMode,
        revisionSnapshot: revisionSnapshots.get(revisionKey(qId, normalized.questionRevision)) || null,
      });
      if (!attemptIdentity.ok) {
        // Không commit bất kỳ thống kê hay receipt nào nếu cả lô có một identity mâu thuẫn.
        return NextResponse.json({ error: attemptIdentity.error, conflict: true, questionId: qId }, { status: 409 });
      }

      let existingIndex = stats.findIndex(item => item.id === qId);
      if (existingIndex === -1) {
        stats.push({ id: qId, countMeet: 0, countCorrect: 0 });
        existingIndex = stats.length - 1;
      }

      const entry = stats[existingIndex];
      entry.countMeet = Number(entry.countMeet || 0);
      entry.countCorrect = Number(entry.countCorrect || 0);
      if (!Array.isArray(entry.recentOutcomes)) entry.recentOutcomes = [];
      entry.correctCount = Number(entry.correctCount || 0);
      entry.wrongCount = Number(entry.wrongCount || 0);
      entry.skipCount = Number(entry.skipCount || 0);
      entry.regressedCount = Number(entry.regressedCount || 0);

      // Pha 2 (finalizeOnly): chỉ cập nhật lại lịch SM-2 dựa trên snapshot trước lượt trả lời,
      // tuyệt đối không cộng trùng countMeet/countCorrect hay ghi trùng user_question_attempts.
      if (normalized.finalizeOnly) {
        const target = `${cleanSourceRef}:${normalized.attemptIndex ?? idx}:${qId}`;
        const original = await tx.execute({
          sql: "SELECT a.is_correct, f.instant_repeat FROM user_question_attempts a LEFT JOIN study_feedback f ON f.attempt_id=a.id WHERE a.id=? AND a.username=?",
          args: [target, canonicalUsername],
        });
        const recordedOutcome = original.rows[0]?.is_correct;
        if (recordedOutcome !== 0 && recordedOutcome !== 1) {
          return NextResponse.json({ error: "Chưa có lượt làm gốc để lưu đánh giá bổ sung.", conflict: true }, { status: 409 });
        }
        attemptStatements.push({
          sql: `UPDATE study_feedback SET guessed=COALESCE(?,guessed), reason=COALESCE(?,reason),
                quality=COALESCE(?,quality) WHERE attempt_id=? AND EXISTS
                (SELECT 1 FROM user_question_attempts WHERE id=? AND username=?)`,
          args: [s.guessed == null ? null : Number(Boolean(s.guessed)), s.reason ?? null, normalized.quality, target, target, canonicalUsername],
        });
        if (!original.rows[0].instant_repeat) {
          Object.assign(entry, reviseReview(entry, {
            id: target, isCorrect: recordedOutcome === 1, quality: normalized.quality,
          }));
        }
        continue;
      }

      if (!normalized.isAnswered && normalized.isEncountered && cleanSourceRef) {
        const skipReceipt = await tx.execute({
          sql: "INSERT OR IGNORE INTO study_receipts(username,request_id,created_at) VALUES(?,?,?)",
          args: [canonicalUsername, `skip:${cleanSourceRef}:${normalized.attemptIndex ?? idx}:${qId}`, nowIso],
        });
        if (!skipReceipt.rowsAffected) continue;
      }
      const instantRepeat = s.instantRepeat === true;
      if (!instantRepeat && normalized.isEncountered) entry.countMeet += 1;
      if (!normalized.isAnswered) {
        if (!instantRepeat) entry.skipCount += 1;
        continue;
      }

      const itemIdx = normalized.attemptIndex ?? idx;
      const attemptId = cleanSourceRef
        ? `${cleanSourceRef}:${itemIdx}:${qId}`
        : `live:${randomUUID()}`;
      if (!instantRepeat) {
        const isCorrect = normalized.isCorrect;
        Object.assign(entry, reviewUpdate(entry, {
          id: attemptId, isCorrect, quality: normalized.quality, now: nowIso,
        }));
        if (!isCorrect && entry.recentOutcomes.at(-1) === "C") entry.regressedCount += 1;
        entry.countCorrect += isCorrect ? 1 : -1;
        entry[isCorrect ? "correctCount" : "wrongCount"] += 1;
        entry.recentOutcomes = [...entry.recentOutcomes, isCorrect ? "C" : "W"].slice(-15);
      }
      // Chặn cả bản ghi trùng ngay trong cùng payload, không chỉ bản ghi đã có trong DB.
      if(cleanSourceRef){
        existingAttemptIds.add(attemptId);
        existingAttemptRows.set(attemptId,{instant_repeat:instantRepeat,question_id:qId,question_revision:attemptIdentity.questionRevision,
          selected_option_id:attemptIdentity.selectedOptionId,is_correct:normalized.isCorrect?1:0});
      }
      attemptStatements.push({
        sql: `INSERT INTO user_question_attempts
              (id, username, subject, question_id, is_correct, source_mode, source_ref, answered_at,
               selected_option_id, question_revision, provenance)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        args: [
          attemptId,
          canonicalUsername,
          cleanSubject,
          qId,
          normalized.isCorrect ? 1 : 0,
          cleanSourceMode,
          cleanSourceRef,
          nowIso,
          attemptIdentity.selectedOptionId,
          attemptIdentity.questionRevision,
          attemptIdentity.provenance,
        ],
      });
      attemptStatements.push({
        sql: `INSERT OR IGNORE INTO study_feedback
          (attempt_id,assisted,guessed,instant_repeat,reason,seconds,quality)
          VALUES (?,?,?,?,?,?,?)`,
        args: [attemptId, Number(Boolean(s.assisted)), Number(Boolean(s.guessed)), Number(instantRepeat),
          String(s.reason || "").slice(0,80), normalized.thinkingSeconds || 0, normalized.quality],
      });
    }

    await tx.execute({
      sql: "UPDATE users SET question_stats = ? WHERE username = ?",
      args: [JSON.stringify(stats), canonicalUsername]
    });

    if (attemptStatements.length > 0) {
      for (let i = 0; i < attemptStatements.length; i += 100) {
        await tx.batch(attemptStatements.slice(i, i + 100), "write");
      }
    }

    await tx.commit();
    return NextResponse.json({
      success: true,
      count: clientStats.length,
      attemptsLogged: attemptStatements.filter(x => x.sql.includes("INSERT INTO user_question_attempts")).length,
    });
  } catch (error) {
    console.error("[API POST Question Stats Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
   } finally {
    if (tx && !tx.closed) await tx.rollback();
    tx?.close();
  }
}
