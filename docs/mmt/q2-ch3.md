# TỔNG KIỂM ĐỊNH & CHUẨN HÓA CHƯƠNG 3 (CHUẨN THI 40 PHÚT)
**Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)** (`mmt_ch4`)

- **Nguồn chân lý ưu tiên:** (1) Hướng dẫn ôn thi của Giảng viên (`transcript_huong_dan_on_thi_mmt` & `Thống kê mục ôn tập`) $\rightarrow$ (2) Giáo trình `MMT.pdf` (Ch.6: Tầng Giao vận) $\rightarrow$ (3) Ngân hàng hiện có (`03_chuong_3_qa_mapping.md`: 306 câu).
- **Định mức đề thi:** 40 câu / 40 phút $\Rightarrow$ Chương 3 chiếm **~8 câu (20%)**. Giảng viên cảnh báo chương này có nhiều **câu hỏi tình huống rất phức tạp** về **Header (vị trí bit/byte, Data Offset, 6 Flags)**, **Seq–ACK mất gói/sai thứ tự**, **số bit truyền lại**, **RTT/RTO/MSL** và **Receive Window (`rwnd`)**.

---

## Phần 1: Phân tầng Phạm vi 7 Chuyên đề Chương 3 (CORE / TEXTBOOK / OUT-OF-SCOPE)

| Chuyên đề | Tầng `[CORE]` (Trọng tâm thầy nhấn mạnh — Ưu tiên ra đề) | Tầng `[TEXTBOOK]` (Có trong `MMT.pdf` — Chỉ giữ 1–2 câu ĐD phòng quét rộng) | Tầng `[OUT-OF-SCOPE]` (Nên ẩn / gắn cờ tham khảo khỏi đề thi thử 40 phút) |
| :--- | :--- | :--- | :--- |
| **3.1 Tổng quan, cổng & socket** | **Port 16-bit** (dải Well-known `0–1023`, Dynamic `49152–65535`), **Socket** (UDP bộ 2 vs TCP bộ 4), ứng dụng nào dùng **TCP vs UDP** & lý do chọn, ánh xạ cổng chuẩn. | Trình tự lời gọi Socket TCP (`socket → bind → listen → accept`), mô hình push/pull. | **`mmt_ch4_t01__p10`** (`a96aeb74`, `0ca29d77`): tệp `/etc/services` trên Linux — chi tiết hệ điều hành, không thuộc trọng tâm thi 40 phút. |
| **3.2 UDP: cấu trúc & checksum** | **Header UDP cố định 8 byte** (4 trường 16-bit, vị trí byte 1–8, Payload từ byte 9); **tính `Payload = Length - 8`**; **đọc Header UDP dạng Hex**; **Checksum bù 1** (nhớ vòng + đảo bit, Pseudo-header, bắt buộc trên IPv6); UDP hủy gói lỗi không truyền lại. | Quy tắc đặc biệt Checksum `0x0000 → 0xFFFF` (RFC 768); hàng đợi nhận socket UDP (giữ ranh giới datagram). | *(Không có)* |
| **3.3 TCP: segment, Seq & Flags** | **Header TCP 20–60 byte** (`Data Offset` 4-bit $\times 4$ B, vị trí byte/bit từng trường); **6 cờ điều khiển (`SYN, ACK, FIN, RST, PSH, URG`)**; **quy tắc tiêu thụ số thứ tự** (`SYN=1, FIN=1, ACK thuần=0, DATA=k`); **tính Seq/ACK tích lũy**. | Delayed ACK ($\le 500\text{ ms}$); đóng kết nối 3 bước khi gộp FIN+ACK. | *(Không có)* |
| **3.4 TCP: thiết lập & đóng** | **Bắt tay 3 bước** (`SYN → SYN+ACK → ACK`, tính Seq/Ack); **đóng 4 bước (half-close)**; **`TIME_WAIT = 2 × MSL`** (chỉ bên chủ động đóng); phân biệt **`CLOSE_WAIT` vs `TIME_WAIT`**; cờ `RST` khi cổng đóng (`Ack = x+1`). | Kết nối bán mở & **SYN Cookies** chống SYN Flood. | *(Không có)* |
| **3.5 TCP: truyền tin cậy & RTT** | **ARQ & Stop-and-Wait** (tính hiệu suất $U$); **tình huống mất gói / đến sai thứ tự** (chờ $N$ nhận $N+1$ $\rightarrow$ đệm + Duplicate ACK = $N$, **Fast Retransmit** 3 DupACKs, tính số bit truyền lại); **ước lượng RTT & RTO** theo RFC 6298 ($\alpha=0{,}125, \beta=0{,}25$, dùng `EstimatedRTT` cũ). | Nguyên tắc **Karn/Partridge** (không lấy `SampleRTT` từ segment truyền lại); ý nghĩa `DevRTT`. | *(Chuyển 2 câu GBN/SR thuần `d3351f62`, `4cb32c90` về Ch.5 để tránh trùng xuyên chương)*. |
| **3.6 TCP: kiểm soát luồng** | **Flow Control (`rwnd`)** vs **Congestion Control (`cwnd`)**; tính **`rwnd = RcvBuffer - (LastByteRcvd - LastByteRead)`**; **số byte gửi thêm tối đa** ($\text{rwnd} - \text{đang bay}$); **Zero Window Probe** khi `rwnd = 0`. | Giới hạn Window 16-bit ($65535/\text{RTT}$) & **Window Scale**; Nagle (gửi) vs Clark (nhận); không dịch lùi bờ phải cửa sổ. | *(Không có)* |
| **3.7 Kiểm soát tắc nghẽn, SCTP & SSL/TLS** | Cửa sổ hiệu dụng $W_{eff} = \min(\text{cwnd}, \text{rwnd})$; **Slow Start** (tăng hàm mũ) vs **Congestion Avoidance** (tăng tuyến tính); phản ứng **Timeout vs 3 DupACKs** (TCP Tahoe vs TCP Reno). | **SCTP** (`MMT.pdf` Mục 6.4: bắt tay 4 bước `COOKIE`, đóng 3 bước không half-close, Header 12 B CRC-32) và **SSL/TLS** (`MMT.pdf` Mục 6.6: 4 giao thức con, `Session` vs `Connection`) — **giữ gọn 3–4 câu ĐD**, không dàn trải MR. | *(Không có)* |

