/**
 * Module thuần JavaScript quản lý cài đặt hệ số thời gian gốc tương đối
 * và thuật toán thích nghi tự động co/giãn ngưỡng đánh giá SM-2 (Dễ – Ổn – Khó).
 */

export const MIN_BASE_SCALE = 0.5;
export const MAX_BASE_SCALE = 2.5;
export const MIN_ADAPTIVE_SCALE = 0.55;
export const MAX_ADAPTIVE_SCALE = 2.2;
export const MIN_EFFECTIVE_SCALE = 0.4;
export const MAX_EFFECTIVE_SCALE = 3.5;
export const MAX_RECENT_OVERRIDES = 20;

export const SM2_TIMING_PRESETS = [
  { value: 0.7, label: "Nhanh" },
  { value: 1.0, label: "Chuẩn" },
  { value: 1.3, label: "Thoải mái" },
  { value: 1.6, label: "Chậm" },
  { value: 2.0, label: "Rất chậm" },
];

export const DEFAULT_SM2_TIMING_CONFIG = {
  baseScale: 1.0,
  adaptiveEnabled: true,
  adaptiveEasyScale: 1.0,
  adaptiveMediumScale: 1.0,
  recentOverrides: [],
  totalCalibrations: 0,
  lastAdjustment: null,
};

/**
 * Giới hạn một giá trị số trong khoảng `[min, max]`.
 * @param {number} val Giá trị cần kẹp.
 * @param {number} min Biên dưới.
 * @param {number} max Biên trên.
 * @returns {number}
 */
function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Làm tròn số thực tới 2 chữ số thập phân.
 * @param {number} val Giá trị đầu vào.
 * @returns {number}
 */
function round2(val) {
  return Math.round(val * 100) / 100;
}

/**
 * Làm tròn số thực tới 3 chữ số thập phân.
 * @param {number} val Giá trị đầu vào.
 * @returns {number}
 */
function round3(val) {
  return Math.round(val * 1000) / 1000;
}

/**
 * Chuẩn hóa đối tượng cấu hình thời gian SM-2 và kẹp biên an toàn.
 * @param {Object|null} raw Cấu hình thô từ state hoặc bộ nhớ cục bộ.
 * @returns {Object} Cấu hình hợp lệ theo chuẩn `DEFAULT_SM2_TIMING_CONFIG`.
 */
export function normalizeSm2TimingConfig(raw = null) {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_SM2_TIMING_CONFIG,
      recentOverrides: [],
    };
  }

  const rawBase = Number(raw.baseScale);
  const rawEasy = Number(raw.adaptiveEasyScale);
  const rawMedium = Number(raw.adaptiveMediumScale);
  const rawTotal = Number(raw.totalCalibrations);

  const recentOverrides = Array.isArray(raw.recentOverrides)
    ? raw.recentOverrides
        .filter((item) => item && typeof item === "object" && (item.dir === 1 || item.dir === -1))
        .slice(-MAX_RECENT_OVERRIDES)
    : [];

  const lastAdjustment =
    raw.lastAdjustment && typeof raw.lastAdjustment === "object"
      ? {
          direction: raw.lastAdjustment.direction === "shrink" ? "shrink" : "expand",
          adaptiveEasyScale: clamp(
            Number.isFinite(Number(raw.lastAdjustment.adaptiveEasyScale))
              ? round3(Number(raw.lastAdjustment.adaptiveEasyScale))
              : 1.0,
            MIN_ADAPTIVE_SCALE,
            MAX_ADAPTIVE_SCALE
          ),
          adaptiveMediumScale: clamp(
            Number.isFinite(Number(raw.lastAdjustment.adaptiveMediumScale))
              ? round3(Number(raw.lastAdjustment.adaptiveMediumScale))
              : 1.0,
            MIN_ADAPTIVE_SCALE,
            MAX_ADAPTIVE_SCALE
          ),
          summary: String(raw.lastAdjustment.summary || ""),
          at: String(raw.lastAdjustment.at || ""),
        }
      : null;

  return {
    baseScale: clamp(Number.isFinite(rawBase) ? round2(rawBase) : 1.0, MIN_BASE_SCALE, MAX_BASE_SCALE),
    adaptiveEnabled: raw.adaptiveEnabled !== false,
    adaptiveEasyScale: clamp(
      Number.isFinite(rawEasy) ? round3(rawEasy) : 1.0,
      MIN_ADAPTIVE_SCALE,
      MAX_ADAPTIVE_SCALE
    ),
    adaptiveMediumScale: clamp(
      Number.isFinite(rawMedium) ? round3(rawMedium) : 1.0,
      MIN_ADAPTIVE_SCALE,
      MAX_ADAPTIVE_SCALE
    ),
    recentOverrides,
    totalCalibrations: Number.isFinite(rawTotal) && rawTotal >= 0 ? Math.floor(rawTotal) : 0,
    lastAdjustment,
  };
}

