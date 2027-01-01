"use client";

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Thành phần Results hiển thị bảng thống kê chi tiết kết quả ôn luyện trắc nghiệm của người dùng.
 * Được nâng cấp toàn diện:
 * - Hiển thị chi tiết kết quả lượt ôn luyện vừa kết thúc.
 * - Tự động tải và lọc lịch sử ôn tập của riêng thành viên hiện tại cho chủ đề hiện tại.
 * - Hiển thị bảng lịch sử tuyệt đẹp với hiệu ứng phân cấp màu sắc theo điểm số.
 * - Thêm nút "Làm bài thi mới" nổi bật giúp quay lại màn hình cấu hình.
 * - Đầy đủ chú thích tiếng Việt và thiết kế responsive cao cấp cho cả laptop và mobile.
 * Dành riêng cho mục đích ôn luyện nội bộ.
 */

import ScoreOverview from "@/components/results/ScoreOverview";
import NextStudyStep from "@/components/results/NextStudyStep";
import ChapterBreakdown from "@/components/results/ChapterBreakdown";
import { useEffect, useMemo, useState } from "react";
import { FaRedo, FaChartBar, FaChevronDown, FaChevronUp, FaPlay } from "react-icons/fa";
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';

import SessionInsights from "@/components/quiz/SessionInsights";
import HistorySection from "@/components/HistorySection";
import AssessmentExportModal from "@/components/AssessmentExportModal";
import RichContent from "@/components/RichContent";
import { parseHint } from "@/lib/hintUtils";
import { resolveQuizProgressCorrectness, optionDisplayText, correctOptionText } from "@/lib/quizChoiceIdentity";
import { useAuth } from "@/context/AuthContext";
import SessionProgress from "./study-plan/SessionProgress";