---

## Phần 2: Khử Trùng Lặp, Sửa Lỗi & Chuẩn hóa Ngân hàng Hiện có (Chương 3)

### A. Danh sách Khử Trùng Lặp (Xóa 10 câu · Gộp 17 ĐD → MR)

| Chuyên đề | Cụm trùng lặp (`id8`) | Mức độ | Hành động chuẩn hóa |
| :--- | :--- | :---: | :--- |
| 3.1 | `1f25a65e` (ĐD), `83bf5c29` (ĐD), `e21fe1df` (ĐD), `5ec73142` (ĐD chưa neo) | Trùng ĐD (4-tuple) | **GIỮ** `e21fe1df` + `1f25a65e` (gộp MR); **XÓA** `83bf5c29` (giữ MR `5ba15a5a` hỏi UDP) và `5ec73142`. |
| 3.1 | `138c9f2c` (ĐD), `e4df5bac` (ĐD) | Trùng ĐD (cổng chuẩn) | **GIỮ** `e4df5bac`; **GỘP** `138c9f2c` thành MR. |
| 3.2 | `1c6ead71` (ĐD), `53ce742e` (ĐD) | Trùng ĐD (Header UDP) | **GIỮ** `1c6ead71`; **GỘP** `53ce742e` thành MR. |
| 3.2 | `1096db78` (ĐD), `4ac871ff` (ĐD) | Trùng ĐD (Pseudo-header) | **GIỮ** `1096db78`; **GỘP** `4ac871ff` thành MR. |
| 3.2 | `2a4dd1e4` (ĐD), `be32af72` (ĐD), `cb16c072` (ĐD) | Trùng ĐD (UDP lỗi) | **GIỮ** `2a4dd1e4`; **GỘP** `be32af72` thành MR; **XÓA** `cb16c072`. |
| 3.2 | `21aa59b8` (ĐD), `e5d74856` (ĐD) | Trùng ĐD (`Length - 8`) | **GIỮ** `e5d74856`; **GỘP** `21aa59b8` thành MR. |
| 3.3 | `4fca713c` (ĐD), `d0d14a34` (ĐD), `c895de5f` (ĐD) | Trùng ĐD (tính ACK) | **GIỮ** `d0d14a34`; **GỘP** `c895de5f` thành MR; **XÓA** `4fca713c`. |
| 3.3 & 3.4 | `a2ee2515` (3.3), `2f03e6b1` (3.4), `93af2213` (3.4 chưa neo) | Trùng 100% (`TIME_WAIT`) | **GIỮ** `2f03e6b1` tại 3.4; **GỘP** `a2ee2515` thành MR; **XÓA** `93af2213`. |
| 3.3 & 3.4 | `97edbbd6` (3.3), `61dd4d8b` (3.4), `b79d1013` (3.4) | Trùng ĐD (3-way Seq/Ack) | **GIỮ** `b79d1013` tại 3.4; **GỘP** `61dd4d8b`, `97edbbd6` thành MR. |
| 3.3 & 3.5 | `7a36df77` (3.3), `f5f4b660` (3.3), `f8e3206e` (3.5) | Trùng ĐD (mất S2 → DupACK) | **GIỮ** `f8e3206e` tại 3.5; **GỘP** `7a36df77` thành MR; **XÓA** `f5f4b660`. |
| 3.4 | `1c27ac4e` (ĐD), `5a280c0f` (ĐD) | Trùng ĐD (half-close) | **GIỮ** `1c27ac4e`; **GỘP** `5a280c0f` thành MR. |
| 3.5 | `7e27f2cc` (ĐD), `bc2e0050` (ĐD), `3edd296b` (ĐD) | Trùng ĐD (`4 × DevRTT`) | **GIỮ** `bc2e0050`; **GỘP** `7e27f2cc` thành MR; **XÓA** `3edd296b`. |
| 3.5 | `055e3b38` (ĐD), `ffc80aa1` (ĐD) | Trùng ĐD (Timeout/3 DupACKs) | **GIỮ** `055e3b38`; **GỘP** `ffc80aa1` thành MR. |
| 3.6 | `6949133f` (ĐD), `b7182a5c` (ĐD), `eedd90b2` (ĐD) | Trùng 100% (Flow vs Cong) | **GIỮ** `6949133f`; **GỘP** `eedd90b2` thành MR; **XÓA** `b7182a5c`. |
| 3.6 | `6056706d` (ĐD), `a883fdb7` (ĐD), `be48d119` (ĐD) | Trùng ĐD (tính `rwnd`) | **GIỮ** `6056706d`; **GỘP** `a883fdb7`, `be48d119` thành MR. |
| Xuyên Ch. | `d3351f62` (3.5), `4cb32c90` (3.5) | Trùng Ch.5 (`f31db13c`, `b57b488f`) | **XÓA** ở Chương 3 (giữ bản chuẩn tại Chương 5 mục 5.5). |

