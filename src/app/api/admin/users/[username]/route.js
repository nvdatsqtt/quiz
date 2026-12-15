/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: API Route cập nhật (PATCH) và xóa cứng (DELETE) thành viên theo username dành cho Admin.
 */

import { NextResponse } from "next/server";
import client, { hashPassword, initDb } from "@/lib/turso";
import { verifyAdminActor } from "@/lib/adminAuth";
import { evaluateAdminGuard, validateUpdateUser } from "@/lib/userValidation";

export const dynamic = "force-dynamic";

/**
 * Lấy thông tin user mục tiêu và tổng số Admin đang hoạt động hiện tại để phục vụ kiểm tra an toàn.
 * @param {string} targetUsername - Tên đăng nhập cần kiểm tra.
 */
async function getTargetAndAdminCount(targetUsername) {
  const [targetRes, adminCountRes] = await Promise.all([
    client.execute({
      sql: "SELECT username, role, COALESCE(full_name, '') AS full_name, COALESCE(is_active, 1) AS is_active, COALESCE(created_at, '') AS created_at FROM users WHERE username = ?",
      args: [targetUsername]
    }),
    client.execute(
      "SELECT COUNT(*) AS cnt FROM users WHERE role = 'Admin' AND COALESCE(is_active, 1) = 1"
    )
  ]);

  return {
    targetUser: targetRes.rows[0] || null,
    activeAdminCount: Number(adminCountRes.rows[0]?.cnt || 0)
  };
}

/**
 * Cập nhật thông tin thành viên: họ tên, vai trò, trạng thái khóa/mở khóa hoặc đặt lại mật khẩu.
 */
export async function PATCH(request, { params }) {
  try {
    await initDb();
    const body = await request.json();

    const authCheck = await verifyAdminActor(body.actor, body.role);
    if (!authCheck.ok) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const targetUsername = decodeURIComponent(params.username || "").trim();
    if (!targetUsername) {
      return NextResponse.json({ error: "Thiếu tên đăng nhập mục tiêu." }, { status: 400 });
    }

    const validation = validateUpdateUser(body.data || {});
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { targetUser, activeAdminCount } = await getTargetAndAdminCount(targetUsername);
    if (!targetUser) {
      return NextResponse.json({ error: "Không tìm thấy thành viên." }, { status: 404 });
    }

    const guard = evaluateAdminGuard({
      targetUser,
      actorUsername: authCheck.actor.username,
      activeAdminCount,
      action: "update",
      nextRole: validation.value.role,
      nextIsActive: validation.value.is_active
    });

    if (!guard.allowed) {
      return NextResponse.json({ error: guard.error }, { status: 400 });
    }

    const setClauses = [];
    const args = [];

    if (validation.value.full_name !== undefined) {
      setClauses.push("full_name = ?");
      args.push(validation.value.full_name);
    }
    if (validation.value.role !== undefined) {
      setClauses.push("role = ?");
      args.push(validation.value.role);
    }
    if (validation.value.is_active !== undefined) {
      setClauses.push("is_active = ?");
      args.push(validation.value.is_active);
    }
    if (validation.value.password !== undefined) {
      setClauses.push("password = ?");
      args.push(hashPassword(validation.value.password));
    }

    args.push(targetUsername);

    await client.execute({
      sql: `UPDATE users SET ${setClauses.join(", ")} WHERE username = ?`,
      args
    });

    const updatedRes = await client.execute({
      sql: "SELECT username, role, COALESCE(full_name, '') AS full_name, COALESCE(is_active, 1) AS is_active, COALESCE(created_at, '') AS created_at FROM users WHERE username = ?",
      args: [targetUsername]
    });
    const updated = updatedRes.rows[0];

    return NextResponse.json({
      success: true,
      user: {
        username: updated.username,
        role: updated.role,
        full_name: updated.full_name || "",
        is_active: Number(updated.is_active ?? 1),
        created_at: updated.created_at || ""
      }
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật thành viên:", error);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}

/**
 * Xóa vĩnh viễn thành viên và toàn bộ lịch sử làm bài (quiz_history) liên quan trong một batch transaction.
 */
export async function DELETE(request, { params }) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    let actor = searchParams.get("actor") || "";
    let role = searchParams.get("role") || "";

    // Hỗ trợ đọc actor/role từ JSON body nếu client không truyền qua query string
    if (!actor || !role) {
      try {
        const body = await request.json();
        actor = actor || body.actor || "";
        role = role || body.role || "";
      } catch (e) {
        // Bỏ qua nếu request DELETE không có body
      }
    }

    const authCheck = await verifyAdminActor(actor, role);
    if (!authCheck.ok) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const targetUsername = decodeURIComponent(params.username || "").trim();
    if (!targetUsername) {
      return NextResponse.json({ error: "Thiếu tên đăng nhập cần xóa." }, { status: 400 });
    }

    const { targetUser, activeAdminCount } = await getTargetAndAdminCount(targetUsername);
    if (!targetUser) {
      return NextResponse.json({ error: "Không tìm thấy thành viên." }, { status: 404 });
    }

    const guard = evaluateAdminGuard({
      targetUser,
      actorUsername: authCheck.actor.username,
      activeAdminCount,
      action: "delete"
    });

    if (!guard.allowed) {
      return NextResponse.json({ error: guard.error }, { status: 400 });
    }

    const historyCountRes = await client.execute({
      sql: "SELECT COUNT(*) AS cnt FROM quiz_history WHERE username = ?",
      args: [targetUsername]
    });
    const deletedHistoryCount = Number(historyCountRes.rows[0]?.cnt || 0);

    // Thực thi xóa đồng bộ cả lịch sử làm bài và tài khoản thành viên trong cùng batch
    await client.batch(
      [
        {
          sql: "DELETE FROM quiz_history WHERE username = ?",
          args: [targetUsername]
        },
        {
          sql: "DELETE FROM users WHERE username = ?",
          args: [targetUsername]
        }
      ],
      "write"
    );

    return NextResponse.json({
      success: true,
      deletedUsername: targetUsername,
      deletedHistoryCount
    });
  } catch (error) {
    console.error("Lỗi khi xóa thành viên:", error);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}
