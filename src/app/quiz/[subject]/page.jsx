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

import ModePicker from "@/components/quiz/ModePicker";
import { useQuizShortcuts } from "@/hooks/useQuizShortcuts";
import { useRoadmapProgress } from "@/hooks/useRoadmapProgress";
import { usePracticePool } from "@/hooks/usePracticePool";
import GuidedRoadmap from "@/components/quiz/GuidedRoadmap";
import PracticeFilters from "@/components/quiz/PracticeFilters";
import PracticeScope from "@/components/quiz/PracticeScope";
import QuestionCount from "@/components/quiz/QuestionCount";
import QuizToolbar from "@/components/quiz/QuizToolbar";
import QuizToolsMenu from "@/components/quiz/QuizToolsMenu";
import ExamMap from "@/components/quiz/ExamMap";
import QuestionEditor from "@/components/quiz/QuestionEditor";
import HintEditor from "@/components/quiz/HintEditor";
import Sm2Rating from "@/components/quiz/Sm2Rating";
import AnswerResources from "@/components/quiz/AnswerResources";
import QuizNavigation from "@/components/quiz/QuizNavigation";
import { useSm2Rating } from "@/hooks/useSm2Rating";
import {createSessionWriter,sendSession} from "@/lib/sessionWriter";
import { useSessionSync } from "@/hooks/useSessionSync";
import { useEffect, useState, useRef, useCallback, useMemo, memo } from "react";
import {StudyShortcuts,Reflect} from "@/components/quiz/StudyShortcuts";
import {useExamTimer} from "@/hooks/useExamTimer";
import Sm2Feedback from "@/components/quiz/Sm2Feedback";
import QuizOptions from "@/components/quiz/QuizOptions";
import {scheduleReview,scoredRound,isQuizBackground} from "@/lib/quizReview";
import { usePoints } from "@/context/PointsContext";
import { useAuth } from "@/context/AuthContext";
import { useLoading } from "@/context/LoadingContext";

import Results from "@/components/Results";
import Login from "@/components/Login";

import RichContent from "@/components/RichContent";
import QuestionImageGallery from "@/components/QuestionImageGallery";
import AssessmentExportModal from "@/components/AssessmentExportModal";
import TheoryStudyModal from "@/components/TheoryStudyModal";
import TutorPane from "@/components/quiz/TutorPane";
import AiTutorDrawer from "@/components/AiTutorDrawer";


import CheatSheetScratchpadDrawer from "@/components/CheatSheetScratchpadDrawer";
import FeynmanCheckBox from "@/components/FeynmanCheckBox";
import Sm2TimingSettingsModal from "@/components/Sm2TimingSettingsModal";
import { computeSm2Update, evaluateAutoSm2Quality, SM2_RATING_META } from "@/lib/spacedRepetition";
import {
  applyAdaptiveSm2Feedback,
  DEFAULT_SM2_TIMING_CONFIG,
  getEffectiveTimingMultipliers,
  loadSm2TimingConfig,
  normalizeSm2TimingConfig,
  resetAdaptiveCalibration,
  saveSm2TimingConfig,
} from "@/lib/sm2AdaptiveTiming";
import { parseHint } from "@/lib/hintUtils";
import { serializeAttemptQuestions } from "@/lib/historyUtils";
import { clampChatPanelWidth } from "@/lib/aiChatStorage";
import { getCurriculumForSubject } from "@/data/mmt-curriculum";
import { buildBalancedExamQuestions, buildHierarchicalBreakdown, buildStudySessionQuestions, computeTopicRepCoverage, filterQuestionsByCriteria, makeTopicPracticedKey, makeTopicReadKey, resolveQuickStartCumulativeReview, resolveSessionScopeAndNextStep, resolveTopicPracticeTargetCount } from "@/lib/learningPath";
import {
  applyTheoryOverrides,
  mergeQuickChecksMaps,
  mergeReadTopicsMaps,
  reconcileTheoryProgressFromChecks,
} from "@/lib/theorySync";
import { quizSessionStorageKey, removeQuizSession, restoreSessionQuestions } from "@/lib/quizSessionStorage";
import { queueQuizStats } from "@/lib/quizOutbox";
import { useQuizSession } from "@/hooks/useQuizSession";
import SessionProgress from "@/components/study-plan/SessionProgress";
import { useAnswerGuard } from "@/hooks/useAnswerGuard";

