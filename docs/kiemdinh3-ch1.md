# BÁO CÁO KIỂM ĐỊNH HỌC THUẬT CHUYÊN SÂU — BẢN 3 (CHƯƠNG 1)

- **Đối tượng thẩm định:** `01_chuong_1_tong_quan_va_phan_tang.md` (Bản 3 · 8 Chuyên đề · 18 câu `quickChecks`)
- **Hệ quy chiếu SSOT:**
  1. `MMT.pdf` (Chương 1 & Chương 2 — Giáo trình Mạng máy tính, Học viện KTQS)
  2. `transcript_huong_dan_on_thi_mmt_20261229.md` (Buổi hướng dẫn ôn thi — Đề mới, 40 câu / 40 phút)
  3. `Thống kê mục ôn tập.md` & `NotebookLM-SSOT.md` (Checklist Hotfix Bản 3)
- **Ngày kiểm định:** 30/12/2026

---

## 1. Bảng điểm tổng quan Chương 1 (Bản 3 vs Bản 1 & Bản 2)

| Tiêu chí thẩm định | Bản 1 | Bản 2 | **Bản 3 (Hiện tại)** | Nhận xét nhanh |
| --- | :---: | :---: | :---: | --- |
| **Độ phủ nội dung (`P0/P1/P2`)** | 84% | 96% | **99%** | Đã phủ 100% mục `P0`, `P1`, `P2` từ `MMT.pdf` Ch.1–2 & Transcript |
| **Độ chính xác học thuật & KaTeX** | 92% | 96% | **99%** | Không còn lỗi sai học thuật, không lỗi cú pháp KaTeX/Markdown |
| **Độ sâu bài tập / tình huống** | 75% | 90% | **92%** | 18/18 câu `quickChecks` chuẩn 100%; có thể thêm 2 câu tính hiệu suất & Gateway |
| **Số mục thiếu (`P0 / P1 / P2`)** | 2 / 4 / 2 | 0 / 0 / 1 | **0 / 0 / 0** | Hoàn thành trọn vẹn phạm vi thi Chương 1 |
| **Lỗi kỹ thuật / thiếu nhất quán nhẹ** | 4 | 1 | **3 điểm nhỏ (P2)** | Chỉ là lỗi trình bày/đồng bộ câu chữ (không ảnh hưởng bản chất học thuật) |

---

## 2. Xác nhận Checklist Hotfix từ `NotebookLM-SSOT.md` (Phạm vi Chương 1)

