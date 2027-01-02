"use client";
import { createSingleSessionChannel } from "@/lib/singleSessionChannel";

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

import StudyModeTabs from "@/components/quiz/StudyModeTabs";
import ReviewOverview from "@/components/quiz/ReviewOverview";
import { useHintSelection } from "@/hooks/useHintSelection";
import { useQuestionBank } from "@/hooks/useQuestionBank";
import { useTheoryProgress } from "@/hooks/useTheoryProgress";
import { useQuizScoring } from "@/hooks/useQuizScoring";
import { useHintEditor } from "@/hooks/useHintEditor";
import { usePracticeStart } from "@/hooks/usePracticeStart";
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
import { createOptionEditBasis } from "@/lib/questionOptionEditMapping";
import QuestionEditor from "@/components/quiz/QuestionEditor";
import HintEditor from "@/components/quiz/HintEditor";
import Sm2Rating from "@/components/quiz/Sm2Rating";
import AnswerResources from "@/components/quiz/AnswerResources";
import QuizNavigation from "@/components/quiz/QuizNavigation";
import { useSm2Rating } from "@/hooks/useSm2Rating";
import {createSessionWriter,sendSession,deleteSession} from "@/lib/sessionWriter";
import { useSessionSync } from "@/hooks/useSessionSync";
import { useEffect, useState, useRef, useCallback, useMemo, memo } from "react";
import {StudyShortcuts,Reflect} from "@/components/quiz/StudyShortcuts";
import {useExamTimer} from "@/hooks/useExamTimer";
import Sm2Feedback from "@/components/quiz/Sm2Feedback";
import QuizOptions from "@/components/quiz/QuizOptions";
import {scheduleReview,scoredRound,isQuizBackground} from "@/lib/quizReview";
import { readOptionIdentity, shuffleQuestionOptions } from "@/lib/questionOptionIds";
import { canEditQuizQuestion, computeAutoExpandedOptionHints, correctOptionText, quizAttemptIdentity, resolveQuizChoice, resolveQuizProgressCorrectness } from "@/lib/quizChoiceIdentity";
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
} from "@/lib/sm2AdaptiveTiming";
import { parseHint } from "@/lib/hintUtils";

import { useChatWidth } from "@/hooks/useChatWidth";

import { buildHierarchicalBreakdown, makeTopicReadKey, resolveRecommendedNextStep, resolveSessionScopeAndNextStep } from "@/lib/learningPath";

import { inspectSessionRestore, createQuizSessionSnapshot, singleQuizSessionKey } from "@/lib/quizSessionStorage";
import { queueQuizStats } from "@/lib/quizOutbox";
import { useQuizSession } from "@/hooks/useQuizSession";
import SessionProgress from "@/components/study-plan/SessionProgress";
import { useAnswerGuard } from "@/hooks/useAnswerGuard";

import { applySkipIfUnanswered, computeProgressSegments } from "@/lib/quizProgressUtils";

