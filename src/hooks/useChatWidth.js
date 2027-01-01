import { useCallback, useEffect, useRef, useState } from "react";
import { clampChatPanelWidth } from "@/lib/aiChatStorage";

/**
 * Khôi phục và điều chỉnh chiều rộng cột trò chuyện khi kéo trên máy tính.
 * @param {string} key Khóa lưu riêng cho từng loại cửa sổ.
 * @param {number} initial Chiều rộng mặc định theo px.
 * @returns {Array} Chiều rộng, hàm chỉnh trực tiếp và hàm bắt đầu kéo.
 */
export function useChatWidth(key, initial) {
  const [width, setWidth] = useState(initial);
  const cleanup = useRef(null);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved >= 340 && Number.isFinite(saved)) setWidth(clampChatPanelWidth(saved, window.innerWidth));
    } catch {
      // Dùng mặc định khi trình duyệt chặn bộ nhớ cục bộ.
    }
    return () => cleanup.current?.();
  }, [key]);

  const begin = useCallback(event => {
    if (window.innerWidth < 1024) return;
    event.preventDefault();
    event.stopPropagation();
    cleanup.current?.();
    const start = event.clientX;
    const style = document.body.style;
    const { cursor, userSelect } = style;
    style.cursor = "col-resize";
    style.userSelect = "none";
    let current = width;
    function move(e) {
      current = clampChatPanelWidth(width + start - e.clientX, window.innerWidth);
      setWidth(current);
    }
    function finish() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      style.cursor = cursor;
      style.userSelect = userSelect;
      cleanup.current = null;
      try { localStorage.setItem(key, String(current)); } catch {}
    }
    cleanup.current = finish;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  }, [width, key]);
  return [width, setWidth, begin];
}
