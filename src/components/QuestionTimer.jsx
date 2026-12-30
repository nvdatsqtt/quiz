"use client";

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Thành phần QuestionTimer đo thời gian suy nghĩ thực tế (Active Thinking Time) cho từng câu hỏi.
 * - Hiển thị dưới dạng bộ đếm tiến (count-up), không giới hạn thời gian.
 * - Hỗ trợ nút Tạm dừng / Tiếp tục thủ công.
 * - Tự động tạm dừng khi ẩn tab (`visibilitychange`), mất focus cửa sổ (`blur`/`focus`)
 *   hoặc khi có cờ `externalPaused` (mở Lý thuyết, AI Gia sư, Lightbox...).
 */

import { useState, useEffect, useCallback } from "react";
import { FaClock, FaPause, FaPlay } from "react-icons/fa";

const QuestionTimer = ({
  onTimeUp,
  setTimePerQuestion,
  isAnswered,
  resetTimer,
  initialSeconds = 0,
  compact = false,
  externalPaused = false,
  allowManualPause = true,
  onPauseStateChange,
}) => {
  // Đặt thời gian bắt đầu theo initialSeconds mỗi khi chuyển câu hỏi
  const [seconds, setSeconds] = useState(initialSeconds);
  const [manualPaused, setManualPaused] = useState(false);
  const [windowInactive, setWindowInactive] = useState(false);

  // Tự động tạm dừng khi chuyển tab, thu nhỏ trình duyệt hoặc mất focus cửa sổ
  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return;

    const syncVisibility = () => {
      const inactive = Boolean(document.hidden || !document.hasFocus());
      setWindowInactive(inactive);
    };
    const handleBlur = () => setWindowInactive(true);
    const handleFocus = () => setWindowInactive(Boolean(document.hidden));

    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const effectivePaused = Boolean(isAnswered || manualPaused || windowInactive || externalPaused);
  const showPausedStyle = Boolean(!isAnswered && (manualPaused || windowInactive || externalPaused));

  // Báo trạng thái tạm dừng ra component cha (đồng bộ cho cả đồng hồ Thi thử nếu cần)
  useEffect(() => {
    if (typeof onPauseStateChange === "function") {
      onPauseStateChange({
        isPaused: Boolean(manualPaused || windowInactive || externalPaused),
        manualPaused,
        windowInactive,
        externalPaused: Boolean(externalPaused),
      });
    }
  }, [manualPaused, windowInactive, externalPaused, onPauseStateChange]);

  useEffect(() => {
    // Chỉ tiếp tục đếm khi chưa trả lời và không bị tạm dừng (thủ công, mất focus hoặc mở modal)
    if (!effectivePaused) {
      const timer = setTimeout(() => {
        const nextSeconds = seconds + 1;
        setSeconds(nextSeconds);
        setTimePerQuestion(nextSeconds);
      }, 1000);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, effectivePaused]);

  // Đặt lại bộ đếm và trạng thái tạm dừng thủ công mỗi khi chuyển sang câu hỏi mới
  useEffect(() => {
    setSeconds(initialSeconds);
    setManualPaused(false);
  }, [resetTimer, initialSeconds]);

  const handleTogglePause = useCallback((e) => {
    e.stopPropagation();
    setManualPaused((prev) => !prev);
  }, []);

  const pauseReason = manualPaused
    ? "Đang tạm dừng thủ công (bấm để tiếp tục)"
    : windowInactive
    ? "Tự động tạm dừng vì không focus cửa sổ / chuyển tab"
    : externalPaused
    ? "Tự động tạm dừng khi đang mở hộp thoại hỗ trợ"
    : `Thời gian suy nghĩ câu hiện tại: ${seconds} giây`;

  const timerColorClass = showPausedStyle
    ? "text-amber-800 bg-amber-50 border-amber-300 font-bold"
    : "text-blue-600 bg-blue-50 border-blue-200 font-bold";

  return (
    <div
      className={`flex shrink-0 items-center tabular-nums rounded-full border transition-colors duration-300 ${
        compact ? "h-8 sm:h-9 gap-1 px-2 text-xs" : "h-11 gap-1.5 px-2.5 text-sm"
      } ${timerColorClass}`}
      title={pauseReason}
      data-timer-paused={showPausedStyle ? "true" : "false"}
    >
      <FaClock className={compact ? "text-xs shrink-0" : "text-base shrink-0"} aria-hidden="true" />
      <span aria-label={`${seconds} giây`}>{seconds}s</span>
      {showPausedStyle && compact && (
        <span className="hidden xl:inline text-[10px] font-black uppercase tracking-tight">
          Dừng
        </span>
      )}
      {!isAnswered && allowManualPause && (
        <button
          type="button"
          onClick={handleTogglePause}
          aria-pressed={manualPaused}
          aria-label={manualPaused ? "Tiếp tục tính giờ" : "Tạm dừng tính giờ"}
          title={manualPaused ? "Tiếp tục tính giờ" : "Tạm dừng tính giờ"}
          className={`ml-0.5 flex items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            compact ? "h-5 w-5" : "h-6 w-6"
          } ${
            manualPaused
              ? "bg-amber-500 text-white hover:bg-amber-600"
              : "bg-white/80 text-blue-700 hover:bg-white"
          }`}
        >
          {manualPaused ? (
            <FaPlay className="text-[8px] ml-0.5" aria-hidden="true" />
          ) : (
            <FaPause className="text-[8px]" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};

export default QuestionTimer;
