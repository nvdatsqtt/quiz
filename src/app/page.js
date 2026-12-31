'use client';

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Trang chủ hiển thị danh sách các chủ đề trắc nghiệm để người dùng lựa chọn luyện tập.
 * Đã cập nhật hệ thống đăng nhập và hiển thị lịch sử ôn tập.
 */

import { useEffect, useState } from "react";
import StudyDashboard from '@/components/study-plan/StudyDashboard';
import SubjectCard from '@/components/SubjectCard';
import Login from '@/components/Login';
import HistorySection from '@/components/HistorySection';
import { useAuth } from '@/context/AuthContext';
import Image from "next/image";

export default function Home() {
  const [subjects, setSubjects] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  // Lấy danh sách tóm tắt các chủ đề từ API Turso Database (giảm tải payload trang chủ)
  const loadSubjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/questions?summary=1');
      if (!response.ok) {
        throw new Error('Lỗi khi tải dữ liệu từ máy chủ');
      }
      const data = await response.json();
      
      if (data && data.subjects) {
        setSubjects(data.subjects);
      } else {
        throw new Error("Định dạng dữ liệu không hợp lệ (thiếu subjects)");
      }
    } catch (err) {
      console.error("Lỗi tải danh sách chủ đề:", err);
      setError(err.message || "Lỗi kết nối hoặc xử lý dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-100 px-3 py-5 sm:p-6 flex flex-col items-center">
      {/* Tiêu đề ứng dụng */}
      <h1 className="text-center text-3xl font-black text-blue-700 mb-2 uppercase tracking-tight sm:text-4xl">Góc học tập</h1>
      
      {/* Chào mừng người dùng */}
      <div className="bg-white px-4 py-2.5 rounded-full shadow-sm border border-blue-100 mb-6 text-sm sm:text-base flex items-center gap-2">
        <span className="text-gray-500 font-medium">Chào mừng học viên:</span>
        <span className="text-blue-700 font-black">{user.username}</span>
      </div>

      {/* Grid hiển thị các chủ đề */}
      <div className="w-full max-w-screen-xl space-y-8 sm:space-y-12">
        <StudyDashboard key={user.username} username={user.username} subjects={subjects} />
        <section>
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="relative w-8 h-6 shadow-sm border border-gray-200 overflow-hidden rounded-sm shrink-0">
              <Image
                src="/images/vietnam-flag.svg"
                alt="Vietnam Flag"
                fill
                className="object-cover"
              />
            </div>
            <h2 className="text-xl font-black text-slate-800 uppercase sm:text-2xl">Danh sách chủ đề ôn luyện</h2>
          </div>

          {loading ? (
            <div className="text-center py-10">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-lg text-gray-500 animate-pulse">Đang tải danh sách câu hỏi...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-5 rounded-xl shadow-sm text-center max-w-md w-full mx-auto">
              <h3 className="font-bold text-lg mb-2">Không thể tải ngân hàng câu hỏi</h3>
              <p className="text-sm mb-4 text-red-600">{error}</p>
              <button
                onClick={loadSubjects}
                className="min-h-11 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300 shadow-sm"
              >
                Thử tải lại
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 w-full">
              {subjects.map((subject) => (
                <SubjectCard key={subject.name} subject={subject} />
              ))}
            </div>
          )}
        </section>

        {/* Lịch sử ôn tập */}
        <section>
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="relative w-8 h-6 shadow-sm border border-gray-200 overflow-hidden rounded-sm shrink-0">
              <Image
                src="/images/vietnam-flag.svg"
                alt="Vietnam Flag"
                fill
                className="object-cover"
              />
            </div>
            <h2 className="text-xl font-black text-slate-800 uppercase sm:text-2xl">Lịch sử ôn tập gần đây</h2>
          </div>
          <HistorySection currentUser={user} />
        </section>
      </div>
    </div>
  );
}
