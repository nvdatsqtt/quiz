"use client";

/**
 * Tab Báo cáo năng lực trong Trung tâm Học tập & AI Coach (/learning-hub).
 * Hiển thị:
 *  - 5 thẻ KPI tổng quan (Sai dai dẳng, Nắm chưa chắc / Tái sai, Đang củng cố, Đã vững, Lượt hỏi AI)
 *  - Thanh tiến trình phân bổ 5 trạng thái theo từng Chương & danh sách Chuyên đề rủi ro
 *  - Danh sách chi tiết câu hỏi theo 3 nhóm ưu tiên kèm chuỗi chip lịch sử (✓ / ✗)
 *  - Tổng hợp các chủ đề/câu hỏi học viên hay hỏi AI Gia sư
 */

import { learningDay } from "@/lib/learningTime";
import { useState } from "react";
import {
  FaBolt,
  FaChartBar,
  FaCheckCircle,
  FaDownload,
  FaExclamationTriangle,
  FaLightbulb,
  FaRobot,
  FaTimesCircle,
} from "react-icons/fa";

function triggerDownload(content, filename) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Hiển thị chuỗi kết quả làm bài gần nhất dạng chip màu trực quan (✓ xanh, ✗ đỏ).
 */
function OutcomeChips({ outcomes = [] }) {
  if (!outcomes || outcomes.length === 0) {
    return <span className="text-[11px] text-slate-400">Chưa có chuỗi</span>;
  }
  return (
    <div className="flex flex-wrap items-center gap-1">
      {outcomes.map((code, idx) => (
        <span
          key={`${idx}-${code}`}
          title={code === "C" ? `Lần ${idx + 1}: Đúng` : `Lần ${idx + 1}: Sai`}
          className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-black ${
            code === "C"
              ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
              : "bg-rose-100 text-rose-700 border border-rose-200"
          }`}
        >
          {code === "C" ? "✓" : "✗"}
        </span>
      ))}
    </div>
  );
}

export default function LearningReportTab({
  report,
  onAskCoach,
  onCreatePractice,
}) {
  const [questionTab, setQuestionTab] = useState("persistent_weak"); // "persistent_weak" | "fragile" | "recovering"

  if (!report) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
        Chưa có dữ liệu báo cáo.
      </div>
    );
  }

  const {
    overall = {},
    byChapter = [],
    byTopic = [],
    persistentWeakQuestions = [],
    fragileQuestions = [],
    recoveringQuestions = [],
    aiConfusionSummary = [],
    markdownSummary = "",
    subject = "all",
  } = report;

  const activeList =
    questionTab === "persistent_weak"
      ? persistentWeakQuestions
      : questionTab === "fragile"
        ? fragileQuestions
        : recoveringQuestions;

  const handleExportMd = () => {
    const slug = subject === "all" ? "tat_ca_mon" : subject.toLowerCase().replace(/\s+/g, "_");
    const dateStr = learningDay().replace(/-/g, "");
    triggerDownload(markdownSummary, `bao_cao_nang_luc_${slug}_${dateStr}.md`);
  };

  return (
    <div className="space-y-5">
      {/* 5 thẻ KPI tổng quan */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5">
          <div className="flex items-center justify-between text-rose-700">
            <span className="text-[11px] font-black uppercase">Sai dai dẳng</span>
            <FaTimesCircle className="text-sm" />
          </div>
          <p className="mt-1.5 text-2xl font-black text-rose-900 tabular-nums">
            {overall.persistent_weak || 0}
          </p>
          <p className="text-[11px] font-semibold text-rose-700/80">Sai liên tục / chưa đúng</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-black uppercase">Chưa chắc</span>
            <FaExclamationTriangle className="text-sm" />
          </div>
          <p className="mt-1.5 text-2xl font-black text-amber-950 tabular-nums">
            {overall.fragile || 0}
          </p>
          <p className="text-[11px] font-semibold text-amber-800/80">
            Tái sai {overall.totalRegressions || 0} lần (✓→✗)
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3.5 text-indigo-900">
          <span className="text-xs font-bold uppercase">Mới biết</span>
          <p className="text-2xl font-black">{overall.newly_learned || 0}</p>
          <p className="text-xs">Cần kiểm tra khác ngày</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-3.5">
          <div className="flex items-center justify-between text-sky-800">
            <span className="text-[11px] font-black uppercase">Đang củng cố</span>
            <FaLightbulb className="text-sm" />
          </div>
          <p className="mt-1.5 text-2xl font-black text-sky-950 tabular-nums">
            {overall.recovering || 0}
          </p>
          <p className="text-[11px] font-semibold text-sky-800/80">Chưa đủ lượt xác nhận</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[11px] font-black uppercase">Đã vững</span>
            <FaCheckCircle className="text-sm" />
          </div>
          <p className="mt-1.5 text-2xl font-black text-emerald-950 tabular-nums">
            {overall.mastered || 0}
          </p>
          <p className="text-[11px] font-semibold text-emerald-800/80">
            {overall.masteryPctOnSeen || 0}% / {overall.encountered || 0} câu đã gặp
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3.5">
          <div className="flex items-center justify-between text-indigo-800">
            <span className="text-[11px] font-black uppercase">Lượt hỏi AI</span>
            <FaRobot className="text-sm" />
          </div>
          <p className="mt-1.5 text-2xl font-black text-indigo-950 tabular-nums">
            {overall.totalAiUserQuestions || 0}
          </p>
          <p className="text-[11px] font-semibold text-indigo-800/80">
            Trên {overall.aiChatThreadCount || 0} chủ đề/câu hỏi
          </p>
        </div>
      </div>

      {/* Thẻ KPI tổng quan */}
      {report.groupMastery && report.groupMastery.totalVariants > 0 && (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-indigo-950">
                Đánh giá Hiểu thực chất (Câu đại diện ↔ Biến thể)
              </h3>
              <p className="text-xs font-medium text-slate-600">
                Phân biệt học thuộc đáp án (đúng câu gốc, sai biến thể) với hiểu sâu bản chất ({report.groupMastery.groupsWithVariants} nhóm có {report.groupMastery.totalVariants} biến thể).
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <div className="text-[11px] font-black uppercase text-emerald-700">Hiểu thực chất</div>
              <div className="mt-1 text-xl font-black text-emerald-900 tabular-nums">{report.groupMastery.trueMasteredCount}</div>
              <div className="text-[10px] font-semibold text-slate-500">Đúng cả gốc &amp; biến thể</div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-white p-3">
              <div className="text-[11px] font-black uppercase text-rose-700">Cảnh báo học vẹt</div>
              <div className="mt-1 text-xl font-black text-rose-900 tabular-nums">{report.groupMastery.roteMemorizedCount}</div>
              <div className="text-[10px] font-semibold text-slate-500">Đúng gốc, sai biến thể</div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-3">
              <div className="text-[11px] font-black uppercase text-amber-700">Chưa thử biến thể</div>
              <div className="mt-1 text-xl font-black text-amber-900 tabular-nums">{report.groupMastery.untestedVariantsCount}</div>
              <div className="text-[10px] font-semibold text-slate-500">Mới đúng câu gốc</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-black uppercase text-slate-600">Yếu cả nhóm</div>
              <div className="mt-1 text-xl font-black text-slate-900 tabular-nums">{report.groupMastery.weakCount}</div>
              <div className="text-[10px] font-semibold text-slate-500">Cần đọc lại lý thuyết</div>
            </div>
          </div>
          {report.groupMastery.roteMemorizedGroups?.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 space-y-1.5">
              <div className="text-xs font-black text-rose-900">
                Nhóm có dấu hiệu học vẹt cần ôn lại bằng biến thể:
              </div>
              <ul className="space-y-1 text-xs text-rose-900/90 list-disc pl-4">
                {report.groupMastery.roteMemorizedGroups.slice(0, 6).map((g) => (
                  <li key={g.rootId}>
                    <strong>[{g.topic}]</strong> — sai {g.varLastWrongCount}/{g.totalVariants} biến thể (câu gốc đúng {g.repCorrect} lần)
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Thanh tác vụ nhanh */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="text-xs font-semibold text-slate-600">
          Độ phủ ngân hàng:{" "}
          <strong className="text-slate-900">
            {overall.encountered || 0}/{overall.totalQuestions || 0} câu ({overall.coveragePct || 0}%)
          </strong>{" "}
          · Tổng lượt trả lời ghi nhận:{" "}
          <strong className="text-slate-900">{overall.totalAttempts || 0}</strong>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportMd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <FaDownload className="text-[11px]" /> Tải Markdown (.md)
          </button>
          <button
            type="button"
            onClick={() => onAskCoach?.("Hãy phân tích chi tiết những phần tôi còn yếu và những câu tôi nắm chưa chắc (đúng rồi lại sai).")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-black text-indigo-800 hover:bg-indigo-100 transition"
          >
            <FaRobot className="text-[11px]" /> Hỏi AI Coach
          </button>
          <button
            type="button"
            onClick={() => onCreatePractice?.()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-black text-white hover:bg-blue-700 transition"
          >
            <FaBolt className="text-[11px]" /> Tạo đề ôn trọng tâm
          </button>
        </div>
      </div>

      {/* Phân bổ 5 trạng thái theo Chương */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-black text-slate-900">
            <FaChartBar className="text-blue-600" /> Tiến độ nắm kiến thức theo Chương
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-600">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Sai dai dẳng</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Chưa chắc</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> Khắc phục</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Vững</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-slate-200" /> Chưa gặp</span>
          </div>
        </div>

        <div className="space-y-3">
          {byChapter.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có dữ liệu chương học.</p>
          ) : (
            byChapter.map((ch) => {
              const total = Math.max(1, ch.total);
              const wWeak = (ch.persistent_weak / total) * 100;
              const wFragile = (ch.fragile / total) * 100;
              const wRec = ((ch.recovering + (ch.newly_learned || 0)) / total) * 100;
              const wMast = (ch.mastered / total) * 100;
              const badgeCls =
                ch.status === "KHẨN CẤP"
                  ? "bg-rose-100 text-rose-800 border-rose-200"
                  : ch.status === "CẦN CỦNG CỐ"
                    ? "bg-amber-100 text-amber-900 border-amber-200"
                    : ch.status === "VỮNG"
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200";
              return (
                <div key={ch.chapter} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-800">{ch.chapter}</span>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                      <span>{ch.encountered}/{ch.total} câu</span>
                      {ch.aiQuestions > 0 && (
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          AI: {ch.aiQuestions}
                        </span>
                      )}
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${badgeCls}`}>
                        {ch.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    {wWeak > 0 && <div className="bg-rose-500" style={{ width: `${wWeak}%` }} title={`Sai dai dẳng: ${ch.persistent_weak}`} />}
                    {wFragile > 0 && <div className="bg-amber-400" style={{ width: `${wFragile}%` }} title={`Chưa chắc/Tái sai: ${ch.fragile}`} />}
                    {wRec > 0 && <div className="bg-sky-400" style={{ width: `${wRec}%` }} title={`Đang củng cố: ${ch.recovering}`} />}
                    {wMast > 0 && <div className="bg-emerald-500" style={{ width: `${wMast}%` }} title={`Đã vững: ${ch.mastered}`} />}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chi tiết diễn biến từng câu hỏi (3 tab phụ) */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <h3 className="text-sm font-black text-slate-900">Chi tiết lịch sử từng câu hỏi</h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setQuestionTab("persistent_weak")}
              className={`rounded-lg px-2.5 py-1 text-xs font-black transition ${
                questionTab === "persistent_weak"
                  ? "bg-rose-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-rose-50"
              }`}
            >
              Sai dai dẳng ({persistentWeakQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setQuestionTab("fragile")}
              className={`rounded-lg px-2.5 py-1 text-xs font-black transition ${
                questionTab === "fragile"
                  ? "bg-amber-500 text-slate-950"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-amber-50"
              }`}
            >
              Chưa chắc / Tái sai ({fragileQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setQuestionTab("recovering")}
              className={`rounded-lg px-2.5 py-1 text-xs font-black transition ${
                questionTab === "recovering"
                  ? "bg-sky-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-sky-50"
              }`}
            >
              Đang củng cố ({recoveringQuestions.length})
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
          {activeList.length === 0 ? (
            <p className="p-6 text-center text-xs font-semibold text-slate-500">
              Không có câu hỏi nào thuộc nhóm này trong phạm vi đang chọn.
            </p>
          ) : (
            activeList.map((q) => (
              <div key={q.id} className="p-3.5 hover:bg-slate-50/70 transition space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                      {q.chapter}
                    </span>
                    {q.topic && (
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-700">
                        {q.topic}
                      </span>
                    )}
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">
                      Sai: {q.wrongCount}
                    </span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                      Đúng: {q.correctCount}
                    </span>
                    {q.regressedCount > 0 && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">
                        Tái sai: {q.regressedCount}
                      </span>
                    )}
                    {q.aiAskCount > 0 && (
                      <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-indigo-800">
                        Hỏi AI: {q.aiAskCount}
                      </span>
                    )}
                  </div>
                  <OutcomeChips outcomes={q.recentOutcomes} />
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-900">{q.questionPlain}</p>
                <p className="text-[11px] font-semibold text-emerald-700">
                  Đáp án đúng: <span className="font-bold">{q.answerPlain}</span>
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chủ đề hay hỏi AI Gia sư & Chuyên đề ưu tiên */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-black text-indigo-950">
            <FaRobot className="text-indigo-600" /> Nội dung bạn hay hỏi AI Gia sư
          </h3>
          {aiConfusionSummary.length === 0 ? (
            <p className="text-xs font-semibold text-slate-500">
              Chưa có lịch sử hỏi đáp AI nào cho phạm vi này.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {aiConfusionSummary.slice(0, 8).map((item) => (
                <div
                  key={`${item.scope}-${item.contextKey}`}
                  className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                    <span className="text-indigo-800 truncate">
                      {item.chapter} — {item.topic}
                    </span>
                    <span className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-white">
                      {item.askCount} câu hỏi
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">{item.label}</p>
                  {item.recentQuestions.length > 0 && (
                    <p className="text-[11px] italic text-slate-600 line-clamp-1">
                      “{item.recentQuestions[item.recentQuestions.length - 1]}”
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-4 space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-black text-amber-950">
            <FaExclamationTriangle className="text-amber-600" /> Top chuyên đề cần ưu tiên ôn
          </h3>
          {byTopic.filter((t) => t.riskScore > 0).length === 0 ? (
            <p className="text-xs font-semibold text-slate-500">
              Hiện chưa ghi nhận chuyên đề nào có dấu hiệu yếu hoặc tái sai.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {byTopic
                .filter((t) => t.riskScore > 0)
                .slice(0, 8)
                .map((t) => (
                  <div
                    key={`${t.chapter}-${t.topic}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-100 bg-amber-50/40 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 truncate">{t.topic}</p>
                      <p className="text-[10px] font-semibold text-slate-500 truncate">
                        {t.chapter} · Sai: {t.persistent_weak} · Chưa chắc: {t.fragile}
                        {t.aiQuestions > 0 ? ` · Hỏi AI: ${t.aiQuestions}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCreatePractice?.([t.topic])}
                      className="shrink-0 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[10px] font-black text-blue-700 hover:bg-blue-50 transition"
                    >
                      Ôn ngay
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
