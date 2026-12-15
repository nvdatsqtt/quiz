/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Hàm trợ giúp xác thực quyền quản trị viên (Admin) ở phía máy chủ dựa trên dữ liệu thực tế trong Turso DB.
 */

import client, { initDb } from "@/lib/turso";
import { normalizeUsername } from "@/lib/userValidation";

/**
 * Xác thực người thực hiện (actor) có tồn tại, giữ vai trò Admin và đang hoạt động hay không.
 * @param {string} actorUsername - Tên đăng nhập của người gửi yêu cầu.
 * @param {string} role - Vai trò được khai báo từ client.
 * @returns {Promise<{ ok: boolean, status?: number, error?: string, actor?: object }>} Kết quả xác thực.
 */
export async function verifyAdminActor(actorUsername, role) {
  const cleanActor = normalizeUsername(actorUsername);

  if (role !== "Admin" || !cleanActor) {
    return {
      ok: false,
      status: 403,
      error: "Không có quyền thực hiện thao tác quản trị."
    };
  }

  await initDb();

  const result = await client.execute({
    sql: "SELECT username, role, COALESCE(is_active, 1) AS is_active FROM users WHERE username = ?",
    args: [cleanActor]
  });

  if (result.rows.length === 0) {
    return {
      ok: false,
      status: 403,
      error: "Tài khoản quản trị viên không tồn tại."
    };
  }

  const actor = result.rows[0];
  if (actor.role !== "Admin") {
    return {
      ok: false,
      status: 403,
      error: "Tài khoản không có quyền quản trị viên."
    };
  }

  if (Number(actor.is_active) === 0) {
    return {
      ok: false,
      status: 403,
      error: "Tài khoản quản trị viên đã bị khóa."
    };
  }

  return {
    ok: true,
    actor: {
      username: actor.username,
      role: actor.role,
      is_active: Number(actor.is_active)
    }
  };
}
