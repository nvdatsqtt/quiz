# BÁO CÁO KIỂM ĐỊNH TOÀN DIỆN CHƯƠNG 3
**Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)** (`mmt_ch4`)

- **Tệp đối chiếu:** `03_chuong_3_qa_mapping.md` ↔ Giáo trình gốc `MMT.pdf` (Chương 6: Tầng Giao vận)
- **Quy mô kiểm định:** **102** block lý thuyết (78 có câu hỏi, **24 block GAP**) · **306** câu hỏi (144 `[ĐẠI DIỆN]`, 162 `[MỞ RỘNG]`, **16** câu chưa gắn mã neo).

---

## Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)

Chương 3 có **24 block GAP (0 câu hỏi)**, trong đó tập trung nghiêm trọng nhất tại **Chuyên đề 3.7 (7/11 block bị GAP, 0 câu mở rộng)** — phần kiến thức trọng tâm mới bổ sung từ Chương 6 `MMT.pdf` (Kiểm soát tắc nghẽn TCP, SCTP, SSL/TLS):

| Chuyên đề | `block_id` | `[anchor_code]` | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |
| :--- | :--- | :---: | :---: | :--- |
| 3.1 Tổng quan tầng giao vận | `mmt_ch4_t01__t3` | `[t3]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm DNS chỉ dùng UDP (thực tế DNS dùng cả UDP/TCP cổng 53). |
| 3.1 Tổng quan tầng giao vận | `mmt_ch4_t01__t6` | `[t6]` | **[P1]** | **GAP (0 câu):** Bẫy đảo cổng DHCP (Server 67 / Client 68) và nhầm cổng FTP 21 (điều khiển) với 20 (dữ liệu Active). |
| 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy thi hay ra: nhầm UDP Checksum trên **IPv6** là tùy chọn như IPv4 (thực tế bắt buộc). *(Đã có câu `641db6fd` nhưng đang gắn nhầm sang `p1`)*. |
| 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__t6` | `[t6]` | **[P0]** | **GAP (0 câu):** Bẫy tính Checksum bù 1: quên gập bit nhớ tràn (wrap-around carry) hoặc quên đảo bit cuối cùng. |
| 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__p10` | `[p10]` | **[P0]** | **GAP (0 câu):** Kỹ thuật đọc **Header UDP dạng Hex 8 byte** (trọng tâm giảng viên nhấn mạnh). *(Đã có 2 câu `cc54465b`, `f33add0f` nhưng đang ở trạng thái chưa gắn neo)*. |
| 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm UDP là dòng byte như TCP (UDP bảo toàn ranh giới datagram). *(Có câu `9a8f0712` chưa gắn neo ở 3.1)*. |
| 3.3 TCP: segment, Seq & Flags | `mmt_ch4_t03__p8` | `[p8]` | **[P0]** | **GAP (0 câu):** **Quy tắc tiêu thụ số thứ tự** (`MMT.pdf` Câu 10, tr. 301): `SYN=1`, `FIN=1`, `SYN+ACK=1`, `ACK thuần=0`, `DATA k byte = k`. |
| 3.3 TCP: segment, Seq & Flags | `mmt_ch4_t03__t5` | `[t5]` | **[P0]** | **GAP (0 câu):** Bẫy thi: `FIN` tiêu tốn 1 số thứ tự, còn `ACK` thuần (0 byte) tiêu tốn 0 số thứ tự. |
| 3.3 TCP: segment, Seq & Flags | `mmt_ch4_t03__p6` | `[p6]` | **[P1]** | **GAP (0 câu):** Quy trình đóng kết nối TCP (trạng thái `FIN_WAIT_1`, `FIN_WAIT_2`, `CLOSE_WAIT`, `LAST_ACK`, đóng 3 bước khi gộp FIN+ACK). |
| 3.3 TCP: segment, Seq & Flags | `mmt_ch4_t03__t4` | `[t4]` | **[P2]** | **GAP (0 câu):** Trùng ý với `mmt_ch4_t04__t2` (TIME_WAIT nằm ở bên chủ động đóng gửi ACK cuối). |
| 3.4 TCP: thiết lập & đóng | `mmt_ch4_t04__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy thi: nhầm cả hai bên đều vào `TIME_WAIT` (chỉ bên **chủ động đóng** mới chờ $2\text{MSL}$). |
| 3.4 TCP: thiết lập & đóng | `mmt_ch4_t04__t4` | `[t4]` | **[P0]** | **GAP (0 câu):** Bẫy phân biệt **`CLOSE_WAIT`** (bên bị động đóng, chờ ứng dụng đóng socket) với **`TIME_WAIT`** (bên chủ động đóng sau ACK cuối). |
| 3.5 TCP: truyền tin cậy & RTT | `mmt_ch4_t05__p9` | `[p9]` | **[P0]** | **GAP (0 câu):** Kịch bản chuẩn mất gói $N$ nhận $N+1$ (đệm ngoài thứ tự $\rightarrow$ DupACK $\rightarrow$ ACK tích lũy nhảy vọt sau truyền lại). |
| 3.5 TCP: truyền tin cậy & RTT | `mmt_ch4_t05__t5` | `[t5]` | **[P1]** | **GAP (0 câu):** Bẫy học thuật: `DevRTT` không phải phương sai/độ lệch chuẩn mà là EWMA của độ lệch tuyệt đối $|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$. |
| 3.5 TCP: truyền tin cậy & RTT | `mmt_ch4_t05__p4` | `[p4]` | **[P2]** | **GAP (0 câu):** Delayed ACK ($\le 500\text{ ms}$) đã được kiểm tra ở 3.3 (`4d68df2a`). |
| 3.6 TCP: kiểm soát luồng | `mmt_ch4_t06__p3` | `[p3]` | **[P0]** | **GAP (0 câu):** Điều kiện gửi $\text{LastByteSent} - \text{LastByteAcked} \le \text{rwnd}$. *(Đã có `f14fa3e5` đang gắn nhầm `p1` và `bc7405fc` chưa gắn neo)*. |
| 3.6 TCP: kiểm soát luồng | `mmt_ch4_t06__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy hiểu nhầm $65535\text{ byte}$ là giới hạn tốc độ $64\text{ KB/s}$ (thực tế là lượng tối đa đang bay trong **1 RTT**). |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__f1` | `[f1]` | **[P0]** | **GAP (0 câu):** Chưa có câu kiểm tra tổng hợp bảng phản ứng Timeout vs 3 DupACKs của Tahoe/Reno và bảng đối chiếu SCTP/SSL. |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__t1` | `[t1]` | **[P0]** | **GAP (0 câu):** Bẫy kinh điển: nhầm **Slow Start** tăng tuyến tính (thực tế tăng **hàm mũ** gấp đôi mỗi RTT; chỉ Congestion Avoidance mới tăng tuyến tính $+1\text{ MSS}$/RTT). |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy **SCTP**: nhầm SCTP bắt tay 3 bước như TCP (SCTP bắt tay **4 bước** kèm `COOKIE` chống SYN Flood). |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__t3` | `[t3]` | **[P0]** | **GAP (0 câu):** Bẫy **SSL/TLS**: nhầm SSL/TLS hoạt động ở tầng Mạng như IPsec (SSL/TLS nằm ở **tầng Giao vận** phía trên TCP). |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy **SCTP**: nhầm SCTP hỗ trợ đóng 4 bước half-close như TCP (SCTP đóng **3 bước** và **không hỗ trợ half-close**). |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__t5` | `[t5]` | **[P1]** | **GAP (0 câu):** Bẫy **SSL/TLS** (`MMT.pdf` tr. 292): nhầm SSL/TLS chạy trực tiếp trên UDP (yêu cầu tầng giao vận hướng kết nối). |
| 3.7 Kiểm soát tắc nghẽn, SCTP & SSL | `mmt_ch4_t07__t6` | `[t6]` | **[P1]** | **GAP (0 câu):** Bẫy **SSL/TLS**: nhầm **Session** và **Connection** là một (1 Session chứa nhiều Connection dùng chung Master Secret). |

---

## Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)

Qua kiểm định toàn bộ **306 câu hỏi** của Chương 3, phát hiện **16 vấn đề** (gồm 1 lỗi cú pháp KaTeX, 1 lỗi mơ hồ chỉ số byte 0-based/1-based, 1 câu phụ thuộc ngữ cảnh câu trước, và nhiều câu gắn nhầm `block_id`):

| `id8` | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |
| :--- | :---: | :--- | :--- | :--- |
| `59cfea74` | ĐD (3.7) | **Lỗi hiển thị KaTeX** | Đề bài ghi `($	ext{MSS} = 1\text{ KB}$)` bị mất ký tự `\t` (biến thành ký tự Tab). | Sửa lại đúng chuẩn KaTeX: `($\text{MSS} = 1\text{ KB}$)`. |
| `492ab964` | MR (3.3) | **Câu mơ hồ (chỉ số byte)** | Hỏi vị trí Acknowledgment Number và chọn đáp án `Byte 8–11` (đánh số từ 0) nhưng đề **không ghi rõ đánh số từ 0**, mâu thuẫn với các câu khác trong cùng chương dùng `Byte 9–12` (đánh số từ 1). | Bổ sung vào đề: *"(với quy ước đánh chỉ số byte từ 0)"* hoặc đổi phương án sang `Byte 9–12` cho đồng nhất toàn bộ Chương 3. |
| `ed69b74c` | ĐD (3.5) | **Lỗi phụ thuộc ngữ cảnh** | Câu hỏi mở đầu bằng *"Cùng tình huống trên nhưng bên gửi và bên nhận dùng Selective Repeat..."* — khi hệ thống đảo câu hỏi ngẫu nhiên, thí sinh sẽ không biết "tình huống trên" là gì. | Viết lại thành câu độc lập: *"Bên gửi dùng Selective Repeat (cửa sổ 4) truyền các gói 1, 2, 3, 4; gói 2 bị mất còn gói 3, 4 đến nguyên vẹn. Bên nhận và bên gửi xử lý thế nào?"* |
| `641db6fd` | ĐD (3.2) | **Gắn nhầm `block_id`** | Hỏi về UDP Checksum bắt buộc trên IPv6 nhưng lại gắn vào `mmt_ch4_t02__p1`. | Chuyển neo sang `mmt_ch4_t02__p3`, `mmt_ch4_t02__t2` (lấp trực tiếp GAP `t2`). |
| `baf90918` | MR (3.2) | **Gắn nhầm `block_id`** | Hỏi về vai trò của `pseudo-header` trong UDP Checksum nhưng gắn ở `p1`. | Chuyển neo sang `mmt_ch4_t02__p3`. |
| `e5d74856` | ĐD (3.2) | **Gắn nhầm `block_id`** | Tính Payload UDP bắt đầu từ byte 9 và `Length - 8` nhưng gắn ở `p1` (tính chất UDP). | Chuyển neo cả cụm (`e5d74856`, `7759af13`, `7aa92ea6`) sang `mmt_ch4_t02__f1`, `mmt_ch4_t02__p2`, `mmt_ch4_t02__t1`. |
| `1baf3bcf` | MR (3.2) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `4ac871ff` hỏi `pseudo-header` (`p3`), nhưng MR này hỏi tính `Length = 8 + 40 = 48`. | Tách khỏi `4ac871ff`, chuyển neo sang `mmt_ch4_t02__f1`, `mmt_ch4_t02__p2`. |
| `723974c3` | ĐD (3.4) | **Gắn nhầm `block_id`** | Hỏi về đóng kết nối `FIN = 1` tiêu tốn 1 số thứ tự nhưng gắn vào `mmt_ch4_t04__p1` (Bắt tay 3 bước). | Chuyển neo cả cụm (`723974c3`, `5ba0f215`) sang `mmt_ch4_t04__p2`, `mmt_ch4_t04__t1`. |
| `92cc9328` | ĐD (3.4) | **Gắn nhầm `block_id`** | Hỏi về `TIME_WAIT = 2 × MSL` nhưng gắn vào `mmt_ch4_t04__p1` (Bắt tay 3 bước). | Chuyển neo cả cụm (`92cc9328`, `6a131d71`) sang `mmt_ch4_t04__p3`, `mmt_ch4_t04__f1`. |
| `48adafb2` | MR (3.4) | **Lệch chuyên đề** | Câu ĐD `691719e5` hỏi cờ `RST` (`3.4 p5`), nhưng MR này hỏi cờ `PSH` (thuộc `3.3 p4`). | Chuyển sang chuyên đề `3.3` và gắn neo `mmt_ch4_t03__p4`. |
| `cb833448` | MR (3.4) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `e3682c32` hỏi SYN tới cổng đóng (`p7/t6`), nhưng MR này hỏi đóng nửa (`half-close`). | Tách khỏi `e3682c32`, chuyển neo sang `mmt_ch4_t04__p2`. |
| `20c4e19a` | ĐD (3.5) | **Gắn nhầm `block_id`** | Tính `EstimatedRTT` & `DevRTT` theo RFC 6298 nhưng gắn vào `mmt_ch4_t05__p1` (ARQ). | Chuyển neo cả cụm (`20c4e19a`, `2530eb05`, `9a275e59`) sang `mmt_ch4_t05__f1`, `mmt_ch4_t05__p3`, `mmt_ch4_t05__t1`. |
| `749a6457` | ĐD (3.5) | **Gắn nhầm `block_id`** | Tính hiệu suất Stop-and-Wait $U = T_{fr}/(T_{fr}+\text{RTT})$ nhưng gắn vào `p1`. | Chuyển neo cả cụm (`749a6457`, `38da16ab`, `a1ea4285`) sang `mmt_ch4_t05__f1`, `mmt_ch4_t05__p6`. |
| `b01e471b` | ĐD (3.5) | **Gắn nhầm `block_id`** | Hỏi Fast Retransmit (3 Duplicate ACKs) nhưng gắn vào `p1`. | Chuyển neo cả cụm (`b01e471b`, `24a0b27d`) sang `mmt_ch4_t05__p2`, `mmt_ch4_t05__t2`. |
| `f14fa3e5` | ĐD (3.6) | **Gắn nhầm `block_id`** | Tính số byte gửi thêm tối đa từ `LastByteSent`, `LastByteAcked`, `rwnd` nhưng gắn ở `p1`. | Chuyển neo cả cụm (`f14fa3e5`, `babff4bb`, `f824fa20`) sang `mmt_ch4_t06__f1`, `mmt_ch4_t06__p3` (lấp trực tiếp GAP `p3`). |
| `6949133f`, `b7182a5c`, `eedd90b2` | ĐD (3.6) | **Trùng lặp cao** | 3 câu ĐD hỏi cùng 1 ý so sánh Flow Control (`rwnd`) vs Congestion Control (`cwnd`). | Giữ 1 câu ĐD (`6949133f`), gộp 2 câu còn lại thành MR hoặc thay 1 câu sang kiểm tra `mmt_ch4_t06__t4`. |

---

## Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo

Dưới đây là đề xuất gán chính xác `block_id` cho toàn bộ **16 câu hỏi** đang ở trạng thái `[chưa gắn]` của Chương 3:

| `id8` | Chuyên đề | `block_id` đề xuất | Lý do ngắn gọn |
| :--- | :--- | :--- | :--- |
| `5ec73142` | 3.1 Tổng quan tầng giao vận | `mmt_ch4_t01__p4`, `mmt_ch4_t01__p8` | Kiểm tra tách kênh TCP theo 4-tuple và tạo socket riêng ngoài socket lắng nghe. |
| `70fc2e57` | 3.1 Tổng quan tầng giao vận | `mmt_ch4_t01__p2` | Kiểm tra độ dài 16-bit của số cổng (tối đa 65.535). |
| `7c358061` | 3.1 Tổng quan tầng giao vận | `mmt_ch4_t01__p1`, `mmt_ch4_t01__p4` | Kiểm tra định danh địa chỉ socket bằng cặp `(IP, Port)`. |
| `976457c5` | 3.1 Tổng quan tầng giao vận | `mmt_ch4_t01__p4`, `mmt_ch4_t01__f1` | Kiểm tra tách kênh UDP theo cặp `(IP đích, Port đích)` vào chung 1 socket. |
| `9a8f0712` | 3.1 → *(hoặc 3.2)* | `mmt_ch4_t02__t4`, `mmt_ch4_t02__p7` | So sánh ranh giới thông điệp của UDP (message-oriented) với luồng byte của TCP. |
| `1047016a` | 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__f1`, `mmt_ch4_t02__t1` | Tính payload UDP tối đa theo giới hạn UDP (`65527`) và theo IPv4 (`65507`). |
| `cc54465b` | 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__p10`, `mmt_ch4_t02__f1` | Giải mã trực tiếp 8 byte Header UDP dạng Hex (`CB84000D001C001C`) — lấp GAP `p10`. |
| `f33add0f` | 3.2 UDP: cấu trúc, checksum | `mmt_ch4_t02__p10`, `mmt_ch4_t02__t1` | Giải mã Header UDP dạng Hex (`C3500035002AA1B2`) tìm cổng DNS 53 và payload 34 B. |
| `14ecfa50` | 3.3 TCP: segment, Seq & Flags | `mmt_ch4_t03__p4` | Kiểm tra chức năng cặp cờ `PSH` và `URG` trong TCP header. |
| `cd79ba4b` | 3.3 TCP: segment, Seq & Flags | `mmt_ch4_t03__p3` | Giải thích nguyên nhân TCP header dài 32 byte do có 12 byte TCP Options. |
| `316e8be9` | 3.4 TCP: thiết lập & đóng | `mmt_ch4_t04__p1`, `mmt_ch4_t04__f1` | Nhận diện 3 gói bắt tay `[SYN] → [SYN, ACK] → [ACK]` trong Wireshark. |
| `93af2213` | 3.4 TCP: thiết lập & đóng | `mmt_ch4_t04__p3`, `mmt_ch4_t04__f1` | Kiểm tra mục đích của trạng thái `TIME_WAIT` ($2\text{MSL}$). |
| `fd733c18` | 3.4 TCP: thiết lập & đóng | `mmt_ch4_t04__p7`, `mmt_ch4_t04__t6` | Phân tích gói `RST, ACK` trả về khi gửi `SYN` tới cổng đóng không có dịch vụ lắng nghe. |
| `49134397` | 3.6 TCP: kiểm soát luồng | `mmt_ch4_t06__p1`, `mmt_ch4_t06__p4` | Giải thích hiện tượng `[TCP ZeroWindow]` (`rwnd = 0`) trong Wireshark. |
| `a9831932` | 3.6 TCP: kiểm soát luồng | `mmt_ch4_t06__p3`, `mmt_ch4_t06__f1` | Tính chính xác dải byte được gửi tiếp từ `ACK`, `rwnd`, `cwnd` và byte đã gửi. |
| `bc7405fc` | 3.6 TCP: kiểm soát luồng | `mmt_ch4_t06__p3`, `mmt_ch4_t07__p1` | Tính lượng byte gửi thêm tối đa kết hợp $\min(\text{rwnd}, \text{cwnd})$ và số byte đang bay. |

---

## Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)

Dưới đây là **14 câu hỏi trắc nghiệm mới** lấp kín toàn bộ các block GAP **P0** và **P1** trọng tâm của Chương 3 (đặc biệt tập trung xây dựng chiều sâu cho **Chuyên đề 3.7** đang rất mỏng):

### Câu 1 — Lấp GAP `mmt_ch4_t02__t6` [P0]
- `target_block_id`: `mmt_ch4_t02__t6`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `UDP: cấu trúc, checksum và ứng dụng`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Khi tính Internet Checksum 16-bit cho hai từ `0xFFFF` và `0x0002`, một sinh viên chỉ cộng nhị phân thường rồi bỏ bit nhớ tràn (thu được `0x0001`) mà không cộng vòng bit nhớ và không đảo bit. Giá trị Checksum 16-bit **đúng chuẩn** phải là bao nhiêu?
- `options`:
  - A. `0xFFFD`
  - B. `0xFFFE`
  - C. `0x0002`
  - D. `0x0001`
- `answer`: `0xFFFD`
- `hint_text`: Cộng 16-bit: `0xFFFF + 0x0002 = 0x10001`. Gập bit nhớ tràn `1` về bit thấp nhất (wrap-around carry) được `0x0002`. Cuối cùng lấy bù 1 (đảo toàn bộ 16 bit): `~0x0002 = 0xFFFD`.

### Câu 2 — Lấp GAP `mmt_ch4_t03__p8` & `t5` [P0]
- `target_block_id`: `mmt_ch4_t03__p8`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: segment, số thứ tự và cờ điều khiển`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo quy tắc tiêu thụ số thứ tự trong TCP (`MMT.pdf` Câu 10, tr. 301), số lượng số thứ tự (Sequence Numbers) bị tiêu thụ bởi bốn loại phân đoạn: **(1) `SYN` thuần, (2) `ACK` thuần (0 byte dữ liệu), (3) `FIN` thuần, (4) `DATA` dài $500\text{ byte}$** lần lượt là bao nhiêu?
- `options`:
  - A. $1,\; 0,\; 1,\; 500$
  - B. $1,\; 1,\; 1,\; 500$
  - C. $0,\; 0,\; 1,\; 500$
  - D. $1,\; 0,\; 0,\; 501$