/**
 * Tính hệ số nhân thời gian thực tế cho ngưỡng Dễ (`fastMax`) và Ổn/Khó (`mediumMax`).
 * Khi `config` rỗng hoặc không bật thích nghi, trả về đúng hệ số mặc định tương ứng.
 * @param {Object|null} rawConfig Cấu hình thời gian SM-2.
 * @returns {{easyMultiplier: number, mediumMultiplier: number}}
 */
export function getEffectiveTimingMultipliers(rawConfig = null) {
  if (!rawConfig || typeof rawConfig !== "object") {
    return { easyMultiplier: 1, mediumMultiplier: 1 };
  }

  const config = normalizeSm2TimingConfig(rawConfig);
  if (!config.adaptiveEnabled) {
    const safeBase = clamp(round2(config.baseScale), MIN_EFFECTIVE_SCALE, MAX_EFFECTIVE_SCALE);
    return { easyMultiplier: safeBase, mediumMultiplier: safeBase };
  }

  const easyMultiplier = clamp(
    round2(config.baseScale * config.adaptiveEasyScale),
    MIN_EFFECTIVE_SCALE,
    MAX_EFFECTIVE_SCALE
  );
  const mediumMultiplier = clamp(
    round2(config.baseScale * config.adaptiveMediumScale),
    MIN_EFFECTIVE_SCALE,
    MAX_EFFECTIVE_SCALE
  );
  return { easyMultiplier, mediumMultiplier };
}

/**
 * Cập nhật hệ số thích nghi khi người dùng tự đánh giá lại mức SM-2 khác với gợi ý hệ thống.
 * Áp dụng cơ chế chống dao động (hysteresis) dựa trên xu hướng 5 lượt gần nhất và kẹp biên an toàn.
 * @param {Object|null} rawConfig Cấu hình hiện tại.
 * @param {Object} feedback `{ autoQuality, manualQuality, thinkingSeconds, thresholds, hasNonTimeSignal, now }`.
 * @returns {{config: Object, adjusted: boolean, direction: "expand"|"shrink"|null, summary: string}}
 */
export function applyAdaptiveSm2Feedback(rawConfig, feedback = {}) {
  const config = normalizeSm2TimingConfig(rawConfig);
  const {
    autoQuality,
    manualQuality,
    thinkingSeconds = 0,
    thresholds = null,
    hasNonTimeSignal = false,
    now = new Date(),
  } = feedback || {};

  if (!config.adaptiveEnabled) {
    return { config, adjusted: false, direction: null, summary: "" };
  }

  const qAuto = Number(autoQuality);
  const qManual = Number(manualQuality);
  if (
    !Number.isFinite(qAuto) ||
    !Number.isFinite(qManual) ||
    qAuto === qManual ||
    qAuto < 3 ||
    qManual < 3
  ) {
    // Chỉ hiệu chỉnh ngưỡng thời gian Dễ/Ổn/Khó với các câu trả lời đúng/nhớ
    return { config, adjusted: false, direction: null, summary: "" };
  }

  const dir = qManual > qAuto ? 1 : -1;
  const safeSeconds = Math.max(0, Number(thinkingSeconds) || 0);
  const atIso = now instanceof Date ? now.toISOString() : new Date(now).toISOString();

  const nextRecent = [
    ...config.recentOverrides,
    {
      dir,
      autoQuality: qAuto,
      manualQuality: qManual,
      thinkingSeconds: Math.round(safeSeconds),
      at: atIso,
    },
  ].slice(-MAX_RECENT_OVERRIDES);

  // Chống dao động: tính số lượt cùng chiều trong 5 lần chỉnh tay gần nhất
  const recentWindow = nextRecent.slice(-5);
  const sameDirCount = recentWindow.filter((item) => item.dir === dir).length;
  let step = sameDirCount >= 3 ? 0.09 : sameDirCount === 2 ? 0.06 : 0.03;

  // Khi xu hướng đã lặp lại (>= 2 lần), cộng biên nhỏ theo độ lệch thời gian thực so với ngưỡng Dễ
  const fastMax = Number(thresholds?.fastMax);
  if (sameDirCount >= 2 && Number.isFinite(fastMax) && fastMax > 0 && safeSeconds > 0) {
    if (dir === 1 && qManual === 5 && safeSeconds > fastMax) {
      step += Math.min(0.04, (safeSeconds / fastMax - 1) * 0.05);
    } else if (dir === -1 && qAuto === 5 && safeSeconds < fastMax) {
      step += Math.min(0.04, (1 - safeSeconds / fastMax) * 0.05);
    }
  }

  // Nhảy 2 bậc (Khó ↔ Dễ) điều chỉnh mạnh hơn; có tín hiệu ngoài thời gian thì giảm trọng số
  if (Math.abs(qManual - qAuto) >= 2) {
    step *= 1.25;
  }
  if (hasNonTimeSignal) {
    step *= 0.45;
  }

  let easyDelta = 0;
  let mediumDelta = 0;
  if (qManual === 5 || qAuto === 5) {
    easyDelta = step;
    mediumDelta = Math.abs(qManual - qAuto) >= 2 ? step * 0.5 : step * 0.25;
  } else {
    mediumDelta = step;
    easyDelta = step * 0.35;
  }

  const nextEasy = clamp(
    round3(config.adaptiveEasyScale * (1 + dir * easyDelta)),
    MIN_ADAPTIVE_SCALE,
    MAX_ADAPTIVE_SCALE
  );
  const nextMedium = clamp(
    round3(config.adaptiveMediumScale * (1 + dir * mediumDelta)),
    MIN_ADAPTIVE_SCALE,
    MAX_ADAPTIVE_SCALE
  );

  if (nextEasy === config.adaptiveEasyScale && nextMedium === config.adaptiveMediumScale) {
    return {
      config: {
        ...config,
        recentOverrides: nextRecent,
      },
      adjusted: false,
      direction: null,
      summary: "",
    };
  }

  const direction = dir > 0 ? "expand" : "shrink";
  const involvesEasy = qManual === 5 || qAuto === 5;
  const summary = involvesEasy
    ? dir > 0
      ? `Tự giãn ngưỡng Dễ lên ${round2(nextEasy)}×`
      : `Tự co ngưỡng Dễ xuống ${round2(nextEasy)}×`
    : dir > 0
    ? `Tự giãn ngưỡng Ổn/Khó lên ${round2(nextMedium)}×`
    : `Tự co ngưỡng Ổn/Khó xuống ${round2(nextMedium)}×`;

  const nextConfig = {
    ...config,
    adaptiveEasyScale: nextEasy,
    adaptiveMediumScale: nextMedium,
    recentOverrides: nextRecent,
    totalCalibrations: config.totalCalibrations + 1,
    lastAdjustment: {
      direction,
      adaptiveEasyScale: nextEasy,
      adaptiveMediumScale: nextMedium,
      summary,
      at: atIso,
    },
  };

  return {
    config: nextConfig,
    adjusted: true,
    direction,
    summary,
  };
}

