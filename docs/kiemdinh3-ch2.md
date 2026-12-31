# BÁO CÁO KIỂM ĐỊNH HỌC THUẬT CHUYÊN SÂU — BẢN 3 (CHƯƠNG 2)

- **Đối tượng thẩm định:** `02_chuong_2_tang_ung_dung.md` (Bản 3 · 7 Chuyên đề · 15 câu `quickChecks`)
- **Hệ quy chiếu SSOT:**
  1. `MMT.pdf` (Chương 7 — Tầng Ứng dụng, gồm Mục 7.9 Bảo mật tầng ứng dụng)
  2. `transcript_huong_dan_on_thi_mmt_20261229.md` (Trọng tâm Chương 2: Port, TCP/UDP, HTTP/Cookie/GET-POST-HEAD, DNS RR, DHCPv4 DORA, SMTP/POP3/IMAP4, FTP, SSH/TELNET)
  3. `Thống kê mục ôn tập.md` & `NotebookLM-SSOT.md` (Checklist Hotfix Bản 3)
- **Ngày kiểm định:** 30/12/2026

---

## 1. Bảng điểm tổng quan Chương 2 (Bản 3 vs Bản 1 & Bản 2)

| Tiêu chí thẩm định | Bản 1 | Bản 2 | **Bản 3 (Hiện tại)** | Nhận xét nhanh |
| --- | --- | --- | --- | --- |
| **Độ phủ nội dung (`P0/P1/P2`)** | 82% | 97% | **99%** | Đã phủ 100% mục `P0`, `P1`, `P2` từ `MMT.pdf` Ch.7 & Transcript |
| **Độ chính xác học thuật & KaTeX** | 94% | 95% | **100%** | Đã vá dứt điểm 2 lỗi `P0` mất thẻ HTML ở `2.4` và `2.7`; không còn lỗi sai |
| **Độ sâu bài tập / tình huống** | 72% | 88% | **90%** | 15/15 câu `quickChecks` chuẩn 100%; có thể bổ sung 3 câu cho các mảng mới vá |
| **Số mục thiếu (`P0 / P1 / P2`)** | 3 / 3 / 2 | 0 / 0 / 0 | **0 / 0 / 0** | Hoàn thiện trọn vẹn phạm vi thi Chương 2 |
| **Lỗi kỹ thuật / điểm tinh chỉnh nhỏ** | 2 | 2 (`P0`) | **3 điểm nhỏ (`P2`)** | Chỉ là gắn nhãn mở rộng & đồng bộ tiêu đề (không ảnh hưởng học thuật) |

---

## 2. Xác nhận Checklist Hotfix từ `NotebookLM-SSOT.md` (Phạm vi Chương 2)

