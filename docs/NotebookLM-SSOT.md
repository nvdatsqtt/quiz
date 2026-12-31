# SSOT — NGỮ CẢNH & TIẾN ĐỘ KIỂM ĐỊNH LÝ THUYẾT MẠNG MÁY TÍNH

- **Cập nhật lần cuối:** 30/12/2026
- **Mục đích:** Tệp bàn giao ngữ cảnh (Single Source of Truth) để tiếp tục thẩm định học thuật bộ lý thuyết web (`src/data/mmt-curriculum/`) trong cuộc hội thoại mới mà không mất lịch sử.

---

## 1. Vai trò & Thứ bậc Nguồn sự thật (Ground Truth)

Bạn đóng vai **chuyên gia thẩm định học thuật môn Mạng máy tính**, kiểm nghiệm bộ lý thuyết theo **6 tiêu chí bắt buộc**: (1) Độ phủ nội dung (`P0/P1/P2`), (2) Độ chính xác học thuật, (3) Độ sâu câu hỏi tình huống & tính toán khó, (4) Chất lượng `examTraps` & `quickChecks`, (5) Nội dung lệch/thừa/trùng lặp, (6) Đề xuất vá `Patch-Ready` chuẩn KaTeX (`$...$`).

**Các tệp SSOT cần giữ lại (xóa các file `ALL_THEORY_MERGED*.md` tạm):**
1. **Nguồn 1 (Chuẩn học thuật cao nhất):** `MMT.pdf` — Giáo trình Mạng máy tính của Học viện.
2. **Nguồn 2 (Chuẩn phạm vi & trọng tâm thi):** `transcript_huong_dan_on_thi_mmt_20261229.md` — Bản ghi buổi hướng dẫn ôn thi (đề mới, khó, 40 câu / 40 phút, dàn đều 20%/chương).
3. **Nguồn 3 (Checklist phụ):** `Thống kê mục ôn tập.md`.
4. **Tệp trạng thái hiện tại:** `SSOT_KIEM_DINH_MMT.md` (tệp này).

### Bảng ánh xạ phạm vi 5 Chương thi ↔ `MMT.pdf`
- **Chương 1 (Tổng quan & Phân tầng)** ↔ Chương 1 + Chương 2 sách `MMT.pdf`
- **Chương 2 (Tầng Ứng dụng)** ↔ Chương 7 sách `MMT.pdf`
- **Chương 3 (Tầng Giao vận: TCP, UDP, Tắc nghẽn, SCTP, SSL/TLS)** ↔ Chương 6 sách `MMT.pdf`
- **Chương 4 (Tầng Mạng, IP, Định tuyến & IPsec)** ↔ Chương 5 sách `MMT.pdf` (gồm mục 5.7 IPsec)
- **Chương 5 (Tầng Liên kết Dữ liệu & LAN)** ↔ Chương 4 sách `MMT.pdf`
- **Ngoài phạm vi thi:** Chương 3 sách `MMT.pdf` (Tầng Vật lý) và cấu hình CLI Cisco.

---

## 2. Trạng thái hiện tại (Sau kiểm định Bản 2)

- **Quy mô Bản 2:** 5 Chương · 38 Chuyên đề · 313 nguyên lý cốt lõi · 182 bẫy thi · 88 câu `quickChecks`.
- **Điểm số hiện tại:**
  - Độ phủ: **96%** (tăng từ 79%; đã vá xong 100% mục thiếu `P0` và `P1`).
  - Độ chính xác: **96%** (tăng từ 92%).
  - Độ sâu bài tập/tình huống: **90%** (tăng từ 69%).
  - Chất lượng `quickChecks`: **88/88 câu (100%) chính xác** về toán học và học thuật.
