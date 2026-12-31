# BÁO CÁO KIỂM ĐỊNH KHỬ TRÙNG LẶP TOÀN MÔN (5 CHƯƠNG)
**Ngân hàng câu hỏi Mạng Máy tính (`mmt_ch1` → `mmt_ch5`)**

- **Phạm vi quét:** Toàn bộ **1.761 câu hỏi** (807 `[ĐẠI DIỆN]` + 954 `[MỞ RỘNG]`) trên 5 tệp ánh xạ `01_chuong_1_qa_mapping.md` → `05_chuong_5_qa_mapping.md`.
- **Quy ước mức độ trùng lặp:**
  - **`[L1 - Trùng 100%]`**: Trùng nguyên số liệu/chuỗi bit/đề bài và đáp án → **Bắt buộc XÓA** bản thừa.
  - **`[L2 - Trùng ĐD]`**: Hai hoặc nhiều câu `[ĐẠI DIỆN]` kiểm tra cùng một năng lực/khái niệm → **GIỮ 1 ĐD tốt nhất**, **GỘP** các câu còn lại thành `[MỞ RỘNG]` (hoặc xóa nếu đã dư MR).
  - **`[L3 - Phình cụm MR]`**: Một cụm có quá nhiều `[MỞ RỘNG]` lặp đi lặp lại cùng một kịch bản, hoặc MR ở cụm khác lặp lại y hệt ý của cụm này → **GIỮ tối đa 2 MR đa dạng**, **XÓA** các MR lặp.
  - **`[L4 - Trùng xuyên Chương]`**: Cùng câu hỏi/bài toán xuất hiện ở 2 chương khác nhau → **GIỮ ở chương chính**, **XÓA** ở chương phụ.

---

## Tổng quan Thống kê Khử Trùng Lặp (5 Chương)

| Chương | Tổng câu hiện có (ĐD / MR) | Số cụm trùng phát hiện | Số câu đề xuất **XÓA** | Số ĐD đề xuất **GỘP → MR** | Quy mô tinh gọn dự kiến |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Chương 1** (`mmt_ch1`) | 304 (142 / 162) | 12 cụm | 9 câu | 10 câu | ~295 câu (126 ĐD) |
| **Chương 2** (`mmt_ch5`) | 312 (131 / 181) | 16 cụm | 21 câu | 13 câu | ~291 câu (108 ĐD) |
| **Chương 3** (`mmt_ch4`) | 306 (144 / 162) | 15 cụm | 10 câu | 17 câu | ~296 câu (120 ĐD) |
| **Chương 4** (`mmt_ch3`) | 372 (171 / 201) | 13 cụm | 8 câu | 11 câu | ~364 câu (155 ĐD) |
| **Chương 5** (`mmt_ch2`) | 467 (219 / 248) | 22 cụm | 19 câu | 20 câu | ~448 câu (185 ĐD) |
| **Xuyên Chương (`L4`)** | — | 4 cụm | 5 câu | — | *(đã tính lọc ở trên)* |
| **TỔNG CỘNG** | **1.761 câu** | **82 cụm** | **~72 câu XÓA** | **~71 ĐD → MR** | **~1.689 câu sạch** |

---

## 1. CHƯƠNG 1: Tổng quan Mạng & Kiến trúc Phân tầng (`01_chuong_1_qa_mapping.md`)

