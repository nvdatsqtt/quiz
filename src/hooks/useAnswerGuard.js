import { useCallback, useEffect, useRef, useState } from "react";
import { canSubmitOptionClick } from "@/lib/quizProgressUtils";

/** Đặt lại khi nhóm đáp án gắn vào trang, giữ lựa chọn tạm tách khỏi dữ liệu chấm bài. */
export function useAnswerGuard() {
  const [pendingClick, setPendingClick] = useState(null);
  const shownAt = useRef(0);
  const markOptionsShown = useCallback(node => {
    if (!node) return;
    shownAt.current = performance.now();
    setPendingClick(null);
  }, []);
  useEffect(() => {
    if (!pendingClick) return;
    const timer = setTimeout(() => setPendingClick(null), Math.max(0, shownAt.current + 3000 - performance.now()));
    return () => clearTimeout(timer);
  }, [pendingClick]);

  function confirmOption(index) {
    const now = performance.now();
    if (canSubmitOptionClick(shownAt.current, pendingClick, index, now)) return true;
    setPendingClick({ index, at: now });
    return false;
  }
  const elapsedSeconds = () => Math.max(0, Math.round((performance.now() - shownAt.current) / 1000));
  return { elapsedSeconds, pendingClick, setPendingClick, markOptionsShown, confirmOption };
}
