# BÁO CÁO KIỂM ĐỊNH TOÀN DIỆN CHƯƠNG 4
**Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến** (`mmt_ch3`)

- **Tệp đối chiếu:** `04_chuong_4_qa_mapping.md` ↔ Giáo trình gốc `MMT.pdf` (Chương 5: Tầng Mạng, gồm Mục 5.7 IPsec)
- **Quy mô kiểm định:** **107** block lý thuyết (87 có câu hỏi, **20 block GAP**) · **372** câu hỏi (171 `[ĐẠI DIỆN]`, 201 `[MỞ RỘNG]`, **10** câu chưa gắn mã neo).

---

## Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)

Chương 4 có phần bài tập chia Subnet/VLSM (4.3) và IPv6 (4.5 — phủ 10/10 block) rất mạnh, nhưng còn **20 block GAP (0 câu hỏi)** tập trung vào các công thức `MMT.pdf` (NAT/PAT, Bellman-Ford, BGP, Re-fragmentation, SPD/IKE của IPsec):

| Chuyên đề | `block_id` | `[anchor_code]` | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |
| :--- | :--- | :---: | :---: | :--- |
| 4.1 Tổng quan tầng mạng | `mmt_ch3_t01__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy thi: quên rằng khi Router giảm `TTL` đi 1 thì bắt buộc phải **tính lại `Header Checksum`** của gói IPv4. |
| 4.1 Tổng quan tầng mạng | `mmt_ch3_t01__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy tình huống chẩn đoán: không nhận được ICMP Echo Reply chưa chắc máy đích đã tắt (có thể bị tường lửa lọc ICMP). |
| 4.1 Tổng quan tầng mạng | `mmt_ch3_t01__t5` | `[t5]` | **[P1]** | **GAP (0 câu):** Bẫy bản chất ICMP: ICMP chỉ báo lỗi/chẩn đoán, không biến IP thành giao thức tin cậy và không tự truyền lại gói. |
| 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__t1` | `[t1]` | **[P0]** | **GAP (0 câu):** Bẫy kinh điển: nhầm `172.32.x.x` thuộc Private IP lớp B (dải `172.16.0.0/12` chỉ đến `172.31.255.255`). |
| 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__p9` | `[p9]` | **[P0]** | **GAP (0 câu):** 3 công thức trích xuất khối CIDR bằng mặt nạ (`MMT.pdf` tr. 179): $N = \text{NOT}(\text{mask})+1$, $\text{Network} = \text{IP AND mask}$, $\text{Broadcast} = \text{IP OR (NOT mask)}$. |
| 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__p10` | `[p10]` | **[P0]** | **GAP (0 câu):** Cơ chế **NAT / PAT (NAPT)** (`MMT.pdf` Ch.5) dịch `(Private IP, Port) ↔ (Public IP, Port)` giúp nhiều máy dùng chung 1 IP công cộng. |
| 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__t3` | `[t3]` | **[P1]** | **GAP (0 câu):** Bẫy ranh giới octet thứ 2 của `/9` (khối 128) và `/12` (khối 16). *(Có câu `397b00bb` ở `t2/p6`, cần gắn thêm neo `t3`)*. |
| 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__p11` | `[p11]` | **[P2]** | **GAP (0 câu):** Ghi chú đối chiếu `MMT.pdf` tr. 183 xếp `169.254.0.0/16` chung nhóm 4 dải không định tuyến công cộng. |
| 4.3 CIDR, chia mạng con & VLSM | `mmt_ch3_t03__p6` | `[p6]` | **[P0]** | **GAP (0 câu):** Bẫy phân biệt đề cho **"khối gồm $N$ địa chỉ"** ($2^h \ge N$) với **"phòng $H$ máy/host"** ($2^h - 2 \ge H$) trong bài toán VLSM 3 LAN (`MMT.pdf` tr. 180). |
| 4.3 CIDR, chia mạng con & VLSM | `mmt_ch3_t03__t3` | `[t3]` | **[P2]** | **GAP (0 câu):** Quy tắc nhóm 4 bit từ phải sang trái khi đổi nhị phân sang Hex (kỹ năng bổ trợ). |
| 4.4 Header IPv4 & phân mảnh | `mmt_ch3_t04__t1` | `[t1]` | **[P0]** | **GAP (0 câu):** Bẫy tính phân mảnh hay sai nhất: quên **trừ 20 byte IP Header khỏi MTU** trước khi làm tròn xuống bội số của 8. |
| 4.4 Header IPv4 & phân mảnh | `mmt_ch3_t04__p7` | `[p7]` | **[P0]** | **GAP (0 câu):** **Phân mảnh của mảnh (Re-fragmentation)** (`MMT.pdf` Hình 5.18–5.19, tr. 200): `Fragment Offset` luôn tính tương đối so với byte 0 của gói gốc ban đầu. |
| 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p15` | `[p15]` | **[P0]** | **GAP (0 câu):** **Phương trình cập nhật Bellman-Ford** (`MMT.pdf` Mục 5.5.2, tr. 207): $D_{xy} = \min_{v \in N(x)}\{c_{xv} + D_{vy}\}$ chưa có câu tính số nào! |
| 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p16` | `[p16]` | **[P0]** | **GAP (0 câu):** Giao thức **BGP** (EGP chuẩn Internet, TCP cổng 179, Path Vector, `AS-PATH`, `NEXT-HOP`, eBGP vs iBGP) chưa có câu kiểm tra trực tiếp. |
| 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p4` | `[p4]` | **[P1]** | **GAP (0 câu):** Biến đổi thông số gói tin khi qua Router (IP giữ nguyên, TTL giảm 1 + tính lại Checksum, MAC đổi từng chặng). |
| 4.7 Bảo mật tầng mạng (IPsec) | `mmt_ch3_t07__t3` | `[t3]` | **[P0]** | **GAP (0 câu):** Bẫy IPsec: nhầm **IKE** trực tiếp mã hóa/xác thực từng gói dữ liệu người dùng (IKE chỉ thương lượng SA, còn **AH/ESP** bảo vệ gói IP). |
| 4.7 Bảo mật tầng mạng (IPsec) | `mmt_ch3_t07__p7` | `[p7]` | **[P0]** | **GAP (0 câu):** Cơ chế tra cứu **SPD** (`MMT.pdf` tr. 227–228) với 3 hành động: **Discard**, **Bypass**, **Apply**. |
| 4.7 Bảo mật tầng mạng (IPsec) | `mmt_ch3_t07__p8` | `[p8]` | **[P0]** | **GAP (0 câu):** 3 giao thức nền tạo nên **IKE** (`MMT.pdf` tr. 228): **Oakley**, **SKEME**, **ISAKMP**. |
| 4.7 Bảo mật tầng mạng (IPsec) | `mmt_ch3_t07__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy phân biệt **IKE SA** (bảo vệ kênh điều khiển IKE) với **IPsec / Child SA** (tham số để AH/ESP bảo vệ lưu lượng dữ liệu). |
| 4.7 Bảo mật tầng mạng (IPsec) | `mmt_ch3_t07__p6` | `[p6]` | **[P1]** | **GAP (0 câu):** Quan hệ IKE–SA (IKEv2: `IKE_SA_INIT`, `IKE_AUTH`, `CREATE_CHILD_SA`; IKEv1: Phase 1 & Phase 2). |

---

## Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)

Toàn bộ **372 câu hỏi** của Chương 4 đều có **đáp án đúng chính xác 100% về mặt học thuật và tính toán**. Tuy nhiên, kiểm định phát hiện **12 vấn đề chất lượng** về lệch cụm MR, trùng lặp câu ĐD và 1 cụm dính CLI Cisco:

| `id8` | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |
| :--- | :---: | :--- | :--- | :--- |
| `ab2ddf10` | MR (4.1) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `11c6f640` hỏi kích thước gói `ping` (`p6`), nhưng MR này hỏi hành vi chuyển tiếp gói IPv4 tại Router. | Tách khỏi `11c6f640`, chuyển neo sang `mmt_ch3_t01__p2` hoặc `mmt_ch3_t01__f1`. |
| `a81fb2d4`, `9df1e7ae`, `5c6f2dff`, `839e4ea0` | MR (4.4) | **Lệch cụm & Gắn nhầm block** | Các câu ĐD (`723fd179`, `cde074f1`, `b0fae5ea`, `b4120b71`) hỏi về `Checksum`, `Protocol`, `TTL` (`p2/f1`), nhưng 4 câu MR này đều hỏi về **phân mảnh (`Identification`, `MF`, `Offset`)**. | Chuyển neo cả 4 câu MR sang `mmt_ch3_t04__p3`. |
| `3f119acb`, `9234a38c` | MR (4.4) | **Lệch cụm & Gắn nhầm block** | Các câu ĐD (`be6c9621`, `4fd6daeb`) hỏi payload bội số 8 (`p4`) và trường khác nhau giữa các mảnh (`p5/t3`), nhưng 2 MR này hỏi cờ `DF = 1` > MTU. | Chuyển neo cả 2 câu MR sang `mmt_ch3_t04__p6`, `mmt_ch3_t04__t4`. |
| `10d2b828` | MR (4.4) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `c8dcf822` hỏi `DF = 1` (`p6/t4`), nhưng MR này hỏi cờ `MF = 1`. | Chuyển neo sang `mmt_ch3_t04__p3`, `mmt_ch3_t04__t2`. |
| `68154dbe` / `b1584c15` | ĐD (4.7) | **Trùng lặp hoàn toàn** | Hai câu ĐD hỏi y hệt nhau về giá trị `Protocol` của ESP (`50`) và AH (`51`). | Giữ 1 câu ĐD (`68154dbe`), đổi `b1584c15` sang hỏi về 3 hành động của SPD (`mmt_ch3_t07__p7`). |
| `0fd97751` / `22dff731` | ĐD (4.7) | **Trùng lặp cao** | Hai câu ĐD hỏi cùng một ý so sánh phạm vi bảo vệ của Transport Mode vs Tunnel Mode. | Gộp thành 1 cụm duy nhất, giữ các MR tốt (`28090621`, `0dfe99e1`). |
| `19ff2cab` / `9cc4bf68` | ĐD (4.4) | **Trùng lặp cao** | Hai câu ĐD đều hỏi nơi lắp ráp lại các mảnh IPv4 (chỉ tại máy đích). | Gộp thành 1 cụm duy nhất (giữ MR hay `3aa80c75` giải thích lý do). |
| `5caf1207` / `671c0d64` | ĐD (4.5) | **Trùng lặp hoàn toàn** | Hai câu ĐD đều hỏi độ dài IPv6 (128 bit) và cách viết 8 nhóm hex ngăn bằng dấu `:`. | Giữ 1 câu ĐD (`671c0d64`), gộp các MR (`4e50de0b`, `2210d38c`) về cùng cụm. |
| `dbf3765f` | ĐD (4.6) | **Dính CLI Cisco ngoài đề cương** | Câu hỏi nhắc trực tiếp cú pháp CLI Cisco (`router rip`, `version 2`, `no auto-summary`). | Giữ ý lý thuyết nhưng viết lại trung lập hơn: *"Vì sao RIPv2 hỗ trợ VLSM/CIDR còn RIPv1 thì không?"* (tránh lệ thuộc CLI hãng). |

---

## Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo

Dưới đây là đề xuất gán chính xác `block_id` cho toàn bộ **10 câu hỏi** đang ở trạng thái `[chưa gắn]` của Chương 4:

| `id8` | Chuyên đề | `block_id` đề xuất | Lý do ngắn gọn |
| :--- | :--- | :--- | :--- |
| `56c8df68` | 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__p4`, `mmt_ch3_t02__p2` | Phân biệt Limited Broadcast (`255.255.255.255`) với Multicast all-hosts (`224.0.0.1`). |
| `d3d3b48c` | 4.2 Địa chỉ IPv4 & phân lớp | `mmt_ch3_t02__p3` | Nhận diện dải không thuộc Private IP RFC 1918 (`8.8.8.0/24`). |
| `2e0fd565` | 4.4 Header IPv4 & phân mảnh | `mmt_ch3_t04__p2`, `mmt_ch3_t04__f1` | Kiểm tra mã `Protocol = 17` (UDP) trong Header IPv4. |
| `54041714` | 4.4 Header IPv4 & phân mảnh | `mmt_ch3_t04__f1`, `mmt_ch3_t04__p2` | Giải mã trực tiếp byte 9 (`TTL=1`) và byte 10 (`Protocol=2` IGMP) từ Hex Header IPv4. |
| `0e9fb011` | 4.5 IPv6 & chuyển đổi IPv4/IPv6 | `mmt_ch3_t05__p1` | Tính số mạng con `/64` chia từ tiền tố IPv6 `/48` ($2^{64-48} = 65\,536$). |
| `8e625025` | 4.5 IPv6 & chuyển đổi IPv4/IPv6 | `mmt_ch3_t05__p3` | Kiểm tra quy tắc Router IPv6 không phân mảnh, hủy gói và gửi ICMPv6 Packet Too Big. |
| `2f975c99` | 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p3`, `mmt_ch3_t06__f1` | Kiểm tra bản chất Link-state và thuật toán Dijkstra (SPF) của OSPF. |
| `6bb932b7` | 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p7` | Kiểm tra định nghĩa Hệ tự trị (AS — Autonomous System). |
| `72a2d7c0` | 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p3`, `mmt_ch3_t06__f1` | Tính tổng cost OSPF theo băng thông tham chiếu ($\frac{100}{10} + \frac{100}{100} = 11$). |
| `b873cfb5` | 4.6 Định tuyến & chuyển tiếp | `mmt_ch3_t06__p7`, `mmt_ch3_t06__p16` | Phân loại giao thức nội miền IGP (RIP, OSPF) và ngoại miền EGP (BGP). |

---

## Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)

Dưới đây là **15 câu hỏi trắc nghiệm mới** lấp kín toàn bộ các block GAP **P0** và các **P1** trọng tâm của Chương 4, định dạng chuẩn nạp thẳng vào cơ sở dữ liệu:

### Câu 1 — Lấp GAP `mmt_ch3_t01__t2` [P0]
- `target_block_id`: `mmt_ch3_t01__t2`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Tổng quan tầng mạng & chuyển tiếp`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Khi một Router chuyển tiếp gói tin IPv4 bình thường (không phân mảnh, không NAT), sau khi giảm trường `TTL` đi 1, Router bắt buộc phải thực hiện thao tác nào tiếp theo trên Header IPv4 trước khi gửi ra cổng?
- `options`:
  - A. Tính lại trường `Header Checksum` 16-bit của gói IPv4.
  - B. Giữ nguyên `Header Checksum` vì phần dữ liệu payload không thay đổi.
  - C. Tăng trường `Identification` thêm 1 để đánh dấu gói đã qua một chặng.
  - D. Cập nhật lại trường `Protocol` sang giá trị `1` (ICMP) để báo chặng kế tiếp.