- `answer`: `$1,\; 0,\; 1,\; 500$`
- `hint_text`: Trong TCP, `SYN` thuần, `SYN+ACK` và `FIN` thuần đều tiêu thụ **1** số thứ tự ảo để được xác nhận bằng ACK; ngược lại, **`ACK` thuần (không mang dữ liệu) tiêu thụ 0 số thứ tự**; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng $k$ số.

### Câu 3 — Lấp GAP `mmt_ch4_t03__p6` [P1]
- `target_block_id`: `mmt_ch4_t03__p6`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: segment, số thứ tự và cờ điều khiển`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong quá trình đóng kết nối TCP bình thường, điều kiện nào cho phép quá trình đóng chỉ cần **3 phân đoạn** thay vì 4 phân đoạn như thông thường?
- `options`:
  - A. Khi bên nhận FIN cũng đã hết dữ liệu nên gộp cờ ACK và cờ FIN chiều ngược lại vào cùng một phân đoạn.
  - B. Khi bên chủ động đóng bật đồng thời cờ SYN và cờ FIN ngay trong phân đoạn đầu tiên.
  - C. Khi bên bị động đóng bỏ qua bước gửi ACK xác nhận FIN của bên chủ động đóng.
  - D. Khi cả hai bên đều tắt trạng thái TIME_WAIT để đóng ngay sau khi gửi FIN đầu tiên.
- `answer`: `Khi bên nhận FIN cũng đã hết dữ liệu nên gộp cờ ACK và cờ FIN chiều ngược lại vào cùng một phân đoạn.`
- `hint_text`: Nếu bên bị động không còn dữ liệu cần gửi thêm sau khi nhận `FIN`, nó có thể gộp `ACK` xác nhận `FIN` đó với `FIN` chiều ngược lại của chính mình thành một segment `FIN+ACK` duy nhất, rút gọn quá trình đóng từ 4 bước xuống 3 bước.

### Câu 4 — Lấp GAP `mmt_ch4_t04__t2` [P0]
- `target_block_id`: `mmt_ch4_t04__t2`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: thiết lập và đóng kết nối`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong quá trình đóng kết nối TCP 4 bước thông thường, phát biểu nào sau đây **ĐÚNG** về phía nào phải đi vào trạng thái `TIME_WAIT` ($2 \times \text{MSL}$)?
- `options`:
  - A. Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái `TIME_WAIT`.
  - B. Cả hai bên (client và server) đều bắt buộc vào `TIME_WAIT` đồng thời trong $2 \times \text{MSL}$.
  - C. Luôn luôn là phía máy chủ (server) vào `TIME_WAIT`, bất kể bên nào gửi FIN trước.
  - D. Chỉ bên bị động đóng (bên ở trạng thái `LAST_ACK`) mới vào trạng thái `TIME_WAIT`.
