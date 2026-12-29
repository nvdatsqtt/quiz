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

import { useEffect, useMemo, useState } from "react";
import { 
  FaTrophy, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaQuestionCircle, 
  FaClock, 
  FaStopwatch, 
  FaRedo, 
  FaUser, 
  FaBookOpen,
  FaChartBar,
  FaChevronDown,
  FaChevronUp,
  FaPlay
} from "react-icons/fa";
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';

import HistorySection from "@/components/HistorySection";
import AssessmentExportModal from "@/components/AssessmentExportModal";
import RichContent from "@/components/RichContent";
import { parseHint } from "@/lib/hintUtils";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

const Results = ({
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
  onPracticeChapter,
  onOpenChapterTheory,
  onRetryWrongQuestions,
  onRestart,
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
      const isAnswered = Boolean(p && p.isAnswered && p.selectedOption);
      const isCorrect = isAnswered && p.selectedOption === q.answer;
      if (!isCorrect) {
        list.push({
          idx,
          question: q,
          selectedOption: isAnswered ? p.selectedOption : null,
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

  // Xác định thông điệp đánh giá dựa trên tỷ lệ trả lời đúng
  const getFeedbackMessage = () => {
    if (percentage >= 90) return { text: "Xuất sắc! Bạn đã nắm rất vững nội dung kiến thức của chuyên đề này.", color: "text-green-600" };
    if (percentage >= 70) return { text: "Rất tốt! Hãy tiếp tục duy trì phong độ ôn luyện này nhé.", color: "text-blue-600" };
    if (percentage >= 50) return { text: "Khá ổn! Hãy rà soát lại các câu sai để ghi nhớ sâu hơn.", color: "text-indigo-600" };
    return { text: "Cần nỗ lực hơn! Hãy ôn tập lại ngân hàng câu hỏi để đạt điểm số cao hơn.", color: "text-amber-600" };
  };

  const feedback = getFeedbackMessage();

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
      {/* Hiệu ứng pháo hoa chúc mừng nếu đạt điểm số tốt (>= 50%) */}
      {showConfetti && percentage >= 50 && (
        <Confetti width={width} height={height} numberOfPieces={350} recycle={false} />
      )}

      {/* Compact Score Hero Card — gom 8 thẻ KPI rời rạc thành 1 khối tổng kết cô đọng */}
      <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl overflow-hidden mb-5 sm:mb-7">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-5 py-4 sm:px-7 sm:py-5 relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 opacity-15 w-40 h-28 rotate-12 pointer-events-none">
            <Image src="/images/vietnam-flag.svg" alt="Vietnam Flag" fill className="object-cover" />
          </div>
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                Kết quả ôn luyện trắc nghiệm
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs sm:text-sm font-semibold text-blue-100">
                <span className="inline-flex items-center gap-1.5">
                  <FaUser className="text-yellow-300" /> {username}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaBookOpen className="text-yellow-300" /> {subject}
                </span>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-3.5 py-2 w-fit shrink-0">
              <FaTrophy className="text-yellow-300 text-lg" />
              <span className="text-sm sm:text-base font-black tabular-nums">+{correctAnswers * 4} điểm</span>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Cột trái: Tỷ lệ chính xác & Xếp loại */}
          <div className="md:col-span-5 flex items-center gap-4 text-left">
            <div className={`w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl flex flex-col items-center justify-center border-2 ${
              percentage >= 90
                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                : percentage >= 70
                ? "bg-blue-50 border-blue-300 text-blue-700"
                : percentage >= 50
                ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                : "bg-amber-50 border-amber-300 text-amber-700"
            }`}>
              <span className="text-2xl sm:text-3xl font-black tabular-nums">{percentage}%</span>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Chính xác</span>
            </div>
            <div className="min-w-0 space-y-1">
              <span className={`inline-block text-xs font-black uppercase px-2.5 py-0.5 rounded-full ${
                percentage >= 90
                  ? "bg-emerald-100 text-emerald-800"
                  : percentage >= 70
                  ? "bg-blue-100 text-blue-800"
                  : percentage >= 50
                  ? "bg-indigo-100 text-indigo-800"
                  : "bg-amber-100 text-amber-800"
              }`}>
                {percentage >= 90 ? "XUẤT SẮC" : percentage >= 70 ? "KHÁ - GIỎI" : percentage >= 50 ? "TRUNG BÌNH" : "CẦN CỐ GẮNG"}
              </span>
              <p className={`text-sm font-bold leading-snug ${feedback.color}`}>
                {feedback.text}
              </p>
            </div>
          </div>

          {/* Cột phải: 4 ô chỉ số gọn */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <p className="text-[10px] font-black uppercase text-emerald-700 flex items-center gap-1">
                <FaCheckCircle /> Đúng
              </p>
              <p className="mt-1 text-lg font-black text-emerald-800 tabular-nums">
                {correctAnswers}<span className="text-xs font-semibold text-slate-500">/{totalQuestions}</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100">
              <p className="text-[10px] font-black uppercase text-rose-700 flex items-center gap-1">
                <FaTimesCircle /> Sai
              </p>
              <p className="mt-1 text-lg font-black text-rose-800 tabular-nums">
                {wrongAnswers}<span className="text-xs font-semibold text-slate-500">/{totalQuestions}</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
              <p className="text-[10px] font-black uppercase text-amber-700 flex items-center gap-1">
                <FaQuestionCircle /> Bỏ qua
              </p>
              <p className="mt-1 text-lg font-black text-amber-800 tabular-nums">
                {unattemptedQuestions}<span className="text-xs font-semibold text-slate-500">/{totalQuestions}</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-black uppercase text-slate-600 flex items-center gap-1">
                <FaClock /> Thời gian
              </p>
              <p className="mt-1 text-base font-black text-slate-800 tabular-nums leading-tight">
                {Math.round(timeSpent)}s
              </p>
              <p className="text-[10px] font-semibold text-slate-500 tabular-nums flex items-center gap-1">
                <FaStopwatch /> {averageTimePerQuestion}s/câu
              </p>
            </div>
          </div>
        </div>
      </div>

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
                const rightIdx = (item.question?.options || []).indexOf(item.question?.answer);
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
                      Đáp án đúng: <RichContent content={item.question?.answer || ""} />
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

      {/* Phân tích độ chính xác theo từng Chương (Topic Mastery) */}
      {Array.isArray(chapterBreakdown) && chapterBreakdown.length > 0 && (
        <div className="w-full bg-white border border-slate-100 shadow-md rounded-2xl p-4 sm:p-6 mb-5 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phân tích theo chuyên đề</p>
              <h3 className="text-lg sm:text-xl font-black text-slate-800">Độ thành thạo theo từng Chương (Topic Mastery)</h3>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">
              {chapterBreakdown.length} chủ đề đã luyện
            </span>
          </div>
          <div className="space-y-4">
            {chapterBreakdown.map((item) => {
              const barColor =
                item.accuracy >= 80
                  ? "bg-emerald-500"
                  : item.accuracy >= 50
                  ? "bg-amber-500"
                  : "bg-red-500";
              const badgeColor =
                item.accuracy >= 80
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : item.accuracy >= 50
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-red-50 text-red-700 border-red-200";
              return (
                <div key={item.chapter} className="p-3 sm:p-4 rounded-xl border border-slate-100 bg-slate-50/70">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-slate-800 text-sm sm:text-base">{item.chapter}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${badgeColor}`}>
                        {item.correct}/{item.total} câu ({item.accuracy}%)
                      </span>
                      {onOpenChapterTheory && (
                        <button
                          type="button"
                          onClick={() => onOpenChapterTheory(item.chapter)}
                          className="min-h-11 text-xs font-black px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition shadow-sm"
                        >
                          Xem lý thuyết
                        </button>
                      )}
                      {onPracticeChapter && (
                        <button
                          type="button"
                          onClick={() => onPracticeChapter(item.chapter)}
                          className="min-h-11 text-xs font-black px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm"
                        >
                          Ôn chương này
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} transition-all duration-500`}
                      style={{ width: `${item.accuracy}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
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
          XUẤT ĐÁNH GIÁ (.MD / .JSON)
        </button>
      </div>

      <AssessmentExportModal
        isOpen={showAssessmentModal}
        onClose={() => setShowAssessmentModal(false)}
        username={username}
        subject={subject}
      />

      {/* Bảng Lịch sử ôn tập chi tiết */}
      <HistorySection currentUser={user} subjectFilter={subject} />
    </div>
  );
};

export default Results;
