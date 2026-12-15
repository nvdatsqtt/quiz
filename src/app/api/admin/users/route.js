/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: API Route quản lý danh sách thành viên (GET) và tạo mới thành viên (POST) dành cho Admin.
 */

import { NextResponse } from "next/server";
import client, { hashPassword, initDb } from "@/lib/turso";
import { verifyAdminActor } from "@/lib/adminAuth";
import { validateCreateUser } from "@/lib/userValidation";

export const dynamic = "force-dynamic";

/**
 * Lấy danh sách thành viên kèm bộ lọc, phân trang và thống kê tổng quan.
 * Không bao giờ trả về cột password ra client.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const actor = searchParams.get("actor") || "";
    const role = searchParams.get("role") || "";

    const authCheck = await verifyAdminActor(actor, role);
    if (!authCheck.ok) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const search = (searchParams.get("search") || "").trim();
    const roleFilter = (searchParams.get("roleFilter") || "").trim();
    const statusFilter = (searchParams.get("statusFilter") || "").trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "25", 10) || 25));

    let whereClause = "WHERE 1=1";
    const filterArgs = [];

    if (search) {
      whereClause += " AND (LOWER(u.username) LIKE LOWER(?) OR LOWER(COALESCE(u.full_name, '')) LIKE LOWER(?))";
      const pattern = `%${search}%`;
      filterArgs.push(pattern, pattern);
    }

    if (roleFilter === "Admin" || roleFilter === "User") {
      whereClause += " AND u.role = ?";
      filterArgs.push(roleFilter);
    }

    if (statusFilter === "active") {
      whereClause += " AND COALESCE(u.is_active, 1) = 1";
    } else if (statusFilter === "locked") {
      whereClause += " AND COALESCE(u.is_active, 1) = 0";
    }

    // Thống kê tổng quan toàn hệ thống (không bị ảnh hưởng bởi bộ lọc trang)
    const summaryRes = await client.execute(`
      SELECT
        COUNT(*) AS totalUsers,
        SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) AS adminCount,
        SUM(CASE WHEN COALESCE(is_active, 1) = 1 THEN 1 ELSE 0 END) AS activeCount,
        SUM(CASE WHEN COALESCE(is_active, 1) = 0 THEN 1 ELSE 0 END) AS lockedCount,
        SUM(CASE WHEN role = 'Admin' AND COALESCE(is_active, 1) = 1 THEN 1 ELSE 0 END) AS activeAdminCount
      FROM users
    `);
    const summaryRow = summaryRes.rows[0] || {};

    // Tổng số bản ghi khớp bộ lọc hiện tại
    const countRes = await client.execute({
      sql: `SELECT COUNT(*) AS total FROM users u ${whereClause}`,
      args: filterArgs
    });
    const total = Number(countRes.rows[0]?.total || 0);

    const offset = (page - 1) * limit;
    const listRes = await client.execute({
      sql: `
        SELECT
          u.username,
          u.role,
          COALESCE(u.full_name, '') AS full_name,
          COALESCE(u.is_active, 1) AS is_active,
          COALESCE(u.created_at, '') AS created_at,
          COALESCE(h.attempt_count, 0) AS attempt_count,
          h.last_attempt_at
        FROM users u
        LEFT JOIN (
          SELECT
            username,
            COUNT(*) AS attempt_count,
            MAX(date) AS last_attempt_at
          FROM quiz_history
          GROUP BY username
        ) h ON h.username = u.username
        ${whereClause}
        ORDER BY
          CASE WHEN u.role = 'Admin' THEN 0 ELSE 1 END ASC,
          LOWER(u.username) ASC
        LIMIT ? OFFSET ?
      `,
      args: [...filterArgs, limit, offset]
    });

    const users = listRes.rows.map((row) => ({
      username: row.username,
      role: row.role,
      full_name: row.full_name || "",
      is_active: Number(row.is_active ?? 1),
      created_at: row.created_at || "",
      attempt_count: Number(row.attempt_count || 0),
      last_attempt_at: row.last_attempt_at || null
    }));

    return NextResponse.json({
      users,
      total,
      page,
      limit,
      summary: {
        totalUsers: Number(summaryRow.totalUsers || 0),
        adminCount: Number(summaryRow.adminCount || 0),
        activeCount: Number(summaryRow.activeCount || 0),
        lockedCount: Number(summaryRow.lockedCount || 0),
        activeAdminCount: Number(summaryRow.activeAdminCount || 0)
      }
    });
  } catch (error) {
    console.error("Lỗi khi tải danh sách thành viên:", error);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}

/**
 * Tạo mới một tài khoản thành viên.
 */
export async function POST(request) {
  try {
    await initDb();
    const body = await request.json();

    const authCheck = await verifyAdminActor(body.actor, body.role);
    if (!authCheck.ok) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const validation = validateCreateUser(body.data || {});
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { username, password, full_name, role, is_active } = validation.value;

    // Kiểm tra trùng tên đăng nhập không phân biệt chữ hoa/thường để tránh nhầm lẫn tài khoản
    const dupRes = await client.execute({
      sql: "SELECT username FROM users WHERE LOWER(username) = LOWER(?)",
      args: [username]
    });

    if (dupRes.rows.length > 0) {
      return NextResponse.json(
        { error: `Tên đăng nhập "${dupRes.rows[0].username}" đã tồn tại trên hệ thống.` },
        { status: 409 }
      );
    }

    const hashedPassword = hashPassword(password);
    const createdAt = new Date().toISOString();

    await client.execute({
      sql: `
        INSERT INTO users (username, password, role, full_name, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      args: [username, hashedPassword, role, full_name, is_active, createdAt]
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          username,
          role,
          full_name,
          is_active,
          created_at: createdAt,
          attempt_count: 0,
          last_attempt_at: null
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lỗi khi tạo thành viên mới:", error);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}