- `answer`: `Tính lại trường Header Checksum 16-bit của gói IPv4.`
- `hint_text`: `Header Checksum` của IPv4 bảo vệ toàn bộ phần tiêu đề IPv4. Vì `TTL` nằm trong tiêu đề và bị giảm 1 tại mỗi Router, nên Router **bắt buộc phải tính lại `Header Checksum`** (nếu không, Router kế tiếp sẽ hủy gói do sai checksum).

### Câu 2 — Lấp GAP `mmt_ch3_t01__t4` [P1]
- `target_block_id`: `mmt_ch3_t01__t4`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Tổng quan tầng mạng & chuyển tiếp`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Khi dùng lệnh `ping` tới một máy chủ web công cộng đang truy cập bình thường bằng trình duyệt nhưng toàn bộ gói tin đều báo *Request timed out* (không có `Echo Reply`), kết luận nào sau đây là **CHÍNH XÁC NHẤT**?
- `options`:
  - A. Không thể kết luận máy chủ đã tắt, vì tường lửa hoặc chính sách mạng có thể đang chặn bản tin ICMP Echo.
  - B. Máy chủ chắc chắn đã tắt nguồn hoặc bị đứt cáp mạng vì mọi máy đang hoạt động đều bắt buộc trả lời ping.
  - C. Máy chủ không có địa chỉ IPv4 hợp lệ nên chỉ có thể truy cập được bằng giao thức HTTP ở tầng 2.
  - D. Giao thức TCP trên máy chủ bị lỗi nên không thể đóng gói bản tin phản hồi ICMP Echo Reply.
- `answer`: `Không thể kết luận máy chủ đã tắt, vì tường lửa hoặc chính sách mạng có thể đang chặn bản tin ICMP Echo.`
- `hint_text`: Nhiều máy chủ và tường lửa doanh nghiệp chủ động lọc bỏ ICMP Echo Request/Reply để hạn chế dò quét mạng. Do đó không nhận được phản hồi `ping` không đồng nghĩa với việc máy chủ ngừng hoạt động.

### Câu 3 — Lấp GAP `mmt_ch3_t01__t5` [P1]
- `target_block_id`: `mmt_ch3_t01__t5`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Tổng quan tầng mạng & chuyển tiếp`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Phát biểu nào sau đây **SAI** về vai trò của giao thức **ICMP** đi kèm với IPv4?
- `options`:
  - A. ICMP tự động sửa lỗi bit và truyền lại các gói IPv4 bị mất, biến IPv4 thành dịch vụ truyền tin cậy.
  - B. ICMP giúp router và máy đích gửi thông báo lỗi về máy nguồn khi xảy ra sự cố chuyển tiếp gói.
  - C. ICMP hỗ trợ các công cụ chẩn đoán mạng như `ping` (Echo Request/Reply) và `traceroute` (Time Exceeded).
  - D. Bản tin ICMP được đóng gói trực tiếp bên trong phần payload của gói tin IPv4 với `Protocol = 1`.
