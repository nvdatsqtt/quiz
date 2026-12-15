/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Thư viện kiểm tra tính hợp lệ của dữ liệu thành viên và quy tắc bảo vệ quyền quản trị viên.
 * Dùng chung cho API Route (server-side) và bộ kiểm thử đơn vị (node --test).
 */

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
const VALID_ROLES = new Set(["Admin", "User"]);

/**
 * Chuẩn hóa tên đăng nhập bằng cách loại bỏ khoảng trắng hai đầu.
 * @param {string} raw - Chuỗi tên đăng nhập thô.
 * @returns {string} Chuỗi đã chuẩn hóa.
 */
export function normalizeUsername(raw) {
  if (typeof raw !== "string") {
    return "";
  }
  return raw.trim();
}

/**
 * Chuẩn hóa họ tên hiển thị.
 * @param {string} raw - Chuỗi họ tên thô.
 * @returns {string} Chuỗi họ tên đã cắt khoảng trắng.
 */
function normalizeFullName(raw) {
  if (typeof raw !== "string") {
    return "";
  }
  return raw.trim();
}

/**
 * Kiểm tra dữ liệu đầu vào khi tạo mới thành viên.
 * @param {object} payload - Dữ liệu thành viên cần tạo.
 * @returns {{ valid: boolean, error?: string, value?: object }} Kết quả kiểm tra và dữ liệu đã chuẩn hóa.
 */
export function validateCreateUser(payload = {}) {
  const username = normalizeUsername(payload.username);
  const password = typeof payload.password === "string" ? payload.password : "";
  const fullName = normalizeFullName(payload.full_name);
  const role = typeof payload.role === "string" ? payload.role.trim() : "User";

  if (!username) {
    return { valid: false, error: "Tên đăng nhập không được để trống." };
  }

  if (!USERNAME_REGEX.test(username)) {
    return {
      valid: false,
      error: "Tên đăng nhập phải dài từ 3 đến 32 ký tự và chỉ chứa chữ cái, số, dấu chấm (.), gạch dưới (_) hoặc gạch ngang (-)."
    };
  }

  if (!password || password.length < 6 || password.length > 128) {
    return {
      valid: false,
      error: "Mật khẩu phải có độ dài từ 6 đến 128 ký tự."
    };
  }

  if (!VALID_ROLES.has(role)) {
    return {
      valid: false,
      error: "Vai trò không hợp lệ. Chỉ chấp nhận 'Admin' hoặc 'User'."
    };
  }

  if (fullName.length > 100) {
    return {
      valid: false,
      error: "Họ và tên không được vượt quá 100 ký tự."
    };
  }

  // Cho phép truyền is_active tùy chọn khi tạo, mặc định là 1 (đang hoạt động)
  let isActive = 1;
  if (payload.is_active !== undefined) {
    isActive = Number(payload.is_active) === 0 || payload.is_active === false ? 0 : 1;
  }

  return {
    valid: true,
    value: {
      username,
      password,
      full_name: fullName,
      role,
      is_active: isActive
    }
  };
}

/**
 * Kiểm tra dữ liệu đầu vào khi cập nhật thông tin thành viên.
 * @param {object} payload - Các trường cần cập nhật (tùy chọn).
 * @returns {{ valid: boolean, error?: string, value?: object }} Kết quả kiểm tra và dữ liệu đã chuẩn hóa.
 */
