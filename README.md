# Quiz cá nhân

Ứng dụng ôn tập bằng Next.js 14, React 18 và Tailwind CSS. Chọn **Luyện tập nhanh** để xem giải thích từng câu hoặc **Thi thử bấm giờ** để nhận điểm khi nộp bài. Môn có đề cương hỗ trợ học theo từng chuyên đề, kiểm tra nhanh và ôn lại câu đến hạn.

## Chạy cục bộ

1. Cài phụ thuộc bằng `npm ci` với Node.js 22.
2. Cấu hình `TURSO_DATABASE_URL` và `TURSO_DATABASE_TURSO_AUTH_TOKEN` trong `.env.local` cho cơ sở dữ liệu thử nghiệm đã chuẩn bị. Giữ tệp này ngoài Git.
3. Kiểm tra cổng 3000 rồi chạy `npm run dev`. Mở [ứng dụng cục bộ](http://localhost:3000).
4. Kiểm tra mã bằng `npm run lint` và `node --test tests/*.test.mjs`. Dùng `npm run test:session` để kiểm tra riêng việc lưu và khôi phục phiên.

Nhánh `main` liên kết với Vercel. Đẩy mã lên nhánh này sẽ kích hoạt triển khai.

## Cấu trúc và dữ liệu

| Thư mục | Trách nhiệm |
| --- | --- |
| `src/app/quiz/[subject]` | Điều phối chọn môn, cấu hình lượt học, làm bài và xem kết quả |
| `src/components/{quiz,theory,results}` | Hiển thị câu hỏi, lý thuyết và phản hồi |
| `src/hooks` | Tải dữ liệu, xử lý phím tắt, hẹn giờ và đồng bộ phiên |
| `src/lib` | Chấm theo ID phương án, tính lịch ôn, khôi phục và đối chiếu phiên |
| `src/app/api` | Truy xuất ngân hàng câu hỏi, lịch sử và kế hoạch học qua Turso |
| `src/data/mmt-curriculum` | Đề cương và học liệu Mạng máy tính |
| `scripts/data` | Dữ liệu đầu vào ngoại tuyến cho công cụ nhập câu hỏi |

Trang làm bài đọc `/api/questions`. Việc chỉnh tệp JSON trong `scripts/data` không thay đổi ngân hàng đang dùng. Trước khi nhập dữ liệu cần sao lưu, chạy thử và kiểm tra đúng cơ sở dữ liệu đích.

Xem [quy tắc định danh phương án](docs/option-id-migration.md), [xử lý xung đột phiên](docs/quiz-session-conflict.md) và [báo cáo giao diện](docs/QuizApp-Guide/attempt_ui-ux.html).

## Ghi nhận lượt học và SM-2

- Luyện tập, ôn câu sai, học theo kế hoạch và câu biến thể ghi khi chốt lựa chọn. Thi thử ghi lựa chọn cuối khi nộp. Bỏ qua không đổi lịch ôn.
- Gửi lại cùng lượt không tăng thống kê. Đổi mức nhớ tính lại từ lịch trước câu đó. Câu được chèn để ôn ngay có nhật ký riêng và không tăng số lượt độc lập.
- Kiểm tra nhanh dùng lựa chọn đầu tiên cho đến khi bấm Làm lại. Đề riêng dùng cùng mã lượt khi chọn và khi nộp. Hai loại câu này sử dụng bảng `study_extra_reviews` riêng, không làm tăng độ phủ ngân hàng chính.
- Trước khi triển khai cần sao lưu cơ sở dữ liệu theo quy trình dự án. Khi ứng dụng khởi tạo, `studySchema` tạo bảng và chỉ mục còn thiếu. Không tự suy diễn lượt cũ từ điểm tổng.
- Chạy `node tests/review-recording.test.mjs` bằng Node.js 22.15 trở lên để thử các giao dịch trên SQLite tạm.
