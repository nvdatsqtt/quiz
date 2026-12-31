# BÁO CÁO KIỂM ĐỊNH TOÀN DIỆN CHƯƠNG 1
**Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng** (`mmt_ch1`)

- **Tệp đối chiếu:** `01_chuong_1_qa_mapping.md` ↔ Giáo trình gốc `MMT.pdf` (Chương 1 & Chương 2)
- **Quy mô kiểm định:** **101** block lý thuyết (83 có câu hỏi, **18 block GAP**) · **304** câu hỏi (142 `[ĐẠI DIỆN]`, 162 `[MỞ RỘNG]`, **9** câu chưa gắn mã neo).

---

## Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)

Dưới đây là toàn bộ **18 block đang bị GAP (0 câu hỏi)** và các block hiện chỉ có độ phủ mỏng hoặc thiếu bẫy thi/tính toán trọng tâm:

| Chuyên đề | `block_id` | `[anchor_code]` | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |
| :--- | :--- | :---: | :---: | :--- |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__p5` | `[p5]` | **[P0]** | **GAP (0 câu):** Chưa có câu hỏi kiểm tra trực diện sự khác biệt bản chất giữa **Internet** (hạ tầng mạng của các mạng) và **World Wide Web** (dịch vụ ứng dụng chạy trên Internet qua HTTP/HTTPS). |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__t6` | `[t6]` | **[P0]** | **GAP (0 câu):** Bẫy học thuật cực quan trọng đối chiếu **MMT.pdf tr. 53** (*Mục đích, Cú pháp, Hoạt động*) với chuẩn Forouzan (*Cú pháp, Ngữ nghĩa, Định thời*). Hiện 100% câu ở `p1` chỉ hỏi theo Forouzan. |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__f1` | `[f1]` | **[P1]** | **GAP (0 câu):** Chưa có câu hỏi nào kiểm tra vai trò của **ICANN / IANA** và **quy trình chuẩn hóa RFC 3 bước** (*Proposed $\rightarrow$ Draft $\ge 2$ triển khai độc lập, tối thiểu 4 tháng $\rightarrow$ Internet Standard*). |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__t5` | `[t5]` | **[P1]** | **GAP (0 câu):** Bẫy thi dễ nhầm giữa quan hệ dịch vụ dọc (tầng $N$ dùng dịch vụ tầng $N-1$) với trao đổi logic ngang (đồng cấp cùng tầng). |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__p7` | `[p7]` | **[P1]** | **GAP (0 câu):** Cơ cấu tổ chức Internet mở rộng theo **MMT.pdf tr. 33, 79–81** (**IAB** giám sát **IETF/IESG** & **IRTF/IRSG**; **W3C** chuẩn hóa Web/HTML) chưa có câu kiểm tra. |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__t2` | `[t2]` | **[P2]** | **GAP (0 câu):** Đã được kiểm tra gián tiếp qua `badf73d3` và `8bb27e53` ở `p1`; chỉ cần gắn thêm neo `t2` cho `badf73d3`. |
| 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__t4` | `[t4]` | **[P2]** | **GAP (0 câu):** Đã được kiểm tra gián tiếp qua `8bb27e53` và `8878c0dc` ở `p1/p6`; chỉ cần gắn thêm neo `t4`. |
| 1.2 Phân loại mạng và topology | `mmt_ch1_t02__p6` | `[p6]` | **[P0]** | **GAP (0 câu):** Kiến thức chuẩn **MMT.pdf tr. 14–15** gồm **Point-to-Point vs Multipoint**, **WAN điểm–điểm vs WAN chuyển mạch**, và **Intranet vs Extranet** hoàn toàn chưa có câu hỏi gắn neo. |
| 1.2 Phân loại mạng và topology | `mmt_ch1_t02__p7` | `[p7]` | **[P0]** | **GAP (0 câu):** Trọng tâm **MMT.pdf Mục 1.3 & tr. 46**: kịch bản hỏng 1 trạm trên Bus (không sập mạng) vs Ring đơn (sập toàn vòng), vai trò **Repeater** tái tạo tín hiệu trên Bus/Ring, và số lượng cáp theo $n$ nút. |
| 1.2 Phân loại mạng và topology | `mmt_ch1_t02__t3` | `[t3]` | **[P1]** | **GAP (0 câu):** Bẫy phân biệt **Tree** (phân cấp gốc–nhánh) với **Hybrid** (ghép $\ge 2$ topology cơ bản khác nhau). |
| 1.2 Phân loại mạng và topology | `mmt_ch1_t02__t4` | `[t4]` | **[P2]** | **GAP (0 câu):** Đã được kiểm tra gián tiếp qua `70f5ebc1` và `fc2571a9` ở `f1/p5`; chỉ cần gắn bổ sung neo `t4`. |
| 1.3 Thành phần và thiết bị mạng | `mmt_ch1_t03__p6` | `[p6]` | **[P1]** | **GAP (0 câu):** Chưa có câu hỏi kiểm tra vai trò **Access Point (AP)** ở Tầng 2 làm cầu nối chuyển khung giữa Wi-Fi (802.11) và LAN có dây (802.3). |
| 1.4 Kỹ thuật chuyển mạch | `mmt_ch1_t04__t5` | `[t5]` | **[P0]** | **GAP (0 câu):** Bẫy tính toán kinh điển nhầm công thức pipelining $(N+M-1)L/R$ với $NML/R$. Cần gắn neo `t5` cho `b7251b6e`/`4718dab6` và bổ sung câu bẫy lý thuyết/tính toán trực tiếp. |
| 1.5 Kiến trúc phân tầng, OSI & TCP/IP | `mmt_ch1_t05__p8` | `[p8]` | **[P0]** | **GAP (0 câu):** **Hai nguyên tắc thiết kế phân tầng giao thức** nguyên văn từ **MMT.pdf tr. 81** (nhiệm vụ đối lập gửi/nhận; đối tượng cùng tầng ở hai đầu giống hệt nhau) chưa có câu hỏi nào. |
| 1.5 Kiến trúc phân tầng, OSI & TCP/IP | `mmt_ch1_t05__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm số cổng với địa chỉ máy và nhầm `NVT`/`FTAM` thuộc tầng Giao vận thay vì tầng Ứng dụng OSI. |
| 1.7 Hiệu năng, độ trễ và thông lượng | `mmt_ch1_t07__p9` | `[p9]` | **[P0]** | **GAP (0 câu):** **3 tiêu chí đánh giá hệ thống mạng** (*Hiệu năng, Độ tin cậy, Bảo mật* — Câu 1 ôn tập Ch.1 **MMT.pdf tr. 46**) chưa có câu hỏi. |
| 1.7 Hiệu năng, độ trễ và thông lượng | `mmt_ch1_t07__p10` | `[p10]` | **[P0]** | **GAP (0 câu):** Phân biệt **Băng thông (Bandwidth)** lý thuyết vs **Thông lượng (Throughput)** thực tế — trọng tâm giảng viên nhấn mạnh. |
| 1.8 Mô hình ứng dụng mạng | `mmt_ch1_t08__t4` | `[t4]` | **[P2]** | **GAP (0 câu):** Đã được kiểm tra trực tiếp qua `710244c0` ở `f1/p6`; chỉ cần gắn bổ sung neo `t4`. |

