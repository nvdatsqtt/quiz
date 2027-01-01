import { FaTrophy, FaCheckCircle, FaTimesCircle, FaQuestionCircle, FaClock, FaStopwatch, FaUser, FaBookOpen, FaChevronRight, FaLayerGroup } from "react-icons/fa";
import Image from "next/image";

export default function ScoreOverview({
    sessionScope, username, subject, correctAnswers, percentage, feedback, totalQuestions,
    wrongAnswers, unattemptedQuestions, timeSpent, averageTimePerQuestion, sm2Summary
}) {
  return (
    <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl overflow-hidden mb-5 sm:mb-7">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-5 py-4 sm:px-7 sm:py-5 relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 opacity-15 w-40 h-28 rotate-12 pointer-events-none">
          <Image src="/images/vietnam-flag.svg" alt="Vietnam Flag" fill className="object-cover" />
        </div>
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                Kết quả ôn luyện trắc nghiệm
              </h2>
              {sessionScope?.badgeLabel && (
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wide border ${
                  sessionScope.type === "topic"
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : sessionScope.type === "chapter"
                    ? "bg-emerald-400 text-slate-950 border-emerald-300"
                    : sessionScope.type === "exam"
                    ? "bg-purple-400 text-slate-950 border-purple-300"
                    : "bg-white/20 text-white border-white/30"
                }`}>
                  <FaLayerGroup className="text-[10px]" />
                  {sessionScope.badgeLabel}
                </span>
              )}
            </div>
            {sessionScope && (
              <div className="mb-1.5 text-xs sm:text-sm font-bold text-amber-200 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                {sessionScope.type === "topic" ? (
                  <>
                    <span>Chương: {sessionScope.shortTitle || sessionScope.chapter}</span>
                    <FaChevronRight className="text-[10px] opacity-80" />
                    <span className="text-white">
                      Chuyên đề{sessionScope.topicOrder && sessionScope.chapterTopicCount ? ` ${sessionScope.topicOrder}/${sessionScope.chapterTopicCount}` : ""}: {sessionScope.topic}
                    </span>
                  </>
                ) : sessionScope.type === "chapter" ? (
                  <span className="text-white">
                    Chương: {sessionScope.chapter}
                    {sessionScope.chapterTopicCount ? ` (Toàn bộ ${sessionScope.chapterTopicCount} chuyên đề)` : ""}
                  </span>
                ) : (
                  <span className="text-white">
                    {sessionScope.title}
                    {sessionScope.subtitle ? ` — ${sessionScope.subtitle}` : ""}
                  </span>
                )}
              </div>
            )}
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
      {sm2Summary && sm2Summary.total > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-black uppercase tracking-wide text-slate-600 text-[10px]">
            Phân loại SM-2 tự động:
          </span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-black text-emerald-800 tabular-nums">
            Dễ: {sm2Summary.easy}
          </span>
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-black text-blue-800 tabular-nums">
            Ổn: {sm2Summary.good}
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-black text-amber-900 tabular-nums">
            Khó: {sm2Summary.hard}
          </span>
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-black text-rose-800 tabular-nums">
            Quên: {sm2Summary.again}
          </span>
        </div>
      )}
    </div>
  );
}
