# TỔNG KIỂM ĐỊNH & CHUẨN HÓA CHƯƠNG 1 (CHUẨN THI 40 PHÚT)
**Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng** (`mmt_ch1`)

- **Nguồn chân lý ưu tiên:** (1) Hướng dẫn ôn thi của Giảng viên (`transcript_huong_dan_on_thi_mmt` & `Thống kê mục ôn tập`) $\rightarrow$ (2) Giáo trình `MMT.pdf` (Ch.1 & Ch.2) $\rightarrow$ (3) Ngân hàng hiện có (`01_chuong_1_qa_mapping.md`: 304 câu).
- **Định mức đề thi:** 40 câu / 40 phút $\Rightarrow$ Chương 1 chiếm **~8 câu (20%)**, yêu cầu câu hỏi rõ ràng, tính toán gọn trong **30–60 giây/câu**, tập trung đúng các mảng thầy nhấn mạnh.

---

## Phần 1: Phân tầng Phạm vi 8 Chuyên đề Chương 1 (CORE / TEXTBOOK / OUT-OF-SCOPE)

| Chuyên đề | Tầng `[CORE]` (Trọng tâm thầy nhấn mạnh — Ưu tiên ra đề) | Tầng `[TEXTBOOK]` (Có trong `MMT.pdf` — Chỉ giữ 1–2 câu ĐD phòng quét rộng) | Tầng `[OUT-OF-SCOPE]` (Nên ẩn / gắn cờ tham khảo khỏi đề thi thử 40 phút) |
| :--- | :--- | :--- | :--- |
| **1.1 Giao thức & chuẩn hóa** | Khái niệm giao thức (3 yếu tố), chuẩn **RFC (IETF)**, **IEEE 802.3/802.11**, **ISO (OSI)**, phân biệt **Internet vs WWW**. | 3 thành phần giao thức theo `MMT.pdf` tr. 53 (*Mục đích, Cú pháp, Hoạt động*); cơ cấu **IAB/IRTF/W3C**; quy trình RFC 3 mức. | *(Không có)* |
| **1.2 Phân loại mạng & Topology** | **PAN/LAN/MAN/WAN**, Hệ thống phân tán, **VPN**; **so sánh ưu/nhược điểm & điểm lỗi đơn của 6 Topology (Bus, Ring, Star, Mesh, Tree, Hybrid)** *(thầy nhấn mạnh nhiều câu)*; công thức Full Mesh $\frac{N(N-1)}{2}$. | Point-to-Point vs Multipoint; WAN điểm–điểm vs WAN chuyển mạch; Intranet vs Extranet (`MMT.pdf` tr. 14–15). | *(Không có)* |
| **1.3 Thiết bị mạng** | Phân tầng thiết bị theo OSI: **NIC, Repeater/Hub (L1), Bridge/Switch/AP (L2), Router (L3), Gateway (L7)**; miền xung đột vs miền quảng bá. | DTE vs DCE (`p2`), Hệ điều hành mạng NOS (`p4`). | *(Không có)* |
| **1.4 Kỹ thuật chuyển mạch** | **Chuyển mạch kênh vs Chuyển mạch gói** (tại sao Internet chọn chuyển mạch gói cho lưu lượng bursty); **Datagram vs Mạch ảo (VC)**; **4 chỉ số QoS** (đặc biệt **Jitter**); bài toán **pipelining** $(N+M-1)L/R$. | Chuyển mạch thông báo (`p7`), bài toán ghép kênh thống kê nhị thức (`p5`). | *(Không có)* |
| **1.5 Phân tầng, OSI & TCP/IP** | Thứ tự & chức năng **7 tầng OSI**, ánh xạ **TCP/IP 4–5 tầng**, nguyên tắc đồng cấp (peer-to-peer), tầng chỉ chạy trên End-host (L4, L7). | 2 nguyên tắc thiết kế phân tầng (`MMT.pdf` tr. 81); dịch vụ `NVT`/`FTAM` tầng 7 OSI. | *(Không có)* |
| **1.6 Đóng gói, PDU & địa chỉ** | Quá trình đóng gói/giải đóng gói, tên **PDU** (Message/Segment/Packet/Frame/Bit), **4 cấp địa chỉ** (MAC đổi từng chặng, IP giữ nguyên đầu–cuối), tính hiệu suất khung Ethernet. | Quan hệ `PDU = PCI + SDU`. | *(Không có)* |
| **1.7 Hiệu năng, độ trễ & thông lượng** | 4 thành phần độ trễ nút ($d_{proc}, d_{queue}, d_{trans}=L/R, d_{prop}=d/s$); **Băng thông vs Thông lượng**; nút cổ chai $\min(R_i)$; **RTT**, **BDP**, **Hiệu suất truyền $\eta$**, **MTU/BER**. | 3 tiêu chí đánh giá mạng (`MMT.pdf` Ch.1); cường độ lưu lượng $La/R \to 1^-$. | *(Không có)* |
| **1.8 Mô hình ứng dụng mạng** | **Client–Server (Centralized)** vs **P2P (Structured/Unstructured/Hybrid)**; **SDN** (tách Control/Data Plane); **IaaS / PaaS / SaaS / NaaS**. | Thin Client vs Thick Client. | **`mmt_ch1_t08__p6`, `t4`** (`baeca471`, `710244c0`): Lập trình Client-side vs Server-side (HTML/JS/CSS) — kiến thức lập trình Web, ngoài trọng tâm thi 40 phút. |