---

## Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)

Qua kiểm định toàn bộ **304 câu hỏi** của Chương 1, **không phát hiện câu nào sai đáp án đúng về mặt học thuật**, nhưng phát hiện **13 vấn đề chất lượng** về gắn nhầm `block_id`, lỗi `hint_text`, trùng lặp câu đại diện và phương án nhiễu kém chất lượng:

| `id8` | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |
| :--- | :---: | :--- | :--- | :--- |
| `811211ac` | ĐD (1.6) | **Lỗi `hint_text`** | Phần giải thích copy nguyên văn câu hỏi thay vì giải thích đáp án. | Sửa `hint_text`: *"Theo mô hình TCP/IP, 4 cấp địa chỉ gồm: địa chỉ vật lý (MAC 48-bit theo chặng), địa chỉ logic (IP định tuyến đầu–cuối), địa chỉ cổng (Port 16-bit định danh tiến trình) và địa chỉ đặc thù ứng dụng (URL, Email)."* |
| `d989dd35` | ĐD (1.8) | **Gắn nhầm `block_id`** | Hỏi về kiến trúc **SDN** nhưng lại gắn vào `mmt_ch1_t08__p1` (Client–Server). | Chuyển neo sang `mmt_ch1_t08__p3`, `mmt_ch1_t08__t1`. |
| `40fc5a02` | MR (1.8) | **Gắn nhầm `block_id`** | Hỏi về giao thức **OpenFlow** trong SDN nhưng gắn vào `mmt_ch1_t08__p1`. | Chuyển neo sang `mmt_ch1_t08__p3`. |
| `d9b7cef6` | ĐD (1.3) | **Gắn nhầm `block_id`** | Hỏi phân tầng `Repeater, Switch, Router` (tầng 1, 2, 3) nhưng gắn vào `mmt_ch1_t03__p1` (Card mạng NIC). | Chuyển neo cả cụm (`d9b7cef6`, `09b10f67`, `fcef8288`) sang `mmt_ch1_t03__p3`, `mmt_ch1_t03__f1`. |
| `ba78b4ab` | MR (1.2) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `617bd711` hỏi về phạm vi địa lý (PAN — `p1`), nhưng MR này lại hỏi về **Topology Star**. | Tách khỏi cụm `617bd711` và chuyển neo sang `mmt_ch1_t02__p3`, `mmt_ch1_t02__f1`. |
| `b13225f2` | MR (1.2) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `bc8f8f05` hỏi phân biệt LAN/MAN/WAN (`p1`), nhưng MR này hỏi về **Topology Hybrid**. | Tách khỏi cụm `bc8f8f05` và chuyển neo sang `mmt_ch1_t02__p3`. |
| `3d3c624b` | MR (1.7) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `434919f9` hỏi về **BER** (`p4`), nhưng MR này hỏi về **Thông lượng thực tế** (38 Mbps vs băng thông 100 Mbps). | Tách khỏi `434919f9` và chuyển neo sang `mmt_ch1_t07__p10` (giúp lấp GAP `p10`). |
| `6cde859c` | MR (1.7) | **Lệch chuyên đề** | Câu ĐD `434919f9` hỏi về **BER** (`p4`), nhưng MR này hỏi về **Jitter** trong gọi thoại. | Chuyển sang chuyên đề `1.4 Kỹ thuật chuyển mạch`, gắn neo `mmt_ch1_t04__p4`, `mmt_ch1_t04__t2`. |
| `e723818d` | ĐD (1.7) | **Sai chuyên đề** | Hỏi về **DSCP EF & hàng đợi ưu tiên (Priority Queuing)** (thuộc QoS của chuyên đề 1.4) nhưng đang đặt ở chuyên đề 1.7. | Chuyển sang chuyên đề `1.4 Kỹ thuật chuyển mạch` và gắn neo `mmt_ch1_t04__p4`. |
| `be3250f0` / `d426f500` | ĐD (1.1) | **Trùng lặp cao** | Cả hai câu ĐD đều hỏi IETF phát hành RFC; cả hai câu MR (`597a82e6`, `18c2f6a3`) đều hỏi IEEE 802.3/802.11. | Giữ cụm `be3250f0`, chuyển cụm `d426f500` sang hỏi về **ISO (OSI)** và **ICANN/IANA** để tránh lặp. |
| `25c33fcc` / `80ee78a1` | ĐD (1.7) | **Trùng lặp cao** | Hai câu ĐD hỏi cùng một ý *"Vì sao MTU giới hạn kích thước khung?"* với đáp án giống hệt nhau. | Giữ 1 câu ĐD, chuyển câu còn lại thành MR hoặc đổi sang bài toán tính hiệu suất khung $\eta_{frame}$. |
| `434919f9` / `ba1a3b1f` | ĐD (1.7) | **Trùng lặp cao** | Cả hai câu ĐD đều hỏi định nghĩa chỉ số **BER** với cùng ý đáp án. | Gộp 2 cụm thành 1 cụm duy nhất (giữ các MR tốt `237ebffb`, `ec5db83f`). |
| `2a71aef7` / `331b4841` | ĐD (1.2) | **Lỗi `hint_text` lệch nguồn** | Đoạn *"💡 Nguyên lý gốc"* trích nhầm kiến thức IPsec (Ch.4) cho câu VPN và trích Cáp xoắn đôi (Tầng Vật lý) cho câu Topo Bus. | Xóa đoạn trích lệch nguồn, chỉ giữ giải thích ngắn gọn bám sát `mmt_ch1_t02__p2` và `mmt_ch1_t02__p6`. |
| `c0ff0b95` / `710244c0` / `b4427369` | MR | **Phương án nhiễu quá lộ** | Nhiều phương án nhiễu phi thực tế (VD: *"đổi tên miền sang chữ viết hoa"*, *"trình duyệt không biết cộng trừ"*, *"tốc độ xung nhịp tự tăng gấp đôi"*). | Thay các phương án nhiễu bằng khái niệm mạng có thật nhưng sai ngữ cảnh (như NAT, SSL/TLS, VLAN, Proxy) để tăng độ phân hóa. |

