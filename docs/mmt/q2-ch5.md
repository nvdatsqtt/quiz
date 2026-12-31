# TỔNG KIỂM ĐỊNH & CHUẨN HÓA CHƯƠNG 5 (CHUẨN THI 40 PHÚT)
**Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ** (`mmt_ch2`)

- **Nguồn chân lý ưu tiên:** (1) Hướng dẫn ôn thi của Giảng viên (`transcript_huong_dan_on_thi_mmt` & `Thống kê mục ôn tập`) $\rightarrow$ (2) Giáo trình `MMT.pdf` (Ch.4: Tầng Liên kết dữ liệu) $\rightarrow$ (3) Ngân hàng hiện có (`05_chuong_5_qa_mapping.md`: 467 câu).
- **Định mức đề thi:** 40 câu / 40 phút $\Rightarrow$ Chương 5 chiếm **~8 câu (20%)**. Giảng viên nhấn mạnh **"rất nhiều câu về CRC"**, **ALOHA (thông lượng & Vulnerable Time)**, **CSMA / CSMA/CA / CSMA/CD**, **Hamming**, **Ethernet MAC (Unicast/Multicast/Broadcast)**, **ARP** và **phân biệt thiết bị LAN (Hub, Repeater, AP, NIC, Switch)**.

---

## Phần 1: Phân tầng Phạm vi 9 Chuyên đề Chương 5 (CORE / TEXTBOOK / OUT-OF-SCOPE)