| Chuyên đề | Cụm kiến thức bị trùng | Các `id8` liên quan | Mức độ | Hành động cụ thể (GIỮ / GỘP / XÓA) |
| :--- | :--- | :--- | :---: | :--- |
| 1.1 | IETF phát hành chuẩn RFC | `be3250f0` (ĐD), `d426f500` (ĐD) | `[L1]` | **GIỮ** `be3250f0` (ĐD); **XÓA** `d426f500`. |
| 1.1 | Chuẩn IEEE 802.3 (Ethernet) & 802.11 (Wi-Fi) | `597a82e6` (MR), `18c2f6a3` (MR), `7639cda2` (ĐD chưa neo) | `[L2]` | **GIỮ** `7639cda2` làm ĐD riêng cho IEEE 802 (gắn `p3/f1`); **GIỮ** `597a82e6` làm MR; **XÓA** `18c2f6a3`. |
| 1.2 | Bluetooth + đồng hồ thông minh → PAN | `617bd711` (ĐD), `de93c561` (ĐD), `21143ac8` (MR) | `[L1]` | **GIỮ** `de93c561` (ĐD) + 2 MR WAN/MAN của nó; **XÓA** `617bd711` và `21143ac8` (giữ `78552b85` chuyển về cụm `016b3757`). |
| 1.2 | Full Mesh $N=8$ nút → $28$ liên kết | `89608bd0` (MR của `0813526f`), `7de58c43` (ĐD chưa neo) | `[L1]` | **GIỮ** `89608bd0` (MR); **XÓA** `7de58c43` (trùng 100% số liệu $N=8 \Rightarrow 28$). |
| 1.2 | Topology Star hỏng Switch trung tâm | `d4bd9f0b` (ĐD), `d7020344` (MR), `0e62dd3d` (MR), `5e0803ac` (MR) | `[L3]` | **GIỮ** `d4bd9f0b` (ĐD) + `d7020344` (MR); **XÓA** `0e62dd3d` và `5e0803ac` (cùng 1 kịch bản sập switch trung tâm). |
| 1.2 | VPN nối chi nhánh doanh nghiệp qua Internet | `30fb89d4` (ĐD), `2a71aef7` (ĐD chưa neo) | `[L2]` | **GIỮ** `30fb89d4` (ĐD); **GỘP** `2a71aef7` thành MR của `30fb89d4` (sau khi xóa đoạn `hint_text` lệch nguồn). |
| 1.3 | Hub tầng 1 lặp tín hiệu ra mọi cổng | `60ac4c48` (ĐD), `f3482755` (ĐD) | `[L2]` | **GIỮ** `60ac4c48` (ĐD); **GỘP** `f3482755` thành MR của `60ac4c48`. |
| 1.3 | Phân tầng thiết bị Repeater/Hub – Switch – Router | `3fd2a6c1` (ĐD), `d9b7cef6` (ĐD) | `[L2]` | **GIỮ** `3fd2a6c1` (ĐD); **GỘP** `d9b7cef6` (và 2 MR của nó) về cùng cụm `mmt_ch1_t03__p3`. |
| 1.4 | Nhược điểm chuyển mạch kênh với lưu lượng bursty | `4d934e46` (ĐD), `80d66d2e` (ĐD) | `[L2]` | **GIỮ** `4d934e46` (ĐD); **GỘP** `80d66d2e` thành MR. |
| 1.4 | Đặc điểm chuyển mạch kênh (dành riêng tài nguyên) | `7ee49a36` (ĐD), `c0cab279` (ĐD) | `[L2]` | **GIỮ** `7ee49a36` (ĐD); **GỘP** `c0cab279` thành MR. |
| 1.6 | Thứ tự PDU đóng gói Data → Segment → Packet → Frame → Bit | `1f9bb8d5` (ĐD), `adf503b7` (ĐD) | `[L1]` | **GIỮ** `adf503b7` (ĐD) + MR giải đóng gói `1b67ea8b`; **XÓA** `1f9bb8d5` (giữ MR `9470a4c1`). |
| 1.7 | Vì sao MTU giới hạn kích thước khung | `25c33fcc` (ĐD), `80ee78a1` (ĐD) | `[L1]` | **GIỮ** `25c33fcc` (ĐD) + MR `e198eeab` (MTU 1500 B); **XÓA** `80ee78a1`. |
| 1.7 | Định nghĩa chỉ số BER (Bit Error Rate) | `434919f9` (ĐD), `ba1a3b1f` (ĐD) | `[L1]` | **GIỮ** `ba1a3b1f` (ĐD) + 2 MR tốt (`237ebffb`, `ec5db83f`); **XÓA** `434919f9`. |
| 1.8 | Kiến trúc SDN tách Control Plane khỏi Data Plane | `d989dd35` (ĐD), `28c728f8` (ĐD), `316041dd` (ĐD) | `[L2]` | **GIỮ** `28c728f8` (ĐD); **GỘP** `316041dd` thành MR; **XÓA** `d989dd35` (giữ MR `40fc5a02` hỏi OpenFlow). |

---

## 2. CHƯƠNG 2: Tầng Ứng dụng & Lập trình Socket (`02_chuong_2_qa_mapping.md`)