- `answer`: `ICMP tự động sửa lỗi bit và truyền lại các gói IPv4 bị mất, biến IPv4 thành dịch vụ truyền tin cậy.`
- `hint_text`: ICMP chỉ báo lỗi và chẩn đoán tình trạng mạng; nó **không sửa lỗi, không tự truyền lại dữ liệu** và không làm IPv4 trở thành giao thức tin cậy.

### Câu 4 — Lấp GAP `mmt_ch3_t02__t1` [P0]
- `target_block_id`: `mmt_ch3_t02__t1`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Địa chỉ IPv4 & phân lớp`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong các địa chỉ IPv4 dưới đây, địa chỉ nào **KHÔNG** thuộc dải địa chỉ riêng lớp B (`172.16.0.0/12`) theo chuẩn RFC 1918?
- `options`:
  - A. `172.32.0.1`
  - B. `172.16.255.254`
  - C. `172.24.10.5`
  - D. `172.31.255.254`
- `answer`: `172.32.0.1`
- `hint_text`: Dải Private lớp B là `172.16.0.0/12` (khối 16 ở octet thứ 2), chạy từ `172.16.0.0` đến đúng `172.31.255.255`. Địa chỉ `172.32.0.1` đã vượt ra ngoài dải này và là **Public IP**.

### Câu 5 — Lấp GAP `mmt_ch3_t02__p9` [P0]
- `target_block_id`: `mmt_ch3_t02__p9`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Địa chỉ IPv4 & phân lớp`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo công thức trích xuất khối CIDR bằng mặt nạ trong `MMT.pdf` (tr. 179), cho một địa chỉ `IP` và mặt nạ `mask` (32-bit), bộ công thức xác định **Tổng số địa chỉ ($N$)**, **Địa chỉ đầu tiên (Network)** và **Địa chỉ cuối cùng (Broadcast)** lần lượt là gì?
- `options`:
  - A. $N = \text{NOT}(\text{mask}) + 1$; $\text{Network} = \text{IP AND mask}$; $\text{Broadcast} = \text{IP OR }(\text{NOT mask})$.
  - B. $N = \text{NOT}(\text{mask}) - 1$; $\text{Network} = \text{IP OR mask}$; $\text{Broadcast} = \text{IP AND }(\text{NOT mask})$.
  - C. $N = \text{mask} + 1$; $\text{Network} = \text{IP XOR mask}$; $\text{Broadcast} = \text{IP OR mask}$.
  - D. $N = \text{NOT}(\text{mask})$; $\text{Network} = \text{IP AND }(\text{NOT mask})$; $\text{Broadcast} = \text{IP OR mask}$.
