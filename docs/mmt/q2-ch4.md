# TỔNG KIỂM ĐỊNH & CHUẨN HÓA CHƯƠNG 4 (CHUẨN THI 40 PHÚT)

**Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến** (`mmt_ch3`)

* **Nguồn chân lý ưu tiên:** (1) Hướng dẫn ôn thi của Giảng viên (`transcript_huong_dan_on_thi_mmt` & `Thống kê mục ôn tập`) $\rightarrow$ (2) Giáo trình `MMT.pdf` (Ch.5, gồm Mục 5.7 IPsec) $\rightarrow$ (3) Ngân hàng hiện có (`04_chuong_4_qa_mapping.md`: 372 câu).
* **Định mức đề thi:** 40 câu / 40 phút $\Rightarrow$ Chương 4 chiếm **\~8 câu (20%)**. Giảng viên nhấn mạnh rất sâu vào **vị trí từng byte/bit của Header IPv4 & IPv6**, **bài toán thiết kế Subnet/VLSM tối ưu** (3 LAN; phòng 5/10/100/1000 máy), **nguyên tắc rút gọn IPv6**, **Bellman-Ford / RIP / OSPF**, **hoạt động Router** và **IPsec**.

---

## Phần 1: Phân tầng Phạm vi 7 Chuyên đề Chương 4 (CORE / TEXTBOOK / OUT-OF-SCOPE)

| Chuyên đề | Tầng `[CORE]` (Trọng tâm thầy nhấn mạnh — Ưu tiên ra đề) | Tầng `[TEXTBOOK]` (Có trong `MMT.pdf` — Chỉ giữ 1–2 câu ĐD phòng quét rộng) | Tầng `[OUT-OF-SCOPE]` (Nên ẩn / gắn cờ tham khảo khỏi đề thi thử 40 phút) |
| :--- | :--- | :--- | :--- |
| **4.1 Tổng quan tầng mạng** | Nhiệm vụ tầng Mạng (best-effort), **Routing vs Forwarding**, **hoạt động của Router** (giảm TTL + **tính lại Header Checksum**), ICMP báo lỗi (`Time Exceeded`, `Destination Unreachable`, `ping`). | Chuyển mạch mạch ảo VCI (`p8/t6`), quy tắc tránh bão ICMP (`p10`). | *(Không có)* |
| **4.2 Địa chỉ IPv4 & phân lớp** | Nhận diện lớp A–E, **3 dải Private IP** (bẫy `172.32.x.x`), **Broadcast**, **Default Gateway**, các địa chỉ đặc biệt (`0.0.0.0`, `127.0.0.0/8`, `255.255.255.255`, `169.254.0.0/16`), **NAT / PAT (NAPT)**. | 3 công thức trích xuất khối CIDR bằng mặt nạ (`MMT.pdf` tr. 179). | *(Không có)* |
| **4.3 CIDR, Subnet & VLSM** | Từ IP + `/24, /26, /28...` tìm nhanh **Network, Broadcast, dải Host, số mạng con, số Host khả dụng**; **chia VLSM tối ưu cho 3 LAN & phòng 5/10/100/1000 máy**; tổng hợp tuyến (Route Summarization). | Liên kết điểm–điểm `/31` (RFC 3021); đổi nhị phân sang Hex. | *(Không có)* |
| **4.4 Header IPv4 & phân mảnh** | **Vị trí từng byte/bit của 20 byte Header IPv4** (`HLEN`, `ToS`, `Total Length`, `Identification`, `Flags/Offset`, `TTL`, `Protocol`, `Header Checksum`); **tính phân mảnh IPv4 theo MTU** (bội số 8, trừ 20B Header, `DF=1`, `MF`, `Offset = byte/8`). | Phân mảnh của mảnh (Re-fragmentation — `MMT.pdf` tr. 200). | *(Không có)* |
| **4.5 IPv6 & chuyển đổi** | **Địa chỉ 128-bit**, **nguyên tắc rút gọn `::`** (tối đa 1 lần) & bung đầy đủ; **vị trí từng byte/bit Header IPv6 40 byte** (`Next Header` byte 7, `Hop Limit` byte 8); dải `fe80::/10`, `ff00::/8`, `2000::/3`; 3 chiến lược chuyển đổi (Dual-stack, Tunneling `Protocol=41`, Translation). | Anycast vs Multicast; hợp nhất `ICMPv4 + IGMP + ARP` $\rightarrow$ `ICMPv6`. | *(Không có)* |
| **4.6 Định tuyến & chuyển tiếp** | **LPM (Longest Prefix Match)**; định tuyến tĩnh vs động; **Bellman-Ford** (tính nhanh $D_{xy}$); **RIP** (Distance Vector, max 15 hop, UDP 520, Split Horizon/Poison Reverse); **OSPF** (Link State, Dijkstra, cost theo băng thông, Hello vs LSA); Hệ tự trị AS. | **BGP** (EGP, TCP 179, Path Vector, `AS-PATH`); Multicast RPF & Source-Based vs Shared Tree (`p10`, `p11`). | **`dbf3765f`, `f0c4324a`**: Cấu hình **CLI Cisco RIPv2** (`router rip`, `version 2`, `no auto-summary`) — ngoài đề cương thi.<br>**`dabe7274`, `a74212e2`**: Lệnh **`netstat -rn` Linux** — chi tiết HĐH, không thuộc trọng tâm thi 40 phút. |
| **4.7 Bảo mật tầng mạng (IPsec)** | **AH (`Protocol 51`, không mã hóa)** vs **ESP (`Protocol 50`, mã hóa + xác thực)**; **Transport Mode** vs **Tunnel Mode (VPN Site-to-Site)**; **SA** (1 chiều, 3 tham số `SPI, IP đích, AH/ESP`), chống phát lại (cửa sổ trượt 64), **IKE** (thương lượng SA vs AH/ESP bảo vệ gói). | 3 hành động của **SPD** (`Discard, Bypass, Apply` — `MMT.pdf` tr. 227); 3 giao thức nền **IKE** (`Oakley, SKEME, ISAKMP` — tr. 228); IKE SA vs Child SA. | *(Không có)* |

