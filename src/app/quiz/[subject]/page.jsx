"use client";

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Trang Quiz đã được nâng cấp toàn diện:
 * - Hệ thống đăng nhập tích hợp.
 * - Slider hiện đại chọn số lượng câu hỏi luyện tập.
 * - Sắp xếp câu hỏi xáo trộn ngẫu nhiên (Fisher-Yates Shuffle).
 * - Tự động chuyển câu sau 2 giây khi chọn đáp án đúng.
 * - Bảng Lịch sử học tập (HistorySection) hiển thị kết quả các lượt ôn tập.
 * - Thanh tiến trình số hóa hiện số x/N ở trung tâm phần màu xanh đã làm.
 */

import { useEffect, useState, useRef, useCallback, useMemo, memo } from "react";
import { createPortal } from "react-dom";
import { usePoints } from "@/context/PointsContext";
import { useAuth } from "@/context/AuthContext";
import { useLoading } from "@/context/LoadingContext";
import QuestionTimer from "@/components/QuestionTimer";
import Results from "@/components/Results";
import Login from "@/components/Login";
import HistorySection from "@/components/HistorySection";
import RichContent from "@/components/RichContent";
import QuestionImageGallery from "@/components/QuestionImageGallery";
import AssessmentExportModal from "@/components/AssessmentExportModal";
import TheoryStudyModal from "@/components/TheoryStudyModal";
import AiTutorDrawer from "@/components/AiTutorDrawer";
import QuestionVariantPanel from "@/components/QuestionVariantPanel";
import {
  getSiblingQuestions,
  indexQuestionGroups,
  isVariantQuestion,
} from "@/lib/questionGroupUtils";
import CheatSheetScratchpadDrawer from "@/components/CheatSheetScratchpadDrawer";
import FeynmanCheckBox from "@/components/FeynmanCheckBox";
import Sm2TimingSettingsModal from "@/components/Sm2TimingSettingsModal";
import {
  computeSm2Update,
  evaluateAutoSm2Quality,
  rankDueQuestions,
  SM2_RATING_META,
} from "@/lib/spacedRepetition";
import {
  applyAdaptiveSm2Feedback,
  DEFAULT_SM2_TIMING_CONFIG,
  getEffectiveTimingMultipliers,
  loadSm2TimingConfig,
  normalizeSm2TimingConfig,
  resetAdaptiveCalibration,
  saveSm2TimingConfig,
} from "@/lib/sm2AdaptiveTiming";
import { parseHint, stripHTMLTags } from "@/lib/hintUtils";
import { serializeAttemptQuestions } from "@/lib/historyUtils";
import { clampChatPanelWidth } from "@/lib/aiChatStorage";
import { getCurriculumForSubject } from "@/data/mmt-curriculum";
import {
  buildBalancedExamQuestions,
  buildHierarchicalBreakdown,
  buildStudySessionQuestions,
  computeGuidedLearningPath,
  computeRoadmapProgress,
  computeTopicRepCoverage,
  filterQuestionsByCriteria,
  makeTopicPracticedKey,
  makeTopicReadKey,
  resolveQuickStartCumulativeReview,
  resolveSessionScopeAndNextStep,
  resolveTopicPracticeTargetCount,
} from "@/lib/learningPath";
import {
  applyTheoryOverrides,
  mergeQuickChecksMaps,
  mergeQuizSessionEntries,
  mergeReadTopicsMaps,
  reconcileTheoryProgressFromChecks,
} from "@/lib/theorySync";
import {
  createQuizSessionSnapshot,
  listQuizSessions,
  quizSessionStorageKey,
  removeQuizSession,
  restoreSessionQuestions,
  saveQuizSession,
} from "@/lib/quizSessionStorage";
import { queueQuizStats } from "@/lib/quizOutbox";
import { useAnswerGuard } from "@/hooks/useAnswerGuard";
import { needsReview } from "@/lib/learningMastery";
import { applySkipIfUnanswered, computeProgressSegments } from "@/lib/quizProgressUtils";
import { resolveQuizKeyAction } from "@/lib/quizKeyboardUtils";
import {
  DEFAULT_QUIZ_UI_PREFS,
  loadQuizUiPrefs,
  saveQuizUiPrefs,
} from "@/lib/quizUiPrefs";
import { resolveQuestionTheoryRefs } from "@/lib/theoryAnchorUtils";
import { FaPen, FaCheckCircle, FaTimesCircle, FaUser, FaSlidersH, FaPlay, FaHistory, FaBookOpen, FaFilter, FaLayerGroup, FaClock, FaFlag, FaBolt, FaEye, FaEyeSlash, FaChartBar, FaBookmark, FaRegBookmark, FaRedoAlt, FaForward, FaChevronDown, FaChevronUp, FaChevronLeft, FaChevronRight, FaStopCircle, FaRobot, FaCalendarAlt, FaCalculator, FaBars, FaCompress, FaExpandAlt, FaQuestionCircle, FaTimes, FaLock } from "react-icons/fa";

// Component chỉnh sửa nội dung tối ưu hóa hiệu năng, triệt tiêu hoàn toàn re-render khi bôi đen
// Tác giả: Nguyễn Văn Đạt | Giúp bảo toàn selection và cursor của trình duyệt
const EditableContent = memo(({ id, className, initialHtml }) => {
  return (
    <div
      id={id}
      contentEditable="true"
      suppressContentEditableWarning={true}
      className={className}
      dangerouslySetInnerHTML={{ __html: initialHtml }}
    />
  );
});
EditableContent.displayName = "EditableContent";