---

## Phần 2: Khử Trùng Lặp, Sửa Lỗi & Chuẩn hóa Ngân hàng Hiện có (Chương 1)

### A. Danh sách Khử Trùng Lặp (Xóa 9 câu · Gộp 10 ĐD → MR)

| Chuyên đề | Cụm trùng lặp (`id8`) | Mức độ | Hành động chuẩn hóa |
| :--- | :--- | :---: | :--- |
| 1.1 | `be3250f0` (ĐD), `d426f500` (ĐD) | Trùng 100% | **GIỮ** `be3250f0`; **XÓA** `d426f500`. |
| 1.1 | `597a82e6` (MR), `18c2f6a3` (MR), `7639cda2` (ĐD chưa neo) | Trùng ý | **GIỮ** `7639cda2` làm ĐD riêng cho IEEE 802 + `597a82e6` (MR); **XÓA** `18c2f6a3`. |
| 1.2 | `617bd711` (ĐD), `de93c561` (ĐD), `21143ac8` (MR) | Trùng 100% | **GIỮ** `de93c561` (ĐD); **XÓA** `617bd711`, `21143ac8` (chuyển MR `78552b85` về `016b3757`). |
| 1.2 | `89608bd0` (MR), `7de58c43` (ĐD chưa neo) | Trùng 100% ($N=8$) | **GIỮ** `89608bd0`; **XÓA** `7de58c43`. |
| 1.2 | `d4bd9f0b` (ĐD), `d7020344` (MR), `0e62dd3d` (MR), `5e0803ac` (MR) | Phình MR | **GIỮ** `d4bd9f0b` + `d7020344`; **XÓA** `0e62dd3d`, `5e0803ac`. |
| 1.2 | `30fb89d4` (ĐD), `2a71aef7` (ĐD chưa neo) | Trùng ĐD | **GIỮ** `30fb89d4`; **GỘP** `2a71aef7` thành MR (xóa đoạn `hint_text` trích nhầm IPsec). |
| 1.3 | `60ac4c48` (ĐD), `f3482755` (ĐD) | Trùng ĐD | **GIỮ** `60ac4c48`; **GỘP** `f3482755` thành MR. |
| 1.3 | `3fd2a6c1` (ĐD), `d9b7cef6` (ĐD) | Trùng ĐD | **GIỮ** `3fd2a6c1`; **GỘP** `d9b7cef6` thành MR (chuyển neo về `mmt_ch1_t03__p3`). |
| 1.4 | `4d934e46` (ĐD), `80d66d2e` (ĐD) | Trùng ĐD | **GIỮ** `4d934e46`; **GỘP** `80d66d2e` thành MR. |
| 1.4 | `7ee49a36` (ĐD), `c0cab279` (ĐD) | Trùng ĐD | **GIỮ** `7ee49a36`; **GỘP** `c0cab279` thành MR. |
| 1.6 | `1f9bb8d5` (ĐD), `adf503b7` (ĐD) | Trùng 100% | **GIỮ** `adf503b7` + MR `1b67ea8b`, `9470a4c1`; **XÓA** `1f9bb8d5`. |
| 1.7 | `25c33fcc` (ĐD), `80ee78a1` (ĐD) | Trùng 100% | **GIỮ** `25c33fcc` + MR `e198eeab`; **XÓA** `80ee78a1`. |
| 1.7 | `434919f9` (ĐD), `ba1a3b1f` (ĐD) | Trùng 100% | **GIỮ** `ba1a3b1f` + 2 MR; **XÓA** `434919f9`. |
| 1.8 | `d989dd35` (ĐD), `28c728f8` (ĐD), `316041dd` (ĐD) | Trùng ĐD | **GIỮ** `28c728f8`; **GỘP** `316041dd` thành MR; **XÓA** `d989dd35` (giữ MR `40fc5a02` về `p3`). |