| Chuyên đề | Tầng `[CORE]` (Trọng tâm thầy nhấn mạnh — Ưu tiên ra đề) | Tầng `[TEXTBOOK]` (Có trong `MMT.pdf` — Chỉ giữ 1–2 câu ĐD phòng quét rộng) | Tầng `[OUT-OF-SCOPE]` (Nên ẩn / gắn cờ tham khảo khỏi đề thi thử 40 phút) |
| :--- | :--- | :--- | :--- |
| **5.1 Tổng quan tầng liên kết** | Phạm vi **node-to-node (hop-to-hop)**, đối chiếu 4 tầng, đơn vị **Frame**, 2 lớp con **LLC & MAC** (IEEE 802). | Địa chỉ IP gắn với từng giao diện router (`p5`). | *(Không có)* |
| **5.2 Đóng khung & nhồi bit/byte** | Cờ biên khung `01111110`, **quy tắc nhồi bit** (chèn `0` sau 5 bit `1` liên tiếp — kể cả bẫy `111110` $\rightarrow$ `1111100`) & giải nhồi; **nhồi byte** (`ESC` trước `FLAG`/`ESC`). | **HDLC** (3 loại khung `I, S, U` — `MMT.pdf` Hình 4.8) và **PPP** (hướng byte, PAP/CHAP, **không kiểm soát luồng & không đánh số thứ tự**). | *(Không có)* |
| **5.3 Phát hiện & sửa lỗi** | Lỗi đơn vs lỗi cụm, phát hiện lỗi vs FEC, **khoảng cách Hamming** ($d_{min}$, phát hiện $t = d_{min}-1$, sửa $s = \lfloor(d_{min}-1)/2\rfloor$), Parity đơn & 2D Parity. | Tính chất mã khối tuyến tính (đóng dưới phép XOR); Checksum 16-bit lỗi bù trừ. | *(Không có)* |
| **5.4 CRC và checksum** | **(Cực nóng)** Đa thức sinh $G(x)$ bậc $r$, **chia XOR (modulo-2)** tìm FCS & kiểm tra syndrome = 0; lỗi bị bỏ lọt khi $E(x)$ chia hết cho $G(x)$; **3 mốc lỗi cụm** ($L \le r \Rightarrow 0$, **$L = r+1 \Rightarrow 2^{-(r-1)}$**, $L > r+1 \Rightarrow 2^{-r}$); so sánh `1011` vs `1001`. | Internet Checksum bù 1 trên 4-bit/16-bit. | *(Không có)* |
| **5.5 Điều khiển luồng & ARQ** | Flow Control, **Stop-and-Wait** (hiệu suất $U = \frac{T_{fr}}{T_{fr}+\text{RTT}}$, số thứ tự 0/1), **Go-Back-N** ($W_s \le 2^m-1$) vs **Selective Repeat** ($W_s \le 2^{m-1}$), Piggybacking. | Bỏ qua im lặng (silent discard); giao thức kênh lý tưởng (Simplest). | *(Không có)* |
| **5.6 Đa truy cập kênh truyền** | **Pure ALOHA** ($2T_{fr}$, 18,4%) & **Slotted ALOHA** ($T_{fr}$, 36,8%) — tính $G$, $S$, số khung/giây; **CSMA** ($T_v = T_p$, 1/non/p-persistent); **CSMA/CD** (Jamming, Backoff, $L_{min} = 2RT_p$); **CSMA/CA** (IFS, CW, ACK, RTS/CTS, **NAV**, **Hidden vs Exposed Terminal**). | Truy cập có điều khiển (**Polling** `Select/Poll/NAK`, Reservation, Token Passing) & Phân kênh (**FDMA/TDMA/CDMA** — bẫy bit `0` = $-1$, im lặng = $0$). | *(Không có)* |
| **5.7 Ethernet & địa chỉ MAC** | Khung Ethernet II ($64$–$1518\text{ B}$, Payload $46$–$1500\text{ B}$, tính **Padding**), EtherType (`0x0800`, `0x0806`, `0x86DD`), nhận diện **Unicast / Multicast / Broadcast** qua bit LSB byte đầu; **ARP** (Request Broadcast, Reply Unicast, qua Default Gateway khi khác LAN); IP đầu–cuối vs MAC từng chặng. | Half-duplex vs Full-duplex (không cần CSMA/CD); 1000BASE-T dùng 4 cặp dây. | **`5afbaa30`, `8047205d`** (Mã hóa đường truyền Tầng Vật lý: `Manchester`, `4B/5B + MLT-3`, `NRZI`, `10Base-2`); **`1ac05d5a`, `b1ea261c`** (bấm cáp thẳng/chéo T568A/B); **`863fb791`, `79ba9c79`, `a9f6cacb`, `4f764dd7`** (thuộc Chương 4 — chuyển về Ch.4). |
| **5.8 Switch & chuyển mạch LAN** | Phân biệt **NIC, Repeater, Hub (L1), Bridge/Switch (L2), AP (L2), Router (L3)**; Switch học **MAC nguồn**, chuyển theo **MAC đích** (Forward/Filter/Flood); đếm **miền xung đột** vs **miền quảng bá**. | 3 chế độ Switch (`Store-and-forward`, `Cut-through`, `Fragment-free`); giao thức **STP** chống Broadcast Storm. | *(Chuyển `fb1fdd08` + MR về 5.6 vì là Hidden Terminal/RTS-CTS của Wi-Fi)*. |
| **5.9 WLAN và VLAN** | **VLAN** (tách miền quảng bá logic, **2 máy khác VLAN cùng Switch L2 cần Router/L3 để ping**); **WLAN** (Infrastructure vs Ad-hoc/IBSS, Multipath, SNR). | Kiến trúc **802.11** (BSS/ESS, **4 trường MAC**); **Access vs Trunk** (thẻ **802.1Q dài 4 byte**, 12-bit VID, 4094 VLAN, khung tối đa 1522 B). | *(Không có)* |

---

## Phần 2: Khử Trùng Lặp, Sửa Lỗi & Chuẩn hóa Ngân hàng Hiện có (Chương 5)

### A. Danh sách Khử Trùng Lặp (Xóa 19 câu · Gộp 20 ĐD → MR)

