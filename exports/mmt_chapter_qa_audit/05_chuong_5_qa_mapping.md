# CHƯƠNG 5: Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ

- **Thời điểm xuất:** `2026-12-31 11:49:22`
- **Môn học:** Mạng Máy tính · **`chapter_id`:** `mmt_ch2`
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 4 sách `MMT.pdf` (Tầng Liên kết dữ liệu)
- **Độ phủ block lý thuyết:** **115/119** block có câu hỏi · **4 block GAP (0 câu hỏi)**
- **Quy mô câu hỏi của chương:** **473 câu** (**199** `[ĐẠI DIỆN]` + **274** `[MỞ RỘNG]`) · Đã gắn neo: **473** · **Chưa gắn neo: 0**

> **Quy ước đọc tệp:** Mỗi câu hỏi xuất hiện đầy đủ 1 lần (ở block đầu tiên nó gắn tới) kèm phương án, đáp án đúng (`✅`), giải thích và metadata. Nếu câu hỏi gắn vào thêm block khác trong cùng chương, tệp ghi 1 dòng tham chiếu chéo `↪ Xem đầy đủ tại [anchor]` để tránh lặp nhưng vẫn bảo toàn 100% ánh xạ.

## Tổng quan độ phủ câu hỏi theo Chuyên đề

| Mã | Chuyên đề | Block có câu / Tổng | Mã neo GAP (0 câu) | Câu ĐD | Câu MR | Chưa gắn neo |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| 5.1 | Tổng quan tầng liên kết | 8/9 | `p4` | 11 | 15 | 0 |
| 5.2 | Đóng khung và nhồi bit/byte | 10/10 | — | 16 | 26 | 0 |
| 5.3 | Phát hiện và sửa lỗi | 11/11 | — | 18 | 34 | 0 |
| 5.4 | CRC và checksum | 13/13 | — | 27 | 44 | 0 |
| 5.5 | Điều khiển luồng và ARQ | 13/13 | — | 16 | 24 | 0 |
| 5.6 | Đa truy cập kênh truyền | 21/21 | — | 46 | 59 | 0 |
| 5.7 | Ethernet và địa chỉ MAC | 20/21 | `p9` | 35 | 38 | 0 |
| 5.8 | Switch và chuyển mạch LAN | 10/12 | `t5`, `p6` | 18 | 22 | 0 |
| 5.9 | WLAN và VLAN | 9/9 | — | 12 | 12 | 0 |

---

## 5.1. Tổng quan tầng liên kết

- **`topic_id`:** `mmt_ch2_t01` · **`topic` (tên chuẩn DB):** `Tổng quan tầng liên kết` · **Blocks:** 9

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t01__f1` (1 đại diện + 1 mở rộng)

**Cấu trúc 2 lớp con IEEE 802:** Tầng Mạng ↕ `LLC (802.2)` ↕ `MAC (802.3 / 802.11)` ↕ Tầng Vật lý.

- `[ĐẠI DIỆN]` (id:`05b5a209` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Tầng Liên kết Dữ liệu cung cấp dịch vụ trực tiếp cho tầng nào ngay phía trên nó và sử dụng dịch vụ của tầng nào ngay phía dưới nó trong mô hình OSI?
  - A. Cung cấp dịch vụ cho Tầng Mạng; sử dụng dịch vụ của Tầng Vật lý. ✅
  - B. Cung cấp dịch vụ cho Tầng Giao vận; sử dụng dịch vụ của Tầng Mạng.
  - C. Cung cấp dịch vụ cho Tầng Vật lý; sử dụng dịch vụ của Tầng Mạng.
  - D. Cung cấp dịch vụ cho Tầng Ứng dụng; sử dụng dịch vụ của Tầng Phiên.
  - *Giải thích:* Đáp án đúng: Đúng vì thứ tự OSI từ dưới lên là Vật lý (tầng 1), Liên kết dữ liệu (tầng 2), rồi Mạng (tầng 3), nên tầng 2 nhận dịch vụ truyền bit từ tầng 1 và chuyển khung phục vụ tầng 3.
  - `[MỞ RỘNG của 05b5a209]` (id:`4a3e2c65` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Ở chiều **nhận** dữ liệu (từ môi trường truyền lên ứng dụng), Tầng Liên kết dữ liệu tiếp nhận trực tiếp đơn vị dữ liệu từ tầng nào và chuyển kết quả đã giải đóng gói lên tầng nào?
    - A. Nhận Bit từ Tầng Vật lý; chuyển Datagram/Packet lên Tầng Mạng. ✅
    - B. Nhận Segment từ Tầng Giao vận; chuyển Frame xuống Tầng Vật lý.
    - C. Nhận Packet từ Tầng Mạng; chuyển Message lên Tầng Ứng dụng.
    - D. Nhận Message từ Tầng Ứng dụng; chuyển Bit xuống Tầng Vật lý.
    - *Giải thích:* Đáp án đúng: Đúng: Chiều đi lên là Tầng Vật lý (tầng 1) → Tầng Liên kết (tầng 2) → Tầng Mạng (tầng 3).

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t01__p1` (6 đại diện + 8 mở rộng)

Phạm vi của Tầng Liên kết Dữ liệu là truyền khung (Frame) giữa hai nút kề nhau (node-to-node / hop-to-hop) trên cùng một liên kết vật lý hoặc mạng LAN.

- `[ĐẠI DIỆN]` (id:`3c110737` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p3`])
  **Câu hỏi:** Để chuyển một datagram tới nút kế tiếp, nút gửi và nút nhận ở tầng Liên kết dữ liệu lần lượt làm gì?
  - A. Nút gửi bóc datagram khỏi khung; nút nhận đóng gói datagram vào khung mới.
  - B. Nút gửi mã hóa datagram; nút nhận giải mã rồi chuyển xuống tầng Vật lý.
  - C. Nút gửi đóng gói datagram vào khung; nút nhận bóc khung lấy datagram chuyển lên tầng Mạng. ✅
  - D. Nút gửi chia datagram thành segment; nút nhận ghép segment thành thông điệp ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng vì tầng Liên kết dữ liệu đóng gói datagram của tầng Mạng vào khung để gửi qua liên kết tới nút kề, tại đó khung được bóc ra và datagram được chuyển lên tầng Mạng.
  - `[MỞ RỘNG của 3c110737]` (id:`cbf09727` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p3`])
    **Câu hỏi:** Khi một gói tin IPv4 đi qua một bộ định tuyến (Router) trung gian nối Ethernet với mạng PPP, thứ tự xử lý đúng ở tầng Liên kết dữ liệu tại Router là gì?
    - A. Bóc khung Ethernet để lấy datagram giao lên tầng Mạng định tuyến, sau đó đóng gói datagram đó vào khung PPP mới. ✅
    - B. Giữ nguyên header Ethernet và FCS rồi đẩy thẳng sang đường truyền PPP.
    - C. Nén trực tiếp dòng bit Ethernet cũ thành gói tin HTTP rồi gửi lên máy đích.
    - D. Thay đổi địa chỉ IP đích thành địa chỉ MAC của đường truyền PPP.
    - *Giải thích:* Đáp án đúng: Đúng: Router luôn giải đóng gói khung cổng vào và đóng gói lại theo giao thức của liên kết cổng ra.
- `[ĐẠI DIỆN]` (id:`441182d9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Đơn vị dữ liệu giao thức (PDU) chính tại Tầng Liên kết Dữ liệu (Data Link Layer) được gọi là gì?
  - A. Frame (Khung). ✅
  - B. Packet (Gói tin).
  - C. Segment (Đoạn).
  - D. Bit.
  - *Giải thích:* Đáp án đúng: Đúng: Tầng Liên kết đóng gói gói tin từ tầng Mạng, thêm header/trailer chứa thông tin như địa chỉ MAC và kiểm tra lỗi, tạo thành Frame để truyền qua một liên kết.
  - `[MỞ RỘNG của 441182d9]` (id:`b0799a77` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Ghép đúng đơn vị dữ liệu giao thức (PDU) lần lượt từ tầng trên xuống dưới: Tầng Mạng → Tầng Liên kết dữ liệu → Tầng Vật lý?
    - A. Packet (Datagram) → Frame (Khung) → Bit. ✅
    - B. Segment → Packet → Frame.
    - C. Frame → Packet → Bit.
    - D. Message → Segment → Packet.
    - *Giải thích:* Đáp án đúng: Đúng: Packet đi xuống được đóng thành Frame rồi chuyển thành dòng Bit trên đường truyền.
- `[ĐẠI DIỆN]` (id:`73225b70` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Phạm vi truyền thông và tên đơn vị dữ liệu (PDU) chuẩn của Tầng Liên kết Dữ liệu (Data Link Layer) lần lượt là gì?
  - A. Nút đến nút (node-to-node) và Data Frame. ✅
  - B. Tiến trình đến tiến trình và Segment.
  - C. Máy chủ đến máy chủ (host-to-host) và Packet.
  - D. Ứng dụng đến ứng dụng và Message.
  - *Giải thích:* Đáp án đúng: Đúng: Tầng Liên kết truyền Data Frame giữa hai nút kề nhau trên một liên kết, nên phạm vi là node-to-node và PDU là Frame.
  - `[MỞ RỘNG của 73225b70]` (id:`1600a84d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nếu thay Tầng Liên kết dữ liệu bằng Tầng Mạng (Network Layer), cặp phạm vi truyền thông và tên đơn vị dữ liệu (PDU) tương ứng sẽ là gì?
    - A. Máy chủ đến máy chủ (host-to-host) và Packet (Datagram). ✅
    - B. Nút đến nút (node-to-node) và Frame.
    - C. Tiến trình đến tiến trình (process-to-process) và Segment.
    - D. Ứng dụng đến ứng dụng và Bit stream.
    - *Giải thích:* Đáp án đúng: Đúng: Host-to-host và Packet/Datagram là đặc trưng của Tầng Mạng.
- `[ĐẠI DIỆN]` (id:`8c027efa` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
  **Câu hỏi:** Phạm vi truyền thông chính của tầng liên kết dữ liệu là gì?
  - A. Truyền khung giữa hai nút liền kề trên cùng một liên kết (hop-to-hop). ✅
  - B. Truyền gói giữa hai máy đầu cuối qua nhiều mạng và router (host-to-host).
  - C. Truyền đoạn dữ liệu giữa hai tiến trình (process-to-process).
  - D. Truyền tín hiệu điện giữa hai đầu của một đoạn cáp vật lý.
  - *Giải thích:* Đáp án đúng: Đúng vì tầng liên kết chuyển khung qua một chặng giữa hai nút kề nhau trên cùng một liên kết hoặc mạng LAN.
  - `[MỞ RỘNG của 8c027efa]` (id:`1d462dcf` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
    **Câu hỏi:** Một máy tính gửi gói tin qua 3 router để tới máy đích ở mạng khác. Trong quá trình này, tầng liên kết dữ liệu tại mỗi nút thực hiện nhiệm vụ nào sau đây?
    - A. Duy trì một kết nối logic duy nhất từ máy nguồn tới máy đích cuối cùng.
    - B. Định tuyến gói tin qua toàn bộ đường đi dựa trên địa chỉ IP đích.
    - C. Đóng gói và truyền khung tới nút kế tiếp trên liên kết trực tiếp. ✅
    - D. Phân phối dữ liệu tới đúng tiến trình ứng dụng dựa trên số cổng.
    - *Giải thích:* Đáp án đúng: Đúng: tầng liên kết chỉ truyền khung giữa hai nút liền kề trên cùng một liên kết.
  - `[MỞ RỘNG của 8c027efa]` (id:`687b87a4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
    **Câu hỏi:** Khi xét truyền thông ở tầng Liên kết dữ liệu, hai đầu cuối giao tiếp trực tiếp với nhau là gì?
    - A. Hai tiến trình trên hai máy ở xa nhau.
    - B. Hai nút kề nhau trên cùng một liên kết. ✅
    - C. Hai ứng dụng ở hai đầu của Internet.
    - D. Hai host bất kỳ qua nhiều bộ định tuyến.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng Liên kết chuyển Frame giữa hai nút kề nhau trên cùng một liên kết, tức phạm vi node-to-node hay hop-to-hop.
  - `[MỞ RỘNG của 8c027efa]` (id:`dd282a9f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
    **Câu hỏi:** Trong hành trình gói tin đi từ Trình duyệt trên PC qua Switch và 2 Router tới Web Server, thiết bị nào truyền thông trực tiếp theo phạm vi node-to-node của tầng Liên kết dữ liệu với PC?
    - A. Cổng Default Gateway trên Router đầu tiên nối cùng LAN với PC. ✅
    - B. Web Server ở phía bên kia Internet sau 2 Router trung gian.
    - C. Máy chủ DNS gốc của toàn cầu nằm ở mạng ngoài.
    - D. Tiến trình hệ điều hành trên máy chủ đích nhận gói tin.
    - *Giải thích:* Đáp án đúng: Đúng: Router đầu tiên là nút kề tiếp theo nhận khung Ethernet do PC phát ra.
- `[ĐẠI DIỆN]` (id:`c76caf0f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Vì sao router trung gian phải bóc khung nhận được rồi đóng gói lại thành khung mới cho chặng kế tiếp?
  - A. Vì mỗi liên kết có thể dùng giao thức và địa chỉ tầng liên kết khác nhau. ✅
  - B. Vì router luôn phải thay đổi IP nguồn và IP đích của datagram.
  - C. Vì router thường nén mọi khung để giảm kích thước dữ liệu.
  - D. Vì tầng Liên kết không được phép đọc địa chỉ MAC đích.
  - *Giải thích:* Đáp án đúng: Đúng vì khung, giao thức liên kết và địa chỉ MAC chỉ có ý nghĩa trên liên kết hiện tại; chặng kế tiếp có thể dùng công nghệ và địa chỉ khác.
  - `[MỞ RỘNG của c76caf0f]` (id:`a094e4df` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trường nào trong khung Ethernet **chắc chắn** phải được tính lại khi router đóng gói lại datagram IPv4 (sau khi đã giảm TTL đi 1) thành khung mới cho chặng tiếp theo?
    - A. Cả Header Checksum của IPv4 lẫn trường FCS (CRC-32) ở cuối khung Ethernet mới. ✅
    - B. Chỉ số cổng nguồn (Source Port) của giao thức TCP bên trong.
    - C. Địa chỉ IP nguồn gốc của máy phát ban đầu (khi không chạy NAT).
    - D. Dữ liệu payload ở tầng Ứng dụng do trình duyệt tạo ra.
    - *Giải thích:* Đáp án đúng: Đúng: TTL đổi → cập nhật IPv4 Checksum; MAC/header khung đổi → tính lại FCS.
- `[ĐẠI DIỆN]` (id:`fdc54fc2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Ghép đúng phạm vi truyền thông giữa hai đầu cuối lần lượt cho 4 tầng: (1) Liên kết dữ liệu, (2) Mạng, (3) Giao vận, (4) Ứng dụng?
  - A. (1) host–host, (2) node–node, (3) tiến trình–tiến trình, (4) ứng dụng–ứng dụng.
  - B. (1) node–node, (2) host–host, (3) tiến trình–tiến trình, (4) ứng dụng–ứng dụng. ✅
  - C. (1) node–node, (2) tiến trình–tiến trình, (3) host–host, (4) ứng dụng–ứng dụng.
  - D. (1) tiến trình–tiến trình, (2) host–host, (3) node–node, (4) ứng dụng–ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng: Đúng theo Câu 1 bộ 54 câu chuẩn Layer 2: L2 = node–node, L3 = host–host, L4 = process–process, L7 = application–application.
  - `[MỞ RỘNG của fdc54fc2]` (id:`b7a91dba` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Cặp giao thức/tầng nào chịu trách nhiệm đảm bảo dữ liệu đi đúng từ **tiến trình (process) nguồn** trên máy A đến đúng **tiến trình (process) đích** trên máy B?
    - A. Tầng Giao vận (Transport Layer) thông qua số hiệu cổng (Port). ✅
    - B. Tầng Liên kết dữ liệu (Data Link Layer) thông qua địa chỉ MAC 48-bit.
    - C. Tầng Mạng (Network Layer) thông qua địa chỉ IPv4 32-bit.
    - D. Tầng Vật lý (Physical Layer) thông qua tín hiệu xung điện trên cáp.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng Giao vận (TCP/UDP) phân kênh tới đúng tiến trình nhờ cặp số hiệu cổng.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t01__t1` (1 đại diện + 3 mở rộng)

Nhầm phạm vi Tầng Liên kết (hop-to-hop giữa hai nút liền kề) với Tầng Mạng (host-to-host qua nhiều router).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:8c027efa` — Phạm vi truyền thông chính của tầng liên kết dữ liệu là gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8c027efa]` `id:1d462dcf` — Một máy tính gửi gói tin qua 3 router để tới máy đích ở mạng khác. Trong quá trình này, tầng liên kết dữ liệu tại mỗi n…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8c027efa]` `id:687b87a4` — Khi xét truyền thông ở tầng Liên kết dữ liệu, hai đầu cuối giao tiếp trực tiếp với nhau là gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8c027efa]` `id:dd282a9f` — Trong hành trình gói tin đi từ Trình duyệt trên PC qua Switch và 2 Router tới Web Server, thiết bị nào truyền thông trự…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t01__p2` (3 đại diện + 5 mở rộng)

**Đối chiếu đầu cuối truyền thông của 4 tầng (Câu 1 — 54 câu chuẩn Layer 2):** Liên kết dữ liệu = **nút với nút** (node-to-node); Tầng Mạng = **host với host**; Tầng Giao vận = **tiến trình với tiến trình** (process-to-process); Tầng Ứng dụng = **ứng dụng với ứng dụng** (application-to-application).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:05b5a209` — Tầng Liên kết Dữ liệu cung cấp dịch vụ trực tiếp cho tầng nào ngay phía trên nó và sử dụng dịch vụ của tầng nào ngay ph…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 05b5a209]` `id:4a3e2c65` — Ở chiều **nhận** dữ liệu (từ môi trường truyền lên ứng dụng), Tầng Liên kết dữ liệu tiếp nhận trực tiếp đơn vị dữ liệu…
- `[ĐẠI DIỆN]` (id:`176b30b4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong kiến trúc chuẩn IEEE 802 cho mạng cục bộ, Tầng Liên kết Dữ liệu được chia thành hai tầng con nào?
  - A. LLC (Logical Link Control) và MAC (Media Access Control). ✅
  - B. TCP (Transmission Control Protocol) và UDP (User Datagram Protocol).
  - C. ARP (Address Resolution Protocol) và ICMP (Internet Control Message Protocol).
  - D. HTTP (HyperText Transfer Protocol) và DNS (Domain Name System).
  - *Giải thích:* Đáp án đúng: Đúng vì IEEE 802 chia tầng 2 thành LLC ở phía trên để giao tiếp với tầng Mạng và MAC ở phía dưới để định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền.
  - `[MỞ RỘNG của 176b30b4]` (id:`1f2de09e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Các chuẩn LAN khác nhau như Ethernet có dây (IEEE 802.3) và Wi-Fi không dây (IEEE 802.11) dùng chung tầng con nào ở phía trên để giao tiếp thống nhất với tầng Mạng?
    - A. LLC (IEEE 802.2). ✅
    - B. MAC (IEEE 802.3 CSMA/CD).
    - C. TCP (RFC 793).
    - D. ARP (RFC 826).
    - *Giải thích:* Đáp án đúng: Đúng: LLC (IEEE 802.2) là lớp con dùng chung phía trên các MAC khác nhau.
  - `[MỞ RỘNG của 176b30b4]` (id:`3f95009b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** IEEE chia tầng liên kết dữ liệu thành hai lớp con nào?
    - A. IP (định địa chỉ logic) và ICMP (báo lỗi, điều khiển).
    - B. TCP (truyền tin cậy) và UDP (truyền không kết nối).
    - C. LLC (điều khiển liên kết logic) và MAC (truy cập môi trường). ✅
    - D. ARP (phân giải địa chỉ) và RARP (phân giải ngược địa chỉ).
    - *Giải thích:* Đáp án đúng: Đúng: IEEE 802 chia tầng Liên kết thành LLC ở phía trên để giao tiếp với tầng Mạng và MAC ở phía dưới để định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền.
  - `[MỞ RỘNG của 176b30b4]` (id:`ad396a06` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong kiến trúc IEEE 802 của tầng liên kết dữ liệu, hai lớp con LLC và MAC đảm nhiệm cặp chức năng chính nào tương ứng?
    - A. LLC giao tiếp thống nhất với tầng mạng phía trên; MAC kiểm soát truy cập kênh truyền và địa chỉ vật lý. ✅
    - B. LLC định tuyến gói tin giữa các mạng khác nhau; MAC thiết lập kết nối TCP đầu-cuối.
    - C. LLC điều khiển điện áp trên cáp đồng; MAC quản lý danh sách cổng dịch vụ HTTP/DNS.
    - D. LLC gán địa chỉ MAC 48-bit; MAC đảm nhận nén dữ liệu của tầng trình diễn.
    - *Giải thích:* Đáp án đúng: Đúng: LLC hướng lên tầng mạng (trừu tượng hóa), MAC hướng xuống phương tiện truyền dẫn.
- `[ĐẠI DIỆN]` (id:`2b4c9453` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
  **Câu hỏi:** Lớp con nào của tầng Liên kết dữ liệu điều phối nhiều trạm cùng dùng chung một liên kết?
  - A. Lớp con LLC (Logical Link Control).
  - B. Lớp con MAC (Media Access Control). ✅
  - C. Lớp con IP (Internet Protocol).
  - D. Lớp con TCP (Transmission Control Protocol).
  - *Giải thích:* Đáp án đúng: Đúng vì MAC chính là lớp con điều khiển truy cập môi trường truyền, quyết định trạm nào được gửi khung khi nhiều trạm chia sẻ cùng liên kết.
  - `[MỞ RỘNG của 2b4c9453]` (id:`16a753df` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Trên một kênh truyền quảng bá dùng chung (như mạng Wi-Fi trong phòng học hoặc Ethernet hub cũ), vấn đề gì sẽ xảy ra liên tục nếu thiếu cơ chế của lớp con MAC?
    - A. Nhiều trạm phát đồng thời gây va chạm (collision) làm chồng chéo tín hiệu và hỏng dữ liệu. ✅
    - B. Các máy chủ DNS không thể phân giải được tên miền sang địa chỉ IPv4.
    - C. Tất cả router trong mạng sẽ tự động tắt giao diện định tuyến OSPF.
    - D. Kích thước tối đa của datagram IPv4 bị thu hẹp xuống còn đúng 8 byte.
    - *Giải thích:* Đáp án đúng: Đúng: Thiếu điều phối MAC trên kênh quảng bá dẫn đến xung đột làm hỏng các khung truyền đồng thời.

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t01__t2` (1 đại diện + 1 mở rộng)

Nhầm lớp con LLC (giao tiếp tầng Mạng, điều khiển logic) với lớp con MAC (địa chỉ vật lý 48-bit và điều khiển truy cập môi trường truyền).

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:2b4c9453` — Lớp con nào của tầng Liên kết dữ liệu điều phối nhiều trạm cùng dùng chung một liên kết?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 2b4c9453]` `id:16a753df` — Trên một kênh truyền quảng bá dùng chung (như mạng Wi-Fi trong phòng học hoặc Ethernet hub cũ), vấn đề gì sẽ xảy ra liê…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t01__p3` (2 đại diện + 2 mở rộng)

Ủy ban IEEE 802 chia tầng Liên kết Dữ liệu thành 2 lớp con: LLC (Logical Link Control — giao tiếp với tầng Mạng, điều khiển luồng/lỗi logic) và MAC (Media Access Control — định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền chung).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:3c110737` — Để chuyển một datagram tới nút kế tiếp, nút gửi và nút nhận ở tầng Liên kết dữ liệu lần lượt làm gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 3c110737]` `id:cbf09727` — Khi một gói tin IPv4 đi qua một bộ định tuyến (Router) trung gian nối Ethernet với mạng PPP, thứ tự xử lý đúng ở tầng L…
- `[ĐẠI DIỆN]` (id:`737596bc` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Vì sao tầng liên kết đóng dữ liệu thành các khung có kích thước hữu hạn?
  - A. Để biến các liên kết có dây thành liên kết không dây kiểu Wi-Fi.
  - B. Để gói tin không còn phải qua định tuyến tại các router trung gian.
  - C. Để rút ngắn địa chỉ IPv4 từ 32 bit xuống còn 8 bit trong mỗi khung.
  - D. Để xác định ranh giới dữ liệu, kiểm tra lỗi và truyền lại từng phần. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì khung giúp bên nhận nhận biết điểm bắt đầu và kết thúc dữ liệu, kiểm tra lỗi cục bộ và chỉ truyền lại phần bị hỏng thay vì toàn bộ thông điệp.
  - `[MỞ RỘNG của 737596bc]` (id:`32c4e256` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Nếu một liên kết truyền dữ liệu dưới dạng một luồng bit vô hạn liên tục mà KHÔNG chia thành các khung (frame), bất lợi nghiêm trọng nhất khi gặp 1 bit nhiễu là gì?
    - A. Khó xác định phạm vi dữ liệu bị ảnh hưởng và có thể phải gửi lại toàn bộ luồng dữ liệu lớn. ✅
    - B. Tốc độ xung nhịp trên dây cáp đồng tự động giảm xuống bằng 0 bps.
    - C. Địa chỉ IPv6 bị rút gọn xuống còn 32 bit không thể định tuyến.
    - D. Không thể sử dụng mã nhị phân 0 và 1 để truyền dẫn thông tin.
    - *Giải thích:* Đáp án đúng: Đúng: Không có ranh giới khung thì không khoanh vùng được lỗi, gây lãng phí băng thông khi phát lại.

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t01__t3` (1 đại diện + 1 mở rộng)

Cho rằng router chỉ có một địa chỉ IP duy nhất; thực tế mỗi giao diện của router thường có một địa chỉ IP riêng thuộc liên kết hoặc mạng con mà giao diện đó kết nối.

- `[ĐẠI DIỆN]` (id:`fde3d184` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Một bộ định tuyến có n giao diện mạng thì vì sao thường cần n địa chỉ IP?
  - A. Vì mỗi giao diện là một điểm kết nối tới một liên kết/mạng khác nhau. ✅
  - B. Vì mỗi giao diện mạng của bộ định tuyến chỉ được dùng cho một ứng dụng duy nhất.
  - C. Vì địa chỉ IP của giao diện phải trùng hoàn toàn với địa chỉ MAC vật lý của giao diện đó.
  - D. Vì bộ định tuyến phải đổi IP nguồn sau mỗi chặng truyền.
  - *Giải thích:* Đáp án đúng: Đúng vì mỗi giao diện nối tới một liên kết hoặc mạng con riêng, nên cần địa chỉ IP thuộc mạng mà giao diện đó kết nối.
  - `[MỞ RỘNG của fde3d184]` (id:`3f47d001` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một router có $4$ cổng Ethernet kết nối vào $4$ mạng LAN độc lập. Thông thường router này cần bao nhiêu địa chỉ IP và bao nhiêu địa chỉ MAC riêng biệt?
    - A. $4$ địa chỉ IP (thuộc $4$ subnet khác nhau) và $4$ địa chỉ MAC riêng biệt. ✅
    - B. $1$ địa chỉ IP dùng chung cho cả thiết bị và $4$ địa chỉ MAC.
    - C. $4$ địa chỉ IP nhưng chỉ $1$ địa chỉ MAC duy nhất cho cả $4$ cổng.
    - D. $1$ địa chỉ IP và $1$ địa chỉ MAC vì router là một nút mạng đơn lẻ.
    - *Giải thích:* Đáp án đúng: Đúng: 4 giao diện độc lập tương ứng với 4 subnet → 4 IP và 4 MAC khác nhau.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t01__p4` (0 đại diện + 0 mở rộng)

Đóng dữ liệu thành các khung có kích thước hữu hạn giúp đồng bộ ranh giới khung, phát hiện lỗi cục bộ nhanh và tránh phải truyền lại toàn bộ thông điệp lớn khi hỏng 1 bit.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t01__p5` (1 đại diện + 1 mở rộng)

**Địa chỉ IP gắn với giao diện mạng:** Địa chỉ IP không gắn cố định với toàn bộ thiết bị mà gắn với **từng giao diện mạng** (interface). Vì vậy, một router có nhiều giao diện thường có nhiều địa chỉ IP, mỗi giao diện kết nối tới một **liên kết hoặc mạng con khác nhau** và nhận địa chỉ thuộc mạng con tương ứng.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:fde3d184` — Một bộ định tuyến có n giao diện mạng thì vì sao thường cần n địa chỉ IP?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của fde3d184]` `id:3f47d001` — Một router có $4$ cổng Ethernet kết nối vào $4$ mạng LAN độc lập. Thông thường router này cần bao nhiêu địa chỉ IP và b…

---

## 5.2. Đóng khung và nhồi bit/byte

- **`topic_id`:** `mmt_ch2_t02` · **`topic` (tên chuẩn DB):** `Đóng khung và nhồi bit/byte` · **Blocks:** 10

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t02__f1` (10 đại diện + 2 mở rộng)

**Mẹo nhồi / giải nhồi bit nhanh (cờ `01111110`):**

- **Nhồi bit (Gửi):** Quét từ trái sang phải, đếm đủ `11111` → chèn ngay `0` phía sau, rồi đếm lại từ 0.
- **Giải nhồi (Nhận):** Gặp `111110` → bỏ đúng bit `0` ngay sau 5 bit 1 đó.
- **Nhồi byte (Byte stuffing):** Gặp byte `FLAG` hoặc `ESC` trong dữ liệu → chèn thêm 1 byte `ESC` phía trước.

| Khung HDLC | Bit đầu Control | Chức năng chính |
| --- | --- | --- |
| **I-frame** | `0` | Truyền dữ liệu + `N(S), P/F, N(R)` |
| **S-frame** | `10` | Điều khiển luồng/lỗi (`RR/RNR/REJ/SREJ`) + `N(R)` |
| **U-frame** | `11` | Quản trị phiên/liên kết (không đánh số) |

- `[ĐẠI DIỆN]` (id:`0a5af35c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Với cờ `01111110` và quy tắc chèn bit `0` sau năm bit `1` liên tiếp, dữ liệu `01111110111110` sau nhồi bit là gì?
  - A. `0111110101111100` ✅
  - B. `0111101101111010`
  - C. `0111111001111100`
  - D. `0111110101111101`
  - *Giải thích:* Đáp án đúng: Đúng: Chèn 0 sau mỗi cụm năm bit 1: 011111[0]1011111[0]0, thu được 0111110101111100. 💡 Nguyên lý gốc (Đóng khung và nhồi bit/byte): Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ sau đúng 5 bit 1 liên tiếp thì bên gửi tự động chèn thêm 1 bit 0 để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì xóa bỏ bit 0 đó để khôi phục nguyên bản.
- `[ĐẠI DIỆN]` (id:`30663466` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`, `t1`])
  **Câu hỏi:** Áp dụng nhồi bit HDLC cho dữ liệu `111110111111`, trước khi gắn cờ đầu/cuối thu được chuỗi nào?
  - A. `11111101111101`
  - B. `11111001111101` ✅
  - C. `11111001111110`
  - D. `11111011111010`
  - *Giải thích:* Đáp án đúng: Đúng: Cụm năm bit 1 đầu được chèn 0, bit 0 gốc vẫn giữ, rồi cụm sáu bit 1 cuối được chèn 0 sau năm bit đầu: 11111001111101.
- `[ĐẠI DIỆN]` (id:`54ed2fb7` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** HDLC nhồi bit dữ liệu `0111111010111111` (chưa gắn cờ) thu được chuỗi nào?
  - A. `011111101011111100`
  - B. `011111010101111111`
  - C. `011111100101111110`
  - D. `011111010101111101` ✅
  - *Giải thích:* Đáp án đúng: Đúng: Chèn 0 sau mỗi năm bit 1 liên tiếp: 011111[0]101011111[0]1 → 011111010101111101. 💡 Nguyên lý gốc (Đóng khung và nhồi bit/byte): Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ sau đúng 5 bit 1 liên tiếp thì bên gửi tự động chèn thêm 1 bit 0 để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì xóa bỏ bit 0 đó để khôi phục nguyên bản.
- `[ĐẠI DIỆN]` (id:`5b93589f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Quy tắc nhồi bit ở bên gửi và giải nhồi ở bên nhận trong đóng khung hướng bit là gì?
  - A. Gửi: chèn bit 1 sau năm bit 0 liên tiếp; nhận: xóa bit 1 đã chèn đó.
  - B. Gửi: chèn 0 sau năm bit 1 liên tiếp; nhận: xóa bit 0 chèn sau năm bit 1. ✅
  - C. Gửi: chèn bit 0 sau sáu bit 1 liên tiếp; nhận: giữ nguyên mọi bit 0 trong dữ liệu.
  - D. Gửi: xóa bit 0 sau năm bit 1 liên tiếp; nhận: chèn lại bit 0 đã xóa.
  - *Giải thích:* Đáp án đúng: Đúng: chèn 0 ngăn dữ liệu tạo mẫu cờ 01111110; bên nhận loại bỏ bit 0 đã chèn.
  - `[MỞ RỘNG của 5b93589f]` (id:`675a4322` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Trong nhồi bit với cờ `01111110`, bên gửi chèn bit `0` sau bao nhiêu bit `1` liên tiếp trong dữ liệu?
    - A. Sau 4 bit `1` liên tiếp, trước khi mẫu cờ có thể xuất hiện.
    - B. Sau 6 bit `1` liên tiếp, đúng bằng số bit `1` trong cờ.
    - C. Sau 8 bit `1` liên tiếp, đúng bằng độ dài của một byte cờ.
    - D. Sau 5 bit `1` liên tiếp, để không tạo sáu bit 1 liền nhau. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Chèn sau năm bit 1 ngăn dữ liệu chứa mẫu sáu bit 1 của cờ; chờ đến sáu bit thì đã quá muộn.
- `[ĐẠI DIỆN]` (id:`6d839923` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Mẫu cờ đánh dấu đầu và cuối khung trong đóng khung hướng bit là chuỗi nào?
  - A. 01010101.
  - B. 01111110. ✅
  - C. 11111111.
  - D. 00000000.
  - *Giải thích:* Đáp án đúng: Đúng: cờ gồm bit 0, sáu bit 1 liên tiếp, rồi bit 0.
- `[ĐẠI DIỆN]` (id:`b4a78825` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một giao thức dùng nhồi byte với cờ FLAG = 0x7E và byte thoát ESC = 0x7D (nếu dữ liệu có FLAG hoặc ESC thì chèn thêm ESC phía trước). Dữ liệu gốc gồm 4 byte [0x41, 0x7E, 0x7D, 0x42] sau khi nhồi byte sẽ dài bao nhiêu byte?
  - A. 6 byte. ✅
  - B. 4 byte.
  - C. 5 byte.
  - D. 8 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Cả 0x7E và 0x7D đều phải chèn thêm 1 byte ESC (0x7D) phía trước, nên chuỗi trở thành [0x41, 0x7D, 0x7E, 0x7D, 0x7D, 0x42] = 6 byte.
- `[ĐẠI DIỆN]` (id:`b69af324` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trong nhồi byte (byte stuffing), bên gửi xử lý thế nào khi dữ liệu chứa FLAG hoặc ESC?
  - A. Chèn ESC ngay trước byte FLAG hoặc ESC xuất hiện trong dữ liệu. ✅
  - B. Xóa byte trùng khỏi dữ liệu rồi khôi phục bằng địa chỉ MAC đích.
  - C. Đổi byte trùng thành dãy 0 rồi ghi vị trí của nó vào trường FCS.
  - D. Chèn bit 0 sau năm bit 1 liên tiếp trong byte FLAG hoặc ESC đó.
  - *Giải thích:* Đáp án đúng: Đúng: ESC đánh dấu byte tiếp theo là dữ liệu, không phải cờ điều khiển; chèn bit 0 là nhồi bit, còn xóa/đổi byte làm mất dữ liệu gốc.
  - `[MỞ RỘNG của b69af324]` (id:`884a1809` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong đóng khung hướng ký tự, khi dữ liệu chứa byte trùng ký tự cờ FLAG, bên gửi dùng kỹ thuật nào?
    - A. Chèn thêm byte ESC ngay trước byte dữ liệu trùng FLAG. ✅
    - B. Xóa byte dữ liệu trùng với ký tự cờ FLAG khỏi nội dung khung trước khi gửi.
    - C. Đổi toàn bộ dữ liệu người dùng thành địa chỉ IP của máy đích cuối cùng.
    - D. Gửi lại khung cho tới khi dữ liệu không còn FLAG.
    - *Giải thích:* Đáp án đúng: Đúng: byte stuffing chèn ESC để bên nhận phân biệt FLAG dữ liệu với FLAG ranh giới.
- `[ĐẠI DIỆN]` (id:`bd0aaacc` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Vì sao đóng khung hướng ký tự kém phổ biến hơn đóng khung hướng bit với dữ liệu nhị phân tự do?
  - A. Hướng ký tự gắn với byte/bảng mã cố định; hướng bit không phụ thuộc mọi bảng mã ký tự. ✅
  - B. Hướng ký tự chỉ dùng trên cáp quang; hướng bit chỉ dùng trên cáp đồng xoắn đôi.
  - C. Hướng ký tự không thể dùng byte stuffing; hướng bit không cần cờ đánh dấu khung.
  - D. Hướng bit không gặp lỗi truyền dẫn; hướng ký tự luôn làm hỏng dữ liệu nhị phân.
  - *Giải thích:* Đáp án đúng: Đúng: Đóng khung hướng bit xử lý luồng bit tùy ý bằng cờ và nhồi bit, không phụ thuộc cách mã hóa ký tự.
- `[ĐẠI DIỆN]` (id:`c325fab3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Mục đích của kỹ thuật nhồi bit (Bit Stuffing) hoặc nhồi byte (Byte Stuffing) ở tầng liên kết dữ liệu là gì?
  - A. Tránh việc dữ liệu người dùng vô tình chứa chuỗi bit/byte giống hệt cờ ranh giới (Flag), làm bên nhận hiểu nhầm là kết thúc khung sớm. ✅
  - B. Nén dữ liệu để giảm kích thước khung xuống một nửa.
  - C. Mã hóa mật khẩu người dùng trước khi gửi ra mạng.
  - D. Tăng tốc độ xung nhịp của card mạng.
  - *Giải thích:* Đáp án đúng: Đúng: Kỹ thuật stuffing chèn thêm bit 0 hoặc byte thoát (ESC) khi dữ liệu trùng mẫu cờ ranh giới, đảm bảo tính trong suốt của dữ liệu (data transparency).
- `[ĐẠI DIỆN]` (id:`f690ecd0` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Giải nhồi bit HDLC cho chuỗi đã bỏ cờ `01111101101111100` thu được dữ liệu gốc nào?
  - A. `0111110110111110`
  - B. `01111101101111100`
  - C. `01111111011111`
  - D. `011111110111110` ✅
  - *Giải thích:* Đáp án đúng: Đúng: Xóa bit 0 được chèn sau mỗi năm bit 1 liên tiếp: 011111[0]11011111[0]0 → 011111110111110.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t02__p1` (1 đại diện + 20 mở rộng)

Chia dữ liệu mạng thành nhiều khung nhỏ thay vì một khung lớn để khi có lỗi chỉ phải truyền lại khung nhỏ bị lỗi (giảm dữ liệu truyền lại và thời gian chiếm dụng đường truyền).

- `[ĐẠI DIỆN]` (id:`8c0f57e4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Vì sao nên chia dữ liệu thành nhiều khung nhỏ thay vì đóng gói tất cả trong một khung rất lớn?
  - A. Khi có lỗi, chỉ phải truyền lại khung nhỏ bị lỗi thay vì toàn bộ dữ liệu. ✅
  - B. Khung nhỏ không cần địa chỉ MAC nguồn và địa chỉ MAC đích trong phần đầu khung.
  - C. Khung nhỏ tự động bỏ qua mọi cơ chế kiểm soát lỗi ở tầng Liên kết dữ liệu.
  - D. Khung nhỏ luôn đi qua bộ định tuyến mà không cần bóc tách và đóng gói lại.
  - *Giải thích:* Đáp án đúng: Đúng: chia nhỏ giới hạn lượng dữ liệu phải gửi lại khi một phần bị hỏng.
  - `[MỞ RỘNG của 8c0f57e4]` (id:`29343e94` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trên một liên kết dùng chung có nhiễu, một trạm gửi một khung cực lớn chứa toàn bộ tệp, trong khi các trạm khác phải chờ. Hệ quả nào phản ánh đúng nhược điểm của cách đóng khung này?
    - A. Khung càng lớn thì trường CRC càng ngắn nên bên nhận không thể phát hiện lỗi bit.
    - B. Khung cực lớn giúp mọi trạm còn lại truy cập kênh đồng thời mà không cần chờ đợi.
    - C. Một lỗi nhỏ buộc truyền lại toàn bộ khung, đồng thời kênh bị chiếm lâu gây chờ đợi. ✅
    - D. Khung cực lớn làm địa chỉ MAC đích biến mất nên bộ chuyển mạch phải quảng bá mọi khung.
    - *Giải thích:* Đáp án đúng: Đúng, khung lớn tốn kém khi truyền lại và chiếm kênh trong thời gian dài.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 0a5af35c]` (id:`07eb84ef` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một bộ phát dùng cơ chế nhồi bit HDLC: khi gặp 5 bit 1 liên tiếp trong phần dữ liệu, nó chèn ngay 1 bit 0 rồi mới tiếp tục truyền các bit còn lại. Nếu dữ liệu cần gửi là 1011111101111110 thì chuỗi bit thực tế được truyền đi là chuỗi nào?
    - A. 101111110111111100
    - B. 101111010111110100
    - C. 101111101011111010 ✅
    - D. 101111101111110010
    - *Giải thích:* Đáp án đúng: Đúng vì chèn 1 bit 0 sau mỗi nhóm 5 bit 1 liên tiếp trong hai dãy 6 bit 1.
  - `[MỞ RỘNG của b69af324]` (id:`12b3eb0e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong đóng khung hướng ký tự dùng FLAG để đánh dấu đầu/cuối khung và ESC làm ký tự thoát, nếu dữ liệu gốc chứa chính byte ESC thì bên gửi xử lý thế nào để bên nhận khôi phục đúng dữ liệu?
    - A. Xóa byte ESC khỏi dữ liệu, bên nhận tự chèn lại ESC dựa vào độ dài cố định của khung.
    - B. Thay byte ESC trong dữ liệu bằng FLAG, bên nhận đổi FLAG đó trở lại thành ESC.
    - C. Chèn thêm một ESC trước ESC dữ liệu, bên nhận bỏ ESC chèn thêm và giữ ESC còn lại. ✅
    - D. Đóng khung ngay trước ESC dữ liệu, rồi mở khung mới để gửi phần dữ liệu còn lại.
    - *Giải thích:* Đáp án đúng: Đúng: ESC chèn thêm báo rằng byte ESC tiếp theo là dữ liệu, không phải ký tự điều khiển.
  - `[MỞ RỘNG của 6d839923]` (id:`17352164` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên nhận đang đọc phần dữ liệu của một khung hướng bit và gặp dãy 111110. Nó phải xử lý bit 0 ở cuối dãy này như thế nào?
    - A. Giữ lại bit 0 đó vì mọi bit xuất hiện trong khung đều thuộc dữ liệu gốc.
    - B. Xem đó là một phần của cờ kết thúc khung và dừng nhận dữ liệu ngay.
    - C. Loại bỏ bit 0 đó vì đây là bit nhồi được chèn sau năm bit 1 liên tiếp. ✅
    - D. Chèn thêm một bit 1 để khôi phục dãy sáu bit 1 của dữ liệu ban đầu.
    - *Giải thích:* Đáp án đúng: Đúng, bên nhận phải gỡ bit 0 nhồi sau năm bit 1 liên tiếp.
  - `[MỞ RỘNG của 5b93589f]` (id:`24ea81cb` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong đóng khung hướng bit dùng cờ 01111110, bên nhận đang đọc dữ liệu của một khung thì gặp dãy 01111110. Bên nhận phải hiểu dãy này như thế nào?
    - A. Xóa bit 0 ở cuối dãy và giữ sáu bit 1 làm dữ liệu gốc của khung.
    - B. Coi đây là tín hiệu hủy khung vì dãy chứa bảy bit 1 liên tiếp ở giữa.
    - C. Coi đây là cờ kết thúc khung vì dãy gồm sáu bit 1 nằm giữa hai bit 0. ✅
    - D. Xóa bit 0 ở đầu dãy và giữ sáu bit 1 làm dữ liệu gốc của khung.
    - *Giải thích:* Đáp án đúng: Đúng: đây chính là mẫu cờ 01111110 dùng để phân định khung.
  - `[MỞ RỘNG của 0a5af35c]` (id:`456bb255` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Với cờ 01111110 và quy tắc chèn bit 0 ngay sau năm bit 1 liên tiếp trong dữ liệu, dữ liệu 101111110111111 sau nhồi bit là gì?
    - A. 10111111010111110
    - B. 10111110101111110
    - C. 10111110101111101 ✅
    - D. 10111101101111101
    - *Giải thích:* Đáp án đúng: Đúng vì bit 0 được chèn ngay sau mỗi nhóm năm bit 1 liên tiếp.
  - `[MỞ RỘNG của 5b93589f]` (id:`4868f9d5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên nhận thu được đoạn bit 1111100 nằm giữa hai cờ 01111110. Sau khi khử nhồi bit, đoạn dữ liệu gốc là gì?
    - A. 1111100, giữ nguyên mọi bit đã thu được
    - B. 111110, xóa bit 0 được chèn sau năm bit 1 ✅
    - C. 111100, xóa một bit 1 trong dãy năm bit 1
    - D. 1111110, thêm một bit 1 để tạo thành cờ
    - *Giải thích:* Đáp án đúng: Đúng, vì bit 0 ngay sau năm bit 1 là bit nhồi, còn bit 0 cuối là dữ liệu gốc.
  - `[MỞ RỘNG của 54ed2fb7]` (id:`4a4a469c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một bộ phát HDLC cần truyền phần dữ liệu 1011111011111101, chưa tính cờ mở và cờ đóng khung. Sau khi áp dụng quy tắc nhồi bit, chuỗi bit được đưa lên đường truyền là chuỗi nào?
    - A. 101111010111101101
    - B. 101111110111111101
    - C. 101111100111110101 ✅
    - D. 101111100111111001
    - *Giải thích:* Đáp án đúng: Đúng vì bit 0 được chèn ngay sau mỗi dãy năm bit 1 liên tiếp.
  - `[MỞ RỘNG của 54ed2fb7]` (id:`5cc06549` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một khung HDLC, phần dữ liệu cần truyền là 11111011111101011111 và chưa gắn cờ ở hai đầu. Chuỗi bit sau khi thực hiện nhồi bit là chuỗi nào?
    - A. 11110101111011010111101
    - B. 11111001111101010111110 ✅
    - C. 11111001111110010111110
    - D. 11111101111111010111111
    - *Giải thích:* Đáp án đúng: Đúng vì cả ba dãy năm bit 1 đều được chèn thêm một bit 0 ngay phía sau.
  - `[MỞ RỘNG của b4a78825]` (id:`61b9a991` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Giả sử một giao thức tự định nghĩa cờ biên khung FLAG = 0xA5 và byte thoát ESC = 0x5A; mọi byte dữ liệu trùng FLAG hoặc ESC đều được đặt thêm ESC ngay phía trước. Với dữ liệu [0x10, 0xA5, 0x20, 0x30, 0x5A, 0x40, 0x50, 0xA5, 0x60], phần dữ liệu sau khi nhồi byte, chưa kể cờ mở và cờ đóng khung, dài bao nhiêu byte?
    - A. 10 byte.
    - B. 15 byte.
    - C. 12 byte. ✅
    - D. 9 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 9 byte gốc cộng 3 byte ESC chèn thêm bằng 12 byte.
  - `[MỞ RỘNG của 30663466]` (id:`8f853467` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một khung HDLC chứa phần dữ liệu 1111110111110. Sau khi thực hiện nhồi bit nhưng chưa gắn cờ 01111110 ở hai đầu, chuỗi bit được truyền là chuỗi nào?
    - A. 111111010111100
    - B. 111110101111100 ✅
    - C. 111110101111110
    - D. 111110010111100
    - *Giải thích:* Đáp án đúng: Đúng vì chèn bit 0 ngay sau mỗi nhóm 5 bit 1 liên tiếp trong dữ liệu.
  - `[MỞ RỘNG của 0a5af35c]` (id:`9e1e6062` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một khung HDLC, phần dữ liệu gốc là 110111111011111. Biết bên gửi luôn chèn thêm 1 bit 0 ngay sau 5 bit 1 liên tiếp, kể cả khi dãy 5 bit 1 nằm ở cuối dữ liệu, chuỗi sau nhồi bit là chuỗi nào?
    - A. 11011111101111100
    - B. 11011111010111110 ✅
    - C. 11011110101111101
    - D. 11011111011111100
    - *Giải thích:* Đáp án đúng: Đúng vì chèn bit 0 sau 5 bit 1 đầu của dãy 6 bit 1 và sau dãy 5 bit 1 ở cuối.
  - `[MỞ RỘNG của c325fab3]` (id:`a219e63d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một giao thức hướng bit dùng cờ 01111110 để phân định khung. Phần dữ liệu cũng chứa dãy 01111110, nên bên gửi chèn thêm bit 0 sau năm bit 1 liên tiếp trong dữ liệu và bên nhận loại bỏ bit 0 này khi khôi phục. Cách xử lý đó nhằm bảo đảm điều gì?
    - A. Dữ liệu được nén ngắn hơn để tăng thông lượng của liên kết truyền.
    - B. Địa chỉ nguồn và đích được ẩn khỏi các nút trung gian trên đường truyền.
    - C. Cờ phân định khung chỉ xuất hiện tại ranh giới thật của khung dữ liệu. ✅
    - D. Mã kiểm tra lỗi được tạo tự động mà không cần dùng đa thức sinh.
    - *Giải thích:* Đáp án đúng: Đúng, dữ liệu không còn tạo ra cờ giả nên bên nhận xác định đúng ranh giới khung.
  - `[MỞ RỘNG của bd0aaacc]` (id:`b566de72` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một liên kết phải truyền file nén mà mọi dãy byte đều có thể xuất hiện. Vì sao giao thức đóng khung hướng bit thường phù hợp hơn giao thức hướng ký tự?
    - A. Vì hướng bit loại bỏ nhu cầu dùng cờ đầu và cuối khung, đồng thời không cần kiểm tra lỗi với dữ liệu nhị phân.
    - B. Vì hướng ký tự chỉ truyền được văn bản ASCII và luôn yêu cầu mã hóa lại file nén trước khi thực hiện đóng khung.
    - C. Vì hướng bit xử lý dòng bit độc lập với bảng mã, dùng nhồi bit để tránh nhầm cờ trong dữ liệu tùy ý. ✅
    - D. Vì hướng ký tự dùng nhồi byte nên tốc độ thấp hơn hẳn, còn hướng bit không phát sinh bất kỳ bit phụ nào.
    - *Giải thích:* Đáp án đúng: Đúng: hướng bit không phụ thuộc bảng mã và dùng nhồi bit để phân biệt dữ liệu với cờ.
  - `[MỞ RỘNG của b69af324]` (id:`c270ac87` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong đóng khung hướng bit dùng cờ 01111110, bên gửi phải xử lý thế nào khi phần dữ liệu xuất hiện năm bit 1 liên tiếp?
    - A. Chèn byte ESC ngay trước dãy năm bit 1 trong phần dữ liệu.
    - B. Xóa bit 1 tiếp theo rồi ghi vị trí đã xóa vào trường kiểm lỗi.
    - C. Chèn bit 0 ngay sau năm bit 1 liên tiếp trong phần dữ liệu. ✅
    - D. Đổi dãy năm bit 1 thành cờ rồi tách dữ liệu thành hai khung.
    - *Giải thích:* Đáp án đúng: Đúng: bit 0 được chèn sau năm bit 1 liên tiếp để tránh tạo dãy giống cờ.
  - `[MỞ RỘNG của b4a78825]` (id:`c5711f41` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một cơ chế đóng khung hướng ký tự dùng FLAG = 0x7E để đánh dấu biên khung và ESC = 0x7D để thoát các byte đặc biệt trong dữ liệu. Nếu phần dữ liệu cần gửi là [0x7E, 0x33, 0x7D, 0x7D, 0x10, 0x7E, 0x99], không tính hai cờ FLAG ở đầu và cuối khung, chuỗi dữ liệu sau nhồi byte có độ dài bao nhiêu?
    - A. 9 byte.
    - B. 11 byte. ✅
    - C. 14 byte.
    - D. 7 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 7 byte gốc cộng 4 byte ESC chèn thêm bằng 11 byte.
  - `[MỞ RỘNG của 0a5af35c]` (id:`da656320` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một khung dùng cờ 01111110 ở hai đầu và quy tắc chèn bit 0 ngay sau năm bit 1 liên tiếp trong dữ liệu. Nếu dữ liệu là 111111011111 thì chuỗi bit đầy đủ được truyền là gì?
    - A. 011111101111101011110101111110
    - B. 011111101111101011111001111110 ✅
    - C. 011111101111110011111001111110
    - D. 011111101111111011111101111110
    - *Giải thích:* Đáp án đúng: Đúng vì dữ liệu được nhồi bit đúng quy tắc và có cờ ở hai đầu.
  - `[MỞ RỘNG của 30663466]` (id:`ddf772dc` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên gửi dùng đóng khung hướng bit kiểu HDLC cho dữ liệu 0111110111111. Nếu chỉ xét phần dữ liệu sau nhồi bit, không tính hai cờ biên, đáp án nào đúng?
    - A. 011111010111101
    - B. 011111001111110
    - C. 011111001111101 ✅
    - D. 011110001111101
    - *Giải thích:* Đáp án đúng: Đúng vì cả hai lần chèn đều thực hiện ngay sau 5 bit 1 liên tiếp.
  - `[MỞ RỘNG của f690ecd0]` (id:`dfb507cf` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một khung HDLC sau khi bỏ cờ cho phần bit còn lại là 01111100111110110. Nếu bên nhận xóa mọi bit 0 được chèn ngay sau năm bit 1 liên tiếp thì dữ liệu gốc thu được là gì?
    - A. 01111100111110110
    - B. 0111110111110110
    - C. 0111110011111110
    - D. 011111011111110 ✅
    - *Giải thích:* Đáp án đúng: Đúng: cả hai bit 0 đứng ngay sau các dãy năm bit 1 đều đã bị xóa.
  - `[MỞ RỘNG của f690ecd0]` (id:`ebe5764c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên nhận HDLC đã tách hai cờ ở hai đầu và thu được chuỗi bit 1011111010111110100. Áp dụng quy tắc giải nhồi bit, chuỗi dữ liệu ban đầu là chuỗi nào?
    - A. 101111110111110100
    - B. 1011111010111110100
    - C. 10111111011111100 ✅
    - D. 101111101011111100
    - *Giải thích:* Đáp án đúng: Đúng: đã xóa bit 0 ngay sau mỗi dãy năm bit 1 liên tiếp.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t02__t1` (2 đại diện + 1 mở rộng)

Quên chèn bit 0 ngay cả khi sau 5 bit 1 vốn đã là bit 0 (quy tắc HDLC luôn chèn 0 sau MỌI cụm 5 bit 1 liên tiếp, ví dụ `111110` phải biến thành `1111100`!).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:30663466` — Áp dụng nhồi bit HDLC cho dữ liệu `111110111111`, trước khi gắn cờ đầu/cuối thu được chuỗi nào?
- `[ĐẠI DIỆN]` (id:`b7df27e9` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Trong kỹ thuật nhồi bit HDLC (cờ `01111110`), khi phần dữ liệu gốc chứa đúng chuỗi `111110` (5 bit `1` liên tiếp theo sau đã là sẵn một bit `0`), bên gửi có chèn thêm bit `0` nữa không và kết quả là gì?
  - A. Không cần chèn thêm bit `0` vì chuỗi `111110` vốn đã không trùng với mẫu cờ `01111110`.
  - B. Có, vẫn bắt buộc chèn thêm 1 bit `0` ngay sau 5 bit `1` thành `1111100` để bên nhận giải nhồi đúng. ✅
  - C. Có, nhưng chèn thêm 1 bit `1` vào cuối chuỗi để tạo thành `1111101`.
  - D. Không chèn bit nào mà đổi toàn bộ chuỗi thành byte thoát `ESC = 01111101`.
  - *Giải thích:* Đáp án đúng: Bên nhận luôn tự động xóa 1 bit 0 đứng ngay sau 5 bit 1 liên tiếp. Nếu bên gửi không chèn thêm 0 vào 111110, bên nhận sẽ xóa nhầm bit 0 gốc của dữ liệu. | Bên nhận luôn tự động xóa 1 bit 0 đứng ngay sau 5 bit 1 liên tiếp. Nếu bên gửi không chèn thêm 0 vào 111110, bên nhận sẽ xóa nhầm bit 0 gốc của dữ liệu.
  - `[MỞ RỘNG của b7df27e9]` (id:`67073d82` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Một khung HDLC dùng cờ `01111110`. Giữa hai cờ, bên nhận đọc được đoạn `...1111100...`. Sau khi giải nhồi bit, đoạn dữ liệu gốc tương ứng là gì?
    - A. `11111`, vì cả hai bit `0` sau năm bit `1` đều là bit nhồi phải loại bỏ.
    - B. `111110`, vì chỉ bit `0` đầu tiên sau năm bit `1` là bit nhồi phải loại bỏ. ✅
    - C. `1111100`, vì đoạn này không trùng cờ nên bên nhận giữ nguyên mọi bit.
    - D. Không xác định, vì hai bit `0` liên tiếp sau năm bit `1` báo hiệu khung lỗi.
    - *Giải thích:* Đáp án đúng: Đúng: xóa bit `0` nhồi đầu tiên và giữ lại bit `0` gốc phía sau.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t02__p2` (3 đại diện + 1 mở rộng)

Đóng khung hướng ký tự (Byte-oriented) dùng byte đặc biệt FLAG và ESC: mỗi khi trong dữ liệu xuất hiện byte trùng FLAG hoặc ESC, bên gửi chèn thêm 1 byte ESC ngay trước nó (Byte stuffing). Cách này gắn với bảng mã/byte cố định nên kém linh hoạt với dữ liệu nhị phân tự do ngày nay.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b4a78825` — Một giao thức dùng nhồi byte với cờ FLAG = 0x7E và byte thoát ESC = 0x7D (nếu dữ liệu có FLAG hoặc ESC thì chèn thêm ES…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b69af324` — Trong nhồi byte (byte stuffing), bên gửi xử lý thế nào khi dữ liệu chứa FLAG hoặc ESC?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b69af324]` `id:884a1809` — Trong đóng khung hướng ký tự, khi dữ liệu chứa byte trùng ký tự cờ FLAG, bên gửi dùng kỹ thuật nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:bd0aaacc` — Vì sao đóng khung hướng ký tự kém phổ biến hơn đóng khung hướng bit với dữ liệu nhị phân tự do?

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t02__t2` (1 đại diện + 1 mở rộng)

Nhồi nhầm vào cả phần cờ đầu/cuối `01111110` — chỉ nhồi phần dữ liệu, gắn cờ sau cùng.

- `[ĐẠI DIỆN]` (id:`1d8c27bd` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Trong quy trình đóng khung HDLC, thao tác **nhồi bit (bit stuffing)** được áp dụng lên phần nào của khung truyền?
  - A. Áp dụng cho toàn bộ khung bao gồm cả hai byte cờ `01111110` ở đầu và cuối khung.
  - B. Chỉ áp dụng cho hai byte cờ `01111110` để biến chúng thành `011111010` trước khi truyền.
  - C. Chỉ áp dụng cho phần nội dung bên trong khung (giữa hai cờ), tuyệt đối không nhồi vào hai cờ `01111110` ở đầu và cuối. ✅
  - D. Chỉ áp dụng cho trường `FCS` ở cuối khung, không áp dụng cho trường dữ liệu `Information`.
  - *Giải thích:* Đáp án đúng: Nếu nhồi bit vào cả cờ 01111110 thì cờ sẽ bị biến dạng thành 011111010, làm bên nhận mất hoàn toàn dấu hiệu nhận diện ranh giới khung. | Nếu nhồi bit vào cả cờ 01111110 thì cờ sẽ bị biến dạng thành 011111010, làm bên nhận mất hoàn toàn dấu hiệu nhận diện ranh giới khung.
  - `[MỞ RỘNG của 1d8c27bd]` (id:`766347c5` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Một kỹ sư lập trình HDLC đề xuất nhồi bit lên cả cờ mở đầu và cờ kết thúc `01111110` để xử lý đồng bộ toàn bộ khung. Nếu làm vậy, điều gì xảy ra ở phía nhận?
    - A. Phía nhận vẫn nhận diện khung bình thường vì nó luôn tự loại bỏ mọi bit 0 được nhồi thêm vào hai cờ.
    - B. Phía nhận không còn thấy mẫu cờ chuẩn để xác định ranh giới, nên không tách được khung một cách tin cậy. ✅
    - C. Phía nhận chỉ mất cờ mở đầu, còn cờ kết thúc vẫn được suy ra chính xác từ trường FCS ở cuối khung.
    - D. Phía nhận nhận diện khung nhanh hơn vì cờ dài hơn giúp đồng bộ tốt và tránh nhầm lẫn với phần dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: cờ bị biến dạng nên mất dấu hiệu phân định ranh giới khung.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t02__p3` (1 đại diện + 0 mở rộng)

Đóng khung hướng bit (Bit-oriented, điển hình là HDLC) dùng chuỗi cờ 8-bit `01111110` (bit đầu và cuối bằng 0, ở giữa là 6 bit 1 liên tiếp) đánh dấu đầu và cuối khung.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:6d839923` — Mẫu cờ đánh dấu đầu và cuối khung trong đóng khung hướng bit là chuỗi nào?

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t02__t3` (1 đại diện + 1 mở rộng)

Nhầm PPP có cơ chế kiểm soát luồng và truyền lại khung theo số thứ tự như HDLC — theo MMT.pdf Mục 4.3.2, PPP **không cung cấp kiểm soát luồng và không đánh số thứ tự**.

- `[ĐẠI DIỆN]` (id:`3c294955` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
  **Câu hỏi:** Theo Mục 4.3.2 Giáo trình `MMT.pdf`, phát biểu nào sau đây **SAI** khi nói về giao thức điểm–điểm **PPP (Point-to-Point Protocol)**?
  - A. PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC. ✅
  - B. PPP sử dụng đóng khung hướng byte với cờ `01111110`, `Address = 11111111` và `Control = 00000011`.
  - C. PPP hỗ trợ hai giao thức xác thực là PAP (2 bước, mật khẩu rõ) và CHAP (3 bước, thách thức an toàn hơn).
  - D. PPP chỉ phát hiện lỗi khung bằng trường FCS và loại bỏ khung lỗi, không tự truyền lại.
  - *Giải thích:* Đáp án đúng: PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung; nó chỉ kiểm tra lỗi bằng FCS rồi hủy khung hỏng. | PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung; nó chỉ kiểm tra lỗi bằng FCS rồi hủy khung hỏng.
  - `[MỞ RỘNG của 3c294955]` (id:`9735c768` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
    **Câu hỏi:** Một router gửi gói IP qua liên kết PPP, trong dữ liệu có byte trùng với cờ $01111110$ và byte thoát $01111101$. Nhận xét nào sau đây là **SAI** về cách PPP xử lý tình huống này?
    - A. PPP chèn byte thoát $01111101$ trước byte đặc biệt rồi biến đổi byte đó để bên nhận khôi phục dữ liệu gốc.
    - B. Bên nhận gỡ byte thoát, khôi phục dữ liệu gốc, kiểm tra FCS và loại bỏ khung nếu phát hiện lỗi truyền.
    - C. PPP chèn bit $0$ sau năm bit $1$ liên tiếp trong dữ liệu, đồng thời đánh số khung để yêu cầu truyền lại khi lỗi. ✅
    - D. Cờ $01111110$ đánh dấu đầu và cuối khung, còn Address $11111111$ và Control $00000011$ không dùng để định tuyến.
    - *Giải thích:* Đáp án đúng: Sai: nhồi bit và đánh số để truyền lại là đặc điểm kiểu HDLC, không phải PPP.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t02__p4` (6 đại diện + 1 mở rộng)

Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ thấy **5 bit 1 liên tiếp** thì bên gửi tự động chèn thêm **1 bit 0** để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì loại bỏ bit 0 chèn đó để khôi phục dữ liệu gốc.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:0a5af35c` — Với cờ `01111110` và quy tắc chèn bit `0` sau năm bit `1` liên tiếp, dữ liệu `01111110111110` sau nhồi bit là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:30663466` — Áp dụng nhồi bit HDLC cho dữ liệu `111110111111`, trước khi gắn cờ đầu/cuối thu được chuỗi nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:54ed2fb7` — HDLC nhồi bit dữ liệu `0111111010111111` (chưa gắn cờ) thu được chuỗi nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:5b93589f` — Quy tắc nhồi bit ở bên gửi và giải nhồi ở bên nhận trong đóng khung hướng bit là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 5b93589f]` `id:675a4322` — Trong nhồi bit với cờ `01111110`, bên gửi chèn bit `0` sau bao nhiêu bit `1` liên tiếp trong dữ liệu?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c325fab3` — Mục đích của kỹ thuật nhồi bit (Bit Stuffing) hoặc nhồi byte (Byte Stuffing) ở tầng liên kết dữ liệu là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f690ecd0` — Giải nhồi bit HDLC cho chuỗi đã bỏ cờ `01111101101111100` thu được dữ liệu gốc nào?

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t02__p5` (1 đại diện + 1 mở rộng)

**3 loại khung HDLC (MMT.pdf Hình 4.8):** Mỗi khung **HDLC** chứa tối đa **6 trường**: `Flag` (8b `01111110`), `Address`, `Control`, `Information` (vắng mặt ở S-frame), `FCS` (CRC-16/32) và `Flag` kết thúc. Phân biệt qua các bit đầu trường Control (8 bit chuẩn): **I-frame** (bit đầu `0` — mang dữ liệu người dùng, chứa 3 bit `N(S)`, bit `P/F` và 3 bit `N(R)`); **S-frame** (2 bit đầu `10` — điều khiển luồng/lỗi `RR/RNR/REJ/SREJ`, không mang dữ liệu); **U-frame** (2 bit đầu `11` — quản lý và thiết lập/ngắt liên kết, không đánh số).

- `[ĐẠI DIỆN]` (id:`045d5069` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Trong giao thức **HDLC** (`MMT.pdf` Hình 4.8), dựa vào các bit đầu tiên của trường `Control`, ba loại khung **I-frame**, **S-frame** và **U-frame** được nhận diện lần lượt bởi mẫu bit nào và chức năng tương ứng là gì?
  - A. `1` (I-frame: quản lý liên kết); `00` (S-frame: mang dữ liệu người dùng); `01` (U-frame: kiểm tra lỗi CRC-32).
  - B. `00` (I-frame: điều khiển luồng); `01` (S-frame: mang dữ liệu); `10` (U-frame: phân giải địa chỉ MAC).
  - C. `11` (I-frame: mang dữ liệu); `10` (S-frame: quản lý phiên); `0` (U-frame: truyền không đánh số).
  - D. `0` (I-frame: mang dữ liệu người dùng); `10` (S-frame: điều khiển luồng/lỗi, không mang dữ liệu); `11` (U-frame: quản lý liên kết, không đánh số). ✅
  - *Giải thích:* Đáp án đúng: Trong HDLC, bit đầu trường Control là 0 → I-frame (dữ liệu + N(S), N(R)); 10 → S-frame (RR/RNR/REJ/SREJ); 11 → U-frame (thiết lập/ngắt liên kết, không đánh số). | Trong HDLC, bit đầu trường Control là 0 → I-frame (dữ liệu + N(S), N(R)); 10 → S-frame (RR/RNR/REJ/SREJ); 11 → U-frame (thiết lập/ngắt liên kết, không đánh số).
  - `[MỞ RỘNG của 045d5069]` (id:`424ede8e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Một bộ phân tích đường truyền HDLC ghi lại ba khung: khung thứ nhất có trường Control bắt đầu bằng $0$ và chứa dữ liệu tầng trên; khung thứ hai bắt đầu bằng $10$, không chứa dữ liệu và báo sẵn sàng nhận; khung thứ ba bắt đầu bằng $11$, không đánh số và yêu cầu thiết lập liên kết. Nhận định nào phân loại đúng cả ba khung?
    - A. Khung thứ nhất là S-frame điều khiển luồng, khung thứ hai là I-frame mang dữ liệu, khung thứ ba là U-frame quản lý liên kết.
    - B. Khung thứ nhất là U-frame quản lý liên kết, khung thứ hai là S-frame điều khiển luồng, khung thứ ba là I-frame mang dữ liệu.
    - C. Khung thứ nhất là I-frame mang dữ liệu, khung thứ hai là S-frame điều khiển luồng/lỗi, khung thứ ba là U-frame quản lý liên kết. ✅
    - D. Khung thứ nhất là I-frame mang dữ liệu, khung thứ hai là U-frame quản lý liên kết, khung thứ ba là S-frame điều khiển luồng/lỗi.
    - *Giải thích:* Đáp án đúng: Đúng vì ba tiền tố $0$, $10$, $11$ lần lượt tương ứng I-frame, S-frame và U-frame.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t02__p6` (1 đại diện + 0 mở rộng)

**Giao thức PPP (Point-to-Point Protocol):** Đóng khung hướng byte (cờ `01111110`, trường `Address` cố định `11111111`, `Control` cố định `00000011`, byte thoát `ESC = 01111101`), gồm **LCP** (Link Control Protocol — thiết lập/cấu hình liên kết), xác thực (**PAP** gửi mật khẩu rõ 2 bước; **CHAP** xác thực thách thức 3 bước an toàn hơn) và **NCP** (Network Control Protocol như IPCP cấu hình IP tầng 3). Đặc biệt, **PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung** (chỉ phát hiện lỗi bằng FCS rồi hủy khung lỗi).

- `[ĐẠI DIỆN]` (id:`27be7b62` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Nhận định nào sau đây ĐÚNG khi so sánh khung dữ liệu của giao thức HDLC và giao thức PPP (Mục 4.3 Giáo trình MMT.pdf)?
  - A. PPP đóng khung hướng bit và hỗ trợ kiểm soát luồng theo cửa sổ trượt
  - B. HDLC tối đa 6 trường (I/S/U-frame); PPP có Address=11111111, Control=00000011, không kiểm soát luồng và không đánh số thứ tự ✅
  - C. Cả HDLC và PPP đều không có trường FCS phát hiện lỗi
  - D. PPP dùng 3 loại khung I-frame, S-frame, U-frame giống hệt HDLC
  - *Giải thích:* Khung **HDLC** gồm tối đa 6 trường (`Flag, Address, Control, Information, FCS, Flag`). Khung **PPP** hướng byte cố định `Address=11111111`, `Control=00000011`, `ESC=01111101`, chỉ kiểm tra lỗi bằng FCS và **không kiểm soát luồng, không đánh số thứ tự**.

---

## 5.3. Phát hiện và sửa lỗi

- **`topic_id`:** `mmt_ch2_t03` · **`topic` (tên chuẩn DB):** `Phát hiện và sửa lỗi` · **Blocks:** 11

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t03__f1` (9 đại diện + 16 mở rộng)

| Đại lượng | Công thức chuẩn |
| --- | --- |
| Khoảng cách Hamming $d(x, y)$ | Số vị trí bit khác nhau $=$ số bit 1 trong $x \oplus y$ |
| Phát hiện tối đa $t$ bit lỗi | $t = d_{min} - 1 \iff d_{min} \ge t + 1$ |
| Sửa tối đa $s$ bit lỗi | $s = \lfloor (d_{min} - 1) / 2 \rfloor \iff d_{min} \ge 2s + 1$ |
| Parity chẵn (Even parity) | Chọn bit parity sao cho tổng số bit `1` là **số chẵn** |

**Checksum 16-bit:** $C=\sim\left(\sum_i W_i\right)$ với phép cộng bù 1 và carry vòng; kiểm tra: $\sum_i W_i + C = \text{0xFFFF}$.

- `[ĐẠI DIỆN]` (id:`068ab99b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p4`])
  **Câu hỏi:** Dữ liệu 7-bit 1011001 dùng parity chẵn cho khối 8-bit. Bit parity thêm vào là gì?
  - A. 0, khối 8-bit có tổng 4 bit 1. ✅
  - B. 1, khối 8-bit có tổng 5 bit 1.
  - C. 0, khối 8-bit có tổng 5 bit 1.
  - D. 1, khối 8-bit có tổng 4 bit 1.
  - *Giải thích:* Đáp án đúng: Đúng: Dữ liệu 1011001 đã có bốn bit 1, là số chẵn, nên bit parity phải bằng 0 để tổng số bit 1 vẫn chẵn.
  - `[MỞ RỘNG của 068ab99b]` (id:`5f8a6da6` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p4`])
    **Câu hỏi:** Dữ liệu 10-bit 1101001011 dùng parity chẵn cho khối 11-bit. Bit parity thêm vào là gì?
    - A. 1, khối 11-bit có tổng 6 bit 1.
    - B. 0, khối 11-bit có tổng 7 bit 1.
    - C. 0, khối 11-bit có tổng 6 bit 1. ✅
    - D. 1, khối 11-bit có tổng 7 bit 1.
    - *Giải thích:* Đáp án đúng: Đúng: dữ liệu có 6 bit 1, thêm bit parity 0 giữ tổng là 6, thỏa parity chẵn.
- `[ĐẠI DIỆN]` (id:`28ee8093` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Hai chuỗi bit 101010 và 100110 có khoảng cách Hamming bằng bao nhiêu?
  - A. 2. ✅
  - B. 3.
  - C. 1.
  - D. 4.
  - *Giải thích:* Đáp án đúng: XOR hai chuỗi được $001100$, có đúng hai bit $1$ tương ứng với hai vị trí khác nhau.
  - `[MỞ RỘNG của 28ee8093]` (id:`d3a45649` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Hai chuỗi bit 0110010 và 0101011 có khoảng cách Hamming bằng bao nhiêu?
    - A. 3. ✅
    - B. 2.
    - C. 4.
    - D. 5.
    - *Giải thích:* Đáp án đúng: Đúng vì hai chuỗi khác nhau tại ba vị trí: 3, 4 và 7.
  - `[MỞ RỘNG của 28ee8093]` (id:`f5996834` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Hai chuỗi bit 11010110 và 10110011 có khoảng cách Hamming bằng bao nhiêu?
    - A. 3.
    - B. 5.
    - C. 4. ✅
    - D. 2.
    - *Giải thích:* Đáp án đúng: Đúng vì hai chuỗi khác nhau tại bốn vị trí: 2, 3, 6 và 8.
- `[ĐẠI DIỆN]` (id:`41c0b1de` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Khoảng cách Hamming giữa hai từ mã `10101` và `11110` bằng bao nhiêu?
  - A. $2$ vị trí khác nhau
  - B. $3$ vị trí khác nhau ✅
  - C. $4$ vị trí khác nhau
  - D. $5$ vị trí khác nhau
  - *Giải thích:* Đáp án đúng: $10101 \oplus 11110 = 01011$; đếm số bit $1$ được $3$, đúng định nghĩa khoảng cách Hamming.
  - `[MỞ RỘNG của 41c0b1de]` (id:`b8947129` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Khoảng cách Hamming giữa hai từ mã 100101 và 011110 bằng bao nhiêu?
    - A. $5$ vị trí khác nhau ✅
    - B. $3$ vị trí khác nhau
    - C. $6$ vị trí khác nhau
    - D. $4$ vị trí khác nhau
    - *Giải thích:* Đáp án đúng: Đúng, hai từ mã khác nhau tại 5 vị trí.
  - `[MỞ RỘNG của 41c0b1de]` (id:`c8e9f4d3` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Khoảng cách Hamming giữa hai từ mã 101100 và 010110 bằng bao nhiêu?
    - A. $2$ vị trí khác nhau
    - B. $4$ vị trí khác nhau ✅
    - C. $3$ vị trí khác nhau
    - D. $5$ vị trí khác nhau
    - *Giải thích:* Đáp án đúng: Đúng, hai từ mã khác nhau tại 4 vị trí.
- `[ĐẠI DIỆN]` (id:`4b80e38c` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Một bộ mã khối có khoảng cách Hamming tối thiểu d_min = 5. Bộ mã này đảm bảo phát hiện được tối đa bao nhiêu bit lỗi và sửa được tối đa bao nhiêu bit lỗi trong một từ mã?
  - A. Phát hiện tối đa 4 bit lỗi; sửa tối đa 2 bit lỗi. ✅
  - B. Phát hiện tối đa 5 bit lỗi; sửa tối đa 2 bit lỗi.
  - C. Phát hiện tối đa 4 bit lỗi; sửa tối đa 1 bit lỗi.
  - D. Phát hiện tối đa 3 bit lỗi; sửa tối đa 2 bit lỗi.
  - *Giải thích:* Đáp án đúng: Phát hiện tối đa $t=d_{min}-1=4$ bit; sửa tối đa $s=\lfloor(d_{min}-1)/2\rfloor=2$ bit.
  - `[MỞ RỘNG của 4b80e38c]` (id:`1298b63c` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một bộ giải mã sử dụng bộ mã khối có $d_{\min}=4$. Khi một từ mã bị nhiễu trên đường truyền, giới hạn lỗi mà bộ mã này chắc chắn phát hiện được và giới hạn lỗi mà nó chắc chắn sửa được lần lượt là bao nhiêu?
    - A. Phát hiện tối đa 3 bit lỗi; sửa tối đa 2 bit lỗi.
    - B. Phát hiện tối đa 4 bit lỗi; sửa tối đa 1 bit lỗi.
    - C. Phát hiện tối đa 2 bit lỗi; sửa tối đa 1 bit lỗi.
    - D. Phát hiện tối đa 3 bit lỗi; sửa tối đa 1 bit lỗi. ✅
    - *Giải thích:* Đáp án đúng: Đúng: phát hiện tối đa $4-1=3$ bit và sửa tối đa $\lfloor(4-1)/2\rfloor=1$ bit.
  - `[MỞ RỘNG của 4b80e38c]` (id:`4bcf54ab` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trong một hệ thống truyền dữ liệu, hai từ mã hợp lệ bất kỳ của bộ mã khối luôn khác nhau ở ít nhất 7 vị trí bit. Bộ mã này đảm bảo phát hiện và sửa được tối đa bao nhiêu bit lỗi trong một từ mã nhận được?
    - A. Phát hiện tối đa 7 bit lỗi; sửa tối đa 3 bit lỗi.
    - B. Phát hiện tối đa 6 bit lỗi; sửa tối đa 2 bit lỗi.
    - C. Phát hiện tối đa 6 bit lỗi; sửa tối đa 3 bit lỗi. ✅
    - D. Phát hiện tối đa 5 bit lỗi; sửa tối đa 3 bit lỗi.
    - *Giải thích:* Đáp án đúng: Đúng: phát hiện tối đa $7-1=6$ bit và sửa tối đa $\lfloor(7-1)/2\rfloor=3$ bit.
- `[ĐẠI DIỆN]` (id:`58618f7d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một mã khối có $d_{min}=4$. Nó đảm bảo phát hiện tối đa bao nhiêu bit lỗi và sửa tối đa bao nhiêu bit lỗi?
  - A. Phát hiện $t=4$ bit; sửa $s=2$ bit trong mọi trường hợp.
  - B. Phát hiện $t=1$ bit; sửa $s=0$ bit trong mọi trường hợp.
  - C. Phát hiện $t=2$ bit; sửa $s=2$ bit trong mọi trường hợp.
  - D. Phát hiện $t=3$ bit; sửa $s=1$ bit trong mọi trường hợp. ✅
  - *Giải thích:* Đáp án đúng: $t=4-1=3$ bit phát hiện được và $s=\lfloor(4-1)/2\rfloor=1$ bit sửa được.
  - `[MỞ RỘNG của 58618f7d]` (id:`799545af` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Giả sử hai từ mã hợp lệ bất kỳ của một mã sửa lỗi luôn khác nhau ở ít nhất $6$ vị trí bit. Giới hạn bảo đảm của mã đối với việc phát hiện và sửa lỗi là bao nhiêu?
    - A. Phát hiện $t=6$ bit; sửa $s=3$ bit trong mọi trường hợp.
    - B. Phát hiện $t=5$ bit; sửa $s=3$ bit trong mọi trường hợp.
    - C. Phát hiện $t=5$ bit; sửa $s=2$ bit trong mọi trường hợp. ✅
    - D. Phát hiện $t=4$ bit; sửa $s=2$ bit trong mọi trường hợp.
    - *Giải thích:* Đáp án đúng: Đúng vì $t=6-1=5$ và $s=\lfloor(6-1)/2\rfloor=2$.
  - `[MỞ RỘNG của 58618f7d]` (id:`804b1c98` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một bộ mã khối dùng trên liên kết có khoảng cách Hamming tối thiểu $d_{min}=5$. Trong trường hợp xấu nhất, bộ mã này bảo đảm phát hiện và sửa được tối đa bao nhiêu bit lỗi trong một từ mã?
    - A. Phát hiện $t=5$ bit; sửa $s=2$ bit trong mọi trường hợp.
    - B. Phát hiện $t=4$ bit; sửa $s=2$ bit trong mọi trường hợp. ✅
    - C. Phát hiện $t=4$ bit; sửa $s=1$ bit trong mọi trường hợp.
    - D. Phát hiện $t=3$ bit; sửa $s=2$ bit trong mọi trường hợp.
    - *Giải thích:* Đáp án đúng: Đúng vì $t=5-1=4$ và $s=\lfloor(5-1)/2\rfloor=2$.
- `[ĐẠI DIỆN]` (id:`a9caeffc` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Bộ mã gồm {00000, 01011, 10101, 11110}. Khoảng cách Hamming tối thiểu và số bit lỗi tối đa đảm bảo phát hiện được là bao nhiêu?
  - A. dmin = 2; phát hiện tối đa 1 bit lỗi.
  - B. dmin = 3; phát hiện tối đa 2 bit lỗi. ✅
  - C. dmin = 4; phát hiện tối đa 3 bit lỗi.
  - D. dmin = 5; phát hiện tối đa 4 bit lỗi.
  - *Giải thích:* Đáp án đúng: Cặp gần nhất, chẳng hạn $00000$ và $01011$, khác nhau $3$ vị trí nên $d_{min}=3$ và $t=d_{min}-1=2$.
  - `[MỞ RỘNG của a9caeffc]` (id:`1e2f2a13` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Bộ mã gồm {00000, 01100, 10101, 11011}. Khoảng cách Hamming tối thiểu và số bit lỗi tối đa đảm bảo phát hiện được là bao nhiêu?
    - A. dmin = 3; phát hiện tối đa 2 bit lỗi.
    - B. dmin = 4; phát hiện tối đa 3 bit lỗi.
    - C. dmin = 2; phát hiện tối đa 1 bit lỗi. ✅
    - D. dmin = 5; phát hiện tối đa 4 bit lỗi.
    - *Giải thích:* Đáp án đúng: Đúng, vì dmin = 2 nên chỉ đảm bảo phát hiện được tối đa 1 bit lỗi.
  - `[MỞ RỘNG của a9caeffc]` (id:`d048c3a0` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Bộ mã gồm {000000, 111100, 110011, 001111}. Khoảng cách Hamming tối thiểu và số bit lỗi tối đa đảm bảo phát hiện được là bao nhiêu?
    - A. dmin = 3; phát hiện tối đa 2 bit lỗi.
    - B. dmin = 4; phát hiện tối đa 3 bit lỗi. ✅
    - C. dmin = 5; phát hiện tối đa 4 bit lỗi.
    - D. dmin = 2; phát hiện tối đa 1 bit lỗi.
    - *Giải thích:* Đáp án đúng: Đúng, vì mọi cặp từ mã cách nhau 4 vị trí nên phát hiện được tối đa 3 bit lỗi.
- `[ĐẠI DIỆN]` (id:`cd292718` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
  **Câu hỏi:** Từ mã hợp lệ là `{000, 011, 101, 110}` ($d_{min}=2$). Gửi `101`, lỗi 2 bit biến thành `011`; bộ giải mã làm gì?
  - A. Không phát hiện lỗi, giải mã thành dữ liệu của `011`. ✅
  - B. Tự sửa `011` về `101` vì biết chính xác hai bit đã sai.
  - C. Phát hiện lỗi vì khoảng cách Hamming của `011` bằng 0.
  - D. Phát hiện chắc chắn lỗi 2 bit và yêu cầu bên gửi truyền lại.
  - *Giải thích:* Đáp án đúng: Chuỗi nhận được $011$ tự nó là một từ mã hợp lệ khác, nên bộ giải mã không có dấu hiệu nào để biết đã xảy ra lỗi.
  - `[MỞ RỘNG của cd292718]` (id:`434f7298` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Từ mã hợp lệ là {0000, 0011, 0101, 1001} với $d_{min}=2$. Bên gửi truyền 0101 nhưng hai bit bị đảo, bên nhận thu được 0011. Bộ giải mã sẽ xử lý thế nào?
    - A. Phát hiện chắc chắn lỗi hai bit và yêu cầu bên gửi truyền lại khung.
    - B. Tự sửa chuỗi 0011 về 0101 vì xác định được đúng hai vị trí bit lỗi.
    - C. Không phát hiện lỗi và giải mã thành dữ liệu ứng với từ mã 0011. ✅
    - D. Phát hiện lỗi vì khoảng cách Hamming từ 0011 tới từ mã gần nhất bằng 2.
    - *Giải thích:* Đáp án đúng: Đúng, vì 0011 là từ mã hợp lệ nên bộ giải mã chấp nhận và giải mã theo từ mã này.
  - `[MỞ RỘNG của cd292718]` (id:`7154e02d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Một mã có các từ mã hợp lệ {111, 100, 010, 001} và $d_{min}=2$. Bên gửi truyền 010, nhưng bit thứ nhất và bit thứ ba cùng bị đảo thành 111. Kết quả tại bên nhận là gì?
    - A. Tự sửa chuỗi 111 về 010 vì biết chính xác hai bit đã bị đảo.
    - B. Không phát hiện lỗi và giải mã thành dữ liệu ứng với từ mã 111. ✅
    - C. Phát hiện chắc chắn lỗi hai bit vì mọi lỗi hai bit đều được phát hiện.
    - D. Báo lỗi vì chuỗi 111 không thuộc tập các từ mã hợp lệ đã cho.
    - *Giải thích:* Đáp án đúng: Đúng, vì 111 thuộc tập từ mã hợp lệ nên được chấp nhận như một từ mã không lỗi.
- `[ĐẠI DIỆN]` (id:`d0f05878` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Khoảng cách Hamming giữa hai từ mã cùng độ dài được định nghĩa thế nào?
  - A. Tổng số bit 1 trong cả hai từ mã.
  - B. Số vị trí bit mà hai từ mã có giá trị khác nhau. ✅
  - C. Hiệu độ dài giữa từ mã dài hơn và từ mã ngắn hơn.
  - D. Số bit kiểm tra được thêm vào dữ liệu gốc.
  - *Giải thích:* Đáp án đúng: Đếm từng vị trí tương ứng: mỗi vị trí có bit khác nhau đóng góp $1$, tương đương số bit $1$ trong $x \oplus y$.
  - `[MỞ RỘNG của d0f05878]` (id:`5dbd1e83` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Cho hai từ mã 1100101 và 1010100. Khoảng cách Hamming giữa hai từ mã này bằng bao nhiêu?
    - A. 2
    - B. 3 ✅
    - C. 4
    - D. 5
    - *Giải thích:* Đáp án đúng: Đúng, có đúng ba vị trí mà hai từ mã có giá trị bit khác nhau.
- `[ĐẠI DIỆN]` (id:`f5dd914e` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Dữ liệu 7 bit là 1010101. Nếu thêm một bit parity ở cuối, cặp bit parity cho kiểm tra chẵn và kiểm tra lẻ lần lượt là gì?
  - A. Chẵn: 1; lẻ: 0.
  - B. Chẵn: 0; lẻ: 1. ✅
  - C. Chẵn: 0; lẻ: 0.
  - D. Chẵn: 1; lẻ: 1.
  - *Giải thích:* Đáp án đúng: Dữ liệu có bốn bit $1$: parity chẵn cần thêm $0$ để giữ tổng chẵn, còn parity lẻ cần thêm $1$ để tổng thành năm.
  - `[MỞ RỘNG của f5dd914e]` (id:`6347edab` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một khối dữ liệu 8 bit có giá trị 11001101 được truyền kèm một bit parity đặt ở cuối khối. Bit parity cần chọn cho kiểm tra chẵn và kiểm tra lẻ lần lượt là bao nhiêu?
    - A. Chẵn: 0; lẻ: 0.
    - B. Chẵn: 1; lẻ: 0. ✅
    - C. Chẵn: 0; lẻ: 1.
    - D. Chẵn: 1; lẻ: 1.
    - *Giải thích:* Đáp án đúng: Đúng vì 5 bit 1 cần thêm 1 để thành số chẵn và thêm 0 để vẫn là số lẻ.
  - `[MỞ RỘNG của f5dd914e]` (id:`751a3696` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Bên gửi cần gắn một bit parity vào sau chuỗi dữ liệu 6 bit 011101 trước khi truyền. Nếu xét lần lượt chế độ parity chẵn và parity lẻ, cặp bit parity tương ứng là gì?
    - A. Chẵn: 1; lẻ: 1.
    - B. Chẵn: 1; lẻ: 0.
    - C. Chẵn: 0; lẻ: 0.
    - D. Chẵn: 0; lẻ: 1. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì 4 bit 1 cần thêm 0 để giữ số chẵn và thêm 1 để thành số lẻ.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t03__p1` (2 đại diện + 6 mở rộng)

Lỗi đơn bit (Single-bit error) chỉ có đúng 1 bit bị đảo; Lỗi cụm (Burst error) có từ 2 bit trở lên bị đảo trong cùng một đơn vị dữ liệu (độ dài lỗi cụm tính từ bit lỗi đầu tiên đến bit lỗi cuối cùng).

- `[ĐẠI DIỆN]` (id:`cac42ef9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Lỗi đơn bit và lỗi cụm (burst error) khác nhau thế nào?
  - A. Lỗi đơn đảo đúng 1 bit; lỗi cụm đảo từ 2 bit trở lên trong một đơn vị dữ liệu. ✅
  - B. Lỗi đơn xảy ra trên cáp quang; lỗi cụm xảy ra trên cáp đồng xoắn đôi.
  - C. Lỗi đơn không thể phát hiện bằng parity; lỗi cụm luôn đảo mọi bit trong khung.
  - D. Lỗi đơn đảo đúng 1 byte; lỗi cụm đảo từ 2 byte trở lên trong một đơn vị dữ liệu.
  - *Giải thích:* Đáp án đúng: Phân loại dựa trên số bit bị đảo trong cùng một đơn vị dữ liệu: đúng một bit là lỗi đơn, từ hai bit trở lên là lỗi cụm.
  - `[MỞ RỘNG của cac42ef9]` (id:`3d486a02` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Từ 2 bit trở lên bị đảo trong cùng một đơn vị dữ liệu gọi là gì?
    - A. Lỗi tràn bộ đệm (buffer overflow)
    - B. Lỗi đơn bit (single-bit error)
    - C. Lỗi cụm (burst error) ✅
    - D. Lỗi trôi đường cơ sở (baseline wander)
    - *Giải thích:* Đáp án đúng: Khi từ hai bit trở lên trong cùng một đơn vị dữ liệu bị đảo, đó là lỗi cụm.
  - `[MỞ RỘNG của cac42ef9]` (id:`4843a5f9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi kiểm tra hai khung nhận được, khung thứ nhất chỉ có bit thứ 4 bị đảo giá trị, còn khung thứ hai có các bit thứ 6, 7 và 10 cùng bị đảo. Cách phân loại lỗi nào sau đây là đúng?
    - A. Khung thứ nhất là lỗi cụm, khung thứ hai là lỗi đơn vì các bit lỗi nằm gần nhau.
    - B. Cả hai khung đều là lỗi đơn vì mỗi khung chỉ chứa một nhóm bit bị đảo giá trị.
    - C. Khung thứ nhất là lỗi đơn, khung thứ hai là lỗi cụm vì có từ hai bit bị đảo. ✅
    - D. Cả hai khung đều là lỗi cụm vì bất kỳ bit nào bị đảo cũng tạo thành một cụm lỗi.
    - *Giải thích:* Đáp án đúng: Đúng vì khung thứ nhất đảo đúng một bit, còn khung thứ hai đảo ba bit trong cùng một khung.
  - `[MỞ RỘNG của cac42ef9]` (id:`a5df15d3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi xét một khung dữ liệu bị lỗi mà bit sai đầu tiên ở vị trí thứ $3$ và bit sai cuối cùng ở vị trí thứ $8$ (kể cả khi một vài bit ở giữa không đổi), độ dài lỗi cụm (burst error length) được tính bằng bao nhiêu?
    - A. $6$ bit (từ bit 3 đến bit 8, tính cả hai đầu mút bị lỗi). ✅
    - B. $5$ bit (lấy hiệu $8 - 3$ không tính bit đầu).
    - C. $2$ bit (chỉ đếm đúng bit đầu và bit cuối bị đảo).
    - D. $8$ bit (bằng chỉ số của bit lỗi cuối cùng).
    - *Giải thích:* Đáp án đúng: Đúng: $8 - 3 + 1 = 6$ bit (đếm trọn khoảng bao từ bit 3 tới bit 8).
  - `[MỞ RỘNG của cac42ef9]` (id:`e6f296b7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một đơn vị dữ liệu nhận được có bit lỗi đầu tiên ở vị trí thứ 3 và bit lỗi cuối cùng ở vị trí thứ 9, các bit ở giữa có thể đúng hoặc sai. Độ dài của lỗi cụm trong trường hợp này là bao nhiêu?
    - A. 2 bit, bằng số bit thực tế bị đảo trong đơn vị dữ liệu
    - B. 6 bit, bằng hiệu số giữa hai vị trí bit lỗi biên
    - C. 7 bit, tính từ bit lỗi đầu tiên đến bit lỗi cuối cùng ✅
    - D. 9 bit, tính từ đầu đơn vị dữ liệu đến bit lỗi cuối cùng
    - *Giải thích:* Đáp án đúng: Đúng, độ dài lỗi cụm bao gồm cả hai bit lỗi biên.
- `[ĐẠI DIỆN]` (id:`dfff3973` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một bộ mã gồm 4 từ mã: `00000`, `01110`, `10101`, `11011`. Khoảng cách Hamming tối thiểu $d_{\min}$ và số bit lỗi tối đa đảm bảo **phát hiện** được là bao nhiêu?
  - A. $d_{\min} = 2$, phát hiện tối đa 1 bit lỗi.
  - B. $d_{\min} = 3$, phát hiện tối đa 2 bit lỗi. ✅
  - C. $d_{\min} = 4$, phát hiện tối đa 3 bit lỗi.
  - D. $d_{\min} = 3$, phát hiện tối đa 3 bit lỗi.
  - *Giải thích:* Đáp án đúng: Đúng: Trọng số nhỏ nhất (so với 00000) là 3 (từ mã 01110, 10101); kiểm tra các cặp khác đều ≥ 3 ⇒ $d_{\min}=3$, phát hiện tối đa $d_{\min}-1=2$ bit lỗi.
  - `[MỞ RỘNG của dfff3973]` (id:`d16fe93c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Cho bộ mã nhị phân 7-bit gồm 4 từ mã: `0000000`, `1111000`, `0011110`, `1100110`. Khoảng cách Hamming tối thiểu $d_{\min}$, số bit lỗi tối đa đảm bảo **phát hiện** ($s$) và **tự sửa** ($t$) lần lượt là bao nhiêu?
    - A. $d_{\min} = 4$; phát hiện tối đa $3$ bit lỗi; tự sửa tối đa $1$ bit lỗi. ✅
    - B. $d_{\min} = 4$; phát hiện tối đa $4$ bit lỗi; tự sửa tối đa $2$ bit lỗi.
    - C. $d_{\min} = 3$; phát hiện tối đa $2$ bit lỗi; tự sửa tối đa $1$ bit lỗi.
    - D. $d_{\min} = 2$; phát hiện tối đa $1$ bit lỗi; tự sửa tối đa $0$ bit lỗi.
    - *Giải thích:* Đáp án đúng: Đúng: Mọi cặp từ mã khác nhau đúng 4 vị trí ($d_{\min} = 4$) $\Rightarrow s = 3, t = 1$.
  - `[MỞ RỘNG của dfff3973]` (id:`e1fd16b8` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một bộ mã gồm 4 từ mã: 000000, 110000, 101101, 010111. Khoảng cách Hamming tối thiểu $d_{\min}$ và số bit lỗi tối đa đảm bảo phát hiện được là bao nhiêu?
    - A. $d_{\min} = 2$, phát hiện tối đa 2 bit lỗi.
    - B. $d_{\min} = 3$, phát hiện tối đa 2 bit lỗi.
    - C. $d_{\min} = 2$, phát hiện tối đa 1 bit lỗi. ✅
    - D. $d_{\min} = 1$, phát hiện tối đa 1 bit lỗi.
    - *Giải thích:* Đáp án đúng: Đúng: $d_{\min}=2$ nên phát hiện chắc chắn tối đa $2-1=1$ bit lỗi.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t03__t1` (1 đại diện + 2 mở rộng)

Nhầm $d_{min} = 4$ sửa được 2 bit — thực tế $\lfloor(4-1)/2\rfloor = 1$ bit (chỉ sửa được 2 bit khi $d_{min} \ge 5$!).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:58618f7d` — Một mã khối có $d_{min}=4$. Nó đảm bảo phát hiện tối đa bao nhiêu bit lỗi và sửa tối đa bao nhiêu bit lỗi?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 58618f7d]` `id:799545af` — Giả sử hai từ mã hợp lệ bất kỳ của một mã sửa lỗi luôn khác nhau ở ít nhất $6$ vị trí bit. Giới hạn bảo đảm của mã đối…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 58618f7d]` `id:804b1c98` — Một bộ mã khối dùng trên liên kết có khoảng cách Hamming tối thiểu $d_{min}=5$. Trong trường hợp xấu nhất, bộ mã này bả…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t03__p2` (2 đại diện + 2 mở rộng)

Phát hiện lỗi (Error Detection) chỉ biết khung bị hỏng để hủy và yêu cầu truyền lại (ARQ); Sửa lỗi hướng tới (FEC — Forward Error Correction) tự tính toán khôi phục bit lỗi tại máy nhận mà không cần truyền lại (cần nhiều bit dư thừa hơn).

- `[ĐẠI DIỆN]` (id:`006926fe` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Vì sao sửa lỗi thường khó hơn phát hiện lỗi?
  - A. Vì sửa lỗi cần biết chính xác vị trí bit bị lỗi, còn phát hiện lỗi chỉ cần biết có lỗi. ✅
  - B. Vì phát hiện lỗi luôn cần thêm nhiều bit kiểm tra và thông tin dư thừa hơn sửa lỗi.
  - C. Vì sửa lỗi chỉ thực hiện được ở tầng Ứng dụng sau khi dữ liệu đã được chuyển lên trên.
  - D. Vì bên nhận không thể lưu lại khung đã nhận để xử lý.
  - *Giải thích:* Đáp án đúng: Đúng: Phát hiện chỉ cần nhận ra từ mã nhận được không hợp lệ, còn sửa lỗi phải xác định đúng bit nào đã bị đảo để khôi phục dữ liệu gốc.
  - `[MỞ RỘNG của 006926fe]` (id:`942edea1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Với cùng một khoảng cách Hamming tối thiểu $d_{\min} = 5$, sự khác nhau giữa khả năng phát hiện lỗi tối đa ($s$) và khả năng sửa lỗi tối đa ($t$) là gì?
    - A. Phát hiện tối đa $4$ bit lỗi; chỉ tự sửa tối đa $2$ bit lỗi. ✅
    - B. Phát hiện tối đa $2$ bit lỗi; tự sửa tối đa $4$ bit lỗi.
    - C. Cả phát hiện và tự sửa đều đạt tối đa $4$ bit lỗi.
    - D. Phát hiện tối đa $5$ bit lỗi; tự sửa tối đa $3$ bit lỗi.
    - *Giải thích:* Đáp án đúng: Đúng: $s = 5 - 1 = 4$ bit phát hiện; $t = \lfloor 4/2 \rfloor = 2$ bit tự sửa.
- `[ĐẠI DIỆN]` (id:`0f9111c7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Phát hiện lỗi khác sửa lỗi hướng tới (FEC) ở điểm nào?
  - A. Phát hiện lỗi chỉ ở tầng ứng dụng; FEC chỉ ở tầng liên kết dữ liệu.
  - B. Phát hiện lỗi tự sửa tại đích; FEC chỉ báo lỗi rồi chờ truyền lại khung.
  - C. Phát hiện lỗi chỉ nhận biết có lỗi; FEC còn định vị bit sai để tự sửa. ✅
  - D. Phát hiện lỗi dùng nhiều bit dư hơn; FEC không cần thêm bit dư nào cả.
  - *Giải thích:* Đáp án đúng: Đúng: Phát hiện lỗi chỉ cho biết khung hỏng, trong khi FEC dùng thông tin dư thừa để xác định và khôi phục bit bị sai mà không cần truyền lại.
  - `[MỞ RỘNG của 0f9111c7]` (id:`99fe6c92` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong tình huống truyền thông vệ tinh có độ trễ lan truyền rất lớn (RTT hàng trăm ms), kỹ thuật kiểm soát lỗi nào thường được ưu tiên hơn ARQ đơn thuần?
    - A. Sửa lỗi hướng tới (FEC) vì giúp bên nhận tự khôi phục bit lỗi ngay mà không phải chờ truyền lại. ✅
    - B. Chỉ dùng 1 bit chẵn lẻ rồi yêu cầu truyền lại toàn bộ chuỗi gói từ vệ tinh khi sai.
    - C. Tắt hoàn toàn việc kiểm tra lỗi để giảm số bit kiểm tra xuống bằng 0.
    - D. Chỉ sử dụng tín hiệu Jamming báo xung đột theo cơ chế CSMA/CD.
    - *Giải thích:* Đáp án đúng: Đúng: FEC thêm đủ bit dư để bên nhận tự xác định và đảo lại bit sai mà không chờ truyền lại.

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t03__t2` (1 đại diện + 2 mở rộng)

Quên rằng nếu lỗi biến từ mã hợp lệ này thành một từ mã hợp lệ khác (ví dụ lỗi 2 bit trên mã $d_{min}=2$), bộ giải mã sẽ chấp nhận nhầm là không có lỗi.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cd292718` — Từ mã hợp lệ là `{000, 011, 101, 110}` ($d_{min}=2$). Gửi `101`, lỗi 2 bit biến thành `011`; bộ giải mã làm gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cd292718]` `id:434f7298` — Từ mã hợp lệ là {0000, 0011, 0101, 1001} với $d_{min}=2$. Bên gửi truyền 0101 nhưng hai bit bị đảo, bên nhận thu được 0…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cd292718]` `id:7154e02d` — Một mã có các từ mã hợp lệ {111, 100, 010, 001} và $d_{min}=2$. Bên gửi truyền 010, nhưng bit thứ nhất và bit thứ ba cù…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t03__p3` (3 đại diện + 5 mở rộng)

Mã khối $C(n, k)$ biến khối dữ liệu $k$ bit thành từ mã $n$ bit ($2^k$ từ mã hợp lệ trên tổng $2^n$ tổ hợp). Mã khối tuyến tính có tính chất đặc trưng: phép XOR hai từ mã hợp lệ bất kỳ luôn cho ra một từ mã hợp lệ khác (nên $d_{min}$ bằng trọng số Hamming nhỏ nhất của các từ mã khác 0).

- `[ĐẠI DIỆN]` (id:`903d42d0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Mã khối $C(n,k)$ với $k=4$, $n=5$ có bao nhiêu từ mã hợp lệ trên tổng số tổ hợp 5-bit?
  - A. $4$ từ mã hợp lệ trên $5$ tổ hợp 5-bit
  - B. $10$ từ mã hợp lệ trên $20$ tổ hợp 5-bit
  - C. $16$ từ mã hợp lệ trên $32$ tổ hợp 5-bit ✅
  - D. $32$ từ mã hợp lệ trên $16$ tổ hợp 5-bit
  - *Giải thích:* Đáp án đúng: Số từ mã hợp lệ là $2^k=2^4=16$, còn tổng số chuỗi 5-bit là $2^n=2^5=32$.
  - `[MỞ RỘNG của 903d42d0]` (id:`c91056c8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Một bộ mã hóa khối $C(n,k)$ biến mỗi khối $7$ bit dữ liệu thành một từ mã $10$ bit. Có bao nhiêu từ mã hợp lệ trên tổng số tổ hợp $10$ bit có thể xuất hiện?
    - A. $64$ từ mã hợp lệ trên $512$ tổ hợp $10$ bit
    - B. $256$ từ mã hợp lệ trên $1024$ tổ hợp $10$ bit
    - C. $128$ từ mã hợp lệ trên $1024$ tổ hợp $10$ bit ✅
    - D. $128$ từ mã hợp lệ trên $512$ tổ hợp $10$ bit
    - *Giải thích:* Đáp án đúng: Đúng vì số từ mã hợp lệ là $2^7=128$, còn tổng số tổ hợp $10$ bit là $2^{10}=1024$.
- `[ĐẠI DIỆN]` (id:`a88a969d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Tính chất đặc trưng của mã khối tuyến tính là gì?
  - A. Dịch vòng một từ mã hợp lệ không bao giờ cho từ mã hợp lệ khác.
  - B. Độ dài dữ liệu $k$ luôn lớn hơn độ dài từ mã $n$ sau khi mã hóa.
  - C. Mọi từ mã hợp lệ đều có đúng một bit 1 và còn lại là bit 0.
  - D. XOR hai từ mã hợp lệ luôn cho một từ mã hợp lệ khác trong bộ mã. ✅
  - *Giải thích:* Đáp án đúng: Tính tuyến tính thể hiện ở tính đóng dưới phép XOR: XOR hai từ mã hợp lệ luôn thuộc bộ mã.
  - `[MỞ RỘNG của a88a969d]` (id:`0c6f9c6a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Cho hai từ mã hợp lệ $c_1 = 01101$ và $c_2 = 10110$ thuộc một mã khối tuyến tính. Theo tính chất tuyến tính, vector nào sau đây **bắt buộc** cũng là một từ mã hợp lệ?
    - A. $11011$ (tổng XOR từng bit của $c_1$ và $c_2$). ✅
    - B. $10100$ (kết quả phép OR rồi dịch phải $c_1$).
    - C. $00100$ (kết quả phép AND từng bit của $c_1$ và $c_2$).
    - D. $11111$ (kết quả phủ định toàn bộ bit của từ mã không).
    - *Giải thích:* Đáp án đúng: Đúng: $01101 \oplus 10110 = 11011$ phải nằm trong không gian từ mã tuyến tính.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:a9caeffc` — Bộ mã gồm {00000, 01011, 10101, 11110}. Khoảng cách Hamming tối thiểu và số bit lỗi tối đa đảm bảo phát hiện được là ba…
  - `[MỞ RỘNG của a9caeffc]` (id:`0cbfb55c` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p3`])
    **Câu hỏi:** Mã khối tuyến tính gồm {000000, 011011, 101101, 110110} có $d_{min}$ bằng bao nhiêu?
    - A. $2$, bằng trọng số nhỏ nhất của từ mã khác 0
    - B. $6$, bằng trọng số nhỏ nhất của từ mã khác 0
    - C. $4$, bằng trọng số nhỏ nhất của từ mã khác 0 ✅
    - D. $3$, bằng trọng số nhỏ nhất của từ mã khác 0
    - *Giải thích:* Đáp án đúng: Đúng, cả ba từ mã khác 0 đều có trọng số bằng 4.
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a9caeffc]` `id:1e2f2a13` — Bộ mã gồm {00000, 01100, 10101, 11011}. Khoảng cách Hamming tối thiểu và số bit lỗi tối đa đảm bảo phát hiện được là ba…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a9caeffc]` `id:d048c3a0` — Bộ mã gồm {000000, 111100, 110011, 001111}. Khoảng cách Hamming tối thiểu và số bit lỗi tối đa đảm bảo phát hiện được l…

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t03__t3` (1 đại diện + 2 mở rộng)

Parity hai chiều sửa được 1 bit lỗi, nhưng 2–3 bit lỗi trên cùng một hàng chỉ phát hiện được chứ không sửa được vì không xác định duy nhất vị trí lỗi.

- `[ĐẠI DIỆN]` (id:`3d5e00ad` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Một khối dữ liệu dùng mã Parity hai chiều (2D Parity) gồm 3 hàng và 4 cột. Nếu có đúng 2 bit nằm trên cùng một hàng bị đảo giá trị khi truyền, kỹ thuật 2D Parity có phát hiện được lỗi không và có sửa được không?
  - A. Phát hiện được lỗi, nhưng không sửa chính xác được cả hai bit. ✅
  - B. Không phát hiện được lỗi vì parity của hàng vẫn cho kết quả đúng.
  - C. Phát hiện được lỗi và sửa chính xác được cả hai bit bị đảo.
  - D. Chỉ phát hiện được lỗi khi cả bốn cột đều có bit bị đảo.
  - *Giải thích:* Đáp án đúng: Parity của hàng không đổi vì có hai bit lỗi, nhưng parity của hai cột chứa chúng đều sai nên lỗi được phát hiện; tuy nhiên vị trí hàng không xác định duy nhất để sửa.
  - `[MỞ RỘNG của 3d5e00ad]` (id:`41d9ed35` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một khối dữ liệu dùng mã Parity hai chiều với parity chẵn, gồm 5 hàng và 6 cột dữ liệu. Nếu đúng 2 bit nằm trên cùng một hàng nhưng ở hai cột khác nhau bị đảo giá trị khi truyền, bên nhận có phát hiện và sửa được lỗi không?
    - A. Không phát hiện được vì parity hàng và parity cột đều vẫn đúng.
    - B. Phát hiện được nhờ parity cột, nhưng không xác định được hàng lỗi. ✅
    - C. Phát hiện và sửa được vì parity cột chỉ rõ cả hai vị trí bit lỗi.
    - D. Chỉ phát hiện được nếu đồng thời parity hàng cũng bị sai lệch theo.
    - *Giải thích:* Đáp án đúng: Đúng: hai cột báo lỗi giúp phát hiện, nhưng hàng lỗi vẫn chưa xác định.
  - `[MỞ RỘNG của 3d5e00ad]` (id:`55e8c5a8` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một khối dữ liệu dùng mã Parity hai chiều với parity chẵn, gồm 4 hàng và 7 cột dữ liệu. Nếu đúng 2 bit nằm trên cùng một cột nhưng ở hai hàng khác nhau bị đảo giá trị khi truyền, kết quả kiểm tra tại bên nhận là gì?
    - A. Phát hiện và sửa chính xác được cả hai bit nhờ parity của hai hàng.
    - B. Không phát hiện được vì parity cột và parity hàng đều vẫn đúng nguyên.
    - C. Phát hiện được nhờ parity hàng, nhưng không xác định được cột lỗi. ✅
    - D. Chỉ phát hiện được khi cả bảy cột đều xuất hiện bit bị đảo giá trị.
    - *Giải thích:* Đáp án đúng: Đúng: hai hàng báo lỗi giúp phát hiện, nhưng cột lỗi vẫn chưa xác định.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t03__p4` (3 đại diện + 7 mở rộng)

Bit chẵn lẻ (Parity đơn giản, $n = k+1, d_{min} = 2$) đảm bảo phát hiện mọi lỗi có **số lẻ bit bị sai**, nhưng bỏ lọt mọi lỗi có số chẵn bit bị sai.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:068ab99b` — Dữ liệu 7-bit 1011001 dùng parity chẵn cho khối 8-bit. Bit parity thêm vào là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 068ab99b]` `id:5f8a6da6` — Dữ liệu 10-bit 1101001011 dùng parity chẵn cho khối 11-bit. Bit parity thêm vào là gì?
- `[ĐẠI DIỆN]` (id:`4e500426` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Mã parity đơn giản với $n=k+1$, $d_{min}=2$ đảm bảo phát hiện loại lỗi nào?
  - A. Mọi lỗi có số lẻ bit bị đảo, nhưng không phát hiện lỗi số chẵn bit. ✅
  - B. Mọi lỗi cụm ngắn hơn khung, bất kể số bit bị đảo là chẵn hay lẻ.
  - C. Mọi lỗi có số chẵn bit bị đảo, nhưng không phát hiện lỗi số lẻ bit.
  - D. Mọi lỗi 1 bit và 2 bit, đồng thời tự sửa được lỗi 1 bit tại đích.
  - *Giải thích:* Đáp án đúng: Lỗi số lẻ làm tính chẵn lẻ của tổng số bit $1$ thay đổi nên bị phát hiện; lỗi số chẵn giữ nguyên parity nên lọt qua.
  - `[MỞ RỘNG của 4e500426]` (id:`13603546` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một liên kết dùng bit chẵn lẻ đơn với quy ước tổng số bit 1 trong khung là số chẵn. Khung nhận được vẫn thỏa quy ước này, nhưng thực tế có đúng 2 bit dữ liệu đã bị đảo trong quá trình truyền. Nhận xét nào sau đây là đúng?
    - A. Bộ thu chắc chắn phát hiện được lỗi vì hai bit đảo làm thay đổi tính chẵn lẻ của khung.
    - B. Bộ thu không phát hiện được lỗi vì hai lần đảo đưa tính chẵn lẻ trở về trạng thái ban đầu. ✅
    - C. Bộ thu sửa được cả hai bit lỗi vì tổng số bit 1 trong khung nhận vẫn là số chẵn.
    - D. Bộ thu phát hiện được lỗi nhưng không xác định được vị trí của hai bit đã bị đảo.
    - *Giải thích:* Đáp án đúng: Đúng: số bit bị đảo là số chẵn nên tổng số bit 1 vẫn giữ nguyên tính chẵn lẻ theo quy ước.
  - `[MỞ RỘNG của 4e500426]` (id:`15352aef` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một liên kết dùng parity chẵn với một bit kiểm tra cho mỗi đơn vị dữ liệu. Trong quá trình truyền, đúng hai bit dữ liệu bị đảo giá trị, còn bit parity nhận được không đổi. Bên nhận sẽ xử lý đơn vị dữ liệu này như thế nào?
    - A. Loại bỏ đơn vị dữ liệu vì tính chẵn lẻ của chuỗi bit nhận được đã bị thay đổi.
    - B. Tự động sửa hai bit lỗi vì bit parity cho biết chính xác vị trí của các bit sai.
    - C. Chấp nhận đơn vị dữ liệu vì tính chẵn lẻ tổng thể vẫn đúng dù dữ liệu đã bị sai. ✅
    - D. Yêu cầu truyền lại ngay vì số bit 1 trong chuỗi nhận được chắc chắn không còn là số chẵn.
    - *Giải thích:* Đáp án đúng: Đúng, vì số bit lỗi chẵn khiến kiểm tra parity vẫn cho kết quả hợp lệ.
  - `[MỞ RỘNG của 4e500426]` (id:`1cc301f1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Bit kiểm tra chẵn lẻ đơn giản (Single Parity Bit) có khả năng phát hiện chắc chắn loại lỗi nào sau đây?
    - A. Mọi lỗi làm đảo một số LẺ bit (1, 3, 5... bit). ✅
    - B. Mọi lỗi làm đảo một số CHẴN bit (2, 4... bit).
    - C. Mọi lỗi cụm liên tiếp dài 8 bit bất kỳ.
    - D. Sửa chính xác vị trí 1 bit bị lỗi.
    - *Giải thích:* Đáp án đúng: Đúng: Đảo một số lẻ bit làm tính chẵn/lẻ của tổng số bit 1 thay đổi, nên kiểm tra parity luôn phát hiện được.
  - `[MỞ RỘNG của 4e500426]` (id:`8545b89a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một khung dữ liệu được bảo vệ bằng 1 bit chẵn lẻ (parity chẵn). Nếu nhiễu đường truyền làm đảo đúng **2 bit** bất kỳ trong khung, bên nhận sẽ kết luận gì?
    - A. Chắc chắn phát hiện được lỗi vì có 2 bit đã bị thay đổi.
    - B. Không phát hiện được lỗi vì tổng số bit $1$ vẫn giữ nguyên tính chẵn. ✅
    - C. Tự động xác định đúng vị trí 2 bit lỗi và khôi phục dữ liệu gốc.
    - D. Báo lỗi cụm 2 bit và yêu cầu gửi lại theo cơ chế Hamming.
    - *Giải thích:* Đáp án đúng: Đúng: Đảo 2 bit giữ nguyên tính chẵn của số bit 1 nên bộ kiểm tra parity không báo lỗi.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f5dd914e` — Dữ liệu 7 bit là 1010101. Nếu thêm một bit parity ở cuối, cặp bit parity cho kiểm tra chẵn và kiểm tra lẻ lần lượt là g…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f5dd914e]` `id:6347edab` — Một khối dữ liệu 8 bit có giá trị 11001101 được truyền kèm một bit parity đặt ở cuối khối. Bit parity cần chọn cho kiểm…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f5dd914e]` `id:751a3696` — Bên gửi cần gắn một bit parity vào sau chuỗi dữ liệu 6 bit 011101 trước khi truyền. Nếu xét lần lượt chế độ parity chẵn…

### `[t4]` Bẫy thi thường gặp — `mmt_ch2_t03__t4` (1 đại diện + 1 mở rộng)

Checksum đúng không có nghĩa dữ liệu chắc chắn đúng: lỗi $+k$ ở một từ và $-k$ ở từ khác triệt tiêu nhau trong tổng nên checksum vẫn hợp lệ.

- `[ĐẠI DIỆN]` (id:`5c6a83e6` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Trong kỹ thuật Checksum 16-bit (dùng ở UDP/TCP/IP), trường hợp nào sau đây Checksum có thể KHÔNG phát hiện ra lỗi trên đường truyền?
  - A. Hai từ 16-bit khác nhau bị lỗi đối xứng (một từ tăng thêm k, từ kia giảm đi đúng k). ✅
  - B. Chỉ có đúng 1 bit duy nhất bị đảo từ 0 thành 1 trong toàn bộ gói tin.
  - C. Toàn bộ gói tin chỉ bị tráo đổi giá trị của một từ 16-bit khác 0xFFFF.
  - D. Một từ 16-bit bị đảo bit trọng số thấp nhất (LSB) làm tổng thay đổi 1.
  - *Giải thích:* Đáp án đúng: Checksum dựa trên tổng các từ 16-bit, nên một từ tăng $+k$ và từ khác giảm $-k$ sẽ triệt tiêu nhau, tổng kiểm tra vẫn không đổi.
  - `[MỞ RỘNG của 5c6a83e6]` (id:`408c8d20` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một gói tin dùng Checksum Internet 16-bit bị một thiết bị trung gian hoán đổi vị trí của hai từ dữ liệu 16-bit khác nhau, nhưng không làm thay đổi giá trị của bất kỳ từ nào. Bên nhận kiểm tra checksum sẽ cho kết quả nào?
    - A. Phát hiện lỗi vì thứ tự các từ dữ liệu đã thay đổi so với ban đầu.
    - B. Không phát hiện lỗi vì tổng các từ 16-bit vẫn giữ nguyên giá trị. ✅
    - C. Phát hiện lỗi vì phép bù một của tổng sẽ cho kết quả khác trước.
    - D. Không phát hiện lỗi chỉ khi hai từ bị hoán đổi đều bằng 0xFFFF.
    - *Giải thích:* Đáp án đúng: Đúng. Tổng không đổi khi hoán đổi hai số hạng, vì vậy checksum vẫn khớp.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t03__p5` (1 đại diện + 2 mở rộng)

**Parity hai chiều (2D Parity):** Dữ liệu được xếp thành các hàng, thêm một bit parity cho **mỗi hàng** và một bit parity cho **mỗi cột** (kèm bit parity góc). Bên nhận tính lại parity hàng/cột: **1 bit lỗi** làm đúng một hàng và một cột sai parity, giao điểm của chúng xác định vị trí lỗi nên **sửa được** ($d_{min}=4$, phát hiện tối đa 3 bit lỗi). Nếu **nhiều bit lỗi nằm trên cùng một hàng**: 2 bit lỗi làm parity hàng vẫn đúng nhưng 2 cột sai, còn 3 bit lỗi làm hàng đó và 3 cột sai; cả hai trường hợp đều **phát hiện được nhưng không sửa chắc chắn được** vì không xác định duy nhất được vị trí/hàng chứa lỗi. Riêng 4 bit lỗi tạo thành bốn góc của một hình chữ nhật làm mọi parity hàng/cột đều đúng nên không phát hiện được.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:3d5e00ad` — Một khối dữ liệu dùng mã Parity hai chiều (2D Parity) gồm 3 hàng và 4 cột. Nếu có đúng 2 bit nằm trên cùng một hàng bị…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 3d5e00ad]` `id:41d9ed35` — Một khối dữ liệu dùng mã Parity hai chiều với parity chẵn, gồm 5 hàng và 6 cột dữ liệu. Nếu đúng 2 bit nằm trên cùng mộ…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 3d5e00ad]` `id:55e8c5a8` — Một khối dữ liệu dùng mã Parity hai chiều với parity chẵn, gồm 4 hàng và 7 cột dữ liệu. Nếu đúng 2 bit nằm trên cùng mộ…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t03__p6` (1 đại diện + 1 mở rộng)

**Checksum 16-bit (Internet Checksum):** Dữ liệu được chia thành các từ 16-bit rồi cộng theo số học **bù 1** (carry tràn ra ngoài được cộng vòng lại vào bit thấp nhất); checksum là phần bù 1 của tổng này và được gửi kèm dữ liệu. Bên nhận cộng bù 1 toàn bộ các từ dữ liệu cùng checksum: kết quả bằng `0xFFFF` (tổng bù bằng 0) thì coi như không lỗi, ngược lại khung bị hỏng. Checksum chỉ dựa trên **tổng** nên không phát hiện được **lỗi bù trừ**: một từ tăng $+k$ đồng thời một từ khác giảm $-k$ làm tổng không đổi; tương tự, hoán vị vị trí các từ cũng không làm thay đổi checksum.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:5c6a83e6` — Trong kỹ thuật Checksum 16-bit (dùng ở UDP/TCP/IP), trường hợp nào sau đây Checksum có thể KHÔNG phát hiện ra lỗi trên…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 5c6a83e6]` `id:408c8d20` — Một gói tin dùng Checksum Internet 16-bit bị một thiết bị trung gian hoán đổi vị trí của hai từ dữ liệu 16-bit khác nha…

---

## 5.4. CRC và checksum

- **`topic_id`:** `mmt_ch2_t04` · **`topic` (tên chuẩn DB):** `CRC và checksum` · **Blocks:** 13

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t04__f1` (10 đại diện + 19 mở rộng)

**3 bước tính CRC nhanh (bậc $r$, bộ chia $r+1$ bit):**

1. Gắn đúng $r$ số `0` vào cuối chuỗi dữ liệu $D$.
2. Chia XOR: nếu bit đầu đoạn đang xét là `1` thì XOR với bộ chia, nếu là `0` thì dịch sang phải.
3. Phần dư cuối cùng dài đúng $r$ bit chính là **FCS**. Từ mã gửi đi $= D \parallel \text{FCS}$.

**Bù 1 của số âm $-x$ trên $m$ bit:** Lấy biểu diễn nhị phân $m$ bit của $x$ rồi đảo tất cả các bit ($0 \leftrightarrow 1$).

**Xác suất bỏ lọt lỗi cụm CRC bậc $r$:** $L \le r \Rightarrow 0$ · $L = r + 1 \Rightarrow 2^{-(r-1)}$ · $L > r + 1 \Rightarrow 2^{-r}$.

- `[ĐẠI DIỆN]` (id:`2f38e7c8` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** Biểu diễn $-6$ bằng bù 1 trên 4 bit là dãy nào, giá trị không dấu bao nhiêu?
  - A. `0110`, giá trị không dấu $6$
  - B. `1110`, giá trị không dấu $14$
  - C. `1001`, giá trị không dấu $9$ ✅
  - D. `1010`, giá trị không dấu $10$
  - *Giải thích:* Đáp án đúng: Đúng: $+6$ trên 4 bit là 0110, đảo mọi bit được 1001; đọc không dấu, $1001_2 = 8+1 = 9$.
  - `[MỞ RỘNG của 2f38e7c8]` (id:`473ea467` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Một thanh ghi 6 bit lưu số $-19$ theo mã bù 1. Chuỗi bit trong thanh ghi và giá trị đọc theo kiểu không dấu là bao nhiêu?
    - A. 101101 , giá trị không dấu $45$
    - B. 110011 , giá trị không dấu $51$
    - C. 010011 , giá trị không dấu $19$
    - D. 101100 , giá trị không dấu $44$ ✅
    - *Giải thích:* Đáp án đúng: Đúng: đảo $010011$ được $101100$, tương ứng giá trị không dấu $44$.
  - `[MỞ RỘNG của 2f38e7c8]` (id:`72a9bbe1` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Khi mã hóa số nguyên $-11$ theo hệ bù 1 với độ dài 5 bit để phục vụ phép cộng checksum, dãy bit thu được và giá trị thập phân không dấu tương ứng là gì?
    - A. 01011 , giá trị không dấu $11$
    - B. 10100 , giá trị không dấu $20$ ✅
    - C. 10101 , giá trị không dấu $21$
    - D. 11011 , giá trị không dấu $27$
    - *Giải thích:* Đáp án đúng: Đúng: đảo $01011$ được $10100$, tương ứng giá trị không dấu $20$.
- `[ĐẠI DIỆN]` (id:`42f3ed94` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** CRC với $G(x)=x^3+x+1$ (`1011`) cho dữ liệu `100100` có FCS mấy bit, bằng bao nhiêu?
  - A. 3 bit: `000`
  - B. 3 bit: `110`
  - C. 3 bit: `101` ✅
  - D. 4 bit: `1011`
  - *Giải thích:* Đáp án đúng: Đúng: $G(x)$ có bậc $r=3$ nên gắn ba bit 0 vào dữ liệu thành 100100000; chia XOR cho 1011 được phần dư 101, đó chính là FCS.
  - `[MỞ RỘNG của 42f3ed94]` (id:`449c629d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** CRC với $G(x)=x^4+x+1$ (10011) cho dữ liệu 101110 có FCS mấy bit, bằng bao nhiêu?
    - A. 4 bit: 0101
    - B. 4 bit: 1011 ✅
    - C. 4 bit: 1100
    - D. 4 bit: 0011
    - *Giải thích:* Đáp án đúng: Đúng: số dư 4 bit là 1011.
  - `[MỞ RỘNG của 42f3ed94]` (id:`f5f89352` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** CRC với $G(x)=x^4+x^3+1$ (11001) cho dữ liệu 110101 có FCS mấy bit, bằng bao nhiêu?
    - A. 4 bit: 1011
    - B. 4 bit: 0110
    - C. 4 bit: 1101 ✅
    - D. 4 bit: 1001
    - *Giải thích:* Đáp án đúng: Đúng: số dư 4 bit là 1101.
- `[ĐẠI DIỆN]` (id:`43689709` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Bên nhận CRC nhận được từ mã `110101` với đa thức sinh `G = 1011` (bậc $r=3$). Thực hiện phép chia modulo-2, phần dư (syndrome) bằng bao nhiêu và kết luận thế nào?
  - A. Phần dư khác 0 (100) → Chắc chắn có lỗi và hủy khung. ✅
  - B. Phần dư bằng 000 → Không phát hiện lỗi, chấp nhận khung.
  - C. Phần dư bằng 001 → Tự động đảo bit cuối để sửa lỗi khung.
  - D. Phần dư khác 0 (101) → Chấp nhận khung vì sai dưới 3 bit.
  - *Giải thích:* Đáp án đúng: Đúng: Chia XOR cho kết quả $1101\oplus1011=0110$, hạ 0 rồi $1100\oplus1011=0111$, hạ 1 rồi $1111\oplus1011=0100$; syndrome 100 khác 0 nên chắc chắn có lỗi và phải hủy khung.
  - `[MỞ RỘNG của 43689709]` (id:`33933d80` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bên nhận kiểm tra khung 1110010 bằng đa thức sinh $G=1101$ ($r=3$) theo phép chia modulo-2. Syndrome thu được và quyết định tương ứng nào là đúng?
    - A. Phần dư bằng 010; phát hiện có lỗi nên loại bỏ khung này.
    - B. Phần dư bằng 000; không phát hiện lỗi nên chấp nhận khung. ✅
    - C. Phần dư bằng 001; tự động sửa bit cuối rồi chấp nhận khung.
    - D. Phần dư bằng 111; lỗi dạng burst nhỏ nên vẫn nhận khung.
    - *Giải thích:* Đáp án đúng: Đúng vì syndrome 000 cho thấy không phát hiện lỗi trong khung.
  - `[MỞ RỘNG của 43689709]` (id:`df805dca` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một cổng switch thu được chuỗi bit 1100101 của khung dùng CRC với đa thức sinh $G=1011$ ($r=3$). Khi chia modulo-2 toàn bộ chuỗi cho $G$, syndrome và cách xử lý đúng là gì?
    - A. Phần dư bằng 000; không phát hiện lỗi nên chấp nhận khung.
    - B. Phần dư bằng 101; tự động sửa một bit rồi chấp nhận khung.
    - C. Phần dư bằng 111; phát hiện có lỗi nên loại bỏ khung này. ✅
    - D. Phần dư bằng 010; lỗi còn dưới ngưỡng nên vẫn nhận khung.
    - *Giải thích:* Đáp án đúng: Đúng vì syndrome 111 khác 0 nên khung bị loại bỏ.
- `[ĐẠI DIỆN]` (id:`7542a63e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Dữ liệu gốc D = 110100 và đa thức sinh CRC là G = 1011 (bậc r = 3). Sau khi thêm 3 bit 0 vào cuối D rồi chia modulo-2 (XOR) cho G, phần dư CRC (FCS) thu được bằng bao nhiêu?
  - A. 100. ✅
  - B. 011.
  - C. 101.
  - D. 001.
  - *Giải thích:* Đáp án đúng: Đúng: Gắn 000 được 110100000; XOR liên tiếp với 1011 tại các vị trí có bit đầu bằng 1 cho chuỗi cuối 000000100, nên phần dư 3 bit là 100.
  - `[MỞ RỘNG của 7542a63e]` (id:`23184185` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một khung cần gửi có chuỗi dữ liệu D = 101101. Đa thức sinh CRC được chọn là G = 1101, tương ứng bậc r = 3. Sau khi bổ sung r bit 0 vào cuối D và thực hiện phép chia modulo-2 cho G, phần dư FCS cần gắn vào khung là gì?
    - A. 101
    - B. 011
    - C. 010 ✅
    - D. 110
    - *Giải thích:* Đáp án đúng: Đúng, phép chia modulo-2 cho phần dư 3 bit là 010.
  - `[MỞ RỘNG của 7542a63e]` (id:`f1f5c680` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Bên gửi dùng CRC với dữ liệu D = 11100101 và đa thức sinh G = 10011. Biết bậc của G là r = 4, hãy xác định 4 bit kiểm tra thu được khi chia D kèm 4 bit 0 ở cuối cho G theo modulo-2.
    - A. 1010
    - B. 1100 ✅
    - C. 0111
    - D. 1001
    - *Giải thích:* Đáp án đúng: Đúng, phần dư 4 bit sau phép chia modulo-2 là 1100.
- `[ĐẠI DIỆN]` (id:`b5b7e096` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Dữ liệu `1001`, đa thức sinh $g(x)=x^3+x+1$ (`1011`). FCS và từ mã CRC là gì?
  - A. FCS = `011`; từ mã = `1001011`
  - B. FCS = `110`; từ mã = `1001110` ✅
  - C. FCS = `010`; từ mã = `1001010`
  - D. FCS = `101`; từ mã = `1001101`
  - *Giải thích:* Đáp án đúng: Đúng: Đa thức sinh có bậc $r=3$ nên gắn 000 vào dữ liệu thành 1001000. Chia XOR cho 1011 được phần dư 110, ghép vào dữ liệu cho từ mã 1001110.
  - `[MỞ RỘNG của b5b7e096]` (id:`df6aab1f` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một khung dữ liệu có dãy bit thông tin là 1101 và sử dụng đa thức sinh $g(x)=x^3+x+1$ (1011) để tạo mã CRC. Phần dư FCS và từ mã truyền đi lần lượt là gì?
    - A. FCS = 101; từ mã = 1101101
    - B. FCS = 001; từ mã = 1101001 ✅
    - C. FCS = 010; từ mã = 1101010
    - D. FCS = 110; từ mã = 1101110
    - *Giải thích:* Đáp án đúng: Thêm ba bit 0 rồi chia modulo-2 cho 1011 cho phần dư 001, ghép vào dữ liệu được 1101001.
  - `[MỞ RỘNG của b5b7e096]` (id:`f0db7742` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Bên gửi cần truyền dãy bit 101101 bằng mã CRC với đa thức sinh $g(x)=x^4+x+1$ (10011). Hãy xác định FCS và từ mã hoàn chỉnh được gửi đi.
    - A. FCS = 0111; từ mã = 1011010111
    - B. FCS = 1010; từ mã = 1011011010
    - C. FCS = 1110; từ mã = 1011011110 ✅
    - D. FCS = 0101; từ mã = 1011010101
    - *Giải thích:* Đáp án đúng: Thêm bốn bit 0 rồi chia modulo-2 cho 10011 cho phần dư 1110, ghép vào dữ liệu được 1011011110.
- `[ĐẠI DIỆN]` (id:`d42b3f85` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Dùng $g(x)=x^3+1$ (`1001`) tính CRC cho dữ liệu `10110`. Từ mã gửi đi là gì?
  - A. `10110000`
  - B. `10110100` ✅
  - C. `10110110`
  - D. `10110011`
  - *Giải thích:* Đáp án đúng: Đúng: Bậc $r=3$ nên gắn 000 thành 10110000, chia XOR cho 1001 được phần dư 100; thay 000 bằng 100 cho từ mã 10110100.
  - `[MỞ RỘNG của d42b3f85]` (id:`6a86abe5` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một khung dữ liệu $110100$ được bảo vệ bằng CRC với đa thức sinh $g(x)=x^4+x+1$ (chuỗi bit $10011$). Từ mã được truyền đi là gì?
    - A. 1101001100
    - B. 1101000000
    - C. 1101000011 ✅
    - D. 1101000110
    - *Giải thích:* Đáp án đúng: Đúng: phần dư của phép chia là $0011$ nên từ mã là $1101000011$.
  - `[MỞ RỘNG của d42b3f85]` (id:`f199f2cb` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Bên gửi dùng đa thức sinh $g(x)=x^3+x+1$ (chuỗi bit $1011$) để tính CRC cho chuỗi dữ liệu $111001$. Chuỗi bit hoàn chỉnh được gửi đi là gì?
    - A. 111001010
    - B. 111001101 ✅
    - C. 111001110
    - D. 111001000
    - *Giải thích:* Đáp án đúng: Đúng: phần dư là $101$ nên từ mã là $111001101$.
- `[ĐẠI DIỆN]` (id:`e75f0f1e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Dùng CRC với dữ liệu D = 10110 và đa thức sinh G = 101 ($x^2+1$, bậc $r=2$). Phần dư FCS 2 bit và từ mã gửi đi lần lượt là bao nhiêu?
  - A. FCS = 01; Từ mã = 1011001.
  - B. FCS = 10; Từ mã = 1011010. ✅
  - C. FCS = 00; Từ mã = 1011000.
  - D. FCS = 11; Từ mã = 1011011.
  - *Giải thích:* Đáp án đúng: Đúng: Vì $r=2$, gắn 00 vào D thành 1011000 rồi chia XOR cho 101 được phần dư 10; thay 00 bằng 10 cho từ mã 1011010.
  - `[MỞ RỘNG của e75f0f1e]` (id:`6003fab1` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Dùng CRC với dữ liệu D = 110101 và đa thức sinh G = 1001 ($x^3+1$, bậc $r=3$). Phần dư FCS 3 bit và từ mã gửi đi lần lượt là bao nhiêu?
    - A. FCS = 101; Từ mã = 110101101.
    - B. FCS = 000; Từ mã = 110101000.
    - C. FCS = 011; Từ mã = 110101011. ✅
    - D. FCS = 110; Từ mã = 110101110.
    - *Giải thích:* Đáp án đúng: Đúng: phép chia XOR 110101000 cho 1001 cho phần dư 011.
  - `[MỞ RỘNG của e75f0f1e]` (id:`c37167b4` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Dùng CRC với dữ liệu D = 1011011 và đa thức sinh G = 1101 ($x^3+x^2+1$, bậc $r=3$). Phần dư FCS 3 bit và từ mã gửi đi lần lượt là bao nhiêu?
    - A. FCS = 001; Từ mã = 1011011001. ✅
    - B. FCS = 010; Từ mã = 1011011010.
    - C. FCS = 100; Từ mã = 1011011100.
    - D. FCS = 111; Từ mã = 1011011111.
    - *Giải thích:* Đáp án đúng: Đúng: phép chia XOR 1011011000 cho 1101 cho phần dư 001.
- `[ĐẠI DIỆN]` (id:`f23ba778` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
  **Câu hỏi:** CRC-32 khác CRC-16 thế nào về phát hiện lỗi cụm và chi phí?
  - A. CRC-32 tự sửa burst tới 32 bit, CRC-16 chỉ phát hiện các burst ấy.
  - B. Cả hai đảm bảo burst như nhau, chỉ khác tên gọi của trường FCS.
  - C. CRC-16 đảm bảo burst tới 32 bit, FCS ngắn hơn CRC-32 thêm 2 byte.
  - D. CRC-32 đảm bảo burst tới 32 bit, FCS dài hơn CRC-16 thêm 2 byte. ✅
  - *Giải thích:* Đáp án đúng: Đúng: CRC bậc $r$ đảm bảo phát hiện mọi burst dài tối đa $r$ bit, nên CRC-32 đạt 32 bit; đổi lại FCS dài 32 bit thay vì 16 bit, tốn thêm 2 byte.
  - `[MỞ RỘNG của f23ba778]` (id:`6ec9d42e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
    **Câu hỏi:** Một liên kết thường xuất hiện nhiễu xung gây lỗi cụm dài tới 20 bit. Để chắc chắn phát hiện mọi lỗi cụm như vậy, lựa chọn nào đúng?
    - A. Dùng CRC-16 vì đảm bảo phát hiện burst tới 20 bit, FCS dài 2 byte.
    - B. Dùng CRC-16 vì tự sửa được burst tới 20 bit, FCS dài 4 byte.
    - C. Dùng CRC-32 vì đảm bảo phát hiện burst tới 32 bit, FCS dài 4 byte. ✅
    - D. Dùng CRC-32 vì đảm bảo phát hiện burst vô hạn, FCS dài 2 byte.
    - *Giải thích:* Đáp án đúng: Đúng: CRC-32 đảm bảo phát hiện burst tới 32 bit và FCS dài 4 byte.
- `[ĐẠI DIỆN]` (id:`fb088746` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Bên nhận thu được khung bit 110101111 và kiểm tra với đa thức sinh CRC G = 1011 (bậc 3). Khung này có hợp lệ (không phát hiện lỗi) hay bị lỗi?
  - A. Không hợp lệ vì phép chia modulo-2 cho phần dư khác 0.
  - B. Hợp lệ vì số lượng bit 1 trong khung là số chẵn.
  - C. Hợp lệ vì phần dư chia modulo-2 bằng 000. ✅
  - D. Không thể kiểm tra nếu không biết riêng tách phần dữ liệu và phần FCS.
  - *Giải thích:* Đáp án đúng: Đúng: từ mã hợp lệ thỏa mãn $C(x) \bmod G(x) = 0$; ở đây phần dư là 000 nên bên nhận chấp nhận khung.
  - `[MỞ RỘNG của fb088746]` (id:`4adf8722` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Giả sử khung tới nơi là $1110011010$, trong khi đa thức sinh CRC được thỏa thuận là $G=10101$ bậc $4$. Bên nhận nên đánh giá khung này thế nào?
    - A. Hợp lệ vì phép chia modulo-2 cho phần dư $0000$.
    - B. Hợp lệ vì bốn bit cuối của khung trùng với đa thức sinh.
    - C. Không hợp lệ vì phép chia modulo-2 cho phần dư $0001$. ✅
    - D. Không hợp lệ vì tổng số bit $1$ trong khung là số lẻ.
    - *Giải thích:* Đáp án đúng: Phần dư khác $0$ cho thấy khung đã bị lỗi.
  - `[MỞ RỘNG của fb088746]` (id:`c6d0397c` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một trạm nhận được toàn bộ khung $1011011110$ và dùng đa thức sinh $G=10011$ bậc $4$ để kiểm tra CRC. Kết luận nào đúng về khung này?
    - A. Không hợp lệ vì phép chia modulo-2 cho phần dư $1110$.
    - B. Hợp lệ vì phép chia modulo-2 cho phần dư $0000$. ✅
    - C. Hợp lệ vì tổng số bit $1$ trong khung là số chẵn.
    - D. Không thể kết luận nếu chưa tách riêng dữ liệu và FCS.
    - *Giải thích:* Đáp án đúng: Phần dư bằng $0$ là tiêu chí để CRC không phát hiện lỗi.
- `[ĐẠI DIỆN]` (id:`ffc1e1ba` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
  **Câu hỏi:** Đa thức sinh CRC có bậc r thì tạo bao nhiêu bit kiểm tra và đảm bảo phát hiện lỗi cụm tới độ dài nào?
  - A. r bit kiểm tra; mọi lỗi cụm có độ dài không vượt quá r. ✅
  - B. r + 1 bit kiểm tra; mọi lỗi cụm có độ dài đúng bằng r + 1 bit.
  - C. 1 bit kiểm tra; mọi lỗi cụm có độ dài bất kỳ trong khung dữ liệu.
  - D. 2r bit kiểm tra; chỉ các lỗi cụm dài hơn 2r bit mới được phát hiện.
  - *Giải thích:* Đáp án đúng: Đúng: đa thức sinh bậc $r$ cho phần dư FCS dài đúng $r$ bit, và CRC bảo đảm phát hiện mọi lỗi cụm có độ dài không vượt quá $r$.
  - `[MỞ RỘNG của ffc1e1ba]` (id:`7a84d302` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
    **Câu hỏi:** Phía nhận chia toàn bộ khung CRC nhận được cho đa thức sinh G(x) và thu được số dư bằng 0. Kết luận đúng nhất là gì?
    - A. Khung chắc chắn không có lỗi vì mọi mẫu lỗi đều tạo số dư khác 0.
    - B. Khung được chấp nhận là hợp lệ nhưng vẫn có thể chứa lỗi không bị phát hiện. ✅
    - C. Khung chắc chắn có lỗi vì số dư đúng phải bằng chính đa thức sinh G(x).
    - D. Khung chỉ hợp lệ khi số dư bằng phần bit kiểm tra CRC được gửi kèm.
    - *Giải thích:* Đáp án đúng: Đúng vì số dư 0 chỉ cho thấy khung thỏa điều kiện CRC, không bảo đảm tuyệt đối không lỗi.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 22c67337]` (id:`9813443c` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Dữ liệu là 11101, đa thức sinh CRC là 10011. Từ mã CRC gửi đi là chuỗi nào?
    - A. 111010101
    - B. 111010001 ✅
    - C. 111010000
    - D. 111011001
    - *Giải thích:* Đáp án đúng: Đúng vì số dư CRC tính được là 0001, ghép sau dữ liệu 11101.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t04__p1` (6 đại diện + 7 mở rộng)

CRC (Cyclic Redundancy Check) dùng phép chia đa thức modulo-2 (không nhớ, cộng/trừ đều là XOR). Đa thức sinh $G(x)$ bậc $r$ (độ dài $r+1$ bit) **phải có hệ số cao nhất ($x^r$) và hệ số hằng ($1$) đều bằng 1**. Từ mã hợp lệ thỏa mãn $C(x) \bmod G(x) = 0$.

- `[ĐẠI DIỆN]` (id:`1b3f60ce` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** So sánh hai đa thức sinh bậc 3 là $G_1(x) = x^3 + x + 1$ (`1011`) và $G_2(x) = x^3 + 1$ (`1001`). Vì sao $G_2(x)$ phát hiện lỗi 2 bit kém hơn $G_1(x)$?
  - A. Vì $G_2(x)$ chỉ tạo ra 2 bit kiểm tra thay vì 3 bit.
  - B. Vì $x^{3k} + 1$ chia hết cho $x^3 + 1$ nên bỏ sót lỗi 2 bit cách nhau bội số của 3. ✅
  - C. Vì $G_2(x)$ không có hệ số hằng bằng 1.
  - D. Vì $G_2(x)$ chỉ áp dụng được cho tầng Vật lý.
  - *Giải thích:* Đáp án đúng: Đúng: Đa thức 1001 (x³+1) chia hết mọi đa thức lỗi 2 bit dạng x^(3k)+1 (hai bit lỗi cách nhau 3, 6, 9... bit) nên không phát hiện được.
  - `[MỞ RỘNG của 1b3f60ce]` (id:`fb56297e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một hệ thống dùng CRC với đa thức sinh $G(x)=x^5+1$ (100001) cho khung dài 64 bit. Một lỗi làm đảo hai bit cách nhau đúng 15 vị trí nhưng bên nhận vẫn thu được phần dư bằng 0. Nguyên nhân là gì?
    - A. Vì đa thức sinh bậc 5 tạo 5 bit kiểm tra nên mọi lỗi hai bit đều bị bỏ sót.
    - B. Vì hệ số hằng của đa thức sinh bằng 0 nên lỗi hai bit không làm thay đổi phần dư.
    - C. Vì đa thức lỗi $x^i(x^{15}+1)$ chia hết cho $x^5+1$ do 15 là bội số của 5. ✅
    - D. Vì hai bit lỗi cách nhau 15 vị trí luôn tương đương với một lỗi burst dài 5 bit.
    - *Giải thích:* Đáp án đúng: Đúng: $x^{15}+1$ chia hết cho $x^5+1$ vì 15 là bội số của 5.
- `[ĐẠI DIỆN]` (id:`22c67337` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Bên gửi tạo từ mã CRC với dữ liệu `1101` và đa thức sinh `G(x) = x³ + x + 1` (bộ chia `1011`). Chuỗi 7 bit truyền đi (dữ liệu + 3 bit FCS) là chuỗi nào?
  - A. `1101001`. ✅
  - B. `1101011`.
  - C. `1101100`.
  - D. `1101110`.
  - *Giải thích:* Đáp án đúng: Đúng: Thêm 3 số 0 được 1101000. Chia XOR cho 1011: 1101⊕1011=0110 → 1100⊕1011=0111 → 1110⊕1011=0101 → 1010⊕1011=0001 ⇒ FCS = 001 ⇒ từ mã 1101001.
  - `[MỞ RỘNG của 22c67337]` (id:`b0755edc` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên gửi tạo từ mã CRC với dữ liệu 10101 và đa thức sinh G(x) = x⁴ + x + 1 (bộ chia 10011). Chuỗi 9 bit truyền đi (dữ liệu + 4 bit FCS) là chuỗi nào?
    - A. 101010101
    - B. 101011010 ✅
    - C. 101011001
    - D. 101010110
    - *Giải thích:* Đáp án đúng: Đúng: số dư của 101010000 chia modulo-2 cho 10011 là 1010.
- `[ĐẠI DIỆN]` (id:`2ebfa996` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Bên nhận sử dụng đa thức sinh CRC `1011` (bậc 3) và nhận được từ mã 7 bit `1101101`. Phần dư (syndrome) khi chia modulo-2 bằng bao nhiêu và khung tin có được chấp nhận không?
  - A. Syndrome = `000` — chấp nhận khung.
  - B. Syndrome = `100` — loại bỏ khung lỗi. ✅
  - C. Syndrome = `011` — loại bỏ khung lỗi.
  - D. Syndrome = `111` — chấp nhận khung.
  - *Giải thích:* Đáp án đúng: Đúng: Chia modulo-2: 1101101 = 1101001 ⊕ 0000100; do 1101001 chia hết cho 1011 nên phần dư (syndrome) bằng 100 ≠ 0 ⇒ loại bỏ khung lỗi.
  - `[MỞ RỘNG của 2ebfa996]` (id:`3c096233` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Tại phía thu, một khung 7 bit có dạng 1110011 được kiểm tra bằng đa thức sinh CRC 1101 (bậc 3). Sau phép chia modulo-2, phần dư thu được là bao nhiêu và quyết định xử lý khung là gì?
    - A. Syndrome = 000 — chấp nhận khung tin.
    - B. Syndrome = 101 — loại bỏ khung lỗi.
    - C. Syndrome = 001 — loại bỏ khung lỗi. ✅
    - D. Syndrome = 110 — chấp nhận khung tin.
    - *Giải thích:* Đáp án đúng: Đúng: phép chia modulo-2 cho phần dư 001, khác 000 nên khung bị loại bỏ.
  - `[MỞ RỘNG của 2ebfa996]` (id:`7fb53e2d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một bộ kiểm tra CRC dùng đa thức sinh 10011 (bậc 4) để xét từ mã 10 bit 1011010110 vừa nhận. Hãy xác định syndrome và cho biết khung có bị loại bỏ do lỗi hay không.
    - A. Syndrome = 0000 — chấp nhận khung tin.
    - B. Syndrome = 1000 — loại bỏ khung lỗi. ✅
    - C. Syndrome = 0110 — loại bỏ khung lỗi.
    - D. Syndrome = 1111 — chấp nhận khung tin.
    - *Giải thích:* Đáp án đúng: Đúng: phép chia modulo-2 cho phần dư 1000, khác 0000 nên khung bị loại bỏ.
- `[ĐẠI DIỆN]` (id:`37c1cce3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
  **Câu hỏi:** Trong phép toán CRC (Cyclic Redundancy Check), nếu đa thức sinh G(x) có bậc r thì độ dài chuỗi phần dư CRC (FCS) gắn thêm vào cuối dữ liệu là bao nhiêu bit?
  - A. r bit. ✅
  - B. r + 1 bit.
  - C. 2r bit.
  - D. r − 1 bit.
  - *Giải thích:* Đáp án đúng: Đúng: $G(x)$ bậc $r$ có $r+1$ hệ số, nhưng phần dư của phép chia modulo-2 có bậc nhỏ hơn $r$ nên được biểu diễn bằng đúng $r$ bit, kể cả các bit 0 ở đầu.
  - `[MỞ RỘNG của 37c1cce3]` (id:`95adc24d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
    **Câu hỏi:** Một khung dữ liệu 240 bit được bảo vệ bằng CRC với đa thức sinh G(x) có bậc 16. Tổng số bit của khung được truyền đi, bao gồm phần dư CRC, là bao nhiêu?
    - A. 224 bit
    - B. 240 bit
    - C. 256 bit ✅
    - D. 272 bit
    - *Giải thích:* Đáp án đúng: Đúng vì phần dư CRC dài 16 bit và được gắn thêm vào 240 bit dữ liệu.
- `[ĐẠI DIỆN]` (id:`b258d258` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong phép chia đa thức modulo-2 của thuật toán CRC, phép cộng và phép trừ từng bit được thực hiện bằng phép toán logic nào?
  - A. Phép XOR (không nhớ). ✅
  - B. Phép AND có nhớ.
  - C. Phép OR nhị phân.
  - D. Phép cộng số nguyên có nhớ (carry).
  - *Giải thích:* Đáp án đúng: Đúng: Trên GF(2), cộng và trừ từng bit đều là XOR không nhớ: $0\oplus0=0$, $1\oplus1=0$ và $1\oplus0=1$.
  - `[MỞ RỘNG của b258d258]` (id:`cc0a9fdd` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một bước chia CRC, hai chuỗi bit 11010 và 10101 được kết hợp theo phép toán modulo-2. Kết quả thu được là gì?
    - A. 11111, vì mỗi cặp bit được kết hợp bằng phép OR.
    - B. 10000, vì mỗi cặp bit được kết hợp bằng phép AND.
    - C. 01111, vì mỗi cặp bit được kết hợp bằng phép XOR. ✅
    - D. 01001, vì phép trừ nhị phân có vay giữa các bit.
    - *Giải thích:* Đáp án đúng: Đúng: XOR từng cặp bit cho 01111 và không phát sinh nhớ.
- `[ĐẠI DIỆN]` (id:`e42b569c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Điều kiện bắt buộc đối với một đa thức sinh $G(x)$ bậc $r$ hợp lệ trong phương pháp kiểm tra lỗi CRC là gì?
  - A. Hệ số của số hạng bậc cao nhất ($x^r$) và hệ số tự do ($1$) đều phải bằng 1. ✅
  - B. Tất cả các hệ số từ $x^0$ đến $x^r$ đều phải bằng 0.
  - C. Tổng số bit 1 trong biểu diễn nhị phân của $G(x)$ bắt buộc là số chẵn.
  - D. Bậc $r$ luôn phải cố định bằng đúng 8 bit trong mọi chuẩn mạng.
  - *Giải thích:* Đáp án đúng: Đúng: $G(x)$ phải có hệ số của $x^r$ bằng 1 để đúng bậc $r$ và hệ số hằng bằng 1, tức biểu diễn nhị phân bắt đầu và kết thúc đều bằng bit 1.
  - `[MỞ RỘNG của e42b569c]` (id:`7765b3fc` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi thiết kế mã CRC có phần dư 4 bit, đa thức sinh nào sau đây thỏa điều kiện để được chọn làm $G(x)$ bậc 4?
    - A. $G(x)=x^4+x^3+x$, có hạng tử bậc cao nhất nhưng thiếu hạng tử tự do.
    - B. $G(x)=x^3+x^2+1$, có hạng tử tự do nhưng bậc của đa thức chỉ bằng 3.
    - C. $G(x)=x^4+x^3+1$, có hạng tử bậc 4 và hạng tử tự do đều bằng 1. ✅
    - D. $G(x)=x^5+x^2+1$, có hạng tử tự do nhưng bậc của đa thức bằng 5.
    - *Giải thích:* Đáp án đúng: Đúng vì đa thức có bậc 4 và hệ số tự do bằng 1.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t04__t1` (6 đại diện + 12 mở rộng)

Gắn nhầm $r+1$ số 0 thay vì $r$ số 0 (bộ chia 4 bit `1011` có bậc $r = 3$, chỉ gắn 3 số 0 và FCS dài 3 bit).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:37c1cce3` — Trong phép toán CRC (Cyclic Redundancy Check), nếu đa thức sinh G(x) có bậc r thì độ dài chuỗi phần dư CRC (FCS) gắn th…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 37c1cce3]` `id:95adc24d` — Một khung dữ liệu 240 bit được bảo vệ bằng CRC với đa thức sinh G(x) có bậc 16. Tổng số bit của khung được truyền đi, b…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:42f3ed94` — CRC với $G(x)=x^3+x+1$ (`1011`) cho dữ liệu `100100` có FCS mấy bit, bằng bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 42f3ed94]` `id:449c629d` — CRC với $G(x)=x^4+x+1$ (10011) cho dữ liệu 101110 có FCS mấy bit, bằng bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 42f3ed94]` `id:f5f89352` — CRC với $G(x)=x^4+x^3+1$ (11001) cho dữ liệu 110101 có FCS mấy bit, bằng bao nhiêu?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7542a63e` — Dữ liệu gốc D = 110100 và đa thức sinh CRC là G = 1011 (bậc r = 3). Sau khi thêm 3 bit 0 vào cuối D rồi chia modulo-2 (…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7542a63e]` `id:23184185` — Một khung cần gửi có chuỗi dữ liệu D = 101101. Đa thức sinh CRC được chọn là G = 1101, tương ứng bậc r = 3. Sau khi bổ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7542a63e]` `id:f1f5c680` — Bên gửi dùng CRC với dữ liệu D = 11100101 và đa thức sinh G = 10011. Biết bậc của G là r = 4, hãy xác định 4 bit kiểm t…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b5b7e096` — Dữ liệu `1001`, đa thức sinh $g(x)=x^3+x+1$ (`1011`). FCS và từ mã CRC là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b5b7e096]` `id:df6aab1f` — Một khung dữ liệu có dãy bit thông tin là 1101 và sử dụng đa thức sinh $g(x)=x^3+x+1$ (1011) để tạo mã CRC. Phần dư FCS…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b5b7e096]` `id:f0db7742` — Bên gửi cần truyền dãy bit 101101 bằng mã CRC với đa thức sinh $g(x)=x^4+x+1$ (10011). Hãy xác định FCS và từ mã hoàn c…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:d42b3f85` — Dùng $g(x)=x^3+1$ (`1001`) tính CRC cho dữ liệu `10110`. Từ mã gửi đi là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d42b3f85]` `id:6a86abe5` — Một khung dữ liệu $110100$ được bảo vệ bằng CRC với đa thức sinh $g(x)=x^4+x+1$ (chuỗi bit $10011$). Từ mã được truyền…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d42b3f85]` `id:f199f2cb` — Bên gửi dùng đa thức sinh $g(x)=x^3+x+1$ (chuỗi bit $1011$) để tính CRC cho chuỗi dữ liệu $111001$. Chuỗi bit hoàn chỉn…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e75f0f1e` — Dùng CRC với dữ liệu D = 10110 và đa thức sinh G = 101 ($x^2+1$, bậc $r=2$). Phần dư FCS 2 bit và từ mã gửi đi lần lượt…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e75f0f1e]` `id:6003fab1` — Dùng CRC với dữ liệu D = 110101 và đa thức sinh G = 1001 ($x^3+1$, bậc $r=3$). Phần dư FCS 3 bit và từ mã gửi đi lần lư…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e75f0f1e]` `id:c37167b4` — Dùng CRC với dữ liệu D = 1011011 và đa thức sinh G = 1101 ($x^3+x^2+1$, bậc $r=3$). Phần dư FCS 3 bit và từ mã gửi đi l…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 22c67337]` `id:9813443c` — Dữ liệu là 11101, đa thức sinh CRC là 10011. Từ mã CRC gửi đi là chuỗi nào?

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t04__p2` (5 đại diện + 12 mở rộng)

Tại bên nhận, chia toàn bộ từ mã nhận được cho $G(x)$: nếu phần dư (syndrome) bằng 0 thì chấp nhận; khác 0 thì chắc chắn có lỗi và hủy khung. **Lỗi $E(x)$ KHÔNG bị phát hiện khi và chỉ khi $E(x)$ chia hết cho $G(x)$**.

- `[ĐẠI DIỆN]` (id:`0fb750b4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Khi giải mã CRC, phần dư (syndrome) cho biết điều gì?
  - A. Syndrome khác 0: tự sửa bit sai; syndrome bằng 0: truyền lại khung.
  - B. Syndrome bằng 0: chấp nhận khung; syndrome khác 0: khung có lỗi. ✅
  - C. Syndrome bằng 0: khung có lỗi; syndrome khác 0: chấp nhận khung.
  - D. Syndrome là dữ liệu gốc; phần còn lại của khung là mã kiểm tra.
  - *Giải thích:* Đáp án đúng: Đúng: từ mã hợp lệ chia hết cho đa thức sinh nên syndrome bằng 0 và được chấp nhận; syndrome khác 0 chứng tỏ chắc chắn có lỗi nên khung bị hủy.
  - `[MỞ RỘNG của 0fb750b4]` (id:`0bcf3d0b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Khi kiểm tra khung bằng CRC, điều kiện nào khiến bên nhận chấp nhận khung là không phát hiện lỗi?
    - A. Phần dư syndrome khi chia khung nhận được cho đa thức sinh bằng 0. ✅
    - B. Phần dư syndrome bằng đúng chuỗi dữ liệu gốc mà bên gửi đã truyền đi ban đầu.
    - C. Đa thức sinh được chọn có bậc bằng 0 và không tạo bit kiểm tra.
    - D. Khung nhận được không chứa bất kỳ bit 1 nào trong toàn bộ chuỗi bit.
    - *Giải thích:* Đáp án đúng: Đúng: từ mã hợp lệ thỏa mãn $C(x) \bmod G(x) = 0$, nên syndrome bằng 0 nghĩa là không phát hiện lỗi và khung được chấp nhận.
  - `[MỞ RỘNG của 0fb750b4]` (id:`5e26d53b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong một liên kết dùng CRC, bên nhận chia toàn bộ khung nhận được, gồm dữ liệu và FCS, cho cùng đa thức sinh G(x) và thu được phần dư khác 0. Kết luận và hành động đúng nhất là gì?
    - A. Khung chắc chắn không có lỗi vì trường FCS vẫn còn hiện diện trong khung nhận được.
    - B. Khung được chấp nhận và chuyển lên tầng trên vì phần dư khác 0 là trạng thái bình thường.
    - C. Khung bị phát hiện có lỗi nên bị loại bỏ hoặc yêu cầu truyền lại theo quy định giao thức. ✅
    - D. Khung chỉ sai ở phần FCS nên bên nhận tự sửa phần dữ liệu rồi tiếp tục xử lý bình thường.
    - *Giải thích:* Đáp án đúng: Đúng: syndrome khác 0 chứng tỏ khung không còn là bội của đa thức sinh.
  - `[MỞ RỘNG của 0fb750b4]` (id:`f944b5e1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một khung CRC được bộ thu chia cho đa thức sinh và cho phần dư bằng 0, nhưng dữ liệu thực tế đã bị biến đổi trong quá trình truyền. Trường hợp này có thể xảy ra khi nào?
    - A. Khi đa thức lỗi là bội số của đa thức sinh, khiến phép chia vẫn cho phần dư bằng 0. ✅
    - B. Khi chỉ có một bit dữ liệu bị đảo, vì CRC không phát hiện được bất kỳ lỗi đơn nào.
    - C. Khi lỗi chỉ xảy ra ở phần mã kiểm tra, vì bộ thu bỏ qua phần này khi kiểm tra khung.
    - D. Khi khung bị mất hoàn toàn trên đường truyền, vì bộ thu tự tạo lại phần dư bằng 0.
    - *Giải thích:* Đáp án đúng: Đúng: đa thức lỗi là bội của đa thức sinh nên phần dư vẫn bằng 0, lỗi bị bỏ sót.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:43689709` — Bên nhận CRC nhận được từ mã `110101` với đa thức sinh `G = 1011` (bậc $r=3$). Thực hiện phép chia modulo-2, phần dư (s…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 43689709]` `id:33933d80` — Bên nhận kiểm tra khung 1110010 bằng đa thức sinh $G=1101$ ($r=3$) theo phép chia modulo-2. Syndrome thu được và quyết…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 43689709]` `id:df805dca` — Một cổng switch thu được chuỗi bit 1100101 của khung dùng CRC với đa thức sinh $G=1011$ ($r=3$). Khi chia modulo-2 toàn…
- `[ĐẠI DIỆN]` (id:`713aeb5f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong kiểm tra lỗi CRC ở tầng Liên kết dữ liệu, bên nhận sẽ KHÔNG phát hiện được lỗi $E(x)$ khi nào?
  - A. Khi đa thức lỗi $E(x)$ khác 0 và chia hết cho đa thức sinh $G(x)$. ✅
  - B. Khi đa thức lỗi $E(x)$ có đúng 1 bit bị đảo trên đường truyền.
  - C. Khi phần dư (syndrome) chia từ mã nhận được cho $G(x)$ khác 0.
  - D. Khi bậc của đa thức lỗi $E(x)$ nhỏ hơn bậc $r$ của đa thức sinh $G(x)$.
  - *Giải thích:* Đáp án đúng: Đúng: Từ mã nhận được là $C(x)+E(x)$ và $C(x)$ chia hết cho $G(x)$; nếu $E(x)\ne 0$ cũng chia hết cho $G(x)$ thì phần dư vẫn bằng 0 nên lỗi bị bỏ lọt.
  - `[MỞ RỘNG của 713aeb5f]` (id:`9df0d132` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một bộ tạo CRC dùng đa thức sinh $G(x)$ có bậc $r=16$. Trên đường truyền xuất hiện một lỗi burst, tức các bit lỗi nằm trong một khoảng liên tiếp dài 14 bit. Kết luận nào đúng về khả năng phát hiện lỗi của bên nhận?
    - A. Chắc chắn không phát hiện được vì burst dài hơn một bit nên phần dư luôn bằng 0.
    - B. Chỉ phát hiện được khi số bit bị đảo trong burst là số lẻ, tương tự kiểm tra chẵn lẻ.
    - C. Chắc chắn phát hiện được vì độ dài burst không vượt quá bậc của đa thức sinh $G(x)$. ✅
    - D. Chỉ phát hiện được khi lỗi nằm trong phần dữ liệu, không nằm trong phần kiểm tra FCS.
    - *Giải thích:* Đáp án đúng: Đúng: độ dài burst 14 bit nhỏ hơn bậc $r=16$ của $G(x)$ nên CRC luôn phát hiện được.
- `[ĐẠI DIỆN]` (id:`9afffcf7` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Bên nhận thu được 1101001 và dùng đa thức sinh CRC 1011 để kiểm tra. Kết luận đúng là gì?
  - A. Khung bị lỗi vì phần dư bằng 001.
  - B. Khung được chấp nhận vì phần dư bằng 000. ✅
  - C. Khung bị lỗi vì phần dư bằng 101.
  - D. Không thể kiểm tra vì khung ngắn hơn đa thức sinh.
  - *Giải thích:* Đáp án đúng: Đúng: Phép chia modulo-2 của 1101001 cho 1011 cho phần dư 000; syndrome bằng 0 nên bên nhận chấp nhận khung.
  - `[MỞ RỘNG của 9afffcf7]` (id:`531c62f9` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Tại phía nhận, chuỗi bit 1110010 được kiểm tra bằng đa thức sinh CRC 1011. Nhận định nào sau đây chính xác?
    - A. Khung được nhận vì phần dư thu được là 000.
    - B. Khung bị loại vì phần dư thu được là 110. ✅
    - C. Khung được nhận vì phần dư thu được là 110.
    - D. Khung bị loại vì phần dư thu được là 001.
    - *Giải thích:* Đáp án đúng: Phần dư 110 khác 0 chứng tỏ khung đã bị lỗi.
  - `[MỞ RỘNG của 9afffcf7]` (id:`7fc7ca26` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một khung 1011100 đến bộ kiểm tra CRC dùng đa thức sinh 1101. Sau phép chia modulo-2, kết luận nào đúng?
    - A. Khung bị loại vì phần dư thu được là 100.
    - B. Khung bị loại vì phần dư thu được là 011.
    - C. Khung được nhận vì phần dư thu được là 000. ✅
    - D. Khung được nhận vì phần dư thu được là 110.
    - *Giải thích:* Đáp án đúng: Phần dư 000 cho thấy khung chia hết cho đa thức sinh.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fb088746` — Bên nhận thu được khung bit 110101111 và kiểm tra với đa thức sinh CRC G = 1011 (bậc 3). Khung này có hợp lệ (không phá…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fb088746]` `id:4adf8722` — Giả sử khung tới nơi là $1110011010$, trong khi đa thức sinh CRC được thỏa thuận là $G=10101$ bậc $4$. Bên nhận nên đán…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fb088746]` `id:c6d0397c` — Một trạm nhận được toàn bộ khung $1011011110$ và dùng đa thức sinh $G=10011$ bậc $4$ để kiểm tra CRC. Kết luận nào đúng…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 1b3f60ce]` (id:`5f282d2a` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Một liên kết dùng CRC với đa thức sinh G(x) = x⁴ + 1 (10001). Nếu trên đường truyền đúng hai bit cách nhau 8 vị trí cùng bị lật, vì sao phía nhận có thể không phát hiện được lỗi này?
    - A. Vì G(x) chỉ tạo 3 bit kiểm tra, nên mọi lỗi hai bit cách nhau trên 4 vị trí đều bị bỏ sót khi kiểm tra.
    - B. Vì CRC chỉ phát hiện được lỗi burst liên tiếp, nên hai bit lỗi rời nhau luôn cho phần dư bằng 0 ở phía nhận.
    - C. Vì đa thức lỗi xⁱ(x⁸ + 1) chia hết cho x⁴ + 1, nên phần dư khi phía nhận kiểm tra vẫn bằng 0 như khung đúng. ✅
    - D. Vì phía nhận bỏ qua các bit cách nhau bội số của 4 khi tính lại phần dư CRC trên toàn bộ khung đã nhận được.
    - *Giải thích:* Đáp án đúng: Đúng: đa thức lỗi là bội của G(x) nên phép chia kiểm tra cho phần dư bằng 0.
  - `[MỞ RỘNG của 1b3f60ce]` (id:`6024dc45` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Một đa thức sinh CRC G(x) có thừa số (x+1). Tính chất này bảo đảm khả năng phát hiện lỗi nào sau đây?
    - A. Phát hiện mọi lỗi có số bit bị đảo là số chẵn trong khung nhận.
    - B. Phát hiện mọi lỗi cụm có độ dài tùy ý xuất hiện trong khung nhận.
    - C. Phát hiện mọi lỗi có số bit bị đảo là số lẻ trong khung nhận. ✅
    - D. Sửa được mọi lỗi đơn bit mà không cần truyền lại khung dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: lỗi có trọng số lẻ không thể là bội của đa thức chứa thừa số (x+1).

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t04__t2` (1 đại diện + 1 mở rộng)

Quên cộng dồn bit nhớ tràn (wrap-around carry) về bit thấp nhất khi tính Internet Checksum bù 1.

- `[ĐẠI DIỆN]` (id:`65c822d6` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p4`, `t2`])
  **Câu hỏi:** Năm số 4-bit là `(7, 11, 12, 0, 6)`. Checksum bù 1 trên 4 bit do bên gửi tạo ra bằng bao nhiêu?
  - A. $0$ (`0000`) sau khi lấy bù 1
  - B. $6$ (`0110`) sau khi lấy bù 1
  - C. $3$ (`0011`) sau khi lấy bù 1
  - D. $9$ (`1001`) sau khi lấy bù 1 ✅
  - *Giải thích:* Đáp án đúng: Đúng: $7+11+12+0+6=36$, cộng bù 1 trên 4 bit cho tổng $0110$; đảo bit được checksum $1001=9$.
  - `[MỞ RỘNG của 65c822d6]` (id:`9d1d6892` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p4`, `t2`])
    **Câu hỏi:** Năm số 4-bit là (5, 9, 14, 3, 8). Checksum bù 1 trên 4 bit do bên gửi tạo ra bằng bao nhiêu?
    - A. $9$ ( 1001 ) sau khi lấy bù 1
    - B. $3$ ( 0011 ) sau khi lấy bù 1
    - C. $6$ ( 0110 ) sau khi lấy bù 1 ✅
    - D. $12$ ( 1100 ) sau khi lấy bù 1
    - *Giải thích:* Đáp án đúng: Đúng: tổng cộng vòng nhớ là $1001$, lấy bù 1 được $0110$.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t04__p3` (0 đại diện + 4 mở rộng)

So sánh đa thức sinh bậc 3 (Slide 38 ch02.pptx): cả `1011` ($x^3+x+1$) và `1001` ($x^3+1$) đều tạo 3 bit CRC; tuy nhiên `1001` phân tích được thành $(x+1)(x^2+x+1)$ nên bỏ lọt một số mẫu lỗi chia hết cho nhân tử đơn giản, còn **`1011` (bất khả quy) phát hiện lỗi tốt hơn**.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 1b3f60ce]` (id:`582bfe49` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một hệ thống dùng CRC với đa thức sinh bậc r và hệ số hằng bằng 1. Loại lỗi cụm (burst error) nào sau đây chắc chắn bị phát hiện?
    - A. Mọi lỗi cụm có độ dài đúng bằng r+1 bit.
    - B. Mọi lỗi cụm, bất kể độ dài của cụm lỗi.
    - C. Mọi lỗi cụm có độ dài không vượt quá r bit. ✅
    - D. Chỉ các lỗi cụm gồm toàn bộ bit 1 liên tiếp.
    - *Giải thích:* Đáp án đúng: Đúng, đây là tính chất cơ bản của CRC với đa thức sinh bậc r và hệ số hằng bằng 1.
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 1b3f60ce]` `id:5f282d2a` — Một liên kết dùng CRC với đa thức sinh G(x) = x⁴ + 1 (10001). Nếu trên đường truyền đúng hai bit cách nhau 8 vị trí cùn…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 1b3f60ce]` `id:6024dc45` — Một đa thức sinh CRC G(x) có thừa số (x+1). Tính chất này bảo đảm khả năng phát hiện lỗi nào sau đây?
  - `[MỞ RỘNG của 1b3f60ce]` (id:`c9d5e27a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Theo bài giảng CRC (Slide 38 ch02.pptx), giữa hai đa thức sinh bậc 3 là `1011` ($x^3+x+1$) và `1001` ($x^3+1$), vì sao `1011` được đánh giá phát hiện lỗi tốt hơn?
    - A. Vì 1011 không phân tích thành nhân tử đơn giản như $1001 = (x+1)(x^2+x+1)$. ✅
    - B. Vì 1011 tạo ra phần dư CRC dài tới 4 bit thay vì 3 bit như 1001.
    - C. Vì 1001 không có hệ số hằng bằng 1 nên không chia modulo-2 được.
    - D. Vì 1011 tự động sửa được mọi lỗi cụm dài tới 3 bit không cần gửi lại.
    - *Giải thích:* Đáp án đúng: Đúng: $1001$ tương ứng $x^3+1=(x+1)(x^2+x+1)$ nên một số mẫu lỗi chia hết cho nhân tử đơn giản có thể lọt qua, trong khi 1011 bất khả quy nên tránh được điểm yếu này.

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t04__t3` (1 đại diện + 1 mở rộng)

Nhầm điều kiện phát hiện lỗi lẻ bit: cần $G(x)$ có số chẵn hệ số 1, tức chứa nhân tử $(x+1)$, không phải mọi đa thức sinh CRC đều tự động có tính chất này.

- `[ĐẠI DIỆN]` (id:`8193bbfa` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
  **Câu hỏi:** Điều kiện để CRC phát hiện mọi lỗi có số lẻ bit bị sai là gì?
  - A. $g(x)$ chỉ gồm một hạng tử duy nhất là $x^r$.
  - B. $g(x)$ không chứa bit 1 ở hệ số hằng của đa thức.
  - C. $g(x)$ chứa nhân tử $(x+1)$, tức có số chẵn bit 1. ✅
  - D. $g(x)$ có bậc $r$ là số lẻ và hệ số hằng bằng 1.
  - *Giải thích:* Đáp án đúng: Đúng: Lỗi lẻ bit có $E(1)=1$ trên GF(2), trong khi mọi bội của $(x+1)$ đều có giá trị 0 tại $x=1$, nên $E(x)$ không thể chia hết cho $g(x)$ và luôn bị phát hiện.
  - `[MỞ RỘNG của 8193bbfa]` (id:`ca89a604` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một liên kết dùng CRC với đa thức sinh có bậc $r=12$. Nhiễu gây ra một cụm lỗi (burst error) dài $9$ bit trong khung nhận được. Khẳng định nào sau đây đúng?
    - A. CRC chỉ phát hiện lỗi nếu cụm lỗi chứa số lẻ bit bị đảo so với khung gốc.
    - B. CRC không phát hiện được lỗi vì cụm lỗi nhiều bit luôn tạo số dư bằng 0.
    - C. CRC chắc chắn phát hiện lỗi vì độ dài cụm lỗi không vượt quá bậc đa thức sinh. ✅
    - D. CRC chỉ phát hiện lỗi nếu đa thức sinh có hệ số hằng bằng 0 ở mọi trường hợp.
    - *Giải thích:* Đáp án đúng: Đúng: cụm lỗi dài $9$ bit, nhỏ hơn bậc $r=12$ của đa thức sinh.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t04__p4` (3 đại diện + 3 mở rộng)

Internet Checksum dùng phép cộng bù 1 (1's complement): bên gửi cộng tất cả các từ (có nhớ vòng — wrap-around carry) rồi lấy đảo bit (bù 1). Bên nhận cộng tất cả các từ kèm Checksum: nếu kết quả toàn bit `1` (đảo lại bằng `0`) thì hợp lệ.

- `[ĐẠI DIỆN]` (id:`435ef86d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Phương pháp phát hiện lỗi nào thường được dùng ở tầng Mạng và tầng Giao vận?
  - A. Mã vòng CRC (Cyclic Redundancy Check).
  - B. Tổng kiểm tra Checksum. ✅
  - C. Nhồi bit Bit Stuffing trong đóng khung hướng bit.
  - D. Thăm dò Polling trong truy cập có điều khiển.
  - *Giải thích:* Đáp án đúng: Đúng: Internet Checksum dùng phép cộng bù 1 và được áp dụng trong IP ở tầng Mạng cùng TCP/UDP ở tầng Giao vận.
  - `[MỞ RỘNG của 435ef86d]` (id:`53e46455` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Trong header IP và segment TCP/UDP, phía gửi chia dữ liệu thành các từ, cộng chúng theo số học bù 1 rồi gửi kèm giá trị tổng để phía nhận kiểm tra lại. Đây là phương pháp phát hiện lỗi nào, thường được chọn ở tầng Mạng và Giao vận vì đơn giản, ít tốn tài nguyên tính toán?
    - A. Mã vòng CRC, dùng phép chia đa thức để tạo phần dư và phát hiện tốt lỗi burst ở tầng Liên kết dữ liệu.
    - B. Kiểm tra chẵn lẻ Parity, dùng một bit phụ để phát hiện số bit 1 bị thay đổi trong một khối dữ liệu ngắn.
    - C. Tổng kiểm tra Checksum, cộng các từ dữ liệu theo bù 1 để phát hiện lỗi với chi phí tính toán thấp. ✅
    - D. Sửa lỗi hướng tới FEC, thêm mã dư thừa đủ mạnh để phía nhận tự khôi phục dữ liệu mà không cần truyền lại.
    - *Giải thích:* Đáp án đúng: Đúng: cộng các từ theo bù 1 là đặc trưng của Checksum, phù hợp với IP, TCP và UDP.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:65c822d6` — Năm số 4-bit là `(7, 11, 12, 0, 6)`. Checksum bù 1 trên 4 bit do bên gửi tạo ra bằng bao nhiêu?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 65c822d6]` `id:9d1d6892` — Năm số 4-bit là (5, 9, 14, 3, 8). Checksum bù 1 trên 4 bit do bên gửi tạo ra bằng bao nhiêu?
- `[ĐẠI DIỆN]` (id:`b8190625` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Bên nhận kiểm tra Internet Checksum 16-bit bù 1 bằng cách nào?
  - A. Chia mọi từ 16-bit cho đa thức bậc 16; phần dư bằng 0 thì chấp nhận.
  - B. Cộng bù 1 mọi từ 16-bit kể cả checksum, lấy bù 1; kết quả 0 thì chấp nhận. ✅
  - C. Đếm số bit 1 trong mọi từ 16-bit; tổng là số chẵn thì chấp nhận.
  - D. Cộng bù 1 mọi từ 16-bit trừ checksum, lấy bù 1; kết quả 0 thì chấp nhận.
  - *Giải thích:* Đáp án đúng: Đúng: Bên nhận cộng bù 1, có nhớ vòng, tất cả các từ 16-bit kể cả checksum. Nếu dữ liệu nguyên vẹn, tổng là toàn bit 1 nên lấy bù 1 sẽ được 0.
  - `[MỞ RỘNG của b8190625]` (id:`04c98548` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một khung dữ liệu dùng CRC được nhận kèm trường FCS. Bên nhận kết luận không phát hiện lỗi khi phép kiểm tra nào cho kết quả đúng chuẩn?
    - A. Phần dư bằng FCS khi chia riêng phần dữ liệu gốc cho đa thức sinh đã thỏa thuận.
    - B. Tổng bù 1 của các từ 16-bit bằng 0 sau khi lấy bù 1 của tổng cuối cùng.
    - C. Phần dư bằng 0 khi chia toàn bộ khung, kể cả FCS, cho đa thức sinh. ✅
    - D. Số bit 1 của toàn bộ khung là số chẵn sau khi tính cả trường FCS nhận được.
    - *Giải thích:* Đáp án đúng: Đúng: chia toàn bộ khung kể cả FCS cho đa thức sinh phải cho phần dư bằng 0.

### `[t4]` Bẫy thi thường gặp — `mmt_ch2_t04__t4` (1 đại diện + 2 mở rộng)

Nhầm mốc xác suất bỏ lọt lỗi cụm: với $L = r + 1$, xác suất bỏ lọt là **$2^{-(r-1)}$** (không phải $2^{-r}$); chỉ khi $L > r + 1$ mới là $2^{-r}$.

- `[ĐẠI DIỆN]` (id:`ff7710e7` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** Một hệ thống sử dụng mã kiểm tra lỗi **CRC** với đa thức sinh $G(x)$ bậc $r = 16$ (hệ số $x^{16}$ và hệ số hằng đều bằng 1). Xác suất **bỏ lọt lỗi** đối với một lỗi cụm (burst error) có độ dài đúng **$L = 17\text{ bit}$** và một lỗi cụm có độ dài **$L = 20\text{ bit}$** lần lượt là bao nhiêu?
  - A. Với $L = 17$: $2^{-16}$; với $L = 20$: $2^{-16}$.
  - B. Với $L = 17$: $0$; với $L = 20$: $2^{-15}$.
  - C. Với $L = 17$: $2^{-17}$; với $L = 20$: $2^{-20}$.
  - D. Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$. ✅
  - *Giải thích:* Đáp án đúng: Ba mốc xác suất bỏ lọt lỗi cụm CRC bậc r: L ≤ r ⇒ 0; L = r + 1 ⇒ $2^{-(r-1)}$; L > r + 1 ⇒ $2^{-r}$. | Ba mốc xác suất bỏ lọt lỗi cụm CRC bậc r: L ≤ r ⇒ 0; L = r + 1 ⇒ $2^{-(r-1)}$; L > r + 1 ⇒ $2^{-r}$.
  - `[MỞ RỘNG của ff7710e7]` (id:`b23d05ca` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một mạng cảm biến dùng CRC với đa thức sinh $G(x)$ bậc $r=12$, có hệ số của $x^{12}$ và hệ số hằng đều bằng $1$. Giả sử mọi mẫu lỗi cụm có cùng độ dài đều đồng khả năng. Xác suất CRC bỏ lọt lỗi cụm có độ dài lần lượt $L=12$ bit, $L=13$ bit và $L=18$ bit là bao nhiêu?
    - A. Lần lượt là $2^{-12}$, $2^{-12}$ và $2^{-12}$.
    - B. Lần lượt là $0$, $2^{-12}$ và $2^{-11}$.
    - C. Lần lượt là $0$, $2^{-11}$ và $2^{-12}$. ✅
    - D. Lần lượt là $2^{-11}$, $2^{-12}$ và $2^{-18}$.
    - *Giải thích:* Đáp án đúng: Đúng vì $L=12$ luôn được phát hiện, $L=13$ chỉ lọt đúng mẫu $G(x)$, còn $L=18$ có xác suất lọt $2^{-12}$.
  - `[MỞ RỘNG của ff7710e7]` (id:`e0a9381f` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một liên kết vệ tinh dùng CRC với đa thức sinh bậc $r=10$, có hệ số đầu và hệ số hằng đều bằng $1$. Xét mọi mẫu lỗi cụm đồng khả năng. Số mẫu lỗi cụm không bị phát hiện trong tổng số mẫu, đối với $L=11$ bit và $L=15$ bit, lần lượt là bao nhiêu?
    - A. $1$ trong $1024$ mẫu; $8$ trong $8192$ mẫu.
    - B. $1$ trong $512$ mẫu; $8$ trong $8192$ mẫu. ✅
    - C. $1$ trong $512$ mẫu; $16$ trong $8192$ mẫu.
    - D. $2$ trong $512$ mẫu; $8$ trong $8192$ mẫu.
    - *Giải thích:* Đáp án đúng: Đúng vì trường hợp $L=r+1$ chỉ có một mẫu lọt, còn trường hợp $L=15$ có $8$ mẫu lọt trong $8192$ mẫu.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t04__p5` (1 đại diện + 1 mở rộng)

**Phát hiện lỗi lẻ bit:** Nếu đa thức sinh $G(x)$ chứa nhân tử $(x+1)$, tương đương $G(1)=0$ hay $G(x)$ có **số chẵn hệ số bằng 1**, thì CRC phát hiện **mọi lỗi có số lẻ bit sai**. Thật vậy, đa thức lỗi $E(x)$ có trọng số lẻ thỏa mãn $E(1)=1$ trong modulo-2 nên không chia hết cho $(x+1)$, do đó cũng không chia hết cho $G(x)$.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:8193bbfa` — Điều kiện để CRC phát hiện mọi lỗi có số lẻ bit bị sai là gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 8193bbfa]` `id:ca89a604` — Một liên kết dùng CRC với đa thức sinh có bậc $r=12$. Nhiễu gây ra một cụm lỗi (burst error) dài $9$ bit trong khung nh…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t04__p6` (3 đại diện + 3 mở rộng)

**Phát hiện lỗi cụm (burst error):** CRC với đa thức sinh bậc $r$ (hệ số $x^r$ và $1$ bằng 1) **đảm bảo phát hiện 100% mọi lỗi cụm có độ dài $L \le r$** (độ dài tính từ bit sai đầu tiên đến bit sai cuối cùng). Với lỗi cụm có độ dài đúng **$L = r + 1$**, xác suất bỏ lọt là **$2^{-(r-1)}$** (do bit đầu và cuối cụm luôn bằng 1 nên chỉ có $r-1$ bit giữa biến thiên); còn với **$L > r + 1$**, xác suất bỏ lọt là **$2^{-r}$**.

- `[ĐẠI DIỆN]` (id:`cbb689f8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
  **Câu hỏi:** CRC với đa thức sinh bậc $r$ phát hiện lỗi cụm thế nào?
  - A. Phát hiện mọi lỗi cụm dài tới $r$ bit; lỗi dài hơn có thể lọt với xác suất khoảng $2^{-r}$. ✅
  - B. Chỉ phát hiện $r$ lỗi đơn rời rạc; lỗi cụm dài tới $r$ bit luôn lọt qua kiểm tra CRC.
  - C. Không phát hiện lỗi 1 bit khi khung dài hơn $r$ bit; chỉ phát hiện lỗi cụm rất dài.
  - D. Phát hiện mọi lỗi cụm dài bất kỳ; lỗi dài hơn $r$ bit không bao giờ lọt qua kiểm tra.
  - *Giải thích:* Đáp án đúng: Đúng: Mọi lỗi cụm có độ dài không quá $r$ đều không chia hết cho đa thức sinh bậc $r$ nên bị phát hiện. Với lỗi cụm dài hơn, vẫn có khả năng đa thức lỗi chia hết cho đa thức sinh, với xác suất xấp xỉ $2^{-r}$.
  - `[MỞ RỘNG của cbb689f8]` (id:`8e4c2c77` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
    **Câu hỏi:** Một liên kết dùng CRC với đa thức sinh bậc $r=16$. Nhiễu điện từ lần lượt gây lỗi cụm dài 12 bit và 24 bit trong hai khung khác nhau. Kết luận nào đúng?
    - A. Cả hai cụm đều chắc chắn bị phát hiện, vì CRC phát hiện mọi lỗi cụm bất kể độ dài của cụm lỗi.
    - B. Cụm 12 bit chắc chắn bị phát hiện, còn cụm 24 bit có xác suất rất nhỏ lọt qua kiểm tra CRC. ✅
    - C. Cụm 12 bit có thể lọt qua kiểm tra, còn cụm 24 bit chắc chắn bị phát hiện vì cụm lỗi dài hơn.
    - D. Cả hai cụm đều có khả năng lọt như nhau, vì khả năng phát hiện chỉ phụ thuộc vào độ dài khung.
    - *Giải thích:* Đáp án đúng: Đúng: 12 bit không vượt quá $r=16$ nên chắc chắn bị phát hiện; 24 bit vượt quá $r$ nên có thể lọt với xác suất rất nhỏ.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f23ba778` — CRC-32 khác CRC-16 thế nào về phát hiện lỗi cụm và chi phí?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f23ba778]` `id:6ec9d42e` — Một liên kết thường xuất hiện nhiễu xung gây lỗi cụm dài tới 20 bit. Để chắc chắn phát hiện mọi lỗi cụm như vậy, lựa ch…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ffc1e1ba` — Đa thức sinh CRC có bậc r thì tạo bao nhiêu bit kiểm tra và đảm bảo phát hiện lỗi cụm tới độ dài nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ffc1e1ba]` `id:7a84d302` — Phía nhận chia toàn bộ khung CRC nhận được cho đa thức sinh G(x) và thu được số dư bằng 0. Kết luận đúng nhất là gì?

### `[p7]` Nguyên lý cốt lõi — `mmt_ch2_t04__p7` (1 đại diện + 1 mở rộng)

**4 điều kiện phát hiện lỗi của $G(x)$ bậc $r$:** (1) Mọi lỗi đơn bit $E(x) = x^i$ luôn phát hiện được; (2) Mọi lỗi 2 bit cô lập phát hiện được nếu $x^t + 1$ không chia hết cho $G(x)$ với $t \lt n$; (3) Mọi lỗi số lẻ bit phát hiện 100% nếu $G(x)$ chứa nhân tử $(x + 1)$ (số chẵn hệ số bằng 1); (4) Lỗi cụm độ dài $L \le r$ phát hiện 100%, $L = r + 1$ có xác suất bỏ lọt $2^{-(r-1)}$, và $L \gt r + 1$ có xác suất bỏ lọt $2^{-r}$.

- `[ĐẠI DIỆN]` (id:`4c11c332` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Xét đa thức sinh CRC $G(x)$ bậc $r$ (có hệ số $x^r$ và hệ số hằng bằng 1). Khẳng định nào sau đây nêu **ĐẦY ĐỦ VÀ CHÍNH XÁC** các điều kiện phát hiện lỗi của $G(x)$?
  - A. Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$. ✅
  - B. Luôn phát hiện mọi lỗi số chẵn bit và mọi lỗi cụm dài bất kỳ; chỉ bỏ lọt lỗi đơn bit khi khung dài hơn $r$.
  - C. Chỉ phát hiện được lỗi đơn bit khi $G(x)$ có số lẻ hệ số bằng 1; không phát hiện được lỗi cụm dài bằng $r$.
  - D. Luôn phát hiện mọi lỗi 2 bit cô lập bất kể đa thức sinh $G(x)$ là gì, miễn $G(x)$ có bậc $r \ge 3$.
  - *Giải thích:* Đáp án đúng: 4 tính chất của G(x) bậc r: phát hiện mọi lỗi đơn bit; lỗi 2 bit nếu $x^t+1$ không chia hết cho G(x); mọi lỗi lẻ bit nếu G(x) chứa nhân tử (x+1); mọi lỗi cụm L ≤ r phát hiện 100%. | 4 tính chất của G(x) bậc r: phát hiện mọi lỗi đơn bit; lỗi 2 bit nếu $x^t+1$ không chia hết cho G(x); mọi lỗi lẻ bit nếu G(x) chứa nhân tử (x+1); mọi lỗi cụm L ≤ r phát hiện 100%.
  - `[MỞ RỘNG của 4c11c332]` (id:`f600ed77` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một liên kết dùng CRC với $G(x)=x^4+x^3+x^2+1$. Khi độ dài khung có thể tăng tùy ý, kết luận nào đúng về khả năng phát hiện lỗi của mã này?
    - A. Chắc chắn phát hiện mọi lỗi cụm có độ dài $\le 5$ và mọi lỗi có số bit sai là số chẵn, nhưng không bảo đảm phát hiện mọi lỗi một bit ở mọi vị trí.
    - B. Chắc chắn phát hiện mọi lỗi hai bit ở mọi khoảng cách và mọi lỗi cụm có độ dài tùy ý, nhưng không bảo đảm phát hiện mọi lỗi có số bit sai là số lẻ trong khung.
    - C. Chắc chắn phát hiện mọi lỗi cụm có độ dài $\le 4$ và mọi lỗi có số bit sai là số lẻ, nhưng không bảo đảm phát hiện mọi lỗi hai bit ở mọi khoảng cách. ✅
    - D. Chỉ chắc chắn phát hiện lỗi cụm có độ dài $<4$ và lỗi có số bit sai là số chẵn, còn lỗi một bit chỉ được phát hiện khi nằm trong phần dữ liệu của khung.
    - *Giải thích:* Đáp án đúng: Đúng: bậc $4$ bảo đảm phát hiện lỗi cụm dài $\le 4$, còn nhân tử $(x+1)$ bảo đảm phát hiện lỗi có số bit sai là số lẻ.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch2_t04__p8` (1 đại diện + 0 mở rộng)

**Ví dụ mẫu chia XOR tìm FCS từng bước:** Dữ liệu $D = \texttt{100100}$, đa thức sinh $G(x) = x^3 + x^2 + 1$ (`1101`, bậc $r=3$). Bước 1: gắn $3$ bit 0 $\rightarrow$ `100100000`. Bước 2: chia XOR liên tiếp với `1101`: `1001 ⊕ 1101 = 0100` (hạ 0 $\rightarrow$ `1000`) $\rightarrow$ `1000 ⊕ 1101 = 0101` (hạ 0 $\rightarrow$ `1010`) $\rightarrow$ `1010 ⊕ 1101 = 0111` (hạ 0 $\rightarrow$ `1110`) $\rightarrow$ `1110 ⊕ 1101 = 0011` (hạ 00 $\rightarrow$ `1100`) $\rightarrow$ `1100 ⊕ 1101 = 0001`. Bước 3: phần dư 3 bit cuối là $\text{FCS} = \texttt{001}$ $\Rightarrow$ từ mã gửi đi: `100100001`.

- `[ĐẠI DIỆN]` (id:`01b20071` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Cho chuỗi dữ liệu $D = \texttt{100100}$ và đa thức sinh $G(x) = x^3 + x^2 + 1$ (`1101`, bậc $r = 3$). Giá trị phần dư **FCS (3 bit)** và **từ mã CRC** gửi đi lần lượt là gì?
  - A. $\text{FCS} = \texttt{101}$; từ mã gửi đi là `100100101`.
  - B. $\text{FCS} = \texttt{001}$; từ mã gửi đi là `100100001`. ✅
  - C. $\text{FCS} = \texttt{011}$; từ mã gửi đi là `100100011`.
  - D. $\text{FCS} = \texttt{110}$; từ mã gửi đi là `100100110`.
  - *Giải thích:* Đáp án đúng: Gắn 3 bit 0 vào cuối D thành 100100000, chia modulo-2 (XOR) liên tiếp với 1101 thu được phần dư 3 bit cuối là 001 ⇒ từ mã gửi đi là 100100001. | Gắn 3 bit 0 vào cuối D thành 100100000, chia modulo-2 (XOR) liên tiếp với 1101 thu được phần dư 3 bit cuối là 001 ⇒ từ mã gửi đi là 100100001.

---

## 5.5. Điều khiển luồng và ARQ

- **`topic_id`:** `mmt_ch2_t05` · **`topic` (tên chuẩn DB):** `Điều khiển luồng và ARQ` · **Blocks:** 13

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t05__f1` (4 đại diện + 8 mở rộng)

| Cơ chế ARQ | Cửa sổ gửi $W_s$ ($m$ bit Seq) | Cửa sổ nhận $W_r$ | Hiệu suất (không lỗi) |
| --- | --- | --- | --- |
| Stop-and-Wait | $1$ ($m \ge 1$) | $1$ | $U = \frac{T_{fr}}{T_{fr} + \text{RTT}}$ |
| Go-Back-N | $\le 2^m - 1$ | $1$ | $U = \min\left(1,\; \frac{W_s \cdot T_{fr}}{T_{fr} + \text{RTT}}\right)$ |
| Selective Repeat | $\le 2^{m-1}$ | $\le 2^{m-1}$ | $U = \min\left(1,\; \frac{W_s \cdot T_{fr}}{T_{fr} + \text{RTT}}\right)$ |

**BDP (Bandwidth–Delay Product):** $\text{BDP} = R \times \text{RTT}$ (số bit đang nằm trên đường truyền trong 1 RTT).

- `[ĐẠI DIỆN]` (id:`18c355f8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Điểm hạn chế lớn nhất về hiệu năng của giao thức truyền tin cậy Stop-and-Wait ARQ trên đường truyền có độ trễ lan truyền lớn là gì?
  - A. Bên gửi dừng chờ ACK của từng khung nên đường truyền bị bỏ trống lâu. ✅
  - B. Bên nhận không kiểm tra được lỗi trong các khung dữ liệu đã nhận.
  - C. Bên gửi không sử dụng được số thứ tự luân phiên gồm 0 và 1.
  - D. Bên gửi chỉ truyền được các khung có độ dài đúng 1 byte.
  - *Giải thích:* Đáp án đúng: Đúng: chỉ một khung được gửi trong mỗi chu kỳ $T_{fr}+\text{RTT}$, nên khi RTT lớn hiệu suất $U=\frac{T_{fr}}{T_{fr}+\text{RTT}}$ rất thấp.
  - `[MỞ RỘNG của 18c355f8]` (id:`3fc2bcd2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trên liên kết vệ tinh có băng thông lớn và không xảy ra lỗi, vì sao Stop-and-Wait ARQ vẫn đạt thông lượng thực tế rất thấp?
    - A. Vì bên nhận phải hủy mọi khung đến trong lúc đang tạo ACK cho khung trước đó.
    - B. Vì bên gửi phải mã hóa lại toàn bộ khung sau mỗi lần nhận được ACK xác nhận.
    - C. Vì bên gửi chỉ phát khung kế tiếp sau khi ACK quay về, khiến kênh rỗi phần lớn thời gian. ✅
    - D. Vì bên nhận chỉ được dùng bộ đệm một byte nên phải chia dữ liệu thành nhiều khung nhỏ.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi chu kỳ chỉ truyền một khung rồi chờ ACK, nên độ trễ lan truyền lớn làm kênh rỗi lâu.
- `[ĐẠI DIỆN]` (id:`2b9de9ed` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** Cùng liên kết ở câu Stop-and-Wait (khung $1000\text{ bit}$, $1\text{ Mbps}$, RTT lan truyền khứ hồi $20\text{ ms}$, ACK không đáng kể), cửa sổ gửi cho phép 15 khung chưa được ACK. Không có lỗi, hiệu suất xấp xỉ là bao nhiêu?
  - A. Khoảng $71\%$ vì gửi 15 ms rồi chờ 6 ms tới ACK đầu tiên. ✅
  - B. Khoảng $75\%$ vì cửa sổ chiếm 15 trong 20 phần của BDP.
  - C. Khoảng $100\%$ vì cửa sổ 15 khung đã lấp đầy toàn bộ BDP.
  - D. Khoảng $15\%$ vì chỉ 15 khung được gửi trong mỗi chu kỳ chờ.
  - *Giải thích:* Đáp án đúng: Đúng: $T_{fr}=\frac{1000}{10^6}=1\text{ ms}$, nên $U=\frac{15\cdot1}{1+20}=\frac{15}{21}\approx71\%$.
  - `[MỞ RỘNG của 2b9de9ed]` (id:`33e8e52a` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Xét kênh truyền không lỗi tốc độ $2\text{ Mbps}$ với khung $3000\text{ bit}$, ACK rất ngắn và độ trễ lan truyền hai chiều $18\text{ ms}$. Nếu giao thức cửa sổ trượt cho phép tối đa $8$ khung chưa xác nhận, liên kết được sử dụng hiệu quả khoảng bao nhiêu phần trăm?
    - A. Khoảng $62\%$ vì gửi $12\text{ ms}$ rồi chờ $7{,}5\text{ ms}$ tới ACK đầu tiên. ✅
    - B. Khoảng $67\%$ vì thời gian gửi $12\text{ ms}$ chiếm phần lớn RTT $18\text{ ms}$.
    - C. Khoảng $41\%$ vì mỗi khung chỉ chiếm một phần nhỏ của chu kỳ truyền nhận.
    - D. Khoảng $100\%$ vì cửa sổ $8$ khung đủ duy trì truyền liên tục không nghỉ.
    - *Giải thích:* Đáp án đúng: Đúng vì thời gian bận là $12\text{ ms}$ trong chu kỳ $19{,}5\text{ ms}$ tính đến ACK đầu.
  - `[MỞ RỘNG của 2b9de9ed]` (id:`9e2f69b0` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Một liên kết điểm-điểm có tốc độ $4\text{ Mbps}$, mỗi khung dài $2000\text{ bit}$, thời gian lan truyền khứ hồi là $12\text{ ms}$ và ACK có độ dài không đáng kể. Bên gửi dùng cửa sổ $16$ khung, kênh không có lỗi; hiệu suất sử dụng liên kết xấp xỉ bằng bao nhiêu?
    - A. Khoảng $67\%$ vì gửi $8\text{ ms}$ trong chu kỳ $12\text{ ms}$ của RTT.
    - B. Khoảng $100\%$ vì $16$ khung đã lấp đầy hoàn toàn đường truyền.
    - C. Khoảng $64\%$ vì gửi $8\text{ ms}$ rồi chờ $4{,}5\text{ ms}$ tới ACK đầu. ✅
    - D. Khoảng $32\%$ vì chỉ một nửa cửa sổ được truyền trước khi chờ ACK.
    - *Giải thích:* Đáp án đúng: Đúng vì thời gian bận là $8\text{ ms}$ trong chu kỳ $12{,}5\text{ ms}$ tính đến ACK đầu.
- `[ĐẠI DIỆN]` (id:`bec188bb` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Stop-and-Wait: băng thông $1\text{ Mbps}$, RTT lan truyền khứ hồi $20\text{ ms}$ (không gồm thời gian truyền khung/ACK), khung $1000\text{ bit}$, ACK không đáng kể. BDP và hiệu suất xấp xỉ là bao nhiêu?
  - A. BDP $10\,000\text{ bit}$; hiệu suất khoảng $9{,}1\%$
  - B. BDP $20\,000\text{ bit}$; hiệu suất khoảng $4{,}8\%$ ✅
  - C. BDP $20\,000\text{ bit}$; hiệu suất khoảng $50\%$
  - D. BDP $2\,000\text{ bit}$; hiệu suất khoảng $33\%$
  - *Giải thích:* Đáp án đúng: Đúng: $\text{BDP}=R\times\text{RTT}=10^6\times0{,}02=20\,000\text{ bit}$, còn $T_{fr}=1000/10^6=1\text{ ms}$ nên $U=T_{fr}/(T_{fr}+\text{RTT})=1/21\approx4{,}8\%$.
  - `[MỞ RỘNG của bec188bb]` (id:`aa42e224` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một liên kết điểm-điểm tốc độ $2\text{ Mbps}$ áp dụng Stop-and-Wait với khung $4000\text{ bit}$. Trễ lan truyền khứ hồi là $30\text{ ms}$, không gồm thời gian phát khung/ACK, và ACK được xem là không đáng kể. Giá trị BDP cùng hiệu suất sử dụng kênh là bao nhiêu?
    - A. BDP $30\,000\text{ bit}$; hiệu suất khoảng $6{,}3\%$
    - B. BDP $60\,000\text{ bit}$; hiệu suất khoảng $6{,}3\%$ ✅
    - C. BDP $60\,000\text{ bit}$; hiệu suất khoảng $6{,}7\%$
    - D. BDP $120\,000\text{ bit}$; hiệu suất khoảng $3{,}2\%$
    - *Giải thích:* Đáp án đúng: Đúng vì BDP bằng băng thông nhân RTT và hiệu suất tính theo chu kỳ đầy đủ.
  - `[MỞ RỘNG của bec188bb]` (id:`c389cc00` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Hai trạm liên kết trực tiếp dùng Stop-and-Wait trên kênh $2\text{ Mbps}$. Thời gian lan truyền khứ hồi là $10\text{ ms}$, chưa kể thời gian phát khung và ACK; mỗi khung dài $2000\text{ bit}$, ACK có độ dài không đáng kể. Tích băng thông-trễ và hiệu suất kênh xấp xỉ bằng bao nhiêu?
    - A. BDP $10\,000\text{ bit}$; hiệu suất khoảng $9{,}1\%$
    - B. BDP $20\,000\text{ bit}$; hiệu suất khoảng $10{,}0\%$
    - C. BDP $20\,000\text{ bit}$; hiệu suất khoảng $9{,}1\%$ ✅
    - D. BDP $40\,000\text{ bit}$; hiệu suất khoảng $4{,}8\%$
    - *Giải thích:* Đáp án đúng: Đúng vì BDP dùng toàn bộ RTT và chu kỳ bằng $T_f+\text{RTT}$.
- `[ĐẠI DIỆN]` (id:`f31db13c` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Trường số thứ tự dài $m=4$ bit. Cửa sổ gửi tối đa của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?
  - A. GBN: $15$ ($2^m-1$); SR: $8$ ($2^{m-1}$) khung chưa được ACK. ✅
  - B. GBN: $8$ ($2^{m-1}$); SR: $15$ ($2^m-1$) khung chưa được ACK.
  - C. GBN: $4$ ($m$); SR: $2$ ($m/2$) khung chưa được ACK.
  - D. GBN: $16$ ($2^m$); SR: $15$ ($2^m-1$) khung chưa được ACK.
  - *Giải thích:* Đáp án đúng: Đúng: GBN giới hạn $W_s \le 2^m-1=15$ để tránh nhập nhằng, còn SR giới hạn chặt hơn $W_s \le 2^{m-1}=8$ để cửa sổ gửi và nhận không chồng lấn gây nhầm lẫn.
  - `[MỞ RỘNG của f31db13c]` (id:`129e40ca` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một liên kết dùng số thứ tự dài $5$ bit, đánh số tuần hoàn từ $0$ đến $31$. Để phía nhận không nhầm khung cũ với khung mới, cửa sổ gửi lớn nhất của Go-Back-N và Selective Repeat lần lượt bằng bao nhiêu?
    - A. Go-Back-N: 32; Selective Repeat: 16.
    - B. Go-Back-N: 31; Selective Repeat: 16. ✅
    - C. Go-Back-N: 31; Selective Repeat: 31.
    - D. Go-Back-N: 16; Selective Repeat: 31.
    - *Giải thích:* Đáp án đúng: Đúng: $2^5-1=31$ và $2^{5-1}=16$.
  - `[MỞ RỘNG của f31db13c]` (id:`5c74b9c0` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Giả sử trường Sequence Number có $6$ bit nên tạo được $64$ giá trị phân biệt. Nếu yêu cầu tránh mơ hồ giữa các chu kỳ đánh số, kích thước cửa sổ gửi tối đa của Selective Repeat và Go-Back-N theo đúng thứ tự này là bao nhiêu?
    - A. Selective Repeat: 63; Go-Back-N: 32.
    - B. Selective Repeat: 32; Go-Back-N: 64.
    - C. Selective Repeat: 63; Go-Back-N: 63.
    - D. Selective Repeat: 32; Go-Back-N: 63. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Selective Repeat là $32$, Go-Back-N là $63$.
  - `[MỞ RỘNG của f31db13c]` (id:`b7f9cdf7` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Không gian số thứ tự gồm $64$ giá trị, tương ứng trường số thứ tự dài $m=6$ bit. Cửa sổ gửi tối đa của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?
    - A. GBN: $64$ ($2^m$); SR: $63$ ($2^m-1$) khung chưa được ACK.
    - B. GBN: $32$ ($2^{m-1}$); SR: $63$ ($2^m-1$) khung chưa được ACK.
    - C. GBN: $63$ ($2^m-1$); SR: $31$ ($2^{m-1}-1$) khung chưa được ACK.
    - D. GBN: $63$ ($2^m-1$); SR: $32$ ($2^{m-1}$) khung chưa được ACK. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì GBN là $2^6-1=63$ và SR là $2^5=32$ khung.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t05__p1` (3 đại diện + 4 mở rộng)

Điều khiển luồng (Flow Control) điều tiết tốc độ bên gửi để không làm tràn bộ đệm của bên nhận. Piggybacking là kỹ thuật gắn kèm ACK vào khung dữ liệu chiều ngược lại để tiết kiệm băng thông.

- `[ĐẠI DIỆN]` (id:`6c422542` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Piggybacking trong điều khiển liên kết dữ liệu nghĩa là gì?
  - A. Gửi cùng một khung ba lần liên tiếp, không chờ ACK, để giảm xác suất mất dữ liệu.
  - B. Gắn ACK vào khung dữ liệu gửi theo chiều ngược lại để tiết kiệm băng thông. ✅
  - C. Gộp hai khung nhỏ thành một khung 1500 byte trước khi truyền đi.
  - D. Chờ một khoảng ngẫu nhiên trước khi gửi lại khung bị xung đột.
  - *Giải thích:* Đáp án đúng: Đúng: thông tin ACK được mang kèm trong khung dữ liệu chiều ngược lại, tránh phải gửi một khung ACK riêng và tiết kiệm băng thông.
  - `[MỞ RỘNG của 6c422542]` (id:`0ba0d511` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Máy A vừa nhận khung từ B và đồng thời có dữ liệu cần gửi cho B. A đặt thông tin xác nhận vào khung dữ liệu gửi theo chiều ngược lại thay vì tạo một khung ACK riêng. Kỹ thuật này là gì và có tác dụng chính nào?
    - A. Truyền lại chọn lọc, giúp chỉ gửi lại khung bị lỗi thay vì toàn bộ cửa sổ trượt.
    - B. Đóng gói khung, giúp xác định ranh giới khung bằng cờ đầu và cờ cuối của khung.
    - C. Gắn ACK kèm dữ liệu (piggybacking), giúp giảm số khung và chi phí tiêu đề. ✅
    - D. Cảm nhận sóng mang, giúp tránh xung đột bằng cách lắng nghe kênh trước khi gửi.
    - *Giải thích:* Đáp án đúng: Đúng, ACK được mang kèm khung dữ liệu chiều ngược để tiết kiệm băng thông và chi phí xử lý.
- `[ĐẠI DIỆN]` (id:`875aaccb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Điều khiển luồng (flow control) có mục đích gì?
  - A. Chọn đường ngắn nhất qua nhiều mạng LAN khác nhau.
  - B. Điều tiết tốc độ gửi để tránh tắc nghẽn tại các router lõi.
  - C. Mã hóa dữ liệu để bên nghe lén không đọc được nội dung.
  - D. Điều tiết tốc độ gửi để không làm tràn bộ đệm của bên nhận. ✅
  - *Giải thích:* Đáp án đúng: Đúng: flow control hãm tốc độ bên gửi theo khả năng xử lý của bên nhận để bộ đệm nhận không bị tràn và mất khung.
  - `[MỞ RỘNG của 875aaccb]` (id:`653bcaba` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một nút gửi khung liên tục với tốc độ cao, trong khi nút nhận xử lý chậm hơn và bộ đệm của nó sắp đầy. Điều khiển luồng ở tầng liên kết dữ liệu cần thực hiện hành động nào?
    - A. Yêu cầu nút nhận tự sửa mọi khung lỗi bằng mã kiểm tra CRC.
    - B. Cấp địa chỉ IP mới cho nút nhận để tăng dung lượng bộ đệm.
    - C. Báo cho nút gửi tạm dừng hoặc giảm tốc độ gửi khung. ✅
    - D. Chuyển toàn bộ khung sang kênh quảng bá để tránh hàng đợi.
    - *Giải thích:* Đáp án đúng: Đúng: bên nhận cần khiến bên gửi chậm lại khi bộ đệm sắp đầy.
  - `[MỞ RỘNG của 875aaccb]` (id:`f3a9279d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một nút gửi khung liên tục với tốc độ cao, trong khi nút kề xử lý chậm và bộ đệm nhận gần đầy. Nút nhận phát tín hiệu yêu cầu nút gửi tạm dừng. Cơ chế này nhằm mục đích gì?
    - A. Tăng kích thước khung để giảm số lần truy cập kênh truyền dùng chung.
    - B. Ngăn khung mới bị mất do vượt quá khả năng lưu trữ của bên nhận. ✅
    - C. Chọn tuyến thay thế khi liên kết hiện tại có độ trễ truyền dẫn lớn.
    - D. Phát hiện và sửa các bit bị đảo trong khung do nhiễu trên đường truyền.
    - *Giải thích:* Đáp án đúng: Đúng, điều khiển luồng điều tiết tốc độ gửi theo khả năng xử lý và dung lượng bộ đệm của bên nhận.
- `[ĐẠI DIỆN]` (id:`cdcb8825` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Bộ đệm máy nhận sắp đầy trong khi máy gửi vẫn gửi liên tục. Theo cơ chế điều khiển luồng, máy nhận nên làm gì?
  - A. Gửi tín hiệu yêu cầu máy gửi tạm dừng hoặc giảm tốc độ gửi. ✅
  - B. Gửi quảng bá toàn bộ dữ liệu đang nằm trong bộ đệm tới mọi máy trong mạng cục bộ.
  - C. Tăng tốc độ gửi dữ liệu của chính nó để bộ đệm nhận đầy nhanh hơn nữa.
  - D. Đổi địa chỉ MAC của máy gửi thành địa chỉ quảng bá.
  - *Giải thích:* Đáp án đúng: Đúng: điều khiển luồng cho bên nhận phản hồi để bên gửi tạm dừng hoặc chậm lại, tránh tràn bộ đệm và mất khung.
  - `[MỞ RỘNG của cdcb8825]` (id:`2c45a806` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một máy trạm nhận các khung đúng CRC nhưng xử lý chậm hơn tốc độ khung đến, khiến hàng đợi nhận tăng dần và bắt đầu phải loại bỏ khung. Biện pháp điều khiển luồng phù hợp nhất là gì?
    - A. Yêu cầu bên gửi tăng kích thước mỗi khung để giảm số lượng khung trong hàng đợi.
    - B. Gửi ACK cho cả những khung chưa xử lý để bên gửi tiếp tục truyền với tốc độ cao.
    - C. Thông báo dung lượng bộ đệm còn trống để bên gửi giới hạn lượng khung chưa được xác nhận. ✅
    - D. Thay đổi địa chỉ MAC đích của các khung đang chờ để chuyển chúng sang một máy trạm khác.
    - *Giải thích:* Đáp án đúng: Đúng. Thông tin về bộ đệm còn trống giúp bên gửi điều chỉnh tốc độ hoặc số khung được phép gửi tiếp.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t05__t1` (1 đại diện + 3 mở rộng)

Nhầm cửa sổ tối đa của GBN ($2^m - 1$) với SR ($2^{m-1}$): với $m = 4$ bit thì GBN là $15$, SR là $8$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f31db13c` — Trường số thứ tự dài $m=4$ bit. Cửa sổ gửi tối đa của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f31db13c]` `id:129e40ca` — Một liên kết dùng số thứ tự dài $5$ bit, đánh số tuần hoàn từ $0$ đến $31$. Để phía nhận không nhầm khung cũ với khung…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f31db13c]` `id:5c74b9c0` — Giả sử trường Sequence Number có $6$ bit nên tạo được $64$ giá trị phân biệt. Nếu yêu cầu tránh mơ hồ giữa các chu kỳ đ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f31db13c]` `id:b7f9cdf7` — Không gian số thứ tự gồm $64$ giá trị, tương ứng trường số thứ tự dài $m=6$ bit. Cửa sổ gửi tối đa của Go-Back-N và Sel…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t05__p2` (5 đại diện + 6 mở rộng)

Stop-and-Wait ARQ chỉ gửi 1 khung rồi chờ ACK nên cần không gian số thứ tự tối thiểu 2 giá trị (1 bit: 0 và 1) để phân biệt khung mới với khung gửi lại khi mất ACK. Hiệu suất rất thấp trên đường truyền có BDP lớn.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:18c355f8` — Điểm hạn chế lớn nhất về hiệu năng của giao thức truyền tin cậy Stop-and-Wait ARQ trên đường truyền có độ trễ lan truyề…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 18c355f8]` `id:3fc2bcd2` — Trên liên kết vệ tinh có băng thông lớn và không xảy ra lỗi, vì sao Stop-and-Wait ARQ vẫn đạt thông lượng thực tế rất t…
- `[ĐẠI DIỆN]` (id:`2eef7372` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong giao thức Dừng và Đợi (Stop-and-Wait), bên gửi hoạt động thế nào?
  - A. Gửi liên tục nhiều khung dữ liệu rồi mới chờ ACK xác nhận của tất cả các khung đó.
  - B. Gửi một khung, dừng chờ ACK, rồi mới gửi khung tiếp theo. ✅
  - C. Chỉ gửi khung dữ liệu khi bên nhận đã gửi một khung dữ liệu theo chiều ngược lại.
  - D. Gửi khung quảng bá tới mọi nút trên mọi liên kết.
  - *Giải thích:* Đáp án đúng: Đúng, vì Stop-and-Wait có cửa sổ gửi bằng $1$: tại một thời điểm chỉ có một khung đang chờ ACK.
  - `[MỞ RỘNG của 2eef7372]` (id:`364e015f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một liên kết điểm-điểm dùng Stop-and-Wait ARQ. Bên gửi đã truyền khung số 0 nhưng hết thời gian chờ vẫn chưa nhận được ACK. Hành động đúng tiếp theo của bên gửi là gì?
    - A. Gửi tiếp các khung 1, 2 và 3 để tận dụng đường truyền trong lúc chờ ACK.
    - B. Xóa khung 0 khỏi bộ đệm và chuyển sang gửi khung 1 khi bộ đệm trống.
    - C. Truyền lại khung 0 và tiếp tục chờ ACK trước khi gửi khung tiếp theo. ✅
    - D. Yêu cầu bên nhận gửi một khung dữ liệu ngược lại để xác nhận khung 0.
    - *Giải thích:* Đáp án đúng: Đúng vì hết thời gian chờ cho thấy khung hoặc ACK có thể đã mất, nên cần truyền lại khung 0.
- `[ĐẠI DIỆN]` (id:`7a5b92f0` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p2`, `p6`])
  **Câu hỏi:** Trong Stop-and-Wait, khung dữ liệu tới bên nhận an toàn nhưng ACK bị mất. Bên gửi sẽ làm gì sau timeout?
  - A. Bỏ qua và coi như khung đã được xác nhận.
  - B. Gửi lại khung dữ liệu đó. ✅
  - C. Đổi sang địa chỉ MAC quảng bá rồi gửi khung mới.
  - D. Xóa toàn bộ hàng đợi dữ liệu còn lại.
  - *Giải thích:* Đáp án đúng: Đúng: hết timeout mà chưa nhận ACK, bên gửi truyền lại khung; số thứ tự 0/1 giúp bên nhận nhận ra đây là bản trùng và bỏ qua.
  - `[MỞ RỘNG của 7a5b92f0]` (id:`748ba17e` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p2`, `p6`])
    **Câu hỏi:** Trong Stop-and-Wait, nút A gửi khung số thứ tự 0 tới nút B và B đã nhận đúng, nhưng ACK của B về chậm hơn thời gian chờ của A nên A gửi lại khung 0. Khi khung trùng này tới, B cần xử lý thế nào?
    - A. Nhận lại dữ liệu như khung mới và chuyển tiếp lên tầng trên lần nữa.
    - B. Hủy bỏ dữ liệu trùng nhưng gửi lại ACK cho khung số thứ tự 0. ✅
    - C. Yêu cầu A đổi địa chỉ MAC rồi mới tiếp tục gửi các khung tiếp theo.
    - D. Xóa khung đã nhận trước đó và chờ A gửi lại toàn bộ dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: loại bỏ bản trùng và xác nhận lại để A tiến lên.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:bec188bb` — Stop-and-Wait: băng thông $1\text{ Mbps}$, RTT lan truyền khứ hồi $20\text{ ms}$ (không gồm thời gian truyền khung/ACK)…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bec188bb]` `id:aa42e224` — Một liên kết điểm-điểm tốc độ $2\text{ Mbps}$ áp dụng Stop-and-Wait với khung $4000\text{ bit}$. Trễ lan truyền khứ hồi…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bec188bb]` `id:c389cc00` — Hai trạm liên kết trực tiếp dùng Stop-and-Wait trên kênh $2\text{ Mbps}$. Thời gian lan truyền khứ hồi là $10\text{ ms}…
- `[ĐẠI DIỆN]` (id:`d54fe908` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Stop-and-Wait cần không gian số thứ tự tối thiểu nào để phân biệt khung mới với khung gửi lại khi ACK mất?
  - A. 32 giá trị (0 đến 31, modulo-32), tương ứng 5 bit số thứ tự.
  - B. 2 giá trị (0 và 1, modulo-2), tương ứng 1 bit số thứ tự. ✅
  - C. 1 giá trị (chỉ số 0), vì bên nhận luôn biết khung nào là mới.
  - D. 8 giá trị (0 đến 7, modulo-8), tương ứng 3 bit số thứ tự.
  - *Giải thích:* Đáp án đúng: Đúng: hai số 0 và 1 luân phiên nhau đủ để bên nhận biết khung đến là khung mới hay bản gửi lại của khung trước khi ACK bị mất.
  - `[MỞ RỘNG của d54fe908]` (id:`f812a45a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong giao thức Stop-and-Wait, bên gửi truyền khung Seq=1, bên nhận nhận đúng nhưng ACK bị mất. Khi hết thời gian chờ, bên gửi truyền lại khung Seq=1. Bên nhận phải xử lý khung này như thế nào?
    - A. Chấp nhận như dữ liệu mới và chuyển lên tầng trên lần nữa vì Seq=1 vẫn hợp lệ.
    - B. Nhận biết là bản sao, bỏ dữ liệu trùng và gửi lại ACK cho khung có Seq=1. ✅
    - C. Chờ nhận khung Seq=0 tiếp theo rồi mới gửi ACK để tránh xác nhận trùng lặp.
    - D. Yêu cầu thiết lập lại liên kết và đặt số thứ tự về 0 để đồng bộ hai bên.
    - *Giải thích:* Đáp án đúng: Đúng, Seq lặp lại cho biết đây là khung truyền lại, nhưng ACK vẫn cần được gửi lại.

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t05__t2` (1 đại diện + 1 mở rộng)

Quên quy ước ACK tích lũy trong GBN: nếu ACK 2 bị mất nhưng ACK 3 đến trước khi hết timeout thì khung 2 vẫn được hiểu là đã nhận thành công.

- `[ĐẠI DIỆN]` (id:`e14f5065` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
  **Câu hỏi:** Go-Back-N dùng ACK tích lũy theo quy ước: `ACK n` nghĩa là đã nhận đúng mọi khung tới $n$. Đã gửi 0,1,2,3; ACK 2 mất nhưng ACK 3 tới trước timeout. Bên gửi làm gì?
  - A. Gửi lại mọi khung 0–3 vì ACK tích lũy không còn hiệu lực.
  - B. Chuyển sang Stop-and-Wait và gửi lại từng khung một.
  - C. Gửi lại khung 2 và 3 vì ACK 2 bị mất trên đường truyền.
  - D. Không gửi lại, vì ACK 3 xác nhận đã nhận đủ tới khung 3. ✅
  - *Giải thích:* Đáp án đúng: Đúng: ACK 3 theo quy ước tích lũy xác nhận đã nhận đúng liên tục tới khung 3, nên việc mất ACK 2 không còn ý nghĩa và không phải truyền lại.
  - `[MỞ RỘNG của e14f5065]` (id:`8db4c1bf` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
    **Câu hỏi:** Trong Go-Back-N dùng ACK tích lũy, bên nhận đã nhận đúng liên tục các khung 4 và 5. Sau đó khung 6 bị lỗi CRC, còn khung 7 đến đúng và đúng thứ tự truyền. Bên nhận xử lý khung 7 và gửi ACK nào?
    - A. Lưu khung 7 vào bộ đệm và gửi ACK 7 để xác nhận riêng khung này.
    - B. Hủy khung 7 và gửi lại ACK 5 vì mới nhận đúng liên tục tới khung 5. ✅
    - C. Lưu khung 7 vào bộ đệm và gửi lại ACK 5, chờ khung 6 được gửi lại.
    - D. Hủy khung 7 và không gửi ACK nào, chờ bên gửi hết thời gian chờ.
    - *Giải thích:* Đáp án đúng: Đúng, khung 7 bị hủy và ACK tích lũy vẫn dừng ở khung 5.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t05__p3` (2 đại diện + 5 mở rộng)

Go-Back-N (GBN): Cửa sổ nhận $W_r = 1$ (hủy mọi khung đến sai thứ tự), dùng ACK tích lũy (ACK $n$ xác nhận đã nhận đúng mọi khung tới $n$). Khi 1 khung mất, bên gửi phát lại từ khung mất trở đi. Điều kiện: $W_s \le 2^m - 1$.

- `[ĐẠI DIỆN]` (id:`b57b488f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `p4`])
  **Câu hỏi:** Go-Back-N và Selective Repeat khác nhau thế nào về cửa sổ nhận và khung sai thứ tự?
  - A. GBN đệm khung sai thứ tự và chờ ACK riêng; SR loại bỏ chúng và gửi lại từ khung lỗi.
  - B. GBN có $W_r>1$, đệm khung sai thứ tự; SR có $W_r=1$ và loại bỏ chúng.
  - C. Cả hai đều đệm khung sai thứ tự, chỉ khác nhau ở số bộ đếm thời gian.
  - D. GBN có $W_r=1$, loại bỏ khung sai thứ tự; SR đệm chúng và chỉ gửi lại khung mất. ✅
  - *Giải thích:* Đáp án đúng: Đúng: GBN với $W_r=1$ hủy khung sai thứ tự và phát lại từ khung mất, trong khi SR đệm các khung đến sớm và chỉ truyền lại đúng khung bị mất.
  - `[MỞ RỘNG của b57b488f]` (id:`698d4c5f` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`, `p4`])
    **Câu hỏi:** Bên gửi truyền các khung 0 đến 5, khung 2 bị hỏng trên đường truyền còn các khung 3, 4, 5 tới nơi nguyên vẹn. Nhận xét nào đúng về cách xử lý tại bên nhận?
    - A. GBN đệm các khung 3, 4, 5 để chờ khung 2; SR hủy các khung này và chỉ xác nhận tích lũy tới khung 1.
    - B. GBN hủy các khung 3, 4, 5 và xác nhận tích lũy tới khung 1; SR đệm các khung này để chờ khung 2 tới. ✅
    - C. Cả GBN và SR đều đệm các khung 3, 4, 5 rồi chuyển ngay lên tầng trên dù vẫn còn thiếu khung 2.
    - D. Cả GBN và SR đều hủy các khung 3, 4, 5 rồi yêu cầu bên gửi truyền lại toàn bộ cửa sổ từ khung 0.
    - *Giải thích:* Đáp án đúng: Đúng vì GBN chỉ nhận khung đúng thứ tự, còn SR đệm khung đến sau trong cửa sổ nhận.
  - `[MỞ RỘNG của b57b488f]` (id:`6a21d870` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`, `p4`])
    **Câu hỏi:** So sánh hành động khi mất đúng 1 khung dữ liệu ở giữa cửa sổ giữa Go-Back-N (GBN) và Selective Repeat (SR), phát biểu nào đúng?
    - A. GBN gửi lại khung bị mất cùng toàn bộ các khung sau nó trong cửa sổ; SR chỉ gửi lại đúng khung bị mất. ✅
    - B. GBN chỉ gửi lại khung bị mất; SR phải gửi lại toàn bộ cửa sổ.
    - C. Cả GBN và SR đều bỏ qua khung mất mà không truyền lại.
    - D. SR không cần bộ đệm lưu các khung đến sai thứ tự ở bên nhận.
    - *Giải thích:* Đáp án đúng: Đúng, vì GBN có cửa sổ nhận bằng $1$ nên hủy các khung đến sai thứ tự và phải phát lại từ khung mất trở đi; SR đệm các khung đúng đến sau nên chỉ phát lại khung mất.
  - `[MỞ RỘNG của b57b488f]` (id:`6cffeaf2` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`, `p4`])
    **Câu hỏi:** Một ACK bị mất trên đường về nhưng các ACK cho những khung gửi sau đó vẫn tới được bên gửi. Khác biệt nào giữa GBN và SR trong tình huống này là đúng?
    - A. GBN phải gửi lại khung chưa được xác nhận vì ACK sau không bao phủ nó; SR bỏ qua nhờ cơ chế ACK tích lũy.
    - B. Cả GBN và SR đều phải gửi lại toàn bộ cửa sổ vì một ACK bị mất làm cửa sổ gửi quay về vị trí ban đầu.
    - C. GBN bỏ qua ACK bị mất nhờ ACK tích lũy phía sau bao phủ nó; SR chỉ gửi lại khung thiếu ACK khi hết thời gian chờ. ✅
    - D. Cả GBN và SR đều bỏ qua ACK bị mất vì bộ hẹn giờ chỉ phục vụ điều khiển tốc độ, không dùng để phát hiện mất khung.
    - *Giải thích:* Đáp án đúng: Đúng vì GBN được ACK sau bao phủ, còn SR xử lý riêng khung chưa được xác nhận.
  - `[MỞ RỘNG của b57b488f]` (id:`754967a5` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `p4`])
    **Câu hỏi:** Máy gửi truyền các khung 0, 1, 2, 3, 4; khung 2 bị mất, còn khung 3 và 4 đến đúng. Máy nhận và phạm vi gửi lại trong Go-Back-N (GBN) và Selective Repeat (SR) khác nhau thế nào?
    - A. GBN đệm khung 3, 4 và ACK riêng từng khung; SR loại bỏ khung 3, 4 và yêu cầu gửi lại từ khung 2.
    - B. Cả GBN và SR đều đệm khung 3, 4, nhưng GBN gửi lại toàn bộ cửa sổ còn SR chỉ gửi lại khung 2.
    - C. GBN loại bỏ khung 3, 4 và ACK tích lũy khung 1; SR đệm khung 3, 4 và chỉ yêu cầu gửi lại khung 2. ✅
    - D. GBN loại bỏ khung 3, 4 nhưng chỉ gửi lại khung 2; SR đệm khung 3, 4 nhưng gửi lại từ khung 2 trở đi.
    - *Giải thích:* Đáp án đúng: Đúng: GBN loại bỏ khung sai thứ tự, còn SR đệm chúng và chỉ gửi lại khung mất.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:e14f5065` — Go-Back-N dùng ACK tích lũy theo quy ước: `ACK n` nghĩa là đã nhận đúng mọi khung tới $n$. Đã gửi 0,1,2,3; ACK 2 mất nh…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của e14f5065]` `id:8db4c1bf` — Trong Go-Back-N dùng ACK tích lũy, bên nhận đã nhận đúng liên tục các khung 4 và 5. Sau đó khung 6 bị lỗi CRC, còn khun…

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t05__t3` (1 đại diện + 1 mở rộng)

FEC sửa lỗi ngay tại bên nhận nhờ thông tin dư thừa, không chờ bên gửi truyền lại như ARQ; ARQ chỉ truyền lại sau khi phát hiện lỗi hoặc hết timeout.

- `[ĐẠI DIỆN]` (id:`2ff59799` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Khi tầng Liên kết dữ liệu phát hiện một khung bị lỗi, cách xử lý nào sau đây có thể xảy ra tùy cơ chế của giao thức?
  - A. Chỉ được giữ nguyên khung lỗi và chuyển thẳng dữ liệu lên tầng Ứng dụng phía trên.
  - B. Loại bỏ khung, yêu cầu truyền lại, hoặc sửa lỗi tại bên nhận nếu có mã sửa lỗi. ✅
  - C. Đổi địa chỉ IP nguồn của datagram rồi gửi lại khung theo một tuyến hoàn toàn khác.
  - D. Tăng kích thước khung bằng dữ liệu đệm để phần lỗi trở thành không đáng kể.
  - *Giải thích:* Đáp án đúng: Đúng, vì giao thức có thể bỏ khung lỗi và dùng ARQ để truyền lại, hoặc dùng mã sửa lỗi (FEC) để khôi phục ngay tại bên nhận.
  - `[MỞ RỘNG của 2ff59799]` (id:`2460d8e1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một liên kết không dây dùng mã sửa lỗi trước (FEC) kết hợp kiểm tra CRC. Bên nhận phát hiện một số bit trong khung bị lật nhưng vẫn khôi phục được dữ liệu gốc nhờ mã sửa lỗi. Hành động phù hợp nhất của bên nhận là gì?
    - A. Loại bỏ toàn bộ khung và chờ hết thời gian chờ mới thông báo cho bên gửi.
    - B. Thay đổi địa chỉ MAC đích của khung rồi chuyển tiếp khung lỗi sang nút khác.
    - C. Chuyển dữ liệu đã sửa lên tầng trên và không cần yêu cầu gửi lại khung đó. ✅
    - D. Gửi khung báo lỗi kèm toàn bộ dữ liệu hỏng để bên gửi tự sửa ở phía phát.
    - *Giải thích:* Đáp án đúng: Đúng, FEC cho phép bên nhận khôi phục dữ liệu mà không cần truyền lại.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t05__p4` (2 đại diện + 5 mở rộng)

Selective Repeat (SR): Cửa sổ nhận $W_r = W_s > 1$ (đệm lại các khung đến sớm sai thứ tự và chỉ giao lên tầng trên khi đã nhận đủ liên tiếp). Chỉ truyền lại đúng khung bị mất. Điều kiện: $W_s \le 2^{m-1}$.

- ↪ *(Xem đầy đủ tại `p3`)* `[ĐẠI DIỆN]` `id:b57b488f` — Go-Back-N và Selective Repeat khác nhau thế nào về cửa sổ nhận và khung sai thứ tự?
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của b57b488f]` `id:698d4c5f` — Bên gửi truyền các khung 0 đến 5, khung 2 bị hỏng trên đường truyền còn các khung 3, 4, 5 tới nơi nguyên vẹn. Nhận xét…
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của b57b488f]` `id:6a21d870` — So sánh hành động khi mất đúng 1 khung dữ liệu ở giữa cửa sổ giữa Go-Back-N (GBN) và Selective Repeat (SR), phát biểu n…
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của b57b488f]` `id:6cffeaf2` — Một ACK bị mất trên đường về nhưng các ACK cho những khung gửi sau đó vẫn tới được bên gửi. Khác biệt nào giữa GBN và S…
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của b57b488f]` `id:754967a5` — Máy gửi truyền các khung 0, 1, 2, 3, 4; khung 2 bị mất, còn khung 3 và 4 đến đúng. Máy nhận và phạm vi gửi lại trong Go…
- `[ĐẠI DIỆN]` (id:`c8544954` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Trong Selective Repeat, khi đã đệm khung 2 và 3 nhưng thiếu khung 1, bên nhận giao dữ liệu lên tầng mạng khi nào?
  - A. Khi khung 1 tới và dãy 1–3 liên tục từ đầu cửa sổ nhận. ✅
  - B. Không giao dữ liệu, vì khung 2 và 3 sai thứ tự phải bị loại bỏ.
  - C. Ngay khi từng khung tới, bất chấp thứ tự và khung còn thiếu.
  - D. Khi hết thời gian chờ, dù khung 1 vẫn chưa được nhận lại.
  - *Giải thích:* Đáp án đúng: Đúng: SR giữ lại khung 2, 3 trong bộ đệm và chỉ giao lên khi khung 1 đến, tạo thành dãy liên tục 1–3 từ đầu cửa sổ nhận.
  - `[MỞ RỘNG của c8544954]` (id:`69fd7876` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong Selective Repeat, cửa sổ nhận bắt đầu tại khung 10; khung 11 và 12 tới đúng nhưng khung 10 bị mất. Bên nhận xử lý khung 11 và 12 như thế nào?
    - A. Loại bỏ cả hai khung và chỉ gửi ACK tích lũy cho khung 9 đã nhận trước đó.
    - B. Giao ngay cả hai khung lên tầng mạng và gửi ACK riêng cho từng khung đó.
    - C. Đệm cả hai khung, gửi ACK riêng cho từng khung và chờ khung 10 để giao đúng thứ tự. ✅
    - D. Đệm cả hai khung nhưng không gửi ACK nào cho đến khi khung 10 được nhận lại.
    - *Giải thích:* Đáp án đúng: Đúng, khung 11 và 12 được đệm và ACK riêng, chờ khung 10 để giao liên tục 10–12.

### `[t4]` Bẫy thi thường gặp — `mmt_ch2_t05__t4` (1 đại diện + 1 mở rộng)

Khung lỗi bị bỏ qua im lặng nghĩa là bên nhận không gửi cả ACK lẫn NAK, nên tín hiệu để bên gửi truyền lại là hết timeout chứ không phải nhận được NAK.

- `[ĐẠI DIỆN]` (id:`278e59f3` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Theo cơ chế bỏ qua im lặng, khi bên nhận phát hiện khung bị lỗi thì điều gì xảy ra?
  - A. Bên nhận gửi ngay ACK dương để bên gửi biết khung đã đúng và chuyển khung tiếp theo.
  - B. Bên nhận loại bỏ khung lỗi mà không thông báo; bên gửi truyền lại sau timeout. ✅
  - C. Bên nhận tự sửa mọi lỗi trong khung rồi gửi lại khung đã sửa cho bên gửi.
  - D. Bên nhận đổi địa chỉ MAC đích và chuyển khung đi nơi khác.
  - *Giải thích:* Đáp án đúng: Đúng: khung lỗi bị loại bỏ và không có ACK tương ứng, nên bên gửi phát hiện qua timeout rồi truyền lại khung.
  - `[MỞ RỘNG của 278e59f3]` (id:`4384a9d8` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Trong giao thức ARQ dùng cơ chế bỏ qua im lặng, bên gửi truyền khung số 12 nhưng bên nhận kiểm tra CRC và phát hiện khung bị lỗi. Phản hồi của bên nhận và cách khôi phục đúng là gì?
    - A. Bên nhận gửi NAK chứa số thứ tự 12 để bên gửi truyền lại ngay mà không cần chờ hết thời gian chờ.
    - B. Bên nhận gửi ACK kèm cờ báo lỗi cho khung 12 để bên gửi chỉ truyền lại phần dữ liệu đã bị hỏng.
    - C. Bên nhận không gửi phản hồi cho khung lỗi; bên gửi truyền lại khung 12 khi bộ định thời hết hạn. ✅
    - D. Bên nhận tự khôi phục khung 12 bằng CRC rồi gửi ACK nên bên gửi không cần truyền lại khung đó nữa.
    - *Giải thích:* Đáp án đúng: Đúng vì khung lỗi bị bỏ qua im lặng và timeout kích hoạt truyền lại.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t05__p5` (1 đại diện + 1 mở rộng)

**Khung lỗi: truyền lại (ARQ) hoặc sửa lỗi trước (FEC):** Khi phát hiện lỗi (ví dụ CRC không khớp), cách thông thường là **loại bỏ khung** và để bên gửi **truyền lại** theo cơ chế ARQ. Ngược lại, **FEC (Forward Error Correction)** gắn thêm thông tin dư thừa để bên nhận **tự sửa lỗi ngay tại chỗ** trong giới hạn khả năng của mã, không cần chờ truyền lại; đổi lại tốn thêm băng thông và độ phức tạp, nhưng hữu ích khi độ trễ truyền lại lớn hoặc kênh quảng bá. Nếu lỗi vượt quá khả năng sửa của FEC, khung vẫn bị loại bỏ và có thể kết hợp thêm ARQ.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:2ff59799` — Khi tầng Liên kết dữ liệu phát hiện một khung bị lỗi, cách xử lý nào sau đây có thể xảy ra tùy cơ chế của giao thức?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 2ff59799]` `id:2460d8e1` — Một liên kết không dây dùng mã sửa lỗi trước (FEC) kết hợp kiểm tra CRC. Bên nhận phát hiện một số bit trong khung bị l…

### `[t5]` Bẫy thi thường gặp — `mmt_ch2_t05__t5` (1 đại diện + 1 mở rộng)

Giao thức đơn giản cho kênh lý tưởng không có ACK, số thứ tự, điều khiển luồng và kiểm soát lỗi; đừng gán cho nó cơ chế chờ ACK của Stop-and-Wait.

- `[ĐẠI DIỆN]` (id:`cb333907` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`, `t5`])
  **Câu hỏi:** Giao thức đơn giản ở tầng Liên kết dữ liệu cho kênh lý tưởng có đặc điểm nào?
  - A. Có điều khiển luồng nhưng không có kiểm soát lỗi.
  - B. Không có điều khiển luồng và không có kiểm soát lỗi. ✅
  - C. Có kiểm soát lỗi nhưng không đóng gói dữ liệu thành khung.
  - D. Chỉ gửi dữ liệu sau khi nhận ACK của khung trước.
  - *Giải thích:* Đáp án đúng: Đúng: bên gửi chỉ đóng gói dữ liệu thành khung và gửi đi, không chờ ACK, không truyền lại và không điều tiết tốc độ theo bên nhận.
  - `[MỞ RỘNG của cb333907]` (id:`38046f55` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`, `t5`])
    **Câu hỏi:** Trong một mô phỏng, kênh truyền giữa hai nút kề nhau không gây lỗi bit, không làm mất khung và bên nhận luôn xử lý kịp mọi khung đến. Nếu thiết kế giao thức tầng liên kết dữ liệu tối giản nhất cho điều kiện này, bên gửi sẽ hoạt động như thế nào?
    - A. Đóng gói dữ liệu thành khung, chờ nhận ACK của khung trước rồi mới gửi khung kế tiếp.
    - B. Đóng gói dữ liệu thành khung, gắn mã kiểm tra lỗi và truyền lại khi hết thời gian chờ.
    - C. Đóng gói dữ liệu thành khung rồi gửi ngay liên tục, không chờ ACK và không kiểm tra lỗi. ✅
    - D. Gửi trực tiếp datagram không đóng khung, dùng cửa sổ trượt để điều tiết tốc độ truyền.
    - *Giải thích:* Đáp án đúng: Đúng, giao thức tối giản chỉ đóng khung và gửi, không có điều khiển luồng hay lỗi.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t05__p6` (2 đại diện + 2 mở rộng)

**Bỏ qua im lặng (silent discard):** Khung bị phát hiện lỗi thường bị bên nhận **hủy bỏ mà không gửi ACK hay NAK**, vì chính header (kể cả số thứ tự) có thể đã sai nên phản hồi dựa trên nó không đáng tin. Bên gửi không nhận được ACK, chờ đến khi **hết timeout** thì suy ra khung hoặc ACK đã mất và **truyền lại** khung.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:278e59f3` — Theo cơ chế bỏ qua im lặng, khi bên nhận phát hiện khung bị lỗi thì điều gì xảy ra?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 278e59f3]` `id:4384a9d8` — Trong giao thức ARQ dùng cơ chế bỏ qua im lặng, bên gửi truyền khung số 12 nhưng bên nhận kiểm tra CRC và phát hiện khu…
- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:7a5b92f0` — Trong Stop-and-Wait, khung dữ liệu tới bên nhận an toàn nhưng ACK bị mất. Bên gửi sẽ làm gì sau timeout?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 7a5b92f0]` `id:748ba17e` — Trong Stop-and-Wait, nút A gửi khung số thứ tự 0 tới nút B và B đã nhận đúng, nhưng ACK của B về chậm hơn thời gian chờ…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch2_t05__p7` (1 đại diện + 1 mở rộng)

**Giao thức đơn giản cho kênh lý tưởng (Simplest Protocol):** Giả định kênh **không lỗi, không mất/trùng khung** và bên nhận luôn sẵn sàng xử lý. Bên gửi chỉ **đóng khung rồi gửi**, bên nhận gỡ khung và chuyển dữ liệu lên tầng trên; giao thức **không có ACK, số thứ tự, điều khiển luồng hay kiểm soát lỗi**. Đây chỉ là mô hình lý thuyết, không đủ tin cậy cho kênh thực tế.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:cb333907` — Giao thức đơn giản ở tầng Liên kết dữ liệu cho kênh lý tưởng có đặc điểm nào?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của cb333907]` `id:38046f55` — Trong một mô phỏng, kênh truyền giữa hai nút kề nhau không gây lỗi bit, không làm mất khung và bên nhận luôn xử lý kịp…

---

## 5.6. Đa truy cập kênh truyền

- **`topic_id`:** `mmt_ch2_t06` · **`topic` (tên chuẩn DB):** `Đa truy cập kênh truyền` · **Blocks:** 21

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t06__f1` (11 đại diện + 21 mở rộng)

| Giao thức | Thời gian dễ va chạm ($T_v$) / Cửa sổ | Thông lượng / Công thức tính nhanh |
| --- | --- | --- |
| **Pure ALOHA** | $T_v = 2T_{fr}$ | $T_{fr} = L/R$; $S = G e^{-2G}$ (max $18{,}4\%$ tại $G=0{,}5$) |
| **Slotted ALOHA** | $T_v = T_{fr}$ | $S = G e^{-G}$ (max $36{,}8\%$ tại $G=1$) |
| **CSMA** | $T_v = T_p$ (lan truyền 1 chiều) | Phụ thuộc tỉ số $T_p / T_{fr}$ |
| **CSMA/CD** | $T_v = T_p$; phát hiện tối đa $2T_p$ | $L_{min} = 2 \cdot R \cdot T_p$ (phát hiện xung đột trước khi gửi xong) |
| Backoff lần xung đột thứ $K$ | — | Bốc ngẫu nhiên $R \in \{0, 1, \dots, 2^{\min(K,10)} - 1\}$, chờ $T_B = R \times T_{slot}$ |

**Ví dụ mẫu:** Khung $1000\text{ bit}$, kênh $1\text{ Mbps} \Rightarrow T_{fr} = 1\text{ ms}$; vùng dễ xung đột Pure ALOHA $= 2\text{ ms}$, Slotted ALOHA $= 1\text{ ms}$. Nếu hệ thống sinh $2000\text{ khung/giây} \Rightarrow G = 2000 \times 0{,}001 = 2$, thông lượng Pure ALOHA $S = 2e^{-4} \approx 3{,}7\%$.

**Tải chào:** $G=\lambda T_{fr}=\lambda L/R$. **Thứ tự IFS:** $\text{SIFS}&lt;\text{PIFS}&lt;\text{DIFS}&lt;\text{EIFS}$. **Giải mã CDMA:** $\hat{b}_i=(\mathbf{s}\cdot\mathbf{c}_i)/N\in\{+1,-1\}$.

- `[ĐẠI DIỆN]` (id:`1c67b11e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong mạng Ethernet dùng CSMA/CD có tốc độ truyền 100 Mb/s, khoảng cách tối đa giữa hai nút là 2.500 m và tốc độ lan truyền tín hiệu trên cáp là 2 × 10^8 m/s. Độ dài khung tối thiểu (L_min = 2 × d_prop × R) cần thiết để phát hiện mọi xung đột là bao nhiêu?
  - A. 2.500 bit. ✅
  - B. 1.250 bit.
  - C. 512 bit.
  - D. 5.000 bit.
  - *Giải thích:* Đáp án đúng: Đúng. $d_{prop}=2500/(2\times10^8)=12{,}5\ \mu\text{s}$, nên $L_{min}=2\times12{,}5\times10^{-6}\times100\times10^6=2500$ bit.
  - `[MỞ RỘNG của 1c67b11e]` (id:`446d3971` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một mạng LAN dùng CSMA/CD truyền với tốc độ $10\ \text{Mb/s}$. Hai trạm ở xa nhau nhất cách nhau $1.000\ \text{m}$, tín hiệu lan truyền trên cáp với vận tốc $2 \times 10^8\ \text{m/s}$. Để trạm gửi vẫn còn đang truyền khi tín hiệu xung đột quay về, khung phải dài tối thiểu bao nhiêu bit?
    - A. 50 bit.
    - B. 100 bit. ✅
    - C. 200 bit.
    - D. 512 bit.
    - *Giải thích:* Đáp án đúng: Đúng vì $2\times5\ \mu\text{s}\times10\ \text{Mb/s}=100$ bit.
  - `[MỞ RỘNG của 1c67b11e]` (id:`9f160951` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Xét một đoạn mạng tranh chấp dùng CSMA/CD có tốc độ $200\ \text{Mb/s}$ và đường kính mạng là $400\ \text{m}$. Biết vận tốc lan truyền tín hiệu bằng $2 \times 10^8\ \text{m/s}$, độ dài khung nhỏ nhất bảo đảm phát hiện được xung đột ở đầu xa nhất là bao nhiêu?
    - A. 400 bit.
    - B. 1.600 bit.
    - C. 200 bit.
    - D. 800 bit. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì $2\times2\ \mu\text{s}\times200\ \text{Mb/s}=800$ bit.
- `[ĐẠI DIỆN]` (id:`371ffd05` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** CSMA/CD: $R=10\text{ Mbps}$, thời gian lan truyền một chiều cực đại $T_p=25{,}6\,\mu\text{s}$. Khung tối thiểu để phát hiện xung đột trước khi gửi xong là bao nhiêu?
  - A. $1500\text{ byte}$ theo MTU lớn nhất của Ethernet
  - B. $512\text{ bit}$ ($64\text{ byte}$) theo $L_{min}=2R T_p$ ✅
  - C. $256\text{ bit}$ ($32\text{ byte}$) theo $L_{min}=R T_p$
  - D. $1024\text{ bit}$ ($128\text{ byte}$) theo $L_{min}=4R T_p$
  - *Giải thích:* Đáp án đúng: Đúng: $L_{min}=2RT_p=2\times10\times10^6\times25{,}6\times10^{-6}=512\text{ bit}=64\text{ byte}$. Hệ số 2 tương ứng thời gian tín hiệu đi và quay về trong trường hợp xấu nhất.
  - `[MỞ RỘNG của 371ffd05]` (id:`a5dd74c9` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** CSMA/CD: $R=1\text{ Gbps}$, thời gian lan truyền một chiều cực đại $T_p=2{,}048\,\mu\text{s}$. Khung tối thiểu để phát hiện xung đột trước khi gửi xong là bao nhiêu?
    - A. $1024\text{ bit}$ ($128\text{ byte}$) theo $L_{min}=0{,}5R T_p$
    - B. $2048\text{ bit}$ ($256\text{ byte}$) theo $L_{min}=R T_p$
    - C. $4096\text{ bit}$ ($512\text{ byte}$) theo $L_{min}=2R T_p$ ✅
    - D. $8192\text{ bit}$ ($1024\text{ byte}$) theo $L_{min}=4R T_p$
    - *Giải thích:* Đáp án đúng: Đúng: thời gian truyền tối thiểu bằng đúng thời gian khứ hồi $2T_p$.
- `[ĐẠI DIỆN]` (id:`396f88ef` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một mạng **Pure ALOHA** truyền các khung dài `200 bit` trên kênh chia sẻ có băng thông `200 kbps`. Thời gian truyền 1 khung ($T_{fr}$) và khoảng thời gian dễ bị va chạm (Vulnerable Time) lần lượt là?
  - A. $T_{fr} = 1\text{ ms}$ và Vulnerable Time $= 2\text{ ms}$. ✅
  - B. $T_{fr} = 1\text{ ms}$ và Vulnerable Time $= 1\text{ ms}$.
  - C. $T_{fr} = 2\text{ ms}$ và Vulnerable Time $= 4\text{ ms}$.
  - D. $T_{fr} = 0{,}5\text{ ms}$ và Vulnerable Time $= 1\text{ ms}$.
  - *Giải thích:* Đáp án đúng: Đúng vì $T_{fr}=L/R=200/200000=1\text{ ms}$, và Pure ALOHA có thời gian dễ va chạm $T_v=2T_{fr}=2\text{ ms}$.
  - `[MỞ RỘNG của 396f88ef]` (id:`1668a85d` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Xét kênh chia sẻ vận hành theo Pure ALOHA với tốc độ truyền $100\text{ kbps}$, trong đó các trạm gửi khung cố định $800\text{ bit}$. Cặp giá trị nào đúng cho $T_{fr}$ và Vulnerable Time?
    - A. $T_{fr} = 8\text{ ms}$; Vulnerable Time $= 16\text{ ms}$ ✅
    - B. $T_{fr} = 8\text{ ms}$; Vulnerable Time $= 8\text{ ms}$
    - C. $T_{fr} = 4\text{ ms}$; Vulnerable Time $= 8\text{ ms}$
    - D. $T_{fr} = 16\text{ ms}$; Vulnerable Time $= 32\text{ ms}$
    - *Giải thích:* Đáp án đúng: Đúng: $T_{fr} = 8\text{ ms}$ và Vulnerable Time $= 2T_{fr} = 16\text{ ms}$.
  - `[MỞ RỘNG của 396f88ef]` (id:`2370d697` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong một hệ thống Pure ALOHA, mỗi khung có kích thước $1500\text{ bit}$ và kênh dùng chung đạt tốc độ $500\text{ kbps}$. Hãy xác định thời gian phát một khung $T_{fr}$ cùng độ dài khoảng dễ xung đột tương ứng.
    - A. $T_{fr} = 3\text{ ms}$; Vulnerable Time $= 3\text{ ms}$
    - B. $T_{fr} = 3\text{ ms}$; Vulnerable Time $= 6\text{ ms}$ ✅
    - C. $T_{fr} = 6\text{ ms}$; Vulnerable Time $= 12\text{ ms}$
    - D. $T_{fr} = 1{,}5\text{ ms}$; Vulnerable Time $= 3\text{ ms}$
    - *Giải thích:* Đáp án đúng: Đúng: $T_{fr} = 3\text{ ms}$ và Vulnerable Time $= 2T_{fr} = 6\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`9cea8962` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Trong thuật toán lùi nhị phân ngẫu nhiên (Binary Exponential Backoff), sau lần xung đột thứ $K = 3$ với thời gian khe $T_{slot} = 2\text{ ms}$, giá trị nguyên $R$ được chọn ngẫu nhiên từ tập $\{0, 1, \dots, 2^K - 1\}$ và thời gian chờ $T_B = R \times T_{slot}$ cực đại bằng bao nhiêu?
  - A. Tập giá trị $R \in \{0, 1, \dots, 7\}$ và thời gian chờ cực đại $T_{B,\max} = 14\text{ ms}$. ✅
  - B. Tập giá trị $R \in \{1, 2, \dots, 8\}$ và thời gian chờ cực đại $T_{B,\max} = 16\text{ ms}$.
  - C. Tập giá trị $R \in \{0, 1, \dots, 3\}$ và thời gian chờ cực đại $T_{B,\max} = 6\text{ ms}$.
  - D. Tập giá trị $R \in \{0, 1, \dots, 15\}$ và thời gian chờ cực đại $T_{B,\max} = 30\text{ ms}$.
  - *Giải thích:* Đáp án đúng: Đúng: với $K=3$, $R_{\max}=2^3-1=7$, nên $T_{B,\max}=7 \times 2\text{ ms}=14\text{ ms}$.
  - `[MỞ RỘNG của 9cea8962]` (id:`6ea57c4e` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Sau 6 lần xung đột liên tiếp, một trạm thực hiện lùi nhị phân ngẫu nhiên với mỗi khe thời gian dài $T_{slot} = 0,25$ ms. Nếu $R$ là số nguyên ngẫu nhiên được chọn để tính $T_B = R \times T_{slot}$, khoảng giá trị của $R$ và $T_B$ lớn nhất là gì?
    - A. $R$ ∈ {0, 1, ..., 31} và $T_{B,max} = 7,75$ ms.
    - B. $R$ ∈ {1, 2, ..., 64} và $T_{B,max} = 16$ ms.
    - C. $R$ ∈ {0, 1, ..., 63} và $T_{B,max} = 15,75$ ms. ✅
    - D. $R$ ∈ {0, 1, ..., 127} và $T_{B,max} = 31,75$ ms.
    - *Giải thích:* Đáp án đúng: Đúng vì $2^6 - 1 = 63$ và $63 \times 0,25 = 15,75$ ms.
  - `[MỞ RỘNG của 9cea8962]` (id:`a46bb43e` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một trạm sau lần xung đột thứ $K = 4$ áp dụng thuật toán lùi nhị phân ngẫu nhiên với thời gian khe $T_{slot} = 5$ ms. Trạm chọn số nguyên $R$ trong khoảng nào và thời gian chờ $T_B = R \times T_{slot}$ tối đa là bao nhiêu?
    - A. $R$ ∈ {1, 2, ..., 16} và $T_{B,max} = 80$ ms.
    - B. $R$ ∈ {0, 1, ..., 15} và $T_{B,max} = 75$ ms. ✅
    - C. $R$ ∈ {0, 1, ..., 7} và $T_{B,max} = 35$ ms.
    - D. $R$ ∈ {0, 1, ..., 31} và $T_{B,max} = 155$ ms.
    - *Giải thích:* Đáp án đúng: Đúng vì $2^4 - 1 = 15$ và $15 \times 5 = 75$ ms.
- `[ĐẠI DIỆN]` (id:`a78afd56` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Slotted ALOHA: khung $200\text{ bit}$, kênh $200\text{ kbps}$ ($T_{fr}=1\text{ ms}$), hệ thống sinh $1000\text{ khung/giây}$ ($G=1$). Số khung thành công mỗi giây xấp xỉ là bao nhiêu?
  - A. Khoảng $184\text{ khung/giây}$ ($S\approx18{,}4\%$)
  - B. Khoảng $368\text{ khung/giây}$ ($S\approx36{,}8\%$) ✅
  - C. Khoảng $135\text{ khung/giây}$ ($S\approx13{,}5\%$)
  - D. Khoảng $500\text{ khung/giây}$ ($S=50\%$)
  - *Giải thích:* Đáp án đúng: Đúng: Slotted ALOHA có $S=Ge^{-G}=1\cdot e^{-1}\approx0{,}368$ khung thành công trong một $T_{fr}=1\text{ ms}$, nên mỗi giây có khoảng $0{,}368/0{,}001=368$ khung thành công.
  - `[MỞ RỘNG của a78afd56]` (id:`37655c6a` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Trong một mạng Slotted ALOHA, mỗi khung có độ dài $1000\text{ bit}$ và kênh truyền có tốc độ $1\text{ Mbps}$. Các trạm phát sinh trung bình $500\text{ khung/giây}$. Hỏi throughput thực tế xấp xỉ bao nhiêu khung thành công mỗi giây?
    - A. Khoảng $184\text{ khung/giây}$ ($S\approx18{,}4\%$)
    - B. Khoảng $368\text{ khung/giây}$ ($S\approx36{,}8\%$)
    - C. Khoảng $303\text{ khung/giây}$ ($S\approx30{,}3\%$) ✅
    - D. Khoảng $500\text{ khung/giây}$ ($S\approx50{,}0\%$)
    - *Giải thích:* Đáp án đúng: Đúng: xác suất thành công của một khung là $e^{-0{,}5}\approx0{,}607$.
  - `[MỞ RỘNG của a78afd56]` (id:`7f10540c` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một hệ thống Slotted ALOHA truyền các khung dài $500\text{ bit}$ trên kênh $250\text{ kbps}$. Tổng lưu lượng phát sinh trung bình là $750\text{ khung/giây}$. Trung bình mỗi giây có bao nhiêu khung được truyền thành công?
    - A. Khoảng $37\text{ khung/giây}$ ($S\approx7{,}4\%$)
    - B. Khoảng $167\text{ khung/giây}$ ($S\approx33{,}5\%$) ✅
    - C. Khoảng $184\text{ khung/giây}$ ($S\approx36{,}8\%$)
    - D. Khoảng $335\text{ khung/giây}$ ($S\approx67{,}0\%$)
    - *Giải thích:* Đáp án đúng: Đúng: $G=1{,}5$ nên xác suất một khung thành công là $e^{-1{,}5}\approx0{,}223$.
- `[ĐẠI DIỆN]` (id:`c0223fdf` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Pure ALOHA: khung $200\text{ bit}$, kênh $200\text{ kbps}$, hệ thống sinh trung bình $500\text{ khung/giây}$. Tải $G$ và số khung thành công mỗi giây xấp xỉ là bao nhiêu?
  - A. $G=1$; khoảng $368\text{ khung/giây}$ thành công
  - B. $G=0{,}5$; khoảng $92\text{ khung/giây}$ thành công
  - C. $G=0{,}5$; khoảng $184\text{ khung/giây}$ thành công ✅
  - D. $G=0{,}25$; khoảng $151\text{ khung/giây}$ thành công
  - *Giải thích:* Đáp án đúng: Đúng: $T_{fr}=200/200000=1\text{ ms}$ nên $G=500\times0{,}001=0{,}5$, $S=Ge^{-2G}\approx0{,}184$ và số khung thành công là $S/T_{fr}\approx184$ khung/giây.
  - `[MỞ RỘNG của c0223fdf]` (id:`0e188676` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một mạng cảm biến dùng Pure ALOHA trên kênh dùng chung $250\text{ kbps}$. Mỗi khung dài $500\text{ bit}$ và các nút tạo trung bình $250\text{ khung/giây}$. Tải chào $G$ cùng số khung truyền thành công trung bình mỗi giây gần nhất là bao nhiêu?
    - A. $G=1{,}0$; khoảng $34\text{ khung/giây}$ thành công
    - B. $G=0{,}5$; khoảng $92\text{ khung/giây}$ thành công ✅
    - C. $G=0{,}5$; khoảng $152\text{ khung/giây}$ thành công
    - D. $G=0{,}25$; khoảng $195\text{ khung/giây}$ thành công
    - *Giải thích:* Đáp án đúng: Đúng vì $G=250\times0{,}002=0{,}5$ và số khung thành công là $250e^{-2G}\approx92$.
  - `[MỞ RỘNG của c0223fdf]` (id:`2afff232` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Các trạm trong một hệ thống Pure ALOHA phát khung $1200\text{ bit}$ qua kênh $600\text{ kbps}$, với tốc độ sinh khung trung bình $750\text{ khung/giây}$. Hãy xác định $G$ cùng lượng khung thành công xấp xỉ trong một giây.
    - A. $G=1{,}5$; khoảng $167\text{ khung/giây}$ thành công
    - B. $G=3{,}0$; khoảng $2\text{ khung/giây}$ thành công
    - C. $G=0{,}75$; khoảng $354\text{ khung/giây}$ thành công
    - D. $G=1{,}5$; khoảng $37\text{ khung/giây}$ thành công ✅
    - *Giải thích:* Đáp án đúng: Đúng vì $G=750\times0{,}002=1{,}5$ và $750e^{-3}\approx37$.
- `[ĐẠI DIỆN]` (id:`d4267704` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Cũng với mạng **Pure ALOHA** ($T_{fr} = 1\text{ ms}$) nhưng hệ thống sinh ra trung bình `500 khung/giây` (tức $G = 0{,}5$). Hiệu suất thông lượng chuẩn $S = Ge^{-2G}$ xấp xỉ đạt bao nhiêu (biết $e^{-1} \approx 0{,}368$)?
  - A. 0,184 (khoảng 184 khung/giây — mức cực đại). ✅
  - B. 0,368 (khoảng 368 khung/giây).
  - C. 0,500 (khoảng 500 khung/giây).
  - D. 0,135 (khoảng 135 khung/giây).
  - *Giải thích:* Đáp án đúng: Đúng: $S=0{,}5e^{-1}\approx0{,}5\times0{,}368=0{,}184$, tương ứng $0{,}184/0{,}001=184$ khung/giây.
  - `[MỞ RỘNG của d4267704]` (id:`583cfb2e` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một mạng Pure ALOHA có thời gian truyền một khung $T_{fr} = 2\text{ ms}$ và hệ thống sinh trung bình 125 khung/giây. Biết $e^{-0{,}5} \approx 0{,}607$. Hiệu suất thông lượng chuẩn $S = Ge^{-2G}$ xấp xỉ đạt bao nhiêu?
    - A. 0,195 (khoảng 97 khung/giây).
    - B. 0,250 (khoảng 125 khung/giây).
    - C. 0,152 (khoảng 76 khung/giây). ✅
    - D. 0,607 (khoảng 303 khung/giây).
    - *Giải thích:* Đáp án đúng: Đúng: $G = 0{,}25$ nên $S = 0{,}25e^{-0{,}5} \approx 0{,}152$.
- `[ĐẠI DIỆN]` (id:`da751789` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Khung dài 1000 bit được gửi trên kênh 1 Mbps. Thời gian dễ bị xung đột của ALOHA thuần và ALOHA chia khe lần lượt là bao nhiêu?
  - A. ALOHA thuần 1 ms; ALOHA chia khe 2 ms.
  - B. ALOHA thuần 2 ms; ALOHA chia khe 1 ms. ✅
  - C. Cả hai đều bằng 0,5 ms.
  - D. Cả hai đều bằng 2 ms.
  - *Giải thích:* Đáp án đúng: Đúng: $T_{fr}=1000/10^6=1\text{ ms}$; ALOHA thuần có $T_v=2T_{fr}=2\text{ ms}$, còn ALOHA chia khe có $T_v=T_{fr}=1\text{ ms}$.
  - `[MỞ RỘNG của da751789]` (id:`d83433c5` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một trạm phát khung 2500 bit trên kênh dùng chung có tốc độ 5 Mbps. Khoảng thời gian dễ xảy ra xung đột đối với ALOHA thuần và ALOHA chia khe lần lượt bằng bao nhiêu?
    - A. ALOHA thuần 0,5 ms; ALOHA chia khe 1,0 ms.
    - B. ALOHA thuần 1,0 ms; ALOHA chia khe 0,5 ms. ✅
    - C. ALOHA thuần 0,5 ms; ALOHA chia khe 0,5 ms.
    - D. ALOHA thuần 1,0 ms; ALOHA chia khe 1,0 ms.
    - *Giải thích:* Đáp án đúng: Đúng: ALOHA thuần là $2T$, ALOHA chia khe là $T$.
  - `[MỞ RỘNG của da751789]` (id:`f9718835` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trên một liên kết quảng bá 4 Mbps, mỗi khung có độ dài 12000 bit. Nếu dùng ALOHA thuần rồi chuyển sang ALOHA chia khe, thời gian dễ bị xung đột tương ứng là bao nhiêu?
    - A. ALOHA thuần 3 ms; ALOHA chia khe 6 ms.
    - B. ALOHA thuần 3 ms; ALOHA chia khe 3 ms.
    - C. ALOHA thuần 6 ms; ALOHA chia khe 3 ms. ✅
    - D. ALOHA thuần 6 ms; ALOHA chia khe 6 ms.
    - *Giải thích:* Đáp án đúng: Đúng: ALOHA thuần là $2T$, ALOHA chia khe là $T$.
- `[ĐẠI DIỆN]` (id:`de3213f0` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p11`])
  **Câu hỏi:** CDMA: $c_2=[+1,-1,+1,-1]$, tín hiệu tổng hợp $[0,+2,0,+2]$. Giải mã trạm 2 bằng tích vô hướng chia 4 được bao nhiêu?
  - A. $0$, suy ra trạm 2 không gửi dữ liệu
  - B. $-1$, suy ra trạm 2 gửi bit `0` ✅
  - C. $+2$, gấp đôi biên độ tín hiệu gốc
  - D. $+1$, suy ra trạm 2 gửi bit `1`
  - *Giải thích:* Đáp án đúng: Đúng: $(0)(+1)+(+2)(-1)+(0)(+1)+(+2)(-1)=-4$, chia 4 được $-1$, tương ứng trạm 2 gửi bit 0.
  - `[MỞ RỘNG của de3213f0]` (id:`44845793` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p11`])
    **Câu hỏi:** Một trạm CDMA có mã $c=[+1,+1,-1,+1,-1,-1]$, còn tín hiệu tổng hợp thu được là $s=[+2,0,0,-2,0,0]$. Sau khi tính $(s\cdot c)/6$, kết luận nào đúng về trạm này?
    - A. $-1$, suy ra trạm đang gửi bit $0$
    - B. $+1$, suy ra trạm đang gửi bit $1$
    - C. $+2$, suy ra biên độ tăng gấp đôi
    - D. $0$, suy ra trạm không gửi dữ liệu ✅
    - *Giải thích:* Đáp án đúng: Đúng: $0/6=0$, nên trạm không gửi dữ liệu.
  - `[MỞ RỘNG của de3213f0]` (id:`89158f25` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p11`])
    **Câu hỏi:** Trong hệ CDMA, trạm B dùng mã chip $c_B=[+1,+1,-1,-1]$ và bộ thu ghi nhận tín hiệu tổng hợp $s=[+2,0,-2,0]$. Tính $(s\cdot c_B)/4$ và cho biết trạng thái gửi của trạm B.
    - A. $0$, suy ra trạm B không gửi dữ liệu
    - B. $-1$, suy ra trạm B gửi bit $0$
    - C. $+1$, suy ra trạm B gửi bit $1$ ✅
    - D. $+2$, suy ra biên độ tăng gấp đôi
    - *Giải thích:* Đáp án đúng: Đúng: $4/4=+1$, nên trạm B gửi bit $1$.
- `[ĐẠI DIỆN]` (id:`eb1f94ee` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
  **Câu hỏi:** Pure ALOHA có thời gian dễ tổn thương và thông lượng cực đại nào ($T_{fr}$ là thời gian truyền một khung)?
  - A. $2T_{fr}$ và $S_{max}=50\%$ tại tải $G=1$
  - B. $2T_{fr}$ và $S_{max}\approx18{,}4\%$ tại tải $G=0{,}5$ ✅
  - C. $0{,}5T_{fr}$ và $S_{max}\approx13{,}5\%$ tại tải $G=0{,}5$
  - D. $T_{fr}$ và $S_{max}\approx36{,}8\%$ tại tải $G=1$
  - *Giải thích:* Đáp án đúng: Đúng: khung khác bắt đầu trong khoảng $T_{fr}$ trước hoặc sau đều gây va chạm nên thời gian dễ tổn thương là $2T_{fr}$; $S=Ge^{-2G}$ đạt cực đại $1/(2e)\approx18{,}4\%$ tại $G=0{,}5$.
  - `[MỞ RỘNG của eb1f94ee]` (id:`6be0a7f0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một mạng cảm biến đồng bộ các trạm theo khe thời gian có độ dài đúng bằng thời gian truyền một khung $T_{fr}$, và mỗi trạm chỉ được bắt đầu truyền ở đầu khe (Slotted ALOHA). Thời gian dễ tổn thương và thông lượng cực đại của giao thức này là bao nhiêu?
    - A. $2T_{fr}$ và $S_{max}\approx18{,}4\%$ tại tải $G=0{,}5$
    - B. $T_{fr}$ và $S_{max}\approx18{,}4\%$ tại tải $G=0{,}5$
    - C. $T_{fr}$ và $S_{max}\approx36{,}8\%$ tại tải $G=1$ ✅
    - D. $0{,}5T_{fr}$ và $S_{max}\approx50\%$ tại tải $G=1$
    - *Giải thích:* Đáp án đúng: Đúng: đồng bộ theo khe rút ngắn thời gian dễ tổn thương còn $T_{fr}$ và $S_{max}=1/e\approx36{,}8\%$.
- `[ĐẠI DIỆN]` (id:`f89c7c7f` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Nếu nâng cấp mạng ALOHA ($T_{fr} = 1\text{ ms}$) lên **Slotted ALOHA**, khoảng thời gian dễ bị va chạm ($T_v$) và thông lượng cực đại đạt được thay đổi như thế nào?
  - A. $T_v = 1\text{ ms}$ và thông lượng cực đại tăng gấp đôi lên $36{,}8\%$. ✅
  - B. $T_v = 2\text{ ms}$ và thông lượng cực đại giảm một nửa còn $9{,}2\%$.
  - C. $T_v = 0{,}5\text{ ms}$ và thông lượng cực đại đạt $100\%$.
  - D. $T_v = 4\text{ ms}$ và thông lượng cực đại giữ nguyên $18{,}4\%$.
  - *Giải thích:* Đáp án đúng: Đúng: đồng bộ phát vào đầu khe giúp $T_v$ giảm từ $2T_{fr}=2\text{ ms}$ xuống $T_{fr}=1\text{ ms}$; với $S=Ge^{-G}$, cực đại là $1/e\approx36{,}8\%$, gấp đôi Pure ALOHA.
  - `[MỞ RỘNG của f89c7c7f]` (id:`3ceedf63` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Khung dữ liệu dài $4000\text{ bit}$ được truyền trên kênh $2\text{ Mbps}$. Khi chuyển từ Pure ALOHA sang Slotted ALOHA, $T_v$ và $S_{max}$ thay đổi như thế nào?
    - A. $T_v$ từ $2\text{ ms}$ xuống $1\text{ ms}$; $S_{max}$ từ $18{,}4\%$ lên $36{,}8\%$
    - B. $T_v$ giữ nguyên $4\text{ ms}$; $S_{max}$ giữ nguyên $18{,}4\%$
    - C. $T_v$ từ $4\text{ ms}$ xuống $2\text{ ms}$; $S_{max}$ từ $18{,}4\%$ lên $36{,}8\%$ ✅
    - D. $T_v$ từ $8\text{ ms}$ xuống $4\text{ ms}$; $S_{max}$ từ $36{,}8\%$ lên $73{,}6\%$
    - *Giải thích:* Đáp án đúng: Đúng: $T_v$ giảm từ $2T_{fr}$ xuống $T_{fr}$, còn $S_{max}$ tăng gấp đôi.
  - `[MỞ RỘNG của f89c7c7f]` (id:`bc5af1f9` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một mạng Pure ALOHA có thời gian truyền một khung là $T_{fr}=2{,}5\text{ ms}$. Nếu chuyển sang Slotted ALOHA, khoảng thời gian dễ bị va chạm $T_v$ và thông lượng cực đại $S_{max}$ là bao nhiêu?
    - A. $T_v=5{,}0\text{ ms}$ và $S_{max}=18{,}4\%$
    - B. $T_v=2{,}5\text{ ms}$ và $S_{max}=36{,}8\%$ ✅
    - C. $T_v=1{,}25\text{ ms}$ và $S_{max}=73{,}6\%$
    - D. $T_v=10{,}0\text{ ms}$ và $S_{max}=9{,}2\%$
    - *Giải thích:* Đáp án đúng: Đúng: $T_v$ giảm còn một thời gian khung và thông lượng cực đại tăng gấp đôi.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của ff84a2c5]` (id:`a775ad0e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p9`])
    **Câu hỏi:** Trong mạng ALOHA thuần, mỗi khung có độ dài 2000 bit và kênh truyền đạt 1 Mbps. Hệ thống tạo ra trung bình 125 khung/giây. Thông lượng S = G·e^(−2G) gần nhất với giá trị nào?
    - A. Khoảng 19,5%.
    - B. Khoảng 25,0%.
    - C. Khoảng 7,6%.
    - D. Khoảng 15,2%. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì G = 0,25 nên S = 0,25·e^(−0,5) ≈ 0,152, tương đương khoảng 15,2%.
  - `[MỞ RỘNG của ff84a2c5]` (id:`bc080464` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p9`])
    **Câu hỏi:** Một hệ ALOHA thuần dùng khung dài 1500 bit trên kênh 3 Mbps. Nếu toàn hệ phát sinh trung bình 2000 khung/giây thì thông lượng chuẩn hóa S = G·e^(−2G) xấp xỉ bao nhiêu?
    - A. Khoảng 36,8%.
    - B. Khoảng 13,5%. ✅
    - C. Khoảng 18,4%.
    - D. Khoảng 6,8%.
    - *Giải thích:* Đáp án đúng: Đúng vì G = 1 nên S = e^(−2) ≈ 0,135, tương đương khoảng 13,5%.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t06__p1` (9 đại diện + 9 mở rộng)

3 nhóm giao thức đa truy cập và phạm vi ứng dụng: (1) Truy cập ngẫu nhiên (Random Access: ALOHA, CSMA, CSMA/CD, CSMA/CA — dùng phổ biến trong mạng LAN), (2) Truy cập có điều khiển (Controlled Access: Reservation, Polling với khung Select/Poll, Token Passing — từng dùng trong mạng vòng trước đây), (3) Phân kênh (Channelization: FDMA theo tần số, TDMA theo thời gian, CDMA theo mã trực giao — dùng trong thông tin di động).

- `[ĐẠI DIỆN]` (id:`0a775757` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Ba nhóm giao thức đa truy nhập chính là những nhóm nào?
  - A. Truy cập ngẫu nhiên, truy cập có điều khiển và kênh hóa. ✅
  - B. Định tuyến tĩnh, định tuyến động và định tuyến mặc định.
  - C. Đóng khung, nhồi bit và kiểm tra chẵn lẻ.
  - D. Đơn hướng, quảng bá và đa hướng.
  - *Giải thích:* Đáp án đúng: Đúng: các giao thức được chia thành truy cập ngẫu nhiên, truy cập có điều khiển và phân kênh (kênh hóa) theo cách phân quyền sử dụng kênh.
  - `[MỞ RỘNG của 0a775757]` (id:`0a8d3ddd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Giao thức **CSMA/CA** (dùng trong Wi-Fi) và **Polling** lần lượt thuộc hai nhóm giao thức đa truy nhập nào?
    - A. CSMA/CA thuộc truy cập ngẫu nhiên; Polling thuộc truy cập có điều khiển. ✅
    - B. CSMA/CA thuộc kênh hóa; Polling thuộc truy cập ngẫu nhiên.
    - C. Cả CSMA/CA và Polling đều thuộc nhóm kênh hóa tài nguyên tĩnh.
    - D. CSMA/CA thuộc truy cập có điều khiển; Polling thuộc truy cập ngẫu nhiên.
    - *Giải thích:* Đáp án đúng: Đúng: Phân loại chuẩn: Random access (ALOHA, CSMA/CD, CSMA/CA) và Controlled access (Polling, Reservation, Token Passing).
- `[ĐẠI DIỆN]` (id:`1f8542bb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** FDMA và TDMA khác nhau đặc trưng ở cách chia tài nguyên nào?
  - A. FDMA chia dải tần con; TDMA chia khe thời gian trên cùng băng thông. ✅
  - B. FDMA cần đồng bộ tuyệt đối; TDMA không cần đồng bộ thời gian.
  - C. FDMA chỉ dùng cáp quang; TDMA chỉ dùng cáp đồng trục 10Base2.
  - D. TDMA dùng mã trực giao; FDMA dùng khe thời gian trên cùng băng thông.
  - *Giải thích:* Đáp án đúng: Đúng. FDMA phân kênh theo tần số, cấp cho mỗi trạm một dải tần con; TDMA phân kênh theo thời gian, cấp cho mỗi trạm một khe thời gian luân phiên trên cùng băng thông.
  - `[MỞ RỘNG của 1f8542bb]` (id:`0bfadf1b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nếu một kênh truyền TDMA có 8 khe thời gian bằng nhau nhưng chỉ có 2 trạm đang truyền dữ liệu, chuyện gì xảy ra với 6 khe thời gian còn lại?
    - A. 6 khe thời gian còn lại bị bỏ trống lãng phí nếu không tái phân bổ động. ✅
    - B. 2 trạm đang hoạt động tự động gộp ngay thành một kênh CDMA không cần đồng bộ.
    - C. Tất cả 6 khe trống được dùng để truyền lại tự động các gói HTTP bị lỗi.
    - D. Trạm chính phải chuyển toàn bộ mạng sang chế độ thăm dò Polling ngay lập tức.
    - *Giải thích:* Đáp án đúng: Đúng: Trong TDMA tĩnh, khe gán cho trạm rỗi không được trạm khác tận dụng.
- `[ĐẠI DIỆN]` (id:`4dd355a6` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong **CSMA/CA**, khi nhiều hơn một trạm cùng muốn phát và cùng chờ hết khoảng **IFS**, cơ chế nào giúp phân tán thời điểm phát để tránh va chạm đồng thời?
  - A. Tín hiệu gây nhiễu Jamming signal.
  - B. Cửa sổ tranh chấp (Contention Window). ✅
  - C. Kiểm tra chẵn lẻ Parity Check.
  - D. Phân mảnh gói tin IPv4.
  - *Giải thích:* Đáp án đúng: Đúng: Contention Window chia thành các khe thời gian chờ ngẫu nhiên khác nhau cho từng trạm để giảm khả năng cùng phát ngay sau IFS.
  - `[MỞ RỘNG của 4dd355a6]` (id:`e2bec5b1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một WLAN IEEE 802.11, sau khi kênh rỗi hết DIFS, trạm X chọn số backoff ngẫu nhiên là 2 khe thời gian và trạm Y chọn 6 khe thời gian, cả hai cùng đếm ngược khi kênh rỗi. Điều gì sẽ xảy ra?
    - A. Y phát trước vì số backoff lớn hơn cho Y quyền ưu tiên cao hơn X.
    - B. Cả hai cùng phát khi hết DIFS, số backoff chỉ dùng sau khi va chạm.
    - C. X phát trước khi bộ đếm về 0, Y đóng băng bộ đếm backoff còn lại. ✅
    - D. Cả hai hủy phát và chọn lại khoảng IFS dài hơn để tránh va chạm.
    - *Giải thích:* Đáp án đúng: Đúng, X đếm hết 2 khe trước Y nên phát trước, Y giữ lại số đếm còn lại.
- `[ĐẠI DIỆN]` (id:`7b98df71` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Ba kỹ thuật phân kênh theo tần số, thời gian và mã trực giao lần lượt là gì?
  - A. Polling (thăm dò), reservation (đặt chỗ), token passing (thẻ bài)
  - B. ALOHA (ngẫu nhiên), CSMA/CD (phát hiện xung đột), CSMA/CA (tránh xung đột)
  - C. FDMA (theo tần số), TDMA (theo thời gian), CDMA (theo mã trực giao) ✅
  - D. Stop-and-Wait (chờ ACK), Go-Back-N (quay lui), Selective Repeat (lặp chọn lọc)
  - *Giải thích:* Đáp án đúng: Đúng: FDMA chia băng tần, TDMA chia thời gian thành các khe, còn CDMA cho các trạm dùng mã trực giao để cùng chia sẻ kênh.
  - `[MỞ RỘNG của 7b98df71]` (id:`9bb8c3f7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một hệ thống thông tin di động cho phép tất cả người dùng phát **đồng thời** trên **cùng một dải tần** nhưng phân tách nhau nhờ các chuỗi mã trực giao (Walsh/PN code). Hệ thống này dùng kỹ thuật kênh hóa nào?
    - A. CDMA (Code Division Multiple Access). ✅
    - B. FDMA (Frequency Division Multiple Access).
    - C. TDMA (Time Division Multiple Access).
    - D. CSMA/CD (Carrier Sense Multiple Access with Collision Detection).
    - *Giải thích:* Đáp án đúng: Đúng: CDMA cho phép chia sẻ đồng thời cả thời gian lẫn tần số thông qua mã trực giao.
- `[ĐẠI DIỆN]` (id:`93c8fd91` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p7`])
  **Câu hỏi:** Giao thức truy cập có điều khiển nào truyền tuần tự một khung đặc biệt để cấp quyền phát?
  - A. Token passing (chuyển giao thẻ bài) ✅
  - B. Slotted ALOHA (phát theo khe thời gian)
  - C. CSMA/CD (nghe kênh và phát hiện xung đột)
  - D. FDMA/CDMA (phân kênh theo tần số/mã)
  - *Giải thích:* Đáp án đúng: Đúng: token là khung đặc biệt được chuyển tuần tự giữa các trạm; trạm đang giữ token mới có quyền phát dữ liệu.
  - `[MỞ RỘNG của 93c8fd91]` (id:`44462c10` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p7`])
    **Câu hỏi:** Trong cơ chế truyền thẻ bài (Token Passing) của nhóm truy cập có điều khiển, điều gì là **nhược điểm vận hành** nổi bật khi một trạm đang giữ token bị sập nguồn đột ngột?
    - A. Thẻ bài bị mất khiến toàn mạng dừng truyền cho đến khi có cơ chế phát hiện và tạo lại token mới. ✅
    - B. Mọi trạm đều tự động chuyển sang dùng giao thức DNS để xin địa chỉ IP mới.
    - C. Các trạm phát đồng loạt gây xung đột giống hệt Pure ALOHA.
    - D. Dải tần của kênh truyền bị thu hẹp còn một nửa theo kiểu FDMA.
    - *Giải thích:* Đáp án đúng: Đúng: Mất token làm tê liệt quyền phát của cả vòng nếu không có trạm giám sát tái tạo.
- `[ĐẠI DIỆN]` (id:`a908a6a9` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong 3 cơ chế tránh xung đột của **CSMA/CA**, vai trò chính của khoảng **Không gian liên khung (IFS)** là gì?
  - A. Đề phòng trường hợp vừa nghe kênh rảnh nhưng thực chất một trạm ở xa đang phát và sóng chưa truyền tới nơi. ✅
  - B. Tạo ra số ngẫu nhiên để phân biệt các địa chỉ MAC nguồn.
  - C. Mã hóa dữ liệu Wi-Fi thay thế cho WPA2.
  - D. Thay thế hoàn toàn nhu cầu gửi khung xác nhận ACK từ trạm đích.
  - *Giải thích:* Đáp án đúng: Đúng: Đúng Câu 35 bộ 54 câu chuẩn Layer 2: chờ hết IFS đảm bảo không có tín hiệu từ trạm xa đang trên đường lan truyền tới.
  - `[MỞ RỘNG của a908a6a9]` (id:`25a78b46` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong mạng Wi-Fi dùng CSMA/CA, một trạm vừa nhận đúng khung dữ liệu và cần gửi ACK, trong khi trạm khác đang chờ gửi khung dữ liệu mới. Vì sao ACK thường giành được kênh trước?
    - A. Vì ACK phải chờ DIFS dài hơn SIFS nên được ưu tiên truy cập kênh.
    - B. Vì ACK không cần cảm nhận kênh nên luôn phát ngay khi nhận dữ liệu.
    - C. Vì ACK chỉ chờ SIFS ngắn hơn DIFS nên được ưu tiên truy cập kênh. ✅
    - D. Vì ACK dùng địa chỉ MAC đặc biệt nên các trạm khác buộc phải nhường kênh.
    - *Giải thích:* Đáp án đúng: Đúng: SIFS ngắn hơn DIFS nên ACK có ưu tiên cao hơn.
- `[ĐẠI DIỆN]` (id:`c5f40708` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Đặc điểm cốt lõi của phương pháp truy cập ngẫu nhiên là gì?
  - A. Một trạm trung tâm luôn cấp quyền phát lần lượt cho từng trạm trong mạng cục bộ.
  - B. Không trạm nào có ưu tiên cố định; các trạm cạnh tranh quyền dùng kênh. ✅
  - C. Mỗi trạm được cấp một dải tần riêng cố định và không bao giờ phải cạnh tranh kênh.
  - D. Chỉ trạm có địa chỉ MAC nhỏ nhất trong mạng mới được quyền gửi dữ liệu lên kênh.
  - *Giải thích:* Đáp án đúng: Đúng: các trạm tự quyết định thời điểm gửi và cạnh tranh kênh, vì vậy xung đột có thể xảy ra và phải được xử lý.
  - `[MỞ RỘNG của c5f40708]` (id:`388204b5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Hệ quả tất yếu nào thường xuất hiện trong nhóm giao thức truy cập ngẫu nhiên khi tải mạng (số trạm đồng thời có dữ liệu gửi) tăng lên rất cao?
    - A. Xác suất va chạm (collision) tăng mạnh làm thông lượng hữu ích sụt giảm. ✅
    - B. Mỗi trạm được cấp thêm khe thời gian riêng cố định nên không bao giờ xung đột.
    - C. Hiệu suất kênh truyền luôn tiệm cận 100% bất kể số lượng trạm tham gia.
    - D. Trạm trung tâm tự động phát thẻ bài token cho toàn bộ mạng LAN.
    - *Giải thích:* Đáp án đúng: Đúng: Tải cao làm tăng va chạm và thời gian lùi ngẫu nhiên (backoff), kéo tụt thông lượng.
- `[ĐẠI DIỆN]` (id:`e1021700` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Ba nhóm giao thức đa truy cập kênh truyền thường được ứng dụng tương ứng cho những loại mạng nào sau đây?
  - A. Ngẫu nhiên cho thông tin di động; Có điều khiển cho LAN; Kênh hóa cho mạng vòng cũ.
  - B. Ngẫu nhiên cho mạng LAN; Có điều khiển cho mạng vòng cũ (ít dùng); Kênh hóa (FDMA/TDMA/CDMA) cho thông tin di động. ✅
  - C. Kênh hóa cho mạng Ethernet có dây; Ngẫu nhiên cho mạng điện thoại cố định; Có điều khiển cho Wi-Fi.
  - D. Cả 3 nhóm đều chỉ dùng trong mạng cá nhân PAN.
  - *Giải thích:* Đáp án đúng: Đúng: Khớp chính xác Câu 30 trong 54 câu chuẩn Layer 2: Random Access → LAN; Controlled Access → mạng vòng cũ; Channelization → thông tin di động.
  - `[MỞ RỘNG của e1021700]` (id:`a035d05c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Vì sao mạng thông tin di động tế bào (2G GSM, 3G UMTS) thường ưu tiên nhóm giao thức **kênh hóa** (FDMA/TDMA/CDMA) thay vì CSMA/CD?
    - A. Kênh hóa chia tài nguyên ổn định cho lưu lượng thoại liên tục và tránh va chạm trên diện rộng có trễ lớn. ✅
    - B. Mạng di động chỉ có đúng 2 thiết bị kết nối điểm-điểm nên không cần băng thông.
    - C. CSMA/CD bắt buộc dùng cáp quang đơn mode mới phát hiện được tín hiệu vô tuyến.
    - D. Kênh hóa tự động loại bỏ hoàn toàn nhu cầu mã hóa và sửa lỗi ở tầng liên kết.
    - *Giải thích:* Đáp án đúng: Đúng: Kênh hóa bảo đảm chất lượng dịch vụ (QoS) ổn định cho thoại và hoạt động tốt trên vùng phủ sóng rộng.
- `[ĐẠI DIỆN]` (id:`ff84a2c5` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Mạng **Pure ALOHA** có tốc độ kênh 1 Mbps, mỗi khung dài 1000 bit. Nếu toàn hệ thống sinh ra 2000 khung/giây thì tải $G$ và thông lượng chuẩn hóa $S = G e^{-2G}$ xấp xỉ bằng bao nhiêu?
  - A. $G = 2$, $S \approx 3{,}7\%$. ✅
  - B. $G = 2$, $S \approx 27{,}1\%$.
  - C. $G = 0{,}5$, $S \approx 18{,}4\%$.
  - D. $G = 1$, $S \approx 13{,}5\%$.
  - *Giải thích:* Đáp án đúng: Đúng: $T_{fr} = 1000 / 10^6 = 1\text{ ms}$; $G = 2000 \times 0{,}001 = 2$; Pure ALOHA: $S = 2 \cdot e^{-4} \approx 0{,}0366 \approx 3{,}7\%$.
  - `[MỞ RỘNG của ff84a2c5]` (id:`e1999f23` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một kênh Pure ALOHA có tốc độ 20 Mbps và độ dài khung cố định 4000 bit. Hệ thống phát sinh trung bình 7500 khung/giây. Tải $G$ và thông lượng chuẩn hóa $S = G e^{-2G}$ xấp xỉ bằng bao nhiêu?
    - A. $G = 1{,}5$, $S \approx 33{,}5\%$.
    - B. $G = 1{,}5$, $S \approx 7{,}5\%$. ✅
    - C. $G = 0{,}75$, $S \approx 16{,}7\%$.
    - D. $G = 3{,}0$, $S \approx 0{,}7\%$.
    - *Giải thích:* Đáp án đúng: Đúng vì $G = 1{,}5$ và $S = 1{,}5e^{-3} \approx 7{,}5\%$.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t06__t1` (2 đại diện + 4 mở rộng)

Nhân nhầm $G$ hai lần khi tính số khung thành công/giây của ALOHA: $S$ là số khung thành công trong 1 $T_{fr}$, nên số khung/giây là $S / T_{fr}$ (với $T_{fr} = L/R$).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:a78afd56` — Slotted ALOHA: khung $200\text{ bit}$, kênh $200\text{ kbps}$ ($T_{fr}=1\text{ ms}$), hệ thống sinh $1000\text{ khung/g…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a78afd56]` `id:37655c6a` — Trong một mạng Slotted ALOHA, mỗi khung có độ dài $1000\text{ bit}$ và kênh truyền có tốc độ $1\text{ Mbps}$. Các trạm…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a78afd56]` `id:7f10540c` — Một hệ thống Slotted ALOHA truyền các khung dài $500\text{ bit}$ trên kênh $250\text{ kbps}$. Tổng lưu lượng phát sinh…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c0223fdf` — Pure ALOHA: khung $200\text{ bit}$, kênh $200\text{ kbps}$, hệ thống sinh trung bình $500\text{ khung/giây}$. Tải $G$ v…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c0223fdf]` `id:0e188676` — Một mạng cảm biến dùng Pure ALOHA trên kênh dùng chung $250\text{ kbps}$. Mỗi khung dài $500\text{ bit}$ và các nút tạo…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c0223fdf]` `id:2afff232` — Các trạm trong một hệ thống Pure ALOHA phát khung $1200\text{ bit}$ qua kênh $600\text{ kbps}$, với tốc độ sinh khung t…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t06__p2` (5 đại diện + 8 mở rộng)

Pure ALOHA phát bất cứ lúc nào (vùng dễ tổn thương $2T_{fr}$, thông lượng cực đại $18{,}4\%$ tại $G=0{,}5$). Slotted ALOHA chỉ phát đầu khe thời gian (vùng dễ tổn thương $T_{fr}$, thông lượng cực đại $36{,}8\%$ tại $G=1$).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:396f88ef` — Một mạng **Pure ALOHA** truyền các khung dài `200 bit` trên kênh chia sẻ có băng thông `200 kbps`. Thời gian truyền 1 k…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 396f88ef]` `id:1668a85d` — Xét kênh chia sẻ vận hành theo Pure ALOHA với tốc độ truyền $100\text{ kbps}$, trong đó các trạm gửi khung cố định $800…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 396f88ef]` `id:2370d697` — Trong một hệ thống Pure ALOHA, mỗi khung có kích thước $1500\text{ bit}$ và kênh dùng chung đạt tốc độ $500\text{ kbps}…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:d4267704` — Cũng với mạng **Pure ALOHA** ($T_{fr} = 1\text{ ms}$) nhưng hệ thống sinh ra trung bình `500 khung/giây` (tức $G = 0{,}…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d4267704]` `id:583cfb2e` — Một mạng Pure ALOHA có thời gian truyền một khung $T_{fr} = 2\text{ ms}$ và hệ thống sinh trung bình 125 khung/giây. Bi…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:da751789` — Khung dài 1000 bit được gửi trên kênh 1 Mbps. Thời gian dễ bị xung đột của ALOHA thuần và ALOHA chia khe lần lượt là ba…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của da751789]` `id:d83433c5` — Một trạm phát khung 2500 bit trên kênh dùng chung có tốc độ 5 Mbps. Khoảng thời gian dễ xảy ra xung đột đối với ALOHA t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của da751789]` `id:f9718835` — Trên một liên kết quảng bá 4 Mbps, mỗi khung có độ dài 12000 bit. Nếu dùng ALOHA thuần rồi chuyển sang ALOHA chia khe,…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:eb1f94ee` — Pure ALOHA có thời gian dễ tổn thương và thông lượng cực đại nào ($T_{fr}$ là thời gian truyền một khung)?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của eb1f94ee]` `id:6be0a7f0` — Một mạng cảm biến đồng bộ các trạm theo khe thời gian có độ dài đúng bằng thời gian truyền một khung $T_{fr}$, và mỗi t…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f89c7c7f` — Nếu nâng cấp mạng ALOHA ($T_{fr} = 1\text{ ms}$) lên **Slotted ALOHA**, khoảng thời gian dễ bị va chạm ($T_v$) và thông…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f89c7c7f]` `id:3ceedf63` — Khung dữ liệu dài $4000\text{ bit}$ được truyền trên kênh $2\text{ Mbps}$. Khi chuyển từ Pure ALOHA sang Slotted ALOHA,…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f89c7c7f]` `id:bc5af1f9` — Một mạng Pure ALOHA có thời gian truyền một khung là $T_{fr}=2{,}5\text{ ms}$. Nếu chuyển sang Slotted ALOHA, khoảng th…

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t06__t2` (1 đại diện + 1 mở rộng)

Quên rằng trong CSMA/CA, khi kênh trở nên bận giữa chừng thì bộ đếm Backoff được **đóng băng (tạm dừng)** chứ không reset lại từ đầu.

- `[ĐẠI DIỆN]` (id:`f1d9951c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t2`])
  **Câu hỏi:** Trong CSMA/CA, bộ đếm backoff đang đếm ngược mà kênh trở nên bận thì trạm làm gì?
  - A. Tăng tốc đếm ngược gấp đôi trong suốt thời gian kênh bận.
  - B. Đóng băng bộ đếm, tiếp tục đếm phần còn lại khi kênh rảnh. ✅
  - C. Hủy khung và báo lỗi vĩnh viễn lên tầng phía trên.
  - D. Đặt lại bộ đếm về 0 và phát ngay khi kênh đang bận.
  - *Giải thích:* Đáp án đúng: Đúng: bộ đếm được đóng băng để bảo toàn phần thời gian chờ còn lại và duy trì công bằng; khi kênh rảnh trở lại, trạm tiếp tục đếm từ giá trị đó.
  - `[MỞ RỘNG của f1d9951c]` (id:`172ad301` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t2`])
    **Câu hỏi:** Trong mạng WLAN dùng CSMA/CA, trạm X chọn backoff bằng 9 khe thời gian và đã đếm xuống còn 4 thì một trạm khác bắt đầu truyền, làm kênh bận. Khi kênh rảnh trở lại đủ thời gian chờ yêu cầu, trạm X xử lý bộ đếm thế nào?
    - A. Tiếp tục đếm xuống từ 4 trong các khe rảnh tiếp theo. ✅
    - B. Chọn lại một giá trị ngẫu nhiên mới trong cửa sổ tranh chấp.
    - C. Đặt bộ đếm về 9 và đếm lại toàn bộ từ đầu như ban đầu.
    - D. Bỏ qua phần còn lại và truyền ngay khi kênh vừa rảnh.
    - *Giải thích:* Đáp án đúng: Đúng: giá trị còn lại 4 được giữ nguyên và tiếp tục giảm khi kênh rảnh.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t06__p3` (7 đại diện + 10 mở rộng)

CSMA vẫn xảy ra xung đột do độ trễ lan truyền $T_p > 0$. 3 chiến lược: 1-persistent (rảnh phát ngay, dễ va chạm), non-persistent (bận thì chờ ngẫu nhiên rồi nghe lại), p-persistent (áp dụng cho kênh chia khe: khi rảnh phát với xác suất $p$, chờ khe kế tiếp với xác suất $1-p$).

- `[ĐẠI DIỆN]` (id:`0b5edf9c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Vì sao CSMA giảm xung đột nhưng không loại bỏ hoàn toàn xung đột?
  - A. Vì độ trễ lan truyền khiến tín hiệu của một trạm chưa tới trạm khác khi trạm đó nghe kênh. ✅
  - B. Vì địa chỉ MAC quá ngắn nên không đủ để phân biệt các trạm trong cùng một mạng cục bộ.
  - C. Vì mọi khung Ethernet truyền trên kênh dùng chung đều là khung quảng bá tới toàn mạng.
  - D. Vì CSMA không kiểm tra trạng thái kênh truyền trước khi một trạm bắt đầu gửi dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: do độ trễ lan truyền $T_p > 0$, một trạm ở xa có thể nghe thấy kênh rảnh trong lúc tín hiệu của trạm vừa phát chưa lan tới nơi.
  - `[MỞ RỘNG của 0b5edf9c]` (id:`0bf3479d` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Hai trạm ở hai đầu một bus dài cùng dùng CSMA. Trạm A vừa bắt đầu truyền, trạm B nghe thấy kênh rỗi nên cũng truyền ngay sau đó và xảy ra xung đột. Nguyên nhân chính là gì?
    - A. Trạm B bỏ qua bước nghe kênh nên truyền ngay khi có dữ liệu cần gửi trên bus.
    - B. Trạm A và B dùng cùng địa chỉ MAC nên khung của hai trạm chồng lấn lẫn nhau.
    - C. Tín hiệu của A chưa lan tới B khi B nghe kênh, nên B tưởng kênh đang rỗi. ✅
    - D. Kênh bus chỉ cho phép truyền một chiều nên B không thể nghe thấy tín hiệu của A.
    - *Giải thích:* Đáp án đúng: Đúng, tín hiệu của A chưa kịp lan tới B nên B cảm nhận kênh đang rỗi.
  - `[MỞ RỘNG của 0b5edf9c]` (id:`5c161a84` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Vì sao CSMA có dây vẫn có xung đột dù hai trạm đều nghe kênh rảnh trước khi phát?
    - A. Cáp Ethernet chỉ truyền một chiều nên trạm thứ hai không nghe được trạm thứ nhất.
    - B. Khung không có checksum nên hai trạm không biết kênh đang bận hay đang rảnh.
    - C. Độ trễ lan truyền khiến tín hiệu của trạm này chưa tới trạm kia khi nó nghe kênh. ✅
    - D. Địa chỉ MAC trùng nhau khiến switch cho phép hai trạm phát cùng một thời điểm.
    - *Giải thích:* Đáp án đúng: Đúng vì tín hiệu cần thời gian $T_p$ để lan truyền, nên trong khoảng đó trạm kia vẫn thấy kênh rảnh và có thể bắt đầu phát, gây xung đột.
  - `[MỞ RỘNG của 0b5edf9c]` (id:`faa22eaa` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Hai máy ở hai đầu một đoạn cáp dài cùng nghe kênh trước khi phát, máy thứ hai bắt đầu phát ngay sau máy thứ nhất một khoảng rất ngắn. Vì sao hai khung của chúng vẫn có thể chồng lấn trên cáp?
    - A. Vì CSMA chỉ nghe địa chỉ MAC đích của khung, không nghe năng lượng tín hiệu trên kênh truyền.
    - B. Vì hai máy dùng chung một cổng logic nên thiết bị trung gian không thể tách hai khung dữ liệu.
    - C. Vì khung Ethernet không có trường kiểm tra lỗi nên mọi trạm luôn coi kênh truyền là đang rảnh.
    - D. Vì tín hiệu của máy thứ nhất chưa lan tới máy thứ hai nên máy này vẫn tưởng kênh còn rảnh. ✅
    - *Giải thích:* Đáp án đúng: Đúng: độ trễ lan truyền tạo khoảng thời gian mà trạm xa chưa biết kênh đã có tín hiệu.
- `[ĐẠI DIỆN]` (id:`2bd8c644` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Ba chiến lược CSMA 1-persistent, non-persistent và p-persistent khác nhau thế nào?
  - A. 1-persistent không nghe kênh; non-persistent nghe liên tục; p-persistent chỉ dùng cho kênh không chia khe thời gian.
  - B. 1-persistent gửi ngay khi kênh rảnh; non-persistent chờ ngẫu nhiên nếu bận; p-persistent gửi với xác suất $p$ trong khe rảnh. ✅
  - C. Cả ba đều gửi ngay khi kênh rảnh, chỉ khác nhau ở cách xử lý sau khi xung đột đã xảy ra.
  - D. 1-persistent chờ ngẫu nhiên nếu bận; non-persistent gửi ngay khi rảnh; p-persistent gửi với xác suất $p$ khi kênh đang bận.
  - *Giải thích:* Đáp án đúng: Đúng: 1-persistent phát ngay khi kênh rảnh, non-persistent chờ một khoảng ngẫu nhiên nếu kênh bận rồi nghe lại, còn p-persistent phát với xác suất $p$ ở mỗi khe rảnh.
  - `[MỞ RỘNG của 2bd8c644]` (id:`3e088f04` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Trong một mạng LAN dùng CSMA, ba trạm có khung chờ gửi xử lý như sau: trạm X nghe kênh liên tục và truyền ngay khi kênh vừa rảnh; trạm Y thấy kênh bận thì chờ một khoảng ngẫu nhiên rồi mới nghe lại; trạm Z trên kênh chia khe, ở mỗi khe rảnh truyền với xác suất $p$, nếu không truyền thì chờ khe rảnh tiếp theo. Cách phân loại đúng là gì?
    - A. X là non-persistent, Y là 1-persistent, Z là p-persistent.
    - B. X là p-persistent, Y là non-persistent, Z là 1-persistent.
    - C. X là 1-persistent, Y là non-persistent, Z là p-persistent. ✅
    - D. X là 1-persistent, Y là p-persistent, Z là non-persistent.
    - *Giải thích:* Đáp án đúng: Đúng: X gửi ngay khi rảnh, Y rút lui ngẫu nhiên khi bận, Z gửi theo xác suất $p$ trong khe rảnh.
- `[ĐẠI DIỆN]` (id:`51fe1003` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong CSMA/CD, CS (Carrier Sense) nghĩa là gì?
  - A. Nhiều trạm cùng dùng chung một môi trường truyền dẫn.
  - B. Phát hiện xung đột khi hai trạm phát đồng thời.
  - C. Gửi RTS/CTS để giữ chỗ kênh trước khi truyền dữ liệu.
  - D. Nghe kênh để biết đang bận hay rảnh trước khi phát. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Carrier Sense là việc trạm nghe kênh trước khi phát để xác định kênh đang bận hay rảnh.
  - `[MỞ RỘNG của 51fe1003]` (id:`eccb34a4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trạm Ethernet bán song công có khung chờ gửi nhưng phát hiện môi trường truyền đang có tín hiệu của trạm khác nên tạm hoãn phát. Hành vi này thể hiện thành phần nào của CSMA/CD?
    - A. Multiple Access: nhiều trạm cùng chia sẻ một miền xung đột chung.
    - B. Collision Detection: phát hiện va chạm trong lúc đang truyền khung.
    - C. Carrier Sense: lắng nghe kênh và chỉ bắt đầu phát khi kênh rảnh. ✅
    - D. Random Backoff: chờ một khoảng ngẫu nhiên sau khi xảy ra xung đột.
    - *Giải thích:* Đáp án đúng: Carrier Sense là lắng nghe môi trường truyền; nếu kênh bận, trạm chờ đến khi kênh rảnh mới phát.
- `[ĐẠI DIỆN]` (id:`8165409f` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Một trạm dùng CSMA kiên trì với xác suất p = 0,2. Khi thấy kênh rảnh, trạm hành động thế nào?
  - A. Gửi chắc chắn ngay và không chờ khe tiếp theo.
  - B. Gửi với xác suất 0,2; chờ khe tiếp theo với xác suất 0,8. ✅
  - C. Gửi với xác suất 0,8; chờ khe tiếp theo với xác suất 0,2.
  - D. Không gửi cho tới khi nhận được token.
  - *Giải thích:* Đáp án đúng: Đúng: p-persistent CSMA gửi với xác suất $p=0{,}2$ và trì hoãn sang khe tiếp theo với xác suất $1-p=0{,}8$.
  - `[MỞ RỘNG của 8165409f]` (id:`c842fb59` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trạm dùng CSMA p-kiên trì với p = 0,35. Khi cảm nhận kênh truyền đang rảnh tại một khe thời gian, trạm sẽ hành động như thế nào?
    - A. Gửi khung ngay với xác suất 0,65; hoãn sang khe tiếp theo với xác suất 0,35.
    - B. Gửi khung ngay chắc chắn, không xét xác suất và không chờ khe tiếp theo.
    - C. Gửi khung ngay với xác suất 0,35; hoãn sang khe tiếp theo với xác suất 0,65. ✅
    - D. Không gửi khung cho đến khi nhận được token cấp quyền truy cập kênh truyền.
    - *Giải thích:* Đáp án đúng: Đúng vì xác suất gửi bằng p và xác suất hoãn bằng 1 - p.
  - `[MỞ RỘNG của 8165409f]` (id:`db675b9d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trạm dùng CSMA p-kiên trì với p = 0,4 và kênh liên tục rảnh. Xác suất trạm hoãn ở hai khe đầu tiên rồi gửi khung ở khe thứ ba là bao nhiêu?
    - A. 0,064
    - B. 0,216
    - C. 0,784
    - D. 0,144 ✅
    - *Giải thích:* Đáp án đúng: Đúng vì hai lần hoãn có xác suất (0,6)^2, sau đó gửi với xác suất 0,4.
- `[ĐẠI DIỆN]` (id:`a8838db1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Nguyên tắc cơ bản của CSMA là gì?
  - A. Gửi ngay khi có dữ liệu rồi chỉ kiểm tra trạng thái kênh sau khi đã gửi xong khung.
  - B. Nghe kênh trước khi gửi; nếu kênh rảnh mới bắt đầu truyền. ✅
  - C. Chờ trạm trung tâm thăm dò và cấp quyền rồi mới được bắt đầu gửi dữ liệu.
  - D. Chia kênh truyền thành các khe thời gian cố định dành riêng cho từng trạm.
  - *Giải thích:* Đáp án đúng: Đúng: CSMA là Carrier Sense Multiple Access, tức trạm cảm nhận sóng mang để biết kênh bận hay rảnh trước khi quyết định phát.
  - `[MỞ RỘNG của a8838db1]` (id:`54c5cabd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trạm trong mạng quảng bá có khung cần gửi nhưng cảm nhận thấy kênh đang có tín hiệu của trạm khác. Theo nguyên tắc CSMA cơ bản, hành động nào phù hợp nhất?
    - A. Truyền ngay khung của mình chồng lên tín hiệu hiện tại để giành quyền sử dụng kênh truyền.
    - B. Chờ bộ điều phối trung tâm thăm dò đến lượt rồi mới bắt đầu truyền khung dữ liệu của mình.
    - C. Tạm hoãn việc truyền, tiếp tục cảm nhận kênh và chỉ bắt đầu gửi khi kênh trở nên rảnh. ✅
    - D. Chuyển sang khe thời gian cố định đã được cấp riêng cho trạm rồi truyền dữ liệu trong khe đó.
    - *Giải thích:* Đáp án đúng: Đúng vì CSMA yêu cầu nghe kênh trước; khi kênh bận thì hoãn truyền và chỉ gửi khi kênh rảnh.
- `[ĐẠI DIỆN]` (id:`b84fee58` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong ba phương thức nghe kênh của CSMA (1-persistent, non-persistent, p-persistent), chiến lược nào khi thấy kênh đang BẬN thì chờ một khoảng ngẫu nhiên rồi mới nghe lại để giảm va chạm?
  - A. Non-persistent CSMA. ✅
  - B. 1-persistent CSMA.
  - C. Pure ALOHA.
  - D. Stop-and-Wait ARQ.
  - *Giải thích:* Đáp án đúng: Đúng: Non-persistent không bám nghe liên tục khi kênh bận mà lùi lại một khoảng ngẫu nhiên rồi mới cảm nhận lại, giúp các trạm đang chờ không cùng phát một lúc khi kênh vừa rảnh.
  - `[MỞ RỘNG của b84fee58]` (id:`be9aefa2` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trạm CSMA hoạt động theo khe thời gian: khi nghe thấy kênh rảnh ở đầu khe, nó truyền với xác suất p, còn với xác suất 1-p thì hoãn sang khe kế tiếp rồi nghe lại. Đây là chiến lược nào?
    - A. 1-persistent CSMA, truyền ngay khi kênh vừa rảnh.
    - B. Non-persistent CSMA, chờ ngẫu nhiên khi kênh đang bận.
    - C. p-persistent CSMA, truyền theo xác suất p khi kênh rảnh. ✅
    - D. Pure ALOHA, truyền ngay mà không nghe kênh trước.
    - *Giải thích:* Đáp án đúng: Đúng: truyền với xác suất p và hoãn với xác suất 1-p là đặc trưng của p-persistent.
- `[ĐẠI DIỆN]` (id:`cdc1d5ef` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Phương pháp CSMA nào kiểm tra kênh liên tục và gửi ngay khi kênh vừa rảnh, nên dễ xung đột khi nhiều trạm cùng chờ?
  - A. Kiên trì với xác suất bằng 1 (1-persistent). ✅
  - B. Không kiên trì (non-persistent), chờ ngẫu nhiên khi kênh bận.
  - C. Kiên trì với xác suất p, trong đó p nhỏ hơn 1.
  - D. Thăm dò vòng tròn (polling) do trạm chính điều khiển.
  - *Giải thích:* Đáp án đúng: Đúng: 1-persistent nghe kênh liên tục và phát ngay với xác suất $1$ khi kênh rảnh, nên nhiều trạm đang chờ có thể phát đồng thời.
  - `[MỞ RỘNG của cdc1d5ef]` (id:`0ba7db6c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong một LAN dùng CSMA, trạm X cảm nhận kênh đang bận nên không nghe liên tục nữa mà chờ một khoảng thời gian ngẫu nhiên rồi mới cảm nhận lại; cách này giảm khả năng nhiều trạm cùng lao vào gửi khi kênh vừa rảnh nhưng có thể làm kênh bị bỏ trống một lúc. X đang dùng chiến lược nào?
    - A. Kiên trì xác suất 1: nghe liên tục và gửi ngay khi kênh vừa rảnh.
    - B. Kiên trì xác suất p: khi kênh rảnh, gửi với xác suất p nhỏ hơn 1.
    - C. Không kiên trì: kênh bận thì chờ ngẫu nhiên rồi mới cảm nhận lại. ✅
    - D. Thăm dò vòng tròn: chờ trạm chính hỏi lượt rồi mới được phép gửi.
    - *Giải thích:* Đáp án đúng: Đúng: chờ ngẫu nhiên rồi cảm nhận lại là đặc trưng của non-persistent CSMA.

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t06__t3` (1 đại diện + 1 mở rộng)

Đừng nhầm ACK trong 802.11 là cơ chế trạm phát tự phát hiện xung đột: ACK do trạm đích gửi để xác nhận, còn việc không nhận được ACK chỉ cho phép suy ra truyền thất bại.

- `[ĐẠI DIỆN]` (id:`18a6b345` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
  **Câu hỏi:** Trong cơ chế **CSMA/CA** của Wi-Fi 802.11, nhận định nào sau đây **CHÍNH XÁC** về vai trò của khung **ACK** ở tầng Liên kết dữ liệu?
  - A. ACK là tín hiệu gây nhiễu do trạm phát tự gửi ra ngay khi phát hiện hai sóng vô tuyến đè lên nhau trên không gian.
  - B. Trạm phát không thể tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép trạm phát suy ra truyền thất bại để phát lại. ✅
  - C. ACK chỉ dùng để thông báo kích thước cửa sổ nhận `rwnd` của bộ đệm TCP cho trạm phát.
  - D. Trạm phát chỉ cần gửi ACK trước khi phát dữ liệu là đảm bảo 100% không bao giờ xảy ra va chạm.
  - *Giải thích:* Đáp án đúng: ACK là phản hồi xác nhận từ bên nhận (không phải cơ chế tự phát hiện xung đột); hết thời gian chờ không có ACK khiến bên gửi suy ra khung hỏng/va chạm và tăng CW để phát lại. | ACK là phản hồi xác nhận từ bên nhận (không phải cơ chế tự phát hiện xung đột); hết thời gian chờ không có ACK khiến bên gửi suy ra khung hỏng/va chạm và tăng CW để phát lại.
  - `[MỞ RỘNG của 18a6b345]` (id:`0fc98598` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
    **Câu hỏi:** Một laptop kiểm tra thấy kênh Wi-Fi rảnh rồi gửi khung dữ liệu tới AP, nhưng hết thời gian chờ vẫn không nhận được ACK ở tầng liên kết. Kết luận và xử lý nào sau đây là đúng nhất?
    - A. Khung chắc chắn đã tới AP, vì ACK liên kết chỉ thông báo cửa sổ nhận TCP, nên laptop cứ tiếp tục gửi khung kế tiếp mà không cần phát lại.
    - B. Laptop đã tự nghe rõ va chạm ngay trong lúc phát, nên nó phải phát tín hiệu gây nhiễu để các trạm khác cùng dừng và đồng bộ việc phát lại.
    - C. Chưa có xác nhận nhận thành công, nên laptop suy ra khung có thể đã lỗi hoặc va chạm, rồi chờ backoff ngẫu nhiên trước khi phát lại khung đó. ✅
    - D. Laptop chỉ cần tự gửi một ACK ngay trước khung dữ liệu lần sau, AP sẽ dành riêng kênh tuyệt đối và mọi va chạm về sau đều bị loại bỏ.
    - *Giải thích:* Đáp án đúng: Đúng: thiếu ACK đồng nghĩa chưa được xác nhận thành công, nên trạm phát coi như truyền thất bại và phát lại.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t06__p4` (8 đại diện + 10 mở rộng)

CSMA/CD (Ethernet có dây) nghe kênh khi đang phát: phát hiện xung đột → dừng phát, gửi tín hiệu Jamming báo toàn mạng, rồi chạy lùi nhị phân ngẫu nhiên ($R \in \{0..2^{\min(K,10)}-1\}$, tối đa 16 lần thử). Wi-Fi 802.11 phải dùng CSMA/CA (3 cơ chế tránh xung đột: **IFS** chờ xác nhận kênh thực sự rảnh phòng sóng từ xa chưa tới, **Contention Window** tạo thời gian chờ ngẫu nhiên tránh nhiều trạm phát đồng thời, và **ACK** xác nhận thành công vì tín hiệu không dây suy hao mạnh không tự phát hiện va chạm được) cùng tùy chọn RTS/CTS giảm xung đột nút ẩn.

- `[ĐẠI DIỆN]` (id:`00c72697` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Khi phát hiện xung đột trong CSMA/CD, trạm phát gửi tín hiệu nào để báo cho các trạm khác?
  - A. Tín hiệu ACK xác nhận đã nhận đúng.
  - B. Tín hiệu gây nhiễu Jamming signal. ✅
  - C. Gói ARP Reply đơn hướng.
  - D. Khung NAK của phương pháp thăm dò.
  - *Giải thích:* Đáp án đúng: Đúng: Jamming signal được gửi để bảo đảm mọi trạm đều nhận biết xung đột đã xảy ra và hủy khung bị hỏng.
  - `[MỞ RỘNG của 00c72697]` (id:`4e189980` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Trong Ethernet dùng CSMA/CD, sau khi hai trạm phát hiện xung đột và đã phát tín hiệu gây nhiễu, mỗi trạm phải làm gì trước khi thử gửi lại khung bị xung đột?
    - A. Gửi lại ngay khung đó mà không cần kiểm tra trạng thái kênh truyền
    - B. Chờ trạm nhận gửi ACK để xác nhận thời điểm được phép truyền lại
    - C. Chờ một khoảng thời gian ngẫu nhiên theo thuật toán quay lui nhị phân ✅
    - D. Chuyển sang chế độ thăm dò và chờ trạm điều khiển cấp quyền truyền
    - *Giải thích:* Đáp án đúng: Thời gian chờ ngẫu nhiên giúp giảm khả năng các trạm cùng truyền lại một lúc.
- `[ĐẠI DIỆN]` (id:`0987a7d6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Khi phát hiện xung đột trong CSMA/CD, trạm phát làm gì tiếp theo?
  - A. Ngừng phát, gửi jam signal, chờ backoff ngẫu nhiên rồi thử lại. ✅
  - B. Ngừng phát, gửi SYN bắt tay, chờ ACK rồi phát lại khung.
  - C. Tắt card mạng, xóa khung, và không thử truyền lại nữa.
  - D. Tiếp tục phát hết khung, gửi jam signal, rồi thử lại ngay.
  - *Giải thích:* Đáp án đúng: Đúng: trạm dừng phát, gửi jam signal để báo xung đột, rồi chờ một khoảng backoff ngẫu nhiên trước khi thử lại nhằm giảm khả năng xung đột tiếp.
  - `[MỞ RỘNG của 0987a7d6]` (id:`5aeda26a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Sau một xung đột trên đoạn Ethernet bán song công dùng hub, hai trạm cùng ngừng phát và gửi jam signal. Vì sao mỗi trạm phải chọn thời gian chờ backoff ngẫu nhiên thay vì cùng chờ một khoảng cố định?
    - A. Để tăng kích thước khung tối thiểu sao cho xung đột luôn được phát hiện kịp thời.
    - B. Để giảm khả năng hai trạm cùng phát lại đồng thời và gây xung đột lặp lại. ✅
    - C. Để cho phép switch học địa chỉ MAC nguồn trước khi chuyển tiếp khung bị lỗi.
    - D. Để chuyển khung sang chế độ song công hoàn toàn và loại bỏ nhu cầu nghe kênh.
    - *Giải thích:* Đáp án đúng: Đúng: các khoảng chờ khác nhau giúp tách thời điểm phát lại của hai trạm.
  - `[MỞ RỘNG của 0987a7d6]` (id:`80804319` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong LAN Ethernet dùng hub, trạm A và B cùng phát gây xung đột. Vì sao cả hai phải phát tiếp tín hiệu jam trong thời gian ngắn thay vì im lặng ngay khi phát hiện xung đột?
    - A. Để trạm nhận gửi ACK xác nhận khung đã hỏng và yêu cầu phát lại ngay lập tức.
    - B. Để giữ quyền chiếm kênh cho trạm phát hiện trước và buộc trạm còn lại chờ lâu hơn.
    - C. Để mọi trạm trên miền xung đột đều nhận biết xung đột, kể cả trạm chưa kịp phát hiện. ✅
    - D. Để đồng bộ lại xung nhịp đồng hồ của các trạm trước khi chúng chọn thời gian backoff.
    - *Giải thích:* Đáp án đúng: Đúng: jam bảo đảm xung đột được mọi trạm trong miền xung đột nhận biết.
- `[ĐẠI DIỆN]` (id:`19b72229` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `p5`])
  **Câu hỏi:** Vì sao CSMA/CA cần ACK từ trạm đích, còn CSMA/CD trên mạng có dây thường không cần ACK ở tầng liên kết?
  - A. Vì CSMA/CA không dùng địa chỉ MAC đích trong khung dữ liệu không dây.
  - B. Vì trạm không dây khó tự phát hiện xung đột do tín hiệu phản hồi suy hao; trạm có dây có thể phát hiện xung đột khi phát. ✅
  - C. Vì CSMA/CD trên mạng có dây không bao giờ xảy ra xung đột giữa các trạm.
  - D. Vì ACK chỉ dùng để phân giải địa chỉ IP của máy đích sang địa chỉ MAC.
  - *Giải thích:* Đáp án đúng: Đúng. Trạm phát không dây khó nghe được xung đột trong lúc phát vì tín hiệu của chính nó lấn át tín hiệu thu yếu, nên ACK của đích là bằng chứng khung đã đến; trạm có dây thì phát hiện xung đột ngay khi phát.
  - `[MỞ RỘNG của 19b72229]` (id:`75f1dd3f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `p5`])
    **Câu hỏi:** Một trạm Wi-Fi cảm nhận kênh đang rảnh rồi gửi khung tới điểm truy cập, nhưng khung bị hỏng tại phía nhận do nhiễu. Cơ chế nào giúp trạm gửi biết cần phát lại, và vì sao Ethernet bán song công thường không cần cơ chế tương tự ở tầng liên kết?
    - A. Điểm truy cập gửi CTS để xác nhận đã nhận đúng khung; nếu không có CTS, trạm phát lại, còn Ethernet dùng switch để tự khôi phục mọi khung bị xung đột.
    - B. Trạm Wi-Fi tự nghe tín hiệu phản xạ từ khung vừa phát để phát hiện lỗi; Ethernet không làm vậy vì mọi khung đều được ACK ở tầng liên kết.
    - C. Điểm truy cập gửi ACK sau khi nhận đúng khung; nếu hết thời gian chờ mà không có ACK, trạm phát lại, còn Ethernet bán song công phát hiện xung đột ngay khi đang phát. ✅
    - D. Trạm Wi-Fi dựa vào RTS/CTS để xác nhận mọi khung dữ liệu đã tới đích; Ethernet không cần ACK vì trên môi trường có dây không bao giờ xảy ra xung đột.
    - *Giải thích:* Đáp án đúng: Đúng: ACK xác nhận việc nhận khung trong Wi-Fi, còn CSMA/CD phát hiện xung đột trực tiếp khi phát.
- `[ĐẠI DIỆN]` (id:`33071a44` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Vì sao Wi-Fi (IEEE 802.11) dùng CSMA/CA thay vì CSMA/CD?
  - A. Wi-Fi không có địa chỉ MAC nên không thể nhận biết trạm nào đang phát trên kênh vô tuyến dùng chung.
  - B. CSMA/CD chạy dưới 1 Mbps, trong khi mạng Wi-Fi chạy nhanh hơn giới hạn đó.
  - C. Nút phát khó nghe va chạm do tín hiệu của chính nó át tín hiệu yếu và có nút ẩn, nên cần tránh va chạm. ✅
  - D. CSMA/CA cho phép phát đè lên nhau mà không cần nghe kênh, nên loại bỏ nhu cầu xác nhận.
  - *Giải thích:* Đáp án đúng: Đúng: tín hiệu phát của chính trạm mạnh hơn nhiều so với tín hiệu va chạm thu được, đồng thời trạm ẩn có thể không nghe thấy nhau. Vì vậy Wi-Fi ưu tiên tránh va chạm bằng CSMA/CA thay vì phát hiện va chạm như CSMA/CD.
  - `[MỞ RỘNG của 33071a44]` (id:`34dee179` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong kho, laptop A và C đều kết nối được tới điểm truy cập B ở giữa, nhưng A và C nằm ngoài tầm nghe của nhau. Nếu cả hai chỉ nghe kênh trước khi gửi khung tới B, vì sao va chạm vẫn có thể xảy ra tại B?
    - A. Vì B phát tín hiệu quá yếu nên A và C không nhận được bất kỳ khung dữ liệu nào từ điểm truy cập này.
    - B. Vì A nghe thấy kênh rảnh do không nghe được C, nên cùng gửi và hai khung chồng lên nhau tại B. ✅
    - C. Vì A và C dùng địa chỉ MAC giống nhau nên B không phân biệt được hai khung đến đồng thời từ chúng.
    - D. Vì kênh vô tuyến chỉ cho phép một trạm nhận dữ liệu, nên B buộc phải từ chối khung thứ hai gửi tới.
    - *Giải thích:* Đáp án đúng: Đúng: kênh rảnh tại nơi gửi không đảm bảo kênh rảnh tại nơi nhận khi có nút ẩn.
- `[ĐẠI DIỆN]` (id:`6e51caff` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Mạng LAN không dây (Wi-Fi / IEEE 802.11) sử dụng phương thức đa truy cập nào thay cho CSMA/CD của Ethernet có dây?
  - A. CSMA/CA (tránh xung đột). ✅
  - B. Token Ring.
  - C. TDMA cố định không nghe kênh.
  - D. ALOHA thuần túy không kiểm tra sóng mang.
  - *Giải thích:* Đáp án đúng: Đúng vì Wi-Fi khó phát hiện xung đột ngay khi đang phát và còn gặp trạm ẩn, nên dùng CSMA/CA với IFS, backoff và tùy chọn RTS/CTS để tránh xung đột.
  - `[MỞ RỘNG của 6e51caff]` (id:`5bbae6f1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một trạm 802.11 muốn gửi khung dữ liệu và cảm nhận kênh đang rảnh. Theo cơ chế CSMA/CA, trạm sẽ thực hiện trình tự nào trước khi truyền?
    - A. Truyền ngay lập tức, đồng thời lắng nghe kênh để phát hiện và dừng khi có xung đột xảy ra.
    - B. Chờ khoảng DIFS, thực hiện đếm ngược backoff ngẫu nhiên, rồi truyền và chờ ACK xác nhận. ✅
    - C. Chờ nhận token điều khiển từ trạm trước, sau đó truyền dữ liệu trong thời gian được cấp phép.
    - D. Truyền vào khe thời gian cố định đã được phân bổ trước, không cần cảm nhận trạng thái kênh.
    - *Giải thích:* Đáp án đúng: Đúng: DIFS, backoff ngẫu nhiên và ACK là các thành phần chính của CSMA/CA.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:9cea8962` — Trong thuật toán lùi nhị phân ngẫu nhiên (Binary Exponential Backoff), sau lần xung đột thứ $K = 3$ với thời gian khe $…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 9cea8962]` `id:6ea57c4e` — Sau 6 lần xung đột liên tiếp, một trạm thực hiện lùi nhị phân ngẫu nhiên với mỗi khe thời gian dài $T_{slot} = 0,25$ ms…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 9cea8962]` `id:a46bb43e` — Một trạm sau lần xung đột thứ $K = 4$ áp dụng thuật toán lùi nhị phân ngẫu nhiên với thời gian khe $T_{slot} = 5$ ms. T…
- `[ĐẠI DIỆN]` (id:`cb71edf8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** CSMA/CA có thể trao đổi hai khung điều khiển nào trước dữ liệu lớn để giảm nút ẩn?
  - A. SYN (mở kết nối TCP) và FIN (đóng kết nối TCP) trước dữ liệu
  - B. Poll (thăm dò trạm) và Select (chọn trạm) trước dữ liệu
  - C. ARP Request (hỏi MAC) và ARP Reply (trả MAC) trước dữ liệu
  - D. RTS (Request To Send) và CTS (Clear To Send) trước dữ liệu ✅
  - *Giải thích:* Đáp án đúng: Đúng: trạm gửi RTS xin phát, trạm đích trả CTS; các trạm nghe được CTS sẽ tạm hoãn gửi, qua đó giảm xung đột do nút ẩn.
  - `[MỞ RỘNG của cb71edf8]` (id:`31883649` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong WLAN, trạm X không nghe được RTS do trạm Y gửi tới điểm truy cập, nhưng nghe được CTS do điểm truy cập phát lại. Để tránh va chạm với khung dữ liệu sắp được Y truyền, X phải làm gì?
    - A. Truyền ngay dữ liệu của mình vì X không nghe thấy RTS từ Y
    - B. Phát một RTS khác tới điểm truy cập để giành quyền truyền trước Y
    - C. Tạm hoãn truy cập kênh theo thời gian đặt chỗ được báo trong CTS ✅
    - D. Gửi ACK thay cho điểm truy cập để xác nhận khung dữ liệu của Y
    - *Giải thích:* Đáp án đúng: Đúng, X phải chờ hết thời gian đặt chỗ ghi trong CTS.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:f1d9951c` — Trong CSMA/CA, bộ đếm backoff đang đếm ngược mà kênh trở nên bận thì trạm làm gì?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của f1d9951c]` `id:172ad301` — Trong mạng WLAN dùng CSMA/CA, trạm X chọn backoff bằng 9 khe thời gian và đã đếm xuống còn 4 thì một trạm khác bắt đầu…

### `[t4]` Bẫy thi thường gặp — `mmt_ch2_t06__t4` (2 đại diện + 2 mở rộng)

Select và Poll ngược chiều nhau: Select là trạm chính gửi xuống trạm phụ, Poll là mời trạm phụ gửi lên trạm chính; trạm phụ không có dữ liệu khi được Poll sẽ gửi NAK.

- `[ĐẠI DIỆN]` (id:`3a0c6836` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`, `t4`])
  **Câu hỏi:** Trong phương pháp thăm dò Polling, nếu thiết bị phụ được hỏi nhưng không có dữ liệu để gửi, nó phản hồi bằng khung nào?
  - A. Khung ACK.
  - B. Khung NAK. ✅
  - C. Khung ARP Request.
  - D. Tín hiệu Jamming.
  - *Giải thích:* Đáp án đúng: Đúng: trạm phụ gửi NAK để báo cho trạm chính biết hiện tại nó không có dữ liệu, để trạm chính chuyển sang hỏi trạm khác.
  - `[MỞ RỘNG của 3a0c6836]` (id:`946757e6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`, `t4`])
    **Câu hỏi:** Trong giao thức thăm dò Polling, khi trạm chính (Primary) gửi khung **SEL** (Select) để báo chuẩn bị gửi dữ liệu xuống một trạm phụ (Secondary), trạm phụ gửi lại khung nào nếu nó **sẵn sàng nhận** dữ liệu?
    - A. Khung ACK. ✅
    - B. Khung NAK.
    - C. Khung Jamming.
    - D. Khung RTS.
    - *Giải thích:* Đáp án đúng: Đúng: Trạm phụ trả ACK xác nhận đã sẵn sàng đón khung dữ liệu từ trạm chính.
- `[ĐẠI DIỆN]` (id:`4d9d0fd6` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`, `t4`])
  **Câu hỏi:** Trong phương thức truy cập có điều khiển dạng thăm dò (Polling), sự khác nhau giữa khung Select (SEL) và khung Poll do trạm chính gửi đi là gì?
  - A. Khung Select báo trạm chính sắp gửi dữ liệu tới trạm phụ; khung Poll mời trạm phụ gửi dữ liệu lên trạm chính. ✅
  - B. Khung Select mời trạm phụ gửi dữ liệu lên trạm chính; khung Poll báo trạm chính sắp gửi dữ liệu xuống trạm phụ.
  - C. Khung Select dùng để truyền thẻ bài vòng tròn giữa các trạm; khung Poll dùng để phát hiện xung đột trên cáp chung.
  - D. Khung Select dùng để cấp phát địa chỉ MAC động; khung Poll dùng để kiểm tra lỗi CRC cuối khung dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: Select chọn trạm phụ làm đích nhận dữ liệu từ trạm chính, còn Poll hỏi và mời trạm phụ gửi dữ liệu lên.
  - `[MỞ RỘNG của 4d9d0fd6]` (id:`27bfffc2` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`, `t4`])
    **Câu hỏi:** Trong mạng Polling gồm 1 trạm chính và nhiều trạm phụ, nếu trạm chính muốn **thu thập dữ liệu** do các trạm phụ đang chờ gửi lên, trạm chính sẽ phát khung điều khiển nào lần lượt tới từng trạm?
    - A. Khung Poll. ✅
    - B. Khung Select (SEL).
    - C. Khung Token Release.
    - D. Khung ARP Reply.
    - *Giải thích:* Đáp án đúng: Đúng: Poll cấp lượt tạm thời cho trạm phụ phát dữ liệu lên trạm chính.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t06__p5` (2 đại diện + 2 mở rộng)

**ACK và cửa sổ tranh chấp trong CSMA/CA:** Sau khi nhận đúng khung unicast, trạm đích chờ SIFS rồi gửi **ACK** xác nhận. Trạm phát không nhận được ACK sẽ suy ra khung có thể đã xung đột hoặc bị mất, mở rộng **cửa sổ tranh chấp** (contention window, CW) và phát lại. CW là khoảng giá trị để trạm chọn ngẫu nhiên bộ đếm backoff; CW thường tăng sau mỗi lần thất bại và trở về giá trị nhỏ nhất sau khi truyền thành công. Ngược lại, CSMA/CD có dây phát hiện xung đột ngay trong lúc phát nên Ethernet thường không cần ACK tầng liên kết cho từng khung.

- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:19b72229` — Vì sao CSMA/CA cần ACK từ trạm đích, còn CSMA/CD trên mạng có dây thường không cần ACK ở tầng liên kết?
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 19b72229]` `id:75f1dd3f` — Một trạm Wi-Fi cảm nhận kênh đang rảnh rồi gửi khung tới điểm truy cập, nhưng khung bị hỏng tại phía nhận do nhiễu. Cơ…
- `[ĐẠI DIỆN]` (id:`365b957b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p10`, `p5`])
  **Câu hỏi:** Ba cơ chế chính giúp CSMA/CA tránh và xử lý xung đột là gì?
  - A. IFS, cửa sổ tranh chấp và ACK. ✅
  - B. CRC, parity và checksum.
  - C. Polling, token passing và reservation.
  - D. FDMA, TDMA và CDMA.
  - *Giải thích:* Đáp án đúng: Đúng: IFS tạo khoảng chờ ưu tiên sau khi kênh rảnh, cửa sổ tranh chấp dùng để chọn thời gian backoff ngẫu nhiên, còn ACK xác nhận khung đã được nhận thành công. Nếu không nhận được ACK, trạm sẽ coi như truyền thất bại và thử lại.
  - `[MỞ RỘNG của 365b957b]` (id:`1f335ca9` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p10`, `p5`])
    **Câu hỏi:** Trong CSMA/CA, vì sao trạm gửi vẫn cần chờ ACK dù trước khi truyền đã cảm nhận kênh rảnh và thực hiện đếm lùi ngẫu nhiên?
    - A. Vì ACK phân bổ cố định các khe thời gian truyền cho từng trạm trong mạng không dây.
    - B. Vì ACK xác nhận khung đã tới đích; nếu không nhận được, trạm suy ra có thể đã xảy ra xung đột hoặc nhiễu và sẽ truyền lại. ✅
    - C. Vì ACK thay thế địa chỉ MAC của trạm đích để định tuyến khung qua các điểm truy cập.
    - D. Vì ACK mã hóa toàn bộ khung dữ liệu nhằm ngăn các trạm khác đọc nội dung truyền đi.
    - *Giải thích:* Đáp án đúng: Đúng: ACK là cơ chế xác nhận thành công và kích hoạt truyền lại khi khung không tới đích.

### `[t5]` Bẫy thi thường gặp — `mmt_ch2_t06__t5` (1 đại diện + 1 mở rộng)

IFS ngắn hơn nghĩa là ưu tiên truy cập cao hơn, không phải thấp hơn.

- `[ĐẠI DIỆN]` (id:`d14dc238` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p10`, `t5`])
  **Câu hỏi:** Khoảng chờ IFS trong CSMA/CA có vai trò gì ngoài xác nhận kênh rảnh?
  - A. Tăng kích thước khung Wi-Fi tối đa lên 64 KB cho mọi trạm.
  - B. Rút ngắn địa chỉ MAC từ 48 bit xuống 16 bit trên kênh vô tuyến.
  - C. Phân định ưu tiên: IFS ngắn hơn cho khung/trạm ưu tiên cao hơn. ✅
  - D. Mã hóa khóa WPA2 trước khi trạm phát khung dữ liệu đầu tiên.
  - *Giải thích:* Đáp án đúng: Đúng: Các loại IFS có độ dài khác nhau, nên khung cần ưu tiên cao chờ ngắn hơn và giành kênh sớm hơn.
  - `[MỞ RỘNG của d14dc238]` (id:`9c8da77e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p10`, `t5`])
    **Câu hỏi:** Trong WLAN 802.11, vì sao khung ACK được gửi sau SIFS, ngắn hơn DIFS mà trạm muốn phát dữ liệu mới phải chờ?
    - A. Vì ACK phải mang địa chỉ MAC rút gọn để trạm đích nhận diện nhanh hơn.
    - B. Vì ACK chỉ được phát khi AP cấp một khe TDMA cố định cho trạm nhận.
    - C. Vì khoảng chờ ngắn giúp ACK giành kênh trước các trạm đang tranh chấp. ✅
    - D. Vì SIFS làm tăng tốc độ vật lý của ACK lên mức cao nhất của chuẩn Wi-Fi.
    - *Giải thích:* Đáp án đúng: Đúng: IFS ngắn hơn đồng nghĩa mức ưu tiên truy cập kênh cao hơn.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t06__p6` (1 đại diện + 1 mở rộng)

**Reservation:** Ở đầu mỗi khoảng truyền có một khung đặt chỗ gồm các **minislot**, thường mỗi trạm một minislot. Trạm muốn gửi sẽ đánh dấu vào minislot của mình để đăng ký nhu cầu; sau giai đoạn đặt chỗ, các trạm đã đăng ký lần lượt truyền dữ liệu theo thứ tự đã thỏa thuận, tránh tranh chấp trong phần truyền dữ liệu.

- `[ĐẠI DIỆN]` (id:`21b35f33` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t7`])
  **Câu hỏi:** Cơ chế reservation trong truy cập có điều khiển hoạt động thế nào?
  - A. Trạm chủ POLL lần lượt từng trạm phụ để hỏi nhu cầu gửi.
  - B. Đầu mỗi khoảng có minislot cho từng trạm đánh dấu đặt chỗ. ✅
  - C. Trạm phát ngay khi có dữ liệu, xung đột thì chờ ngẫu nhiên.
  - D. Token quay vòng; trạm giữ token mới có quyền phát khung.
  - *Giải thích:* Đáp án đúng: Đúng. Đầu mỗi khoảng truyền có các minislot đặt chỗ, mỗi trạm đánh dấu vào minislot của mình nếu muốn gửi, rồi mới truyền dữ liệu trong phần khoảng còn lại.
  - `[MỞ RỘNG của 21b35f33]` (id:`610dea9b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t7`])
    **Câu hỏi:** Trong phương pháp đặt chỗ (Reservation) với $N$ trạm cùng chia sẻ kênh, mỗi khung đặt chỗ gồm $N$ khe nhỏ (minislot) đứng trước dữ liệu. Khi $N$ rất lớn nhưng chỉ có 1 trạm muốn gửi dữ liệu, nhược điểm gì xảy ra?
    - A. Chi phí dự phòng (overhead) của $N$ minislot đặt chỗ làm giảm hiệu suất kênh truyền. ✅
    - B. Trạm đó phải dùng thêm sóng mang tần số cao theo chuẩn FDMA mới gửi được.
    - C. Xung đột dữ liệu vẫn xảy ra liên tục ngay trong pha truyền dữ liệu chính.
    - D. Dữ liệu tự động bị chuyển thành khung ARP Broadcast gửi tới tất cả router.
    - *Giải thích:* Đáp án đúng: Đúng: Chi phí cố định cho $N$ khe đặt chỗ làm lãng phí băng thông khi ít trạm cần phát.

### `[t6]` Bẫy thi thường gặp — `mmt_ch2_t06__t6` (1 đại diện + 1 mở rộng)

Trong CDMA, bit 0 được biểu diễn bằng $-1$, không phải $0$; giá trị $0$ thường biểu thị trạm không phát.

- `[ĐẠI DIỆN]` (id:`8d232f1a` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t6`])
  **Câu hỏi:** Trong quy ước mã hóa tín hiệu của đa truy cập phân chia theo mã **CDMA**, ba trạng thái **gửi bit `1`**, **gửi bit `0`** và **không phát (im lặng)** của một trạm được biểu diễn lần lượt bằng các hệ số nào?
  - A. Gửi bit `1`: $+1$; gửi bit `0`: $-1$; không phát: $0$. ✅
  - B. Gửi bit `1`: $+1$; gửi bit `0`: $0$; không phát: $-1$.
  - C. Gửi bit `1`: $+2$; gửi bit `0`: $-2$; không phát: $+1$.
  - D. Gửi bit `1`: $0$; gửi bit `0`: $+1$; không phát: $-1$.
  - *Giải thích:* Đáp án đúng: Trong CDMA, bit 0 được mã hóa thành -1 (đảo dấu mã chip), còn hệ số 0 biểu thị trạng thái trạm im lặng không phát. | Trong CDMA, bit 0 được mã hóa thành -1 (đảo dấu mã chip), còn hệ số 0 biểu thị trạng thái trạm im lặng không phát.
  - `[MỞ RỘNG của 8d232f1a]` (id:`0fb0cb31` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Trong một khe truyền CDMA, trạm P không có dữ liệu để gửi, còn trạm Q gửi bit `0`. Khi cộng tín hiệu, mã chip của P và Q lần lượt được nhân với hệ số nào?
    - A. P nhân với $-1$, Q nhân với $0$.
    - B. P nhân với $0$, Q nhân với $-1$. ✅
    - C. P nhân với $0$, Q nhân với $+1$.
    - D. P nhân với $+1$, Q nhân với $-1$.
    - *Giải thích:* Đáp án đúng: Đúng: im lặng là $0$, bit `0` là $-1$.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch2_t06__p7` (2 đại diện + 2 mở rộng)

**Ưu và nhược điểm của Token Passing:** Quyền phát luân phiên giúp giới hạn và dự đoán được thời gian chờ tối đa khi thời gian giữ token bị giới hạn, đồng thời có thể hỗ trợ ưu tiên. Tuy nhiên, hệ thống phải duy trì vòng logic; token bị mất hoặc hỏng, xuất hiện nhiều token, hay trạm đang giữ token gặp sự cố đều có thể làm gián đoạn quyền phát và cần cơ chế giám sát, khôi phục.

- `[ĐẠI DIỆN]` (id:`6553068d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
  **Câu hỏi:** Nhược điểm chính của token passing so với Ethernet CSMA/CD là gì?
  - A. Không thể giới hạn thời gian chờ quyền phát hay ưu tiên cho một trạm nào cả.
  - B. Chỉ truyền được khung dưới 10 byte nên không phù hợp với dữ liệu thông thường.
  - C. Token mất/hỏng có thể làm gián đoạn quyền phát và việc duy trì vòng logic phức tạp. ✅
  - D. Va chạm xảy ra liên tục vì mọi trạm đều được phát bất cứ lúc nào chúng muốn.
  - *Giải thích:* Đáp án đúng: Đúng vì quyền phát phụ thuộc vào một token duy nhất, nên mất hoặc trùng token cần cơ chế giám sát và khôi phục vòng logic, làm hệ thống phức tạp hơn.
  - `[MỞ RỘNG của 6553068d]` (id:`3db0e662` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
    **Câu hỏi:** Trong mạng LAN dùng vòng logic token passing, một trạm đang giữ token bị tắt đột ngột trước khi chuyển quyền phát. Cơ chế quản trị của giao thức phải xử lý tình huống nào sau đây?
    - A. Tăng tốc độ truyền của mọi trạm còn lại để bù phần băng thông bị mất do trạm tắt.
    - B. Phát hiện token bị mất, tạo lại token mới và ngăn xuất hiện hai token cùng lúc. ✅
    - C. Cho phép mọi trạm phát đồng thời ngay lập tức mà không cần chờ quyền truy cập.
    - D. Chuyển toàn bộ địa chỉ MAC của các trạm sang dạng địa chỉ IP để duy trì vòng.
    - *Giải thích:* Đáp án đúng: Đúng: đây là chi phí quản trị vòng logic và xử lý token mất hoặc hỏng.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:93c8fd91` — Giao thức truy cập có điều khiển nào truyền tuần tự một khung đặc biệt để cấp quyền phát?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 93c8fd91]` `id:44462c10` — Trong cơ chế truyền thẻ bài (Token Passing) của nhóm truy cập có điều khiển, điều gì là **nhược điểm vận hành** nổi bật…

### `[t7]` Bẫy thi thường gặp — `mmt_ch2_t06__t7` (1 đại diện + 1 mở rộng)

Minislot trong Reservation chỉ dùng để đăng ký nhu cầu gửi, không dùng để truyền dữ liệu chính.

- ↪ *(Xem đầy đủ tại `p6`)* `[ĐẠI DIỆN]` `id:21b35f33` — Cơ chế reservation trong truy cập có điều khiển hoạt động thế nào?
  - ↪ *(Xem đầy đủ tại `p6`)* `[MỞ RỘNG của 21b35f33]` `id:610dea9b` — Trong phương pháp đặt chỗ (Reservation) với $N$ trạm cùng chia sẻ kênh, mỗi khung đặt chỗ gồm $N$ khe nhỏ (minislot) đứ…

### `[p8]` Nguyên lý cốt lõi — `mmt_ch2_t06__p8` (2 đại diện + 2 mở rộng)

**Polling, Select và NAK:** **Select** là trạm chính báo sắp gửi dữ liệu xuống một trạm phụ, còn **Poll** là trạm chính mời trạm phụ gửi dữ liệu lên. Nếu được Poll mà không có dữ liệu, trạm phụ phản hồi bằng khung **NAK** để trạm chính chuyển sang trạm kế tiếp.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:3a0c6836` — Trong phương pháp thăm dò Polling, nếu thiết bị phụ được hỏi nhưng không có dữ liệu để gửi, nó phản hồi bằng khung nào?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 3a0c6836]` `id:946757e6` — Trong giao thức thăm dò Polling, khi trạm chính (Primary) gửi khung **SEL** (Select) để báo chuẩn bị gửi dữ liệu xuống…
- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:4d9d0fd6` — Trong phương thức truy cập có điều khiển dạng thăm dò (Polling), sự khác nhau giữa khung Select (SEL) và khung Poll do…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 4d9d0fd6]` `id:27bfffc2` — Trong mạng Polling gồm 1 trạm chính và nhiều trạm phụ, nếu trạm chính muốn **thu thập dữ liệu** do các trạm phụ đang ch…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch2_t06__p9` (0 đại diện + 2 mở rộng)

**Tải chào trong ALOHA:** $G=\lambda T_{fr}$, trong đó $\lambda$ là số khung trung bình được đưa lên kênh mỗi giây, kể cả khung phát lại, còn $T_{fr}$ là thời gian truyền một khung. Vì vậy, $G$ không có thứ nguyên và biểu thị số khung trung bình được chào trong một thời gian khung.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ff84a2c5]` `id:a775ad0e` — Trong mạng ALOHA thuần, mỗi khung có độ dài 2000 bit và kênh truyền đạt 1 Mbps. Hệ thống tạo ra trung bình 125 khung/gi…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ff84a2c5]` `id:bc080464` — Một hệ ALOHA thuần dùng khung dài 1500 bit trên kênh 3 Mbps. Nếu toàn hệ phát sinh trung bình 2000 khung/giây thì thông…

### `[p10]` Nguyên lý cốt lõi — `mmt_ch2_t06__p10` (2 đại diện + 2 mở rộng)

**Các loại IFS trong 802.11:** **SIFS** ngắn nhất, dùng cho phản hồi tức thời như ACK/CTS; **PIFS** có độ dài trung gian, dùng cho truy cập ưu tiên/PCF; **DIFS** dài hơn, dùng cho dữ liệu DCF thông thường; **EIFS** được dùng sau khi nhận khung lỗi. IFS càng ngắn thì trạm càng sớm được xét truy cập kênh, nên mức ưu tiên càng cao.

- ↪ *(Xem đầy đủ tại `p5`)* `[ĐẠI DIỆN]` `id:365b957b` — Ba cơ chế chính giúp CSMA/CA tránh và xử lý xung đột là gì?
  - ↪ *(Xem đầy đủ tại `p5`)* `[MỞ RỘNG của 365b957b]` `id:1f335ca9` — Trong CSMA/CA, vì sao trạm gửi vẫn cần chờ ACK dù trước khi truyền đã cảm nhận kênh rảnh và thực hiện đếm lùi ngẫu nhiê…
- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:d14dc238` — Khoảng chờ IFS trong CSMA/CA có vai trò gì ngoài xác nhận kênh rảnh?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của d14dc238]` `id:9c8da77e` — Trong WLAN 802.11, vì sao khung ACK được gửi sau SIFS, ngắn hơn DIFS mà trạm muốn phát dữ liệu mới phải chờ?

### `[p11]` Nguyên lý cốt lõi — `mmt_ch2_t06__p11` (1 đại diện + 2 mở rộng)

**Giải mã CDMA:** Bit 1 được mã hóa thành $+1$, bit 0 thành $-1$, rồi nhân với mã chip trực giao của trạm. Bên nhận tính tích vô hướng giữa tín hiệu tổng hợp $\mathbf{s}$ và mã $\mathbf{c}_i$ của trạm cần tách, sau đó chia cho độ dài mã $N$: $\hat{b}_i=(\mathbf{s}\cdot\mathbf{c}_i)/N$. Kết quả $+1$ ứng với bit 1 và $-1$ ứng với bit 0; đóng góp của các trạm khác triệt tiêu nhờ tính trực giao của các mã.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:de3213f0` — CDMA: $c_2=[+1,-1,+1,-1]$, tín hiệu tổng hợp $[0,+2,0,+2]$. Giải mã trạm 2 bằng tích vô hướng chia 4 được bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của de3213f0]` `id:44845793` — Một trạm CDMA có mã $c=[+1,+1,-1,+1,-1,-1]$, còn tín hiệu tổng hợp thu được là $s=[+2,0,0,-2,0,0]$. Sau khi tính $(s\cd…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của de3213f0]` `id:89158f25` — Trong hệ CDMA, trạm B dùng mã chip $c_B=[+1,+1,-1,-1]$ và bộ thu ghi nhận tín hiệu tổng hợp $s=[+2,0,-2,0]$. Tính $(s\c…

### `[p12]` Nguyên lý cốt lõi — `mmt_ch2_t06__p12` (1 đại diện + 1 mở rộng)

**Thời gian dễ bị tổn thương (Vulnerable Time) của CSMA (MMT.pdf Hình 4.15, tr. 143):** Đúng bằng **thời gian lan truyền tối đa $T_p$** (khoảng thời gian từ lúc trạm A bắt đầu phát đến khi bit đầu tiên lan tới trạm xa nhất D — nếu D nghe kênh trước thời điểm đó sẽ tưởng kênh rảnh và phát gây va chạm).

- `[ĐẠI DIỆN]` (id:`c1eb2c93` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p12`])
  **Câu hỏi:** Theo `MMT.pdf` (Hình 4.15, tr. 143), **thời gian dễ bị tổn thương (Vulnerable Time)** của giao thức **CSMA** bằng bao nhiêu?
  - A. Bằng $2 \times T_{fr}$ (gấp đôi thời gian truyền một khung) giống Pure ALOHA.
  - B. Bằng đúng $T_{fr}$ (thời gian truyền một khung) giống Slotted ALOHA.
  - C. Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh. ✅
  - D. Bằng $0$ vì mọi trạm đều nghe kênh trước khi phát nên không bao giờ có va chạm.
  - *Giải thích:* Đáp án đúng: Khi trạm A bắt đầu phát, bit đầu cần $T_p$ để lan truyền tới trạm xa nhất D. Trong suốt khoảng $T_p$, nếu D nghe kênh sẽ thấy rảnh và phát, gây va chạm. | Khi trạm A bắt đầu phát, bit đầu cần $T_p$ để lan truyền tới trạm xa nhất D. Trong suốt khoảng $T_p$, nếu D nghe kênh sẽ thấy rảnh và phát, gây va chạm.
  - `[MỞ RỘNG của c1eb2c93]` (id:`485ce3ef` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p12`])
    **Câu hỏi:** Hai trạm A và B nằm ở hai đầu kênh truyền. A bắt đầu phát tại $t=0$. B kiểm tra kênh, thấy kênh rảnh nên cũng bắt đầu phát tại $t_B$ và gây va chạm. Với $T_p$ là thời gian lan truyền tối đa và $T_{fr}$ là thời gian truyền một khung, điều kiện nào đúng?
    - A. $0 < t_B < T_{fr}$, vì B chỉ cảm nhận kênh bận sau khi A truyền xong toàn bộ khung.
    - B. Mọi $t_B > 0$ đều gây va chạm, vì việc nghe kênh không ngăn được B phát cùng lúc với A.
    - C. $0 < t_B < T_p$, vì tín hiệu của A chưa kịp lan truyền tới B để B cảm nhận kênh bận. ✅
    - D. $0 < t_B < 2T_{fr}$, vì khung của B phải chồng lấn với khung của A trong hai lần truyền.
    - *Giải thích:* Đáp án đúng: Đúng: Trong khoảng $T_p$ đầu tiên, B chưa nhận được tín hiệu của A.

### `[p13]` Nguyên lý cốt lõi — `mmt_ch2_t06__p13` (3 đại diện + 2 mở rộng)

**Bộ định thời ảo NAV (Network Allocation Vector) trong CSMA/CA:** Các trạm nghe thấy khung RTS/CTS sẽ đọc trường Duration và đặt đồng hồ NAV để im lặng suốt thời gian truyền dữ liệu + ACK (cảm nhận sóng mang ảo). Phân biệt **Trạm ẩn (Hidden Terminal)** (2 trạm không nghe thấy nhau cùng phát tới AP gây va chạm) với **Trạm lộ (Exposed Terminal)** (trạm nghe thấy hàng xóm phát sang đích khác nên phải chờ dù thực tế không gây nhiễu tại đích của mình).

- `[ĐẠI DIỆN]` (id:`55b75d75` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p13`])
  **Câu hỏi:** Trong mạng không dây IEEE 802.11, sự khác biệt giữa **Trạm ẩn (Hidden Terminal)** và **Trạm lộ (Exposed Terminal)** là gì?
  - A. Trạm lộ: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm ẩn: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù không gây nhiễu.
  - B. Trạm ẩn là trạm tắt chức năng phát SSID; Trạm lộ là trạm bật công khai SSID cho mọi người dùng nhìn thấy.
  - C. Cả hai hiện tượng đều chỉ xảy ra trên mạng Ethernet có dây dùng cáp đồng trục và được khắc phục bằng Jamming signal.
  - D. Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù thực tế không gây nhiễu tại đích của mình. ✅
  - *Giải thích:* Đáp án đúng: Hidden Terminal gây va chạm (vì 2 trạm không nghe thấy nhau); Exposed Terminal gây lãng phí băng thông (vì trạm nghe thấy hàng xóm nên im lặng chờ dù đích ở ngoài vùng nhiễu). | Hidden Terminal gây va chạm (vì 2 trạm không nghe thấy nhau); Exposed Terminal gây lãng phí băng thông (vì trạm nghe thấy hàng xóm nên im lặng chờ dù đích ở ngoài vùng nhiễu).
  - `[MỞ RỘNG của 55b75d75]` (id:`a9e4130d` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p13`])
    **Câu hỏi:** Trong một văn phòng dùng IEEE 802.11, laptop P và R ở hai phòng khác nhau, không cảm nhận được tín hiệu của nhau nhưng cùng gửi dữ liệu tới một AP nên xảy ra va chạm tại AP. Ở khu vực khác, laptop S nghe thấy T đang gửi tới AP2 nên hoãn việc gửi tới AP3 gần mình, dù tín hiệu của S không tới được AP2 và T không gây nhiễu tại AP3. Hai hiện tượng trên lần lượt là gì?
    - A. Đầu là trạm lộ vì P và R bị che khuất lẫn nhau; sau là trạm ẩn vì S nghe thấy T nên tự hoãn dù kênh tới AP3 vẫn rảnh.
    - B. Đầu là trạm ẩn vì P và R không nghe nhau nhưng cùng tới AP; sau là trạm lộ vì S hoãn dù không gây nhiễu tại AP2. ✅
    - C. Cả hai đều là trạm ẩn vì nguyên nhân cốt lõi đều là sóng mang bị che khuất khiến các trạm không cảm nhận được nhau.
    - D. Cả hai đều là trạm lộ vì nguyên nhân cốt lõi đều là các trạm cảm nhận nhau quá tốt nên luôn phải chờ kênh rảnh.
    - *Giải thích:* Đáp án đúng: Đúng: trạm ẩn gây va chạm tại đích chung, trạm lộ gây mất cơ hội truyền dù không gây nhiễu.
- `[ĐẠI DIỆN]` (id:`66d56985` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p13`])
  **Câu hỏi:** Trạm A gửi RTS tới điểm truy cập AP, AP trả CTS. Trạm C không nghe được RTS của A nhưng nghe được CTS của AP. Trạm C phải làm gì?
  - A. Gửi ngay khung của mình vì nó không nghe thấy RTS nên kênh được coi là đang rảnh
  - B. Gửi một CTS của riêng mình để giành quyền truyền trước khi A bắt đầu gửi dữ liệu
  - C. Đặt bộ đếm NAV theo thời lượng trong CTS và im lặng cho tới khi bộ đếm về không ✅
  - D. Chuyển sang kênh tần số khác và tiếp tục truyền vì kênh hiện tại đã bị A chiếm
  - *Giải thích:* Đáp án đúng: Đúng: CTS chứa thời lượng dành kênh; mọi trạm nghe được CTS, kể cả trạm ẩn không nghe thấy RTS, đều đặt NAV (Network Allocation Vector) và hoãn truyền. Đây chính là cách RTS/CTS giảm va chạm do trạm ẩn.
- `[ĐẠI DIỆN]` (id:`fb1fdd08` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p13`])
  **Câu hỏi:** Trong Wi-Fi (CSMA/CA), bài toán 'trạm ẩn' (Hidden Terminal Problem) xảy ra khi nào và cặp gói điều khiển nào giúp giảm thiểu?
  - A. Hai máy không nghe thấy nhau nhưng cùng gửi tới AP; dùng RTS/CTS để đặt trước kênh truyền. ✅
  - B. Hai máy nằm cạnh nhau và cùng phát đồng thời; dùng Jam Signal để báo xung đột cho mọi máy.
  - C. AP bị mất nguồn khiến các máy không liên kết được; dùng ARP để tìm lại địa chỉ MAC của AP.
  - D. Mật khẩu Wi-Fi quá yếu khiến máy lạ truy nhập; dùng DHCP để cấp địa chỉ và xác thực người dùng.
  - *Giải thích:* Đáp án đúng: Đúng: hai trạm đều trong tầm phủ của AP nhưng ngoài tầm nghe của nhau nên không phát hiện được nhau qua cảm biến sóng mang; RTS/CTS giúp AP thông báo kênh sắp bận để các trạm xung quanh tạm hoãn gửi.
  - `[MỞ RỘNG của fb1fdd08]` (id:`f916e01b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p13`])
    **Câu hỏi:** Trong kho hàng, máy quét X và máy in Y ở hai phía của kệ kim loại nên không nghe thấy nhau, nhưng cả hai đều liên kết tới cùng một AP. X gửi RTS và AP đáp CTS, Y chỉ nghe được CTS. Y cần làm gì để tránh xung đột tại AP?
    - A. Y vẫn phát dữ liệu ngay vì không nghe thấy X, CTS chỉ có ý nghĩa đối với riêng trạm X.
    - B. Y gửi ngay một RTS khác để cạnh tranh kênh, vì AP chưa cấp quyền phát cho riêng trạm Y.
    - C. Y hoãn phát trong thời gian ghi trong CTS và đặt NAV, dù không nghe thấy trạm X phát. ✅
    - D. Y ngắt liên kết khỏi AP rồi quét lại kênh, vì CTS cho thấy AP đang bị trạm khác chiếm giữ.
    - *Giải thích:* Đáp án đúng: Đúng: CTS đặt trước kênh, các trạm nghe được phải hoãn phát theo NAV.

---

## 5.7. Ethernet và địa chỉ MAC

- **`topic_id`:** `mmt_ch2_t07` · **`topic` (tên chuẩn DB):** `Ethernet và địa chỉ MAC` · **Blocks:** 21

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t07__f1` (10 đại diện + 11 mở rộng)

**Mẹo nhận diện MAC trong 3 giây (nhìn ký tự Hex thứ 2 của byte đầu):**

- `4`**`A`**`:30:...` → `A` (10, chẵn) ⇒ **Unicast**
- `4`**`7`**`:20:...` → `7` (lẻ) ⇒ **Multicast**
- `FF:FF:FF:FF:FF:FF` ⇒ **Broadcast**

**Kích thước khung Ethernet:** Tối thiểu $64\text{ B}$ (Payload $46\text{ B}$), tối đa $1518\text{ B}$ (Payload $1500\text{ B}$, chưa tính tag VLAN 4 B) · **Padding:** $\max(0,\; 46 - L_{IP})\text{ byte}$.

**Một số chuẩn Ethernet vật lý:**

| Chuẩn | Môi trường truyền | Khoảng cách tối đa | Mã hóa đường truyền |
| --- | --- | --- | --- |
| `10BASE-T` | UTP Cat 3 trở lên | $100\text{ m}$ | Manchester |
| `10BASE-2` | Cáp đồng trục mỏng RG-58 | $185\text{ m}$ | Manchester |
| `100BASE-TX` | UTP Cat 5 | $100\text{ m}$ | 4B5B + MLT-3 |
| `100BASE-FX` | Sợi quang đa mode | $412\text{ m}$ half-duplex; $2\text{ km}$ full-duplex | 4B5B + NRZI |

**Backoff:** $K\in\{0,\dots,2^{\min(m,10)}-1\}$ khe thời gian sau lần xung đột thứ $m$.

- `[ĐẠI DIỆN]` (id:`000143c2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Địa chỉ quảng bá Broadcast trong Ethernet là địa chỉ nào?
  - A. 00:00:00:00:00:00.
  - B. FF:FF:FF:FF:FF:FF. ✅
  - C. 01:00:5E:00:00:01.
  - D. FE:80:00:00:00:01.
  - *Giải thích:* Đáp án đúng: Đúng: Broadcast Ethernet có cả 48 bit đều bằng 1, viết dạng hex là FF:FF:FF:FF:FF:FF, nên mọi máy trong miền quảng bá đều nhận khung.
  - `[MỞ RỘNG của 000143c2]` (id:`6efa3d7e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong bảng địa chỉ MAC sau đây, địa chỉ nào biểu diễn một địa chỉ Multicast IPv4 trên Ethernet (không phải Broadcast hay Unicast)?
    - A. `01:00:5E:00:00:01` ✅
    - B. `FF:FF:FF:FF:FF:FF`
    - C. `00:1A:2B:3C:4D:5E`
    - D. `02:00:00:00:00:01`
    - *Giải thích:* Đáp án đúng: Đúng: `01:00:5E:00:00:01` là địa chỉ MAC Multicast IPv4 chuẩn.
- `[ĐẠI DIỆN]` (id:`238c663c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`, `p14`])
  **Câu hỏi:** Một host Ethernet nhận 42 byte dữ liệu từ tầng trên. Cần thêm bao nhiêu byte đệm vào trường dữ liệu?
  - A. 2 byte.
  - B. 4 byte. ✅
  - C. 6 byte.
  - D. 8 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Payload Ethernet tối thiểu là $46$ byte, nên cần đệm $46-42=4$ byte.
  - `[MỞ RỘNG của 238c663c]` (id:`791bef54` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`, `p14`])
    **Câu hỏi:** Một host Ethernet nhận 31 byte dữ liệu từ tầng trên. Cần thêm bao nhiêu byte đệm vào trường dữ liệu để khung đạt kích thước tối thiểu?
    - A. 13 byte.
    - B. 15 byte. ✅
    - C. 17 byte.
    - D. 19 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 31 + 15 = 46 byte, vừa đạt kích thước tối thiểu của trường dữ liệu.
  - `[MỞ RỘNG của 238c663c]` (id:`e1ed59db` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`, `p14`])
    **Câu hỏi:** Một ứng dụng chuyển xuống tầng liên kết dữ liệu một gói tin dài 18 byte để đóng khung Ethernet. Trường dữ liệu của khung cần được đệm thêm bao nhiêu byte?
    - A. 24 byte.
    - B. 26 byte.
    - C. 28 byte. ✅
    - D. 30 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 18 + 28 = 46 byte, đúng kích thước tối thiểu của trường dữ liệu.
- `[ĐẠI DIỆN]` (id:`247aafd1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p1`])
  **Câu hỏi:** Trường dữ liệu (payload) của khung Ethernet chuẩn dài bao nhiêu?
  - A. Từ $46$ đến $1500\text{ byte}$ dữ liệu ✅
  - B. Cố định $53\text{ byte}$ dữ liệu
  - C. Từ $64$ đến $1518\text{ byte}$ dữ liệu
  - D. Từ $20$ đến $60\text{ byte}$ dữ liệu
  - *Giải thích:* Đáp án đúng: Đúng: Payload Ethernet II từ $46$ đến $1500$ byte; dưới $46$ byte phải đệm, trên $1500$ byte phải phân mảnh ở tầng trên.
  - `[MỞ RỘNG của 247aafd1]` (id:`20bcac0e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p1`, `p14`])
    **Câu hỏi:** Khi dữ liệu tầng mạng đóng gói vào khung Ethernet chuẩn IEEE 802.3 chỉ dài $20\text{ byte}$, kích thước phần đệm (Padding) cần thêm và tổng kích thước khung tối thiểu (tính từ MAC đích đến FCS) lần lượt là bao nhiêu?
    - A. Đệm $26\text{ byte}$; tổng khung tối thiểu $64\text{ byte}$. ✅
    - B. Đệm $44\text{ byte}$; tổng khung tối thiểu $64\text{ byte}$.
    - C. Đệm $26\text{ byte}$; tổng khung tối thiểu $46\text{ byte}$.
    - D. Không cần đệm; tổng khung tối thiểu $38\text{ byte}$.
    - *Giải thích:* Đáp án đúng: Đúng: $46 - 20 = 26\text{ byte}$ đệm; $14 + 46 + 4 = 64\text{ byte}$ tổng khung.
- `[ĐẠI DIỆN]` (id:`3e126266` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một khung Ethernet có địa chỉ MAC đích là 33:33:FF:12:34:56. Nhận xét nào đúng về cách các NIC trong cùng VLAN xử lý khung này?
  - A. Đây là địa chỉ unicast, chỉ NIC có địa chỉ MAC trùng hoàn toàn mới nhận và xử lý khung.
  - B. Đây là địa chỉ multicast, các NIC đã tham gia nhóm tương ứng sẽ nhận khung để xử lý. ✅
  - C. Đây là địa chỉ broadcast, mọi NIC trong VLAN đều bắt buộc nhận và xử lý khung này.
  - D. Đây là địa chỉ anycast, NIC gần nhất trong nhóm sẽ nhận còn các NIC khác bỏ qua khung.
  - *Giải thích:* Đáp án đúng: Đúng: bit I/G bằng 1 biểu thị địa chỉ multicast dành cho một nhóm NIC.
- `[ĐẠI DIỆN]` (id:`4d6c9cf1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
  **Câu hỏi:** Khi nhiều máy tính trong Ethernet half-duplex phát hiện xung đột (collision) và phát tín hiệu nhiễu (jam signal), thuật toán Binary Exponential Backoff làm gì tiếp theo?
  - A. Mỗi máy chờ ngẫu nhiên một số khe thời gian trong khoảng $[0, 2^m-1]$, với $m$ là số lần xung đột. ✅
  - B. Mọi máy cùng chờ một khe thời gian cố định rồi phát lại đồng thời với nhau.
  - C. Máy có địa chỉ MAC nhỏ hơn được ưu tiên phát lại trước các máy còn lại.
  - D. Mọi máy dừng phát cho đến khi switch cấp quyền truyền lại cho từng khung.
  - *Giải thích:* Đáp án đúng: Đúng: Sau lần xung đột thứ $m$, mỗi máy chọn ngẫu nhiên số khe chờ trong $[0, 2^m-1]$; khoảng chờ tăng theo cấp số nhân giúp giảm khả năng các máy lại chọn cùng thời điểm phát.
  - `[MỞ RỘNG của 4d6c9cf1]` (id:`a8d7cc7b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Trong mạng Ethernet dùng hub, một trạm vừa gặp xung đột lần thứ 4 liên tiếp khi phát cùng một khung và đã gửi tín hiệu nhiễu. Theo thuật toán Binary Exponential Backoff, trạm sẽ chọn thời gian chờ như thế nào trước khi thử phát lại?
    - A. Chọn ngẫu nhiên một số nguyên trong khoảng từ 0 đến 3 khe thời gian rồi chờ.
    - B. Chọn ngẫu nhiên một số nguyên trong khoảng từ 0 đến 7 khe thời gian rồi chờ.
    - C. Chọn ngẫu nhiên một số nguyên trong khoảng từ 0 đến 15 khe thời gian rồi chờ. ✅
    - D. Chọn ngẫu nhiên một số nguyên trong khoảng từ 0 đến 31 khe thời gian rồi chờ.
    - *Giải thích:* Đáp án đúng: Đúng, vì 2^4 - 1 = 15 nên số khe chờ được chọn ngẫu nhiên từ 0 đến 15.
- `[ĐẠI DIỆN]` (id:`5afbaa30` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** Cặp chuẩn Ethernet, cáp và mã hóa đường truyền nào đúng?
  - A. 10Base-T dùng bốn cặp cáp quang, mã 8B/10B; 100Base-TX dùng đồng trục, NRZ.
  - B. 100Base-FX dùng đồng trục RG-59, mã NRZ; 10Base-T dùng cáp quang, MLT-3.
  - C. 10Base-T dùng UTP tối đa 100 m, Manchester; 100Base-TX dùng UTP, 4B/5B + MLT-3. ✅
  - D. 10Base-2 dùng cáp quang đơn mode, tối đa 5000 m, mã 8B/10B.
  - *Giải thích:* Đáp án đúng: Đúng: 10Base-T chạy trên UTP tối đa 100 m với mã Manchester, còn 100Base-TX chạy trên UTP, dùng mã hóa 4B/5B kết hợp MLT-3.
  - `[MỞ RỘNG của 5afbaa30]` (id:`8047205d` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Trong các chuẩn Fast Ethernet và Gigabit Ethernet sau, cặp thông số cáp truyền dẫn và kỹ thuật mã hóa nào ghép đúng?
    - A. 100Base-FX dùng cáp quang, mã 4B/5B + NRZI; 1000Base-T dùng 4 cặp UTP Cat5e/6. ✅
    - B. 100Base-FX dùng cáp đồng trục RG-58, mã Manchester; 1000Base-T dùng 1 cặp cáp quang.
    - C. 100Base-TX dùng cáp quang đơn mode tối đa 2 km, mã 8B/10B; 10Base-5 dùng UTP Cat6.
    - D. 1000Base-T dùng cáp đồng trục đầu BNC tối đa 185 m, mã hóa đường truyền Manchester.
    - *Giải thích:* Đáp án đúng: Đúng: 100Base-FX truyền quang dùng 4B/5B + NRZI, còn 1000Base-T dùng cả 4 cặp UTP.
- `[ĐẠI DIỆN]` (id:`73a41bcf` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Trong Ethernet thông thường, vì sao dữ liệu quá ngắn phải được bổ sung padding trước khi truyền frame?
  - A. Để biến địa chỉ unicast thành địa chỉ broadcast.
  - B. Để thay thế trường kiểm tra lỗi FCS.
  - C. Để mã hóa toàn bộ nội dung frame.
  - D. Để frame đạt độ dài tối thiểu mà chuẩn Ethernet quy định. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Padding giúp phần payload đạt tối thiểu 46 byte để toàn bộ frame Ethernet đạt độ dài tối thiểu 64 byte theo chuẩn.
  - `[MỞ RỘNG của 73a41bcf]` (id:`88449abb` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một NIC Ethernet nhận payload chỉ dài 10 byte từ tầng trên. NIC xử lý thế nào trước khi truyền frame và vì sao?
    - A. Truyền ngay frame dài 28 byte để giảm trễ, vì CSMA/CD không yêu cầu độ dài tối thiểu nào.
    - B. Bổ sung padding để trường dữ liệu đạt 46 byte, giúp phát hiện va chạm trong thời gian slot. ✅
    - C. Chia payload thành nhiều frame nhỏ hơn để mỗi frame mang một địa chỉ MAC đích khác nhau.
    - D. Chèn địa chỉ broadcast vào payload để mọi trạm trên mạng đều nhận và xác nhận frame đó.
    - *Giải thích:* Đáp án đúng: Đúng vì padding đưa trường dữ liệu lên 46 byte và toàn bộ frame lên 64 byte.
- `[ĐẠI DIỆN]` (id:`846b4150` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Theo bit thấp nhất của byte đầu tiên, các MAC đích (1) `4A:30:10:21:10:1A`, (2) `47:20:1B:2E:08:EE`, (3) `FF:FF:FF:FF:FF:FF` lần lượt là loại nào?
  - A. (1) Unicast, (2) Unicast, (3) Multicast
  - B. (1) Unicast, (2) Multicast, (3) Broadcast ✅
  - C. (1) Multicast, (2) Unicast, (3) Broadcast
  - D. (1) Broadcast, (2) Unicast, (3) Multicast
  - *Giải thích:* Đáp án đúng: Đúng: 4A có chữ số hex thứ hai A là số chẵn nên là Unicast, 47 có chữ số 7 là số lẻ nên là Multicast, còn FF:FF:FF:FF:FF:FF là Broadcast.
  - `[MỞ RỘNG của 846b4150]` (id:`6b57a3e8` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Theo bit thấp nhất của byte đầu tiên, các MAC đích (1) FF:FF:FF:FF:FF:FF, (2) 68:1F:C3:5A:04:D6, (3) B5:92:0D:71:E8:3F lần lượt là loại nào?
    - A. (1) Broadcast, (2) Multicast, (3) Unicast
    - B. (1) Broadcast, (2) Unicast, (3) Multicast ✅
    - C. (1) Multicast, (2) Unicast, (3) Broadcast
    - D. (1) Unicast, (2) Broadcast, (3) Multicast
    - *Giải thích:* Đáp án đúng: Đúng vì địa chỉ toàn FF là Broadcast, 68 là Unicast, B5 là Multicast.
  - `[MỞ RỘNG của 846b4150]` (id:`df6d0cb6` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Theo bit thấp nhất của byte đầu tiên, các MAC đích (1) 5D:14:8F:3A:90:02, (2) 2E:6B:44:1C:77:9A, (3) FF:FF:FF:FF:FF:FF lần lượt là loại nào?
    - A. (1) Unicast, (2) Multicast, (3) Broadcast
    - B. (1) Multicast, (2) Broadcast, (3) Unicast
    - C. (1) Multicast, (2) Unicast, (3) Broadcast ✅
    - D. (1) Broadcast, (2) Unicast, (3) Multicast
    - *Giải thích:* Đáp án đúng: Đúng vì bit thấp nhất lần lượt là 1, 0 và địa chỉ thứ ba toàn FF.
- `[ĐẠI DIỆN]` (id:`8a16c713` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trong bộ địa chỉ Ethernet 48-bit sau, nhóm nào lần lượt tương ứng với **Unicast, Multicast và Broadcast**?
  - A. 02:1A:2B:3C:4D:5E · 01:00:5E:00:00:01 · FF:FF:FF:FF:FF:FF. ✅
  - B. 01:00:5E:00:00:01 · 02:1A:2B:3C:4D:5E · FF:FF:FF:FF:FF:FF.
  - C. FF:FF:FF:FF:FF:FF · 02:1A:2B:3C:4D:5E · 01:00:5E:00:00:01.
  - D. 03:11:22:33:44:55 · 00:1A:2B:3C:4D:5E · 00:00:00:00:00:00.
  - *Giải thích:* Đáp án đúng: Đúng: Byte đầu 02 có chữ số hex thứ hai chẵn nên là Unicast, 01 có chữ số thứ hai lẻ nên là Multicast, còn toàn FF là Broadcast.
  - `[MỞ RỘNG của 8a16c713]` (id:`7c5bf322` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Quản trị viên gán cho máy ảo địa chỉ MAC 06:1B:44:11:3A:B7. Dựa vào hai bit thấp nhất của byte đầu tiên, địa chỉ này thuộc loại nào?
    - A. Multicast, quản trị toàn cầu (globally administered).
    - B. Unicast, quản trị toàn cầu (globally administered).
    - C. Multicast, quản trị cục bộ (locally administered).
    - D. Unicast, quản trị cục bộ (locally administered). ✅
    - *Giải thích:* Đáp án đúng: Đúng: bit I/G = 0 chỉ unicast và bit U/L = 1 chỉ địa chỉ quản trị cục bộ.
- `[ĐẠI DIỆN]` (id:`e620bc98` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Trường dữ liệu (payload) của khung Ethernet chuẩn có độ dài tối thiểu và tối đa là bao nhiêu?
  - A. Tối thiểu 42 byte; tối đa 1518 byte.
  - B. Tối thiểu 46 byte; tối đa 1500 byte. ✅
  - C. Tối thiểu 64 byte; tối đa 1518 byte.
  - D. Tối thiểu 46 byte; tối đa 9000 byte.
  - *Giải thích:* Đáp án đúng: Đúng: payload Ethernet chuẩn nằm trong khoảng $46$–$1500$ byte; cộng header 14 byte và FCS 4 byte sẽ cho khung $64$–$1518$ byte.
  - `[MỞ RỘNG của e620bc98]` (id:`947f9a2f` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`, `p14`])
    **Câu hỏi:** Một máy gửi 28 byte dữ liệu tầng trên trong khung Ethernet chuẩn không gắn thẻ VLAN. Cần chèn bao nhiêu byte đệm (padding) vào trường dữ liệu để đạt độ dài tối thiểu, và độ dài toàn khung tính từ địa chỉ MAC đích đến hết FCS là bao nhiêu?
    - A. Đệm 0 byte; toàn khung dài 46 byte.
    - B. Đệm 14 byte; toàn khung dài 60 byte.
    - C. Đệm 18 byte; toàn khung dài 64 byte. ✅
    - D. Đệm 36 byte; toàn khung dài 82 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì đệm 18 byte đưa trường dữ liệu lên 46 byte và toàn khung đạt 64 byte.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t07__p1` (8 đại diện + 9 mở rộng)

Khung Ethernet II chuẩn gồm: Dest MAC (6 B) + Src MAC (6 B) + EtherType (2 B, ví dụ `0x0800` = IPv4, `0x0806` = ARP, `0x86DD` = IPv6; lưu ý trong IEEE 802.3 giá trị ≤ `1500` là trường Length) + Payload (46–1500 byte; thiếu 46 byte phải đệm Padding) + FCS/CRC-32 (4 B). Preamble (7 B) + SFD (1 B) thuộc phần đồng bộ tầng Vật lý đứng trước khung.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:238c663c` — Một host Ethernet nhận 42 byte dữ liệu từ tầng trên. Cần thêm bao nhiêu byte đệm vào trường dữ liệu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 238c663c]` `id:791bef54` — Một host Ethernet nhận 31 byte dữ liệu từ tầng trên. Cần thêm bao nhiêu byte đệm vào trường dữ liệu để khung đạt kích t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 238c663c]` `id:e1ed59db` — Một ứng dụng chuyển xuống tầng liên kết dữ liệu một gói tin dài 18 byte để đóng khung Ethernet. Trường dữ liệu của khun…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:247aafd1` — Trường dữ liệu (payload) của khung Ethernet chuẩn dài bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 247aafd1]` `id:20bcac0e` — Khi dữ liệu tầng mạng đóng gói vào khung Ethernet chuẩn IEEE 802.3 chỉ dài $20\text{ byte}$, kích thước phần đệm (Paddi…
- `[ĐẠI DIỆN]` (id:`39f35537` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** EtherType `0x0800` trong khung Ethernet cho biết điều gì?
  - A. Cổng đích là cổng dịch vụ Web HTTP.
  - B. Payload là gói IPv4 của tầng mạng phía trên. ✅
  - C. Payload là gói IPv6 của tầng mạng phía trên.
  - D. Khung dài đúng 800 byte kể cả tiêu đề.
  - *Giải thích:* Đáp án đúng: Đúng: Giá trị $0x0800$ là mã EtherType quy định payload là gói IPv4.
  - `[MỞ RỘNG của 39f35537]` (id:`df7b228f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Trong tiêu đề khung Ethernet II, giá trị EtherType `0x0806` và `0x86DD` lần lượt chỉ ra phần payload chứa gói tin của những giao thức nào?
    - A. `0x0806` là IPv6; `0x86DD` là ARP.
    - B. `0x0806` là IPv4; `0x86DD` là ICMP.
    - C. `0x0806` là ARP; `0x86DD` là IPv6. ✅
    - D. `0x0806` là TCP; `0x86DD` là UDP.
    - *Giải thích:* Đáp án đúng: Đúng: `0x0806` định danh bản tin ARP và `0x86DD` định danh gói IPv6.
- `[ĐẠI DIỆN]` (id:`415035e2` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Theo quy ước Ethernet II, header khung (không tính preamble/SFD vật lý và FCS cuối khung) KHÔNG chứa trường nào?
  - A. TTL và số thứ tự của gói tin tầng mạng/giao vận ✅
  - B. Địa chỉ MAC nguồn của giao diện gửi khung
  - C. EtherType chỉ giao thức tầng trên của payload
  - D. Địa chỉ MAC đích của giao diện nhận khung
  - *Giải thích:* Đáp án đúng: Đúng: Header Ethernet II chỉ gồm MAC đích, MAC nguồn và EtherType; TTL thuộc IP, số thứ tự thuộc giao thức giao vận như TCP.
  - `[MỞ RỘNG của 415035e2]` (id:`1e8a804d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Sau preamble/SFD vật lý, thứ tự đúng của các trường trong header khung Ethernet II là gì?
    - A. MAC nguồn (6 byte) → MAC đích (6 byte) → EtherType (2 byte)
    - B. MAC đích (6 byte) → MAC nguồn (6 byte) → EtherType (2 byte) ✅
    - C. EtherType (2 byte) → MAC đích (6 byte) → MAC nguồn (6 byte)
    - D. MAC đích (6 byte) → EtherType (2 byte) → MAC nguồn (6 byte)
    - *Giải thích:* Đáp án đúng: Đúng vì đây là thứ tự chuẩn của header Ethernet II.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:73a41bcf` — Trong Ethernet thông thường, vì sao dữ liệu quá ngắn phải được bổ sung padding trước khi truyền frame?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 73a41bcf]` `id:88449abb` — Một NIC Ethernet nhận payload chỉ dài 10 byte từ tầng trên. NIC xử lý thế nào trước khi truyền frame và vì sao?
- `[ĐẠI DIỆN]` (id:`cd9a9dc5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trường Type trong khung Ethernet cho biết điều gì?
  - A. Giao thức tầng trên của dữ liệu được đóng gói, ví dụ IP hay ARP. ✅
  - B. Số lần khung đã bị truyền lại do xung đột trên kênh truyền dùng chung.
  - C. Địa chỉ IP của bộ định tuyến kế tiếp trên đường đi tới máy đích.
  - D. Thời gian còn lại trước khi khung dữ liệu hết hạn và bị loại bỏ.
  - *Giải thích:* Đáp án đúng: Đúng: EtherType cho biết giao thức trong payload, ví dụ $0x0800$ là IPv4 và $0x0806$ là ARP, để bên nhận chuyển dữ liệu lên đúng giao thức.
  - `[MỞ RỘNG của cd9a9dc5]` (id:`f1d9de9d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong định dạng khung chuẩn IEEE 802.3 (Ethernet), làm thế nào card mạng đích phân biệt được trường 2 byte sau MAC nguồn là Độ dài (Length) hay Loại giao thức (EtherType)?
    - A. Giá trị nhỏ hơn hoặc bằng $1500$ (`0x05DC`) là Length; từ $1536$ (`0x0600`) trở lên là EtherType. ✅
    - B. Giá trị chẵn luôn là Length; giá trị lẻ luôn là EtherType của giao thức IPv4.
    - C. Nếu MAC đích là Broadcast thì trường đó là Length, còn Unicast thì là EtherType.
    - D. Dựa vào bit cuối cùng của trường FCS để quyết định cách giải mã trường 2 byte.
    - *Giải thích:* Đáp án đúng: Đúng: $\le 1500$ biểu thị độ dài payload; $\ge 1536$ (`0x0600`) là mã giao thức EtherType.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e620bc98` — Trường dữ liệu (payload) của khung Ethernet chuẩn có độ dài tối thiểu và tối đa là bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e620bc98]` `id:947f9a2f` — Một máy gửi 28 byte dữ liệu tầng trên trong khung Ethernet chuẩn không gắn thẻ VLAN. Cần chèn bao nhiêu byte đệm (paddi…
- `[ĐẠI DIỆN]` (id:`f980e883` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trường nào KHÔNG thuộc khung Ethernet II (không xét preamble/SFD vật lý trước khung)?
  - A. Sequence Number và TTL của tầng trên ✅
  - B. MAC nguồn và MAC đích trong header
  - C. EtherType chỉ giao thức của payload
  - D. FCS (CRC-32) ở cuối khung Ethernet
  - *Giải thích:* Đáp án đúng: Đúng: Sequence Number thuộc tầng giao vận như TCP, còn TTL thuộc header IP; khung Ethernet II chỉ gồm MAC đích, MAC nguồn, EtherType, payload và FCS.
  - `[MỞ RỘNG của f980e883]` (id:`350e925d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một khung Ethernet II có địa chỉ MAC đích là 01:00:5E:0A:0B:0C. Nhận định nào đúng về cách các NIC trong cùng VLAN xử lý khung này ở tầng liên kết?
    - A. Chỉ NIC có đúng địa chỉ đó mới nhận khung, vì đây là địa chỉ unicast
    - B. Mọi NIC đều phải chuyển payload lên tầng trên, vì đây là địa chỉ broadcast
    - C. Các NIC quan tâm nhóm multicast tương ứng có thể nhận và xử lý khung này ✅
    - D. Switch buộc phải loại bỏ khung này, vì trường EtherType đã bị thay bằng độ dài
    - *Giải thích:* Đáp án đúng: Đúng vì 01:00:5E là tiền tố MAC multicast cho IPv4, các NIC thuộc nhóm có thể nhận khung.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t07__t1` (2 đại diện + 2 mở rộng)

Nhầm bit đầu tiên (MSB) với bit thấp nhất (LSB) của byte đầu khi xét Unicast/Multicast — phải nhìn chữ số Hex **thứ hai** của byte đầu.

- `[ĐẠI DIỆN]` (id:`10b304c7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Để phân biệt MAC đích là unicast hay multicast, cần xét bit nào?
  - A. Bit có trọng số thấp nhất của byte đầu tiên. ✅
  - B. Bit có trọng số cao nhất của byte cuối cùng.
  - C. Bit đầu tiên của trường Type.
  - D. Bit cuối cùng của trường FCS.
  - *Giải thích:* Đáp án đúng: Đúng: bit I/G là bit thấp nhất (LSB) của byte đầu tiên; bằng 0 là unicast, bằng 1 là multicast, tương ứng chữ số hex thứ hai chẵn hay lẻ.
  - `[MỞ RỘNG của 10b304c7]` (id:`3cdc1e44` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Trong địa chỉ MAC 06:1A:2B:3C:4D:5E, bit nào cho biết địa chỉ được quản trị cục bộ thay vì do nhà sản xuất gán toàn cục?
    - A. Bit có trọng số cao nhất của byte đầu tiên trong địa chỉ.
    - B. Bit có trọng số thấp nhất của byte cuối cùng trong địa chỉ.
    - C. Bit thứ hai tính từ phía trọng số thấp của byte đầu tiên. ✅
    - D. Bit có trọng số cao nhất của byte cuối cùng trong địa chỉ.
    - *Giải thích:* Đáp án đúng: Đúng. Đây là bit U/L; trong byte 06, bit này bằng 1 nên địa chỉ được quản trị cục bộ.
- `[ĐẠI DIỆN]` (id:`3a97529e` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Địa chỉ MAC 23:5A:10:2B:3C:4D thuộc loại nào?
  - A. Unicast, vì byte đầu tiên của địa chỉ là một số lẻ trong hệ thập lục phân.
  - B. Multicast, vì bit thấp nhất của byte đầu tiên bằng 1. ✅
  - C. Broadcast, vì mọi byte trong địa chỉ đều có giá trị khác nhau.
  - D. Không hợp lệ, vì địa chỉ MAC chuẩn chỉ có 5 byte dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: Byte đầu $0x23$ có bit thấp nhất bằng $1$, dấu hiệu của địa chỉ Multicast.
  - `[MỞ RỘNG của 3a97529e]` (id:`3af87adf` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Địa chỉ MAC 4C:1F:9A:07:D2:88 thuộc loại nào?
    - A. Multicast, vì bit thấp nhất của byte đầu tiên bằng 1.
    - B. Broadcast, vì địa chỉ gồm toàn các byte có giá trị FF.
    - C. Unicast, vì bit thấp nhất của byte đầu tiên bằng 0. ✅
    - D. Không hợp lệ, vì byte đầu tiên không thể là số chẵn.
    - *Giải thích:* Đáp án đúng: Đúng: bit I/G của byte đầu tiên bằng 0, đặc trưng của địa chỉ unicast.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t07__p2` (9 đại diện + 9 mở rộng)

Phân loại địa chỉ MAC 48-bit dựa vào **bit thấp nhất (LSB) của byte đầu tiên**: bit này bằng `0` (chữ số hex thứ 2 là chẵn: 0,2,4,6,8,A,C,E) là **Unicast**; bằng `1` (hex thứ 2 lẻ) là **Multicast**; toàn `FF:FF:FF:FF:FF:FF` là **Broadcast**. Địa chỉ MAC nguồn luôn phải là Unicast.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:000143c2` — Địa chỉ quảng bá Broadcast trong Ethernet là địa chỉ nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 000143c2]` `id:6efa3d7e` — Trong bảng địa chỉ MAC sau đây, địa chỉ nào biểu diễn một địa chỉ Multicast IPv4 trên Ethernet (không phải Broadcast ha…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:10b304c7` — Để phân biệt MAC đích là unicast hay multicast, cần xét bit nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 10b304c7]` `id:3cdc1e44` — Trong địa chỉ MAC 06:1A:2B:3C:4D:5E, bit nào cho biết địa chỉ được quản trị cục bộ thay vì do nhà sản xuất gán toàn cục?
- `[ĐẠI DIỆN]` (id:`259c4918` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Địa chỉ MAC (Media Access Control) chuẩn IEEE 802 có độ dài bao nhiêu bit và giá trị nào biểu diễn địa chỉ quảng bá (Broadcast) tầng 2?
  - A. 48 bit; địa chỉ FF:FF:FF:FF:FF:FF. ✅
  - B. 32 bit; địa chỉ 255.255.255.255.
  - C. 128 bit; địa chỉ ::1.
  - D. 64 bit; địa chỉ 00:00:00:00:00:00.
  - *Giải thích:* Đáp án đúng: Đúng: MAC dài $48$ bit ($6$ byte); khi cả $48$ bit đều bằng $1$, tức FF:FF:FF:FF:FF:FF, đó là địa chỉ Broadcast gửi tới mọi máy trong LAN.
  - `[MỞ RỘNG của 259c4918]` (id:`2f7341c5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một khung Ethernet có địa chỉ MAC đích 01:00:5E:0A:0B:0C. Dựa vào bit phân loại trong byte đầu tiên, khung này thuộc loại truyền nào?
    - A. Bit U/L của byte đầu tiên bằng 1, nên địa chỉ này được quản trị cục bộ.
    - B. Bit I/G của byte đầu tiên bằng 0, nên khung chỉ gửi tới một NIC duy nhất.
    - C. Bit I/G của byte đầu tiên bằng 1, nên khung được gửi tới một nhóm NIC. ✅
    - D. Bit cao nhất của byte cuối cùng bằng 0, nên khung chỉ gửi tới một NIC duy nhất.
    - *Giải thích:* Đáp án đúng: Đúng: bit I/G bằng 1 cho biết địa chỉ đích là multicast.
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:3a97529e` — Địa chỉ MAC 23:5A:10:2B:3C:4D thuộc loại nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 3a97529e]` `id:3af87adf` — Địa chỉ MAC 4C:1F:9A:07:D2:88 thuộc loại nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:3e126266` — Một khung Ethernet có địa chỉ MAC đích là 33:33:FF:12:34:56. Nhận xét nào đúng về cách các NIC trong cùng VLAN xử lý kh…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:846b4150` — Theo bit thấp nhất của byte đầu tiên, các MAC đích (1) `4A:30:10:21:10:1A`, (2) `47:20:1B:2E:08:EE`, (3) `FF:FF:FF:FF:F…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 846b4150]` `id:6b57a3e8` — Theo bit thấp nhất của byte đầu tiên, các MAC đích (1) FF:FF:FF:FF:FF:FF, (2) 68:1F:C3:5A:04:D6, (3) B5:92:0D:71:E8:3F…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 846b4150]` `id:df6d0cb6` — Theo bit thấp nhất của byte đầu tiên, các MAC đích (1) 5D:14:8F:3A:90:02, (2) 2E:6B:44:1C:77:9A, (3) FF:FF:FF:FF:FF:FF…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:8a16c713` — Trong bộ địa chỉ Ethernet 48-bit sau, nhóm nào lần lượt tương ứng với **Unicast, Multicast và Broadcast**?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 8a16c713]` `id:7c5bf322` — Quản trị viên gán cho máy ảo địa chỉ MAC 06:1B:44:11:3A:B7. Dựa vào hai bit thấp nhất của byte đầu tiên, địa chỉ này th…
- `[ĐẠI DIỆN]` (id:`cb3873fd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Địa chỉ MAC nguồn trong khung Ethernet phải thuộc loại nào?
  - A. Broadcast (`FF:FF:FF:FF:FF:FF`)
  - B. Unicast (bit I/G của byte đầu bằng 0) ✅
  - C. Multicast (bit I/G của byte đầu bằng 1)
  - D. Địa chỉ IP 32-bit của máy nguồn
  - *Giải thích:* Đáp án đúng: Đúng: MAC nguồn định danh duy nhất giao diện đã phát khung nên là unicast, với bit I/G bằng 0.
  - `[MỞ RỘNG của cb3873fd]` (id:`023fbf0a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong khung Ethernet hợp lệ, địa chỉ MAC đích (Destination MAC) khác với MAC nguồn ở điểm nào về các loại địa chỉ được phép sử dụng?
    - A. MAC đích chỉ được là Broadcast; MAC nguồn được phép là Unicast hoặc Multicast.
    - B. MAC đích có thể là Unicast, Multicast hoặc Broadcast; MAC nguồn bắt buộc là Unicast. ✅
    - C. Cả MAC đích và MAC nguồn đều có thể mang địa chỉ quảng bá `FF:FF:FF:FF:FF:FF`.
    - D. MAC đích chỉ nhận giá trị Unicast; MAC nguồn có thể mang địa chỉ nhóm Multicast.
    - *Giải thích:* Đáp án đúng: Đúng: MAC đích hỗ trợ cả 3 loại địa chỉ, riêng MAC nguồn luôn phải là Unicast.
- `[ĐẠI DIỆN]` (id:`cd86aabe` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Địa chỉ nguồn trong khung Ethernet thuộc loại địa chỉ nào?
  - A. Unicast, chỉ một giao diện cụ thể phát khung. ✅
  - B. Multicast, chỉ một nhóm giao diện nhận khung.
  - C. Broadcast, chỉ mọi giao diện trong LAN.
  - D. Anycast, chỉ giao diện gần nhất trong một nhóm.
  - *Giải thích:* Đáp án đúng: Đúng: MAC nguồn luôn là Unicast, xác định duy nhất giao diện đã phát khung để bên nhận biết gửi trả lời về đâu.
  - `[MỞ RỘNG của cd86aabe]` (id:`420e3a51` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Dựa vào bit I/G (bit thấp nhất của byte đầu tiên) trong địa chỉ MAC, card mạng có thể nhận diện ngay địa chỉ MAC nguồn hợp lệ có đặc điểm gì?
    - A. Bit I/G luôn bằng $0$ (Unicast). ✅
    - B. Bit I/G luôn bằng $1$ (Multicast/Broadcast).
    - C. Toàn bộ 48 bit đều bằng $1$ (`FF:FF:FF:FF:FF:FF`).
    - D. Toàn bộ 24 bit OUI đầu tiên phải bằng $0$.
    - *Giải thích:* Đáp án đúng: Đúng: MAC nguồn bắt buộc là Unicast nên bit I/G của byte đầu tiên luôn bằng 0.

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t07__t2` (1 đại diện + 1 mở rộng)

Nhầm cáp thẳng vs cáp chéo (trên thiết bị cũ không có Auto-MDIX: cùng loại dùng cáp chéo, khác loại dùng cáp thẳng).

- `[ĐẠI DIỆN]` (id:`1ac05d5a` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`t2`])
  **Câu hỏi:** Hai thiết bị cùng loại đời cũ không hỗ trợ Auto-MDIX nối trực tiếp bằng cáp xoắn đôi cần loại cáp nào?
  - A. Cáp console rollover: đảo toàn bộ thứ tự dây ở hai đầu cáp.
  - B. Cáp đồng trục: dùng đầu BNC thay cho đầu RJ-45 ở hai thiết bị.
  - C. Cáp chéo: một đầu T568A, một đầu T568B, đảo cặp phát/thu. ✅
  - D. Cáp thẳng: hai đầu cùng chuẩn T568B, giữ nguyên cặp phát/thu.
  - *Giải thích:* Đáp án đúng: Đúng: hai thiết bị cùng loại có cặp phát/thu bố trí giống nhau, nên cáp chéo T568A–T568B đảo cặp phát của đầu này sang cặp thu của đầu kia.
  - `[MỞ RỘNG của 1ac05d5a]` (id:`b1ea261c` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`t2`])
    **Câu hỏi:** Khi nối một máy tính (PC) vào cổng LAN của bộ chuyển mạch (Switch) bằng cáp xoắn đôi đời cũ không có Auto-MDIX, cần sử dụng loại cáp nào?
    - A. Cáp thẳng (straight-through): cả hai đầu đều bấm theo chuẩn T568B hoặc cùng T568A. ✅
    - B. Cáp chéo (crossover): một đầu T568A và đầu còn lại bấm theo chuẩn T568B.
    - C. Cáp console (rollover): đảo ngược thứ tự toàn bộ 8 sợi dây từ chân 1 đến chân 8.
    - D. Cáp đồng trục mảnh (Thinnet): bấm hai đầu nối chữ T kèm điện trở đầu cuối 50 Ω.
    - *Giải thích:* Đáp án đúng: Đúng: Thiết bị khác loại (PC ↔ Switch) dùng cáp thẳng bấm đồng nhất hai đầu.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t07__p3` (2 đại diện + 4 mở rộng)

Ethernet cung cấp dịch vụ tầng liên kết không kết nối và không tin cậy (không tự truyền lại khung hỏng CRC — độ tin cậy do tầng Giao vận TCP lo).

- `[ĐẠI DIỆN]` (id:`05e3b38a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Ethernet cung cấp dịch vụ tầng liên kết kiểu nào?
  - A. Không kết nối, tin cậy: mọi khung đều được ACK và truyền lại khi mất.
  - B. Hướng kết nối, mã hóa AES toàn bộ khung trước khi truyền trên cáp.
  - C. Hướng kết nối, bắt tay trước khi gửi và tự truyền lại khung lỗi.
  - D. Không kết nối, không tin cậy: mọi khung lỗi CRC bị hủy lặng, không ACK. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Ethernet là dịch vụ không kết nối, không tin cậy; khung sai CRC bị hủy lặng, việc khôi phục nếu cần do tầng trên như TCP đảm nhiệm.
  - `[MỞ RỘNG của 05e3b38a]` (id:`22db3cd6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Ethernet cung cấp loại dịch vụ nào ở tầng Liên kết dữ liệu?
    - A. Có kết nối và tin cậy, luôn xác nhận từng khung.
    - B. Không kết nối và không tin cậy. ✅
    - C. Có kết nối nhưng không dùng địa chỉ MAC.
    - D. Không kết nối nhưng đảm bảo mọi khung đều tới đúng thứ tự.
    - *Giải thích:* Đáp án đúng: Đúng: Ethernet gửi khung mà không cần bắt tay, khung lỗi CRC bị loại bỏ chứ không tự truyền lại; độ tin cậy do tầng trên như TCP đảm nhiệm.
  - `[MỞ RỘNG của 05e3b38a]` (id:`81a8eb11` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi một card mạng (NIC) Ethernet nhận được khung dữ liệu có giá trị CRC tính lại không khớp với trường FCS ở cuối khung, nó sẽ xử lý thế nào?
    - A. Tự động gửi khung NACK về máy gửi để yêu cầu truyền lại ngay khung bị hỏng đó.
    - B. Loại bỏ lặng lẽ khung bị lỗi và không gửi thông báo phản hồi về phía gửi. ✅
    - C. Sửa toàn bộ các bit lỗi dựa trên trường FCS rồi chuyển dữ liệu lên tầng IP.
    - D. Chuyển nguyên vẹn khung lỗi lên tầng ứng dụng để trình duyệt tự tính lại CRC.
    - *Giải thích:* Đáp án đúng: Đúng: Đặc tính không tin cậy của Ethernet khiến khung sai CRC bị hủy lặng lẽ.
  - `[MỞ RỘNG của 05e3b38a]` (id:`fabecc1a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Phát biểu nào sau đây giải thích đúng ý nghĩa của cụm từ "không kết nối" (connectionless) trong dịch vụ tầng liên kết Ethernet?
    - A. NIC nguồn không cần bắt tay thiết lập phiên với NIC đích trước khi phát khung. ✅
    - B. Mọi máy trạm trong mạng Ethernet hoàn toàn không cần cắm dây hoặc nối Wi-Fi.
    - C. Card mạng đích luôn gửi bản tin xác nhận ACK sau khi nhận từng khung dữ liệu.
    - D. Switch tầng 2 tự đánh số thứ tự để đảm bảo khung đến đích không bị xáo trộn.
    - *Giải thích:* Đáp án đúng: Đúng: Ethernet không thực hiện bắt tay (handshake) giữa hai card mạng trước khi gửi khung.
- `[ĐẠI DIỆN]` (id:`36765f36` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Ethernet không truyền lại khung hỏng, vì sao ứng dụng Web/File vẫn có thể nhận đủ dữ liệu?
  - A. Lỗi trên đường truyền không bao giờ làm thay đổi bit trong khung Ethernet.
  - B. TCP ở tầng giao vận phát hiện mất dữ liệu và truyền lại theo cơ chế đầu-cuối. ✅
  - C. Router lưu bản sao các khung trong 30 ngày để gửi bù khi ứng dụng yêu cầu.
  - D. Tầng vật lý tự sửa mọi khung hỏng trước khi trình duyệt xử lý dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: Ethernet không tin cậy, nhưng TCP ở hai đầu cuối phát hiện dữ liệu mất và truyền lại, bảo đảm ứng dụng nhận đủ.
  - `[MỞ RỘNG của 36765f36]` (id:`6aa9b16c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Ngược lại với ứng dụng tải tệp dùng TCP, nếu một khung Ethernet chở gói tin thoại thời gian thực chạy trên UDP bị lỗi CRC và bị hủy lặng lẽ, điều gì xảy ra?
    - A. Switch tầng 2 tự động giữ bản sao để phát lại gói tin thoại ngay sau đó.
    - B. Cả tầng liên kết Ethernet lẫn UDP đều không truyền lại nên dữ liệu gói đó bị mất. ✅
    - C. Router trung gian lập tức mở bắt tay ba bước để xin gửi bù đoạn âm thanh mất.
    - D. Card mạng tự chuyển gói thoại sang giao thức ARP để tìm lại đường truyền mới.
    - *Giải thích:* Đáp án đúng: Đúng: Cả Ethernet lẫn UDP đều không tin cậy nên gói tin bị hủy sẽ không được gửi lại.

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t07__t3` (2 đại diện + 2 mở rộng)

Khi đích ở mạng khác, MAC đích của khung đầu tiên là MAC của default gateway, không phải MAC của máy đích cuối; IP đích vẫn là IP của máy đích cuối.

- `[ĐẠI DIỆN]` (id:`7b4ae962` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t3`])
  **Câu hỏi:** Trong bốn trường hợp sử dụng ARP kinh điển, khi một máy tính ở LAN A cần gửi gói tin tới một máy chủ ở tận LAN B qua Router R1, máy tính ở LAN A sẽ dùng ARP để tìm địa chỉ MAC của thiết bị nào?
  - A. Tìm MAC của máy chủ đích trong LAN B, vì khung đầu tiên gửi thẳng tới đích.
  - B. Tìm MAC của máy chủ DNS, vì phải phân giải tên miền trước khi gửi gói tin.
  - C. Tìm MAC của router R1 (gateway) trong LAN A, vì khung đầu tiên gửi tới R1. ✅
  - D. Không dùng ARP; ghi địa chỉ IP đích vào trường MAC đích của khung Ethernet.
  - *Giải thích:* Đáp án đúng: Đúng: IP đích vẫn là máy chủ ở LAN B, nhưng MAC đích của khung đầu tiên phải là R1 vì R1 là gateway chuyển tiếp gói tin ra khỏi LAN A.
  - `[MỞ RỘNG của 7b4ae962]` (id:`6ef32125` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t3`])
    **Câu hỏi:** Router R nhận từ mạng WAN một gói IP gửi tới máy trạm W thuộc LAN mà R trực tiếp nối vào. Khi đóng gói thành khung Ethernet để chuyển tiếp trong LAN này, R dùng ARP để tìm địa chỉ MAC nào?
    - A. MAC của máy gửi gốc ở mạng WAN, vì địa chỉ đích Ethernet phải giữ nguyên suốt tuyến.
    - B. MAC của máy trạm W trong LAN, vì khung Ethernet sắp gửi trực tiếp tới W. ✅
    - C. MAC của gateway phía WAN, vì mọi khung chuyển tiếp đều phải quay lại gateway.
    - D. MAC quảng bá FF:FF:FF:FF:FF:FF, vì ARP không dùng cho máy trạm trong LAN.
    - *Giải thích:* Đáp án đúng: Đúng: W cùng LAN với R nên là đích trực tiếp của khung Ethernet này.
- `[ĐẠI DIỆN]` (id:`b713745f` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p6`, `t3`])
  **Câu hỏi:** Máy A gửi gói tin tới B qua R1 rồi R2. Trên liên kết A → R1, địa chỉ MAC đích trong khung là địa chỉ của thiết bị nào?
  - A. Máy B, vì B là đích cuối của gói tin và là nơi nhận dữ liệu.
  - B. Bộ định tuyến R2, vì R2 là thiết bị trung gian gần máy B nhất.
  - C. Bộ định tuyến R1, vì R1 là nút kế tiếp trên chặng đầu. ✅
  - D. Địa chỉ quảng bá FF:FF:FF:FF:FF:FF của toàn bộ mạng cục bộ.
  - *Giải thích:* Đáp án đúng: Đúng: MAC đích là địa chỉ giao diện của nút kế tiếp R1 trên chặng đầu, trong khi địa chỉ IP đích vẫn là của B.
  - `[MỞ RỘNG của b713745f]` (id:`a0b96ec2` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p6`, `t3`])
    **Câu hỏi:** Xét hành trình máy A gửi gói tin tới máy B đi qua hai router liên tiếp: A → R1 → R2 → B. Trên liên kết giữa hai router R1 → R2, cặp địa chỉ (MAC nguồn, MAC đích) trong khung Ethernet là gì?
    - A. (MAC của A, MAC của B).
    - B. (MAC cổng ra của R1, MAC cổng vào của R2). ✅
    - C. (MAC cổng vào của R1, MAC của B).
    - D. (MAC của R2, MAC cổng ra của R1).
    - *Giải thích:* Đáp án đúng: Đúng: Trên liên kết R1 → R2, R1 đóng khung từ cổng ra của nó gửi tới cổng vào của R2.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t07__p4` (3 đại diện + 4 mở rộng)

Trong LAN, ARP phân giải IP → MAC bằng cách gửi gói ARP Request dạng Broadcast (`FF:FF:FF:FF:FF:FF`) và nhận ARP Reply dạng Unicast.

- `[ĐẠI DIỆN]` (id:`599a28c7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Trong ARP, gói Request và gói Reply thường được gửi theo cách nào?
  - A. Request gửi đơn hướng; Reply gửi quảng bá.
  - B. Request gửi quảng bá; Reply gửi đơn hướng về máy hỏi. ✅
  - C. Cả Request và Reply đều gửi quảng bá.
  - D. Cả Request và Reply đều gửi đa hướng tới một nhóm cố định.
  - *Giải thích:* Đáp án đúng: Đúng: Request được broadcast tới toàn LAN để tìm máy có IP cần phân giải, còn máy đó gửi Reply unicast về máy đã hỏi.
  - `[MỞ RỘNG của 599a28c7]` (id:`02e7b0d1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Máy B nhận được ARP Request hỏi đúng địa chỉ IP của mình từ máy A. ARP Reply được máy B gửi thế nào?
    - A. Broadcast tới mọi máy trong LAN, trường Target MAC được để trống.
    - B. Unicast tới router mặc định, trường Target MAC là MAC của gateway.
    - C. Unicast trực tiếp tới máy A, trường Target MAC là địa chỉ MAC của A. ✅
    - D. Multicast tới nhóm máy chủ DNS, trường Target MAC là MAC của server.
    - *Giải thích:* Đáp án đúng: Đúng, B biết MAC của A từ ARP Request nên gửi unicast về A.
  - `[MỞ RỘNG của 599a28c7]` (id:`c2ca74dd` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một máy chưa biết địa chỉ MAC của máy có IP 192.168.1.20 nên phát ARP Request. Trong gói ARP này, trường Destination Hardware Address và địa chỉ MAC đích của khung Ethernet lần lượt được đặt là gì?
    - A. Địa chỉ MAC của máy đích; FF:FF:FF:FF:FF:FF
    - B. FF:FF:FF:FF:FF:FF; 00:00:00:00:00:00
    - C. 00:00:00:00:00:00; FF:FF:FF:FF:FF:FF ✅
    - D. Địa chỉ MAC của máy nguồn; 00:00:00:00:00:00
    - *Giải thích:* Đáp án đúng: Đúng vì trường MAC đích trong ARP để trống dạng toàn 0, khung Ethernet gửi quảng bá.
  - `[MỞ RỘNG của 599a28c7]` (id:`dfa88bc7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** ARP trong LAN giải quyết việc gì và gửi yêu cầu thế nào?
    - A. Ánh xạ IP đã biết sang MAC; request broadcast, reply unicast. ✅
    - B. Ánh xạ MAC đã biết sang IP; request và reply đều broadcast.
    - C. Ánh xạ tên miền sang IP; request multicast, reply unicast.
    - D. Ánh xạ cổng TCP sang MAC; request unicast, reply broadcast.
    - *Giải thích:* Đáp án đúng: Đúng: ARP tìm địa chỉ MAC ứng với IP đích đã biết trong cùng LAN bằng Request Broadcast, rồi nhận Reply Unicast từ máy đích.
  - `[MỞ RỘNG của 599a28c7]` (id:`f4f6b5ea` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một máy dùng ARP trên Ethernet để xác định địa chỉ MAC ứng với một địa chỉ IPv4 đích. Trong gói ARP đó, cặp giá trị Hardware Type và Protocol Type là gì?
    - A. Hardware Type = 6, Protocol Type = 4.
    - B. Hardware Type = 0x0800, Protocol Type = 1.
    - C. Hardware Type = 1, Protocol Type = 0x0800. ✅
    - D. Hardware Type = 4, Protocol Type = 6.
    - *Giải thích:* Đáp án đúng: Đúng: Ethernet có mã 1 và IPv4 có mã 0x0800 trong gói ARP.
- `[ĐẠI DIỆN]` (id:`5e2a03b7` · diff:`medium` · type:`scenario_cli` · tier:`tier2` · neo:[`p13`, `p4`])
  **Câu hỏi:** Trong Wireshark, dấu hiệu nào phân biệt ARP Request với ARP Reply trong IPv4/Ethernet?
  - A. Request có opcode 2 và MAC đích Ethernet broadcast; Reply có opcode 1 và gửi unicast tới máy hỏi.
  - B. Request có opcode 1 và gửi unicast tới gateway; Reply có opcode 2 và MAC đích Ethernet broadcast.
  - C. Request dùng ICMP Type 8 tới broadcast; Reply dùng ICMP Type 0 và gửi unicast tới máy hỏi.
  - D. Request có opcode 1 và MAC đích Ethernet broadcast; Reply có opcode 2 và gửi unicast tới máy hỏi. ✅
  - *Giải thích:* Đáp án đúng: Đúng: ARP Request thường quảng bá để hỏi MAC; ARP Reply trả lời unicast cho máy đã hỏi. 💡 Nguyên lý gốc (Wireshark và phân tích gói tin): Phân biệt Capture Filter (cú pháp BPF áp dụng trước khi bắt như tcp port 80 , host 10.0.0.1 ) với Display Filter (cú pháp riêng của Wireshark lọc sau khi bắt như dns || http , tcp.port == 443 , ip.src == 192.168.1.10 ).
- `[ĐẠI DIỆN]` (id:`6dbe46ae` · diff:`easy` · type:`scenario_cli` · tier:`tier2` · neo:[`p13`, `p4`])
  **Câu hỏi:** PC1 (192.168.1.1/24) và PC2 (192.168.1.2/24) nối qua switch, bảng ARP của PC1 chưa có mục cho PC2. Điều gì xảy ra khi PC1 ping PC2 lần đầu?
  - A. PC1 phát DNS Query quảng bá trong subnet hỏi MAC của 192.168.1.2, nhận Reply rồi lưu ánh xạ.
  - B. PC1 phát ARP Request quảng bá hỏi MAC của 192.168.1.2, nhận Reply rồi lưu ánh xạ. ✅
  - C. PC1 gửi ICMP Echo tới MAC quảng bá và không cần học MAC riêng của PC2.
  - D. PC1 hỏi default gateway bằng ARP để gateway chuyển khung trực tiếp tới PC2.
  - *Giải thích:* Đáp án đúng: Đúng: Hai máy cùng subnet nên PC1 cần MAC của PC2 và dùng ARP để phân giải. 💡 Nguyên lý gốc (Lệnh chẩn đoán và khắc phục sự cố mạng): Xem kết nối & cổng đang mở (LISTENING, ESTABLISHED): dùng netstat -an (Windows/Linux) hoặc ss -tulnp (Linux hiện đại). Xem bảng IP–MAC dùng arp -a ; kiểm tra phân giải tên miền dùng nslookup hoặc dig .

### `[t4]` Bẫy thi thường gặp — `mmt_ch2_t07__t4` (1 đại diện + 1 mở rộng)

Không nói MAC nguồn/đích giữ nguyên qua router: IP giữ nguyên (trừ NAT), còn MAC thay đổi theo từng chặng.

- `[ĐẠI DIỆN]` (id:`6ed5e0bc` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Máy A gửi gói tin tới B qua R1 rồi R2. Khi khung đang đi trên liên kết R2 → B, địa chỉ IP nguồn của gói tin là gì?
  - A. Địa chỉ IP của R2.
  - B. Địa chỉ IP của B.
  - C. Địa chỉ IP của R1.
  - D. Địa chỉ IP của A. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Trong quá trình định tuyến thông thường, IP nguồn vẫn là A và IP đích vẫn là B; chỉ địa chỉ MAC được thay đổi theo từng chặng.
  - `[MỞ RỘNG của 6ed5e0bc]` (id:`ca4aff17` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Máy A gửi gói tin tới máy B qua R1 và R2 (không dùng NAT). So sánh trường thông tin trên liên kết đầu (A → R1) và liên kết cuối (R2 → B), phát biểu nào đúng?
    - A. Cặp (IP nguồn, IP đích) giữ nguyên từ đầu đến cuối; cặp (MAC nguồn, MAC đích) thay đổi theo từng chặng. ✅
    - B. Cặp (MAC nguồn, MAC đích) giữ nguyên từ đầu đến cuối; cặp (IP nguồn, IP đích) thay đổi theo từng chặng.
    - C. Cả cặp địa chỉ IP lẫn cặp địa chỉ MAC đều giữ nguyên không đổi qua hai router.
    - D. Cả IP nguồn lẫn IP đích đều bị đổi thành địa chỉ của R1 và R2 sau khi đi qua router.
    - *Giải thích:* Đáp án đúng: Đúng: IP định danh đầu-cuối (không đổi), MAC định danh chặng kế tiếp (đổi qua mỗi router).

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t07__p5` (1 đại diện + 1 mở rộng)

**Binary Exponential Backoff:** Sau lần xung đột thứ $m$ trong CSMA/CD, máy chọn ngẫu nhiên $K\in\{0,1,\dots,2^{\min(m,10)}-1\}$ và chờ $K$ khe thời gian (slot time) trước khi thử lại; số lần thử tối đa là 16. Khoảng chờ mở rộng theo lũy thừa của 2 giúp giảm xác suất các máy lại xung đột đồng thời.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4d6c9cf1` — Khi nhiều máy tính trong Ethernet half-duplex phát hiện xung đột (collision) và phát tín hiệu nhiễu (jam signal), thuật…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4d6c9cf1]` `id:a8d7cc7b` — Trong mạng Ethernet dùng hub, một trạm vừa gặp xung đột lần thứ 4 liên tiếp khi phát cùng một khung và đã gửi tín hiệu…

### `[t5]` Bẫy thi thường gặp — `mmt_ch2_t07__t5` (1 đại diện + 1 mở rộng)

Full-duplex không dùng CSMA/CD, jam signal hay backoff vì không có xung đột; các cơ chế này thuộc half-duplex.

- `[ĐẠI DIỆN]` (id:`fe5a99e3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p12`, `t5`])
  **Câu hỏi:** Một PC nối với switch bằng Ethernet full-duplex. Phát biểu nào đúng về việc truyền và nhận trên liên kết này?
  - A. PC truyền và nhận đồng thời được, không cần CSMA/CD trên liên kết này. ✅
  - B. PC phải phát jam signal trước mỗi lần gửi để xin quyền truyền dữ liệu.
  - C. PC phải chờ switch truyền xong rồi mới gửi theo cơ chế CSMA/CD.
  - D. PC chỉ được gửi dữ liệu đi mà không thể nhận dữ liệu về cùng lúc.
  - *Giải thích:* Đáp án đúng: Đúng: full-duplex có kênh gửi và kênh nhận tách biệt nên hai chiều diễn ra đồng thời, không xảy ra xung đột và không dùng CSMA/CD.
  - `[MỞ RỘNG của fe5a99e3]` (id:`38653a2e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p12`, `t5`])
    **Câu hỏi:** Một máy chủ nối tới switch nhưng cổng Ethernet bị ép ở chế độ half-duplex. Phát biểu nào đúng về hoạt động trên liên kết điểm-điểm này?
    - A. Máy chủ truyền và nhận đồng thời được, CSMA/CD bị tắt hoàn toàn trên liên kết.
    - B. Máy chủ chỉ nhận dữ liệu từ switch, không thể truyền dữ liệu lên switch được.
    - C. Máy chủ không truyền và nhận đồng thời, vẫn dùng CSMA/CD để xử lý va chạm. ✅
    - D. Máy chủ phải phát jam signal trước mỗi khung để xin quyền truyền dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: half-duplex truyền theo lượt trên kênh dùng chung nên vẫn cần CSMA/CD.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t07__p6` (5 đại diện + 5 mở rộng)

**IP đầu-cuối, MAC theo từng chặng:** Địa chỉ IP định danh logic nguồn và đích cuối để định tuyến qua nhiều mạng; địa chỉ MAC định danh giao diện trên một liên kết cụ thể. Khi router chuyển tiếp, **IP nguồn và IP đích được giữ nguyên** (trừ trường hợp NAT), nhưng router tháo khung cũ và tạo khung mới nên **MAC nguồn là giao diện ra của router, MAC đích là nút kế tiếp** trên chặng đó.

- `[ĐẠI DIỆN]` (id:`5d4c6c31` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Vì sao LAN Ethernet vẫn cần MAC khi đã có địa chỉ IP?
  - A. MAC định danh logic đầu-cuối để định tuyến; IP định danh giao diện để chuyển khung từng chặng trong LAN.
  - B. IP chỉ dùng trong Wi-Fi; MAC chỉ dùng để định tuyến qua nhiều router trên Internet toàn cầu.
  - C. IP định danh logic đầu-cuối để định tuyến; MAC định danh giao diện để chuyển khung từng chặng trong LAN. ✅
  - D. Card Ethernet không cần MAC; switch dùng cổng TCP để chuyển khung trong mạng LAN.
  - *Giải thích:* Đáp án đúng: Đúng: IP xác định máy đích trên toàn bộ đường đi để router định tuyến, trong khi MAC xác định giao diện nhận khung ở từng chặng LAN.
  - `[MỞ RỘNG của 5d4c6c31]` (id:`36f05308` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Hệ quả nào xảy ra nếu một thiết bị chuyển mạch (Switch) tầng 2 phải thay thế hoàn toàn bảng MAC bằng bảng địa chỉ IP để chuyển khung nội bộ?
    - A. Không thể hoạt động đúng với các giao thức tầng mạng khác ngoài IP như IPX/ARP hay môi trường LAN phi IP. ✅
    - B. Mọi máy trạm sẽ tự động tăng gấp đôi băng thông đường truyền cáp quang.
    - C. Địa chỉ IP sẽ vĩnh viễn cố định theo nhà sản xuất phần cứng card mạng NIC.
    - D. Không còn cần giao thức TCP ở tầng giao vận để kiểm soát tắc nghẽn đầu-cuối.
    - *Giải thích:* Đáp án đúng: Đúng: Tách địa chỉ MAC giúp tầng 2 độc lập với giao thức tầng 3 và xử lý cả bản tin trước khi có IP.
- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:6ed5e0bc` — Máy A gửi gói tin tới B qua R1 rồi R2. Khi khung đang đi trên liên kết R2 → B, địa chỉ IP nguồn của gói tin là gì?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 6ed5e0bc]` `id:ca4aff17` — Máy A gửi gói tin tới máy B qua R1 và R2 (không dùng NAT). So sánh trường thông tin trên liên kết đầu (A → R1) và liên…
- `[ĐẠI DIỆN]` (id:`8b7d7250` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Đặc điểm nào mô tả đúng địa chỉ MAC so với địa chỉ IP?
  - A. MAC là định danh logic toàn cục để định tuyến qua Internet.
  - B. MAC là định danh vật lý của giao diện trong phạm vi một liên kết cục bộ. ✅
  - C. MAC thay đổi mỗi khi máy mở một kết nối TCP mới tới một máy chủ khác.
  - D. MAC chỉ dùng để xác định tiến trình nhận dữ liệu trên máy đích cuối cùng.
  - *Giải thích:* Đáp án đúng: Đúng: MAC 48-bit gắn với giao diện mạng và chỉ có ý nghĩa chuyển khung trong phạm vi liên kết cục bộ.
  - `[MỞ RỘNG của 8b7d7250]` (id:`1133e23b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Khi bạn mang cùng một laptop từ mạng Wi-Fi ở trường học sang mạng LAN ở nhà, thông tin địa chỉ nào thường thay đổi và thông tin nào giữ nguyên (không tính MAC ngẫu nhiên hóa)?
    - A. Địa chỉ IP thay đổi theo mạng mới; địa chỉ MAC phần cứng trên card mạng giữ nguyên. ✅
    - B. Địa chỉ MAC phần cứng thay đổi theo subnet; địa chỉ IP giữ nguyên cố định.
    - C. Cả địa chỉ IP lẫn địa chỉ MAC phần cứng đều bị xóa khi rời khỏi mạng cũ.
    - D. Cả hai địa chỉ đều chỉ có ý nghĩa trong phạm vi một tiến trình trình duyệt web.
    - *Giải thích:* Đáp án đúng: Đúng: Chuyển mạng sẽ nhận IP mới phù hợp prefix của mạng mới, còn MAC gốc gắn liền với NIC.
- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:b713745f` — Máy A gửi gói tin tới B qua R1 rồi R2. Trên liên kết A → R1, địa chỉ MAC đích trong khung là địa chỉ của thiết bị nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của b713745f]` `id:a0b96ec2` — Xét hành trình máy A gửi gói tin tới máy B đi qua hai router liên tiếp: A → R1 → R2 → B. Trên liên kết giữa hai router…
- `[ĐẠI DIỆN]` (id:`ca385768` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Vì sao chỉ dùng địa chỉ IP là chưa đủ để chuyển datagram qua từng liên kết trên đường đi?
  - A. Vì IP chỉ xác định đầu cuối liên mạng, còn mỗi liên kết cần địa chỉ tầng liên kết để tới nút kế tiếp. ✅
  - B. Vì địa chỉ IP không thể xuất hiện trong gói tin khi gói tin đi qua bộ định tuyến trung gian.
  - C. Vì mọi liên kết trên đường đi đều bắt buộc dùng cùng một địa chỉ MAC quảng bá cho khung.
  - D. Vì tầng Mạng không tham gia định tuyến datagram giữa các mạng khác nhau trên đường đi.
  - *Giải thích:* Đáp án đúng: Đúng: IP xác định máy đích cuối trên liên mạng, còn MAC xác định giao diện của nút kế tiếp trên từng liên kết cụ thể.
  - `[MỞ RỘNG của ca385768]` (id:`9827bde4` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Giả sử máy nguồn A biết địa chỉ IP của máy B nằm ở mạng khác nhưng chưa biết địa chỉ MAC của cổng mặc định (Default Gateway). Điều gì xảy ra ngay trước khi A đóng khung Ethernet gửi đi?
    - A. Máy A phát gói ARP Request để tìm MAC của Default Gateway rồi mới đóng khung. ✅
    - B. Máy A phát gói ARP Request xuyên qua các router để hỏi MAC của máy đích B.
    - C. Máy A bỏ trống trường MAC đích vì tầng mạng đã có sẵn địa chỉ IP của máy B.
    - D. Máy A dùng địa chỉ IP của máy B đặt thẳng vào trường MAC nguồn của khung.
    - *Giải thích:* Đáp án đúng: Đúng: ARP chỉ hoạt động trong cùng miền quảng bá nên A hỏi MAC của router cổng mặc định.

### `[t6]` Bẫy thi thường gặp — `mmt_ch2_t07__t6` (1 đại diện + 1 mở rộng)

1000BASE-T dùng đồng thời cả bốn cặp dây, mỗi cặp khoảng 250 Mbps, thay vì chỉ hai cặp như 100BASE-TX.

- `[ĐẠI DIỆN]` (id:`ae38e2e8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`, `t6`])
  **Câu hỏi:** 1000BASE-T đạt 1000 Mbps trên cáp xoắn đôi Cat5e/Cat6 bằng cách nào?
  - A. Giới hạn mọi khung Ethernet ở tối đa 64 byte.
  - B. Dùng hai cặp dây như 100Base-TX nhưng bỏ kiểm tra CRC.
  - C. Dùng một cặp dây duy nhất với xung nhịp 1 GHz.
  - D. Truyền song công đồng thời trên cả bốn cặp dây xoắn. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Cả bốn cặp dây đều truyền song công đồng thời, mỗi cặp đóng góp khoảng 250 Mbps để đạt tổng 1000 Mbps.
  - `[MỞ RỘNG của ae38e2e8]` (id:`6eda862a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`, `t6`])
    **Câu hỏi:** Một máy tính nối cáp Cat6 đạt ổn định 100 Mbps, nhưng khi ép liên kết lên 1 Gbps thì không thiết lập được, dù hai cặp dây dùng cho 100BASE-TX vẫn tốt. Nguyên nhân nào phù hợp nhất với cách hoạt động của 1000BASE-T?
    - A. 1000BASE-T vẫn chỉ dùng hai cặp dây, nên lỗi chủ yếu do khung Ethernet vượt quá giới hạn 64 byte tối thiểu.
    - B. 1000BASE-T dùng đồng thời cả bốn cặp dây hai chiều, nên một cặp còn lại bị lỗi cũng ngăn liên kết gigabit. ✅
    - C. 1000BASE-T dùng một cặp dây duy nhất ở 1 GHz, nên lỗi chủ yếu do xung nhịp không đồng bộ với switch.
    - D. 1000BASE-T bỏ qua việc kiểm tra lỗi để tăng tốc, nên lỗi chủ yếu do switch từ chối các khung không có CRC.
    - *Giải thích:* Đáp án đúng: Đúng: cả bốn cặp cùng truyền hai chiều để đạt 1 Gbps.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch2_t07__p7` (1 đại diện + 1 mở rộng)

**Đích ngoài mạng cục bộ:** Máy gửi dùng địa chỉ IP đích cuối trong gói IP, nhưng ARP broadcast không xuyên qua router nên không thể tìm trực tiếp MAC của máy đích ở xa. Thay vào đó, máy gửi ARP để tìm MAC của **default gateway** và đặt MAC đó làm địa chỉ đích của khung đầu tiên.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:7b4ae962` — Trong bốn trường hợp sử dụng ARP kinh điển, khi một máy tính ở LAN A cần gửi gói tin tới một máy chủ ở tận LAN B qua Ro…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 7b4ae962]` `id:6ef32125` — Router R nhận từ mạng WAN một gói IP gửi tới máy trạm W thuộc LAN mà R trực tiếp nối vào. Khi đóng gói thành khung Ethe…

### `[p8]` Nguyên lý cốt lõi — `mmt_ch2_t07__p8` (1 đại diện + 0 mở rộng)

**FCS thuộc từng chặng:** Switch store-and-forward kiểm tra FCS và loại bỏ khung lỗi, nhưng không đóng gói lại gói IP. Router kiểm tra khung đến, lấy gói IP ra, rồi đóng gói vào khung của liên kết tiếp theo với header MAC và **FCS mới**.

- `[ĐẠI DIỆN]` (id:`80c13fc9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Khi khung Ethernet qua switch store-and-forward rồi qua router, trường FCS/CRC được xử lý thế nào?
  - A. Ethernet không dùng FCS qua switch; chỉ router mới thêm FCS khi khung rời khỏi mạng LAN.
  - B. Switch tính lại FCS với payload mới; router giữ nguyên khung/FCS cũ cho mọi chặng tiếp theo trên đường đi.
  - C. Switch xóa địa chỉ IP để ghi đè FCS; router khôi phục IP từ trường FCS ở cuối khung.
  - D. Switch lưu khung, kiểm FCS rồi chuyển tiếp nguyên vẹn; router tạo khung/FCS mới cho chặng sau. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Switch kiểm tra FCS rồi chuyển tiếp khung trong cùng LAN; router tách gói IP và tạo khung tầng liên kết cùng FCS mới cho chặng kế tiếp.

### `[p9]` Nguyên lý cốt lõi — `mmt_ch2_t07__p9` (0 đại diện + 0 mở rộng)

**TTL và traceroute:** Mỗi router giảm TTL của gói IP ít nhất 1; nếu TTL về 0, router loại bỏ gói và gửi **ICMP Time Exceeded (Type 11)** về nguồn. Traceroute gửi các gói thăm dò với TTL lần lượt bằng $1,2,3,\dots$ để buộc từng router trên đường đi trả ICMP Time Exceeded, từ đó suy ra địa chỉ các chặng.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p10]` Nguyên lý cốt lõi — `mmt_ch2_t07__p10` (1 đại diện + 1 mở rộng)

**Miền quảng bá:** Switch phát tràn khung broadcast tới mọi cổng trong cùng miền quảng bá/VLAN, trừ cổng nhận khung. Router là ranh giới của miền quảng bá và **không chuyển tiếp broadcast tầng 2** sang mạng khác.

- `[ĐẠI DIỆN]` (id:`ba106dd7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p10`])
  **Câu hỏi:** Khung có MAC đích `FF:FF:FF:FF:FF:FF` trong LAN dùng switch được xử lý thế nào?
  - A. Router chuyển tiếp khung broadcast đi khắp Internet toàn cầu.
  - B. Switch hủy khung vì địa chỉ broadcast bị coi là không hợp lệ.
  - C. Mọi trạm khác trong cùng miền quảng bá nhận và xử lý khung. ✅
  - D. Chỉ máy được gán cố định MAC toàn F mới nhận và xử lý khung.
  - *Giải thích:* Đáp án đúng: Đúng: Đây là địa chỉ broadcast, switch chuyển khung tới các cổng còn lại để mọi trạm trong cùng miền quảng bá đều nhận.
  - `[MỞ RỘNG của ba106dd7]` (id:`95c092cc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p10`])
    **Câu hỏi:** Một máy trạm trong LAN Ethernet nhận được khung có MAC đích là địa chỉ unicast của máy khác, không phải broadcast hay multicast mà nó đã đăng ký. Trong chế độ hoạt động thông thường, NIC của máy trạm xử lý khung này thế nào?
    - A. Chuyển khung lên tầng mạng để giao thức IP kiểm tra lại địa chỉ đích.
    - B. Loại bỏ khung tại tầng liên kết và không chuyển dữ liệu lên tầng trên. ✅
    - C. Gửi trả khung về switch để switch tra bảng và chuyển tới đúng máy đích.
    - D. Lưu khung trong bộ đệm của NIC cho tới khi địa chỉ MAC của máy thay đổi.
    - *Giải thích:* Đáp án đúng: Đúng, MAC đích không thuộc máy nhận nên NIC loại bỏ khung ở tầng liên kết.

### `[p11]` Nguyên lý cốt lõi — `mmt_ch2_t07__p11` (1 đại diện + 1 mở rộng)

**1000BASE-T:** Truyền song công đồng thời trên **cả bốn cặp dây xoắn**, mỗi cặp đảm nhiệm khoảng $250\text{ Mbps}$, tổng cộng $1000\text{ Mbps}$; không phải chỉ dùng một cặp để gửi và một cặp để nhận như 100BASE-TX.

- ↪ *(Xem đầy đủ tại `t6`)* `[ĐẠI DIỆN]` `id:ae38e2e8` — 1000BASE-T đạt 1000 Mbps trên cáp xoắn đôi Cat5e/Cat6 bằng cách nào?
  - ↪ *(Xem đầy đủ tại `t6`)* `[MỞ RỘNG của ae38e2e8]` `id:6eda862a` — Một máy tính nối cáp Cat6 đạt ổn định 100 Mbps, nhưng khi ép liên kết lên 1 Gbps thì không thiết lập được, dù hai cặp d…

### `[p12]` Nguyên lý cốt lõi — `mmt_ch2_t07__p12` (1 đại diện + 1 mở rộng)

**Half-duplex và full-duplex:** Ethernet full-duplex điểm-điểm, thường giữa máy và switch, cho phép gửi và nhận đồng thời nên **không dùng CSMA/CD và không xảy ra xung đột**. Jam signal chỉ được gửi khi phát hiện xung đột trong half-duplex để bảo đảm mọi máy đều nhận biết xung đột trước khi backoff.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:fe5a99e3` — Một PC nối với switch bằng Ethernet full-duplex. Phát biểu nào đúng về việc truyền và nhận trên liên kết này?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của fe5a99e3]` `id:38653a2e` — Một máy chủ nối tới switch nhưng cổng Ethernet bị ép ở chế độ half-duplex. Phát biểu nào đúng về hoạt động trên liên kế…

### `[p13]` Nguyên lý cốt lõi — `mmt_ch2_t07__p13` (2 đại diện + 0 mở rộng)

**Chi tiết hoạt động ARP (EtherType `0x0806`):** (1) Máy gửi kiểm tra **ARP Cache** cục bộ (mỗi mục có thời hạn TTL tự xóa); (2) Nếu chưa có, phát gói **ARP Request** dạng **Broadcast** (Dst MAC = `FF:FF:FF:FF:FF:FF`); (3) Chỉ máy trùng IP đích mới cập nhật cache và trả **ARP Reply** dạng **Unicast** kèm MAC; (4) Nếu IP đích ở mạng khác, máy gửi dùng ARP hỏi MAC của **Default Gateway**.

- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:5e2a03b7` — Trong Wireshark, dấu hiệu nào phân biệt ARP Request với ARP Reply trong IPv4/Ethernet?
- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:6dbe46ae` — PC1 (192.168.1.1/24) và PC2 (192.168.1.2/24) nối qua switch, bảng ARP của PC1 chưa có mục cho PC2. Điều gì xảy ra khi P…

### `[p14]` Nguyên lý cốt lõi — `mmt_ch2_t07__p14` (1 đại diện + 4 mở rộng)

**Quy tắc tính byte đệm (Padding) khung Ethernet II:** Khung tối thiểu $64\text{ B}$ gồm $14\text{ B}$ Header + Payload + $4\text{ B}$ FCS $\Rightarrow$ Payload tối thiểu $46\text{ B}$. Nếu gói IP có kích thước $L_{IP} < 46\text{ B}$, tầng Liên kết chèn thêm $\text{Padding} = 46 - L_{IP}\text{ byte}$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:238c663c` — Một host Ethernet nhận 42 byte dữ liệu từ tầng trên. Cần thêm bao nhiêu byte đệm vào trường dữ liệu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 238c663c]` `id:791bef54` — Một host Ethernet nhận 31 byte dữ liệu từ tầng trên. Cần thêm bao nhiêu byte đệm vào trường dữ liệu để khung đạt kích t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 238c663c]` `id:e1ed59db` — Một ứng dụng chuyển xuống tầng liên kết dữ liệu một gói tin dài 18 byte để đóng khung Ethernet. Trường dữ liệu của khun…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 247aafd1]` `id:20bcac0e` — Khi dữ liệu tầng mạng đóng gói vào khung Ethernet chuẩn IEEE 802.3 chỉ dài $20\text{ byte}$, kích thước phần đệm (Paddi…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e620bc98]` `id:947f9a2f` — Một máy gửi 28 byte dữ liệu tầng trên trong khung Ethernet chuẩn không gắn thẻ VLAN. Cần chèn bao nhiêu byte đệm (paddi…

---

## 5.8. Switch và chuyển mạch LAN

- **`topic_id`:** `mmt_ch2_t08` · **`topic` (tên chuẩn DB):** `Switch và chuyển mạch LAN` · **Blocks:** 12

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t08__f1` (1 đại diện + 1 mở rộng)

| Thiết bị trung tâm ($k$ cổng) | Tầng OSI | Số miền xung đột | Số miền quảng bá |
| --- | --- | --- | --- |
| Repeater / Hub ($k$ cổng) | Tầng 1 | $1$ | $1$ |
| Switch ($k$ cổng) | Tầng 2 | $k$ | $1$ |
| Router ($k$ cổng nối $k$ mạng) | Tầng 3 | $k$ | $k$ |

| Chế độ switch | Thời điểm bắt đầu chuyển tiếp | Kiểm tra CRC toàn khung |
| --- | --- | --- |
| Store-and-forward | Sau khi nhận toàn bộ khung | Có |
| Cut-through | Sau khi đọc MAC đích | Không |
| Fragment-free | Sau 64 byte đầu tiên | Không |

- `[ĐẠI DIỆN]` (id:`5130693a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`])
  **Câu hỏi:** Ba LAN cùng có 8 máy, trung tâm lần lượt là hub, switch và router 8 cổng nối các mạng riêng. Số miền xung đột tương ứng là gì?
  - A. Hub: 1; switch: 8; router: 8 miền xung đột ✅
  - B. Hub: 1; switch: 1; router: 8 miền xung đột
  - C. Hub: 8; switch: 1; router: 1 miền xung đột
  - D. Hub: 8; switch: 8; router: 1 miền xung đột
  - *Giải thích:* Đáp án đúng: Hub gộp mọi cổng vào một miền xung đột. Mỗi cổng của switch và router là một miền xung đột riêng, nên với 8 cổng ta có 8 miền.
  - `[MỞ RỘNG của 5130693a]` (id:`ecdeeead` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`])
    **Câu hỏi:** Một phòng máy có switch: 6 máy nối qua một hub rồi hub nối vào một cổng switch, 5 máy còn lại nối trực tiếp vào 5 cổng switch khác. Tổng số miền xung đột trong mạng là bao nhiêu?
    - A. 2 miền xung đột
    - B. 6 miền xung đột ✅
    - C. 7 miền xung đột
    - D. 11 miền xung đột
    - *Giải thích:* Đáp án đúng: Đúng vì đoạn hub là 1 miền xung đột, cộng với 5 liên kết máy–switch riêng biệt thành 6 miền.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t08__p1` (6 đại diện + 9 mở rộng)

Tổng hợp thiết bị mạng tầng 1–2: **NIC** (card mạng giao tiếp vật lý, mang địa chỉ MAC 48-bit), **Repeater** (Tầng 1, khuếch đại tín hiệu điện/quang kéo dài cự ly), **Hub** (Tầng 1, repeater nhiều cổng — toàn bộ cổng chung 1 miền xung đột và 1 miền quảng bá), **Access Point (AP)** (cầu nối chuyển khung giữa mạng không dây Wi-Fi CSMA/CA và mạng LAN có dây), **Bridge / Switch** (Tầng 2, học bảng MAC và chuyển khung đúng cổng).

- `[ĐẠI DIỆN]` (id:`4ef8b736` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t2`])
  **Câu hỏi:** Mô tả nào đúng về repeater/hub, bridge và switch?
  - A. Bridge luôn nhanh và nhiều cổng hơn mọi switch hiện đại trong LAN.
  - B. Switch không học MAC nên luôn flood như hub ra mọi cổng.
  - C. Hub lọc theo IP ở tầng 3; switch chỉ khuếch đại điện áp tầng 1.
  - D. Hub khuếch đại ở tầng 1; bridge/switch lọc mọi khung theo MAC ở tầng 2. ✅
  - *Giải thích:* Đáp án đúng: Hub chỉ lặp lại tín hiệu ở tầng 1, trong khi bridge và switch đọc địa chỉ MAC ở tầng 2 để lọc hoặc chuyển tiếp khung tới đúng cổng.
  - `[MỞ RỘNG của 4ef8b736]` (id:`52a3985e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t2`])
    **Câu hỏi:** Một switch vừa khởi động, bảng MAC còn trống. Máy A gửi khung unicast tới máy B qua switch. Switch sẽ xử lý khung này như thế nào?
    - A. Hủy khung vì chưa biết cổng ra, đồng thời gửi yêu cầu ARP tới máy B để học địa chỉ MAC đích.
    - B. Chỉ gửi khung trở lại cổng của máy A để máy A tự tìm đường khác tới máy B trong mạng LAN.
    - C. Học địa chỉ MAC nguồn của máy A, rồi phát khung ra mọi cổng còn lại trừ cổng đã nhận khung. ✅
    - D. Chuyển khung lên tầng 3, tra bảng định tuyến IP rồi gửi tới mạng chứa địa chỉ IP của máy B.
    - *Giải thích:* Đáp án đúng: Đúng: học MAC nguồn và flood khi chưa biết MAC đích.
- `[ĐẠI DIỆN]` (id:`8bc1b289` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t2`])
  **Câu hỏi:** Phân biệt đúng chức năng giữa **NIC**, **Repeater/Hub** và **Switch** trong mạng LAN là gì?
  - A. NIC mang MAC giao tiếp vật lý; Repeater/Hub khuếch đại bit; Switch học MAC chuyển khung. ✅
  - B. NIC định tuyến liên mạng; Repeater/Hub học bảng MAC; Switch chỉ khuếch đại điện áp.
  - C. NIC chỉ hoạt động ở tầng 7; Repeater/Hub tạo VPN; Switch phân giải tên miền DNS.
  - D. Cả ba thiết bị đều hoạt động ở tầng Mạng và ra quyết định dựa trên địa chỉ IP.
  - *Giải thích:* Đáp án đúng: NIC là giao diện mạng của máy và mang địa chỉ MAC; Repeater/Hub tầng 1 lặp lại tín hiệu, còn Switch tầng 2 học bảng MAC để chuyển khung đúng cổng.
  - `[MỞ RỘNG của 8bc1b289]` (id:`208814c1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t2`])
    **Câu hỏi:** Trong phòng lab, máy A gửi khung unicast tới máy B. Khi dùng Switch, máy C không nhận được bản sao khung; khi thay Switch bằng Hub, máy C lại nhận được tín hiệu của khung đó. Giải thích nào đúng về sự khác biệt này?
    - A. Hub học địa chỉ MAC nguồn rồi chuyển khung tới cổng của B, còn Switch lặp tín hiệu vật lý ra mọi cổng nên máy C nhận được khung.
    - B. Card mạng của máy C tự tạo bảng MAC cho toàn mạng khi dùng Hub, còn Switch yêu cầu mọi máy nhận và xử lý mọi khung unicast.
    - C. Switch học MAC nguồn, tra MAC đích để chuyển khung tới cổng của B; Hub chỉ lặp tín hiệu ra mọi cổng nên máy C cũng nhận được. ✅
    - D. Switch định tuyến khung dựa trên địa chỉ IP của máy B, còn Hub phân giải địa chỉ MAC của máy C rồi gửi bản sao tới riêng máy C.
    - *Giải thích:* Đáp án đúng: Đúng vì Switch chuyển khung có chọn lọc theo bảng MAC, còn Hub lặp tín hiệu tới mọi cổng.
- `[ĐẠI DIỆN]` (id:`bac76d71` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một switch nối 4 máy tính, mỗi máy ở một cổng riêng và không chia VLAN. Mô hình có bao nhiêu miền xung đột và miền quảng bá?
  - A. 1 miền xung đột và 4 miền quảng bá.
  - B. 4 miền xung đột và 1 miền quảng bá. ✅
  - C. 4 miền xung đột và 4 miền quảng bá.
  - D. 1 miền xung đột và 1 miền quảng bá.
  - *Giải thích:* Đáp án đúng: Đúng: 4 cổng tạo 4 miền xung đột, nhưng không chia VLAN nên chỉ có 1 miền quảng bá.
  - `[MỞ RỘNG của bac76d71]` (id:`4cf41846` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một switch nối 18 máy tính, mỗi máy ở một cổng riêng. Các máy được chia đều vào 3 VLAN, mỗi VLAN có 6 máy. Mô hình có bao nhiêu miền xung đột và miền quảng bá?
    - A. 6 miền xung đột và 3 miền quảng bá.
    - B. 18 miền xung đột và 1 miền quảng bá.
    - C. 18 miền xung đột và 3 miền quảng bá. ✅
    - D. 18 miền xung đột và 6 miền quảng bá.
    - *Giải thích:* Đáp án đúng: Đúng: 18 cổng máy tạo 18 miền xung đột và 3 VLAN tạo 3 miền quảng bá.
  - `[MỞ RỘNG của bac76d71]` (id:`c5d72ed2` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Hai switch được nối với nhau bằng một liên kết. Switch thứ nhất nối 5 máy tính, switch thứ hai nối 3 máy tính; mỗi máy dùng một cổng riêng và toàn mạng không chia VLAN. Mô hình có bao nhiêu miền xung đột và miền quảng bá?
    - A. 7 miền xung đột và 1 miền quảng bá.
    - B. 8 miền xung đột và 2 miền quảng bá.
    - C. 9 miền xung đột và 1 miền quảng bá. ✅
    - D. 9 miền xung đột và 2 miền quảng bá.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi liên kết điểm–điểm là một miền xung đột, còn broadcast lan qua cả hai switch.
  - `[MỞ RỘNG của bac76d71]` (id:`c7bb220f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một switch có 6 cổng nối với 6 máy tính và được chia thành 2 VLAN, mỗi VLAN gồm 3 máy. Switch này tạo ra bao nhiêu miền xung đột và miền quảng bá?
    - A. 6 miền xung đột và 1 miền quảng bá
    - B. 6 miền xung đột và 2 miền quảng bá ✅
    - C. 2 miền xung đột và 2 miền quảng bá
    - D. 1 miền xung đột và 2 miền quảng bá
    - *Giải thích:* Đáp án đúng: Đúng vì mỗi cổng là một miền xung đột và mỗi VLAN là một miền quảng bá.
- `[ĐẠI DIỆN]` (id:`c8877c54` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Thiết bị nào cho phép các thiết bị Wi-Fi kết nối vào mạng LAN có dây và đóng vai trò chuyển tiếp khung ở tầng Liên kết dữ liệu?
  - A. Access Point (AP). ✅
  - B. Repeater quang.
  - C. Hub thụ động.
  - D. Cáp xoắn đôi UTP.
  - *Giải thích:* Đáp án đúng: Đúng: Access Point là cầu nối tầng 2 giữa mạng Wi-Fi và LAN có dây, nhận khung từ môi trường không dây rồi chuyển tiếp sang phía Ethernet và ngược lại.
  - `[MỞ RỘNG của c8877c54]` (id:`0d00d35d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một văn phòng, máy tính xách tay kết nối Wi-Fi cần truy cập máy chủ cắm cáp trong cùng mạng LAN. Thiết bị nào tiếp nhận khung IEEE 802.11 và chuyển tiếp sang Ethernet có dây ở tầng Liên kết dữ liệu mà không thực hiện định tuyến IP?
    - A. Bộ định tuyến biên của mạng
    - B. Hub Ethernet thụ động nhiều cổng
    - C. Điểm truy cập không dây (AP) ✅
    - D. Bộ lặp tín hiệu quang đường dài
    - *Giải thích:* Đáp án đúng: Đúng vì AP kết nối trạm không dây vào hệ thống phân phối có dây và chuyển tiếp khung ở tầng Liên kết dữ liệu.
  - `[MỞ RỘNG của c8877c54]` (id:`47b3d1b6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong văn phòng, laptop kết nối Wi-Fi cần truy cập máy in nối cáp Ethernet vào switch. Thiết bị nào trực tiếp chuyển frame giữa môi trường không dây và mạng có dây để hai thiết bị liên lạc được với nhau?
    - A. Bộ lặp Repeater dùng để khuếch đại tín hiệu trên đoạn cáp Ethernet.
    - B. Máy chủ DHCP dùng để cấp địa chỉ IP tự động cho các máy trạm.
    - C. Điểm truy cập Access Point (AP) nối WLAN với mạng Ethernet có dây. ✅
    - D. Cổng console của switch dùng để cấu hình và quản trị thiết bị mạng.
    - *Giải thích:* Đáp án đúng: Đúng, AP trực tiếp kết nối mạng không dây với mạng có dây.
- `[ĐẠI DIỆN]` (id:`f0e79a4a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** NIC hoạt động chủ yếu ở tầng OSI nào và địa chỉ vật lý chuẩn dài bao nhiêu?
  - A. Tầng 7, giao tiếp tầng 4; địa chỉ dài 128 bit (16 byte).
  - B. Tầng 4, giao tiếp tầng 3; địa chỉ dài 16 bit (2 byte).
  - C. Tầng 3, giao tiếp tầng 2; địa chỉ dài 32 bit (4 byte).
  - D. Tầng 2, giao tiếp tầng 1; MAC dài 48 bit (6 byte). ✅
  - *Giải thích:* Đáp án đúng: NIC xử lý khung ở tầng 2, giao tiếp tín hiệu với tầng 1 và mang địa chỉ MAC chuẩn dài 48 bit, tức 6 byte.
  - `[MỞ RỘNG của f0e79a4a]` (id:`e8285a9a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một switch Ethernet nhận một frame unicast có địa chỉ MAC đích chưa có trong bảng chuyển mạch. Switch sẽ xử lý frame này như thế nào?
    - A. Chỉ gửi frame ngược lại cổng đã nhận frame để máy gửi tự tìm đường đi.
    - B. Loại bỏ frame và yêu cầu máy gửi phát lại bằng địa chỉ IP của máy đích.
    - C. Gửi frame ra mọi cổng trừ cổng nhận, đồng thời học địa chỉ MAC nguồn. ✅
    - D. Chuyển frame lên router để router quyết định cổng ra bên trong mạng LAN.
    - *Giải thích:* Đáp án đúng: Đúng: đây là cơ chế flooding đối với unknown unicast frame.
- `[ĐẠI DIỆN]` (id:`f83db421` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p5`])
  **Câu hỏi:** Switch tầng 2 thông thường có thay hoàn toàn router trong mạng nhiều lớp IP và cần Internet không?
  - A. Không, vì switch chỉ nối tối đa hai máy còn router nối bốn máy.
  - B. Có, nếu tắt bảng MAC để switch định tuyến gói IP giữa các mạng.
  - C. Không, switch chuyển khung trong LAN; router định tuyến IP giữa các mạng. ✅
  - D. Có, vì switch chạy Dijkstra để định tuyến qua Internet toàn cầu.
  - *Giải thích:* Đáp án đúng: Switch tầng 2 chuyển khung theo MAC trong một LAN, còn router tầng 3 định tuyến gói IP giữa các mạng khác nhau và ra Internet.
  - `[MỞ RỘNG của f83db421]` (id:`3df4d7cd` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p5`])
    **Câu hỏi:** Hai máy cắm vào cùng một switch tầng 2 nhưng thuộc hai mạng IP khác nhau và không có router. Vì sao chúng vẫn không trao đổi được gói IP trực tiếp với nhau?
    - A. Vì switch tầng 2 sẽ tự cấp địa chỉ IP mới để hai máy thuộc cùng một mạng con.
    - B. Vì switch tầng 2 chỉ chuyển khung theo MAC, không định tuyến IP giữa hai mạng. ✅
    - C. Vì switch tầng 2 chặn mọi khung Ethernet khi hai máy dùng địa chỉ MAC khác nhau.
    - D. Vì switch tầng 2 chỉ hoạt động khi hai máy kết nối trực tiếp bằng cáp chéo nhau.
    - *Giải thích:* Đáp án đúng: Đúng: switch xử lý khung ở tầng 2, còn định tuyến giữa các mạng IP thuộc tầng 3.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t08__t1` (2 đại diện + 5 mở rộng)

Nhầm Switch học bảng MAC bằng MAC đích — Switch luôn học bằng **MAC nguồn** và chuyển tiếp dựa vào **MAC đích**.

- `[ĐẠI DIỆN]` (id:`4a93e6f2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Bảng địa chỉ MAC (MAC Table) của một Switch tầng 2 được xây dựng bằng cách nào trong hoạt động thông thường?
  - A. Tự động học từ MAC nguồn và cổng đến của frame. ✅
  - B. Nhập thủ công từng địa chỉ MAC bởi quản trị viên.
  - C. Truy vấn máy chủ DNS để lấy vị trí từng máy tính.
  - D. Trích xuất từ trường TTL trong header gói tin IP.
  - *Giải thích:* Đáp án đúng: Mỗi frame đến giúp switch ghi nhớ MAC nguồn gắn với cổng nhận frame, từ đó bảng MAC được tự động hình thành và cập nhật.
  - `[MỞ RỘNG của 4a93e6f2]` (id:`2e1cb0ee` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một switch nhận frame từ máy A qua cổng 2. Để học vị trí của A, switch sử dụng thông tin nào trong frame?
    - A. Địa chỉ MAC nguồn và cổng nhận frame. ✅
    - B. Địa chỉ IP đích và độ dài payload.
    - C. Địa chỉ MAC đích và cổng nguồn TCP.
    - D. Số thứ tự TCP và giá trị TTL.
    - *Giải thích:* Đáp án đúng: Switch ghi vào bảng MAC cặp gồm MAC nguồn của A và cổng 2, nơi frame vừa đi vào. Đây là cơ chế học địa chỉ ở tầng 2.
  - `[MỞ RỘNG của 4a93e6f2]` (id:`5d4ddc2e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một máy tính từng được Switch ghi nhận ở cổng 3, sau đó được chuyển sang cổng 7 và gửi frame đầu tiên từ vị trí mới. Switch tầng 2 sẽ xử lý mục địa chỉ MAC của máy này như thế nào?
    - A. Giữ nguyên cổng 3 cho đến khi mục đó hết thời gian lão hóa.
    - B. Xóa toàn bộ bảng MAC rồi học lại vị trí của mọi máy tính.
    - C. Cập nhật mục của MAC đó sang cổng 7 ngay khi nhận frame. ✅
    - D. Chuyển frame tới router để router xác định lại vị trí máy.
    - *Giải thích:* Đáp án đúng: Đúng vì Switch dùng MAC nguồn của frame và cổng vào để học hoặc cập nhật vị trí máy.
  - `[MỞ RỘNG của 4a93e6f2]` (id:`94782b27` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `t1`])
    **Câu hỏi:** Switch đã biết máy B nối ở cổng 3. Khi máy A gửi một khung unicast có MAC đích là B vào cổng 1, switch sẽ xử lý khung này như thế nào?
    - A. Phát khung ra mọi cổng trừ cổng 1 để bảo đảm B nhận được.
    - B. Chuyển khung tới router gần nhất để router định tuyến tới B.
    - C. Chỉ chuyển khung ra cổng 3 theo thông tin trong bảng MAC. ✅
    - D. Hủy khung vì switch không xử lý các khung unicast trong LAN.
    - *Giải thích:* Đáp án đúng: Đúng: switch dùng bảng MAC để chuyển khung tới đúng cổng của B.
  - `[MỞ RỘNG của 4a93e6f2]` (id:`9c95c2cb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Máy B trước đây nối vào cổng 4 của switch, sau đó được chuyển sang cổng 7 và gửi frame đầu tiên từ vị trí mới. Switch xử lý mục địa chỉ MAC của B trong bảng chuyển mạch như thế nào?
    - A. Giữ nguyên mục của B ở cổng 4 và bỏ qua frame mới nhận.
    - B. Xóa hẳn mục của B và luôn phát tán mọi frame gửi tới B.
    - C. Cập nhật mục của B thành cổng 7 theo cổng nhận frame mới. ✅
    - D. Lưu đồng thời cổng 4 và cổng 7 cho cùng địa chỉ MAC của B.
    - *Giải thích:* Đáp án đúng: Đúng, switch cập nhật bảng MAC dựa trên địa chỉ MAC nguồn và cổng nhận frame.
- `[ĐẠI DIỆN]` (id:`71696e96` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Switch quyết định cổng ra của một khung dựa vào trường nào?
  - A. Địa chỉ IP đích trong gói tin mạng
  - B. Địa chỉ MAC đích trong khung Ethernet ✅
  - C. Địa chỉ MAC nguồn trong khung Ethernet
  - D. Số cổng TCP đích trong đoạn dữ liệu
  - *Giải thích:* Đáp án đúng: Switch tra bảng MAC bằng địa chỉ MAC đích; nếu đã biết vị trí đích, nó chuyển khung ra đúng cổng tương ứng.
  - `[MỞ RỘNG của 71696e96]` (id:`ecaeac5c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một switch nhận khung Ethernet qua cổng 3 và địa chỉ MAC nguồn của khung chưa có trong bảng MAC. Switch sẽ cập nhật bảng MAC như thế nào?
    - A. Ghi địa chỉ MAC đích của khung gắn với cổng 3
    - B. Ghi địa chỉ MAC nguồn của khung gắn với mọi cổng khác
    - C. Ghi địa chỉ MAC nguồn của khung gắn với cổng 3 ✅
    - D. Ghi địa chỉ MAC đích của khung gắn với mọi cổng khác
    - *Giải thích:* Đáp án đúng: Đúng vì switch học địa chỉ MAC nguồn và ghi nhận cổng vào tương ứng là cổng 3.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t08__p2` (6 đại diện + 8 mở rộng)

3 chức năng cốt lõi của Switch tầng 2: (1) Học địa chỉ MAC (Learning — dựa vào **MAC nguồn** và cổng vào của khung), (2) Chuyển tiếp/Lọc khung (Forwarding/Filtering — dựa vào **MAC đích** tra bảng MAC), (3) Tránh vòng lặp (nhờ giao thức **STP/RSTP** khóa dự phòng đường vòng).

- `[ĐẠI DIỆN]` (id:`3388b924` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Ba chức năng cốt lõi của switch tầng 2 / transparent bridge là gì?
  - A. Định tuyến VLAN, dịch NAT, cấp địa chỉ DHCP cho máy trạm.
  - B. Học địa chỉ, chuyển tiếp/lọc khung, tránh vòng lặp. ✅
  - C. Phát mọi khung ra mọi cổng, sao chép MAC, tắt STP chống lặp.
  - D. Phân giải DNS, bắt tay TCP, phân mảnh IP theo MTU liên kết.
  - *Giải thích:* Đáp án đúng: Đúng: Switch học địa chỉ MAC, chuyển tiếp hoặc lọc khung theo bảng MAC và dùng cơ chế như STP để tránh vòng lặp.
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:4a93e6f2` — Bảng địa chỉ MAC (MAC Table) của một Switch tầng 2 được xây dựng bằng cách nào trong hoạt động thông thường?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 4a93e6f2]` `id:2e1cb0ee` — Một switch nhận frame từ máy A qua cổng 2. Để học vị trí của A, switch sử dụng thông tin nào trong frame?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 4a93e6f2]` `id:5d4ddc2e` — Một máy tính từng được Switch ghi nhận ở cổng 3, sau đó được chuyển sang cổng 7 và gửi frame đầu tiên từ vị trí mới. Sw…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 4a93e6f2]` `id:94782b27` — Switch đã biết máy B nối ở cổng 3. Khi máy A gửi một khung unicast có MAC đích là B vào cổng 1, switch sẽ xử lý khung n…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 4a93e6f2]` `id:9c95c2cb` — Máy B trước đây nối vào cổng 4 của switch, sau đó được chuyển sang cổng 7 và gửi frame đầu tiên từ vị trí mới. Switch x…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:71696e96` — Switch quyết định cổng ra của một khung dựa vào trường nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 71696e96]` `id:ecaeac5c` — Một switch nhận khung Ethernet qua cổng 3 và địa chỉ MAC nguồn của khung chưa có trong bảng MAC. Switch sẽ cập nhật bản…
- `[ĐẠI DIỆN]` (id:`824fa77a` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
  **Câu hỏi:** Một switch 4 cổng (cổng 1..4 nối lần lượt tới máy A, B, C, D) ban đầu có bảng MAC trống. Lần lượt xảy ra 2 sự kiện: (1) A gửi frame cho C; (2) C gửi frame trả lời cho A. Ở sự kiện (2), switch xử lý frame như thế nào?
  - A. Ghi nhận MAC_C ở cổng 3, đồng thời chuyển thẳng frame ra duy nhất cổng 1 (Forwarding). ✅
  - B. Ghi nhận MAC_C ở cổng 3, rồi phát tràn frame ra các cổng 1, 2, 4 (Flooding).
  - C. Hủy bỏ frame (Filtering) vì MAC_A đã có trong bảng từ sự kiện (1).
  - D. Ghi nhận MAC_A ở cổng 3 và phát tràn ra cổng 2 và 4.
  - *Giải thích:* Đáp án đúng: Ở sự kiện (1), switch đã học MAC_A ở cổng 1. Khi C trả lời, switch học MAC_C ở cổng 3 rồi tra thấy MAC_A ở cổng 1 nên chỉ chuyển frame ra cổng 1.
  - `[MỞ RỘNG của 824fa77a]` (id:`0bb0efd7` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Một switch có cổng 1 nối tới máy Z, cổng 2 nối tới một hub dùng chung bởi hai máy X và Y. Bảng MAC của switch đã có MAC_X và MAC_Y cùng gắn với cổng 2. Khi X gửi một frame unicast cho Y và frame đi vào switch qua cổng 2, switch xử lý frame như thế nào?
    - A. Cập nhật MAC_X tại cổng 2, rồi phát tràn frame ra mọi cổng trừ cổng 2 (Flooding).
    - B. Cập nhật MAC_Y tại cổng 2, rồi chuyển thẳng frame ra duy nhất cổng 1 (Forwarding).
    - C. Cập nhật MAC_X tại cổng 2, rồi không chuyển frame ra cổng nào khác (Filtering). ✅
    - D. Xóa MAC_Y khỏi bảng MAC, rồi phát tràn frame ra mọi cổng kể cả cổng 2 (Flooding).
    - *Giải thích:* Đáp án đúng: Đúng: MAC nguồn X được cập nhật ở cổng 2, còn MAC đích Y cũng ở cổng 2 nên frame bị lọc, không chuyển tiếp.
- `[ĐẠI DIỆN]` (id:`bbd669a6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `p3`])
  **Câu hỏi:** Bảng MAC của switch đang trống. Máy A gửi khung unicast tới máy B ở cổng khác; switch làm gì?
  - A. Học MAC của B theo cổng vào, rồi gửi thẳng khung tới đúng cổng của máy B.
  - B. Xóa khung vì chưa biết B, rồi gửi ARP broadcast thay cho máy A.
  - C. Gửi khung tới router để router tra bảng định tuyến tìm máy B.
  - D. Học MAC của A theo cổng vào, rồi flood khung ra mọi cổng trừ cổng vào. ✅
  - *Giải thích:* Đáp án đúng: Đúng: switch học MAC nguồn của A gắn với cổng nhận khung, còn MAC đích của B chưa có trong bảng nên khung được flood ra mọi cổng trừ cổng vào để B nhận được.
  - `[MỞ RỘNG của bbd669a6]` (id:`a1ea270c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `p3`])
    **Câu hỏi:** Trong phòng lab, switch đã ghi MAC của máy chủ tệp ở cổng 12 nhưng chưa ghi MAC của máy trạm ở cổng 4. Khi máy trạm gửi khung unicast đầu tiên tới máy chủ tệp, switch xử lý thế nào?
    - A. Học MAC nguồn tại cổng 4, rồi flood khung ra tất cả các cổng trừ cổng 4.
    - B. Học MAC nguồn tại cổng 4, rồi chỉ chuyển khung ra cổng 12 của máy chủ. ✅
    - C. Học MAC đích tại cổng 4, rồi xóa khung vì máy trạm chưa được ghi nhận.
    - D. Không học MAC nguồn, rồi chuyển khung lên router để tra bảng định tuyến.
    - *Giải thích:* Đáp án đúng: Đúng: switch học MAC nguồn từ cổng vào và chuyển tiếp theo MAC đích đã biết.
- `[ĐẠI DIỆN]` (id:`c7974319` · diff:`medium` · type:`scenario_cli` · tier:`tier2` · neo:[`p2`])
  **Câu hỏi:** Một vòng lặp Layer 2 giữa các switch gây bão quảng bá. Giao thức nào tạo cây không vòng bằng cách chặn một số cổng dự phòng?
  - A. STP (IEEE 802.1D), dùng BPDU để bầu root bridge và đặt cổng dư thừa vào trạng thái blocking. ✅
  - B. RIP (giao thức vector khoảng cách), dùng hop count để đặt cổng dư thừa vào trạng thái blocking.
  - C. ARP (phân giải IP–MAC), dùng ARP Reply để bầu root bridge và chặn cổng dư thừa.
  - D. NAT overload (PAT), dùng bảng ánh xạ cổng để bầu root bridge và chặn vòng lặp Layer 2.
  - *Giải thích:* Đáp án đúng: Đúng: Spanning Tree Protocol ngăn vòng lặp chuyển mạch bằng một topo logic hình cây. 💡 Nguyên lý gốc (VLAN, chuyển mạch và topo mạng): Spanning Tree Protocol ( STP — IEEE 802.1D / RSTP 802.1w) tự động khóa (Blocking) một số cổng dự phòng trên Switch để ngăn chặn vòng lặp tầng 2 (Layer 2 Loop) gây bão quảng bá (Broadcast Storm) và trôi bảng MAC.
  - `[MỞ RỘNG của c7974319]` (id:`d238474f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Nếu một mạng LAN nối nhiều Switch thành vòng kín (loop) mà không chạy giao thức Spanning Tree (STP), hậu quả nghiêm trọng nào dễ xảy ra nhất?
    - A. Bão quảng bá (Broadcast Storm) do các frame broadcast/unknown-unicast lặp vô tận qua vòng switch. ✅
    - B. Địa chỉ IP của các máy tự động đổi sang IPv6.
    - C. Switch tự động xóa toàn bộ mật khẩu Wi-Fi.
    - D. Tốc độ đường truyền tăng lên gấp đôi nhờ đi song song.
    - *Giải thích:* Đáp án đúng: Đúng: Frame tầng 2 không có trường TTL nên khi có vòng lặp vật lý, các gói broadcast sẽ xoay vòng vô tận làm nghẽn sập toàn mạng (Broadcast Storm).

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t08__t2` (2 đại diện + 2 mở rộng)

Nhầm Repeater/Hub đọc được địa chỉ MAC — chỉ Bridge/Switch/AP (Tầng 2) mới xử lý địa chỉ MAC và Frame; Repeater/Hub chỉ khuếch đại/lặp lại tín hiệu bit.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:4ef8b736` — Mô tả nào đúng về repeater/hub, bridge và switch?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 4ef8b736]` `id:52a3985e` — Một switch vừa khởi động, bảng MAC còn trống. Máy A gửi khung unicast tới máy B qua switch. Switch sẽ xử lý khung này n…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:8bc1b289` — Phân biệt đúng chức năng giữa **NIC**, **Repeater/Hub** và **Switch** trong mạng LAN là gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8bc1b289]` `id:208814c1` — Trong phòng lab, máy A gửi khung unicast tới máy B. Khi dùng Switch, máy C không nhận được bản sao khung; khi thay Swit…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t08__p3` (5 đại diện + 4 mở rộng)

Xử lý khung tại Switch: Nếu MAC đích có trong bảng và khác cổng vào → gửi duy nhất ra cổng đích (Forward); cùng cổng vào → lọc bỏ (Filter); chưa có trong bảng (Unknown Unicast) hoặc là Broadcast (`FF:FF:FF:FF:FF:FF`) → phát tràn (Flood) ra mọi cổng trừ cổng vào. Mỗi cổng Switch là 1 **miền xung đột riêng**, nhưng tất cả cổng vẫn chung **1 miền quảng bá**.

- `[ĐẠI DIỆN]` (id:`5b43beb8` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Switch nhận unknown unicast hoặc broadcast thì làm gì?
  - A. Gửi khung ngược ra chính cổng vừa nhận vào.
  - B. Hủy khung và gửi ICMP Destination Unreachable.
  - C. Flood ra mọi cổng trong VLAN trừ cổng nhận vào. ✅
  - D. Truy vấn DNS để hỏi MAC đích của khung.
  - *Giải thích:* Đáp án đúng: Đúng: Unknown unicast và broadcast được flood trong miền quảng bá/VLAN, không gửi lại cổng vào.
- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:824fa77a` — Một switch 4 cổng (cổng 1..4 nối lần lượt tới máy A, B, C, D) ban đầu có bảng MAC trống. Lần lượt xảy ra 2 sự kiện: (1)…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 824fa77a]` `id:0bb0efd7` — Một switch có cổng 1 nối tới máy Z, cổng 2 nối tới một hub dùng chung bởi hai máy X và Y. Bảng MAC của switch đã có MAC…
- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:bbd669a6` — Bảng MAC của switch đang trống. Máy A gửi khung unicast tới máy B ở cổng khác; switch làm gì?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của bbd669a6]` `id:a1ea270c` — Trong phòng lab, switch đã ghi MAC của máy chủ tệp ở cổng 12 nhưng chưa ghi MAC của máy trạm ở cổng 4. Khi máy trạm gửi…
- `[ĐẠI DIỆN]` (id:`c3597b78` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Switch tầng 2 kết nối 2 máy A và B cùng gắn qua một Hub vào cổng 1, còn máy C gắn trực tiếp vào cổng 2. Khi A gửi frame unicast tới B và bảng MAC của switch đã học đủ cả A, B, C đều có địa chỉ trong bảng, switch sẽ làm gì với frame từ A tới B?
  - A. Loại bỏ (Filter/Drop) frame đó không cho đi qua cổng 2. ✅
  - B. Chuyển tiếp frame ra cổng 2 tới máy C để dự phòng.
  - C. Đổi địa chỉ MAC đích thành broadcast rồi gửi lại vào cổng 1.
  - D. Gửi ngược lại cổng 1 để Hub chuyển tiếp cho B.
  - *Giải thích:* Đáp án đúng: Đúng: bảng MAC cho thấy B nằm cùng cổng 1 với cổng nhận frame từ A, nên switch lọc frame và không chuyển sang cổng 2. Hub ở phía cổng 1 đã phát frame tới B trong cùng miền xung đột đó.
  - `[MỞ RỘNG của c3597b78]` (id:`3d589680` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một switch tầng 2 có máy X và Y cùng nối qua Hub vào cổng 5, máy Z nối trực tiếp vào cổng 6, máy W nối trực tiếp vào cổng 7. Bảng MAC của switch đã học đầy đủ địa chỉ của X, Y, Z và W. Khi X gửi một frame unicast tới Z, switch sẽ xử lý frame này như thế nào?
    - A. Phát tràn frame ra mọi cổng còn lại, gồm cổng 6 và cổng 7, trừ cổng 5 nhận frame.
    - B. Loại bỏ frame vì địa chỉ MAC đích đã có sẵn trong bảng chuyển mạch của switch.
    - C. Chuyển tiếp frame chỉ ra cổng 6 tới máy Z, không gửi ra cổng 5 và cổng 7. ✅
    - D. Gửi ngược frame vào cổng 5 để Hub phát lại frame đó tới các máy còn lại.
    - *Giải thích:* Đáp án đúng: Đúng. MAC đích đã biết và thuộc cổng 6 nên frame chỉ được chuyển tiếp ra cổng này.
- `[ĐẠI DIỆN]` (id:`f3fcdc8d` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Bảng MAC của switch đã có A ở cổng 1 và B ở cổng 2. A gửi khung có MAC đích FF:FF:FF:FF:FF:FF. Switch xử lý thế nào?
  - A. Chỉ chuyển khung ra cổng 2 vì B đã có trong bảng MAC.
  - B. Chuyển khung ra mọi cổng còn lại trừ cổng 1. ✅
  - C. Loại bỏ khung vì địa chỉ đích không thuộc riêng máy nào.
  - D. Gửi khung ngược lại duy nhất cổng 1.
  - *Giải thích:* Đáp án đúng: Khung broadcast được flood ra mọi cổng còn lại trong cùng miền quảng bá, chỉ trừ cổng 1 là cổng nhận khung.
  - `[MỞ RỘNG của f3fcdc8d]` (id:`f9e84d6e` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Bảng MAC của switch đã có X ở cổng 2, Y ở cổng 5 và Z ở cổng 7. X gửi một khung unicast có địa chỉ MAC đích là của Y. Switch xử lý khung này như thế nào?
    - A. Chuyển khung ra mọi cổng còn lại trừ cổng 2 để Y có thể nhận được.
    - B. Chuyển khung ra cổng 5 và cổng 7 vì cả hai cổng đều đã có trong bảng.
    - C. Loại bỏ khung vì địa chỉ MAC đích không phải địa chỉ quảng bá toàn mạng.
    - D. Chỉ chuyển khung ra cổng 5, là cổng switch đã học được của máy Y. ✅
    - *Giải thích:* Đáp án đúng: Đúng: tra bảng MAC thấy Y ở cổng 5 nên chỉ gửi ra cổng đó.

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t08__t3` (1 đại diện + 1 mở rộng)

Chỉ **store-and-forward** mới kiểm tra CRC trước khi chuyển tiếp; fragment-free chỉ lọc khung quá ngắn, còn cut-through ưu tiên độ trễ thấp.

- `[ĐẠI DIỆN]` (id:`bbd8cd37` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t3`])
  **Câu hỏi:** Phương thức chuyển tiếp nào nhận toàn bộ khung và kiểm tra CRC trước khi gửi ra cổng đích?
  - A. Cut-through (chuyển sau khi đọc MAC đích)
  - B. Spanning-tree blocking (chặn cổng tạo vòng lặp)
  - C. Fragment-free (chuyển sau 64 byte đầu)
  - D. Store-and-forward (lưu toàn khung rồi chuyển) ✅
  - *Giải thích:* Đáp án đúng: Đúng: store-and-forward lưu toàn bộ khung vào bộ đệm, kiểm tra CRC để phát hiện khung lỗi, rồi mới chuyển tiếp khung hợp lệ ra cổng đích.
  - `[MỞ RỘNG của bbd8cd37]` (id:`352bae3d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t3`])
    **Câu hỏi:** Một switch bắt đầu chuyển khung ngay sau khi đọc địa chỉ MAC đích, không chờ nhận hết khung và kiểm tra FCS ở cuối khung. Phương thức này là gì?
    - A. Store-and-forward (lưu toàn bộ khung rồi mới chuyển tiếp)
    - B. Cut-through (đọc MAC đích rồi chuyển tiếp ngay lập tức) ✅
    - C. Fragment-free (chờ nhận 64 byte đầu rồi mới chuyển tiếp)
    - D. Spanning-tree (chặn cổng dự phòng để tránh tạo vòng lặp)
    - *Giải thích:* Đáp án đúng: Đúng, switch chuyển tiếp ngay sau khi xác định được MAC đích.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t08__p4` (1 đại diện + 1 mở rộng)

**Ba chế độ chuyển mạch của Switch:** **Store-and-forward** nhận **toàn bộ khung**, kiểm tra FCS/CRC và loại bỏ khung lỗi trước khi chuyển tiếp, nên tin cậy hơn nhưng độ trễ lớn hơn. **Cut-through** chỉ đọc địa chỉ MAC đích ở đầu khung rồi chuyển tiếp ngay, cho độ trễ thấp nhất nhưng không kiểm tra CRC nên có thể lan truyền khung lỗi. **Fragment-free** chờ nhận 64 byte đầu tiên để loại bỏ các mảnh xung đột/runt ngắn hơn 64 byte, nhưng vẫn không kiểm tra CRC của toàn bộ khung; đây là phương án trung gian giữa độ trễ và khả năng lọc lỗi.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:bbd8cd37` — Phương thức chuyển tiếp nào nhận toàn bộ khung và kiểm tra CRC trước khi gửi ra cổng đích?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của bbd8cd37]` `id:352bae3d` — Một switch bắt đầu chuyển khung ngay sau khi đọc địa chỉ MAC đích, không chờ nhận hết khung và kiểm tra FCS ở cuối khun…

### `[t4]` Bẫy thi thường gặp — `mmt_ch2_t08__t4` (1 đại diện + 1 mở rộng)

Router định tuyến dựa trên **IP đích**, không dựa trên MAC đích của máy nhận cuối; địa chỉ MAC thay đổi theo từng chặng.

- `[ĐẠI DIỆN]` (id:`e71a8db2` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** Khi chuyển tiếp một gói tin đi sang mạng con khác, **Router** đưa ra quyết định chọn cổng ra dựa trên trường địa chỉ nào và xử lý địa chỉ MAC như thế nào?
  - A. Tra bảng MAC theo **MAC đích** của máy nhận cuối cùng; giữ nguyên địa chỉ MAC nguồn/đích xuyên suốt mọi mạng.
  - B. Tra bảng định tuyến theo **IP nguồn**; thay địa chỉ IP đích bằng địa chỉ MAC của cổng ra trên Router.
  - C. Tra bảng định tuyến theo **IP đích**; bóc khung tầng 2 cũ và đóng khung mới với địa chỉ MAC của chặng kế tiếp. ✅
  - D. Phát tràn khung ra mọi cổng còn lại như Switch khi chưa học được địa chỉ IP đích trong bảng ARP.
  - *Giải thích:* Đáp án đúng: Router hoạt động ở Tầng 3 nên định tuyến theo IP đích (Longest Prefix Match); địa chỉ MAC chỉ có ý nghĩa cục bộ trên từng chặng nên được thay mới ở cổng ra. | Router hoạt động ở Tầng 3 nên định tuyến theo IP đích (Longest Prefix Match); địa chỉ MAC chỉ có ý nghĩa cục bộ trên từng chặng nên được thay mới ở cổng ra.
  - `[MỞ RỘNG của e71a8db2]` (id:`956238d3` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Máy A ($192.168.1.10$) gửi gói tin tới máy B ($10.0.2.20$) qua hai Router R1 rồi R2. Khi bắt gói tin trên liên kết R1–R2, nhận định nào đúng?
    - A. IP đích là $10.0.2.20$; MAC đích là MAC của B, MAC nguồn là MAC của A.
    - B. IP đích là $10.0.2.20$; MAC đích là MAC của R2, MAC nguồn là MAC cổng ra của R1. ✅
    - C. IP đích là IP cổng vào của R2; MAC đích là MAC của B, MAC nguồn là MAC cổng ra của R1.
    - D. IP đích là $10.0.2.20$; MAC đích là MAC cổng ra của R1, MAC nguồn là MAC của R2.
    - *Giải thích:* Đáp án đúng: Đúng: IP đích không đổi để định tuyến tới B, còn MAC được viết lại cho chặng R1–R2.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t08__p5` (1 đại diện + 1 mở rộng)

**Router tầng 3 và định tuyến IP:** Router kết nối các mạng/subnet IP khác nhau và đóng vai trò cổng mặc định để truy cập Internet. Khi nhận gói tin, router tra bảng định tuyến theo **địa chỉ IP đích**, thường chọn tuyến khớp tiền tố dài nhất, rồi chuyển gói tới chặng kế tiếp (next-hop) hoặc mạng đích. Qua mỗi router, TTL giảm đi 1 và khung tầng 2 được đóng gói lại với địa chỉ MAC của chặng mới, trong khi IP nguồn và IP đích thường không đổi nếu không có NAT.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:f83db421` — Switch tầng 2 thông thường có thay hoàn toàn router trong mạng nhiều lớp IP và cần Internet không?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của f83db421]` `id:3df4d7cd` — Hai máy cắm vào cùng một switch tầng 2 nhưng thuộc hai mạng IP khác nhau và không có router. Vì sao chúng vẫn không tra…

### `[t5]` Bẫy thi thường gặp — `mmt_ch2_t08__t5` (0 đại diện + 0 mở rộng)

RTS/CTS giúp **giảm** xung đột do trạm ẩn nhưng không loại bỏ hoàn toàn mọi xung đột và làm tăng chi phí điều khiển.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch2_t08__p6` (0 đại diện + 0 mở rộng)

**Trạm ẩn (Hidden Terminal) và RTS/CTS:** Trạm ẩn xảy ra khi hai trạm cùng nằm trong vùng phủ của một điểm nhận, chẳng hạn access point, nhưng không nghe được tín hiệu của nhau do khoảng cách hoặc vật cản; cả hai có thể thấy kênh rảnh và cùng gửi, gây xung đột tại điểm nhận. Với **RTS/CTS**, trạm gửi trước một khung RTS ngắn để yêu cầu kênh, điểm nhận trả CTS để xác nhận đặt trước kênh; các trạm nghe thấy RTS hoặc CTS sẽ tạm im lặng theo thời gian đặt trước, nhờ đó giảm xung đột khi truyền dữ liệu, đổi lại phát sinh thêm chi phí điều khiển.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

---

## 5.9. WLAN và VLAN

- **`topic_id`:** `mmt_ch2_t09` · **`topic` (tên chuẩn DB):** `WLAN và VLAN` · **Blocks:** 9

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch2_t09__f1` (1 đại diện + 0 mở rộng)

**Quy tắc VLAN:** Mỗi VLAN tương ứng với **1 miền quảng bá riêng** và thường gắn với **1 mạng con IP riêng**; giao tiếp giữa hai VLAN khác nhau bắt buộc đi qua thiết bị Tầng 3 (Router / Switch L3).

**Thẻ VLAN 802.1Q:** Chèn thêm $4\text{ byte}$ (12-bit VID, tối đa $4094$ VLAN khả dụng) $\Rightarrow$ khung Ethernet tối đa $1522\text{ B}$.

- `[ĐẠI DIỆN]` (id:`6ec3de3b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
  **Câu hỏi:** Phát biểu nào đúng về VLAN và thẻ IEEE 802.1Q trên liên kết trunk Ethernet?
  - A. VLAN gộp mọi miền quảng bá logic; 802.1Q chèn thẻ 4 byte chứa địa chỉ IP vào khung trên trunk.
  - B. VLAN tách miền quảng bá logic; 802.1Q chèn thẻ 4 byte chứa VLAN ID vào khung trên trunk. ✅
  - C. VLAN tách miền quảng bá logic; 802.1Q thay địa chỉ MAC nguồn bằng VLAN ID trên trunk.
  - D. VLAN chỉ đặt tên cho cổng vật lý; 802.1Q mã hóa toàn bộ payload Ethernet trên trunk.
  - *Giải thích:* Đáp án đúng: Đúng: VLAN tạo các LAN logic riêng; thẻ 802.1Q dài 4 byte mang thông tin ưu tiên và VLAN ID.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch2_t09__p1` (2 đại diện + 9 mở rộng)

VLAN (Virtual LAN — cấu hình bằng phần mềm, IEEE 802.1Q) chia một hoặc nhiều Switch vật lý thành các mạng LAN logic tách biệt, không phụ thuộc vị trí vật lý của thiết bị: cô lập miền quảng bá, tăng bảo mật và linh hoạt gom nhóm phòng ban (ví dụ phòng Kế toán trải dài 2 tầng, 2 Switch mà không cần đi lại dây).

- `[ĐẠI DIỆN]` (id:`79a1e396` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Lợi ích chính của việc chia VLAN (Virtual LAN) trên một switch mạng cục bộ là gì?
  - A. Tách các nhóm người dùng trên cùng switch thành nhiều miền quảng bá (broadcast domain) độc lập và tăng bảo mật. ✅
  - B. Tăng tốc độ vật lý của cổng Ethernet từ 100 Mb/s lên 10 Gb/s.
  - C. Thay thế hoàn toàn chức năng cấp IP của DHCP server.
  - D. Cho phép hai máy khác VLAN tự liên lạc trực tiếp mà không cần Router hoặc Switch tầng 3.
  - *Giải thích:* Đáp án đúng: Đúng: VLAN phân tách logic một switch vật lý thành nhiều miền broadcast riêng biệt, cô lập lưu lượng và tăng tính bảo mật/quản trị.
  - `[MỞ RỘNG của 79a1e396]` (id:`1d341bae` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nhân viên kế toán ngồi ở tầng 2 và tầng 5, còn nhân viên kỹ thuật dùng chung hệ thống switch với họ. Cấu hình nào giúp kế toán thuộc cùng một miền quảng bá nhưng tách khỏi kỹ thuật?
    - A. Gán mọi cổng trên các switch vào cùng một VLAN để toàn bộ nhân viên nhận chung lưu lượng quảng bá.
    - B. Tạo một VLAN riêng cho mỗi tầng, bất kể nhân viên tại tầng đó thuộc phòng ban nào trong công ty.
    - C. Gán cổng của kế toán ở cả hai tầng vào VLAN 20, cổng của kỹ thuật vào VLAN 30 và định tuyến giữa hai VLAN bằng thiết bị tầng 3. ✅
    - D. Chỉ thay đổi địa chỉ IP của các máy, vì switch sẽ tự tách miền quảng bá theo dải địa chỉ được cấp.
    - *Giải thích:* Đáp án đúng: Đúng vì VLAN gom thành viên theo nhóm logic, không phụ thuộc vị trí vật lý của cổng switch.
  - `[MỞ RỘNG của 79a1e396]` (id:`3c31969b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nhân viên kế toán ngồi ở hai tầng, nối vào hai switch khác nhau, nhưng cần thuộc cùng một miền quảng bá và tách khỏi phòng kỹ thuật dùng chung hạ tầng. Giải pháp phù hợp nhất là gì?
    - A. Nối các máy kế toán qua một hub riêng để loại bỏ hoàn toàn mọi khung quảng bá.
    - B. Cấu hình các cổng tương ứng thuộc cùng một VLAN kế toán trên các switch. ✅
    - C. Đặt tất cả máy kế toán dùng chung một địa chỉ MAC quảng bá trên toàn mạng.
    - D. Gán cùng một địa chỉ IP tĩnh cho mọi máy kế toán ở cả hai tầng của tòa nhà.
    - *Giải thích:* Đáp án đúng: Đúng: VLAN không phụ thuộc vị trí vật lý hay switch mà trạm đang kết nối.
  - `[MỞ RỘNG của 79a1e396]` (id:`8048f8b4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một switch được chia thành VLAN 10 cho phòng Kế toán và VLAN 20 cho phòng Kỹ thuật. Khi một máy thuộc VLAN 10 gửi khung broadcast ARP request, khung này được switch chuyển tiếp tới đâu?
    - A. Tới mọi cổng trên switch, gồm cả các máy thuộc VLAN 20
    - B. Tới các cổng thuộc VLAN 10, trừ cổng nguồn đã gửi khung ✅
    - C. Tới các cổng thuộc VLAN 20, trừ các cổng thuộc VLAN 10
    - D. Tới cổng trunk duy nhất, không tới bất kỳ máy đầu cuối nào
    - *Giải thích:* Đáp án đúng: Đúng: chỉ các thành viên cùng VLAN 10 mới nhận broadcast này.
  - `[MỞ RỘNG của 79a1e396]` (id:`dab6a5ac` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** VLAN là gì?
    - A. Một mạng LAN logic cấu hình bằng phần mềm, không phụ thuộc vị trí vật lý của thiết bị. ✅
    - B. Một loại cáp xoắn đôi đặc biệt chỉ dùng riêng cho các máy của phòng kế toán.
    - C. Một giao thức phân giải địa chỉ IP của máy đích sang địa chỉ MAC tương ứng.
    - D. Một phương pháp sửa lỗi bit bằng mã Hamming trong tầng Liên kết dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: VLAN nhóm các cổng/thiết bị thành miền quảng bá logic bằng cấu hình.
- `[ĐẠI DIỆN]` (id:`c44420cf` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Máy của phòng Kế toán nằm ở hai tầng, mỗi tầng dùng một switch. Muốn chúng thuộc cùng một nhóm và miền quảng bá riêng mà không đi lại dây, giải pháp phù hợp là gì?
  - A. Cấu hình VLAN cho các máy phòng Kế toán trên các switch. ✅
  - B. Đổi mọi máy của phòng Kế toán sang cùng một địa chỉ MAC unicast.
  - C. Tắt switch ở một trong hai tầng để giảm số miền quảng bá trong mạng.
  - D. Dùng gói ARP Request thay cho mọi khung dữ liệu của phòng Kế toán.
  - *Giải thích:* Đáp án đúng: Đúng: VLAN tạo nhóm logic xuyên qua các switch mà không phụ thuộc vị trí vật lý.
  - `[MỞ RỘNG của c44420cf]` (id:`d8267e38` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nhân sự có máy ở tầng 3 và tầng 5, mỗi tầng dùng một switch khác nhau. Muốn các máy này cùng miền quảng bá, tách khỏi phòng Kỹ thuật và không đi lại dây, cần làm gì?
    - A. Gán cho mọi máy Nhân sự cùng một địa chỉ IP để chúng thuộc một miền quảng bá.
    - B. Cấu hình VLAN Nhân sự trên hai switch và dùng liên kết trunk nối hai switch. ✅
    - C. Đổi địa chỉ MAC của các máy Nhân sự thành một địa chỉ multicast dùng chung.
    - D. Tắt Spanning Tree trên hai switch để khung quảng bá được truyền giữa hai tầng.
    - *Giải thích:* Đáp án đúng: Đúng: VLAN xác định thành viên theo cấu hình, trunk nối các switch.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 466c937f]` (id:`172b1cd7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một laptop trong phòng có nhiều kệ kim loại, chỉ di chuyển vài cm thì cường độ Wi-Fi dao động mạnh dù khoảng cách tới AP gần như không đổi. Hiện tượng này chủ yếu do đâu?
    - A. Các bản sao sóng phản xạ luôn cộng hưởng cùng pha, làm công suất thu tăng đều theo khoảng cách.
    - B. AP thay đổi địa chỉ MAC và kênh truyền mỗi khi laptop di chuyển, khiến cường độ tín hiệu dao động.
    - C. Các bản sao sóng tới lệch pha, lúc cộng hưởng lúc triệt tiêu, gây fading thay đổi theo vị trí. ✅
    - D. Sóng Wi-Fi bị suy hao hoàn toàn chỉ trong vài cm, nên máy thu phải chuyển sang đường dây dự phòng.
    - *Giải thích:* Đáp án đúng: Đúng: giao thoa giữa các đường truyền gây fading, nên tín hiệu thay đổi theo vị trí.
  - `[MỞ RỘNG của 658c413b]` (id:`4d0a9477` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một laptop trong phòng họp chỉ di chuyển vài centimet nhưng cường độ Wi-Fi thay đổi mạnh dù khoảng cách tới điểm truy cập gần như không đổi, do sóng trực tiếp và sóng phản xạ từ tường, bàn đến máy thu lệch pha nhau. Hiện tượng chính gây ra tình trạng này là gì?
    - A. Suy hao đường truyền tăng theo khoảng cách truyền sóng
    - B. Tranh chấp kênh do nhiều trạm cùng phát khung dữ liệu
    - C. Pha đinh đa đường do các bản sao tín hiệu giao thoa ✅
    - D. Che khuất thiết bị đầu cuối trong vùng phủ sóng vô tuyến
    - *Giải thích:* Đáp án đúng: Đúng: các bản sao phản xạ giao thoa tăng cường hoặc triệt tiêu tùy theo pha tương đối tại máy thu.
  - `[MỞ RỘNG của e397f670]` (id:`aabfc19d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một nhóm máy tính xách tay tại khu vực không có hạ tầng Wi-Fi tự kết nối trực tiếp với nhau để chia sẻ tệp, không thông qua điểm truy cập. Mô hình mạng không dây này được gọi là gì?
    - A. Mạng infrastructure với BSS do access point điều phối
    - B. Mạng ad-hoc với IBSS giữa các trạm ngang hàng ✅
    - C. Mạng VLAN trunking với thẻ 802.1Q trên switch
    - D. Mạng backbone có dây với liên kết giữa các switch
    - *Giải thích:* Đáp án đúng: Đúng vì ad-hoc mode cho phép các trạm kết nối trực tiếp thành IBSS.
  - `[MỞ RỘNG của f8d2edfb]` (id:`c8ff15e8` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một laptop ở gần điểm truy cập vẫn nhận tín hiệu mạnh, nhưng khi đặt cạnh một nguồn gây nhiễu mạnh thì tỉ lệ lỗi khung tăng rõ rệt dù cường độ tín hiệu thu không giảm. Hiện tượng này được giải thích tốt nhất như thế nào?
    - A. SNR tăng vì công suất nhiễu cộng thêm vào tín hiệu thu, giúp bộ thu phân biệt các bit dễ hơn và làm giảm lỗi.
    - B. SNR không đổi vì chỉ phụ thuộc vào khoảng cách tới điểm truy cập, nên lỗi tăng chỉ do địa chỉ MAC bị trùng lặp.
    - C. SNR giảm vì độ rộng kênh bị thu hẹp bởi nhiễu, làm tốc độ truyền danh định của WLAN tự động tăng lên cao hơn.
    - D. SNR giảm vì công suất nhiễu tăng so với tín hiệu hữu ích, khiến bộ thu khó phân biệt các bit và dễ gây lỗi hơn. ✅
    - *Giải thích:* Đáp án đúng: Đúng, nhiễu tăng làm SNR giảm và khiến việc phân biệt bit kém tin cậy hơn.

### `[t1]` Bẫy thi thường gặp — `mmt_ch2_t09__t1` (1 đại diện + 1 mở rộng)

Nghĩ rằng hai máy khác VLAN cắm trên cùng một Switch tầng 2 có thể ping thẳng nhau mà không cần Router/Switch L3.

- `[ĐẠI DIỆN]` (id:`1bab7c38` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Hai máy tính PC1 (thuộc **VLAN 10**) và PC2 (thuộc **VLAN 20**) được cắm vào **cùng một Switch tầng 2** (không có Router hay Switch Layer 3 kết nối). Khi PC1 thực hiện lệnh `ping` tới PC2, kết quả là gì và vì sao?
  - A. Ping thành công ngay lập tức vì cả hai máy cắm chung trên cùng một Switch vật lý nên tự học được địa chỉ MAC của nhau.
  - B. Ping thành công nếu quản trị viên bật giao thức Spanning Tree (STP) trên Switch tầng 2 đó.
  - C. Ping thành công khi PC1 gửi gói ARP Request quảng bá với địa chỉ MAC đích `FF:FF:FF:FF:FF:FF`.
  - D. Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc phải đi qua thiết bị Tầng 3 (Router hoặc Switch L3). ✅
  - *Giải thích:* Đáp án đúng: Dù cắm chung trên cùng 1 Switch vật lý, Switch L2 cô lập hoàn toàn lưu lượng giữa các VLAN khác nhau. Giao tiếp liên VLAN bắt buộc phải định tuyến qua Tầng 3. | Dù cắm chung trên cùng 1 Switch vật lý, Switch L2 cô lập hoàn toàn lưu lượng giữa các VLAN khác nhau. Giao tiếp liên VLAN bắt buộc phải định tuyến qua Tầng 3.
  - `[MỞ RỘNG của 1bab7c38]` (id:`63fe3386` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** PC-A thuộc VLAN 10 có địa chỉ $192.168.1.10/24$, PC-B thuộc VLAN 20 có địa chỉ $192.168.1.20/24$. Cả hai cùng cắm vào một switch Layer 2, không có router kết nối. Quản trị viên cho rằng vì cùng dải IP nên hai máy sẽ ping được nhau. Nhận định nào đúng?
    - A. Đúng, vì cùng mạng IP $/24$ nên ARP Request sẽ được switch chuyển tiếp qua lại giữa hai VLAN.
    - B. Sai, vì ARP Request dạng broadcast chỉ lan trong VLAN 10 và không thể tới được PC-B ở VLAN 20. ✅
    - C. Đúng, nếu switch đã học được địa chỉ MAC của cả hai máy và lưu chúng trong bảng CAM của nó.
    - D. Sai, nhưng chỉ cần bật STP trên switch thì hai VLAN sẽ tự hợp nhất thành một miền quảng bá.
    - *Giải thích:* Đáp án đúng: Đúng: broadcast ARP bị giới hạn trong VLAN nguồn nên PC-B không nhận được.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch2_t09__p2` (1 đại diện + 0 mở rộng)

Mạng không dây Wi-Fi (WLAN — IEEE 802.11) gồm chế độ Hạ tầng (Infrastructure — kết nối mạng có dây/không dây khác qua **Access Point / AP**) và chế độ Ad-hoc (IBSS — các thiết bị giao tiếp trực tiếp không cần AP).

- `[ĐẠI DIỆN]` (id:`e397f670` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Mạng không dây mà các thiết bị giao tiếp trực tiếp, không cần access point, gọi là gì?
  - A. Mạng infrastructure (có access point trung tâm)
  - B. Mạng VLAN trunking (nhiều VLAN trên một liên kết)
  - C. Mạng backbone có dây (kết nối các switch)
  - D. Mạng ad-hoc / IBSS (không access point) ✅
  - *Giải thích:* Đáp án đúng: Đúng: IBSS/ad-hoc không có AP; infrastructure dùng AP làm điểm trung tâm. 💡 Nguyên lý gốc (WLAN và VLAN): Mạng không dây Wi-Fi (IEEE 802.11) gồm chế độ Hạ tầng (Infrastructure — qua Access Point) và chế độ Ad-hoc (IBSS — các thiết bị giao tiếp trực tiếp không cần AP).

### `[t2]` Bẫy thi thường gặp — `mmt_ch2_t09__t2` (1 đại diện + 0 mở rộng)

Nhầm chỉ số SNR thấp là tín hiệu sạch — SNR càng **cao** thì tín hiệu càng nổi trội so với nhiễu nền và liên kết càng tin cậy.

- `[ĐẠI DIỆN]` (id:`f8d2edfb` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** SNR (signal-to-noise ratio) trong mạng không dây cho biết điều gì?
  - A. Tỷ lệ công suất nhiễu trên độ rộng kênh; SNR cao nghĩa là kênh càng rộng nên càng ít lỗi.
  - B. Mức chênh lệch giữa kênh phát và kênh thu; SNR cao nghĩa là hai kênh càng tách xa nhau.
  - C. Tỷ lệ tín hiệu hữu ích trên nhiễu; SNR cao thường cho liên kết rõ và tin cậy hơn. ✅
  - D. Tỷ lệ nhiễu trên tín hiệu hữu ích; SNR cao thường làm liên kết kém tin cậy hơn.
  - *Giải thích:* Đáp án đúng: Đúng: SNR càng cao, tín hiệu càng nổi trên nhiễu, thường hỗ trợ tốc độ cao và ít lỗi hơn. 💡 Nguyên lý gốc (WLAN và VLAN): Môi trường vô tuyến gặp suy hao theo khoảng cách, nhiễu đồng kênh và truyền đa đường (Multipath propagation — sóng phản xạ đến máy thu theo nhiều đường lệch pha gây mờ tín hiệu/giao thoa). Chỉ số SNR (Signal-to-Noise Ratio) đo tỉ lệ công suất tín hiệu trên công suất nhiễu nền: SNR càng lớn, kênh càng sạch và tru…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch2_t09__p3` (4 đại diện + 0 mở rộng)

Môi trường vô tuyến gặp suy hao theo khoảng cách, nhiễu đồng kênh và **truyền đa đường (Multipath propagation)** — hiện tượng máy thu nhận nhiều bản sao tín hiệu ở các pha khác nhau từ cùng một nguồn phát do sóng phản xạ. Chỉ số SNR (Signal-to-Noise Ratio) đo tỉ lệ công suất tín hiệu hữu ích trên công suất nhiễu nền: SNR càng cao, kênh càng sạch và tin cậy hơn.

- `[ĐẠI DIỆN]` (id:`35f91cec` · diff:`easy` · type:`scenario_cli` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Ba điểm truy cập Wi-Fi 2,4 GHz đặt gần nhau, mỗi AP dùng kênh rộng 20 MHz. Bộ kênh nào tránh chồng lấn phổ giữa ba AP tốt nhất?
  - A. Kênh 1, kênh 6 và kênh 11, vì ba kênh này không chồng lấn phổ với nhau ở 20 MHz ✅
  - B. Kênh 1, kênh 2 và kênh 3, vì các kênh liên tiếp nhau sẽ chia đều băng tần 2,4 GHz
  - C. Kênh 3, kênh 4 và kênh 5, vì đặt kênh ở giữa băng tần giúp sóng lan xa và đều hơn
  - D. Cả ba cùng kênh 6, vì dùng chung một kênh giúp các AP phối hợp tránh va chạm tốt hơn
  - *Giải thích:* Đáp án đúng: Đúng: Ở băng 2,4 GHz mỗi kênh 20 MHz chồng lấn các kênh kề; bộ 1-6-11 là bộ ba kênh không chồng lấn kinh điển. Dùng chung một kênh khiến các AP phải chia sẻ thời gian phát và giảm thông lượng.
- `[ĐẠI DIỆN]` (id:`466c937f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Truyền đa đường (multipath propagation) gây khó khăn gì cho máy thu không dây?
  - A. Sóng tới nhanh hơn ánh sáng nên thứ tự khung bị đảo ngược tại máy thu.
  - B. Bản sao tín hiệu tới với độ trễ/pha khác nhau, gây giao thoa và méo tín hiệu thu. ✅
  - C. Tín hiệu luôn mạnh hơn nên SNR tăng vô hạn và tốc độ truyền tăng tương ứng.
  - D. Máy thu đổi địa chỉ MAC sau mỗi gói vì sóng phản xạ từ nhiều vật cản.
  - *Giải thích:* Đáp án đúng: Đúng: Các bản sao phản xạ cộng/trừ nhau theo pha, gây fading và làm khó khôi phục tín hiệu.
- `[ĐẠI DIỆN]` (id:`658c413b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong WLAN, hiện tượng máy thu nhận nhiều bản sao tín hiệu ở các pha khác nhau do sóng phản xạ được gọi là gì?
  - A. Truyền đa đường (Multipath). ✅
  - B. Thăm dò (Polling).
  - C. Kênh hóa (Channelization).
  - D. Bỏ qua im lặng (Silent discard).
  - *Giải thích:* Đáp án đúng: Đúng: tín hiệu đi theo nhiều đường phản xạ tới máy thu với độ trễ và pha khác nhau.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:f8d2edfb` — SNR (signal-to-noise ratio) trong mạng không dây cho biết điều gì?

### `[t3]` Bẫy thi thường gặp — `mmt_ch2_t09__t3` (2 đại diện + 1 mở rộng)

Nhầm khung Wi-Fi 802.11 chỉ có 2 trường địa chỉ MAC như Ethernet 802.3 — thực tế khung 802.11 có tối đa **4 trường địa chỉ MAC**.

- `[ĐẠI DIỆN]` (id:`28ba5411` · diff:`hard` · type:`packet_analysis` · tier:`tier2` · neo:[`p4`, `t3`])
  **Câu hỏi:** Một khung dữ liệu 802.11 đi từ AP xuống trạm không dây (FromDS=1, ToDS=0). Ba trường địa chỉ đầu tiên của khung lần lượt là gì?
  - A. Địa chỉ 1 là BSSID của AP, địa chỉ 2 là trạm đích, địa chỉ 3 là máy nguồn gốc
  - B. Địa chỉ 1 là trạm đích, địa chỉ 2 là BSSID của AP, địa chỉ 3 là máy nguồn gốc ✅
  - C. Địa chỉ 1 là máy nguồn gốc, địa chỉ 2 là trạm đích, địa chỉ 3 là BSSID của AP
  - D. Địa chỉ 1 là trạm đích, địa chỉ 2 là máy nguồn gốc, địa chỉ 3 là BSSID của AP
  - *Giải thích:* Đáp án đúng: Đúng: Với FromDS=1, ToDS=0, địa chỉ 1 là máy nhận trực tiếp (trạm đích), địa chỉ 2 là máy phát trực tiếp (AP/BSSID), địa chỉ 3 là nguồn gốc của khung. Thứ tự này đổi theo cờ ToDS/FromDS, khác khung Ethernet chỉ có đích và nguồn.
- `[ĐẠI DIỆN]` (id:`2b6e5b2e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
  **Câu hỏi:** Theo kiến trúc mạng không dây **IEEE 802.11** (`MMT.pdf` Mục 4.6), tập hợp nhiều **BSS** được kết nối với nhau qua hệ thống phân phối (Distribution System) để mở rộng vùng phủ sóng và hỗ trợ chuyển vùng (roaming) được gọi là gì, và khung dữ liệu 802.11 chứa tối đa bao nhiêu trường địa chỉ MAC?
  - A. **ESS (Extended Service Set)**; khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC**. ✅
  - B. **IBSS (Independent BSS)**; khung dữ liệu 802.11 chỉ có tối đa **2 trường địa chỉ MAC** như Ethernet.
  - C. **VLAN (Virtual LAN)**; khung dữ liệu 802.11 có tối đa **3 trường địa chỉ MAC**.
  - D. **DS (Distribution System)**; khung dữ liệu 802.11 không sử dụng trường địa chỉ MAC.
  - *Giải thích:* Đáp án đúng: Nhiều BSS nối qua Distribution System tạo thành ESS hỗ trợ roaming. Khác với Ethernet (chỉ 2 trường MAC), khung dữ liệu 802.11 có tối đa 4 trường địa chỉ MAC (tùy 2 bit cờ To DS / From DS). | Nhiều BSS nối qua Distribution System tạo thành ESS hỗ trợ roaming. Khác với Ethernet (chỉ 2 trường MAC), khung dữ liệu 802.11 có tối đa 4 trường địa chỉ MAC (tùy 2 bit cờ To DS / From DS).
  - `[MỞ RỘNG của 2b6e5b2e]` (id:`32b0e432` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
    **Câu hỏi:** Một trường đại học lắp nhiều AP cùng SSID, nối với nhau qua hệ thống phân phối để sinh viên di chuyển giữa các tòa nhà mà vẫn giữ kết nối. Khi khung 802.11 được chuyển không dây từ AP này sang AP khác, tập hợp các BSS này được gọi là gì và khung cần tối đa bao nhiêu trường địa chỉ MAC?
    - A. IBSS; tối đa 2 trường, vì chỉ cần địa chỉ nguồn cuối và địa chỉ đích cuối như khung Ethernet thông thường.
    - B. Một BSS đơn lẻ; tối đa 3 trường, vì AP trung gian luôn trùng với nguồn hoặc đích cuối của khung dữ liệu.
    - C. ESS; tối đa 4 trường, để phân biệt máy phát, máy thu trên chặng không dây với nguồn và đích cuối của khung. ✅
    - D. VLAN; tối đa 4 trường, vì việc gắn thẻ VLAN yêu cầu bổ sung địa chỉ MAC của switch vào tiêu đề khung 802.11.
    - *Giải thích:* Đáp án đúng: Đúng: ESS gồm nhiều BSS; 4 địa chỉ giúp phân biệt đầu cuối và thiết bị truyền/nhận trên chặng.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch2_t09__p4` (2 đại diện + 1 mở rộng)

**Kiến trúc IEEE 802.11 (MMT.pdf Mục 4.6):** **BSS** (Basic Service Set) là khối cơ bản gồm các trạm kết nối qua 1 AP (Infrastructure BSS) hoặc nối trực tiếp (IBSS/Ad-hoc); **ESS** (Extended Service Set) nối nhiều BSS qua hệ thống phân phối (Distribution System) để phủ sóng rộng và hỗ trợ chuyển vùng (roaming). Khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC** (tùy 2 bit cờ `To DS` / `From DS`).

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:28ba5411` — Một khung dữ liệu 802.11 đi từ AP xuống trạm không dây (FromDS=1, ToDS=0). Ba trường địa chỉ đầu tiên của khung lần lượ…
- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:2b6e5b2e` — Theo kiến trúc mạng không dây **IEEE 802.11** (`MMT.pdf` Mục 4.6), tập hợp nhiều **BSS** được kết nối với nhau qua hệ t…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 2b6e5b2e]` `id:32b0e432` — Một trường đại học lắp nhiều AP cùng SSID, nối với nhau qua hệ thống phân phối để sinh viên di chuyển giữa các tòa nhà…

### `[p5]` Nguyên lý cốt lõi — `mmt_ch2_t09__p5` (2 đại diện + 1 mở rộng)

**Cổng VLAN Access vs Trunk (IEEE 802.1Q):** **Access Port** chỉ mang lưu lượng không gắn thẻ (untagged) của 1 VLAN nối tới thiết bị đầu cuối; **Trunk Port** nối giữa hai Switch hoặc Switch–Router, chèn thêm thẻ **802.1Q dài 4 byte** (chứa **12-bit VLAN ID** hỗ trợ tối đa $4094$ VLAN khả dụng) để truyền đồng thời nhiều VLAN trên 1 cáp (khung Ethernet tối đa tăng từ $1518\text{ B}$ lên $1522\text{ B}$).

- `[ĐẠI DIỆN]` (id:`4b554071` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Khi cấu hình **VLAN** theo chuẩn **IEEE 802.1Q**, sự khác biệt giữa **Access Port** và **Trunk Port** cùng thông số của thẻ 802.1Q là gì?
  - A. Trunk Port chỉ mang lưu lượng của đúng 1 VLAN nối máy đầu cuối; Access Port chèn thẻ 802.1Q dài 8 byte để nối hai Switch với nhau.
  - B. Access Port mang lưu lượng không gắn thẻ của 1 VLAN nối máy đầu cuối; Trunk Port nối giữa hai Switch/Router, chèn thẻ 802.1Q dài 4 byte (12-bit VID, tối đa 4094 VLAN, khung tối đa 1522 B). ✅
  - C. Cả Access Port và Trunk Port đều bắt buộc chèn thẻ 802.1Q dài 4 byte và giữ kích thước khung Ethernet tối đa ở đúng 1500 B.
  - D. Trunk Port dùng trường 16-bit VLAN ID hỗ trợ 65.535 VLAN và thay thế hoàn toàn trường địa chỉ IP của gói tin.
  - *Giải thích:* Đáp án đúng: Access Port phục vụ 1 VLAN (untagged); Trunk Port truyền đồng thời nhiều VLAN giữa Switch/Router bằng thẻ 802.1Q dài 4 byte (12-bit VID ⇒ 4094 VLAN khả dụng), khung tối đa 1522 B. | Access Port phục vụ 1 VLAN (untagged); Trunk Port truyền đồng thời nhiều VLAN giữa Switch/Router bằng thẻ 802.1Q dài 4 byte (12-bit VID ⇒ 4094 VLAN khả dụng), khung tối đa 1522 B.
  - `[MỞ RỘNG của 4b554071]` (id:`51c5bf28` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Một công ty đặt PC Kế toán thuộc VLAN 10 và PC Nhân sự thuộc VLAN 20 trên Switch A, đồng thời dùng một liên kết duy nhất nối Switch A với Switch B để cả hai VLAN đều đi qua. Khi bắt gói tại cổng nối PC và trên liên kết giữa hai Switch, nhận định nào đúng theo IEEE 802.1Q?
    - A. Cổng nối PC là Trunk Port nên khung được gắn thẻ 4 byte; liên kết giữa hai Switch là Access Port, không gắn thẻ và chỉ mang lưu lượng của một VLAN duy nhất.
    - B. Cả cổng nối PC và liên kết giữa hai Switch đều là Trunk Port, đều gắn thẻ 4 byte với trường VID dài 16 bit, hỗ trợ tối đa 65.535 VLAN trên cùng một liên kết.
    - C. Cổng nối PC là Access Port thuộc một VLAN và khung không gắn thẻ; liên kết giữa hai Switch là Trunk Port mang nhiều VLAN, chèn thẻ 4 byte với VID 12 bit, hỗ trợ 4.094 VLAN khả dụng và khung tối đa 1.522 byte. ✅
    - D. Cổng nối PC là Access Port nhưng vẫn mang nhiều VLAN nhờ thẻ 8 byte; liên kết giữa hai Switch là Trunk Port chỉ mang một VLAN, dùng VID 12 bit và khung tối đa 1.526 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì mô tả đúng vai trò của hai loại cổng cùng kích thước thẻ, VID và khung tối đa.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:6ec3de3b` — Phát biểu nào đúng về VLAN và thẻ IEEE 802.1Q trên liên kết trunk Ethernet?