const Quiz = ({ params }) => {
  const { subject } = params;
  const { points, setPoints } = usePoints();
  const { user, loading: authLoading } = useAuth();
  const { withLoading } = useLoading();
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const isSubmittingQuizRef = useRef(false);
  // Khóa vĩnh viễn cho cả phiên sau khi đã nộp bài thành công (chỉ reset khi mở/tạo phiên mới)
  const hasSubmittedSessionRef = useRef(false);

  // State cấu hình (Setup Screen)
  const [isConfigured, setIsConfigured] = useState(false);
  const [hubMode, setHubMode] = useState("review"); // "learn" | "review" (tự chọn "learn" nếu môn có giáo trình)
  const [selectedQuestionCount, setSelectedQuestionCount] = useState(10);
  const [rawQuestions, setRawQuestions] = useState([]);
  
  // Các state mới hỗ trợ Thống kê câu hỏi & Bộ lọc + Chế độ ôn tập
  const [questionStatsMap, setQuestionStatsMap] = useState({});
  const [practiceMode, setPracticeMode] = useState("normal"); // "normal" | "unseen" | "wrong" | "deep_dive" | "due_today"
  const [studyMode, setStudyMode] = useState("practice"); // "practice" | "exam" | "flashcard"
  const [autoNextEnabled, setAutoNextEnabled] = useState(DEFAULT_QUIZ_UI_PREFS.autoNextEnabled); // Bật/tắt tự chuyển câu sau 3s (mặc định tắt, lưu theo tài khoản)
  const [shortcutHintVisible, setShortcutHintVisible] = useState(DEFAULT_QUIZ_UI_PREFS.shortcutHintVisible); // Hiện/ẩn dải hướng dẫn phím tắt ở chân trang Quiz (lưu theo tài khoản)
  const [topicPracticeSizePref, setTopicPracticeSizePref] = useState(
    DEFAULT_QUIZ_UI_PREFS.topicPracticeSizePref
  ); // Số câu mặc định khi luyện chuyên đề: smart | 15 | 20 | 30 | all
  const [selectedChapters, setSelectedChapters] = useState([]); // Rỗng = tất cả chương
  const [selectedTopics, setSelectedTopics] = useState([]); // Rỗng = tất cả chuyên đề con
  // Ghi nhận ngữ cảnh Chương/Chuyên đề của phiên đang chạy hoặc vừa kết thúc để hiển thị rõ ở Results
  const [activeSessionMeta, setActiveSessionMeta] = useState({
    selectedChapters: [],
    selectedTopics: [],
    studyMode: "practice",
    practiceMode: "normal",
    isGuidedSession: false,
  });
  const [sourceFilter, setSourceFilter] = useState("all"); // "all" | "core" | "tier1" | "tier1_2" | "tier4"
  const [practiceStage, setPracticeStage] = useState("auto"); // "auto" | "representative" | "variant" | "all"
  const [qTypeFilter, setQTypeFilter] = useState("all"); // "all" | "theory" | "calculation" | "packet_analysis" | "scenario_cli"
  const [difficultyFilter, setDifficultyFilter] = useState("all"); // "all" | "easy" | "medium" | "hard"
  const [orderMode, setOrderMode] = useState("progressive"); // "progressive" | "random"
  const [cumulativeReview, setCumulativeReview] = useState(true); // Pha 20% câu ôn kế thừa khi học từ Chặng 2 trở đi
  const [readTopicsMap, setReadTopicsMap] = useState({}); // Đánh dấu các chuyên đề đã đọc Lý thuyết Bước 1
  const [quickChecksMap, setQuickChecksMap] = useState({}); // Lựa chọn câu hỏi kiểm tra nhanh đồng bộ đa thiết bị
  const [theoryOverrides, setTheoryOverrides] = useState([]); // Bản chỉnh sửa Lý thuyết lâu dài từ Turso DB
  const [theoryModalState, setTheoryModalState] = useState({ open: false, chapter: "", topic: "", anchor: "", guidedMode: false });
  const [theoryQuickOpen, setTheoryQuickOpen] = useState(false);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState(false);
  const [aiDrawerWidth, setAiDrawerWidth] = useState(420);
  const [variantPanelOpen, setVariantPanelOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [aiGeneratingHint, setAiGeneratingHint] = useState(false);
  const [aiHintError, setAiHintError] = useState("");
  const sessionSyncTimerRef = useRef(null);

  // Khôi phục độ rộng khung chat AI đã kéo trước đó trên màn hình lớn
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = Number(window.localStorage.getItem("quiz_ai_drawer_width_v1"));
      if (Number.isFinite(saved) && saved >= 340) {
        setAiDrawerWidth(clampChatPanelWidth(saved, window.innerWidth));
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, []);

  const handleStartAiDrawerResize = useCallback(
    (e) => {
      if (typeof window === "undefined" || window.innerWidth < 1024) return;
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startWidth = aiDrawerWidth;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      let latestWidth = startWidth;
      const onPointerMove = (moveEvent) => {
        const delta = startX - moveEvent.clientX;
        latestWidth = clampChatPanelWidth(startWidth + delta, window.innerWidth);
        setAiDrawerWidth(latestWidth);
      };
      const onPointerUp = () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        try {
          window.localStorage.setItem("quiz_ai_drawer_width_v1", String(latestWidth));
        } catch {
          // Bỏ qua lỗi lưu trữ
        }
      };

      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    },
    [aiDrawerWidth]
  );
  const readTopicsRef = useRef({});
  const quickChecksRef = useRef({});
  const theorySyncTimerRef = useRef(null);
  const [statsLoading, setStatsLoading] = useState(false); // Trạng thái tải thống kê từ database
  const [flaggedQuestions, setFlaggedQuestions] = useState({}); // Đánh dấu câu nghi ngờ khi thi thử
  const [examTimeLeft, setExamTimeLeft] = useState(0); // Số giây còn lại của phiên thi thử
  const [examTotalDuration, setExamTotalDuration] = useState(0); // Tổng thời lượng ban đầu của phiên thi thử
  const [flashcardRevealed, setFlashcardRevealed] = useState(false); // Lật thẻ ở chế độ Flashcard
  const [flashcardRatedQuality, setFlashcardRatedQuality] = useState(null); // Lưu mức SM-2 vừa chọn để highlight trong 1.2s chờ chuyển thẻ
  const [showAssessmentModal, setShowAssessmentModal] = useState(false); // Modal xuất báo cáo đánh giá cho AI Tutor
  const [deepDiveMap, setDeepDiveMap] = useState({}); // Danh sách ID câu hỏi được gắn nhãn "Cần tìm hiểu thêm"
  const [metadataExpanded, setMetadataExpanded] = useState(false);
  const [roadmapExpanded, setRoadmapExpanded] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [examMapExpanded, setExamMapExpanded] = useState(false);

  // State làm bài trắc nghiệm
  const [questions, setQuestions] = useState([]);
  const [editingQuestion, setEditingQuestion] = useState(null); // Quản lý Inline-edit
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(null);
  const { pendingClick, setPendingClick, markOptionsShown, confirmOption } = useAnswerGuard();
  const [isAnswered, setIsAnswered] = useState(false);
  
  // State quản lý Gợi ý (Hint)
  const [showHint, setShowHint] = useState(false);
  const [showHintForm, setShowHintForm] = useState(false);
  const [hintInput, setHintInput] = useState("");
  const [isSubmittingHint, setIsSubmittingHint] = useState(false);

  // --- HỆ THỐNG STATE HINT & HIGHLIGHT V3 (TOÀN DIỆN MỚI) ---
  const [isEditingHint, setIsEditingHint] = useState(false); // Trạng thái đang chỉnh sửa gợi ý/highlight v3
  const [hintInputs, setHintInputs] = useState(["", "", "", ""]); // Quản lý 4 ô nhập giải thích tương ứng với 4 đáp án
  const [selectedOptionForEdit, setSelectedOptionForEdit] = useState(null); // Giữ lại tương thích hoặc phục vụ các logic phụ nếu cần
  const [toolbarState, setToolbarState] = useState({
    show: false,
    top: 0,
    left: 0,
    targetType: "", // "question" hoặc "option"
    optionIndex: -1
  });

  const [showResults, setShowResults] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [unattemptedQuestions, setUnattemptedQuestions] = useState(0);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [timePerQuestion, setTimePerQuestion] = useState(0);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [questionSm2Map, setQuestionSm2Map] = useState({}); // { [qIdx]: { quality, label, shortLabel, tone, reason, isManualOverride, syncedQuality, autoQuality, thresholds, adaptiveNote } }
  const [sm2TimingConfig, setSm2TimingConfig] = useState(DEFAULT_SM2_TIMING_CONFIG);
  const [showSm2TimingModal, setShowSm2TimingModal] = useState(false);
  // attempt_ui-ux: chỉ phát khi chọn đáp án mới, tránh phát lại khi xem câu cũ.
  const [sm2Burst, setSm2Burst] = useState(null);
  const sm2TimingConfigRef = useRef(DEFAULT_SM2_TIMING_CONFIG);
  sm2TimingConfigRef.current = sm2TimingConfig;
  const calibratedQuestionsRef = useRef(new Set());
  const [unlockedNextTopicInSession, setUnlockedNextTopicInSession] = useState(false);
  const [autoNextCountdown, setAutoNextCountdown] = useState(null);
  const questionSignalsRef = useRef({});
  const questionSm2MapRef = useRef({});
  questionSm2MapRef.current = questionSm2Map;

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

  // Lưu trữ trạng thái từng câu hỏi để hỗ trợ Quay lại (Back)
  const [quizProgress, setQuizProgress] = useState({});
  const [savedSessions, setSavedSessions] = useState([]);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const [focusMode, setFocusMode] = useState(true); // Tự động ẩn Header/Footer khi đang tập trung làm bài
  const [expandedOptionHints, setExpandedOptionHints] = useState({}); // Trạng thái mở rộng giải thích từng đáp án
  const [shortcutHelpOpen, setShortcutHelpOpen] = useState(false); // Popover hướng dẫn phím tắt PC
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false); // Menu công cụ phụ trên Mobile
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
  const sessionHydratedRef = useRef(false);
  const activeSessionKeyRef = useRef("");
  const activeSessionIdRef = useRef("");
  const sessionHistoryIdRef = useRef("");
  const syncedAnswersRef = useRef(new Set());

  // Ref quản lý timer tự nhảy câu hỏi
  useEffect(() => {
    setMetadataExpanded(false);
    setExpandedOptionHints({});
    setMobileToolsOpen(false);
    setTheoryQuickOpen(false);
    setFocusedOptionIndex(null);
    setFlashcardRatedQuality(null);
    setSm2Burst(null);
  }, [currentQuestionIndex]);

  // Đồng bộ chế độ tập trung (auto-hide Header & Footer trang web) qua thuộc tính trên body
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isConfigured && !showResults && focusMode) {
      document.body.dataset.quizFocus = "true";
    } else {
      delete document.body.dataset.quizFocus;
    }
    return () => {
      delete document.body.dataset.quizFocus;
    };
  }, [isConfigured, showResults, focusMode]);

  // Tự động ẩn thông báo toast khôi phục tiến trình sau 4 giây
  useEffect(() => {
    if (!restoredNotice) return;
    const timer = setTimeout(() => {
      setRestoredNotice(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, [restoredNotice]);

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
  const autoNextTimerRef = useRef(null);
  const handleNextRef = useRef(null);
  const handleFlashcardRateRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // Helper xử lý highlight và phân tách hint đã được đưa về src/lib/hintUtils.js để dùng chung.

  // Áp dụng bôi đen Highlight tạm thời trên các thẻ contentEditable của V3
  const applyHighlight = useCallback((styleType) => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    
    let wrapper = document.createElement("span");
    if (styleType === "strong") {
      wrapper = document.createElement("strong");
    } else if (styleType === "red") {
      wrapper.className = "text-red-500 font-bold";
      wrapper.style.color = "#ef4444";
      wrapper.style.fontWeight = "bold";
    } else if (styleType === "u") {
      wrapper = document.createElement("u");
    } else if (styleType === "s") {
      wrapper = document.createElement("s");
    } else if (styleType === "clear") {
      // Xóa định dạng bằng cách tách lấy text node thuần túy
      const div = document.createElement("div");
      div.appendChild(range.extractContents());
      const textContent = div.innerText || div.textContent;
      const textNode = document.createTextNode(textContent);
      range.insertNode(textNode);
      selection.removeAllRanges();
      setToolbarState(prev => ({ ...prev, show: false }));
      return;
    }

    try {
      range.surroundContents(wrapper);
    } catch (e) {
      // Trường hợp bôi đen mixed nodes phức tạp (ví dụ bôi đen trúng thẻ có sẵn)
      const div = document.createElement("div");
      div.appendChild(range.extractContents());
      if (styleType === "strong") {
        wrapper.innerHTML = `<strong>${div.innerHTML}</strong>`;
      } else if (styleType === "red") {
        wrapper.innerHTML = `<span class="text-red-500 font-bold" style="color:#ef4444; font-weight:bold">${div.innerHTML}</span>`;
      } else if (styleType === "u") {
        wrapper.innerHTML = `<u>${div.innerHTML}</u>`;
      } else if (styleType === "s") {
        wrapper.innerHTML = `<s>${div.innerHTML}</s>`;
      }
      range.insertNode(wrapper);
    }

    selection.removeAllRanges();
    setToolbarState(prev => ({ ...prev, show: false }));
  }, []);

  const clearHighlight = () => {
    applyHighlight("clear");
  };

  useEffect(() => {
    setShowHint(false);
    setShowHintForm(false);
    setHintInput("");
    setIsEditingHint(false); // Reset chế độ sửa gợi ý khi đổi câu hỏi
    setSelectedOptionForEdit(null);
    setToolbarState({ show: false, top: 0, left: 0, targetType: "", optionIndex: -1 });
  }, [currentQuestionIndex]);

  // Lắng nghe sự kiện kết thúc bôi đen (mouseup/keyup) trong chế độ Chỉnh sửa Gợi ý & Highlight V3
  // Giúp tối ưu hóa hiệu năng, triệt tiêu hoàn toàn re-render liên tục gây mất selection và nhảy con trỏ chuột
  useEffect(() => {
    if (!isConfigured || showResults || !isEditingHint) {
      setToolbarState(prev => prev.show ? { ...prev, show: false } : prev);
      return;
    }

    const handleSelectionCheck = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setToolbarState(prev => prev.show ? { ...prev, show: false } : prev);
        return;
      }

      const range = selection.getRangeAt(0);
      const questionEl = document.getElementById("question-text-content-edit");
      let validContainer = null;
      let targetType = "";
      let optionIndex = -1;

      if (questionEl && questionEl.contains(range.commonAncestorContainer)) {
        validContainer = questionEl;
        targetType = "question";
      } else {
        const optionsCount = questions[currentQuestionIndex]?.options?.length || 0;
        for (let i = 0; i < optionsCount; i++) {
          const optEl = document.getElementById(`option-text-edit-${i}`);
          if (optEl && optEl.contains(range.commonAncestorContainer)) {
            validContainer = optEl;
            targetType = "option";
            optionIndex = i;
            break;
          }
        }
      }

      if (!validContainer) {
        setToolbarState(prev => prev.show ? { ...prev, show: false } : prev);
        return;
      }

      const rect = range.getBoundingClientRect();
      // Sử dụng Fixed Position (tọa độ Viewport) để tối ưu Mobile
      setToolbarState({
        show: true,
        top: Math.max(10, rect.top - 50), // Tránh bị tràn lên trên cùng
        left: rect.left + (rect.width / 2),
        targetType: targetType,
        optionIndex: optionIndex
      });
    };

    // Lắng nghe khi người dùng nhả chuột hoặc thả phím để kết thúc quá trình bôi đen
    document.addEventListener("mouseup", handleSelectionCheck);
    document.addEventListener("keyup", handleSelectionCheck);
    return () => {
      document.removeEventListener("mouseup", handleSelectionCheck);
      document.removeEventListener("keyup", handleSelectionCheck);
    };
  }, [isConfigured, showResults, isEditingHint, currentQuestionIndex, questions]);

  // 1. Hàm tải thống kê câu hỏi từ API Turso Database (bảo mật Server-side)
  const fetchQuestionStats = useCallback(async () => {
    if (!user || !subject) return;
    setStatsLoading(true);
    try {
      const decodedSubject = decodeURIComponent(subject || "");
      const res = await fetch(
        `/api/question-stats?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubject)}`
      );
      if (res.ok) {
        const data = await res.json();
        // Chuyển danh sách dữ liệu từ DB thành Map Object để tra cứu cực nhanh O(1)
        const statsMap = {};
        data.forEach((item) => {
          const statPayload = {
            ...item,
            appears_count: item.countMeet ?? item.appears_count ?? 0,
            wrong_count: item.wrong_count ?? 0,
            countMeet: item.countMeet ?? item.appears_count ?? 0,
            countCorrect: item.countCorrect ?? 0,
            correctAttempts: item.correctAttempts,
            wrongAttempts: item.wrongAttempts,
            nextReviewAt: item.nextReviewAt || null,
            intervalDays: Number.isFinite(Number(item.intervalDays)) ? Number(item.intervalDays) : 0,
            easeFactor: Number.isFinite(Number(item.easeFactor)) ? Number(item.easeFactor) : 2.5,
            repetitions: Number.isFinite(Number(item.repetitions)) ? Number(item.repetitions) : 0,
            lastReviewedAt: item.lastReviewedAt || null,
          };
          // Hỗ trợ tra cứu kép theo UUID câu hỏi và nội dung gốc
          if (item.id) {
            statsMap[item.id] = statPayload;
          }
          if (item.question_text) {
            statsMap[item.question_text] = statPayload;
          }
        });
        setQuestionStatsMap(statsMap);
      } else {
        console.error("[Turso Database]: Lỗi khi gọi API tải thống kê câu hỏi.");
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi tải thống kê câu hỏi:", err);
    } finally {
      setStatsLoading(false);
    }
  }, [user, subject]);

  // 2. Tải ngân hàng câu hỏi gốc của đúng môn học hiện tại khi mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const decodedSubjectName = decodeURIComponent(subject || "").trim();
        const res = await fetch(`/api/questions?subject=${encodeURIComponent(decodedSubjectName)}`);
        if (!res.ok) throw new Error("Lỗi mạng khi lấy câu hỏi");
        const data = await res.json();

        const subjectData = data.subjects?.find(
          (s) => s.name.toLowerCase() === decodedSubjectName.toLowerCase()
        ) || data.subjects?.[0];

        if (subjectData) {
          setRawQuestions(subjectData.questions || []);
          const count = subjectData.questions.length;
          setSelectedQuestionCount(count > 20 ? 20 : count);
        }
      } catch (err) {
        console.error("Lỗi tải trang cấu hình:", err);
      }
    };
    fetchQuestions();
  }, [subject]);

  useEffect(() => {
    if (user && !isConfigured) {
      fetchQuestionStats();
    }
  }, [user, isConfigured, fetchQuestionStats]);

  // Tải danh sách câu hỏi gắn nhãn "Cần tìm hiểu thêm" của học viên
  const fetchDeepDiveList = useCallback(async () => {
    if (!user?.username) return;
    try {
      const decodedSubjectName = decodeURIComponent(subject || "").trim();
      const res = await fetch(
        `/api/deep-dive?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubjectName)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      const map = {};
      (data.ids || []).forEach((id) => {
        map[id] = true;
      });
      setDeepDiveMap(map);
    } catch (err) {
      console.error("Lỗi khi tải danh sách Cần tìm hiểu thêm:", err);
    }
  }, [user, subject]);

  useEffect(() => {
    if (user?.username) {
      fetchDeepDiveList();
    }
  }, [user, fetchDeepDiveList]);

  // Bật/tắt nhãn "Cần tìm hiểu thêm" cho một câu hỏi
  const handleToggleDeepDive = async (e, questionId) => {
    e.stopPropagation();
    if (!user?.username || !questionId) return;
    const prevVal = Boolean(deepDiveMap[questionId]);
    setDeepDiveMap((prev) => ({ ...prev, [questionId]: !prevVal }));
    try {
      const res = await fetch("/api/deep-dive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          questionId,
          action: "toggle",
        }),
      });
      if (!res.ok) {
        throw new Error("Không thể lưu nhãn Cần tìm hiểu thêm");
      }
    } catch (err) {
      console.error(err);
      setDeepDiveMap((prev) => ({ ...prev, [questionId]: prevVal }));
    }
  };



  // --- Admin Handlers ---
  const handleDeleteQuestion = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa câu hỏi này không?")) return;
    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const res = await fetch(`/api/questions/${id}?role=Admin`, { method: "DELETE" });
          if (res.ok) {
            setQuestions((prev) => prev.filter((q) => q.id !== id));
            setRawQuestions((prev) => prev.filter((q) => q.id !== id));
          } else {
            errorMessage = "Xóa thất bại!";
          }
        },
        {
          message: "Đang xóa câu hỏi...",
          description: "Đang cập nhật ngân hàng câu hỏi trên máy chủ",
        }
      );
    } catch (e) {
      console.error(e);
      errorMessage = "Lỗi khi xóa câu hỏi.";
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;
    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const res = await fetch(`/api/questions/${editingQuestion.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: "Admin", data: editingQuestion }),
          });
          if (res.ok) {
            setQuestions((prev) =>
              prev.map((q) => (q.id === editingQuestion.id ? { ...q, ...editingQuestion } : q))
            );
            setRawQuestions((prev) =>
              prev.map((q) => (q.id === editingQuestion.id ? { ...q, ...editingQuestion } : q))
            );
            setEditingQuestion(null);
          } else {
            errorMessage = "Cập nhật thất bại!";
          }
        },
        {
          message: "Đang lưu chỉnh sửa câu hỏi...",
          description: "Đang đồng bộ nội dung câu hỏi lên cơ sở dữ liệu",
        }
      );
    } catch (e) {
      console.error(e);
      errorMessage = "Lỗi khi cập nhật câu hỏi.";
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  };

  const cancelAutoNext = useCallback(() => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setAutoNextCountdown(null);
  }, []);

  const decodedSubject = decodeURIComponent(subject || "");
  const baseCurriculum = useMemo(() => getCurriculumForSubject(decodedSubject), [decodedSubject]);
  const [dbCurriculum, setDbCurriculum] = useState(null);
  const hubModeInitializedRef = useRef(false);
  // Với môn có giáo trình đề cương chính thức (Mạng Máy tính), mặc định mở chế độ Học tập từng bước và lọc lớp 1–3
  useEffect(() => {
    if (baseCurriculum && !sessionHydratedRef.current) {
      setSourceFilter("core");
    }
    if (baseCurriculum && !hubModeInitializedRef.current) {
      hubModeInitializedRef.current = true;
      setHubMode("learn");
    }
  }, [baseCurriculum]);
  const subjectCurriculum = useMemo(
    () => (Array.isArray(dbCurriculum) && dbCurriculum.length > 0
      ? dbCurriculum
      : applyTheoryOverrides(baseCurriculum, theoryOverrides)),
    [dbCurriculum, baseCurriculum, theoryOverrides]
  );
  const theoryStorageKey = useMemo(
    () => `quiz-theory-read-v1:${encodeURIComponent(user?.username || "guest")}:${encodeURIComponent(decodedSubject.trim().toLowerCase())}`,
    [user?.username, decodedSubject]
  );
  const quickChecksStorageKey = useMemo(
    () => `quiz-theory-checks-v1:${encodeURIComponent(user?.username || "guest")}:${encodeURIComponent(decodedSubject.trim().toLowerCase())}`,
    [user?.username, decodedSubject]
  );

  // Tải giáo trình chuẩn hóa từ Turso DB (SSOT duy nhất theo Phương án 3), fallback về overrides tĩnh nếu chưa seed
  useEffect(() => {
    if (!baseCurriculum || !decodedSubject) return;
    let cancelled = false;
    fetch(`/api/theory/curriculum?subject=${encodeURIComponent(decodedSubject)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.source === "db" && Array.isArray(data.curriculum) && data.curriculum.length > 0) {
          setDbCurriculum(data.curriculum);
          return;
        }
        return fetch(`/api/theory/overrides?subject=${encodeURIComponent(decodedSubject)}`)
          .then((r) => (r.ok ? r.json() : { overrides: [] }))
          .then((ovData) => {
            if (!cancelled && Array.isArray(ovData?.overrides)) {
              setTheoryOverrides(ovData.overrides);
            }
          });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [baseCurriculum, decodedSubject]);

  // Nạp & đồng bộ 2 chiều tiến độ Lý thuyết (readTopicsMap + quickChecksMap) giữa localStorage và Turso DB
  useEffect(() => {
    if (typeof window === "undefined" || !user?.username || !decodedSubject) return;
    let cancelled = false;

    let localRead = {};
    let localChecks = {};
    try {
      const rawRead = window.localStorage.getItem(theoryStorageKey);
      const parsedRead = rawRead ? JSON.parse(rawRead) : {};
      localRead = parsedRead && typeof parsedRead === "object" ? parsedRead : {};
    } catch {}
    try {
      const rawChecks = window.localStorage.getItem(quickChecksStorageKey);
      const parsedChecks = rawChecks ? JSON.parse(rawChecks) : {};
      localChecks = parsedChecks && typeof parsedChecks === "object" ? parsedChecks : {};
    } catch {}

    readTopicsRef.current = localRead;
    quickChecksRef.current = localChecks;
    setReadTopicsMap(localRead);
    setQuickChecksMap(localChecks);

    fetch(
      `/api/theory/progress?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubject)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((remote) => {
        if (cancelled || !remote) return;
        const rawMergedRead = mergeReadTopicsMaps(localRead, remote.readTopicsMap || {});
        const mergedChecks = mergeQuickChecksMaps(localChecks, remote.quickChecksMap || {});
        const { readTopicsMap: reconciledRead, repairedCount } = reconcileTheoryProgressFromChecks(
          baseCurriculum,
          rawMergedRead,
          mergedChecks
        );
        readTopicsRef.current = reconciledRead;
        quickChecksRef.current = mergedChecks;
        setReadTopicsMap(reconciledRead);
        setQuickChecksMap(mergedChecks);
        try {
          window.localStorage.setItem(theoryStorageKey, JSON.stringify(reconciledRead));
          window.localStorage.setItem(quickChecksStorageKey, JSON.stringify(mergedChecks));
        } catch {}

        // Nếu thiết bị hiện tại có dữ liệu cũ hoặc vừa tự đối soát thiếu dấu tích thì đẩy lên đồng bộ
        const hasNewLocalRead = Object.keys(reconciledRead).some((k) => !remote.readTopicsMap?.[k]);
        const hasNewLocalCheck = Object.keys(mergedChecks).some((k) => !remote.quickChecksMap?.[k]);
        if (repairedCount > 0 || hasNewLocalRead || hasNewLocalCheck) {
          fetch("/api/theory/progress", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: user.username,
              subject: decodedSubject,
              readTopicsMap: reconciledRead,
              quickChecksMap: mergedChecks,
            }),
          }).catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [theoryStorageKey, quickChecksStorageKey, user?.username, decodedSubject, baseCurriculum]);

  // Đặt mặc định phạm vi Lớp 1+2 và thứ tự Dễ -> Khó cho môn Mạng Máy tính để tránh ngợp kiến thức ngoài giáo trình
  const defaultFilterAppliedRef = useRef(false);
  useEffect(() => {
    if (defaultFilterAppliedRef.current || !subjectCurriculum) return;
    defaultFilterAppliedRef.current = true;
    setSourceFilter("tier1_2");
    setOrderMode("progressive");
  }, [subjectCurriculum]);

  // Gom mọi cập nhật readTopicsMap và quickChecksMap vào duy nhất 1 request PUT (tránh race condition ghi đè nhau)
  const syncTheoryProgressRemote = useCallback(() => {
    if (!user?.username || !decodedSubject) return;
    if (theorySyncTimerRef.current) clearTimeout(theorySyncTimerRef.current);
    theorySyncTimerRef.current = setTimeout(() => {
      fetch("/api/theory/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          subject: decodedSubject,
          readTopicsMap: readTopicsRef.current,
          quickChecksMap: quickChecksRef.current,
        }),
      }).catch(() => {});
    }, 150);
  }, [user?.username, decodedSubject]);

  const handleToggleReadTopic = useCallback(
    (chapterName, topicName, forceValue = null) => {
      const key = makeTopicReadKey(chapterName, topicName);
      const prev = readTopicsRef.current || {};
      const nextVal = forceValue !== null ? Boolean(forceValue) : !prev[key];
      const updated = { ...prev, [key]: nextVal };
      if (!nextVal) delete updated[key];
      readTopicsRef.current = updated;
      setReadTopicsMap(updated);
      try {
        window.localStorage.setItem(theoryStorageKey, JSON.stringify(updated));
      } catch {}
      syncTheoryProgressRemote();
    },
    [theoryStorageKey, syncTheoryProgressRemote]
  );

  const handleQuickChecksChange = useCallback(
    (nextChecksMap, autoCompletedTopic = null) => {
      quickChecksRef.current = nextChecksMap;
      setQuickChecksMap(nextChecksMap);
      try {
        window.localStorage.setItem(quickChecksStorageKey, JSON.stringify(nextChecksMap));
      } catch {}

      if (autoCompletedTopic?.chapter && autoCompletedTopic?.topic) {
        const key = makeTopicReadKey(autoCompletedTopic.chapter, autoCompletedTopic.topic);
        const prevRead = readTopicsRef.current || {};
        if (!prevRead[key]) {
          const updatedRead = { ...prevRead, [key]: true };
          readTopicsRef.current = updatedRead;
          setReadTopicsMap(updatedRead);
          try {
            window.localStorage.setItem(theoryStorageKey, JSON.stringify(updatedRead));
          } catch {}
        }
      }

      syncTheoryProgressRemote();
    },
    [quickChecksStorageKey, theoryStorageKey, syncTheoryProgressRemote]
  );

  // Ghi nhận đã hoàn thành Bước 3 (1 phiên luyện tập câu hỏi của chuyên đề) để mở khóa chuyên đề kế tiếp
  const markTopicPracticeCompleted = useCallback(
    (chapterName, topicName) => {
      if (!chapterName || !topicName) return false;
      const pKey = makeTopicPracticedKey(chapterName, topicName);
      const prev = readTopicsRef.current || {};
      if (prev[pKey]) return false;
      const updated = { ...prev, [pKey]: true };
      readTopicsRef.current = updated;
      setReadTopicsMap(updated);
      try {
        window.localStorage.setItem(theoryStorageKey, JSON.stringify(updated));
      } catch {}
      syncTheoryProgressRemote();
      return true;
    },
    [theoryStorageKey, syncTheoryProgressRemote]
  );

  // Quản lý tín hiệu hành vi phục vụ Auto-SM-2 cho từng câu hỏi trong phiên
  const getQuestionSignals = useCallback((idx) => {
    if (!questionSignalsRef.current[idx]) {
      questionSignalsRef.current[idx] = {
        openedExplanation: false,
        openedTheory: false,
        openedAiTutor: false,
        canceledAutoNext: false,
        answerChangeCount: 0,
        markedDeepDive: false,
        thinkingSeconds: 0,
      };
    }
    return questionSignalsRef.current[idx];
  }, []);

  const recomputeAutoSm2ForIndex = useCallback(
    (idx, overrideIsCorrect = null, overrideThinkingSeconds = null) => {
      const currQ = questions[idx];
      if (!currQ) return null;
      const existing = questionSm2MapRef.current[idx];
      if (existing?.isManualOverride) return existing;

      const prog = quizProgress[idx];
      const resolvedCorrect =
        overrideIsCorrect !== null
          ? overrideIsCorrect
          : prog?.isAnswered
          ? Boolean(prog.isCorrect)
          : selectedOption !== null && idx === currentQuestionIndex
          ? selectedOption === currQ.answer
          : null;
      if (resolvedCorrect === null) return null;

      const sig = getQuestionSignals(idx);
      const seconds =
        overrideThinkingSeconds !== null
          ? overrideThinkingSeconds
          : Number(sig.thinkingSeconds || prog?.timeSpent || timePerQuestion || 0);
      const oldStat = questionStatsMap[currQ.id] || questionStatsMap[currQ.question] || {};
      const recent = Array.isArray(oldStat.recentOutcomes) ? oldStat.recentOutcomes : [];
      const wasRegressed = !resolvedCorrect && recent[recent.length - 1] === "C";

      const evalResult = evaluateAutoSm2Quality({
        isCorrect: resolvedCorrect,
        thinkingSeconds: seconds,
        question: currQ,
        studyMode,
        openedExplanation: sig.openedExplanation,
        openedTheory: sig.openedTheory,
        openedAiTutor: sig.openedAiTutor,
        canceledAutoNext: sig.canceledAutoNext,
        autoNextEnabled,
        answerChangeCount: sig.answerChangeCount,
        flagged: Boolean(flaggedQuestions[idx]),
        markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[currQ.id]),
        wasRegressed,
        timingConfig: sm2TimingConfig,
      });

      const entry = {
        ...evalResult,
        autoQuality: evalResult.quality,
        isManualOverride: false,
        syncedQuality: existing?.syncedQuality ?? null,
      };
      setQuestionSm2Map((prev) => ({ ...prev, [idx]: entry }));
      return entry;
    },
    [
      questions,
      quizProgress,
      selectedOption,
      currentQuestionIndex,
      getQuestionSignals,
      timePerQuestion,
      questionStatsMap,
      studyMode,
      autoNextEnabled,
      flaggedQuestions,
      deepDiveMap,
      sm2TimingConfig,
    ]
  );

  // Cập nhật ngay mức Auto-SM-2 của câu đang mở khi người dùng điều chỉnh hệ số thời gian
  useEffect(() => {
    if (!showSm2TimingModal || !isConfigured || showResults || studyMode !== "practice" || !isAnswered) {
      return;
    }
    const existing = questionSm2MapRef.current[currentQuestionIndex];
    if (existing?.isManualOverride) return;
    recomputeAutoSm2ForIndex(currentQuestionIndex);
  }, [sm2TimingConfig, showSm2TimingModal, isConfigured, showResults, studyMode, isAnswered, currentQuestionIndex, recomputeAutoSm2ForIndex]);

  // Pha 2 đồng bộ SM-2: chỉ cập nhật lại chất lượng SM-2 cuối cùng (finalizeOnly=true), không cộng trùng lượt làm
  const finalizeQuestionSm2 = useCallback(
    (idx) => {
      if (!user?.username || !decodedSubject) return;
      const currQ = questions[idx];
      const sm2State = questionSm2MapRef.current[idx];
      const prog = quizProgress[idx];
      if (!currQ?.id || !sm2State || !prog?.isAnswered) return;
      if (sm2State.syncedQuality === sm2State.quality) return;

      const sig = getQuestionSignals(idx);
      const nextQuality = sm2State.quality;
      const historyRef = sessionHistoryIdRef.current
        ? `history:${sessionHistoryIdRef.current}`
        : "";

      setQuestionSm2Map((prev) =>
        prev[idx] ? { ...prev, [idx]: { ...prev[idx], syncedQuality: nextQuality } } : prev
      );

      queueQuizStats({
          username: user.username,
          subject: decodedSubject,
          sourceMode: studyMode || "practice",
          sourceRef: historyRef,
          stats: [
            {
              id: currQ.id,
              question_text: currQ.question,
              isCorrect: Boolean(prog.isCorrect),
              isAnswered: true,
              isEncountered: true,
              quality: nextQuality,
              thinkingSeconds: Number(sig.thinkingSeconds || prog.timeSpent || 0),
              finalizeOnly: true, attemptIndex: idx, guessed: sig.guessed, reason: sig.reason,
            },
          ],
        });

      setQuestionStatsMap((prev) => {
        const old = prev[currQ.id] || prev[currQ.question] || {};
        const sm2Updated = computeSm2Update(old, {
          isCorrect: Boolean(prog.isCorrect),
          quality: nextQuality,
          guardSameDay: true,
        });
        const payload = { ...old, ...sm2Updated };
        return {
          ...prev,
          [currQ.id]: payload,
          ...(currQ.question ? { [currQ.question]: payload } : {}),
        };
      });
    },
    [user?.username, decodedSubject, questions, quizProgress, getQuestionSignals, studyMode]
  );

  const handleManualSm2Override = useCallback(
    (quality, guessed = false) => {
      setSm2Burst(null);
      const idx = currentQuestionIndex;
      const currQ = questions[idx];
      const prog = quizProgress[idx];
      const meta = SM2_RATING_META[quality];
      if (!currQ || !meta || !prog?.isAnswered) return;

      cancelAutoNext();
      const sig = getQuestionSignals(idx);
      if (guessed) {
        sig.guessed = true;
        sig.reason = "Đoán đáp án";
      }
      const historyRef = sessionHistoryIdRef.current
        ? `history:${sessionHistoryIdRef.current}`
        : "";
      const prevEntry = questionSm2MapRef.current[idx] || null;
      const autoQuality = prevEntry?.autoQuality ?? prevEntry?.quality ?? null;
      const autoThresholds = prevEntry?.thresholds ?? null;
      const thinkingSecs = Number(sig.thinkingSeconds || prog.timeSpent || timePerQuestion || 0);

      // Tự động co/giãn ngưỡng thời gian SM-2 khi người dùng đổi mức khác với gợi ý hệ thống (1 lần/câu/phiên)
      let adaptiveNote = prevEntry?.adaptiveNote || "";
      if (
        !guessed && !calibratedQuestionsRef.current.has(idx) &&
        autoQuality !== null &&
        autoQuality !== quality
      ) {
        calibratedQuestionsRef.current.add(idx);
        const hasNonTimeSignal = Boolean(
          sig.openedTheory ||
            sig.openedAiTutor ||
            flaggedQuestions[idx] ||
            sig.markedDeepDive ||
            deepDiveMap[currQ.id]
        );
        const adaptRes = applyAdaptiveSm2Feedback(sm2TimingConfigRef.current, {
          autoQuality,
          manualQuality: quality,
          thinkingSeconds: thinkingSecs,
          thresholds: autoThresholds,
          hasNonTimeSignal,
        });
        if (adaptRes.adjusted) {
          updateSm2TimingConfig(adaptRes.config);
          adaptiveNote = adaptRes.summary;
        }
      }

      setQuestionSm2Map((prev) => ({
        ...prev,
        [idx]: {
          ...meta,
          reason: guessed ? "Đúng do đoán · cần củng cố" : "Bạn tự đánh giá",
          guessed: sig.guessed,
          autoQuality,
          thresholds: autoThresholds,
          adaptiveNote,
          isManualOverride: true,
          syncedQuality: quality,
        },
      }));

      if (user?.username && decodedSubject) {
        queueQuizStats({
            username: user.username,
            subject: decodedSubject,
            sourceMode: studyMode || "practice",
            sourceRef: historyRef,
            stats: [
              {
                id: currQ.id,
                question_text: currQ.question,
                isCorrect: Boolean(prog.isCorrect),
                isAnswered: true,
                isEncountered: true,
                quality,
                thinkingSeconds: thinkingSecs,
                finalizeOnly: true, attemptIndex: idx, guessed: sig.guessed, reason: sig.reason,
              },
            ],
          });

        setQuestionStatsMap((prev) => {
          const old = prev[currQ.id] || prev[currQ.question] || {};
          const sm2Updated = computeSm2Update(old, {
            isCorrect: Boolean(prog.isCorrect),
            quality,
            guardSameDay: true,
          });
          const payload = { ...old, ...sm2Updated };
          return {
            ...prev,
            [currQ.id]: payload,
            ...(currQ.question ? { [currQ.question]: payload } : {}),
          };
        });
      }

      if (guessed) return;
      // Chờ tối thiểu 1.2 giây sau khi tự đánh giá SM-2 để người dùng kịp nhìn rõ trạng thái trước khi tự chuyển câu
      if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) {
        return;
      }
      setAutoNextCountdown(1);
      autoNextTimerRef.current = setTimeout(() => {
        if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current) return;
        handleNextRef.current?.({ fromAutoNext: true });
      }, 1200);
    },
    [
      currentQuestionIndex,
      questions,
      quizProgress,
      cancelAutoNext,
      getQuestionSignals,
      user?.username,
      decodedSubject,
      studyMode,
      timePerQuestion,
      flaggedQuestions,
      deepDiveMap,
      updateSm2TimingConfig,
      showResults,
    ]
  );

  const handleTimerPauseChange = useCallback(({ isPaused }) => {
    setIsTimerPaused(Boolean(isPaused));
  }, []);

  const handleSaveTheoryOverride = useCallback(
    async ({ chapter, topic, inheritsFrom, contextIntro, corePrinciples, quickFormulas, examTraps }) => {
      const res = await fetch("/api/theory/overrides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorUsername: user?.username || "",
          actorRole: user?.isAdmin ? "Admin" : user?.role || "User",
          subject: decodedSubject,
          chapter,
          topic,
          inheritsFrom,
          contextIntro,
          corePrinciples,
          quickFormulas,
          examTraps,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Không thể lưu nội dung lý thuyết.");
      }
      if (data.override) {
        setTheoryOverrides((prev) => [
          ...prev.filter((ov) => ov.id !== data.override.id),
          data.override,
        ]);
      }
    },
    [user?.username, user?.isAdmin, user?.role, decodedSubject]
  );

  const handleResetTheoryOverride = useCallback(
    async (chapter, topic) => {
      const qs = new URLSearchParams({
        actorUsername: user?.username || "",
        actorRole: user?.isAdmin ? "Admin" : user?.role || "User",
        subject: decodedSubject,
        chapter,
        topic,
      });
      const res = await fetch(`/api/theory/overrides?${qs.toString()}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Không thể khôi phục nội dung gốc.");
      }
      setTheoryOverrides((prev) => prev.filter((ov) => ov.id !== data.id));
    },
    [user?.username, user?.isAdmin, user?.role, decodedSubject]
  );

  const openTheoryModal = useCallback((chapterName = "", topicName = "", anchor = "", options = {}) => {
    const useGuided =
      typeof options?.guidedMode === "boolean"
        ? options.guidedMode
        : Boolean(hubMode === "learn" && !isConfigured);
    setTheoryModalState({
      open: true,
      chapter: chapterName,
      topic: topicName,
      anchor: String(anchor || ""),
      guidedMode: useGuided,
    });
  }, [hubMode, isConfigured]);

  const clearActiveSavedSession = useCallback(() => {
    if (sessionSyncTimerRef.current) {
      clearTimeout(sessionSyncTimerRef.current);
      sessionSyncTimerRef.current = null;
    }
    const keyToRemove = activeSessionKeyRef.current;
    if (typeof window !== "undefined" && keyToRemove) {
      removeQuizSession(window.localStorage, keyToRemove);
    }
    if (user?.username && keyToRemove) {
      fetch(
        `/api/quiz-sessions?username=${encodeURIComponent(user.username)}&key=${encodeURIComponent(keyToRemove)}`,
        { method: "DELETE" }
      ).catch(() => {});
    }
    activeSessionKeyRef.current = "";
    activeSessionIdRef.current = "";
    sessionHistoryIdRef.current = "";
    syncedAnswersRef.current = new Set();
    setRestoredNotice(false);
  }, [user?.username]);

  const applySavedSession = useCallback((entry) => {
    const restoredQuestions = restoreSessionQuestions(entry.session, rawQuestions);
    if (!restoredQuestions) return false;
    const saved = entry.session;
    activeSessionKeyRef.current = entry.key;
    activeSessionIdRef.current = saved.sessionId || `${Date.now()}`;
    hasSubmittedSessionRef.current = false;
    sessionHistoryIdRef.current = saved.historyId || sessionHistoryIdRef.current || Date.now().toString();
    // Các câu đã được trả lời từ phiên trước đã được gửi tức thì ở handleAnswer khi luyện tập
    syncedAnswersRef.current = new Set();
    setPracticeMode(saved.practiceMode);
    setStudyMode(saved.studyMode);
    setSelectedQuestionCount(saved.selectedQuestionCount || restoredQuestions.length);
    setSelectedChapters(saved.selectedChapters);
    setSelectedTopics(saved.selectedTopics || []);
    setActiveSessionMeta({
      selectedChapters: Array.isArray(saved.selectedChapters) ? saved.selectedChapters : [],
      selectedTopics: Array.isArray(saved.selectedTopics) ? saved.selectedTopics : [],
      studyMode: saved.studyMode || "practice",
      practiceMode: saved.practiceMode || "normal",
    });
    setSourceFilter(saved.sourceFilter);
    setQTypeFilter(saved.qTypeFilter);
    setDifficultyFilter(saved.difficultyFilter || "all");
    setOrderMode(saved.orderMode || "progressive");
    setCumulativeReview(Boolean(saved.cumulativeReview));
    setAutoNextEnabled(saved.autoNextEnabled);
    setQuestions(restoredQuestions);
    setCurrentQuestionIndex(saved.currentQuestionIndex);
    setSelectedOption(saved.selectedOption);
    setIsAnswered(saved.studyMode === "exam" ? false : saved.isAnswered);
    setQuizProgress(saved.quizProgress);
    setFlaggedQuestions(saved.flaggedQuestions);
    setFlashcardRevealed(saved.flashcardRevealed);
    setCorrectAnswers(saved.correctAnswers);
    setWrongAnswers(saved.wrongAnswers);
    setUnattemptedQuestions(saved.unattemptedQuestions);
    setTotalTimeSpent(saved.totalTimeSpent);
    setTimePerQuestion(saved.timePerQuestion);
    setPoints(saved.points);
    setExamTotalDuration(saved.examTotalDuration);
    setExamTimeLeft(
      saved.studyMode === "exam" && saved.examEndsAt
        ? Math.max(0, Math.ceil((saved.examEndsAt - Date.now()) / 1000))
        : saved.examTimeLeft
    );
    setShowResults(false);
    setIsConfigured(true);
    setRestoredNotice(true);
    return true;
  }, [rawQuestions, setPoints]);

  // Khôi phục phiên gần nhất bằng cách hợp nhất localStorage và Turso DB (ưu tiên bản cập nhật mới nhất).
  useEffect(() => {
    if (sessionHydratedRef.current || !user?.username || rawQuestions.length === 0) return;
    sessionHydratedRef.current = true;

    const localEntries = listQuizSessions(window.localStorage, {
      username: user.username,
      subject: decodedSubject,
    });
    const validLocal = localEntries.filter((entry) =>
      restoreSessionQuestions(entry.session, rawQuestions)
    );
    localEntries
      .filter((entry) => !validLocal.includes(entry))
      .forEach((entry) => removeQuizSession(window.localStorage, entry.key));

    if (validLocal[0]) {
      setSavedSessions(validLocal);
      applySavedSession(validLocal[0]);
    }

    fetch(
      `/api/quiz-sessions?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubject)}`
    )
      .then((res) => (res.ok ? res.json() : { entries: [] }))
      .then((data) => {
        const remoteValid = (data?.entries || []).filter((entry) =>
          restoreSessionQuestions(entry.session, rawQuestions)
        );
        const merged = mergeQuizSessionEntries(validLocal, remoteValid);
        if (merged.length === 0) return;
        setSavedSessions(merged);

        // Nếu chưa mở phiên nào hoặc bản trên server mới hơn bản local thì áp dụng ngay
        const top = merged[0];
        const localTopTs = validLocal[0]?.session?.updatedAt || 0;
        const topTs = top?.session?.updatedAt || 0;
        if (top && (!validLocal[0] || topTs > localTopTs)) {
          saveQuizSession(window.localStorage, top.key, top.session);
          applySavedSession(top);
        }
      })
      .catch(() => {});
  }, [user?.username, rawQuestions, decodedSubject, applySavedSession]);

  // Ghi tiến trình tức thì vào localStorage và đồng bộ debounce lên Turso DB (1.5s) để tránh spam API.
  useEffect(() => {
    if (!sessionHydratedRef.current || !isConfigured || showResults || questions.length === 0 || !user?.username) return;
    const key = activeSessionKeyRef.current || quizSessionStorageKey({
      username: user.username,
      subject: decodedSubject,
      studyMode,
      practiceMode,
    });
    activeSessionKeyRef.current = key;
    if (!activeSessionIdRef.current) activeSessionIdRef.current = `${Date.now()}`;
    const snapshot = createQuizSessionSnapshot({
      sessionId: activeSessionIdRef.current,
      historyId: sessionHistoryIdRef.current,
      username: user.username,
      subject: decodedSubject,
      studyMode,
      practiceMode,
      selectedQuestionCount,
      selectedChapters,
      selectedTopics,
      sourceFilter,
      qTypeFilter,
      difficultyFilter,
      orderMode,
      cumulativeReview,
      autoNextEnabled,
      questions,
      currentQuestionIndex,
      selectedOption,
      isAnswered,
      quizProgress,
      flaggedQuestions,
      flashcardRevealed,
      points,
      correctAnswers,
      wrongAnswers,
      unattemptedQuestions,
      totalTimeSpent,
      timePerQuestion,
      examTotalDuration,
      examTimeLeft,
    });
    if (snapshot) {
      saveQuizSession(window.localStorage, key, snapshot);
      if (sessionSyncTimerRef.current) clearTimeout(sessionSyncTimerRef.current);
      sessionSyncTimerRef.current = setTimeout(() => {
        fetch("/api/quiz-sessions", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            key,
            username: user.username,
            subject: decodedSubject,
            session: snapshot,
          }),
        }).catch(() => {});
      }, 1500);
    }
  }, [
    isConfigured, showResults, questions, user?.username, decodedSubject, studyMode,
    practiceMode, selectedQuestionCount, selectedChapters, selectedTopics, sourceFilter, qTypeFilter,
    difficultyFilter, orderMode, cumulativeReview, autoNextEnabled, currentQuestionIndex, selectedOption, isAnswered, quizProgress,
    flaggedQuestions, flashcardRevealed, points, correctAnswers, wrongAnswers,
    unattemptedQuestions, totalTimeSpent, timePerQuestion, examTotalDuration, examTimeLeft,
  ]);

  // Khởi chạy chế độ chỉnh sửa gợi ý & highlight v3
  const handleStartEditHint = useCallback(() => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return;

    // Hủy bỏ việc tự động chuyển câu tiếp theo nếu đang đếm ngược (khi làm đúng)
    cancelAutoNext();

    const parsed = parseHint(currentQ.hint_text, currentQ);
    // Đồng bộ hint hiện có của 4 đáp án vào mảng state hintInputs
    setHintInputs(parsed.options.map(o => o.hint || ""));
    setIsEditingHint(true);
  }, [questions, currentQuestionIndex, cancelAutoNext]);

  const saveResultToHistory = useCallback(async (overrideUnattempted, overrideTimeSpent, overrideSummary = null, overrideProgress = null, overrideId = null) => {
    if (!user) return; // Bảo vệ nếu user chưa được tải

    const effectiveProgress = overrideProgress || quizProgress;
    // Lưu kèm selectedText để xem lại lịch sử đối chiếu chính xác với mảng options gốc trên DB
    const list_questions = serializeAttemptQuestions(questions, effectiveProgress);

    const record = {
      id: overrideId || Date.now().toString(),
      username: user.username,
      subject: decodeURIComponent(subject || ""),
      date: new Date().toISOString(),
      score: overrideSummary ? overrideSummary.score : points,
      totalQuestions: questions.length,
      correctAnswers: overrideSummary ? overrideSummary.correct : correctAnswers,
      wrongAnswers: overrideSummary ? overrideSummary.wrong : wrongAnswers,
      unattemptedQuestions: overrideUnattempted !== undefined ? overrideUnattempted : unattemptedQuestions,
      timeSpent: overrideTimeSpent !== undefined ? overrideTimeSpent : totalTimeSpent,
      averageTime: ((overrideTimeSpent !== undefined ? overrideTimeSpent : totalTimeSpent) / questions.length).toFixed(1),
      list_questions: list_questions
    };

    try {
      // Gửi yêu cầu chèn kết quả thi lên Turso Database qua API Route
      const res = await fetch("/api/history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(record),
      });

      if (!res.ok) {
        console.error("[Turso Database]: Gặp lỗi khi lưu kết quả thi lên Server.");
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi cố gắng lưu lịch sử thi:", err);
    }
  }, [user, subject, points, questions, quizProgress, correctAnswers, wrongAnswers, unattemptedQuestions, totalTimeSpent]);

  // 4. Hàm đồng bộ thống kê tần suất xuất hiện, diễn biến đúng/sai và số lần làm sai của từng câu hỏi lên Turso Database
  const saveQuestionStats = useCallback(async (overrideProgress = null, meta = {}) => {
    if (!user || !subject || questions.length === 0) return;

    const effectiveProgress = overrideProgress || quizProgress;
    // Tổng hợp tiến trình từng câu, bỏ qua các câu đã đồng bộ tức thì trong phiên practice để tránh cộng trùng
    const stats = [];
    questions.forEach((q, idx) => {
      if (syncedAnswersRef.current.has(idx)) return;
      const progress = effectiveProgress[idx];
      let quality = undefined;
      let thinkingSeconds = undefined;
      if (progress?.isAnswered) {
        const sig = questionSignalsRef.current[idx] || {};
        thinkingSeconds = Number(sig.thinkingSeconds || progress.timeSpent || 0);
        const existingSm2 = questionSm2MapRef.current[idx];
        if (existingSm2?.isManualOverride) {
          quality = existingSm2.quality;
        } else {
          const oldStat = questionStatsMap[q.id] || questionStatsMap[q.question] || {};
          const recent = Array.isArray(oldStat.recentOutcomes) ? oldStat.recentOutcomes : [];
          const wasRegressed = !progress.isCorrect && recent[recent.length - 1] === "C";
          const evalRes = evaluateAutoSm2Quality({
            isCorrect: Boolean(progress.isCorrect),
            thinkingSeconds,
            question: q,
            studyMode: meta?.sourceMode || studyMode || "practice",
            openedExplanation: Boolean(sig.openedExplanation),
            openedTheory: Boolean(sig.openedTheory),
            openedAiTutor: Boolean(sig.openedAiTutor),
            canceledAutoNext: Boolean(sig.canceledAutoNext),
            autoNextEnabled,
            answerChangeCount: Number(sig.answerChangeCount || 0),
            flagged: Boolean(flaggedQuestions[idx]),
            markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[q.id]),
            wasRegressed,
            timingConfig: sm2TimingConfig,
          });
          quality = evalRes.quality;
        }
      }
      stats.push({
        id: q.id, // Gửi kèm UUID câu hỏi trực tiếp lên API để đối chiếu an toàn tuyệt đối
        question_text: q.question,
        isCorrect: progress ? progress.isCorrect : null, // true nếu đúng, false nếu sai, null nếu chưa làm/bỏ qua
        isAnswered: progress ? progress.isAnswered : false, // true nếu đã chọn đáp án, false nếu bỏ qua
        isEncountered: progress !== undefined, // Đánh dấu đã gặp nếu người dùng đã thực sự đi qua câu hỏi này (làm hoặc bỏ qua)
        selectedText: progress?.selectedOption ?? null,
        assisted: Boolean(questionSignalsRef.current[idx]?.openedTheory || questionSignalsRef.current[idx]?.openedAiTutor),
        instantRepeat: Boolean(q.instantRepeat),
        attemptIndex: idx,
        ...(quality !== undefined ? { quality } : {}),
        ...(thinkingSeconds !== undefined ? { thinkingSeconds } : {}),
      });
    });

    if (stats.length === 0) return;

    try {
      const decodedSubject = decodeURIComponent(subject || "");
      const res = await queueQuizStats({
          username: user.username,
          subject: decodedSubject,
          sourceMode: meta?.sourceMode || studyMode || "quiz",
          sourceRef: meta?.sourceRef || "",
          stats: stats,
        });

      if (!res) {
        console.error("[Turso Database]: Gặp lỗi khi lưu thống kê câu hỏi lên Server.");
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi cố gắng lưu thống kê câu hỏi:", err);
    }
  }, [user, subject, questions, quizProgress, studyMode, questionStatsMap, autoNextEnabled, flaggedQuestions, deepDiveMap, sm2TimingConfig]);

  // Tính toán nhất quán số câu Đúng / Sai / Bỏ qua và Điểm trực tiếp từ quizProgress
  const computeSessionStats = useCallback(
    (progressObj) => {
      let correct = 0;
      let wrong = 0;
      let unattempted = 0;
      questions.forEach((q, idx) => {
        const p = progressObj?.[idx];
        if (!p || !p.isAnswered || !p.selectedOption) {
          unattempted += 1;
        } else if (p.selectedOption === q.answer) {
          correct += 1;
        } else {
          wrong += 1;
        }
      });
      return { correct, wrong, unattempted, score: correct * 4 };
    },
    [questions]
  );

  // Chấm điểm và nộp bài toàn bộ phiên Thi thử bấm giờ (khóa chống nộp lặp)
  const submitExamSession = useCallback(async () => {
    if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    isSubmittingQuizRef.current = true;
    hasSubmittedSessionRef.current = true;
    setIsSubmittingQuiz(true);
    try {
      cancelAutoNext();
      const {
        correct: finalCorrect,
        wrong: finalWrong,
        unattempted: finalUnattempted,
        score: finalScore,
      } = computeSessionStats(quizProgress);
      const elapsed = Math.max(1, examTotalDuration - examTimeLeft);

      setCorrectAnswers(finalCorrect);
      setWrongAnswers(finalWrong);
      setUnattemptedQuestions(finalUnattempted);
      setPoints(finalScore);
      setTotalTimeSpent(elapsed);

      const historyId = sessionHistoryIdRef.current || Date.now().toString();
      sessionHistoryIdRef.current = historyId;
      // Lưu kết quả Auto-SM-2 của từng câu trong đề thi để hiển thị tóm tắt trên Results
      const nextExamSm2 = {};
      questions.forEach((q, idx) => {
        const p = quizProgress[idx];
        if (!p?.isAnswered) return;
        const sig = questionSignalsRef.current[idx] || {};
        const oldStat = questionStatsMap[q.id] || questionStatsMap[q.question] || {};
        const recent = Array.isArray(oldStat.recentOutcomes) ? oldStat.recentOutcomes : [];
        nextExamSm2[idx] = {
          ...evaluateAutoSm2Quality({
            isCorrect: Boolean(p.isCorrect),
            thinkingSeconds: Number(sig.thinkingSeconds || p.timeSpent || 0),
            question: q,
            studyMode: "exam",
            answerChangeCount: Number(sig.answerChangeCount || 0),
            flagged: Boolean(flaggedQuestions[idx]),
            markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[q.id]),
            wasRegressed: !p.isCorrect && recent[recent.length - 1] === "C",
            timingConfig: sm2TimingConfig,
          }),
          isManualOverride: false,
        };
      });
      setQuestionSm2Map(nextExamSm2);
      await withLoading(
        () =>
          Promise.all([
            saveResultToHistory(
              finalUnattempted,
              elapsed,
              {
                correct: finalCorrect,
                wrong: finalWrong,
                score: finalScore,
              },
              null,
              historyId
            ),
            saveQuestionStats(null, { sourceRef: `history:${historyId}`, sourceMode: "exam" }),
          ]),
        {
          message: "Đang nộp bài thi...",
          description: "Đang chấm điểm và lưu kết quả lên hệ thống",
        }
      );
      fetchQuestionStats();
      clearActiveSavedSession();
      if (
        activeSessionMeta.selectedChapters.length === 1 &&
        activeSessionMeta.selectedTopics.length === 1 &&
        (finalCorrect + finalWrong) > 0
      ) {
        const justUnlocked = markTopicPracticeCompleted(
          activeSessionMeta.selectedChapters[0],
          activeSessionMeta.selectedTopics[0]
        );
        setUnlockedNextTopicInSession(Boolean(justUnlocked));
      }
      setShowResults(true);
    } finally {
      isSubmittingQuizRef.current = false;
      setIsSubmittingQuiz(false);
    }
  }, [cancelAutoNext, showResults, computeSessionStats, quizProgress, questions, questionStatsMap, flaggedQuestions, deepDiveMap, sm2TimingConfig, examTotalDuration, examTimeLeft, setPoints, withLoading, saveResultToHistory, saveQuestionStats, fetchQuestionStats, clearActiveSavedSession, activeSessionMeta.selectedChapters, activeSessionMeta.selectedTopics, markTopicPracticeCompleted]);

  // Hủy mọi timer tự chuyển câu ngay khi chuyển sang màn hình kết quả
  useEffect(() => {
    if (showResults) {
      cancelAutoNext();
    }
  }, [showResults, cancelAutoNext]);

  // Bộ đếm ngược thời gian khi ở chế độ Thi thử bấm giờ (tự tạm dừng khi mất focus / ẩn tab / bấm Pause)
  useEffect(() => {
    if (!isConfigured || showResults || studyMode !== "exam" || isTimerPaused) return;
    if (examTimeLeft <= 0) {
      if (!isSubmittingQuizRef.current) {
        submitExamSession();
      }
      return;
    }
    const timer = setInterval(() => {
      setExamTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isConfigured, showResults, studyMode, isTimerPaused, examTimeLeft, submitExamSession]);

  // Khai báo handleNext trước để handleAnswer có thể sử dụng (đã bọc useCallback)
  const handleNext = useCallback(async (options) => {
    if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    const fromAutoNext = Boolean(options && options.fromAutoNext === true);

    // Nếu người dùng đang kéo chuột bôi đen văn bản để copy thì không tự chuyển câu
    const selection = typeof window !== "undefined" ? window.getSelection() : null;
    if (selection && selection.toString().trim().length > 0) {
      return;
    }

    // Nếu đang trong quá trình đếm ngược, việc người dùng chủ động bấm nút sẽ DỪNG đếm ngược
    // Ngược lại khi timer tự động kích hoạt (fromAutoNext = true), cần chuyển tiếp bình thường
    if (!fromAutoNext && autoNextCountdown !== null) {
      cancelAutoNext();
      if (studyMode === "practice" && isAnswered) {
        const sig = getQuestionSignals(currentQuestionIndex);
        sig.canceledAutoNext = true;
        recomputeAutoSm2ForIndex(currentQuestionIndex);
      }
      return;
    }

    cancelAutoNext();

    if (studyMode === "practice" && isAnswered) {
      finalizeQuestionSm2(currentQuestionIndex);
    }

    if (studyMode === "flashcard") {
      if (currentQuestionIndex + 1 < questions.length) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setFlashcardRevealed(false);
        setSelectedOption(null);
        setIsAnswered(false);
      } else {
        clearActiveSavedSession();
        setIsConfigured(false);
      }
      return;
    }

    if (studyMode === "exam") {
      // Lưu tích lũy thời gian suy nghĩ thực tế cho câu đang rời
      const sig = getQuestionSignals(currentQuestionIndex);
      sig.thinkingSeconds = Math.max(Number(sig.thinkingSeconds || 0), Number(timePerQuestion || 0));
      setQuizProgress((prev) => {
        const existing = prev[currentQuestionIndex];
        if (!existing) return prev;
        return {
          ...prev,
          [currentQuestionIndex]: {
            ...existing,
            timeSpent: sig.thinkingSeconds,
          },
        };
      });
      if (currentQuestionIndex + 1 < questions.length) {
        const nextIdx = currentQuestionIndex + 1;
        setCurrentQuestionIndex(nextIdx);
        const saved = quizProgress[nextIdx];
        setSelectedOption(saved?.selectedOption || null);
        setIsAnswered(false);
        setTimePerQuestion(Number(questionSignalsRef.current[nextIdx]?.thinkingSeconds || saved?.timeSpent || 0));
      } else {
        await submitExamSession();
      }
      return;
    }

    const { nextProgress, didSkip } = applySkipIfUnanswered({
      quizProgress,
      currentQuestionIndex,
      isAnswered,
      timePerQuestion,
    });
    let nextTimeSpent = totalTimeSpent;

    if (didSkip) {
      nextTimeSpent += timePerQuestion;
      setTotalTimeSpent(nextTimeSpent);
      setQuizProgress(nextProgress);
    }

    const stats = computeSessionStats(nextProgress);
    setCorrectAnswers(stats.correct);
    setWrongAnswers(stats.wrong);
    setUnattemptedQuestions(stats.unattempted);
    setPoints(stats.score);

    const nextQuestion = currentQuestionIndex + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestionIndex(nextQuestion);

      const savedState = nextProgress[nextQuestion];
      if (savedState) {
        setSelectedOption(savedState.selectedOption);
        setIsAnswered(savedState.isAnswered);
      } else {
        setSelectedOption(null);
        setIsAnswered(false);
      }

      setTimePerQuestion(0);
    } else {
      if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
      isSubmittingQuizRef.current = true;
      hasSubmittedSessionRef.current = true;
      setIsSubmittingQuiz(true);
      try {
        // Đợi lưu lịch sử và thống kê hoàn thành đồng thời để tránh race condition khi component Results render HistorySection
        const historyId = sessionHistoryIdRef.current || Date.now().toString();
        sessionHistoryIdRef.current = historyId;
        await withLoading(
          () =>
            Promise.all([
              saveResultToHistory(
                stats.unattempted,
                nextTimeSpent,
                {
                  correct: stats.correct,
                  wrong: stats.wrong,
                  score: stats.score,
                },
                nextProgress,
                historyId
              ),
              saveQuestionStats(nextProgress, { sourceRef: `history:${historyId}`, sourceMode: studyMode || "practice" }),
            ]),
          {
            message: "Đang nộp bài & tổng hợp kết quả...",
            description: "Đang lưu lịch sử làm bài và cập nhật tiến độ",
          }
        );
        fetchQuestionStats();
        clearActiveSavedSession();
        // Đánh dấu hoàn thành Bước 3 của chuyên đề khi kết thúc phiên luyện tập của 1 chuyên đề duy nhất
        if (
          activeSessionMeta.selectedChapters.length === 1 &&
          activeSessionMeta.selectedTopics.length === 1 &&
          (stats.correct + stats.wrong) > 0
        ) {
          const justUnlocked = markTopicPracticeCompleted(
            activeSessionMeta.selectedChapters[0],
            activeSessionMeta.selectedTopics[0]
          );
          setUnlockedNextTopicInSession(Boolean(justUnlocked));
        }
        setShowResults(true);
      } finally {
        isSubmittingQuizRef.current = false;
        setIsSubmittingQuiz(false);
      }
    }
  }, [autoNextCountdown, showResults, cancelAutoNext, studyMode, totalTimeSpent, isAnswered, quizProgress, currentQuestionIndex, timePerQuestion, questions.length, computeSessionStats, setPoints, withLoading, saveResultToHistory, saveQuestionStats, fetchQuestionStats, submitExamSession, clearActiveSavedSession, getQuestionSignals, recomputeAutoSm2ForIndex, finalizeQuestionSm2, activeSessionMeta.selectedChapters, activeSessionMeta.selectedTopics, markTopicPracticeCompleted]);

  // Luôn giữ tham chiếu tới phiên bản handleNext mới nhất cho timer Auto-Next
  handleNextRef.current = handleNext;

  const handleAnswer = useCallback((option) => {
    if (studyMode === "flashcard") return;
    setPendingClick(null);
    setFocusedOptionIndex(null);

    // Ở chế độ Thi thử bấm giờ: cho phép chọn/đổi đáp án tự do, chưa chấm đúng/sai ngay
    if (studyMode === "exam") {
      const prevPicked = quizProgress[currentQuestionIndex]?.selectedOption || selectedOption;
      const sig = getQuestionSignals(currentQuestionIndex);
      if (prevPicked && prevPicked !== option) {
        sig.answerChangeCount = Number(sig.answerChangeCount || 0) + 1;
      }
      sig.thinkingSeconds = Math.max(Number(sig.thinkingSeconds || 0), Number(timePerQuestion || 0));
      setSelectedOption(option);
      const isCorrect = option === questions[currentQuestionIndex].answer;
      setQuizProgress((prev) => ({
        ...prev,
        [currentQuestionIndex]: {
          selectedOption: option,
          isAnswered: true,
          isCorrect,
          timeSpent: sig.thinkingSeconds,
          isSkipped: false,
        },
      }));
      return;
    }

    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    setTotalTimeSpent(totalTimeSpent + timePerQuestion);

    const isCorrect = option === questions[currentQuestionIndex].answer;
    const currQ = questions[currentQuestionIndex];
    const sig = getQuestionSignals(currentQuestionIndex);
    sig.thinkingSeconds = Math.max(0, Number(timePerQuestion || 0));

    // Pha 1 Auto-SM-2: đánh giá sơ bộ ngay khi chọn đáp án
    const oldStatForEval = questionStatsMap[currQ?.id] || questionStatsMap[currQ?.question] || {};
    const recentForEval = Array.isArray(oldStatForEval.recentOutcomes) ? oldStatForEval.recentOutcomes : [];
    const autoSm2 = evaluateAutoSm2Quality({
      isCorrect,
      thinkingSeconds: sig.thinkingSeconds,
      question: currQ,
      studyMode,
      openedExplanation: sig.openedExplanation,
      openedTheory: sig.openedTheory,
      openedAiTutor: sig.openedAiTutor,
      canceledAutoNext: sig.canceledAutoNext,
      autoNextEnabled,
      answerChangeCount: sig.answerChangeCount,
      flagged: Boolean(flaggedQuestions[currentQuestionIndex]),
      markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[currQ?.id]),
      wasRegressed: !isCorrect && recentForEval[recentForEval.length - 1] === "C",
      timingConfig: sm2TimingConfig,
    });
    setSm2Burst(autoSm2);
    setQuestionSm2Map((prev) => ({
      ...prev,
      [currentQuestionIndex]: {
        ...autoSm2,
        autoQuality: autoSm2.quality,
        isManualOverride: false,
        syncedQuality: autoSm2.quality,
      },
    }));

    const isAlreadyAnswered = quizProgress[currentQuestionIndex]?.isAnswered;
    const newProgress = { ...quizProgress };
    newProgress[currentQuestionIndex] = {
      selectedOption: option,
      isAnswered: true,
      isCorrect: isCorrect,
      timeSpent: sig.thinkingSeconds,
      isSkipped: false
    };
    setQuizProgress(newProgress);

    const stats = computeSessionStats(newProgress);
    setPoints(stats.score);
    setCorrectAnswers(stats.correct);
    setWrongAnswers(stats.wrong);
    setUnattemptedQuestions(stats.unattempted);

    // Đồng bộ tức thì câu vừa trả lời trong chế độ ôn tập để không mất dữ liệu nếu người dùng thoát giữa chừng
    if (!isAlreadyAnswered && user?.username && currQ?.id && !syncedAnswersRef.current.has(currentQuestionIndex)) {
      if (!sessionHistoryIdRef.current) {
        sessionHistoryIdRef.current = Date.now().toString();
      }
      const historyRef = `history:${sessionHistoryIdRef.current}`;
      queueQuizStats({
          username: user.username,
          subject: decodedSubject,
          sourceMode: studyMode || "practice",
          sourceRef: historyRef,
          stats: [
            {
              id: currQ.id,
              question_text: currQ.question,
              isAnswered: true,
              isEncountered: true,
              isCorrect,
              selectedText: option,
              assisted: Boolean(sig.openedTheory || sig.openedAiTutor),
              instantRepeat: Boolean(currQ.instantRepeat),
              attemptIndex: currentQuestionIndex,
              quality: autoSm2.quality,
              thinkingSeconds: sig.thinkingSeconds,
            },
          ],
        }).then(saved => {
        if (saved && historyRef === `history:${sessionHistoryIdRef.current}`) {
          syncedAnswersRef.current.add(currentQuestionIndex);
        }
      });

      setQuestionStatsMap((prev) => {
        const old = prev[currQ.id] || prev[currQ.question] || {
          countMeet: 0,
          countCorrect: 0,
          appears_count: 0,
          wrong_count: 0,
        };
        const nextMeet = Number(old.countMeet || 0) + 1;
        const nextNet = Number(old.countCorrect || 0) + (isCorrect ? 1 : -1);
        const sm2Updated = computeSm2Update(old, {
          isCorrect,
          quality: autoSm2.quality,
          guardSameDay: true,
        });
        const payload = {
          ...old,
          ...sm2Updated,
          countMeet: nextMeet,
          appears_count: nextMeet,
          countCorrect: nextNet,
          recentOutcomes: [...(old.recentOutcomes || []), isCorrect ? "C" : "W"].slice(-15),
          wrong_count: nextNet < 0 ? -nextNet : 0,
          correctAttempts:
            old.correctAttempts !== undefined
              ? Number(old.correctAttempts) + (isCorrect ? 1 : 0)
              : undefined,
          wrongAttempts:
            old.wrongAttempts !== undefined
              ? Number(old.wrongAttempts) + (isCorrect ? 0 : 1)
              : undefined,
        };
        return {
          ...prev,
          [currQ.id]: payload,
          ...(currQ.question ? { [currQ.question]: payload } : {}),
        };
      });
    }

    if (!isAlreadyAnswered && isCorrect && autoNextEnabled) {
      if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) {
        return;
      }
      setAutoNextCountdown(3);

      const timer = setTimeout(() => {
        if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current) return;
        handleNextRef.current?.({ fromAutoNext: true });
      }, 3000);
      autoNextTimerRef.current = timer;

      countdownIntervalRef.current = setInterval(() => {
        setAutoNextCountdown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
  }, [setPendingClick, studyMode, autoNextEnabled, showResults, isAnswered, selectedOption, totalTimeSpent, timePerQuestion, questions, currentQuestionIndex, quizProgress, computeSessionStats, setPoints, user?.username, decodedSubject, getQuestionSignals, questionStatsMap, flaggedQuestions, deepDiveMap, sm2TimingConfig]);

  const handlePrevious = useCallback(() => {
    if (currentQuestionIndex > 0) {
      cancelAutoNext();
      if (studyMode === "practice" && isAnswered) {
        finalizeQuestionSm2(currentQuestionIndex);
      }
      if (studyMode === "exam") {
        const currSig = getQuestionSignals(currentQuestionIndex);
        currSig.thinkingSeconds = Math.max(Number(currSig.thinkingSeconds || 0), Number(timePerQuestion || 0));
      }
      const prevIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prevIndex);

      if (studyMode === "flashcard") {
        setFlashcardRevealed(false);
        setSelectedOption(null);
        setIsAnswered(false);
        return;
      }

      const savedState = quizProgress[prevIndex];
      if (savedState) {
        setSelectedOption(savedState.selectedOption);
        setIsAnswered(studyMode === "exam" ? false : savedState.isAnswered);
      } else {
        setSelectedOption(null);
        setIsAnswered(false);
      }

      setTimePerQuestion(
        studyMode === "exam"
          ? Number(questionSignalsRef.current[prevIndex]?.thinkingSeconds || savedState?.timeSpent || 0)
          : 0
      );
    }
  }, [currentQuestionIndex, cancelAutoNext, quizProgress, studyMode, isAnswered, finalizeQuestionSm2, getQuestionSignals, timePerQuestion]);

  // Nhờ AI tự tạo và chuẩn hóa gợi ý Hint v3 cho đủ các phương án đang chỉnh sửa
  const handleGenerateAiHintV3 = useCallback(async () => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ || aiGeneratingHint) return;
    setAiGeneratingHint(true);
    setAiHintError("");
    try {
      await withLoading(
        async () => {
          const res = await fetch("/api/ai/hint-v3", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subject: decodeURIComponent(subject || ""),
              question: currentQ.question_text || currentQ.question || "",
              options: currentQ.options || [],
              correctAnswer: currentQ.answer || "",
              username: user?.username || "",
            }),
          });
          if (!res.ok || !res.body) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson.error || "Không thể gọi AI tạo gợi ý Hint v3.");
          }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let generatedHints = null;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const raw = trimmed.slice(5).trim();
              if (!raw) continue;
              try {
                const evt = JSON.parse(raw);
                if (evt.type === "hints" && Array.isArray(evt.data?.optionHints)) {
                  generatedHints = evt.data.optionHints;
                } else if (evt.type === "error") {
                  throw new Error(evt.message || "AI không thể tạo gợi ý Hint v3.");
                }
              } catch (innerErr) {
                if (innerErr?.message && innerErr.message.includes("AI")) throw innerErr;
              }
            }
          }
          if (!generatedHints) {
            throw new Error("Không nhận được dữ liệu gợi ý từ AI.");
          }
          setHintInputs(generatedHints);
        },
        {
          message: "AI đang biên soạn gợi ý...",
          description: "Đang tạo giải thích chi tiết cho 4 phương án",
        }
      );
    } catch (err) {
      setAiHintError(err?.message || "Lỗi khi gọi AI tạo Hint v3.");
    } finally {
      setAiGeneratingHint(false);
    }
  }, [questions, currentQuestionIndex, aiGeneratingHint, subject, user?.username, withLoading]);

  // 3. Xử lý nộp gợi ý giải thích và highlight v3 tổng hợp
  const handleSubmitHint = useCallback(async () => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return;

    setIsSubmittingHint(true);
    let errorMessage = "";

    try {
      await withLoading(
        async () => {
          // 1. Thu thập Highlight từ DOM các thẻ contentEditable
          const questionEl = document.getElementById("question-text-content-edit");
          const questionHighlight = questionEl ? questionEl.innerHTML.trim() : (currentQ.question || "");

          const updatedOptions = currentQ.options.map((opt, index) => {
            const optEl = document.getElementById(`option-text-edit-${index}`);
            const optHighlight = optEl ? optEl.innerHTML.trim() : opt;
            return {
              text: optHighlight,
              hint: (hintInputs[index] || "").trim()
            };
          });

          // 2. Đóng gói JSON v3 chuẩn
          const updatedHintObj = {
            question_highlight: questionHighlight,
            options: updatedOptions
          };
          const updatedHintString = JSON.stringify(updatedHintObj);

          // 3. Gọi API lưu trữ vào DB
          const res = await fetch(`/api/questions/${currentQ.id}/hint`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              role: user?.isAdmin ? "Admin" : "User",
              new_hint: updatedHintString,
              username: user?.username || "Guest"
            })
          });

          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Gặp lỗi khi gửi gợi ý giải thích.");
          }

          // Admin hoặc người dùng đóng góp tự động phê duyệt -> cập nhật ngay React states
          if (user?.isAdmin || !parseHint(currentQ.hint_text, currentQ).options.some(o => o.hint)) {
            setQuestions(prev => prev.map((q, idx) =>
              idx === currentQuestionIndex ? { ...q, hint_text: updatedHintString } : q
            ));
            setRawQuestions(prev => prev.map(q =>
              q.id === currentQ.id ? { ...q, hint_text: updatedHintString } : q
            ));
          }

          // Tự động tắt chế độ chỉnh sửa gợi ý và quay trở lại màn hình câu hỏi ngay lập tức mà không hiển thị popup thông báo (giúp UX mượt mà hơn)
          setIsEditingHint(false);
        },
        {
          message: "Đang lưu gợi ý & Highlight...",
          description: "Đang cập nhật dữ liệu lên cơ sở dữ liệu",
        }
      );
    } catch (err) {
      console.error("Lỗi khi submit hint v3:", err);
      errorMessage = err.message || "Gặp lỗi mạng khi lưu gợi ý.";
    } finally {
      setIsSubmittingHint(false);
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  }, [questions, currentQuestionIndex, hintInputs, user, withLoading]);


  const handleForceFinish = async () => {
    if (studyMode === "flashcard") {
      clearActiveSavedSession();
      setIsConfigured(false);
      return;
    }
    if (studyMode === "exam") {
      await submitExamSession();
      return;
    }
    if (isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    isSubmittingQuizRef.current = true;
    hasSubmittedSessionRef.current = true;
    setIsSubmittingQuiz(true);
    try {
      cancelAutoNext();
      if (studyMode === "practice" && isAnswered) {
        finalizeQuestionSm2(currentQuestionIndex);
      }

      const stats = computeSessionStats(quizProgress);
      const finalTime = totalTimeSpent + (isAnswered ? 0 : timePerQuestion);
      setCorrectAnswers(stats.correct);
      setWrongAnswers(stats.wrong);
      setUnattemptedQuestions(stats.unattempted);
      setPoints(stats.score);
      setTotalTimeSpent(finalTime);

      // Đợi lưu lịch sử và thống kê hoàn thành đồng thời để tránh race condition
      const historyId = sessionHistoryIdRef.current || Date.now().toString();
      sessionHistoryIdRef.current = historyId;
      // Lưu kết quả Auto-SM-2 của từng câu trong đề thi để hiển thị tóm tắt trên Results
      const nextExamSm2 = {};
      questions.forEach((q, idx) => {
        const p = quizProgress[idx];
        if (!p?.isAnswered) return;
        const sig = questionSignalsRef.current[idx] || {};
        const oldStat = questionStatsMap[q.id] || questionStatsMap[q.question] || {};
        const recent = Array.isArray(oldStat.recentOutcomes) ? oldStat.recentOutcomes : [];
        nextExamSm2[idx] = {
          ...evaluateAutoSm2Quality({
            isCorrect: Boolean(p.isCorrect),
            thinkingSeconds: Number(sig.thinkingSeconds || p.timeSpent || 0),
            question: q,
            studyMode: "exam",
            answerChangeCount: Number(sig.answerChangeCount || 0),
            flagged: Boolean(flaggedQuestions[idx]),
            markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[q.id]),
            wasRegressed: !p.isCorrect && recent[recent.length - 1] === "C",
            timingConfig: sm2TimingConfig,
          }),
          isManualOverride: false,
        };
      });
      setQuestionSm2Map(nextExamSm2);
      await withLoading(
        () =>
          Promise.all([
            saveResultToHistory(
              stats.unattempted,
              finalTime,
              {
                correct: stats.correct,
                wrong: stats.wrong,
                score: stats.score,
              },
              null,
              historyId
            ),
            saveQuestionStats(null, { sourceRef: `history:${historyId}`, sourceMode: studyMode || "practice" }),
          ]),
        {
          message: "Đang nộp bài & lưu kết quả...",
          description: "Đang đồng bộ lịch sử làm bài và thống kê học tập",
        }
      );
      fetchQuestionStats();
      clearActiveSavedSession();
      if (
        activeSessionMeta.selectedChapters.length === 1 &&
        activeSessionMeta.selectedTopics.length === 1 &&
        (stats.correct + stats.wrong) > 0
      ) {
        const justUnlocked = markTopicPracticeCompleted(
          activeSessionMeta.selectedChapters[0],
          activeSessionMeta.selectedTopics[0]
        );
        setUnlockedNextTopicInSession(Boolean(justUnlocked));
      }
      setShowResults(true);
    } finally {
      isSubmittingQuizRef.current = false;
      setIsSubmittingQuiz(false);
    }
  };

  const handleRestartSetup = () => {
    clearActiveSavedSession();
    hasSubmittedSessionRef.current = false;
    setIsConfigured(false);
    setShowResults(false);
    // Reset all tracking states
    setCurrentQuestionIndex(0);
    setQuizProgress({});
    setFlaggedQuestions({});
    setFlashcardRevealed(false);
    setExamTimeLeft(0);
    setExamTotalDuration(0);
    setCorrectAnswers(0);
    setWrongAnswers(0);
    setUnattemptedQuestions(0);
    setTotalTimeSpent(0);
    setPoints(0);
    setSelectedOption(null);
    setFocusedOptionIndex(null);
    setIsAnswered(false);
    setTimePerQuestion(0);
    calibratedQuestionsRef.current = new Set();
    cancelAutoNext();
  };

  const handlePracticeChapter = (chapterName) => {
    setSelectedChapters([chapterName]);
    setSelectedTopics([]);
    setPracticeMode("normal");
    setStudyMode("practice");
    setOrderMode("progressive");
    handleRestartSetup();
  };

  const handleSelectRoadmapTopic = (chapterName, topicName) => {
    if (isConfigured || showResults) {
      handleRestartSetup();
    }
    setSelectedChapters(chapterName ? [chapterName] : []);
    setSelectedTopics(topicName ? [topicName] : []);
    setPracticeMode("normal");
    setStudyMode("practice");
    setOrderMode("progressive");
    if (sourceFilter === "tier4") setSourceFilter("tier1_2");
  };

  // 2. Xử lý phím tắt bàn phím
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Đóng thẻ biến thể AI mỗi khi chuyển sang câu hỏi khác
      setVariantPanelOpen(false);
      // Khóa phím tắt hoàn toàn khi đang nộp bài, đã nộp xong, form sửa gợi ý đang hiển thị, chưa cấu hình, đang ở trang kết quả, mở Lightbox ảnh hoặc mở biến thể AI
      if (isSubmittingQuiz || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults || !isConfigured || showHintForm || selectedOptionForEdit !== null || isEditingHint || theoryModalState.open || variantPanelOpen || cheatSheetOpen || showSm2TimingModal || document.querySelector('[data-image-lightbox="true"]')) return;

      // Khóa phím tắt khi đang nhập liệu trong bất kỳ input, textarea, math-field, cửa sổ nổi hoặc phần tử contenteditable nào khác
      const activeEl = document.activeElement;
      if (
        e.target?.closest?.('[data-floating-tool="true"]') ||
        (activeEl && (
          activeEl.tagName === 'INPUT' || 
          activeEl.tagName === 'TEXTAREA' || 
          activeEl.tagName === 'MATH-FIELD' ||
          activeEl.closest?.('[data-floating-tool="true"]') ||
          activeEl.hasAttribute('contenteditable') ||
          activeEl.getAttribute('contenteditable') === 'true' ||
          activeEl.isContentEditable
        ))
      ) {
        return;
      }

      const options = questions[currentQuestionIndex]?.options || [];
      const isInteractiveElementFocused = Boolean(
        activeEl && ["BUTTON", "A", "SELECT"].includes(activeEl.tagName)
      );
      const action = resolveQuizKeyAction({
        key: e.key,
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        optionsCount: options.length,
        focusedOptionIndex,
        studyMode,
        isAnswered,
        flashcardRevealed,
        autoNextCountdown,
        isInteractiveElementFocused,
      });

      if (action.type === "rate_sm2") {
        e.preventDefault();
        if (studyMode === "practice") {
          handleManualSm2Override(action.quality);
        } else if (studyMode === "flashcard") {
          handleFlashcardRateRef.current?.(action.quality);
        }
        return;
      }

      if (action.type === "focus_option") {
        e.preventDefault();
        setPendingClick(null);
        // Bỏ focus DOM cũ trên nút nếu đang có để tránh hiển thị song song hai viền tiêu điểm
        if (activeEl?.tagName === "BUTTON") {
          activeEl.blur();
        }
        setFocusedOptionIndex(action.index);
        return;
      }

      if (action.type === "answer_option") {
        e.preventDefault();
        if (options[action.index]) {
          handleAnswer(options[action.index]);
          setFocusedOptionIndex(null);
        }
        return;
      }

      if (action.type === "cancel_auto_next") {
        e.preventDefault();
        if (action.checkSelection) {
          const selection = typeof window !== "undefined" ? window.getSelection() : null;
          if (selection && selection.toString().trim().length > 0) {
            return;
          }
        }
        cancelAutoNext();
        if (studyMode === "practice" && isAnswered) {
          const sig = getQuestionSignals(currentQuestionIndex);
          sig.canceledAutoNext = true;
          recomputeAutoSm2ForIndex(currentQuestionIndex);
        }
        return;
      }

      if (action.type === "next") {
        e.preventDefault();
        if (action.checkSelection) {
          // Nếu người dùng đang kéo chuột bôi đen văn bản để copy thì không tự chuyển câu
          const selection = typeof window !== "undefined" ? window.getSelection() : null;
          if (selection && selection.toString().trim().length > 0) {
            return;
          }
        }
        handleNext();
        return;
      }

      if (action.type === "previous") {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    setPendingClick, isSubmittingQuiz, isConfigured, showResults, currentQuestionIndex, questions,
    autoNextCountdown, isAnswered, flashcardRevealed, selectedOption, focusedOptionIndex, studyMode,
    variantPanelOpen, cheatSheetOpen,
    handleAnswer, handleNext, handlePrevious, cancelAutoNext, handleManualSm2Override,
    getQuestionSignals, recomputeAutoSm2ForIndex,
    showHintForm, selectedOptionForEdit, isEditingHint, theoryModalState.open, showSm2TimingModal
  ]);

  const handleContainerClick = (e) => {
    if (isSubmittingQuiz || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    // Nếu click trúng bất kỳ button, textarea, input, vùng contenteditable, gallery ảnh, popover phím tắt, panel giải thích hoặc toast -> Bỏ qua không tự chuyển câu
    if (
      e.target.closest("button") ||
      e.target.closest("textarea") ||
      e.target.closest("input") ||
      e.target.closest("[contenteditable]") ||
      e.target.closest("[data-image-gallery]") ||
      e.target.closest("[data-image-lightbox]") ||
      e.target.closest("[data-shortcut-popover]") ||
      e.target.closest("[data-option-hint-panel]") ||
      e.target.closest("[data-sm2-bar]") ||
      e.target.closest("[data-quiz-toast]")
    ) {
      return;
    }

    // Nếu người dùng đang kéo chuột bôi đen văn bản để copy thì không tự chuyển câu
    const selection = typeof window !== "undefined" ? window.getSelection() : null;
    if (selection && selection.toString().trim().length > 0) {
      return;
    }

    if (autoNextCountdown !== null) {
      cancelAutoNext();
      return;
    }

    if (isAnswered && selectedOption !== questions[currentQuestionIndex]?.answer) {
      // Bấm vào vùng trống thực tế khi làm sai sẽ chuyển câu
      handleNext();
    }
  };

  const percentage = questions.length > 0 ? Math.round((correctAnswers / questions.length) * 100) : 0;
  const averageTimePerQuestion = questions.length > 0 ? (totalTimeSpent / questions.length).toFixed(1) : "0.0";
  const rawQuestionText = questions[currentQuestionIndex]?.question || "";
  const optionPrefixes = ["A", "B", "C", "D", "E", "F"];

  // Danh sách các chương khả dụng theo bộ lọc lớp học liệu hiện tại (ẩn chương rỗng khi lọc Đề cương 5 chương)
  const availableChapters = useMemo(() => {
    const sourcePool = filterQuestionsByCriteria(rawQuestions, {
      selectedChapters: [],
      selectedTopics: [],
      sourceFilter,
      qTypeFilter: "all",
      difficultyFilter: "all",
      roleFilter: practiceStage === "auto" ? "all" : practiceStage,
    });
    const map = new Map();
    if (practiceStage === "auto") {
      // Ở chế độ tự động, đếm số nhóm kiến thức duy nhất và số câu đại diện chưa gặp để tránh nhân đôi
      const { groupsByRootId } = indexQuestionGroups(sourcePool);
      for (const group of groupsByRootId.values()) {
        const anchor = group.representative || group.all[0];
        const ch = (anchor?.chapter || "").trim();
        if (!ch) continue;
        if (!map.has(ch)) {
          map.set(ch, { name: ch, total: 0, unseen: 0 });
        }
        const item = map.get(ch);
        item.total += 1;
        // Khớp logic answeredQuestionsCount & computeRoadmapProgress: chỉ tính chưa gặp khi cả nhóm đều chưa làm
        const groupHasSeen = group.all.some(
          (m) => ((questionStatsMap[m.id] || questionStatsMap[m.question])?.countMeet || 0) > 0
        );
        if (!groupHasSeen) item.unseen += 1;
      }
    } else {
      for (const q of sourcePool) {
        const ch = (q.chapter || "").trim();
        if (!ch) continue;
        if (!map.has(ch)) {
          map.set(ch, { name: ch, total: 0, unseen: 0 });
        }
        const item = map.get(ch);
        item.total += 1;
        const meet = (questionStatsMap[q.id] || questionStatsMap[q.question])?.countMeet || 0;
        if (meet === 0) item.unseen += 1;
      }
    }
    const list = Array.from(map.values());
    if (subjectCurriculum) {
      const orderMap = new Map(subjectCurriculum.map((c) => [c.chapter, c.stage]));
      return list.sort((a, b) => (orderMap.get(a.name) ?? 99) - (orderMap.get(b.name) ?? 99));
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [rawQuestions, sourceFilter, practiceStage, questionStatsMap, subjectCurriculum]);

  // Danh sách chuyên đề con (topic) thuộc các chương đang chọn, sắp xếp theo mạch kế thừa
  const availableTopics = useMemo(() => {
    const pool =
      selectedChapters.length > 0
        ? rawQuestions.filter((q) => selectedChapters.includes((q.chapter || "").trim()))
        : rawQuestions;
    const map = new Map();
    for (const q of pool) {
      const tp = (q.topic || "").trim();
      const ch = (q.chapter || "").trim();
      if (!tp) continue;
      if (!map.has(tp)) {
        map.set(tp, { name: tp, chapter: ch, total: 0 });
      }
      map.get(tp).total += 1;
    }
    const list = Array.from(map.values());
    if (subjectCurriculum) {
      const orderMap = new Map();
      subjectCurriculum.forEach((st) => {
        (st.topics || []).forEach((t, idx) => {
          orderMap.set(t.topic, st.stage * 100 + (t.order ?? idx + 1));
        });
      });
      return list.sort((a, b) => (orderMap.get(a.name) ?? 9999) - (orderMap.get(b.name) ?? 9999));
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [rawQuestions, selectedChapters, subjectCurriculum]);

  const roadmapProgress = useMemo(() => {
    if (!subjectCurriculum) return null;
    return computeRoadmapProgress({
      rawQuestions,
      questionStatsMap,
      readTopicsMap,
      curriculum: subjectCurriculum,
    });
  }, [subjectCurriculum, rawQuestions, questionStatsMap, readTopicsMap]);

  const topicRepCoverageMap = useMemo(() => {
    const map = {};
    if (!subjectCurriculum || rawQuestions.length === 0) return map;
    const pool = filterQuestionsByCriteria(rawQuestions, {
      sourceFilter: sourceFilter === "tier4" ? "tier1_2" : sourceFilter,
      qTypeFilter: "all",
      difficultyFilter: "all",
    });
    for (const stage of subjectCurriculum) {
      for (const tp of stage.topics || []) {
        map[makeTopicReadKey(stage.chapter, tp.topic)] = computeTopicRepCoverage(
          pool,
          stage.chapter,
          tp.topic,
          questionStatsMap
        );
      }
    }
    return map;
  }, [subjectCurriculum, rawQuestions, sourceFilter, questionStatsMap]);

  const guidedPath = useMemo(() => {
    if (!subjectCurriculum) return null;
    return computeGuidedLearningPath({
      curriculum: subjectCurriculum,
      rawQuestions,
      questionStatsMap,
      readTopicsMap,
      quickChecksMap,
    });
  }, [subjectCurriculum, rawQuestions, questionStatsMap, readTopicsMap, quickChecksMap]);

  const unlockedTopicKeysSet = useMemo(
    () => new Set(guidedPath?.unlockedTopicKeys || []),
    [guidedPath?.unlockedTopicKeys]
  );

  const guidedTopicStatusMap = useMemo(() => {
    const map = {};
    (guidedPath?.flatTopics || []).forEach((item) => {
      map[item.readKey] = item;
    });
    return map;
  }, [guidedPath?.flatTopics]);

  const sm2SessionSummary = useMemo(() => {
    const summary = { easy: 0, good: 0, hard: 0, again: 0, total: 0 };
    Object.values(questionSm2Map).forEach((entry) => {
      if (!entry || typeof entry.quality !== "number") return;
      summary.total += 1;
      if (entry.quality === 5) summary.easy += 1;
      else if (entry.quality === 4) summary.good += 1;
      else if (entry.quality === 3) summary.hard += 1;
      else summary.again += 1;
    });
    return summary;
  }, [questionSm2Map]);

  const availableSourceTiers = useMemo(() => {
    const set = new Set();
    rawQuestions.forEach((q) => {
      if (q.source_tier) set.add(q.source_tier);
    });
    return Array.from(set);
  }, [rawQuestions]);

  const availableQTypes = useMemo(() => {
    const set = new Set();
    rawQuestions.forEach((q) => {
      if (q.q_type) set.add(q.q_type);
    });
    return Array.from(set);
  }, [rawQuestions]);

  // Đếm nhanh số lượng câu đại diện (Giai đoạn 1) và biến thể (Giai đoạn 2) hiện có trong kho
  const roleCounts = useMemo(() => {
    let rep = 0;
    let variant = 0;
    for (const q of rawQuestions) {
      if ((q.question_role || "representative").toLowerCase() === "variant") variant += 1;
      else rep += 1;
    }
    return { rep, variant, all: rawQuestions.length };
  }, [rawQuestions]);

  // Lọc câu hỏi theo Giai đoạn (Tự động / Đại diện / Biến thể / Gộp), Chương, Chuyên đề con, Tầng nguồn, Dạng câu hỏi và Độ khó
  const filteredQuestions = useMemo(() => {
    return filterQuestionsByCriteria(rawQuestions, {
      selectedChapters,
      selectedTopics,
      sourceFilter,
      qTypeFilter,
      difficultyFilter,
      roleFilter: practiceStage === "auto" ? "all" : practiceStage,
    });
  }, [rawQuestions, selectedChapters, selectedTopics, sourceFilter, qTypeFilter, difficultyFilter, practiceStage]);

  // Đếm số nhóm kiến thức duy nhất khi ở chế độ Tự động để thanh Độ phủ và slider không bị phình bởi biến thể
  const filteredGroupsMap = useMemo(() => {
    return indexQuestionGroups(filteredQuestions).groupsByRootId;
  }, [filteredQuestions]);

  const wrongQuestionsList = useMemo(() => {
    return filteredQuestions.filter(q => needsReview(questionStatsMap[q.id] || questionStatsMap[q.question]));
  }, [filteredQuestions, questionStatsMap]);

  const unseenQuestionsList = useMemo(() => {
    return filteredQuestions.filter((q) => {
      // Chế độ "Chưa gặp" chỉ lấy câu đại diện trừ khi người học chủ động lọc riêng biến thể
      if (practiceStage !== "variant" && isVariantQuestion(q)) return false;
      const countMeet = (questionStatsMap[q.id] || questionStatsMap[q.question])?.countMeet || 0;
      return countMeet === 0;
    });
  }, [filteredQuestions, questionStatsMap, practiceStage]);

  const answeredQuestionsCount = useMemo(() => {
    if (practiceStage === "auto") {
      let seenGroups = 0;
      for (const group of filteredGroupsMap.values()) {
        const hasSeen = group.all.some(
          (m) => ((questionStatsMap[m.id] || questionStatsMap[m.question])?.countMeet || 0) > 0
        );
        if (hasSeen) seenGroups += 1;
      }
      return seenGroups;
    }
    return filteredQuestions.filter((q) => {
      const countMeet = (questionStatsMap[q.id] || questionStatsMap[q.question])?.countMeet || 0;
      return countMeet > 0;
    }).length;
  }, [filteredQuestions, filteredGroupsMap, questionStatsMap, practiceStage]);

  const totalFilterUnitsCount = useMemo(() => {
    return practiceStage === "auto" ? filteredGroupsMap.size : filteredQuestions.length;
  }, [practiceStage, filteredGroupsMap.size, filteredQuestions.length]);

  const deepDiveQuestionsList = useMemo(() => {
    return filteredQuestions.filter((q) => Boolean(deepDiveMap[q.id]));
  }, [filteredQuestions, deepDiveMap]);

  // Danh sách câu hỏi đến hạn ôn tập theo thuật toán lặp lại ngắt quãng SM-2
  const dueTodayQuestionsList = useMemo(() => {
    return rankDueQuestions(filteredQuestions, questionStatsMap);
  }, [filteredQuestions, questionStatsMap]);

  // Tính toán phân bố độ chính xác phân cấp Chương ⊃ Chuyên đề để truyền sang Results
  const chapterBreakdown = useMemo(() => {
    return buildHierarchicalBreakdown(questions, quizProgress, subjectCurriculum);
  }, [questions, quizProgress, subjectCurriculum]);

  // Xác định phạm vi phiên vừa làm (Ôn Chuyên đề / Ôn toàn Chương / Thi thử) và bước học lý thuyết tiếp theo
  const sessionScopeInfo = useMemo(() => {
    return resolveSessionScopeAndNextStep({
      curriculum: subjectCurriculum,
      selectedChapters: activeSessionMeta.selectedChapters,
      selectedTopics: activeSessionMeta.selectedTopics,
      studyMode: activeSessionMeta.studyMode,
      practiceMode: activeSessionMeta.practiceMode,
      questions,
    });
  }, [subjectCurriculum, activeSessionMeta, questions]);

  const activeResultTopicCoverage = useMemo(() => {
    if (sessionScopeInfo?.scope?.type !== "topic") return null;
    const key = makeTopicReadKey(sessionScopeInfo.scope.chapter, sessionScopeInfo.scope.topic);
    return topicRepCoverageMap[key] || null;
  }, [sessionScopeInfo, topicRepCoverageMap]);

  const currentMaxSelectCount = useMemo(() => {
    if (practiceMode === "wrong") return wrongQuestionsList.length;
    if (practiceMode === "unseen") return unseenQuestionsList.length;
    if (practiceMode === "deep_dive") return deepDiveQuestionsList.length;
    if (practiceMode === "due_today") return dueTodayQuestionsList.length;
    return totalFilterUnitsCount;
  }, [practiceMode, wrongQuestionsList.length, unseenQuestionsList.length, deepDiveQuestionsList.length, dueTodayQuestionsList.length, totalFilterUnitsCount]);

  // Tự động đồng bộ lại giới hạn slider khi người dùng thay đổi bộ lọc Chương/Nguồn/Chế độ
  useEffect(() => {
    if (currentMaxSelectCount === 0) {
      setSelectedQuestionCount(0);
      return;
    }
    const minCount = Math.min(5, currentMaxSelectCount);
    setSelectedQuestionCount((prev) => {
      if (prev === 0) return Math.min(20, currentMaxSelectCount);
      if (prev > currentMaxSelectCount) return currentMaxSelectCount;
      if (prev < minCount) return minCount;
      return prev;
    });
  }, [currentMaxSelectCount]);

  const handleToggleChapter = (chapterName) => {
    setSelectedTopics([]);
    setSelectedChapters((prev) =>
      prev.includes(chapterName)
        ? prev.filter((c) => c !== chapterName)
        : [...prev, chapterName]
    );
  };

  const handleToggleTopic = (topicName) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName)
        ? prev.filter((t) => t !== topicName)
        : [...prev, topicName]
    );
  };

  // Logic xử lý Shuffle phụ trợ
  const shuffleQuestions = (array, count) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  };

  const startConfiguredSession = useCallback(
    (selectedQuestions, meta = {}) => {
      if (!Array.isArray(selectedQuestions) || selectedQuestions.length === 0) {
        alert("Không có câu hỏi nào thỏa mãn để ôn tập. Vui lòng chọn chế độ hoặc bộ lọc khác.");
        return;
      }

      const nextStudyMode = meta.studyMode || studyMode;
      const nextPracticeMode = meta.practiceMode || practiceMode;
      const nextSelectedChapters = Array.isArray(meta.selectedChapters)
        ? meta.selectedChapters
        : selectedChapters;
      const nextSelectedTopics = Array.isArray(meta.selectedTopics)
        ? meta.selectedTopics
        : selectedTopics;

      setActiveSessionMeta({
        selectedChapters: nextSelectedChapters,
        selectedTopics: nextSelectedTopics,
        studyMode: nextStudyMode,
        practiceMode: nextPracticeMode,
        isGuidedSession: Boolean(meta.isGuidedSession),
      });
      questionSignalsRef.current = {};
      calibratedQuestionsRef.current = new Set();
      setQuestionSm2Map({});
      setSm2Burst(null);
      setFlashcardRatedQuality(null);
      setUnlockedNextTopicInSession(false);
      setIsTimerPaused(false);

      // Xáo trộn ngẫu nhiên thứ tự các đáp án cho từng câu hỏi được chọn để tránh học vẹt
      const questionsWithShuffledOptions = selectedQuestions.map((q) => ({
        ...q,
        options: shuffleQuestions(q.options, q.options.length),
      }));

      activeSessionIdRef.current = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      sessionHistoryIdRef.current = Date.now().toString();
      hasSubmittedSessionRef.current = false;
      syncedAnswersRef.current = new Set();
      activeSessionKeyRef.current = quizSessionStorageKey({
        username: user?.username || "guest",
        subject: decodedSubject,
        studyMode: nextStudyMode,
        practiceMode: nextPracticeMode,
      });
      setRestoredNotice(false);
      setQuestions(questionsWithShuffledOptions);
      setCurrentQuestionIndex(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowResults(false);
      setCorrectAnswers(0);
      setWrongAnswers(0);
      setUnattemptedQuestions(0);
      setTotalTimeSpent(0);
      setTimePerQuestion(0);
      setPoints(0);
      setQuizProgress({});
      setFlaggedQuestions({});
      setFlashcardRevealed(false);
      setExamMapExpanded(false);
      if (nextStudyMode === "exam") {
        // Môn có giáo trình đề cương chính thức áp dụng đúng chuẩn 1 phút/câu (40 câu = 40 phút)
        const totalSecs = subjectCurriculum
          ? Math.max(5, questionsWithShuffledOptions.length) * 60
          : Math.max(15, Math.ceil(questionsWithShuffledOptions.length * 1.2)) * 60;
        setExamTotalDuration(totalSecs);
        setExamTimeLeft(totalSecs);
      } else {
        setExamTotalDuration(0);
        setExamTimeLeft(0);
      }
      setIsConfigured(true);
    },
    [studyMode, practiceMode, selectedChapters, selectedTopics, subjectCurriculum, user?.username, decodedSubject, setPoints]
  );

  const handleStartQuiz = () => {
    if (filteredQuestions.length === 0) {
      alert("Không có câu hỏi nào khớp với bộ lọc hiện tại.");
      return;
    }

    const useBalancedExam =
      studyMode === "exam" &&
      Boolean(subjectCurriculum) &&
      practiceMode === "normal" &&
      selectedTopics.length === 0 &&
      sourceFilter !== "tier4" &&
      qTypeFilter === "all" &&
      difficultyFilter === "all";

    const examRoleFilter =
      practiceStage === "representative" || practiceStage === "variant" ? practiceStage : "all";

    const selectedQuestions = useBalancedExam
      ? buildBalancedExamQuestions({
          rawQuestions: filteredQuestions,
          curriculum: subjectCurriculum,
          selectedChapters,
          questionCount: selectedQuestionCount,
          questionStatsMap,
          roleFilter: examRoleFilter,
        })
      : buildStudySessionQuestions({
          filteredPool: filteredQuestions,
          allQuestions: rawQuestions,
          selectedChapters,
          selectedTopics,
          practiceMode,
          orderMode: studyMode === "exam" ? "random" : orderMode,
          cumulativeReview: studyMode === "exam" ? false : cumulativeReview,
          selectedQuestionCount,
          questionStatsMap,
          deepDiveMap,
          curriculum: subjectCurriculum,
          groupRandomVariant: practiceStage === "auto" && practiceMode === "normal",
          unseenRepresentativeOnly: practiceStage !== "variant",
        });

    startConfiguredSession(selectedQuestions, {
      studyMode,
      practiceMode,
      selectedChapters,
      selectedTopics,
    });
  };

  // Bắt đầu ngay một phiên học theo bộ lọc truyền vào (1-Click từ Lý thuyết / Lộ trình) hoặc danh sách câu chỉ định
  const handleQuickStartQuiz = useCallback(
    (overrides = {}) => {
      if (Array.isArray(overrides.customQuestions) && overrides.customQuestions.length > 0) {
        const nextStudyMode = overrides.studyMode || "practice";
        const nextPracticeMode = overrides.practiceMode || "wrong";
        setStudyMode(nextStudyMode);
        setPracticeMode(nextPracticeMode);
        // Giữ nguyên ngữ cảnh Chương/Chuyên đề của phiên trước khi ôn lại các câu sai trong lượt đó
        startConfiguredSession(overrides.customQuestions, {
          studyMode: nextStudyMode,
          practiceMode: nextPracticeMode,
          selectedChapters: activeSessionMeta.selectedChapters,
          selectedTopics: activeSessionMeta.selectedTopics,
        });
        return;
      }

      const nextChapters = Array.isArray(overrides.chapters) ? overrides.chapters : selectedChapters;
      const nextTopics = Array.isArray(overrides.topics) ? overrides.topics : selectedTopics;
      const nextPracticeMode = overrides.practiceMode || "normal";
      const nextStudyMode = overrides.studyMode || "practice";
      const nextOrderMode = overrides.orderMode || "progressive";
      const nextSourceFilter =
        overrides.sourceFilter || (sourceFilter === "tier4" ? "tier1_2" : sourceFilter);

      setSelectedChapters(nextChapters);
      setSelectedTopics(nextTopics);
      setPracticeMode(nextPracticeMode);
      setStudyMode(nextStudyMode);
      setOrderMode(nextOrderMode);
      setSourceFilter(nextSourceFilter);

      let pool = filterQuestionsByCriteria(rawQuestions, {
        selectedChapters: nextChapters,
        selectedTopics: nextTopics,
        sourceFilter: nextSourceFilter,
        qTypeFilter: "all",
        difficultyFilter: "all",
      });
      // Fallback sang toàn bộ lớp học liệu nếu chuyên đề không có câu ở lớp đang chọn
      if (pool.length === 0) {
        pool = filterQuestionsByCriteria(rawQuestions, {
          selectedChapters: nextChapters,
          selectedTopics: nextTopics,
          sourceFilter: "all",
          qTypeFilter: "all",
          difficultyFilter: "all",
        });
        setSourceFilter("all");
      }

      // Tính số câu mục tiêu thông minh theo Phương án A khi luyện tập trung chuyên đề
      let targetCount;
      let preferUnseenGroups = Boolean(overrides.preferUnseenGroups);
      if (typeof overrides.questionCount === "number" && overrides.questionCount > 0) {
        targetCount = Math.min(overrides.questionCount, pool.length);
      } else if (nextTopics.length > 0) {
        const cov = computeTopicRepCoverage(
          pool,
          nextChapters.length === 1 ? nextChapters[0] : "",
          nextTopics.length === 1 ? nextTopics[0] : "",
          questionStatsMap
        );
        targetCount = resolveTopicPracticeTargetCount({
          totalReps: cov.totalReps,
          unseenReps: cov.unseenReps,
          poolLength: pool.length,
          sizePref: overrides.topicSizePref ?? topicPracticeSizePref,
        });
        preferUnseenGroups = true;
      } else {
        targetCount = Math.min(20, pool.length);
      }
      setSelectedQuestionCount(targetCount);

      const selectedQuestions = buildStudySessionQuestions({
        filteredPool: pool,
        allQuestions: rawQuestions,
        selectedChapters: nextChapters,
        selectedTopics: nextTopics,
        practiceMode: nextPracticeMode,
        orderMode: nextStudyMode === "exam" ? "random" : nextOrderMode,
        cumulativeReview: resolveQuickStartCumulativeReview({
          studyMode: nextStudyMode,
          isGuidedSession: overrides.isGuidedSession,
          selectedTopics: nextTopics,
          cumulativeReview,
          explicitCumulativeReview: overrides.cumulativeReview,
        }),
        selectedQuestionCount: targetCount,
        questionStatsMap,
        deepDiveMap,
        curriculum: subjectCurriculum,
        groupRandomVariant: practiceStage === "auto" && nextPracticeMode === "normal",
        unseenRepresentativeOnly: practiceStage !== "variant",
        preferUnseenGroups,
      });

      startConfiguredSession(selectedQuestions, {
        studyMode: nextStudyMode,
        practiceMode: nextPracticeMode,
        selectedChapters: nextChapters,
        selectedTopics: nextTopics,
        isGuidedSession: Boolean(overrides.isGuidedSession),
      });
    },
    [
      activeSessionMeta.selectedChapters,
      activeSessionMeta.selectedTopics,
      selectedChapters,
      selectedTopics,
      sourceFilter,
      rawQuestions,
      cumulativeReview,
      questionStatsMap,
      topicPracticeSizePref,
      deepDiveMap,
      subjectCurriculum,
      practiceStage,
      startConfiguredSession,
    ]
  );

  // Tự chấm 4 mức SM-2 ngay trên thẻ Flashcard (Quên=1, Khó=3, Ổn=4, Dễ=5), chờ 1.2s rồi tự chuyển thẻ
  const handleFlashcardRate = useCallback(
    async (ratingInput) => {
      const idx = currentQuestionIndex;
      const currQ = questions[idx];
      const quality =
        typeof ratingInput === "number"
          ? ratingInput
          : ratingInput
          ? 4
          : 1;
      const isRemembered = quality >= 3;
      const meta = SM2_RATING_META[quality] || SM2_RATING_META[isRemembered ? 4 : 1];
      if (!currQ) {
        handleNext();
        return;
      }

      cancelAutoNext();
      setFlashcardRatedQuality(quality);
      const alreadySynced = syncedAnswersRef.current.has(idx);
      const thinkingSecs = Math.max(0, Number(timePerQuestion || 0));

      // Học thích nghi ở Flashcard khi người dùng chọn mức khác với mức gợi ý (1 lần/thẻ/phiên)
      let adaptiveNote = "";
      if (!calibratedQuestionsRef.current.has(idx) && quality >= 3) {
        const fcSig = questionSignalsRef.current[idx] || {};
        const suggestedFc = evaluateAutoSm2Quality({
          isCorrect: true,
          thinkingSeconds: thinkingSecs,
          question: currQ,
          studyMode: "flashcard",
          openedTheory: Boolean(fcSig.openedTheory),
          openedAiTutor: Boolean(fcSig.openedAiTutor),
          markedDeepDive: Boolean(deepDiveMap[currQ.id]),
          timingConfig: sm2TimingConfigRef.current,
        });
        if (suggestedFc.quality >= 3 && suggestedFc.quality !== quality) {
          calibratedQuestionsRef.current.add(idx);
          const adaptRes = applyAdaptiveSm2Feedback(sm2TimingConfigRef.current, {
            autoQuality: suggestedFc.quality,
            manualQuality: quality,
            thinkingSeconds: thinkingSecs,
            thresholds: suggestedFc.thresholds,
            hasNonTimeSignal: Boolean(fcSig.openedTheory || fcSig.openedAiTutor || deepDiveMap[currQ.id]),
          });
          if (adaptRes.adjusted) {
            updateSm2TimingConfig(adaptRes.config);
            adaptiveNote = adaptRes.summary;
          }
        }
      }

      setQuestionSm2Map((prev) => ({
        ...prev,
        [idx]: {
          ...meta,
          reason: "Bạn tự đánh giá",
          adaptiveNote,
          isManualOverride: true,
          syncedQuality: quality,
        },
      }));

      if (user?.username) {
        if (!alreadySynced) {
          syncedAnswersRef.current.add(idx);
        }
        fetch("/api/question-stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: user.username,
            subject: decodedSubject,
            sourceMode: "flashcard",
            stats: [
              {
                id: currQ.id,
                question_text: currQ.question,
                isAnswered: true,
                isCorrect: isRemembered,
                isEncountered: true,
                selectedText: meta.label,
                quality,
                thinkingSeconds: thinkingSecs,
                finalizeOnly: alreadySynced,
              },
            ],
          }),
        }).catch(() => {});

        setQuestionStatsMap((prev) => {
          const old = prev[currQ.id] || { countMeet: 0, countCorrect: 0, appears_count: 0, wrong_count: 0 };
          const nextCorrect = alreadySynced
            ? old.countCorrect || 0
            : (old.countCorrect || 0) + (isRemembered ? 1 : -1);
          const sm2Updated = computeSm2Update(old, {
            isCorrect: isRemembered,
            quality,
            guardSameDay: true,
          });
          return {
            ...prev,
            [currQ.id]: {
              ...old,
              ...sm2Updated,
              countMeet: alreadySynced ? old.countMeet || 0 : (old.countMeet || 0) + 1,
              appears_count: alreadySynced ? old.appears_count || 0 : (old.appears_count || 0) + 1,
              countCorrect: nextCorrect,
              wrong_count: nextCorrect < 0 ? -nextCorrect : 0,
            },
          };
        });
      }

      // Chờ tối thiểu 1.2 giây để người dùng thấy rõ mức SM-2 vừa chọn trước khi chuyển sang thẻ tiếp theo
      setAutoNextCountdown(1);
      autoNextTimerRef.current = setTimeout(() => {
        handleNextRef.current?.({ fromAutoNext: true });
      }, 1200);
    },
    [questions, currentQuestionIndex, user?.username, decodedSubject, handleNext, timePerQuestion, cancelAutoNext, deepDiveMap, updateSm2TimingConfig]
  );

  // Luôn giữ tham chiếu tới phiên bản handleFlashcardRate mới nhất cho listener phím tắt 1–4
  handleFlashcardRateRef.current = handleFlashcardRate;

  // Hàm chuyển đổi chế độ làm bài và điều chỉnh slider tương ứng cho đủ cả 5 chế độ
  const handleModeChange = (mode) => {
    setPracticeMode(mode);
    const poolCount =
      mode === "wrong"
        ? wrongQuestionsList.length
        : mode === "unseen"
        ? unseenQuestionsList.length
        : mode === "deep_dive"
        ? deepDiveQuestionsList.length
        : mode === "due_today"
        ? dueTodayQuestionsList.length
        : totalFilterUnitsCount;

    if (mode === "wrong" || mode === "deep_dive") {
      setSelectedQuestionCount(poolCount > 10 ? 10 : poolCount >= 5 ? 5 : poolCount);
    } else {
      setSelectedQuestionCount(poolCount > 20 ? 20 : poolCount);
    }
  };

  // --- CÁC RETURN CÓ ĐIỀU KIỆN PHẢI ĐẶT SAU TẤT CẢ CÁC HOOKS ---

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (rawQuestions.length === 0) {
    return (
      <div className="p-4 sm:p-6 bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-500 animate-pulse">Đang tải ngân hàng câu hỏi...</p>
        </div>
      </div>
    );
  }

  if (!isConfigured) {
    const maxSelectCount = currentMaxSelectCount;
    const totalInFilter = totalFilterUnitsCount;
    const progressPercentage = totalInFilter > 0 ? Math.round((answeredQuestionsCount / totalInFilter) * 100) : 0;
    const showChapterFilter = availableChapters.length > 0;
    const showSourceFilter = availableSourceTiers.length > 1;
    const showTypeFilter = availableQTypes.length > 1;

    return (
      <div className="min-h-screen bg-slate-50 px-3 py-4 sm:p-6 flex flex-col items-center justify-start">
        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg p-4 sm:p-10 transition-all duration-300">
          <h1 className="text-2xl sm:text-4xl font-black text-center text-blue-700 mb-2 uppercase tracking-tight">
            {subjectCurriculum && hubMode === "learn" ? "Học tập theo lộ trình" : "Ôn tập & Luyện thi"}
          </h1>
          <p className="text-center text-slate-600 mb-4 sm:mb-6 font-medium">
            Môn học: <span className="text-blue-900 font-bold">{decodeURIComponent(subject || "")}</span>
          </p>

          {/* Bộ chuyển đổi 2 chế độ rõ ràng sau khi chọn môn (khi môn có giáo trình) */}
          {subjectCurriculum && guidedPath && (
            <div
              role="tablist"
              aria-label="Chọn chế độ học môn này"
              className="mb-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-slate-100 p-1.5 border border-slate-200"
            >
              <button
                type="button"
                role="tab"
                aria-selected={hubMode === "learn"}
                onClick={() => setHubMode("learn")}
                className={`rounded-xl px-4 py-3 text-left transition flex items-start gap-3 ${
                  hubMode === "learn"
                    ? "bg-white text-blue-700 shadow-sm ring-1 ring-blue-200"
                    : "text-slate-600 hover:bg-white/60"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
                    hubMode === "learn" ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  <FaBookOpen />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm sm:text-base font-black leading-tight">
                    Học tập từng bước
                  </span>
                  <span className="block mt-0.5 text-[11px] sm:text-xs font-medium text-slate-500">
                    Lý thuyết → Kiểm tra nhanh → Luyện chuyên đề ({guidedPath.completedTopicsCount}/{guidedPath.totalTopicsCount})
                  </span>
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={hubMode === "review"}
                onClick={() => setHubMode("review")}
                className={`rounded-xl px-4 py-3 text-left transition flex items-start gap-3 ${
                  hubMode === "review"
                    ? "bg-white text-indigo-700 shadow-sm ring-1 ring-indigo-200"
                    : "text-slate-600 hover:bg-white/60"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
                    hubMode === "review" ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  <FaSlidersH />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm sm:text-base font-black leading-tight">
                    Ôn tập tự do
                  </span>
                  <span className="block mt-0.5 text-[11px] sm:text-xs font-medium text-slate-500">
                    Bộ lọc, Ôn thông minh, SM-2 ({dueTodayQuestionsList.length}), Cần củng cố ({wrongQuestionsList.length}), Thi thử
                  </span>
                </span>
              </button>
            </div>
          )}

          {savedSessions.length > 0 && (
            <section aria-label="Tiến trình đang làm dở" className="mb-5 border-y border-blue-100 py-4">
              <h2 className="text-base font-black text-slate-800">Tiến trình đang làm dở</h2>
              <div className="mt-3 space-y-2">
                {savedSessions.map((entry) => (
                  <div key={entry.key} className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5">
                    <p className="min-w-0 flex-1 text-sm font-semibold text-slate-700">
                      {entry.session.studyMode === "exam" ? "Thi thử" : entry.session.studyMode === "flashcard" ? "Flashcard" : "Ôn luyện"} · Câu {entry.session.currentQuestionIndex + 1}/{entry.session.questionKeys.length} · Đã chọn {Object.values(entry.session.quizProgress).filter((item) => item.isAnswered).length} câu
                    </p>
                    <button type="button" onClick={() => applySavedSession(entry)} className="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2">Tiếp tục</button>
                    <button
                      type="button"
                      onClick={() => {
                        removeQuizSession(window.localStorage, entry.key);
                        if (user?.username) {
                          fetch(
                            `/api/quiz-sessions?username=${encodeURIComponent(user.username)}&key=${encodeURIComponent(entry.key)}`,
                            { method: "DELETE" }
                          ).catch(() => {});
                        }
                        setSavedSessions((prev) => prev.filter((item) => item.key !== entry.key));
                      }}
                      className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
                      Xóa tiến trình
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CHẾ ĐỘ HỌC TẬP: Bắt buộc đi từng bước tuần tự, cho phép học lại/luyện lại các chuyên đề cũ */}
          {subjectCurriculum && guidedPath && hubMode === "learn" && (
            <section className="mb-6 space-y-4" aria-label="Lộ trình học tập từng bước">
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-indigo-50/40 to-white p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">
                      Tiến độ lộ trình bắt buộc
                    </p>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900">
                      Hoàn thành {guidedPath.completedTopicsCount}/{guidedPath.totalTopicsCount} chuyên đề ({guidedPath.overallPct}%)
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSm2TimingModal(true)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 transition tabular-nums"
                      title="Cài đặt hệ số thời gian đánh giá SM-2 và tự động thích nghi"
                    >
                      <FaSlidersH className="text-indigo-600" aria-hidden="true" />
                      Thời gian SM-2 ({effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAssessmentModal(true)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition"
                    >
                      <FaChartBar className="text-yellow-300" /> Xuất đánh giá
                    </button>
                  </div>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
                    style={{ width: `${guidedPath.overallPct}%` }}
                  />
                </div>

                {guidedPath.currentStep ? (
                  <div className="rounded-2xl border border-blue-300 bg-white p-4 shadow-sm space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-black uppercase text-white">
                          Vị trí học tiếp theo
                        </span>
                        <p className="mt-1.5 text-xs font-bold text-slate-500">
                          {guidedPath.currentStep.shortTitle}
                        </p>
                        <h3 className="text-base sm:text-lg font-black text-slate-900">
                          Chuyên đề {guidedPath.currentStep.order}: {guidedPath.currentStep.topic}
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-2 shrink-0">
                        {guidedPath.currentStep.currentSubStep === "theory_check" ? (
                          <button
                            type="button"
                            onClick={() =>
                              openTheoryModal(
                                guidedPath.currentStep.chapter,
                                guidedPath.currentStep.topic,
                                "",
                                { guidedMode: true }
                              )
                            }
                            className="min-h-11 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-black text-white shadow-md inline-flex items-center justify-center gap-2 transition"
                          >
                            <FaBookOpen /> Học lý thuyết &amp; Kiểm tra nhanh
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                openTheoryModal(
                                  guidedPath.currentStep.chapter,
                                  guidedPath.currentStep.topic,
                                  "",
                                  { guidedMode: true }
                                )
                              }
                              className="min-h-11 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs sm:text-sm font-black text-amber-950 transition"
                            >
                              Xem lại lý thuyết
                            </button>
                            <div className="flex flex-col items-end gap-1.5">
                              {(() => {
                                const cov = topicRepCoverageMap[makeTopicReadKey(guidedPath.currentStep.chapter, guidedPath.currentStep.topic)];
                                if (!cov || cov.totalReps <= 0) return null;
                                return (
                                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
                                    Đã phủ {cov.seenReps}/{cov.totalReps} câu đại diện
                                  </span>
                                );
                              })()}
                              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                                {[
                                  { value: "smart", label: "Thông minh" },
                                  { value: 15, label: "15" },
                                  { value: 20, label: "20" },
                                  { value: 30, label: "30" },
                                  { value: "all", label: "Tất cả" },
                                ].map((opt) => (
                                  <button
                                    key={String(opt.value)}
                                    type="button"
                                    onClick={() => handleChangeTopicPracticeSizePref(opt.value)}
                                    className={`px-2 py-1 rounded-md font-bold transition ${
                                      topicPracticeSizePref === opt.value
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "text-slate-600 hover:bg-white hover:text-slate-900"
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickStartQuiz({
                                  chapters: [guidedPath.currentStep.chapter],
                                  topics: [guidedPath.currentStep.topic],
                                  practiceMode: "normal",
                                  studyMode: "practice",
                                  orderMode: "progressive",
                                  isGuidedSession: true,
                                })
                              }
                              className="min-h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-black text-white shadow-md inline-flex items-center justify-center gap-2 transition"
                            >
                              <FaPlay className="text-xs" /> Luyện tập chuyên đề này
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Stepper 3 bước cho chuyên đề hiện tại */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs font-bold">
                      <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${
                        guidedPath.currentStep.isTheoryAndCheckDone
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-blue-300 bg-blue-50 text-blue-900"
                      }`}>
                        <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${
                          guidedPath.currentStep.isTheoryAndCheckDone ? "bg-emerald-600" : "bg-blue-600"
                        }`}>
                          {guidedPath.currentStep.isTheoryAndCheckDone ? "✓" : "1"}
                        </span>
                        <span>Đọc lý thuyết</span>
                      </div>
                      <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${
                        guidedPath.currentStep.isTheoryAndCheckDone
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-amber-300 bg-amber-50 text-amber-900"
                      }`}>
                        <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${
                          guidedPath.currentStep.isTheoryAndCheckDone ? "bg-emerald-600" : "bg-amber-500"
                        }`}>
                          {guidedPath.currentStep.isTheoryAndCheckDone ? "✓" : "2"}
                        </span>
                        <span>Kiểm tra nhanh (100%)</span>
                      </div>
                      <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${
                        guidedPath.currentStep.isPracticeDone
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : guidedPath.currentStep.isTheoryAndCheckDone
                          ? "border-blue-300 bg-blue-50 text-blue-900"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}>
                        <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${
                          guidedPath.currentStep.isPracticeDone
                            ? "bg-emerald-600"
                            : guidedPath.currentStep.isTheoryAndCheckDone
                            ? "bg-blue-600"
                            : "bg-slate-400"
                        }`}>
                          {guidedPath.currentStep.isPracticeDone ? "✓" : "3"}
                        </span>
                        <span>Luyện tập chuyên đề</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm sm:text-base font-black text-emerald-900">
                        Chúc mừng! Bạn đã hoàn thành toàn bộ {guidedPath.totalTopicsCount} chuyên đề trong lộ trình.
                      </p>
                      <p className="text-xs font-medium text-emerald-800 mt-0.5">
                        Bạn có thể học lại bất kỳ chuyên đề nào bên dưới hoặc chuyển sang Ôn tập tự do / Thi thử tổng hợp.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHubMode("review")}
                      className="min-h-10 shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs sm:text-sm font-black text-white transition"
                    >
                      Sang Ôn tập &amp; Thi thử
                    </button>
                  </div>
                )}
              </div>

              {/* Danh sách Chương -> Chuyên đề với 3 trạng thái: Hoàn thành / Đang học / Chưa mở khóa */}
              <div className="space-y-3">
                {guidedPath.stages.map((st) => (
                  <div key={st.stage} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`inline-flex h-6 px-2 items-center justify-center rounded-full text-[11px] font-black shrink-0 ${
                            st.stageStatus === "completed"
                              ? "bg-emerald-100 text-emerald-800"
                              : st.stageStatus === "current"
                              ? "bg-blue-600 text-white"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          Ch.{st.stage}
                        </span>
                        <h3 className="text-sm font-black text-slate-900 truncate">{st.shortTitle}</h3>
                      </div>
                      <span className="text-xs font-bold text-slate-600 tabular-nums shrink-0">
                        {st.completedCount}/{st.topics.length} hoàn thành
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {st.topics.map((tp) => {
                        const isLocked = !tp.isUnlocked;
                        const isCurrent = tp.status === "current";
                        return (
                          <div
                            key={tp.readKey}
                            className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                              isCurrent
                                ? "bg-blue-50/60"
                                : isLocked
                                ? "bg-slate-50/60 opacity-75"
                                : "bg-white"
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span
                                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                                  tp.isCompleted
                                    ? "bg-emerald-100 text-emerald-700"
                                    : isCurrent
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                {tp.isCompleted ? (
                                  <FaCheckCircle />
                                ) : isLocked ? (
                                  <FaLock className="text-[10px]" />
                                ) : (
                                  tp.order
                                )}
                              </span>
                              <div className="min-w-0">
                                <p className={`text-sm font-bold leading-snug ${isLocked ? "text-slate-500" : "text-slate-900"}`}>
                                  {tp.topic}
                                </p>
                                <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                                  {tp.isCompleted
                                    ? `Đã hoàn thành · ${tp.coreSeen}/${tp.coreTotal} câu cốt lõi đã gặp`
                                    : isCurrent
                                    ? tp.currentSubStep === "theory_check"
                                      ? "Bước tiếp theo: Đọc lý thuyết & vượt qua Kiểm tra nhanh 100%"
                                      : "Bước tiếp theo: Hoàn thành 1 phiên luyện tập chuyên đề"
                                    : "Hoàn thành chuyên đề trước để mở khóa"}
                                </p>
                              </div>
                            </div>

                            {!isLocked ? (
                              <div className="flex flex-wrap items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    openTheoryModal(st.chapter, tp.topic, "", { guidedMode: true })
                                  }
                                  className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-bold border transition ${
                                    isCurrent && tp.currentSubStep === "theory_check"
                                      ? "bg-blue-600 border-blue-600 text-white hover:bg-blue-700"
                                      : "bg-white border-amber-300 text-amber-900 hover:bg-amber-50"
                                  }`}
                                >
                                  {tp.isCompleted ? "Học lại" : "Lý thuyết"}
                                </button>
                                <button
                                  type="button"
                                  disabled={!tp.isTheoryAndCheckDone && !tp.isCompleted}
                                  title={
                                    !tp.isTheoryAndCheckDone && !tp.isCompleted
                                      ? "Qua 100% Kiểm tra nhanh trong Lý thuyết trước khi luyện tập"
                                      : "Luyện tập câu hỏi chuyên đề này"
                                  }
                                  onClick={() =>
                                    handleQuickStartQuiz({
                                      chapters: [st.chapter],
                                      topics: [tp.topic],
                                      practiceMode: "normal",
                                      studyMode: "practice",
                                      orderMode: "progressive",
                                      isGuidedSession: true,
                                    })
                                  }
                                  className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                                    isCurrent && tp.currentSubStep === "practice"
                                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                      : "bg-slate-800 text-white hover:bg-slate-900"
                                  }`}
                                >
                                  {tp.isCompleted ? "Luyện lại" : "Luyện tập"}
                                </button>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 pl-8 sm:pl-0 shrink-0">
                                <FaLock className="text-[10px]" /> Đang khóa
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Thanh Tổng quan tiến độ gọn & công cụ Ôn tập tự do */}
          {(!subjectCurriculum || hubMode === "review") && (
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
            <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
              <span className="shrink-0 text-[11px] font-black uppercase tracking-wider text-indigo-700">
                Độ phủ
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <span className="shrink-0 text-xs font-black tabular-nums text-slate-800">
                {answeredQuestionsCount}/{totalInFilter}{" "}
                <span className="text-indigo-600">({progressPercentage}%)</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={wrongQuestionsList.length === 0}
                onClick={() => {
                  if (studyMode === "exam") setStudyMode("practice");
                  handleModeChange("wrong");
                }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  studyMode !== "exam" && practiceMode === "wrong"
                    ? "border-rose-500 bg-rose-600 text-white"
                    : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                }`}
              >
                <span>Cần củng cố</span>
                <span className="tabular-nums font-black">{wrongQuestionsList.length}</span>
              </button>
              <button
                type="button"
                disabled={dueTodayQuestionsList.length === 0}
                onClick={() => {
                  if (studyMode === "exam") setStudyMode("practice");
                  handleModeChange("due_today");
                }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  studyMode !== "exam" && practiceMode === "due_today"
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                }`}
              >
                <span>SM-2</span>
                <span className="tabular-nums font-black">{dueTodayQuestionsList.length}</span>
              </button>
              <button
                type="button"
                disabled={deepDiveQuestionsList.length === 0}
                onClick={() => {
                  if (studyMode === "exam") setStudyMode("practice");
                  handleModeChange("deep_dive");
                }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  studyMode !== "exam" && practiceMode === "deep_dive"
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
                }`}
              >
                <span>Đánh dấu</span>
                <span className="tabular-nums font-black">{deepDiveQuestionsList.length}</span>
              </button>
            </div>
          </div>
          )}

          {(!subjectCurriculum || hubMode === "review") && (
          <div className="mb-4 flex flex-wrap justify-stretch sm:justify-end gap-2">
            {subjectCurriculum && (
              <button
                type="button"
                onClick={() =>
                  openTheoryModal(
                    roadmapProgress?.recommendedStep?.chapter || "",
                    roadmapProgress?.recommendedStep?.topic || "",
                    "",
                    { guidedMode: false }
                  )
                }
                className="inline-flex min-h-10 w-full sm:w-auto items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-black shadow-sm transition"
              >
                <FaBookOpen /> Thư viện Lý thuyết &amp; Công thức ({subjectCurriculum.length} Chương · {subjectCurriculum.reduce((acc, st) => acc + (st.topics?.length || 0), 0)} Chuyên đề)
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSm2TimingModal(true)}
              className="inline-flex min-h-10 w-full sm:w-auto items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-800 text-xs sm:text-sm font-black shadow-sm transition tabular-nums"
              title="Cài đặt hệ số thời gian đánh giá SM-2 và tự động thích nghi"
            >
              <FaSlidersH className="text-indigo-600" aria-hidden="true" />
              <span>Thời gian SM-2 ({effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAssessmentModal(true)}
              className="inline-flex min-h-10 w-full sm:w-auto items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-black shadow-sm transition"
            >
              <FaChartBar className="text-yellow-300" /> Xuất báo cáo học tập
            </button>
          </div>
          )}

          <Sm2TimingSettingsModal
            isOpen={showSm2TimingModal}
            onClose={() => setShowSm2TimingModal(false)}
            config={sm2TimingConfig}
            onChangeConfig={handleSm2ConfigChange}
            onResetAdaptive={handleResetAdaptiveTiming}
            onResetAll={handleResetAllTiming}
          />
          <AssessmentExportModal
            isOpen={showAssessmentModal}
            onClose={() => setShowAssessmentModal(false)}
            username={user?.username}
            fullName={user?.fullName || ""}
            subject={decodeURIComponent(subject || "")}
          />
          <TheoryStudyModal
            isOpen={theoryModalState.open}
            onClose={() => setTheoryModalState((prev) => ({ ...prev, open: false }))}
            curriculum={subjectCurriculum || []}
            roadmapProgress={roadmapProgress}
            initialChapter={theoryModalState.chapter}
            initialTopic={theoryModalState.topic}
            readTopicsMap={readTopicsMap}
            onToggleReadTopic={handleToggleReadTopic}
            onPracticeTopic={handleSelectRoadmapTopic}
            onStartPracticeTopic={(ch, tp) =>
              handleQuickStartQuiz({
                chapters: ch ? [ch] : [],
                topics: tp ? [tp] : [],
                practiceMode: "normal",
                studyMode: "practice",
                orderMode: "progressive",
                isGuidedSession: Boolean(theoryModalState.guidedMode),
              })
            }
            inQuizQuickLookup={false}
            guidedMode={Boolean(theoryModalState.guidedMode)}
            unlockedTopicKeys={unlockedTopicKeysSet}
            guidedTopicStatusMap={guidedTopicStatusMap}
            topicPracticeSizePref={topicPracticeSizePref}
            onChangeTopicPracticeSizePref={handleChangeTopicPracticeSizePref}
            topicRepCoverageMap={topicRepCoverageMap}
            subject={decodedSubject}
            username={user?.username || ""}
            isAdmin={Boolean(user?.isAdmin)}
            initialCheckSelections={quickChecksMap}
            onQuickChecksChange={handleQuickChecksChange}
            onSaveTheoryOverride={handleSaveTheoryOverride}
            onResetTheoryOverride={handleResetTheoryOverride}
          />

          {(!subjectCurriculum || hubMode === "review") && (
          <div className="flex flex-col mb-4">
            <div className="space-y-4 border-slate-100">

              {/* 🗂️ BỘ LỌC CHƯƠNG / NGUỒN / DẠNG CÂU HỎI (Ẩn khi Thi thử chuẩn đề cương để tránh nhầm lẫn) */}
              {!(studyMode === "exam" && subjectCurriculum) && (showChapterFilter || showSourceFilter || showTypeFilter) && (
                <div className="p-3 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-expanded={filtersExpanded}
                      onClick={() => setFiltersExpanded((prev) => !prev)}
                      className="flex items-center gap-2 text-slate-800 font-black text-xs sm:text-sm uppercase tracking-wider hover:text-blue-700 transition"
                    >
                      <FaFilter className="text-blue-600" />
                      <span>Bộ lọc Chương, Chuyên đề &amp; độ khó</span>
                      <FaChevronDown className={`text-xs transition-transform ${filtersExpanded ? "rotate-180" : ""}`} />
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      {(selectedChapters.length > 0 || selectedTopics.length > 0 || qTypeFilter !== "all" || difficultyFilter !== "all") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChapters([]);
                            setSelectedTopics([]);
                            setQTypeFilter("all");
                            setDifficultyFilter("all");
                          }}
                          className="text-[11px] font-bold text-slate-600 hover:text-rose-600 underline"
                        >
                          Đặt lại lọc
                        </button>
                      )}
                      <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full tabular-nums">
                        Khớp: {totalInFilter} / {rawQuestions.length} câu
                      </span>
                    </div>
                  </div>

                  {/* Dòng chip tóm tắt ngắn gọn luôn hiển thị khi thu gọn */}
                  {!filtersExpanded && (
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-slate-600">
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">
                        {selectedChapters.length === 0 ? "Tất cả chương" : `${selectedChapters.length} chương`}
                      </span>
                      {selectedTopics.length > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800">
                          {selectedTopics.length} chuyên đề con
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">
                        {sourceFilter === "tier1"
                          ? "Cốt lõi"
                          : sourceFilter === "tier1_2"
                          ? "Giáo trình"
                          : sourceFilter === "core"
                          ? "Đề cương thi"
                          : sourceFilter === "tier4"
                          ? "Mở rộng"
                          : "Tất cả"}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">
                        {orderMode === "progressive" ? "Tuần tự Dễ → Khó" : "Trộn ngẫu nhiên"}
                      </span>
                      {subjectCurriculum && cumulativeReview && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800">
                          Ôn lại 20% chương trước
                        </span>
                      )}
                    </div>
                  )}

                  {filtersExpanded && (
                    <div className="space-y-4 pt-1 border-t border-slate-200/70">

                  {showChapterFilter && (
                    <div>
                      <p className="text-xs font-bold text-slate-500 mb-2 flex items-center gap-1.5">
                        <FaLayerGroup className="text-indigo-500" /> 1. Chọn Chương (bỏ chọn hết = Tất cả chương):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChapters([]);
                            setSelectedTopics([]);
                          }}
                          className={`min-h-11 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                            selectedChapters.length === 0
                              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                              : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                          }`}
                        >
                          Tất cả ({rawQuestions.length})
                        </button>
                        {availableChapters.map((ch) => {
                          const isSelected = selectedChapters.includes(ch.name);
                          return (
                            <button
                              key={ch.name}
                              type="button"
                              onClick={() => handleToggleChapter(ch.name)}
                              className={`min-h-11 px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                                isSelected
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                              }`}
                            >
                              <span>{ch.name}</span>
                              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                                {ch.total}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Chọn Chuyên đề con (Topic) khi đã lọc 1 hoặc nhiều chương */}
                  {selectedChapters.length > 0 && availableTopics.length > 0 && (
                    <div className="pt-2 border-t border-slate-200">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="text-xs font-bold text-slate-500">
                          2. Chọn Chuyên đề trong Chương đã chọn (bỏ chọn hết = Cả chương):
                        </p>
                        {subjectCurriculum && (
                          <button
                            type="button"
                            onClick={() => openTheoryModal(selectedChapters[0], selectedTopics[0] || availableTopics[0]?.name || "")}
                            className="text-xs font-black text-amber-800 hover:text-amber-900 underline"
                          >
                            Mở Lý thuyết &amp; Công thức
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                        <button
                          type="button"
                          onClick={() => setSelectedTopics([])}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                            selectedTopics.length === 0
                              ? "bg-slate-800 text-white border-slate-800"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          Tất cả chuyên đề ({availableTopics.length})
                        </button>
                        {availableTopics.map((tp) => {
                          const isSel = selectedTopics.includes(tp.name);
                          return (
                            <button
                              key={tp.name}
                              type="button"
                              onClick={() => handleToggleTopic(tp.name)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-1 ${
                                isSel
                                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                              }`}
                            >
                              <span>{tp.name}</span>
                              <span className={`text-[10px] px-1 rounded ${isSel ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                                {tp.total}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Chọn loại câu hỏi luyện tập: Tự động / Câu gốc / Câu mở rộng */}
                  {roleCounts.variant > 0 && (
                    <div className="pt-1">
                      <label className="block text-xs font-bold text-slate-500 mb-1.5">
                        Loại câu hỏi luyện tập:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { key: "auto", label: "Tự động (Khuyên dùng)" },
                          { key: "representative", label: `Câu gốc (${roleCounts.rep})` },
                          { key: "variant", label: `Câu mở rộng (${roleCounts.variant})` },
                          { key: "all", label: `Tất cả (${roleCounts.all})` },
                        ].map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setPracticeStage(opt.key)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black border transition ${
                              practiceStage === opt.key
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(showSourceFilter || showTypeFilter) && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      {showSourceFilter && (
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1.5">Phạm vi kiến thức:</label>
                          <select
                            value={sourceFilter}
                            onChange={(e) => setSourceFilter(e.target.value)}
                            className="min-h-11 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold focus:ring-2 focus:ring-blue-400 outline-none"
                          >
                            <option value="tier1">Trọng tâm cốt lõi</option>
                            <option value="tier1_2">Bám sát giáo trình</option>
                            <option value="core">Đề cương ôn thi (5 Chương)</option>
                            <option value="all">Tất cả kiến thức</option>
                            <option value="tier4">Mở rộng ngoài đề cương</option>
                          </select>
                        </div>
                      )}

                      {showTypeFilter && (
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1.5">Dạng câu hỏi:</label>
                          <select
                            value={qTypeFilter}
                            onChange={(e) => setQTypeFilter(e.target.value)}
                            className="min-h-11 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold focus:ring-2 focus:ring-blue-400 outline-none"
                          >
                            <option value="all">Tất cả các dạng câu hỏi</option>
                            <option value="theory">Lý thuyết &amp; Khái niệm</option>
                            <option value="calculation">Bài tập Tính toán (Subnet, Delay, CRC...)</option>
                            <option value="packet_analysis">Phân tích Gói tin &amp; Wireshark</option>
                            <option value="scenario_cli">Tình huống &amp; Cấu hình CLI</option>
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">Mức độ khó:</label>
                        <select
                          value={difficultyFilter}
                          onChange={(e) => setDifficultyFilter(e.target.value)}
                          className="min-h-11 w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold focus:ring-2 focus:ring-blue-400 outline-none"
                        >
                          <option value="all">Tất cả mức độ khó</option>
                          <option value="easy">Dễ (Nhận biết &amp; Nguyên lý gốc)</option>
                          <option value="medium">Trung bình (Thông hiểu &amp; Cơ chế)</option>
                          <option value="hard">Khó (Vận dụng &amp; Tính toán nhiều bước)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Điều khiển Trình tự câu hỏi & Cơ chế Kế thừa cuốn chiếu */}
                  <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-500">Trình tự câu hỏi:</span>
                      <button
                        type="button"
                        onClick={() => setOrderMode("progressive")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black border transition ${
                          orderMode === "progressive"
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-600 border-slate-300 hover:border-indigo-400"
                        }`}
                      >
                        Tuần tự Dễ → Khó
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderMode("random")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black border transition ${
                          orderMode === "random"
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-600 border-slate-300 hover:border-indigo-400"
                        }`}
                      >
                        Trộn ngẫu nhiên
                      </button>
                    </div>

                    {subjectCurriculum && (
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={cumulativeReview}
                          onChange={(e) => setCumulativeReview(e.target.checked)}
                          className="w-4 h-4 accent-blue-600 rounded"
                        />
                        <span>Trộn thêm 20% câu ôn lại từ các chương trước</span>
                      </label>
                    )}
                  </div>
                    </div>
                  )}
                </div>
              )}

              {/* BƯỚC 1: CHỌN HÌNH THỨC HỌC TẬP */}
              <div>
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">1</span>
                  <span className="text-sm font-black text-slate-800">Chọn hình thức học tập</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStudyMode("practice")}
                    className={`min-h-11 rounded-2xl border-2 p-3.5 text-left transition ${
                      studyMode === "practice"
                        ? "border-blue-600 bg-blue-50/60 shadow-sm"
                        : "border-slate-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                      <FaBolt className="text-blue-600 shrink-0" />
                      <span>Luyện tập nhanh</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Chấm đúng/sai ngay và xem giải thích chi tiết từng đáp án.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudyMode("exam");
                      if (subjectCurriculum) {
                        const coreGroupCount = rawQuestions.filter(
                          (q) =>
                            (q.source_tier || "tier1") !== "tier4" && !isVariantQuestion(q)
                        ).length;
                        setPracticeMode("normal");
                        setSourceFilter("core");
                        setSelectedChapters([]);
                        setSelectedTopics([]);
                        setQTypeFilter("all");
                        setDifficultyFilter("all");
                        setSelectedQuestionCount(Math.min(40, coreGroupCount || rawQuestions.length));
                      }
                    }}
                    className={`min-h-11 rounded-2xl border-2 p-3.5 text-left transition ${
                      studyMode === "exam"
                        ? "border-purple-600 bg-purple-50/60 shadow-sm"
                        : "border-slate-200 bg-white hover:border-purple-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                      <FaClock className="text-purple-600 shrink-0" />
                      <span>Thi thử bấm giờ</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {subjectCurriculum
                        ? "Chuẩn 40 câu / 40 phút, dàn đều 5 chương đề cương."
                        : "Đếm ngược thời gian, cắm cờ & chấm điểm cuối giờ."}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudyMode("flashcard")}
                    className={`min-h-11 rounded-2xl border-2 p-3.5 text-left transition ${
                      studyMode === "flashcard"
                        ? "border-teal-600 bg-teal-50/60 shadow-sm"
                        : "border-slate-200 bg-white hover:border-teal-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                      <FaEye className="text-teal-600 shrink-0" />
                      <span>Thẻ ghi nhớ</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Lật thẻ xem đáp án và tự đánh giá mức độ nhớ.
                    </p>
                  </button>
                </div>
              </div>

              {/* BƯỚC 2: CHỌN TẬP CÂU HỎI CẦN ÔN (hoặc tóm tắt cấu trúc đề khi Thi thử chuẩn) */}
              {studyMode === "exam" && subjectCurriculum ? (
                <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-3.5 text-xs sm:text-sm text-purple-900">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black">Cấu trúc đề thi thử chuẩn đề cương</span>
                    <span className="rounded-full bg-purple-600 px-2.5 py-0.5 text-xs font-black text-white tabular-nums">
                      {selectedQuestionCount} câu · {selectedQuestionCount} phút
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-purple-800/90">
                    Đề thi dàn đều 5 chương theo đúng đề cương ôn thi (8 câu/chương), không trùng lặp câu hỏi.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <div className="mb-2.5 flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">2</span>
                      <span className="text-sm font-black text-slate-800">Chọn tập câu hỏi cần ôn</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          key: "normal",
                          label: "Ôn tập thông minh",
                          count: null,
                          disabled: false,
                          activeCls: "border-blue-600 bg-blue-600 text-white shadow-sm",
                          badgeCls: "bg-white/20 text-white",
                          desc: "Ưu tiên các câu hỏi ít gặp và đa dạng cách hỏi để ôn tập hiệu quả.",
                        },
                        {
                          key: "unseen",
                          label: "Chưa gặp",
                          count: unseenQuestionsList.length,
                          disabled: unseenQuestionsList.length === 0,
                          activeCls: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
                          badgeCls: "bg-emerald-100 text-emerald-800",
                          desc:
                            unseenQuestionsList.length === 0
                              ? "Bạn đã gặp hết câu hỏi trong bộ lọc này."
                              : "Chỉ lấy các câu hỏi mới bạn chưa từng làm.",
                        },
                        {
                          key: "wrong",
                          label: "Cần củng cố",
                          count: wrongQuestionsList.length,
                          disabled: wrongQuestionsList.length === 0,
                          activeCls: "border-rose-600 bg-rose-600 text-white shadow-sm",
                          badgeCls: "bg-rose-100 text-rose-800",
                          desc:
                            wrongQuestionsList.length === 0
                              ? "Bạn chưa có câu hỏi nào trả lời sai trong bộ lọc."
                              : "Làm lại các câu đã trả lời sai, ưu tiên câu sai nhiều nhất.",
                        },
                        {
                          key: "due_today",
                          label: "Đến hạn SM-2",
                          count: dueTodayQuestionsList.length,
                          disabled: dueTodayQuestionsList.length === 0,
                          activeCls: "border-indigo-600 bg-indigo-600 text-white shadow-sm",
                          badgeCls: "bg-indigo-100 text-indigo-800",
                          desc:
                            dueTodayQuestionsList.length === 0
                              ? "Không có câu nào đến hạn ôn tập hôm nay."
                              : "Lặp lại ngắt quãng các câu quá hạn hoặc dễ quên theo thuật toán SM-2.",
                        },
                        {
                          key: "deep_dive",
                          label: "Cần tìm hiểu",
                          count: deepDiveQuestionsList.length,
                          disabled: deepDiveQuestionsList.length === 0,
                          activeCls: "border-amber-500 bg-amber-500 text-white shadow-sm",
                          badgeCls: "bg-amber-100 text-amber-900",
                          desc:
                            deepDiveQuestionsList.length === 0
                              ? "Chưa có câu nào được gắn nhãn trong bộ lọc này."
                              : "Ôn lại các câu bạn đã đánh dấu để nghiên cứu sâu.",
                        },
                      ].map((mode) => {
                        const isActive = practiceMode === mode.key;
                        return (
                          <button
                            key={mode.key}
                            type="button"
                            disabled={mode.disabled}
                            onClick={() => handleModeChange(mode.key)}
                            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                              mode.disabled
                                ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                                : isActive
                                  ? mode.activeCls
                                  : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50/40"
                            }`}
                          >
                            <span>{mode.label}</span>
                            {mode.count !== null && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[11px] font-black tabular-nums ${
                                  mode.disabled
                                    ? "bg-slate-200 text-slate-400"
                                    : isActive
                                      ? "bg-white/25 text-white"
                                      : mode.badgeCls
                                }`}
                              >
                                {mode.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs font-medium text-slate-500">
                      {practiceMode === "unseen"
                        ? unseenQuestionsList.length === 0
                          ? "Bạn đã gặp hết câu hỏi trong bộ lọc này."
                          : "Chỉ lấy các câu hỏi mới bạn chưa từng làm."
                        : practiceMode === "wrong"
                          ? wrongQuestionsList.length === 0
                            ? "Bạn chưa có câu hỏi nào trả lời sai trong bộ lọc."
                            : "Làm lại các câu đã trả lời sai, ưu tiên câu sai nhiều nhất."
                          : practiceMode === "due_today"
                            ? dueTodayQuestionsList.length === 0
                              ? "Không có câu nào đến hạn ôn tập hôm nay."
                              : "Lặp lại ngắt quãng các câu quá hạn hoặc dễ quên theo thuật toán SM-2."
                            : practiceMode === "deep_dive"
                              ? deepDiveQuestionsList.length === 0
                                ? "Chưa có câu nào được gắn nhãn trong bộ lọc này."
                                : "Ôn lại các câu bạn đã đánh dấu để nghiên cứu sâu."
                              : "Ưu tiên các câu hỏi ít gặp và đa dạng cách hỏi để ôn tập hiệu quả."}
                    </p>
                  </div>

                  {/* BƯỚC 3: SỐ LƯỢNG CÂU HỎI (Slider + Nút chọn nhanh 1 chạm) */}
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">3</span>
                        <span className="text-sm font-black text-slate-800">Số lượng câu hỏi</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[10, 20, 40].filter((n) => n < maxSelectCount).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setSelectedQuestionCount(preset)}
                            className={`h-7 rounded-full border px-2.5 text-xs font-bold tabular-nums transition ${
                              selectedQuestionCount === preset
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-300 bg-white text-slate-600 hover:border-blue-400"
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                        {maxSelectCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedQuestionCount(maxSelectCount)}
                            className={`h-7 rounded-full border px-2.5 text-xs font-bold tabular-nums transition ${
                              selectedQuestionCount === maxSelectCount
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-300 bg-white text-slate-600 hover:border-blue-400"
                            }`}
                          >
                            Tất cả ({maxSelectCount})
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold tabular-nums text-slate-400">
                        {maxSelectCount === 0 ? 0 : Math.min(5, maxSelectCount)}
                      </span>
                      <input
                        type="range"
                        min={maxSelectCount === 0 ? 0 : Math.min(5, maxSelectCount)}
                        max={maxSelectCount}
                        value={selectedQuestionCount}
                        disabled={maxSelectCount === 0}
                        onChange={(e) => setSelectedQuestionCount(parseInt(e.target.value))}
                        className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-600 disabled:opacity-50"
                      />
                      <span className="shrink-0 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-black tabular-nums text-white shadow-sm">
                        {selectedQuestionCount}/{maxSelectCount}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Thanh hành động dính đáy khung Cấu hình — luôn sẵn sàng bắt đầu không cần cuộn */}
              <div className="sticky bottom-2 z-30 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-3 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs sm:text-sm font-semibold text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-black text-slate-900">Sẵn sàng:</span>
                  <span className="font-black text-blue-700 tabular-nums">{selectedQuestionCount} câu</span>
                  <span>·</span>
                  <span>
                    {studyMode === "exam"
                      ? "Thi thử bấm giờ"
                      : studyMode === "flashcard"
                      ? "Thẻ ghi nhớ"
                      : "Luyện tập nhanh"}
                  </span>
                  {!(studyMode === "exam" && subjectCurriculum) && (
                    <>
                      <span>·</span>
                      <span>
                        {practiceMode === "wrong"
                          ? "Cần củng cố"
                          : practiceMode === "due_today"
                          ? "Đến hạn SM-2"
                          : practiceMode === "unseen"
                          ? "Chưa gặp"
                          : practiceMode === "deep_dive"
                          ? "Cần tìm hiểu"
                          : "Ôn tập thông minh"}
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  disabled={maxSelectCount === 0}
                  className="min-h-11 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-400 disabled:cursor-not-allowed text-white rounded-xl font-black text-sm sm:text-base shadow-md transition flex items-center justify-center gap-2 shrink-0"
                >
                  <FaPlay className="text-xs" />{" "}
                  {studyMode === "exam"
                    ? "BẮT ĐẦU THI THỬ"
                    : studyMode === "flashcard"
                    ? "MỞ BỘ THẺ"
                    : "BẮT ĐẦU NGAY"}
                </button>
              </div>
            </div>
          </div>
          )}

          <div className="border-t pt-4 text-center">
            <span className="text-red-600 font-black text-xs bg-red-50 border border-red-200 rounded px-3 py-1.5 uppercase select-none tracking-wider shadow-inner">
              Chỉ sử dụng nội bộ
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={handleContainerClick} className="min-h-dvh bg-slate-50 px-2 py-1.5 sm:px-4 sm:py-2.5 flex items-start sm:items-center justify-center">
      {!showResults && restoredNotice && (
        <div
          data-quiz-toast="true"
          role="status"
          aria-live="polite"
          className="fixed top-3 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-4 z-50 flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/95 px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-900 shadow-lg backdrop-blur"
        >
          <span className="truncate">Đã khôi phục tiến trình làm dở trên trình duyệt này.</span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={(e) => {
              e.stopPropagation();
              setRestoredNotice(false);
            }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-200/70 transition"
          >
            <FaTimes className="text-[11px]" aria-hidden="true" />
          </button>
        </div>
      )}
      {!showResults ? (() => {
        const progressSeg = computeProgressSegments({
          totalQuestions: questions.length,
          quizProgress,
          studyMode,
          currentQuestionIndex,
        });
        const currQ = questions[currentQuestionIndex];
        const progressTitle =
          studyMode === "practice"
            ? `Câu ${currentQuestionIndex + 1}/${questions.length} · Đúng: ${progressSeg.correctCount} · Sai: ${progressSeg.wrongCount}${progressSeg.otherCount > 0 ? ` · Bỏ qua: ${progressSeg.otherCount}` : ""}`
            : studyMode === "exam"
              ? `Câu ${currentQuestionIndex + 1}/${questions.length} · Đã chọn: ${progressSeg.otherCount}`
              : `Thẻ ${currentQuestionIndex + 1}/${questions.length}`;
        const topicLabel = [currQ?.chapter, currQ?.topic].filter(Boolean).join(" · ") || "Chủ đề và phân loại";

        return (
        <div
          className={`w-full flex flex-col lg:flex-row items-start justify-center gap-4 transition-all duration-300 ${
            isAiTutorOpen && studyMode !== "exam" ? "max-w-[1440px]" : "max-w-5xl"
          }`}
        >
        <div className="relative w-full min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-3 pb-3 pt-3.5 shadow-sm transition-all duration-300 sm:px-6 sm:pb-4 sm:pt-4 sm:shadow-lg">
          {/* Thanh tiến trình mảnh đa màu: xanh lá = đúng, đỏ = sai, xám/tím = bỏ qua/đã chọn */}
          <div
            className="absolute top-0 left-0 right-0 h-2 bg-slate-100 rounded-t-2xl overflow-hidden flex"
            title={progressTitle}
            aria-label={progressTitle}
            role="progressbar"
            aria-valuenow={progressSeg.answeredCount}
            aria-valuemin={0}
            aria-valuemax={Math.max(1, questions.length)}
          >
            {progressSeg.correctPct > 0 && (
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressSeg.correctPct}%` }}
              />
            )}
            {progressSeg.wrongPct > 0 && (
              <div
                className="h-full bg-rose-500 transition-all duration-300"
                style={{ width: `${progressSeg.wrongPct}%` }}
              />
            )}
            {progressSeg.otherPct > 0 && (
              <div
                className={`h-full transition-all duration-300 ${
                  studyMode === "exam"
                    ? "bg-indigo-500"
                    : studyMode === "flashcard"
                      ? "bg-teal-500"
                      : "bg-slate-300"
                }`}
                style={{ width: `${progressSeg.otherPct}%` }}
              />
            )}
          </div>

          {/* 1 hàng Header làm bài duy nhất: gọn gàng trên PC & tối ưu chạm trên Mobile */}
          <div className="mt-0.5 mb-2.5 flex items-center gap-1.5 border-b border-slate-200 pb-2 min-w-0" aria-label="Thanh trạng thái và công cụ làm bài">
            <span
              className="shrink-0 inline-flex h-8 sm:h-9 items-center rounded-full bg-slate-100 px-2.5 text-xs font-black tabular-nums text-slate-700"
              title={progressTitle}
            >
              {currentQuestionIndex + 1}/{questions.length}
            </span>

            {studyMode === "practice" ? (
              <div className="relative group shrink-0">
                <button
                  type="button"
                  aria-pressed={autoNextEnabled}
                  aria-label={`Tự động chuyển câu sau 3 giây: ${autoNextEnabled ? "đang bật" : "đang tắt"}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleAutoNext();
                    cancelAutoNext();
                  }}
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                    autoNextEnabled
                      ? "border-blue-400 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <FaForward aria-hidden="true" />
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none hidden sm:block absolute left-0 top-full mt-1.5 z-50 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  Tự động chuyển câu sau 3s: {autoNextEnabled ? "Đang bật (bấm để tắt)" : "Đang tắt (bấm để bật)"}
                </span>
              </div>
            ) : studyMode === "exam" ? (
              <div className="flex shrink-0 items-center gap-1">
                <span
                  className={`inline-flex h-8 sm:h-9 items-center gap-1 rounded-full border px-2 text-xs font-black tabular-nums ${
                    examTimeLeft <= 60
                      ? "border-red-200 bg-red-50 text-red-700 animate-pulse"
                      : "border-purple-200 bg-purple-50 text-purple-800"
                  }`}
                  title="Thời gian còn lại"
                >
                  <FaClock className="text-[11px]" aria-hidden="true" />
                  {String(Math.floor(examTimeLeft / 60)).padStart(2, "0")}:{String(examTimeLeft % 60).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-pressed={Boolean(flaggedQuestions[currentQuestionIndex])}
                  aria-label={flaggedQuestions[currentQuestionIndex] ? "Bỏ cắm cờ câu này" : "Cắm cờ câu này"}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFlaggedQuestions((prev) => ({ ...prev, [currentQuestionIndex]: !prev[currentQuestionIndex] }));
                  }}
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
                    flaggedQuestions[currentQuestionIndex]
                      ? "border-amber-400 bg-amber-400 text-white"
                      : "border-slate-300 bg-white text-slate-500"
                  }`}
                  title={flaggedQuestions[currentQuestionIndex] ? "Đã cắm cờ" : "Cắm cờ câu hỏi"}
                >
                  <FaFlag aria-hidden="true" />
                </button>
              </div>
            ) : (
              <span className="hidden sm:inline-flex h-9 shrink-0 items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 text-[11px] font-black text-teal-800">
                Thẻ ghi nhớ
              </span>
            )}

            {/* Pill Chủ đề trên PC (giãn đầy khoảng giữa 1 hàng ngang) */}
            {!isEditingHint && (currQ?.chapter || currQ?.topic || currQ?.q_type) ? (
              <button
                type="button"
                aria-expanded={metadataExpanded}
                aria-controls="quiz-question-metadata"
                aria-label={metadataExpanded ? "Thu gọn chủ đề và phân loại" : "Mở rộng chủ đề và phân loại"}
                onClick={(e) => {
                  e.stopPropagation();
                  setMetadataExpanded((prev) => !prev);
                }}
                className="hidden sm:flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-indigo-50 px-3 text-left text-[11px] font-bold text-indigo-900 transition hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
                title={topicLabel}
              >
                <span className="min-w-0 flex-1 truncate">{topicLabel}</span>
                <FaChevronDown
                  aria-hidden="true"
                  className={`shrink-0 text-[10px] transition-transform ${metadataExpanded ? "rotate-180" : ""}`}
                />
              </button>
            ) : (
              <span className="hidden sm:block flex-1" />
            )}

            {/* Cụm công cụ & điều khiển bên phải */}
            <div className="ml-auto sm:ml-0 flex shrink-0 items-center gap-1">
              {!isEditingHint && studyMode !== "exam" && currQ && (
                <button
                  type="button"
                  aria-pressed={isAiTutorOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    cancelAutoNext();
                    const nextOpen = !isAiTutorOpen;
                    if (nextOpen) {
                      const sig = getQuestionSignals(currentQuestionIndex);
                      if (!isAnswered) sig.openedAiTutor = true;
                    }
                    setIsAiTutorOpen(nextOpen);
                  }}
                  className={`flex h-8 sm:h-9 shrink-0 items-center gap-1 rounded-full border px-2 lg:px-2.5 text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${
                    isAiTutorOpen
                      ? "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700"
                      : "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                  }`}
                  title={isAiTutorOpen ? "Ẩn cột AI Gia sư" : "Mở cột AI Gia sư bên phải"}
                >
                  <FaRobot aria-hidden="true" className={isAiTutorOpen ? "text-yellow-300" : "text-indigo-600"} />
                  <span className="hidden lg:inline">Hỏi AI</span>
                </button>
              )}
              {!isEditingHint && subjectCurriculum && studyMode !== "exam" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    cancelAutoNext();
                    setCheatSheetOpen(true);
                  }}
                  className="flex h-8 sm:h-9 shrink-0 items-center gap-1 rounded-full border border-cyan-300 bg-cyan-50 px-2 xl:px-2.5 text-xs font-black text-cyan-900 transition hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-1"
                  title="Mở Bảng công thức nhanh & Máy tính nháp"
                >
                  <FaCalculator aria-hidden="true" className="text-cyan-700" />
                  <span className="hidden xl:inline">Nháp</span>
                </button>
              )}
              {!isEditingHint && subjectCurriculum && studyMode !== "exam" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    cancelAutoNext();
                    const sig = getQuestionSignals(currentQuestionIndex);
                    if (!isAnswered) sig.openedTheory = true;
                    const linkedRefs = subjectCurriculum
                      ? resolveQuestionTheoryRefs(currQ, subjectCurriculum)
                      : [];
                    const primaryRef = linkedRefs[0] || null;
                    openTheoryModal(
                      primaryRef?.chapter || currQ?.chapter || "",
                      primaryRef?.topic || currQ?.topic || "",
                      primaryRef?.anchor || "",
                      { guidedMode: false }
                    );
                  }}
                  className="flex h-8 sm:h-9 shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 lg:px-2.5 text-xs font-black text-amber-900 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1"
                  title="Mở nhanh Bảng Lý thuyết & Công thức của chuyên đề này"
                >
                  <FaBookOpen aria-hidden="true" className="text-amber-600" />
                  <span className="hidden lg:inline">Lý thuyết</span>
                </button>
              )}
              {!isEditingHint && currQ?.id && (
                <button
                  type="button"
                  aria-pressed={Boolean(deepDiveMap[currQ.id])}
                  aria-label={deepDiveMap[currQ.id] ? "Bỏ đánh dấu Cần tìm hiểu thêm" : "Đánh dấu Cần tìm hiểu thêm"}
                  onClick={(e) => handleToggleDeepDive(e, currQ.id)}
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
                    deepDiveMap[currQ.id]
                      ? "border-amber-400 bg-amber-400 text-white"
                      : "border-slate-300 bg-white text-slate-500 hover:border-amber-400 hover:text-amber-700"
                  }`}
                  title={deepDiveMap[currQ.id] ? "Đã gắn: Cần tìm hiểu thêm" : "Cần tìm hiểu thêm"}
                >
                  {deepDiveMap[currQ.id] ? <FaBookmark aria-hidden="true" /> : <FaRegBookmark aria-hidden="true" />}
                </button>
              )}

              <QuestionTimer
                compact={true}
                setTimePerQuestion={setTimePerQuestion}
                isAnswered={studyMode === "practice" ? isAnswered : studyMode === "flashcard" ? flashcardRevealed : false}
                resetTimer={`${activeSessionIdRef.current}-${currentQuestionIndex}`}
                initialSeconds={
                  studyMode === "exam"
                    ? Number(questionSignalsRef.current[currentQuestionIndex]?.thinkingSeconds || quizProgress[currentQuestionIndex]?.timeSpent || 0)
                    : quizProgress[currentQuestionIndex]?.timeSpent || (restoredNotice ? timePerQuestion : 0)
                }
                externalPaused={Boolean(
                  theoryModalState.open ||
                  isAiTutorOpen ||
                  isEditingHint ||
                  editingQuestion ||
                  showHintForm ||
                  showAssessmentModal ||
                  showSm2TimingModal
                )}
                allowManualPause={true}
                onPauseStateChange={handleTimerPauseChange}
              />

              {!isEditingHint && (
                <button
                  type="button"
                  aria-label="Cài đặt thời gian đánh giá SM-2"
                  title={`Cài đặt thời gian SM-2 (hệ số hiện tại: ${effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)`}
                  onClick={(e) => {
                    e.stopPropagation();
                    cancelAutoNext();
                    setShowSm2TimingModal(true);
                  }}
                  className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-200 bg-white text-indigo-700 text-xs transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
                >
                  <FaSlidersH aria-hidden="true" />
                </button>
              )}

              {!isEditingHint && user?.isAdmin && currQ && (
                <div className="hidden sm:flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Chỉnh sửa câu hỏi"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingQuestion(currQ);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 transition hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
                    title="Chỉnh sửa câu hỏi (Admin)"
                  >
                    <FaPen size={12} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Xóa câu hỏi"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteQuestion(currQ.id);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700 transition hover:bg-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-1"
                    title="Xóa câu hỏi (Admin)"
                  >
                    <FaTimesCircle size={13} aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                aria-label="Làm lại từ đầu"
                title="Làm lại từ đầu"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm("Xóa tiến trình phiên này và làm lại từ đầu?")) handleRestartSetup();
                }}
                className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 text-xs transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
              >
                <FaRedoAlt aria-hidden="true" />
              </button>

              {/* Nút bật/tắt chế độ tập trung (ẩn/hiện Header & Footer trang web) */}
              <div className="relative group hidden sm:block shrink-0">
                <button
                  type="button"
                  aria-pressed={focusMode}
                  aria-label={focusMode ? "Hiện Header và Footer trang web" : "Bật chế độ tập trung"}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusMode((prev) => !prev);
                  }}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                    focusMode
                      ? "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                      : "border-indigo-400 bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {focusMode ? <FaExpandAlt aria-hidden="true" /> : <FaCompress aria-hidden="true" />}
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute right-0 top-full mt-1.5 z-50 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  {focusMode ? "Hiện Header & Footer trang web" : "Bật chế độ tập trung (ẩn Header & Footer)"}
                </span>
              </div>

              {/* Nút menu công cụ phụ trên Mobile */}
              <button
                type="button"
                aria-expanded={mobileToolsOpen}
                aria-label="Mở menu tùy chọn khác"
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileToolsOpen((prev) => !prev);
                }}
                className={`flex sm:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs transition ${
                  mobileToolsOpen
                    ? "border-blue-500 bg-blue-600 text-white"
                    : "border-slate-300 bg-white text-slate-600"
                }`}
              >
                <FaBars aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Menu mở rộng gọn trên Mobile (chứa Chủ đề, Ẩn/Hiện Header-Footer, Làm lại, Admin) */}
          {mobileToolsOpen && !isEditingHint && (
            <div className="sm:hidden mb-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2 text-xs">
              {(currQ?.chapter || currQ?.topic || currQ?.q_type) && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {currQ?.chapter && (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">{currQ.chapter}</span>
                  )}
                  {currQ?.topic && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">{currQ.topic}</span>
                  )}
                  {currQ?.q_type && (
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">{currQ.q_type}</span>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusMode((prev) => !prev);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 font-bold text-slate-700"
                >
                  {focusMode ? <FaExpandAlt className="text-[11px]" aria-hidden="true" /> : <FaCompress className="text-[11px]" aria-hidden="true" />}
                  <span>{focusMode ? "Hiện Header/Footer" : "Chế độ tập trung"}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMobileToolsOpen(false);
                    cancelAutoNext();
                    setShowSm2TimingModal(true);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2.5 font-bold text-indigo-700 tabular-nums"
                >
                  <FaSlidersH className="text-[11px]" aria-hidden="true" />
                  <span>Thời gian SM-2 ({effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMobileToolsOpen(false);
                    if (window.confirm("Xóa tiến trình phiên này và làm lại từ đầu?")) handleRestartSetup();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 font-bold text-slate-700"
                >
                  <FaRedoAlt className="text-[11px]" aria-hidden="true" />
                  <span>Làm lại</span>
                </button>
                {user?.isAdmin && currQ && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMobileToolsOpen(false);
                        setEditingQuestion(currQ);
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-100 px-2.5 font-bold text-blue-700"
                    >
                      <FaPen className="text-[11px]" aria-hidden="true" />
                      <span>Sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMobileToolsOpen(false);
                        handleDeleteQuestion(currQ.id);
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-red-100 px-2.5 font-bold text-red-700"
                    >
                      <FaTimesCircle className="text-[11px]" aria-hidden="true" />
                      <span>Xóa</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Panel chi tiết Chủ đề & phân loại khi bấm mở rộng trên PC */}
          {!isEditingHint && metadataExpanded && (
            <div id="quiz-question-metadata" className="mb-2.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-2">
              {currQ?.chapter && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold leading-snug text-indigo-800">
                  Chương: {currQ.chapter}
                </span>
              )}
              {currQ?.topic && (
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold leading-snug text-slate-700">
                  Chuyên đề: {currQ.topic}
                </span>
              )}
              {currQ?.q_type && (
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold leading-snug text-blue-800">
                  {currQ.q_type === "calculation"
                    ? "Tính toán"
                    : currQ.q_type === "packet_analysis"
                    ? "Phân tích gói tin"
                    : currQ.q_type === "scenario_cli"
                    ? "Tình huống thực hành"
                    : "Lý thuyết"}
                </span>
              )}
              {currQ?.difficulty && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold leading-snug text-emerald-800">
                  {currQ.difficulty === "easy" ? "Dễ" : currQ.difficulty === "hard" ? "Khó" : "Trung bình"}
                </span>
              )}
              {currQ?.source_tier && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold leading-snug text-amber-900">
                  {currQ.source_tier === "tier1"
                    ? "Trọng tâm"
                    : currQ.source_tier === "tier2"
                    ? "Giáo trình"
                    : currQ.source_tier === "tier3"
                    ? "Vận dụng"
                    : "Mở rộng"}
                </span>
              )}
              {currQ?._isCumulativeReview && (
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-black leading-snug text-purple-800">
                  Ôn lại chương trước
                </span>
              )}
            </div>
          )}

          {studyMode === "exam" && !isEditingHint && (
            <div className="mb-3 border-y border-slate-200 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-600 uppercase">
                  Câu đã chọn: {Object.keys(quizProgress).filter((k) => quizProgress[k]?.isAnswered).length}/{questions.length}
                </span>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-[11px] font-semibold text-amber-700">
                    Vàng: Cắm cờ | Xanh: Đã chọn
                  </span>
                  <button
                    type="button"
                    onClick={() => setExamMapExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <FaLayerGroup className="text-purple-600 text-[10px]" />
                    <span>{examMapExpanded ? "Thu gọn bản đồ" : `Bản đồ ${questions.length} câu`}</span>
                    <FaChevronDown className={`text-[10px] transition-transform ${examMapExpanded ? "rotate-180" : ""}`} />
                  </button>
                </div>
              </div>
              <div className={`flex gap-1.5 pb-1 ${examMapExpanded ? "flex-wrap max-h-52 overflow-y-auto" : "overflow-x-auto"}`}>
                {questions.map((_, qIdx) => {
                  const answered = Boolean(quizProgress[qIdx]?.isAnswered);
                  const flagged = Boolean(flaggedQuestions[qIdx]);
                  const isCurr = qIdx === currentQuestionIndex;
                  return (
                    <button
                      key={qIdx}
                      type="button"
                      onClick={() => {
                        setCurrentQuestionIndex(qIdx);
                        setSelectedOption(quizProgress[qIdx]?.selectedOption || null);
                        setIsAnswered(false);
                      }}
                      className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-lg text-xs font-black border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isCurr ? "ring-2 ring-blue-500 border-blue-600" : "border-slate-200"
                      } ${
                        flagged
                          ? "bg-amber-400 text-white"
                          : answered
                          ? "bg-emerald-500 text-white"
                          : "bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {editingQuestion && editingQuestion.id === questions[currentQuestionIndex]?.id ? (
            // KHỐI GIAO DIỆN CHỈNH SỬA CÂU HỎI TRỰC TIẾP CỦA ADMIN (Inline Edit)
            <div className="bg-white p-6 rounded-2xl shadow border border-blue-200 mb-6 relative z-10">
              <h3 className="font-bold text-lg mb-4 text-blue-800 flex items-center gap-2">
                <FaPen /> Chỉnh sửa Câu hỏi (Admin)
              </h3>
              <div className="space-y-4">
                <textarea
                  className="w-full p-3 border rounded-lg bg-slate-50 text-black font-medium focus:ring-2 focus:ring-blue-400 outline-none"
                  rows="3"
                  value={editingQuestion.question}
                  onChange={(e) => setEditingQuestion({...editingQuestion, question: e.target.value})}
                />
                {editingQuestion.options.map((opt, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <input
                      type="radio"
                      name="correct_answer"
                      checked={editingQuestion.answer === opt}
                      onChange={() => setEditingQuestion({...editingQuestion, answer: opt})}
                      className="w-5 h-5 cursor-pointer accent-blue-600"
                    />
                    <input
                      type="text"
                      className="flex-1 p-2 border rounded-lg bg-slate-50 focus:ring-2 focus:ring-blue-400 outline-none"
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...editingQuestion.options];
                        newOpts[i] = e.target.value;
                        let newAnswer = editingQuestion.answer;
                        if (editingQuestion.answer === opt) newAnswer = e.target.value;
                        setEditingQuestion({...editingQuestion, options: newOpts, answer: newAnswer});
                      }}
                    />
                  </div>
                ))}

                {/* Quản lý hình ảnh đính kèm câu hỏi (Inline Admin Edit) */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-slate-600">Hình ảnh đính kèm ({(editingQuestion.images || []).length})</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingQuestion({
                          ...editingQuestion,
                          images: [
                            ...(editingQuestion.images || []),
                            { url: "", caption: "", alt: "Hình minh họa câu hỏi", placement: "question" },
                          ],
                        })
                      }
                      className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold hover:bg-indigo-100"
                    >
                      + Thêm ảnh
                    </button>
                  </div>
                  {(editingQuestion.images || []).map((img, imgIdx) => (
                    <div key={imgIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 items-center">
                      <input
                        type="text"
                        placeholder="/images/questions/mmt/..."
                        value={img.url || ""}
                        onChange={(e) => {
                          const next = [...(editingQuestion.images || [])];
                          next[imgIdx] = { ...next[imgIdx], url: e.target.value };
                          setEditingQuestion({ ...editingQuestion, images: next });
                        }}
                        className="sm:col-span-5 p-1.5 border rounded bg-white text-xs text-black"
                      />
                      <input
                        type="text"
                        placeholder="Chú thích ảnh"
                        value={img.caption || ""}
                        onChange={(e) => {
                          const next = [...(editingQuestion.images || [])];
                          next[imgIdx] = { ...next[imgIdx], caption: e.target.value, alt: e.target.value || "Hình minh họa" };
                          setEditingQuestion({ ...editingQuestion, images: next });
                        }}
                        className="sm:col-span-4 p-1.5 border rounded bg-white text-xs text-black"
                      />
                      <select
                        value={img.placement || "question"}
                        onChange={(e) => {
                          const next = [...(editingQuestion.images || [])];
                          next[imgIdx] = { ...next[imgIdx], placement: e.target.value };
                          setEditingQuestion({ ...editingQuestion, images: next });
                        }}
                        className="sm:col-span-2 p-1.5 border rounded bg-white text-xs text-black"
                      >
                        <option value="question">Đề bài</option>
                        <option value="hint">Gợi ý</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (editingQuestion.images || []).filter((_, i) => i !== imgIdx);
                          setEditingQuestion({ ...editingQuestion, images: next });
                        }}
                        className="sm:col-span-1 p-1.5 bg-red-100 text-red-700 rounded text-xs font-bold hover:bg-red-200"
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveEdit} className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition">Lưu thay đổi</button>
                <button onClick={() => setEditingQuestion(null)} className="px-6 py-2 bg-slate-300 text-slate-800 font-bold rounded-lg hover:bg-slate-400 transition">Hủy</button>
              </div>
            </div>
          ) : isEditingHint ? (
            // KHỐI GIAO DIỆN CHỈNH SỬA HINT & HIGHLIGHT V3 (MỚI TRIỂN KHAI)
            <div className="flex flex-col gap-6 text-left">
              {/* Sticky Formatting Toolbar cố định — Tối ưu Mobile, chặn cướp selection */}
              <div className="sticky top-0 z-50 flex flex-wrap items-center gap-1.5 p-3 bg-slate-800 rounded-xl shadow-lg select-none"
                onMouseDown={(e) => e.preventDefault()}
                onTouchStart={(e) => e.preventDefault()}
              >
                <span className="text-white text-[10px] sm:text-xs font-black mr-2 tracking-wider">ĐỊNH DẠNG:</span>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={(e) => e.preventDefault()}
                  onClick={() => applyHighlight("strong")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-black text-xs transition"
                  title="In đậm (Ctrl+B)">B</button>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={(e) => e.preventDefault()}
                  onClick={() => applyHighlight("red")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-red-400 rounded-lg font-black text-xs transition"
                  title="Chữ đỏ">Red</button>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={(e) => e.preventDefault()}
                  onClick={() => applyHighlight("u")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-black text-xs underline transition"
                  title="Gạch chân (Ctrl+U)">U</button>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={(e) => e.preventDefault()}
                  onClick={() => applyHighlight("s")}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-black text-xs line-through transition"
                  title="Gạch ngang">S</button>
                <div className="w-[1px] h-5 bg-slate-600 mx-1"></div>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={(e) => e.preventDefault()}
                  onClick={clearHighlight}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-emerald-400 rounded-lg font-bold text-xs transition"
                  title="Xóa định dạng">Clear</button>
                <div className="w-[1px] h-5 bg-slate-600 mx-1"></div>
                <button
                  type="button"
                  disabled={aiGeneratingHint}
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={(e) => e.preventDefault()}
                  onClick={handleGenerateAiHintV3}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-black text-xs transition flex items-center gap-1.5 disabled:opacity-60"
                  title="AI tự tạo giải thích cho cả 4 phương án"
                >
                  <FaRobot className="text-[11px]" />
                  {aiGeneratingHint ? "AI đang viết..." : "AI tạo gợi ý 4 phương án"}
                </button>
                <span className="text-slate-400 text-[9px] ml-auto hidden sm:inline">Bôi đen chữ → nhấn nút định dạng</span>
              </div>
              {aiHintError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                  {aiHintError}
                </div>
              )}

              {/* 1. Phần Câu hỏi chỉnh sửa */}
              <div className="p-5 sm:p-6 bg-amber-50/50 border border-amber-200 rounded-2xl shadow-sm leading-relaxed relative">
                <div className="absolute top-2 right-2 px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] sm:text-xs font-black rounded-full select-none">
                  Chế độ chỉnh sửa Highlight
                </div>
                <div className="text-lg sm:text-xl leading-relaxed flex flex-col gap-2">
                  <span className="text-black font-black text-2xl mr-2 shrink-0 select-none">Câu {currentQuestionIndex + 1}:</span>
                  {/* Sử dụng component con EditableContent được bọc React.memo để ngăn chặn re-render mất con trỏ chuột */}
                  <EditableContent 
                    id="question-text-content-edit"
                    className="text-blue-950 font-normal outline-none border-b border-dashed border-amber-300 focus:border-amber-500 w-full min-h-[1.5em] px-2 py-1 bg-white rounded shadow-inner"
                    initialHtml={parseHint(questions[currentQuestionIndex]?.hint_text, questions[currentQuestionIndex]).question_highlight}
                  />
                </div>
                <p className="text-[10px] sm:text-[11px] text-amber-600 mt-3 font-extrabold select-none leading-normal">
                  * HƯỚNG DẪN HIGHLIGHT: Bạn hãy bôi đen chữ trong câu hỏi để áp dụng các định dạng (In đậm, Chữ đỏ, Gạch chân, Gạch ngang) từ Floating Toolbar xuất hiện.
                </p>
              </div>

              {/* 2. Phần 4 Options & 4 Textareas */}
              <div className="space-y-6">
                {questions[currentQuestionIndex]?.options?.map((option, index) => {
                  const isCorrect = option === questions[currentQuestionIndex].answer;
                  const parsedData = parseHint(questions[currentQuestionIndex]?.hint_text, questions[currentQuestionIndex]);
                  return (
                    <div key={option} className="flex flex-col gap-3 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm relative">
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full font-black border transition-all duration-300 shrink-0 shadow-sm ${isCorrect ? "bg-green-600 text-white border-green-600 shadow-green-100" : "bg-white text-blue-600 border-blue-100"}`}>
                          {optionPrefixes[index]}
                        </span>
                        {/* Sử dụng component con EditableContent được bọc React.memo để ngăn chặn re-render mất con trỏ chuột */}
                        <EditableContent 
                          id={`option-text-edit-${index}`} 
                          className="flex-1 leading-snug font-normal outline-none border-b border-dashed border-amber-300 focus:border-amber-500 p-2 bg-white rounded shadow-inner"
                          initialHtml={parsedData.options[index]?.text || option}
                        />
                      </div>
                      
                      {/* Textarea nhập hint giải thích riêng cho từng option */}
                      <div className="mt-1 ml-12">
                        <label className="block text-[11px] sm:text-xs font-black text-slate-500 mb-1.5 flex items-center gap-1.5 select-none">
                          <FaBookOpen className="text-blue-500" /> Giải thích gợi ý cho phương án {optionPrefixes[index]} {isCorrect && <span className="text-emerald-600 font-black">(Đáp án đúng)</span>}
                        </label>
                        <textarea
                          className="w-full p-3 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-400 outline-none text-slate-800 text-sm font-medium shadow-inner transition"
                          rows="2"
                          placeholder={`Giải thích tại sao phương án ${optionPrefixes[index]} đúng/sai...`}
                          value={hintInputs[index] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setHintInputs(prev => {
                              const next = [...prev];
                              next[index] = val;
                              return next;
                            });
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 3. Nút Lưu / Hủy dính gọn ở đáy màn hình */}
              <div className="sticky bottom-0 z-40 mt-4 flex gap-3 p-3.5 bg-white/95 backdrop-blur border-t border-amber-200 rounded-2xl shadow-lg select-none">
                <button 
                  onClick={handleSubmitHint} 
                  disabled={isSubmittingHint}
                  className="flex-1 py-3 px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-black text-base shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 transform active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingHint ? "Đang lưu thay đổi..." : "Lưu thay đổi"}
                </button>
                <button 
                  onClick={() => { setIsEditingHint(false); setToolbarState(prev => ({ ...prev, show: false })); }} 
                  className="py-3 px-6 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-black text-base shadow-md transition-all duration-300 flex items-center justify-center gap-2 transform active:scale-95 cursor-pointer"
                >
                  Hủy bỏ
                </button>
              </div>
            </div>
          ) : (
            // KHỐI RENDER MẶC ĐỊNH KHI KHÔNG TRONG CHẾ ĐỘ CHỈNH SỬA
            <>
              <div className="relative mb-2.5 select-text border-b border-slate-200 pb-2.5 text-left leading-relaxed group">
                <div className="text-[15px] leading-6 sm:text-lg sm:leading-snug">
                  <span className="mr-1.5 select-none font-black text-slate-950">Câu {currentQuestionIndex + 1}:</span>
                  {(studyMode === "practice" && isAnswered) || (studyMode === "flashcard" && flashcardRevealed) ? (
                    <RichContent
                      content={parseHint(questions[currentQuestionIndex]?.hint_text, questions[currentQuestionIndex]).question_highlight}
                      className="text-blue-950 font-normal"
                    />
                  ) : (
                    <RichContent
                      content={questions[currentQuestionIndex]?.question_text || rawQuestionText}
                      hideHighlights={true}
                      className="text-blue-950 font-normal"
                    />
                  )}
                </div>
                <QuestionImageGallery
                  images={questions[currentQuestionIndex]?.images}
                  placement="question"
                />
              </div>

              {studyMode === "flashcard" && (
                <div className="mb-3">
                  <button
                    type="button"
                    onClick={() => setFlashcardRevealed((prev) => !prev)}
                    className="min-h-12 w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-700 text-white font-black text-sm sm:text-base shadow flex items-center justify-center gap-2 transition"
                  >
                    {flashcardRevealed ? <FaEyeSlash /> : <FaEye />}
                    {flashcardRevealed ? "Ẩn đáp án & giải thích" : "Lật xem đáp án và giải thích"}
                  </button>
                  {flashcardRevealed && questions[currentQuestionIndex] && (() => {
                    const currFcQ = questions[currentQuestionIndex];
                    const fcSig = questionSignalsRef.current[currentQuestionIndex] || {};
                    const suggestedFc = evaluateAutoSm2Quality({
                      isCorrect: true,
                      thinkingSeconds: Number(timePerQuestion || 0),
                      question: currFcQ,
                      studyMode: "flashcard",
                      openedTheory: Boolean(fcSig.openedTheory),
                      openedAiTutor: Boolean(fcSig.openedAiTutor),
                      markedDeepDive: Boolean(deepDiveMap[currFcQ.id]),
                      timingConfig: sm2TimingConfig,
                    });
                    const fcOptions = [
                      { keyNum: "1", quality: 1, label: "Quên", sub: "1 ngày", cls: "border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800", activeCls: "bg-rose-600 border-rose-700 text-white shadow-md ring-2 ring-rose-400 ring-offset-1" },
                      { keyNum: "2", quality: 3, label: "Khó", sub: "Chậm nhịp", cls: "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900", activeCls: "bg-amber-500 border-amber-600 text-slate-950 shadow-md ring-2 ring-amber-400 ring-offset-1" },
                      { keyNum: "3", quality: 4, label: "Ổn", sub: "Chuẩn SM-2", cls: "border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-800", activeCls: "bg-blue-600 border-blue-700 text-white shadow-md ring-2 ring-blue-400 ring-offset-1" },
                      { keyNum: "4", quality: 5, label: "Dễ", sub: "Nhớ nhanh", cls: "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800", activeCls: "bg-emerald-600 border-emerald-700 text-white shadow-md ring-2 ring-emerald-400 ring-offset-1" },
                    ];
                    return (
                      <div className="mt-2.5 space-y-1.5" data-sm2-bar="true">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {fcOptions.map((opt) => {
                            const isSelected = flashcardRatedQuality === opt.quality;
                            const isSuggested = flashcardRatedQuality === null && suggestedFc.quality === opt.quality;
                            return (
                              <button
                                key={opt.quality}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => handleFlashcardRate(opt.quality)}
                                className={`relative min-h-14 rounded-xl border-2 px-2.5 py-2 text-center transition flex flex-col items-center justify-center ${
                                  isSelected ? opt.activeCls : opt.cls
                                } ${isSuggested ? "ring-2 ring-offset-1 ring-indigo-500 shadow-sm" : ""}`}
                              >
                                {isSuggested && (
                                  <span className="absolute -top-2.5 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-black uppercase text-white shadow-sm">
                                    Gợi ý
                                  </span>
                                )}
                                <kbd className={`absolute left-1.5 top-1.5 rounded px-1 py-0.2 text-[10px] font-black border ${
                                  isSelected ? "bg-white/20 border-white/40 text-inherit" : "bg-white/80 border-slate-300 text-slate-600"
                                }`}>
                                  {opt.keyNum}
                                </kbd>
                                <span className="font-black text-xs sm:text-sm leading-tight">{opt.label}</span>
                                <span className="text-[10px] font-semibold opacity-85">
                                  {isSelected ? "Đang chuyển..." : opt.sub}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {flashcardRatedQuality !== null && (
                          <p className="text-center text-[11px] font-bold text-indigo-700">
                            Đã ghi nhận đánh giá · đang chuyển thẻ sau 1 giây... (bấm 1–4 để đổi mức)
                          </p>
                        )}
                      </div>
                    );
                  })()}
                  {questions[currentQuestionIndex] && (
                    <FeynmanCheckBox
                      compact
                      subject={decodedSubject}
                      title={questions[currentQuestionIndex].question_text || questions[currentQuestionIndex].question || ""}
                      referenceContent={[
                        `Đáp án đúng: ${questions[currentQuestionIndex].answer || ""}`,
                        questions[currentQuestionIndex].hint_text || "",
                      ].join("\n")}
                      username={user?.username || "guest"}
                      fullName={user?.fullName || ""}
                    />
                  )}
                </div>
              )}

              <div
                key={`${currentQuestionIndex}:${questions[currentQuestionIndex]?.id}`}
                ref={markOptionsShown}
                className="mt-2.5 space-y-2"
              >
                {questions[currentQuestionIndex]?.options?.map((option, index) => {
                  const isCorrect = option === questions[currentQuestionIndex].answer;
                  const parsedHintData = parseHint(questions[currentQuestionIndex]?.hint_text, questions[currentQuestionIndex]);
                  const showReveal = (studyMode === "practice" && isAnswered) || (studyMode === "flashcard" && flashcardRevealed);
                  const isExamPicked = studyMode === "exam" && (quizProgress[currentQuestionIndex]?.selectedOption === option || selectedOption === option);
                  const isPending = pendingClick?.index === index && !showReveal;
                  const isKeyboardFocused =
                    focusedOptionIndex === index &&
                    (studyMode === "exam" || (studyMode === "practice" && !isAnswered));
                  const optionHintText = parsedHintData.options[index]?.hint;
                  const canExpandHint = showReveal && (Boolean(optionHintText) || isCorrect);
                  const isHintOpen = canExpandHint && Boolean(expandedOptionHints[index]);

                  const toggleOptionHint = (e) => {
                    e.stopPropagation();
                    cancelAutoNext();
                    const willOpen = !expandedOptionHints[index];
                    if (willOpen && studyMode === "practice" && isAnswered) {
                      const sig = getQuestionSignals(currentQuestionIndex);
                      sig.openedExplanation = true;
                      recomputeAutoSm2ForIndex(currentQuestionIndex);
                    }
                    setExpandedOptionHints((prev) => ({
                      ...prev,
                      [index]: willOpen,
                    }));
                  };

                  return (
                    <div key={option} className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        data-keyboard-focused={isKeyboardFocused ? "true" : undefined}
                        aria-pressed={isPending || selectedOption === option || isExamPicked}
                        aria-expanded={canExpandHint ? isHintOpen : undefined}
                        onClick={(e) => {
                          if (canExpandHint) {
                            toggleOptionHint(e);
                          } else if (studyMode === "exam" || (studyMode === "practice" && !isAnswered)) {
                            if (!confirmOption(index)) {
                              setFocusedOptionIndex(null);
                              return;
                            }
                            handleAnswer(option);
                          }
                        }}
                        className={`relative flex min-h-[46px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[14px] font-normal leading-snug transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 sm:min-h-[50px] sm:gap-3 sm:px-4 sm:py-2.5 sm:text-base ${showReveal && isCorrect
                            ? "bg-green-600 text-white border-green-600 shadow-green-100"
                            : showReveal && option === selectedOption
                              ? "bg-red-600 text-white border-red-600 shadow-red-100"
                              : isExamPicked
                                ? `bg-purple-600 text-white border-purple-600 shadow-purple-100${isKeyboardFocused ? " ring-2 ring-blue-500 ring-offset-2" : ""}`
                                : isKeyboardFocused || isPending
                                  ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500 ring-offset-1 text-slate-900 shadow-sm"
                                  : "bg-slate-50 hover:bg-blue-50 hover:border-blue-300 focus:bg-blue-50 text-slate-800 border-slate-200 hover:shadow-sm"
                          }`}
                      >
                        <span className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-sm font-black transition ${showReveal && isCorrect
                            ? "bg-white text-green-600 border-white font-extrabold"
                            : showReveal && option === selectedOption
                              ? "bg-white text-red-600 border-white font-extrabold"
                              : isExamPicked
                                ? "bg-white text-purple-600 border-white font-extrabold"
                                : isKeyboardFocused || isPending
                                  ? "bg-blue-600 text-white border-blue-600 font-extrabold"
                                  : "bg-white text-blue-600 border-blue-100"
                          }`}>
                          {optionPrefixes[index]}
                        </span>
                        <span id={`option-text-${index}`} className={`flex-1 min-w-0 leading-snug ${isPending ? "pb-3" : ""}`}>
                          {showReveal ? (
                            <RichContent content={parsedHintData.options[index]?.text || option} />
                          ) : (
                            <RichContent content={option} hideHighlights={true} />
                          )}
                        </span>
                        {isPending && (
                          <span className="absolute inset-x-0 bottom-0 text-center text-[11px] font-semibold text-blue-800" role="status">Chạm lại để xác nhận</span>
                        )}
                        {isKeyboardFocused && !canExpandHint && (
                          <span className="hidden sm:inline-flex shrink-0 items-center rounded-md border border-blue-200 bg-white/90 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                            Enter / Space
                          </span>
                        )}
                        {canExpandHint && (
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold transition ${
                              showReveal && (isCorrect || option === selectedOption)
                                ? "bg-white/20 text-white"
                                : "bg-slate-200/80 text-slate-600"
                            }`}
                            title={isHintOpen ? "Thu gọn giải thích" : "Mở xem giải thích"}
                          >
                            <span className="hidden sm:inline">{isHintOpen ? "Ẩn" : "Giải thích"}</span>
                            <FaChevronDown
                              aria-hidden="true"
                              className={`text-[10px] transition-transform duration-200 ${isHintOpen ? "rotate-180" : ""}`}
                            />
                          </span>
                        )}
                      </button>

                      {/* Khối giải thích chỉ hiển thị khi người dùng bấm mở rộng trên từng đáp án */}
                      {isHintOpen && isCorrect && (
                        <div
                          data-option-hint-panel="true"
                          className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-left text-sm relative z-10 shadow-sm leading-relaxed"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-extrabold text-emerald-800 flex items-center gap-1.5 text-xs sm:text-sm">
                              <FaBookOpen className="text-emerald-600" /> Gợi ý giải thích đáp án
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartEditHint();
                              }}
                              className="inline-flex min-h-8 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                            >
                              <FaPen size={10} /> Sửa gợi ý &amp; Highlight
                            </button>
                          </div>
                          <div>
                            {optionHintText ? (
                              <RichContent
                                as="div"
                                content={optionHintText}
                                className="text-slate-800 font-medium whitespace-pre-line leading-relaxed text-sm"
                              />
                            ) : (
                              <p className="text-slate-500 italic font-bold text-xs">Chưa có gợi ý nào</p>
                            )}
                            <QuestionImageGallery
                              images={questions[currentQuestionIndex]?.images}
                              placement="hint"
                            />
                          </div>
                        </div>
                      )}

                      {isHintOpen && !isCorrect && optionHintText && (
                        <div
                          data-option-hint-panel="true"
                          className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left text-sm relative z-10 shadow-sm leading-relaxed"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-700 flex items-center gap-1.5 text-xs sm:text-sm">
                              <FaBookOpen className="text-blue-500" /> Giải thích vì sao sai
                            </span>
                          </div>
                          <RichContent
                            as="div"
                            content={optionHintText}
                            className="text-slate-700 font-medium whitespace-pre-line leading-relaxed text-sm"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {studyMode === "practice" && isAnswered && sm2Burst && createPortal(
                <div
                  role="status"
                  className={autoNextEnabled ? "sm2-focus" : "sm2-focus sm2-manual"}
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) setSm2Burst(null);
                  }}
                >
                  {!autoNextEnabled && (
                    <button
                      type="button"
                      aria-label="Đóng đánh giá SM-2"
                      className="pointer-events-auto absolute inset-0 z-10 cursor-pointer"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSm2Burst(null);
                      }}
                    />
                  )}
                  <div data-tone={sm2Burst.tone} className="sm2-burst relative grid h-40 w-40 select-none place-items-center rounded-full border-[3px] border-white text-white sm:h-48 sm:w-48">
                    <span className="absolute top-[12%] text-xs font-bold tracking-widest">SM-2</span>
                    <span aria-hidden="true" className="text-6xl font-bold leading-none sm:text-7xl">
                      {{ emerald: "★", blue: "✓", amber: "◆", rose: "↻" }[sm2Burst.tone]}
                    </span>
                    <strong className="absolute bottom-[9%] text-3xl leading-none sm:text-4xl">
                      {sm2Burst.quality <= 1 ? "Quên" : sm2Burst.shortLabel}
                    </strong>
                  </div>
                </div>,
                document.body
              )}

              {/* Thẻ đánh giá Auto-SM-2 nổi bật & đổi nhanh bằng phím 1–4 sau khi trả lời */}
              {studyMode === "practice" && isAnswered && !isEditingHint && questionSm2Map[currentQuestionIndex] && (() => {
                const sm2Info = questionSm2Map[currentQuestionIndex];
                const cardTheme =
                  sm2Info.tone === "emerald"
                    ? "bg-emerald-50/90 border-emerald-300 border-l-emerald-600"
                    : sm2Info.tone === "blue"
                    ? "bg-blue-50/90 border-blue-300 border-l-blue-600"
                    : sm2Info.tone === "amber"
                    ? "bg-amber-50/90 border-amber-300 border-l-amber-500"
                    : "bg-rose-50/90 border-rose-300 border-l-rose-600";
                const badgeTone =
                  sm2Info.tone === "emerald"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : sm2Info.tone === "blue"
                    ? "bg-blue-600 text-white shadow-sm"
                    : sm2Info.tone === "amber"
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "bg-rose-600 text-white shadow-sm";
                const quickChoices = [
                  { keyNum: "1", q: 1, label: "Quên", activeCls: "bg-rose-600 text-white border-rose-700 ring-2 ring-rose-400 ring-offset-1 shadow-sm" },
                  { keyNum: "2", q: 3, label: "Khó", activeCls: "bg-amber-500 text-slate-950 border-amber-600 ring-2 ring-amber-400 ring-offset-1 shadow-sm" },
                  { keyNum: "3", q: 4, label: "Ổn", activeCls: "bg-blue-600 text-white border-blue-700 ring-2 ring-blue-400 ring-offset-1 shadow-sm" },
                  { keyNum: "4", q: 5, label: "Dễ", activeCls: "bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-400 ring-offset-1 shadow-sm" },
                ];
                return (
                  <div
                    data-sm2-bar="true"
                    onClick={(e) => e.stopPropagation()}
                    className={`mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-l-4 px-3.5 py-2.5 text-xs shadow-sm transition-colors ${cardTheme}`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-black uppercase tracking-wide text-slate-700">
                          Mức ghi nhớ SM-2:
                        </span>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs sm:text-sm font-black ${badgeTone}`}>
                          {sm2Info.shortLabel}
                        </span>
                        {quizProgress[currentQuestionIndex]?.isCorrect && (
                          <button type="button" className="min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-3 font-bold text-amber-950"
                            disabled={sm2Info.guessed} onClick={() => handleManualSm2Override(3, true)}>
                            {sm2Info.guessed ? "Đã ghi nhận đoán đúng" : "Đúng do đoán"}
                          </button>
                        )}
                        {sm2Info.isManualOverride && autoNextCountdown !== null && (
                          <span className="inline-flex items-center rounded-full bg-white/90 border border-slate-300 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            Chuyển câu sau 1s...
                          </span>
                        )}
                        {sm2Info.adaptiveNote && (
                          <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                            {sm2Info.adaptiveNote}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-slate-600 truncate">
                        {sm2Info.reason ? `${sm2Info.reason} · ` : ""}Bấm phím <kbd className="rounded border border-slate-300 bg-white px-1 py-0.2 text-[10px] font-bold text-slate-700">1–4</kbd> để đánh giá lại
                      </p>
                    </div>
                    <div className="grid grid-cols-4 sm:flex items-center gap-1.5 shrink-0" role="group" aria-label="Đánh giá lại mức nhớ SM-2">
                      {quickChoices.map((ch) => {
                        const isActive =
                          sm2Info.quality === ch.q || (ch.q === 1 && sm2Info.quality === 0);
                        return (
                          <button
                            key={ch.q}
                            type="button"
                            aria-pressed={isActive}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleManualSm2Override(ch.q);
                            }}
                            className={`inline-flex h-8 sm:h-9 items-center justify-center gap-1 rounded-lg border px-2 sm:px-2.5 text-xs font-black transition ${
                              isActive
                                ? ch.activeCls
                                : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700"
                            }`}
                          >
                            <kbd className={`hidden sm:inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                              isActive ? "bg-white/25 text-inherit" : "bg-slate-100 text-slate-500"
                            }`}>
                              {ch.keyNum}
                            </kbd>
                            <span>{ch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Nút & Panel Lý thuyết liên quan + AI Sinh câu hỏi biến thể tức thì */}
              {((studyMode === "practice" && isAnswered) || (studyMode === "flashcard" && flashcardRevealed)) && !isEditingHint && questions[currentQuestionIndex] && (() => {
                const currQ = questions[currentQuestionIndex];
                const isCalc = currQ.q_type === "calculation";
                const isWrong = selectedOption && selectedOption !== currQ.answer;
                const highlightVariant = isCalc || isWrong;
                const linkedTheoryRefs = subjectCurriculum ? resolveQuestionTheoryRefs(currQ, subjectCurriculum) : [];
                const refBadges = linkedTheoryRefs.map((r) => r.badge).join(", ");
                const siblingQuestions = getSiblingQuestions(currQ, rawQuestions, questionStatsMap);
                return (
                  <div className="mt-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {linkedTheoryRefs.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            cancelAutoNext();
                            setTheoryQuickOpen((prev) => !prev);
                          }}
                          className={`inline-flex min-h-8 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition ${
                            theoryQuickOpen
                              ? "border-amber-500 bg-amber-500 text-white shadow-sm"
                              : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                          }`}
                        >
                          <FaBookOpen className={theoryQuickOpen ? "text-white" : "text-amber-600"} />
                          <span>{theoryQuickOpen ? "Ẩn lý thuyết liên quan" : "Lý thuyết liên quan"}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
                              theoryQuickOpen ? "bg-white/25 text-white" : "bg-amber-200/80 text-amber-900"
                            }`}
                          >
                            {refBadges}
                          </span>
                        </button>
                      )}
                      {studyMode === "practice" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            cancelAutoNext();
                            setVariantPanelOpen((prev) => !prev);
                          }}
                          className={`inline-flex min-h-8 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition ${
                            variantPanelOpen
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : highlightVariant
                              ? "border-indigo-400 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 shadow-sm"
                              : "border-slate-300 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                          }`}
                        >
                          <FaBolt className={variantPanelOpen ? "text-amber-300" : "text-indigo-600"} />
                          {variantPanelOpen
                            ? "Ẩn câu tương tự"
                            : siblingQuestions.length > 0
                            ? `Câu tương tự cùng nhóm (${siblingQuestions.length})`
                            : isCalc
                            ? "Tạo câu tương tự (đổi số liệu)"
                            : isWrong
                            ? "Tạo câu tương tự để nhớ chắc"
                            : "Tạo câu tương tự (AI)"}
                        </button>
                      )}
                    </div>

                    {/* Thẻ xem nhanh đoạn Lý thuyết liên kết sau khi trả lời */}
                    {theoryQuickOpen && linkedTheoryRefs.length > 0 && (
                      <div
                        data-option-hint-panel="true"
                        className="mt-2 rounded-xl border border-amber-200 bg-amber-50/75 p-3 space-y-2.5 text-left text-xs sm:text-sm shadow-sm"
                      >
                        {linkedTheoryRefs.map((ref) => (
                          <div key={`${ref.chapter}-${ref.topic}-${ref.anchor}`} className="rounded-lg border border-amber-200/80 bg-white p-2.5 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="shrink-0 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                                  {ref.badge}
                                </span>
                                <span className="truncate font-black text-slate-800">
                                  {ref.label} · {ref.topic}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelAutoNext();
                                  openTheoryModal(ref.chapter, ref.topic, ref.anchor);
                                }}
                                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-900 hover:bg-amber-200 transition"
                              >
                                <FaExpandAlt className="text-[10px]" aria-hidden="true" />
                                <span>Mở rộng đọc toàn bộ</span>
                              </button>
                            </div>
                            {ref.quote && (
                              <p className="text-xs font-semibold italic text-amber-900 bg-amber-50 rounded px-2 py-1 border-l-2 border-amber-400">
                                Tóm tắt: {ref.quote}
                              </p>
                            )}
                            <RichContent
                              as="div"
                              content={ref.fullContent}
                              className="text-slate-800 leading-relaxed text-xs sm:text-sm"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {studyMode === "practice" && (
                      <QuestionVariantPanel
                        subject={decodedSubject}
                        questionObj={currQ}
                        siblingQuestions={siblingQuestions}
                        questionStatsMap={questionStatsMap}
                        isOpen={variantPanelOpen}
                        isAdmin={user?.role === "Admin"}
                        onClose={() => setVariantPanelOpen(false)}
                        onRecordVariantAttempt={(variantQ, isCorrect, selectedText) => {
                          // Cập nhật lạc quan thống kê ngay trên client để huy hiệu Đúng/Sai đổi tức thì
                          setQuestionStatsMap((prev) => {
                            const existing = prev[variantQ.id] || {
                              id: variantQ.id,
                              countMeet: 0,
                              countCorrect: 0,
                              correctAttempts: 0,
                              wrongAttempts: 0,
                            };
                            const nextCorrect = Number(existing.correctAttempts || 0) + (isCorrect ? 1 : 0);
                            const nextWrong = Number(existing.wrongAttempts || 0) + (isCorrect ? 0 : 1);
                            return {
                              ...prev,
                              [variantQ.id]: {
                                ...existing,
                                countMeet: Number(existing.countMeet || 0) + 1,
                                countCorrect: Number(existing.countCorrect || 0) + (isCorrect ? 1 : -1),
                                correctAttempts: nextCorrect,
                                wrongAttempts: nextWrong,
                                lastOutcome: isCorrect ? "C" : "W",
                              },
                            };
                          });
                          if (user?.username) {
                            fetch("/api/question-stats", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                username: user.username,
                                subject: decodedSubject,
                                sourceMode: "variant_panel",
                                sourceRef: `variant:${currQ.id}:${Date.now()}`,
                                stats: [
                                  {
                                    id: variantQ.id,
                                    question_text: variantQ.question,
                                    isAnswered: true,
                                    isEncountered: true,
                                    isCorrect,
                                    selectedText,
                                    answeredAt: new Date().toISOString(),
                                  },
                                ],
                              }),
                            }).catch(() => {});
                          }
                        }}
                        onVariantCreated={(savedQ) => {
                          setRawQuestions((prev) =>
                            prev.some((q) => q.id === savedQ.id) ? prev : [...prev, savedQ]
                          );
                        }}
                        onDeleteVariant={(deletedId) => {
                          setRawQuestions((prev) => prev.filter((q) => q.id !== deletedId));
                        }}
                        username={user?.username || "guest"}
                        fullName={user?.fullName || ""}
                      />
                    )}
                  </div>
                );
              })()}
            </>
          )}

          {!isEditingHint && (
          <div className="quiz-actionbar select-none">
            <div className="flex items-center gap-2">
              <div className="quiz-nav-grid grid flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.35fr)] items-center gap-1.5 sm:gap-2.5">
                {(() => {
                  const prevIdx = currentQuestionIndex - 1;
                  const prevDisabled = currentQuestionIndex === 0 || isSubmittingQuiz;
                  let prevPill = null;
                  if (prevIdx >= 0) {
                    const prevProg = quizProgress[prevIdx];
                    const prevSm2 = questionSm2Map[prevIdx];
                    const toneClsMap = {
                      emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
                      blue: "bg-blue-100 text-blue-800 border-blue-200",
                      amber: "bg-amber-100 text-amber-900 border-amber-200",
                      rose: "bg-rose-100 text-rose-800 border-rose-200",
                      purple: "bg-purple-100 text-purple-800 border-purple-200",
                      slate: "bg-slate-100 text-slate-600 border-slate-200",
                    };
                    if (studyMode === "practice") {
                      if (prevProg?.isAnswered) {
                        const ok = Boolean(prevProg.isCorrect);
                        const sm2Label = prevSm2?.shortLabel || (ok ? "Ổn" : "Quên");
                        const tone = prevSm2?.tone || (ok ? "blue" : "rose");
                        prevPill = {
                          cls: toneClsMap[tone] || toneClsMap.slate,
                          short: `${ok ? "✓" : "✕"} ${sm2Label}`,
                          full: `${ok ? "✓ Đúng" : "✕ Sai"} · ${sm2Label}`,
                          title: `Câu ${prevIdx + 1}: ${ok ? "Đúng" : "Sai"} — Mức SM-2: ${sm2Label}`,
                        };
                      } else {
                        prevPill = {
                          cls: toneClsMap.slate,
                          short: "Bỏ qua",
                          full: "Bỏ qua",
                          title: `Câu ${prevIdx + 1}: Đã bỏ qua`,
                        };
                      }
                    } else if (studyMode === "flashcard" && prevSm2) {
                      prevPill = {
                        cls: toneClsMap[prevSm2.tone] || toneClsMap.slate,
                        short: prevSm2.shortLabel,
                        full: prevSm2.shortLabel,
                        title: `Thẻ ${prevIdx + 1}: ${prevSm2.shortLabel}`,
                      };
                    } else if (studyMode === "exam") {
                      if (flaggedQuestions[prevIdx]) {
                        prevPill = {
                          cls: toneClsMap.amber,
                          short: "Cờ",
                          full: "Cắm cờ",
                          title: `Câu ${prevIdx + 1}: Đã cắm cờ nghi ngờ`,
                        };
                      } else if (prevProg?.isAnswered) {
                        prevPill = {
                          cls: toneClsMap.purple,
                          short: "Đã chọn",
                          full: "Đã chọn",
                          title: `Câu ${prevIdx + 1}: Đã chọn đáp án`,
                        };
                      }
                    }
                  }
                  return (
                    <button
                      type="button"
                      onClick={handlePrevious}
                      disabled={prevDisabled}
                      aria-label={prevPill ? `Quay lại câu trước (${prevPill.title})` : "Quay lại câu trước"}
                      title={prevPill ? prevPill.title : "Quay lại câu trước"}
                      className={`flex h-11 min-w-0 items-center justify-center gap-1 sm:gap-1.5 rounded-xl border px-2 sm:px-3 text-sm font-black shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-base ${
                        prevDisabled
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "cursor-pointer border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50"
                      }`}
                    >
                      <FaChevronLeft aria-hidden="true" className="shrink-0 text-xs sm:text-sm" />
                      <span className={prevPill ? "hidden md:inline shrink-0" : "truncate"}>Trước</span>
                      {prevPill && (
                        <span className={`inline-flex max-w-full items-center truncate rounded-full border px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black leading-none ${prevPill.cls}`}>
                          <span className="sm:hidden truncate">{prevPill.short}</span>
                          <span className="hidden sm:inline truncate">{prevPill.full}</span>
                        </span>
                      )}
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={handleForceFinish}
                  disabled={isSubmittingQuiz}
                  aria-label={studyMode === "exam" ? "Nộp bài và chấm điểm" : studyMode === "flashcard" ? "Thoát bộ thẻ" : "Kết thúc ôn tập"}
                  title={studyMode === "exam" ? "Nộp bài & Chấm điểm" : studyMode === "flashcard" ? "Thoát bộ thẻ" : "Kết thúc ôn tập"}
                  className="flex h-11 min-w-0 items-center justify-center gap-1 rounded-xl border border-red-200 bg-white px-2 text-sm font-black text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 sm:border-0 sm:bg-gradient-to-r sm:from-red-500 sm:to-rose-600 sm:text-base sm:text-white"
                >
                  <FaStopCircle aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{studyMode === "exam" ? "Nộp" : studyMode === "flashcard" ? "Thoát" : "Kết thúc"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isSubmittingQuiz}
                  aria-label={studyMode === "flashcard" ? (currentQuestionIndex === questions.length - 1 ? "Hoàn tất bộ thẻ" : "Thẻ tiếp theo") : studyMode === "exam" ? (currentQuestionIndex === questions.length - 1 ? "Nộp bài thi" : "Câu tiếp theo") : isAnswered ? (currentQuestionIndex === questions.length - 1 ? "Nộp bài và xem kết quả" : autoNextCountdown !== null ? `Đang chuyển câu tiếp theo (${autoNextCountdown} giây)` : "Câu hỏi tiếp theo") : (currentQuestionIndex === questions.length - 1 ? "Bỏ qua và xem kết quả" : "Bỏ qua và câu tiếp theo")}
                  title="Câu tiếp theo"
                  className="flex h-11 min-w-0 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-2 text-sm font-black text-white shadow-md transition hover:from-blue-600 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 sm:text-base"
                >
                  <span className="truncate">
                    {currentQuestionIndex === questions.length - 1
                      ? (studyMode === "flashcard" ? "Hoàn tất" : "Nộp bài")
                      : autoNextCountdown !== null
                        ? `Tiếp (${autoNextCountdown}s)`
                        : isAnswered || studyMode !== "practice"
                          ? "Tiếp"
                          : "Bỏ qua"}
                  </span>
                  <FaChevronRight aria-hidden="true" className="shrink-0" />
                </button>
              </div>

              {/* Nút Help Icon thu gọn hướng dẫn phím tắt PC (chỉ hiện khi người dùng đã ẩn thanh hướng dẫn dưới chân trang) */}
              {!shortcutHintVisible && (
              <div ref={shortcutHelpRef} data-shortcut-popover="true" className="relative hidden sm:block shrink-0">
                <button
                  type="button"
                  aria-expanded={shortcutHelpOpen}
                  aria-label="Hướng dẫn phím tắt bàn phím"
                  title="Hướng dẫn phím tắt"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShortcutHelpOpen((prev) => !prev);
                  }}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                    shortcutHelpOpen
                      ? "border-blue-500 bg-blue-600 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <FaQuestionCircle className="text-base" aria-hidden="true" />
                </button>
                {shortcutHelpOpen && (
                  <div
                    role="dialog"
                    aria-label="Hướng dẫn phím tắt"
                    className="absolute bottom-full right-0 mb-2 w-72 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl z-50 text-xs text-slate-600"
                  >
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5">
                      <span className="font-black text-slate-800 uppercase tracking-wide">Phím tắt bàn phím</span>
                      <button
                        type="button"
                        aria-label="Đóng hướng dẫn phím tắt"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShortcutHelpOpen(false);
                        }}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        <FaTimes className="text-[11px]" aria-hidden="true" />
                      </button>
                    </div>
                    <ul className="space-y-1.5">
                      <li className="flex items-center justify-between gap-2">
                        <span>Di chuyển đáp án</span>
                        <span className="flex gap-1">
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">↑</kbd>
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">↓</kbd>
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">←</kbd>
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">→</kbd>
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Xác nhận đáp án đang chọn</span>
                        <span className="flex gap-1">
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Space</kbd>
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Enter</kbd>
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Chọn nhanh đáp án</span>
                        <span className="flex gap-1">
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">A–D</kbd>
                          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">1–4</kbd>
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Đánh giá lại SM-2 (sau khi trả lời)</span>
                        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">1–4</kbd>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Tiếp / Dừng tự chuyển</span>
                        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Space</kbd>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Câu trước</span>
                        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">P</kbd>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Câu sau</span>
                        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">N</kbd>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Đóng bảng hướng dẫn</span>
                        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">Esc</kbd>
                      </li>
                    </ul>
                    <div className="mt-2.5 border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSetShortcutHintVisible(true);
                        }}
                        className="w-full rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100 transition"
                      >
                        Hiện cố định ở cuối trang
                      </button>
                    </div>
                  </div>
                )}
              </div>
              )}
            </div>
            {/* Dải note hướng dẫn thao tác phím tắt cố định ở footer (mặc định hiển thị, có nút ẩn thành biểu tượng ?) */}
            {shortcutHintVisible && (
              <div
                data-shortcut-popover="true"
                className="hidden sm:flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">↑↓←→</kbd>
                    <span>Chọn đáp án</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">Space/Enter</kbd>
                    <span>Xác nhận</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">A–D</kbd>
                    <span>/</span>
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">1–4</kbd>
                    <span>Chọn nhanh</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">1–4</kbd>
                    <span>Đánh giá lại SM-2</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">Space</kbd>
                    <span>Tiếp / Dừng</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-bold text-slate-700">P / N</kbd>
                    <span>Trước / Sau</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSetShortcutHintVisible(false);
                  }}
                  aria-label="Ẩn hướng dẫn phím tắt"
                  title="Ẩn xuống biểu tượng ?"
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <FaTimes className="text-[9px]" aria-hidden="true" />
                  <span>Ẩn</span>
                </button>
              </div>
            )}
            <p className="sr-only" role="status">
              {autoNextCountdown !== null ? `Đang tự chuyển câu sau ${autoNextCountdown} giây.` : isAnswered && selectedOption !== questions[currentQuestionIndex]?.answer ? "Trả lời sai. Bấm Tiếp để tiếp tục." : ""}
            </p>

            {/* Floating Selection Toolbar (Fixed Position) — chỉ hiển thị khi KHÔNG ở chế độ edit hint */}
            {toolbarState.show && (
              <div
                className="fixed z-[9999] flex gap-1 bg-slate-800 p-1.5 rounded-lg shadow-2xl transition-all duration-200"
                style={{
                  top: `${toolbarState.top}px`,
                  left: `${toolbarState.left}px`,
                  transform: "translateX(-50%)",
                }}
              >
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("strong")} className="px-3 py-1.5 text-white hover:bg-slate-700 rounded font-black text-xs" title="In đậm">B</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("red")} className="px-3 py-1.5 text-red-400 hover:bg-slate-700 rounded font-black text-xs" title="Chữ đỏ">Red</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("u")} className="px-3 py-1.5 text-white hover:bg-slate-700 rounded font-black text-xs underline" title="Gạch chân">U</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => applyHighlight("s")} className="px-3 py-1.5 text-slate-300 hover:bg-slate-700 rounded font-black text-xs line-through" title="Gạch ngang">S</button>
                <div className="w-[1px] bg-slate-600 mx-1"></div>
                <button onMouseDown={(e) => e.preventDefault()} onClick={clearHighlight} className="px-3 py-1.5 text-emerald-400 hover:bg-slate-700 rounded font-bold text-xs" title="Xóa định dạng">Clear</button>
              </div>
            )}
          </div>
          )}
        </div>
        {isAiTutorOpen && studyMode !== "exam" && questions[currentQuestionIndex] && (
          <aside
            data-ai-tutor-panel="true"
            onClick={(e) => e.stopPropagation()}
            style={{ "--ai-drawer-w": `${aiDrawerWidth}px` }}
            className="relative w-full lg:w-[var(--ai-drawer-w)] shrink-0 lg:sticky lg:top-4 h-[72dvh] lg:h-[calc(100dvh-6.25rem)]"
          >
            {/* Tay kéo resize cạnh trái khung AI Gia sư trên desktop (nhấp đúp để đặt lại 420px) */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Kéo để thay đổi độ rộng khung chat AI"
              title="Kéo để thay đổi độ rộng (nhấp đúp đặt lại mặc định)"
              onPointerDown={handleStartAiDrawerResize}
              onDoubleClick={() => {
                setAiDrawerWidth(420);
                try {
                  window.localStorage.setItem("quiz_ai_drawer_width_v1", "420");
                } catch {}
              }}
              className="hidden lg:flex absolute -left-2 top-0 bottom-0 w-3 z-20 cursor-col-resize items-center justify-center group"
            >
              <span className="h-14 w-1 rounded-full bg-slate-300/80 group-hover:bg-indigo-500 transition-colors" />
            </div>
            <AiTutorDrawer
              isOpen={isAiTutorOpen}
              onClose={() => setIsAiTutorOpen(false)}
              subject={decodeURIComponent(subject || "")}
              username={user?.username || "anon"}
              fullName={user?.fullName || ""}
              question={questions[currentQuestionIndex]}
              selectedOption={selectedOption}
              isAnswered={isAnswered}
            />
          </aside>
        )}
        </div>
        );
      })() : (
        <Results
          score={points}
          totalQuestions={questions.length}
          correctAnswers={correctAnswers}
          wrongAnswers={wrongAnswers}
          unattemptedQuestions={unattemptedQuestions}
          percentage={percentage}
          timeSpent={totalTimeSpent}
          averageTimePerQuestion={averageTimePerQuestion}
          username={user.username}
          subject={decodeURIComponent(subject || "")}
          chapterBreakdown={chapterBreakdown}
          questions={questions}
          quizProgress={quizProgress}
          sessionScope={sessionScopeInfo.scope}
          nextTheoryStep={sessionScopeInfo.nextTheoryStep}
          isCurriculumEnd={sessionScopeInfo.isCurriculumEnd}
          recommendedStep={roadmapProgress?.recommendedStep || null}
          onPracticeChapter={handlePracticeChapter}
          onOpenChapterTheory={subjectCurriculum ? (ch) => openTheoryModal(ch, "", "", { guidedMode: activeSessionMeta.isGuidedSession }) : null}
          onOpenTopicTheory={subjectCurriculum ? (ch, tp) => openTheoryModal(ch, tp, "", { guidedMode: activeSessionMeta.isGuidedSession }) : null}
          onPracticeTopic={(ch, tp) =>
            handleQuickStartQuiz({
              chapters: ch ? [ch] : [],
              topics: tp ? [tp] : [],
              practiceMode: "normal",
              studyMode: "practice",
              orderMode: "progressive",
              isGuidedSession: activeSessionMeta.isGuidedSession,
            })
          }
          onRetryWrongQuestions={(missedQuestions) =>
            handleQuickStartQuiz({
              customQuestions: missedQuestions,
              practiceMode: "wrong",
              studyMode: "practice",
            })
          }
          onRestart={handleRestartSetup}
          onHistoryDeleted={() => fetchQuestionStats()}
          sm2Summary={sm2SessionSummary}
          unlockedNextTopic={unlockedNextTopicInSession}
          topicCoverage={activeResultTopicCoverage}
          onPracticeRemainingUnseenTopic={(ch, tp, batchCount) =>
            handleQuickStartQuiz({
              chapters: ch ? [ch] : [],
              topics: tp ? [tp] : [],
              practiceMode: "normal",
              studyMode: "practice",
              orderMode: "progressive",
              isGuidedSession: activeSessionMeta.isGuidedSession,
              questionCount: batchCount,
              preferUnseenGroups: true,
            })
          }
        />
      )}
      {subjectCurriculum && (
        <TheoryStudyModal
          isOpen={theoryModalState.open}
          onClose={() => setTheoryModalState((prev) => ({ ...prev, open: false }))}
          curriculum={subjectCurriculum}
          roadmapProgress={roadmapProgress}
          initialChapter={theoryModalState.chapter}
          initialTopic={theoryModalState.topic}
          readTopicsMap={readTopicsMap}
          onToggleReadTopic={handleToggleReadTopic}
          onPracticeTopic={handleSelectRoadmapTopic}
          onStartPracticeTopic={(ch, tp) =>
            handleQuickStartQuiz({
              chapters: ch ? [ch] : [],
              topics: tp ? [tp] : [],
              practiceMode: "normal",
              studyMode: "practice",
              orderMode: "progressive",
              isGuidedSession: Boolean(theoryModalState.guidedMode),
            })
          }
          inQuizQuickLookup={false}
          guidedMode={Boolean(theoryModalState.guidedMode)}
          unlockedTopicKeys={unlockedTopicKeysSet}
          guidedTopicStatusMap={guidedTopicStatusMap}
          topicPracticeSizePref={topicPracticeSizePref}
          onChangeTopicPracticeSizePref={handleChangeTopicPracticeSizePref}
          topicRepCoverageMap={topicRepCoverageMap}
          initialAnchor={theoryModalState.anchor}
          subject={decodedSubject}
          username={user?.username || ""}
          fullName={user?.fullName || ""}
          isAdmin={Boolean(user?.isAdmin)}
          initialCheckSelections={quickChecksMap}
          onQuickChecksChange={handleQuickChecksChange}
          onSaveTheoryOverride={handleSaveTheoryOverride}
          onResetTheoryOverride={handleResetTheoryOverride}
        />
      )}
      {subjectCurriculum && (
        <CheatSheetScratchpadDrawer
          isOpen={cheatSheetOpen}
          onClose={() => setCheatSheetOpen(false)}
          curriculum={subjectCurriculum}
          initialChapter={questions[currentQuestionIndex]?.chapter || ""}
        />
      )}
      <Sm2TimingSettingsModal
        isOpen={showSm2TimingModal}
        onClose={() => setShowSm2TimingModal(false)}
        config={sm2TimingConfig}
        onChangeConfig={handleSm2ConfigChange}
        onResetAdaptive={handleResetAdaptiveTiming}
        onResetAll={handleResetAllTiming}
      />
    </div>
  );
};

export default Quiz;