### B. Sửa lỗi `hint_text`, Gắn lại `block_id` & Gán neo 9 câu chưa gắn neo

| `id8` | Hành động sửa cụ thể |
| :--- | :--- |
| `811211ac` | Gắn neo `mmt_ch1_t06__p3`. **Sửa `hint_text`** (đang copy nguyên câu hỏi): *"4 cấp địa chỉ TCP/IP gồm: MAC (vật lý, theo chặng), IP (logic, đầu–cuối), Port (cổng 16-bit, tiến trình) và Specific (URL/Email)."* |
| `7639cda2` | Gắn neo `mmt_ch1_t01__p3`, `mmt_ch1_t01__f1`. |
| `331b4841` | Gắn neo `mmt_ch1_t02__p6`, `mmt_ch1_t02__p3`. Xóa đoạn `hint_text` trích nhầm Cáp xoắn đôi. |
| `53ffaef5` | Gắn neo `mmt_ch1_t03__f1`, `mmt_ch1_t03__p3`. |
| `424cb1d2`, `4af29aa3` | Gắn neo `mmt_ch1_t05__p5`. |
| `e723818d`, `6cde859c` | Chuyển từ Chuyên đề 1.7 sang **1.4**, gắn neo `mmt_ch1_t04__p4` (`6cde859c` thêm `t2`). |
| `ba78b4ab`, `b13225f2` | Tách khỏi cụm `p1` (1.2), chuyển neo sang `mmt_ch1_t02__p3`. |
| `3d3c624b` | Tách khỏi cụm BER (`434919f9`), chuyển neo sang `mmt_ch1_t07__p10` (lấp trực tiếp GAP `p10`). |
| `baeca471`, `710244c0` | Gắn cờ **`[OUT-OF-SCOPE]`** (tham khảo lập trình Web, không trộn vào đề thi thử 40 phút). |

---

## Phần 3: Bổ sung Câu hỏi Mới — Tối ưu cho Đề thi 40 Phút (10 câu tinh gọn)

Thay vì viết dàn trải vào các mục phụ, chỉ bổ sung đúng **8 câu `[CORE]`** (đánh thẳng vào vùng thầy nhấn mạnh đang hổng) và **2 câu `[TEXTBOOK]`** (phòng đề quét rộng):