| Hạng mục kiểm tra | Trạng thái Bản 3 | Bằng chứng đối chiếu trong file |
| --- | :---: | --- |
| Cập nhật Tóm tắt đầu Ch.1 từ 5 lên **6 topology** (thêm `Tree`) | **ĐẠT** | Dòng tóm tắt đã ghi: *"6 topology (Bus, Ring, Star, Mesh, Tree, Hybrid)"* |
| Bổ sung 3 thành phần giao thức theo `MMT.pdf` tr. 53 (*Mục đích, Cú pháp, Hoạt động*) | **ĐẠT** | Đã cập nhật rõ ở `1.1` (`corePrinciples` #1 & `examTraps` #6) |
| Bổ sung Gateway & Access Point (`MMT.pdf` Mục 1.4.6) | **ĐẠT** | Đã có đủ ở `1.3` (`corePrinciples` #5–6 & bảng `quickFormulas`) |
| Sửa lỗi lệch cột hàng `1. Vật lý` & chú thích `ARP` ranh giới L2/L3 | **ĐẠT** | Bảng `1.5` đã căn đúng 4 cột và ghi rõ `ARP ở ranh giới L2/L3` |
| Thống nhất ký hiệu $M$ cho công thức Pipeline giữa `1.4` và `1.7` | **ĐẠT** | Cả `1.4` (#8) và `1.7` đều dùng $M$ nhất quán |
| Bổ sung Hiệu suất truyền tin ($\eta$), phân biệt Bandwidth vs Throughput, 3 tiêu chí đánh giá mạng | **ĐẠT** | Đã có đầy đủ ở `1.7` (`corePrinciples` #9–11 & `quickFormulas`) |

---

## 3. Soi kỹ các điểm tinh chỉnh nhỏ (Mức `P2` — Trình bày & Đồng bộ)

Không phát hiện lỗi sai học thuật (`P0`/`P1`). Tuy nhiên, để Bản 3 Chương 1 đạt độ hoàn hảo tuyệt đối trước khi đóng gói, cần chỉnh 3 điểm nhỏ sau:

1. **`[P2 — Đồng bộ số lượng]` Chuyên đề `1.2` (`corePrinciples` #3):**
   - **Hiện trạng:** Vẫn ghi *"5 topology vật lý cốt lõi: Bus, Ring, Star, Mesh, ... và Hybrid"*, trong khi Tóm tắt đầu chương đã nâng lên **6 topology** và `Tree` được tách riêng ở mục #5.
   - **Khuyến nghị:** Đổi mở đầu mục #3 thành *"Các topology vật lý cơ bản (kết hợp cùng Tree ở mục 5 tạo thành 6 topology trọng tâm):..."* để đồng bộ 100% với Tóm tắt chương.

2. **`[P2 — Trình bày bảng]` Chuyên đề `1.7` (`quickFormulas`):**
   - **Hiện trạng:** Đang bị tách thành **2 bảng Markdown rời nhau** ngay sát nhau dù có cùng cặp tiêu đề cột `| Bài toán | Công thức giải nhanh |` (bảng 1 gồm 7 dòng, bảng 2 gồm 3 dòng).
   - **Khuyến nghị:** Gộp thành **1 bảng duy nhất** gồm 10 dòng để hiển thị mượt mà trên giao diện web.

3. **`[P2 — Tinh gọn nội dung thừa/lặp]` Chuyên đề `1.4` & `1.8`:**
   - **Khái niệm VPN (`1.2` #2 và `1.4` #6):** Xuất hiện ở cả hai chuyên đề. Không sai nhưng hơi lặp; có thể giữ định nghĩa chi tiết ở `1.2` và chỉ nhắc ngắn ở `1.4` hoặc giữ nguyên để ôn kỹ.
   - **Lập trình Client-side / Server-side (`1.8` #6 và bảng 2 trong `quickFormulas`):** Nội dung HTML/CSS/JavaScript thuộc mảng Lập trình Web, không nằm trong `MMT.pdf` Ch.1–2 hay Transcript ôn thi. Khuyến nghị gắn nhãn `[Mở rộng tham khảo]` ở đầu mục #6 để người học biết không cần học thuộc sâu cho đề thi MMT.

---

## 4. Kiểm định chi tiết 18 câu `quickChecks` (Chương 1)

- **Độ chính xác:** **18/18 câu (100%)** có đáp án đúng và lời giải thích hoàn toàn chính xác về mặt học thuật lẫn phép tính (đã kiểm lại toàn bộ phép tính ở `1.2` Câu 1: $E=10$; `1.7` Câu 1: $d_{trans}=0{,}8\text{ ms}$; `1.7` Câu 2: $2\text{ Mbps}$; `1.7` Câu 3: $T_5 = 3(1+1) + 4(1) = 10\text{ ms}$).
- **Đánh giá độ sâu so với đề thi mới:**
  - Các câu `1.2` Câu 3 (Bus hỏng 1 card mạng) và `1.7` Câu 3 (Pipeline 5 gói qua 3 chặng) đạt chuẩn độ khó đề thi mới.
  - **Khoảng trống nhỏ về thực hành:** Hai mảng trọng tâm vừa được vá rất tốt ở lý thuyết là **Hiệu suất truyền tin ($\eta = \frac{1}{1+2a}$)** (thầy nhấn mạnh trong Transcript) và **Gateway** (`MMT.pdf` Mục 1.4.6) hiện chưa có câu hỏi `quickChecks` đi kèm.

---

## 5. Gói vá tinh chỉnh hoàn thiện (`Patch-Ready`)

### Patch 1.2 — Đồng bộ câu chữ 6 topology
- **Sửa `corePrinciples` #3:**
  > 3. Các topology vật lý cơ bản (cùng với **Tree** ở mục 5 tạo thành 6 topology trọng tâm): Bus (1 cáp trục chung, rẻ nhưng đứt cáp trục là sập toàn mạng), Ring (vòng khép kín, truyền tuần tự qua từng nút), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị và cô lập lỗi từng nhánh nhưng thiết bị trung tâm là điểm lỗi đơn), Mesh (nối đa đường — độ dự phòng cao nhất, chi phí cáp rất lớn), và Hybrid (cấu trúc lai ghép hai hay nhiều topo cơ bản, rất linh hoạt cho doanh nghiệp nhiều phòng ban nhưng chi phí và quản trị phức tạp).

### Patch 1.3 — Bổ sung 1 câu `quickChecks` tình huống về Gateway
- **Thêm Câu 3 vào `quickChecks` (`1.3`):**
  - **Câu 3:** Một doanh nghiệp cần kết nối mạng nội bộ dùng bộ giao thức riêng với mạng Internet sử dụng bộ giao thức TCP/IP, đòi hỏi thiết bị phải có khả năng biên dịch giao thức lên đến tầng Ứng dụng. Thiết bị nào phù hợp nhất theo Giáo trình `MMT.pdf`?
    - A. Repeater
    - B. Switch tầng 2
    - C. Bridge
    - D. Gateway **(Đáp án đúng)**
    - *Giải thích:* Theo `MMT.pdf` Mục 1.4.6 (tr. 25), Gateway là thiết bị dùng để kết nối các mạng sử dụng giao thức khác nhau và có thể xử lý biên dịch giao thức lên tới tầng Ứng dụng.

### Patch 1.7 — Gộp bảng `quickFormulas` & thêm 1 câu `quickChecks` tính Hiệu suất truyền tin
- **Gộp 2 bảng `quickFormulas` thành 1 bảng duy nhất** (xóa dòng phân cách và dòng tiêu đề lặp lại ở giữa).
- **Thêm Câu 4 vào `quickChecks` (`1.7`):**
  - **Câu 4:** Trên một liên kết gửi–chờ (Stop-and-Wait), mỗi khung có thời gian truyền dẫn $d_{trans} = 1\text{ ms}$ và thời gian lan truyền một chiều $d_{prop} = 2\text{ ms}$. Hiệu suất truyền tin $\eta$ của liên kết bằng bao nhiêu?
    - A. $20\%$ **(Đáp án đúng)**
    - B. $33{,}3\%$
    - C. $50\%$
    - D. $80\%$
    - *Giải thích:* Ta có $a = \frac{d_{prop}}{d_{trans}} = \frac{2}{1} = 2 \Rightarrow \eta = \frac{1}{1 + 2a} = \frac{1}{1 + 4} = 0{,}2 = 20\%$.

### Patch 1.8 — Gắn nhãn `[Mở rộng tham khảo]`
- **Sửa đầu dòng `corePrinciples` #6:**
  > 6. **`[Mở rộng tham khảo]` Lập trình phía máy khách và phía máy chủ:** ...

---

## 6. Kết luận chốt Chương 1 (Bản 3)

Bản 3 của **Chương 1 (`01_chuong_1_tong_quan_va_phan_tang.md`)** đã **đạt chuẩn phát hành (99% độ phủ · 99% độ chính xác)**. Sau khi áp dụng 4 tinh chỉnh nhỏ ở Mục 5 (nếu muốn hoàn hảo tuyệt đối), Chương 1 có thể chốt hoàn toàn và chuyển sang kiểm định Bản 3 của các Chương 2–5.