| Chuyên đề | Cụm trùng lặp (`id8`) | Mức độ | Hành động chuẩn hóa |
| :--- | :--- | :---: | :--- |
| 5.1 | `687b87a4` (ĐD), `8c027efa` (ĐD) | Trùng ĐD (node-to-node) | **GIỮ** `8c027efa`; **GỘP** `687b87a4` thành MR. |
| 5.1 | `176b30b4` (ĐD), `3f95009b` (ĐD) | Trùng ĐD (LLC & MAC) | **GIỮ** `176b30b4`; **GỘP** `3f95009b` thành MR. |
| 5.2 | `0a5af35c` (ĐD), `f4bc2065` (ĐD) | Trùng 100% (`01111110111110`) | **GIỮ** `0a5af35c`; **XÓA** `f4bc2065`. |
| 5.2 | `5b93589f` (ĐD), `675a4322` (ĐD) | Trùng ĐD (quy tắc nhồi bit) | **GIỮ** `5b93589f`; **GỘP** `675a4322` thành MR. |
| 5.2 | `6d839923` (ĐD), `d50a1fa6` (ĐD chưa neo) | Trùng 100% (`01111110`) | **GIỮ** `6d839923`; **XÓA** `d50a1fa6`. |
| 5.2 | `884a1809` (ĐD), `b69af324` (ĐD) | Trùng ĐD (nhồi byte `ESC`) | **GIỮ** `b69af324`; **GỘP** `884a1809` thành MR. |
| 5.3 | `3d486a02` (ĐD), `cac42ef9` (ĐD), `e4a641cc` (ĐD) | Trùng ĐD (lỗi cụm) | **GIỮ** `cac42ef9`; **GỘP** `3d486a02` thành MR; **XÓA** `e4a641cc` (giữ MR `a5df15d3`). |
| 5.3 | `1cc301f1` (ĐD), `4e500426` (ĐD), `b16b4a15` (ĐD) | Trùng ĐD (Parity đơn) | **GIỮ** `4e500426`; **GỘP** `1cc301f1` thành MR; **XÓA** `b16b4a15`. |
| 5.3 | `29607ea9` (ĐD), `a9caeffc` (ĐD) | Trùng 100% (cùng bộ mã) | **GIỮ** `a9caeffc`; **XÓA** `29607ea9`. |
| 5.4 | `05db60cd` (ĐD), `22c67337` (ĐD) | Trùng 100% (`1101` / `1011`) | **GIỮ** `22c67337`; **XÓA** `05db60cd`. |
| 5.4 | `0bcf3d0b` (ĐD), `0fb750b4` (ĐD) | Trùng ĐD (syndrome = 0) | **GIỮ** `0fb750b4`; **GỘP** `0bcf3d0b` thành MR. |
| 5.4 | `1b3f60ce` (ĐD), `4fa81275` (ĐD), `6878963c` (ĐD), `c9d5e27a` (ĐD) | Trùng ĐD (`1011` vs `1001`) | **GIỮ** `1b3f60ce`; **GỘP** `c9d5e27a` thành MR; **XÓA** `4fa81275`, `6878963c`. |
| 5.5 | `0dcdbb14` (ĐD), `875aaccb` (ĐD) | Trùng 100% (Flow Control) | **GIỮ** `875aaccb`; **XÓA** `0dcdbb14`. |
| 5.5 | `4e527dc6` (ĐD), `f31db13c` (ĐD) | Trùng 100% ($m=4$: 15 & 8) | **GIỮ** `f31db13c`; **XÓA** `4e527dc6`. |
| 5.5 | `6a21d870` (ĐD), `b57b488f` (ĐD) | Trùng ĐD (GBN vs SR) | **GIỮ** `b57b488f`; **GỘP** `6a21d870` thành MR. |
| 5.6 | `699f9f20` (ĐD), `ff84a2c5` (ĐD) | Trùng 100% (ALOHA 3,7%) | **GIỮ** `ff84a2c5`; **XÓA** `699f9f20`. |
| 5.6 | `0b5edf9c` (ĐD), `5c161a84` (ĐD) | Trùng ĐD (CSMA $T_p > 0$) | **GIỮ** `0b5edf9c`; **GỘP** `5c161a84` thành MR. |
| 5.6 | `0987a7d6` (ĐD), `9e2c6c75` (ĐD) | Trùng 100% (CSMA/CD) | **GIỮ** `0987a7d6`; **XÓA** `9e2c6c75`. |
| 5.7 | `599a28c7`, `5b504fa0`, `c2800d96`, `dec20cdd`, `dfa88bc7` (+ 3 MR trùng) | **5 ĐD trùng ARP!** | **GIỮ** `5b504fa0` + `5b9f87f5` (MR); **GỘP** `dfa88bc7` thành MR; **XÓA** `599a28c7`, `c2800d96`, `dec20cdd`, `c2ca74dd`, `fb143c3d`. |
| 5.7 | `05e3b38a` (ĐD), `22db3cd6` (ĐD) | Trùng ĐD (Ethernet) | **GIỮ** `05e3b38a`; **GỘP** `22db3cd6` thành MR. |
| 5.8 | `bac76d71` (ĐD), `ff440ebc` (ĐD) | Trùng 100% (Switch 4 cổng) | **GIỮ** `bac76d71`; **XÓA** `ff440ebc`. |
| 5.8 | `2e1cb0ee` (ĐD), `4a93e6f2` (ĐD), `9d259b9f` (ĐD) | Trùng ĐD (học MAC nguồn) | **GIỮ** `4a93e6f2`; **GỘP** `2e1cb0ee` thành MR; **XÓA** `9d259b9f`. |
| 5.8 | `c8877c54` (ĐD), `f4234b9f` (ĐD) | Trùng 100% (Access Point) | **GIỮ** `c8877c54`; **XÓA** `f4234b9f`. |
| 5.8 | `c7974319` (ĐD), `d238474f` (ĐD), `e7ac26ec` (ĐD) | Trùng ĐD (STP) | **GIỮ** `c7974319`; **GỘP** `d238474f` thành MR; **XÓA** `e7ac26ec`. |
| 5.9 | `79a1e396` (ĐD), `dab6a5ac` (ĐD), `f8e10465` (ĐD) | Trùng ĐD (VLAN) | **GIỮ** `79a1e396`; **GỘP** `dab6a5ac` thành MR; **XÓA** `f8e10465`. |