---

## Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo

Dưới đây là đề xuất gán chính xác `block_id` cho toàn bộ **9 câu hỏi** đang ở trạng thái `[chưa gắn]` của Chương 1:

| `id8` | Chuyên đề | `block_id` đề xuất | Lý do ngắn gọn |
| :--- | :--- | :--- | :--- |
| `7639cda2` | 1.1 Giao thức và chuẩn hóa | `mmt_ch1_t01__p3`, `mmt_ch1_t01__f1` | Kiểm tra trực tiếp cặp chuẩn IEEE 802.3 (Ethernet) và IEEE 802.11 (Wi-Fi). |
| `2a71aef7` | 1.2 Phân loại mạng và topology | `mmt_ch1_t02__p2` | Kiểm tra vai trò đường hầm mã hóa của VPN trong mạng doanh nghiệp. |
| `331b4841` | 1.2 Phân loại mạng và topology | `mmt_ch1_t02__p6`, `mmt_ch1_t02__p3` | Kiểm tra trực tiếp kết nối đa điểm (Multipoint) trên cáp trục chung của topo Bus. |
| `7de58c43` | 1.2 Phân loại mạng và topology | `mmt_ch1_t02__f1`, `mmt_ch1_t02__t1` | Tính số liên kết Full Mesh $N=8$ theo công thức $\frac{N(N-1)}{2}=28$. |
| `53ffaef5` | 1.3 Thành phần và thiết bị mạng | `mmt_ch1_t03__f1`, `mmt_ch1_t03__p3` | So sánh phân tách miền xung đột và miền quảng bá giữa Switch L2 và Router. |
| `424cb1d2` | 1.5 Kiến trúc phân tầng, OSI & TCP/IP | `mmt_ch1_t05__p5` | Kiểm tra chức năng cốt lõi của Tầng Vật lý (truyền dòng bit thô bằng tín hiệu). |
| `4af29aa3` | 1.5 Kiến trúc phân tầng, OSI & TCP/IP | `mmt_ch1_t05__p5` | Kiểm tra nhóm đặc tính cơ học, điện/quang và đồng bộ bit của Tầng Vật lý. |
| `811211ac` | 1.6 Đóng gói, PDU và địa chỉ | `mmt_ch1_t06__p3` | Liệt kê đúng 4 cấp địa chỉ trong bộ giao thức TCP/IP (MAC, IP, Port, Specific). |
| `e723818d` | 1.7 → *(chuyển 1.4)* | `mmt_ch1_t04__p4` | Nội dung thuộc **QoS** (DSCP EF & Priority Queuing chống starvation) ở Chuyên đề 1.4. |

