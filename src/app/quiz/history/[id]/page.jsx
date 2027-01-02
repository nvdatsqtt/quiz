'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLoading } from '@/context/LoadingContext';
import { usePoints } from '@/context/PointsContext';
import RichContent from '@/components/RichContent';
import QuestionImageGallery from '@/components/QuestionImageGallery';
import { parseHint } from '@/lib/hintUtils';
import { historyDisplayPolicy } from '@/lib/historyUtils';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaUser,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationCircle,
  FaClock,
  FaLightbulb,
  FaChevronDown,
  FaChevronUp,
  FaTrash,
} from 'react-icons/fa';

export default function QuizHistoryDetail({ params }) {
  const { id } = params;
  const { user, loading: authLoading } = useAuth();
  const { withLoading } = useLoading();
  const { refreshPoints } = usePoints();
  const router = useRouter();

  const [history, setHistory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState('');
  const [expandedHints, setExpandedHints] = useState({});
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'wrong' | 'skipped' | 'correct' | 'unknown'
  const [allHintsOpen, setAllHintsOpen] = useState(false);

  // Kiểm tra đăng nhập
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  // Tải dữ liệu lịch sử chi tiết kèm viewer để server kiểm tra quyền sở hữu / quyền Admin
  useEffect(() => {
    if (!user?.username) return;
    let cancelled = false;
    const fetchDetail = async () => {
      setLoading(true);
      setAccessError('');
      try {
        const params = new URLSearchParams({
          id: String(id || ''),
          viewer: user.username,
        });
        const res = await fetch(`/api/history?${params.toString()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setHistory(data.history);
            setQuestions(data.questions || []);
          }
        } else if (!cancelled) {
          const errData = await res.json().catch(() => ({}));
          setHistory(null);
          setQuestions([]);
          if (res.status === 403) {
            setAccessError(errData.error || 'Bạn không có quyền xem lượt làm bài của thành viên khác.');
          } else if (res.status === 401) {
            setAccessError(errData.error || 'Vui lòng đăng nhập để xem lượt làm bài này.');
          } else {
            setAccessError(errData.error || 'Không tìm thấy dữ liệu lượt thi này.');
          }
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setAccessError('Lỗi kết nối máy chủ khi tải chi tiết lượt thi.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchDetail();
    return () => {
      cancelled = true;
    };
  }, [user?.username, id]);

  // Trạng thái do server đối chiếu với revision/snapshot; không chấm lại bằng ngân hàng hiện tại.
  const enrichedQuestions = useMemo(() => {
    return questions.map((q, idx) => {
      const status = ['correct', 'wrong', 'skipped'].includes(q.answer_status)
        ? q.answer_status : 'unknown';
      return {
        q, idx, status,
        rightChoiceIndex: Number.isInteger(q.historical_correct_index) ? q.historical_correct_index : -1,
        userChoiceIndex: Number.isInteger(q.user_selected) ? q.user_selected : -1,
      };
    });
  }, [questions]);

  const counts = useMemo(() => {
    const result = { all: enrichedQuestions.length, wrong: 0, skipped: 0, correct: 0, unknown: 0 };
    enrichedQuestions.forEach(({ status }) => { result[status] += 1; });
    return result;
  }, [enrichedQuestions]);

  const visibleItems = useMemo(() => {
    if (filterMode === 'all') return enrichedQuestions;
    return enrichedQuestions.filter((item) => item.status === filterMode);
  }, [enrichedQuestions, filterMode]);

  const toggleHint = (qKey) => {
    setExpandedHints((prev) => ({ ...prev, [qKey]: !prev[qKey] }));
  };

  const handleToggleAllHints = () => {
    const nextState = !allHintsOpen;
    setAllHintsOpen(nextState);
    const nextMap = {};
    if (nextState) {
      questions.forEach((q, idx) => {
        nextMap[q.id || idx] = true;
      });
    }
    setExpandedHints(nextMap);
  };

  const jumpToQuestion = (idx) => {
    const targetItem = enrichedQuestions[idx];
    if (!targetItem) return;
    if (filterMode !== 'all' && targetItem.status !== filterMode) {
      setFilterMode('all');
    }
    setTimeout(() => {
      const el = document.getElementById(`history-q-${idx}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  if (authLoading || loading) {
    return (
      <div className="p-8 text-center font-bold text-slate-500 bg-slate-50 min-h-screen flex items-center justify-center">
        <div>
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-3 mx-auto" />
          <p className="text-sm">Đang tải chi tiết lượt ôn tập...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (accessError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <FaTimesCircle className="text-2xl" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-black text-slate-900">Không thể truy cập lượt làm bài</h1>
            <p className="text-sm font-medium text-slate-600">{accessError}</p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-bold text-white transition"
          >
            <FaArrowLeft className="text-xs" /> Quay về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  if (!history) return null;

  const scorePercentage =
    history.totalQuestions > 0
      ? Math.round((history.correctAnswers / history.totalQuestions) * 100)
      : 0;
  const subjectHref = `/quiz/${encodeURIComponent(String(history.subject || '').toLowerCase())}`;
  const canDelete = Boolean(
    user?.isAdmin ||
      (user?.username &&
        history?.username &&
        user.username.trim().toLowerCase() === String(history.username).trim().toLowerCase())
  );

  // Xóa lượt làm bài hiện tại kèm nhật ký câu hỏi và tính lại thống kê
  const handleDeleteCurrentHistory = async () => {
    if (!canDelete) return;
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa lượt làm bài #${history.id} (${history.subject})?\n\nHệ thống sẽ xóa đồng thời nhật ký câu hỏi của lượt này và tự động tính lại thống kê học tập liên quan.`
    );
    if (!confirmed) return;

    let errorMessage = '';
    let deletedOk = false;
    try {
      await withLoading(
        async () => {
          const qs = new URLSearchParams({
            id: String(history.id),
            actor: user.username,
          });
          const res = await fetch(`/api/history?${qs.toString()}`, { method: 'DELETE' });
          if (res.ok) {
            deletedOk = true;
            refreshPoints();
          } else {
            const err = await res.json().catch(() => ({}));
            errorMessage = err.error || 'Không thể xóa lượt làm bài này.';
          }
        },
        {
          message: 'Đang xóa lượt làm bài...',
          description: 'Đang xóa lịch sử, nhật ký câu hỏi và tính lại thống kê',
        }
      );
    } catch (e) {
      console.error(e);
      errorMessage = 'Lỗi kết nối máy chủ khi xóa lượt làm bài.';
    }

    if (deletedOk) {
      router.push(subjectHref || '/');
    } else if (errorMessage) {
      alert(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 px-3 py-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Thanh điều hướng quay lại đúng môn học */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href={subjectHref}
              className="inline-flex min-h-10 items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl font-bold text-xs sm:text-sm border border-slate-200 shadow-sm transition"
            >
              <FaArrowLeft className="text-xs" /> Quay về môn học
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center px-3 py-2 text-slate-500 hover:text-slate-800 text-xs font-bold"
            >
              Trang chủ
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-slate-400 text-xs font-bold tabular-nums">
              Lượt thi #{history.id}
            </span>
            {canDelete && (
              <button
                type="button"
                onClick={handleDeleteCurrentHistory}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
              >
                <FaTrash className="text-[11px]" /> Xóa lượt này
              </button>
            )}
          </div>
        </div>

        {/* Thẻ tổng quan lượt thi (Light Theme đồng bộ) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
            <div className="space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 bg-blue-50 border border-blue-200 text-blue-700 font-black text-[11px] uppercase rounded-full">
                {history.subject}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                Xem lại chi tiết lượt thi
              </h1>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500 text-xs font-semibold">
                <span className="flex items-center gap-1">
                  <FaUser className="text-[10px]" /> {history.username}
                </span>
                <span className="flex items-center gap-1">
                  <FaCalendarAlt className="text-[10px]" /> {new Date(history.date).toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'})}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3 text-center shrink-0">
              <span className="text-[10px] text-blue-700 font-black uppercase tracking-wider block">
                Điểm số
              </span>
              <span className="text-3xl font-black text-blue-700 tabular-nums">{history.score}</span>
              <span className="text-[11px] text-slate-600 block font-bold tabular-nums">
                {scorePercentage}% đúng
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="bg-emerald-50/70 border border-emerald-100 p-3 rounded-xl flex items-center gap-2.5">
              <FaCheckCircle className="text-emerald-600 text-lg shrink-0" />
              <div>
                <span className="text-emerald-700 font-bold block">Đúng</span>
                <span className="text-base font-black text-emerald-800 tabular-nums">
                  {history.correctAnswers}/{history.totalQuestions}
                </span>
              </div>
            </div>
            <div className="bg-rose-50/70 border border-rose-100 p-3 rounded-xl flex items-center gap-2.5">
              <FaTimesCircle className="text-rose-600 text-lg shrink-0" />
              <div>
                <span className="text-rose-700 font-bold block">Sai</span>
                <span className="text-base font-black text-rose-800 tabular-nums">
                  {history.wrongAnswers}/{history.totalQuestions}
                </span>
              </div>
            </div>
            <div className="bg-amber-50/70 border border-amber-100 p-3 rounded-xl flex items-center gap-2.5">
              <FaExclamationCircle className="text-amber-600 text-lg shrink-0" />
              <div>
                <span className="text-amber-700 font-bold block">Bỏ qua</span>
                <span className="text-base font-black text-amber-800 tabular-nums">
                  {history.unattemptedQuestions}
                </span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center gap-2.5">
              <FaClock className="text-indigo-600 text-lg shrink-0" />
              <div>
                <span className="text-slate-600 font-bold block">Thời gian</span>
                <span className="text-sm font-black text-slate-800 tabular-nums">
                  {history.timeSpent}s ({history.averageTime}s/c)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Thanh Lọc & Mini Question Jump Map dính trên đỉnh chống Scroll Hell */}
        {enrichedQuestions.length > 0 && (
          <div className="sticky top-2 z-30 bg-white/95 backdrop-blur border border-slate-200 rounded-2xl p-3 shadow-sm mb-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all', label: `Tất cả (${counts.all})`, active: 'bg-slate-900 text-white' },
                  { key: 'wrong', label: `Câu sai (${counts.wrong})`, active: 'bg-rose-600 text-white' },
                  { key: 'skipped', label: `Bỏ qua (${counts.skipped})`, active: 'bg-amber-500 text-white' },
                  { key: 'correct', label: `Câu đúng (${counts.correct})`, active: 'bg-emerald-600 text-white' },
                  { key: 'unknown', label: `Chưa xác định (${counts.unknown})`, active: 'bg-indigo-600 text-white' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterMode(tab.key)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold transition tabular-nums ${
                      filterMode === tab.key
                        ? tab.active
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleToggleAllHints}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700"
              >
                <FaLightbulb className="text-amber-500" />
                {allHintsOpen ? 'Ẩn tất cả giải thích' : 'Mở tất cả giải thích'}
              </button>
            </div>

            <div className="flex gap-1 overflow-x-auto pb-0.5">
              {enrichedQuestions.map((item) => {
                const cls =
                  item.status === 'correct'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                    : item.status === 'wrong'
                    ? 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200';
                return (
                  <button
                    key={item.idx}
                    type="button"
                    onClick={() => jumpToQuestion(item.idx)}
                    className={`h-7 min-w-7 px-1.5 rounded-md border text-[11px] font-black tabular-nums shrink-0 transition ${cls}`}
                    title={`Nhảy tới câu ${item.idx + 1}`}
                  >
                    {item.idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Danh sách câu hỏi chi tiết */}
        <div className="space-y-4">
          {visibleItems.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">
              Không có câu hỏi nào thuộc nhóm lọc này.
            </div>
          ) : (
            visibleItems.map(({ q, idx, status, rightChoiceIndex, userChoiceIndex }) => {
              const parsed = parseHint(q.hint_text, q);
              const isCorrect = status === 'correct';
              const isSkipped = status === 'skipped';
              const isUnknown = status === 'unknown';
              // Hint hiện hành hoặc baseline chỉ là tham chiếu, không gán giải thích mới cho lượt thi cũ.
              const displayPolicy=historyDisplayPolicy(q);
              const hasAnyExplanation = displayPolicy.showExplanation && parsed.options.some((o) => o.hint && o.hint.trim());
              const qKey = q.id || idx;
              const isExpanded = Boolean(expandedHints[qKey]);

              return (
                <article
                  id={`history-q-${idx}`}
                  key={qKey}
                  className={`scroll-mt-28 bg-white border rounded-2xl p-4 sm:p-5 shadow-sm transition ${
                    isUnknown
                      ? 'border-indigo-200'
                      : isSkipped
                      ? 'border-amber-200'
                      : isCorrect
                      ? 'border-emerald-200'
                      : 'border-rose-200'
                  }`}
                >
                  <div className="flex justify-between items-center gap-3 mb-3 border-b border-slate-100 pb-2.5">
                    <span className="text-sm font-black text-blue-700 uppercase">Câu hỏi {idx + 1}</span>
                    {isUnknown ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                        Chưa xác định đúng/sai
                      </span>
                    ) : isSkipped ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                        Bỏ qua
                      </span>
                    ) : isCorrect ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold inline-flex items-center gap-1">
                        <FaCheckCircle className="text-[11px]" /> Trả lời đúng
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-bold inline-flex items-center gap-1">
                        <FaTimesCircle className="text-[11px]" /> Trả lời sai
                      </span>
                    )}
                  </div>

                  {displayPolicy.notice && (
                    <p className="mb-2 text-xs text-indigo-700 font-medium">{displayPolicy.notice}</p>
                  )}
                  {userChoiceIndex < 0 && q.user_selected_text && (
                    <div className="mb-3 rounded-lg border border-indigo-200 bg-indigo-50 p-2 text-sm text-indigo-900">
                      <span className="block font-bold text-xs">Phương án đã lưu nguyên văn:</span>
                      <RichContent as="div" content={q.user_selected_text} />
                    </div>
                  )}
                  <RichContent
                    as="div"
                    content={q.has_historical_content ? parsed.question_highlight : q.question}
                    className="font-normal text-slate-900 mb-4 leading-relaxed text-[15px] sm:text-base"
                  />
                  <QuestionImageGallery images={q.images} placement="question" dark={false} />
                  {q.has_historical_content && <QuestionImageGallery images={q.images} placement="hint" dark={false} />}

                  <div className="space-y-2 mb-3">
                    {parsed.options.map((opt, oIdx) => {
                      const isUserChoice = userChoiceIndex === oIdx;
                      const isRightChoice = rightChoiceIndex === oIdx;
                      const isReferenceKey = displayPolicy.referenceKeyIndex === oIdx;

                      let optCls = 'bg-slate-50 border-slate-200 text-slate-700';
                      let badgeCls = 'bg-white border border-slate-300 text-slate-600';
                      let checkIcon = null;

                      if (isRightChoice) {
                        optCls = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                        badgeCls = 'bg-emerald-600 text-white';
                        checkIcon = <FaCheckCircle className="text-emerald-600 shrink-0 text-sm" />;
                      } else if (isUserChoice && (!q.has_historical_content || isUnknown)) {
                        optCls = 'bg-indigo-50 border-indigo-400 text-indigo-950';
                        badgeCls = 'bg-indigo-600 text-white';
                      } else if (isUserChoice && !isCorrect) {
                        optCls = 'bg-rose-50 border-rose-400 text-rose-950';
                        badgeCls = 'bg-rose-600 text-white';
                        checkIcon = <FaTimesCircle className="text-rose-600 shrink-0 text-sm" />;
                      }

                      return (
                        <div
                          key={oIdx}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border text-sm ${optCls}`}
                        >
                          <span className={`h-6 w-6 rounded-md font-black font-mono text-xs flex items-center justify-center shrink-0 ${badgeCls}`}>
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <RichContent as="div" content={q.has_historical_content ? opt.text : q.options[oIdx]} className="flex-1 font-normal" />
                          {isReferenceKey && <span className="text-[11px] text-emerald-800 font-bold shrink-0">Đáp án tham chiếu</span>}
                          {checkIcon}
                        </div>
                      );
                    })}
                  </div>

                  {hasAnyExplanation && (
                    <div className="pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => toggleHint(qKey)}
                        className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-800 text-xs font-bold py-1 transition"
                      >
                        <FaLightbulb className="text-amber-500" />
                        <span>{(isExpanded ? 'Ẩn ' : 'Xem ') + displayPolicy.explanationLabel}</span>
                        {isExpanded ? <FaChevronUp className="text-[10px]" /> : <FaChevronDown className="text-[10px]" />}
                      </button>

                      {isExpanded && (
                        <div className="mt-2 bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm leading-relaxed space-y-2.5">
                          {parsed.options.map((opt, oIdx) => {
                            if (!opt.hint) return null;
                            return (
                              <div key={oIdx} className="border-l-2 border-blue-500 pl-3">
                                <span className="text-xs text-blue-700 font-bold font-mono">
                                  Phương án {String.fromCharCode(65 + oIdx)}:
                                </span>
                                <RichContent
                                  as="div"
                                  content={opt.hint}
                                  className="text-slate-700 mt-0.5 text-xs sm:text-sm whitespace-pre-line"
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