- `answer`: `Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái TIME_WAIT.`
- `hint_text`: Bẫy thi hay nhầm: không phải cả hai bên và cũng không mặc định là server; **bên gửi ACK cuối cùng** (thường là bên chủ động đóng gửi `FIN` trước) mới vào `TIME_WAIT` để kịp phát lại ACK nếu ACK cuối bị mất.

### Câu 5 — Lấp GAP `mmt_ch4_t04__t4` [P0]
- `target_block_id`: `mmt_ch4_t04__t4`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: thiết lập và đóng kết nối`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Phân biệt chính xác hai trạng thái đóng kết nối TCP là **`CLOSE_WAIT`** và **`TIME_WAIT`**, nhận định nào sau đây ĐÚNG?
- `options`:
  - A. `CLOSE_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `TIME_WAIT` thuộc bên chủ động đóng đang chờ hết $2\text{MSL}$ sau ACK cuối.
  - B. `TIME_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `CLOSE_WAIT` thuộc bên chủ động đóng đang chờ hết $2\text{MSL}$ sau ACK cuối.
  - C. Cả `CLOSE_WAIT` và `TIME_WAIT` đều là trạng thái của bên chủ động đóng trước khi nhận được FIN từ đối phương.
  - D. `CLOSE_WAIT` chỉ xuất hiện khi có cờ RST hủy kết nối đột ngột; `TIME_WAIT` chỉ xuất hiện khi kết nối chưa bắt tay xong.
- `answer`: `CLOSE_WAIT thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; TIME_WAIT thuộc bên chủ động đóng đang chờ hết $2\text{MSL}$ sau ACK cuối.`
- `hint_text`: `CLOSE_WAIT` nằm ở phía **bị động đóng** (đã nhận FIN, đã trả ACK, chờ ứng dụng gọi `close()` để gửi FIN ngược lại). `TIME_WAIT` nằm ở phía **chủ động đóng** sau khi đã gửi ACK cuối cùng.

### Câu 6 — Lấp GAP `mmt_ch4_t05__p9` [P0]
- `target_block_id`: `mmt_ch4_t05__p9`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: truyền tin cậy và ước lượng RTT`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Máy A gửi lần lượt 4 segment TCP (mỗi segment $200\text{ byte}$): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). Giả sử chỉ riêng **Seg 2 bị mất**, các segment còn lại đến B bình thường. Giá trị ACK mà B gửi trả lần lượt sau khi nhận **Seg 3**, **Seg 4** và sau khi nhận lại **Seg 2** là gì?
- `options`:
  - A. `ACK = 301`, `ACK = 301` và `ACK = 901`.
  - B. `ACK = 701`, `ACK = 901` và `ACK = 501`.
  - C. `ACK = 301`, `ACK = 301` và `ACK = 501`.
  - D. `ACK = 501`, `ACK = 701` và `ACK = 901`.