---

## Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)

Dưới đây là **16 câu hỏi trắc nghiệm mới** (lấp kín 100% các block GAP **P0** và toàn bộ các block **P1** trọng tâm), định dạng chuẩn sẵn sàng nạp trực tiếp vào cơ sở dữ liệu:

### Câu 1 — Lấp GAP `mmt_ch1_t01__p5` [P0]
- `target_block_id`: `mmt_ch1_t01__p5`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Phát biểu nào sau đây phân biệt chính xác nhất mối quan hệ giữa **Internet** và **World Wide Web (WWW)**?
- `options`:
  - A. Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet.
  - B. World Wide Web là hạ tầng cáp quang toàn cầu; Internet là giao thức trình duyệt để hiển thị trang web.
  - C. Internet và World Wide Web là hai tên gọi tương đương của cùng một dịch vụ truyền tải siêu văn bản HTTP.
  - D. World Wide Web bao trùm toàn bộ Internet, bao gồm cả các dịch vụ thư điện tử, DNS và truyền tệp FTP.
- `answer`: `Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet.`
- `hint_text`: Internet là hạ tầng kết nối toàn cầu giữa các mạng và hệ thống đầu cuối. World Wide Web (WWW) chỉ là một dịch vụ ứng dụng chạy trên nền Internet (qua HTTP/HTTPS), bên cạnh nhiều dịch vụ khác như Email, DNS hay FTP.

### Câu 2 — Lấp GAP `mmt_ch1_t01__t6` [P0]
- `target_block_id`: `mmt_ch1_t01__t6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo Giáo trình Mạng máy tính (`MMT.pdf`, Mục 2.1), một giao thức mạng được đặc trưng bởi ba thành phần cơ bản nào sau đây?
- `options`:
  - A. Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior).
  - B. Băng thông (Bandwidth), Độ trễ (Delay) và Thông lượng (Throughput).
  - C. Địa chỉ vật lý (MAC), Địa chỉ logic (IP) và Số hiệu cổng (Port).
  - D. Máy khách (Client), Máy chủ (Server) và Bộ định tuyến (Router).
- `answer`: `Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior).`
- `hint_text`: Cần đọc kỹ hệ quy chiếu đề bài: Giáo trình `MMT.pdf` (tr. 53) định nghĩa 3 thành phần giao thức là **Mục đích, Cú pháp và Hoạt động** (hướng kết nối hoặc không kết nối), khác với bộ thuật ngữ *Cú pháp, Ngữ nghĩa, Định thời* theo sách Forouzan gốc.

### Câu 3 — Lấp GAP `mmt_ch1_t01__f1` [P1]
- `target_block_id`: `mmt_ch1_t01__f1`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong quy trình chuẩn hóa tài liệu RFC của IETF, để một đặc tả chuyển từ **Proposed Standard** lên **Draft Standard**, điều kiện tối thiểu cần đáp ứng là gì?
- `options`:
  - A. Có ít nhất hai triển khai độc lập, tương thích với nhau và được kiểm thử tối thiểu 4 tháng.
  - B. Được ít nhất một hãng sản xuất phần cứng công bố và sử dụng thử nghiệm trong 30 ngày.
  - C. Được tổ chức ISO phê duyệt tích hợp trực tiếp vào mô hình tham chiếu 7 tầng OSI.
  - D. Được toàn bộ các nhà cung cấp dịch vụ Internet cấp 1 ký thỏa thuận chuyển tiếp bắt buộc.
- `answer`: `Có ít nhất hai triển khai độc lập, tương thích với nhau và được kiểm thử tối thiểu 4 tháng.`
- `hint_text`: Quy trình chuẩn hóa RFC gồm 3 mức: `Proposed Standard` $\rightarrow$ `Draft Standard` (yêu cầu $\ge 2$ triển khai độc lập, hoạt động ổn định tối thiểu 4 tháng) $\rightarrow$ `Internet Standard`.

### Câu 4 — Lấp GAP `mmt_ch1_t01__t5` [P1]
- `target_block_id`: `mmt_ch1_t01__t5`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong kiến trúc phân tầng mạng, nhận định nào sau đây mô tả ĐÚNG quan hệ giữa các tầng trên cùng một máy và giữa hai máy giao tiếp với nhau?
- `options`:
  - A. Tầng $N$ sử dụng dịch vụ của tầng $N-1$ qua giao diện; các thực thể tầng $N$ ở hai máy trao đổi logic theo giao thức tầng $N$.
  - B. Tầng $N$ sử dụng dịch vụ của tầng $N+1$ qua giao diện; các thực thể tầng $N$ ở hai máy truyền tín hiệu vật lý trực tiếp cho nhau.
  - C. Tầng $N$ chỉ cung cấp dịch vụ cho tầng $N-1$ bên dưới; giao thức tầng $N$ quy định cấu trúc phần cứng của mọi tầng khác.
  - D. Tầng $N$ hoạt động hoàn toàn độc lập, không cần dịch vụ của tầng $N-1$ và không cần thống nhất giao thức với máy nhận.
- `answer`: `Tầng $N$ sử dụng dịch vụ của tầng $N-1$ qua giao diện; các thực thể tầng $N$ ở hai máy trao đổi logic theo giao thức tầng $N$.`
- `hint_text`: Bẫy thi thường đảo ngược chiều dịch vụ: tầng trên ($N$) luôn **sử dụng dịch vụ** của tầng ngay dưới ($N-1$), còn hai thực thể cùng tầng $N$ ở hai đầu trao đổi logic đồng cấp (peer-to-peer).

### Câu 5 — Lấp GAP `mmt_ch1_t01__p7` [P1]
- `target_block_id`: `mmt_ch1_t01__p7`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Giao thức và chuẩn hóa`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo cơ cấu tổ chức chuẩn hóa Internet trong `MMT.pdf`, vai trò tương ứng của **IAB**, **IRTF** và **W3C** là gì?
- `options`:
  - A. IAB giám sát IETF và IRTF; IRTF phụ trách nghiên cứu dài hạn; W3C chuẩn hóa các công nghệ Web như HTML.
  - B. IAB chuẩn hóa cáp mạng LAN; IRTF cấp phát tên miền gốc; W3C ban hành toàn bộ bộ giao thức định tuyến IP.
  - C. IRTF giám sát IAB và IETF; IAB phụ trách nghiên cứu dài hạn; W3C quản lý dải địa chỉ IPv4 toàn cầu.
  - D. W3C giám sát IETF và IRTF; IAB chuẩn hóa mô hình OSI 7 tầng; IRTF điều hành hệ thống chứng chỉ số CA.