### B. Sửa lỗi KaTeX / Ngữ cảnh, Gắn lại `block_id` & Gán neo 16 câu chưa gắn neo

| `id8` | Hành động sửa cụ thể |
| :--- | :--- |
| `59cfea74` | **Sửa lỗi KaTeX:** sửa `($	ext{MSS} = 1\text{ KB}$)` thành `($\text{MSS} = 1\text{ KB}$)`. |
| `492ab964` | **Sửa mơ hồ chỉ số byte:** thêm rõ *"(đánh số byte từ 1)"* và đổi đáp án về `Byte 9–12` cho đồng nhất toàn bộ Chương 3. |
| `ed69b74c` | **Sửa lỗi phụ thuộc ngữ cảnh:** bỏ cụm *"Cùng tình huống trên..."*, viết lại đề bài độc lập hoàn chỉnh. |
| `70fc2e57`, `7c358061`, `976457c5`, `9a8f0712` | Gắn neo lần lượt: `t01__p2`, `t01__p1/p4`, `t01__p4/f1`, `t02__t4/p7`. |
| `1047016a`, `cc54465b`, `f33add0f` | Gắn neo lần lượt: `t02__f1/t1`, `t02__p10/f1`, `t02__p10/t1` *(2 câu Hex lấp trực tiếp GAP `p10`)*. |
| `14ecfa50`, `cd79ba4b`, `316e8be9`, `fd733c18` | Gắn neo lần lượt: `t03__p4`, `t03__p3`, `t04__p1/f1`, `t04__p7/t6`. |
| `49134397`, `a9831932`, `bc7405fc` | Gắn neo lần lượt: `t06__p1/p4`, `t06__p3/f1`, `t06__p3` + `t07__p1`. |
| `641db6fd`, `e5d74856`, `723974c3`, `92cc9328`, `20c4e19a`, `749a6457`, `b01e471b`, `f14fa3e5` | Điều chỉnh neo bị gắn nhầm vào `p1`: `641db6fd` $\rightarrow$ `t02__p3/t2`; `e5d74856` $\rightarrow$ `t02__f1/p2`; `723974c3` $\rightarrow$ `t04__p2/t1`; `92cc9328` $\rightarrow$ `t04__p3/f1`; `20c4e19a` $\rightarrow$ `t05__f1/p3/t1`; `749a6457` $\rightarrow$ `t05__f1/p6`; `b01e471b` $\rightarrow$ `t05__p2/t2`; `f14fa3e5` $\rightarrow$ `t06__f1/p3`. |
| `a96aeb74`, `0ca29d77` | Gắn cờ **`[OUT-OF-SCOPE]`** (`/etc/services` Linux — không trộn vào đề thi thử 40 phút). |

