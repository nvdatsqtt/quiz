import { useCallback, useEffect, useMemo, useState } from "react";
import { createCountdown } from "@/lib/quizCountdown";

/**
 * @param {object} handleNextRef Tham chiếu tới hàm chuyển câu của lần hiển thị mới nhất.
 * @returns {object} Số giây còn lại và các thao tác điều khiển đếm ngược.
 */
export function useAutoNext(handleNextRef) {
  const [autoNextCountdown, setCountdown] = useState(null);
  const timer = useMemo(() => createCountdown(
    setCountdown,
    () => handleNextRef.current?.({ fromAutoNext: true })
  ), [handleNextRef]);
  useEffect(() => timer.dispose, [timer]);
  const cancelAutoNext = useCallback(() => timer.cancel(), [timer]);
  return {
    autoNextCountdown, cancelAutoNext, startAutoNext: timer.start,
    pauseAutoNext: timer.pause, resumeAutoNext: timer.resume,
  };
}
