"use client";

import { useMemo } from "react";
import { FaClock, FaRedoAlt, FaSlidersH, FaTimes, FaUndo } from "react-icons/fa";
import { computeDynamicTimeThresholds } from "@/lib/spacedRepetition";
import {
  DEFAULT_SM2_TIMING_CONFIG,
  getEffectiveTimingMultipliers,
  MAX_BASE_SCALE,
  MIN_BASE_SCALE,
  normalizeSm2TimingConfig,
  SM2_TIMING_PRESETS,
} from "@/lib/sm2AdaptiveTiming";

// Danh sách câu hỏi mẫu đại diện để xem trước ngưỡng thời gian động theo từng dạng bài
const SAMPLE_QUESTIONS = [
  {
    key: "theory",
    label: "Lý thuyết (~30 từ)",
    question: {
      q_type: "theory",
      difficulty: "medium",
      question: "Trong mô hình TCP/IP, giao thức nào đảm bảo truyền dữ liệu tin cậy và theo đúng thứ tự giữa hai tiến trình trên hai máy đầu cuối khác nhau?",
      options: ["TCP", "UDP", "IP", "ARP"],
    },
  },
  {
    key: "packet_analysis",
    label: "Phân tích gói tin (~50 từ)",
    question: {
      q_type: "packet_analysis",
      difficulty: "medium",
      question: "Quan sát gói tin TCP thu được trên đường truyền mạng nội bộ có các cờ điều khiển được bật là SYN và ACK, số thứ tự khởi tạo và kích thước cửa sổ được máy chủ gửi về cho máy khách trong quá trình thiết lập kết nối ba bước. Hãy cho biết trạng thái tiếp theo của kết nối là gì?",
      options: [
        "Máy khách gửi lại gói ACK để hoàn tất bắt tay ba bước",
        "Máy chủ đóng kết nối bằng cờ FIN",
        "Máy khách gửi lại gói SYN mới",
        "Đường truyền bị hủy bởi cờ RST",
      ],
    },
  },
  {
    key: "calculation",
    label: "Tính toán (~50 từ)",
    question: {
      q_type: "calculation",
      difficulty: "medium",
      question: "Một liên kết mạng có tốc độ truyền R = 10 Mbps, chiều dài đường truyền d = 1000 km và tốc độ lan truyền tín hiệu s = 2 × 10^8 m/s. Khi gửi một gói tin kích thước L = 1500 byte từ máy gửi đến máy nhận không có hàng đợi, hãy tính tổng độ trễ truyền và trễ lan truyền của gói tin này?",
      options: ["6.2 ms", "5.0 ms", "1.2 ms", "7.5 ms"],
    },
  },
];

/**
 * Cửa sổ cài đặt hệ số thời gian gốc tương đối và cơ chế tự động thích nghi (co/giãn)
 * cho bộ đánh giá mức nhớ SM-2.
 * @param {Object} props `{ isOpen, onClose, config, onChangeConfig, onResetAdaptive, onResetAll }`.
 */
