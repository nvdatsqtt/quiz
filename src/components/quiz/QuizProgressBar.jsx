import { memo } from "react";

/**
 * Hiển thị tiến độ theo lượt trả lời, không tiết lộ đúng sai trong lúc thi.
 * @param {object} props Gồm số liệu phân đoạn, chế độ học và mô tả tiến độ.
 * @returns {JSX.Element} Thanh tiến độ có mô tả cho trình đọc màn hình.
 */
function QuizProgressBar({ segments, studyMode, title }) {
  const parts = [
    [segments.correctPct, "bg-emerald-600"],
    [segments.wrongPct, "bg-rose-600"],
    [segments.otherPct, studyMode === "exam" ? "bg-indigo-600" : "bg-slate-500"],
  ];
  return (
    <div
      className="absolute inset-x-0 top-0 flex h-2 overflow-hidden rounded-t-2xl bg-slate-100"
      role="progressbar"
      title={title}
      aria-label="Tiến độ làm bài"
      aria-valuetext={title}
      aria-valuenow={segments.answeredCount}
      aria-valuemin={0}
      aria-valuemax={Math.max(1, segments.total)}
    >
      {parts.map(([width, color]) => (
        <div key={color} className={`h-full motion-safe:transition-[width] ${color}`} style={{ width: `${width}%` }} />
      ))}
    </div>
  );
}

export default memo(QuizProgressBar);
