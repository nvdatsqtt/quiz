import { isOptionCorrect, readOptionIdentity } from "@/lib/questionOptionIds";
import { parseHint } from "@/lib/hintUtils";
import { FaBookOpen, FaRobot } from "react-icons/fa";

export default function HintEditor({
    applyHighlight, clearHighlight, aiGeneratingHint, handleGenerateAiHintV3, aiHintError,
    currentQuestionIndex, EditableContent, questions, optionPrefixes, hintInputs, setHintInputs,
    handleSubmitHint, isSubmittingHint, setIsEditingHint, setToolbarState
}) {
  return (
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
          const current = questions[currentQuestionIndex];
          const isCorrect = isOptionCorrect(current, option, readOptionIdentity(current)?.optionIds[index]);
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
  );
}
