import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  DEFAULT_SM2_TIMING_CONFIG,
  getEffectiveTimingMultipliers,
  loadSm2TimingConfig,
  normalizeSm2TimingConfig,
  resetAdaptiveCalibration,
  saveSm2TimingConfig,
} from "@/lib/sm2AdaptiveTiming";
import {
  DEFAULT_QUIZ_UI_PREFS,
  loadQuizUiPrefs,
  saveQuizUiPrefs,
} from "@/lib/quizUiPrefs";

/** Đọc thiết lập theo tài khoản và trả về thao tác chỉnh giao diện, thời gian SM-2 và phím tắt. */
export function useQuizPreferences(user) {
  const [autoNextEnabled, setAutoNextEnabled] = useState(DEFAULT_QUIZ_UI_PREFS.autoNextEnabled); // Bật/tắt tự chuyển câu sau 3s (mặc định tắt, lưu theo tài khoản)
  const [shortcutHintVisible, setShortcutHintVisible] = useState(DEFAULT_QUIZ_UI_PREFS.shortcutHintVisible); // Hiện/ẩn dải hướng dẫn phím tắt ở chân trang Quiz (lưu theo tài khoản)
  const [topicPracticeSizePref, setTopicPracticeSizePref] = useState(
    DEFAULT_QUIZ_UI_PREFS.topicPracticeSizePref
  ); // Số câu mặc định khi luyện chuyên đề: smart | 15 | 20 | 30 | all
  const [sm2TimingConfig, setSm2TimingConfig] = useState(DEFAULT_SM2_TIMING_CONFIG);
  const sm2TimingConfigRef = useRef(DEFAULT_SM2_TIMING_CONFIG);
  sm2TimingConfigRef.current = sm2TimingConfig;
  // Nạp cấu hình thời gian đánh giá SM-2 theo tài khoản người dùng
  useEffect(() => {
    const loaded = loadSm2TimingConfig(user?.username || "");
    sm2TimingConfigRef.current = loaded;
    setSm2TimingConfig(loaded);
  }, [user?.username]);

  const updateSm2TimingConfig = useCallback(
    (nextRaw) => {
      const prev = sm2TimingConfigRef.current;
      const candidate = typeof nextRaw === "function" ? nextRaw(prev) : nextRaw;
      const normalized = saveSm2TimingConfig(user?.username || "", candidate);
      sm2TimingConfigRef.current = normalized;
      setSm2TimingConfig(normalized);
      return normalized;
    },
    [user?.username]
  );

  const handleResetAdaptiveTiming = useCallback(() => {
    updateSm2TimingConfig((prev) => resetAdaptiveCalibration(prev));
  }, [updateSm2TimingConfig]);

  const handleResetAllTiming = useCallback(() => {
    updateSm2TimingConfig(normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG));
  }, [updateSm2TimingConfig]);

  const handleSm2ConfigChange = useCallback(
    (nextConfig) => {
      updateSm2TimingConfig(nextConfig);
    },
    [updateSm2TimingConfig]
  );

  const effectiveSm2Multipliers = useMemo(
    () => getEffectiveTimingMultipliers(sm2TimingConfig),
    [sm2TimingConfig]
  );
  const [shortcutHelpOpen, setShortcutHelpOpen] = useState(false); // Popover hướng dẫn phím tắt PC
  const shortcutHelpRef = useRef(null);

  // Nạp cài đặt giao diện làm bài (tự chuyển câu, hiện dải phím tắt, số câu luyện chuyên đề) riêng cho từng tài khoản
  useEffect(() => {
    const prefs = loadQuizUiPrefs(user?.username || "");
    setAutoNextEnabled(prefs.autoNextEnabled);
    setShortcutHintVisible(prefs.shortcutHintVisible);
    setTopicPracticeSizePref(prefs.topicPracticeSizePref || "smart");
  }, [user?.username]);

  const handleToggleAutoNext = useCallback(() => {
    setAutoNextEnabled((prev) => {
      const next = !prev;
      saveQuizUiPrefs(user?.username || "", {
        autoNextEnabled: next,
        shortcutHintVisible,
        topicPracticeSizePref,
      });
      return next;
    });
  }, [user?.username, shortcutHintVisible, topicPracticeSizePref]);

  const handleSetShortcutHintVisible = useCallback(
    (nextVisible) => {
      const safeVisible = Boolean(nextVisible);
      setShortcutHintVisible(safeVisible);
      if (safeVisible) setShortcutHelpOpen(false);
      saveQuizUiPrefs(user?.username || "", {
        autoNextEnabled,
        shortcutHintVisible: safeVisible,
        topicPracticeSizePref,
      });
    },
    [user?.username, autoNextEnabled, topicPracticeSizePref]
  );

  const handleChangeTopicPracticeSizePref = useCallback(
    (nextPref) => {
      setTopicPracticeSizePref(nextPref);
      saveQuizUiPrefs(user?.username || "", {
        autoNextEnabled,
        shortcutHintVisible,
        topicPracticeSizePref: nextPref,
      });
    },
    [user?.username, autoNextEnabled, shortcutHintVisible]
  );
  // Đóng popover hướng dẫn phím tắt khi click ra ngoài hoặc nhấn phím Escape
  useEffect(() => {
    if (!shortcutHelpOpen) return;
    const handleClickOutside = (e) => {
      if (shortcutHelpRef.current && !shortcutHelpRef.current.contains(e.target)) {
        setShortcutHelpOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setShortcutHelpOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [shortcutHelpOpen]);
  return {
    autoNextEnabled, setAutoNextEnabled, shortcutHintVisible, topicPracticeSizePref,
    handleToggleAutoNext, handleSetShortcutHintVisible, handleChangeTopicPracticeSizePref,
    shortcutHelpOpen, setShortcutHelpOpen, shortcutHelpRef, sm2TimingConfig, sm2TimingConfigRef,
    updateSm2TimingConfig, handleResetAdaptiveTiming, handleResetAllTiming,
    handleSm2ConfigChange, effectiveSm2Multipliers
  };
}