### Câu 1 `[CORE]` — `mmt_ch1_t01__p5` (Internet vs World Wide Web)
- `target_block_id`: `mmt_ch1_t01__p5`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Phát biểu nào phân biệt chính xác nhất mối quan hệ giữa **Internet** và **World Wide Web (WWW)**?
- `options`:
  - A. Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet.
  - B. World Wide Web là hạ tầng cáp quang toàn cầu; Internet là trình duyệt hiển thị siêu văn bản.
  - C. Internet và World Wide Web là hai tên gọi hoàn toàn đồng nhất của cùng một dịch vụ HTTP.
  - D. World Wide Web bao trùm toàn bộ Internet, bao gồm cả các dịch vụ thư điện tử và DNS.
- `answer`: `Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet.`
- `hint_text`: Internet là hạ tầng kết nối toàn cầu; WWW chỉ là một dịch vụ ứng dụng chạy trên Internet (chủ yếu qua HTTP/HTTPS), bên cạnh Email, DNS, FTP.

### Câu 2 `[CORE]` — `mmt_ch1_t02__p7` (Bẫy sự cố 4 Topology — Thầy nhấn mạnh)
- `target_block_id`: `mmt_ch1_t02__p7`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Xét hai mạng LAN độc lập cùng có 6 máy trạm: mạng 1 dùng **topo Bus** (cáp trục chung) và mạng 2 dùng **topo Ring đơn** (không có cơ chế bypass). Nếu **đúng 1 máy trạm bị hỏng** (cáp trục Bus vẫn nguyên vẹn), hệ quả ở hai mạng lần lượt là gì?
- `options`:
  - A. Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn.
  - B. Mạng Bus: toàn bộ mạng bị sập ngay lập tức; Mạng Ring đơn: 5 máy còn lại vẫn hoạt động bình thường.
  - C. Cả hai mạng đều sập hoàn toàn vì mọi trạm đều phải chuyển tiếp tín hiệu cho nhau.
  - D. Cả hai mạng đều không bị ảnh hưởng vì các máy tự động tìm đường dự phòng như Mesh.
- `answer`: `Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn.`
- `hint_text`: Trong Bus chỉ đứt cáp trục mới sập mạng, hỏng 1 trạm không ảnh hưởng trạm khác. Trong Ring đơn mỗi nút chứa một Repeater chuyển tiếp tín hiệu nên hỏng 1 trạm làm đứt vòng.

### Câu 3 `[CORE]` — `mmt_ch1_t02__p7` (Định lượng số cáp 4 Topology — `MMT.pdf` tr. 46)
- `target_block_id`: `mmt_ch1_t02__p7`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `calculation`
- `question`: Để kết nối $n = 8$ thiết bị, số đường cáp/liên kết chính cần thiết cho 4 topology **Full Mesh, Star, Bus (cáp trục + cáp nhánh) và Ring** lần lượt là bao nhiêu?
- `options`:
  - A. Full Mesh: $28$; Star: $8$; Bus: $1$ trục $+ 8$ nhánh; Ring: $8$.
  - B. Full Mesh: $56$; Star: $8$; Bus: $8$ trục $+ 1$ nhánh; Ring: $7$.
  - C. Full Mesh: $28$; Star: $7$; Bus: $1$ trục $+ 7$ nhánh; Ring: $16$.
  - D. Full Mesh: $64$; Star: $16$; Bus: $1$ trục $+ 8$ nhánh; Ring: $8$.
- `answer`: `Full Mesh: $28$; Star: $8$; Bus: $1$ trục $+ 8$ nhánh; Ring: $8$.`
- `hint_text`: Với $n=8$: Full Mesh $= \frac{n(n-1)}{2} = 28$; Star $= n = 8$; Bus $= 1$ cáp trục $+ n$ cáp nhánh; Ring $= n = 8$ đoạn cáp.

