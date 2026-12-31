"use client";

import { learningDay } from "@/lib/learningTime";
import { useEffect, useRef, useState } from "react";
import {
  FaBolt,
  FaChartBar,
  FaCheck,
  FaCopy,
  FaDownload,
  FaRedoAlt,
  FaRobot,
  FaStopCircle,
  FaTimes,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { markdownToHtml } from "@/lib/markdownToHtml";

/**
 * Tạo tên tệp tải về an toàn không dấu kèm ngày tháng hiện tại.
 * @param {string} subject Tên môn học.
 * @param {string} ext Phần mở rộng ('md' hoặc 'json').
 * @returns {string} Tên tệp chuẩn hóa.
 */
function buildFileName(subject, ext) {
  const slug = String(subject || "quiz")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const dateStr = learningDay().replace(/-/g, "");
  return `danh_gia_${slug}_${dateStr}.${ext}`;
}

/**
 * Kích hoạt tải xuống nội dung văn bản thành tệp cục bộ trên trình duyệt.
 */
function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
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
 * Modal xem trước & xuất hồ sơ đánh giá học tập (.md, .json) kèm khung Prompt ngắn gọn gửi AI Tutor.
 */
export default function AssessmentExportModal({ isOpen, onClose, username, fullName = "", subject }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiError, setAiError] = useState("");
  const [copiedAi, setCopiedAi] = useState(false);
  const aiAbortRef = useRef(null);

  useEffect(() => {
    if (!isOpen && aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
      setAiAnalyzing(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !username || !subject) return;
    let cancelled = false;

    const loadAssessment = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/assessment/export?username=${encodeURIComponent(username)}&subject=${encodeURIComponent(subject)}`
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Không thể tổng hợp báo cáo đánh giá.");
        }
        if (!cancelled) setReportData(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Lỗi kết nối máy chủ.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAssessment();
    return () => {
      cancelled = true;
    };
  }, [isOpen, username, subject]);

  if (!isOpen) return null;

  const handleStopAiAnalysis = () => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
    setAiAnalyzing(false);
  };

  const handleCopyAiAnalysis = async () => {
    if (!aiAnalysis) return;
    await navigator.clipboard.writeText(aiAnalysis);
    setCopiedAi(true);
    setTimeout(() => setCopiedAi(false), 2000);
  };

  const handleRunAiAnalysis = async () => {
    if (!reportData?.markdown_report || aiAnalyzing) return;
    setAiError("");
    setAiAnalysis("");

    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiAnalyzing(true);

    try {
      const res = await fetch("/api/ai/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          subject,
          username,
          fullName: fullName || "",
          markdownReport: reportData.markdown_report,
          shortPrompt: reportData.short_prompt || "",
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Lỗi máy chủ AI (HTTP ${res.status}).`);
      }

      if (!res.body) {
        throw new Error("Không nhận được luồng phản hồi từ máy chủ AI.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const raw = trimmed.slice(5).trim();
          if (!raw) continue;
          try {
            const event = JSON.parse(raw);
            if (event.type === "token" && event.text) {
              setAiAnalysis((prev) => prev + event.text);
            } else if (event.type === "error") {
              setAiError(event.message || "Lỗi khi phân tích bằng AI.");
            }
          } catch {
            // Bỏ qua chunk không phải JSON hợp lệ
          }
        }
      }
      reader.releaseLock();
    } catch (err) {
      if (err?.name !== "AbortError") {
        setAiError(err?.message || "Không thể kết nối máy chủ AI.");
      }
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
      }
      setAiAnalyzing(false);
    }
  };

  const handleCopyPrompt = async () => {
    if (!reportData?.short_prompt) return;
    await navigator.clipboard.writeText(reportData.short_prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyMarkdown = async () => {
    if (!reportData?.markdown_report) return;
    await navigator.clipboard.writeText(reportData.markdown_report);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleDownloadMd = () => {
    if (!reportData?.markdown_report) return;
    triggerDownload(
      reportData.markdown_report,
      buildFileName(subject, "md"),
      "text/markdown;charset=utf-8"
    );
  };

  const handleDownloadJson = () => {
    if (!reportData) return;
    const { markdown_report, ...jsonOnly } = reportData;
    triggerDownload(
      JSON.stringify(jsonOnly, null, 2),
      buildFileName(subject, "json"),
      "application/json;charset=utf-8"
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white">
          <div className="flex items-center gap-2.5">
            <FaChartBar className="text-xl text-yellow-300" />
            <div>
              <h3 className="font-black text-base sm:text-lg leading-tight">
                Xuất Trạng Thái Đánh Giá Năng Lực
              </h3>
              <p className="text-xs text-blue-100 font-medium">
                {subject} — Học viên: {username}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition"
            title="Đóng"
          >
            <FaTimes />
          </button>
        </div>

        {/* Nội dung Modal */}
        <div className="p-6 overflow-y-auto space-y-5 text-left">
          {loading ? (
            <div className="py-12 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-500">Đang tổng hợp dữ liệu ôn tập từ Turso DB...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-bold">
              {error}
            </div>
          ) : reportData ? (
            <>
              {/* 4 Thẻ thống kê nhanh */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                  <p className="text-[11px] font-bold uppercase text-blue-600">Độ phủ ngân hàng</p>
                  <p className="text-2xl font-black text-blue-900 mt-1">
                    {reportData.overall.coverage_pct}%
                  </p>
                  <p className="text-xs text-slate-600 font-medium">
                    {reportData.overall.encountered}/{reportData.overall.total_questions} câu đã gặp
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <p className="text-[11px] font-bold uppercase text-emerald-600">Thành thạo (đã gặp)</p>
                  <p className="text-2xl font-black text-emerald-900 mt-1">
                    {reportData.overall.mastery_pct_on_seen}%
                  </p>
                  <p className="text-xs text-slate-600 font-medium">
                    {reportData.overall.mastered} câu nắm vững
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100">
                  <p className="text-[11px] font-bold uppercase text-rose-600">Câu yếu cần củng cố</p>
                  <p className="text-2xl font-black text-rose-900 mt-1">
                    {reportData.overall.weak}
                  </p>
                  <p className="text-xs text-slate-600 font-medium">
                    Top {reportData.top_weak_questions.length} câu liệt kê
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-[11px] font-bold uppercase text-amber-700">Cần tìm hiểu thêm</p>
                  <p className="text-2xl font-black text-amber-900 mt-1">
                    {reportData.overall.deep_dive_count ?? 0}
                  </p>
                  <p className="text-xs text-slate-600 font-medium">
                    {(reportData.deep_dive_summary || []).length} nhóm chủ đề
                  </p>
                </div>
              </div>

              {/* Ưu tiên 2 nút Tải tệp .md và .json */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleDownloadMd}
                  className="flex-1 min-w-[180px] py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-sm shadow flex items-center justify-center gap-2 transition"
                >
                  <FaDownload /> Tải tệp Markdown (.md)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="flex-1 min-w-[180px] py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-black text-sm shadow flex items-center justify-center gap-2 transition"
                >
                  <FaDownload /> Tải tệp JSON (.json)
                </button>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm border border-slate-200 flex items-center justify-center gap-2 transition"
                >
                  {copiedMd ? <FaCheck className="text-emerald-600" /> : <FaCopy />}
                  {copiedMd ? "Đã chép Markdown" : "Copy toàn bộ MD"}
                </button>
              </div>

              {/* Phân tích trực tiếp bằng AI (SSE Streaming) */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase text-indigo-900 flex items-center gap-1.5">
                    <FaBolt className="text-indigo-600" /> Chẩn đoán trực tiếp bằng AI
                  </span>
                  <div className="flex items-center gap-2">
                    {aiAnalysis && !aiAnalyzing && (
                      <button
                        type="button"
                        onClick={handleCopyAiAnalysis}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        {copiedAi ? <FaCheck className="text-emerald-600" /> : <FaCopy />}
                        {copiedAi ? "Đã chép" : "Copy phân tích"}
                      </button>
                    )}
                    {aiAnalyzing ? (
                      <button
                        type="button"
                        onClick={handleStopAiAnalysis}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-1.5 transition shadow-sm"
                      >
                        <FaStopCircle /> Dừng
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRunAiAnalysis}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1.5 transition shadow-sm"
                      >
                        {aiAnalysis ? <FaRedoAlt /> : <FaRobot />}
                        {aiAnalysis ? "Phân tích lại" : "Phân tích trực tiếp bằng AI"}
                      </button>
                    )}
                  </div>
                </div>

                {aiError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                    {aiError}
                  </div>
                )}

                {aiAnalysis ? (
                  <div className="max-h-72 overflow-y-auto rounded-xl bg-white border border-indigo-100 p-3.5 text-sm text-slate-800">
                    <RichContent content={markdownToHtml(aiAnalysis)} as="div" />
                  </div>
                ) : aiAnalyzing ? (
                  <div className="rounded-xl bg-white border border-indigo-100 p-4 text-xs font-bold text-indigo-700 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                    AI đang đọc dữ liệu và phân tích lỗ hổng tư duy...
                  </div>
                ) : (
                  <p className="text-xs text-indigo-800/80">
                    Bấm nút phía trên để AI chỉ ra lỗ hổng tư duy gốc, lộ trình 3 phiên tiếp theo và mẹo tránh bẫy thi ngay trong cửa sổ này.
                  </p>
                )}
              </div>

              {/* Khung riêng chứa Prompt ngắn gọn để tự copy */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase text-amber-800 flex items-center gap-1.5">
                    <FaRobot className="text-amber-600" /> Prompt ngắn gọn gửi kèm tệp cho AI
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                  >
                    {copiedPrompt ? <FaCheck /> : <FaCopy />}
                    {copiedPrompt ? "Đã sao chép Prompt" : "Copy Prompt"}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={3}
                  value={reportData.short_prompt}
                  className="w-full p-2.5 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-amber-200 rounded-xl outline-none resize-none"
                />
              </div>

              {/* Bảng tóm tắt theo từng Chủ đề */}
              <div>
                <p className="text-xs font-black text-slate-500 uppercase mb-2">
                  Phân tích sơ bộ theo Chủ đề (yếu nhất lên đầu)
                </p>
                <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-600 uppercase">
                      <tr>
                        <th className="p-2.5 font-black">Chủ đề</th>
                        <th className="p-2.5 font-black text-center">Đã gặp</th>
                        <th className="p-2.5 font-black text-center">Hay sai</th>
                        <th className="p-2.5 font-black text-center">Thành thạo</th>
                        <th className="p-2.5 font-black text-center">Mức độ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reportData.by_chapter.map((ch) => (
                        <tr key={ch.chapter} className="hover:bg-slate-50">
                          <td className="p-2.5 font-bold text-slate-800">{ch.chapter}</td>
                          <td className="p-2.5 text-center font-semibold text-slate-600">
                            {ch.encountered}/{ch.total}
                          </td>
                          <td className="p-2.5 text-center font-bold text-rose-600">{ch.weak}</td>
                          <td className="p-2.5 text-center font-black text-indigo-700">
                            {ch.mastery_pct}%
                          </td>
                          <td className="p-2.5 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                ch.status === "KHẨN CẤP"
                                  ? "bg-red-100 text-red-700"
                                  : ch.status === "CẦN CỦNG CỐ"
                                  ? "bg-amber-100 text-amber-800"
                                  : ch.status === "ĐẠT"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {ch.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