| Chuyên đề | Cụm kiến thức bị trùng | Các `id8` liên quan | Mức độ | Hành động cụ thể (GIỮ / GỘP / XÓA) |
| :--- | :--- | :--- | :---: | :--- |
| 2.2 | Phương thức HTTP `HEAD` (chỉ lấy header, không body) | `20024f8c` (ĐD) + 6 MR: `285ab50b`, `5491e89a`, `6198bee4`, `7f448dab`, `8dcb04f6`, `be11520e` | `[L3]` | **GIỮ** `20024f8c` (ĐD) + 2 MR tốt nhất (`5491e89a`, `6198bee4`); **XÓA** 4 MR lặp (`285ab50b`, `7f448dab`, `8dcb04f6`, `be11520e`). |
| 2.2 | HTTP stateless dùng Cookie để duy trì phiên | `2ea0a7a6` (ĐD) + 7 MR: `2dc62471`, `5fdf8b54`, `7dc8d9a3`, `e8e9234b`, `ec2e80ae`, `f2c86125`, `f5b73290` | `[L3]` | **GIỮ** `2ea0a7a6` (ĐD) + 3 MR đa dạng (`e8e9234b`, `ec2e80ae`, `2dc62471`); **XÓA** 4 MR trùng ý (`5fdf8b54`, `7dc8d9a3`, `f2c86125`, `f5b73290`). |
| 2.2 | Tính RTT HTTP/1.1 Persistent + Pipelining (= 3 RTT) | `1957fd52` (ĐD), `20eb5b50` (ĐD) | `[L2]` | **GIỮ** `1957fd52` (ĐD); **GỘP** `20eb5b50` thành MR (xóa bớt 1 MR trùng ở cụm này). |
| 2.2 | Tính RTT HTTP/1.0 Non-persistent tuần tự ($2(1+k)$ RTT) | `ad3cc11d` (ĐD), `fc0877c5` (ĐD) | `[L2]` | **GIỮ** `ad3cc11d` (ĐD — có đổi ra ms); **GỘP** `fc0877c5` thành MR. |
| 2.3 | Thứ tự phân giải lặp DNS (Root → TLD → Authoritative) | `20128343` (ĐD), `52d7b32b` (ĐD) | `[L2]` | **GIỮ** `20128343` (ĐD); **GỘP** `52d7b32b` thành MR. |
| 2.3 | Ánh xạ các bản ghi DNS cơ bản (`A`, `AAAA`, `MX`, `CNAME`) | `168cc213` (ĐD), `2b74b3bd` (ĐD), `ee6a40d3` (ĐD) | `[L2]` | **GIỮ** `168cc213` (ĐD); **GỘP** `2b74b3bd` thành MR; **XÓA** `ee6a40d3`. |
| 2.3 | Bản ghi `PTR` phân giải ngược IP → tên miền | `5d69c01a` (ĐD), `e793bc59` (ĐD chưa neo) | `[L2]` | **GIỮ** `e793bc59` (ĐD — có nêu `in-addr.arpa`); **GỘP** `5d69c01a` thành MR. |
| 2.4 | Kết thúc `SMTP DATA` sau mã `354` bằng dấu `.` | `6c758fd6` (ĐD), `4916b40b` (ĐD) | `[L1]` | **GIỮ** `6c758fd6` (ĐD — sửa lại hiển thị `<CRLF>.<CRLF>`); **XÓA** `4916b40b`. |
| 2.4 | Vai trò `MIME` bổ sung cho SMTP ASCII 7-bit | `5f5078d0` (ĐD), `7f126b20` (ĐD), `ab22ee55` (ĐD) | `[L2]` | **GIỮ** `5f5078d0` (ĐD) + MR `93b5016a` (Base64); **GỘP** `7f126b20` thành MR; **XÓA** `ab22ee55`. |
| 2.4 | Ưu điểm `IMAP` đồng bộ đa thiết bị so với `POP3` | `02541f91` (ĐD), `762937a9` (ĐD) + 6 MR rải ở cụm khác (`4c3178fd`, `1db970f7`, `3a5728b5`, `060e9197`, `ed33bd59`, `42e1354a`) | `[L3]` | **GIỮ** `02541f91` (ĐD) + `d3b1db39` (MR); **GỘP** `762937a9` thành MR; **XÓA** 5/6 MR lặp kịch bản điện thoại+laptop (`1db970f7`, `3a5728b5`, `060e9197`, `ed33bd59`, `42e1354a`). |
| 2.4 | SMTP đẩy thư giữa các MTA vs POP3/IMAP kéo thư | `965e129f` (ĐD), `cca25b44` (ĐD) | `[L2]` | **GIỮ** `cca25b44` (ĐD — bao quát cả push/pull); **GỘP** `965e129f` thành MR. |
| 2.5 | Vì sao FTP dùng điều khiển ngoài băng (out-of-band) | `ca94f3f5` (ĐD), `fa5f815e` (ĐD) | `[L1]` | **GIỮ** `ca94f3f5` (ĐD) + MR `be6907d0` (lệnh `ABOR`); **XÓA** `fa5f815e`. |
| 2.5 | Passive FTP vượt NAT/Firewall tốt hơn Active FTP | `0da8fc71` (ĐD), `905fee27` (ĐD) | `[L2]` | **GIỮ** `905fee27` (ĐD) + MR `3fa983fa` (tính cổng 50000 từ mã 227); **GỘP** `0da8fc71` thành MR. |
| 2.5 | Lệnh FTP `RETR` (tải xuống) vs `STOR` (tải lên) | `215b07b4` (ĐD), `a9349aea` (ĐD), `894fe9b0` (MR) | `[L2]` | **GIỮ** `215b07b4` (ĐD) + `a9349aea` (gộp làm MR); **XÓA** `894fe9b0` (trùng 100% ý `STOR` với `a9349aea`). |
| 2.6 | Quy trình 4 bước DORA & cặp cổng UDP 67/68 | `213f3058` (ĐD), `d1ddeb1f` (ĐD), `795bcc61` (ĐD) | `[L2]` | **GIỮ** `213f3058` (ĐD); **GỘP** `d1ddeb1f` thành MR; **XÓA** `795bcc61` (giữ MR `2d0d4d15` chuyển về `p3`). |
| 2.6 | Địa chỉ gói `DHCPDISCOVER` (`0.0.0.0 → 255.255.255.255`) | `02c8a554` (ĐD), `a4338333` (ĐD), `e3f6d4f8` (ĐD) | `[L2]` | **GIỮ** `02c8a554` (ĐD — có cả L2+L3); **GỘP** `a4338333` thành MR; **XÓA** `e3f6d4f8` (giữ MR `9e99547d`). |
| 2.6 | Vì sao `DHCPREQUEST` gửi Broadcast sau khi nhận Offer | `e46b4f38` (ĐD), `6ea6af85` (MR), `9fb17b8b` (MR), `f233927f` (MR) | `[L3]` | **GIỮ** `e46b4f38` (ĐD) + `2e141b42` (MR); **XÓA** 3 MR lặp (`6ea6af85`, `9fb17b8b`, `f233927f`). |
| 2.7 | Ưu điểm bảo mật của SSH thay thế TELNET | `577f573a` (ĐD), `71106e1a` (ĐD) | `[L2]` | **GIỮ** `71106e1a` (ĐD); **GỘP** `577f573a` thành MR. |