### B. Phân bổ lại `block_id` bị dồn sai, Gán neo 12 câu & Cờ `[OUT-OF-SCOPE]`

| `id8` / Nhóm | Hành động sửa cụ thể |
| :--- | :--- |
| Cụm `5.2 p1` (13 ĐD bị dồn sai) | Chỉ giữ `8c0f57e4` ở `p1`; chuyển `884a1809`, `b4a78825`, `b69af324`, `bd0aaacc` $\rightarrow$ `t02__p2`; `6d839923` $\rightarrow$ `t02__p3`; các câu nhồi/giải nhồi bit $\rightarrow$ `t02__p4`, `t02__t1`, `t02__f1`. |
| Cụm `5.9 p1` (4 ĐD bị dồn sai) | Chuyển `e397f670` $\rightarrow$ `t09__p2`; `466c937f`, `658c413b` $\rightarrow$ `t09__p3`; `f8d2edfb` $\rightarrow$ `t09__p3`, `t09__t2`. |
| `fde3d184` (5.1), `3e126266` (5.7), `fb1fdd08` (5.8) | `fde3d184` $\rightarrow$ `t01__p5/t3`; `3e126266` $\rightarrow$ `t07__p2/f1`; `fb1fdd08` $\rightarrow$ `t06__p13`. |
| 12 câu chưa gắn neo | `66d56985` $\rightarrow$ `t06__p13`; `5e2a03b7`, `6dbe46ae` $\rightarrow$ `t07__p13/p4`; `3388b924`, `c7974319`, `d238474f` $\rightarrow$ `t08__p2`; `5b43beb8` $\rightarrow$ `t08__p3`; `28ba5411` $\rightarrow$ `t09__p4/t3`; `35f91cec` $\rightarrow$ `t09__p3`; `6ec3de3b` $\rightarrow$ `t09__p5/f1`. |
| `863fb791`, `a9f6cacb` (+ 2 MR) | **Chuyển về Chương 4** (`t01` cho `traceroute/ICMP`, `t04` cho `4f764dd7`). |
| `5afbaa30`, `8047205d`, `1ac05d5a`, `b1ea261c` | Gắn cờ **`[OUT-OF-SCOPE]`** (mã hóa đường truyền & bấm cáp Tầng Vật lý — không trộn vào đề thi thử 40 phút). |

---

## Phần 3: Bổ sung Câu hỏi Mới — Tối ưu cho Đề thi 40 Phút (10 câu tinh gọn)

Tập trung **8 câu `[CORE]`** đánh thẳng vào các bẫy CRC, ALOHA/CSMA, nhồi bit, CSMA/CA, VLAN và **2 câu `[TEXTBOOK]`** cho HDLC/PPP:

