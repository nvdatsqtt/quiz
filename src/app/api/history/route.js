import {checkHistoryGeneration} from "@/lib/quizSessionConflictServer";
/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Next.js API Route Handler (App Router) để quản lý lịch sử ôn tập.
 * Hỗ trợ các phương thức GET (lấy lịch sử), POST (thêm mới), DELETE (xóa sạch/xóa theo ID).
 * Tích hợp cơ chế tự động kiểm tra và tạo bảng cơ sở dữ liệu nếu chưa có.
 */

import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import {
  isDuplicateHistorySubmission,
  normalizeHistoryPointsSummary,
  resolveHistoryAccessScope,
  resolveHistoryDetail,
  validateNewHistoryItem,
  resolveHistoryDeleteScope,
} from "@/lib/historyUtils";
import { historyRevisionKey, loadHistoryCurrentMap, loadHistoryRevisionMap } from "@/lib/historyRevisionServer";
import { rebuildAffectedUserStatsAfterDeletion } from "@/lib/questionStatsUtils";

export const dynamic = "force-dynamic";

// Biến trạng thái để kiểm soát việc chạy hàm khởi tạo database duy nhất 1 lần khi server khởi động
let isDbInitialized = false;

/**
 * Hàm đảm bảo database đã được kiểm tra cấu trúc bảng trước khi thực hiện bất kỳ truy vấn nào.
 */
async function ensureDb() {
  if (!isDbInitialized) {
    await initDb();
    isDbInitialized = true;
  }
}

/**
 * API GET: Lấy lịch sử thi của học viên.
 * Hỗ trợ các tham số lọc:
 * - username: lọc theo tên học viên.
 * - subject: lọc theo chủ đề ôn luyện.
 * Trả về mảng các lượt thi sắp xếp theo ngày thi mới nhất lên đầu.
 */