---

## Phần 2: Khử Trùng Lặp, Sửa Lỗi & Chuẩn hóa Ngân hàng Hiện có (Chương 4)

### A. Danh sách Khử Trùng Lặp (Xóa 8 câu · Gộp 11 ĐD → MR)

| Chuyên đề | Cụm trùng lặp (`id8`) | Mức độ | Hành động chuẩn hóa |
| :--- | :--- | :---: | :--- |
| 4.1 | `592a18d2` (ĐD), `a9d662f8` (ĐD) | Trùng ĐD (best-effort) | **GIỮ** `592a18d2`; **GỘP** `a9d662f8` thành MR. |
| 4.1 | `1b46ce15` (ĐD), `d13853b0` (ĐD) | Trùng ĐD (Routing/Forwarding) | **GIỮ** `1b46ce15`; **GỘP** `d13853b0` thành MR. |
| 4.1 | `1f134d63` (ĐD), `4ca3f515` (ĐD) | Trùng ĐD (ICMP về nguồn) | **GIỮ** `4ca3f515`; **GỘP** `1f134d63` thành MR. |
| 4.2 | `4fb6f944` (ĐD), `cc9d6d10` (ĐD) | Trùng ĐD (IP đặc biệt) | **GIỮ** `cc9d6d10` (đủ `0.0.0.0`); **GỘP** `4fb6f944` thành MR. |
| 4.4 | `19ff2cab` (ĐD), `9cc4bf68` (ĐD) | Trùng 100% (Reassembly tại đích) | **GIỮ** `9cc4bf68` + MR `3aa80c75`; **XÓA** `19ff2cab`. |
| 4.4 | `174d19d9` (ĐD), `9b9cb8c9` (ĐD) | Trùng ĐD (ID + Offset) | **GIỮ** `174d19d9`; **GỘP** `9b9cb8c9` thành MR. |
| 4.5 | `5caf1207` (ĐD), `671c0d64` (ĐD) | Trùng 100% (128-bit hex) | **GIỮ** `671c0d64`; **XÓA** `5caf1207` (giữ MR `4e50de0b`). |
| 4.5 | `8b259d24` (ĐD), `cedc7895` (ĐD) | Trùng ĐD (`fe80::/10`, `ff00::/8`) | **GIỮ** `cedc7895`; **GỘP** `8b259d24` thành MR. |
| 4.5 | `8642b999` (ĐD), `3acd778a` (ĐD), `e11510dc` (ĐD) | Trùng ĐD (byte 7–8 IPv6) | **GIỮ** `3acd778a` (hỏi cả 2 trường); **GỘP** `8642b999` thành MR; **XÓA** `e11510dc`. |
| 4.5 | `750df12e` (ĐD), `e4cafcab` (ĐD) | Trùng ĐD (Tunneling 6in4) | **GIỮ** `e4cafcab`; **GỘP** `750df12e` thành MR. |
| 4.6 | `063e1a8b` (ĐD), `60e7fb01` (ĐD) | Trùng ĐD (RIP vs OSPF) | **GIỮ** `063e1a8b`; **GỘP** `60e7fb01` thành MR. |
| 4.6 | `31020250` (ĐD), `2f975c99` (ĐD chưa neo) | Trùng 100% (OSPF Dijkstra) | **GIỮ** `2f975c99`; **XÓA** `31020250` (giữ MR `04e3c6cd`). |
| 4.7 | `68154dbe` (ĐD), `b1584c15` (ĐD) | Trùng 100% (`ESP=50, AH=51`) | **GIỮ** `68154dbe`; **XÓA** `b1584c15` (giữ MR `109235ad`). |
| 4.7 | `0fd97751` (ĐD), `22dff731` (ĐD) | Trùng 100% (Transport/Tunnel) | **GIỮ** `22dff731`; **XÓA** `0fd97751` (giữ MR `28090621`). |

