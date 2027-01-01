import { FaFilter, FaLayerGroup, FaChevronDown } from "react-icons/fa";

export default function PracticeFilters({
    filtersExpanded, setFiltersExpanded, selectedChapters, selectedTopics, qTypeFilter,
    difficultyFilter, setSelectedChapters, setSelectedTopics, setQTypeFilter, setDifficultyFilter,
    totalInFilter, rawQuestions, sourceFilter, orderMode, subjectCurriculum, cumulativeReview,
    showChapterFilter, availableChapters, handleToggleChapter, availableTopics, openTheoryModal,
    handleToggleTopic, roleCounts, setPracticeStage, practiceStage, showSourceFilter,
    showTypeFilter, setSourceFilter, setOrderMode, setCumulativeReview
}) {
  return (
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
  );
}
