# GÓI VÁ NHÓM A (`PATCH-READY`) — NÂNG CẤP BỘ LÝ THUYẾT MMT LÊN BẢN 4

- **Mục đích:** Bổ sung trọn vẹn 5 mảng chiều sâu cốt lõi từ Giáo trình `MMT.pdf` (Nhóm A) và sửa dứt điểm 2 lỗi cú pháp hiển thị nhỏ ở Chương 5.
- **Định dạng:** Chuẩn KaTeX (`$...$`), giữ nguyên cấu trúc `corePrinciples`, `quickFormulas`, `examTraps`, `quickChecks` để dán trực tiếp vào từng chuyên đề.

---

## 1. Chương 2 (`2.2` & `2.4`) — Bảo mật tầng ứng dụng: HTTPS & PGP (`MMT.pdf` Mục 7.9, tr. 362–372)

### Patch 2.2 — Web và HTTP (Bổ sung quy trình HTTPS 6 bước)

- **`corePrinciples` (thêm mục #18):**
  > 18. **Quy trình giao tiếp 6 bước của HTTPS (`MMT.pdf` Mục 7.9, tr. 364):** HTTPS kết hợp `HTTP + SSL/TLS` (cổng `443`) sử dụng hạ tầng khóa công khai PKI (khóa công khai/khóa riêng) kết hợp mã hóa đối xứng: (1) Client gửi yêu cầu tới địa chỉ `https://...`; (2) Server gửi lại **chứng chỉ số (Certificate)** của mình; (3) Trình duyệt kiểm tra tính hợp lệ chữ ký số của **CA (Certificate Authority)** và thời hạn chứng chỉ; (4) Client tự sinh **khóa phiên đối xứng ngẫu nhiên**, dùng **Public Key** của Server (trong chứng chỉ) để mã hóa khóa phiên rồi gửi lên Server; (5) Server dùng **Private Key** của mình giải mã để thu được khóa phiên; (6) Hai bên dùng chung **khóa phiên đối xứng** đó để mã hóa/giải mã toàn bộ dữ liệu trao đổi trong phiên.

- **`quickFormulas` (thêm dòng):**
  > **HTTPS (`443/TCP`):** Xác thực chứng chỉ (CA) $\rightarrow$ Trao đổi khóa phiên (bất đối xứng: mã hóa bằng Public Key Server, giải mã bằng Private Key Server) $\rightarrow$ Truyền dữ liệu (đối xứng bằng khóa phiên).

- **`examTraps` (thêm):**
  > - Nhầm HTTPS dùng mật mã khóa công khai (bất đối xứng) để mã hóa toàn bộ nội dung trang Web — thực tế khóa công khai chỉ dùng để **xác thực và trao đổi khóa phiên**, còn dữ liệu phiên được mã hóa bằng **khóa đối xứng** để đảm bảo tốc độ.

- **`quickChecks` (thêm Câu 4):**
  - **Câu 4:** Trong quy trình giao tiếp 6 bước của HTTPS (`MMT.pdf` Mục 7.9), sau khi trình duyệt xác thực thành công chứng chỉ số của máy chủ Web, trình duyệt dùng khóa nào để mã hóa **khóa phiên đối xứng** trước khi gửi lên máy chủ?
    - A. Khóa riêng (Private Key) của máy chủ
    - B. Khóa công khai (Public Key) của máy chủ lấy từ chứng chỉ số **(Đáp án đúng)**
    - C. Khóa công khai của trình duyệt
    - D. Mật khẩu đăng nhập của người dùng
    - *Giải thích:* Client tạo khóa phiên đối xứng ngẫu nhiên, mã hóa bằng **Public Key của Server** (chỉ có Private Key của Server mới giải mã được), sau đó hai bên dùng khóa phiên đối xứng đó cho toàn bộ phiên truyền thông.

### Patch 2.4 — Thư điện tử (Mở rộng PGP)

- **`corePrinciples` (thay thế/mở rộng mục #8):**
  > 8. **Bảo mật tầng ứng dụng cho Email (`MMT.pdf` Mục 6.6 & 7.9, tr. 292, 369–371):** Thư điện tử là giao tiếp **một chiều** (người gửi và người nhận không cần trực tuyến đồng thời) nên không thể áp dụng trực tiếp SSL/TLS (vốn yêu cầu kết nối hai chiều). Do đó, bảo mật đầu–cuối cho Email dùng **PGP (Pretty Good Privacy)** hoặc **S/MIME**. **3 ứng dụng chính của PGP:** (1) Mã hóa email bảo mật nội dung, (2) Xác minh danh tính người gửi & toàn vẹn (chữ ký số — người nhận dùng Public Key của người gửi để kiểm tra), và (3) Mã hóa tệp lưu trữ trên thiết bị/cloud (thường dùng RSA). Lưu ý đặc thù trong giáo trình: PGP **không cung cấp công cụ khôi phục mật khẩu** nếu người dùng quên khóa bảo vệ.

- **`examTraps` (thêm):**
  > - Nhầm SSL/TLS có thể bảo vệ trực tiếp đầu–cuối cho toàn bộ luồng Email giữa người gửi và người nhận — vì Email giao tiếp một chiều nên phải dùng giao thức tầng ứng dụng chuyên biệt như **PGP** hoặc **S/MIME**.

---

## 2. Chương 3 (`3.7`) — Hoàn thiện chiều sâu SCTP & SSL/TLS (`MMT.pdf` Mục 6.4 & 6.6)

### Patch 3.7 — Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS

- **`corePrinciples` (mở rộng mục #3 & #4):**
  > 3. **Giao thức SCTP (`MMT.pdf` Mục 6.4, tr. 273–283):** Kết hợp độ tin cậy của TCP với bảo toàn ranh giới thông điệp (*message-oriented*) của UDP; hỗ trợ **đa luồng (multi-streaming)** tránh nghẽn đầu hàng đợi và **đa địa chỉ (multi-homing)** dự phòng đường truyền. Gói SCTP gồm **General Header 12 byte** (`Source Port` 16b, `Dest Port` 16b, `Verification Tag` 32b định danh liên kết, `Checksum CRC-32` 32b) theo sau là các `Control Chunks` (đứng trước) và `Data Chunks`. Trong mỗi `DATA Chunk` dùng 3 bộ số tách biệt: **`TSN`** (đánh số khối dữ liệu để truyền tin cậy, xác nhận bằng `SACK`), **`SI`** (Stream Identifier — định danh luồng) và **`SSN`** (Stream Sequence Number — thứ tự trong luồng; bỏ qua nếu bật cờ `U` không thứ tự). Thiết lập liên kết bằng **bắt tay 4 bước** (`INIT` $\rightarrow$ `INIT-ACK` kèm `COOKIE` chống SYN Flood $\rightarrow$ `COOKIE-ECHO` $\rightarrow$ `COOKIE-ACK`); **đóng liên kết bằng 3 bước (`SHUTDOWN` $\rightarrow$ `SHUTDOWN-ACK` $\rightarrow$ `SHUTDOWN-COMPLETE`) và không hỗ trợ nửa-đóng (half-close)** như TCP.
  > 4. **Bảo mật tầng giao vận SSL/TLS (`MMT.pdf` Mục 6.6, tr. 292–298):** Hoạt động giữa tầng Ứng dụng và giao thức hướng kết nối TCP (không dùng cho UDP hay giao tiếp 1 chiều như Email). Kiến trúc SSL gồm **4 giao thức con**: (1) **Handshake Protocol** (thương lượng bộ mật mã, xác thực chứng chỉ, tạo tham số bí mật), (2) **ChangeCipherSpec Protocol** (báo hiệu sẵn sàng chuyển sang dùng bộ khóa/mật mã vừa thương lượng), (3) **Alert Protocol** (báo lỗi hoặc sự kiện bất thường), và (4) **Record Protocol** (phân mảnh $\le 2^{14}\text{ byte}$, nén tùy chọn, gắn mã xác thực `MAC`, mã hóa đối xứng và đóng khung gửi xuống TCP). SSL phân biệt rõ **Phiên (Session)** (lưu thông tin chung dài hạn như Session ID, chứng chỉ, bộ mật mã, Master Secret) với **Kết nối (Connection)** (1 phiên có thể gồm nhiều kết nối đóng–mở lại mà không cần bắt tay xác thực lại từ đầu).

- **`quickFormulas` (thêm bảng tóm tắt):**

| Giao thức | Thành phần cốt lõi cần nhớ | Điểm phân biệt với TCP |
| --- | --- | --- |
| **SCTP** | General Header `12 B` (`Verification Tag`, `CRC-32`); `TSN` (truyền) vs `SI/SSN` (luồng) | Bắt tay **4 bước** (`COOKIE`); đóng **3 bước** (**không** half-close) |
| **SSL/TLS** | 4 giao thức con: `Handshake`, `ChangeCipherSpec`, `Alert`, `Record` | Phân biệt **Session** (lưu Master Secret) vs **Connection** |

- **`examTraps` (thêm):**
  > - Nhầm SCTP hỗ trợ đóng kết nối nửa-đóng (half-close) 4 bước như TCP — SCTP đóng liên kết bằng **3 bước** và **không hỗ trợ half-close**.
  > - Nhầm SSL/TLS chạy được trên UDP — theo `MMT.pdf` tr. 292, SSL/TLS yêu cầu tầng giao vận hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.
  > - Nhầm **Session** và **Connection** trong SSL là một — một **Session** có thể chứa nhiều **Connection** kế tiếp nhau dùng chung Master Secret.

- **`quickChecks` (thêm Câu 3):**
  - **Câu 3:** Trong giao thức SSL/TLS (`MMT.pdf` Mục 6.6), nhận định nào sau đây ĐÚNG về kiến trúc và hoạt động của SSL?
    - A. SSL gồm 4 giao thức con (`Handshake`, `ChangeCipherSpec`, `Alert`, `Record`) và phân biệt rõ Phiên (Session) với Kết nối (Connection) **(Đáp án đúng)**
    - B. SSL có thể chạy trực tiếp trên UDP để bảo vệ mọi gói tin không kết nối
    - C. SSL chỉ có duy nhất giao thức `Record` để mã hóa dữ liệu
    - D. Trong SSL, mỗi kết nối mới bắt buộc phải tạo một chứng chỉ số hoàn toàn mới
    - *Giải thích:* Kiến trúc SSL gồm 4 giao thức con (`Handshake`, `ChangeCipherSpec`, `Alert`, `Record`), chạy trên tầng giao vận hướng kết nối (TCP) và tách bạch Session với Connection.

---

## 3. Chương 4 (`4.5` & `4.7`) — Gộp giao thức IPv6, Tunneling `41` & Chi tiết IPsec (`MMT.pdf` Ch.5)

### Patch 4.5 — IPv6 & chuyển đổi IPv4/IPv6

- **`corePrinciples` (thêm mục #6):**
  > 6. **Hợp nhất giao thức phụ trợ & Tunneling IPv6 (`MMT.pdf` tr. 191–192, Câu 9–10 tr. 233):** Tầng mạng IPv4 có 3 giao thức phụ trợ gồm **`ICMPv4`** (báo lỗi/chẩn đoán), **`IGMP`** (quản lý nhóm Multicast) và **`ARP`** (phân giải IP $\rightarrow$ MAC); sang IPv6, cả 3 chức năng này được gộp/thay thế bởi một giao thức duy nhất là **`ICMPv6`**. Địa chỉ IPv6 Global Unicast (`2000::/3`) luôn có **3 bit đầu tiên là `001`**. Khi dùng kỹ thuật **Tunneling** đóng gói gói IPv6 bên trong gói IPv4, trường `Protocol` của Header IPv4 bọc ngoài mang giá trị **`41`**.

- **`quickFormulas` (thêm dòng):**
  > **Hợp nhất IPv6:** `ICMPv4 + IGMP + ARP` $\rightarrow$ **`ICMPv6`** | **3 bit đầu `2000::/3`:** `001` | **IPv6-in-IPv4 Tunnel:** IPv4 `Protocol = 41`.

### Patch 4.7 — Bảo mật tầng mạng (IPsec)

- **`corePrinciples` (bổ sung vào cuối mục #4 & #9):**
  > - *(Bổ sung vào #4)* Cửa sổ trượt chống phát lại (anti-replay window) trong IPsec có kích thước mặc định là **`64`**; bộ đếm `Sequence Number` dài 32 bit — khi chạm giới hạn $2^{32} - 1$ mà không được quay vòng, hai bên phải hủy SA cũ và thiết lập SA mới.
  > - *(Bổ sung vào #9)* Điểm khác biệt kỹ thuật quan trọng giữa AH và ESP: **AH xác thực cả các trường bất biến của IP Header** (như IP nguồn/đích, Protocol), còn **ESP không xác thực IP Header bên ngoài** (do đó ESP tương thích với NAT tốt hơn AH).

---

## 4. Chương 5 (`5.2`, `5.3`, `5.7`) — Khung HDLC/PPP & Sửa 2 lỗi hiển thị

### Patch 5.2 — Đóng khung và nhồi bit/byte (`MMT.pdf` Mục 4.3, tr. 135–139)

- **`corePrinciples` (mở rộng mục #5 & #6):**
  > 5. *(Bổ sung đầu mục #5)* Mỗi khung **HDLC** chứa tối đa **6 trường**: `Flag` (8b `01111110`), `Address`, `Control`, `Information` (vắng mặt ở S-frame), `FCS` (CRC-16/32) và `Flag` kết thúc (cờ kết thúc khung trước có thể dùng làm cờ mở đầu khung sau).
  > 6. *(Bổ sung cuối mục #6)* Trong khung **PPP**, trường `Address` luôn cố định `11111111` (broadcast), trường `Control` cố định `00000011` và byte thoát `ESC = 01111101`. Đặc biệt, **PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung** (chỉ phát hiện lỗi bằng FCS rồi hủy khung lỗi).

- **`examTraps` (thêm):**
  > - Nhầm PPP có cơ chế kiểm soát luồng và truyền lại khung theo số thứ tự như HDLC — theo `MMT.pdf` Mục 4.3.2, PPP **không cung cấp kiểm soát luồng và không đánh số thứ tự**.

### Hotfix hiển thị `5.3` & `5.7` (Sửa lỗi cú pháp Markdown/KaTeX)

- **Chuyên đề `5.3` (`quickFormulas`):**
  - *Sửa dòng Checksum:* `**Checksum 16-bit:** $C=\sim\left(\sum_i W_i\right)$ với phép cộng bù 1 và carry vòng; kiểm tra: $\sum_i W_i + C = \text{0xFFFF}$.` *(xóa dấu backtick bên trong `$...$`)*
- **Chuyên đề `5.7` (`quickFormulas`):**
  - *Sửa 2 dòng mẹo nhận diện MAC (bỏ `<strong>` bên trong backtick):*
    - `4`**`A`**`:30:...` → `A` (10, chẵn) ⇒ **Unicast**
    - `4`**`7`**`:20:...` → `7` (lẻ) ⇒ **Multicast**