### B. Gắn lại `block_id`, Gán neo 10 câu chưa gắn neo & Cờ `[OUT-OF-SCOPE]`

| `id8` | Hành động sửa cụ thể |
| :--- | :--- |
| `56c8df68`, `d3d3b48c` | Gắn neo lần lượt: `mmt_ch3_t02__p4/p2`, `mmt_ch3_t02__p3`. |
| `2e0fd565`, `54041714` | Gắn neo lần lượt: `mmt_ch3_t04__p2/f1`, `mmt_ch3_t04__f1/p2`. |
| `0e9fb011`, `8e625025` | Gắn neo lần lượt: `mmt_ch3_t05__p1`, `mmt_ch3_t05__p3`. |
| `2f975c99`, `6bb932b7`, `72a2d7c0`, `b873cfb5` | Gắn neo lần lượt: `t06__p3/f1`, `t06__p7`, `t06__p3/f1`, `t06__p7/p16`. |
| `ab2ddf10`, `a81fb2d4`, `9df1e7ae`, `5c6f2dff`, `839e4ea0`, `3f119acb`, `9234a38c`, `10d2b828` | Điều chỉnh neo bị lệch cụm: `ab2ddf10` $\rightarrow$ `t01__p2`; 4 MR (`a81fb2d4`, `9df1e7ae`, `5c6f2dff`, `839e4ea0`) $\rightarrow$ `t04__p3`; `3f119acb`, `9234a38c` $\rightarrow$ `t04__p6/t4`; `10d2b828` $\rightarrow$ `t04__p3/t2`. |
| `dbf3765f`, `f0c4324a`, `dabe7274`, `a74212e2` | Gắn cờ **`[OUT-OF-SCOPE]`** (CLI Cisco RIPv2 và `netstat -rn` Linux — không trộn vào đề thi thử 40 phút). |

---

## Phần 3: Bổ sung Câu hỏi Mới — Tối ưu cho Đề thi 40 Phút (10 câu tinh gọn)

Tập trung đúng **8 câu `[CORE]`** đánh thẳng vào các điểm thầy nhấn mạnh đang hổng và **2 câu `[TEXTBOOK]`** cốt lõi:

### Câu 1 `[CORE]` — `mmt_ch3_t01__t2` (Bẫy giảm TTL phải tính lại Header Checksum)
* `target_block_id`: `mmt_ch3_t01__t2`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Tổng quan tầng mạng & chuyển tiếp`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Khi một Router chuyển tiếp gói tin IPv4 bình thường (không phân mảnh, không NAT), sau khi giảm trường `TTL` đi 1, Router bắt buộc phải thực hiện thao tác nào trên Header IPv4 trước khi gửi ra cổng?
* `options`:
  * A. Tính lại trường `Header Checksum` 16-bit của gói IPv4.
  * B. Giữ nguyên `Header Checksum` vì phần dữ liệu payload không thay đổi.
  * C. Tăng trường `Identification` thêm 1 để đánh dấu gói đã qua một chặng.
  * D. Cập nhật trường `Protocol` sang `1` (ICMP) để báo chặng kế tiếp.
* `answer`: `Tính lại trường Header Checksum 16-bit của gói IPv4.`
* `hint_text`: Vì `TTL` nằm trong phần tiêu đề IPv4 và bị giảm 1 tại mỗi Router, nên Router bắt buộc phải tính lại `Header Checksum` để Router kế tiếp không hủy gói do sai tổng kiểm tra.

### Câu 2 `[CORE]` — `mmt_ch3_t02__t1` (Bẫy dải Private IP lớp B `172.16.0.0/12`)
* `target_block_id`: `mmt_ch3_t02__t1`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Địa chỉ IPv4 & phân lớp`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Trong các địa chỉ IPv4 dưới đây, địa chỉ nào **KHÔNG** thuộc dải địa chỉ riêng lớp B (`172.16.0.0/12`) theo chuẩn RFC 1918?
* `options`:
  * A. `172.32.0.1`
  * B. `172.16.255.254`
  * C. `172.24.10.5`
  * D. `172.31.255.254`
* `answer`: `172.32.0.1`
* `hint_text`: Dải Private lớp B là `172.16.0.0/12` (chạy từ `172.16.0.0` đến `172.31.255.255`). Địa chỉ `172.32.0.1` nằm ngoài dải này và là **Public IP**.

### Câu 3 `[CORE]` — `mmt_ch3_t02__p10` (Cơ chế NAT/PAT dùng chung 1 Public IP)
* `target_block_id`: `mmt_ch3_t02__p10`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Địa chỉ IPv4 & phân lớp`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Kỹ thuật **PAT / NAPT (NAT Overload)** trên Router biên cho phép nhiều máy tính dùng Private IP trong LAN truy cập Internet đồng thời qua **1 địa chỉ Public IP duy nhất** bằng cơ chế nào?
* `options`:
  * A. Duy trì bảng ánh xạ cặp `(Private IP, Private Port)` tương ứng với `(Public IP, Public Port)` duy nhất cho mỗi luồng kết nối.
  * B. Gán tuần tự địa chỉ MAC của từng máy nội bộ vào trường Source IP của gói tin IPv4 khi ra Internet.
  * C. Chuyển đổi toàn bộ lưu lượng IPv4 nội bộ sang địa chỉ IPv6 128-bit trước khi gửi tới nhà mạng ISP.
  * D. Chỉ cho phép duy nhất một máy nội bộ truy cập Internet tại mỗi thời điểm, các máy khác phải chờ.
* `answer`: `Duy trì bảng ánh xạ cặp (Private IP, Private Port) tương ứng với (Public IP, Public Port) duy nhất cho mỗi luồng kết nối.`
* `hint_text`: PAT/NAPT dịch đồng thời cả địa chỉ IP lẫn số cổng (Port). Khi gói phản hồi quay về `Public IP`, Router biên tra theo `Public Port` đích để chuyển về đúng máy nội bộ.

### Câu 4 `[CORE]` — `mmt_ch3_t03__p6` (Bẫy VLSM: "khối $N$ địa chỉ" vs "phòng $H$ máy")
* `target_block_id`: `mmt_ch3_t03__p6`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `CIDR, chia mạng con & VLSM`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Khi chia mạng con VLSM tiết kiệm nhất, cần chọn tiền tố nào cho hai yêu cầu sau: **(1) Một tổ chức xin một khối gồm đúng 16 địa chỉ IPv4**; **(2) Một phòng máy cần địa chỉ IP khả dụng cho đúng 16 máy tính (host)**?
* `options`:
  * A. Yêu cầu (1) dùng `/28` (16 địa chỉ); yêu cầu (2) dùng `/27` (30 host khả dụng).
  * B. Cả yêu cầu (1) và yêu cầu (2) đều dùng `/28` (16 địa chỉ).
  * C. Yêu cầu (1) dùng `/27` (32 địa chỉ); yêu cầu (2) dùng `/28` (16 địa chỉ).
  * D. Cả yêu cầu (1) và yêu cầu (2) đều phải dùng `/27` (32 địa chỉ).
* `answer`: `Yêu cầu (1) dùng /28 (16 địa chỉ); yêu cầu (2) dùng /27 (30 host khả dụng).`
* `hint_text`: Đề cho **khối gồm $N$ địa chỉ** dùng $2^h \ge N$ ($2^4=16 \Rightarrow /28$); đề cho **phòng $H$ máy/host** bắt buộc dùng $2^h - 2 \ge H$ (trừ Network & Broadcast $\Rightarrow /28$ chỉ có 14 host nên phải chọn `/27` với 30 host).

### Câu 5 `[CORE]` — `mmt_ch3_t04__f1` (Vị trí byte/bit Header IPv4 — Thầy nhấn mạnh)
* `target_block_id`: `mmt_ch3_t04__f1`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Header IPv4 & phân mảnh`
* `difficulty`: `medium`
* `q_type`: `packet_analysis`
* `question`: Trong phần cố định 20 byte của Header IPv4 (đánh số byte từ 1, bit từ 0), hai trường **Service Type / ToS (8 bit)** và **Identification (16 bit)** lần lượt nằm ở vị trí nào?
* `options`:
  * A. Byte 2 (Bit 8–15) và Byte 5–6 (Bit 32–47).
  * B. Byte 1 (Bit 0–7) và Byte 3–4 (Bit 16–31).
  * C. Byte 3 (Bit 16–23) và Byte 7–8 (Bit 48–63).
  * D. Byte 9 (Bit 64–71) và Byte 11–12 (Bit 80–95).
