'use client';

/**
 * Màn hình loading toàn cục phủ kín viewport trong lúc chờ xử lý bất đồng bộ.
 * Chặn thao tác click lặp xuống nền và hiển thị thông điệp rõ ràng bằng tiếng Việt.
 * Sử dụng spinner thuần Tailwind CSS để không phụ thuộc thêm icon ngoài alias faIcons.
 */
export default function LoadingOverlay({
  visible = false,
  message = "Đang xử lý...",
  description = "Vui lòng đợi trong giây lát...",
}) {
  if (!visible) return null;

  const displayDescription = description || "Vui lòng đợi trong giây lát...";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-live="assertive"
      aria-busy="true"
      aria-label={message || "Đang xử lý"}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 backdrop-blur-sm px-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xl sm:p-7">
        {/* Spinner vòng tròn đôi tạo cảm giác chuyển động mượt khi chờ mạng/DB */}
        <div className="relative mx-auto mb-4 h-14 w-14">
          <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-blue-600 border-r-indigo-500" />
          <div className="absolute inset-2.5 animate-spin rounded-full border-4 border-transparent border-b-sky-400 [animation-direction:reverse] [animation-duration:900ms]" />
        </div>

        <p className="text-base font-black text-slate-900 sm:text-lg">
          {message || "Đang xử lý..."}
        </p>
        <p className="mt-1.5 text-xs font-medium text-slate-500 sm:text-sm">
          {displayDescription}
        </p>
      </div>
    </div>
  );
}
