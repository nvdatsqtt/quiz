/**
 * Kiểm thử đơn vị cho các hàm thuần trong `src/lib/historyUtils.js`.
 * Đảm bảo cơ chế lưu `selectedText` và đối chiếu `resolveHistoryChoiceIndex`
 * không bị lệch đáp án khi client xáo trộn mảng `options`.
 */

import test from "node:test";
import assert from "node:assert/strict";
import {
  serializeAttemptQuestions,
  resolveHistoryChoiceIndex,
  isVerifiedAdminRow,
  resolveHistoryAccessScope,
  isDuplicateHistorySubmission,
  resolveHistoryDeleteScope,
} from "../src/lib/historyUtils.js";

test("serializeAttemptQuestions: trả về mảng rỗng khi đầu vào không hợp lệ", () => {
  assert.deepEqual(serializeAttemptQuestions(null, {}), []);
  assert.deepEqual(serializeAttemptQuestions(undefined, {}), []);
});

test("serializeAttemptQuestions: lưu đúng selected index và selectedText theo options đã xáo trộn", () => {
  const questions = [
    { id: "q1", options: ["C", "A", "D", "B"] },
    { id: "q2", options: ["Đáp án 1", "Đáp án 2"] },
    { id: "q3", options: ["X", "Y"] },
  ];
  const progress = {
    0: { isAnswered: true, selectedOption: "A" },
    1: { isAnswered: false, selectedOption: null },
    2: { isAnswered: true, selectedOption: "" },
  };

  const result = serializeAttemptQuestions(questions, progress);
  assert.deepEqual(result, [
    { id: "q1", selected: 1, selectedText: "A" },
    { id: "q2", selected: -1, selectedText: null },
    { id: "q3", selected: -1, selectedText: null },
  ]);
});

test("resolveHistoryChoiceIndex: khớp chính xác selectedText bất kể thứ tự xáo trộn", () => {
  const dbOptions = ["A", "B", "C", "D"];
  // Khi thi, "A" nằm ở vị trí 1 sau khi shuffle nên selected = 1,
  // nhưng đối chiếu lại dbOptions gốc phải trả về index 0.
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 1, selectedText: "A" }),
    0
  );
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 0, selectedText: "D" }),
    3
  );
});

test("resolveHistoryChoiceIndex: ưu tiên selectedText null (bỏ qua) ngay cả khi selected hợp lệ", () => {
  const dbOptions = ["A", "B", "C", "D"];
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 2, selectedText: null }),
    -1
  );
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, { selected: 2, selectedText: "" }),
    -1
  );
});

test("resolveHistoryChoiceIndex: fallback stripHTMLTags khi khác biệt thẻ HTML hoặc &nbsp;", () => {
  const dbOptions = [
    "<p>Tầng&nbsp;<b>Transport</b></p>",
    "<span>Tầng Network</span>",
  ];
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, {
      selected: 1,
      selectedText: "  Tầng Transport  ",
    }),
    0
  );
  assert.equal(
    resolveHistoryChoiceIndex(dbOptions, {
      selected: 0,
      selectedText: "Không tồn tại",
    }),
    -1
  );
});

test("resolveHistoryChoiceIndex: tương thích ngược bản ghi cũ chưa có trường selectedText", () => {
  const dbOptions = ["Opt 0", "Opt 1", "Opt 2"];
  assert.equal(resolveHistoryChoiceIndex(dbOptions, { selected: 2 }), 2);
  assert.equal(resolveHistoryChoiceIndex(dbOptions, { selected: -1 }), -1);
  assert.equal(resolveHistoryChoiceIndex(dbOptions, { selected: 5 }), -1);
  assert.equal(resolveHistoryChoiceIndex([], { selected: 0 }), -1);
  assert.equal(resolveHistoryChoiceIndex(dbOptions, null), -1);
});