import { useQuizPreferences } from "@/hooks/useQuizPreferences";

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
  const { refreshPoints } = usePoints();
  // Tách riêng điểm lượt làm bài hiện tại khỏi Tổng xu tích lũy trên Header.
  const [sessionScore, setSessionScore] = useState(0);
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
  
  // Các state mới hỗ trợ Thống kê câu hỏi & Bộ lọc + Chế độ ôn tập
  const [practiceMode, setPracticeMode] = useState("normal"); // "normal" | "unseen" | "wrong" | "deep_dive" | "due_today"
  const [studyMode, setStudyMode] = useState("practice"); // "practice" | "exam" | "flashcard"
  const {
    autoNextEnabled, setAutoNextEnabled, shortcutHintVisible, topicPracticeSizePref,
    handleToggleAutoNext, handleSetShortcutHintVisible, handleChangeTopicPracticeSizePref,
    shortcutHelpOpen, setShortcutHelpOpen, shortcutHelpRef, sm2TimingConfig, sm2TimingConfigRef,
    updateSm2TimingConfig, handleResetAdaptiveTiming, handleResetAllTiming,
    handleSm2ConfigChange, effectiveSm2Multipliers
  } = useQuizPreferences(user);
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
  const [theoryModalState, setTheoryModalState] = useState({ open: false, chapter: "", topic: "", anchor: "", guidedMode: false });
  const [theoryQuickOpen, setTheoryQuickOpen] = useState(false);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState(false);
  const [aiDrawerWidth, setAiDrawerWidth, handleStartAiDrawerResize] = useChatWidth("quiz_ai_drawer_width_v1", 420);
  const [variantPanelOpen, setVariantPanelOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [aiGeneratingHint, setAiGeneratingHint] = useState(false);
  const [aiHintError, setAiHintError] = useState("");
  const [sessionWriter] = useState(()=>createSessionWriter(sendSession));

  const [flaggedQuestions, setFlaggedQuestions] = useState({}); // Đánh dấu câu nghi ngờ khi thi thử
  const [examTimeLeft, setExamTimeLeft] = useState(0); // Số giây còn lại của phiên thi thử
  const [examTotalDuration, setExamTotalDuration] = useState(0); // Tổng thời lượng ban đầu của phiên thi thử
  const [flashcardRevealed, setFlashcardRevealed] = useState(false); // Lật thẻ ở chế độ Flashcard
  const [flashcardRatedQuality, setFlashcardRatedQuality] = useState(null); // Lưu mức SM-2 vừa chọn để highlight trong 1.2s chờ chuyển thẻ
  const [showAssessmentModal, setShowAssessmentModal] = useState(false); // Modal xuất báo cáo đánh giá cho AI Tutor
  const [metadataExpanded, setMetadataExpanded] = useState(false);
  const [roadmapExpanded, setRoadmapExpanded] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [examMapExpanded, setExamMapExpanded] = useState(false);

  // State làm bài trắc nghiệm
  const [questions, setQuestions] = useState([]);
  const [editingQuestion, setEditingQuestion] = useState(null); // Quản lý Inline-edit
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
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
  const [showSm2TimingModal, setShowSm2TimingModal] = useState(false);
  // attempt_ui-ux: chỉ phát khi chọn đáp án mới, tránh phát lại khi xem câu cũ.
  const [sm2Burst, setSm2Burst] = useState(null);
  const calibratedQuestionsRef = useRef(new Set());
  const [unlockedNextTopicInSession, setUnlockedNextTopicInSession] = useState(false);
  const [autoNextCountdown, setAutoNextCountdown] = useState(null);
  const questionSignalsRef = useRef({});
  const questionSm2MapRef = useRef({});
  questionSm2MapRef.current = questionSm2Map;


  // Lưu trữ trạng thái từng câu hỏi để hỗ trợ Quay lại (Back)
  const [quizProgress, setQuizProgress] = useState({});
  const [savedSessions, setSavedSessions] = useState([]);
  const [sessionSuperseded, setSessionSuperseded] = useState({ stopped: false, reason: "" });
  const [restoredNotice, setRestoredNotice] = useState(false);
  const [sessionSyncWarning, setSessionSyncWarning] = useState("");
  const [focusMode, setFocusMode] = useState(true); // Tự động ẩn Header/Footer khi đang tập trung làm bài
  const [expandedOptionHints, setExpandedOptionHints] = useState({}); // Trạng thái mở rộng giải thích từng đáp án
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false); // Menu công cụ phụ
  const sessionHydratedRef = useRef(false);
  const activeSessionKeyRef = useRef("");
  const activeSessionIdRef = useRef("");
  const activeSessionTokenRef = useRef("");
  const activeSessionVersionRef = useRef(0);
  const activeSessionGenerationRef=useRef("");
  const activeSessionOwnedSnapshotRef=useRef(null);
  const sessionChannelRef = useRef(null);
  const sessionHistoryIdRef = useRef("");
  const syncedAnswersRef = useRef(new Set());
  const quizProgressRef = useRef(quizProgress);
  const questionsRef = useRef(questions);
  const studyModeRef = useRef(studyMode);
  quizProgressRef.current = quizProgress;
  questionsRef.current = questions;
  studyModeRef.current = studyMode;

  // Khi chuyển câu: đặt lại UI phụ; nếu câu mới đã trả lời ở chế độ ôn luyện thì mở sẵn giải thích đáp án đúng (và đáp án sai đã chọn).
  useEffect(() => {
    setMetadataExpanded(false);
    const saved = quizProgressRef.current[currentQuestionIndex];
    if (studyModeRef.current === "practice" && saved?.isAnswered) {
      setExpandedOptionHints(
        computeAutoExpandedOptionHints(questionsRef.current[currentQuestionIndex], saved.selectedOptionId)
      );
    } else {
      setExpandedOptionHints({});
    }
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

  // Tự động ẩn thông báo toast cảnh báo đồng bộ phiên sau 5 giây
  useEffect(() => {
    if (!sessionSyncWarning) return;
    const timer = setTimeout(() => {
      setSessionSyncWarning("");
    }, 5000);
    return () => clearTimeout(timer);
  }, [sessionSyncWarning]);

  const autoNextTimerRef = useRef(null);
  const handleNextRef = useRef(null);
  const handleFlashcardRateRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // Helper xử lý highlight và phân tách hint đã được đưa về src/lib/hintUtils.js để dùng chung.

  // Áp dụng bôi đen Highlight tạm thời trên các thẻ contentEditable của V3
  const { applyHighlight, clearHighlight } = useHintSelection({
    setToolbarState, setShowHint, setShowHintForm, setHintInput, setIsEditingHint, setSelectedOptionForEdit,
    currentQuestionIndex, isConfigured, showResults, isEditingHint, questions
  });

  // 1. Hàm tải thống kê câu hỏi từ API Turso Database (bảo mật Server-side)
  const {
    rawQuestions, setRawQuestions, questionStatsMap, setQuestionStatsMap, statsLoading, deepDiveMap,
    fetchQuestionStats, handleToggleDeepDive, handleDeleteQuestion, handleSaveEdit
  } = useQuestionBank({
    user, subject, setSelectedQuestionCount, isConfigured, withLoading,
    editingQuestion, setEditingQuestion
  });

  // Trình sửa dùng thứ tự canonical từ ngân hàng, không đưa mảng đã shuffle lên writer.
  const beginQuestionEdit = useCallback((currentQuestion) => {
    const canonical = rawQuestions.find(q => q.id === currentQuestion?.id);
    if (!canEditQuizQuestion(currentQuestion, canonical)) {
      alert("Câu hỏi đã có phiên bản khác trong ngân hàng. Hãy mở phiên học mới để chỉnh sửa phiên bản hiện hành.");
      return;
    }
    setEditingQuestion({
      ...canonical,
      // Danh tính gốc cố định trong suốt lượt chỉnh sửa, không dùng lại vị trí phiên học đã trộn.
      _optionEditBasis: createOptionEditBasis(canonical),
      _preserveEditedOptionIds: canonical.options.map(() => false),
    });
  }, [rawQuestions]);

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

  const {
    syncTheoryProgressRemote, readTopicsMap, quickChecksMap, handleSaveTheoryOverride, handleResetTheoryOverride,
    decodedSubject, subjectCurriculum, handleToggleReadTopic, handleQuickChecksChange, markTopicPracticeCompleted
  } = useTheoryProgress({
    subject, sessionHydratedRef, setSourceFilter, setHubMode, user, setOrderMode
  });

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
    questions, questionSm2MapRef, quizProgress, currentQuestionIndex, getQuestionSignals,
    timePerQuestion, questionStatsMap, studyMode, autoNextEnabled, flaggedQuestions,
    deepDiveMap, sm2TimingConfig, setQuestionSm2Map, showSm2TimingModal, isConfigured,
    showResults, isAnswered, user, decodedSubject, sessionHistoryIdRef, activeSessionIdRef,activeSessionGenerationRef,setQuestionStatsMap,
    setSm2Burst, cancelAutoNext, calibratedQuestionsRef, sm2TimingConfigRef, updateSm2TimingConfig,
    isSubmittingQuizRef, hasSubmittedSessionRef, setAutoNextCountdown, autoNextTimerRef,
    handleNextRef
  });

  const handleTimerPauseChange = useCallback(({ isPaused }) => {
    setIsTimerPaused(Boolean(isPaused));
  }, []);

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

  const markSessionSuperseded = useCallback((reason) => {
    cancelAutoNext();
    sessionWriter.cancelPending?.();
    setIsTimerPaused(true);
    setSessionSuperseded({
      stopped: true,
      reason:
        reason ||
        "Tiến trình làm bài này đã bị dừng vì bạn đã mở một tiến trình mới hơn ở tab hoặc thiết bị khác.",
    });
  }, [cancelAutoNext, sessionWriter]);

  // Lắng nghe kênh BroadcastChannel/storage để dừng ngay tab cũ khi mở tiến trình mới cùng trình duyệt.
  useEffect(() => {
    if (!user?.username || !decodedSubject) return;
    const channel = createSingleSessionChannel({
      username: user.username,
      subject: decodedSubject,
      onSuperseded: () => {
        if (!isConfigured || showResults) return;
        markSessionSuperseded(
          "Tiến trình làm bài này đã bị dừng vì bạn đã mở một tiến trình mới hơn ở tab khác."
        );
      },
    });
    sessionChannelRef.current = channel;
    if (activeSessionTokenRef.current) {
      channel.setCurrentToken(activeSessionTokenRef.current);
    }
    return () => {
      channel.close();
      if (sessionChannelRef.current === channel) {
        sessionChannelRef.current = null;
      }
    };
  }, [user?.username, decodedSubject, isConfigured, showResults, markSessionSuperseded]);

  const completedSession = useRef("");
  const clearActiveSavedSession = useCallback(() => {
    const tokenToRemove = activeSessionTokenRef.current;
    const keyToRemove = activeSessionKeyRef.current;
    const wasSuperseded = sessionSuperseded.stopped;

    sessionChannelRef.current?.setCurrentToken?.("");
    if (!wasSuperseded && user?.username && decodedSubject && tokenToRemove) {
      sessionWriter.clear(async () => {
        const params = new URLSearchParams({
          username: user.username,
          subject: decodedSubject,
          activeToken: tokenToRemove,
        });
        const response = await deleteSession(params);
        return response.ok;
      });
    } else {
      sessionWriter.cancelPending?.();
    }

    if (keyToRemove) {
      setSavedSessions((prev) => prev.filter((entry) => entry.key !== keyToRemove));
    }
    activeSessionKeyRef.current = "";
    activeSessionIdRef.current = "";
    activeSessionTokenRef.current = "";
    activeSessionVersionRef.current = 0;
    activeSessionGenerationRef.current = "";
    activeSessionOwnedSnapshotRef.current = null;
    completedSession.current = sessionHistoryIdRef.current;
    sessionHistoryIdRef.current = "";
    syncedAnswersRef.current = new Set();
    setRestoredNotice(false);
    setSessionSyncWarning("");
    setSessionSuperseded({ stopped: false, reason: "" });
  }, [user?.username, decodedSubject, sessionWriter, sessionSuperseded.stopped]);

  const applySavedSession = useCallback((entry, claimedToken = "") => {
    const inspection = inspectSessionRestore(entry.session, rawQuestions);
    if (inspection.status !== "ready" || !inspection.questions) {
      setSavedSessions((prev) =>
        prev.map((item) =>
          (item.entryId || item.key) === (entry.entryId || entry.key)
            ? { ...item, restoreStatus: inspection.status, restoreReason: inspection.reason }
            : item
        )
      );
      return false;
    }
    const restoredQuestions = inspection.questions;
    const saved = entry.session;
    const restoredProgress = inspection.quizProgress ?? saved.quizProgress;
    const nextToken =
      claimedToken ||
      saved.activeToken ||
      (typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

    questionSignalsRef.current = {};
    setQuestionSm2Map(saved.ratingMap || {});
    activeSessionKeyRef.current = singleQuizSessionKey({
      username: user?.username || saved.username || "guest",
      subject: decodedSubject,
    });
    activeSessionIdRef.current = saved.sessionId || `${Date.now()}`;
    activeSessionTokenRef.current = nextToken;
    activeSessionVersionRef.current = saved.sessionVersion ?? 0;
    activeSessionGenerationRef.current = saved.sessionGeneration ?? "";
    activeSessionOwnedSnapshotRef.current = saved;
    sessionChannelRef.current?.announce?.(nextToken, activeSessionIdRef.current);
    setSessionSuperseded({ stopped: false, reason: "" });
    hasSubmittedSessionRef.current = false;
    sessionHistoryIdRef.current = saved.historyId || sessionHistoryIdRef.current || Date.now().toString();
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
    setSelectedOptionId(restoredProgress[saved.currentQuestionIndex]?.selectedOptionId ?? saved.selectedOptionId);
    setIsAnswered(saved.studyMode === "exam" ? false : saved.isAnswered);
    setExpandedOptionHints(
      saved.studyMode === "practice" && saved.isAnswered
        ? computeAutoExpandedOptionHints(
            restoredQuestions[saved.currentQuestionIndex],
            restoredProgress[saved.currentQuestionIndex]?.selectedOptionId ?? saved.selectedOptionId
          )
        : {}
    );
    setQuizProgress(restoredProgress);
    setFlaggedQuestions(saved.flaggedQuestions);
    setFlashcardRevealed(saved.flashcardRevealed);
    setCorrectAnswers(saved.correctAnswers);
    setWrongAnswers(saved.wrongAnswers);
    setUnattemptedQuestions(saved.unattemptedQuestions);
    setTotalTimeSpent(saved.totalTimeSpent);
    setTimePerQuestion(saved.timePerQuestion);
    setSessionScore(saved.points);
    setExamTotalDuration(saved.examTotalDuration);
    setExamTimeLeft(
      saved.studyMode === "exam" && saved.examEndsAt
        ? Math.max(0, Math.ceil((saved.examEndsAt - Date.now()) / 1000))
        : saved.examTimeLeft
    );
    setShowResults(false);
    setIsConfigured(true);
    setRestoredNotice(true);
    setSessionSyncWarning("");
    return true;
  }, [rawQuestions, setSessionScore, setAutoNextEnabled, user?.username, decodedSubject]);

  // Đồng bộ trực tiếp tiến trình duy nhất (Single Active Session) lên máy chủ.
  useSessionSync({
    sessionHydratedRef, sessionSuperseded: sessionSuperseded.stopped, isConfigured, showResults, questions, user, activeSessionKeyRef,
    decodedSubject, studyMode, practiceMode, activeSessionIdRef, activeSessionVersionRef, activeSessionTokenRef, activeSessionGenerationRef, activeSessionOwnedSnapshotRef, activeSessionMeta,
    questionSm2Map, sessionHistoryIdRef, selectedQuestionCount, selectedChapters, selectedTopics,
    sourceFilter, qTypeFilter, difficultyFilter, orderMode, cumulativeReview, autoNextEnabled,
    currentQuestionIndex, selectedOptionId, isAnswered, quizProgress, flaggedQuestions,
    flashcardRevealed, points: sessionScore, correctAnswers, wrongAnswers, unattemptedQuestions, totalTimeSpent,
    timePerQuestion, examTotalDuration, examTimeLeft, sessionWriter,
    onSessionConflict: setSessionSyncWarning,
    onSessionSuperseded: markSessionSuperseded
  });

  // Khởi chạy chế độ chỉnh sửa gợi ý & highlight v3
  const handleStartEditHint = useCallback(() => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return;

    // Hủy bỏ việc tự động chuyển câu tiếp theo nếu đang đếm ngược (khi làm đúng)
    cancelAutoNext();
    const canonical = rawQuestions.find(q => q.id === currentQ.id);
    if (!canEditQuizQuestion(currentQ, canonical)) {
      alert("Câu hỏi đã có phiên bản khác. Hãy mở phiên học mới để chỉnh gợi ý phiên bản hiện hành.");
      return;
    }
    const parsed = parseHint(currentQ.hint_text, currentQ);
    // Đồng bộ hint hiện có của 4 đáp án vào mảng state hintInputs
    setHintInputs(parsed.options.map(o => o.hint || ""));
    setIsEditingHint(true);
  }, [questions, currentQuestionIndex, cancelAutoNext, rawQuestions]);

  const { saveResultToHistory, saveQuestionStats, computeSessionStats } = useQuizScoring({
    user, quizProgress, questions, subject, points: sessionScore, correctAnswers, wrongAnswers, unattemptedQuestions,
    totalTimeSpent, activeSessionIdRef, activeSessionTokenRef, activeSessionGenerationRef, syncedAnswersRef, questionSignalsRef, questionSm2MapRef, questionStatsMap,
    studyMode, autoNextEnabled, flaggedQuestions, deepDiveMap, sm2TimingConfig
  });

  // Chấm điểm và nộp bài toàn bộ phiên Thi thử bấm giờ (khóa chống nộp lặp)
  const submitExamSession = useCallback(async () => {
    if (sessionSuperseded.stopped || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    const verifiedStats = computeSessionStats(quizProgress);
    if (verifiedStats.invalid.length) {
      alert("Không thể xác minh một số phương án đã chọn. Phiên làm bài được giữ lại để đối chiếu, chưa nộp bài.");
      return;
    }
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
      } = verifiedStats;
      const elapsed = Math.max(1, examTotalDuration - examTimeLeft);

      setCorrectAnswers(finalCorrect);
      setWrongAnswers(finalWrong);
      setUnattemptedQuestions(finalUnattempted);
      setSessionScore(finalScore);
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
            isCorrect: resolveQuizProgressCorrectness(q, p) === true,
            thinkingSeconds: Number(sig.thinkingSeconds || p.timeSpent || 0),
            question: q,
            studyMode: "exam",
            answerChangeCount: Number(sig.answerChangeCount || 0),
            flagged: Boolean(flaggedQuestions[idx]),
            markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[q.id]),
            wasRegressed: resolveQuizProgressCorrectness(q, p) === false && recent[recent.length - 1] === "C",
            timingConfig: sm2TimingConfig,
          }),
          isManualOverride: false,
        };
      });
      setQuestionSm2Map(nextExamSm2);
      await withLoading(
        async () => {
          // Bước 1: Chốt lịch sử trước; server tự xóa phiên dở trong cùng transaction để triệt tiêu deadlock.
          await saveResultToHistory(
            finalUnattempted,
            elapsed,
            {
              correct: finalCorrect,
              wrong: finalWrong,
              score: finalScore,
            },
            null,
            historyId
          );
          // Bước 2: Đồng bộ thống kê câu hỏi riêng biệt; nếu lỗi mạng tạm thời vẫn giữ outbox tự gửi lại.
          try {
            await saveQuestionStats(null, { sourceRef: `history:${historyId}`, sourceMode: "exam" });
          } catch (statsError) {
            console.warn("[Quiz Stats Deferred]:", statsError);
          }
        },
        {
          message: "Đang nộp bài thi...",
          description: "Đang chấm điểm và lưu kết quả lên hệ thống",
        }
      );
      fetchQuestionStats();
      refreshPoints();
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
    } catch (error) {
      hasSubmittedSessionRef.current = false;
      console.error(error);
      if (error?.code === "SESSION_SUPERSEDED") {
        markSessionSuperseded(error.message);
      } else {
        alert("Chưa xác nhận lưu kết quả. Tiến trình vẫn được giữ, vui lòng thử nộp lại.");
      }
    } finally {
      isSubmittingQuizRef.current = false;
      setIsSubmittingQuiz(false);
    }
  }, [sessionSuperseded.stopped, cancelAutoNext, showResults, computeSessionStats, quizProgress, questions, questionStatsMap, flaggedQuestions, deepDiveMap, sm2TimingConfig, examTotalDuration, examTimeLeft, withLoading, saveResultToHistory, saveQuestionStats, fetchQuestionStats, refreshPoints, clearActiveSavedSession, markSessionSuperseded, activeSessionMeta.selectedChapters, activeSessionMeta.selectedTopics, markTopicPracticeCompleted]);

  // Hủy mọi timer tự chuyển câu ngay khi chuyển sang màn hình kết quả
  useEffect(() => {
    if (showResults) {
      cancelAutoNext();
    }
  }, [showResults, cancelAutoNext]);

  useExamTimer(isConfigured && !showResults && studyMode==="exam" && !isTimerPaused && !sessionSuperseded.stopped,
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
      const updated = activeSessionMeta.planId ? questions : scheduleReview(questions,quizProgress,currentQuestionIndex,questionSm2MapRef.current[currentQuestionIndex]?.quality);
      if (updated !== questions) setQuestions(updated);
      finalizeQuestionSm2(currentQuestionIndex);
    }

    if (studyMode === "flashcard") {
      if (currentQuestionIndex + 1 < questions.length) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setFlashcardRevealed(false);
        setSelectedOptionId(null);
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
        setSelectedOptionId(saved?.selectedOptionId || null);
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
    if (stats.invalid.length) {
      alert("Không thể xác minh phương án đã chọn. Tiến trình vẫn được giữ lại để đối chiếu.");
      return;
    }
    setCorrectAnswers(stats.correct);
    setWrongAnswers(stats.wrong);
    setUnattemptedQuestions(stats.unattempted);
    setSessionScore(stats.score);

    const nextQuestion = currentQuestionIndex + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestionIndex(nextQuestion);

      const savedState = nextProgress[nextQuestion];
      if (savedState) {
        setSelectedOptionId(savedState.selectedOptionId);
        setIsAnswered(savedState.isAnswered);
      } else {
        setSelectedOptionId(null);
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
          async () => {
            await saveResultToHistory(
              stats.unattempted,
              nextTimeSpent,
              {
                correct: stats.correct,
                wrong: stats.wrong,
                score: stats.score,
              },
              nextProgress,
              historyId
            );
            try {
              await saveQuestionStats(nextProgress, { sourceRef: `history:${historyId}`, sourceMode: studyMode || "practice" });
            } catch (statsError) {
              console.warn("[Quiz Stats Deferred]:", statsError);
            }
          },
          {
            message: "Đang nộp bài & tổng hợp kết quả...",
            description: "Đang lưu lịch sử làm bài và cập nhật tiến độ",
          }
        );
        fetchQuestionStats();
        refreshPoints();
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
      } catch (error) {
        hasSubmittedSessionRef.current = false;
        console.error(error);
        if (error?.code === "SESSION_SUPERSEDED") {
          markSessionSuperseded(error.message);
        } else {
          alert("Chưa xác nhận lưu kết quả. Tiến trình vẫn được giữ, vui lòng thử nộp lại.");
        }
      } finally {
        isSubmittingQuizRef.current = false;
        setIsSubmittingQuiz(false);
      }
    }
  }, [autoNextCountdown, showResults, cancelAutoNext, studyMode, totalTimeSpent, isAnswered, quizProgress, currentQuestionIndex, timePerQuestion, questions, computeSessionStats, withLoading, saveResultToHistory, saveQuestionStats, fetchQuestionStats, refreshPoints, submitExamSession, clearActiveSavedSession, markSessionSuperseded, getQuestionSignals, recomputeAutoSm2ForIndex, finalizeQuestionSm2, activeSessionMeta.planId, activeSessionMeta.selectedChapters, activeSessionMeta.selectedTopics, markTopicPracticeCompleted]);

  // Luôn giữ tham chiếu tới phiên bản handleNext mới nhất cho timer Auto-Next
  handleNextRef.current = handleNext;

  const handleAnswer = useCallback((optionId) => {
    if (studyMode === "flashcard") return;
    setPendingClick(null);
    setFocusedOptionIndex(null);
    const currQ = questions[currentQuestionIndex];
    const choice = resolveQuizChoice(currQ, optionId);
    if (!choice) {
      alert("Không thể xác minh phương án này với phiên bản câu hỏi. Tiến trình được giữ nguyên.");
      return;
    }
    const { isCorrect } = choice;

    // Ở chế độ Thi thử bấm giờ: cho phép chọn/đổi đáp án tự do, chưa chấm đúng/sai ngay
    if (studyMode === "exam") {
      const prevPicked = quizProgress[currentQuestionIndex]?.selectedOptionId || selectedOptionId;
      const sig = getQuestionSignals(currentQuestionIndex);
      if (prevPicked && prevPicked !== optionId) {
        sig.answerChangeCount = Number(sig.answerChangeCount || 0) + 1;
      }
      sig.thinkingSeconds = Math.max(Number(sig.thinkingSeconds || 0), Number(timePerQuestion || 0));
      setSelectedOptionId(optionId);
      setQuizProgress((prev) => ({
        ...prev,
        [currentQuestionIndex]: {
          ...choice,
          isAnswered: true,
          timeSpent: sig.thinkingSeconds,
          isSkipped: false,
        },
      }));
      return;
    }

    if (isAnswered) return;
    setSelectedOptionId(optionId);
    setIsAnswered(true);
    // Tự động mở phần giải thích của đáp án đúng (và đáp án sai vừa chọn) mà không ảnh hưởng tín hiệu openedExplanation của Auto-SM-2.
    setExpandedOptionHints(computeAutoExpandedOptionHints(currQ, optionId));
    setTotalTimeSpent(totalTimeSpent + timePerQuestion);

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
    setSm2Burst({...autoSm2,advance:isCorrect && autoNextEnabled && !quizProgress[currentQuestionIndex]?.isAnswered});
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
      ...choice,
      isAnswered: true,
      timeSpent: sig.thinkingSeconds,
      isSkipped: false
    };
    setQuizProgress(newProgress);

    const stats = computeSessionStats(newProgress);
    if (stats.invalid.length) {
      alert("Không thể xác minh một số phương án trong phiên. Đã giữ tiến trình, chưa đồng bộ điểm.");
      return;
    }
    setSessionScore(stats.score);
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
          sessionId: activeSessionIdRef.current,
          sessionGeneration:activeSessionGenerationRef.current,
          stats: [
            {
              id: currQ.id,
              question_text: currQ.question,
              isAnswered: true,
              isEncountered: true,
              isCorrect,
              ...quizAttemptIdentity(currQ, optionId),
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

  }, [setPendingClick, studyMode, autoNextEnabled, isAnswered, selectedOptionId, totalTimeSpent, timePerQuestion, questions, currentQuestionIndex, quizProgress, computeSessionStats, user?.username, decodedSubject, getQuestionSignals, questionStatsMap, flaggedQuestions, deepDiveMap, sm2TimingConfig, setQuestionStatsMap]);

  function finishBurst(quality) {
    setSm2Burst(null);
    if(quality!==sm2Burst.quality)handleManualSm2Override(quality,false,true);
    if(!sm2Burst.advance || !autoNextEnabled || showResults || isSubmittingQuizRef.current || hasSubmittedSessionRef.current)return;
    cancelAutoNext();
    setAutoNextCountdown(3);
    autoNextTimerRef.current=setTimeout(()=>{
      if(!isSubmittingQuizRef.current&&!hasSubmittedSessionRef.current)handleNextRef.current?.({fromAutoNext:true});
    },3000);
    countdownIntervalRef.current=setInterval(()=>setAutoNextCountdown(prev=>Math.max(0,prev-1)),1000);
  }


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
        setSelectedOptionId(null);
        setIsAnswered(false);
        return;
      }

      const savedState = quizProgress[prevIndex];
      if (savedState) {
        setSelectedOptionId(savedState.selectedOptionId);
        setIsAnswered(studyMode === "exam" ? false : savedState.isAnswered);
      } else {
        setSelectedOptionId(null);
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
  const { handleGenerateAiHintV3, handleSubmitHint } = useHintEditor({
    questions, currentQuestionIndex, aiGeneratingHint, setAiGeneratingHint, setAiHintError,
    withLoading, subject, user, setHintInputs, setIsSubmittingHint, hintInputs,
    setRawQuestions, setIsEditingHint
  });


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
    if (sessionSuperseded.stopped || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
    const stats = computeSessionStats(quizProgress);
    if (stats.invalid.length) {
      alert("Không thể xác minh một số phương án đã chọn. Phiên làm bài được giữ lại để đối chiếu, chưa nộp bài.");
      return;
    }
    isSubmittingQuizRef.current = true;
    hasSubmittedSessionRef.current = true;
    setIsSubmittingQuiz(true);
    try {
      cancelAutoNext();
      if (studyMode === "practice" && isAnswered) {
        finalizeQuestionSm2(currentQuestionIndex);
      }

      const finalTime = totalTimeSpent + (isAnswered ? 0 : timePerQuestion);
      setCorrectAnswers(stats.correct);
      setWrongAnswers(stats.wrong);
      setUnattemptedQuestions(stats.unattempted);
      setSessionScore(stats.score);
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
            isCorrect: resolveQuizProgressCorrectness(q, p) === true,
            thinkingSeconds: Number(sig.thinkingSeconds || p.timeSpent || 0),
            question: q,
            studyMode: "exam",
            answerChangeCount: Number(sig.answerChangeCount || 0),
            flagged: Boolean(flaggedQuestions[idx]),
            markedDeepDive: Boolean(sig.markedDeepDive || deepDiveMap[q.id]),
            wasRegressed: resolveQuizProgressCorrectness(q, p) === false && recent[recent.length - 1] === "C",
            timingConfig: sm2TimingConfig,
          }),
          isManualOverride: false,
        };
      });
      setQuestionSm2Map(nextExamSm2);
      await withLoading(
        async () => {
          await saveResultToHistory(
            stats.unattempted,
            finalTime,
            {
              correct: stats.correct,
              wrong: stats.wrong,
              score: stats.score,
            },
            null,
            historyId
          );
          try {
            await saveQuestionStats(null, { sourceRef: `history:${historyId}`, sourceMode: studyMode || "practice" });
          } catch (statsError) {
            console.warn("[Quiz Stats Deferred]:", statsError);
          }
        },
        {
          message: "Đang nộp bài & lưu kết quả...",
          description: "Đang đồng bộ lịch sử làm bài và thống kê học tập",
        }
      );
      fetchQuestionStats();
      refreshPoints();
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
    } catch (error) {
      hasSubmittedSessionRef.current = false;
      console.error(error);
      if (error?.code === "SESSION_SUPERSEDED") {
        markSessionSuperseded(error.message);
      } else {
        alert("Chưa xác nhận lưu kết quả. Tiến trình vẫn được giữ, vui lòng thử nộp lại.");
      }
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
    setSessionScore(0);
    setSelectedOptionId(null);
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
    handlePrevious, selectedOptionId
  });

  const handleContainerClick = (e) => {
    if (sessionSuperseded.stopped || isSubmittingQuiz || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults) return;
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

    if (isAnswered && resolveQuizProgressCorrectness(questions[currentQuestionIndex], quizProgress[currentQuestionIndex]) === false) {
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

  // Đồng bộ bước học đề xuất giữa màn hình chọn môn và màn hình kết quả theo lộ trình đề xuất (guidedPath)
  const recommendedNextStep = useMemo(
    () => resolveRecommendedNextStep({ guidedPath, roadmapProgress }),
    [guidedPath, roadmapProgress]
  );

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

      const nextSessionKey = singleQuizSessionKey({
        username: user?.username || "guest",
        subject: decodedSubject,
      });
      if (selectedQuestions.some(q => !readOptionIdentity(q))) {
        alert("Ngân hàng có câu hỏi chưa thể xác minh phương án. Hãy tải lại trước khi bắt đầu phiên.");
        return;
      }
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
      setSessionSuperseded({ stopped: false, reason: "" });

      // Xáo trộn ngẫu nhiên thứ tự các đáp án cho từng câu hỏi được chọn để tránh học vẹt
      const questionsWithShuffledOptions = selectedQuestions.map(q => shuffleQuestionOptions(q, shuffleQuestions));
      const newSessionId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const newActiveToken =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const newHistoryId = Date.now().toString();
      const totalSecs =
        nextStudyMode === "exam"
          ? (subjectCurriculum
              ? Math.max(5, questionsWithShuffledOptions.length) * 60
              : Math.max(15, Math.ceil(questionsWithShuffledOptions.length * 1.2)) * 60)
          : 0;

      activeSessionIdRef.current = newSessionId;
      activeSessionTokenRef.current = newActiveToken;
      activeSessionVersionRef.current = 1;
      activeSessionGenerationRef.current = "";
      activeSessionOwnedSnapshotRef.current = null;
      sessionHistoryIdRef.current = newHistoryId;
      hasSubmittedSessionRef.current = false;
      syncedAnswersRef.current = new Set();
      activeSessionKeyRef.current = nextSessionKey;
      sessionChannelRef.current?.announce?.(newActiveToken, newSessionId);

      // Ghi đè ngay tiến trình cũ trên máy chủ để mọi tab/thiết bị khác dừng lập tức.
      if (user?.username) {
        const initialSnapshot = createQuizSessionSnapshot(
          {
            sessionId: newSessionId,
            sessionVersion: 0,
            activeToken: newActiveToken,
            planId: meta.planId || "",
            ratingMap: {},
            historyId: newHistoryId,
            username: user.username,
            subject: decodedSubject,
            studyMode: nextStudyMode,
            practiceMode: nextPracticeMode,
            selectedQuestionCount: questionsWithShuffledOptions.length,
            selectedChapters: nextSelectedChapters,
            selectedTopics: nextSelectedTopics,
            sourceFilter,
            qTypeFilter,
            difficultyFilter,
            orderMode,
            cumulativeReview,
            autoNextEnabled,
            questions: questionsWithShuffledOptions,
            currentQuestionIndex: 0,
            selectedOptionId: null,
            isAnswered: false,
            quizProgress: {},
            flaggedQuestions: {},
            flashcardRevealed: false,
            points: 0,
            correctAnswers: 0,
            wrongAnswers: 0,
            unattemptedQuestions: questionsWithShuffledOptions.length,
            totalTimeSpent: 0,
            timePerQuestion: 0,
            examTotalDuration: totalSecs,
            examTimeLeft: totalSecs,
          },
          Date.now()
        );
        if (initialSnapshot) {
          activeSessionOwnedSnapshotRef.current = initialSnapshot;
          sendSession({
            username: user.username,
            subject: decodedSubject,
            session: initialSnapshot,
            activeToken: newActiveToken,
            mode: "start",
            onResult: ({ status, sessionId: srvId, sessionVersion: srvVer }) => {
              if (activeSessionTokenRef.current !== newActiveToken) return;
              if (status === "saved") {
                if (srvId) activeSessionIdRef.current = srvId;
                if (Number.isSafeInteger(srvVer)) activeSessionVersionRef.current = srvVer;
              }
            },
          });
        }
      }

      setRestoredNotice(false);
      setSessionSyncWarning("");
      setQuestions(questionsWithShuffledOptions);
      setCurrentQuestionIndex(0);
      setSelectedOptionId(null);
      setIsAnswered(false);
      setShowResults(false);
      setCorrectAnswers(0);
      setWrongAnswers(0);
      setUnattemptedQuestions(0);
      setTotalTimeSpent(0);
      setTimePerQuestion(0);
      setSessionScore(0);
      setQuizProgress({});
      setFlaggedQuestions({});
      setFlashcardRevealed(false);
      setExamMapExpanded(false);
      setExamTotalDuration(totalSecs);
      setExamTimeLeft(totalSecs);
      setIsConfigured(true);
    },
    [studyMode, practiceMode, selectedChapters, selectedTopics, sourceFilter, qTypeFilter, difficultyFilter, orderMode, cumulativeReview, autoNextEnabled, subjectCurriculum, user?.username, decodedSubject]
  );

  const { handleStartQuiz, handleQuickStartQuiz } = usePracticeStart({
    filteredQuestions, studyMode, subjectCurriculum, practiceMode, selectedTopics, sourceFilter,
    qTypeFilter, difficultyFilter, practiceStage, selectedChapters, selectedQuestionCount,
    questionStatsMap, rawQuestions, orderMode, cumulativeReview, deepDiveMap, startConfiguredSession,
    setStudyMode, setPracticeMode, activeSessionMeta, setSelectedChapters, setSelectedTopics,
    setOrderMode, setSourceFilter, topicPracticeSizePref, setSelectedQuestionCount
  });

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
        const historyId = sessionHistoryIdRef.current || Date.now().toString();
        sessionHistoryIdRef.current = historyId;
        queueQuizStats({
            username: user.username,
            subject: decodedSubject,
            sourceMode: "flashcard",
            sourceRef: `history:${historyId}`,
            sessionId: activeSessionIdRef.current,
          sessionGeneration:activeSessionGenerationRef.current,
            stats: [
              {
                id: currQ.id,
                question_text: currQ.question,
                isAnswered: true,
                isCorrect: isRemembered,
                isEncountered: true,
                ...quizAttemptIdentity(currQ),
                quality,
                thinkingSeconds: thinkingSecs,
                attemptIndex: idx,
                finalizeOnly: alreadySynced,
              },
            ],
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
    [questions, currentQuestionIndex, user?.username, decodedSubject, handleNext, timePerQuestion, cancelAutoNext, deepDiveMap, updateSm2TimingConfig, sm2TimingConfigRef, setQuestionStatsMap]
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
    username:user?.username, subject:decodedSubject, rawQuestions, sessionHydratedRef,activeSessionIdRef,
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

  if ((rawQuestions.length === 0 && !isConfigured && !savedSessions.length) || launch.loading) {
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
        <div className="quiz-setup w-full max-w-4xl bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-7 transition-all duration-300">
          <header className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                {subjectCurriculum && hubMode === "learn" ? "Học tập theo lộ trình" : "Ôn tập & Luyện thi"}
              </p>
              <h1 className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 capitalize">
                {decodeURIComponent(subject || "")}
              </h1>
            </div>
            <span className="self-start sm:self-auto inline-flex items-center rounded-full border border-slate-200/80 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap">
              {rawQuestions.length} câu hỏi
            </span>
          </header>

          {launch.error && <p role="alert" className="p-3 text-amber-800">{launch.error}</p>}
          <SessionProgress view={launch.view} />
          {savedSessions.length > 0 && (
            <section aria-label="Tiến trình đang làm dở" className="mb-5 border-y border-blue-100 py-4">
              <h2 className="text-base font-black text-slate-800">Tiến trình đang làm dở</h2>
              <div className="mt-3 space-y-2">
                {savedSessions.slice(0, 1).map((entry) => (
                  <div key={entry.entryId || entry.key} className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5">
                    <p className="min-w-0 flex-1 text-sm font-semibold text-slate-700">
                      {entry.session.studyMode === "exam" ? "Thi thử" : entry.session.studyMode === "flashcard" ? "Flashcard" : "Ôn luyện"} · Câu {entry.session.currentQuestionIndex + 1}/{entry.session.questionKeys.length} · Đã chọn {Object.values(entry.session.quizProgress||{}).filter((item) => item.isAnswered).length} câu
                    </p>
                    {entry.restoreStatus && entry.restoreStatus !== "ready" && (
                      <p role="alert" className="w-full text-sm font-semibold text-amber-800">
                        {entry.restoreReason || "Chưa xác minh được phiên bản câu hỏi."}
                      </p>
                    )}
                    <button type="button" disabled={Boolean(entry.restoreStatus && entry.restoreStatus !== "ready")} onClick={() => applySavedSession(entry)} className="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">Tiếp tục</button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm("Xóa tiến trình đang làm dở trên máy chủ? Thao tác không thể hoàn tác.")) return;
                        if (user?.username) {
                          const params = new URLSearchParams({
                            username: user.username,
                            subject: decodedSubject,
                            force: "1",
                          });
                          try {
                            const response = await deleteSession(params);
                            if (!response.ok) {
                              alert(response.reason || "Chưa xóa được tiến trình trên máy chủ.");
                              return;
                            }
                          } catch {
                            alert("Chưa xác minh xóa tiến trình trên máy chủ. Hãy kiểm tra kết nối.");
                            return;
                          }
                        }
                        setSavedSessions([]);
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

          <StudyShortcuts username={user?.username} subject={decodedSubject} bank={rawQuestions} stats={questionStatsMap} start={handleQuickStartQuiz} recall={recall} onRecall={value=>{
            setRecall(value);
            localStorage.setItem("quiz:recall:"+user.username,value?"1":"0");
          }}/>
          {/* Bộ chuyển đổi 2 chế độ rõ ràng sau khi chọn môn (khi môn có giáo trình) */}
          {subjectCurriculum && guidedPath && (
            <StudyModeTabs {...{
              hubMode, setHubMode, guidedPath, dueTodayQuestionsList, wrongQuestionsList
            }} />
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
          <ReviewOverview {...{
            progressPercentage, answeredQuestionsCount, totalInFilter, wrongQuestionsList, studyMode,
            setStudyMode, handleModeChange, practiceMode, dueTodayQuestionsList, deepDiveQuestionsList
          }} />
          )}

          {(!subjectCurriculum || hubMode === "review") && (
          <div className="mb-4 flex flex-wrap justify-stretch sm:justify-end gap-2">
            {subjectCurriculum && (
              <button
                type="button"
                onClick={() =>
                  openTheoryModal(
                    recommendedNextStep?.chapter || "",
                    recommendedNextStep?.topic || "",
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
            onContinuePlan={launch.view ? async (chapter,topic) => {
              const saved=await syncTheoryProgressRemote({chapter,topic},true);
              if(!saved)return false;
              const url=new URL(window.location.href);
              url.searchParams.delete("theory");
              window.location.assign(url);
              return true;
            } : null}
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
        </div>
      </div>
    );
  }

  return (
    <div onClick={handleContainerClick} className="min-h-dvh bg-slate-50 px-2 py-1.5 sm:px-4 sm:py-2.5 flex items-start sm:items-center justify-center">
      {(sessionSyncWarning || (!showResults && restoredNotice)) && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-4 z-50 flex max-w-[calc(100vw-1.5rem)] flex-col items-stretch sm:items-end gap-2">
          {sessionSyncWarning && (
            <div
              data-quiz-toast="true"
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50/95 px-3.5 py-2 text-xs sm:text-sm font-bold text-amber-950 shadow-lg backdrop-blur"
            >
              <span className="leading-snug">{sessionSyncWarning}</span>
              <button
                type="button"
                aria-label="Đóng cảnh báo"
                onClick={(e) => {
                  e.stopPropagation();
                  setSessionSyncWarning("");
                }}
                className="min-h-11 min-w-11 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-amber-800 hover:bg-amber-200/70 transition"
              >
                <FaTimes className="text-[11px]" aria-hidden="true" />
              </button>
            </div>
          )}
          {!showResults && restoredNotice && (
            <div
              data-quiz-toast="true"
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/95 px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-900 shadow-lg backdrop-blur"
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
              effectiveSm2Multipliers, handleRestartSetup, user, setEditingQuestion: beginQuestionEdit, handleDeleteQuestion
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
              setCurrentQuestionIndex, setSelectedOptionId, setIsAnswered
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
                        `Đáp án đúng: ${correctOptionText(questions[currentQuestionIndex])}`,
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
                  {...{currentQuestionIndex, markOptionsShown, studyMode, isAnswered, flashcardRevealed, quizProgress, selectedOptionId, pendingClick, focusedOptionIndex, expandedOptionHints, cancelAutoNext, setExpandedOptionHints, confirmOption, setFocusedOptionIndex, handleAnswer, optionPrefixes, handleStartEditHint, user}} />}
              {studyMode === "practice" && isAnswered && sm2Burst && <Sm2Feedback {...{autoNextEnabled,sm2Burst}} onFinish={finishBurst} />}

              {/* Thẻ đánh giá Auto-SM-2 nổi bật & đổi nhanh bằng phím 1–4 sau khi trả lời */}
              <Sm2Rating {...{
                studyMode, isAnswered, isEditingHint, questionSm2Map, currentQuestionIndex, quizProgress,
                handleManualSm2Override, autoNextCountdown
              }} />

              {studyMode==="practice" && isAnswered && <Reflect key={currentQuestionIndex}
                question={questions[currentQuestionIndex]} selectedOptionId={quizProgress[currentQuestionIndex]?.selectedOptionId} cancel={cancelAutoNext}
                hints={parseHint(questions[currentQuestionIndex]?.hint_text,questions[currentQuestionIndex])}
                subject={decodedSubject} username={user.username}
                reason={getQuestionSignals(currentQuestionIndex).reason}
                onReason={reason=>{
                  const id=questions[currentQuestionIndex].id;
                  getQuestionSignals(currentQuestionIndex).reason=reason;
                  setQuestionStatsMap(prev=>({...prev,[id]:{...prev[id],reason}}));
                  queueQuizStats({username:user.username,subject:decodedSubject,sourceMode:"practice",
                    sourceRef:"history:"+sessionHistoryIdRef.current,sessionId:activeSessionIdRef.current,sessionGeneration:activeSessionGenerationRef.current,stats:[{id,attemptIndex:currentQuestionIndex,reason,finalizeOnly:true}]});
                }}/>}
              {/* Nút & Panel Lý thuyết liên quan + AI Sinh câu hỏi biến thể tức thì */}
              <AnswerResources {...{
                studyMode, isAnswered, flashcardRevealed, isEditingHint, questions, currentQuestionIndex,
                selectedOptionId, subjectCurriculum, rawQuestions, questionStatsMap, cancelAutoNext,
                setTheoryQuickOpen, theoryQuickOpen, setVariantPanelOpen, variantPanelOpen, openTheoryModal,
                decodedSubject, recall, user, setQuestionStatsMap, sessionHistoryIdRef,activeSessionIdRef,activeSessionGenerationRef,setRawQuestions
              }} />
            </>
          )}

          {!isEditingHint && (
          <QuizNavigation {...{
            currentQuestionIndex, isSubmittingQuiz, quizProgress, questionSm2Map, studyMode, flaggedQuestions,
            handlePrevious, handleForceFinish, handleNext, questions, isAnswered, autoNextCountdown,
            shortcutHintVisible, shortcutHelpRef, shortcutHelpOpen, setShortcutHelpOpen, handleSetShortcutHintVisible,
            selectedOptionId, toolbarState, applyHighlight, clearHighlight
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
              selectedOptionId={selectedOptionId}
              isAnswered={isAnswered}
            />
          </TutorPane>
        )}
        </div>
        );
      })() : (
        <Results sessionId={completedSession.current}
          planView={activeSessionMeta.planId ? launch.view : null}
          score={sessionScore}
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
          recommendedStep={recommendedNextStep}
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
      {sessionSuperseded.stopped && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tiến trình đã bị dừng"
          className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-black text-slate-900">
              Tiến trình này đã được dừng
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {sessionSuperseded.reason ||
                "Bạn đang mở một tiến trình làm bài mới hơn ở tab hoặc thiết bị khác. Hệ thống chỉ chấp nhận tiến trình cuối cùng để tránh lệch đồng bộ."}
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-11 flex-1 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
              >
                Tải lại để làm tiếp
              </button>
              <button
                type="button"
                onClick={() => handleRestartSetup()}
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Về chọn bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
