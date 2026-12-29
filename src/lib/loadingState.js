/**
 * Các hàm thuần túy quản lý danh sách tác vụ loading toàn cục.
 * Tách riêng logic khỏi React Context để dễ kiểm thử đơn vị và tái sử dụng an toàn.
 */

/**
 * Thêm một tác vụ loading mới vào danh sách, hoặc cập nhật thông tin nếu trùng `id`.
 * @param {Array<Object>} tasks - Danh sách tác vụ loading hiện tại.
 * @param {Object} task - Tác vụ mới gồm `{ id, message, description, autoClearOnRouteChange }`.
 * @returns {Array<Object>} Danh sách tác vụ sau khi thêm/cập nhật.
 */
export function pushLoadingTask(tasks, task) {
  const list = Array.isArray(tasks) ? tasks : [];
  if (!task || !task.id) return list;

  const normalized = {
    id: String(task.id),
    message: typeof task.message === "string" && task.message.trim()
      ? task.message.trim()
      : "Đang xử lý...",
    description: typeof task.description === "string" ? task.description.trim() : "",
    autoClearOnRouteChange: Boolean(task.autoClearOnRouteChange),
  };

  const existingIdx = list.findIndex((item) => item.id === normalized.id);
  if (existingIdx !== -1) {
    const next = [...list];
    next[existingIdx] = normalized;
    return next;
  }

  return [...list, normalized];
}

/**
 * Loại bỏ một tác vụ loading khỏi danh sách theo `id`.
 * Nếu không truyền `id`, tự động loại bỏ tác vụ mới nhất ở cuối mảng.
 * @param {Array<Object>} tasks - Danh sách tác vụ loading hiện tại.
 * @param {string|number} [id] - Mã định danh tác vụ cần gỡ.
 * @returns {Array<Object>} Danh sách tác vụ sau khi gỡ.
 */
export function popLoadingTask(tasks, id) {
  const list = Array.isArray(tasks) ? tasks : [];
  if (list.length === 0) return [];

  if (id === undefined || id === null || id === "") {
    return list.slice(0, -1);
  }

  const targetId = String(id);
  return list.filter((item) => item.id !== targetId);
}

/**
 * Xóa tất cả các tác vụ loading được đánh dấu tự hủy khi người dùng chuyển trang (`pathname` đổi),
 * đồng thời giữ nguyên các tác vụ gọi API đang chạy nền chưa hoàn tất.
 * @param {Array<Object>} tasks - Danh sách tác vụ loading hiện tại.
 * @returns {Array<Object>} Danh sách tác vụ còn lại.
 */
export function clearRouteLoadingTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  return list.filter((item) => !item?.autoClearOnRouteChange);
}

/**
 * Lấy tác vụ loading mới nhất đang hiển thị trên overlay.
 * @param {Array<Object>} tasks - Danh sách tác vụ loading hiện tại.
 * @returns {Object|null} Tác vụ cuối cùng hoặc `null` nếu không có tác vụ nào.
 */
export function getActiveLoadingTask(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  return list.length > 0 ? list[list.length - 1] : null;
}

/**
 * Kiểm tra xem có ít nhất một tác vụ loading đang hoạt động hay không.
 * @param {Array<Object>} tasks - Danh sách tác vụ loading hiện tại.
 * @returns {boolean} `true` nếu cần hiển thị màn hình loading.
 */
export function isLoadingActive(tasks) {
  return Array.isArray(tasks) && tasks.length > 0;
}