const Results = ({
  planView, sessionId,
  score,
  totalQuestions,
  correctAnswers,
  wrongAnswers,
  unattemptedQuestions,
  percentage,
  timeSpent,
  averageTimePerQuestion,
  username,
  subject,
  chapterBreakdown = [],
  questions = [],
  quizProgress = {},
  sessionScope = null,
  nextTheoryStep = null,
  isCurriculumEnd = false,
  recommendedStep = null,
  onPracticeChapter,
  onOpenChapterTheory,
  onOpenTopicTheory,
  onPracticeTopic,
  onRetryWrongQuestions,
  onRestart,
  onHistoryDeleted = null,
  sm2Summary = null,
  unlockedNextTopic = false,
  topicCoverage = null,
  onPracticeRemainingUnseenTopic = null,
}) => {
  // Trạng thái pháo hoa chúc mừng
  const [showConfetti, setShowConfetti] = useState(true);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [showMissedReview, setShowMissedReview] = useState(false);
  const { width, height } = useWindowSize();
  const { user } = useAuth();

  // Danh sách các câu trả lời sai hoặc bỏ qua trong lượt vừa kết thúc để sửa sai tức thì
  const missedItems = useMemo(() => {
    if (!Array.isArray(questions) || questions.length === 0) return [];
    const list = [];
    questions.forEach((q, idx) => {
      const p = quizProgress?.[idx];
      const isAnswered = Boolean(p && p.isAnswered && p.selectedOptionId);
      const outcome = resolveQuizProgressCorrectness(q, p);
      if (isAnswered && outcome === null) return; // Không đánh dấu sai khi thiếu bằng chứng về lựa chọn.
      const isCorrect = isAnswered && outcome === true;
      if (!isCorrect) {
        list.push({
          idx,
          question: q,
          selectedOption: isAnswered ? optionDisplayText(q,p.selectedOptionId) : null,
          isSkipped: !isAnswered,
        });
      }
    });
    return list;
  }, [questions, quizProgress]);
  
  // Tắt hiệu ứng pháo hoa sau 7 giây để tiết kiệm tài nguyên hệ thống
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 7000); 
    return () => clearTimeout(timer);
  }, []);

  // Tổng số chuyên đề duy nhất đã xuất hiện trong bảng phân tích phân cấp
  const totalBreakdownTopics = useMemo(() => {
    if (!Array.isArray(chapterBreakdown)) return 0;
    return chapterBreakdown.reduce(
      (sum, ch) => sum + (Array.isArray(ch.topics) ? ch.topics.length : 0),
      0
    );
  }, [chapterBreakdown]);

  // Xác định thông điệp đánh giá dựa trên tỷ lệ trả lời đúng và đúng phạm vi vừa ôn
  const getFeedbackMessage = () => {
    const unitLabel = sessionScope?.unitLabel || "lượt ôn tập này";
    if (percentage >= 90) return { text: `Xuất sắc! Bạn đã nắm rất vững nội dung kiến thức của ${unitLabel}.`, color: "text-green-600" };
    if (percentage >= 70) return { text: `Rất tốt! Hãy tiếp tục duy trì phong độ ôn luyện ở ${unitLabel} nhé.`, color: "text-blue-600" };
    if (percentage >= 50) return { text: "Khá ổn! Hãy rà soát lại các câu sai để ghi nhớ sâu hơn.", color: "text-indigo-600" };
    return { text: "Cần nỗ lực hơn! Hãy ôn tập lại lý thuyết và ngân hàng câu hỏi để đạt điểm số cao hơn.", color: "text-amber-600" };
  };

  const feedback = getFeedbackMessage();
  const showNextStepCard = Boolean(
    nextTheoryStep ||
      isCurriculumEnd ||
      sessionScope?.type === "topic" ||
      sessionScope?.type === "chapter" ||
      (recommendedStep && onOpenTopicTheory)
  );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
      <SessionInsights username={username} subject={subject} session={sessionId} percentage={percentage}/>
      <SessionProgress view={planView} answered={correctAnswers+wrongAnswers} results />
      {/* Hiệu ứng pháo hoa chúc mừng nếu đạt điểm số tốt (>= 50%) */}
      {showConfetti && percentage >= 50 && (
        <Confetti width={width} height={height} numberOfPieces={350} recycle={false} />
      )}

      {/* Compact Score Hero Card — gom 8 thẻ KPI rời rạc thành 1 khối tổng kết cô đọng */}
      <ScoreOverview {...{
        sessionScope, username, subject, correctAnswers, percentage, feedback, totalQuestions,
        wrongAnswers, unattemptedQuestions, timeSpent, averageTimePerQuestion, sm2Summary
      }} />

      {/* Khối Bước tiếp theo trong lộ trình: điều hướng thẳng sang Lý thuyết chuyên đề / Chương kế tiếp */}
      {showNextStepCard && (
        <NextStudyStep {...{
          unlockedNextTopic, nextTheoryStep, isCurriculumEnd, recommendedStep, onOpenTopicTheory,
          sessionScope, subject, topicCoverage, onPracticeRemainingUnseenTopic, onPracticeTopic,
          onPracticeChapter, onOpenChapterTheory
        }} />
      )}

      {/* Khối Rà soát & Sửa sai tức thì (chỉ hiện khi có câu sai hoặc bỏ qua) */}
      {missedItems.length > 0 && (
        <div className="w-full bg-rose-50/60 border border-rose-200 shadow-sm rounded-2xl p-4 sm:p-5 mb-5 sm:mb-7 text-left space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-black text-rose-900">
                Bạn có {missedItems.length} câu chưa đúng / bỏ qua trong lượt này
              </h3>
              <p className="text-xs text-rose-800/80 font-medium">
                Sửa ngay lúc còn nhớ đề giúp khắc sâu kiến thức gấp đôi so với để sang hôm sau.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowMissedReview((prev) => !prev)}
                className="min-h-10 px-3.5 py-2 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-800 text-xs font-black inline-flex items-center gap-1.5 transition"
              >
                {showMissedReview ? "Ẩn danh sách" : `Xem nhanh ${missedItems.length} câu`}
                {showMissedReview ? <FaChevronUp className="text-[10px]" /> : <FaChevronDown className="text-[10px]" />}
              </button>
              {onRetryWrongQuestions && (
                <button
                  type="button"
                  onClick={() => onRetryWrongQuestions(missedItems.map((m) => m.question))}
                  className="min-h-10 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm inline-flex items-center gap-1.5 transition"
                >
                  <FaPlay className="text-[10px]" /> Ôn lại ngay {missedItems.length} câu này
                </button>
              )}
            </div>
          </div>

          {showMissedReview && (
            <div className="space-y-3 pt-2 border-t border-rose-200 max-h-[55vh] overflow-y-auto pr-1">
              {missedItems.map((item) => {
                const parsed = parseHint(item.question?.hint_text, item.question);
                const rightIdx = (item.question?.options || []).findIndex(option=>option.id===item.question?.correct_option_id);
                const rightHint = rightIdx >= 0 ? parsed.options[rightIdx]?.hint : "";
                return (
                  <div key={item.question?.id || item.idx} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 text-xs sm:text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-black text-slate-900">
                        Câu {item.idx + 1}: <RichContent content={parsed.question_highlight} />
                      </span>
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black ${
                        item.isSkipped ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-700"
                      }`}>
                        {item.isSkipped ? "Bỏ qua" : "Sai"}
                      </span>
                    </div>
                    {!item.isSkipped && item.selectedOption && (
                      <p className="text-rose-700 font-semibold">
                        Bạn đã chọn: <RichContent content={item.selectedOption} />
                      </p>
                    )}
                    <p className="text-emerald-800 font-bold">
                      Đáp án đúng: <RichContent content={correctOptionText(item.question)} />
                    </p>
                    {rightHint && (
                      <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-2.5 text-slate-700 text-xs leading-relaxed">
                        <RichContent as="div" content={rightHint} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Phân tích độ chính xác phân cấp 2 tầng: Chương ⊃ Chuyên đề */}
      {Array.isArray(chapterBreakdown) && chapterBreakdown.length > 0 && (
        <ChapterBreakdown {...{
          chapterBreakdown, totalBreakdownTopics, onOpenChapterTheory, onPracticeChapter, onOpenTopicTheory,
          onPracticeTopic
        }} />
      )}

      {/* Nút hành động "Làm bài thi mới" và "Xuất báo cáo đánh giá" */}
      <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-8 sm:mb-12">
        <button
          onClick={onRestart}
          className="inline-flex items-center gap-3 min-h-12 justify-center px-6 py-3.5 sm:px-10 sm:py-5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-2xl font-black text-base sm:text-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.03] active:scale-95 transform cursor-pointer group"
        >
          <FaRedo className="text-lg group-hover:rotate-180 transition-all duration-500" />
          LÀM LƯỢT ÔN TẬP MỚI
        </button>
        <button
          type="button"
          onClick={() => setShowAssessmentModal(true)}
          className="inline-flex items-center gap-2.5 min-h-12 justify-center px-6 py-3.5 sm:px-7 sm:py-5 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl font-black text-base sm:text-lg shadow-xl hover:shadow-2xl transition-all duration-300"
        >
          <FaChartBar className="text-yellow-300" />
          XUẤT BÁO CÁO HỌC TẬP
        </button>
      </div>

      <AssessmentExportModal
        isOpen={showAssessmentModal}
        onClose={() => setShowAssessmentModal(false)}
        username={username}
        subject={subject}
      />

      {/* Bảng Lịch sử ôn tập chi tiết */}
      <HistorySection currentUser={user} subjectFilter={subject} onHistoryDeleted={onHistoryDeleted} />
    </div>
  );
};

export default Results;
