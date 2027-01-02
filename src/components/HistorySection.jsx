'use client';

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLoading } from "@/context/LoadingContext";
import { usePoints } from "@/context/PointsContext";
import {
  FaHistory,
  FaCalendarAlt,
  FaUser,
  FaBookOpen,
  FaTrophy,
  FaFilter,
  FaTrash,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

const getRatingMeta = (itemPercentage) => {
  if (itemPercentage >= 90) {
    return { label: "Xuất sắc", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  }
  if (itemPercentage >= 70) {
    return { label: "Khá", color: "bg-blue-50 text-blue-700 border-blue-200" };
  }
  if (itemPercentage >= 50) {
    return { label: "Trung bình", color: "bg-indigo-50 text-indigo-700 border-indigo-200" };
  }
  return { label: "Cần cố gắng", color: "bg-amber-50 text-amber-700 border-amber-200" };
};

const HistorySection = ({ currentUser, subjectFilter = null, onHistoryDeleted = null }) => {
  const { withLoading } = useLoading();
  const { refreshPoints } = usePoints();
  const [displayHistory, setDisplayHistory] = useState([]);
  const [uniqueUsers, setUniqueUsers] = useState([]);
  const [userFilter, setUserFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Đặt lại bộ lọc thành viên và trang khi đổi tài khoản hoặc quyền
  useEffect(() => {
    setUserFilter("all");
    setPage(1);
    if (!currentUser?.isAdmin) {
      setUniqueUsers([]);
    }
  }, [currentUser?.username, currentUser?.isAdmin]);

  // Tải lịch sử đã lọc & phân trang trực tiếp từ Server API để giảm payload
  const fetchHistory = useCallback(async () => {
    if (!currentUser?.username) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        paginated: "1",
        page: String(page),
        limit: String(pageSize),
        viewer: currentUser.username,
        role: currentUser.isAdmin ? "Admin" : "User",
      });
      if (subjectFilter) params.set("subject", subjectFilter);
      if (currentUser.isAdmin && userFilter !== "all") {
        params.set("username", userFilter);
      }

      const res = await fetch(`/api/history?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setDisplayHistory(data);
          setTotal(data.length);
          setTotalPages(1);
        } else {
          setDisplayHistory(Array.isArray(data.items) ? data.items : []);
          setTotal(Number(data.total || 0));
          setTotalPages(Math.max(1, Number(data.totalPages || 1)));
          if (Array.isArray(data.users)) setUniqueUsers(data.users);
        }
      } else {
        if (res.status === 401 || res.status === 403) {
          setDisplayHistory([]);
          setTotal(0);
          setTotalPages(1);
          setUniqueUsers([]);
        }
        console.error("[Turso Database Error]: Lỗi tải lịch sử từ API");
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi kết nối mạng khi tải lịch sử:", err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.username, currentUser?.isAdmin, subjectFilter, userFilter, page, pageSize]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Kiểm tra quyền xóa từng bản ghi trên UI (Admin hoặc chính chủ sở hữu bản ghi)
  const canDeleteRecord = useCallback(
    (record) => {
      if (!currentUser?.username || !record?.id) return false;
      if (currentUser?.isAdmin) return true;
      return (
        String(record.username || "").trim().toLowerCase() ===
        String(currentUser.username || "").trim().toLowerCase()
      );
    },
    [currentUser?.username, currentUser?.isAdmin]
  );

  // Xóa một bản ghi lịch sử làm bài cụ thể kèm nhật ký câu hỏi liên quan và tính lại thống kê
  const deleteSingleRecord = async (record) => {
    if (!canDeleteRecord(record)) return;
    const dateLabel = record.date
      ? new Date(record.date).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";
    const confirmed = window.confirm(
      `Xóa lượt làm bài "${record.subject}" (${record.correctAnswers}/${record.totalQuestions} câu${dateLabel ? ` - ${dateLabel}` : ""})?\n\nHệ thống sẽ xóa đồng thời nhật ký câu hỏi của lượt này và tự động tính lại thống kê học tập liên quan.`
    );
    if (!confirmed) return;

    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const params = new URLSearchParams({
            id: String(record.id),
            actor: currentUser.username,
          });
          const res = await fetch(`/api/history?${params.toString()}`, { method: "DELETE" });
          if (res.ok) {
            await fetchHistory();
            refreshPoints();
            if (typeof onHistoryDeleted === "function") {
              onHistoryDeleted(record.id);
            }
          } else {
            const err = await res.json().catch(() => ({}));
            errorMessage = err.error || "Không thể xóa lượt làm bài này.";
          }
        },
        {
          message: "Đang xóa lượt làm bài...",
          description: "Đang xóa lịch sử, nhật ký câu hỏi và tính lại thống kê",
        }
      );
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi xóa bản ghi lịch sử:", err);
      errorMessage = "Lỗi kết nối mạng khi xóa lượt làm bài.";
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  };

  // Gửi yêu cầu DELETE kèm thông tin xác thực Admin tới máy chủ
  const clearHistory = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử không?")) return;
    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const params = new URLSearchParams({
            role: "Admin",
            actor: currentUser.username,
          });
          const res = await fetch(`/api/history?${params.toString()}`, { method: "DELETE" });
          if (res.ok) {
            setPage(1);
            await fetchHistory();
            refreshPoints();
          } else {
            const err = await res.json().catch(() => ({}));
            errorMessage = err.error || "Gặp lỗi từ máy chủ khi cố gắng xóa sạch lịch sử thi.";
          }
        },
        {
          message: "Đang xóa lịch sử ôn tập...",
          description: "Đang dọn dẹp dữ liệu trên máy chủ",
        }
      );
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi xóa lịch sử:", err);
      errorMessage = "Lỗi kết nối mạng khi xóa lịch sử ôn tập.";
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  };

  return (
    <div className="w-full bg-white border border-slate-200 shadow-sm rounded-2xl p-4 sm:p-6 mt-4 sm:mt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <FaHistory className="text-indigo-600 text-xl" />
          <h3 className="text-lg sm:text-xl font-black text-slate-800">
            Lịch sử ôn tập {currentUser.isAdmin ? "(Tất cả thành viên)" : "(Cá nhân)"}
          </h3>
          <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs px-2.5 py-1 rounded-full font-bold tabular-nums">
            {total} lượt thi
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser.isAdmin && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl min-h-10 px-3">
              <FaFilter className="text-slate-400 text-xs" />
              <select
                value={userFilter}
                onChange={(e) => {
                  setUserFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Lọc theo thành viên"
                className="bg-transparent text-xs sm:text-sm font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="all">Tất cả thành viên</option>
                {uniqueUsers.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          )}

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Số dòng mỗi trang"
            className="min-h-10 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer"
          >
            <option value={8}>8 / trang</option>
            <option value={20}>20 / trang</option>
            <option value={50}>50 / trang</option>
          </select>

          {currentUser.isAdmin && (
            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1.5 min-h-10 px-3.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs sm:text-sm font-bold transition border border-rose-200"
            >
              <FaTrash className="text-xs" /> Xóa sạch
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-center font-medium">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-3 mx-auto" />
          <p className="text-sm">Đang tải lịch sử ôn tập...</p>
        </div>
      ) : displayHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-center font-medium">
          <FaTrophy className="text-4xl text-slate-200 mb-2" />
          <p className="text-sm">Chưa có lịch sử ôn tập nào khớp bộ lọc.</p>
        </div>
      ) : (
        <>
          {/* Bảng dành cho Tablet / Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] font-black uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3 px-4">Học viên</th>
                  <th className="py-3 px-4">Chủ đề</th>
                  <th className="py-3 px-4">Thời gian</th>
                  <th className="py-3 px-4">Kết quả</th>
                  <th className="py-3 px-4">Tỷ lệ</th>
                  <th className="py-3 px-4">Điểm</th>
                  <th className="py-3 px-4 text-center">Đánh giá</th>
                  <th className="py-3 px-4 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayHistory.map((record) => {
                  const pct =
                    record.totalQuestions > 0
                      ? Math.round((record.correctAnswers / record.totalQuestions) * 100)
                      : 0;
                  const rating = getRatingMeta(pct);
                  return (
                    <tr key={record.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                            <FaUser className="text-[11px]" />
                          </span>
                          <span className="text-sm font-bold text-slate-700">{record.username}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600">
                          <FaBookOpen className="text-slate-400 text-xs shrink-0" />
                          <span>{record.subject}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div className="font-bold text-slate-700 flex items-center gap-1.5">
                          <FaCalendarAlt className="text-slate-400 text-[10px]" />
                          {new Date(record.date).toLocaleDateString("vi-VN", {timeZone:"Asia/Ho_Chi_Minh"})}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {new Date(record.date).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm tabular-nums">
                        <span className="text-emerald-700 font-black">{record.correctAnswers}</span>
                        <span className="text-slate-300 mx-1">/</span>
                        <span className="text-slate-600 font-bold">{record.totalQuestions}</span>
                      </td>
                      <td className="py-3 px-4 text-sm font-black text-slate-700 tabular-nums">
                        {pct}%
                      </td>
                      <td className="py-3 px-4 text-sm font-black text-indigo-600 tabular-nums">
                        {record.score}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${rating.color}`}>
                          {rating.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          {record.has_details || record.list_questions ? (
                            <Link
                              href={`/quiz/history/${record.id}`}
                              className="inline-flex min-h-9 items-center px-3 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-lg text-xs font-bold transition"
                            >
                              Chi tiết
                            </Link>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">Không hỗ trợ</span>
                          )}
                          {canDeleteRecord(record) && (
                            <button
                              type="button"
                              onClick={() => deleteSingleRecord(record)}
                              title="Xóa lượt làm bài này"
                              aria-label={`Xóa lượt làm bài ${record.subject}`}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition"
                            >
                              <FaTrash className="text-xs" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Thẻ gọn dành cho Mobile — loại bỏ cuộn ngang */}
          <div className="md:hidden space-y-2.5">
            {displayHistory.map((record) => {
              const pct =
                record.totalQuestions > 0
                  ? Math.round((record.correctAnswers / record.totalQuestions) * 100)
                  : 0;
              const rating = getRatingMeta(pct);
              return (
                <div key={record.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-black text-slate-800 truncate">{record.subject}</p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {record.username} · {new Date(record.date).toLocaleDateString("vi-VN", {timeZone:"Asia/Ho_Chi_Minh"})}{" "}
                        {new Date(record.date).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${rating.color}`}>
                      {rating.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                    <div className="text-xs font-bold text-slate-700 tabular-nums">
                      <span className="text-emerald-700 font-black">{record.correctAnswers}</span>/{record.totalQuestions} câu ({pct}%) ·{" "}
                      <span className="text-indigo-700 font-black">{record.score}đ</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {record.has_details || record.list_questions ? (
                        <Link
                          href={`/quiz/history/${record.id}`}
                          className="inline-flex min-h-9 items-center px-3 bg-indigo-600 text-white rounded-lg text-xs font-bold"
                        >
                          Chi tiết
                        </Link>
                      ) : null}
                      {canDeleteRecord(record) && (
                        <button
                          type="button"
                          onClick={() => deleteSingleRecord(record)}
                          title="Xóa lượt làm bài này"
                          aria-label={`Xóa lượt làm bài ${record.subject}`}
                          className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                        >
                          <FaTrash className="text-xs" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Thanh phân trang */}
          {totalPages > 1 && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
              <span className="tabular-nums">
                Trang {page} / {totalPages} (Tổng {total} lượt)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex min-h-9 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                >
                  <FaChevronLeft className="text-[10px]" /> Trước
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex min-h-9 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                >
                  Sau <FaChevronRight className="text-[10px]" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HistorySection;