import { applySkipIfUnanswered, computeProgressSegments } from "@/lib/quizProgressUtils";

import {
  DEFAULT_QUIZ_UI_PREFS,
  loadQuizUiPrefs,
  saveQuizUiPrefs,
} from "@/lib/quizUiPrefs";

import { FaSlidersH, FaPlay, FaBookOpen, FaEye, FaEyeSlash, FaChartBar, FaTimes } from "react-icons/fa";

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
  const [sessionWriter] = useState(()=>createSessionWriter(sendSession));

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
  const [isAnswered, setIsAnswered] = useState(false);
  const [recall,setRecall] = useState(false);
  const [revealedIndex,setRevealedIndex] = useState(null);
  useEffect(()=>{setRevealedIndex(null)},[currentQuestionIndex,isConfigured]);
  useEffect(()=>{setRecall(localStorage.getItem("quiz:recall:"+user?.username)==="1")},[user?.username]);
  const hideChoices = recall && studyMode==="practice" && !isAnswered && revealedIndex!==currentQuestionIndex;
  const { pendingClick, setPendingClick, markOptionsShown, confirmOption } = useAnswerGuard();
  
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
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false); // Menu công cụ phụ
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
  const syncTheoryProgressRemote = useCallback((completedTopic = null) => {
    if (!user?.username || !decodedSubject) return;
    if (theorySyncTimerRef.current) clearTimeout(theorySyncTimerRef.current);
    theorySyncTimerRef.current = setTimeout(() => {
      fetch("/api/theory/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          subject: decodedSubject,
          completedTopic,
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
      syncTheoryProgressRemote(nextVal ? {chapter:chapterName,topic:topicName} : null);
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

      syncTheoryProgressRemote(autoCompletedTopic);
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

  const { recomputeAutoSm2ForIndex, finalizeQuestionSm2, handleManualSm2Override } = useSm2Rating({
    questions, questionSm2MapRef, quizProgress, selectedOption, currentQuestionIndex, getQuestionSignals,
    timePerQuestion, questionStatsMap, studyMode, autoNextEnabled, flaggedQuestions,
    deepDiveMap, sm2TimingConfig, setQuestionSm2Map, showSm2TimingModal, isConfigured,
    showResults, isAnswered, user, decodedSubject, sessionHistoryIdRef, setQuestionStatsMap,
    setSm2Burst, cancelAutoNext, calibratedQuestionsRef, sm2TimingConfigRef, updateSm2TimingConfig,
    isSubmittingQuizRef, hasSubmittedSessionRef, setAutoNextCountdown, autoNextTimerRef,
    handleNextRef
  });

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

  const completedSession = useRef("");
  const clearActiveSavedSession = useCallback(() => {
    const keyToRemove = activeSessionKeyRef.current;
    if (typeof window !== "undefined" && keyToRemove) {
      removeQuizSession(window.localStorage, keyToRemove);
    }
    if (user?.username && keyToRemove) {
      sessionWriter.clear(()=>fetch(
        `/api/quiz-sessions?username=${encodeURIComponent(user.username)}&key=${encodeURIComponent(keyToRemove)}`,
        { method: "DELETE" }
      ));
    }
    activeSessionKeyRef.current = "";
    activeSessionIdRef.current = "";
    completedSession.current=sessionHistoryIdRef.current;
    sessionHistoryIdRef.current = "";
    syncedAnswersRef.current = new Set();
    setRestoredNotice(false);
  }, [user?.username,sessionWriter]);

  const applySavedSession = useCallback((entry) => {
    const restoredQuestions = restoreSessionQuestions(entry.session, rawQuestions);
    if (!restoredQuestions) return false;
    const saved = entry.session;
    questionSignalsRef.current = {};
    setQuestionSm2Map(saved.ratingMap || {});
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
      planId: saved.planId,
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

  // Ghi tiến trình tức thì vào localStorage và đồng bộ debounce lên Turso DB (1.5s) để tránh spam API.
  useSessionSync({
    sessionHydratedRef, isConfigured, showResults, questions, user, activeSessionKeyRef,
    decodedSubject, studyMode, practiceMode, activeSessionIdRef, activeSessionMeta,
    questionSm2Map, sessionHistoryIdRef, selectedQuestionCount, selectedChapters, selectedTopics,
    sourceFilter, qTypeFilter, difficultyFilter, orderMode, cumulativeReview, autoNextEnabled,
    currentQuestionIndex, selectedOption, isAnswered, quizProgress, flaggedQuestions,
    flashcardRevealed, points, correctAnswers, wrongAnswers, unattemptedQuestions, totalTimeSpent,
    timePerQuestion, examTotalDuration, examTimeLeft, sessionWriter
  });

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
    const graded = scoredRound(questions,effectiveProgress);
    const list_questions = serializeAttemptQuestions(graded.questions, graded.answers);

    const record = {
      id: overrideId || Date.now().toString(),
      username: user.username,
      subject: decodeURIComponent(subject || ""),
      date: new Date().toISOString(),
      score: overrideSummary ? overrideSummary.score : points,
      totalQuestions: list_questions.length,
      correctAnswers: overrideSummary ? overrideSummary.correct : correctAnswers,
      wrongAnswers: overrideSummary ? overrideSummary.wrong : wrongAnswers,
      unattemptedQuestions: overrideUnattempted !== undefined ? overrideUnattempted : unattemptedQuestions,
      timeSpent: overrideTimeSpent !== undefined ? overrideTimeSpent : totalTimeSpent,
      averageTime: ((overrideTimeSpent !== undefined ? overrideTimeSpent : totalTimeSpent) / list_questions.length).toFixed(1),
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
        if (q.instantRepeat) return;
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

  useExamTimer(isConfigured && !showResults && studyMode==="exam" && !isTimerPaused,
    examTimeLeft,setExamTimeLeft,submitExamSession,isSubmittingQuizRef);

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
      const updated = scheduleReview(questions,quizProgress,currentQuestionIndex,questionSm2MapRef.current[currentQuestionIndex]?.quality);
      if (updated !== questions) setQuestions(updated);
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
  }, [autoNextCountdown, showResults, cancelAutoNext, studyMode, totalTimeSpent, isAnswered, quizProgress, currentQuestionIndex, timePerQuestion, questions, computeSessionStats, setPoints, withLoading, saveResultToHistory, saveQuestionStats, fetchQuestionStats, submitExamSession, clearActiveSavedSession, getQuestionSignals, recomputeAutoSm2ForIndex, finalizeQuestionSm2, activeSessionMeta.selectedChapters, activeSessionMeta.selectedTopics, markTopicPracticeCompleted]);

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
          recentOutcomes: currQ.instantRepeat ? old.recentOutcomes : [...(old.recentOutcomes || []), isCorrect ? "C" : "W"].slice(-15),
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
  useQuizShortcuts({
    mobileToolsOpen, setMobileToolsOpen,
    hideChoices, setVariantPanelOpen, isSubmittingQuiz, isSubmittingQuizRef, hasSubmittedSessionRef,
    showResults, isConfigured, showHintForm, selectedOptionForEdit, isEditingHint, theoryModalState,
    variantPanelOpen, cheatSheetOpen, showSm2TimingModal, questions, currentQuestionIndex,
    focusedOptionIndex, studyMode, isAnswered, flashcardRevealed, autoNextCountdown,
    handleManualSm2Override, handleFlashcardRateRef, setPendingClick, setFocusedOptionIndex,
    handleAnswer, cancelAutoNext, getQuestionSignals, recomputeAutoSm2ForIndex, handleNext,
    handlePrevious, selectedOption
  });

  const handleContainerClick = (e) => {
    if (isSubmittingQuiz || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    if (!isQuizBackground(e.target)) return;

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

  const graded = useMemo(()=>scoredRound(questions,quizProgress),[questions,quizProgress]);
  const percentage = graded.questions.length > 0 ? Math.round((correctAnswers / graded.questions.length) * 100) : 0;
  const averageTimePerQuestion = graded.questions.length > 0 ? (totalTimeSpent / graded.questions.length).toFixed(1) : "0.0";
  const rawQuestionText = questions[currentQuestionIndex]?.question || "";
  const optionPrefixes = ["A", "B", "C", "D", "E", "F"];

  // Danh sách các chương khả dụng theo bộ lọc lớp học liệu hiện tại (ẩn chương rỗng khi lọc Đề cương 5 chương)
  const { availableChapters, availableTopics, roadmapProgress, topicRepCoverageMap, guidedPath, unlockedTopicKeysSet, guidedTopicStatusMap } = useRoadmapProgress({
    rawQuestions, sourceFilter, practiceStage, questionStatsMap, subjectCurriculum, selectedChapters,
    readTopicsMap, quickChecksMap
  });

  const sm2SessionSummary = useMemo(() => {
    const summary = { easy: 0, good: 0, hard: 0, again: 0, total: 0 };
    Object.entries(questionSm2Map).forEach(([index,entry]) => {
      if(questions[index]?.instantRepeat) return;
      if (!entry || typeof entry.quality !== "number") return;
      summary.total += 1;
      if (entry.quality === 5) summary.easy += 1;
      else if (entry.quality === 4) summary.good += 1;
      else if (entry.quality === 3) summary.hard += 1;
      else summary.again += 1;
    });
    return summary;
  }, [questionSm2Map, questions]);

  const { availableSourceTiers, availableQTypes, roleCounts, filteredQuestions, wrongQuestionsList, unseenQuestionsList, answeredQuestionsCount, totalFilterUnitsCount, deepDiveQuestionsList, dueTodayQuestionsList } = usePracticePool({
    rawQuestions, selectedChapters, selectedTopics, sourceFilter, qTypeFilter, difficultyFilter,
    practiceStage, questionStatsMap, deepDiveMap
  });

  // Tính toán phân bố độ chính xác phân cấp Chương ⊃ Chuyên đề để truyền sang Results
  const chapterBreakdown = useMemo(() => {
    return buildHierarchicalBreakdown(graded.questions, graded.answers, subjectCurriculum);
  }, [graded, subjectCurriculum]);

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
        planId: meta.planId || "",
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
      }) + (meta.planId ? ":plan:" + meta.planId : "");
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

  const launch = useQuizSession({
    username:user?.username, subject:decodedSubject, rawQuestions, sessionHydratedRef,
    applySavedSession, setSavedSessions, openTheoryModal, curriculum:!!subjectCurriculum,
    begin: (items,planId) => {
      setStudyMode("practice");
      setPracticeMode("normal");
      setSelectedQuestionCount(items.length);
      setSelectedChapters([]);
      setSelectedTopics([]);
      startConfiguredSession(items, {planId, studyMode:"practice", practiceMode:"normal", selectedChapters:[], selectedTopics:[]});
    },
  });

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

  if (rawQuestions.length === 0 || launch.loading) {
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
        <div className="quiz-setup w-full max-w-4xl bg-white rounded-2xl shadow-lg p-4 sm:p-10 transition-all duration-300">
          <h1 className="text-2xl sm:text-4xl font-black text-center text-blue-700 mb-2 uppercase tracking-tight">
            {subjectCurriculum && hubMode === "learn" ? "Học tập theo lộ trình" : "Ôn tập & Luyện thi"}
          </h1>
          <p className="text-center text-slate-600 mb-4 sm:mb-6 font-medium">
            Môn học: <span className="text-blue-900 font-bold">{decodeURIComponent(subject || "")}</span>
          </p>

          {launch.error && <p role="alert" className="p-3 text-amber-800">{launch.error}</p>}
          <SessionProgress view={launch.view} />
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

          <StudyShortcuts bank={rawQuestions} stats={questionStatsMap} start={handleQuickStartQuiz} recall={recall} onRecall={value=>{
            setRecall(value);
            localStorage.setItem("quiz:recall:"+user.username,value?"1":"0");
          }}/>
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

          {/* CHẾ ĐỘ HỌC TẬP: Đề xuất bước tiếp theo, vẫn cho phép chọn chuyên đề khác */}
          {subjectCurriculum && guidedPath && hubMode === "learn" && (
            <GuidedRoadmap {...{
              guidedPath, setShowSm2TimingModal, effectiveSm2Multipliers, setShowAssessmentModal,
              openTheoryModal, topicRepCoverageMap, handleChangeTopicPracticeSizePref, topicPracticeSizePref,
              handleQuickStartQuiz, setHubMode
            }} />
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
                <PracticeFilters {...{
                  filtersExpanded, setFiltersExpanded, selectedChapters, selectedTopics, qTypeFilter,
                  difficultyFilter, setSelectedChapters, setSelectedTopics, setQTypeFilter, setDifficultyFilter,
                  totalInFilter, rawQuestions, sourceFilter, orderMode, subjectCurriculum, cumulativeReview,
                  showChapterFilter, availableChapters, handleToggleChapter, availableTopics, openTheoryModal,
                  handleToggleTopic, roleCounts, setPracticeStage, practiceStage, showSourceFilter,
                  showTypeFilter, setSourceFilter, setOrderMode, setCumulativeReview
                }} />
              )}

              {/* BƯỚC 1: CHỌN HÌNH THỨC HỌC TẬP */}
              <ModePicker {...{
                setStudyMode, studyMode, subjectCurriculum, rawQuestions, setPracticeMode, setSourceFilter,
                setSelectedChapters, setSelectedTopics, setQTypeFilter, setDifficultyFilter, setSelectedQuestionCount
              }} />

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
                  <PracticeScope {...{
                    unseenQuestionsList, wrongQuestionsList, dueTodayQuestionsList, deepDiveQuestionsList,
                    practiceMode, handleModeChange
                  }} />

                  {/* BƯỚC 3: SỐ LƯỢNG CÂU HỎI (Slider + Nút chọn nhanh 1 chạm) */}
                  <QuestionCount {...{
                    maxSelectCount, setSelectedQuestionCount, selectedQuestionCount
                  }} />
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
            className="min-h-11 min-w-11 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-200/70 transition"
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
        <div className="quiz-sheet relative w-full min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-3 pb-3 pt-3.5 shadow-sm transition-all duration-300 sm:px-6 sm:pb-4 sm:pt-4 sm:shadow-lg">
          {activeSessionMeta.planId && <SessionProgress view={launch.view} answered={progressSeg.answeredCount} />}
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

          {/* Thanh công cụ tự xuống hàng khi khung học thu hẹp */}
          <QuizToolbar {...{
            progressTitle, currentQuestionIndex, questions, studyMode, autoNextEnabled, handleToggleAutoNext,
            cancelAutoNext, examTimeLeft, flaggedQuestions, setFlaggedQuestions, isEditingHint,
            currQ, metadataExpanded, setMetadataExpanded, topicLabel, isAiTutorOpen, getQuestionSignals,
            isAnswered, setIsAiTutorOpen, subjectCurriculum, setCheatSheetOpen, openTheoryModal,
            deepDiveMap, handleToggleDeepDive, setTimePerQuestion, flashcardRevealed, activeSessionIdRef,
            questionSignalsRef, quizProgress, restoredNotice, timePerQuestion, theoryModalState,
            editingQuestion, showHintForm, showAssessmentModal, showSm2TimingModal, handleTimerPauseChange,
            mobileToolsOpen, setMobileToolsOpen
          }} />

          {/* Menu mở rộng (chứa Chủ đề, Ẩn/Hiện Header-Footer, Làm lại, Admin) */}
          {mobileToolsOpen && !isEditingHint && (
            <QuizToolsMenu {...{
              currQ, setFocusMode, focusMode, setMobileToolsOpen, cancelAutoNext, setShowSm2TimingModal,
              effectiveSm2Multipliers, handleRestartSetup, user, setEditingQuestion, handleDeleteQuestion
            }} />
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
            <ExamMap {...{
              quizProgress, questions, setExamMapExpanded, examMapExpanded, flaggedQuestions, currentQuestionIndex,
              setCurrentQuestionIndex, setSelectedOption, setIsAnswered
            }} />
          )}

          {editingQuestion && editingQuestion.id === questions[currentQuestionIndex]?.id ? (
            // KHỐI GIAO DIỆN CHỈNH SỬA CÂU HỎI TRỰC TIẾP CỦA ADMIN (Inline Edit)
            <QuestionEditor {...{
              editingQuestion, setEditingQuestion, handleSaveEdit
            }} />
          ) : isEditingHint ? (
            // KHỐI GIAO DIỆN CHỈNH SỬA HINT & HIGHLIGHT V3 (MỚI TRIỂN KHAI)
            <HintEditor {...{
              applyHighlight, clearHighlight, aiGeneratingHint, handleGenerateAiHintV3, aiHintError,
              currentQuestionIndex, EditableContent, questions, optionPrefixes, hintInputs, setHintInputs,
              handleSubmitHint, isSubmittingHint, setIsEditingHint, setToolbarState
            }} />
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

              {questions[currentQuestionIndex]?.instantRepeat && <p className="my-2 font-bold text-indigo-700">Ôn lại · Không tính điểm</p>}
              {hideChoices ? <button type="button" className="mt-4 min-h-12 w-full rounded-xl bg-blue-700 px-4 font-bold text-white" onClick={()=>setRevealedIndex(currentQuestionIndex)}>Hiện các phương án</button> :
                <QuizOptions question={questions[currentQuestionIndex]} parsedHintData={parseHint(questions[currentQuestionIndex]?.hint_text, questions[currentQuestionIndex])}
                  {...{currentQuestionIndex, markOptionsShown, studyMode, isAnswered, flashcardRevealed, quizProgress, selectedOption, pendingClick, focusedOptionIndex, expandedOptionHints, cancelAutoNext, setExpandedOptionHints, confirmOption, setFocusedOptionIndex, handleAnswer, optionPrefixes, handleStartEditHint, user}} />}
              {studyMode === "practice" && isAnswered && sm2Burst && <Sm2Feedback {...{autoNextEnabled,sm2Burst,setSm2Burst}} />}

              {/* Thẻ đánh giá Auto-SM-2 nổi bật & đổi nhanh bằng phím 1–4 sau khi trả lời */}
              <Sm2Rating {...{
                studyMode, isAnswered, isEditingHint, questionSm2Map, currentQuestionIndex, quizProgress,
                handleManualSm2Override, autoNextCountdown
              }} />

              {studyMode==="practice" && isAnswered && <Reflect key={currentQuestionIndex}
                question={questions[currentQuestionIndex]} selected={selectedOption} cancel={cancelAutoNext}
                hints={parseHint(questions[currentQuestionIndex]?.hint_text,questions[currentQuestionIndex])}
                subject={decodedSubject} username={user.username}
                reason={getQuestionSignals(currentQuestionIndex).reason}
                onReason={reason=>{
                  const id=questions[currentQuestionIndex].id;
                  getQuestionSignals(currentQuestionIndex).reason=reason;
                  setQuestionStatsMap(prev=>({...prev,[id]:{...prev[id],reason}}));
                  queueQuizStats({username:user.username,subject:decodedSubject,sourceMode:"practice",
                    sourceRef:"history:"+sessionHistoryIdRef.current,stats:[{id,attemptIndex:currentQuestionIndex,reason,finalizeOnly:true}]});
                }}/>}
              {/* Nút & Panel Lý thuyết liên quan + AI Sinh câu hỏi biến thể tức thì */}
              <AnswerResources {...{
                studyMode, isAnswered, flashcardRevealed, isEditingHint, questions, currentQuestionIndex,
                selectedOption, subjectCurriculum, rawQuestions, questionStatsMap, cancelAutoNext,
                setTheoryQuickOpen, theoryQuickOpen, setVariantPanelOpen, variantPanelOpen, openTheoryModal,
                decodedSubject, recall, user, setQuestionStatsMap, sessionHistoryIdRef, setRawQuestions
              }} />
            </>
          )}

          {!isEditingHint && (
          <QuizNavigation {...{
            currentQuestionIndex, isSubmittingQuiz, quizProgress, questionSm2Map, studyMode, flaggedQuestions,
            handlePrevious, handleForceFinish, handleNext, questions, isAnswered, autoNextCountdown,
            shortcutHintVisible, shortcutHelpRef, shortcutHelpOpen, setShortcutHelpOpen, handleSetShortcutHintVisible,
            selectedOption, toolbarState, applyHighlight, clearHighlight
          }} />
          )}
        </div>
        {isAiTutorOpen && studyMode !== "exam" && questions[currentQuestionIndex] && (
          <TutorPane width={aiDrawerWidth} close={()=>setIsAiTutorOpen(false)}>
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
          </TutorPane>
        )}
        </div>
        );
      })() : (
        <Results sessionId={completedSession.current}
          planView={activeSessionMeta.planId ? launch.view : null}
          score={points}
          totalQuestions={graded.questions.length}
          correctAnswers={correctAnswers}
          wrongAnswers={wrongAnswers}
          unattemptedQuestions={unattemptedQuestions}
          percentage={percentage}
          timeSpent={totalTimeSpent}
          averageTimePerQuestion={averageTimePerQuestion}
          username={user.username}
          subject={decodeURIComponent(subject || "")}
          chapterBreakdown={chapterBreakdown}
          questions={graded.questions}
          quizProgress={graded.answers}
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