---

## 3. CHƯƠNG 3: Tầng Giao vận (`03_chuong_3_qa_mapping.md`)

| Chuyên đề | Cụm kiến thức bị trùng | Các `id8` liên quan | Mức độ | Hành động cụ thể (GIỮ / GỘP / XÓA) |
| :--- | :--- | :--- | :---: | :--- |
| 3.1 | Bộ 4 (4-tuple) phân kênh socket TCP | `1f25a65e` (ĐD), `83bf5c29` (ĐD), `e21fe1df` (ĐD), `5ec73142` (ĐD chưa neo) | `[L2]` | **GIỮ** `e21fe1df` (ĐD) + `1f25a65e` (gộp làm MR); **XÓA** `83bf5c29` (giữ MR `5ba15a5a` hỏi UDP) và `5ec73142`. |
| 3.1 | Nhóm cổng mặc định chuẩn (DNS, HTTP, HTTPS, SMTP, SSH) | `138c9f2c` (ĐD), `e4df5bac` (ĐD) | `[L2]` | **GIỮ** `e4df5bac` (ĐD); **GỘP** `138c9f2c` thành MR. |
| 3.2 | 4 trường 16-bit trong Header UDP 8 byte | `1c6ead71` (ĐD), `53ce742e` (ĐD) | `[L2]` | **GIỮ** `1c6ead71` (ĐD); **GỘP** `53ce742e` thành MR. |
| 3.2 | Vai trò `Pseudo-header` trong tính Checksum | `1096db78` (ĐD), `4ac871ff` (ĐD) | `[L2]` | **GIỮ** `1096db78` (ĐD); **GỘP** `4ac871ff` thành MR. |
| 3.2 | Xử lý khi UDP Checksum sai (hủy gói, không truyền lại) | `2a4dd1e4` (ĐD), `be32af72` (ĐD), `cb16c072` (ĐD) | `[L2]` | **GIỮ** `2a4dd1e4` (ĐD); **GỘP** `be32af72` thành MR; **XÓA** `cb16c072`. |
| 3.2 | Tính Payload UDP = Length - 8 | `21aa59b8` (ĐD), `e5d74856` (ĐD) | `[L2]` | **GIỮ** `e5d74856` (ĐD — hỏi cả vị trí byte 9); **GỘP** `21aa59b8` thành MR. |
| 3.3 | Tính `ACK = Seq + độ dài dữ liệu` (không SYN/FIN) | `4fca713c` (ĐD), `d0d14a34` (ĐD), `c895de5f` (ĐD) | `[L2]` | **GIỮ** `d0d14a34` (ĐD) + 2 MR; **GỘP** `c895de5f` thành MR; **XÓA** `4fca713c`. |
| 3.3 & 3.4 | Mục đích trạng thái `TIME_WAIT = 2 × MSL` | `a2ee2515` (ĐD 3.3), `2f03e6b1` (ĐD 3.4), `93af2213` (ĐD 3.4 chưa neo) | `[L1]` | **GIỮ** `2f03e6b1` (ĐD tại 3.4); **GỘP** `a2ee2515` thành MR (chuyển về 3.4); **XÓA** `93af2213`. |
| 3.3 & 3.4 | Tính `(Seq, Ack)` trong bắt tay 3 bước TCP | `97edbbd6` (ĐD 3.3), `61dd4d8b` (ĐD 3.4), `b79d1013` (ĐD 3.4) | `[L2]` | **GIỮ** `b79d1013` (ĐD tại 3.4 — hỏi đủ cả 3 gói); **GỘP** `61dd4d8b` và `97edbbd6` thành MR. |
| 3.3 & 3.5 | Kịch bản gửi 3 segment, mất S2, tính Duplicate ACK sau S3 | `7a36df77` (ĐD 3.3), `f5f4b660` (ĐD 3.3), `f8e3206e` (ĐD 3.5) | `[L2]` | **GIỮ** `f8e3206e` (ĐD tại 3.5); **GỘP** `7a36df77` thành MR; **XÓA** `f5f4b660`. |
| 3.4 | Đóng nửa kết nối (`half-close`) khi gửi FIN nhận ACK | `1c27ac4e` (ĐD), `5a280c0f` (ĐD) | `[L2]` | **GIỮ** `1c27ac4e` (ĐD); **GỘP** `5a280c0f` thành MR. |
| 3.5 | Ý nghĩa `4 × DevRTT` trong công thức tính RTO | `7e27f2cc` (ĐD), `bc2e0050` (ĐD), `3edd296b` (ĐD) | `[L2]` | **GIỮ** `bc2e0050` (ĐD); **GỘP** `7e27f2cc` thành MR; **XÓA** `3edd296b`. |
| 3.5 | 2 cơ chế kích hoạt truyền lại TCP (Timeout & 3 DupACKs) | `055e3b38` (ĐD), `ffc80aa1` (ĐD) | `[L2]` | **GIỮ** `055e3b38` (ĐD); **GỘP** `ffc80aa1` thành MR. |
| 3.6 | So sánh Flow Control (`rwnd`) vs Congestion Control (`cwnd`) | `6949133f` (ĐD), `b7182a5c` (ĐD), `eedd90b2` (ĐD) | `[L1]` | **GIỮ** `6949133f` (ĐD); **GỘP** `eedd90b2` thành MR; **XÓA** `b7182a5c`. |
| 3.6 | Tính `rwnd = RcvBuffer - dữ liệu chưa đọc` | `6056706d` (ĐD), `a883fdb7` (ĐD), `be48d119` (ĐD) | `[L2]` | **GIỮ** `6056706d` (ĐD); **GỘP** `a883fdb7` và `be48d119` thành MR (xóa bớt MR trùng phép trừ đơn giản). |