* `answer`: `Byte 2 (Bit 8–15) và Byte 5–6 (Bit 32–47).`
* `hint_text`: Hàng 1 (Byte 1–4): Version+HLEN (B1), **Service Type/ToS (B2, bit 8–15)**, Total Length (B3–4). Hàng 2 (Byte 5–8): **Identification (B5–6, bit 32–47)**, Flags+Offset (B7–8).

### Câu 6 `[CORE]` — `mmt_ch3_t04__t1` (Bẫy phân mảnh IPv4: trừ 20B Header trước khi chia 8)
* `target_block_id`: `mmt_ch3_t04__t1`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Header IPv4 & phân mảnh`
* `difficulty`: `hard`
* `q_type`: `trap`
* `question`: Một gói tin IPv4 (Header $20\text{ byte}$, `DF = 0`) đi qua liên kết có $\text{MTU} = 600\text{ byte}$. Kích thước phần dữ liệu (`Payload`) tối đa mà mỗi mảnh (trừ mảnh cuối) có thể mang là bao nhiêu byte?
* `options`:
  * A. $576\text{ byte}$
  * B. $580\text{ byte}$
  * C. $600\text{ byte}$
  * D. $592\text{ byte}$
* `answer`: `$576\text{ byte}$`
* `hint_text`: Phải trừ 20 byte IP Header khỏi MTU trước, rồi làm tròn xuống bội số của 8: $\lfloor(600 - 20)/8\rfloor \times 8 = \lfloor 580/8 \rfloor \times 8 = 72 \times 8 = 576\text{ byte}$.

### Câu 7 `[CORE]` — `mmt_ch3_t06__p15` (Tính nhanh Bellman-Ford — Thầy nhấn mạnh)
* `target_block_id`: `mmt_ch3_t06__p15`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Định tuyến & chuyển tiếp`
* `difficulty`: `medium`
* `q_type`: `calculation`
* `question`: Trong định tuyến Distance Vector (Bellman-Ford), Router $x$ có 3 láng giềng $u, v, w$ với chi phí liên kết $c_{xu} = 3$, $c_{xv} = 6$, $c_{xw} = 2$. Các láng giềng báo khoảng cách tới đích $y$ lần lượt là $D_{uy} = 7$, $D_{vy} = 2$, $D_{wy} = 9$. Chi phí nhỏ nhất $D_{xy}$ và nút kế tiếp (next-hop) mà $x$ chọn là gì?
* `options`:
  * A. $D_{xy} = 8$, đi qua $v$.
  * B. $D_{xy} = 10$, đi qua $u$.
  * C. $D_{xy} = 11$, đi qua $w$.
  * D. $D_{xy} = 2$, đi qua $v$.
* `answer`: `$D_{xy} = 8$, đi qua $v$.`
* `hint_text`: Áp dụng Bellman-Ford: $D_{xy} = \min\{3+7,\; 6+2,\; 2+9\} = \min\{10, 8, 11\} = 8$, chọn next-hop là $v$.

