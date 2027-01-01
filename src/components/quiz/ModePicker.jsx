import { isVariantQuestion } from "@/lib/questionGroupUtils";
import { FaClock, FaBolt, FaEye } from "react-icons/fa";

export default function ModePicker({
    setStudyMode, studyMode, subjectCurriculum, rawQuestions, setPracticeMode, setSourceFilter,
    setSelectedChapters, setSelectedTopics, setQTypeFilter, setDifficultyFilter, setSelectedQuestionCount
}) {
  return (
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
  );
}