export default function Sm2TimingSettingsModal({
  isOpen,
  onClose,
  config = DEFAULT_SM2_TIMING_CONFIG,
  onChangeConfig,
  onResetAdaptive,
  onResetAll,
}) {
  const safeConfig = useMemo(() => normalizeSm2TimingConfig(config), [config]);
  const multipliers = useMemo(() => getEffectiveTimingMultipliers(safeConfig), [safeConfig]);

  const previewRows = useMemo(
    () =>
      SAMPLE_QUESTIONS.map((sample) => ({
        ...sample,
        thresholds: computeDynamicTimeThresholds(sample.question, safeConfig),
      })),
    [safeConfig]
  );

  if (!isOpen) return null;

  const handleBaseScaleChange = (nextVal) => {
    const parsed = Number(nextVal);
    if (!Number.isFinite(parsed)) return;
    onChangeConfig?.({
      ...safeConfig,
      baseScale: Math.min(MAX_BASE_SCALE, Math.max(MIN_BASE_SCALE, Math.round(parsed * 100) / 100)),
    });
  };

  const handleToggleAdaptive = () => {
    onChangeConfig?.({
      ...safeConfig,
      adaptiveEnabled: !safeConfig.adaptiveEnabled,
    });
  };

  const formatScale = (val) => `${Number(val || 1).toFixed(2).replace(/\.?0+$/, (m) => (m === ".00" ? ".0" : m))}×`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sm2-timing-modal-title"
    >
      <div
        data-floating-tool="true"
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <FaSlidersH aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="sm2-timing-modal-title" className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                Cài đặt thời gian đánh giá SM-2
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                Hệ số gốc tự nhân với độ dài đề, dạng bài và độ khó
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ cài đặt thời gian SM-2"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          {/* Phần 1: Hệ số thời gian gốc tương đối */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sm2-base-scale-slider" className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
                <FaClock className="text-indigo-600" aria-hidden="true" />
                <span>Hệ số thời gian gốc</span>
              </label>
              <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-black text-white tabular-nums">
                {safeConfig.baseScale.toFixed(2)}×
              </span>
            </div>

            <div className="space-y-1.5">
              <input
                id="sm2-base-scale-slider"
                type="range"
                min={MIN_BASE_SCALE}
                max={MAX_BASE_SCALE}
                step={0.1}
                value={safeConfig.baseScale}
                onChange={(e) => handleBaseScaleChange(e.target.value)}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-500 tabular-nums">
                <span>{MIN_BASE_SCALE.toFixed(1)}× (Rất nhanh)</span>
                <span>1.0× (Chuẩn)</span>
                <span>{MAX_BASE_SCALE.toFixed(1)}× (Rất chậm)</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SM2_TIMING_PRESETS.map((preset) => {
                const isActive = Math.abs(safeConfig.baseScale - preset.value) < 0.01;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleBaseScaleChange(preset.value)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition tabular-nums ${
                      isActive
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                        : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
                    }`}
                  >
                    {preset.value.toFixed(1)}× {preset.label}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] leading-relaxed text-slate-600">
              Hệ số này đóng vai trò mốc chuẩn tương đối: khi chọn <strong>1.5×</strong>, mọi ngưỡng thời gian cho câu lý thuyết, phân tích gói tin hay bài tập tính toán đều giãn thêm 50% mà vẫn giữ nguyên tỷ lệ giữa các dạng câu.
            </p>
          </section>

          {/* Phần 2: Thuật toán thích nghi tự động */}
          <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-black text-slate-900">
                  Tự động thích nghi theo thói quen
                </h3>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                  Nếu bạn thường đổi từ <strong>Khó / Ổn → Dễ</strong>, hệ thống tự giãn ngưỡng Dễ lên. Ngược lại, khi thường đổi từ <strong>Dễ → Khó / Ổn</strong>, ngưỡng Dễ sẽ tự co lại.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={safeConfig.adaptiveEnabled}
                onClick={handleToggleAdaptive}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 ${
                  safeConfig.adaptiveEnabled ? "bg-emerald-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    safeConfig.adaptiveEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-emerald-200/80 bg-white px-2.5 py-2 text-center">
                <div className="text-[10px] font-bold uppercase text-slate-500">Thích nghi Dễ</div>
                <div className="text-sm font-black text-emerald-700 tabular-nums">
                  {safeConfig.adaptiveEnabled ? `${safeConfig.adaptiveEasyScale.toFixed(2)}×` : "Tắt"}
                </div>
              </div>
              <div className="rounded-lg border border-blue-200/80 bg-white px-2.5 py-2 text-center">
                <div className="text-[10px] font-bold uppercase text-slate-500">Thích nghi Ổn</div>
                <div className="text-sm font-black text-blue-700 tabular-nums">
                  {safeConfig.adaptiveEnabled ? `${safeConfig.adaptiveMediumScale.toFixed(2)}×` : "Tắt"}
                </div>
              </div>
              <div className="rounded-lg border border-indigo-200/80 bg-white px-2.5 py-2 text-center">
                <div className="text-[10px] font-bold uppercase text-slate-500">Thực tế (Dễ)</div>
                <div className="text-sm font-black text-indigo-700 tabular-nums">
                  {formatScale(multipliers.easyMultiplier)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-slate-600">
                {safeConfig.totalCalibrations > 0
                  ? `Đã tự điều chỉnh ${safeConfig.totalCalibrations} lần`
                  : "Chưa có lần tự điều chỉnh nào"}
                {safeConfig.lastAdjustment?.summary ? ` · ${safeConfig.lastAdjustment.summary}` : ""}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onResetAdaptive?.()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                  <FaUndo className="text-[10px]" aria-hidden="true" />
                  Đặt lại thích nghi
                </button>
                <button
                  type="button"
                  onClick={() => onResetAll?.()}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50 transition"
                >
                  <FaRedoAlt className="text-[10px]" aria-hidden="true" />
                  Về mặc định (1.0×)
                </button>
              </div>
            </div>
          </section>

          {/* Phần 3: Bảng xem trước ngưỡng thực tế */}
          <section className="space-y-2">
            <h3 className="text-xs sm:text-sm font-black text-slate-800">
              Xem trước ngưỡng thời gian hiện tại (độ khó Trung bình)
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-black">Dạng câu hỏi</th>
                    <th className="px-2 py-2 font-black text-emerald-700 text-center">Dễ</th>
                    <th className="px-2 py-2 font-black text-blue-700 text-center">Ổn</th>
                    <th className="px-2 py-2 font-black text-amber-700 text-center">Khó</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white tabular-nums">
                  {previewRows.map((row) => (
                    <tr key={row.key}>
                      <td className="px-3 py-2 font-bold text-slate-800">{row.label}</td>
                      <td className="px-2 py-2 text-center font-black text-emerald-700">
                        ≤ {row.thresholds.fastMax}s
                      </td>
                      <td className="px-2 py-2 text-center font-bold text-blue-700">
                        ≤ {row.thresholds.mediumMax}s
                      </td>
                      <td className="px-2 py-2 text-center font-bold text-amber-700">
                        &gt; {row.thresholds.mediumMax}s
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-4 sm:px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs sm:text-sm font-black text-white shadow-sm transition"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
