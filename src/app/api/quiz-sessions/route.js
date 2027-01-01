import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import {
  inspectSessionRestore,
  sanitizeQuizSession,
  singleQuizSessionKey,
} from "@/lib/quizSessionStorage";

export const dynamic = "force-dynamic";

/**
 * Đảm bảo sessionId không trùng tombstone của session_key đích để thỏa mãn
 * trigger quiz_session_v2_insert trên Turso DB mà không cần sửa DDL.
 */
async function ensureNonTombstonedSessionId(tx, key, candidateId) {
  const cleanId = typeof candidateId === "string" && candidateId.trim() ? candidateId.trim() : randomUUID();
  const existed = await tx.execute({
    sql: "SELECT 1 FROM quiz_session_tombstones WHERE session_key = ? AND session_id = ? LIMIT 1",
    args: [key, cleanId],
  });
  return existed.rows.length > 0 ? randomUUID() : cleanId;
}

/**
 * Kiểm tra xem historyId đã có bản ghi hoàn tất trong quiz_history hay chưa.
 */
async function isHistoryCompleted(db, historyId) {
  if (!historyId) return false;
  const res = await db.execute({
    sql: "SELECT 1 FROM quiz_history WHERE id = ? LIMIT 1",
    args: [String(historyId)],
  });
  return res.rows.length > 0;
}

/**
 * API GET /api/quiz-sessions?username=<user>&subject=<subject>[&claim=1&clientToken=<tok>]
 * Trả về duy nhất 1 tiến trình đang làm dở mới nhất của môn học.
 * - Tự động xóa các phiên dở đã có lịch sử hoàn tất trong quiz_history (gỡ deadlock triệt để).
 * - Khi claim=1: cấp activeToken mới cho tab/thiết bị hiện tại để dừng ngay mọi tiến trình cũ.
 */
export async function GET(request) {
  let tx;
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const subject = String(searchParams.get("subject") || "").trim().toLowerCase();
    const claim = searchParams.get("claim") === "1";
    const clientToken = String(searchParams.get("clientToken") || "").trim();

    if (!username || !subject) {
      return NextResponse.json(
        { error: "Thiếu tham số username hoặc subject." },
        { status: 400 }
      );
    }

    const res = await client.execute({
      sql: `SELECT session_key, username, subject, session_json, updated_at
            FROM user_quiz_sessions
            WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = ?
            ORDER BY updated_at DESC`,
      args: [username, subject],
    });

    const staleKeys = [];
    let latestValid = null;
    for (const row of res.rows || []) {
      const rowKey = String(row.session_key);
      let parsed = null;
      try {
        parsed = sanitizeQuizSession(JSON.parse(String(row.session_json || "")));
      } catch {
        parsed = null;
      }
      if (!parsed || parsed.version !== 2 || inspectSessionRestore(parsed).status !== "ready") {
        staleKeys.push(rowKey);
        continue;
      }
      // Gỡ kẹt: phiên nào đã chốt điểm vào quiz_history thì tự dọn sạch.
      if (await isHistoryCompleted(client, parsed.historyId)) {
        staleKeys.push(rowKey);
        continue;
      }
      if (!latestValid) {
        latestValid = {
          key: rowKey,
          username: String(row.username || username),
          subject: String(row.subject || subject),
          session: parsed,
          updatedAt: String(row.updated_at || ""),
        };
      } else {
        // Chỉ giữ duy nhất 1 tiến trình mới nhất cho mỗi môn học.
        staleKeys.push(rowKey);
      }
    }

    // Không có claim=1: chỉ đọc trạng thái (phục vụ StudyDashboard), không dừng tab đang học.
    if (!claim) {
      if (staleKeys.length > 0) {
        for (const k of staleKeys) {
          await client.execute({
            sql: "DELETE FROM user_quiz_sessions WHERE session_key = ?",
            args: [k],
          });
        }
      }
      return NextResponse.json({
        entries: latestValid
          ? [{ key: latestValid.key, session: latestValid.session, updatedAt: latestValid.updatedAt }]
          : [],
        tombstones: [],
      });
    }

    tx = await client.transaction("write");
    for (const k of staleKeys) {
      await tx.execute({
        sql: "DELETE FROM user_quiz_sessions WHERE session_key = ?",
        args: [k],
      });
    }

    if (!latestValid) {
      await tx.commit();
      return NextResponse.json({ entries: [], activeToken: "", tombstones: [] });
    }

    const canonicalKey = singleQuizSessionKey({ username: latestValid.username, subject });
    const nextToken = clientToken || randomUUID();
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    const needsMove = latestValid.key !== canonicalKey;

    let nextSessionId = latestValid.session.sessionId;
    if (needsMove) {
      await tx.execute({
        sql: "DELETE FROM user_quiz_sessions WHERE session_key = ?",
        args: [latestValid.key],
      });
      nextSessionId = await ensureNonTombstonedSessionId(tx, canonicalKey, latestValid.session.sessionId);
    }

    const nextVersion = Math.max(0, Number(latestValid.session.sessionVersion || 0)) + 1;
    const claimedSession = sanitizeQuizSession({
      ...latestValid.session,
      sessionId: nextSessionId,
      sessionVersion: nextVersion,
      activeToken: nextToken,
      updatedAt: Math.max(nowMs, Number(latestValid.session.updatedAt || 0) + 1),
    });

    if (!claimedSession || inspectSessionRestore(claimedSession).status !== "ready") {
      await tx.rollback();
      return NextResponse.json({ entries: [], activeToken: "", tombstones: [] });
    }

    const serialized = JSON.stringify(claimedSession);
    if (needsMove) {
      // Đảm bảo không còn bản cũ nào chiếm khóa đích trước khi INSERT.
      await tx.execute({
        sql: "DELETE FROM user_quiz_sessions WHERE session_key = ?",
        args: [canonicalKey],
      });
      await tx.execute({
        sql: `INSERT INTO user_quiz_sessions (session_key, username, subject, session_json, updated_at)
              VALUES (?, ?, ?, ?, ?)`,
        args: [canonicalKey, latestValid.username, subject, serialized, nowIso],
      });
    } else {
      await tx.execute({
        sql: `UPDATE user_quiz_sessions SET session_json = ?, updated_at = ? WHERE session_key = ?`,
        args: [serialized, nowIso, canonicalKey],
      });
    }

    await tx.commit();
    return NextResponse.json({
      entries: [{ key: canonicalKey, session: claimedSession, updatedAt: nowIso }],
      activeToken: nextToken,
      tombstones: [],
    });
  } catch (error) {
    console.error("[API GET /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể tải phiên làm bài đã lưu." }, { status: 500 });
  } finally {
    if (tx && !tx.closed) await tx.rollback().catch(() => {});
  }
}

