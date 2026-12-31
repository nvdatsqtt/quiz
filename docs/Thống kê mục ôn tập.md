## I. Lưu ý Đặc biệt & Cơ cấu Đề thi Chính thức của Giảng viên

1. **Tính chất đề thi năm nay:** Ngân hàng **đề mới hoàn toàn**, giảng viên nhấn mạnh nhiều lần là **tương đối khó và phức tạp**, có nhiều **câu hỏi tình huống** (mất gói/sai thứ tự Seq–ACK, thiết kế tối ưu Subnet cho phòng máy/nhiều LAN) và hỏi **rất sâu vào chi tiết cấu trúc Header** (số trường, độ dài cố định, ý nghĩa từng cờ, vị trí từ bit/byte thứ bao nhiêu đến bao nhiêu).
2. **Phạm vi thi gồm đúng 5 Chương cốt lõi** (ôn theo chiều từ trên xuống như lúc học):
   - Chương 1: Tổng quan về mạng máy tính & Các mô hình mạng *(gộp Chương 1 + Chương 2 của sách [`MMT.pdf`](file:///mnt/Data-SSD/personal/quiz/docs/bai_giang/MMT.pdf))*.
   - Chương 2: Tầng Ứng dụng *(Chương 7 sách `MMT.pdf`)*.
   - Chương 3: Tầng Giao vận *(Chương 6 sách `MMT.pdf`)*.
   - Chương 4: Tầng Mạng *(Chương 5 sách `MMT.pdf`, **bao gồm cả mục 5.7 IPsec**)*.
   - Chương 5: Tầng Liên kết Dữ liệu *(Chương 4 sách `MMT.pdf`)*.
   - *(Lưu ý: Giảng viên **không** đưa Chương 3 Tầng Vật lý của sách hay phần cấu hình CLI Cisco vào 5 chương thi này).*
3. **Tỉ lệ phân bổ câu hỏi:** **Dàn đều 100% giữa 5 chương** (mỗi chương chiếm **20%**; trong ngân hàng đề của Học viện mỗi chương có quy mô ngang nhau khoảng 60–90 đến ~120 câu). Tuyệt đối không học lệch/bỏ chương.
4. **Thời lượng & Số câu dự kiến:** **40 câu / 40 phút** (trung bình **60 giây/câu**, ~8 câu/chương; thầy ghi chú hiện tài liệu ghi 40 câu – 40 phút và sẽ nhắn xác nhận lại lần cuối cho lớp).
5. **Tài liệu chuẩn duy nhất:** Bám sát quyển **Giáo trình Mạng Máy tính của Học viện** ([`docs/bai_giang/MMT.pdf`](file:///mnt/Data-SSD/personal/quiz/docs/bai_giang/MMT.pdf)) và bộ slide bài giảng.

---

## II. Danh mục Đầu mục Nội dung Cần Nghiên cứu (Theo 5 Chương Giảng viên Hệ thống)

### 1. Chương 1: Tổng quan về Mạng máy tính & Kiến trúc Phân tầng
- **Chuẩn hóa & Phân loại mạng:** Các chuẩn mạng và tài liệu **`RFC`**; phân loại theo phạm vi **`PAN` (Personal Area Network)**, **`LAN`**, **`MAN`**, **`WAN`**; mạng hệ thống phân tán (**Distributed Systems**); mạng doanh nghiệp (**Enterprise Networks**) và mạng riêng ảo (**`VPN`**).
- **Mô hình & Kiến trúc mạng hiện đại:** Mô hình tập trung (**`Centralized` / Client–Server**) vs mô hình ngang hàng (**`Peer-to-Peer / P2P`**); kiến trúc điều khiển mạng bằng phần mềm **`SDN` (Software-Defined Networking)**; các mô hình dịch vụ **`IaaS`**, **`PaaS`**, **`SaaS`**, **`NaaS` (Network as a Service)**.
- **Topology mạng *(Trọng tâm nhiều câu hỏi)*:** `Bus`, `Ring`, `Star`, `Mesh`, **`Hybrid`** — nắm khái niệm, **so sánh và phân biệt ưu/nhược điểm**, tốc độ/chi phí/độ tin cậy giữa các topo.
- **Kỹ thuật chuyển mạch & Hiệu năng:** So sánh ưu/nhược điểm **Chuyển mạch kênh (Circuit Switching)** vs **Chuyển mạch gói (Packet Switching)** và giải thích tại sao Internet chọn chuyển mạch gói; các thành phần **độ trễ (Delay)**, cách tính **hiệu suất truyền tin, thông lượng (Throughput), băng thông (Bandwidth)**; khái niệm **`QoS` (Quality of Service — Quản lý chất lượng dịch vụ)**.
- **Mô hình OSI & TCP/IP, Đóng gói PDU & Thiết bị:** Số tầng và tên/chức năng từng tầng trong **OSI (7 tầng)** & **TCP/IP**; nguyên lý đóng gói/bóc tách Header qua các tầng; tên gọi **PDU** từ trên xuống (`Data/Message` → `Segment/Datagram` → `Packet` → `Frame` → `Bit`); ánh xạ **thiết bị mạng theo từng tầng**; nhận diện cơ bản các giao thức (`HTTP`, `TCP`, `UDP`, `IP`, `Ethernet`) và phân biệt sơ bộ địa chỉ `MAC` vs `IP`, `TCP` vs `UDP`.

### 2. Chương 2: Tầng Ứng dụng (Application Layer)
- **Ánh xạ Giao thức – Port – Giao vận nền:** Biết chính xác dịch vụ nào chạy ở **Port mặc định nào** và dùng `TCP` hay `UDP`.
- **Khái niệm & Nguyên lý hoạt động các giao thức:** `HTTP`, `HTTPS`, `FTP`, `SMTP` (cùng POP3/IMAP), `SSH`, `TELNET`, `DNS`, `DHCP` / `DHCPv4`.
- **Chi tiết trong `HTTP`:** Hoạt động mặc định trên TCP; cơ chế **`Cookie`** là gì và giải quyết bài toán không trạng thái (Stateless) thế nào; các phương thức **`GET`, `POST`, `HEAD`**...
- **Chi tiết trong `DNS`:** Cấu trúc phân cấp và các loại **bản ghi tài nguyên (`RR`)**: `A`, `AAAA`, `MX`, `CNAME`, `NS`, `PTR`.
- **Chi tiết trong `DHCP` / `DHCPv4`:** Nguyên lý cấp phát động qua **4 bước `DORA`** (*Discover → Offer → Request → ACK*).
- **Luồng truy cập Web tổng hợp:** Toàn bộ quá trình từ khi gõ URL vào trình duyệt → phân giải qua `DNS` → thiết lập kết nối → gửi `HTTP Request` và nhận `HTTP Response`.

### 3. Chương 3: Tầng Giao vận (Transport Layer)
- **Khái niệm nền tảng:** `Port`, `Segment` (TCP), `Datagram` (UDP); ứng dụng nào chọn `TCP` hay `UDP`, ưu/nhược điểm và lý do chọn.
- **Cấu trúc sâu Header `TCP` & `UDP`:** Số trường, độ dài từng trường (bit/byte), phần cố định (**UDP 8 byte**, **TCP tối thiểu 20 byte**), trường **`Data Offset`**, vị trí bit/byte trong Header; **tên và ý nghĩa từng cờ điều khiển (Control Flags: `SYN`, `ACK`, `FIN`, `RST`, `PSH`, `URG`)**.
- **Truyền tin cậy & Xử lý lỗi:** Nguyên lý giao thức **`ARQ`**, **`Stop-and-Wait`** (và GBN/SR); cơ chế xử lý lỗi của `TCP` (so với `UDP` không xử lý lỗi).
- **Thời gian & Công thức tính:** Tốc độ đường truyền, **`RTT` (Round-Trip Time)**, **`RTO` (Retransmission Timeout)**, **`MSL` (Maximum Segment Lifetime)** và trạng thái `TIME_WAIT`.
- **Câu hỏi tình huống `Sequence Number` & `ACK` *(Giảng viên nhấn mạnh rất phức tạp)*:**
  - Cho chuỗi `Seq` bên gửi / số byte nhận được → tính chính xác giá trị **`ACK` kỳ vọng** bên nhận gửi trả *(ví dụ nhận đủ 500 byte đầu từ byte 1 → mong chờ `ACK = 501`)*.
  - Tình huống mất gói / đến sai thứ tự: *Đang chờ gói/byte thứ $N$ nhưng nhận được $N+1$ thì xử lý thế nào, gửi ACK bao nhiêu, truyền lại bao nhiêu bit/byte?*
- **Kiểm soát luồng (Flow Control):** Cơ chế cửa sổ nhận **`Receive Window` (`rwnd`)**.

### 4. Chương 4: Tầng Mạng (Network Layer)
- **Tổng quan & Cấu trúc sâu Header `IPv4` / `IPv6`:** Thành phần, nhiệm vụ tầng mạng; đóng gói gói tin IP; **từng trường và vị trí bit/byte trong Header `IPv4` (20–60B: `HLEN`, `Header Checksum`, `Protocol`...) và Header `IPv6` (40B cố định: vị trí trường `Next Header`, `Hop Limit`...)**.
- **Địa chỉ `IPv4` & Tối ưu Chia mạng con (Subnetting / CIDR / VLSM):**
  - Từ IP kèm `/24`, `/26`, `/28`... xác định **Network ID**, **Host range**, **Broadcast**, số mạng con và số host biểu diễn được.
  - **Bài toán tình huống thiết kế tối ưu:** Cấp cho **3 mạng LAN** chia thế nào; phòng máy có **5, 10, 100 hoặc 1000 máy** thì chọn Subnet nào tối ưu nhất (lấy bao nhiêu bit mạng, bao nhiêu bit host).
  - Các địa chỉ đặc biệt: **`Broadcast`**, **`Default Gateway`**, các địa chỉ IPv4 mặc định (`0.0.0.0`, `127.0.0.1`, `255.255.255.255`).
- **Địa chỉ `IPv6`:** Định dạng 128-bit Hex và **nguyên tắc rút gọn địa chỉ IPv6** (bỏ số `0` đầu nhóm, quy tắc dùng `::` duy nhất 1 lần).
- **Định tuyến & Router:** Hoạt động và các thông số trên **Router**, hành trình gói tin đi qua các Router; định tuyến tĩnh vs động; thuật toán **`Bellman-Ford`** ( và Dijkstra), giao thức **`RIP`**, **`OSPF`**.
- **Giao thức nâng cao / Bảo mật tầng mạng:** Nguyên tắc hoạt động của **`IPsec`** (Mục 5.7 sách `MMT.pdf`: chế độ *Transport* vs *Tunnel*, giao thức *AH* vs *ESP*, *SA/SP*, *VPN IPsec*).

### 5. Chương 5: Tầng Liên kết Dữ liệu (Data Link Layer)
- **Phạm vi & Chức năng:** Phạm vi truyền **nút-đến-nút (`node-to-node / hop-to-hop`)** (phân biệt với tiến trình–tiến trình); tên PDU là **`Data Frame`**; điều khiển luồng (**`Flow Control`**) và giao thức **`Stop-and-Wait`**.
- **Kiểm soát lỗi *(Trọng tâm nhiều câu hỏi)*:**
  - **Khoảng cách `Hamming`** ($d_{\min}$, điều kiện phát hiện và sửa lỗi).
  - **Mã kiểm tra `CRC`** *(Giảng viên lưu ý đặc biệt: **"rất nhiều câu liên quan đến CRC"** — bản chất đa thức sinh $G(x)$, bậc $r$, chia modulo-2/XOR tìm FCS, điều kiện không phát hiện được lỗi khi $E(x)$ chia hết cho $G(x)$ như trong [`ch02.pptx`](file:///mnt/Data-SSD/personal/quiz/docs/bai_giang/ch02.pptx) Slide 33–45)*.
- **Đa truy cập kênh truyền:**
  - Mạng **`ALOHA`** (Pure & Slotted): thuộc công thức **thông lượng** ($S = Ge^{-2G}$, $S = Ge^{-G}$), thời gian truyền khung $T_{fr}$, thời gian trễ và **khoảng thời gian dễ bị đụng độ va chạm (`Vulnerable Time`: $2T_{fr}$ với Pure ALOHA, $T_{fr}$ với Slotted ALOHA — Slide 66–67 `ch02.pptx`)**.
  - Phương pháp **`CSMA`** và cơ chế **`CSMA/CA`** (cùng `CSMA/CD`).
- **Ethernet, Địa chỉ `MAC`, `ARP` & Thiết bị:** Địa chỉ `MAC` 48-bit và cách nhận diện **`Unicast`, `Multicast`, `Broadcast`** trong Ethernet; giao thức **`ARP`**; phân biệt các thiết bị **`Hub`, `Repeater`, `Access Point`, `NIC`, `Switch`**.

---
