import test from "node:test";
import assert from "node:assert/strict";
import {
  clearRouteLoadingTasks,
  getActiveLoadingTask,
  isLoadingActive,
  popLoadingTask,
  pushLoadingTask,
} from "../src/lib/loadingState.js";

test("pushLoadingTask thêm nhiều tác vụ chồng nhau và lấy tác vụ mới nhất", () => {
  let tasks = [];
  tasks = pushLoadingTask(tasks, { id: "t1", message: "Đang lưu dữ liệu..." });
  tasks = pushLoadingTask(tasks, {
    id: "t2",
    message: "Đang nộp bài thi...",
    description: "Vui lòng chờ giây lát",
  });

  assert.equal(tasks.length, 2);
  assert.equal(isLoadingActive(tasks), true);
  assert.deepEqual(getActiveLoadingTask(tasks), {
    id: "t2",
    message: "Đang nộp bài thi...",
    description: "Vui lòng chờ giây lát",
    autoClearOnRouteChange: false,
  });
});

test("pushLoadingTask cập nhật tác vụ nếu trùng id thay vì tạo bản sao", () => {
  let tasks = pushLoadingTask([], { id: "save-1", message: "Đang gửi..." });
  tasks = pushLoadingTask(tasks, {
    id: "save-1",
    message: "Đang hoàn tất...",
    description: "Bước 2/2",
  });

  assert.equal(tasks.length, 1);
  assert.equal(getActiveLoadingTask(tasks)?.message, "Đang hoàn tất...");
  assert.equal(getActiveLoadingTask(tasks)?.description, "Bước 2/2");
});

test("popLoadingTask xóa đúng id và giữ overlay khi vẫn còn tác vụ khác", () => {
  let tasks = [];
  tasks = pushLoadingTask(tasks, { id: "a", message: "Tác vụ A" });
  tasks = pushLoadingTask(tasks, { id: "b", message: "Tác vụ B" });

  tasks = popLoadingTask(tasks, "a");
  assert.equal(tasks.length, 1);
  assert.equal(isLoadingActive(tasks), true);
  assert.equal(getActiveLoadingTask(tasks)?.id, "b");

  // Gỡ id không tồn tại không làm hỏng mảng
  const unchanged = popLoadingTask(tasks, "khong-ton-tai");
  assert.equal(unchanged.length, 1);

  // Không truyền id sẽ gỡ phần tử cuối
  tasks = popLoadingTask(tasks);
  assert.equal(tasks.length, 0);
  assert.equal(isLoadingActive(tasks), false);
  assert.equal(getActiveLoadingTask(tasks), null);
});

test("clearRouteLoadingTasks chỉ xóa tác vụ điều hướng, giữ nguyên tác vụ API", () => {
  let tasks = [];
  tasks = pushLoadingTask(tasks, {
    id: "nav-1",
    message: "Đang mở môn học...",
    autoClearOnRouteChange: true,
  });
  tasks = pushLoadingTask(tasks, {
    id: "api-1",
    message: "Đang lưu lịch sử...",
    autoClearOnRouteChange: false,
  });
  tasks = pushLoadingTask(tasks, {
    id: "nav-2",
    message: "Đang chuyển trang...",
    autoClearOnRouteChange: true,
  });

  const remaining = clearRouteLoadingTasks(tasks);
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].id, "api-1");
});

test("xử lý an toàn với dữ liệu đầu vào rỗng hoặc không hợp lệ", () => {
  assert.deepEqual(pushLoadingTask(null, null), []);
  assert.deepEqual(popLoadingTask([], "x"), []);
  assert.deepEqual(clearRouteLoadingTasks(undefined), []);
  assert.equal(getActiveLoadingTask([]), null);
  assert.equal(isLoadingActive(null), false);

  const fallbackMsg = pushLoadingTask([], { id: "m1", message: "   " });
  assert.equal(fallbackMsg[0].message, "Đang xử lý...");
});