/**
 * API PUT /api/quiz-sessions
 * Mô hình Single Active Session (Tiến trình cuối cùng thắng):
 * - mode="start": xóa toàn bộ tiến trình cũ của môn học và khởi tạo phiên mới với activeToken mới.
 * - mode="sync": chỉ cho phép cập nhật khi khớp activeToken + sessionId đang giữ quyền;
 *   nếu lệch thì trả 409 SESSION_SUPERSEDED để dừng ngay tab cũ.
 */
export async function PUT(request) {
  let tx;
  try {
    await initDb();
    const body = await request.json();
    const username = String(body?.username || "").trim();
    const subject = String(body?.subject || "").trim().toLowerCase();
    const mode = body?.mode === "start" ? "start" : "sync";
    const incomingToken = String(body?.activeToken || body?.session?.activeToken || "").trim();

    if (!username || !subject || !body?.session) {
      return NextResponse.json({ error: "Dữ liệu phiên làm bài không hợp lệ." }, { status: 400 });
    }

    const cleanIncoming = sanitizeQuizSession({
      ...body.session,
      username,
      subject,
      ...(incomingToken ? { activeToken: incomingToken } : {}),
    });
    if (
      !cleanIncoming ||
      cleanIncoming.version !== 2 ||
      inspectSessionRestore(cleanIncoming).status !== "ready"
    ) {
      return NextResponse.json(
        { error: "Snapshot phiên làm bài không hợp lệ hoặc thiếu định danh câu hỏi." },
        { status: 400 }
      );
    }

    const key = singleQuizSessionKey({ username, subject });
    tx = await client.transaction("write");

    // Nếu bài làm đã được nộp hoàn tất vào quiz_history thì dọn sạch phiên dở, tránh lưu hồi sinh.
    if (await isHistoryCompleted(tx, cleanIncoming.historyId)) {
      await tx.execute({
        sql: "DELETE FROM user_quiz_sessions WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = ?",
        args: [username, subject],
      });
      await tx.commit();
      return NextResponse.json(
        {
          code: "SESSION_ALREADY_COMPLETED",
          error: "Bài làm này đã được nộp và lưu lịch sử.",
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();

    if (mode === "start") {
      // Dừng & xóa toàn bộ tiến trình cũ của cùng môn học trước khi mở tiến trình mới.
      await tx.execute({
        sql: "DELETE FROM user_quiz_sessions WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = ?",
        args: [username, subject],
      });
      const nextToken = incomingToken || randomUUID();
      const nextSessionId = await ensureNonTombstonedSessionId(tx, key, cleanIncoming.sessionId);
      const startedSession = {
        ...cleanIncoming,
        sessionId: nextSessionId,
        sessionVersion: 1,
        activeToken: nextToken,
        updatedAt: Math.max(Date.now(), Number(cleanIncoming.updatedAt || 0)),
      };
      await tx.execute({
        sql: `INSERT INTO user_quiz_sessions (session_key, username, subject, session_json, updated_at)
              VALUES (?, ?, ?, ?, ?)`,
        args: [key, username, subject, JSON.stringify(startedSession), nowIso],
      });
      await tx.commit();
      return NextResponse.json({
        success: true,
        key,
        updatedAt: nowIso,
        sessionVersion: 1,
        sessionId: nextSessionId,
        activeToken: nextToken,
      });
    }

    // Nhánh mode="sync": chỉ tab đang giữ activeToken hợp lệ mới được cập nhật.
    const existingRes = await tx.execute({
      sql: "SELECT session_key, session_json FROM user_quiz_sessions WHERE session_key = ? LIMIT 1",
      args: [key],
    });
    const existingRow = existingRes.rows?.[0];
    let existing = null;
    if (existingRow) {
      try {
        existing = sanitizeQuizSession(JSON.parse(String(existingRow.session_json || "")));
      } catch {
        existing = null;
      }
    }

    if (
      !existing ||
      !incomingToken ||
      !existing.activeToken ||
      existing.activeToken !== incomingToken ||
      existing.sessionId !== cleanIncoming.sessionId
    ) {
      return NextResponse.json(
        {
          code: "SESSION_SUPERSEDED",
          error: "Tiến trình làm bài này đã bị dừng vì bạn đã mở phiên mới ở tab hoặc thiết bị khác.",
        },
        { status: 409 }
      );
    }

    const nextVersion = Math.max(0, Number(existing.sessionVersion || 0)) + 1;
    const updatedSession = {
      ...cleanIncoming,
      sessionId: existing.sessionId,
      sessionVersion: nextVersion,
      activeToken: existing.activeToken,
      updatedAt: Math.max(Date.now(), Number(existing.updatedAt || 0) + 1),
    };
    await tx.execute({
      sql: `UPDATE user_quiz_sessions SET session_json = ?, updated_at = ? WHERE session_key = ?`,
      args: [JSON.stringify(updatedSession), nowIso, key],
    });
    await tx.commit();
    return NextResponse.json({
      success: true,
      key,
      updatedAt: nowIso,
      sessionVersion: nextVersion,
      sessionId: existing.sessionId,
      activeToken: existing.activeToken,
    });
  } catch (error) {
    console.error("[API PUT /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể lưu phiên làm bài." }, { status: 500 });
  } finally {
    if (tx && !tx.closed) await tx.rollback().catch(() => {});
  }
}

/**
 * API DELETE /api/quiz-sessions?username=<user>&subject=<subject>[&activeToken=<tok>&force=1]
 * - force=1: xóa toàn bộ tiến trình dở của môn học (khi người dùng chủ động bấm "Xóa tiến trình").
 * - Không force: chỉ xóa khi khớp activeToken hoặc khi historyId đã chốt trong quiz_history,
 *   tránh xóa nhầm tiến trình mới hơn của tab khác.
 */
export async function DELETE(request) {
  let tx;
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const subject = String(searchParams.get("subject") || "").trim().toLowerCase();
    const activeToken = String(searchParams.get("activeToken") || "").trim();
    const force = searchParams.get("force") === "1";

    if (!username || !subject) {
      return NextResponse.json({ error: "Thiếu tham số username hoặc subject." }, { status: 400 });
    }

    tx = await client.transaction("write");
    if (force) {
      await tx.execute({
        sql: "DELETE FROM user_quiz_sessions WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = ?",
        args: [username, subject],
      });
      await tx.commit();
      return NextResponse.json({ success: true });
    }

    const rowsRes = await tx.execute({
      sql: "SELECT session_key, session_json FROM user_quiz_sessions WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = ?",
      args: [username, subject],
    });
    let deletedAny = false;
    for (const row of rowsRes.rows || []) {
      let parsed = null;
      try {
        parsed = JSON.parse(String(row.session_json || ""));
      } catch {
        parsed = null;
      }
      const sameToken = activeToken && parsed?.activeToken === activeToken;
      const doneInHistory = parsed?.historyId ? await isHistoryCompleted(tx, parsed.historyId) : false;
      if (sameToken || doneInHistory || !parsed) {
        await tx.execute({
          sql: "DELETE FROM user_quiz_sessions WHERE session_key = ?",
          args: [row.session_key],
        });
        deletedAny = true;
      }
    }

    await tx.commit();
    return NextResponse.json({ success: true, skipped: !deletedAny });
  } catch (error) {
    console.error("[API DELETE /api/quiz-sessions Error]:", error);
    return NextResponse.json({ error: "Không thể xóa phiên làm bài." }, { status: 500 });
  } finally {
    if (tx && !tx.closed) await tx.rollback().catch(() => {});
  }
}