export async function GET(request) {
  try {
    await ensureDb();

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const subject = searchParams.get("subject");
    const id = searchParams.get("id");
    const viewer = (searchParams.get("viewer") || "").trim();
    const paginated = searchParams.get("paginated") === "1";
    const pageRaw = Number(searchParams.get("page") || 1);
    const limitRaw = Number(searchParams.get("limit") || 8);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit = Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(Math.floor(limitRaw), 100) : 8;

    // Bắt buộc có viewer để xác minh quyền truy cập trực tiếp trên CSDL (không tin role từ client)
    if (!viewer) {
      const denied = resolveHistoryAccessScope({ viewer: "" });
      return NextResponse.json({ error: denied.error }, { status: denied.status });
    }

    const viewerRes = await client.execute({
      sql: "SELECT username, role, COALESCE(is_active, 1) AS is_active FROM users WHERE LOWER(username) = LOWER(?)",
      args: [viewer],
    });
    const viewerRow = viewerRes.rows[0] || null;

    // Nhánh summary=1: trả tổng xu tích lũy cá nhân của chính viewer đang đăng nhập (kể cả Admin)
    if (searchParams.get("summary") === "1") {
      const summaryAccess = resolveHistoryAccessScope({
        viewer,
        viewerRow,
        recordUsername: viewerRow?.username || viewer,
      });
      if (!summaryAccess.allowed) {
        return NextResponse.json({ error: summaryAccess.error }, { status: summaryAccess.status });
      }
      const canonicalViewer = String(viewerRow?.username || viewer);
      const summaryRes = await client.execute({
        sql: `SELECT COALESCE(SUM(COALESCE(score, 0)), 0) AS totalPoints,
                     COUNT(*) AS totalSessions
              FROM quiz_history
              WHERE LOWER(username) = LOWER(?)`,
        args: [canonicalViewer],
      });
      const summary = normalizeHistoryPointsSummary(summaryRes.rows[0]);
      return NextResponse.json({
        username: canonicalViewer,
        ...summary,
      });
    }

    // Nếu truyền id: Lấy chi tiết 1 lượt thi kèm toàn bộ đề thi thực tế
    if (id) {
      const historyResult = await client.execute({
        sql: "SELECT * FROM quiz_history WHERE id = ?",
        args: [id]
      });

      const record = historyResult.rows[0];
      if (!record) {
        return NextResponse.json({ error: "Không tìm thấy lịch sử lượt thi này" }, { status: 404 });
      }

      const detailAccess = resolveHistoryAccessScope({
        viewer,
        viewerRow,
        recordUsername: record.username,
      });
      if (!detailAccess.allowed) {
        return NextResponse.json({ error: detailAccess.error }, { status: detailAccess.status });
      }

      let detailedQuestions = [];
      if (record.list_questions) {
        let listQuestions = [];
        try {
          listQuestions = JSON.parse(record.list_questions);
        } catch (e) {
          listQuestions = [];
        }

        if (Array.isArray(listQuestions) && listQuestions.length > 0) {
          // Kiểm tra quyền trước khi đọc kho bản nội dung bất biến và nhật ký đã chấm.
          const sourceRef = `history:${record.id}`;
          const [questionsMap, revisionMap, attemptsResult] = await Promise.all([
            loadHistoryCurrentMap(client, listQuestions),
            loadHistoryRevisionMap(client, listQuestions),
            client.execute({
              sql: `SELECT id, question_id, is_correct, selected_option_id, question_revision
                    FROM user_question_attempts
                    WHERE LOWER(username) = LOWER(?) AND source_ref = ?`,
              args: [record.username, sourceRef],
            }),
          ]);
          const attempts = new Map(attemptsResult.rows.map(row => [String(row.id), row]));
          detailedQuestions = listQuestions.map((item, idx) => {
            const qid = String(item?.id ?? "");
            return resolveHistoryDetail(
              item,
              questionsMap.get(qid) || null,
              revisionMap.get(historyRevisionKey(item)) || null,
              attempts.get(`${sourceRef}:${idx}:${qid}`) || null,
            );
          });
        }
      }

      return NextResponse.json({
        history: record,
        questions: detailedQuestions
      });
    }

    const conditions = [];
    const params = [];

    // Phân quyền xem tại Server dựa trên bản ghi user thực tế trong DB
    const listAccess = resolveHistoryAccessScope({
      viewer,
      viewerRow,
      requestedUsername: username,
    });
    if (!listAccess.allowed) {
      return NextResponse.json({ error: listAccess.error }, { status: listAccess.status });
    }
    if (listAccess.effectiveUsername) {
      conditions.push("LOWER(username) = LOWER(?)");
      params.push(listAccess.effectiveUsername);
    }

    if (subject) {
      conditions.push("LOWER(subject) = LOWER(?)");
      params.push(subject);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "";
    const selectFields = `
      id, username, subject, date, score, totalQuestions,
      correctAnswers, wrongAnswers, unattemptedQuestions, timeSpent, averageTime,
      CASE WHEN list_questions IS NOT NULL AND LENGTH(list_questions) > 2 THEN 1 ELSE 0 END AS has_details
    `;

    const mapRow = (row) => ({
      ...row,
      has_details: Boolean(Number(row.has_details)),
      // Giữ tương thích ngược cho các nơi kiểm tra truthy `record.list_questions` mà không truyền toàn bộ JSON nặng
      list_questions: Number(row.has_details) ? "1" : null,
    });

    if (paginated) {
      const countRes = await client.execute({
        sql: `SELECT COUNT(*) AS cnt FROM quiz_history${whereClause}`,
        args: params,
      });
      const total = Number(countRes.rows[0]?.cnt || 0);
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const offset = (safePage - 1) * limit;

      const result = await client.execute({
        sql: `SELECT ${selectFields} FROM quiz_history${whereClause} ORDER BY date DESC LIMIT ? OFFSET ?`,
        args: [...params, limit, offset],
      });

      let users = [];
      if (listAccess.canListUsers) {
        const usersQuery = subject
          ? {
              sql: "SELECT DISTINCT username FROM quiz_history WHERE LOWER(subject) = LOWER(?) ORDER BY username ASC",
              args: [subject],
            }
          : { sql: "SELECT DISTINCT username FROM quiz_history ORDER BY username ASC", args: [] };
        const usersRes = await client.execute(usersQuery);
        users = usersRes.rows.map((r) => r.username).filter(Boolean);
      }

      return NextResponse.json({
        items: result.rows.map(mapRow),
        total,
        page: safePage,
        limit,
        totalPages,
        users,
      });
    }

    const result = await client.execute({
      sql: `SELECT ${selectFields} FROM quiz_history${whereClause} ORDER BY date DESC`,
      args: params,
    });

    return NextResponse.json(result.rows.map(mapRow));
  } catch (error) {
    console.error("[API GET History Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * API POST: Lưu một kết quả thi mới từ học viên vào cơ sở dữ liệu.
 */
export async function POST(request) {
  let tx;
  try {
    await ensureDb();
    const data = await request.json();
    
    const {
      id,
      username,
      subject,
      date,
      score,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      unattemptedQuestions,
      timeSpent,
      averageTime,
      list_questions
    } = data;

    // Kiểm tra dữ liệu đầu vào bắt buộc
    if (!id || !username || !subject) {
      return NextResponse.json({ error: "Thiếu dữ liệu bắt buộc (id, username, subject)" }, { status: 400 });
    }

    tx=await client.transaction("write");
    const gate=await checkHistoryGeneration(tx,{username,subject,historyId:id,sessionId:data.sessionId,sessionGeneration:data.sessionGeneration});
    if(!gate.ok)return NextResponse.json(gate,{status:gate.status});
    // Chặn tab cũ nộp bài nếu một tiến trình mới hơn đã chiếm quyền cùng môn học.
    const incomingActiveToken = typeof data.activeToken === "string" ? data.activeToken.trim() : "";
    if (incomingActiveToken) {
      const activeRes = await tx.execute({
        sql: `SELECT json_extract(session_json, '$.activeToken') AS active_token,
                     json_extract(session_json, '$.sessionId') AS session_id
              FROM user_quiz_sessions
              WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = LOWER(?)
              LIMIT 1`,
        args: [username, subject],
      });
      const activeRow = activeRes.rows?.[0];
      if (activeRow?.active_token && String(activeRow.active_token) !== incomingActiveToken) {
        return NextResponse.json(
          {
            code: "SESSION_SUPERSEDED",
            error: "Tiến trình làm bài này đã bị dừng vì bạn đã mở phiên mới ở tab hoặc thiết bị khác.",
          },
          { status: 409 }
        );
      }
    }
    const listQuestionsStr = list_questions ? JSON.stringify(list_questions) : null;

    // Lớp chống trùng lặp tại server: kiểm tra trùng id hoặc trùng toàn bộ nội dung nộp trong 60 giây gần nhất
    const recentRes = await tx.execute({
      sql: `
        SELECT id, username, subject, date, score, totalQuestions,
               correctAnswers, wrongAnswers, unattemptedQuestions, timeSpent, averageTime, list_questions
        FROM quiz_history
        WHERE id = ? OR (LOWER(username) = LOWER(?) AND LOWER(subject) = LOWER(?))
        ORDER BY date DESC
        LIMIT 5
      `,
      args: [id, username, subject],
    });

    const dupRow = isDuplicateHistorySubmission(
      {
        id,
        username,
        subject,
        date,
        score,
        totalQuestions,
        correctAnswers,
        wrongAnswers,
        list_questions: listQuestionsStr,
      },
      recentRes.rows,
      60000
    );

    if (dupRow) {
      // Cùng historyId không phải bằng chứng cùng đáp án. Không báo thành công cho bản nộp mâu thuẫn.
      if(String(dupRow.id)===String(id)&&(
        String(dupRow.username).toLowerCase()!==String(username).toLowerCase()||
        String(dupRow.subject).toLowerCase()!==String(subject).toLowerCase()||
        Number(dupRow.score)!==Number(score)||Number(dupRow.totalQuestions)!==Number(totalQuestions)||
        Number(dupRow.correctAnswers)!==Number(correctAnswers)||Number(dupRow.wrongAnswers)!==Number(wrongAnswers)||
        String(dupRow.list_questions??"")!==String(listQuestionsStr??""))){
        return NextResponse.json({error:"Lịch sử cùng ID đã ghi nội dung khác. Không ghi đè hoặc tính điểm lại.",code:"HISTORY_DIVERGENCE"},{status:409});
      }
      // Tự động dọn phiên dở đã chốt lịch sử trong cùng transaction để không bao giờ còn kẹt.
      await tx.execute({
        sql: `DELETE FROM user_quiz_sessions
              WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = LOWER(?)
                AND json_extract(session_json, '$.historyId') = ?`,
        args: [username, subject, String(id)],
      });
      await tx.commit();
      return NextResponse.json({ success: true, deduplicated: true, record: dupRow });
    }

    // Lượt ghi mới phải mang ID/revision chính xác. Dữ liệu cũ chỉ chuyển đổi offline.
    if (!Array.isArray(list_questions) || list_questions.length === 0) {
      return NextResponse.json({ error:"Thiếu danh sách câu hỏi có định danh." }, { status:400 });
    }
    const submittedRevisions = await loadHistoryRevisionMap(tx,list_questions);
    if (list_questions.some(item => !validateNewHistoryItem(item,submittedRevisions.get(historyRevisionKey(item))))) {
      return NextResponse.json({ error:"Không xác minh được định danh hoặc kết quả câu hỏi; hãy tải phiên mới." }, { status:409 });
    }

    // Thực hiện truy vấn chèn dữ liệu
    try {
      await tx.execute({
        sql: `
          INSERT INTO quiz_history (
            id, username, subject, date, score, totalQuestions, 
            correctAnswers, wrongAnswers, unattemptedQuestions, timeSpent, averageTime, list_questions
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          id,
          username,
          subject,
          date,
          score,
          totalQuestions,
          correctAnswers,
          wrongAnswers,
          unattemptedQuestions,
          timeSpent,
          averageTime,
          listQuestionsStr
        ]
      });
    } catch (insertError) {
      throw insertError;
    }

    // Xóa phiên làm bài dở nguyên tử cùng lúc với lưu quiz_history để triệt tiêu deadlock.
    await tx.execute({
      sql: `DELETE FROM user_quiz_sessions
            WHERE LOWER(username) = LOWER(?) AND LOWER(subject) = LOWER(?)
              AND json_extract(session_json, '$.historyId') = ?`,
      args: [username, subject, String(id)],
    });

    await tx.commit();
    return NextResponse.json({ success: true, record: data });
  } catch (error) {
    console.error("[API POST History Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally { if(tx&&!tx.closed)await tx.rollback().catch(()=>{}); }
}

/**
 * API DELETE: Xóa sạch hoặc xóa một bản ghi lịch sử thi cụ thể kèm dữ liệu liên quan.
 * - Nếu truyền tham số `id`: chủ sở hữu hoặc Admin đang hoạt động được xóa bản ghi trong `quiz_history`,
 *   dọn các dòng `user_question_attempts` có `source_ref = 'history:<id>'` và tái tính lại `users.question_stats`.
 * - Nếu không truyền tham số `id`: chỉ Admin đang hoạt động mới được xóa toàn bộ lịch sử ôn tập.
 */
export async function DELETE(request) {
  try {
    await ensureDb();
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get("id") || "").trim();
    let actor = (searchParams.get("actor") || "").trim();

    if (!actor) {
      const body = await request.json().catch(() => ({}));
      if (!actor) actor = String(body?.actor || "").trim();
    }

    if (!actor) {
      const denied = resolveHistoryDeleteScope({ actor: "" });
      return NextResponse.json({ error: denied.error }, { status: denied.status });
    }

    // Xác minh tài khoản trực tiếp từ bảng users (không tin role từ client)
    const actorRes = await client.execute({
      sql: "SELECT username, role, COALESCE(is_active, 1) AS is_active FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
      args: [actor],
    });
    const actorRow = actorRes.rows[0] || null;

    if (id) {
      // 1. Lấy bản ghi cần xóa để xác định chủ sở hữu và danh sách câu hỏi liên quan
      const histRes = await client.execute({
        sql: "SELECT id, username, subject, list_questions FROM quiz_history WHERE id = ? LIMIT 1",
        args: [id],
      });
      const record = histRes.rows[0];
      if (!record) {
        return NextResponse.json({ error: "Không tìm thấy bản ghi lịch sử thi này." }, { status: 404 });
      }

      const deleteAccess = resolveHistoryDeleteScope({
        actor,
        actorRow,
        recordUsername: record.username,
        isBulkDelete: false,
      });
      if (!deleteAccess.allowed) {
        return NextResponse.json({ error: deleteAccess.error }, { status: deleteAccess.status });
      }

      const ownerUsername = String(record.username || "");
      const sourceRef = `history:${id}`;

      // 2. Gom toàn bộ question_id bị ảnh hưởng từ cả list_questions và bảng user_question_attempts
      const affectedQuestionIds = new Set();
      if (record.list_questions) {
        try {
          const parsedList = JSON.parse(String(record.list_questions));
          if (Array.isArray(parsedList)) {
            parsedList.forEach((item) => {
              if (item && item.id) affectedQuestionIds.add(String(item.id));
            });
          }
        } catch {
          // Bỏ qua nếu JSON list_questions cũ không hợp lệ
        }
      }

      const relatedAttemptsRes = await client.execute({
        sql: "SELECT DISTINCT question_id FROM user_question_attempts WHERE LOWER(username) = LOWER(?) AND source_ref = ?",
        args: [ownerUsername, sourceRef],
      });
      relatedAttemptsRes.rows.forEach((row) => {
        if (row?.question_id) affectedQuestionIds.add(String(row.question_id));
      });

      const countAttemptsRes = await client.execute({
        sql: "SELECT COUNT(*) AS cnt FROM user_question_attempts WHERE LOWER(username) = LOWER(?) AND source_ref = ?",
        args: [ownerUsername, sourceRef],
      });
      const deletedAttemptsCount = Number(countAttemptsRes.rows[0]?.cnt || 0);

      // 3. Xóa đồng thời bản ghi lịch sử và nhật ký câu hỏi liên quan trong cùng một transaction batch
      await client.batch(
        [
          {
            sql: "DELETE FROM quiz_history WHERE id = ?",
            args: [id],
          },
          {
            sql: "DELETE FROM user_question_attempts WHERE LOWER(username) = LOWER(?) AND source_ref = ?",
            args: [ownerUsername, sourceRef],
          },
        ],
        "write"
      );

      // 4. Tái tính lại users.question_stats cho các câu hỏi thuộc lượt vừa xóa dựa trên dữ liệu còn lại
      let statsRemovedCount = 0;
      let statsRebuiltCount = 0;

      if (affectedQuestionIds.size > 0) {
        const ownerRes = await client.execute({
          sql: "SELECT username, question_stats FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
          args: [ownerUsername],
        });
        const ownerRow = ownerRes.rows[0];
        if (ownerRow) {
          let existingStats = [];
          try {
            existingStats = JSON.parse(ownerRow.question_stats || "[]");
            if (!Array.isArray(existingStats)) existingStats = [];
          } catch {
            existingStats = [];
          }

          const qIdArray = Array.from(affectedQuestionIds);
          const remainingRows = [];
          // Truy vấn theo từng cụm tối đa 200 ID để không vượt giới hạn tham số SQLite
          for (let i = 0; i < qIdArray.length; i += 200) {
            const chunk = qIdArray.slice(i, i + 200);
            const placeholders = chunk.map(() => "?").join(",");
            const remRes = await client.execute({
              sql: `SELECT a.id, a.question_id, a.is_correct, a.answered_at, a.source_mode, f.quality, f.instant_repeat
                    FROM user_question_attempts a LEFT JOIN study_feedback f ON f.attempt_id=a.id
                    WHERE LOWER(a.username) = LOWER(?) AND a.question_id IN (${placeholders})
                    ORDER BY a.answered_at, a.rowid`,
              args: [ownerUsername, ...chunk],
            });
            remRes.rows.forEach((r) => remainingRows.push(r));
          }

          const rebuilt = rebuildAffectedUserStatsAfterDeletion(
            existingStats,
            qIdArray,
            remainingRows
          );
          statsRemovedCount = rebuilt.removedCount;
          statsRebuiltCount = rebuilt.rebuiltCount;

          await client.execute({
            sql: "UPDATE users SET question_stats = ? WHERE username = ?",
            args: [JSON.stringify(rebuilt.nextStats), ownerRow.username],
          });
        }
      }

      return NextResponse.json({
        success: true,
        deletedId: id,
        deletedAttemptsCount,
        statsRemovedCount,
        statsRebuiltCount,
        message: `Đã xóa bản ghi ${id} cùng ${deletedAttemptsCount} nhật ký câu hỏi liên quan.`,
      });
    } else {
      // Xóa toàn bộ lịch sử ôn tập (Chức năng Xóa sạch chỉ dành cho Admin)
      const bulkAccess = resolveHistoryDeleteScope({
        actor,
        actorRow,
        isBulkDelete: true,
      });
      if (!bulkAccess.allowed) {
        return NextResponse.json({ error: bulkAccess.error }, { status: bulkAccess.status });
      }
      await client.execute("DELETE FROM quiz_history");
      return NextResponse.json({ success: true, message: "Đã xóa toàn bộ lịch sử thi thành công!" });
    }
  } catch (error) {
    console.error("[API DELETE History Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