---

## Phần 3: Bổ sung Câu hỏi Mới — Tối ưu cho Đề thi 40 Phút (10 câu tinh gọn)

Tập trung toàn bộ vào **8 câu `[CORE]`** đánh thẳng vào các bẫy và bài toán phức tạp thầy nhấn mạnh, kèm **2 câu `[TEXTBOOK]`** cốt lõi cho phần Kiểm soát tắc nghẽn TCP:

### Câu 1 `[CORE]` — `mmt_ch4_t02__t6` (Bẫy tính Checksum bù 1 có nhớ vòng)
- `target_block_id`: `mmt_ch4_t02__t6`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `UDP: cấu trúc, checksum và ứng dụng`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Khi tính Internet Checksum 16-bit cho hai từ `0xFFFF` và `0x0002`, giá trị Checksum 16-bit **đúng chuẩn** (sau khi cộng bù 1 có nhớ vòng và đảo bit) là bao nhiêu?
- `options`:
  - A. `0xFFFD`
  - B. `0xFFFE`
  - C. `0x0002`
  - D. `0x0001`
- `answer`: `0xFFFD`
- `hint_text`: `0xFFFF + 0x0002 = 0x10001`; gập bit nhớ tràn `1` về bit thấp nhất được `0x0002`; đảo toàn bộ 16 bit thu được `~0x0002 = 0xFFFD`.

