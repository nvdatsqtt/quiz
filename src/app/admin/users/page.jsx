'use client';

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Trang quản lý thành viên (Full CRUD) dành cho Admin tại /admin/users.
 * Hỗ trợ tìm kiếm, lọc theo vai trò/trạng thái, phân trang, tạo mới, sửa thông tin, đặt lại mật khẩu, khóa/mở khóa và xóa cứng.
 */

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLoading } from '@/context/LoadingContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminNavTabs from '@/components/AdminNavTabs';
import {
  FaArrowLeft,
  FaCheck,
  FaCheckCircle,
  FaExclamationTriangle,
  FaEye,
  FaEyeSlash,
  FaHistory,
  FaLock,
  FaPen,
  FaRedo,
  FaSearch,
  FaShieldAlt,
  FaTimes,
  FaTimesCircle,
  FaTrash,
  FaUser
} from 'react-icons/fa';

/**
 * Định dạng chuỗi thời gian ISO sang định dạng ngày giờ Việt Nam dễ đọc.
 * @param {string|null} iso - Chuỗi thời gian ISO.
 * @returns {string} Chuỗi ngày giờ đã định dạng hoặc dấu gạch ngang nếu trống.
 */
function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function AdminUsersManagement() {
  const { user, loading: authLoading } = useAuth();
  const { withLoading } = useLoading();
  const router = useRouter();

  // Dữ liệu danh sách và thống kê thành viên
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({
    totalUsers: 0,
    adminCount: 0,
    activeCount: 0,
    lockedCount: 0,
    activeAdminCount: 0
  });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Bộ lọc và phân trang
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Thông báo trạng thái thao tác
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  // Trạng thái Modal Thêm / Sửa thành viên
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    password: '',
    role: 'User',
    is_active: 1
  });

  // Trạng thái Modal Xác nhận xóa thành viên
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  // Chặn truy cập nếu chưa đăng nhập hoặc không phải Admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  /**
   * Tải danh sách thành viên từ API dựa trên bộ lọc và trang hiện tại.
   */
  const fetchUsers = useCallback(async () => {
    if (!user?.isAdmin || !user?.username) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        actor: user.username,
        role: 'Admin',
        page: String(page),
        limit: String(limit),
        search: searchQuery,
        roleFilter,
        statusFilter
      });
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: 'no-store'
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Không thể tải danh sách thành viên.' });
        return;
      }
      setUsers(data.users || []);
      setTotal(Number(data.total || 0));
      setSummary(
        data.summary || {
          totalUsers: 0,
          adminCount: 0,
          activeCount: 0,
          lockedCount: 0,
          activeAdminCount: 0
        }
      );
    } catch (error) {
      console.error('Lỗi khi tải danh sách thành viên:', error);
      setFeedback({ type: 'error', text: 'Lỗi kết nối máy chủ khi tải danh sách thành viên.' });
    } finally {
      setLoading(false);
    }
  }, [user, page, limit, searchQuery, roleFilter, statusFilter]);

  useEffect(() => {
    if (user?.isAdmin) {
      fetchUsers();
    }
  }, [user, fetchUsers]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setRoleFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const openAddModal = () => {
    setFormMode('add');
    setFormData({
      username: '',
      full_name: '',
      password: '',
      role: 'User',
      is_active: 1
    });
    setFormError('');
    setShowPassword(false);
    setIsFormOpen(true);
  };

  const openEditModal = (member) => {
    setFormMode('edit');
    setFormData({
      username: member.username,
      full_name: member.full_name || '',
      password: '',
      role: member.role,
      is_active: Number(member.is_active) === 0 ? 0 : 1
    });
    setFormError('');
    setShowPassword(false);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSubmitting(true);

    try {
      await withLoading(
        async () => {
          if (formMode === 'add') {
            const res = await fetch('/api/admin/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                actor: user.username,
                role: 'Admin',
                data: formData
              })
            });
            const data = await res.json();
            if (!res.ok) {
              setFormError(data.error || 'Không thể tạo thành viên.');
              return;
            }
            setIsFormOpen(false);
            setFeedback({ type: 'success', text: `Đã tạo thành viên "${data.user.username}" thành công.` });
            await fetchUsers();
          } else {
            const payload = {
              full_name: formData.full_name,
              role: formData.role,
              is_active: formData.is_active
            };
            if (formData.password.trim() !== '') {
              payload.password = formData.password;
            }

            const res = await fetch(`/api/admin/users/${encodeURIComponent(formData.username)}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                actor: user.username,
                role: 'Admin',
                data: payload
              })
            });
            const data = await res.json();
            if (!res.ok) {
              setFormError(data.error || 'Không thể cập nhật thành viên.');
              return;
            }
            setIsFormOpen(false);
            setFeedback({ type: 'success', text: `Đã cập nhật thông tin cho "${formData.username}".` });
            await fetchUsers();
          }
        },
        {
          message: formMode === 'add' ? 'Đang tạo thành viên mới...' : 'Đang lưu thông tin thành viên...',
          description: 'Đang cập nhật dữ liệu tài khoản trên máy chủ',
        }
      );
    } catch (error) {
      console.error('Lỗi khi lưu thành viên:', error);
      setFormError('Lỗi kết nối máy chủ.');
    } finally {
      setFormSubmitting(false);
    }
  };

  /**
   * Đảo nhanh trạng thái hoạt động (Khóa / Mở khóa) của một thành viên.
   */
  const handleToggleActive = async (member) => {
    const nextIsActive = Number(member.is_active) === 1 ? 0 : 1;
    setFeedback(null);
    try {
      await withLoading(
        async () => {
          const res = await fetch(`/api/admin/users/${encodeURIComponent(member.username)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              actor: user.username,
              role: 'Admin',
              data: { is_active: nextIsActive }
            })
          });
          const data = await res.json();
          if (!res.ok) {
            setFeedback({ type: 'error', text: data.error || 'Không thể thay đổi trạng thái tài khoản.' });
            return;
          }
          setFeedback({
            type: 'success',
            text: nextIsActive === 1
              ? `Đã mở khóa tài khoản "${member.username}".`
              : `Đã khóa tài khoản "${member.username}".`
          });
          await fetchUsers();
        },
        {
          message: nextIsActive === 1 ? 'Đang mở khóa tài khoản...' : 'Đang khóa tài khoản...',
          description: `Đang cập nhật trạng thái cho "${member.username}"`,
        }
      );
    } catch (error) {
      console.error('Lỗi khi đổi trạng thái thành viên:', error);
      setFeedback({ type: 'error', text: 'Lỗi kết nối máy chủ.' });
    }
  };

  /**
   * Xóa cứng thành viên và toàn bộ lịch sử làm bài liên quan.
   */
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    setFeedback(null);
    try {
      await withLoading(
        async () => {
          const params = new URLSearchParams({
            actor: user.username,
            role: 'Admin'
          });
          const res = await fetch(
            `/api/admin/users/${encodeURIComponent(deleteTarget.username)}?${params.toString()}`,
            { method: 'DELETE' }
          );
          const data = await res.json();
          if (!res.ok) {
            setFeedback({ type: 'error', text: data.error || 'Không thể xóa thành viên.' });
            setDeleteTarget(null);
            return;
          }
          setFeedback({
            type: 'success',
            text: `Đã xóa vĩnh viễn thành viên "${data.deletedUsername}" cùng ${data.deletedHistoryCount} lượt lịch sử thi.`
          });
          setDeleteTarget(null);
          await fetchUsers();
        },
        {
          message: 'Đang xóa thành viên...',
          description: 'Đang xóa tài khoản và lịch sử liên quan',
        }
      );
    } catch (error) {
      console.error('Lỗi khi xóa thành viên:', error);
      setFeedback({ type: 'error', text: 'Lỗi kết nối máy chủ khi xóa thành viên.' });
    } finally {
      setDeleteSubmitting(false);
    }
  };

  if (authLoading || (!user?.isAdmin)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500 font-bold">
        Đang kiểm tra quyền quản trị...
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      <AdminNavTabs theme="light" />
      {/* Đầu trang & Điều hướng */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600 transition">
              <FaArrowLeft /> Trang chủ
            </Link>
            <span>/</span>
            <span className="text-blue-600">Quản lý thành viên</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 flex items-center gap-2.5">
            <FaUser className="text-blue-600" /> Quản lý Thành viên
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Tạo mới, phân quyền Admin/User, đặt lại mật khẩu, khóa đăng nhập và xóa thành viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchUsers}
            className="min-h-11 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition"
          >
            <FaRedo className={loading ? 'animate-spin' : ''} /> Làm mới
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="min-h-11 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition"
          >
            + Thêm thành viên
          </button>
        </div>
      </div>

      {/* 4 Thẻ thống kê nhanh */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase">Tổng thành viên</p>
          <p className="text-2xl font-black text-slate-800 mt-1">{summary.totalUsers}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm">
          <p className="text-xs font-bold text-blue-600 uppercase">Quản trị viên (Admin)</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{summary.adminCount}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase">Đang hoạt động</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{summary.activeCount}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-sm">
          <p className="text-xs font-bold text-rose-600 uppercase">Đã khóa</p>
          <p className="text-2xl font-black text-rose-700 mt-1">{summary.lockedCount}</p>
        </div>
      </div>

      {/* Banner thông báo */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border font-bold text-sm flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-70 hover:opacity-100 p-1"
            aria-label="Đóng thông báo"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Thanh tìm kiếm và lọc */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3"
      >
        <div className="relative flex-1">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên đăng nhập hoặc họ tên..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tất cả vai trò</option>
          <option value="Admin">Quản trị viên (Admin)</option>
          <option value="User">Học viên (User)</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="locked">Đã khóa</option>
        </select>

        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-bold transition"
          >
            Tìm kiếm
          </button>
          {(searchQuery || roleFilter || statusFilter) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition"
            >
              Xóa lọc
            </button>
          )}
        </div>
      </form>

      {/* Danh sách thành viên */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-500 font-bold">
            Đang tải danh sách thành viên...
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-slate-500 font-semibold">
            Không tìm thấy thành viên nào phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <>
            {/* Bảng hiển thị trên màn hình lớn */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-extrabold uppercase text-slate-500">
                    <th className="py-3.5 px-4">Tên đăng nhập</th>
                    <th className="py-3.5 px-4">Họ và tên</th>
                    <th className="py-3.5 px-4">Vai trò</th>
                    <th className="py-3.5 px-4">Trạng thái</th>
                    <th className="py-3.5 px-4">Lịch sử thi</th>
                    <th className="py-3.5 px-4">Ngày tạo</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.map((member) => {
                    const isSelf = member.username === user.username;
                    const isLastActiveAdmin =
                      member.role === 'Admin' &&
                      Number(member.is_active) === 1 &&
                      summary.activeAdminCount <= 1;
                    const lockDisabled = isSelf || isLastActiveAdmin;

                    return (
                      <tr key={member.username} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-800">
                          <div className="flex items-center gap-2">
                            <span>{member.username}</span>
                            {isSelf && (
                              <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-blue-100 text-blue-700 rounded-full">
                                Bạn
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {member.full_name || <span className="text-slate-400 italic">Chưa cập nhật</span>}
                        </td>
                        <td className="py-3.5 px-4">
                          {member.role === 'Admin' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                              <FaShieldAlt /> Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                              <FaUser /> User
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {Number(member.is_active) === 1 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                              <FaCheckCircle /> Hoạt động
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                              <FaTimesCircle /> Đã khóa
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          <div className="font-bold text-slate-800 inline-flex items-center gap-1">
                            <FaHistory className="text-slate-400" /> {member.attempt_count} lượt
                          </div>
                          <div className="text-slate-400 mt-0.5">
                            Gần nhất: {formatDateTime(member.last_attempt_at)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {formatDateTime(member.created_at)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(member)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition"
                              title="Chỉnh sửa & đổi mật khẩu"
                            >
                              <FaPen /> Sửa
                            </button>
                            <button
                              type="button"
                              disabled={lockDisabled}
                              onClick={() => handleToggleActive(member)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition ${
                                lockDisabled
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  : Number(member.is_active) === 1
                                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                              }`}
                              title={
                                isSelf
                                  ? 'Không thể tự khóa chính mình'
                                  : isLastActiveAdmin
                                    ? 'Không thể khóa Admin hoạt động cuối cùng'
                                    : Number(member.is_active) === 1
                                      ? 'Khóa tài khoản'
                                      : 'Mở khóa tài khoản'
                              }
                            >
                              <FaLock /> {Number(member.is_active) === 1 ? 'Khóa' : 'Mở khóa'}
                            </button>
                            <button
                              type="button"
                              disabled={lockDisabled}
                              onClick={() => setDeleteTarget(member)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition ${
                                lockDisabled
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                              }`}
                              title={
                                isSelf
                                  ? 'Không thể tự xóa chính mình'
                                  : isLastActiveAdmin
                                    ? 'Không thể xóa Admin hoạt động cuối cùng'
                                    : 'Xóa vĩnh viễn thành viên'
                              }
                            >
                              <FaTrash /> Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Thẻ card hiển thị trên màn hình di động */}
            <div className="md:hidden divide-y divide-slate-100">
              {users.map((member) => {
                const isSelf = member.username === user.username;
                const isLastActiveAdmin =
                  member.role === 'Admin' &&
                  Number(member.is_active) === 1 &&
                  summary.activeAdminCount <= 1;
                const lockDisabled = isSelf || isLastActiveAdmin;

                return (
                  <div key={member.username} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 font-black text-slate-800">
                          <span>{member.username}</span>
                          {isSelf && (
                            <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-blue-100 text-blue-700 rounded-full">
                              Bạn
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {member.full_name || 'Chưa cập nhật họ tên'}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            member.role === 'Admin'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {member.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            Number(member.is_active) === 1
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {Number(member.is_active) === 1 ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                      <span>Lượt thi: <strong>{member.attempt_count}</strong></span>
                      <span>Tạo lúc: {formatDateTime(member.created_at)}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        className="flex-1 min-h-10 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1"
                      >
                        <FaPen /> Sửa
                      </button>
                      <button
                        type="button"
                        disabled={lockDisabled}
                        onClick={() => handleToggleActive(member)}
                        className={`flex-1 min-h-10 px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 ${
                          lockDisabled
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : Number(member.is_active) === 1
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <FaLock /> {Number(member.is_active) === 1 ? 'Khóa' : 'Mở khóa'}
                      </button>
                      <button
                        type="button"
                        disabled={lockDisabled}
                        onClick={() => setDeleteTarget(member)}
                        className={`flex-1 min-h-10 px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 ${
                          lockDisabled
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        <FaTrash /> Xóa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Thanh phân trang */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <span>Hiển thị</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-200 rounded-lg"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>/ tổng số {total} thành viên</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg disabled:opacity-40"
            >
              Trước
            </button>
            <span>
              Trang {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* Modal Thêm / Sửa thành viên */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-800">
                {formMode === 'add' ? 'Thêm thành viên mới' : `Chỉnh sửa: ${formData.username}`}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                aria-label="Đóng hộp thoại"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Tên đăng nhập *
                </label>
                <input
                  type="text"
                  value={formData.username}
                  disabled={formMode === 'edit'}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="Ví dụ: nguyenvana"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium disabled:opacity-60 outline-none focus:ring-2 focus:ring-blue-500"
                />
                {formMode === 'add' && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    3–32 ký tự, chỉ gồm chữ cái, số, dấu chấm (.), gạch dưới (_), gạch ngang (-).
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Họ và tên
                </label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Nhập họ tên hiển thị (tùy chọn)..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  {formMode === 'add' ? 'Mật khẩu *' : 'Mật khẩu mới (để trống nếu giữ nguyên)'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    required={formMode === 'add'}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={formMode === 'add' ? 'Tối thiểu 6 ký tự...' : 'Nhập mật khẩu mới...'}
                    className="w-full pl-3.5 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Vai trò
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    disabled={formMode === 'edit' && formData.username === user.username}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold disabled:opacity-60 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="User">User (Học viên)</option>
                    <option value="Admin">Admin (Quản trị)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Trạng thái
                  </label>
                  <select
                    value={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: Number(e.target.value) })}
                    disabled={formMode === 'edit' && formData.username === user.username}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold disabled:opacity-60 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={1}>Hoạt động</option>
                    <option value={0}>Khóa đăng nhập</option>
                  </select>
                </div>
              </div>

              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                  <FaExclamationTriangle className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition"
                >
                  <FaCheck /> {formSubmitting ? 'Đang lưu...' : formMode === 'add' ? 'Tạo thành viên' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xác nhận xóa thành viên */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-rose-200 overflow-hidden">
            <div className="px-6 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2 text-rose-800">
              <FaExclamationTriangle className="text-lg" />
              <h2 className="text-lg font-black">Xác nhận xóa thành viên</h2>
            </div>
            <div className="p-6 space-y-3 text-sm text-slate-700">
              <p>
                Bạn có chắc chắn muốn xóa vĩnh viễn thành viên{' '}
                <strong className="text-slate-900">{deleteTarget.username}</strong>?
              </p>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 font-semibold">
                Cảnh báo: Thao tác này không thể hoàn tác và sẽ xóa sạch toàn bộ{' '}
                <strong>{deleteTarget.attempt_count} lượt lịch sử thi</strong> của tài khoản này trong cơ sở dữ liệu.
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={deleteSubmitting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  disabled={deleteSubmitting}
                  onClick={handleConfirmDelete}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white rounded-xl font-bold inline-flex items-center gap-1.5 transition"
                >
                  <FaTrash /> {deleteSubmitting ? 'Đang xóa...' : 'Xác nhận xóa'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
