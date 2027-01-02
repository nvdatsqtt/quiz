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
  resolveHistoryDetail,
  readHistoryRevision,
  isVerifiedAdminRow,
  resolveHistoryAccessScope,
  isDuplicateHistorySubmission,
  normalizeHistoryPointsSummary,
  resolveHistoryDeleteScope,
} from "../src/lib/historyUtils.js";

test("serializeAttemptQuestions: trả về mảng rỗng khi đầu vào không hợp lệ", () => {
  assert.deepEqual(serializeAttemptQuestions(null, {}), []);
  assert.deepEqual(serializeAttemptQuestions(undefined, {}), []);
});

test("ID-only: không ánh xạ văn bản hoặc index legacy", () => {
  assert.equal(resolveHistoryChoiceIndex(["A","B"],{selected:1,selectedText:"B"},{optionIds:["a","b"]}),-1);
  assert.equal(resolveHistoryChoiceIndex(["A","B"],{selectedOptionId:"b"},{optionIds:["a","b"]}),1);
});

// Hai revision dùng chung ID câu nhưng đã thay distractor và đổi đáp án đúng.
const q1 = {
  id: "question-id",
  question: "Phiên bản 1",
  options: ["A cũ", "B", "C"],
  answer: "B",
  option_ids: ["id-a", "id-b", "id-c"],
  correct_option_id: "id-b",
  content_revision: 1,
  hint_text: "hint 1",
  images: [],
};
const q2 = {
  ...q1,
  question: "Phiên bản 2",
  options: ["A mới", "B", "C"],
  answer: "A mới",
  option_ids: ["id-new", "id-b", "id-c"],
  correct_option_id: "id-new",
  content_revision: 2,
  hint_text: "hint 2",
};

test("serializeAttemptQuestions giữ ID/revision/thứ tự, không lưu text",()=>{
  const shown={...q1,options:["C","A cũ","B"],option_ids:["id-c","id-a","id-b"]};
  const [item]=serializeAttemptQuestions([shown],{0:{isAnswered:true,selectedOptionId:"id-b",isCorrect:true}});
  assert.equal(item.selectedOptionId,"id-b");
  assert.equal(item.questionRevision,1);
  assert.equal(item.isCorrect,true);
  assert.equal(item.selectedText,undefined);
  assert.equal(item.selected,undefined);
  assert.deepEqual(item.optionOrderIds,shown.option_ids);
  const detail=resolveHistoryDetail(item,q2,q1);
  assert.deepEqual(detail.options,shown.options);
  assert.equal(detail.user_selected,2);
  assert.equal(detail.answer_status,"correct");
});
test("legacy unresolved giữ outcome mà không dùng baseline",()=>{
  const item={id:q1.id,provenance:"legacy_unresolved",isCorrect:false,legacyEvidence:{selectedText:"B"}};
  const detail=resolveHistoryDetail(item,q2,q1);
  assert.equal(detail.answer_status,"wrong");
  assert.equal(detail.user_selected,-1);
  assert.equal(detail.user_selected_text,"B");
  assert.deepEqual(detail.options,[]);
  assert.equal(resolveHistoryDetail({...item,isCorrect:null},q2,q1).answer_status,"unknown");
  assert.equal(resolveHistoryDetail({id:q1.id,provenance:"explicit_skip"},q2,q1).answer_status,"skipped");
  assert.equal(readHistoryRevision({questionRevision:1,contentRevision:2}),null);
});
test("revision thiếu không chấm lại từ dữ liệu hiện tại",()=>{
  const detail=resolveHistoryDetail({id:q1.id,selectedOptionId:"id-b",questionRevision:3,isCorrect:true},q2,q1);
  assert.equal(detail.answer_status,"correct");
  assert.equal(detail.has_historical_content,false);
  assert.equal(detail.user_selected,-1);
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

test("normalizeHistoryPointsSummary: chuẩn hóa tổng xu và số lượt làm bài an toàn", () => {
  assert.deepEqual(normalizeHistoryPointsSummary(null), { totalPoints: 0, totalSessions: 0 });
  assert.deepEqual(normalizeHistoryPointsSummary({ totalPoints: "128", totalSessions: "5" }), {
    totalPoints: 128,
    totalSessions: 5,
  });
  assert.deepEqual(normalizeHistoryPointsSummary({ totalPoints: -20, totalSessions: -1 }), {
    totalPoints: 0,
    totalSessions: 0,
  });
  assert.deepEqual(normalizeHistoryPointsSummary({ totalPoints: "invalid", totalSessions: NaN }), {
    totalPoints: 0,
    totalSessions: 0,
  });
});