### Câu 1 `[CORE]` — `mmt_ch2_t02__t1` (Bẫy nhồi bit `111110` $\rightarrow$ `1111100`)
- `target_block_id`: `mmt_ch2_t02__t1`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong kỹ thuật nhồi bit HDLC (cờ `01111110`), khi phần dữ liệu gốc chứa đúng chuỗi `111110` (5 bit `1` liên tiếp theo sau đã là sẵn bit `0`), bên gửi xử lý thế nào?
- `options`:
  - A. Vẫn bắt buộc chèn thêm 1 bit `0` ngay sau 5 bit `1` thành `1111100` để bên nhận giải nhồi đúng.
  - B. Không cần chèn thêm bit `0` vì chuỗi `111110` vốn đã không trùng với mẫu cờ `01111110`.
  - C. Chèn thêm 1 bit `1` vào cuối chuỗi để tạo thành `1111101`.
  - D. Đổi toàn bộ chuỗi thành byte thoát `ESC = 01111101`.
- `answer`: `Vẫn bắt buộc chèn thêm 1 bit 0 ngay sau 5 bit 1 thành 1111100 để bên nhận giải nhồi đúng.`
- `hint_text`: Bên nhận luôn tự động xóa 1 bit `0` ngay sau 5 bit `1` liên tiếp; nếu không chèn thêm `0` vào `111110`, bên nhận sẽ xóa nhầm bit `0` gốc của dữ liệu.

### Câu 2 `[CORE]` — `mmt_ch2_t04__t4` (Bẫy xác suất bỏ lọt lỗi cụm CRC $L = r+1$ — Thầy nhấn mạnh)
- `target_block_id`: `mmt_ch2_t04__t4`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `CRC và checksum`
- `difficulty`: `hard`
- `q_type`: `trap`
- `question`: Một hệ thống dùng mã **CRC** với đa thức sinh $G(x)$ bậc $r = 16$ (hệ số $x^{16}$ và hệ số hằng bằng 1). Xác suất **bỏ lọt lỗi** đối với lỗi cụm độ dài đúng **$L = 17\text{ bit}$** và lỗi cụm độ dài **$L = 20\text{ bit}$** lần lượt là bao nhiêu?
- `options`:
  - A. Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$.
  - B. Với $L = 17$: $2^{-16}$; với $L = 20$: $2^{-16}$.
  - C. Với $L = 17$: $0$; với $L = 20$: $2^{-15}$.
  - D. Với $L = 17$: $2^{-17}$; với $L = 20$: $2^{-20}$.
- `answer`: `Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$.`
- `hint_text`: 3 mốc lỗi cụm CRC bậc $r$: $L \le r \Rightarrow 0$; **$L = r + 1 \Rightarrow 2^{-(r-1)}$**; **$L > r + 1 \Rightarrow 2^{-r}$**.

### Câu 3 `[CORE]` — `mmt_ch2_t04__p7` (4 điều kiện phát hiện lỗi của $G(x)$ — Thầy nhấn mạnh)
- `target_block_id`: `mmt_ch2_t04__p7`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `CRC và checksum`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Xét đa thức sinh CRC $G(x)$ bậc $r$ (hệ số $x^r$ và hệ số hằng bằng 1). Khẳng định nào nêu **CHÍNH XÁC** khả năng phát hiện lỗi của $G(x)$?
- `options`:
  - A. Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$.
  - B. Luôn phát hiện mọi lỗi số chẵn bit và mọi lỗi cụm dài bất kỳ; chỉ bỏ lọt lỗi đơn bit khi khung dài hơn $r$.
  - C. Chỉ phát hiện được lỗi đơn bit khi $G(x)$ có số lẻ hệ số bằng 1; không phát hiện lỗi cụm dài bằng $r$.
  - D. Luôn phát hiện mọi lỗi 2 bit cô lập bất kể đa thức sinh $G(x)$ là gì, miễn $r \ge 3$.
- `answer`: `Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$.`
- `hint_text`: Với $G(x)$ bậc $r$ có hệ số đầu và cuối bằng 1: luôn bắt mọi lỗi đơn bit và lỗi cụm $L \le r$; bắt 100% lỗi lẻ bit nếu $G(x)$ chứa $(x+1)$ (số chẵn hệ số 1).