- `answer`: `$N = \text{NOT}(\text{mask}) + 1$; $\text{Network} = \text{IP AND mask}$; $\text{Broadcast} = \text{IP OR }(\text{NOT mask})$.`
- `hint_text`: Theo `MMT.pdf` tr. 179: đảo bit `mask` thu được phần host toàn bit 1, cộng 1 ra tổng số địa chỉ $N$; phép `AND` với `mask` xóa phần host về 0 ra Network; phép `OR` với `NOT(mask)` bật toàn bộ bit host lên 1 ra Broadcast.

### Câu 6 — Lấp GAP `mmt_ch3_t02__p10` [P0]
- `target_block_id`: `mmt_ch3_t02__p10`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Địa chỉ IPv4 & phân lớp`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Kỹ thuật **PAT / NAPT (NAT Overload)** trên Router biên cho phép hàng chục máy tính dùng Private IP trong mạng LAN truy cập Internet đồng thời chỉ qua **một địa chỉ Public IP duy nhất** bằng cơ chế nào?
- `options`:
  - A. Duy trì bảng ánh xạ cặp `(Private IP, Private Port)` tương ứng với `(Public IP, Public Port)` duy nhất cho mỗi luồng kết nối.
  - B. Gán tuần tự từng địa chỉ MAC của máy nội bộ vào trường Source IP của gói tin IPv4 khi ra ngoài Internet.
  - C. Chuyển đổi toàn bộ lưu lượng IPv4 nội bộ sang địa chỉ IPv6 128-bit trước khi gửi tới nhà cung cấp ISP.
  - D. Chỉ cho phép duy nhất một máy tính nội bộ truy cập Internet tại mỗi thời điểm, các máy khác phải chờ hết phiên.
- `answer`: `Duy trì bảng ánh xạ cặp (Private IP, Private Port) tương ứng với (Public IP, Public Port) duy nhất cho mỗi luồng kết nối.`
- `hint_text`: PAT/NAPT dịch đồng thời cả địa chỉ IP lẫn số hiệu cổng (Port). Khi gói phản hồi quay về `Public IP`, Router biên tra theo `Public Port` đích để trả về đúng `(Private IP, Private Port)` của máy nội bộ.

### Câu 7 — Lấp GAP `mmt_ch3_t03__p6` [P0]
- `target_block_id`: `mmt_ch3_t03__p6`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `CIDR, chia mạng con & VLSM`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Khi chia mạng con VLSM tiết kiệm nhất, cần cấp tiền tố nào cho hai yêu cầu sau: **(1) Một tổ chức xin một khối gồm đúng 16 địa chỉ IPv4**; **(2) Một phòng máy cần địa chỉ IP khả dụng cho đúng 16 máy tính (host)**?
- `options`:
  - A. Yêu cầu (1) dùng `/28` (16 địa chỉ); yêu cầu (2) dùng `/27` (30 host khả dụng).
  - B. Cả yêu cầu (1) và yêu cầu (2) đều dùng `/28` (16 địa chỉ).
  - C. Yêu cầu (1) dùng `/27` (32 địa chỉ); yêu cầu (2) dùng `/28` (16 địa chỉ).
  - D. Cả yêu cầu (1) và yêu cầu (2) đều phải dùng `/27` (32 địa chỉ).
- `answer`: `Yêu cầu (1) dùng /28 (16 địa chỉ); yêu cầu (2) dùng /27 (30 host khả dụng).`
- `hint_text`: Bẫy thi rất dễ nhầm: đề cho **khối gồm $N$ địa chỉ** dùng $2^h \ge N$ ($2^4 = 16 \Rightarrow /28$), còn đề cho **phòng $H$ máy/host** bắt buộc dùng $2^h - 2 \ge H$ (trừ Network và Broadcast: `/28` chỉ có $14$ host nên phải chọn `/27` với $30$ host).

### Câu 8 — Lấp GAP `mmt_ch3_t04__t1` [P0]
- `target_block_id`: `mmt_ch3_t04__t1`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Header IPv4 & phân mảnh`
- `difficulty`: `hard`
- `q_type`: `trap`
- `question`: Một gói tin IPv4 (Header $20\text{ byte}$, `DF = 0`) cần đi qua liên kết có $\text{MTU} = 600\text{ byte}$. Kích thước phần dữ liệu (`Payload`) tối đa mà mỗi mảnh (trừ mảnh cuối) có thể mang là bao nhiêu byte?
- `options`:
  - A. $576\text{ byte}$
  - B. $580\text{ byte}$
  - C. $600\text{ byte}$
  - D. $592\text{ byte}$