/**
 * Đặt lại riêng dữ liệu thích nghi về `1.0×`, giữ nguyên `baseScale` và trạng thái bật/tắt.
 * @param {Object|null} rawConfig Cấu hình hiện tại.
 * @returns {Object}
 */
export function resetAdaptiveCalibration(rawConfig = null) {
  const config = normalizeSm2TimingConfig(rawConfig);
  return {
    ...config,
    adaptiveEasyScale: 1.0,
    adaptiveMediumScale: 1.0,
    recentOverrides: [],
    totalCalibrations: 0,
    lastAdjustment: null,
  };
}

/**
 * Tạo khóa `localStorage` phân tách theo tài khoản người dùng.
 * @param {string} username Tên đăng nhập.
 * @returns {string}
 */
export function sm2TimingStorageKey(username = "") {
  const safeUser = String(username || "guest").trim().toLowerCase() || "guest";
  return `quiz_sm2_timing_v1:${safeUser}`;
}

/**
 * Đọc cấu hình thời gian SM-2 từ `localStorage` (an toàn trên SSR).
 * @param {string} username Tên đăng nhập.
 * @returns {Object}
 */
export function loadSm2TimingConfig(username = "") {
  if (typeof window === "undefined" || !window.localStorage) {
    return normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);
  }
  try {
    const raw = window.localStorage.getItem(sm2TimingStorageKey(username));
    if (!raw) return normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);
    return normalizeSm2TimingConfig(JSON.parse(raw));
  } catch {
    return normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);
  }
}

/**
 * Lưu cấu hình thời gian SM-2 vào `localStorage` (an toàn trên SSR).
 * @param {string} username Tên đăng nhập.
 * @param {Object} config Cấu hình cần lưu.
 * @returns {Object} Cấu hình đã chuẩn hóa sau khi lưu.
 */
export function saveSm2TimingConfig(username = "", config = null) {
  const normalized = normalizeSm2TimingConfig(config);
  if (typeof window === "undefined" || !window.localStorage) {
    return normalized;
  }
  try {
    window.localStorage.setItem(sm2TimingStorageKey(username), JSON.stringify(normalized));
  } catch {
    // Bỏ qua lỗi đầy bộ nhớ hoặc chế độ ẩn danh chặn localStorage
  }
  return normalized;
}