### Câu 4 `[CORE]` — `mmt_ch2_t06__p12` (Vulnerable Time của CSMA = $T_p$)
- `target_block_id`: `mmt_ch2_t06__p12`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo `MMT.pdf` (Hình 4.15, tr. 143), **thời gian dễ bị tổn thương (Vulnerable Time)** của giao thức **CSMA** bằng bao nhiêu?
- `options`:
  - A. Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh.
  - B. Bằng $2 \times T_{fr}$ (gấp đôi thời gian truyền một khung) giống Pure ALOHA.
  - C. Bằng đúng $T_{fr}$ (thời gian truyền một khung) giống Slotted ALOHA.
  - D. Bằng $0$ vì mọi trạm đều nghe kênh trước khi phát nên không bao giờ va chạm.
- `answer`: `Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh.`
- `hint_text`: So sánh 3 mức $T_v$: Pure ALOHA $= 2T_{fr}$, Slotted ALOHA $= T_{fr}$, CSMA $= T_p$ (thời gian bit đầu tiên lan tới trạm xa nhất).

### Câu 5 `[CORE]` — `mmt_ch2_t06__p13` (Phân biệt Hidden Terminal vs Exposed Terminal)
- `target_block_id`: `mmt_ch2_t06__p13`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong mạng không dây IEEE 802.11, sự khác biệt giữa **Trạm ẩn (Hidden Terminal)** và **Trạm lộ (Exposed Terminal)** là gì?
- `options`:
  - A. Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên hoãn truyền dù không gây nhiễu tại đích của mình.
  - B. Trạm lộ: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm ẩn: trạm nghe thấy hàng xóm phát sang đích khác nên hoãn truyền dù không gây nhiễu.
  - C. Trạm ẩn là trạm tắt phát SSID; Trạm lộ là trạm bật công khai SSID cho mọi người dùng nhìn thấy.
  - D. Cả hai hiện tượng chỉ xảy ra trên mạng Ethernet có dây và được xử lý bằng Jamming signal.
- `answer`: `Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên hoãn truyền dù không gây nhiễu tại đích của mình.`
- `hint_text`: Hidden Terminal gây **va chạm** (do không nghe thấy nhau), còn Exposed Terminal gây **lãng phí băng thông** (do nghe thấy hàng xóm và im lặng chờ không cần thiết).

### Câu 6 `[CORE]` — `mmt_ch2_t06__t3` (Bẫy vai trò ACK trong CSMA/CA)
- `target_block_id`: `mmt_ch2_t06__t3`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong cơ chế **CSMA/CA** của Wi-Fi 802.11, nhận định nào **CHÍNH XÁC** về vai trò của khung **ACK** ở tầng Liên kết dữ liệu?
- `options`:
  - A. Trạm phát không tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép suy ra truyền thất bại để phát lại.
  - B. ACK là tín hiệu gây nhiễu do trạm phát tự gửi ra ngay khi phát hiện hai sóng vô tuyến va chạm nhau.
  - C. ACK chỉ dùng để thông báo kích thước cửa sổ nhận `rwnd` của bộ đệm TCP cho trạm phát.
  - D. Trạm phát chỉ cần gửi ACK trước khi phát dữ liệu là đảm bảo 100% không bao giờ xảy ra va chạm.
- `answer`: `Trạm phát không tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép suy ra truyền thất bại để phát lại.`
- `hint_text`: ACK không phải cơ chế Collision Detection; nó là phản hồi xác nhận từ trạm đích sau SIFS để bên gửi biết khung đã tới an toàn.

### Câu 7 `[CORE]` — `mmt_ch2_t09__t1` (Bẫy 2 máy khác VLAN cắm cùng Switch L2)
- `target_block_id`: `mmt_ch2_t09__t1`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `WLAN và VLAN`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Hai máy tính PC1 (thuộc **VLAN 10**) và PC2 (thuộc **VLAN 20**) được cắm vào **cùng một Switch tầng 2** (không có Router hay Switch Layer 3 kết nối). Khi PC1 `ping` tới PC2, kết quả là gì?
- `options`:
  - A. Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc qua thiết bị Tầng 3.
  - B. Ping thành công ngay vì cả hai máy cắm chung trên cùng một Switch vật lý nên tự học được MAC của nhau.
  - C. Ping thành công nếu quản trị viên bật giao thức Spanning Tree (STP) trên Switch tầng 2 đó.
  - D. Ping thành công khi PC1 gửi ARP Request quảng bá với MAC đích `FF:FF:FF:FF:FF:FF`.
