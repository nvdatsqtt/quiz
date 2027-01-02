/**
 * @param {object} props Chỉ số tích lũy trong chuyên đề, tách nhóm khỏi từng mã câu.
 * @returns {JSX.Element|null} Tóm tắt tiến độ và mốc mở bài luyện biến thể.
 */
export default function TopicProgress({progress: p}) {
  if (!p?.groupsTotal) return null;
  return (
    <div className="my-2 w-full min-w-0 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-medium text-slate-700 tabular-nums">
      <div className="flex flex-wrap justify-between gap-1 font-bold text-blue-900">
        <span>Nhóm kiến thức đã gặp</span>
        <span>{p.groupsSeen}/{p.groupsTotal}</span>
      </div>
      <div className="my-2 h-1.5 overflow-hidden rounded-full bg-blue-100" aria-hidden="true">
        <div className="h-full bg-blue-600" style={{width:100*p.groupsSeen/p.groupsTotal+"%"}} />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        <span>Đại diện đã làm <b>{p.seen}/{p.total}</b></span>
        <span>Đúng gần nhất <b>{p.correct}/{p.total}</b></span>
        <span>Biến thể đã làm <b>{p.variantsSeen}/{p.variants}</b></span>
        <span>Đại diện đã vững <b>{p.mastered}/{p.total}</b></span>
      </div>
      <p className="mt-2 text-slate-600">Mốc đại diện: {p.minimum}/{p.total} câu đúng{p.provisional>0 && " · Tạm vững: "+p.provisional}</p>
    </div>
  );
}