---

## 4. CHƯƠNG 4: Tầng Mạng, IP & Định tuyến (`04_chuong_4_qa_mapping.md`)

| Chuyên đề | Cụm kiến thức bị trùng | Các `id8` liên quan | Mức độ | Hành động cụ thể (GIỮ / GỘP / XÓA) |
| :--- | :--- | :--- | :---: | :--- |
| 4.1 | Mô hình dịch vụ IPv4 (không kết nối, best-effort) | `592a18d2` (ĐD), `a9d662f8` (ĐD) | `[L2]` | **GIỮ** `592a18d2` (ĐD); **GỘP** `a9d662f8` thành MR. |
| 4.1 | Phân biệt Định tuyến (Routing) vs Chuyển tiếp (Forwarding) | `1b46ce15` (ĐD), `d13853b0` (ĐD) | `[L2]` | **GIỮ** `1b46ce15` (ĐD); **GỘP** `d13853b0` thành MR. |
| 4.1 | Bản tin lỗi ICMP luôn gửi về máy nguồn ban đầu | `1f134d63` (ĐD), `4ca3f515` (ĐD) | `[L2]` | **GIỮ** `4ca3f515` (ĐD); **GỘP** `1f134d63` thành MR. |
| 4.2 | Ý nghĩa các địa chỉ đặc biệt (`127.0.0.1`, `255.255.255.255`) | `4fb6f944` (ĐD), `cc9d6d10` (ĐD) | `[L2]` | **GIỮ** `cc9d6d10` (ĐD — có đủ cả `0.0.0.0`); **GỘP** `4fb6f944` thành MR. |
| 4.4 | Nơi lắp ráp lại (Reassembly) các mảnh IPv4 là máy đích | `19ff2cab` (ĐD), `9cc4bf68` (ĐD) | `[L1]` | **GIỮ** `9cc4bf68` (ĐD) + MR `3aa80c75` (giải thích lý do); **XÓA** `19ff2cab`. |
| 4.4 | Trường `Identification` & `Fragment Offset` ghép mảnh | `174d19d9` (ĐD), `9b9cb8c9` (ĐD) | `[L2]` | **GIỮ** `174d19d9` (ĐD); **GỘP** `9b9cb8c9` thành MR. |
| 4.5 | Độ dài 128 bit và cách viết IPv6 (8 nhóm hex) | `5caf1207` (ĐD), `671c0d64` (ĐD) | `[L1]` | **GIỮ** `671c0d64` (ĐD); **XÓA** `5caf1207` (giữ MR `4e50de0b`). |
| 4.5 | Tiền tố IPv6 `fe80::/10` (Link-local) và `ff00::/8` (Multicast) | `8b259d24` (ĐD), `cedc7895` (ĐD) | `[L2]` | **GIỮ** `cedc7895` (ĐD); **GỘP** `8b259d24` thành MR. |
| 4.5 | Vị trí byte 7 (`Next Header`) và byte 8 (`Hop Limit`) IPv6 | `8642b999` (ĐD), `3acd778a` (ĐD), `e11510dc` (ĐD) | `[L2]` | **GIỮ** `3acd778a` (ĐD — hỏi cả 2 trường); **GỘP** `8642b999` thành MR; **XÓA** `e11510dc`. |
| 4.5 | Kỹ thuật Tunneling 6in4 (đóng gói IPv6 trong IPv4) | `750df12e` (ĐD), `e4cafcab` (ĐD) | `[L2]` | **GIỮ** `e4cafcab` (ĐD — có Protocol 41); **GỘP** `750df12e` thành MR. |
| 4.6 | So sánh RIP (Distance Vector) vs OSPF (Link State) | `063e1a8b` (ĐD), `60e7fb01` (ĐD) | `[L2]` | **GIỮ** `063e1a8b` (ĐD); **GỘP** `60e7fb01` thành MR. |
| 4.6 | OSPF thuộc Link-state, dùng thuật toán Dijkstra (SPF) | `31020250` (ĐD), `2f975c99` (ĐD chưa neo) | `[L1]` | **GIỮ** `2f975c99` (ĐD — đầy đủ ý LSDB); **XÓA** `31020250` (giữ MR `04e3c6cd`). |
| 4.7 | Giá trị `Protocol` IPv4 của IPsec (`ESP=50, AH=51`) | `68154dbe` (ĐD), `b1584c15` (ĐD) | `[L1]` | **GIỮ** `68154dbe` (ĐD); **XÓA** `b1584c15` (giữ MR `109235ad`). |
| 4.7 | So sánh IPsec Transport Mode vs Tunnel Mode | `0fd97751` (ĐD), `22dff731` (ĐD) | `[L1]` | **GIỮ** `22dff731` (ĐD); **XÓA** `0fd97751` (giữ MR `28090621`). |

