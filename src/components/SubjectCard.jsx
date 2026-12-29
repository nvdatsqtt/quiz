'use client';

/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Thành phần SubjectCard hiển thị thẻ thông tin cho từng chủ đề trắc nghiệm.
 * Hỗ trợ chuyển hướng an toàn đối với các tên chủ đề tiếng Việt có dấu.
 * Dành riêng cho mục đích ôn luyện nội bộ.
 */

import Image from 'next/image';
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";

export default function SubjectCard({ subject }) {
  const router = useRouter();
  const { showLoading } = useLoading();
  const totalQuestions = subject.questionCount ?? subject.questions?.length ?? 0;
  const chapterCount = Array.isArray(subject.chapters) ? subject.chapters.length : 0;
  const imageSrc = subject.image || '/images/quiz.png';

  // Xử lý sự kiện nhấp vào thẻ chủ đề
  const handleClick = () => {
    showLoading(
      "Đang mở môn học...",
      `Đang tải ngân hàng câu hỏi ${subject.name}`,
      { autoClearOnRouteChange: true }
    );
    // Sử dụng encodeURIComponent để mã hóa tên chủ đề tiếng Việt có dấu khi truyền qua URL
    router.push(`/quiz/${encodeURIComponent(subject.name.toLowerCase())}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group relative block min-h-11 w-full overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:hover:-translate-y-1"
    >
      {/* Hình ảnh đại diện cho chủ đề với hiệu ứng thu phóng nhẹ */}
      <div className="overflow-hidden bg-blue-50">
        <Image
          src={imageSrc}
          alt={`${subject.name} image`}
          width={400} 
          height={300} 
          className="h-32 w-full object-cover transition-transform duration-300 sm:h-48 sm:group-hover:scale-105"
        />
      </div>

      {/* Phần thông tin văn bản */}
      <div className="p-4">
        {/* Tên chủ đề */}
        <h2 className="text-xl font-black text-slate-900 group-hover:text-blue-700 transition-colors sm:text-2xl">
          {subject.name}
        </h2>
        {/* Số lượng câu hỏi và số chương nếu môn học có phân chuyên đề */}
        <p className="mt-1.5 text-base font-semibold text-slate-600">
          {totalQuestions} Câu hỏi
          {chapterCount > 0 && (
            <span className="ml-2 inline-block text-xs font-bold bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full align-middle">
              {chapterCount} Chương
            </span>
          )}
        </p>
      </div>

      {/* Đường trang trí động phía dưới thẻ */}
    </button>
  );
}