test("isVerifiedAdminRow: chỉ chấp nhận tài khoản Admin đang hoạt động", () => {
  assert.equal(isVerifiedAdminRow({ role: "Admin", is_active: 1 }), true);
  assert.equal(isVerifiedAdminRow({ role: "Admin", is_active: 0 }), false);
  assert.equal(isVerifiedAdminRow({ role: "User", is_active: 1 }), false);
  assert.equal(isVerifiedAdminRow(null), false);
});

test("resolveHistoryAccessScope: từ chối 401 khi thiếu viewer", () => {
  const denied = resolveHistoryAccessScope({ viewer: "   " });
  assert.equal(denied.allowed, false);
  assert.equal(denied.status, 401);
  assert.equal(denied.isAdmin, false);
});

test("resolveHistoryAccessScope: thành viên thường chỉ xem danh sách lịch sử của chính mình", () => {
  const access = resolveHistoryAccessScope({
    viewer: "user2",
    viewerRow: { username: "User2", role: "User", is_active: 1 },
    requestedUsername: "Admin",
  });
  assert.equal(access.allowed, true);
  assert.equal(access.isAdmin, false);
  assert.equal(access.effectiveUsername, "user2");
  assert.equal(access.canListUsers, false);
});

test("resolveHistoryAccessScope: thành viên thường xem được lượt thi của mình và bị chặn 403 với lượt thi người khác", () => {
  const ownAccess = resolveHistoryAccessScope({
    viewer: "user2",
    viewerRow: { username: "User2", role: "User", is_active: 1 },
    recordUsername: "User2",
  });
  assert.equal(ownAccess.allowed, true);
  assert.equal(ownAccess.status, 200);

  const otherAccess = resolveHistoryAccessScope({
    viewer: "user2",
    viewerRow: { username: "User2", role: "User", is_active: 1 },
    recordUsername: "Admin",
  });
  assert.equal(otherAccess.allowed, false);
  assert.equal(otherAccess.status, 403);
});

test("resolveHistoryAccessScope: Admin đang hoạt động xem được tất cả, Admin bị khóa bị chặn như User", () => {
  const adminAll = resolveHistoryAccessScope({
    viewer: "Admin",
    viewerRow: { username: "Admin", role: "Admin", is_active: 1 },
    requestedUsername: "all",
  });
  assert.equal(adminAll.allowed, true);
  assert.equal(adminAll.isAdmin, true);
  assert.equal(adminAll.effectiveUsername, null);
  assert.equal(adminAll.canListUsers, true);

  const adminFilter = resolveHistoryAccessScope({
    viewer: "Admin",
    viewerRow: { username: "Admin", role: "Admin", is_active: 1 },
    requestedUsername: "User2",
  });
  assert.equal(adminFilter.allowed, true);
  assert.equal(adminFilter.effectiveUsername, "User2");

  const adminDetail = resolveHistoryAccessScope({
    viewer: "Admin",
    viewerRow: { username: "Admin", role: "Admin", is_active: 1 },
    recordUsername: "User2",
  });
  assert.equal(adminDetail.allowed, true);

  const lockedAdmin = resolveHistoryAccessScope({
    viewer: "AdminOld",
    viewerRow: { username: "AdminOld", role: "Admin", is_active: 0 },
    recordUsername: "User2",
  });
  assert.equal(lockedAdmin.allowed, false);
  assert.equal(lockedAdmin.status, 403);
});