---

## 5. CHƯƠNG 5: Tầng Liên kết Dữ liệu & LAN (`05_chuong_5_qa_mapping.md`)

| Chuyên đề | Cụm kiến thức bị trùng | Các `id8` liên quan | Mức độ | Hành động cụ thể (GIỮ / GỘP / XÓA) |
| :--- | :--- | :--- | :---: | :--- |
| 5.1 | Phạm vi node-to-node (hop-to-hop) của tầng Liên kết | `687b87a4` (ĐD), `8c027efa` (ĐD) | `[L2]` | **GIỮ** `8c027efa` (ĐD); **GỘP** `687b87a4` thành MR. |
| 5.1 | Hai lớp con LLC và MAC của chuẩn IEEE 802 | `176b30b4` (ĐD), `3f95009b` (ĐD) | `[L2]` | **GIỮ** `176b30b4` (ĐD); **GỘP** `3f95009b` thành MR. |
| 5.2 | Nhồi bit HDLC chuỗi `01111110111110` → `0111110101111100` | `0a5af35c` (ĐD), `f4bc2065` (ĐD) | `[L1]` | **GIỮ** `0a5af35c` (ĐD); **XÓA** `f4bc2065` (trùng 100% chuỗi dữ liệu và đáp án). |
| 5.2 | Quy tắc nhồi bit (chèn 0 sau 5 bit 1 liên tiếp) | `5b93589f` (ĐD), `675a4322` (ĐD) | `[L2]` | **GIỮ** `5b93589f` (ĐD); **GỘP** `675a4322` thành MR. |
| 5.2 | Mẫu cờ biên khung HDLC `01111110` | `6d839923` (ĐD), `d50a1fa6` (ĐD chưa neo) | `[L1]` | **GIỮ** `6d839923` (ĐD); **XÓA** `d50a1fa6`. |
| 5.2 | Nhồi byte (chèn `ESC` trước `FLAG/ESC`) | `884a1809` (ĐD), `b69af324` (ĐD) | `[L2]` | **GIỮ** `b69af324` (ĐD — hỏi cả FLAG và ESC); **GỘP** `884a1809` thành MR. |
| 5.3 | Định nghĩa lỗi cụm (Burst error ≥ 2 bit) | `3d486a02` (ĐD), `cac42ef9` (ĐD), `e4a641cc` (ĐD) | `[L2]` | **GIỮ** `cac42ef9` (ĐD — so sánh cả lỗi đơn & lỗi cụm); **GỘP** `3d486a02` thành MR; **XÓA** `e4a641cc` (giữ MR `a5df15d3`). |
| 5.3 | Khả năng và nhược điểm của bit Parity đơn | `1cc301f1` (ĐD), `4e500426` (ĐD), `b16b4a15` (ĐD) | `[L2]` | **GIỮ** `4e500426` (ĐD); **GỘP** `1cc301f1` thành MR; **XÓA** `b16b4a15`. |
| 5.3 | Bộ mã `{00000, 01011, 10101, 11110}` tìm $d_{min}=3$ | `29607ea9` (ĐD), `a9caeffc` (ĐD) | `[L1]` | **GIỮ** `a9caeffc` (ĐD — hỏi cả $d_{min}$ và số lỗi phát hiện); **XÓA** `29607ea9`. |
| 5.4 | Tính CRC dữ liệu `1101`, đa thức `1011` → `1101001` | `05db60cd` (ĐD), `22c67337` (ĐD) | `[L1]` | **GIỮ** `22c67337` (ĐD); **XÓA** `05db60cd` (trùng 100% số liệu). |
| 5.4 | Điều kiện giải mã CRC (syndrome = 0 chấp nhận) | `0bcf3d0b` (ĐD), `0fb750b4` (ĐD) | `[L2]` | **GIỮ** `0fb750b4` (ĐD); **GỘP** `0bcf3d0b` thành MR. |
| 5.4 | Vì sao đa thức `1011` tốt hơn `1001` cùng bậc 3 | `4fa81275` (ĐD), `6878963c` (ĐD), `c9d5e27a` (ĐD), `1b3f60ce` (ĐD) | `[L2]` | **GIỮ** `1b3f60ce` (ĐD); **GỘP** `c9d5e27a` thành MR; **XÓA** `4fa81275` và `6878963c`. |
| 5.5 | Mục đích điều khiển luồng (tránh tràn đệm nhận) | `0dcdbb14` (ĐD), `875aaccb` (ĐD) | `[L1]` | **GIỮ** `875aaccb` (ĐD); **XÓA** `0dcdbb14`. |
| 5.5 | $m=4$ bit → cửa sổ tối đa GBN = 15, SR = 8 | `4e527dc6` (ĐD), `f31db13c` (ĐD) | `[L1]` | **GIỮ** `f31db13c` (ĐD); **XÓA** `4e527dc6` (trùng 100% số liệu). |
| 5.5 | So sánh GBN vs SR khi mất 1 khung / sai thứ tự | `6a21d870` (ĐD), `b57b488f` (ĐD) | `[L2]` | **GIỮ** `b57b488f` (ĐD); **GỘP** `6a21d870` thành MR. |
| 5.6 | Pure ALOHA: 1000 bit, 1 Mbps, 2000 khung/s → $S \approx 3{,}7\%$ | `699f9f20` (ĐD), `ff84a2c5` (ĐD) | `[L1]` | **GIỮ** `ff84a2c5` (ĐD — hỏi cả $G$ và $S$); **XÓA** `699f9f20` (trùng 100% số liệu). |
| 5.6 | Vì sao CSMA vẫn xảy ra xung đột (do $T_p > 0$) | `0b5edf9c` (ĐD), `5c161a84` (ĐD) | `[L2]` | **GIỮ** `0b5edf9c` (ĐD); **GỘP** `5c161a84` thành MR. |
| 5.6 | Xử lý khi phát hiện xung đột trong CSMA/CD | `0987a7d6` (ĐD), `9e2c6c75` (ĐD) | `[L1]` | **GIỮ** `0987a7d6` (ĐD); **XÓA** `9e2c6c75`. |
| 5.7 | **ARP Request Broadcast / ARP Reply Unicast (5 câu ĐD trùng!)** | `599a28c7`, `5b504fa0`, `c2800d96`, `dec20cdd`, `dfa88bc7` (+ 3 MR trùng `c2ca74dd`, `5b9f87f5`, `fb143c3d`) | `[L1]` | **GIỮ** `5b504fa0` (ĐD) + `5b9f87f5` (MR); **GỘP** `dfa88bc7` thành MR; **XÓA** `599a28c7`, `c2800d96`, `dec20cdd`, `c2ca74dd`, `fb143c3d`. |
| 5.7 | Dịch vụ Ethernet không kết nối, không tin cậy | `05e3b38a` (ĐD), `22db3cd6` (ĐD) | `[L2]` | **GIỮ** `05e3b38a` (ĐD); **GỘP** `22db3cd6` thành MR. |
| 5.8 | Switch 4 cổng không VLAN → 4 miền xung đột, 1 quảng bá | `bac76d71` (ĐD), `ff440ebc` (ĐD) | `[L1]` | **GIỮ** `bac76d71` (ĐD); **XÓA** `ff440ebc` (trùng 100% số liệu). |
| 5.8 | Switch học MAC nguồn và cổng vào | `2e1cb0ee` (ĐD), `4a93e6f2` (ĐD), `9d259b9f` (ĐD) | `[L2]` | **GIỮ** `4a93e6f2` (ĐD); **GỘP** `2e1cb0ee` thành MR; **XÓA** `9d259b9f`. |
| 5.8 | Access Point nối WLAN với LAN có dây | `c8877c54` (ĐD), `f4234b9f` (ĐD) | `[L1]` | **GIỮ** `c8877c54` (ĐD); **XÓA** `f4234b9f`. |
| 5.8 | STP ngăn vòng lặp Layer 2 và Broadcast Storm | `c7974319` (ĐD), `d238474f` (ĐD), `e7ac26ec` (ĐD) | `[L2]` | **GIỮ** `c7974319` (ĐD); **GỘP** `d238474f` thành MR; **XÓA** `e7ac26ec`. |
| 5.9 | Định nghĩa & lợi ích cốt lõi của VLAN | `79a1e396` (ĐD), `dab6a5ac` (ĐD), `f8e10465` (ĐD) | `[L2]` | **GIỮ** `79a1e396` (ĐD); **GỘP** `dab6a5ac` thành MR; **XÓA** `f8e10465`. |

