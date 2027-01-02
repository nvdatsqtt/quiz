"use client";

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Thành phần Header hiển thị thanh điều hướng đầu trang, thông tin người dùng và số điểm tích lũy.
 * Menu Admin Panel hỗ trợ đầy đủ thao tác click/touch, đóng khi nhấn Esc hoặc bấm ra ngoài.
 */

import { useEffect, useRef, useState } from "react";
import {
  FaBolt,
  FaBookOpen,
  FaChartBar,
  FaChevronDown,
  FaCoins,
  FaLightbulb,
  FaShieldAlt,
  FaSignOutAlt,
  FaUser,
} from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { usePoints } from "@/context/PointsContext";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const { points } = usePoints();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Tự đóng menu khi chuyển route
  useEffect(() => {
    setAdminMenuOpen(false);
  }, [pathname]);

  // Đóng menu Admin khi bấm ra ngoài hoặc nhấn phím Escape
  useEffect(() => {
    if (!adminMenuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setAdminMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setAdminMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [adminMenuOpen]);

  const isAdminRoute = pathname?.startsWith("/admin");
  const avatarInitial = user?.username ? user.username.trim().charAt(0).toUpperCase() : "U";

  return (
    <header
      data-site-header="true"
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-3 px-3 sm:px-6">
        {/* Logo / Link quay về Trang chủ */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-base sm:text-lg font-extrabold tracking-tight text-slate-900 hover:text-blue-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
        >
          <div className="relative h-5 w-7 sm:h-6 sm:w-8 overflow-hidden rounded border border-slate-200/90 shadow-sm shrink-0">
            <Image
              src="/images/vietnam-flag.svg"
              alt="Vietnam Flag"
              fill
              className="object-cover"
            />
          </div>
          <span className="truncate">Website Trắc Nghiệm</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {user && (
            <>
              {/* Tổng xu tích lũy thực đồng bộ từ quiz_history */}
              <div
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 tabular-nums"
                title="Tổng xu tích lũy từ lịch sử làm bài"
              >
                <FaCoins className="text-amber-500 shrink-0" aria-hidden="true" />
                <span>{Number(points || 0).toLocaleString("vi-VN")} xu</span>
              </div>

              <span className="hidden sm:block h-5 w-px bg-slate-200" aria-hidden="true" />

              <Link
                href="/learning-hub"
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap ${
                  pathname === "/learning-hub"
                    ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                title="Trung tâm Học tập, Báo cáo năng lực & AI Coach tổng"
              >
                <FaChartBar className="shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">Học tập &amp; AI</span>
              </Link>

              {user.isAdmin && (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    aria-expanded={adminMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setAdminMenuOpen((prev) => !prev)}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
                      adminMenuOpen || isAdminRoute
                        ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <FaShieldAlt className="shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Admin</span>
                    <FaChevronDown
                      aria-hidden="true"
                      className={`text-[10px] transition-transform ${adminMenuOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {adminMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-56 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
                    >
                      <Link
                        role="menuitem"
                        href="/admin/users"
                        onClick={() => setAdminMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
                      >
                        <FaUser className="text-blue-600 text-xs shrink-0" aria-hidden="true" />
                        <span>Quản lý thành viên</span>
                      </Link>
                      <Link
                        role="menuitem"
                        href="/admin/questions"
                        onClick={() => setAdminMenuOpen(false)}
                        className="flex items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
                      >
                        <FaBookOpen className="text-emerald-600 text-xs shrink-0" aria-hidden="true" />
                        <span>Quản lý câu hỏi</span>
                      </Link>
                      <Link
                        role="menuitem"
                        href="/admin/hints"
                        onClick={() => setAdminMenuOpen(false)}
                        className="flex items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
                      >
                        <FaLightbulb className="text-amber-500 text-xs shrink-0" aria-hidden="true" />
                        <span>Duyệt gợi ý</span>
                      </Link>
                      <button
                        role="menuitem"
                        type="button"
                        onClick={async () => {
                          setAdminMenuOpen(false);
                          if (!confirm("Bạn có chắc chắn muốn chuẩn hóa dữ liệu thống kê?")) return;
                          try {
                            const res = await fetch("/api/admin/normalize-stats?role=Admin", { method: "POST" });
                            const data = await res.json();
                            alert(data.message || data.error);
                          } catch (e) {
                            alert("Lỗi mạng khi chuẩn hóa.");
                          }
                        }}
                        className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-left text-xs font-bold text-amber-700 hover:bg-amber-50 transition"
                      >
                        <FaBolt className="text-amber-500 text-xs shrink-0" aria-hidden="true" />
                        <span>Chuẩn hóa dữ liệu</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <span className="hidden md:block h-5 w-px bg-slate-200" aria-hidden="true" />

              {/* Chip người dùng */}
              <div className="hidden md:flex items-center gap-2 pr-1">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white"
                  aria-hidden="true"
                >
                  {avatarInitial}
                </span>
                <span className="max-w-[120px] truncate text-sm font-bold text-slate-800">
                  {user.username}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                aria-label="Đăng xuất"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                title="Đăng xuất"
              >
                <FaSignOutAlt className="text-sm" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