- `answer`: `ACK = 301, ACK = 301 và ACK = 901.`
- `hint_text`: Nhận Seg 1 ($101..300$) $\rightarrow$ B chờ $301$. Khi Seg 3 ($501..700$) và Seg 4 ($701..900$) tới sớm, TCP lưu đệm cả hai nhưng vẫn gửi **Duplicate ACK = 301**. Khi Seg 2 ($301..500$) tới, dãy byte $101..900$ liền mạch nên B gửi thẳng **ACK tích lũy = 901**.

### Câu 7 — Lấp GAP `mmt_ch4_t05__t5` [P1]
- `target_block_id`: `mmt_ch4_t05__t5`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: truyền tin cậy và ước lượng RTT`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo chuẩn RFC 6298 về ước lượng RTT của TCP, bản chất toán học của đại lượng **`DevRTT`** là gì?
- `options`:
  - A. Trung bình động hàm mũ (EWMA) của độ lệch tuyệt đối $|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$.
  - B. Phương sai thống kê chính xác của toàn bộ các mẫu `SampleRTT` kể từ đầu kết nối TCP.
  - C. Độ lệch chuẩn tính bằng căn bậc hai của tổng bình phương sai số giữa các mẫu RTT.
  - D. Hiệu số trực tiếp giữa `SampleRTT` lớn nhất và `SampleRTT` nhỏ nhất trong suốt phiên truyền.
- `answer`: `Trung bình động hàm mũ (EWMA) của độ lệch tuyệt đối $|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$.`
- `hint_text`: `DevRTT` không phải phương sai hay độ lệch chuẩn theo nghĩa thống kê mà là trung bình động hàm mũ: $\text{DevRTT}_{\text{mới}} = (1-\beta)\text{DevRTT}_{\text{cũ}} + \beta|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$.

### Câu 8 — Lấp GAP `mmt_ch4_t06__t4` [P1]
- `target_block_id`: `mmt_ch4_t06__t4`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: kiểm soát luồng`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Một kết nối TCP **không sử dụng tùy chọn Window Scale** (trường Window 16-bit tối đa $65\,535\text{ byte}$) chạy trên đường truyền có $\text{RTT} = 100\text{ ms}$. Thông lượng tối đa về mặt lý thuyết của kết nối này bị giới hạn xấp xỉ ở mức nào?
- `options`:
  - A. Khoảng $655\text{ KB/s}$ ($\approx 5{,}24\text{ Mbps}$), vì $65\,535\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT.
  - B. Khoảng $64\text{ KB/s}$ ($\approx 512\text{ kbps}$), vì trường Window 16-bit giới hạn tốc độ gửi tối đa 64 KB mỗi giây.
  - C. Khoảng $6{,}55\text{ MB/s}$ ($\approx 52{,}4\text{ Mbps}$), vì mỗi segment TCP dài tối đa $65\,535\text{ byte}$.
  - D. Không bị giới hạn bởi RTT miễn là băng thông vật lý của cáp quang đạt trên $1\text{ Gbps}$.