### Câu 8 `[CORE]` — `mmt_ch3_t07__t3` (Bẫy IPsec: IKE vs AH/ESP)
* `target_block_id`: `mmt_ch3_t07__t3`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Bảo mật tầng mạng (IPsec)`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Phát biểu nào sau đây **ĐÚNG** về sự phân chia trách nhiệm giữa **IKE** và cặp giao thức **AH / ESP** trong kiến trúc IPsec?
* `options`:
  * A. IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu.
  * B. IKE trực tiếp mã hóa toàn bộ payload của từng gói IP dữ liệu; AH/ESP chỉ dùng để trao đổi khóa Diffie–Hellman ban đầu.
  * C. IKE hoạt động ở tầng Ứng dụng thay thế HTTPS; AH/ESP chỉ hoạt động ở tầng Liên kết dữ liệu cho mạng Wi-Fi.
  * D. IKE tự động thay thế cả AH và ESP trong chế độ Tunnel Mode để giảm kích thước tiêu đề gói tin IPsec.
* `answer`: `IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu.`
* `hint_text`: **IKE** (UDP 500) chỉ quản lý khóa và thiết lập **SA**; việc mã hóa/xác thực từng gói dữ liệu thực tế do **AH** hoặc **ESP** đảm nhiệm.

### Câu 9 `[TEXTBOOK]` — `mmt_ch3_t06__p16` (Giao thức BGP)
* `target_block_id`: `mmt_ch3_t06__p16`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Định tuyến & chuyển tiếp`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Giao thức định tuyến ngoại miền chuẩn của Internet **BGP** sử dụng thuật toán nào, chạy trên giao thức tầng giao vận nào và dùng thuộc tính nào để phát hiện vòng lặp giữa các AS?
* `options`:
  * A. Path Vector; chạy trên TCP cổng `179`; dùng thuộc tính `AS-PATH` để phát hiện vòng lặp.
  * B. Link State; chạy trực tiếp trên IP Protocol `89`; dùng giá trị `TTL` để phát hiện vòng lặp.
  * C. Distance Vector; chạy trên UDP cổng `520`; dùng giới hạn tối đa `15 hop` để phát hiện vòng lặp.
  * D. Path Vector; chạy trên UDP cổng `179`; dùng trường `Fragment Offset` để phát hiện vòng lặp.
* `answer`: `Path Vector; chạy trên TCP cổng 179; dùng thuộc tính AS-PATH để phát hiện vòng lặp.`
* `hint_text`: **BGP** là giao thức EGP dùng thuật toán **Path Vector**, chạy trên **TCP cổng 179**, và phát hiện vòng lặp liên AS qua danh sách `AS-PATH`.

### Câu 10 `[TEXTBOOK]` — `mmt_ch3_t07__p7` (3 hành động SPD trong IPsec — `MMT.pdf` tr. 227)
* `target_block_id`: `mmt_ch3_t07__p7`
* `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
* `topic`: `Bảo mật tầng mạng (IPsec)`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Theo Giáo trình `MMT.pdf` (tr. 227–228), khi một gói tin IP được tra cứu trong **SPD (Security Policy Database)** của IPsec, ba hành động có thể được quyết định cho gói tin đó là gì?
* `options`:
  * A. `Discard` (loại bỏ), `Bypass` (bỏ qua không áp dụng IPsec) hoặc `Apply` (áp dụng bảo mật theo SA trong SAD).
  * B. `Encrypt` (mã hóa), `Compress` (nén dữ liệu) hoặc `Fragment` (phân mảnh gói tin IPv4).
  * C. `Forward` (chuyển tiếp), `Flood` (phát tràn) hoặc `Block` (khóa cổng theo giao thức STP).
  * D. `Discover` (tìm kiếm), `Offer` (đề nghị) hoặc `Acknowledge` (xác nhận cấp phát khóa).
* `answer`: `Discard (loại bỏ), Bypass (bỏ qua không áp dụng IPsec) hoặc Apply (áp dụng bảo mật theo SA trong SAD).`
* `hint_text`: SPD quy định chính sách cho gói đi/đến với 3 hành động: **Discard** (hủy), **Bypass** (bỏ qua IPsec) và **Apply** (áp dụng bảo mật theo SA trong SAD).