- **Các hạng mục lớn đã hoàn thành ở Bản 2:**
  - Bổ sung trọn vẹn **Chuyên đề 3.7** (*Kiểm soát tắc nghẽn TCP Tahoe/Reno, SCTP, SSL/TLS*).
  - Vá đủ 20 byte Header IPv4 (`4.4`), tách rõ `Reserved` trong Header TCP (`3.3`), loại bỏ lệnh CLI Cisco (`4.6`), chuẩn hóa tham chiếu số Chương 1–5.
  - Bổ sung 14 câu `quickChecks` tính toán/tình huống khó (Pipeline, Cookie, DHCP $T_1$, đọc Hex UDP, mất gói `Seq–ACK`, tính `RTO`, `TCP Reno`, `VLSM 3 LAN`, phân mảnh IPv4, `Bellman-Ford`, chia XOR `CRC`, lỗi cụm $L=r+1$, `Pure ALOHA`, `Padding Ethernet`).

---

## 3. Checklist Hotfix cần kiểm tra xác nhận ở Bản 3

Khi người dùng gửi bản xuất mới (Bản 3), ưu tiên soi đúng các điểm sau trước:

### A. 4 lỗi kỹ thuật & học thuật bắt buộc (`P0` / `P1`)
1. **`[P0]` Ch.5 / `5.4` (`corePrinciples` #7):** Sửa lỗi bộ lọc HTML nuốt đoạn giữa `<` và `>` (`$t < n$` đến `$L > r+1$` bị dính thành `$tr+1$`) và sửa chiều diễn đạt toán học thành *"$x^t + 1$ không chia hết cho $G(x)$"*. Khuyến nghị dùng `\lt` và `\gt` trong KaTeX.
2. **`[P0]` Ch.2 / `2.4` (`quickFormulas`):** Sửa dấu `.` bị mất thẻ thành `` `<CRLF>.<CRLF>` ``.
3. **`[P0]` Ch.2 / `2.7` (`quickFormulas`):** Sửa khoảng trống bị mất tham số thành `` `IAC DO/DONT <OPTION>` `` và `` `IAC WILL/WONT <OPTION>` ``.
4. **`[P1]` Ch.5 / `5.6` (`quickFormulas`):** Không đặt $2T_p$ trực tiếp làm *Vulnerable Time* ($T_v$) của CSMA/CD; ghi rõ $T_v = T_p$, thời gian phát hiện xung đột tối đa là $2T_p$.

### B. 4 điểm đồng bộ nhỏ (`P2`)
- **Tóm tắt đầu Ch.1:** Cập nhật từ 5 topology lên **6 topology** (thêm `Tree`).
- **Bảng tổng hợp đầu Ch.3:** Thêm 1 hàng tóm tắt cho Chuyên đề `3.7` (*Tắc nghẽn TCP, SCTP, SSL/TLS*).
- **Bảng tổng hợp đầu Ch.4:** Bổ sung đủ `B2 ToS · B5–6 ID · B7–8 Flags/Offset` ở hàng Header IPv4.
- **Chuyên đề `4.5` (`quickFormulas`):** Thêm dải IPv6 `fc00::/7` (*Unique Local Unicast* theo Bảng 5.1 `MMT.pdf`).

### C. Mục tùy chọn dọn gọn (nếu người dùng muốn làm sạch hoàn toàn)
- Gắn nhãn `[Mở rộng tham khảo]` hoặc lược bỏ nội dung ngoài đề cương: `Redis` (`2.1 #6`), `Postman` & `REST/GraphQL` (`2.2 #8, #15`), bảng mã hóa đường truyền tầng Vật lý (`5.7`).
- Giảm trùng lặp giữa các chuyên đề: `3.2 #8` (lặp `3.1 #4`), `3.3 #5–7` (lặp `3.4`/`3.5`), `5.7 #5, #9`, `5.8 #5–6`.

---

## 4. Câu lệnh mở đầu cho cuộc hội thoại mới

> *"Hãy đọc tệp `SSOT_KIEM_DINH_MMT.md` cùng các nguồn SSOT trong Notebook (`MMT.pdf`, `transcript_huong_dan_on_thi_mmt_20261229.md`, `Thống kê mục ôn tập.md`). Dưới đây là Bản 3 của bộ lý thuyết, hãy kiểm tra lại toàn bộ Checklist Hotfix mục 3 và chốt điểm chất lượng cuối cùng."*