- `answer`: `IAB giám sát IETF và IRTF; IRTF phụ trách nghiên cứu dài hạn; W3C chuẩn hóa các công nghệ Web như HTML.`
- `hint_text`: Theo `MMT.pdf` (tr. 33, 79–81), **IAB** giám sát hai nhánh là **IETF** (kỹ thuật ngắn/trung hạn, ban hành RFC dưới IESG) và **IRTF** (nghiên cứu dài hạn dưới IRSG); **W3C** (do Tim Berners-Lee sáng lập) chuẩn hóa công nghệ Web.

### Câu 6 — Lấp GAP `mmt_ch1_t02__p6` [P0]
- `target_block_id`: `mmt_ch1_t02__p6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Theo phân loại đường truyền trong `MMT.pdf`, sự khác biệt cốt lõi giữa **kết nối điểm–điểm (Point-to-Point)** và **kết nối đa điểm (Multipoint)** là gì?
- `options`:
  - A. Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên.
  - B. Điểm–điểm chia sẻ chung một cáp trục cho nhiều thiết bị; đa điểm dành riêng toàn bộ dung lượng kênh cho đúng 2 thiết bị.
  - C. Điểm–điểm chỉ dùng cho sóng vô tuyến Wi-Fi; đa điểm chỉ dùng cho cáp quang nối trực tiếp hai bộ định tuyến.
  - D. Điểm–điểm không thể truyền dữ liệu hai chiều; đa điểm luôn yêu cầu một thiết bị chuyển mạch trung tâm duy nhất.
- `answer`: `Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên.`
- `hint_text`: Theo `MMT.pdf` tr. 14–15, kết nối điểm–điểm cấp toàn bộ dung lượng liên kết cho đúng 2 thiết bị (như Star/Mesh), còn đa điểm chia sẻ chung một liên kết cho $\ge 3$ thiết bị (như Bus).

### Câu 7 — Lấp GAP `mmt_ch1_t02__p6` [P0]
- `target_block_id`: `mmt_ch1_t02__p6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong mạng doanh nghiệp và mạng diện rộng, cặp khái niệm **Intranet / Extranet** và **WAN điểm–điểm / WAN chuyển mạch** được phân biệt đúng như thế nào?
- `options`:
  - A. Intranet chỉ dành cho nội bộ, Extranet mở rộng có kiểm soát cho đối tác; WAN điểm–điểm nối 2 mạng, WAN chuyển mạch nối nhiều hơn 2 mạng qua chuyển mạch.
  - B. Extranet chỉ dành cho nội bộ, Intranet mở rộng tự do cho công chúng; WAN điểm–điểm nối nhiều mạng, WAN chuyển mạch chỉ nối 2 máy cá nhân.
  - C. Intranet và Extranet đều là mạng công cộng không cần xác thực; WAN điểm–điểm và WAN chuyển mạch đều chỉ hoạt động trong một tòa nhà.
  - D. Intranet dùng để nối các chi nhánh qua vệ tinh, Extranet dùng trong phòng lab; WAN chuyển mạch không sử dụng bất kỳ bộ chuyển mạch nào.