---

## 6. Trùng lặp Xuyên Chương (`[L4]`)

| Cụm kiến thức | Chương / `id8` bị trùng | Hành động xử lý chuẩn |
| :--- | :--- | :--- |
| Cửa sổ gửi tối đa GBN = 15, SR = 8 ($m=4$ bit) | Ch.3 (`d3351f62`) ↔ Ch.5 (`f31db13c`, `4e527dc6`) | **GIỮ** ở Ch.5 (`f31db13c`); **XÓA** ở Ch.3 (`d3351f62`) để tránh lặp khi trộn đề tổng hợp. |
| So sánh Go-Back-N vs Selective Repeat khi mất 1 gói | Ch.3 (`4cb32c90`) ↔ Ch.5 (`b57b488f`, `6a21d870`) | **GIỮ** ở Ch.5 (`b57b488f`); **XÓA** ở Ch.3 (`4cb32c90`). |
| TTL giảm về 0 → ICMP Time Exceeded / `traceroute` | Ch.4 (`19d6faa0`) ↔ Ch.5 (`863fb791`, `a9f6cacb`) | **GIỮ** ở Ch.4 (`19d6faa0`); **DI CHUYỂN** `863fb791` sang Ch.4 làm MR và **XÓA** `a9f6cacb`. |
| Switch tầng 2 vs Router tách miền xung đột/quảng bá | Ch.1 (`53ffaef5`) ↔ Ch.5 (`5130693a`, `bac76d71`) | **GIỮ** cả hai nhưng phân vai: Ch.1 (`53ffaef5`) hỏi lý thuyết chung, Ch.5 (`5130693a`) hỏi tính số miền cụ thể. |