- `answer`: `$576\text{ byte}$`
- `hint_text`: Bẫy thi: phải **trừ 20 byte IP Header khỏi MTU trước**, sau đó mới làm tròn xuống bội số của 8: $\text{Payload}_{\max} = \lfloor (600 - 20) / 8 \rfloor \times 8 = \lfloor 580 / 8 \rfloor \times 8 = 72 \times 8 = 576\text{ byte}$.

### Câu 9 — Lấp GAP `mmt_ch3_t04__p7` [P0]
- `target_block_id`: `mmt_ch3_t04__p7`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Header IPv4 & phân mảnh`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Một mảnh IPv4 (`Identification = 1234`, `MF = 1`, `Fragment Offset = 175`, payload $1400\text{ byte}$, Header $20\text{ byte}$) tiếp tục đi vào liên kết có MTU nhỏ hơn và bị Router cắt đôi thành 2 mảnh con bằng nhau (mỗi mảnh con chứa $700\text{ byte}$ payload? Không hợp lệ; giả sử cắt thành mảnh con 1 dài $704\text{ byte}$ payload và mảnh con 2 dài $696\text{ byte}$ payload). Giá trị `(Identification, MF, Fragment Offset)` của **mảnh con thứ 2** là bao nhiêu?
- `options`:
  - A. `(1234, 1, 263)`
  - B. `(1234, 0, 263)`
  - C. `(1234, 1, 88)`
  - D. `(1235, 1, 263)`
- `answer`: `(1234, 1, 263)`
- `hint_text`: Theo `MMT.pdf` tr. 200 (Re-fragmentation): mọi mảnh con giữ nguyên `Identification = 1234`; vì mảnh gốc có `MF = 1` (chưa phải mảnh cuối của gói gốc) nên cả hai mảnh con đều có `MF = 1`; `Fragment Offset` tính theo byte 0 của gói gốc: $175 + 704/8 = 175 + 88 = 263$.

### Câu 10 — Lấp GAP `mmt_ch3_t06__p15` [P0]
- `target_block_id`: `mmt_ch3_t06__p15`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Định tuyến & chuyển tiếp`
- `difficulty`: `medium`
- `q_type`: `calculation`
- `question`: Trong định tuyến Distance Vector (phương trình Bellman-Ford, `MMT.pdf` Mục 5.5.2), Router $x$ có 3 láng giềng trực tiếp $u, v, w$ với chi phí liên kết $c_{xu} = 3$, $c_{xv} = 6$, $c_{xw} = 2$. Các láng giềng báo khoảng cách tới mạng đích $y$ lần lượt là $D_{uy} = 7$, $D_{vy} = 2$, $D_{wy} = 9$. Chi phí nhỏ nhất $D_{xy}$ và nút chặng kế (next-hop) mà $x$ chọn là gì?
- `options`:
  - A. $D_{xy} = 8$, đi qua $v$.
  - B. $D_{xy} = 10$, đi qua $u$.
  - C. $D_{xy} = 11$, đi qua $w$.
  - D. $D_{xy} = 2$, đi qua $v$.
