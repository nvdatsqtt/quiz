"use client";

/**
 * Tab Tạo & Luyện Bộ đề Ôn Cá nhân trọng tâm (/learning-hub).
 * - AI sinh bộ câu hỏi trắc nghiệm mới bám sát đúng điểm yếu / câu tái sai của học viên.
 * - Lưu riêng trên Turso DB (`user_custom_quizzes`) theo từng tài khoản để mở lại luyện nhiều lần.
 * - Tích hợp sẵn giao diện làm bài ngay trong tab, chấm điểm tức thì và lưu kỷ lục.
 */

import { queueQuizStats } from "@/lib/quizOutbox";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBolt,
  FaCheckCircle,
  FaPlay,
  FaStopCircle,
  FaTimesCircle,
  FaTrash,
  FaTrophy,
} from "react-icons/fa";
import RichContent from "@/components/RichContent";
import { useLoading } from "@/context/LoadingContext";

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export default function TargetedPracticeTab({
  user,
  subjects = [],
  selectedSubject = "all",
  report = null,
  initialTopics = [],
  onClearInitialTopics,
}) {
  const defaultSubject =
    selectedSubject !== "all" ? selectedSubject : subjects[0]?.name || "";
  const { withLoading } = useLoading();

  const [genSubject, setGenSubject] = useState(defaultSubject);
  const [focusMode, setFocusMode] = useState("all_weak");
  const [chosenTopics, setChosenTopics] = useState([]);
  const [questionCount, setQuestionCount] = useState(5);
  const [style, setStyle] = useState("mixed");
  const [customNote, setCustomNote] = useState("");

  const [generating, setGenerating] = useState(false);
  const [genChars, setGenChars] = useState(0);
  const [genError, setGenError] = useState("");
  const abortRef = useRef(null);

  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // State phiên luyện tập trực tiếp 1 bộ đề cá nhân
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [answersMap, setAnswersMap] = useState({}); // {questionId: selectedOptionId}
  const chosen = useRef(new Map());
  const shownAt = useRef(0);
  const [ratings, setRatings] = useState([]);
  useEffect(() => { shownAt.current = performance.now(); }, [qIdx, activeQuiz]);
  const attemptRequestId = useRef(null);
  const [submitError, setSubmitError] = useState("");
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (selectedSubject && selectedSubject !== "all") {
      setGenSubject(selectedSubject);
    } else if (!genSubject && subjects.length > 0) {
      setGenSubject(subjects[0].name);
    }
  }, [selectedSubject, subjects, genSubject]);

  useEffect(() => {
    if (Array.isArray(initialTopics) && initialTopics.length > 0) {
      setFocusMode("topics");
      setChosenTopics(initialTopics);
      onClearInitialTopics?.();
    }
  }, [initialTopics, onClearInitialTopics]);

  const loadSavedQuizzes = useCallback(async () => {
    if (!user?.username) return;
    setLoadingList(true);
    try {
      const res = await fetch(
        `/api/custom-quizzes?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(selectedSubject || "all")}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setSavedQuizzes(Array.isArray(data.items) ? data.items : []);
    } catch {
      // Bỏ qua lỗi mạng nền
    } finally {
      setLoadingList(false);
    }
  }, [user?.username, selectedSubject]);

  useEffect(() => {
    loadSavedQuizzes();
  }, [loadSavedQuizzes]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const weakTopicOptions = (report?.byTopic || [])
    .filter((t) => t.persistent_weak > 0 || t.fragile > 0 || t.aiQuestions > 0)
    .slice(0, 14);

  const toggleTopic = (topicName) => {
    setChosenTopics((prev) =>
      prev.includes(topicName) ? prev.filter((t) => t !== topicName) : [...prev, topicName]
    );
  };

  const startQuiz = (quizObj) => {
    if (quizObj.identityStatus !== "ready" || !Array.isArray(quizObj.questions) || !quizObj.questions.length) {
      alert("Bộ đề này cần chuyển đổi ID ngoại tuyến trước khi có thể chấm điểm.");
      return;
    }
    attemptRequestId.current = crypto.randomUUID();
    chosen.current.clear();
    shownAt.current = performance.now();
    setRatings([]);
    setSubmitError("");
    setActiveQuiz(quizObj);
    setQIdx(0);
    setAnswersMap({});
    setFinished(false);
  };

  const handleOpenSavedQuiz = async (quizId) => {
    if (!user?.username) return;
    try {
      await withLoading(
        async () => {
          const res = await fetch(
            `/api/custom-quizzes?username=${encodeURIComponent(user.username)}&id=${encodeURIComponent(quizId)}`
          );
          if (!res.ok) return;
          const data = await res.json();
          if (data.item) startQuiz(data.item);
        },
        {
          message: "Đang mở bộ đề cá nhân...",
          description: "Đang tải danh sách câu hỏi đã lưu",
        }
      );
    } catch {
      // Bỏ qua
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!user?.username) return;
    await withLoading(
      async () => {
        await fetch(
          `/api/custom-quizzes?username=${encodeURIComponent(user.username)}&id=${encodeURIComponent(quizId)}`,
          { method: "DELETE" }
        ).catch(() => {});
        setSavedQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      },
      {
        message: "Đang xóa bộ đề...",
        description: "Đang cập nhật kho đề cá nhân",
      }
    );
  };

  const handleGenerate = async () => {
    if (!user?.username || !genSubject || generating) return;
    setGenError("");
    setGenChars(0);
    setGenerating(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/ai/generate-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          username: user.username,
          fullName: user.fullName || "",
          subject: genSubject,
          focusMode,
          selectedTopics: focusMode === "topics" ? chosenTopics : [],
          questionCount,
          style,
          customNote,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Lỗi máy chủ AI (HTTP ${res.status}).`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let createdQuiz = null;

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
            const evt = JSON.parse(raw);
            if (evt.type === "progress") setGenChars(Number(evt.chars || 0));
            else if (evt.type === "error") setGenError(evt.message || "Lỗi khi AI sinh bộ đề.");
            else if (evt.type === "quiz" && evt.data) createdQuiz = evt.data;
          } catch {
            // Bỏ qua chunk lỗi
          }
        }
      }

      if (createdQuiz) {
        setSavedQuizzes((prev) => [createdQuiz, ...prev]);
        startQuiz(createdQuiz);
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setGenError(err?.message || "Mất kết nối trong khi AI tạo bộ đề.");
      }
    } finally {
      setGenerating(false);
      abortRef.current = null;
    }
  };

  // Khóa đồng bộ trước khi React vẽ lại và dùng cùng mã khi nộp hoặc gửi lại.
  function choose(q, selectedOptionId) {
    if (chosen.current.has(q.id) || submittingQuiz) return;
    const seconds = Math.max(0, Math.round((performance.now() - shownAt.current) / 1000));
    const answeredAt = new Date().toISOString();
    const answer = { questionId: q.id, questionRevision: q.revision, selectedOptionId, seconds, answeredAt };
    chosen.current.set(q.id, answer);
    setAnswersMap(prev => ({ ...prev, [q.id]: selectedOptionId }));
    queueQuizStats({
      username: user.username, subject: activeQuiz.subject, answeredAt, stats: [],
      supplement: { kind: "custom", quizId: activeQuiz.id, run: attemptRequestId.current, answer, seconds },
    });
  }

  const handleFinishQuiz = async () => {
    if (!activeQuiz || submittingQuiz) return;
    setSubmittingQuiz(true);
    setSubmitError("");
    try {
      await withLoading(async () => {
        const res = await fetch("/api/custom-quizzes", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: activeQuiz.id,
            username: user?.username,
            requestId: attemptRequestId.current,
            answers: activeQuiz.questions.map(q => chosen.current.get(q.id) || ({
              questionId:q.id,
              questionRevision:q.revision,
              selectedOptionId:answersMap[q.id] ?? null,
            })),
          }),
        });
        const result = await res.json().catch(()=>({}));
        if (!res.ok || result.ok !== true) throw new Error(result.error || "Chưa xác nhận lưu điểm.");
        setRatings(result.ratings || []);
        setFinished(true);
        await loadSavedQuizzes();
      }, { message:"Đang nộp bài & lưu điểm...", description:"Máy chủ chấm theo ID phương án và phiên bản câu hỏi" });
    } catch (error) {
      setSubmitError(error.message || "Chưa nộp được bộ đề, vui lòng thử lại.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  // ===== GIAO DIỆN LÀM BÀI TRỰC TIẾP BỘ ĐỀ CÁ NHÂN =====
  if (activeQuiz && Array.isArray(activeQuiz.questions) && activeQuiz.questions.length > 0) {
    const total = activeQuiz.questions.length;
    const correctCount = activeQuiz.questions.reduce(
      (acc, q) => acc + (answersMap[q.id] === q.correct_option_id ? 1 : 0),
      0
    );

    if (finished) {
      const pct = Math.round((correctCount / total) * 100);
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="text-center space-y-2">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <FaTrophy className="text-2xl" />
            </span>
            <h3 className="text-xl font-black text-slate-900">{activeQuiz.title}</h3>
            {ratings.length > 0 && <p className="text-sm text-slate-700">
              SM-2 · {ratings.filter(q => q >= 4).length} câu nhớ tốt · {ratings.filter(q => q < 4).length} câu cần củng cố
            </p>}
            <p className="text-sm font-bold text-slate-600">
              Kết quả:{" "}
              <span className={pct >= 80 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-rose-600"}>
                {correctCount}/{total} câu đúng ({pct}%)
              </span>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => startQuiz(activeQuiz)}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700 transition"
            >
              Luyện lại bộ này
            </button>
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50 transition"
            >
              Quay lại danh sách bộ đề
            </button>
          </div>
        </div>
      );
    }

    const q = activeQuiz.questions[qIdx];
    const selectedOpt = answersMap[q.id];
    const isAnswered = selectedOpt !== undefined;

    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-black text-blue-700">{activeQuiz.title}</p>
            <p className="text-[11px] font-semibold text-slate-500">
              Câu {qIdx + 1}/{total}
              {q.topic ? ` · ${q.topic}` : ""}
              {q.targetWeakness ? ` · Trọng tâm: ${q.targetWeakness}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveQuiz(null)}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Thoát
          </button>
        </div>

        <RichContent
          as="div"
          content={q.question}
          hideHighlights={!isAnswered}
          className="text-sm sm:text-base font-normal text-slate-900 leading-relaxed"
        />

        <div className="grid grid-cols-1 gap-2.5">
          {q.options.map((opt, idx) => {
            const isChosen = selectedOpt === opt.id;
            const isRight = opt.id === q.correct_option_id;
            let cls = "border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 text-slate-800";
            if (isAnswered) {
              if (isRight) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
              else if (isChosen) cls = "border-rose-400 bg-rose-50 text-rose-900";
              else cls = "border-slate-200 bg-slate-50 text-slate-500";
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered || submittingQuiz}
                onClick={() => choose(q, opt.id)}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs sm:text-sm transition ${cls}`}
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-700">
                  {OPTION_LABELS[idx] || idx + 1}
                </span>
                <RichContent content={opt.text} hideHighlights={!isAnswered} className="flex-1" />
                {isAnswered && isRight && <FaCheckCircle className="text-emerald-600 shrink-0 mt-0.5" />}
                {isAnswered && isChosen && !isRight && <FaTimesCircle className="text-rose-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {isAnswered && q.explanation && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs sm:text-sm text-slate-800">
            <p className="font-black text-amber-900 mb-1">Giải thích:</p>
            <RichContent as="div" content={q.explanation} />
          </div>
        )}

        {submitError && <p role="alert" className="text-sm text-red-700">{submitError}</p>}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={qIdx === 0}
            onClick={() => setQIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
          >
            <FaArrowLeft className="text-[10px]" /> Câu trước
          </button>
          {qIdx < total - 1 ? (
            <button
              type="button"
              onClick={() => setQIdx((i) => Math.min(total - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
            >
              Câu tiếp <FaArrowRight className="text-[10px]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishQuiz}
              disabled={submittingQuiz}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700"
            >
              Hoàn thành &amp; Lưu điểm
            </button>
          )}
        </div>
      </div>
    );
  }

  // ===== MÀN HÌNH TẠO ĐỀ MỚI & DANH SÁCH BỘ ĐỀ CÁ NHÂN =====
  return (
    <div className="space-y-5">
      {/* Form tạo bộ đề trọng tâm */}
      <div className="rounded-2xl border border-blue-200 bg-white p-4 sm:p-5 space-y-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-black text-slate-900">
            <FaBolt className="text-amber-500" /> Tạo bộ câu hỏi ôn luyện trọng tâm bằng AI
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            AI sẽ sinh câu hỏi mới bám sát các phần bạn còn yếu / tái sai và tự động lưu vào kho đề cá nhân của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-black text-slate-700 mb-1">Môn học</label>
            <select
              value={genSubject}
              onChange={(e) => setGenSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-black text-slate-700 mb-1">Số câu hỏi</label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900"
            >
              <option value={5}>5 câu (nhanh)</option>
              <option value={8}>8 câu (vừa)</option>
              <option value={10}>10 câu (sâu)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-black text-slate-700 mb-1">Phong cách câu hỏi</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900"
            >
              <option value="mixed">Hỗn hợp (Lý thuyết + Tính toán)</option>
              <option value="theory">Lý thuyết &amp; Bẫy thi</option>
              <option value="calculation">Tính toán &amp; Định lượng</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-black text-slate-700">Trọng tâm cần khắc phục</label>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all_weak", label: "Tất cả phần chưa tốt" },
              { id: "persistent_weak", label: "Sai dai dẳng" },
              { id: "fragile", label: "Nắm chưa chắc / Tái sai" },
              { id: "topics", label: "Chuyên đề tự chọn" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFocusMode(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-black transition ${
                  focusMode === m.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {focusMode === "topics" && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-500">Chọn các chuyên đề muốn luyện sâu:</p>
            <div className="flex flex-wrap gap-1.5">
              {weakTopicOptions.length === 0 ? (
                <span className="text-xs text-slate-400">Chưa có chuyên đề yếu được ghi nhận.</span>
              ) : (
                weakTopicOptions.map((t) => {
                  const selected = chosenTopics.includes(t.topic);
                  return (
                    <button
                      key={`${t.chapter}-${t.topic}`}
                      type="button"
                      onClick={() => toggleTopic(t.topic)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                        selected
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-indigo-50"
                      }`}
                    >
                      {t.topic}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-black text-slate-700 mb-1">Ghi chú thêm (tùy chọn)</label>
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="VD: Tập trung vào câu dễ nhầm giữa TCP và UDP, kèm bài tập chia subnet..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {genError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {genError}
          </div>
        )}

        <div className="flex items-center gap-2">
          {generating ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-black text-white hover:bg-rose-700"
            >
              <FaStopCircle /> Dừng ({genChars} ký tự…)
            </button>
          ) : (
            <button
              type="button"
              disabled={!genSubject}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-black text-white hover:bg-blue-700 disabled:opacity-40 transition"
            >
              <FaBolt /> Sinh bộ đề &amp; Lưu cá nhân
            </button>
          )}
        </div>
      </div>

      {/* Danh sách bộ đề cá nhân đã lưu */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <h3 className="text-sm font-black text-slate-900">
          Bộ đề ôn cá nhân đã lưu ({savedQuizzes.length})
        </h3>
        {loadingList ? (
          <p className="text-xs text-slate-500">Đang tải danh sách bộ đề…</p>
        ) : savedQuizzes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">
            Bạn chưa có bộ đề cá nhân nào. Hãy bấm “Sinh bộ đề &amp; Lưu cá nhân” ở trên để bắt đầu!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedQuizzes.map((qz) => (
              <div
                key={qz.id}
                className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 hover:border-blue-300 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900">{qz.title}</h4>
                    <span className="shrink-0 rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-black text-blue-800">
                      {qz.questionCount} câu
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 line-clamp-2">
                    {qz.focusSummary}
                  </p>
                  <p className="text-[10px] font-bold text-slate-500">
                    Môn: {qz.subject} · Đã luyện: {qz.attemptsCount} lần
                    {qz.attemptsCount > 0 ? ` · Cao nhất: ${qz.bestScorePct}%` : ""}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => handleOpenSavedQuiz(qz.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-black text-white hover:bg-blue-700 transition"
                  >
                    <FaPlay className="text-[9px]" /> Luyện ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuiz(qz.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                    title="Xóa bộ đề này"
                  >
                    <FaTrash className="text-[10px]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