test("isDuplicateHistorySubmission: phát hiện trùng theo id hoặc trùng nội dung trong cửa sổ 60s", () => {
  const recentRows = [
    {
      id: "1798640495142",
      username: "Admin",
      subject: "mạng máy tính",
      date: "2026-12-30T14:48:33.405Z",
      score: 64,
      totalQuestions: 20,
      correctAnswers: 16,
      wrongAnswers: 4,
      list_questions: '[{"id":"q1","selected":0,"selectedText":"A"}]',
    },
  ];

  // Trùng id dù khác thời gian
  const dupById = isDuplicateHistorySubmission(
    {
      id: "1798640495142",
      username: "Admin",
      subject: "mạng máy tính",
      date: "2026-12-30T15:00:00.000Z",
      score: 64,
      totalQuestions: 20,
      correctAnswers: 16,
      wrongAnswers: 4,
      list_questions: '[{"id":"q1","selected":0,"selectedText":"A"}]',
    },
    recentRows,
    60000
  );
  assert.equal(dupById?.id, "1798640495142");

  // Trùng toàn bộ nội dung trong vòng 3.7s (mô phỏng sự cố nộp lặp)
  const dupByContent = isDuplicateHistorySubmission(
    {
      id: "1798642117107",
      username: "admin",
      subject: "Mạng Máy Tính",
      date: "2026-12-30T14:48:37.108Z",
      score: 64,
      totalQuestions: 20,
      correctAnswers: 16,
      wrongAnswers: 4,
      list_questions: [{ id: "q1", selected: 0, selectedText: "A" }],
    },
    recentRows,
    60000
  );
  assert.equal(dupByContent?.id, "1798640495142");

  // Quá cửa sổ 60s thì coi là lượt làm bài mới hợp lệ
  const outsideWindow = isDuplicateHistorySubmission(
    {
      id: "1798642999999",
      username: "Admin",
      subject: "mạng máy tính",
      date: "2026-12-30T14:51:00.000Z",
      score: 64,
      totalQuestions: 20,
      correctAnswers: 16,
      wrongAnswers: 4,
      list_questions: '[{"id":"q1","selected":0,"selectedText":"A"}]',
    },
    recentRows,
    60000
  );
  assert.equal(outsideWindow, null);

  // Khác nội dung list_questions thì không phải trùng
  const diffContent = isDuplicateHistorySubmission(
    {
      id: "1798642117999",
      username: "Admin",
      subject: "mạng máy tính",
      date: "2026-12-30T14:48:39.000Z",
      score: 64,
      totalQuestions: 20,
      correctAnswers: 16,
      wrongAnswers: 4,
      list_questions: '[{"id":"q2","selected":1,"selectedText":"B"}]',
    },
    recentRows,
    60000
  );
  assert.equal(diffContent, null);
});

test("resolveHistoryDeleteScope: phân quyền xóa từng lượt (chủ sở hữu/Admin) và xóa sạch (chỉ Admin)", () => {
  assert.equal(resolveHistoryDeleteScope({ actor: "" }).status, 401);
  assert.equal(
    resolveHistoryDeleteScope({
      actor: "LockedAdmin",
      actorRow: { username: "LockedAdmin", role: "Admin", is_active: 0 },
      recordUsername: "User2",
    }).status,
    403
  );

  // Chủ sở hữu xóa lượt của chính mình
  assert.equal(
    resolveHistoryDeleteScope({
      actor: "user2",
      actorRow: { username: "User2", role: "User", is_active: 1 },
      recordUsername: "User2",
      isBulkDelete: false,
    }).allowed,
    true
  );

  // Thành viên thường không được xóa lượt của người khác hoặc xóa sạch
  assert.equal(
    resolveHistoryDeleteScope({
      actor: "user2",
      actorRow: { username: "User2", role: "User", is_active: 1 },
      recordUsername: "Admin",
      isBulkDelete: false,
    }).status,
    403
  );
  assert.equal(
    resolveHistoryDeleteScope({
      actor: "user2",
      actorRow: { username: "User2", role: "User", is_active: 1 },
      isBulkDelete: true,
    }).status,
    403
  );

  // Admin đang hoạt động xóa được cả bản ghi riêng lẻ lẫn xóa sạch
  assert.equal(
    resolveHistoryDeleteScope({
      actor: "Admin",
      actorRow: { username: "Admin", role: "Admin", is_active: 1 },
      recordUsername: "User2",
      isBulkDelete: false,
    }).allowed,
    true
  );
  assert.equal(
    resolveHistoryDeleteScope({
      actor: "Admin",
      actorRow: { username: "Admin", role: "Admin", is_active: 1 },
      isBulkDelete: true,
    }).allowed,
    true
  );
});
