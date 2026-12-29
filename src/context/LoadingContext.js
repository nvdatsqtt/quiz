'use client';

/**
 * Context quản lý màn hình Loading toàn cục dùng chung cho toàn ứng dụng.
 * Hỗ trợ nhiều tác vụ chạy chồng nhau (chỉ ẩn khi toàn bộ tác vụ hoàn tất)
 * và tự động dọn các tác vụ điều hướng khi đường dẫn (pathname) thay đổi.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import LoadingOverlay from "@/components/LoadingOverlay";
import {
  clearRouteLoadingTasks,
  getActiveLoadingTask,
  isLoadingActive,
  popLoadingTask,
  pushLoadingTask,
} from "@/lib/loadingState";

const ROUTE_SAFETY_TIMEOUT_MS = 15000;

const LoadingContext = createContext({
  isLoading: false,
  activeTask: null,
  showLoading: () => "",
  hideLoading: () => {},
  clearLoading: () => {},
  withLoading: async (fn) => (typeof fn === "function" ? fn() : undefined),
});

/**
 * Provider bọc toàn bộ layout để hiển thị LoadingOverlay ở tầng cao nhất.
 * @param {{ children: React.ReactNode }} props - Nội dung ứng dụng bên trong.
 */
export function LoadingProvider({ children }) {
  const pathname = usePathname();
  const [tasks, setTasks] = useState([]);
  const counterRef = useRef(0);
  const timersRef = useRef(new Map());

  const clearTaskTimer = useCallback((taskId) => {
    const timer = timersRef.current.get(taskId);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(taskId);
    }
  }, []);

  const hideLoading = useCallback(
    (taskId) => {
      if (taskId) {
        clearTaskTimer(taskId);
      }
      setTasks((prev) => popLoadingTask(prev, taskId));
    },
    [clearTaskTimer]
  );

  const showLoading = useCallback(
    (message = "Đang xử lý...", description = "", options = {}) => {
      counterRef.current += 1;
      const taskId = options?.id ? String(options.id) : `loading-${counterRef.current}`;
      const autoClearOnRouteChange = Boolean(options?.autoClearOnRouteChange);

      setTasks((prev) =>
        pushLoadingTask(prev, {
          id: taskId,
          message,
          description,
          autoClearOnRouteChange,
        })
      );

      // Tự hủy sau 15s đối với tác vụ điều hướng phòng trường hợp router.push bị hủy
      if (autoClearOnRouteChange) {
        clearTaskTimer(taskId);
        const timer = setTimeout(() => {
          timersRef.current.delete(taskId);
          setTasks((prev) => popLoadingTask(prev, taskId));
        }, ROUTE_SAFETY_TIMEOUT_MS);
        timersRef.current.set(taskId, timer);
      }

      return taskId;
    },
    [clearTaskTimer]
  );

  const clearLoading = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setTasks([]);
  }, []);

  /**
   * Bọc một hàm bất đồng bộ bằng màn hình loading toàn cục.
   * Luôn đảm bảo gỡ trạng thái loading trong khối `finally` dù thành công hay lỗi.
   */
  const withLoading = useCallback(
    async (asyncFn, options = {}) => {
      if (typeof asyncFn !== "function") return undefined;
      const taskId = showLoading(options?.message, options?.description, options);
      try {
        return await asyncFn();
      } finally {
        hideLoading(taskId);
      }
    },
    [showLoading, hideLoading]
  );

  // Khi chuyển sang trang khác, gỡ các tác vụ loading gắn với điều hướng
  useEffect(() => {
    setTasks((prev) => {
      const next = clearRouteLoadingTasks(prev);
      prev.forEach((item) => {
        if (item.autoClearOnRouteChange) clearTaskTimer(item.id);
      });
      return next;
    });
  }, [pathname, clearTaskTimer]);

  // Dọn dẹp mọi bộ đếm an toàn khi Provider unmount
  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      timersMap.forEach((timer) => clearTimeout(timer));
      timersMap.clear();
    };
  }, []);

  const isLoading = isLoadingActive(tasks);
  const activeTask = getActiveLoadingTask(tasks);

  const value = useMemo(
    () => ({
      isLoading,
      activeTask,
      showLoading,
      hideLoading,
      clearLoading,
      withLoading,
    }),
    [isLoading, activeTask, showLoading, hideLoading, clearLoading, withLoading]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <LoadingOverlay
        visible={isLoading}
        message={activeTask?.message}
        description={activeTask?.description}
      />
    </LoadingContext.Provider>
  );
}

/**
 * Hook truy cập điều khiển màn hình Loading toàn cục.
 * Trả về fallback an toàn nếu được gọi ngoài phạm vi LoadingProvider.
 */
export function useLoading() {
  return useContext(LoadingContext);
}
