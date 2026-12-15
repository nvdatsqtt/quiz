import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateAdminGuard,
  normalizeUsername,
  validateCreateUser,
  validateUpdateUser
} from "../src/lib/userValidation.js";

test("normalizeUsername cắt khoảng trắng hai đầu an toàn", () => {
  assert.equal(normalizeUsername("  Admin  "), "Admin");
  assert.equal(normalizeUsername(null), "");
});

test("validateCreateUser chấp nhận dữ liệu hợp lệ và chuẩn hóa mặc định", () => {
  const res = validateCreateUser({
    username: "  hocvien.01  ",
    password: "secret123",
    full_name: "  Nguyễn Văn A  ",
    role: "User"
  });
  assert.equal(res.valid, true);
  assert.deepEqual(res.value, {
    username: "hocvien.01",
    password: "secret123",
    full_name: "Nguyễn Văn A",
    role: "User",
    is_active: 1
  });
});

test("validateCreateUser từ chối username sai định dạng, mật khẩu ngắn và role lạ", () => {
  assert.equal(
    validateCreateUser({ username: "ab", password: "secret123", role: "User" }).valid,
    false
  );
  assert.equal(
    validateCreateUser({ username: "user có dấu", password: "secret123", role: "User" }).valid,
    false
  );
  assert.equal(
    validateCreateUser({ username: "validuser", password: "123", role: "User" }).valid,
    false
  );
  assert.equal(
    validateCreateUser({ username: "validuser", password: "secret123", role: "SuperAdmin" }).valid,
    false
  );
});

test("validateUpdateUser xử lý cập nhật từng phần và từ chối payload rỗng hoặc mật khẩu ngắn", () => {
  assert.equal(validateUpdateUser({}).valid, false);
  assert.equal(validateUpdateUser({ password: "123" }).valid, false);

  const partial = validateUpdateUser({
    full_name: "  Học viên mới ",
    password: "",
    is_active: 0
  });
  assert.equal(partial.valid, true);
  assert.deepEqual(partial.value, {
    full_name: "Học viên mới",
    is_active: 0
  });
});

test("evaluateAdminGuard chặn tự xóa, tự khóa, tự hạ quyền chính mình", () => {
  const selfAdmin = { username: "Admin", role: "Admin", is_active: 1 };

  assert.equal(
    evaluateAdminGuard({
      targetUser: selfAdmin,
      actorUsername: "Admin",
      activeAdminCount: 2,
      action: "delete"
    }).allowed,
    false
  );

  assert.equal(
    evaluateAdminGuard({
      targetUser: selfAdmin,
      actorUsername: "Admin",
      activeAdminCount: 2,
      action: "update",
      nextIsActive: 0
    }).allowed,
    false
  );

  assert.equal(
    evaluateAdminGuard({
      targetUser: selfAdmin,
      actorUsername: "Admin",
      activeAdminCount: 2,
      action: "update",
      nextRole: "User"
    }).allowed,
    false
  );
});

test("evaluateAdminGuard chặn xóa/khóa/hạ quyền Admin hoạt động cuối cùng nhưng cho phép khi còn >= 2 Admin", () => {
  const otherAdmin = { username: "Admin2", role: "Admin", is_active: 1 };

  assert.equal(
    evaluateAdminGuard({
      targetUser: otherAdmin,
      actorUsername: "Admin",
      activeAdminCount: 1,
      action: "delete"
    }).allowed,
    false
  );

  assert.equal(
    evaluateAdminGuard({
      targetUser: otherAdmin,
      actorUsername: "Admin",
      activeAdminCount: 1,
      action: "update",
      nextIsActive: 0
    }).allowed,
    false
  );

  assert.equal(
    evaluateAdminGuard({
      targetUser: otherAdmin,
      actorUsername: "Admin",
      activeAdminCount: 1,
      action: "update",
      nextRole: "User"
    }).allowed,
    false
  );

  assert.equal(
    evaluateAdminGuard({
      targetUser: otherAdmin,
      actorUsername: "Admin",
      activeAdminCount: 2,
      action: "delete"
    }).allowed,
    true
  );
});