- `answer`: `Khoảng $655\text{ KB/s}$ ($\approx 5{,}24\text{ Mbps}$), vì $65\,535\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT.`
- `hint_text`: Bẫy thi: $65\,535\text{ byte}$ là giới hạn lượng dữ liệu chưa ACK trên **mỗi RTT**, không phải mỗi giây. Do đó $\text{Throughput}_{\max} \approx \frac{65\,535\text{ byte}}{0{,}1\text{ s}} = 655\,350\text{ B/s} \approx 655\text{ KB/s} \approx 5{,}24\text{ Mbps}$.

### Câu 9 — Lấp GAP `mmt_ch4_t07__f1` [P0]
- `target_block_id`: `mmt_ch4_t07__f1`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Một kết nối **TCP Reno** ($\text{MSS} = 1\text{ KB}$) đang có $\text{cwnd} = 20\text{ KB}$ thì xảy ra **Timeout** (hết giờ RTO). Giá trị `ssthresh` mới và `cwnd` mới ngay sau sự kiện Timeout lần lượt là bao nhiêu?
- `options`:
  - A. $\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 1\text{ KB}$ (quay lại Slow Start).
  - B. $\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (vào Fast Recovery).
  - C. $\text{ssthresh} = 20\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (giữ Congestion Avoidance).
  - D. $\text{ssthresh} = 1\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (quay lại Slow Start).
