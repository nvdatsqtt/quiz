import { FaPen, FaRedo } from "react-icons/fa";
import RichContent from "@/components/RichContent";

export default function TheoryEditor({
    activeTopicData, savingTheory, handleResetTheory, editDraft, setEditDraft, setIsEditingTheory,
    handleSaveTheory
}) {
  return (
    <section className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-sm font-black text-emerald-950 flex items-center gap-2">
          <FaPen className="text-emerald-700" /> Chỉnh sửa nội dung lý thuyết
        </h5>
        {activeTopicData._isCustomized && (
          <button
            type="button"
            disabled={savingTheory}
            onClick={handleResetTheory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
          >
            <FaRedo className="text-[10px]" /> Khôi phục bản gốc
          </button>
        )}
      </div>

      {editDraft.changeSummary && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900">
          Đề xuất từ AI: {editDraft.changeSummary}
        </div>
      )}

      <div>
        <label className="block text-xs font-black text-slate-700 mb-1">
          Kế thừa / Dẫn nhập
        </label>
        <input
          type="text"
          value={editDraft.inheritsFrom}
          onChange={(e) =>
            setEditDraft((prev) => ({ ...prev, inheritsFrom: e.target.value }))
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-slate-700 mb-1">
          Mở đầu &amp; Đặt vấn đề (Bối cảnh bài học)
        </label>
        <textarea
          rows={3}
          value={editDraft.contextIntro}
          onChange={(e) =>
            setEditDraft((prev) => ({ ...prev, contextIntro: e.target.value }))
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-slate-700 mb-1">
          Nguyên lý cốt lõi (mỗi dòng 1 ý)
        </label>
        <textarea
          rows={5}
          value={editDraft.corePrinciplesText}
          onChange={(e) =>
            setEditDraft((prev) => ({ ...prev, corePrinciplesText: e.target.value }))
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-slate-700 mb-1">
          Bảng công thức &amp; Quy tắc giải nhanh (hỗ trợ công thức toán)
        </label>
        <textarea
          rows={5}
          value={editDraft.quickFormulas}
          onChange={(e) =>
            setEditDraft((prev) => ({ ...prev, quickFormulas: e.target.value }))
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
        />
        {editDraft.quickFormulas && (
          <div className="mt-2 rounded-lg border border-amber-200 bg-white p-3">
            <p className="text-[10px] font-black uppercase text-amber-700 mb-1">
              Xem trước bảng công thức
            </p>
            <RichContent as="div" content={editDraft.quickFormulas} className="text-xs sm:text-sm" />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-black text-slate-700 mb-1">
          Bẫy trắc nghiệm thường gặp (mỗi dòng 1 ý)
        </label>
        <textarea
          rows={3}
          value={editDraft.examTrapsText}
          onChange={(e) =>
            setEditDraft((prev) => ({ ...prev, examTrapsText: e.target.value }))
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={() => setIsEditingTheory(false)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          Hủy
        </button>
        <button
          type="button"
          disabled={savingTheory}
          onClick={handleSaveTheory}
          className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-black text-white shadow-sm disabled:opacity-50"
        >
          {savingTheory ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>
    </section>
  );
}