### Câu 2 `[CORE]` — `mmt_ch4_t03__p8` & `t5` (Quy tắc tiêu thụ số thứ tự — `MMT.pdf` tr. 301)
- `target_block_id`: `mmt_ch4_t03__p8`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: segment, số thứ tự và cờ điều khiển`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Số lượng số thứ tự (Sequence Numbers) bị tiêu thụ bởi bốn loại phân đoạn TCP: **(1) `SYN` thuần, (2) `ACK` thuần (0 byte dữ liệu), (3) `FIN` thuần, (4) `DATA` dài $500\text{ byte}$** lần lượt là bao nhiêu?
- `options`:
  - A. $1,\; 0,\; 1,\; 500$
  - B. $1,\; 1,\; 1,\; 500$
  - C. $0,\; 0,\; 1,\; 500$
  - D. $1,\; 0,\; 0,\; 501$
- `answer`: `$1,\; 0,\; 1,\; 500$`
- `hint_text`: `SYN` thuần, `SYN+ACK` và `FIN` thuần tiêu thụ **1** số thứ tự ảo; **`ACK` thuần (0 byte dữ liệu) tiêu thụ 0 số thứ tự**; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng $k$ số.

### Câu 3 `[CORE]` — `mmt_ch4_t03__f1` (Giải mã vị trí bit/byte Header TCP — Thầy nhấn mạnh)
- `target_block_id`: `mmt_ch4_t03__f1`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: segment, số thứ tự và cờ điều khiển`
- `difficulty`: `medium`
- `q_type`: `packet_analysis`
- `question`: Trong phần cố định 20 byte của Header TCP (đánh số byte từ 1, bit từ 0), ba trường **Data Offset (4 bit)**, **Reserved (6 bit)** và **6 cờ điều khiển (`URG..FIN`)** lần lượt chiếm khoảng bit nào?
- `options`:
  - A. Bit `96–99`, Bit `100–105` và Bit `106–111` (nằm trong Byte 13–14).
  - B. Bit `64–67`, Bit `68–73` và Bit `74–79` (nằm trong Byte 9–10).
  - C. Bit `112–115`, Bit `116–121` và Bit `122–127` (nằm trong Byte 15–16).
  - D. Bit `32–35`, Bit `36–41` và Bit `42–47` (nằm trong Byte 5–6).
- `answer`: `Bit 96–99, Bit 100–105 và Bit 106–111 (nằm trong Byte 13–14).`
- `hint_text`: 12 byte đầu (bit `0–95`) là Port (4B) + Seq (4B) + Ack (4B). Tiếp theo ở Byte 13–14 là Data Offset (`96–99`), Reserved 6 bit (`100–105`) và 6 cờ điều khiển (`106–111`).

### Câu 4 `[CORE]` — `mmt_ch4_t04__t2` (Bẫy bên nào vào `TIME_WAIT`)
- `target_block_id`: `mmt_ch4_t04__t2`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: thiết lập và đóng kết nối`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong quá trình đóng kết nối TCP 4 bước thông thường, phát biểu nào **ĐÚNG** về phía phải đi vào trạng thái `TIME_WAIT` ($2 \times \text{MSL}$)?
- `options`:
  - A. Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái `TIME_WAIT`.
  - B. Cả hai bên (client và server) đều bắt buộc vào `TIME_WAIT` đồng thời trong $2 \times \text{MSL}$.
  - C. Luôn là phía máy chủ (server) vào `TIME_WAIT`, bất kể bên nào gửi FIN trước.
  - D. Chỉ bên bị động đóng (bên ở trạng thái `LAST_ACK`) mới vào trạng thái `TIME_WAIT`.
- `answer`: `Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái TIME_WAIT.`
- `hint_text`: Chỉ bên gửi ACK cuối cùng (bên chủ động đóng gửi FIN trước) mới vào `TIME_WAIT` để kịp gửi lại ACK nếu ACK cuối bị mất.

### Câu 5 `[CORE]` — `mmt_ch4_t04__t4` (Bẫy phân biệt `CLOSE_WAIT` vs `TIME_WAIT`)
- `target_block_id`: `mmt_ch4_t04__t4`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: thiết lập và đóng kết nối`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Phân biệt chính xác hai trạng thái đóng kết nối TCP là **`CLOSE_WAIT`** và **`TIME_WAIT`**, nhận định nào ĐÚNG?
- `options`:
  - A. `CLOSE_WAIT` thuộc bên bị động đóng chờ ứng dụng cục bộ đóng socket; `TIME_WAIT` thuộc bên chủ động đóng chờ hết $2\text{MSL}$ sau ACK cuối.
  - B. `TIME_WAIT` thuộc bên bị động đóng chờ ứng dụng cục bộ đóng socket; `CLOSE_WAIT` thuộc bên chủ động đóng chờ hết $2\text{MSL}$ sau ACK cuối.
  - C. Cả `CLOSE_WAIT` và `TIME_WAIT` đều là trạng thái của bên chủ động đóng trước khi nhận FIN.
  - D. `CLOSE_WAIT` chỉ xuất hiện khi có cờ `RST`; `TIME_WAIT` chỉ xuất hiện khi bắt tay chưa xong.
