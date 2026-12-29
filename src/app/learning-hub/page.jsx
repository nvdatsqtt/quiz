"use client";

/**
 * Trang Trung tâm Học tập & AI Coach (/learning-hub).
 * Gom 3 công cụ trọng tâm cho từng tài khoản:
 *  1. Báo cáo năng lực (5 trạng thái nắm kiến thức + lịch sử đúng/sai/tái sai + thống kê hỏi AI)
 *  2. AI Coach Tổng (chatbot không gắn câu hỏi, đọc trực tiếp hồ sơ năng lực thực tế)
 *  3. Tạo & Luyện bộ đề ôn cá nhân trọng tâm (lưu riêng trên Turso DB)
 */

import { useCallback, useEffect, useState } from "react";
import { FaBolt, FaChartBar, FaRedoAlt, FaRobot } from "react-icons/fa";
import { useAuth } from "@/context/AuthContext";
import Login from "@/components/Login";
import LearningReportTab from "@/components/LearningReportTab";
import GlobalAiCoachTab from "@/components/GlobalAiCoachTab";
import TargetedPracticeTab from "@/components/TargetedPracticeTab";

export default function LearningHubPage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("report"); // "report" | "coach" | "practice"
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [subjects, setSubjects] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // State điều hướng liên tab (từ Báo cáo -> Hỏi AI Coach / Tạo đề trọng tâm)
  const [pendingCoachPrompt, setPendingCoachPrompt] = useState("");
  const [initialPracticeTopics, setInitialPracticeTopics] = useState([]);

  const loadAnalytics = useCallback(async () => {
    if (!user?.username) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/learning/analytics?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(selectedSubject)}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tải báo cáo năng lực.");
      }
      setSubjects(Array.isArray(data.subjects) ? data.subjects : []);
      setReport(data.report || null);
    } catch (err) {
      setError(err?.message || "Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }, [user?.username, selectedSubject]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-100 px-3 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Header trang */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Trung tâm Học tập &amp; AI Coach
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              Theo dõi chuỗi đúng/sai/tái sai, hỏi đáp AI tổng hợp và luyện bộ đề cá nhân cho{" "}
              <span className="font-black text-blue-700">{user.fullName || user.username}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label="Chọn môn học để phân tích"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="all">Tất cả môn học</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadAnalytics}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
              title="Đồng bộ & phân tích lại dữ liệu mới nhất"
            >
              <FaRedoAlt className={`text-[11px] ${loading ? "animate-spin" : ""}`} /> Làm mới
            </button>
          </div>
        </div>

        {/* 3 Tab lớn */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-200/80 p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("report")}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs sm:text-sm font-black transition ${
              activeTab === "report"
                ? "bg-white text-blue-800 shadow-sm"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <FaChartBar className="text-xs sm:text-sm" />
            <span className="truncate">Báo cáo năng lực</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("coach")}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs sm:text-sm font-black transition ${
              activeTab === "coach"
                ? "bg-white text-indigo-800 shadow-sm"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <FaRobot className="text-xs sm:text-sm" />
            <span className="truncate">AI Coach tổng</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("practice")}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs sm:text-sm font-black transition ${
              activeTab === "practice"
                ? "bg-white text-amber-800 shadow-sm"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <FaBolt className="text-xs sm:text-sm" />
            <span className="truncate">Đề ôn trọng tâm</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-bold text-rose-700">
            {error}
          </div>
        )}

        {/* Nội dung Tab */}
        {loading && !report ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" />
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              Đang tổng hợp chuỗi đúng/sai &amp; lịch sử hỏi đáp AI của bạn…
            </p>
          </div>
        ) : activeTab === "report" ? (
          <LearningReportTab
            report={report}
            onAskCoach={(promptText) => {
              setPendingCoachPrompt(promptText || "");
              setActiveTab("coach");
            }}
            onCreatePractice={(topics = []) => {
              if (topics.length > 0) setInitialPracticeTopics(topics);
              setActiveTab("practice");
            }}
          />
        ) : activeTab === "coach" ? (
          <GlobalAiCoachTab
            user={user}
            subject={selectedSubject}
            pendingPrompt={pendingCoachPrompt}
            onClearPendingPrompt={() => setPendingCoachPrompt("")}
          />
        ) : (
          <TargetedPracticeTab
            user={user}
            subjects={subjects}
            selectedSubject={selectedSubject}
            report={report}
            initialTopics={initialPracticeTopics}
            onClearInitialTopics={() => setInitialPracticeTopics([])}
          />
        )}
      </div>
    </div>
  );
}