- `answer`: `Intranet chỉ dành cho nội bộ, Extranet mở rộng có kiểm soát cho đối tác; WAN điểm–điểm nối 2 mạng, WAN chuyển mạch nối nhiều hơn 2 mạng qua chuyển mạch.`
- `hint_text`: Intranet giới hạn trong nội bộ tổ chức, còn Extranet cho phép đối tác/khách hàng bên ngoài truy cập có kiểm soát. WAN điểm–điểm nối trực tiếp 2 mạng, còn WAN chuyển mạch kết nối nhiều hơn 2 mạng qua hệ thống chuyển mạch xương sống.

### Câu 8 — Lấp GAP `mmt_ch1_t02__p7` [P0]
- `target_block_id`: `mmt_ch1_t02__p7`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Xét hai mạng LAN độc lập cùng có 6 máy trạm: mạng 1 dùng **topo Bus** (cáp trục chung) và mạng 2 dùng **topo Ring đơn** (không có cơ chế bypass). Nếu **đúng 1 máy trạm bị hỏng phần cứng** (cáp trục Bus vẫn nguyên vẹn), hệ quả ở hai mạng lần lượt là gì?
- `options`:
  - A. Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn liên lạc.
  - B. Mạng Bus: toàn bộ mạng bị sập ngay lập tức; Mạng Ring đơn: 5 máy còn lại vẫn hoạt động bình thường.
  - C. Cả hai mạng đều sập hoàn toàn vì mọi trạm đều phải chuyển tiếp tín hiệu cho nhau.
  - D. Cả hai mạng đều không bị ảnh hưởng vì các máy còn lại tự động tạo đường dự phòng kiểu Mesh.
- `answer`: `Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn liên lạc.`
- `hint_text`: Theo `MMT.pdf` (tr. 46), trong Bus chỉ đứt cáp trục mới sập mạng, hỏng 1 trạm không ảnh hưởng trạm khác. Ngược lại, trong Ring đơn mỗi nút chứa một **Repeater** chuyển tiếp tín hiệu, nên hỏng 1 trạm làm đứt vòng.

### Câu 9 — Lấp GAP `mmt_ch1_t02__p7` [P0]
- `target_block_id`: `mmt_ch1_t02__p7`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `calculation`
- `question`: Một mạng gồm $n = 8$ thiết bị cần kết nối. Số đường cáp/liên kết chính cần thiết cho 4 topology cơ bản **Full Mesh, Star, Bus (tính cáp trục + cáp nhánh) và Ring** lần lượt là bao nhiêu?
- `options`:
  - A. Full Mesh: $28$; Star: $8$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.
  - B. Full Mesh: $56$; Star: $8$; Bus: $8$ cáp trục $+ 1$ cáp nhánh; Ring: $7$ đoạn cáp.
  - C. Full Mesh: $28$; Star: $7$; Bus: $1$ cáp trục $+ 7$ cáp nhánh; Ring: $16$ đoạn cáp.
  - D. Full Mesh: $64$; Star: $16$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.
- `answer`: `Full Mesh: $28$; Star: $8$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.`
- `hint_text`: Theo bài tập cuối Chương 1 `MMT.pdf` (tr. 46): với $n=8$, Full Mesh cần $\frac{n(n-1)}{2} = \frac{8 \times 7}{2} = 28$ liên kết; Star cần $n=8$ dây; Bus cần $1$ cáp trục và $n=8$ cáp nhánh (drop line); Ring cần $n=8$ đoạn cáp tạo vòng kín.

### Câu 10 — Lấp GAP `mmt_ch1_t02__t3` [P1]
- `target_block_id`: `mmt_ch1_t02__t3`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Phân loại mạng và topology`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Điểm phân biệt bản chất giữa **topology Tree** và **topology Hybrid** trong thiết kế mạng doanh nghiệp là gì?
- `options`:
  - A. Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên.
  - B. Tree là sự kết hợp bắt buộc giữa Bus và Ring; Hybrid là cấu trúc hình sao mở rộng có đúng một nút gốc trung tâm.
  - C. Tree không có điểm lỗi đơn ở nút cấp cao; Hybrid luôn có chi phí triển khai và bảo trì thấp nhất trong mọi topology.
  - D. Tree chỉ áp dụng cho mạng không dây PAN; Hybrid chỉ áp dụng cho mạng đường trục kết nối giữa các quốc gia.
- `answer`: `Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên.`
- `hint_text`: Bẫy thi hay đánh đồng Tree với Hybrid. Tree là cấu trúc phân cấp thuần gốc–nhánh (mở rộng nhiều cấp của Star), còn Hybrid lai ghép $\ge 2$ topology khác loại (ví dụ Star ở phòng ban kết hợp Ring ở backbone).

### Câu 11 — Lấp GAP `mmt_ch1_t03__p6` [P1]
- `target_block_id`: `mmt_ch1_t03__p6`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Thành phần và thiết bị mạng`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Thiết bị **Access Point (AP)** trong mạng cục bộ hoạt động chủ yếu ở tầng nào của mô hình OSI và đảm nhiệm vai trò gì?
- `options`:
  - A. Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).
  - B. Tầng 1 (Vật lý); chỉ khuếch đại điện áp tín hiệu trên cáp đồng trục mà không đọc địa chỉ MAC của khung.
  - C. Tầng 3 (Mạng); chạy giao thức định tuyến BGP để kết nối trực tiếp giữa các nhà cung cấp dịch vụ Internet.
  - D. Tầng 7 (Ứng dụng); biên dịch giao thức giữa các mạng khác kiến trúc và lưu trữ cơ sở dữ liệu người dùng.