- `answer`: `CLOSE_WAIT thuộc bên bị động đóng chờ ứng dụng cục bộ đóng socket; TIME_WAIT thuộc bên chủ động đóng chờ hết $2\text{MSL}$ sau ACK cuối.`
- `hint_text`: `CLOSE_WAIT` ở phía bị động (đã nhận FIN và trả ACK, chờ ứng dụng gọi `close()`); `TIME_WAIT` ở phía chủ động sau khi gửi ACK cuối.

### Câu 6 `[CORE]` — `mmt_ch4_t05__p9` (Tình huống Seq–ACK phức tạp — Thầy nhấn mạnh)
- `target_block_id`: `mmt_ch4_t05__p9`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: truyền tin cậy và ước lượng RTT`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Máy A gửi lần lượt 4 segment TCP (mỗi segment $200\text{ byte}$): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). Giả sử chỉ riêng **Seg 2 bị mất**, các segment còn lại đến B nguyên vẹn. Giá trị ACK mà B gửi trả lần lượt sau khi nhận **Seg 3**, **Seg 4** và sau khi nhận lại **Seg 2** là gì?
- `options`:
  - A. `ACK = 301`, `ACK = 301` và `ACK = 901`.
  - B. `ACK = 701`, `ACK = 901` và `ACK = 501`.
  - C. `ACK = 301`, `ACK = 301` và `ACK = 501`.
  - D. `ACK = 501`, `ACK = 701` và `ACK = 901`.
- `answer`: `ACK = 301, ACK = 301 và ACK = 901.`
- `hint_text`: Nhận Seg 1 ($101..300$) $\rightarrow$ chờ $301$. Khi Seg 3 và Seg 4 tới sớm, TCP đệm lại cả hai nhưng vẫn gửi Duplicate ACK = $301$. Khi Seg 2 ($301..500$) tới, dãy $101..900$ liền mạch nên B gửi thẳng **ACK tích lũy = 901**.

### Câu 7 `[CORE]` — `mmt_ch4_t06__t4` (Bẫy giới hạn Window 16-bit theo RTT)
- `target_block_id`: `mmt_ch4_t06__t4`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `TCP: kiểm soát luồng`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Một kết nối TCP **không dùng Window Scale** (trường Window 16-bit tối đa $65\,535\text{ byte}$) chạy trên đường truyền có $\text{RTT} = 100\text{ ms}$. Thông lượng tối đa về lý thuyết của kết nối này bị giới hạn xấp xỉ ở mức nào?
- `options`:
  - A. Khoảng $655\text{ KB/s}$ ($\approx 5{,}24\text{ Mbps}$), vì $65\,535\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT.
  - B. Khoảng $64\text{ KB/s}$ ($\approx 512\text{ kbps}$), vì trường Window 16-bit giới hạn tốc độ gửi tối đa 64 KB mỗi giây.
  - C. Khoảng $6{,}55\text{ MB/s}$ ($\approx 52{,}4\text{ Mbps}$), vì mỗi segment TCP dài tối đa $65\,535\text{ byte}$.
  - D. Không bị giới hạn bởi RTT miễn là băng thông vật lý của liên kết đạt trên $1\text{ Gbps}$.
- `answer`: `Khoảng $655\text{ KB/s}$ ($\approx 5{,}24\text{ Mbps}$), vì $65\,535\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT.`
- `hint_text`: $65\,535\text{ byte}$ là giới hạn dữ liệu chưa ACK trên **mỗi RTT** (không phải mỗi giây): $\text{Throughput}_{\max} \approx \frac{65\,535}{0{,}1} \approx 655\text{ KB/s} \approx 5{,}24\text{ Mbps}$.

### Câu 8 `[CORE]` — `mmt_ch4_t07__f1` (Phản ứng Timeout của TCP Reno/Tahoe)
- `target_block_id`: `mmt_ch4_t07__f1`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `calculation`
- `question`: Một kết nối **TCP Reno** ($\text{MSS} = 1\text{ KB}$) đang có $\text{cwnd} = 20\text{ KB}$ thì xảy ra **Timeout** (hết giờ RTO). Giá trị `ssthresh` mới và `cwnd` mới ngay sau sự kiện Timeout lần lượt là bao nhiêu?
- `options`:
  - A. $\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 1\text{ KB}$ (quay lại Slow Start).
  - B. $\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (vào Fast Recovery).
  - C. $\text{ssthresh} = 20\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (giữ Congestion Avoidance).
  - D. $\text{ssthresh} = 1\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (quay lại Slow Start).
- `answer`: `$\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 1\text{ KB}$ (quay lại Slow Start).`
- `hint_text`: Khi gặp **Timeout**, cả Tahoe và Reno đều đặt $\text{ssthresh} = \text{cwnd}/2 = 10\text{ KB}$ và kéo $\text{cwnd} = 1\text{ MSS} = 1\text{ KB}$ để bắt đầu lại Slow Start.

### Câu 9 `[CORE]` — `mmt_ch4_t07__t1` (Bẫy tốc độ tăng Slow Start vs Congestion Avoidance)
- `target_block_id`: `mmt_ch4_t07__t1`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong kiểm soát tắc nghẽn TCP, tốc độ tăng trưởng của `cwnd` theo từng RTT ở pha **Slow Start** và pha **Congestion Avoidance (AIMD)** lần lượt là gì?
- `options`:
  - A. Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT).
  - B. Slow Start tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT); Congestion Avoidance tăng theo hàm mũ (gấp đôi mỗi RTT).
  - C. Cả hai pha đều tăng tuyến tính $+1\text{ MSS}$ mỗi RTT để tránh quá tải bộ đệm router.
  - D. Slow Start giữ nguyên `cwnd` bằng $1\text{ MSS}$ suốt 3 RTT đầu; Congestion Avoidance giảm một nửa mỗi RTT.
- `answer`: `Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT).`
- `hint_text`: Dù gọi là "Khởi đầu chậm", **Slow Start** tăng `cwnd` theo **hàm mũ** (gấp đôi mỗi RTT); chỉ khi chạm `ssthresh` sang **Congestion Avoidance** mới tăng tuyến tính $+1\text{ MSS}$/RTT.

### Câu 10 `[TEXTBOOK]` — `mmt_ch4_t07__t3` (Bẫy vị trí tầng của SSL/TLS vs IPsec)
- `target_block_id`: `mmt_ch4_t07__t3`
- `chapter`: `Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)`
- `topic`: `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo `MMT.pdf` (Mục 6.6), vị trí hoạt động của giao thức bảo mật **SSL/TLS** trong ngăn xếp TCP/IP và yêu cầu đối với tầng giao vận bên dưới là gì?
- `options`:
  - A. Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP).
  - B. Nằm ở tầng Mạng tương đương IPsec; bảo vệ trực tiếp mọi gói tin IPv4 và IPv6 không phân biệt TCP hay UDP.
  - C. Nằm ở tầng Liên kết dữ liệu; mã hóa khung Ethernet và khung Wi-Fi trên từng chặng cục bộ.
  - D. Nằm phía dưới tầng Mạng; yêu cầu sử dụng giao thức không kết nối UDP để giảm độ trễ bắt tay.
- `answer`: `Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP).`
- `hint_text`: **IPsec** ở tầng Mạng, còn **SSL/TLS** ở tầng Giao vận (trên TCP, dưới HTTP). Theo `MMT.pdf` tr. 292, SSL/TLS yêu cầu tầng giao vận hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.