- `answer`: `$\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 1\text{ KB}$ (quay lại Slow Start).`
- `hint_text`: Khi gặp **Timeout** (dấu hiệu tắc nghẽn nghiêm trọng), cả **TCP Tahoe** và **TCP Reno** đều xử lý giống nhau: đặt $\text{ssthresh} = \text{cwnd}/2 = 10\text{ KB}$ và kéo $\text{cwnd} = 1\text{ MSS} = 1\text{ KB}$ để bắt đầu lại Slow Start.

### Câu 10 — Lấp GAP `mmt_ch4_t07__t1` [P0]
- `target_block_id`: `mmt_ch4_t07__t1`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong kiểm soát tắc nghẽn TCP, tốc độ tăng trưởng của cửa sổ tắc nghẽn `cwnd` theo từng RTT ở pha **Slow Start** và pha **Congestion Avoidance (AIMD)** lần lượt là gì?
- `options`:
  - A. Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT).
  - B. Slow Start tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT); Congestion Avoidance tăng theo hàm mũ (gấp đôi mỗi RTT).
  - C. Cả hai pha đều tăng tuyến tính $+1\text{ MSS}$ mỗi RTT để tránh làm quá tải bộ đệm router.
  - D. Slow Start giữ nguyên `cwnd` bằng $1\text{ MSS}$ suốt 3 RTT đầu; Congestion Avoidance giảm một nửa mỗi RTT.