- `answer`: `Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).`
- `hint_text`: Access Point (AP) hoạt động chủ yếu ở **Tầng 2 (Liên kết dữ liệu)**, xử lý đơn vị Frame (MAC) để kết nối các thiết bị không dây IEEE 802.11 vào hệ thống mạng LAN có dây IEEE 802.3.

### Câu 12 — Lấp GAP `mmt_ch1_t04__t5` [P0]
- `target_block_id`: `mmt_ch1_t04__t5`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Kỹ thuật chuyển mạch`
- `difficulty`: `hard`
- `q_type`: `calculation`
- `question`: Truyền $N = 5$ gói tin cùng kích thước $L = 1\text{ Mb}$ qua $M = 4$ liên kết nối tiếp (3 router trung gian) có cùng tốc độ $R = 2\text{ Mb/s}$ theo cơ chế **pipelining** (bỏ qua trễ lan truyền, xử lý và hàng đợi). Tổng thời gian truyền xong cả 5 gói là bao nhiêu?
- `options`:
  - A. $4{,}0\text{ giây}$
  - B. $10{,}0\text{ giây}$
  - C. $4{,}5\text{ giây}$
  - D. $2{,}5\text{ giây}$
- `answer`: `$4{,}0\text{ giây}$`
- `hint_text`: Trễ truyền 1 gói trên 1 liên kết là $d_{trans} = L/R = 1/2 = 0{,}5\text{ s}$. Áp dụng công thức pipelining: $T = (N + M - 1)\frac{L}{R} = (5 + 4 - 1)\times 0{,}5 = 4{,}0\text{ giây}$. Lưu ý bẫy: không nhân $N \times M \times \frac{L}{R} = 10\text{ s}$ (đó là truyền không pipelining).

### Câu 13 — Lấp GAP `mmt_ch1_t05__p8` [P0]
- `target_block_id`: `mmt_ch1_t05__p8`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Kiến trúc phân tầng, OSI và TCP/IP`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo Giáo trình `MMT.pdf` (tr. 81), hai nguyên tắc cốt lõi khi thiết kế kiến trúc phân tầng giao thức là gì?
- `options`:
  - A. Mỗi tầng thực hiện hai nhiệm vụ đối lập theo hai chiều gửi/nhận, và hai đối tượng dưới cùng một tầng ở hai đầu phải giống hệt nhau.
  - B. Mỗi tầng chỉ thực hiện một nhiệm vụ theo chiều gửi, và hai đầu gửi/nhận có thể dùng số lượng tầng khác nhau tùy ý.
  - C. Tầng trên phải biết rõ chi tiết cài đặt phần cứng của tầng dưới, và mọi router trung gian phải chạy đủ cả 7 tầng OSI.
  - D. Các tầng kề nhau phải dùng chung một tiêu đề duy nhất, và dữ liệu chỉ được đóng gói lại tại máy chủ đích cuối cùng.
- `answer`: `Mỗi tầng thực hiện hai nhiệm vụ đối lập theo hai chiều gửi/nhận, và hai đối tượng dưới cùng một tầng ở hai đầu phải giống hệt nhau.`
- `hint_text`: Nguyên văn `MMT.pdf` tr. 81 nêu 2 nguyên tắc: (1) mỗi tầng đảm nhận hai nhiệm vụ đối lập theo chiều gửi/nhận (như đóng gói $\leftrightarrow$ mở gói, mã hóa $\leftrightarrow$ giải mã); (2) hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi–nhận phải giống hệt nhau.

### Câu 14 — Lấp GAP `mmt_ch1_t05__t4` [P1]
- `target_block_id`: `mmt_ch1_t05__t4`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Kiến trúc phân tầng, OSI và TCP/IP`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong mô hình OSI và TCP/IP, phát biểu nào sau đây là **CHÍNH XÁC** về số cổng (Port) và hai dịch vụ **NVT**, **FTAM**?
- `options`:
  - A. Số cổng xác định tiến trình đích bên trong máy sau khi gói đã tới đúng máy; NVT và FTAM là dịch vụ của tầng Ứng dụng OSI.
  - B. Số cổng xác định máy đích trên liên mạng thay cho địa chỉ IP; NVT và FTAM là giao thức của tầng Giao vận OSI.
  - C. Số cổng chỉ dùng để định tuyến qua các router trung gian; NVT và FTAM là dịch vụ nén dữ liệu của tầng Trình diễn OSI.
  - D. Số cổng xác định giao diện vật lý của card mạng NIC; NVT và FTAM là hai chuẩn đóng khung của tầng Liên kết dữ liệu.
- `answer`: `Số cổng xác định tiến trình đích bên trong máy sau khi gói đã tới đúng máy; NVT và FTAM là dịch vụ của tầng Ứng dụng OSI.`
- `hint_text`: Tránh hai bẫy phổ biến: (1) IP đưa gói tới đúng máy, còn **Port** mới xác định tiến trình đích bên trong máy; (2) **NVT** (Network Virtual Terminal) và **FTAM** (File Transfer, Access and Management) thuộc **Tầng Ứng dụng (tầng 7) OSI**.

### Câu 15 — Lấp GAP `mmt_ch1_t07__p9` [P0]
- `target_block_id`: `mmt_ch1_t07__p9`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Hiệu năng, độ trễ và thông lượng`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Theo Chương 1 Giáo trình `MMT.pdf`, ba tiêu chí cơ bản nhất thường dùng để đánh giá hoạt động của một hệ thống mạng máy tính là gì?
- `options`:
  - A. Hiệu năng (Performance), Độ tin cậy (Reliability) và Bảo mật (Security).
  - B. Băng thông (Bandwidth), Độ dài cáp (Distance) và Số lượng cổng (Port).
  - C. Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Định thời (Timing).
  - D. Phân tầng (Layering), Đóng gói (Encapsulation) và Định tuyến (Routing).