| Hạng mục kiểm tra | Mức độ | Trạng thái Bản 3 | Bằng chứng đối chiếu trong file |
| --- | --- | --- | --- |
| Sửa dấu `.` bị mất thẻ ở `2.4` (`quickFormulas`) thành `` `<CRLF>.<CRLF>` `` | **`[P0]`** | **ĐẠT** | Dòng `quickFormulas` đã hiển thị chuẩn: `` `<CRLF>.<CRLF>` `` |
| Sửa khoảng trống bị mất tham số ở `2.7` (`quickFormulas`) thành `` `IAC DO/DONT <...>` `` & `` `IAC WILL/WONT <...>` `` | **`[P0]`** | **ĐẠT** | Dòng `quickFormulas` đã hiển thị chuẩn: `` `IAC DO/DONT <tùy chọn>` `` và `` `IAC WILL/WONT <tùy chọn>` `` |
| Đủ 8 phương thức HTTP (Bảng 7.1 `MMT.pdf`), bảng mã trạng thái, cấu trúc URL | **`[P0]`** | **ĐẠT** | Đã có đủ ở `2.2` (`corePrinciples` #16–17 & bảng `quickFormulas`) |
| Chi tiết 4 bước DHCPv4 DORA & mốc gia hạn $T_1 = 50\%$, $T_2 = 87{,}5\%$ | **`[P0]`** | **ĐẠT** | Đã có đủ ở `2.6` (`corePrinciples` #7–8, `quickFormulas` & `quickChecks` Câu 2) |
| Quy trình lệnh & mã phản hồi SMTP đầy đủ + PGP & S/MIME (`MMT.pdf` Mục 7.9) | **`[P0/P1]`** | **ĐẠT** | Đã có đủ ở `2.4` (`corePrinciples` #7–8) |
| Header DNS cố định 12 byte & các cờ (`QR, AA, TC, RD, RA, RCODE`) | **`[P1]`** | **ĐẠT** | Đã có đủ ở `2.3` (`corePrinciples` #11 & `quickFormulas`) |
| Bổ sung SNMP (UDP 161/162) & TFTP (UDP 69) | **`[P1]`** | **ĐẠT** | Đã có ở `2.7` (`corePrinciples` #8) |
| Gắn nhãn `[Mở rộng tham khảo]` cho `Redis` (`2.1 #6`), `Postman` (`2.2 #8`), `REST/GraphQL` (`2.2 #15`) | `[P2 - Tùy chọn]` | **Chưa gắn nhãn** | Nội dung chính xác nhưng chưa gắn nhãn phân tách với đề cương `MMT.pdf` |

---

## 3. Soi kỹ các điểm tinh chỉnh nhỏ (Mức `P2` — Hoàn thiện tối đa)

Không phát hiện bất kỳ lỗi sai học thuật hay lỗi hiển thị KaTeX/Markdown nào (`0 lỗi P0/P1`). Có 3 điểm tinh chỉnh nhẹ mức `P2`:

1. **`[P2 — Gắn nhãn ngoài đề cương]` Chuyên đề `2.1` (#6) và `2.2` (#8, #15):**
   - **Hiện trạng:** `Redis` (`2.1 #6`), `Postman` (`2.2 #8`) và `REST so với GraphQL` (`2.2 #15`) là kiến thức phát triển Web thực tế, không có trong `MMT.pdf` Chương 7 hay Transcript ôn thi.
   - **Khuyến nghị:** Gắn tiền tố `[Mở rộng tham khảo]` ở đầu 3 mục này để sinh viên không bị quá tải khi ôn thi 40 phút.
2. **`[P2 — Đồng bộ tên chương hệ thống]` Đầu Chương 2:**
   - **Hiện trạng:** Dòng metadata ghi `Tên chương trong hệ thống: Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`, trong khi toàn bộ Chương 2 tập trung vào giao thức Tầng Ứng dụng (không có lập trình Socket và cũng không thi Socket).
   - **Khuyến nghị:** Giữ nguyên nếu đó là ID cố định của UI web, hoặc rút gọn thành `Tầng Ứng dụng` nếu được phép sửa metadata.
3. **`[P2 — Liên kết toàn trình URL]` Chuyên đề `2.2` (`corePrinciples` #4):**
   - **Hiện trạng:** Toàn trình gõ URL đã rất chuẩn theo 4 bước (DNS → TCP 3-way → HTTP Request → HTTP Response).
   - **Khuyến nghị:** Có thể thêm 1 câu mở ngoặc ở đầu bước 1: *(nếu máy mới vào mạng, trước đó cần `DHCP` để lấy IP/DNS/Gateway và `ARP` để tìm MAC của Default Gateway)* nhằm nối mạch hoàn hảo với Chương 4 và Chương 5.

---

## 4. Kiểm định chi tiết 15 câu `quickChecks` (Chương 2)

- **Độ chính xác:** **15/15 câu (100%)** có đáp án đúng và giải thích hoàn toàn chuẩn xác về mặt học thuật và toán học (đã kiểm lại phép tính `2.2` Câu 1: Persistent không Pipeline $= 2+3 = 5\text{ RTT}$, $4 \times 2 = 8$ thông điệp; `2.3` Câu 1: đảo octet PTR; `2.6` Câu 2: $T_1 = 50\% \times 24\text{h} = 12\text{h}$).
- **Đánh giá độ sâu:**
  - Các câu `2.2` Câu 1 (RTT Persistent), `2.2` Câu 3 (Cookie Request vs Response) và `2.6` Câu 2 (DHCP $T_1$) có độ phân hóa tốt, sát đề thi mới.
  - **Khoảng trống nhỏ về bài tập:** Một số mảng trọng tâm mới được vá ở Bản 2/3 như **Header DNS 12 byte / cờ `TC=1`**, **lệnh `DATA` & `PGP` của Email**, và **tính mức sử dụng đường truyền qua Proxy Cache** hiện chưa có câu `quickChecks` đi kèm.

---

## 5. Gói vá tinh chỉnh hoàn thiện (`Patch-Ready` — Tùy chọn nâng cấp)

### Patch 2.1 & 2.2 — Gắn nhãn `[Mở rộng tham khảo]`
- `2.1` (`corePrinciples` #6): `6. **[Mở rộng tham khảo] Redis:** ...`
- `2.2` (`corePrinciples` #8): `8. **[Mở rộng tham khảo] Postman:** ...`
- `2.2` (`corePrinciples` #15): `15. **[Mở rộng tham khảo] REST so với GraphQL:** ...`

### Patch 2.3 — Bổ sung 1 câu `quickChecks` về Header DNS & cờ `TC=1`
- **Câu 3 (`2.3`):** Khi máy khách nhận được gói đáp ứng DNS qua UDP có cờ `TC = 1` (Truncated) trong phần Header 12 byte, hành động đúng tiếp theo của máy khách là gì?
  - A. Bỏ qua hoàn toàn tên miền vì tên miền không tồn tại (`NXDOMAIN`)
  - B. Chuyển sang mở kết nối **TCP cổng 53** để truy vấn lại toàn bộ bản tin đáp ứng **(Đáp án đúng)**
  - C. Gửi lại gói UDP với trường `TTL` tăng gấp đôi
  - D. Đổi sang giao thức DHCP cổng 67 để xin lại địa chỉ IP
  - *Giải thích:* Cờ `TC = 1` báo hiệu bản tin đáp ứng vượt kích thước gói UDP và bị cắt cụt; khi đó máy khách phải chuyển sang dùng TCP cổng 53 để nhận đầy đủ dữ liệu.

### Patch 2.4 — Bổ sung 1 câu `quickChecks` về `SMTP DATA` & `PGP`
- **Câu 3 (`2.4`):** Trong phiên gửi thư SMTP, sau khi máy chủ phản hồi mã `354` cho lệnh `DATA`, máy khách dùng chuỗi ký tự nào để báo hiệu kết thúc nội dung bức thư?
  - A. Chuỗi `QUIT` trên một dòng riêng
  - B. Chuỗi `<CRLF>.<CRLF>` (một dòng chỉ chứa duy nhất dấu chấm `.`) **(Đáp án đúng)**
  - C. Chuỗi `EOF` in hoa
  - D. Dòng tiêu đề `Content-Length: 0`
  - *Giải thích:* Theo chuẩn SMTP (`2.4` Mục 1 & 2), sau mã `354`, máy khách truyền tiêu đề, dòng trống, nội dung và kết thúc bằng `<CRLF>.<CRLF>` để máy chủ xác nhận `250 OK`.

---

## 6. Kết luận chốt Chương 2 (Bản 3)

Bản 3 của **Chương 2 (`02_chuong_2_tang_ung_dung.md`)** đã **đạt chuẩn phát hành xuất sắc (99% độ phủ · 100% độ chính xác)**, giải quyết triệt để cả 2 lỗi `P0` từ Bản 2. Chương 2 có thể chốt hoàn toàn và chuyển sang kiểm định Bản 3 của Chương 3.