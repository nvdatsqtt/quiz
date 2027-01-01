import { FaPen, FaTimesCircle, FaSlidersH, FaRedoAlt, FaCompress, FaExpandAlt } from "react-icons/fa";

export default function QuizToolsMenu({
    currQ, setFocusMode, focusMode, setMobileToolsOpen, cancelAutoNext, setShowSm2TimingModal,
    effectiveSm2Multipliers, handleRestartSetup, user, setEditingQuestion, handleDeleteQuestion
}) {
  return (
    <div id="quiz-more-tools" data-quiz-tools onClick={e=>e.stopPropagation()} className="mb-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2 text-xs">
      {(currQ?.chapter || currQ?.topic || currQ?.q_type) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {currQ?.chapter && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">{currQ.chapter}</span>
          )}
          {currQ?.topic && (
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">{currQ.topic}</span>
          )}
          {currQ?.q_type && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">{currQ.q_type}</span>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFocusMode((prev) => !prev);
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 font-bold text-slate-700"
        >
          {focusMode ? <FaExpandAlt className="text-[11px]" aria-hidden="true" /> : <FaCompress className="text-[11px]" aria-hidden="true" />}
          <span>{focusMode ? "Hiện đầu và cuối trang" : "Chế độ tập trung"}</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMobileToolsOpen(false);
            cancelAutoNext();
            setShowSm2TimingModal(true);
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2.5 font-bold text-indigo-700 tabular-nums"
        >
          <FaSlidersH className="text-[11px]" aria-hidden="true" />
          <span>Thời gian SM-2 ({effectiveSm2Multipliers.easyMultiplier.toFixed(2)}×)</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMobileToolsOpen(false);
            if (window.confirm("Xóa tiến trình phiên này và làm lại từ đầu?")) handleRestartSetup();
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 font-bold text-slate-700"
        >
          <FaRedoAlt className="text-[11px]" aria-hidden="true" />
          <span>Làm lại</span>
        </button>
        {user?.isAdmin && currQ && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMobileToolsOpen(false);
                setEditingQuestion(currQ);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-blue-100 px-2.5 font-bold text-blue-700"
            >
              <FaPen className="text-[11px]" aria-hidden="true" />
              <span>Sửa</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMobileToolsOpen(false);
                handleDeleteQuestion(currQ.id);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-red-100 px-2.5 font-bold text-red-700"
            >
              <FaTimesCircle className="text-[11px]" aria-hidden="true" />
              <span>Xóa</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
