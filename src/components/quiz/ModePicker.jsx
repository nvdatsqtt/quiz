import { isVariantQuestion } from "@/lib/questionGroupUtils";
import { FaClock, FaBolt } from "react-icons/fa";

export default function ModePicker({
    setStudyMode, studyMode, subjectCurriculum, rawQuestions, setPracticeMode, setSourceFilter,
    setSelectedChapters, setSelectedTopics, setQTypeFilter, setDifficultyFilter, setSelectedQuestionCount
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">1</span>
        <span className="text-sm font-black text-slate-800">Bạn muốn học thế nào?</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          aria-pressed={studyMode === "practice"}
          onClick={() => setStudyMode("practice")}
          className={`min-h-11 rounded-2xl border-2 p-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            studyMode === "practice"
              ? "border-blue-600 bg-blue-50/60 shadow-sm"
              : "border-slate-200 bg-white hover:border-blue-300"
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <FaBolt className="text-blue-600 shrink-0" />
            <span>Luyện tập nhanh</span>
            {studyMode === "practice" && (
              <svg aria-hidden="true" className="ml-auto h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="none">
                <path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Xem giải thích sau mỗi câu.
          </p>
        </button>
        <button
          type="button"
          aria-pressed={studyMode === "exam"}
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
          className={`min-h-11 rounded-2xl border-2 p-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            studyMode === "exam"
              ? "border-purple-600 bg-purple-50/60 shadow-sm"
              : "border-slate-200 bg-white hover:border-purple-300"
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <FaClock className="text-purple-600 shrink-0" />
            <span>Thi thử bấm giờ</span>
            {studyMode === "exam" && (
              <svg aria-hidden="true" className="ml-auto h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="none">
                <path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            {subjectCurriculum
              ? "40 câu trong 40 phút, trải đều 5 chương."
              : "Bấm giờ và chấm điểm khi nộp bài."}
          </p>
        </button>
      </div>
    </div>
  );
}