export function validateUpdateUser(payload = {}) {
  const value = {};

  if (payload.password !== undefined && payload.password !== null && payload.password !== "") {
    if (typeof payload.password !== "string" || payload.password.length < 6 || payload.password.length > 128) {
      return {
        valid: false,
        error: "Mật khẩu mới phải có độ dài từ 6 đến 128 ký tự."
      };
    }
    value.password = payload.password;
  }

  if (payload.full_name !== undefined) {
    if (payload.full_name !== null && typeof payload.full_name !== "string") {
      return {
        valid: false,
        error: "Họ và tên phải là chuỗi ký tự."
      };
    }
    const fullName = normalizeFullName(payload.full_name || "");
    if (fullName.length > 100) {
      return {
        valid: false,
        error: "Họ và tên không được vượt quá 100 ký tự."
      };
    }
    value.full_name = fullName;
  }

  if (payload.role !== undefined) {
    const role = typeof payload.role === "string" ? payload.role.trim() : "";
    if (!VALID_ROLES.has(role)) {
      return {
        valid: false,
        error: "Vai trò không hợp lệ. Chỉ chấp nhận 'Admin' hoặc 'User'."
      };
    }
    value.role = role;
  }

  if (payload.is_active !== undefined) {
    value.is_active = Number(payload.is_active) === 0 || payload.is_active === false ? 0 : 1;
  }

  if (Object.keys(value).length === 0) {
    return {
      valid: false,
      error: "Không có thông tin nào thay đổi để cập nhật."
    };
  }

  return { valid: true, value };
}

/**
 * Đánh giá quy tắc an toàn trước khi cập nhật hoặc xóa thành viên.
 * Ngăn Admin tự xóa/tự khóa/tự hạ quyền bản thân và ngăn làm mất tài khoản Admin hoạt động cuối cùng.
 * @param {object} params - Tham số ngữ cảnh thao tác.
 * @param {object} params.targetUser - Thông tin user mục tiêu hiện có trong DB.
 * @param {string} params.actorUsername - Tên đăng nhập của Admin đang thực hiện thao tác.
 * @param {number} params.activeAdminCount - Số lượng tài khoản Admin đang hoạt động hiện tại.
 * @param {'update'|'delete'} params.action - Loại thao tác.
 * @param {string} [params.nextRole] - Vai trò mới (nếu action là 'update').
 * @param {number} [params.nextIsActive] - Trạng thái mới 0/1 (nếu action là 'update').
 * @returns {{ allowed: boolean, error?: string }} Kết quả kiểm tra quyền an toàn.
 */
export function evaluateAdminGuard({
  targetUser,
  actorUsername,
  activeAdminCount,
  action,
  nextRole,
  nextIsActive
}) {
  if (!targetUser || !targetUser.username) {
    return { allowed: false, error: "Không tìm thấy thông tin thành viên mục tiêu." };
  }

  const isSelf = targetUser.username === actorUsername;
  const currentIsActive = targetUser.is_active === undefined || targetUser.is_active === null
    ? 1
    : Number(targetUser.is_active);
  const isTargetActiveAdmin = targetUser.role === "Admin" && currentIsActive === 1;

  if (action === "delete") {
    if (isSelf) {
      return {
        allowed: false,
        error: "Bạn không thể tự xóa tài khoản đang đăng nhập của chính mình."
      };
    }
    if (isTargetActiveAdmin && Number(activeAdminCount) <= 1) {
      return {
        allowed: false,
        error: "Không thể xóa quản trị viên đang hoạt động cuối cùng của hệ thống."
      };
    }
    return { allowed: true };
  }

  if (action === "update") {
    if (isSelf && nextIsActive === 0) {
      return {
        allowed: false,
        error: "Bạn không thể tự khóa tài khoản đang đăng nhập của chính mình."
      };
    }
    if (isSelf && nextRole === "User") {
      return {
        allowed: false,
        error: "Bạn không thể tự hạ quyền tài khoản quản trị viên của chính mình."
      };
    }

    // Kiểm tra xem thao tác cập nhật có làm mất trạng thái Admin đang hoạt động cuối cùng không
    const willLoseActiveAdmin =
      isTargetActiveAdmin &&
      (nextRole === "User" || nextIsActive === 0);

    if (willLoseActiveAdmin && Number(activeAdminCount) <= 1) {
      return {
        allowed: false,
        error: "Không thể khóa hoặc hạ quyền quản trị viên đang hoạt động cuối cùng."
      };
    }

    return { allowed: true };
  }

  return { allowed: false, error: "Thao tác không hợp lệ." };
}
