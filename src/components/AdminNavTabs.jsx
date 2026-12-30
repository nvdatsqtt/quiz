'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaArrowLeft, FaBookOpen, FaLayerGroup, FaLightbulb, FaUser } from 'react-icons/fa';

const ADMIN_TABS = [
  { href: '/admin/users', label: 'Thành viên', icon: FaUser },
  { href: '/admin/questions', label: 'Ngân hàng Câu hỏi', icon: FaBookOpen },
  { href: '/admin/theory', label: 'Quản lý Lý thuyết', icon: FaLayerGroup },
  { href: '/admin/hints', label: 'Duyệt Gợi ý', icon: FaLightbulb },
];

/**
 * Thanh chuyển tab ngang thống nhất giữa các trang quản trị (/admin/*).
 * Hỗ trợ hai giao diện sáng (light) và tối (dark) để đồng bộ nền từng trang.
 *
 * @param {{ theme?: 'light' | 'dark' }} props Cấu hình giao diện màu.
 */
export default function AdminNavTabs({ theme = 'light' }) {
  const pathname = usePathname() || '';
  const isDark = theme === 'dark';

  return (
    <nav
      aria-label="Điều hướng quản trị"
      className={`mb-5 flex flex-wrap items-center gap-2 rounded-2xl border p-2 ${
        isDark
          ? 'bg-slate-800/80 border-slate-700/70'
          : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      <Link
        href="/"
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
          isDark
            ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <FaArrowLeft className="text-[11px]" /> Trang chủ
      </Link>
      <div className={`h-5 w-px hidden sm:block ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />
      <div className="flex flex-wrap items-center gap-1.5">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const cls = active
            ? 'bg-blue-600 text-white shadow-sm'
            : isDark
            ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
            : 'text-slate-700 hover:bg-slate-100';
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${cls}`}
            >
              <Icon className="text-[12px]" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