- `answer`: `$D_{xy} = 8$, đi qua $v$.`
- `hint_text`: Áp dụng phương trình Bellman-Ford: $D_{xy} = \min\{c_{xu}+D_{uy},\; c_{xv}+D_{vy},\; c_{xw}+D_{wy}\} = \min\{3+7,\; 6+2,\; 2+9\} = \min\{10, 8, 11\} = 8$, chọn next-hop là $v$.

### Câu 11 — Lấp GAP `mmt_ch3_t06__p16` [P0]
- `target_block_id`: `mmt_ch3_t06__p16`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Định tuyến & chuyển tiếp`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Giao thức định tuyến ngoại miền chuẩn của Internet **BGP (Border Gateway Protocol)** sử dụng thuật toán định tuyến nào, chạy trên giao thức tầng giao vận nào và dùng thuộc tính nào để phát hiện/chống vòng lặp giữa các Hệ tự trị (AS)?
- `options`:
  - A. Path Vector; chạy trên TCP cổng `179`; dùng thuộc tính `AS-PATH` để phát hiện vòng lặp.
  - B. Link State; chạy trực tiếp trên IP Protocol `89`; dùng giá trị `TTL` để phát hiện vòng lặp.
  - C. Distance Vector; chạy trên UDP cổng `520`; dùng giới hạn tối đa `15 hop` để phát hiện vòng lặp.
  - D. Path Vector; chạy trên UDP cổng `179`; dùng trường `Fragment Offset` để phát hiện vòng lặp.
- `answer`: `Path Vector; chạy trên TCP cổng 179; dùng thuộc tính AS-PATH để phát hiện vòng lặp.`
- `hint_text`: **BGP** là giao thức EGP dùng thuật toán **Path Vector**, chạy tin cậy trên **TCP cổng 179**. Mỗi tuyến quảng bá mang danh sách các AS đã đi qua (`AS-PATH`); nếu một AS thấy số AS của chính mình trong `AS-PATH`, nó sẽ loại bỏ tuyến đó để chống vòng lặp.

### Câu 12 — Lấp GAP `mmt_ch3_t07__t3` [P0]
- `target_block_id`: `mmt_ch3_t07__t3`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Bảo mật tầng mạng (IPsec)`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Phát biểu nào sau đây **ĐÚNG** về sự phân chia trách nhiệm giữa **IKE** và cặp giao thức **AH / ESP** trong kiến trúc IPsec?
- `options`:
  - A. IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu.
  - B. IKE trực tiếp mã hóa toàn bộ payload của từng gói IP dữ liệu; AH/ESP chỉ dùng để trao đổi khóa Diffie–Hellman ban đầu.
  - C. IKE hoạt động ở tầng Ứng dụng thay thế cho HTTPS; AH/ESP chỉ hoạt động ở tầng Liên kết dữ liệu cho mạng Wi-Fi.
  - D. IKE tự động thay thế cả AH và ESP trong chế độ Tunnel Mode để giảm kích thước tiêu đề gói tin IPsec.