### Câu 4 `[CORE]` — `mmt_ch1_t02__t3` (Bẫy phân biệt Tree vs Hybrid)
- `target_block_id`: `mmt_ch1_t02__t3`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Điểm phân biệt bản chất giữa **topology Tree** và **topology Hybrid** là gì?
- `options`:
  - A. Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên.
  - B. Tree là sự kết hợp bắt buộc giữa Bus và Ring; Hybrid là cấu trúc hình sao mở rộng có đúng một nút gốc trung tâm.
  - C. Tree không có điểm lỗi đơn ở nút cấp cao; Hybrid luôn có chi phí triển khai và bảo trì thấp nhất.
  - D. Tree chỉ áp dụng cho mạng cá nhân PAN; Hybrid chỉ áp dụng cho mạng đường trục liên quốc gia.
- `answer`: `Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên.`
- `hint_text`: Tree là cấu trúc phân cấp thuần gốc–nhánh, còn Hybrid lai ghép $\ge 2$ topology khác loại (như Star kết hợp Ring).

### Câu 5 `[CORE]` — `mmt_ch1_t03__p6` (Vai trò Access Point tầng 2)
- `target_block_id`: `mmt_ch1_t03__p6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Thành phần và thiết bị mạng`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Thiết bị **Access Point (AP)** hoạt động chủ yếu ở tầng nào của mô hình OSI và đảm nhiệm vai trò gì?
- `options`:
  - A. Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng Wi-Fi (802.11) và mạng LAN có dây (802.3).
  - B. Tầng 1 (Vật lý); chỉ khuếch đại tín hiệu điện trên cáp đồng trục mà không đọc địa chỉ MAC.
  - C. Tầng 3 (Mạng); định tuyến gói IP giữa các mạng khác nhau bằng bảng định tuyến.
  - D. Tầng 7 (Ứng dụng); biên dịch giao thức giữa các mạng khác kiến trúc.
- `answer`: `Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng Wi-Fi (802.11) và mạng LAN có dây (802.3).`
- `hint_text`: Access Point (AP) hoạt động chủ yếu ở Tầng 2 (xử lý Frame/MAC), làm cầu nối giữa mạng không dây 802.11 và LAN có dây 802.3.

### Câu 6 `[CORE]` — `mmt_ch1_t04__t5` (Bẫy tính nhanh Pipelining — 60s)
- `target_block_id`: `mmt_ch1_t04__t5`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Kỹ thuật chuyển mạch`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Truyền $N = 5$ gói tin cùng kích thước $L = 1\text{ Mb}$ qua $M = 4$ liên kết nối tiếp (3 router trung gian) có cùng tốc độ $R = 2\text{ Mb/s}$ theo cơ chế **pipelining** (bỏ qua trễ lan truyền, xử lý, hàng đợi). Tổng thời gian truyền xong cả 5 gói là bao nhiêu?
- `options`:
  - A. $4{,}0\text{ giây}$
  - B. $10{,}0\text{ giây}$
  - C. $4{,}5\text{ giây}$
  - D. $2{,}5\text{ giây}$
- `answer`: `$4{,}0\text{ giây}$`
- `hint_text`: $d_{trans} = L/R = 0{,}5\text{ s}$. Công thức pipelining: $T = (N + M - 1)\frac{L}{R} = (5 + 4 - 1)\times 0{,}5 = 4{,}0\text{ giây}$ (tránh bẫy $N \times M \times L/R = 10\text{ s}$).

### Câu 7 `[CORE]` — `mmt_ch1_t07__p10` (Băng thông vs Thông lượng — Thầy nhấn mạnh)
- `target_block_id`: `mmt_ch1_t07__p10`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Hiệu năng, độ trễ và thông lượng`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Nhận định nào phân biệt ĐÚNG giữa **Băng thông (Bandwidth)** và **Thông lượng (Throughput)** của một đường truyền?
- `options`:
  - A. Băng thông là dung lượng tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\le$ băng thông.
  - B. Thông lượng là dung lượng tối đa về lý thuyết (bps); Băng thông là tốc độ thực tế đo được và luôn lớn hơn thông lượng.
  - C. Băng thông và Thông lượng luôn bằng nhau trên mọi liên kết khi không xảy ra mất gói.
  - D. Băng thông đo bằng mili-giây (ms); Thông lượng đo số lượng kết nối đồng thời tối đa.
