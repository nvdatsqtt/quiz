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

  return (
    <header
      data-site-header="true"
      className="bg-gray-900 text-white px-3 py-3 sm:px-6 sm:py-3.5 flex justify-between items-center shadow-lg border-b border-gray-800"
    >
      {/* Logo / Link quay về Trang chủ */}
      <Link
        href="/"
        className="flex items-center gap-2.5 sm:gap-3 text-base sm:text-2xl font-black text-white hover:text-blue-400 transition uppercase tracking-tight"
      >
        <div className="relative w-8 h-6 sm:w-9 sm:h-6 shadow-sm border border-white/10 overflow-hidden rounded-sm shrink-0">
          <Image
            src="/images/vietnam-flag.svg"
            alt="Vietnam Flag"
            fill
            className="object-cover"
          />
        </div>
        <span className="truncate">Website trắc nghiệm</span>
      </Link>

      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        {/* Phần hiển thị điểm tích lũy */}
        <div className="hidden sm:flex items-center bg-gray-800 px-3.5 py-1.5 rounded-xl border border-gray-700 shadow-inner">
          <FaCoins className="text-yellow-500 text-base mr-2" aria-hidden="true" />
          <span className="text-gray-400 text-xs font-bold mr-1.5 uppercase">Điểm:</span>
          <span className="font-black text-blue-400 text-base tabular-nums">{points}</span>
        </div>

        {/* Thông tin người dùng và Đăng xuất */}
        {user && (
          <div className="flex items-center gap-2 sm:gap-2.5 border-l border-gray-700 pl-3 sm:pl-5">
            <Link
              href="/learning-hub"
              className={`flex items-center gap-1.5 min-h-10 px-2.5 sm:px-3 py-1.5 border rounded-lg text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                pathname === "/learning-hub"
                  ? "bg-indigo-600 text-white border-indigo-400"
                  : "bg-indigo-900/50 hover:bg-indigo-800 text-indigo-100 border-indigo-700"
              }`}
              title="Trung tâm Học tập, Báo cáo năng lực & AI Coach tổng"
            >
              <FaChartBar aria-hidden="true" />
              <span className="hidden md:inline">Học tập &amp; AI</span>
            </Link>
            {user.isAdmin && (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  aria-expanded={adminMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setAdminMenuOpen((prev) => !prev)}
                  className={`flex items-center gap-1.5 min-h-10 px-3 py-1.5 border rounded-lg text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                    adminMenuOpen
                      ? "bg-blue-700 text-white border-blue-500"
                      : "bg-blue-900/50 hover:bg-blue-800 text-blue-200 border-blue-800"
                  }`}
                >
                  <FaShieldAlt aria-hidden="true" />
                  <span className="hidden sm:inline">Admin</span>
                  <FaChevronDown
                    aria-hidden="true"
                    className={`text-[10px] transition-transform ${adminMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {adminMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-56 z-50 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
                  >
                    <Link
                      role="menuitem"
                      href="/admin/users"
                      onClick={() => setAdminMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 hover:text-white transition"
                    >
                      <FaUser className="text-blue-300 text-xs shrink-0" aria-hidden="true" />
                      <span>Quản lý thành viên</span>
                    </Link>
                    <Link
                      role="menuitem"
                      href="/admin/questions"
                      onClick={() => setAdminMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 hover:text-white border-t border-slate-700 transition"
                    >
                      <FaBookOpen className="text-emerald-300 text-xs shrink-0" aria-hidden="true" />
                      <span>Quản lý câu hỏi</span>
                    </Link>
                    <Link
                      role="menuitem"
                      href="/admin/hints"
                      onClick={() => setAdminMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 hover:text-white border-t border-slate-700 transition"
                    >
                      <FaLightbulb className="text-amber-300 text-xs shrink-0" aria-hidden="true" />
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
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-yellow-300 hover:bg-slate-700 hover:text-yellow-100 border-t border-slate-700 transition"
                    >
                      <FaBolt className="text-yellow-400 text-xs shrink-0" aria-hidden="true" />
                      <span>Chuẩn hóa dữ liệu</span>
                    </button>
                  </div>
                )}
              </div>
            )}
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                Học viên
              </span>
              <span className="text-sm font-black text-blue-300 leading-tight">{user.username}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Đăng xuất"
              className="w-10 h-10 bg-gray-800 hover:bg-red-900/40 text-gray-300 hover:text-red-300 rounded-xl flex items-center justify-center transition border border-gray-700 hover:border-red-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              title="Đăng xuất"
            >
              <FaSignOutAlt className="text-base" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