- `answer`: `IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu.`
- `hint_text`: Bẫy thi: **IKE** (chạy UDP cổng 500) là giao thức quản lý khóa và điều khiển dùng để thiết lập các **SA** vào SAD; việc mã hóa/xác thực từng gói dữ liệu thực tế do **AH** hoặc **ESP** đảm nhiệm.

### Câu 13 — Lấp GAP `mmt_ch3_t07__p7` [P0]
- `target_block_id`: `mmt_ch3_t07__p7`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Bảo mật tầng mạng (IPsec)`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo Giáo trình `MMT.pdf` (tr. 227–228), khi một gói tin IP được tra cứu trong **Cơ sở dữ liệu Chính sách Bảo mật SPD (Security Policy Database)** của IPsec, ba hành động có thể được quyết định cho gói tin đó là gì?
- `options`:
  - A. `Discard` (loại bỏ), `Bypass` (bỏ qua không áp dụng IPsec) hoặc `Apply` (áp dụng bảo mật theo SA trong SAD).
  - B. `Encrypt` (mã hóa), `Compress` (nén dữ liệu) hoặc `Fragment` (phân mảnh gói tin IPv4).
  - C. `Forward` (chuyển tiếp), `Flood` (phát tràn) hoặc `Block` (khóa cổng theo giao thức STP).
  - D. `Discover` (tìm kiếm), `Offer` (đề nghị) hoặc `Acknowledge` (xác nhận cấp phát khóa).
- `answer`: `Discard (loại bỏ), Bypass (bỏ qua không áp dụng IPsec) hoặc Apply (áp dụng bảo mật theo SA trong SAD).`
- `hint_text`: SPD quy định chính sách xử lý cho từng luồng gói tin đi/đến với đúng 3 hành động: **Discard** (hủy gói), **Bypass** (cho đi qua không cần IPsec) và **Apply** (áp dụng bảo vệ IPsec theo tham số SA lưu trong SAD).

### Câu 14 — Lấp GAP `mmt_ch3_t07__p8` [P0]
- `target_block_id`: `mmt_ch3_t07__p8`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Bảo mật tầng mạng (IPsec)`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo Mục 5.7 Giáo trình `MMT.pdf` (tr. 228), giao thức trao đổi khóa **IKE (Internet Key Exchange)** trong IPsec được xây dựng kết hợp từ ba giao thức nền nào?
- `options`:
  - A. `Oakley`, `SKEME` và `ISAKMP`.
  - B. `RSA`, `AES` và `SHA-256`.
  - C. `AH`, `ESP` và `GRE`.
  - D. `RIP`, `OSPF` và `BGP`.