- `answer`: `Băng thông là dung lượng tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\le$ băng thông.`
- `hint_text`: Băng thông là khả năng truyền cực đại lý thuyết, còn Thông lượng là tốc độ dữ liệu hữu ích thực tế truyền thành công qua mạng (luôn $\le$ băng thông).

### Câu 8 `[CORE]` — `mmt_ch1_t07__p11` (Tính nhanh Hiệu suất truyền tin — 60s)
- `target_block_id`: `mmt_ch1_t07__p11`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Hiệu năng, độ trễ và thông lượng`
- `difficulty`: `medium`
- `q_type`: `calculation`
- `question`: Truyền một gói $L = 1000\text{ Byte}$ trên liên kết $R = 8\text{ Mbps}$ có độ trễ lan truyền một chiều $d_{prop} = 2\text{ ms}$ theo cơ chế gửi–chờ (Stop-and-Wait). Hiệu suất truyền tin $\eta = \frac{1}{1+2a}$ bằng bao nhiêu?
- `options`:
  - A. $20\%$
  - B. $33{,}3\%$
  - C. $50\%$
  - D. $80\%$
- `answer`: `$20\%$`
- `hint_text`: $d_{trans} = \frac{1000 \times 8}{8 \times 10^6} = 1\text{ ms} \Rightarrow a = \frac{d_{prop}}{d_{trans}} = \frac{2}{1} = 2 \Rightarrow \eta = \frac{1}{1 + 2(2)} = \frac{1}{5} = 20\%$.

### Câu 9 `[TEXTBOOK]` — `mmt_ch1_t01__t6` (3 thành phần giao thức theo `MMT.pdf` tr. 53)
- `target_block_id`: `mmt_ch1_t01__t6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo Giáo trình `MMT.pdf` (Mục 2.1, tr. 53), một giao thức mạng được đặc trưng bởi ba thành phần cơ bản nào sau đây?
- `options`:
  - A. Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior).
  - B. Băng thông (Bandwidth), Độ trễ (Delay) và Thông lượng (Throughput).
  - C. Địa chỉ vật lý (MAC), Địa chỉ logic (IP) và Số hiệu cổng (Port).
  - D. Máy khách (Client), Máy chủ (Server) và Bộ định tuyến (Router).
- `answer`: `Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior).`
- `hint_text`: Giáo trình `MMT.pdf` tr. 53 dùng bộ 3 thành phần **Mục đích, Cú pháp, Hoạt động** (khác với *Cú pháp, Ngữ nghĩa, Định thời* theo Forouzan gốc).

### Câu 10 `[TEXTBOOK]` — `mmt_ch1_t02__p6` (Point-to-Point vs Multipoint & Intranet/Extranet)
- `target_block_id`: `mmt_ch1_t02__p6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Theo `MMT.pdf` (tr. 14–15), sự khác biệt cốt lõi giữa **kết nối điểm–điểm (Point-to-Point)** và **kết nối đa điểm (Multipoint)** là gì?
- `options`:
  - A. Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên.
  - B. Điểm–điểm chia sẻ chung một cáp trục cho nhiều thiết bị; đa điểm dành riêng dung lượng cho đúng 2 thiết bị.
  - C. Điểm–điểm chỉ dùng cho Wi-Fi; đa điểm chỉ dùng cho cáp quang nối hai router.
  - D. Điểm–điểm không truyền được hai chiều; đa điểm luôn cần một switch trung tâm.
- `answer`: `Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên.`
- `hint_text`: Điểm–điểm cấp toàn bộ đường truyền cho đúng 2 thiết bị (Star/Mesh), còn đa điểm chia sẻ chung cho $\ge 3$ thiết bị (Bus).