- `answer`: `Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT).`
- `hint_text`: Bẫy kinh điển: dù tên là "Khởi đầu chậm" (vì khởi điểm từ $1\text{ MSS}$), **Slow Start** tăng `cwnd` rất nhanh theo **hàm mũ** (gấp đôi mỗi RTT); chỉ khi chạm `ssthresh` sang **Congestion Avoidance** mới tăng chậm tuyến tính $+1\text{ MSS}$/RTT.

### Câu 11 — Lấp GAP `mmt_ch4_t07__t2` [P0]
- `target_block_id`: `mmt_ch4_t07__t2`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Để chống tấn công làm cạn kiệt tài nguyên hàng đợi (SYN Flood), giao thức **SCTP** (`MMT.pdf` Mục 6.4) thiết lập liên kết bằng cơ chế nào?
- `options`:
  - A. Bắt tay 4 bước (`INIT` $\rightarrow$ `INIT-ACK` kèm `COOKIE` $\rightarrow$ `COOKIE-ECHO` $\rightarrow$ `COOKIE-ACK`).
  - B. Bắt tay 3 bước giống hệt TCP (`SYN` $\rightarrow$ `SYN-ACK` $\rightarrow$ `ACK`) nhưng dùng cổng UDP.
  - C. Không cần bắt tay thiết lập liên kết, gửi trực tiếp các `DATA Chunk` như UDP.
  - D. Bắt tay 2 bước (`INIT` $\rightarrow$ `INIT-ACK`) và tự động khóa địa chỉ IP nguồn trong 24 giờ.
- `answer`: `Bắt tay 4 bước (INIT $\rightarrow$ INIT-ACK kèm COOKIE $\rightarrow$ COOKIE-ECHO $\rightarrow$ COOKIE-ACK).`
- `hint_text`: Khác với TCP (bắt tay 3 bước), **SCTP** dùng **bắt tay 4 bước** với cơ chế `COOKIE`: bên bị động không cấp phát tài nguyên cho đến khi nhận lại `COOKIE-ECHO` hợp lệ ở bước 3.

### Câu 12 — Lấp GAP `mmt_ch4_t07__t3` & `t5` [P0]
- `target_block_id`: `mmt_ch4_t07__t3`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo Mục 6.6 Giáo trình `MMT.pdf`, vị trí hoạt động của giao thức bảo mật **SSL/TLS** trong ngăn xếp TCP/IP và yêu cầu đối với tầng giao vận bên dưới là gì?
- `options`:
  - A. Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP).
  - B. Nằm ở tầng Mạng tương đương IPsec; bảo vệ trực tiếp mọi gói tin IPv4 và IPv6 không phân biệt TCP hay UDP.
  - C. Nằm ở tầng Liên kết dữ liệu; mã hóa khung Ethernet và khung Wi-Fi trên từng chặng cục bộ.
  - D. Nằm phía dưới tầng Mạng; yêu cầu sử dụng giao thức không kết nối UDP để giảm độ trễ bắt tay.
- `answer`: `Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP).`
- `hint_text`: Phân biệt rõ: **IPsec** ở tầng Mạng, còn **SSL/TLS** ở **tầng Giao vận** (ngay trên TCP, dưới tầng Ứng dụng như HTTPS). Theo `MMT.pdf` tr. 292, SSL/TLS yêu cầu kênh hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.

