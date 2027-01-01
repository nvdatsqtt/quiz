import { FaPen } from "react-icons/fa";
import { canPreserveEditedOptionId, resetEditedOptionPreservations } from "@/lib/questionOptionEditMapping";

export default function QuestionEditor({
    editingQuestion, setEditingQuestion, handleSaveEdit
}) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow border border-blue-200 mb-6 relative z-10">
      <h3 className="font-bold text-lg mb-4 text-blue-800 flex items-center gap-2">
        <FaPen /> Chỉnh sửa Câu hỏi (Admin)
      </h3>
      <p className="mb-4 text-sm text-amber-800">Các thay đổi chỉ áp dụng cho ngân hàng và lượt học mới. Phương án không đổi được giữ ID tự động; phương án sửa nội dung sẽ có ID mới, trừ khi xác nhận chỉ sửa cách diễn đạt. Nếu sửa phương án/đáp án ảnh hưởng lời giải hiện có, hãy cập nhật gợi ý tương ứng trong trình quản lý câu hỏi.</p>
      <div className="space-y-4">
        <textarea
          className="w-full p-3 border rounded-lg bg-slate-50 text-black font-medium focus:ring-2 focus:ring-blue-400 outline-none"
          rows="3"
          value={editingQuestion.question}
          onChange={(e) => setEditingQuestion({...editingQuestion, question: e.target.value})}
        />
        {editingQuestion.options.map((opt, i) => {
          const basis = editingQuestion._optionEditBasis;
          const originalText = basis?.options[i];
          const canRetain = canPreserveEditedOptionId(basis, editingQuestion.options, i);
          return (
          <div key={i} className="space-y-1">
            <div className="flex gap-3 items-center">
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
                // Cần xác nhận lại khi sửa tiếp, hoặc khi ID đã được phương án khớp nguyên văn sử dụng.
                const flags = resetEditedOptionPreservations(basis, newOpts, editingQuestion._preserveEditedOptionIds || [], i);
                setEditingQuestion({...editingQuestion, options: newOpts, answer: newAnswer, _preserveEditedOptionIds: flags});
              }}
            />
            </div>
            {canRetain && (
              <label className="ml-8 flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-blue-600"
                  checked={editingQuestion._preserveEditedOptionIds?.[i] === true}
                  onChange={e => {
                    const flags = [...(editingQuestion._preserveEditedOptionIds || [])];
                    flags[i] = e.target.checked;
                    setEditingQuestion({...editingQuestion, _preserveEditedOptionIds: flags});
                  }}
                />
                <span>Giữ ID (chỉ sửa cách diễn đạt)<span className="block text-xs text-slate-500">Phương án gốc: {originalText}</span></span>
              </label>
            )}
          </div>
          );
        })}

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
  );
}