- `answer`: `Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc qua thiết bị Tầng 3.`
- `hint_text`: Switch L2 cô lập hoàn toàn lưu lượng giữa các VLAN khác nhau; muốn giao tiếp giữa VLAN 10 và VLAN 20 bắt buộc phải định tuyến qua Router hoặc Switch Layer 3.

### Câu 8 `[CORE]` — `mmt_ch2_t09__p4` & `t3` (Kiến trúc 802.11 ESS & 4 trường MAC)
- `target_block_id`: `mmt_ch2_t09__p4`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `WLAN và VLAN`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong kiến trúc **IEEE 802.11** (`MMT.pdf` Mục 4.6), tập hợp nhiều **BSS** nối qua hệ thống phân phối (Distribution System) để phủ sóng rộng và hỗ trợ roaming gọi là gì, và khung dữ liệu 802.11 có tối đa bao nhiêu trường địa chỉ MAC?
- `options`:
  - A. **ESS (Extended Service Set)**; khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC**.
  - B. **IBSS (Independent BSS)**; khung dữ liệu 802.11 chỉ có tối đa **2 trường địa chỉ MAC** như Ethernet.
  - C. **VLAN (Virtual LAN)**; khung dữ liệu 802.11 có tối đa **3 trường địa chỉ MAC**.
  - D. **DS (Distribution System)**; khung dữ liệu 802.11 không sử dụng trường địa chỉ MAC.
- `answer`: `ESS (Extended Service Set); khung dữ liệu 802.11 có tối đa 4 trường địa chỉ MAC.`
- `hint_text`: Nhiều BSS nối qua Distribution System tạo thành **ESS**; khác với Ethernet (2 trường MAC), khung 802.11 có tối đa **4 trường địa chỉ MAC** (tùy 2 bit cờ `To DS` / `From DS`).

### Câu 9 `[TEXTBOOK]` — `mmt_ch2_t02__p5` (3 loại khung HDLC — `MMT.pdf` Hình 4.8)
- `target_block_id`: `mmt_ch2_t02__p5`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong giao thức **HDLC** (`MMT.pdf` Hình 4.8), dựa vào các bit đầu tiên của trường `Control`, ba loại khung **I-frame**, **S-frame** và **U-frame** lần lượt bắt đầu bằng mẫu bit nào?
- `options`:
  - A. `0` (I-frame: dữ liệu); `10` (S-frame: điều khiển luồng/lỗi); `11` (U-frame: quản lý liên kết).
  - B. `1` (I-frame: quản lý liên kết); `00` (S-frame: dữ liệu); `01` (U-frame: kiểm tra CRC).
  - C. `00` (I-frame: điều khiển luồng); `01` (S-frame: dữ liệu); `10` (U-frame: phân giải MAC).
  - D. `11` (I-frame: dữ liệu); `10` (S-frame: quản lý phiên); `0` (U-frame: không đánh số).
- `answer`: ``0` (I-frame: dữ liệu); `10` (S-frame: điều khiển luồng/lỗi); `11` (U-frame: quản lý liên kết).`
- `hint_text`: Trong HDLC: `0` = **I-frame** (Information), `10` = **S-frame** (Supervisory), `11` = **U-frame** (Unnumbered).

### Câu 10 `[TEXTBOOK]` — `mmt_ch2_t02__t3` (Bẫy PPP không kiểm soát luồng/đánh số thứ tự)
- `target_block_id`: `mmt_ch2_t02__t3`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo Mục 4.3.2 Giáo trình `MMT.pdf`, phát biểu nào **SAI** về giao thức điểm–điểm **PPP (Point-to-Point Protocol)**?
- `options`:
  - A. PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC.
  - B. PPP sử dụng đóng khung hướng byte với cờ `01111110`, `Address = 11111111` và `Control = 00000011`.
  - C. PPP hỗ trợ hai giao thức xác thực là PAP (2 bước, mật khẩu rõ) và CHAP (3 bước, thách thức an toàn hơn).
  - D. PPP chỉ phát hiện lỗi khung bằng trường FCS và loại bỏ khung lỗi, không tự truyền lại.
- `answer`: `PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC.`
- `hint_text`: **PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung**; nó chỉ kiểm tra lỗi bằng FCS rồi hủy khung hỏng.