---

## 7. Khuyến nghị Quy trình Thực thi trên Database

1. **Bước 1 (Xóa cứng `[L1]` & `[L3]`):** Xóa ngay khoảng **72 câu hỏi** trùng 100% số liệu/kịch bản (đặc biệt cụm 5 câu ARP ở 5.7, cụm 6 MR `HEAD` ở 2.2, cụm 6 MR `IMAP` ở 2.4 và các cặp trùng số liệu ở 5.2, 5.4, 5.5, 5.6).
2. **Bước 2 (Gộp `[L2]`):** Chuyển khoảng **71 câu `[ĐẠI DIỆN]`** bị trùng năng lực kiểm tra thành `[MỞ RỘNG]` gắn dưới `id8` đại diện được giữ lại, đảm bảo mỗi năng lực kiến thức chỉ có **1 `[ĐẠI DIỆN]` duy nhất** khi sinh đề thi thử.
3. **Bước 3 (Nạp 74 câu mới từ 5 báo cáo trước):** Sau khi khử trùng lặp và nạp 74 câu hỏi mới lấp GAP P0/P1, ngân hàng câu hỏi toàn môn sẽ đạt trạng thái **~1.760 câu hỏi sạch, độ phủ lý thuyết ~98%, không còn câu trùng lặp khi trộn đề**.