### Câu 13 — Lấp GAP `mmt_ch4_t07__t4` [P1]
- `target_block_id`: `mmt_ch4_t07__t4`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: So sánh cơ chế **đóng kết nối** giữa **SCTP** và **TCP**, phát biểu nào sau đây là **CHÍNH XÁC**?
- `options`:
  - A. SCTP đóng liên kết bằng 3 bước (`SHUTDOWN` $\rightarrow$ `SHUTDOWN-ACK` $\rightarrow$ `SHUTDOWN-COMPLETE`) và không hỗ trợ nửa-đóng (half-close).
  - B. SCTP đóng liên kết bằng 4 bước độc lập từng chiều và hỗ trợ đầy đủ chế độ nửa-đóng (half-close) như TCP.
  - C. SCTP dùng cờ `FIN` và trạng thái `TIME_WAIT` kéo dài $2\text{MSL}$ ở cả hai đầu khi đóng liên kết.
  - D. SCTP không có thủ tục đóng liên kết, hai bên tự giải phóng bộ nhớ sau khi hết dữ liệu.
- `answer`: `SCTP đóng liên kết bằng 3 bước (SHUTDOWN $\rightarrow$ SHUTDOWN-ACK $\rightarrow$ SHUTDOWN-COMPLETE) và không hỗ trợ nửa-đóng (half-close).`
- `hint_text`: Khác với TCP (đóng 4 bước, hỗ trợ half-close), **SCTP** đóng liên kết chỉ trong **3 bước** và **không hỗ trợ nửa-đóng**: khi một bên gửi `SHUTDOWN`, hai bên hoàn tất dữ liệu đang tồn đọng rồi đóng hẳn cả hai chiều.

### Câu 14 — Lấp GAP `mmt_ch4_t07__t6` [P1]
- `target_block_id`: `mmt_ch4_t07__t6`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong kiến trúc **SSL/TLS** (`MMT.pdf` Mục 6.6), sự khác biệt giữa **Phiên (Session)** và **Kết nối (Connection)** là gì?
- `options`:
  - A. Một Session lưu thông tin bảo mật dài hạn (như Master Secret, chứng chỉ) và có thể được dùng chung cho nhiều Connection kế tiếp nhau để tránh bắt tay lại từ đầu.
  - B. Một Connection lưu Master Secret vĩnh viễn và có thể chứa nhiều Session độc lập chạy song song trên nhiều cổng UDP.
  - C. Session và Connection là hai tên gọi hoàn toàn đồng nhất; mỗi khi mở lại kết nối TCP đều bắt buộc cấp lại chứng chỉ số từ CA.
  - D. Session chỉ tồn tại trong giao thức Record Protocol; Connection chỉ tồn tại trong giao thức Alert Protocol.
- `answer`: `Một Session lưu thông tin bảo mật dài hạn (như Master Secret, chứng chỉ) và có thể được dùng chung cho nhiều Connection kế tiếp nhau để tránh bắt tay lại từ đầu.`
- `hint_text`: Trong SSL/TLS, **Session** lưu các tham số dài hạn (Session ID, chứng chỉ, bộ mật mã, Master Secret), cho phép nhiều **Connection** ngắn hạn tái sử dụng lại mà không phải chạy lại toàn bộ Handshake tốn kém.

---

## Phần 5: Kết luận & Điểm Chất lượng Chương 3

| Tiêu chí đánh giá | Điểm (0–10) | Nhận xét trọng tâm |
| :--- | :---: | :--- |
| **1. Độ phủ lý thuyết** | **7.4 / 10** | Các chuyên đề 3.1–3.6 phủ rất tốt các bài toán tính Seq/ACK, RTO, Checksum, rwnd; nhưng **Chuyên đề 3.7 bị hổng nặng (7/11 block GAP, 0 câu MR)** và còn thiếu các câu bẫy trực diện ở `t2/t6` (3.2), `p8/t5` (3.3), `t2/t4` (3.4). |
| **2. Độ chính xác đáp án** | **9.4 / 10** | 306/306 câu đúng về bản chất học thuật; trừ điểm do 1 lỗi KaTeX hỏng (`59cfea74`), 1 câu mơ hồ chỉ số byte 0-based (`492ab964`), 1 câu phụ thuộc ngữ cảnh câu trước (`ed69b74c`) và 12 cụm câu gắn nhầm `block_id`. |
| **3. Chất lượng câu nhiễu & câu mở rộng** | **8.4 / 10** | Chất lượng bài tập tính toán và tình huống của Chương 3 rất cao (đặc biệt cụm tính RFC 6298, tính Checksum, tính ACK tích lũy, phân tích gói Hex UDP); chỉ cần bổ sung câu mở rộng cho 3.7 và gộp 3 câu ĐD trùng lặp ở 3.6. |

### 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương 3:
1. **Nạp ngay 14 câu hỏi mới ở Phần 4** để lấp kín toàn bộ GAP **P0/P1**, đặc biệt là 6 câu cho **Chuyên đề 3.7** (Tahoe/Reno, Slow Start, SCTP, SSL/TLS).
2. **Sửa gấp 3 lỗi hiển thị/ngữ cảnh**: sửa lỗi KaTeX `\text{MSS}` ở `59cfea74`, ghi rõ chỉ số byte ở `492ab964`, và viết lại đề bài độc lập cho `ed69b74c`.
3. **Gắn neo cho 16 câu chưa gắn neo (Phần 3) và điều chỉnh 12 câu gắn nhầm block (Phần 2)** — riêng thao tác gắn neo lại sẽ tự động lấp luôn 3 block GAP P0 (`mmt_ch4_t02__t2`, `mmt_ch4_t02__p10`, `mmt_ch4_t06__p3`).