- `answer`: `Oakley, SKEME và ISAKMP.`
- `hint_text`: Theo `MMT.pdf` tr. 228, IKE kết hợp 3 giao thức: **Oakley** (tạo khóa), **SKEME** (trao đổi khóa và xác thực dùng mã hóa khóa công khai) và **ISAKMP** (định nghĩa khuôn dạng bản tin chuẩn hóa để thiết lập SA).

### Câu 15 — Lấp GAP `mmt_ch3_t07__t4` [P1]
- `target_block_id`: `mmt_ch3_t07__t4`
- `chapter`: `Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến`
- `topic`: `Bảo mật tầng mạng (IPsec)`
- `difficulty`: `hard`
- `q_type`: `trap`
- `question`: Trong thiết lập IPsec sử dụng IKEv2, sự khác biệt giữa **IKE SA** và **IPsec SA (Child SA)** là gì?
- `options`:
  - A. IKE SA bảo vệ kênh điều khiển trao đổi bản tin IKE giữa hai đầu; Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu người dùng.
  - B. Child SA bảo vệ kênh điều khiển trao đổi bản tin IKE; IKE SA chứa tham số để AH/ESP mã hóa trực tiếp gói tin dữ liệu người dùng.
  - C. IKE SA chỉ dùng cho chế độ Transport Mode; Child SA chỉ dùng cho chế độ Tunnel Mode trên IPv6.
  - D. IKE SA và Child SA là hai tên gọi giống nhau của cùng một bảng chính sách lưu trong SPD.
- `answer`: `IKE SA bảo vệ kênh điều khiển trao đổi bản tin IKE giữa hai đầu; Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu người dùng.`
- `hint_text`: IKEv2 tách thành 2 lớp SA: **IKE SA** (tạo ở `IKE_SA_INIT`) để bảo vệ các thông điệp thương lượng điều khiển của IKE, sau đó mới tạo các **Child SA (IPsec SA)** (ở `IKE_AUTH` / `CREATE_CHILD_SA`) để AH/ESP bảo vệ dữ liệu thực.

---

## Phần 5: Kết luận & Điểm Chất lượng Chương 4

| Tiêu chí đánh giá | Điểm (0–10) | Nhận xét trọng tâm |
| :--- | :---: | :--- |
| **1. Độ phủ lý thuyết** | **8.1 / 10** | Phủ 87/107 block (81,3%); Chuyên đề 4.3 (CIDR/VLSM) và 4.5 (IPv6) đạt độ phủ xuất sắc. Tuy nhiên còn **11 GAP P0** là các phần cốt lõi của Chương 5 `MMT.pdf` (Bellman-Ford, BGP, NAT/PAT, công thức mask CIDR, Re-fragmentation, SPD/IKE). |
| **2. Độ chính xác đáp án** | **9.7 / 10** | 372/372 câu đúng tuyệt đối cả lý thuyết lẫn tính toán Subnet/VLSM/Fragmentation/IPv6; chỉ trừ nhẹ do 8 câu MR gắn lệch block khỏi câu ĐD và 4 cặp câu ĐD trùng lặp. |
| **3. Chất lượng câu nhiễu & câu mở rộng** | **8.6 / 10** | Đây là chương có chất lượng bài tập tính toán và câu nhiễu tốt nhất trong 4 chương đã kiểm định (bẫy bước nhảy octet, bẫy LPM, bẫy Offset chia 8 rất sát đề thi đại học). |

### 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương 4:
1. **Nạp ngay 15 câu hỏi mới ở Phần 4** để lấp kín toàn bộ 11 block GAP **P0** và 4 block **P1** trọng tâm (đưa độ phủ Chương 4 từ 81,3% lên ~97%).
2. **Gắn neo cho 10 câu chưa gắn neo (Phần 3) và điều chỉnh lại neo cho 8 câu MR bị lệch block (Phần 2)** (chủ yếu ở Chuyên đề 4.4 khi các câu MR về phân mảnh đang gắn nhầm vào `p2`/`p4`/`p5`).
3. **Tinh gọn 4 cặp câu ĐD trùng lặp** (`68154dbe`/`b1584c15`, `0fd97751`/`22dff731`, `19ff2cab`/`9cc4bf68`, `5caf1207`/`671c0d64`) và trung lập hóa câu CLI Cisco `dbf3765f`.