/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Next.js API Route Handler (App Router) để quản lý lịch sử ôn tập.
 * Hỗ trợ các phương thức GET (lấy lịch sử), POST (thêm mới), DELETE (xóa sạch/xóa theo ID).
 * Tích hợp cơ chế tự động kiểm tra và tạo bảng cơ sở dữ liệu nếu chưa có.
 */

import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { resolveHistoryAccessScope, resolveHistoryChoiceIndex } from "@/lib/historyUtils";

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

        if (listQuestions.length > 0) {
          // Lấy tất cả câu hỏi tương ứng trong CSDL
          const placeholders = listQuestions.map(() => "?").join(",");
          const ids = listQuestions.map(item => item.id);

          const qResult = await client.execute({
            sql: `SELECT * FROM questions WHERE id IN (${placeholders})`,
            args: ids
          });

          const questionsMap = {};
          qResult.rows.forEach(q => {
            let parsedImages = [];
            try {
              parsedImages = q.images ? JSON.parse(q.images) : [];
              if (!Array.isArray(parsedImages)) parsedImages = [];
            } catch (e) {
              parsedImages = [];
            }
            questionsMap[q.id] = {
              ...q,
              options: JSON.parse(q.options),
              images: parsedImages,
            };
          });

          // Lắp ghép chi tiết và ánh xạ ngược phương án đã chọn theo đúng mảng options gốc từ DB
          detailedQuestions = listQuestions.map(item => {
            const qDetail = questionsMap[item.id];
            if (qDetail) {
              return {
                ...qDetail,
                user_selected: resolveHistoryChoiceIndex(qDetail.options, item),
                user_selected_text: item.selectedText ?? null,
              };
            } else {
              // Xử lý Hard Delete: Câu hỏi đã bị xoá khỏi CSDL
              return {
                id: item.id,
                question: "Câu hỏi này đã bị xoá khỏi ngân hàng đề.",
                options: [],
                answer: "",
                user_selected: -1,
                user_selected_text: item.selectedText ?? null,
                is_deleted: true
              };
            }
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

    // Thực hiện truy vấn chèn dữ liệu
    await client.execute({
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
        list_questions ? JSON.stringify(list_questions) : null
      ]
    });

    return NextResponse.json({ success: true, record: data });
  } catch (error) {
    console.error("[API POST History Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * API DELETE: Xóa sạch hoặc xóa bản ghi lịch sử thi cụ thể.
 * - Nếu truyền tham số `id`: thực hiện xóa một bản ghi cụ thể.
 * - Nếu không truyền tham số: thực hiện xóa toàn bộ lịch sử ôn tập (chỉ dành cho tính năng Xóa sạch của Admin).
 */
export async function DELETE(request) {
  try {
    await ensureDb();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    let actor = (searchParams.get("actor") || "").trim();
    let role = (searchParams.get("role") || "").trim();

    if (!actor || !role) {
      const body = await request.json().catch(() => ({}));
      if (!actor) actor = String(body?.actor || "").trim();
      if (!role) role = String(body?.role || "").trim();
    }

    // Xác minh quyền Admin trực tiếp từ bảng users để chặn xóa trái phép qua API
    if (role !== "Admin" || !actor) {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên (Admin) đang hoạt động mới có quyền xóa lịch sử thi." },
        { status: 403 }
      );
    }

    const actorRes = await client.execute({
      sql: "SELECT role, is_active FROM users WHERE LOWER(username) = LOWER(?)",
      args: [actor],
    });
    const actorRow = actorRes.rows[0];
    if (!actorRow || actorRow.role !== "Admin" || Number(actorRow.is_active) === 0) {
      return NextResponse.json(
        { error: "Tài khoản không có quyền Admin hợp lệ để thực hiện thao tác xóa." },
        { status: 403 }
      );
    }

    if (id) {
      // Xóa 1 bản ghi cụ thể
      await client.execute({
        sql: "DELETE FROM quiz_history WHERE id = ?",
        args: [id]
      });
      return NextResponse.json({ success: true, message: `Đã xóa bản ghi ${id} thành công!` });
    } else {
      // Xóa toàn bộ lịch sử ôn tập (Chức năng Xóa sạch của Admin)
      await client.execute("DELETE FROM quiz_history");
      return NextResponse.json({ success: true, message: "Đã xóa toàn bộ lịch sử thi thành công!" });
    }
  } catch (error) {
    console.error("[API DELETE History Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