- `answer`: `Hiệu năng (Performance), Độ tin cậy (Reliability) và Bảo mật (Security).`
- `hint_text`: Câu 1 phần ôn tập Chương 1 `MMT.pdf` (tr. 46) xác định 3 tiêu chí đánh giá mạng: **Hiệu năng** (thời gian truyền, đáp ứng, thông lượng, độ trễ), **Độ tin cậy** (tần suất lỗi, thời gian phục hồi) và **Bảo mật**.

### Câu 16 — Lấp GAP `mmt_ch1_t07__p10` [P0]
- `target_block_id`: `mmt_ch1_t07__p10`
- `chapter`: `Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng`
- `topic`: `Hiệu năng, độ trễ và thông lượng`
- `difficulty`: `easy`
- `q_type`: `theory`
- `question`: Nhận định nào sau đây phân biệt ĐÚNG giữa **Băng thông (Bandwidth)** và **Thông lượng (Throughput)** của một đường truyền mạng?
- `options`:
  - A. Băng thông là dung lượng truyền tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\le$ băng thông.
  - B. Thông lượng là dung lượng truyền tối đa về lý thuyết (bps); Băng thông là tốc độ thực tế đo được và luôn lớn hơn thông lượng.
  - C. Băng thông và Thông lượng luôn bằng nhau trên mọi liên kết thực tế khi không có hiện tượng mất gói tin trên đường truyền.
  - D. Băng thông chỉ đo bằng đơn vị mili-giây (ms); Thông lượng chỉ đo số lượng kết nối đồng thời tối đa của máy chủ.
- `answer`: `Băng thông là dung lượng truyền tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\le$ băng thông.`
- `hint_text`: **Băng thông (Bandwidth)** là khả năng truyền tải cực đại trên lý thuyết của kênh, còn **Thông lượng (Throughput)** là lượng dữ liệu hữu ích thực sự truyền thành công qua mạng mỗi giây (luôn $\le$ băng thông do overhead, nhiễu, tắc nghẽn).

---

## Phần 5: Kết luận & Điểm Chất lượng Chương 1

| Tiêu chí đánh giá | Điểm (0–10) | Nhận xét trọng tâm |
| :--- | :---: | :--- |
| **1. Độ phủ lý thuyết** | **7.8 / 10** | Phủ 83/101 block (82,2%), nhưng còn **8 GAP P0** là các ý trọng tâm của `MMT.pdf` (3 thành phần giao thức tr. 53, 2 nguyên tắc phân tầng tr. 81, 3 tiêu chí đánh giá mạng, Internet vs WWW, Bandwidth vs Throughput, sự cố 4 topo, Point-to-Point/Multipoint). |
| **2. Độ chính xác đáp án** | **9.6 / 10** | 304/304 câu đúng đáp án học thuật; trừ điểm nhẹ do 1 lỗi `hint_text` copy nguyên câu hỏi (`811211ac`), 2 `hint_text` trích nhầm nguồn (`2a71aef7`, `331b4841`) và 7 câu gắn nhầm `block_id`/chuyên đề. |
| **3. Chất lượng câu nhiễu & câu mở rộng** | **7.5 / 10** | Các câu tính toán (Full Mesh, độ trễ, pipelining, hiệu suất khung) rất tốt; tuy nhiên còn 3 cặp câu ĐD trùng lặp cao và một số câu MR mức `easy` có phương án nhiễu quá lộ liễu/phi thực tế. |

### 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương 1:
1. **Nạp ngay 16 câu hỏi mới ở Phần 4** để lấp kín toàn bộ 8 block GAP **P0** và 6 block GAP **P1** (đưa độ phủ Chương 1 từ 82,2% lên ~98%).
2. **Chạy bản vá gán lại `block_id` & sửa `hint_text`** cho 9 câu chưa gắn neo (Phần 3) và 10 câu gắn nhầm block/lỗi giải thích (Phần 2), đặc biệt sửa `811211ac` và chuyển `d989dd35`/`40fc5a02` về `mmt_ch1_t08__p3`, `d9b7cef6` về `mmt_ch1_t03__p3`, `e723818d` sang `mmt_ch1_t04__p4`.
3. **Tinh gọn 3 cặp câu ĐD trùng lặp** (`be3250f0`/`d426f500`, `25c33fcc`/`80ee78a1`, `434919f9`/`ba1a3b1f`) và nâng chất lượng phương án nhiễu ở nhóm câu mở rộng mức `easy`.