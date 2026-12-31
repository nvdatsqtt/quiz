# TỔNG HỢP LÝ THUYẾT MÔN MẠNG MÁY TÍNH (BẢN XUẤT KIỂM ĐỊNH)

- **Ngày xuất:** 2026-12-30
- **Nguồn dữ liệu:** `src/data/mmt-curriculum/` (Không có cấu hình Turso DB cục bộ (chỉ xuất từ source code).)
- **Cấu trúc đề cương:** 5 Chương · 37 Chuyên đề
- **Thống kê chi tiết:** 268 nguyên lý cốt lõi · 176 bẫy thi · 74 câu hỏi kiểm tra nhanh · 29 sơ đồ minh họa SVG

## Bảng ánh xạ Chương thi ↔ Giáo trình `MMT.pdf`

| Tệp Markdown | Chương trên Web | Ánh xạ sách `MMT.pdf` | Số chuyên đề |
| :--- | :--- | :--- | :---: |
| `01_chuong_1_tong_quan_va_phan_tang.md` | Chương 1: Tổng quan & Phân tầng | Chương 1 + Chương 2 sách `MMT.pdf` | 8 |
| `02_chuong_2_tang_ung_dung.md` | Chương 2: Tầng Ứng dụng | Chương 7 sách `MMT.pdf` (Tầng Ứng dụng) | 7 |
| `03_chuong_3_tang_giao_van.md` | Chương 3: Tầng Giao vận (TCP & UDP) | Chương 6 sách `MMT.pdf` (Tầng Giao vận) | 6 |
| `04_chuong_4_tang_mang_ip_dinh_tuyen_ipsec.md` | Chương 4: Tầng Mạng, IP, Định tuyến & IPsec | Chương 5 sách `MMT.pdf` (Tầng Mạng, gồm mục 5.7 IPsec) | 7 |
| `05_chuong_5_tang_lien_ket_du_lieu_va_lan.md` | Chương 5: Tầng Liên kết Dữ liệu & LAN | Chương 4 sách `MMT.pdf` (Tầng Liên kết dữ liệu) | 9 |

## Mục lục chi tiết 5 Chương · 37 Chuyên đề

### Chương 1: Tổng quan & Phân tầng (`01_chuong_1_tong_quan_va_phan_tang.md`)
- 1.1. Giao thức và chuẩn hóa
- 1.2. Phân loại mạng và topology
- 1.3. Thành phần và thiết bị mạng
- 1.4. Kỹ thuật chuyển mạch
- 1.5. Kiến trúc phân tầng, OSI và TCP/IP
- 1.6. Đóng gói, PDU và địa chỉ
- 1.7. Hiệu năng, độ trễ và thông lượng
- 1.8. Mô hình ứng dụng mạng

### Chương 2: Tầng Ứng dụng (`02_chuong_2_tang_ung_dung.md`)
- 2.1. Kiến trúc ứng dụng
- 2.2. Web và HTTP
- 2.3. DNS
- 2.4. Thư điện tử
- 2.5. FTP
- 2.6. DHCP
- 2.7. TELNET và SSH

### Chương 3: Tầng Giao vận (TCP & UDP) (`03_chuong_3_tang_giao_van.md`)
- 3.1. Tổng quan tầng giao vận, cổng và socket
- 3.2. UDP: cấu trúc, checksum và ứng dụng
- 3.3. TCP: segment, số thứ tự và cờ điều khiển
- 3.4. TCP: thiết lập và đóng kết nối
- 3.5. TCP: truyền tin cậy và ước lượng RTT
- 3.6. TCP: kiểm soát luồng

### Chương 4: Tầng Mạng, IP, Định tuyến & IPsec (`04_chuong_4_tang_mang_ip_dinh_tuyen_ipsec.md`)
- 4.1. Tổng quan tầng mạng & chuyển tiếp
- 4.2. Địa chỉ IPv4 & phân lớp
- 4.3. CIDR, chia mạng con & VLSM
- 4.4. Header IPv4 & phân mảnh
- 4.5. IPv6 & chuyển đổi IPv4/IPv6
- 4.6. Định tuyến & chuyển tiếp
- 4.7. Bảo mật tầng mạng (IPsec)

### Chương 5: Tầng Liên kết Dữ liệu & LAN (`05_chuong_5_tang_lien_ket_du_lieu_va_lan.md`)
- 5.1. Tổng quan tầng liên kết
- 5.2. Đóng khung và nhồi bit/byte
- 5.3. Phát hiện và sửa lỗi
- 5.4. CRC và checksum
- 5.5. Điều khiển luồng và ARQ
- 5.6. Đa truy cập kênh truyền
- 5.7. Ethernet và địa chỉ MAC
- 5.8. Switch và chuyển mạch LAN
- 5.9. WLAN và VLAN

> **Lưu ý:** Toàn bộ công thức toán học được giữ nguyên chuẩn KaTeX (`$...$` / `$$...$$`). File `ALL_THEORY_MERGED.md` gộp sẵn toàn bộ nội dung để thuận tiện nạp vào Agent giới hạn số tệp tải lên.



---


# Chương 1: Tổng quan & Phân tầng

- **Tên chương trong hệ thống:** Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 1 + Chương 2 sách `MMT.pdf`
- **Số chuyên đề:** 8
- **Kế thừa:** Chương nền móng đầu tiên — tạo khung tư duy phân loại mạng, topo, QoS, SDN, dịch vụ đám mây, mô hình OSI/TCP-IP và độ trễ.

## Tóm tắt chương

Nắm chắc các chuẩn RFC, PAN/LAN/MAN/WAN, hệ phân tán, VPN, Centralized/P2P, SDN, IaaS/PaaS/SaaS/NaaS, so sánh ưu nhược điểm 5 topology (Bus, Ring, Star, Mesh, Hybrid), chuyển mạch kênh vs gói, QoS, mô hình OSI/TCP-IP, PDU và hiệu suất truyền tin.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Chủ đề | Công thức / Quy tắc trọng tâm | Lưu ý thi |
| --- | --- | --- |
| Độ trễ truyền dẫn & lan truyền | $d_{trans} = L/R$; $d_{prop} = d/s$ | Đổi $L$ sang bit ($1\text{ B} = 8\text{ bit}$), $R$ sang bps |
| Pipeline $N$ gói qua $M$ liên kết đồng nhất | $T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$ | Store-and-forward, bỏ qua $d_{proc}, d_{queue}$ |
| Số liên kết Full Mesh ($N$ nút) | $E = N(N - 1)/2$ | Liên kết song công giữa mọi cặp nút |
| 4 chỉ số đánh giá QoS | Bandwidth, Delay, Jitter, Packet Loss | VoIP/hội nghị nhạy cảm với Delay và Jitter |
| 4 mô hình dịch vụ đám mây / mạng | `IaaS` (hạ tầng), `PaaS` (nền tảng), `SaaS` (phần mềm), `NaaS` (mạng ảo/VPN) | Phân biệt rõ tầng trách nhiệm quản trị |

---

## Chuyên đề 1.1: Giao thức và chuẩn hóa

- **Kế thừa:** Khái niệm nền tảng mở đầu toàn môn Mạng máy tính.

### Bối cảnh tổng quan

Khi hàng tỉ thiết bị từ nhiều hãng sản xuất khác nhau cùng kết nối vào Internet, chúng không thể hiểu nhau nếu mỗi bên tự đặt một cách nói chuyện riêng. **Giao thức và chuẩn hóa** chính là bộ luật chung (do các tổ chức quốc tế ban hành) giúp mọi máy tính trao đổi dữ liệu thống nhất. Học xong bài này, bạn sẽ nắm 3 yếu tố bắt buộc của giao thức và phân biệt đúng vai trò của IETF, IEEE, ISO, ICANN/IANA.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Giao thức mạng (Protocol) là tập hợp quy tắc chi phối truyền thông dữ liệu giữa các thực thể mạng, gồm 3 yếu tố bắt buộc: Cú pháp (Syntax — khuôn dạng/thứ tự bit), Ngữ nghĩa (Semantics — ý nghĩa từng trường) và Thời điểm/Định thời (Timing — khi nào gửi, tốc độ bao nhiêu).
2. Ngăn xếp giao thức (Protocol Stack) là danh sách các giao thức theo từng tầng mà một hệ thống sử dụng cùng nhau.
3. Các tổ chức chuẩn hóa trọng tâm: IETF xây dựng chuẩn Internet và phát hành loạt tài liệu RFC; IEEE chuẩn hóa LAN/WLAN (họ 802.3 Ethernet, 802.11 Wi-Fi); ISO phát triển mô hình tham chiếu OSI; ITU-T chuẩn hóa viễn thông.
4. Internet toàn cầu là 'mạng của các mạng' phân cấp gồm các nhà cung cấp dịch vụ (ISP Tier-1, Tier-2, Tier-3) kết nối ngang hàng (peering) và chuyển tiếp (transit), không có một tổ chức duy nhất sở hữu toàn bộ.
5. **Internet** là hạ tầng “mạng của các mạng” kết nối các hệ thống đầu cuối và mạng thành phần; **World Wide Web (WWW)** chỉ là một dịch vụ ứng dụng chạy trên Internet, chủ yếu qua trình duyệt, máy chủ Web và giao thức `HTTP/HTTPS`. Ngoài Web, Internet còn hỗ trợ các ứng dụng khác như thư điện tử, DNS và truyền tệp.
6. Giao thức không chỉ quy định khuôn dạng thông điệp mà còn quy định **hành động phải thực hiện khi gửi, nhận hoặc xảy ra một sự kiện liên quan**, chẳng hạn cách phản hồi, truyền lại hay chuyển trạng thái. Trong kiến trúc phân tầng, giao thức ở tầng trên **sử dụng dịch vụ do tầng dưới cung cấp** thông qua giao diện dịch vụ, thay vì phải biết chi tiết cách tầng dưới triển khai dịch vụ đó.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Tổ chức | Sản phẩm chuẩn hóa nổi bật |
| --- | --- |
| **IETF** | Chuẩn Internet, bộ giao thức TCP/IP, hệ thống tài liệu `RFC` |
| **IEEE** | `802.3` (Ethernet), `802.11` (Wi-Fi), `802.1Q` (VLAN) |
| **ISO** | Mô hình tham chiếu 7 tầng `OSI` |
| **ICANN / IANA** | Điều phối không gian tên miền gốc DNS, phân bổ dải IP và số cổng chuẩn |

| Khái niệm | Bản chất |
| --- | --- |
| **Internet** | Hạ tầng mạng của các mạng |
| **World Wide Web** | Dịch vụ ứng dụng chạy trên Internet |
| **Quan hệ giữa các tầng** | Tầng $N$ sử dụng dịch vụ của tầng $N-1$ |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm lẫn IETF (viết RFC, giao thức Internet) với IEEE (chuẩn phần cứng LAN/WLAN) hoặc ISO (mô hình OSI).
- Quên yếu tố thứ ba của giao thức là Định thời (Timing) — giao thức không chỉ quy định cấu trúc gói tin mà còn quy định tốc độ và trình tự trao đổi.
- Đồng nhất Internet với World Wide Web hoặc cho rằng HTTP là hạ tầng tạo nên toàn bộ Internet; thực tế Web và HTTP thuộc phạm vi dịch vụ ứng dụng chạy trên Internet.
- Cho rằng giao thức chỉ quy định cấu trúc gói tin, bỏ qua các hành động và phản ứng mà thực thể phải thực hiện khi gửi hoặc nhận thông điệp.
- Nhầm quan hệ dịch vụ giữa các tầng: tầng trên sử dụng dịch vụ của tầng dưới, còn các thực thể giao thức cùng tầng trao đổi logic với nhau theo quy tắc của giao thức đó.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo Mục 1 ở trên, ba yếu tố cốt lõi cấu thành một giao thức mạng là gì?

- A. Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Định thời (Timing) **(Đáp án đúng)**
- B. Tốc độ, Băng thông và Độ trễ lan truyền
- C. Địa chỉ MAC, Địa chỉ IP và Số cổng Port
- D. Máy khách, Máy chủ và Bộ định tuyến
- *Giải thích:* Mục 1 nêu rõ 3 yếu tố bắt buộc của giao thức: Cú pháp (khuôn dạng), Ngữ nghĩa (ý nghĩa từng trường) và Định thời (khi nào gửi, tốc độ bao nhiêu).

**Câu 2:** Tổ chức nào ban hành loạt tài liệu chuẩn Internet `RFC` và tổ chức nào chuẩn hóa `802.3 / 802.11`?

- A. ISO ban hành RFC; ITU-T chuẩn hóa 802.3/802.11
- B. IETF ban hành RFC; IEEE chuẩn hóa 802.3/802.11 **(Đáp án đúng)**
- C. IEEE ban hành RFC; IETF chuẩn hóa 802.3/802.11
- D. ICANN ban hành RFC; ISO chuẩn hóa 802.3/802.11
- *Giải thích:* Theo bảng Mục 2: IETF phát hành RFC (chuẩn Internet TCP/IP), còn IEEE chuẩn hóa LAN/WLAN (802.3 Ethernet, 802.11 Wi-Fi).

---

## Chuyên đề 1.2: Phân loại mạng và topology

- **Sơ đồ minh họa trực quan (SVG trên web):** `topology_comparison`
- **Kế thừa:** Khái niệm mạng máy tính cơ bản.

### Bối cảnh tổng quan

Không phải mọi hệ thống mạng đều được thiết kế giống nhau: kết nối tai nghe cách 2 mét khác hoàn toàn với mạng trục liên tỉnh hay mạng văn phòng 50 máy. Chuyên đề này giúp bạn phân loại mạng theo **phạm vi địa lý** và lựa chọn **hình thái kết nối (topology)** cân bằng giữa chi phí dây dẫn và độ dự phòng. Nắm chắc bài học sẽ giúp bạn tính nhanh số liên kết Full Mesh và nhận diện điểm lỗi đơn của từng sơ đồ.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Phân loại theo phạm vi địa lý: PAN (Personal Area Network — mạng cá nhân vài mét như Bluetooth/đồng hồ thông minh), LAN (cục bộ tòa nhà/cơ quan), MAN (đô thị thành phố), WAN (diện rộng liên tỉnh/quốc gia).
2. Hệ thống phân tán (Distributed System) là tập hợp nhiều máy tính độc lập phối hợp qua mạng nhưng hiển thị trước người dùng như một hệ thống thống nhất, giúp chia sẻ tài nguyên và tăng độ chịu lỗi. Mạng doanh nghiệp (Enterprise Network) kết nối nội bộ các phòng ban/chi nhánh (Intranet/Extranet) và thường dùng VPN (Virtual Private Network) để tạo đường hầm riêng an toàn qua hạ tầng Internet công cộng.
3. 5 topology vật lý cốt lõi: Bus (1 cáp trục chung, rẻ nhưng đứt cáp trục là sập toàn mạng), Ring (vòng khép kín, truyền tuần tự qua từng nút), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị và cô lập lỗi từng nhánh nhưng thiết bị trung tâm là điểm lỗi đơn), Mesh (nối đa đường — độ dự phòng cao nhất, chi phí cáp rất lớn), và Hybrid (cấu trúc lai ghép hai hay nhiều topo cơ bản, rất linh hoạt cho doanh nghiệp nhiều phòng ban nhưng chi phí và quản trị phức tạp).
4. Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau.
5. **Topology Tree (cây):** Cấu trúc phân cấp **gốc–nhánh**, trong đó nút gốc (thường là switch/hub cấp cao hoặc backbone) nối tới các nút cấp dưới, rồi các nút này tiếp tục phân nhánh tới máy đầu cuối; có thể xem là dạng mở rộng phân cấp của Star. Ưu điểm là **dễ mở rộng theo từng nhánh/phòng ban** và **khoanh vùng lỗi tốt**: hỏng một nhánh chỉ ảnh hưởng cây con dưới nhánh đó. Nhược điểm là **nút gốc và các nút cấp cao là điểm lỗi đơn** đối với toàn bộ cây con phụ thuộc, đồng thời lưu lượng giữa các nhánh phải đi qua nút cấp cao nên dễ tạo tắc nghẽn tại đó.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Số liên kết song công trong Full Mesh có $N$ nút:** $E = \frac{N(N - 1)}{2}$ (mỗi nút cần $N - 1$ cổng I/O).

| Topology | Ưu điểm nổi bật | Nhược điểm / Điểm yếu | Chi phí & Độ tin cậy |
| --- | --- | --- | --- |
| **Bus** | Ít cáp, dễ lắp đặt mạng nhỏ | Đứt cáp trục sập toàn mạng, khó dò lỗi | Thấp / Thấp |
| **Ring** | Không va chạm kiểu Bus, truyền đều | Hỏng 1 nút/cáp có thể gián đoạn cả vòng | Thấp–TB / Trung bình |
| **Star** | Dễ thêm/bớt máy, hỏng 1 dây không ảnh hưởng nút khác | Hỏng thiết bị trung tâm sập toàn mạng | Trung bình / Khá cao |
| **Mesh** | Nhiều đường dự phòng, bảo mật & chịu lỗi tốt nhất | Rất tốn cáp và cổng giao tiếp | Rất cao / Cao nhất |
| **Hybrid** | Linh hoạt kết hợp ưu điểm nhiều topo theo từng phòng ban | Thiết kế, bảo trì và chi phí phức tạp | Cao / Cao |

| Topology | Ưu điểm nổi bật | Nhược điểm / Điểm yếu | Chi phí & Độ tin cậy |
| --- | --- | --- | --- |
| **Tree** | Phân cấp rõ ràng, dễ mở rộng và khoanh vùng lỗi theo nhánh | Hỏng nút gốc/nút cấp cao làm mất kết nối cây con phía dưới | Trung bình–Cao / Khá cao |

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên chia 2 trong công thức Full Mesh (nhầm $N(N-1)$ với $N(N-1)/2$ khi đề nêu liên kết song công).
- Nhầm lẫn điểm yếu của Bus (đứt cáp trục chung), Star (hỏng thiết bị trung tâm switch/hub) và Hybrid (khó thiết kế/quản trị do ghép nhiều topo khác nhau).
- Nhầm Tree với Hybrid: Tree là cấu trúc phân cấp gốc–nhánh, còn Hybrid là ghép hai hay nhiều topology cơ bản khác nhau.
- Cho rằng hỏng bất kỳ nút nào trong Tree cũng sập toàn mạng: hỏng nút nhánh chỉ cô lập cây con dưới nó, chỉ hỏng nút gốc mới ảnh hưởng toàn bộ mạng.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo công thức Mục 2: Một mạng Full Mesh gồm $N = 5$ nút nối song công cần bao nhiêu liên kết?

- A. $5$ liên kết
- B. $10$ liên kết **(Đáp án đúng)**
- C. $20$ liên kết
- D. $25$ liên kết
- *Giải thích:* Áp dụng công thức $E = N(N-1)/2 = 5 \times 4 / 2 = 10$ liên kết (nhớ chia 2 cho liên kết song công).

**Câu 2:** Trong topology Star, sự cố nào khiến toàn bộ các máy trạm mất kết nối với nhau?

- A. Một dây cáp nối từ một PC bị đứt
- B. Thiết bị trung tâm (Switch/Hub) bị hỏng hoàn toàn **(Đáp án đúng)**
- C. Một máy trạm tắt nguồn
- D. Thay đổi địa chỉ IP của một máy
- *Giải thích:* Mục 1 nêu rõ: trong Star mọi máy đều đi qua Switch/Hub trung tâm nên thiết bị trung tâm là điểm lỗi đơn.

---

## Chuyên đề 1.3: Thành phần và thiết bị mạng

- **Sơ đồ minh họa trực quan (SVG trên web):** `device_domains`
- **Kế thừa:** Phân loại mạng và mô hình phân tầng cơ bản.

### Bối cảnh tổng quan

Khi mở rộng một mạng LAN vượt quá vài máy tính, chúng ta cần biết nên cắm thêm Hub, Switch hay Router để mạng không bị nghẽn và tách biệt đúng các miền lưu lượng. Bài học đặt mỗi thiết bị vào đúng **tầng OSI tương ứng** để thấy rõ đơn vị dữ liệu mà nó đọc và xử lý. Nhờ đó, bạn sẽ tránh nhầm lẫn giữa khả năng tách miền xung đột và tách miền quảng bá trong các câu hỏi tình huống.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Card mạng NIC (Network Interface Card) là phần cứng giúp máy tính kết nối vật lý vào mạng, hoạt động chủ yếu ở tầng Vật lý và Liên kết dữ liệu (mang địa chỉ MAC 48-bit).
2. Phân biệt DTE (Data Terminal Equipment — thiết bị đầu cuối sinh/nhận dữ liệu như PC, Router) và DCE (Data Circuit-terminating Equipment — thiết bị giao tiếp/điều chế đường truyền như Modem, CSU/DSU).
3. Phân tầng thiết bị mạng: Repeater/Hub (Tầng 1 Vật lý — khuếch đại và phát lại tín hiệu ra mọi cổng, không đọc MAC), Bridge/Switch tầng 2 (Tầng 2 Liên kết — đọc địa chỉ MAC, chuyển khung đúng cổng), Router (Tầng 3 Mạng — đọc địa chỉ IP, định tuyến giữa các mạng khác nhau).
4. Hệ điều hành mạng (NOS) quản lý tài nguyên chia sẻ, phân quyền người dùng, dịch vụ mạng — không làm nhiệm vụ chế tạo phần cứng hay thay thế trình biên dịch ứng dụng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Thiết bị | Tầng OSI chính | Đơn vị xử lý | Phạm vi tác dụng |
| --- | --- | --- | --- |
| Repeater / Hub | Tầng 1 (Vật lý) | Bit / Tín hiệu | 1 miền xung đột chung, phát tràn mọi cổng |
| Bridge / Switch L2 | Tầng 2 (Liên kết) | Frame (MAC) | Tách miền xung đột theo cổng, cùng miền broadcast |
| Router | Tầng 3 (Mạng) | Packet (IP) | Tách cả miền xung đột lẫn miền broadcast |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm Hub với Switch: Hub tầng 1 phát tín hiệu ra tất cả cổng còn lại gây xung đột; Switch tầng 2 học bảng MAC để chuyển riêng tới cổng đích.
- Nhầm Router cần xử lý tới tầng Ứng dụng: Router IP thông thường chỉ xử lý tới Tầng 3 (Mạng), không chạy Tầng 4 (Giao vận) hay Tầng 7 (Ứng dụng) cho lưu lượng quá cảnh.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Dựa vào bảng Mục 2, thiết bị nào tách được CẢ miền xung đột lẫn miền quảng bá (Broadcast Domain)?

- A. Repeater
- B. Hub
- C. Switch tầng 2 (không VLAN)
- D. Router **(Đáp án đúng)**
- *Giải thích:* Router hoạt động ở Tầng 3 (Mạng), xử lý gói IP nên chặn broadcast tầng 2 và tách cả hai miền.

**Câu 2:** Thiết bị đầu cuối sinh/nhận dữ liệu (PC, Router) gọi là gì để phân biệt với Modem (DCE)?

- A. DTE **(Đáp án đúng)**
- B. NIC
- C. NOS
- D. PDU
- *Giải thích:* Mục 1 nêu rõ: DTE là thiết bị đầu cuối sinh/nhận dữ liệu, còn DCE là thiết bị giao tiếp/điều chế đường truyền.

---

## Chuyên đề 1.4: Kỹ thuật chuyển mạch

- **Sơ đồ minh họa trực quan (SVG trên web):** `switching_comparison`
- **Kế thừa:** Thành phần thiết bị mạng và đường truyền chia sẻ.

### Bối cảnh tổng quan

Hàng triệu người dùng Internet không thể mỗi người sở hữu một sợi cáp riêng tới máy chủ dịch vụ. **Kỹ thuật chuyển mạch** quyết định dữ liệu chiếm trọn kênh (Circuit) hay chia thành gói nhỏ đi xen kẽ (Packet), đồng thời **QoS (Quản lý chất lượng dịch vụ)** bảo đảm ứng dụng thời gian thực chạy mượt. Học xong bài này, bạn sẽ giải thích được vì sao Internet chọn chuyển mạch gói và nắm chắc 4 thông số QoS.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Chuyển mạch kênh (Circuit Switching): Thiết lập kênh vật lý dành riêng trước khi truyền (3 pha: Thiết lập → Truyền → Giải phóng). Đảm bảo băng thông và độ trễ ổn định nhưng lãng phí nghiêm trọng với lưu lượng máy tính có tính đột biến (bursty).
2. Chuyển mạch gói (Packet Switching): Chia dữ liệu thành các gói nhỏ, chia sẻ băng thông linh hoạt theo nhu cầu (ghép kênh thống kê). Internet chọn chuyển mạch gói (kiểu Datagram không kết nối) thay vì chuyển mạch kênh vì tận dụng đường truyền cao hơn nhiều cho lưu lượng bursty, phục vụ được nhiều người dùng đồng thời và tự động định tuyến vòng qua liên kết hỏng.
3. Phân biệt 2 kiểu chuyển mạch gói: Datagram (mỗi gói định tuyến độc lập như mạng IP, có thể đến sai thứ tự/gây jitter) và Mạch ảo Virtual Circuit (thiết lập đường logic gắn nhãn VCI trước, mọi gói đi theo đúng một tuyến cố định). Cơ chế nỗ lực tối đa (best-effort) của IP nghĩa là mạng cố gắng chuyển gói nhưng không cam kết băng thông, thứ tự hay chống mất gói.
4. Quản lý chất lượng dịch vụ (QoS — Quality of Service): Tập cơ chế đo lường và đảm bảo hiệu năng cho từng loại lưu lượng (đặc biệt VoIP, hội nghị truyền hình). 4 tham số QoS cốt lõi gồm: Băng thông (Bandwidth/Throughput), Độ trễ (Delay), Biến thiên độ trễ (Jitter) và Tỉ lệ mất gói (Packet Loss). Các kỹ thuật đảm bảo QoS gồm lập lịch hàng đợi ưu tiên (Priority Queuing), định hình lưu lượng (Traffic Shaping) và phân lớp ưu tiên (DiffServ).
5. **Ghép kênh thống kê và xác suất nghẽn:** Nếu mỗi người dùng hoạt động độc lập với xác suất $p$, số người cùng hoạt động $X$ tuân theo phân phối nhị thức. Khi đường truyền chỉ phục vụ tối đa 10 người hoạt động đồng thời, xác suất nghẽn là $P(X>10)=\sum_{n=11}^{N}\binom{N}{n}p^n(1-p)^{N-n}$. Với $p=0{,}1$ và $N=35$, $P(X>10)=\sum_{n=11}^{35}\binom{35}{n}(0{,}1)^n(0{,}9)^{35-n}\approx0{,}0004<0{,}001$; vì vậy chuyển mạch gói có thể hỗ trợ 35 người dùng với xác suất nghẽn rất nhỏ, trong khi chuyển mạch kênh chỉ dành riêng tài nguyên cho tối đa 10 người.
6. **Mạng riêng ảo (VPN — Virtual Private Network):** VPN tạo một **đường hầm logic được mã hóa** qua Internet công cộng, cho phép người dùng hoặc chi nhánh truy cập an toàn vào mạng nội bộ doanh nghiệp như đang kết nối trực tiếp tại chỗ. VPN thường kết hợp đóng gói, mã hóa và xác thực để bảo vệ tính bí mật, toàn vẹn và danh tính của các bên tham gia.
7. **Chuyển mạch thông báo (Message Switching):** Toàn bộ thông báo được gửi tới nút trung gian, được **lưu trữ đầy đủ tại đó** rồi mới chuyển tiếp sang chặng kế tiếp khi đường truyền sẵn sàng, theo cơ chế lưu trữ và chuyển tiếp (*store-and-forward*). Khác với chuyển mạch gói, thông báo không bị chia thành các gói nhỏ trước khi truyền, nên độ trễ tại mỗi nút thường lớn hơn.
8. **Trễ truyền và pipelining:** Với gói có độ dài $L$ bit và liên kết có tốc độ $R$ bit/s, trễ truyền một gói qua một liên kết là $d_{trans}=L/R$. Nếu $N$ gói cùng độ dài đi qua $H$ liên kết có cùng tốc độ $R$, bỏ qua trễ lan truyền, xử lý và hàng đợi, gói đầu tiên cần $HL/R$ để tới đích và mỗi gói tiếp theo đến sau thêm $L/R$ nhờ pipelining; tổng thời gian là $T=(N+H-1)L/R$.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Tiêu chí | Chuyển mạch kênh | Gói Datagram (IP) | Gói Mạch ảo (VC) |
| --- | --- | --- | --- |
| Pha thiết lập tuyến | Bắt buộc trước khi gửi | Không cần | Bắt buộc (gán nhãn VCI) |
| Dành riêng băng thông | Có (cố định) | Không (chia sẻ động) | Tùy chọn (thường chia sẻ) |
| Thứ tự gói đến đích | Luôn đúng thứ tự | Có thể sai thứ tự | Giữ đúng thứ tự |

**4 chỉ số QoS cốt lõi:** `Bandwidth` · `Delay` (trễ) · `Jitter` (biến thiên trễ) · `Packet Loss` (tỉ lệ mất gói).

**Công thức bổ sung:** $P(X>10)=\sum_{n=11}^{N}\binom{N}{n}p^n(1-p)^{N-n}$ · $d_{trans}=L/R$ · $T_{pipelining}=(N+H-1)L/R$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm mạng IP dùng chuyển mạch mạch ảo (IP dùng Datagram không kết nối).
- Nhầm Jitter là độ trễ trung bình — Jitter là **độ biến thiên (dao động) của độ trễ** giữa các gói liên tiếp, ảnh hưởng nặng nhất tới âm thanh/video thời gian thực.
- VPN không phải là đường truyền vật lý riêng; đây là đường hầm logic, thường được mã hóa, chạy trên hạ tầng mạng công cộng.
- Chuyển mạch thông báo lưu và chuyển tiếp **toàn bộ thông báo** tại nút trung gian, còn chuyển mạch gói chia dữ liệu thành các gói nhỏ để pipelining.
- Thời gian truyền $N$ gói qua $H$ liên kết là $(N+H-1)L/R$, không phải $NHL/R$, vì các gói được truyền chồng lấp theo cơ chế pipelining.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Lý do cốt lõi nào khiến mạng Internet chọn chuyển mạch gói thay vì chuyển mạch kênh?

- A. Chuyển mạch gói luôn đảm bảo độ trễ cố định bằng 0 cho mọi gói tin
- B. Chuyển mạch gói chia sẻ băng thông linh hoạt cho lưu lượng đột biến (bursty) và chịu lỗi tốt hơn **(Đáp án đúng)**
- C. Chuyển mạch kênh không truyền được tín hiệu số
- D. Chuyển mạch gói không cần địa chỉ đích trong tiêu đề
- *Giải thích:* Nhờ ghép kênh thống kê, chuyển mạch gói tận dụng đường truyền tốt hơn nhiều với lưu lượng bursty của máy tính và dễ định tuyến tránh liên kết đứt.

**Câu 2:** Trong QoS (Quản lý chất lượng dịch vụ), thông số đo sự dao động/không đều về thời gian đến giữa các gói tin liên tiếp gọi là gì?

- A. Bandwidth
- B. Jitter **(Đáp án đúng)**
- C. Throughput
- D. MTU
- *Giải thích:* Bốn chỉ số QoS gồm Bandwidth, Delay, Jitter (biến thiên độ trễ) và Packet Loss; VoIP và họp trực tuyến rất nhạy cảm với Jitter.

---

## Chuyên đề 1.5: Kiến trúc phân tầng, OSI và TCP/IP

- **Sơ đồ minh họa trực quan (SVG trên web):** `osi_tcpip_mapping`
- **Kế thừa:** Giao thức mạng và nguyên lý chia để trị (modularization).

### Bối cảnh tổng quan

Xây dựng toàn bộ hệ thống truyền tin từ tín hiệu điện đến ứng dụng Web trong một khối duy nhất sẽ cực kỳ rối và khó nâng cấp. **Kiến trúc phân tầng** chia nhỏ bài toán thành các tầng độc lập để có thể thay đổi Wi-Fi sang Ethernet mà không phải viết lại trình duyệt. Bài học này là 'bản đồ xương sống' của cả môn, giúp bạn ánh xạ chuẩn xác giữa mô hình OSI 7 tầng và TCP/IP 4–5 tầng.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Kiến trúc phân tầng chia bài toán truyền thông phức tạp thành các tầng độc lập: mỗi tầng cung cấp dịch vụ cho tầng trên qua giao diện (interface) và che giấu chi tiết cài đặt bên trong (tính trừu tượng hóa).
2. Nguyên tắc giao tiếp đồng cấp (Peer-to-Peer): Tầng $k$ ở máy gửi trao đổi logic trực tiếp với đúng tầng $k$ ở máy nhận bằng giao thức tầng $k$ (tiêu đề do tầng Giao vận máy A gắn sẽ do tầng Giao vận máy B đọc và xử lý).
3. Thứ tự 7 tầng OSI từ thấp (1) lên cao (7): 1. Vật lý (Physical) → 2. Liên kết dữ liệu (Data Link) → 3. Mạng (Network) → 4. Giao vận (Transport) → 5. Phiên (Session — kiểm soát đối thoại, điểm đồng bộ) → 6. Trình diễn (Presentation — mã hóa, nén, định dạng) → 7. Ứng dụng (Application).
4. Ánh xạ sang TCP/IP: Mô hình TCP/IP 4 tầng gốc (Truy nhập mạng, Internet/Mạng, Giao vận, Ứng dụng) gộp 3 tầng trên của OSI (5, 6, 7) vào 1 tầng Ứng dụng. Mô hình TCP/IP 5 tầng tách tầng Truy nhập mạng thành Vật lý + Liên kết dữ liệu. Về lịch sử, bộ giao thức TCP/IP ra đời và triển khai thực tế trước mô hình tham chiếu OSI.
5. **Chức năng cốt lõi theo tầng:** Vật lý truyền bit qua tín hiệu và môi trường vật lý; Liên kết dữ liệu đóng khung `frame`, dùng địa chỉ MAC để truyền qua một chặng và có thể kiểm soát truy cập môi trường, phát hiện lỗi; **Mạng** đóng gói `packet`, dùng địa chỉ logic IP để định tuyến và chuyển tiếp qua nhiều mạng tới máy đích; Giao vận truyền dữ liệu tiến trình-tiến trình, với TCP tin cậy, có thứ tự, kiểm soát luồng/tắc nghẽn hoặc UDP nhẹ, không bảo đảm; Phiên quản lý đối thoại và đồng bộ; Trình diễn xử lý cú pháp dữ liệu, mã hóa, nén; Ứng dụng cung cấp dịch vụ trực tiếp cho chương trình người dùng.
6. **Phân biệt địa chỉ IP và số cổng:** địa chỉ IP ở tầng Mạng xác định máy/giao diện đích để gói tin đi qua các mạng; số cổng ở tầng Giao vận xác định tiến trình hoặc socket đích trong máy đó, giúp phân kênh dữ liệu tới đúng ứng dụng. Vì vậy, IP đưa dữ liệu tới đúng máy, còn cổng đưa dữ liệu tới đúng tiến trình.
7. **Dịch vụ tầng Ứng dụng của OSI:** thiết bị đầu cuối ảo `NVT` (Network Virtual Terminal) tạo mô hình terminal chung để che khác biệt giữa các loại thiết bị đầu cuối; `FTAM` (File Transfer, Access and Management) hỗ trợ truyền, truy cập và quản lý tệp; dịch vụ thư mục lưu trữ và tra cứu tên, địa chỉ cùng các thuộc tính của đối tượng trong mạng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| OSI (7 tầng) | TCP/IP (5 tầng) | TCP/IP (4 tầng gốc) | Giao thức điển hình |
| --- | --- | --- | --- |
| 7. Ứng dụng / 6. Trình diễn / 5. Phiên | 5. Ứng dụng | 4. Ứng dụng | HTTP, DNS, SMTP, FTP, DHCP, SSH |
| 4. Giao vận | 4. Giao vận | 3. Giao vận | TCP, UDP, SCTP |
| 3. Mạng | 3. Mạng | 2. Internet | IPv4, IPv6, ICMP, ARP, OSPF |
| 2. Liên kết dữ liệu | 2. Liên kết dữ liệu | 1. Truy nhập mạng | Ethernet, Wi-Fi, PPP, HDLC |
| 1. Vật lý | 1. Vật lý | Cáp đồng/quang, tín hiệu bit |  |

**Phạm vi địa chỉ:** MAC = nút kế tiếp trong một chặng; IP = máy/giao diện đích qua nhiều mạng; Port = tiến trình đích trong máy.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm chức năng Tầng 5 (Phiên: đồng bộ hóa, kiểm soát đối thoại) với Tầng 6 (Trình diễn: mã hóa, nén, chuyển mã ký tự).
- Quên rằng 2 tầng Giao vận và Ứng dụng chỉ chạy trên hệ thống đầu cuối (End-hosts), không chạy trên Router lõi thông thường.
- Nhầm địa chỉ MAC với địa chỉ IP: MAC phục vụ truyền trong một chặng/liên kết cục bộ, còn IP phục vụ định tuyến qua nhiều mạng tới máy đích.
- Nhầm số cổng với địa chỉ máy: cổng không xác định máy đích mà xác định tiến trình đích sau khi gói tin đã tới máy; `NVT` và `FTAM` thuộc dịch vụ tầng Ứng dụng OSI, không phải tầng Giao vận.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Trong mô hình OSI 7 tầng, tầng nào phụ trách mã hóa, nén và chuyển đổi định dạng dữ liệu?

- A. Tầng 4 (Giao vận)
- B. Tầng 5 (Phiên)
- C. Tầng 6 (Trình diễn) **(Đáp án đúng)**
- D. Tầng 7 (Ứng dụng)
- *Giải thích:* Tầng 6 (Presentation — Trình diễn) lo mã hóa, nén, định dạng; Tầng 5 (Session — Phiên) lo kiểm soát đối thoại và điểm đồng bộ.

**Câu 2:** Tiêu đề do Tầng Giao vận máy A thêm vào sẽ được tầng nào tại máy B đọc và xử lý?

- A. Tầng Mạng máy B
- B. Tầng Giao vận máy B (giao tiếp đồng cấp) **(Đáp án đúng)**
- C. Tầng Ứng dụng máy B
- D. Router trung gian gần máy B nhất
- *Giải thích:* Theo nguyên tắc giao tiếp đồng cấp (Peer-to-Peer) ở Mục 1, tầng $k$ máy gửi trao đổi logic trực tiếp với đúng tầng $k$ máy nhận.

---

## Chuyên đề 1.6: Đóng gói, PDU và địa chỉ

- **Sơ đồ minh họa trực quan (SVG trên web):** `encapsulation_addressing`
- **Kế thừa:** Kiến trúc phân tầng OSI và TCP/IP.

### Bối cảnh tổng quan

Khi bạn gửi một yêu cầu Web, dữ liệu không bay đi 'trần trụi' mà giống như một bức thư được lồng qua nhiều phong bì: ứng dụng, cổng giao vận, địa chỉ IP và khung MAC. Chuyên đề này giúp bạn theo dõi chính xác **đơn vị dữ liệu (PDU)** đổi tên thế nào qua từng tầng và **địa chỉ nào thay đổi, địa chỉ nào giữ nguyên** khi đi qua Router. Đây là chìa khóa để đọc hiểu mọi dấu vết gói tin ở các chương sau.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Đóng gói (Encapsulation): Khi đi từ tầng trên xuống tầng dưới tại máy gửi, mỗi tầng thêm tiêu đề (Header) — riêng tầng Liên kết thêm cả phần đuôi (Trailer/FCS). Khi giải đóng gói (Decapsulation) đi từ dưới lên ở máy nhận, mỗi tầng đọc và gỡ bỏ đúng tiêu đề của tầng mình.
2. Tên gọi PDU chuẩn theo từng tầng: Ứng dụng = Message (Thông điệp) → Giao vận TCP = Segment (Phân đoạn) / UDP = Datagram → Mạng = Packet/Datagram (Gói tin) → Liên kết dữ liệu = Frame (Khung) → Vật lý = Bit.
3. 4 cấp địa chỉ trong bộ giao thức TCP/IP (Giáo trình MTA/Forouzan): (1) Địa chỉ vật lý (MAC 48-bit — thay đổi theo từng chặng qua Router), (2) Địa chỉ logic (IP 32-bit/128-bit — giữ nguyên đầu–cuối trừ khi qua NAT), (3) Địa chỉ cổng (Port 16-bit — xác định tiến trình), (4) Địa chỉ đặc thù ứng dụng (Specific — như URL, địa chỉ Email).
4. Đầu cuối tiến trình (Socket endpoint) được định danh bởi cặp `(Địa chỉ IP, Số cổng Port)`. Một Router nối 3 mạng LAN riêng biệt cần tối thiểu 3 giao diện mạng, mỗi giao diện có 1 cặp IP/MAC riêng.
5. **PDU, SDU và PCI:** Tại tầng $N$, **SDU** (Service Data Unit) là dữ liệu nhận từ tầng trên để tầng $N$ chuyển đi, thường chính là PDU của tầng $N+1$; **PCI** (Protocol Control Information) là thông tin điều khiển của giao thức tầng $N$, chủ yếu nằm trong header và trailer nếu có. **PDU** (Protocol Data Unit) là đơn vị dữ liệu hoàn chỉnh của tầng $N$ sau khi đóng gói: $PDU_N = PCI_N + SDU_N$. Vì vậy, SDU là phần dữ liệu được mang, PCI là phần điều khiển do tầng hiện tại thêm vào, còn PDU là toàn bộ đơn vị được trao cho tầng dưới.
6. **Phạm vi xử lý tại router IP:** Router IP thông thường chỉ xử lý tới **tầng Mạng**: nó gỡ bỏ khung tầng Liên kết dữ liệu ở cổng vào, đọc địa chỉ IP đích trong tiêu đề IP để tra bảng định tuyến và chọn cổng ra, sau đó đóng gói gói tin vào một khung tầng Liên kết mới. Router không giải đóng gói tới tầng Giao vận hay Ứng dụng để đọc số cổng, segment/datagram hay message, trừ khi có chức năng đặc biệt như NAT, tường lửa hoặc kiểm tra gói sâu.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Thứ tự đóng gói HTTP qua Ethernet (từ ngoài vào trong khung truyền):**

`[Ethernet Header | IP Header | TCP Header | HTTP Message | Ethernet FCS]`

**Quy tắc biến đổi khi đi qua Router:** Địa chỉ **MAC** đổi ở mỗi chặng (hop-by-hop); địa chỉ **IP nguồn/đích** giữ nguyên đầu–cuối (end-to-end).

**Quan hệ đóng gói theo tầng:** $SDU_N = PDU_{N+1}$ và $PDU_N = PCI_N + SDU_N = PCI_N + PDU_{N+1}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm chiều đóng gói (từ trên xuống: HTTP → TCP → IP → Ethernet Frame) với chiều giải đóng gói (từ dưới lên).
- Nhầm lắp ráp dữ liệu phân mảnh/phân đoạn diễn ra tại mỗi router trung gian — thực tế việc lắp ráp lại diễn ra chủ yếu tại **máy đích**.
- Nhầm SDU với PDU: SDU chỉ là phần dữ liệu được tầng hiện tại mang đi, còn PDU gồm cả SDU và PCI của tầng đó.
- Cho rằng router phải gỡ tới tầng Giao vận hoặc Ứng dụng để định tuyến; router IP thông thường chỉ cần xử lý khung tầng Liên kết và tiêu đề IP ở tầng Mạng.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tên PDU chuẩn tại Tầng Giao vận (TCP), Tầng Mạng và Tầng Liên kết dữ liệu lần lượt là gì?

- A. Frame → Packet → Segment
- B. Segment → Packet → Frame **(Đáp án đúng)**
- C. Message → Frame → Bit
- D. Packet → Segment → Frame
- *Giải thích:* Theo Mục 1: Ứng dụng (Message) → Giao vận TCP (Segment) → Mạng (Packet) → Liên kết dữ liệu (Frame) → Vật lý (Bit).

**Câu 2:** Khi một gói tin đi qua 3 Router trên Internet (không dùng NAT), địa chỉ nào thay đổi ở mỗi chặng?

- A. Địa chỉ IP nguồn và IP đích thay đổi liên tục
- B. Số cổng đích thay đổi sau mỗi Router
- C. Địa chỉ MAC thay đổi theo từng chặng; địa chỉ IP giữ nguyên đầu–cuối **(Đáp án đúng)**
- D. Cả MAC và IP đều giữ nguyên từ nguồn tới đích
- *Giải thích:* Theo quy tắc Mục 2: MAC dùng cho truyền chặng kề (hop-by-hop) nên đổi qua mỗi Router, còn IP giữ nguyên đầu–cuối (end-to-end).

---

## Chuyên đề 1.7: Hiệu năng, độ trễ và thông lượng

- **Sơ đồ minh họa trực quan (SVG trên web):** `nodal_delay_pipeline`
- **Kế thừa:** Kỹ thuật chuyển mạch gói và kích thước đơn vị dữ liệu.

### Bối cảnh tổng quan

Vì sao đường truyền quảng cáo 100 Mbps nhưng xem video vẫn bị giật hoặc chơi game có ping cao? Câu trả lời nằm ở sự phân biệt giữa **tốc độ đẩy bit ra dây ($d_{trans}$)**, **thời gian sóng/ánh sáng lan truyền ($d_{prop}$)** và **nút cổ chai băng thông**. Nắm vững bài học này, bạn sẽ giải nhanh mọi bài toán tính độ trễ 1 gói, pipeline $N$ gói qua $M$ chặng và thông lượng đầu–cuối.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Tổng độ trễ tại một nút mạng (Nodal Delay) gồm 4 thành phần: $d_{nodal} = d_{proc} + d_{queue} + d_{trans} + d_{prop}$. Khi lưu lượng đến vượt dung lượng liên kết ra, độ trễ hàng đợi ($d_{queue}$) tăng vọt và tràn bộ đệm gây mất gói (packet loss).
2. Phân biệt rạch ròi $d_{trans} = L/R$ (phụ thuộc kích thước gói $L$ và tốc độ liên kết $R$) với $d_{prop} = d/s$ (phụ thuộc khoảng cách vật lý $d$ và tốc độ lan truyền tín hiệu $s$, hoàn toàn không phụ thuộc kích thước gói!).
3. Thông lượng đầu–cuối (End-to-End Throughput) qua nhiều liên kết nối tiếp bị giới hạn bởi liên kết có tốc độ nhỏ nhất (nút cổ chai — Bottleneck Link): $R_{eff} = \min(R_1, R_2, \dots, R_M)$.
4. MTU (Maximum Transmission Unit) giới hạn kích thước tối đa của khung/gói để tránh một gói quá lớn chiếm dụng đường truyền quá lâu, giảm thiệt hại khi phải truyền lại do lỗi bit (BER — Bit Error Rate đo tỉ lệ bit lỗi) và phù hợp bộ đệm nút mạng.
5. **Thông lượng khả dụng** không chỉ bằng $\min(R_1,R_2,\dots,R_M)$ khi các liên kết phải dùng chung với lưu lượng nền: luồng xét chỉ nhận phần dung lượng còn lại hoặc phần chia sẻ trên liên kết cổ chai, nên $R_{eff}\approx\min_i R_{i,\text{khả dụng}}\le \min_i R_i$. Ví dụ $N$ luồng chia đều một liên kết cổ chai $R_c$ thì mỗi luồng đạt xấp xỉ $R_c/N$.
6. **RTT (Round-Trip Time)** là thời gian từ khi nguồn gửi dữ liệu đến khi nhận được phản hồi tương ứng quay về nguồn; RTT gồm độ trễ truyền, lan truyền, xử lý và xếp hàng trên cả chiều đi lẫn chiều về, nên chỉ xấp xỉ $2d_{prop}$ khi các thành phần còn lại không đáng kể.
7. **Tích băng thông–độ trễ một chiều** $\text{BDP}=R\times d_{prop}$ cho lượng bit tối đa đang lan truyền trên liên kết để lấp đầy đường truyền; nếu lượng dữ liệu đang bay nhỏ hơn BDP, liên kết chưa được khai thác hết dung lượng.
8. **Cường độ lưu lượng** $La/R$, với $L$ là kích thước gói (bit), $a$ là tốc độ gói đến trung bình (gói/s) và $R$ là tốc độ liên kết (bps). Với gói đến ngẫu nhiên, khi $La/R\to1^{-}$, độ trễ xếp hàng trung bình tăng phi tuyến và tiến tới vô cực trong mô hình bộ đệm vô hạn; khi $La/R>1$, hàng đợi tăng không giới hạn và thực tế sẽ tràn, gây mất gói.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Bài toán | Công thức giải nhanh |
| --- | --- |
| Đổi đơn vị chuẩn mạng | $1\text{ Byte} = 8\text{ bit}$; $1\text{ Mbps} = 10^6\text{ bps}$; $1\text{ ms} = 10^{-3}\text{ s}$ |
| Tỉ số trễ | $d_{trans} = L/R$, $d_{prop} = d/s$, tỉ số $d_{prop}/d_{trans}$ |
| Truyền 1 tệp qua nút cổ chai (pipeline lý tưởng) | $T \approx \frac{\text{Kích thước tệp (bit)}}{\min(R_1, R_2, \dots)}$ |
| 1 gói qua $M$ chặng đồng nhất | $T_1 = M(d_{trans} + d_{prop})$ |
| $N$ gói pipeline qua $M$ chặng đồng nhất | $T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$ |

| Bài toán | Công thức giải nhanh |
| --- | --- |
| Thông lượng khi dùng chung | $R_{eff}\approx\min_i R_{i,\text{khả dụng}}$; chia đều $N$ luồng trên cổ chai: $R_{eff}\approx R_c/N$ |
| BDP một chiều | $\text{BDP}=R\,d_{prop}$ (bit) |
| Cường độ lưu lượng | $\rho=\dfrac{La}{R}$; $\rho\to1^{-}$ thì $d_{queue}$ trung bình tăng phi tuyến |

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên nhân 8 khi đề cho kích thước gói/tệp bằng Byte hoặc MB trong khi băng thông cho bằng bps/Mbps.
- Nhầm công thức Pipeline $N$ gói qua $M$ chặng thành $N \times M(d_{trans} + d_{prop})$ (đó là gửi tuần tự không pipeline, phải là $M(d_{trans}+d_{prop}) + (N-1)d_{trans}$).
- Không lấy ngay $\min(R_i)$ làm thông lượng thực tế nếu đề cho lưu lượng nền hoặc nhiều luồng dùng chung liên kết cổ chai.
- Phân biệt BDP một chiều $R d_{prop}$ với lượng dữ liệu theo RTT $R\times RTT$; hai giá trị có thể chênh khoảng hai lần khi RTT xấp xỉ $2d_{prop}$.
- Trong $La/R$, $a$ phải là số gói đến mỗi giây và $L$ phải đổi sang bit; $La/R$ gần 1 không có nghĩa độ trễ hàng đợi chỉ tăng tuyến tính.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo Mục 2: Gói $L = 1000\text{ Byte}$ truyền trên liên kết $R = 10\text{ Mbps}$ có độ trễ truyền dẫn $d_{trans}$ bằng bao nhiêu?

- A. $0{,}1\text{ ms}$
- B. $0{,}8\text{ ms}$ **(Đáp án đúng)**
- C. $8\text{ ms}$
- D. $10\text{ ms}$
- *Giải thích:* Đổi $L = 1000 \times 8 = 8000\text{ bit}$, $R = 10^7\text{ bps} \Rightarrow d_{trans} = 8000 / 10^7 = 0{,}0008\text{ s} = 0{,}8\text{ ms}$.

**Câu 2:** Một luồng dữ liệu đi nối tiếp qua 3 liên kết có băng thông lần lượt $10\text{ Mbps}$, $2\text{ Mbps}$ và $100\text{ Mbps}$. Thông lượng đầu–cuối tối đa bị giới hạn ở mức nào?

- A. $100\text{ Mbps}$
- B. $37{,}3\text{ Mbps}$
- C. $10\text{ Mbps}$
- D. $2\text{ Mbps}$ **(Đáp án đúng)**
- *Giải thích:* Thông lượng đầu–cuối bị chặn bởi nút cổ chai: $R_{eff} = \min(10, 2, 100) = 2\text{ Mbps}$.

---

## Chuyên đề 1.8: Mô hình ứng dụng mạng

- **Sơ đồ minh họa trực quan (SVG trên web):** `client_server_vs_p2p`
- **Kế thừa:** Khái niệm tiến trình mạng và kiến trúc đầu cuối.

### Bối cảnh tổng quan

Hệ thống mạng hiện đại không chỉ dừng ở việc chọn mô hình **Tập trung (Centralized / Client–Server)** hay **Ngang hàng (Peer-to-Peer / P2P)**, mà còn tách biệt điều khiển qua phần mềm (**SDN**) và cung cấp hạ tầng theo dịch vụ đám mây (**IaaS, PaaS, SaaS, NaaS**). Chuyên đề này giúp bạn phân biệt chính xác từng kiến trúc và tầng trách nhiệm dịch vụ.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Mô hình Tập trung (Centralized / Client–Server): Máy chủ (Server) luôn hoạt động với địa chỉ IP cố định, quản trị tập trung và bảo mật tốt cho tổ chức lớn; Máy khách (Client) chủ động khởi tạo yêu cầu (Thin Client phụ thuộc xử lý vào server, Thick Client tự xử lý nhiều cục bộ).
2. Mô hình Ngang hàng (Peer-to-Peer / P2P): Các nút vừa đóng vai trò khách vừa đóng vai trò chủ, tự mở rộng năng lực khi số người dùng tăng, không cần máy chủ trung tâm chạy liên tục. Unstructured P2P tìm kiếm bằng flooding tốn băng thông; Structured P2P dùng bảng băm phân tán (DHT) định tuyến nhanh hơn.
3. Kiến trúc SDN (Software-Defined Networking): Tách biệt Mặt phẳng điều khiển (Control Plane — logic định tuyến/quản trị tập trung trên SDN Controller có thể lập trình) khỏi Mặt phẳng dữ liệu (Data Plane — các switch/router chỉ thực hiện chuyển tiếp gói tin nhanh theo bảng luật Flow Table do Controller nạp xuống).
4. 4 mô hình dịch vụ đám mây và mạng: IaaS (Infrastructure as a Service — thuê máy ảo, lưu trữ, mạng cơ bản; người dùng tự quản lý OS và ứng dụng), PaaS (Platform as a Service — thuê nền tảng/môi trường phát triển & chạy ứng dụng), SaaS (Software as a Service — sử dụng phần mềm hoàn chỉnh qua trình duyệt như email/văn phòng), và NaaS (Network as a Service — thuê hạ tầng và chức năng mạng ảo như VPN, định tuyến, tường lửa, băng thông theo nhu cầu).
5. **Mô hình Hybrid P2P (lai ngang hàng):** Máy chủ trung tâm chỉ đóng vai trò thư mục hoặc `tracker` để đăng ký, quản lý thông tin và hỗ trợ tra cứu các peer đang giữ tài nguyên; dữ liệu thực tế được truyền trực tiếp giữa các peer với nhau. Mô hình này tìm kiếm nhanh và dễ quản lý hơn P2P thuần túy, đồng thời máy chủ không trở thành nút cổ chai khi truyền dữ liệu, nhưng vẫn có thể là điểm lỗi đơn lẻ ở khâu tra cứu.
6. **Lập trình phía máy khách và phía máy chủ:** Lập trình phía máy khách (`client-side`) chạy trên trình duyệt, chủ yếu xử lý giao diện, tương tác và kiểm tra dữ liệu sơ bộ bằng HTML, CSS, JavaScript; mã nguồn có thể bị người dùng xem nên không đáng tin cậy cho bảo mật. Lập trình phía máy chủ (`server-side`) chạy trên máy chủ, xử lý nghiệp vụ, xác thực, phân quyền và truy cập cơ sở dữ liệu; kết quả kiểm tra tại máy chủ mới có tính quyết định. Ứng dụng Web hiện đại thường kết hợp cả hai phía thông qua yêu cầu HTTP hoặc API.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Mô hình dịch vụ | Nhà cung cấp quản lý | Người dùng quản lý | Ví dụ điển hình |
| --- | --- | --- | --- |
| **IaaS** | Phần cứng vật lý, ảo hóa | Hệ điều hành, runtime, ứng dụng, dữ liệu | AWS EC2, máy chủ ảo VPS |
| **PaaS** | Hạ tầng + OS + runtime | Mã nguồn ứng dụng và dữ liệu | Google App Engine, Vercel |
| **SaaS** | Toàn bộ từ hạ tầng tới ứng dụng | Chỉ cấu hình & dữ liệu người dùng | Google Workspace, Gmail |
| **NaaS** | Hạ tầng truyền dẫn & mạng ảo hóa | Chính sách kết nối / lưu lượng thuê | VPN theo yêu cầu, SD-WAN |

| Tiêu chí | Client-side | Server-side |
| --- | --- | --- |
| Nơi thực thi | Trình duyệt của người dùng | Máy chủ |
| Nhiệm vụ chính | Giao diện và tương tác | Nghiệp vụ, xác thực, dữ liệu |
| Mức độ tin cậy | Thấp, mã nguồn bị lộ | Cao hơn, mã nguồn được ẩn |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm SDN gộp chung cả điều khiển và chuyển tiếp trên từng router — cốt lõi của SDN là **tách Control Plane tập trung lên Controller** khỏi Data Plane chuyển tiếp gói.
- Nhầm IaaS (thuê máy ảo/lưu trữ) với PaaS (thuê nền tảng triển khai app) hoặc NaaS (thuê kết nối/chức năng mạng ảo hóa như VPN, băng thông theo yêu cầu).
- Nhầm Hybrid P2P với Client–Server thuần túy: trong Hybrid P2P, máy chủ trung tâm chỉ hỗ trợ đăng ký/tra cứu, còn dữ liệu truyền trực tiếp giữa các peer.
- Kiểm tra dữ liệu ở phía máy khách chỉ giúp cải thiện trải nghiệm, không thay thế xác thực và kiểm tra nghiệp vụ ở phía máy chủ.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Nguyên lý cốt lõi nhất của kiến trúc mạng điều khiển bằng phần mềm SDN (Software-Defined Networking) là gì?

- A. Tách mặt phẳng điều khiển (Control Plane) tập trung lên Controller khỏi mặt phẳng dữ liệu (Data Plane) **(Đáp án đúng)**
- B. Loại bỏ hoàn toàn mọi thiết bị chuyển mạch khỏi mạng
- C. Bắt buộc mọi nút mạng chạy theo mô hình P2P không cấu trúc
- D. Thay thế toàn bộ giao thức IP bằng địa chỉ MAC
- *Giải thích:* SDN tách Control Plane tập trung (có thể lập trình) lên SDN Controller và để thiết bị mạng thực hiện Data Plane chuyển tiếp gói nhanh.

**Câu 2:** Một doanh nghiệp thuê dịch vụ kết nối VPN site-to-site và băng thông mạng ảo hóa linh hoạt theo nhu cầu thay vì tự mua đường trục riêng. Đó là mô hình nào?

- A. SaaS
- B. PaaS
- C. NaaS (Network as a Service) **(Đáp án đúng)**
- D. IaaS
- *Giải thích:* NaaS cung cấp trực tiếp hạ tầng và dịch vụ mạng (kết nối ảo, VPN, SD-WAN, băng thông theo yêu cầu) dưới dạng dịch vụ.

---

# Chương 2: Tầng Ứng dụng

- **Tên chương trong hệ thống:** Chủ đề 5: Tầng Ứng dụng & Lập trình Socket
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 7 sách `MMT.pdf` (Tầng Ứng dụng)
- **Số chuyên đề:** 7
- **Kế thừa:** Kế thừa Chương 1 về mô hình Client–Server/P2P, PDU Message và kiến trúc phân tầng.

## Tóm tắt chương

Nắm chắc cổng mặc định & giao vận nền (TCP/UDP) cùng nguyên lý hoạt động cốt lõi của HTTP/HTTPS (Cookie, GET/POST/HEAD), DNS (bản ghi A, AAAA, MX, CNAME, NS, PTR), Email (SMTP/POP3/IMAP4), FTP, DHCPv4 (4 bước DORA), TELNET/SSH và toàn trình từ trình duyệt đến Web server.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Giao thức | Cổng mặc định | Giao vận | Đặc điểm cốt lõi |
| --- | --- | --- | --- |
| HTTP / HTTPS | `80` / `443` | TCP | Stateless; dùng `Cookie` (4 thành phần) giữ phiên; `GET/POST/HEAD` |
| DNS | `53` | UDP (chính), TCP | Root → TLD → Authoritative; bản ghi `A, AAAA, CNAME, MX, NS, PTR` |
| DHCPv4 | `67` (Srv) / `68` (Cli) | UDP | 4 bước `DORA`: Discover → Offer → Request → ACK |
| SMTP / POP3 / IMAP4 | `25` / `110` / `143` | TCP | SMTP đẩy thư (Push); POP3/IMAP4 kéo thư (Pull) |
| FTP / TELNET / SSH | `21, 20` / `23` / `22` | TCP | FTP 2 kênh ngoài băng; SSH mã hóa thay Telnet bản rõ |

---

## Chuyên đề 2.1: Kiến trúc ứng dụng

- **Sơ đồ minh họa trực quan (SVG trên web):** `client_server_vs_p2p`
- **Kế thừa:** Chặng 1 & 4: Mô hình Client–Server/P2P và Số cổng TCP/UDP.

### Bối cảnh tổng quan

Mọi lý thuyết ở các tầng dưới cuối cùng đều phục vụ cho các ứng dụng người dùng hằng ngày như lướt Web, gửi mail, tải tệp hay xem phim trực tuyến. Chuyên đề mở đầu Chặng 5 hệ thống hóa toàn bộ **bảng ánh xạ Giao thức – Cổng – TCP/UDP** và so sánh toán học tốc độ phân phối tệp giữa **Client–Server và P2P** để làm nền cho toàn bộ chương.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Một máy chủ chạy đồng thời nhiều dịch vụ (như HTTP và FTP) trên cùng địa chỉ IP phân biệt yêu cầu thuộc dịch vụ nào dựa vào **số cổng đích (Destination Port)**.
2. Nhớ chính xác cặp Giao thức — Cổng mặc định — Giao vận nền là yêu cầu bắt buộc của Chương 5: HTTP (80/TCP), HTTPS (443/TCP), FTP (21 điều khiển & 20 dữ liệu Active/TCP), SSH (22/TCP), TELNET (23/TCP), SMTP (25/TCP), DNS (53/UDP & TCP), DHCP (67 server & 68 client/UDP), POP3 (110/TCP), IMAP4 (143/TCP).
3. Bài toán thời gian phân phối tệp kích thước $F$ tới $N$ máy khách (băng thông tải lên máy chủ $u_s$, tải xuống thấp nhất $d_{min}$, tổng tải lên các peer $\sum u_i$): Client–Server bị chặn bởi $N \cdot F / u_s$, còn P2P phân tán tải lên nên mở rộng tốt hơn nhiều.
4. **Máy chủ trong Client–Server:** Máy chủ **luôn bật thường trực** (always-on), có **địa chỉ IP cố định hoặc dễ tìm** (thường qua tên miền/DNS) và **lắng nghe (listen)** trên cổng dịch vụ để chờ yêu cầu từ Client; Client chủ động khởi tạo liên lạc và có thể có IP động, bật/tắt tùy ý.
5. **Kiến trúc Peer-to-Peer (P2P):** Không phụ thuộc vào một máy chủ luôn bật cố định; mỗi **peer** vừa là **máy khách yêu cầu dịch vụ** vừa là **máy chủ cung cấp dịch vụ/tài nguyên** cho các peer khác, nên tải được phân tán giữa các nút tham gia.
6. **Redis:** Là **kho dữ liệu khóa–giá trị (key–value) lưu trong RAM**, thường dùng làm **bộ nhớ đệm (cache)** để truy xuất rất nhanh; ngoài chuỗi đơn giản, Redis còn hỗ trợ nhiều cấu trúc dữ liệu như **hash, list, set, sorted set**.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Mô hình phân phối tệp $F$ tới $N$ máy | Công thức thời gian tối thiểu |
| --- | --- |
| Client–Server | $D_{CS} \ge \max\left(\frac{NF}{u_s},\; \frac{F}{d_{min}}\right)$ |
| P2P | $D_{P2P} \ge \max\left(\frac{F}{u_s},\; \frac{F}{d_{min}},\; \frac{NF}{u_s + \sum u_i}\right)$ |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm cổng SMTP (25) với POP3 (110) hoặc SSH (22) với Telnet (23).
- Nhầm mô hình Client–Server luôn nhanh hơn P2P khi số máy tải $N$ rất lớn — băng thông tải lên của 1 máy chủ ($u_s$) nhanh chóng bị nghẽn, khiến thời gian phân phối tăng tuyến tính theo $N \cdot F / u_s$.
- Nhầm P2P là hoàn toàn không bao giờ dùng máy chủ hỗ trợ — điểm cốt lõi là không phụ thuộc máy chủ luôn bật cố định để cung cấp dịch vụ, dù một số hệ P2P vẫn có máy chủ thư mục/điều phối.
- Nhầm Redis là cơ sở dữ liệu quan hệ lưu chủ yếu trên đĩa — Redis lưu dữ liệu trong RAM theo mô hình khóa–giá trị và thường đóng vai trò cache.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Một máy chủ chạy cả Web (HTTP) và truyền tệp (FTP) trên cùng một địa chỉ IP. Máy chủ phân biệt yêu cầu gửi tới dịch vụ nào dựa vào thông tin gì?

- A. Địa chỉ MAC nguồn
- B. Số cổng đích (Destination Port) **(Đáp án đúng)**
- C. Trường TTL của IPv4
- D. Tên miền DNS gốc
- *Giải thích:* Mục 1 nêu rõ: Máy chủ phân biệt nhiều dịch vụ chạy trên cùng 1 IP dựa vào số cổng đích (HTTP = 80, FTP = 21).

**Câu 2:** Cặp giao thức và cổng mặc định nào sau đây ĐÚNG hoàn toàn?

- A. HTTP: 80, HTTPS: 443, SSH: 22, DNS: 53 **(Đáp án đúng)**
- B. HTTP: 21, HTTPS: 443, SSH: 23, DNS: 53
- C. SMTP: 110, POP3: 25, FTP: 22, SSH: 21
- D. DHCP: 80, HTTP: 67, DNS: 143, IMAP4: 53
- *Giải thích:* Cổng chuẩn: HTTP (80), HTTPS (443), SSH (22), DNS (53); còn Telnet (23), SMTP (25), POP3 (110), IMAP4 (143).

---

## Chuyên đề 2.2: Web và HTTP

- **Sơ đồ minh họa trực quan (SVG trên web):** `http_rtt_timeline`
- **Kế thừa:** Chặng 4: Bắt tay 3 bước TCP ($1\text{ RTT}$) và luồng byte.

### Bối cảnh tổng quan

Mỗi khi bạn mở một trang Web có nhiều hình ảnh, trình duyệt phải mở kết nối TCP và trao đổi hàng loạt thông điệp **HTTP**. Việc hiểu sự khác nhau giữa **Non-persistent và Persistent**, vai trò của Cookie/Web Cache cùng các nhóm mã trạng thái `2xx–5xx` giúp bạn tính chính xác số RTT tải trang và giải thích cách Web hiện đại tối ưu tốc độ.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Trình duyệt Web (Giáo trình MTA/Slide 13 Ch05) gồm 3 thành phần: Bộ điều khiển (Controller), Giao thức khách (Client Protocols — HTTP/FTP) và Bộ thông dịch (Interpreters — HTML/CSS/JS). Tài liệu Web chia 3 loại: Tĩnh (Static — lưu sẵn), Động (Dynamic — sinh tại Server khi có yêu cầu), Chủ động (Active — chạy mã tại Browser/Client).
2. HTTP là giao thức không trạng thái (Stateless) chạy trên TCP cổng 80 (HTTPS cổng 443). Các phương thức chính gồm: `GET` (lấy tài nguyên), `POST` (gửi dữ liệu biểu mẫu lên máy chủ xử lý), `HEAD` (chỉ lấy phần tiêu đề, không lấy body), `PUT` (tải/ghi đè tệp lên server) và `DELETE` (xóa tài nguyên).
3. Cơ chế **Cookie** trong HTTP (Slide 31–34 ch05.pptx) giúp duy trì trạng thái phiên làm việc/giỏ hàng gồm đúng 4 thành phần: (1) dòng header `Set-Cookie` trong thông điệp HTTP Response từ server, (2) dòng header `Cookie` trong các HTTP Request tiếp theo từ client, (3) tệp cookie được trình duyệt lưu giữ trên máy người dùng, và (4) cơ sở dữ liệu hậu trường ánh xạ mã cookie tại máy chủ Web.
4. Toàn trình khi nhập URL vào trình duyệt: (1) Trình duyệt tách tên miền và truy vấn `DNS` để lấy địa chỉ IP máy chủ Web → (2) Mở kết nối `TCP` bằng bắt tay 3 bước tới cổng 80 (HTTP) hoặc 443 (HTTPS) → (3) Gửi thông điệp `HTTP Request` (ví dụ `GET /index.html`) → (4) Nhận `HTTP Response` (`200 OK` kèm HTML/Cookie) và tiếp tục tải các đối tượng liên quan.
5. Kết nối HTTP/1.0 Non-persistent mở một kết nối TCP riêng cho mỗi đối tượng ($2\text{ RTT}$/đối tượng nếu nối tiếp); HTTP/1.1 Persistent dùng lại 1 kết nối TCP chung ($1\text{ RTT}$ bắt tay + $1\text{ RTT}$ HTML + $1\text{ RTT}$/ảnh nếu không pipeline). Nhóm mã trạng thái: `2xx` (thành công — 200 OK), `3xx` (chuyển hướng/cache — 301, 304), `4xx` (lỗi client — 404), `5xx` (lỗi server — 500).
6. **Cấu trúc thông điệp HTTP:** Dòng đầu là `Request Line` (phương thức, URI, phiên bản) trong yêu cầu hoặc `Status Line` (phiên bản, mã trạng thái, cụm mô tả) trong đáp ứng; tiếp theo là các dòng tiêu đề dạng `Tên: giá trị`, một **dòng trống kết thúc bằng CRLF** (`\r\n`) phân tách phần tiêu đề với phần thân, cuối cùng là **phần thân (body)** nếu có. `GET` thường không có thân yêu cầu, còn `POST`/`PUT` thường mang dữ liệu trong thân.
7. **Tiêu đề Host:** HTTP/1.1 **bắt buộc** có tiêu đề `Host` trong Request, chứa tên miền và có thể kèm cổng, nhưng không chứa đường dẫn. Nhờ đó, một máy chủ có thể **lưu trữ ảo (virtual hosting)** nhiều tên miền trên cùng một địa chỉ IP và cổng, rồi dùng giá trị `Host` để chọn đúng website; thiếu tiêu đề này có thể bị trả `400 Bad Request`.
8. **Postman:** Là công cụ giao diện đồ họa hỗ trợ soạn, lưu và tổ chức các yêu cầu API, đặc biệt là REST API; gửi yêu cầu tới máy chủ rồi xem mã trạng thái, tiêu đề, phần thân đáp ứng và thời gian phản hồi. Postman là **công cụ kiểm thử/phát triển**, không phải một giao thức hay thành phần bắt buộc của HTTP.
9. **Lưu lượng qua Proxy Cache:** Nếu có $\lambda$ yêu cầu/giây, mỗi đối tượng dài $L$ bit và tỉ lệ trúng đệm là $h$, lưu lượng gốc là $\lambda L$ bit/s. Chỉ phần trượt đệm $(1-h)\lambda L$ bit/s phải đi qua đường truyền truy cập ra Internet, nên mức sử dụng đường truyền này là $U=\dfrac{(1-h)\lambda L}{R_{\text{access}}}$; nếu $L$ tính bằng byte thì nhân thêm $8$.
10. **Lợi ích của Proxy Cache:** Proxy đặt gần phía client lưu các đối tượng thường được truy cập. Khi trúng đệm, client nhận đối tượng ngay từ proxy nên **giảm thời gian phản hồi**, đồng thời **giảm lưu lượng trên đường truyền Internet ra ngoài** và giảm tải cho máy chủ gốc; chỉ khi trượt đệm proxy mới phải lấy đối tượng từ máy chủ gốc.
11. **HTTP/2 và HTTP/3:** HTTP/2 dùng **đóng khung nhị phân**, ghép nhiều **luồng (stream)** độc lập trên **một kết nối TCP** và nén tiêu đề bằng **HPACK**. HTTP/3 thay TCP bằng **QUIC chạy trên UDP**, tích hợp bảo mật TLS và cho các luồng độc lập hơn, giúp giảm ảnh hưởng của nghẽn đầu hàng đợi ở tầng giao vận.
12. **401 so với 403:** `401 Unauthorized` thực chất báo client **chưa xác thực hoặc thông tin xác thực không hợp lệ**, thường kèm tiêu đề `WWW-Authenticate` để yêu cầu đăng nhập. `403 Forbidden` nghĩa là máy chủ hiểu yêu cầu nhưng **từ chối cấp quyền truy cập** tài nguyên; xác thực lại thường không giải quyết được lỗi này.
13. **Conditional GET và 304:** Khi đã có bản đệm, client gửi `GET` kèm `If-Modified-Since` với thời điểm sửa đổi đã lưu. Nếu tài nguyên chưa thay đổi, máy chủ trả `304 Not Modified` với **phần thân rỗng** và client tiếp tục dùng bản đệm; nếu đã thay đổi, máy chủ trả `200 OK` kèm nội dung mới.
14. **Phân nhóm tiêu đề HTTP truyền thống:** Gồm **General Headers** áp dụng cho toàn bộ thông điệp, **Request Headers** mô tả yêu cầu/client, **Response Headers** mô tả đáp ứng/máy chủ và **Entity Headers** mô tả phần thân dữ liệu. Đặc biệt, `Content-Length` cho biết độ dài phần thân và `Content-Type` cho biết kiểu phương tiện của dữ liệu, nên cả hai là **Entity Headers**.
15. **REST so với GraphQL:** REST tổ chức API quanh các **endpoint theo tài nguyên** như `/users/123`, kết hợp với động từ HTTP như `GET`, `POST`, `PUT`, `DELETE`. GraphQL thường dùng **một endpoint duy nhất** như `/graphql`, tại đó client gửi truy vấn chỉ định đúng các trường dữ liệu cần lấy, giúp hạn chế lấy thừa hoặc thiếu dữ liệu.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Chế độ HTTP (1 HTML + $k$ ảnh nhỏ, bỏ qua truyền tệp) | Tổng số RTT tối thiểu |
| --- | --- |
| Non-persistent (tuần tự, 1 TCP/lần) | $2(1 + k)\text{ RTT}$ |
| Persistent không Pipeline | $1\text{ (TCP)} + 1\text{ (HTML)} + k\text{ (ảnh)} = (2 + k)\text{ RTT}$ |
| Persistent có Pipeline | $1\text{ (TCP)} + 1\text{ (HTML)} + 1\text{ (gửi loạt ảnh)} = 3\text{ RTT}$ |

**Proxy cache:** $R_{\text{gốc}}=\lambda L$, $R_{\text{Internet}}=(1-h)\lambda L$, $U_{\text{access}}=\dfrac{(1-h)\lambda L}{R_{\text{access}}}$ với $\lambda$ là số yêu cầu/giây, $L$ là kích thước đối tượng tính bằng bit và $h$ là tỉ lệ trúng đệm.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm số thông điệp HTTP (Request + Response $= 2 \times \text{số đối tượng}$) với số kết nối TCP (Persistent chỉ cần 1 kết nối TCP nhưng vẫn gửi đủ từng cặp Request/Response!).
- Nhầm mã `4xx` (lỗi client) với `5xx` (lỗi server).
- Nhầm `401 Unauthorized` là thiếu quyền truy cập; thực chất 401 liên quan đến xác thực, còn 403 mới là bị từ chối quyền truy cập.
- `304 Not Modified` không phải lỗi và không mang lại thân tài nguyên; client dùng bản đã đệm sau khi vẫn gửi một Conditional GET.
- HTTP/2 ghép nhiều luồng trên một kết nối TCP, còn HTTP/3 dùng QUIC trên UDP chứ không dùng TCP.
- Khi tính lưu lượng qua đường truyền Internet có proxy, chỉ nhân phần trượt đệm $(1-h)$; phần trúng đệm vẫn tạo lưu lượng trong mạng cục bộ nhưng không đi qua đường truyền ra ngoài.
- `Content-Length` và `Content-Type` là Entity Headers vì mô tả phần thân, không phải Request Headers hay Response Headers theo cách phân nhóm truyền thống.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo bảng Mục 2: Tải trang gồm $1$ HTML và $3$ ảnh nhỏ trên cùng server bằng **HTTP/1.1 Persistent không Pipeline** cần tối thiểu bao nhiêu RTT và tổng cộng bao nhiêu thông điệp HTTP?

- A. $5\text{ RTT}$ và $8$ thông điệp (4 Request + 4 Response) **(Đáp án đúng)**
- B. $8\text{ RTT}$ và $4$ thông điệp
- C. $3\text{ RTT}$ và $2$ thông điệp
- D. $4\text{ RTT}$ và $5$ thông điệp
- *Giải thích:* Persistent không Pipeline: $(2 + k)\text{ RTT} = 2 + 3 = 5\text{ RTT}$; $4$ đối tượng cần $4$ Request + $4$ Response $= 8$ thông điệp.

**Câu 2:** Nhóm mã trạng thái HTTP `4xx` và `5xx` lần lượt biểu thị điều gì?

- A. Thành công và Chuyển hướng
- B. Lỗi phía Client (ví dụ 404) và Lỗi phía Server (ví dụ 500) **(Đáp án đúng)**
- C. Lỗi phía Server và Lỗi phía Client
- D. Cache hợp lệ và Hết thời gian kết nối
- *Giải thích:* Mục 1 & 3: `2xx` Thành công, `3xx` Chuyển hướng/Cache (304), `4xx` Lỗi Client, `5xx` Lỗi Server.

---

## Chuyên đề 2.3: DNS

- **Sơ đồ minh họa trực quan (SVG trên web):** `dns_hierarchy_resolution`
- **Kế thừa:** UDP cổng 53, IPv4/IPv6 và kiến trúc phân cấp.

### Bối cảnh tổng quan

Con người dễ nhớ tên miền như `vnexpress.net` nhưng Router và máy tính chỉ định tuyến bằng địa chỉ IP khô khan. **DNS** đóng vai trò 'danh bạ toàn cầu' phân cấp gồm Root → TLD → Authoritative để dịch tên miền sang IP cực nhanh mà không bị quá tải. Học xong bài này, bạn sẽ nắm chắc truy vấn đệ quy/lặp, các bản ghi `A, AAAA, CNAME, MX, NS, PTR` và mẹo đảo octet.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. DNS phân giải tên miền sang địa chỉ IP (và ngược lại) theo cấu trúc cây phân cấp 3 lớp máy chủ: **Root DNS → TLD DNS (.vn, .com, .edu) → Authoritative DNS**. Tên miền đọc từ phải sang trái theo cấp giảm dần; mỗi nhãn tối đa 63 ký tự, toàn tên tối đa 255 byte.
2. Phân giải Đệ quy (Recursive — máy khách hỏi Local DNS, Local DNS lo đi tìm trọn gói) vs Phân giải Lặp (Iterative — Local DNS tự lần lượt hỏi Root → TLD → Authoritative theo địa chỉ giới thiệu). Bản ghi DNS được lưu đệm (Cache) theo thời gian `TTL`; Bộ nhớ đệm âm (Negative Caching) lưu tạm kết quả không tồn tại (`NXDOMAIN`).
3. Các loại bản ghi tài nguyên (RR): `A` (tên → IPv4), `AAAA` (tên → IPv6), `CNAME` (tên bí danh → tên chính tắc), `MX` (máy chủ nhận thư của miền), `NS` (máy chủ DNS có thẩm quyền của miền), `PTR` (phân giải ngược IP → tên miền dùng `in-addr.arpa` đảo thứ tự 4 octet IPv4).
4. Thông điệp đáp ứng DNS ngoài Header và Question chứa 3 phần bản ghi: **Answer** (câu trả lời), **Authority** (máy chủ NS có thẩm quyền), **Additional** (thông tin phụ trợ như IP của NS/MX). Máy chủ Primary lưu bản gốc vùng (zone file), máy chủ Secondary đồng bộ bản sao từ Primary qua Zone Transfer (TCP cổng 53).
5. **Nhà đăng ký tên miền (registrar):** Là tổ chức được **registry** (đơn vị quản lý cơ sở dữ liệu của một TLD như `.com`, `.vn`) ủy quyền làm đầu mối đăng ký cho người dùng: kiểm tra tên còn trống, thu phí, gửi thông tin chủ thể cùng tên/IP của các máy chủ NS lên registry để được ghi vào vùng TLD, và xử lý gia hạn/chuyển nhượng. Registrar không tự quản lý cơ sở dữ liệu TLD mà chỉ là kênh được ủy quyền.
6. **DDNS (Dynamic DNS):** Cơ chế **tự động cập nhật bản ghi DNS** (thường là `A`/`AAAA`) mỗi khi địa chỉ IP của máy thay đổi, điển hình với IP công cộng động của hộ gia đình. Một chương trình trên máy/router phát hiện IP mới và gửi yêu cầu cập nhật có xác thực tới nhà cung cấp DDNS/máy chủ có thẩm quyền, nhờ vậy tên miền cố định luôn trỏ đúng tới máy dù IP thay đổi; TTL thường đặt ngắn để bản ghi mới lan truyền nhanh.
7. **Cấu trúc bản ghi tài nguyên (Resource Record):** Mỗi RR gồm 5 thành phần `(Tên miền, Loại, Lớp, TTL, Giá trị)`, trong đó **Lớp** thường là `IN` (Internet), **TTL** tính bằng giây cho biết thời gian được phép lưu đệm, và **Giá trị** (RDATA) phụ thuộc vào Loại. Ví dụ: `(www.example.com., A, IN, 3600, 192.0.2.10)`.
8. **Trường Identification 16-bit:** Nằm trong tiêu đề DNS, do máy khách chọn khi gửi truy vấn và máy chủ **sao chép nguyên vẹn vào đáp ứng**. Máy khách dựa vào giá trị này (kết hợp địa chỉ/cổng nguồn) để **khớp đáp ứng nhận được với đúng truy vấn đang chờ**, phân biệt nhiều truy vấn đồng thời và loại bỏ đáp ứng lạ/không khớp; đây không phải số thứ tự đảm bảo thứ tự truyền như trong TCP.
9. **FQDN và PQDN:** **FQDN** (Fully Qualified Domain Name) là tên đầy đủ từ máy chủ tới gốc, thường viết kèm **dấu chấm cuối** đại diện cho root, ví dụ `www.example.com.` — dấu chấm này ngăn resolver gắn thêm hậu tố tìm kiếm. **PQDN** (Partially Qualified Domain Name) thiếu hậu tố miền, ví dụ `www` hoặc `www.example`, nên resolver phải gắn **miền mặc định (search domain)** để hoàn thiện thành FQDN trước khi phân giải.
10. **Glue Record và vòng lặp phụ thuộc:** Khi máy chủ NS nằm **ngay trong miền nó có thẩm quyền** (in-bailiwick), ví dụ miền `example.com` dùng NS là `ns1.example.com`, xảy ra vòng lặp: muốn hỏi `ns1.example.com` cần biết IP của nó, nhưng muốn biết IP đó lại phải hỏi chính máy chủ này. Để phá vòng lặp, vùng cha (TLD) lưu kèm **Glue Record** — bản ghi `A`/`AAAA` chứa IP của NS — và trả về trong phần Additional; thông tin glue do registrar gửi lên registry khi đăng ký.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Phân giải ngược IPv4 (PTR):** Đảo ngược 4 octet rồi gắn `.in-addr.arpa`. / Ví dụ: `192.168.10.25` → `25.10.168.192.in-addr.arpa`.

**Thứ tự hỏi lặp chưa có cache:** `Local DNS` → `Root` → `TLD` → `Authoritative`.

**Bản ghi tài nguyên:** `(Name, Type, Class, TTL, Value)`, ví dụ `(mail.example.com., MX, IN, 3600, 10 mail.example.com.)`.

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên đảo thứ tự 4 octet khi viết tên phân giải ngược `in-addr.arpa` (hoặc nhầm với `ip6.arpa` của IPv6).
- Nhầm DNS chỉ dùng UDP — DNS dùng TCP khi cờ cắt cụt `TC = 1`, khi truyền vùng (Zone Transfer) hoặc tùy chọn của client/server.
- Nhầm registrar với registry: registry quản lý cơ sở dữ liệu TLD, registrar là đơn vị được ủy quyền để tiếp nhận đăng ký từ người dùng.
- FQDN có dấu chấm cuối tới gốc nên resolver không gắn thêm search domain; PQDN thiếu hậu tố thì bắt buộc cần miền mặc định để hoàn thiện.
- Glue Record chỉ bắt buộc khi tên máy chủ NS nằm trong chính miền nó phục vụ; NS thuộc miền khác thì không tạo vòng lặp phụ thuộc.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Áp dụng quy tắc Mục 2: Tên miền phân giải ngược (PTR) cho địa chỉ IPv4 `10.20.30.40` viết đúng là gì?

- A. `10.20.30.40.in-addr.arpa`
- B. `40.30.20.10.in-addr.arpa` **(Đáp án đúng)**
- C. `40.30.20.10.ip6.arpa`
- D. `10.20.30.40.ptr.dns`
- *Giải thích:* Phân giải ngược IPv4 phải đảo ngược thứ tự 4 octet rồi gắn `.in-addr.arpa` ⇒ `40.30.20.10.in-addr.arpa`.

**Câu 2:** Bản ghi DNS nào dùng để ánh xạ tên miền sang máy chủ nhận thư điện tử (Mail Server)?

- A. Bản ghi `A`
- B. Bản ghi `CNAME`
- C. Bản ghi `MX` **(Đáp án đúng)**
- D. Bản ghi `PTR`
- *Giải thích:* Mục 1: `A` (IPv4), `AAAA` (IPv6), `CNAME` (bí danh), `MX` (Mail Server), `NS` (DNS thẩm quyền), `PTR` (ngược).

---

## Chuyên đề 2.4: Thư điện tử

- **Sơ đồ minh họa trực quan (SVG trên web):** `email_ftp_architecture`
- **Kế thừa:** DNS bản ghi MX và giao thức TCP.

### Bối cảnh tổng quan

Khác với trang Web bạn bấm là mở ngay, gửi một bức thư điện tử không yêu cầu máy tính người nhận phải đang bật lúc đó — bức thư cần đi qua các 'bưu cục trung gian' (Mail Server). Chuyên đề này làm rõ sự phối hợp giữa **SMTP (đẩy thư đi)**, **MIME (đính kèm tệp)** và **POP3/IMAP4 (kéo thư về)** trong kiến trúc Email hoàn chỉnh.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Kiến trúc hệ thống Email chuẩn gồm 3 thành phần: **UA (User Agent** — phần mềm đọc/soạn thư như Outlook/Webmail), **MTA (Mail Transfer Agent** — máy chủ chuyển tiếp thư dùng SMTP), và **MAA (Message Access Agent** — dịch vụ lấy thư về hộp thư người dùng bằng POP3/IMAP4).
2. **SMTP (TCP cổng 25)** là giao thức **đẩy (Push)** dùng để gửi thư từ máy khách lên máy chủ gửi và chuyển tiếp giữa các máy chủ thư (MTA ↔ MTA). Tiêu chuẩn **MIME** mở rộng SMTP để đính kèm tệp nhị phân, ảnh và ký tự không phải ASCII (tiếng Việt UTF-8).
3. Truy cập hộp thư nhận dùng giao thức **kéo (Pull)**: **POP3 (cổng 110)** tải thư về máy cục bộ (có tùy chọn giữ/xóa trên server nhưng không đồng bộ thư mục/trạng thái giữa nhiều thiết bị); **IMAP4 (cổng 143)** giữ thư trên máy chủ và đồng bộ hóa thư mục, trạng thái đã đọc trên mọi thiết bị.
4. **Mailbox so với hàng đợi spool/queue:** **Mailbox** nằm trên máy chủ thư nhận, lưu thư **đã giao thành công** cho một người nhận cụ thể để người đó truy cập bằng POP3/IMAP4/Webmail. **Hàng đợi spool/queue** nằm tại MTA gửi hoặc MTA chuyển tiếp, lưu tạm thư **đang chờ chuyển tiếp hoặc thử gửi lại** khi máy chủ đích chưa sẵn sàng; thư được xóa khỏi hàng đợi sau khi chuyển giao thành công hoặc bị trả lại khi hết thời gian thử lại.
5. **Cấu trúc địa chỉ thư:** Địa chỉ có dạng `local-part@domain`. Phần **domain** sau dấu `@` xác định miền thư đích, dùng để tìm máy chủ nhận thư của miền đó; phần **local-part** trước dấu `@` định danh hộp thư cục bộ của người nhận trong miền thư, do hệ thống thư của miền đích diễn giải.
6. **Kết thúc nội dung thư trong SMTP:** Sau khi máy khách gửi lệnh `DATA` và máy chủ phản hồi `354`, máy khách gửi các trường tiêu đề, một dòng trống rồi đến nội dung thư. Toàn bộ dữ liệu kết thúc bằng một dòng chỉ chứa dấu chấm, tức chuỗi `.`; chỉ khi nhận được dấu kết thúc này máy chủ mới xử lý và phản hồi kết quả chấp nhận thư.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Luồng đi 1 bức thư chuẩn:** `Người gửi (UA)` —[SMTP/HTTPS]→ `Mail Server gửi (MTA)` —[SMTP:25]→ `Mail Server nhận (MTA)` —[POP3:110 / IMAP4:143 / HTTPS]→ `Người nhận (UA)`.

**Địa chỉ thư:** `local-part@domain` | **Kết thúc DATA:** `354` → tiêu đề + dòng trống + nội dung → `.`.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm SMTP dùng để lấy thư từ hộp thư nhận về máy người dùng — SMTP chỉ dùng để **đẩy thư đi**; lấy thư về phải dùng POP3, IMAP4 hoặc HTTPS (Webmail).
- Nhầm POP3 đồng bộ trạng thái đã đọc/thư mục giữa điện thoại và laptop giống IMAP4 — chỉ có **IMAP4** (cổng 143) giữ thư và đồng bộ đầy đủ trên máy chủ.
- Nhầm mailbox với hàng đợi spool/queue: mailbox chứa thư đã giao cho người nhận, còn spool/queue chứa thư đang chờ chuyển tiếp hoặc gửi lại tại MTA.
- Nhầm vai trò hai phần của địa chỉ thư: domain sau dấu @ xác định miền thư đích, còn local-part trước dấu @ định danh hộp thư trong miền đó.
- Cho rằng nội dung thư kết thúc ngay khi hết phần thân thư: trong SMTP DATA, phải gửi thêm dòng chỉ chứa dấu chấm <CRLF>.<CRLF> sau phản hồi 354.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo luồng đi bức thư ở Mục 2, giao thức nào dùng để **đẩy thư** giữa các máy chủ thư (MTA ↔ MTA)?

- A. POP3 (cổng 110)
- B. IMAP4 (cổng 143)
- C. SMTP (cổng 25) **(Đáp án đúng)**
- D. FTP (cổng 21)
- *Giải thích:* SMTP (cổng 25) là giao thức đẩy thư (Push) giữa các MTA; POP3/IMAP4 là giao thức kéo thư (Pull) về hộp thư người nhận.

**Câu 2:** Ưu điểm chính của IMAP4 so với POP3 khi người dùng đọc thư trên nhiều thiết bị (điện thoại + laptop) là gì?

- A. IMAP4 chạy trên UDP nên nhanh hơn
- B. IMAP4 giữ thư trên máy chủ và đồng bộ thư mục, trạng thái đã đọc giữa các thiết bị **(Đáp án đúng)**
- C. IMAP4 tự động xóa thư trên máy chủ ngay sau khi tải
- D. IMAP4 thay thế hoàn toàn SMTP khi gửi thư đi
- *Giải thích:* Mục 1: POP3 thiên về tải về cục bộ không đồng bộ thư mục/trạng thái; IMAP4 đồng bộ trạng thái trên máy chủ.

---

## Chuyên đề 2.5: FTP

- **Sơ đồ minh họa trực quan (SVG trên web):** `email_ftp_architecture`
- **Kế thừa:** TCP và kiến trúc Client–Server có trạng thái.

### Bối cảnh tổng quan

Khi truyền các tệp lớn hai chiều giữa máy trạm và máy chủ, **FTP** tách hẳn kênh gửi lệnh (đăng nhập, chuyển thư mục) khỏi kênh truyền dữ liệu tệp để dễ kiểm soát và ngắt truyền kịp thời. Hiểu rõ kiến trúc **2 kết nối TCP (ngoài băng)** và sự khác nhau giữa **Active vs Passive mode** sẽ giúp bạn tránh bẫy về cổng 20/21 và lỗi tường lửa/NAT.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. FTP (File Transfer Protocol) chạy trên TCP và sử dụng **điều khiển ngoài băng (Out-of-band control)** bằng 2 kết nối TCP tách biệt: Kết nối Điều khiển (Control — cổng `21`, giữ suốt phiên đăng nhập) và Kết nối Dữ liệu (Data — mở mới cho mỗi lần truyền tệp/danh sách thư mục).
2. FTP là giao thức **có trạng thái (Stateful)** vì máy chủ phải lưu thư mục hiện hành và trạng thái xác thực của từng phiên.
3. Phân biệt 2 chế độ dữ liệu: Trong **Active FTP**, máy chủ chủ động mở kết nối dữ liệu từ cổng `20` tới cổng của máy khách (dễ bị tường lửa/NAT phía client chặn); trong **Passive FTP (PASV)**, máy khách chủ động mở kết nối dữ liệu tới một cổng tạm do máy chủ thông báo (thân thiện với NAT/Firewall).
4. **Lệnh FTP cơ bản:** `USER` gửi tên đăng nhập, `PASS` gửi mật khẩu, `RETR` tải tệp từ máy chủ về máy khách, `STOR` tải tệp từ máy khách lên máy chủ, `LIST` yêu cầu danh sách thư mục và `QUIT` kết thúc phiên. Các lệnh này đi qua kết nối điều khiển; nội dung tệp hoặc danh sách thư mục được truyền qua kết nối dữ liệu.
5. **Cấu trúc dữ liệu và chế độ truyền mặc định:** FTP mặc định dùng cấu trúc **File** (`STRU F`) và chế độ **Stream** (`MODE S`). Các lựa chọn cấu trúc khác gồm **Record** (`STRU R`) và **Page** (`STRU P`); các chế độ truyền khác gồm **Block** (`MODE B`) và **Compressed** (`MODE C`).
6. **Đối chiếu với HTTP:** HTTP cơ bản là giao thức **stateless** và dùng điều khiển **in-band**: dòng yêu cầu/đáp ứng, các header và phần body được gửi trong cùng một kết nối TCP, thay vì tách kênh điều khiển và kênh dữ liệu như FTP.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Hai kênh FTP (TCP):** Kênh lệnh `Port 21` (duy trì suốt phiên) | Kênh dữ liệu `Port 20` (chỉ phía server trong **Active Mode**; Passive Mode dùng cổng tạm > 1023).

| Mã đáp ứng FTP | Ý nghĩa |
| --- | --- |
| `220` | Dịch vụ sẵn sàng cho người dùng mới |
| `331` | Tên người dùng hợp lệ, cần gửi mật khẩu |
| `230` | Đăng nhập thành công |
| `150` | Sắp mở kết nối dữ liệu |
| `221` | Đóng phiên và kết nối điều khiển |

### 3. Bẫy thi thường gặp (`examTraps`)

- Khẳng định cứng rằng FTP luôn dùng cổng 20 cho mọi chế độ — cổng 20 chỉ là cổng nguồn phía máy chủ trong **Active FTP**.
- Nhầm FTP là giao thức không trạng thái (Stateless) như HTTP — FTP phải nhớ trạng thái đăng nhập và thư mục hiện hành của từng phiên nên là **Stateful**.
- Đảo chiều `RETR` và `STOR`: `RETR` là tải xuống từ máy chủ, còn `STOR` là tải lên máy chủ.
- Mã `331` chỉ cho biết máy chủ đang yêu cầu mật khẩu; đăng nhập chỉ thành công khi nhận mã `230`.
- Trộn lẫn hai nhóm lựa chọn của FTP: File/Record/Page là **cấu trúc dữ liệu**, còn Stream/Block/Compressed là **chế độ truyền**; mặc định là File và Stream.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Vì sao FTP được gọi là giao thức điều khiển ngoài băng (Out-of-band control)?

- A. Vì FTP chạy hoàn toàn trên giao thức UDP
- B. Vì FTP tách riêng kết nối TCP điều khiển (cổng 21) và kết nối TCP truyền dữ liệu **(Đáp án đúng)**
- C. Vì FTP không lưu trạng thái thư mục hiện hành
- D. Vì FTP truyền dữ liệu bằng sóng hồng ngoại
- *Giải thích:* Mục 1: FTP dùng 2 kết nối TCP độc lập — kênh lệnh cổng 21 duy trì suốt phiên và kênh dữ liệu mở riêng khi truyền tệp.

**Câu 2:** Chế độ FTP nào thân thiện với NAT/Firewall phía Client vì chính Client chủ động mở kết nối dữ liệu tới cổng tạm của Server?

- A. Active FTP
- B. Passive FTP (PASV) **(Đáp án đúng)**
- C. Stateless FTP
- D. Broadcast FTP
- *Giải thích:* Mục 1–3: Trong Passive FTP, Client chủ động kết nối tới cổng tạm của Server; còn cổng 20 chỉ dùng phía Server ở Active FTP.

---

## Chuyên đề 2.6: DHCP

- **Sơ đồ minh họa trực quan (SVG trên web):** `dhcp_dora_arp`
- **Kế thừa:** Chặng 3: IPv4, Subnet Mask, Gateway và UDP.

### Bối cảnh tổng quan

Thử tưởng tượng bạn phải tự gõ tay IP, Subnet Mask, Gateway và DNS mỗi khi bước vào quán cà phê hay lớp học mới — vừa chậm vừa dễ trùng IP. **DHCP** tự động hóa hoàn toàn việc đó chỉ trong vài mili-giây bằng chu trình **DORA** trên nền UDP Broadcast. Bài học giúp bạn nắm chắc cặp cổng `67/68`, 4 thông số cấp phát và khái niệm thời hạn thuê (Lease Time).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. DHCPv4 (Dynamic Host Configuration Protocol) chạy ở tầng Ứng dụng trên nền **UDP (Server cổng 67, Client cổng 68)**, giúp tự động cấp phát 4 thông số mạng thiết yếu: Địa chỉ IP, Mặt nạ mạng con (Subnet Mask), Cổng mặc định (Default Gateway) và Máy chủ DNS.
2. Chu trình cấp phát 4 bước **DORA** (Client chưa có IP nên dùng nguồn `0.0.0.0`, đích quảng bá `255.255.255.255`): (1) **Discover** (Client tìm server), (2) **Offer** (Server đề nghị IP), (3) **Request** (Client xin nhận IP đã chọn), (4) **ACK** (Server xác nhận cấp phát kèm thời hạn thuê Lease Time).
3. Nếu máy chủ DHCP nằm ở mạng con khác, Router biên đóng vai trò **DHCP Relay Agent** chuyển tiếp bản tin quảng bá Discover/Request thành gói Unicast gửi thẳng tới DHCP Server (vì mặc định Router chặn Broadcast).
4. **Quảng bá ở cả tầng 2 và tầng 3:** Khung Ethernet mang **DHCP Discover** dùng địa chỉ MAC đích quảng bá `FF:FF:FF:FF:FF:FF`, kết hợp với IP đích `255.255.255.255`, để mọi thiết bị trong LAN nhận được bản tin dù client chưa biết địa chỉ của DHCP Server.
5. **Tiến hóa RARP → BOOTP → DHCP:** **RARP** hoạt động ở tầng 2 để ánh xạ MAC sang IP, chỉ quảng bá trong LAN và không đi qua router. **BOOTP** chuyển lên UDP/IP, có thể qua relay, nhưng chủ yếu cấp cấu hình theo ánh xạ tĩnh đã đăng ký. **DHCP** kế thừa BOOTP và bổ sung cấp phát động từ dải địa chỉ, thời hạn thuê **lease**, gia hạn và nhiều tùy chọn cấu hình.
6. **Vì sao DHCPREQUEST gửi quảng bá:** Sau khi chọn một Offer, client quảng bá **DHCPREQUEST** kèm định danh server được chọn để server đó xác nhận bằng ACK, đồng thời thông báo cho các DHCP Server còn lại biết lựa chọn và **thu hồi các địa chỉ IP đã chào** về dải cấp phát.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Ghi nhớ DHCP:** Giao vận `UDP 67/68` | Quy trình `D-O-R-A` | Cấp: `IP + Mask + Gateway + DNS`.

**Discover:** MAC đích `FF:FF:FF:FF:FF:FF` | **RARP:** tầng 2, trong LAN | **BOOTP:** UDP/relay, cấp tĩnh | **DHCP:** cấp động theo lease.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm DHCP chạy trên TCP — vì máy khách mới vào mạng chưa có địa chỉ IP nên không thể bắt tay 3 bước TCP, bắt buộc phải dùng UDP Broadcast.
- Đảo nhầm cổng Server (`67`) với cổng Client (`68`) trong DHCP, hoặc quên rằng máy chủ DHCP khác mạng con cần có DHCP Relay Agent.
- Nhầm `FF:FF:FF:FF:FF:FF` là địa chỉ IP quảng bá; đây là địa chỉ MAC đích, còn IP đích của DHCP Discover là `255.255.255.255`.
- Cho rằng DHCPREQUEST luôn gửi unicast tới server đã chọn; trong bước chọn Offer, nó được quảng bá để các server không được chọn thu hồi IP đã chào.
- Nhầm RARP dùng UDP và qua được router như BOOTP/DHCP; RARP là giao thức tầng 2, bị giới hạn trong LAN.
- Cho rằng BOOTP cấp IP động theo lease như DHCP; BOOTP chủ yếu dựa trên cấu hình/ánh xạ tĩnh, còn lease là đặc trưng của DHCP.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo Mục 2, DHCP chạy trên giao thức giao vận và cặp cổng mặc định nào?

- A. TCP 20/21
- B. UDP 67 (Server) / 68 (Client) **(Đáp án đúng)**
- C. TCP 80/443
- D. UDP 53
- *Giải thích:* DHCP dùng UDP (Server cổng 67, Client cổng 68) để máy mới vào mạng chưa có IP có thể gửi quảng bá Discover.

**Câu 2:** Bốn thông số mạng thiết yếu mà máy chủ DHCP thường cấp tự động cho máy trạm mới gồm những gì?

- A. Địa chỉ IP, Subnet Mask, Default Gateway và máy chủ DNS **(Đáp án đúng)**
- B. Địa chỉ MAC, tốc độ quạt CPU, mật khẩu BIOS và DNS
- C. Bảng định tuyến BGP, khóa RSA, VLAN ID và MTU
- D. Chỉ cấp duy nhất địa chỉ IP, các thông số khác phải gõ tay
- *Giải thích:* Mục 1–2: DHCP cấp trọn bộ 4 thông số: IP + Mask + Default Gateway + DNS Server.

---

## Chuyên đề 2.7: TELNET và SSH

- **Kế thừa:** TCP và mật mã hóa kênh truyền.

### Bối cảnh tổng quan

Quản trị viên mạng thường xuyên phải đăng nhập từ xa vào Switch, Router hoặc máy chủ Linux đặt ở phòng máy cách hàng trăm kilômét. Trước đây **TELNET** làm việc này nhưng để lộ nguyên mật khẩu dạng văn bản rõ trên đường dây, dẫn tới sự ra đời của **SSH** mã hóa toàn bộ phiên. Sau bài học, bạn sẽ ghi nhớ ngay cặp cổng `22/23` và lý do bảo mật đằng sau.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. TELNET (TCP cổng `23`) cho phép truy cập dòng lệnh từ xa nhưng truyền toàn bộ dữ liệu (bao gồm tên đăng nhập và mật khẩu) ở dạng **văn bản rõ (plaintext)** nên rất dễ bị nghe lén bằng Wireshark.
2. SSH (Secure Shell — TCP cổng `22`) thay thế an toàn cho Telnet bằng cách mã hóa toàn bộ phiên làm việc, xác thực máy chủ/người dùng bằng mật mã khóa công khai và đảm bảo toàn vẹn dữ liệu.
3. Ngoài dòng lệnh từ xa, SSH còn hỗ trợ truyền tệp an toàn qua các kênh tích hợp như **SCP / SFTP** và tạo đường hầm mã hóa (SSH Tunneling / Port Forwarding) bảo vệ lưu lượng ứng dụng khác.
4. **NVT trong TELNET:** **Network Virtual Terminal (NVT)** là biểu diễn đầu cuối trừu tượng, trung gian chung mà hai phía cùng hiểu. Mỗi phía ánh xạ đặc tính đầu cuối cục bộ của mình sang NVT khi gửi và chuyển từ NVT sang định dạng cục bộ khi nhận, nhờ đó các loại đầu cuối khác nhau vẫn tương thích mà không cần biết chi tiết của nhau.
5. **Đàm phán tùy chọn TELNET bằng IAC:** Byte `IAC` (Interpret As Command, giá trị `255`) báo hiệu dãy lệnh điều khiển, thường theo dạng `IAC  `. `DO`/`DONT` yêu cầu **phía bên kia** bật/tắt một tùy chọn, còn `WILL`/`WONT` tuyên bố **bên gửi** sẽ/không thực hiện tùy chọn đó. Ví dụ `IAC WILL ECHO` nghĩa là bên gửi sẽ tự echo ký tự, trong khi `IAC DO ECHO` là yêu cầu phía bên kia thực hiện echo.
6. **Kiến trúc SSH-2:** SSH-2 gồm ba giao thức con: **SSH-TRANS** (Transport Layer Protocol) thiết lập kênh truyền an toàn, **SSH-AUTH** (User Authentication Protocol) xác thực người dùng và **SSH-CONN** (Connection Protocol) quản lý phiên ứng dụng. SSH-CONN ghép nhiều **kênh logic** trên một kết nối SSH đã mã hóa duy nhất, chẳng hạn phiên shell, lệnh thực thi, SFTP/SCP và chuyển tiếp cổng.
7. **Thứ tự xếp chồng SSH-2:** SSH-TRANS nằm **ngay trên TCP** và thực hiện trao đổi khóa, xác thực máy chủ, mã hóa cùng bảo vệ toàn vẹn để tạo kênh truyền an toàn. SSH-AUTH chạy trên kênh đó để xác thực người dùng; sau khi xác thực thành công, SSH-CONN mở và quản lý các kênh logic cho ứng dụng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Giao thức | Cổng TCP | Mã hóa kênh truyền | Khuyến nghị thực tế |
| --- | --- | --- | --- |
| TELNET | `23` | Không (bản rõ) | Không dùng trên mạng sản xuất |
| SSH | `22` | **Có** (mã hóa & toàn vẹn) | Tiêu chuẩn quản trị từ xa |

| Chồng giao thức SSH-2 | Vai trò |
| --- | --- |
| SSH-CONN | Ghép nhiều kênh logic: shell, SFTP/SCP, port forwarding |
| SSH-AUTH | Xác thực người dùng |
| SSH-TRANS | Trao đổi khóa, mã hóa, toàn vẹn |
| TCP cổng `22` | Kết nối truyền tải nền |

**TELNET:** `IAC DO/DONT ` yêu cầu phía bên kia; `IAC WILL/WONT ` tuyên bố của bên gửi.

### 3. Bẫy thi thường gặp (`examTraps`)

- Đảo nhầm số cổng giữa SSH (22) và Telnet (23).
- Nhầm SFTP chạy trên FTP cổng 21 — thực tế SFTP (và SCP) chạy bên trong kết nối mã hóa của **SSH (TCP cổng 22)**.
- Nhầm `DO` với `WILL`: `DO` yêu cầu phía bên kia bật tùy chọn, còn `WILL` là bên gửi tuyên bố chính mình sẽ thực hiện tùy chọn.
- Đặt SSH-TRANS trên SSH-AUTH hoặc SSH-CONN — thực tế SSH-TRANS nằm ngay trên TCP, còn SSH-AUTH và SSH-CONN chạy trên kênh an toàn do SSH-TRANS tạo.
- Cho rằng mỗi kênh SSH-CONN cần một kết nối TCP riêng — nhiều kênh logic được ghép trên cùng một kết nối SSH đã mã hóa.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo bảng Mục 2, lý do cốt lõi khiến SSH (cổng 22) thay thế hoàn toàn TELNET (cổng 23) trong quản trị từ xa là gì?

- A. SSH chạy trên UDP nên nhanh hơn
- B. SSH mã hóa toàn bộ phiên làm việc và mật khẩu, còn TELNET truyền văn bản rõ (plaintext) **(Đáp án đúng)**
- C. TELNET không chạy được trên TCP/IP
- D. SSH không cần mật khẩu hay khóa xác thực
- *Giải thích:* TELNET truyền toàn bộ lệnh và mật khẩu dạng bản rõ dễ bị nghe lén; SSH mã hóa và đảm bảo toàn vẹn phiên.

**Câu 2:** Cổng TCP mặc định của SSH và TELNET lần lượt là bao nhiêu?

- A. 23 và 22
- B. 22 và 23 **(Đáp án đúng)**
- C. 21 và 22
- D. 25 và 23
- *Giải thích:* Bẫy Mục 3: SSH dùng cổng `22`, TELNET dùng cổng `23` (nhớ mẹo: S đứng trước T như 22 đứng trước 23).

---

# Chương 3: Tầng Giao vận (TCP & UDP)

- **Tên chương trong hệ thống:** Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 6 sách `MMT.pdf` (Tầng Giao vận)
- **Số chuyên đề:** 6
- **Kế thừa:** Kế thừa Chương 1–2 về tiến trình ứng dụng, Port mặc định và nhu cầu tin cậy/độ trễ.

## Tóm tắt chương

Đọc sâu vị trí bit/byte của Header UDP (8 B cố định) và TCP (20–60 B, Data Offset, 6 cờ điều khiển), ARQ & Stop-and-Wait, RTT/RTO/MSL (TIME_WAIT = 2MSL), tình huống tính Seq/ACK (nhận 500 B trả ACK 501, đến sai thứ tự N+1 khi chờ N) và kiểm soát luồng rwnd.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Cơ chế Giao vận | Quy tắc / Bố cục Byte chuẩn | Ghi chú hay hỏi thi |
| --- | --- | --- |
| UDP Header (8 byte cố định) | B1–2 SrcPort · B3–4 DstPort · B5–6 Length · B7–8 Checksum | Payload bắt đầu từ **byte 9**; không khôi phục lỗi |
| TCP Header (20 B cố định) | B1–4 Port · B5–8 Seq · B9–12 Ack · B13 Offset (bit 96–99) · B14 Flags · B15–16 rwnd | Header $= \text{Data Offset} \times 4$ (hợp lệ $5..15$) |
| Tính ACK theo byte | Nhận đủ byte $1..500$ → gửi `ACK = 501` | SYN và FIN mỗi cờ tiêu tốn 1 số thứ tự ảo |
| Ước lượng RTO (RFC 6298) | $\text{Dev}' = (1-\beta)\text{Dev} + \beta\|S - E\|$; $E' = (1-\alpha)E + \alpha S$; $\text{RTO} = E' + 4\text{Dev}'$ | Tính `DevRTT` bằng `EstimatedRTT` cũ |
| MSL & Receive Window | `TIME_WAIT` $= 2\text{MSL}$; Gửi thêm $\le rwnd - \text{inFlight}$ | Chống tràn đệm máy nhận và chống gói cũ lạc mạng |

---

## Chuyên đề 3.1: Tổng quan tầng giao vận, cổng và socket

- **Sơ đồ minh họa trực quan (SVG trên web):** `demux_udp_vs_tcp`
- **Kế thừa:** Chặng 1 & 3: Địa chỉ IP (host-to-host) và đóng gói Segment/Datagram.

### Bối cảnh tổng quan

Địa chỉ IP mới chỉ đưa gói tin đến đúng chiếc máy tính, nhưng trên máy tính đó có cả trình duyệt, Zalo, game và Zoom cùng chạy song song. **Tầng Giao vận** dùng **số cổng (Port) và Socket** để giao dữ liệu chính xác tới từng tiến trình ứng dụng (*process-to-process*). Học xong bài này, bạn sẽ phân biệt rõ cơ chế tách kênh bộ 2 của UDP và bộ 4 của TCP.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Tầng Mạng cung cấp truyền thông logic giữa các máy chủ (host-to-host), còn Tầng Giao vận cung cấp truyền thông logic giữa các **tiến trình ứng dụng (process-to-process)** chạy trên các máy chủ khác nhau.
2. Số cổng (Port Number) dài 16 bit ($0..65535$), chia làm 3 dải: Well-known Ports ($0..1023$ cho dịch vụ chuẩn), Registered Ports ($1024..49151$), Dynamic/Ephemeral Ports ($49152..65535$ cho client tạm thời).
3. Ghép kênh (Multiplexing) thu gom dữ liệu từ nhiều socket gắn tiêu đề giao vận gửi xuống tầng Mạng; Tách kênh (Demultiplexing) dựa vào thông tin cổng/IP trong tiêu đề để giao đúng socket nhận.
4. Phân biệt định danh socket tách kênh: Socket **UDP** chưa kết nối tách kênh chỉ dựa vào bộ 2 `(IP đích, Port đích)`; Socket **TCP** tách kênh dựa vào bộ 4 `(IP nguồn, Port nguồn, IP đích, Port đích)`.
5. **Ánh xạ ứng dụng với giao vận nền:** Các ứng dụng cần truyền tin cậy, đúng thứ tự như **FTP, POP3, SMTP, HTTP, HTTPS và SSH** thường chạy trên **TCP**. Các ứng dụng ưu tiên độ trễ/chi phí thấp, phát quảng bá hoặc cập nhật định kỳ như **DHCP, TFTP, SNMP và RIP** thường chạy trên **UDP**, tự xử lý mất gói ở tầng ứng dụng nếu cần. **DNS** dùng cả hai: chủ yếu UDP cho truy vấn thông thường, TCP khi đáp ứng lớn, bị cắt ngắn hoặc truyền vùng (zone transfer).
6. **TCP và UDP có không gian cổng riêng:** Cùng một số cổng có thể đồng thời được dùng bởi một dịch vụ TCP và một dịch vụ UDP mà không xung đột. Hệ điều hành phân biệt chúng nhờ trường `Protocol` trong tiêu đề IP (`6` cho TCP, `17` cho UDP) trước khi tách kênh theo cổng.
7. **Cổng mặc định của dịch vụ chuẩn:** HTTP `TCP 80`, HTTPS `TCP 443`, SSH `TCP 22`, DNS `UDP/TCP 53`, SMTP `TCP 25`, FTP điều khiển `TCP 21`, POP3 `TCP 110` và DHCP server `UDP 67` (client dùng `UDP 68`). Đây là cổng phía server; cổng phía client thường là cổng tạm thời do hệ điều hành cấp.
8. **Trình tự socket TCP phía server:** `socket()` tạo socket, `bind()` gắn socket với địa chỉ IP/cổng cục bộ, `listen()` chuyển socket thành socket lắng nghe và thiết lập hàng đợi kết nối chờ, rồi `accept()` lấy một kết nối đã hoàn tất bắt tay ra khỏi hàng đợi. `accept()` tạo một **socket kết nối mới** dành riêng cho client đó để trao đổi dữ liệu, trong khi socket lắng nghe ban đầu vẫn tiếp tục chờ các client khác.
9. **Mô hình push và pull:** Trong mô hình **push**, bên gửi chủ động đẩy dữ liệu sang bên nhận ngay khi có dữ liệu; nếu ứng dụng nhận đọc chậm hơn tốc độ dữ liệu đến, đệm nhận sẽ đầy và có thể tràn, gây mất dữ liệu hoặc buộc phải tạo áp lực ngược (backpressure). Trong mô hình **pull**, bên nhận chủ động yêu cầu/đọc dữ liệu theo nhịp của mình nên dễ kiểm soát tốc độ hơn. Kiểm soát luồng của TCP giúp hạn chế tràn đệm trong mô hình push bằng cách giới hạn lượng dữ liệu chưa được xác nhận theo cửa sổ nhận còn trống.
10. **Tệp `/etc/services` trên UNIX/Linux:** Tệp này ánh xạ tên dịch vụ với số cổng và giao thức, ví dụ `http 80/tcp` hoặc `domain 53/udp`, để chương trình tra cứu cổng chuẩn theo tên dịch vụ. Việc có một dòng trong tệp chỉ cho biết ánh xạ quy ước, không chứng tỏ dịch vụ đó đang thực sự chạy trên máy.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Loại Socket | Khóa tách kênh (Demultiplexing) | Ý nghĩa thực tế |
| --- | --- | --- |
| UDP | Bộ 2: `(IP đích, Port đích)` | 2 client khác IP gửi tới cùng cổng UDP server → vào chung 1 socket |
| TCP | Bộ 4: `(IP nguồn, Port nguồn, IP đích, Port đích)` | Mỗi kết nối TCP từ client tạo 1 socket riêng trên server |

| Dịch vụ | Giao vận | Cổng mặc định phía server |
| --- | --- | --- |
| HTTP | TCP | 80 |
| HTTPS | TCP | 443 |
| SSH | TCP | 22 |
| DNS | UDP/TCP | 53 |
| SMTP | TCP | 25 |
| FTP (điều khiển) | TCP | 21 |
| POP3 | TCP | 110 |
| DHCP | UDP | 67 (server), 68 (client) |
| TFTP | UDP | 69 |
| SNMP | UDP | 161 |
| RIP | UDP | 520 |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm TCP và UDP tách kênh giống nhau — chỉ có TCP mới phân biệt bằng đầy đủ bộ 4 (4-tuple).
- Nhầm dải Well-known Ports (`0–1023`, dành cho dịch vụ hệ thống chuẩn) với dải Ephemeral/Dynamic Ports (`49152–65535`, do hệ điều hành cấp tạm cho client).
- Nhầm DNS chỉ dùng UDP — DNS dùng UDP/TCP cùng cổng 53, TCP được dùng khi đáp ứng lớn, bị cắt ngắn hoặc truyền vùng.
- Cho rằng TCP và UDP không thể dùng trùng số cổng — chúng có không gian cổng riêng và được phân biệt bằng trường Protocol trong tiêu đề IP.
- Nhầm socket lắng nghe với socket kết nối: accept() tạo socket mới cho từng client, còn socket lắng nghe vẫn tiếp tục nhận kết nối mới.
- Nhầm cổng DHCP: server nghe trên UDP 67, client dùng UDP 68; đồng thời phân biệt FTP điều khiển TCP 21 với dữ liệu FTP chủ động truyền thống trên TCP 20.
- Cho rằng push luôn hiệu quả hơn pull — push có thể làm tràn đệm nhận nếu bên nhận xử lý chậm và không có kiểm soát luồng/áp lực ngược.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo bảng Mục 2, Socket TCP tách kênh (Demultiplexing) dựa trên thông tin nào?

- A. Chỉ dựa vào số cổng đích (Destination Port)
- B. Bộ 2: (IP đích, Port đích)
- C. Bộ 4: (IP nguồn, Port nguồn, IP đích, Port đích) **(Đáp án đúng)**
- D. Địa chỉ MAC nguồn và MAC đích
- *Giải thích:* TCP định danh mỗi kết nối bằng đầy đủ bộ 4 (4-tuple), còn UDP chưa kết nối chỉ dùng bộ 2 (IP đích, Port đích).

**Câu 2:** Số cổng (Port Number) ở Tầng Giao vận dài bao nhiêu bit và dải Well-known Ports nằm trong khoảng nào?

- A. $8$ bit; $0$–$255$
- B. $16$ bit; $0$–$1023$ **(Đáp án đúng)**
- C. $32$ bit; $1024$–$49151$
- D. $16$ bit; $49152$–$65535$
- *Giải thích:* Mục 1 nêu rõ: Port dài $16$ bit ($0..65535$), trong đó Well-known Ports là $0..1023$.

---

## Chuyên đề 3.2: UDP: cấu trúc, checksum và ứng dụng

- **Kế thừa:** Số cổng 16-bit và Internet Checksum bù 1 (Chặng 2).

### Bối cảnh tổng quan

Với cuộc gọi thoại VoIP, livestream hay truy vấn DNS ngắn ngủi, việc chờ bắt tay và truyền lại gói cũ chỉ làm tăng độ trễ vô ích. **UDP** chọn cách tối giản tối đa: không kết nối, Header cố định chỉ **8 byte** và giao gói ngay lập tức. Nắm vững bài học giúp bạn đọc nhanh Header UDP dạng Hex, tính đúng kích thước Payload và chọn đúng khi nào nên dùng UDP thay vì TCP.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. UDP (User Datagram Protocol) là giao thức không kết nối (không bắt tay), không đảm bảo tin cậy, không kiểm soát luồng/nghẽn → độ trễ thấp, tiêu đề cực gọn cố định **8 byte**.
2. 4 trường của Header UDP (mỗi trường 2 byte = 16 bit): Source Port (byte 1–2), Destination Port (byte 3–4), Length (byte 5–6, bằng 8 + độ dài Payload), Checksum (byte 7–8). Phần dữ liệu UDP bắt đầu từ **byte thứ 9**.
3. UDP Checksum tính trên 3 phần: Giả tiêu đề (Pseudo-header lấy IP nguồn/đích, Protocol=17, UDP Length từ tầng Mạng để chống giao nhầm máy), UDP Header và UDP Payload (bổ sung byte 0 nếu lẻ byte). Trên IPv4 checksum là tùy chọn, trên IPv6 là bắt buộc.
4. Ứng dụng phù hợp UDP: DNS, DHCP, SNMP, VoIP, Video Streaming, Game thời gian thực (ưu tiên tốc độ, chịu được mất vài gói nhỏ); ứng dụng cần tin cậy tuyệt đối (HTTP, FTP, SMTP, SSH, ngân hàng) dùng TCP.
5. **Quy trình Internet Checksum:** Chia dữ liệu cần tính thành các **từ 16 bit** rồi cộng theo phép cộng bù một. Mỗi khi phép cộng sinh **bit nhớ tràn** vượt quá bit 15, phải **gập bit nhớ đó trở lại và cộng vào bit thấp nhất**, lặp lại đến khi không còn tràn. Cuối cùng, **đảo toàn bộ 16 bit** của tổng để thu được trường `Checksum`.
6. **Khi UDP Checksum sai:** Bên nhận **loại bỏ/hủy datagram hỏng**, không chuyển dữ liệu đó cho ứng dụng. UDP **không gửi NACK** và **không tự yêu cầu truyền lại**; tùy hệ điều hành, lỗi có thể được báo/ghi nhận cho ứng dụng, còn việc khôi phục dữ liệu nếu cần phải do ứng dụng tự thực hiện.
7. **Hàng đợi nhận của socket UDP:** Mỗi socket UDP có **hàng đợi nhận riêng** để chứa các datagram đã đến đang chờ ứng dụng đọc. Mỗi lần nhận lấy **trọn một datagram**, nên UDP **giữ ranh giới bản tin**, không gộp hoặc tách dữ liệu như dòng byte. UDP không bảo đảm datagram đến đúng thứ tự đã gửi và không tự sắp xếp lại.
8. **Phân kênh UDP:** Một socket UDP chưa kết nối được xác định bởi cặp **(IP đích, cổng đích)**; các datagram từ nhiều IP/cổng nguồn khác nhau nhưng gửi tới cùng cặp đích này có thể vào cùng một socket. Điều này khác TCP, nơi một kết nối được phân biệt bằng **bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích)**.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header UDP (8 byte cố định) | Byte | Bit | Độ dài |
| --- | --- | --- | --- |
| `Source Port` | Byte 1–2 | Bit 0–15 | 16 bit |
| `Destination Port` | Byte 3–4 | Bit 16–31 | 16 bit |
| `Length` (Header + Payload) | Byte 5–6 | Bit 32–47 | 16 bit |
| `Checksum` | Byte 7–8 | Bit 48–63 | 16 bit |

Payload bắt đầu từ **byte thứ 9**; $\text{UDP Payload} = \text{UDP Length} - 8\text{ byte}$.

$\text{Checksum}=\overline{\text{fold}_{16}\left(\sum_i w_i\right)}$; bên nhận kiểm tra $\text{fold}_{16}\left(\sum_i w_i+\text{Checksum}\right)=\text{0xFFFF}$ nếu datagram không bị lỗi.

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên trừ 8 byte tiêu đề UDP khi tính kích thước phần dữ liệu (Payload) từ trường Length.
- Nhầm Checksum của UDP trên IPv6 là tùy chọn như IPv4 — trên **IPv6**, UDP Checksum là **bắt buộc** (vì IPv6 không còn Header Checksum ở tầng Mạng).
- Cho rằng UDP gửi NACK hoặc tự yêu cầu truyền lại khi checksum sai — thực tế UDP chỉ hủy datagram hỏng.
- Nhầm UDP là giao thức dòng byte như TCP — UDP giữ nguyên ranh giới của từng datagram khi ứng dụng nhận dữ liệu.
- Dùng bộ bốn của TCP để xác định socket UDP chưa kết nối — socket này được xác định bởi cặp IP đích và cổng đích.
- Chỉ cộng các từ 16 bit theo phép cộng thông thường mà quên gập bit nhớ tràn trở lại bit thấp nhất hoặc quên đảo toàn bộ bit của tổng cuối.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo Mục 2: Một gói UDP có trường `Length = 28` byte. Phần dữ liệu tải (UDP Payload) dài bao nhiêu byte và bắt đầu ở byte thứ mấy?

- A. $28$ byte, bắt đầu ở byte thứ $1$
- B. $20$ byte, bắt đầu ở byte thứ $9$ **(Đáp án đúng)**
- C. $20$ byte, bắt đầu ở byte thứ $8$
- D. $8$ byte, bắt đầu ở byte thứ $21$
- *Giải thích:* Header UDP cố định $8$ byte (byte 1–8) ⇒ $\text{Payload} = 28 - 8 = 20$ byte và bắt đầu từ byte thứ $9$.

**Câu 2:** Nhóm ứng dụng nào sau đây phù hợp với UDP hơn TCP?

- A. Truyền tệp FTP và giao dịch ngân hàng trực tuyến
- B. Quản trị từ xa SSH và gửi thư SMTP
- C. DNS, DHCP và gọi thoại VoIP thời gian thực **(Đáp án đúng)**
- D. Tải trang Web HTTPS cần đủ 100% byte
- *Giải thích:* Mục 1: UDP không bắt tay, trễ thấp nên phù hợp DNS, DHCP, VoIP, Video Streaming.

---

## Chuyên đề 3.3: TCP: segment, số thứ tự và cờ điều khiển

- **Sơ đồ minh họa trực quan (SVG trên web):** `tcp_header_handshake`
- **Kế thừa:** UDP Header và truyền theo luồng byte.

### Bối cảnh tổng quan

Khác với gọi thoại, khi tải một tệp phần mềm hay giao dịch ngân hàng thì thiếu hoặc đảo dù chỉ 1 byte cũng gây hỏng toàn bộ dữ liệu. **TCP** xây dựng một luồng byte tin cậy trên nền IP bằng cách đánh số thứ tự từng byte và gắn các cờ điều khiển (`SYN, ACK, FIN, RST, PSH, URG`). Bài học giúp bạn tính nhanh `Seq/Ack` và giải mã chiều dài TCP Header từ trường `Data Offset`.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. TCP là giao thức hướng kết nối, song công toàn phần (full-duplex), truyền dữ liệu theo **luồng byte có đánh số thứ tự**.
2. `Sequence Number (Seq)` là chỉ số của **byte dữ liệu đầu tiên** trong segment. `Acknowledgment Number (Ack)` là chỉ số của **byte tiếp theo đang mong đợi** (ACK tích lũy: Ack = $X$ nghĩa là đã nhận đủ mọi byte tới $X - 1$).
3. Trường `Data Offset` (4 bit) đo chiều dài TCP Header theo đơn vị **từ 4-byte** (tối thiểu $5 \times 4 = 20\text{ B}$, tối đa $15 \times 4 = 60\text{ B}$). Cổng nguồn nằm ở 16 bit đầu, cổng đích nằm ở 16 bit tiếp theo của 32 bit đầu tiên.
4. 6 cờ điều khiển chính: `SYN` (đồng bộ thiết lập), `ACK` (trường Ack hợp lệ), `FIN` (kết thúc gửi), `RST` (hủy kết nối tức thì), `PSH` (đẩy dữ liệu ngay lên ứng dụng không chờ đầy đệm), `URG` (chứa dữ liệu khẩn chỉ bởi Urgent Pointer).
5. **Delayed ACK:** Bên nhận có thể trì hoãn ACK trong thời gian ngắn để **gộp ACK tích lũy** cho segment tiếp theo hoặc **cõng ACK** (piggyback) vào dữ liệu chiều ngược lại, qua đó giảm số segment ACK thuần. Độ trễ không được vượt quá **500 ms**; nếu segment dữ liệu thứ hai đến trước khi hết thời gian chờ, bên nhận gửi ACK ngay thay vì tiếp tục trì hoãn.
6. **Đóng kết nối TCP:** Mỗi chiều truyền được đóng độc lập bằng `FIN`, và FIN tiêu tốn **1 số thứ tự**. Bên chủ động đóng gửi FIN rồi vào `FIN_WAIT_1`, nhận ACK của FIN thì chuyển sang `FIN_WAIT_2`, sau khi nhận FIN từ đối phương và gửi ACK cuối thì vào `TIME_WAIT`. Bên bị động nhận FIN thì vào `CLOSE_WAIT`, gửi FIN của mình rồi vào `LAST_ACK`, nhận ACK cuối thì chuyển sang `CLOSED`. Nếu ACK và FIN chiều ngược lại được gộp trong cùng một segment, quá trình đóng có thể chỉ gồm 3 segment thay vì 4.
7. **TIME_WAIT = $2 \times MSL$:** Trạng thái này nằm ở bên gửi ACK cuối, thường là bên chủ động đóng trước. Nếu ACK cuối bị mất, đối phương sẽ phát lại FIN và bên đang ở TIME_WAIT vẫn còn trạng thái để gửi lại ACK. Thời gian chờ này cũng giúp các segment trễ hoặc trùng lặp của kết nối cũ hết hạn trong mạng, tránh bị hiểu nhầm là dữ liệu của kết nối mới sử dụng lại cùng bộ bốn `(IP nguồn, cổng nguồn, IP đích, cổng đích)`.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header TCP (20 B cố định) | Byte | Bit | Ghi chú |
| --- | --- | --- | --- |
| `Source Port` / `Dest Port` | B1–2 / B3–4 | 0–15 / 16–31 | 16 bit mỗi trường |
| `Sequence Number` | Byte 5–8 | Bit 32–63 | 32 bit, chỉ số byte đầu tiên |
| `Acknowledgment Number` | Byte 9–12 | Bit 64–95 | 32 bit, byte tiếp theo mong đợi |
| `Data Offset` (4 bit) + Reserved | Byte 13 | Bit 96–99 | Hợp lệ $5..15$ ($\times 4 = 20..60\text{ B}$) |
| Cờ điều khiển (`URG, ACK, PSH, RST, SYN, FIN`) | Byte 14 | Bit 106–111 | 6 cờ chuẩn trong byte thứ 14 |
| `Receive Window (rwnd)` | Byte 15–16 | Bit 112–127 | 16 bit kiểm soát luồng |
| `Checksum` / `Urgent Pointer` | B17–18 / B19–20 | 128–143 / 144–159 | 16 bit mỗi trường |

**Ví dụ tính ACK chuẩn:** Nhận đủ 500 byte đầu (byte $1..500$) $\Rightarrow$ gửi `ACK = 501` (SYN/FIN tốn 1 số thứ tự ảo).

**Delayed ACK:** $T_{delay} \le 500\ ms$ | **TIME_WAIT:** $T_{wait}=2\times MSL$

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm TCP đánh số thứ tự theo từng gói tin (segment) — TCP đánh số theo từng **byte** trong luồng dữ liệu.
- Đổi nhầm nhị phân 16 bit cổng đích (ví dụ `0000 0000 0001 1001` $= 16 + 8 + 1 = 25$ → SMTP).
- Delayed ACK không có nghĩa là bên nhận chờ vô hạn hoặc segment đã bị mất; độ trễ ACK tối đa theo chuẩn là 500 ms.
- TIME_WAIT nằm ở bên gửi ACK cuối, thường là bên chủ động đóng trước, không mặc định nằm ở server.
- FIN tiêu tốn 1 số thứ tự, còn ACK thuần không tiêu tốn số thứ tự.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo bảng Mục 2: Trường `Data Offset` của TCP Header mang giá trị nhị phân `0111` ($= 7$). Chiều dài TCP Header bằng bao nhiêu byte?

- A. $7$ byte
- B. $14$ byte
- C. $20$ byte
- D. $28$ byte **(Đáp án đúng)**
- *Giải thích:* Chiều dài TCP Header $= \text{Data Offset} \times 4 = 7 \times 4 = 28$ byte.

**Câu 2:** Bên gửi truyền segment TCP có `Seq = 1000` mang $500$ byte dữ liệu. Nếu nhận trọn vẹn, bên nhận trả `Ack` bằng bao nhiêu?

- A. $1001$
- B. $1499$
- C. $1500$ **(Đáp án đúng)**
- D. $500$
- *Giải thích:* TCP đánh số theo từng byte: $\text{Ack} = \text{Seq} + \text{Payload} = 1000 + 500 = 1500$ (byte kế tiếp đang mong đợi).

---

## Chuyên đề 3.4: TCP: thiết lập và đóng kết nối

- **Sơ đồ minh họa trực quan (SVG trên web):** `tcp_header_handshake`
- **Kế thừa:** Cờ SYN, ACK, FIN và số thứ tự Seq/Ack.

### Bối cảnh tổng quan

Trước khi trao đổi dữ liệu tin cậy, hai đầu TCP cần thống nhất số thứ tự khởi đầu và trạng thái sẵn sàng — đó là lý do tồn tại **bắt tay 3 bước (3-way Handshake)**. Tương tự, khi kết thúc cũng cần đóng độc lập từng chiều (4 bước) và chờ `TIME_WAIT` để không bị gói trễ của phiên cũ làm nhiễu phiên mới. Học xong, bạn sẽ theo dõi chuẩn xác từng số `Seq/Ack` qua suốt vòng đời kết nối TCP.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Thiết lập kết nối bằng **Bắt tay 3 bước (3-way Handshake)**: (1) Client gửi `SYN` ($Seq = x$), (2) Server trả `SYN+ACK` ($Seq = y, Ack = x+1$), (3) Client gửi `ACK` ($Seq = x+1, Ack = y+1$, có thể mang kèm dữ liệu). SYN tiêu tốn 1 số thứ tự.
2. Đóng kết nối chuẩn (4 bước nửa-đóng): mỗi chiều tự đóng độc lập bằng cặp `FIN` → `ACK`. Cờ `FIN` cũng tiêu tốn 1 số thứ tự.
3. Sau khi gửi gói `ACK` cuối cùng đáp lại `FIN` của đối phương, bên chủ động đóng đi vào trạng thái **`TIME_WAIT` trong thời gian $2\text{MSL}$** (Maximum Segment Lifetime) để: (1) kịp gửi lại ACK cuối nếu ACK bị mất và đối phương gửi lại FIN, (2) đảm bảo mọi segment trễ của kết nối cũ biến mất khỏi mạng trước khi tái sử dụng cùng bộ 4 socket.
4. **Kết nối bán mở và SYN Cookies:** Thông thường, sau khi nhận `SYN`, server cấp phát trạng thái/hàng đợi cho kết nối bán mở ở trạng thái `SYN_RCVD` trong lúc chờ ACK bước ba, nên có thể bị làm cạn tài nguyên bởi SYN flood. Với **SYN Cookies**, server không lưu trạng thái này mà mã hóa thông tin cần thiết của kết nối vào số thứ tự $Seq=y$ của gói `SYN+ACK`; chỉ khi nhận ACK hợp lệ với $Ack=y+1$, server mới kiểm chứng cookie và tạo trạng thái kết nối.
5. **Cờ `RST`:** Dùng để **reset/hủy bỏ ngay** một kết nối hoặc từ chối một segment không hợp lệ, chẳng hạn segment thuộc kết nối không tồn tại, có số thứ tự không chấp nhận được, hoặc gửi tới cổng không có tiến trình lắng nghe. Khác với `FIN`, `RST` không thực hiện đóng kết nối mềm theo từng chiều; bên nhận `RST` hợp lệ sẽ hủy trạng thái kết nối tương ứng.
6. **`CLOSE_WAIT`:** Đây là trạng thái của bên bị động đóng sau khi đã nhận `FIN` và gửi `ACK` đáp lại. Kết nối đang ở trạng thái nửa-đóng và vẫn chờ ứng dụng cục bộ đóng socket; khi ứng dụng đóng, TCP mới gửi `FIN` theo chiều còn lại rồi chuyển sang `LAST_ACK`.
7. **SYN gửi tới cổng TCP đóng:** Nếu cổng đích không có tiến trình lắng nghe và không có kết nối tương ứng, máy đích thường đáp bằng `RST+ACK` với $Seq=0$ và $Ack=Seq_{SYN}+1$, vì cờ `SYN` tiêu tốn một số thứ tự.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Chuỗi cờ bắt tay 3 bước:** `SYN` → `SYN, ACK` → `ACK`.

**Trạng thái `TIME_WAIT`:** Thời lượng $= 2 \times \text{MSL}$ tại bên **chủ động đóng** kết nối.

**Cổng đóng nhận SYN:** $Seq_{SYN}=x \Rightarrow$ đáp `RST+ACK` với $Seq=0,\ Ack=x+1$.

**Đóng bị động:** nhận `FIN` → gửi `ACK` → `CLOSE_WAIT` → ứng dụng đóng socket → gửi `FIN` → `LAST_ACK`.

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên tăng `Ack` thêm 1 cho gói `SYN` và `FIN` dù phần payload bằng 0 byte.
- Nhầm cả hai bên đều vào trạng thái `TIME_WAIT` khi đóng kết nối — chỉ có bên **chủ động đóng** (bên gửi `FIN` trước và gửi `ACK` cuối) mới chờ $2\text{MSL}$.
- SYN Cookies không có nghĩa là server bỏ qua SYN: server vẫn gửi SYN+ACK, nhưng không cấp phát trạng thái cho kết nối bán mở trước khi ACK bước ba được kiểm chứng.
- Nhầm CLOSE_WAIT với TIME_WAIT: CLOSE_WAIT thuộc bên bị động đóng và chờ ứng dụng cục bộ đóng socket, còn TIME_WAIT thuộc bên chủ động đóng sau ACK cuối.
- Nhầm RST với FIN: RST hủy/reset kết nối ngay, không phải bước đóng mềm và không chờ trao đổi FIN/ACK hai chiều.
- Khi cổng đóng nhận SYN có Seq = x, gói RST+ACK dùng Ack = x + 1 chứ không phải Ack = x.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Trong bắt tay 3 bước TCP, Client gửi gói `SYN` có `Seq = 100` (0 byte payload). Gói `SYN+ACK` của Server sẽ mang giá trị `Ack` bằng bao nhiêu?

- A. $100$
- B. $101$ **(Đáp án đúng)**
- C. $0$
- D. $102$
- *Giải thích:* Bẫy Mục 3: Cờ `SYN` (và `FIN`) tiêu tốn $1$ số thứ tự ảo nên $\text{Ack} = 100 + 1 = 101$.

**Câu 2:** Bên chủ động đóng kết nối TCP đi vào trạng thái `TIME_WAIT` trong $2\text{MSL}$ nhằm mục đích chính nào?

- A. Tăng tốc độ truyền dữ liệu cho kết nối mới
- B. Kịp gửi lại ACK cuối nếu bị mất và để các segment trễ của kết nối cũ biến mất khỏi mạng **(Đáp án đúng)**
- C. Đợi Router cập nhật lại bảng định tuyến OSPF
- D. Giải phóng địa chỉ IP về lại máy chủ DHCP
- *Giải thích:* Mục 1 nêu rõ 2 lý do cốt lõi của trạng thái `TIME_WAIT` ($2\text{MSL}$) tại bên chủ động đóng.

---

## Chuyên đề 3.5: TCP: truyền tin cậy và ước lượng RTT

- **Kế thừa:** Cơ chế ARQ (Chặng 2) và RTT (Chặng 1).

### Bối cảnh tổng quan

Độ trễ trên Internet thay đổi từng giây: nếu đặt thời gian chờ truyền lại (`RTO`) quá ngắn sẽ gây gửi lại thừa, còn quá dài sẽ khiến mạng chậm chạp khi mất gói. Chuyên đề này trình bày cách TCP tự đo **RTT** theo trung bình động (RFC 6298) để chọn `RTO` thích nghi và dùng **Fast Retransmit** (3 DupACKs) để cứu gói mất sớm mà không cần chờ hết giờ.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. TCP kế thừa các nguyên lý **ARQ** (Stop-and-Wait gửi từng khung chờ ACK, Go-Back-N và Selective Repeat): dùng **ACK tích lũy** nhưng bên nhận thường đệm lại các segment đến sớm sai thứ tự; khi segment hỏng checksum thì âm thầm hủy bỏ.
2. Tình huống đến sai thứ tự (ví dụ bên nhận đang chờ gói/byte thứ $N$ nhưng không nhận được $N$ mà nhận được $N+1$): TCP **giữ tạm $N+1$ trong bộ đệm** và lập tức gửi lại **Duplicate ACK yêu cầu đúng $N$** (trong GBN sẽ hủy $N+1$). Khi nhận đủ **3 Duplicate ACKs**, bên gửi kích hoạt **Fast Retransmit** gửi lại ngay gói $N$ mà không chờ hết RTO.
3. Ước lượng RTT theo trung bình động hàm mũ (EWMA — RFC 6298) với $\alpha = 0{,}125, \beta = 0{,}25$: luôn tính `DevRTT` bằng giá trị `EstimatedRTT` **cũ** rồi mới cập nhật `EstimatedRTT` mới.
4. Delayed ACK cho phép bên nhận trì hoãn ngắn (không quá 500 ms) để gộp ACK hoặc piggyback dữ liệu chiều về nhằm giảm số gói ACK rỗng.
5. **Selective Repeat (SR) so với Go-Back-N (GBN):** SR đệm các gói đến sớm trong cửa sổ nhận và chỉ truyền lại gói bị mất hoặc hết hạn. GBN dùng ACK tích lũy, hủy gói đến sai thứ tự theo mô hình cổ điển; khi một gói bị mất, bên gửi phải truyền lại gói đó cùng mọi gói chưa được ACK phía sau trong cửa sổ.
6. **Cửa sổ trượt và pipelining:** Bên gửi được phép có nhiều gói/segment chưa nhận ACK cùng đang truyền trên đường, thay vì gửi một gói rồi chờ ACK như Stop-and-Wait. Nhờ đường truyền tiếp tục bận trong thời gian chờ ACK quay về, pipelining khắc phục hiệu năng thấp của Stop-and-Wait, đặc biệt khi RTT lớn so với thời gian truyền một gói.
7. **Nguyên tắc Karn/Partridge:** Không lấy `SampleRTT` từ segment đã truyền lại, vì ACK nhận được gây nhập nhằng: không biết nó đáp lại lần gửi đầu hay lần gửi lại. Đo từ lần gửi đầu có thể làm RTT bị ước lượng quá cao, còn đo từ lần gửi lại có thể làm RTT bị ước lượng quá thấp; chỉ dùng mẫu từ segment được truyền đúng một lần, trừ khi có cơ chế như TCP timestamp để phân biệt.
8. **Ý nghĩa của `DevRTT`:** `DevRTT` đo độ dao động của RTT quanh giá trị ước lượng, không đo RTT trung bình. Số hạng $4\cdot\text{DevRTT}$ tạo biên an toàn phía trên `EstimatedRTT`, giúp RTO không hết hạn giả khi RTT tạm thời cao hơn mức trung bình; RTT càng biến động thì biên này càng lớn, đổi lại việc phát hiện mất gói bằng timeout có thể chậm hơn.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Công thức RFC 6298 (theo đúng thứ tự tính):**

- $\text{DevRTT}_{\text{mới}} = (1 - \beta)\cdot\text{DevRTT}_{\text{cũ}} + \beta\cdot|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$
- $\text{EstimatedRTT}_{\text{mới}} = (1 - \alpha)\cdot\text{EstimatedRTT}_{\text{cũ}} + \alpha\cdot\text{SampleRTT}$
- $\text{RTO} = \text{EstimatedRTT}_{\text{mới}} + 4 \cdot \text{DevRTT}_{\text{mới}}$

**Hiệu năng Stop-and-Wait:** $U_{SW}=\dfrac{L/R}{RTT+L/R}$, trong đó $L$ là kích thước gói và $R$ là tốc độ truyền. Pipelining khai thác tốt đường truyền khi cửa sổ đủ lớn để không bị rỗi trong lúc chờ ACK, xấp xỉ $W_{\text{bit}}\gtrsim R\cdot RTT$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Dùng nhầm `EstimatedRTT` MỚI thay vì `EstimatedRTT` CŨ khi tính `DevRTT` — đây là lỗi tính lệch RTO phổ biến nhất!
- Nhầm Fast Retransmit chạy khi có đúng 1 hoặc 2 ACK trùng lặp — theo chuẩn TCP, bên gửi cần nhận đủ **3 Duplicate ACKs** (tức tổng cộng 4 gói ACK cùng một giá trị Ack) mới truyền lại nhanh.
- Nhầm SR truyền lại toàn bộ cửa sổ như GBN: SR chỉ truyền lại gói mất, còn GBN truyền lại gói mất và các gói chưa được ACK phía sau.
- Lấy `SampleRTT` từ segment đã truyền lại là vi phạm nguyên tắc Karn/Partridge vì ACK không cho biết nó thuộc lần truyền nào.
- `DevRTT` không phải phương sai hay độ lệch chuẩn của RTT; nó là trung bình động của độ lệch tuyệt đối giữa `SampleRTT` và `EstimatedRTT` cũ.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo công thức RFC 6298 ở Mục 2–3, khi có mẫu `SampleRTT` mới, ta tính `DevRTT` mới bằng giá trị `EstimatedRTT` nào?

- A. Dùng `EstimatedRTT` **cũ** trước khi cập nhật `EstimatedRTT` mới **(Đáp án đúng)**
- B. Phải tính `EstimatedRTT` mới trước rồi mới thay vào `DevRTT`
- C. Không cần dùng `EstimatedRTT`, chỉ lấy `SampleRTT / 4`
- D. Luôn đặt cố định `DevRTT = 0`
- *Giải thích:* Bẫy Mục 3: Theo đúng thứ tự RFC 6298, bước 1 phải tính $\text{DevRTT}_{\text{mới}}$ bằng $\text{EstimatedRTT}_{\text{cũ}}$.

**Câu 2:** Cơ chế Fast Retransmit trong TCP được kích hoạt ngay lập tức khi bên gửi nhận được tín hiệu nào?

- A. Đúng 1 gói ACK mới
- B. 3 gói ACK trùng lặp (Triple Duplicate ACKs) **(Đáp án đúng)**
- C. Cờ PSH từ máy nhận
- D. Gói ICMP Echo Reply
- *Giải thích:* Mục 1: Nhận 3 ACK trùng lặp kích hoạt Fast Retransmit truyền lại ngay segment bị mất mà không cần chờ hết RTO.

---

## Chuyên đề 3.6: TCP: kiểm soát luồng

- **Kế thừa:** Điều khiển luồng và bộ đệm nhận (Chặng 2).

### Bối cảnh tổng quan

Ngay cả khi đường truyền Internet hoàn toàn thông thoáng, một máy chủ tốc độ cao vẫn có thể làm tràn bộ nhớ của chiếc điện thoại nhận dữ liệu chậm hơn. Cơ chế **kiểm soát luồng qua cửa sổ `rwnd`** giúp bên nhận liên tục báo lại dung lượng đệm còn trống. Sau bài học, bạn sẽ tính ngay được số byte tối đa được gửi thêm và hiểu cách TCP tránh bế tắc khi `rwnd = 0`.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Kiểm soát luồng (Flow Control) bảo vệ **bộ đệm bên nhận** khỏi bị tràn (khác với Kiểm soát tắc nghẽn bảo vệ mạng trung gian).
2. Bên nhận quảng bá dung lượng bộ đệm còn trống trong trường `rwnd` (Receive Window / Advertised Window) ở mọi TCP header gửi về: $\text{rwnd} = \text{RcvBuffer} - (\text{LastByteRcvd} - \text{LastByteRead})$.
3. Bên gửi phải duy trì lượng dữ liệu đang bay chưa được ACK thỏa mãn: $\text{LastByteSent} - \text{LastByteAcked} \le \text{rwnd}$.
4. Khi bên nhận báo `rwnd = 0`, bên gửi dừng gửi dữ liệu nhưng vẫn định kỳ gửi gói thăm dò 1 byte (Persist Timer / Zero Window Probe) để tránh bế tắc (deadlock) nếu gói cập nhật mở lại cửa sổ bị mất. Thuật toán Nagle và giải pháp Clark khắc phục hội chứng cửa sổ ngớ ngẩn (Silly Window Syndrome).
5. **Nagle (phía gửi) và Clark (phía nhận) chống Silly Window Syndrome:** Nagle gửi ngay segment nhỏ đầu tiên, sau đó gom các dữ liệu nhỏ tiếp theo trong bộ đệm gửi cho đến khi nhận được ACK hoặc tích đủ một `MSS`, tránh phát nhiều segment vụn. Ngược lại, Clark không quảng bá ngay mỗi khoảng trống nhỏ vừa giải phóng; bên nhận chờ đến khi có thể mở cửa sổ ít nhất một `MSS` hoặc khoảng một nửa `RcvBuffer` rồi mới gửi cập nhật cửa sổ.
6. **Giới hạn trường Window 16 bit:** Không có Window Scale, giá trị quảng bá tối đa là $2^{16}-1=65535$ byte, tức khoảng $64$ KB dữ liệu chưa ACK được phép đang bay trong mỗi RTT, nên thông lượng bị chặn ở khoảng $65535/\text{RTT}$ byte/s dù băng thông đường truyền còn lớn. Tùy chọn Window Scale thương lượng khi thiết lập kết nối dùng Shift Count tối đa $14$, cho cửa sổ hiệu dụng tối đa $65535\times2^{14}=1073725440$ byte, khoảng $1$ GB.
7. **Không được thu nhỏ cửa sổ đã quảng bá:** Bờ phải của cửa sổ nhận là $\text{ACK lũy tích}+\text{rwnd}$; các byte nằm trước bờ phải này đã được cấp phép cho bên gửi. Bên nhận không được dịch bờ phải lùi sang trái trong quảng bá sau, kể cả khi bộ đệm trở nên chật hơn, vì bên gửi có thể đã truyền các byte thuộc phần bị thu hồi. Giá trị `rwnd` có thể giảm khi ACK tăng tương ứng, miễn là bờ phải không lùi.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Quy tắc cửa sổ nhận:** $\text{Số byte gửi thêm tối đa} = \text{rwnd} - \text{Số byte đang bay chưa ACK}$.

**Window Scale:** $\text{rwnd thực tế} = \text{Window thô} \times 2^{\text{Shift Count}}$.

**Trần thông lượng không Window Scale:** $\text{Throughput}_{\max}\approx\dfrac{65535\ \text{byte}}{\text{RTT}}$; **cửa sổ tối đa có Window Scale:** $65535\times2^{14}\approx1$ GB.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm lẫn mục đích của Kiểm soát luồng (bảo vệ máy nhận qua `rwnd`) với Kiểm soát tắc nghẽn (bảo vệ mạng lõi qua `cwnd`).
- Quên cơ chế Zero Window Probe (Persist Timer): khi `rwnd = 0`, bên gửi không được im lặng vô thời hạn mà vẫn thăm dò 1 byte định kỳ để không bị deadlock.
- Đảo vai trò Nagle và Clark: Nagle gom dữ liệu nhỏ ở phía gửi, còn Clark trì hoãn quảng bá khoảng trống nhỏ ở phía nhận.
- $65535$ byte là lượng tối đa đang bay trong một RTT khi chưa có Window Scale, không phải giới hạn $64$ KB mỗi giây.
- Không kết luận cửa sổ bị thu nhỏ chỉ vì `rwnd` giảm; phải kiểm tra bờ phải $\text{ACK}+\text{rwnd}$ có dịch lùi hay không.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo Mục 2: Bên nhận quảng bá `rwnd = 4000` byte và bên gửi đang có $1500$ byte đang bay chưa được ACK. Bên gửi được phép gửi thêm tối đa bao nhiêu byte?

- A. $5500$ byte
- B. $4000$ byte
- C. $2500$ byte **(Đáp án đúng)**
- D. $1500$ byte
- *Giải thích:* Số byte gửi thêm tối đa $= \text{rwnd} - \text{đang bay} = 4000 - 1500 = 2500$ byte.

**Câu 2:** Khi bên nhận báo `rwnd = 0`, bên gửi xử lý thế nào để tránh bế tắc (deadlock) nếu gói mở lại cửa sổ bị mất?

- A. Đóng ngay kết nối TCP bằng cờ RST
- B. Định kỳ gửi gói thăm dò 1 byte (Zero Window Probe / Persist Timer) **(Đáp án đúng)**
- C. Bỏ qua `rwnd = 0` và tiếp tục gửi toàn tốc độ
- D. Chuyển sang giao thức UDP
- *Giải thích:* Mục 1 nêu rõ: Bên gửi dùng Persist Timer gửi gói thăm dò 1 byte định kỳ để hỏi lại kích thước `rwnd` mới.

---

# Chương 4: Tầng Mạng, IP, Định tuyến & IPsec

- **Tên chương trong hệ thống:** Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 5 sách `MMT.pdf` (Tầng Mạng, gồm mục 5.7 IPsec)
- **Số chuyên đề:** 7
- **Kế thừa:** Kế thừa Chương 1 & 3 về địa chỉ IP đầu–cuối, trường Protocol (6=TCP, 17=UDP) và cơ chế đóng gói Packet.

## Tóm tắt chương

Làm chủ vị trí bit/byte Header IPv4 (20–60 B) và IPv6 (40 B cố định, Next Header byte 7 / bit 48–55), quy tắc rút gọn IPv6, chia Subnet/VLSM tối ưu cho phòng máy (5/10/100/1000 máy & 3 LAN), Default Gateway/Broadcast, hoạt động Router, định tuyến tĩnh/động (Bellman-Ford, RIP, OSPF) và bảo mật tầng mạng IPsec (AH/ESP, Transport/Tunnel, SA/SP).

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Dạng bài Tầng Mạng | Công thức / Bố cục nhanh | Ví dụ chuẩn đề thi |
| --- | --- | --- |
| Header IPv4 (20 B cơ bản) | B1 Ver+HLEN · B3–4 TotalLen · B9 TTL · B10 Protocol · B11–12 Checksum | `HLEN=8` $\Rightarrow 32\text{ B}$; Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |
| Header IPv6 (40 B cố định) | B1–4 Ver/TC/Flow · B5–6 PayloadLen · **B7 Next Header** · B8 Hop Limit | `Next Header` nằm ở **byte 7 (bit 48–55)** |
| Chọn Subnet tối ưu ($H$ máy) | Tìm $h$ nhỏ nhất: $2^h - 2 \ge H \Rightarrow /(32-h)$ | 5→`/29`, 10→`/28`, 100→`/25`, 1000→`/22` |
| Phân mảnh IPv4 (Offset) | $\text{Offset} = \text{Byte đầu mảnh} / 8$ | Mảnh 1 tải $552\text{ B} \Rightarrow$ mảnh 2 Offset $= 69$ |
| Bảo mật tầng mạng IPsec | `AH` (51): xác thực · `ESP` (50): mã hóa + xác thực | Transport (giữa 2 host) vs Tunnel (VPN qua 2 gateway) |

---

## Chuyên đề 4.1: Tổng quan tầng mạng & chuyển tiếp

- **Sơ đồ minh họa trực quan (SVG trên web):** `routing_vs_forwarding`
- **Kế thừa:** Chặng 1–2: Chuyển mạch Datagram, địa chỉ IP vs MAC.

### Bối cảnh tổng quan

Tầng Liên kết chỉ lo đưa khung giữa hai thiết bị kề nhau, nhưng để dữ liệu vượt qua hàng chục mạng khác nhau từ Việt Nam sang Mỹ thì cần **Tầng Mạng (IP)** và các Router. Bài học mở đầu Chặng 3 phân tách rạch ròi hai công việc cốt lõi của Router: **Định tuyến (lập bản đồ)** và **Chuyển tiếp (đẩy gói ra cổng)**, kèm vòng lặp xử lý TTL và Checksum tại mỗi chặng.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Giao thức IPv4 hoạt động theo mô hình Datagram: không kết nối (connectionless) và nỗ lực tối đa (best-effort), không bảo đảm thứ tự hay chống mất gói.
2. Phân biệt 2 chức năng cốt lõi: Định tuyến (Routing — mặt phẳng điều khiển, dùng thuật toán tính toán tuyến tốt nhất toàn mạng để xây bảng định tuyến) và Chuyển tiếp (Forwarding — mặt phẳng dữ liệu, thao tác cục bộ tại router đọc IP đích và đẩy gói ra đúng cổng ra).
3. Phân phối trực tiếp (Direct Delivery) xảy ra khi nguồn và đích cùng mạng con (không qua router trung gian); Phân phối gián tiếp (Indirect Delivery) phải chuyển qua một hoặc nhiều router (Next-hop).
4. Kỹ thuật Next-hop method chỉ lưu địa chỉ chặng kế tiếp thay vì toàn bộ danh sách các router trên đường đi (Route method), giúp bảng định tuyến cực gọn. Khi không khớp tuyến nào (kể cả Default Route `0.0.0.0/0`), router hủy gói và gửi ICMP Destination Unreachable về nguồn.
5. **Các trường hợp router hủy gói:** Router có thể hủy gói khi **hàng đợi tràn**, **Header Checksum sai** hoặc **không tìm thấy tuyến** tới mạng đích. Riêng gói IPv4 lớn hơn MTU của liên kết ra nhưng có $DF=0$ thì được **phân mảnh để chuyển tiếp**, không bị hủy chỉ vì vượt MTU.
6. **Ping:** Lệnh `ping` gửi bản tin **ICMP Echo Request** tới máy đích; nếu máy đích tới được và xử lý ICMP, nó phản hồi bằng **ICMP Echo Reply**. Cơ chế này dùng để kiểm tra khả năng tới đích, đồng thời đo thời gian khứ hồi và tỉ lệ mất gói.
7. **Vai trò của ICMP:** IPv4 là giao thức best-effort, không tự báo lỗi hay bảo đảm giao gói. ICMP là giao thức đồng hành giúp IP **báo cáo lỗi** như không tới được đích hoặc hết TTL, đồng thời hỗ trợ **truy vấn và chẩn đoán** như Echo Request/Reply. ICMP chỉ thông báo tình trạng, không làm IP trở thành giao thức tin cậy và không tự truyền lại gói.
8. **Chuyển mạch mạch ảo:** Khi thiết lập kết nối, mạng chọn một **tuyến cố định** và cài trạng thái chuyển tiếp tại các nút trên tuyến. Gói tin mang nhãn **VCI** ngắn; VCI chỉ có ý nghĩa **cục bộ trên từng liên kết** và được tra trong bảng chuyển tiếp, thường theo cặp cổng vào–VCI vào, để xác định cổng ra và VCI mới.
9. **Xử lý IP tại máy nhận:** Máy đích kiểm tra **Header Checksum** và hủy gói nếu sai. Nếu gói bị phân mảnh, máy đích **tái lắp các mảnh** thành datagram hoàn chỉnh; sau đó dùng trường `Protocol` để chuyển payload lên đúng giao thức tầng trên, chẳng hạn TCP, UDP hoặc ICMP.
10. **Không gửi ICMP error trong một số trường hợp:** Không tạo bản tin lỗi ICMP để đáp lại một **bản tin lỗi ICMP khác**, một **mảnh không phải mảnh đầu tiên**, hoặc gói có địa chỉ đích **multicast/broadcast**. Quy tắc này tránh vòng lặp báo lỗi và bão ICMP do nhiều máy cùng phản hồi.
11. **Địa chỉ IP của router:** Mỗi giao diện router nối vào một mạng IP riêng cần có một **địa chỉ IP thuộc mạng đó**. Vì vậy, router thường có nhiều địa chỉ IP, mỗi địa chỉ gắn với một giao diện và mạng trực tiếp kết nối tương ứng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Vòng lặp xử lý tại Router IPv4:** Kiểm tra Header Checksum → Giảm `TTL` đi 1 (nếu $=0$ hủy + gửi ICMP Time Exceeded) → Tra bảng định tuyến theo **LPM** → Tính lại Header Checksum → Đóng khung Layer 2 mới với MAC Next-hop.

**Mốc nhớ nhanh:** ICMP Echo Request/Reply có Type lần lượt là $8/0$; trường `Protocol` của IPv4: ICMP $=1$, TCP $=6$, UDP $=17$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm lẫn giữa Định tuyến (Routing — toàn cục, xây bảng) và Chuyển tiếp (Forwarding — cục bộ, tra bảng đẩy gói).
- Quên rằng khi Router giảm `TTL` đi 1 thì cũng bắt buộc phải tính lại `Header Checksum` của gói IPv4.
- Gói vượt MTU không phải lúc nào cũng bị hủy: với IPv4 và $DF=0$ thì phân mảnh; chỉ khi $DF=1$ router mới hủy gói và gửi ICMP Fragmentation Needed.
- Không nhận được Echo Reply chưa chắc máy đích đã tắt, vì ICMP có thể bị lọc bởi tường lửa hoặc chính sách mạng.
- ICMP báo lỗi và hỗ trợ chẩn đoán nhưng không bảo đảm giao gói, không sửa lỗi và không tự truyền lại dữ liệu.
- VCI không phải địa chỉ đích toàn cục; nó chỉ có ý nghĩa cục bộ trên từng liên kết và có thể thay đổi sau mỗi nút chuyển mạch.
- Router không chỉ có một địa chỉ IP cho toàn thiết bị; mỗi giao diện thuộc một mạng riêng thường có địa chỉ IP riêng thuộc mạng đó.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo Mục 1, sự khác biệt cốt lõi giữa Định tuyến (Routing) và Chuyển tiếp (Forwarding) là gì?

- A. Routing là thao tác cục bộ đẩy gói ra cổng; Forwarding là thuật toán tìm đường toàn mạng
- B. Routing xây dựng bảng định tuyến toàn cục; Forwarding tra bảng cục bộ để đẩy gói ra đúng cổng **(Đáp án đúng)**
- C. Routing chạy ở Tầng 2; Forwarding chạy ở Tầng 4
- D. Hai thuật ngữ hoàn toàn đồng nghĩa
- *Giải thích:* Routing thuộc mặt phẳng điều khiển (tính toán đường đi, lập bảng), còn Forwarding thuộc mặt phẳng dữ liệu (tra bảng đẩy gói cục bộ).

**Câu 2:** Khi Router nhận gói IPv4 mà giảm TTL xuống bằng 0, Router xử lý thế nào theo vòng lặp Mục 2?

- A. Đặt lại TTL = 64 rồi chuyển tiếp tiếp
- B. Hủy gói tin và gửi thông báo ICMP Time Exceeded về địa chỉ nguồn **(Đáp án đúng)**
- C. Phát tràn gói tin ra mọi cổng
- D. Lưu gói tin vào bộ đệm cho tới khi có đường mới
- *Giải thích:* Vòng lặp Mục 2: giảm TTL đi 1, nếu bằng 0 thì hủy gói để chống lặp vô hạn và gửi ICMP Time Exceeded về nguồn.

---

## Chuyên đề 4.2: Địa chỉ IPv4 & phân lớp

- **Sơ đồ minh họa trực quan (SVG trên web):** `ipv4_classes_cidr`
- **Kế thừa:** Hệ nhị phân 8-bit (0–255) và phân cấp mạng–máy.

### Bối cảnh tổng quan

Để định danh duy nhất hàng tỉ thiết bị trên toàn cầu và giúp Router tìm đường nhanh thay vì lưu từng máy riêng lẻ, **địa chỉ IPv4 32-bit** được chia thành phần mạng và phần máy. Học xong bài này, bạn sẽ nhận diện ngay lớp A/B/C/D/E chỉ từ octet đầu tiên, thuộc lòng 3 dải Private IP (RFC 1918) và ý nghĩa các địa chỉ đặc biệt như `0.0.0.0`, `127.0.0.1`, `255.255.255.255`.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Địa chỉ IPv4 dài 32 bit ($2^{32} \approx 4{,}29$ tỉ địa chỉ), chia thành 4 octet thập phân có dấu chấm (mỗi octet $0..255$, không viết số 0 vô nghĩa ở đầu).
2. Phân lớp IPv4 truyền thống (Classful) nhận diện qua các bit đầu của octet thứ nhất: Lớp A (`0...`: 0–127, `/8`), Lớp B (`10...`: 128–191, `/16`), Lớp C (`110...`: 192–223, `/24`), Lớp D Multicast (`1110...`: 224–239), Lớp E Dự phòng (`1111...`: 240–255).
3. 3 dải IP riêng (Private IP — RFC 1918, không định tuyến công cộng trên Internet): `10.0.0.0/8`, `172.16.0.0/12` (172.16.0.0–172.31.255.255), `192.168.0.0/16`.
4. Các địa chỉ đặc biệt: `0.0.0.0/32` (chính máy này khi chưa có IP; tuyến mặc định là `0.0.0.0/0`), `127.0.0.0/8` (Loopback kiểm tra nội bộ), `255.255.255.255/32` (Limited Broadcast — chỉ lan trong LAN cục bộ, không bao giờ đi qua Router), và **Default Gateway** (địa chỉ IP giao diện Router nội bộ nơi máy trạm gửi gói khi đích nằm ngoài subnet của mình).
5. **Địa chỉ mạng và broadcast theo CIDR:** Với tiền tố `/p`, địa chỉ mạng thu được bằng phép **AND** giữa IP và subnet mask, tức giữ nguyên `p` bit đầu và đặt các bit host còn lại bằng 0; địa chỉ broadcast giữ nguyên phần tiền tố và đặt mọi bit host bằng 1. Khi tiền tố không trùng ranh giới octet, octet chứa ranh giới được chia thành các khối có kích thước $2^{8-k}$, trong đó $k$ là số bit mạng trong octet đó.
6. **Ranh giới subnet /9 và /12:** `/9` có mask `255.128.0.0`, octet thứ hai chỉ nhận các mốc `0` hoặc `128`; ví dụ `10.200.5.4/9` thuộc mạng `10.128.0.0` và có broadcast `10.255.255.255`. `/12` có mask `255.240.0.0`, octet thứ hai tăng theo bội số của `16`; ví dụ `172.20.5.4/12` thuộc mạng `172.16.0.0` và có broadcast `172.31.255.255`.
7. **Link-Local/APIPA:** Dải `169.254.0.0/16` là địa chỉ **Link-Local** đặc biệt. Khi máy được cấu hình dùng DHCP nhưng không nhận được phản hồi từ máy chủ DHCP, hệ điều hành có thể tự cấp một địa chỉ APIPA trong dải này để giao tiếp trong cùng liên kết cục bộ. Địa chỉ APIPA không phải IP công cộng, không được định tuyến trên Internet và router không chuyển tiếp gói tin dùng địa chỉ này sang mạng khác; do đó `169.254.1.1/16` phải bị loại khi câu hỏi yêu cầu địa chỉ IP công cộng hoặc địa chỉ có thể định tuyến trên Internet.
8. **Mục đích của CIDR:** CIDR dùng độ dài tiền tố linh hoạt thay cho các lớp cố định, cho phép cấp khối địa chỉ sát nhu cầu thực tế, giảm lãng phí địa chỉ và hạn chế cạn kiệt IPv4. Các khối liên tục, căn chỉnh đúng ranh giới còn có thể được **gộp tuyến** thành một tiền tố ngắn hơn, giúp thu nhỏ bảng định tuyến và giảm số mục router phải lưu trữ, xử lý.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Lớp | Bit đầu | Octet 1 | Mask mặc định | Vai trò |
| --- | --- | --- | --- | --- |
| A | `0` | `0 – 127` | `255.0.0.0` (/8) | Unicast mạng rất lớn |
| B | `10` | `128 – 191` | `255.255.0.0` (/16) | Unicast mạng vừa |
| C | `110` | `192 – 223` | `255.255.255.0` (/24) | Unicast mạng nhỏ |
| D | `1110` | `224 – 239` | Không có | **Multicast** |
| E | `1111` | `240 – 255` | Không có | Nghiên cứu / dự phòng |

**Công thức CIDR:** Địa chỉ mạng $= IP \mathbin{\&} Mask$; Broadcast $=$ địa chỉ mạng với mọi bit host bằng 1; kích thước khối tại octet ranh giới $=2^{8-k}$. Ví dụ gộp tuyến: `192.168.0.0/24` đến `192.168.3.0/24` có thể gộp thành `192.168.0.0/22` nếu đủ bốn khối liên tục và căn chỉnh đúng.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm `172.32.x.x` là Private IP — dải Private lớp B chỉ đến `172.31.255.255` (`/12`)!
- Quên loại trừ địa chỉ Network (phần host toàn 0) và Broadcast (phần host toàn 1) khi chọn địa chỉ gán hợp lệ cho Host.
- Không xác định mạng /9 hoặc /12 theo ranh giới octet: /9 chia octet thứ hai thành khối 128, còn /12 chia thành khối 16.
- Thấy địa chỉ 169.254.x.x thường là dấu hiệu máy không nhận được DHCP; đây là APIPA/Link-Local, không phải Private IP RFC 1918 hay IP công cộng.
- CIDR không chỉ dùng để chia subnet nhỏ hơn mà còn để cấp phát linh hoạt và gộp nhiều tuyến thành một tiền tố ngắn hơn.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Dựa vào bảng phân lớp Mục 2, địa chỉ IPv4 `225.10.20.30` thuộc lớp nào và dùng cho mục đích gì?

- A. Lớp B — Unicast mạng vừa
- B. Lớp C — Unicast mạng nhỏ
- C. Lớp D — Multicast **(Đáp án đúng)**
- D. Lớp E — Dự phòng
- *Giải thích:* Octet đầu $225$ nằm trong dải $224$–$239$ (bit đầu `1110`) ⇒ Lớp D dùng cho Multicast.

**Câu 2:** Trong các địa chỉ sau, địa chỉ nào KHÔNG thuộc dải Private IP (RFC 1918)?

- A. `10.25.0.1`
- B. `172.20.5.10`
- C. `172.32.1.5` **(Đáp án đúng)**
- D. `192.168.100.1`
- *Giải thích:* Bẫy Mục 3: Dải Private lớp B là `172.16.0.0 – 172.31.255.255` nên `172.32.1.5` là Public IP!

---

## Chuyên đề 4.3: CIDR, chia mạng con & VLSM

- **Sơ đồ minh họa trực quan (SVG trên web):** `ipv4_classes_cidr`
- **Kế thừa:** Địa chỉ IPv4 32-bit và lũy thừa của 2 ($2^0..2^{10}$).

### Bối cảnh tổng quan

Cách chia lớp A/B/C cứng nhắc gây lãng phí địa chỉ IPv4 khủng khiếp — một công ty cần 500 máy phải lấy cả khối lớp B 65.534 IP. **CIDR, Subnetting và VLSM** giải quyết triệt để bằng cách cắt ranh giới mạng/host linh hoạt theo từng bit. Đây là chuyên đề *chiếm tỉ trọng bài tập cao nhất* trong đề thi Mạng máy tính, giúp bạn tính nhanh Network, Broadcast, số host và gộp tuyến.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. CIDR bỏ ranh giới lớp A/B/C cứng nhắc bằng ký hiệu tiền tố `/n` ($n$ bit 1 bên trái làm phần mạng, $h = 32 - n$ bit 0 bên phải làm phần host). Điều kiện khối CIDR hợp lệ: số địa chỉ là $N = 2^h$ và địa chỉ bắt đầu phải chia hết cho $N$.
2. Chia đều thành ít nhất $S$ mạng con: mượn $b$ bit sao cho $2^b \ge S$ (chọn $b$ nhỏ nhất). Mặt nạ mới là `/(n + b)`. Số host khả dụng mỗi mạng con là $2^h - 2$ (trừ Network ID và Broadcast; riêng liên kết point-to-point RFC 3021 có thể dùng `/31`).
3. VLSM (Variable Length Subnet Mask): Luôn sắp xếp nhu cầu các mạng con theo thứ tự **từ LỚN ĐẾN NHỎ**, cấp khối nhỏ nhất thỏa mãn $2^h \ge \text{Nhu cầu}$ (hoặc $2^h - 2 \ge \text{Host}$) liên tiếp nhau để không bị chồng lấn biên.
4. Tổng hợp tuyến (Route Summarization / Supernetting): Đổi các mạng cần gộp sang nhị phân, tìm đúng $p$ bit giống hệt nhau liên tiếp từ trái sang phải → địa chỉ gộp là phần chung đó với tiền tố `/p` (gộp 4 mạng `/24` liên tiếp từ bội của 4 giảm tiền tố đi $\log_2 4 = 2$ thành `/22`).
5. **Đổi nhị phân sang thập lục phân:** Nhóm các bit thành từng cụm **4 bit** từ phải sang trái, bổ sung số 0 ở phía trái nếu cụm cuối chưa đủ 4 bit; mỗi cụm tương ứng với đúng một chữ số thập lục phân. Các giá trị từ 0 đến 9 giữ nguyên, còn 10–15 lần lượt viết là A–F. Ví dụ: $0000_2=0$, $1001_2=9$, $1010_2=\text{A}$ và $1111_2=\text{F}$.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Tiền tố | Octet cuối Mask | Bước nhảy (Block) | Tổng IP | Host khả dụng |
| --- | --- | --- | --- | --- |
| `/24` (`/16`) | `0` | `256` (1 ở octet kế) | 256 | 254 |
| `/25` (`/17`) | `128` | `128` | 128 | 126 |
| `/26` (`/18`) | `192` | `64` | 64 | 62 |
| `/27` (`/19`) | `224` | `32` | 32 | 30 |
| `/28` (`/20`) | `240` | `16` | 16 | 14 |
| `/29` (`/21`) | `248` | `8` | 8 | 6 |
| `/30` (`/22`) | `252` | `4` | 4 | 2 |

**Quy tắc tìm nhanh Network & Broadcast tại octet bị cắt:** Lấy giá trị octet chia cho `Block` lấy phần nguyên nhân lại với `Block` ra **Network**; cộng `Block - 1` ra **Broadcast**!

**Bảng chọn Subnet tối ưu cho phòng máy ($2^h - 2 \ge H$):** **5 máy** → $h=3$ (`/29`, 6 host) · **10 máy** → $h=4$ (`/28`, 14 host) · **100 máy** → $h=7$ (`/25`, 126 host) · **1000 máy** → $h=10$ (`/22`, 1022 host). Chia **3 mạng LAN** từ 1 mạng gốc → mượn $b=2$ bit ($2^2 = 4 \ge 3$).

**Nhị phân → thập lục phân:** $0000=0$, $0001=1$, $0010=2$, $0011=3$, $0100=4$, $0101=5$, $0110=6$, $0111=7$, $1000=8$, $1001=9$, $1010=\text{A}$, $1011=\text{B}$, $1100=\text{C}$, $1101=\text{D}$, $1110=\text{E}$, $1111=\text{F}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm tổng số địa chỉ ($2^h$) với số Host khả dụng ($2^h - 2$) — cần 15 host phải dùng `/27` (30 host), KHÔNG dùng `/28` (chỉ có $16-2=14$ host!).
- Nhầm vị trí octet bị cắt với tiền tố `/15` (cắt octet 2: `255.254.0.0`) hay `/20` (cắt octet 3, Block $= 16$: `255.255.240.0`).
- Khi đổi nhị phân sang thập lục phân, phải nhóm 4 bit từ phải sang trái; nếu nhóm từ trái hoặc quên bổ sung số 0 ở đầu, kết quả có thể sai.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tra nhanh bảng Mục 2: Mạng con `192.168.10.64/27` có bước nhảy (Block Size) và số Host khả dụng lần lượt là bao nhiêu?

- A. Block $= 16$, $14$ host
- B. Block $= 32$, $30$ host **(Đáp án đúng)**
- C. Block $= 32$, $32$ host
- D. Block $= 64$, $62$ host
- *Giải thích:* Tiền tố `/27` còn $h = 32 - 27 = 5$ bit host ⇒ Block $= 2^5 = 32$, số host khả dụng $= 32 - 2 = 30$.

**Câu 2:** Để cấp đủ tối thiểu $15$ máy trạm khả dụng và tiết kiệm IP nhất, nên chọn tiền tố nào?

- A. `/28`
- B. `/27` **(Đáp án đúng)**
- C. `/26`
- D. `/29`
- *Giải thích:* Bẫy Mục 3: `/28` chỉ có $16 - 2 = 14$ host (thiếu 1 host), nên phải chọn `/27` ($30$ host khả dụng).

---

## Chuyên đề 4.4: Header IPv4 & phân mảnh

- **Sơ đồ minh họa trực quan (SVG trên web):** `ipv4_header_fragmentation`
- **Kế thừa:** MTU (Chặng 1) và phép tính byte/bit.

### Bối cảnh tổng quan

Một gói tin IPv4 kích thước lớn khi đi vào liên kết có **MTU nhỏ hơn** sẽ không thể chui lọt nguyên khối — Router buộc phải cắt gói thành nhiều mảnh nhỏ và để máy đích lắp ráp lại. Chuyên đề này giúp bạn giải mã các trường then chốt trong Header IPv4 (`HLEN`, `Total Length`, `TTL`, `Protocol`) và làm chủ quy tắc tính `MF`, `Fragment Offset` (chia 8).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Header IPv4 tối thiểu 20 byte (`HLEN = 5`, đơn vị là từ 4-byte) và tối đa 60 byte (`HLEN = 15`, tối đa 40 byte Options). Nếu 4 bit đầu là `0100` (=4, IPv4) mà 4 bit HLEN nhỏ hơn 5 (như `0010` = 2) thì gói tin lỗi và bị hủy ngay.
2. Trường `Total Length` (16 bit) là tổng kích thước gói IP (Header + Payload). Trường `Protocol` cho biết giao thức tầng trên: `1` = ICMP, `6` = TCP, `17` = UDP. Trường `TTL` giảm 1 sau mỗi router để chống lặp vô hạn.
3. Phân mảnh IPv4 dựa trên 3 trường: `Identification` (giống nhau cho mọi mảnh cùng gói gốc), `Flags` (`DF` = Don't Fragment, `MF` = 1 nếu còn mảnh sau và `MF` = 0 ở mảnh cuối cùng), và `Fragment Offset` (tính bằng đơn vị **8 byte**).
4. Kích thước phần dữ liệu (Payload) của mọi mảnh trước mảnh cuối bắt buộc phải là **bội số của 8 byte** (không vượt quá $\text{MTU} - \text{Header}$).
5. **Header Checksum tính riêng cho từng mảnh:** Trong cùng một lần phân mảnh, mọi mảnh giữ nguyên `Identification`, `TTL` (sau khi router đã giảm 1 cho chặng này), địa chỉ IP nguồn và IP đích; nhưng `Total Length`, cờ `MF` và `Fragment Offset` thay đổi theo từng mảnh nên `Header Checksum` phải được **tính lại riêng cho header của mỗi mảnh**, không sao chép từ gói gốc hay mảnh khác.
6. **DF = 1 và gói vượt MTU:** Nếu `DF = 1` mà kích thước gói lớn hơn MTU của liên kết ra, router **không được phân mảnh**, phải **hủy gói** và gửi ICMP **Fragmentation Needed** (Type 3, Code 4, kèm MTU của chặng tiếp theo) về **máy nguồn** để nguồn giảm kích thước gói/segment rồi gửi lại — cơ chế nền của Path MTU Discovery.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header IPv4 (20 B cố định) | Byte | Bit | Ý nghĩa nhanh |
| --- | --- | --- | --- |
| `Version` (4b) + `HLEN` (4b) | Byte 1 | Bit 0–3 / 4–7 | Header $= \text{HLEN} \times 4$ B ($5..15$) |
| `Total Length` (16b) | Byte 3–4 | Bit 16–31 | Tổng gói $= \text{Header} + \text{Payload}$ |
| `Flags` (3b) + `Fragment Offset` (13b) | Byte 7–8 | Bit 48–63 | Offset $=$ byte đầu mảnh $/ 8$ |
| `TTL` (8b) / `Protocol` (8b) | B9 / B10 | 64–71 / 72–79 | Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |
| `Header Checksum` (16b) | Byte 11–12 | Bit 80–95 | Tính lại tại mỗi Router khi giảm TTL |
| `Source IP` / `Destination IP` | B13–16 / B17–20 | 96–159 | 32 bit mỗi địa chỉ IPv4 |

Payload tối đa mỗi mảnh: $\lfloor (\text{MTU} - \text{Header}) / 8 \rfloor \times 8$.

`DF = 1` và gói $>$ MTU $\Rightarrow$ hủy gói + ICMP Type 3, Code 4 về nguồn.

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên trừ đi 20 byte IP Header khỏi MTU trước khi làm tròn xuống bội số của 8.
- Quên chia 8 khi tính trường Fragment Offset, hoặc đánh nhầm cờ `MF = 1` cho mảnh cuối cùng (mảnh cuối luôn có `MF = 0`).
- Nhầm rằng các mảnh cùng `Identification` thì dùng chung `Header Checksum`; thực tế `Total Length`, `MF` và `Fragment Offset` khác nhau nên checksum của mỗi mảnh phải tính riêng.
- Khi `DF = 1` và gói $>$ MTU, router không tự phân mảnh hay chuyển tiếp nguyên gói mà hủy gói và báo ICMP Fragmentation Needed về **nguồn**, không phải về đích.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo Mục 2: Một gói IPv4 có `HLEN = 6` thì chiều dài Header và phần Options lần lượt là bao nhiêu byte?

- A. Header $6\text{ B}$, Options $1\text{ B}$
- B. Header $24\text{ B}$, Options $4\text{ B}$ **(Đáp án đúng)**
- C. Header $24\text{ B}$, Options $20\text{ B}$
- D. Header $32\text{ B}$, Options $12\text{ B}$
- *Giải thích:* $\text{Header} = \text{HLEN} \times 4 = 6 \times 4 = 24\text{ byte}$; $\text{Options} = 24 - 20 = 4\text{ byte}$.

**Câu 2:** Mảnh phân mảnh IPv4 thứ hai bắt đầu từ byte dữ liệu thứ $800$ của gói gốc. Giá trị trường `Fragment Offset` của mảnh này là bao nhiêu?

- A. $800$
- B. $400$
- C. $100$ **(Đáp án đúng)**
- D. $80$
- *Giải thích:* Trường Fragment Offset tính theo đơn vị $8$ byte: $\text{Offset} = 800 / 8 = 100$.

---

## Chuyên đề 4.5: IPv6 & chuyển đổi IPv4/IPv6

- **Kế thừa:** Địa chỉ IPv4, Header IPv4 và Subnetting.

### Bối cảnh tổng quan

Khi IPv4 dần cạn kiệt trước sự bùng nổ của thiết bị mạng, thế giới chuyển sang **IPv6 (128-bit)** với nguồn địa chỉ gần như vô tận và **Header cố định đúng 40 byte**. Học xong bài này, bạn sẽ nắm chắc vị trí từng bit/byte trong Header IPv6 (đặc biệt trường `Next Header` ở byte 7), quy tắc rút gọn địa chỉ `::` và 3 chiến lược chuyển đổi IPv4/IPv6.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. IPv6 dùng không gian địa chỉ **128 bit** ($2^{128}$ địa chỉ — 8 nhóm 16-bit viết bằng chữ số Hex ngăn cách bằng dấu `:`) và Header cơ bản cố định **40 byte** (không còn Header Checksum, không còn trường Options nằm cố định trong base header).
2. Quy tắc rút gọn địa chỉ IPv6: (1) Bỏ các số 0 đứng đầu trong mỗi nhóm 4 ký tự hex, (2) Thay một dãy liên tiếp các nhóm toàn 0 bằng `::` (**chỉ được dùng tối đa 1 lần** trong toàn địa chỉ để tránh nhập nhằng).
3. Khác biệt lớn so với IPv4: IPv6 **không có Broadcast** (thay bằng Multicast/Anycast), Router trung gian **không phân mảnh** (chỉ máy nguồn phân mảnh bằng Path MTU Discovery), dùng NDP (ICMPv6) thay cho ARP.
4. 3 kỹ thuật chuyển đổi IPv4 → IPv6: Dual-Stack (chạy song song cả 2 ngăn xếp), Tunneling (đóng gói gói IPv6 bên trong gói IPv4 để đi qua hạ tầng IPv4), Translation (dịch tiêu đề IPv6/IPv4).
5. **Anycast:** Một địa chỉ Anycast được gán cho **nhiều nút hoặc giao diện** cùng cung cấp một dịch vụ, nhưng mỗi gói tin chỉ được định tuyến tới **một nút phù hợp nhất** theo metric/topology mạng (thường gọi là nút “gần nhất” theo định tuyến). Khác với **Multicast**, nơi gói tin được nhân bản và gửi tới **mọi thành viên** của nhóm, Anycast chỉ chọn **một** đích trong số các nút mang cùng địa chỉ. Địa chỉ Anycast không có tiền tố riêng như Multicast `ff00::/8`; về cú pháp, nó trông giống địa chỉ Unicast.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header IPv6 (40 B cố định) | Byte | Bit | Độ dài |
| --- | --- | --- | --- |
| `Version` (6) / `Traffic Class` / `Flow Label` | Byte 1–4 | 0–3 / 4–11 / 12–31 | 4b / 8b / 20b |
| `Payload Length` | Byte 5–6 | Bit 32–47 | 16 bit |
| **`Next Header`** (giao thức tầng trên/header mở rộng) | **Byte 7** | **Bit 48–55** | **8 bit** |
| `Hop Limit` (tương đương TTL) | Byte 8 | Bit 56–63 | 8 bit |
| `Source IPv6` / `Destination IPv6` | B9–24 / B25–40 | 64–191 / 192–319 | 128 bit mỗi trường |

**Dải IPv6 cần nhớ:** Loopback `::1/128` | Link-local `fe80::/10` | Global Unicast `2000::/3` | Multicast `ff00::/8`.

### 3. Bẫy thi thường gặp (`examTraps`)

- Dùng `::` hai lần trong cùng một địa chỉ IPv6 là SAI cú pháp (không xác định được mỗi chỗ rút gọn bao nhiêu nhóm 0).
- Nhầm vị trí trường `Next Header` của IPv6 với `Protocol` của IPv4: trong IPv6 `Next Header` nằm ở **byte thứ 7 (bit 48–55)**, còn trong IPv4 `Protocol` nằm ở **byte thứ 10 (bit 72–79)**.
- Nhầm Anycast với Multicast: Anycast gán cho nhiều nút nhưng chỉ một nút nhận gói; Multicast gửi tới tất cả thành viên nhóm. “Gần nhất” trong Anycast được xác định bởi định tuyến, không nhất thiết là gần nhất về địa lý.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Trong Header IPv6 cơ bản cố định 40 byte, trường `Next Header` (8 bit) nằm tại vị trí byte và bit nào?

- A. Byte thứ 7 (Bit 48–55) **(Đáp án đúng)**
- B. Byte thứ 8 (Bit 56–63)
- C. Byte thứ 10 (Bit 72–79)
- D. Byte thứ 5–6 (Bit 32–47)
- *Giải thích:* Byte 1–4 là Version/TC/Flow Label, Byte 5–6 là Payload Length, **Byte 7 (bit 48–55) là Next Header** và Byte 8 là Hop Limit.

**Câu 2:** Chuỗi rút gọn IPv6 nào sau đây VI PHẠM quy tắc cú pháp?

- A. `2001:db8::1`
- B. `fe80::1a2b:3c4d`
- C. `2001::db8::1` **(Đáp án đúng)**
- D. `::1`
- *Giải thích:* Ký hiệu `::` chỉ được xuất hiện tối đa **1 lần** trong toàn địa chỉ IPv6; `2001::db8::1` dùng 2 lần nên sai cú pháp.

---

## Chuyên đề 4.6: Định tuyến & chuyển tiếp

- **Sơ đồ minh họa trực quan (SVG trên web):** `igp_egp_routing`
- **Kế thừa:** CIDR/Subnetting và thuật toán đồ thị.

### Bối cảnh tổng quan

Mạng Internet gồm hàng trăm nghìn mạng con thay đổi liên tục nên con người không thể cấu hình đường đi thủ công cho mọi Router. Các giao thức định tuyến động (**RIP, OSPF**) tự động trao đổi thông tin để tìm đường tốt nhất dựa trên thuật toán **Bellman-Ford** và **Dijkstra**, còn Router dùng nguyên tắc **LPM** để chuyển tiếp gói tin.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Khi nhiều mục trong bảng định tuyến cùng khớp với địa chỉ IP đích, Router luôn chọn mục có **tiền tố dài nhất (LPM — Longest Prefix Match)**. Phân biệt Định tuyến tĩnh (cấu hình thủ công, ổn định cho mạng nhỏ) với Định tuyến động (tự động thích ứng khi thay đổi topo).
2. Distance Vector (**RIP**) dùng thuật toán **Bellman-Ford**: mỗi Router định kỳ trao đổi toàn bộ vector khoảng cách với các láng giềng trực tiếp, metric = số bước nhảy (hop count, tối đa 15 hop, 16 là không thể tới đích), hội tụ chậm và có thể gặp vấn đề đếm đến vô cùng (count-to-infinity).
3. Link State (**OSPF**) dùng thuật toán **Dijkstra (SPF)**: mỗi Router phát ngập thông tin trạng thái liên kết (LSA) để xây bản đồ toàn vùng, metric = chi phí (cost tỷ lệ nghịch băng thông), hội tụ nhanh và không bị lặp vô hạn kiểu RIP.
4. Thông số gói tin khi đi qua các Router: địa chỉ IP nguồn/đích giữ nguyên đầu–cuối (không NAT), `TTL` giảm 1 sau mỗi chặng (tính lại Header Checksum IPv4), còn địa chỉ MAC nguồn/đích được đóng lại mới trên từng liên kết chặng kề.
5. **Các bước Dijkstra:** Đặt $N'$ là tập đỉnh đã chốt đường ngắn nhất. Khởi tạo $D(s)=0$ cho nút nguồn $s$, $D(v)=c(s,v)$ nếu $v$ kề trực tiếp với $s$, ngược lại $D(v)=\infty$. Lặp lại việc chọn đỉnh $u\notin N'$ có $D(u)$ nhỏ nhất, đưa $u$ vào $N'$, rồi **nới lỏng** các đỉnh kề $v$ bằng $D(v)=\min(D(v),D(u)+c(u,v))$ và cập nhật nút tiền nhiệm khi tìm được đường rẻ hơn; thuật toán yêu cầu chi phí liên kết không âm.
6. **OSPF Hello và LSA:** Bản tin **Hello** được gửi định kỳ trên liên kết để phát hiện router láng giềng trực tiếp, kiểm tra kết nối hai chiều và duy trì quan hệ neighbor/adjacency. Ngược lại, **LSA** chứa thông tin trạng thái liên kết được flood để các router trong area đồng bộ LSDB và chạy SPF; Hello không dùng để quảng bá toàn bộ bảng định tuyến.
7. **Hệ tự trị (AS) và định tuyến phân cấp:** AS là một miền mạng thuộc một chính quyền quản trị, dùng IGP như RIP/OSPF bên trong và giao thức liên AS như BGP ở biên. Phân cấp giúp **mở rộng quy mô** nhờ gộp tuyến, giảm kích thước bảng định tuyến và lượng cập nhật, đồng thời bảo đảm **quyền tự chủ chính sách** để mỗi AS tự chọn cách định tuyến nội bộ và chính sách trao đổi tuyến với AS khác.
8. **Timer của RIP:** Router RIP gửi cập nhật định kỳ mỗi **30 giây** qua UDP cổng 520 và có thể gửi cập nhật kích hoạt khi tuyến thay đổi. Nếu không nhận được thông tin mới về một tuyến trong **180 giây**, tuyến bị coi là hết hạn/không còn tới được; 180 giây là thời gian hết hạn, không phải chu kỳ cập nhật.
9. **Tin xấu lan chậm, Split Horizon và Poison Reverse:** Trong Distance Vector, tin tốt lan nhanh nhưng khi một liên kết hỏng, các router có thể tiếp tục quảng bá cho nhau những tuyến vòng lặp đã lỗi thời, khiến metric tăng dần tới 16 trong hiện tượng **count-to-infinity**. **Split Horizon** không quảng bá một tuyến trở lại láng giềng mà router đã học tuyến đó; **Poison Reverse** vẫn quảng bá ngược nhưng đặt metric bằng **16** để báo tuyến không dùng được, qua đó giảm vòng lặp hai nút và đếm tới vô cực.
10. **Cây định tuyến multicast:** **Source-Based Tree** xây một cây riêng cho từng cặp (nguồn, nhóm) $(S,G)$, thường cho đường đi tối ưu theo nguồn nhưng cần nhiều trạng thái chuyển tiếp. **Group-Shared Tree** dùng một cây chung cho cả nhóm $(*,G)$ qua điểm hẹn/core **RP (Rendezvous Point)**, giảm trạng thái và đơn giản hóa quản lý nhưng đường đi có thể vòng qua RP nên kém tối ưu hơn.
11. **Nguyên lý RPF trong multicast:** Router chỉ chuyển tiếp gói multicast nếu gói đến từ giao diện nằm trên **đường ngược ngắn nhất về nguồn** theo bảng unicast; nếu đến từ giao diện khác, gói bị loại bỏ. Kiểm tra RPF giúp tránh vòng lặp và hạn chế gói trùng lặp trong cây phân phối multicast.
12. **Khả năng mở rộng của OSPF:** OSPF không bị giới hạn tối đa 15 hop như RIP, hỗ trợ **VLSM/CIDR** vì LSA mang thông tin mặt nạ mạng, và cho phép chia mạng lớn thành nhiều **area** để giới hạn phạm vi flood LSA, giảm kích thước LSDB cùng khối lượng tính SPF trong từng area.
13. **Đọc bảng định tuyến `netstat -rn`:** Cột Gateway bằng `0.0.0.0` nghĩa là mạng đích **kết nối trực tiếp** qua giao diện ra, không cần next-hop. Cờ **U (Up)** cho biết tuyến đang hoạt động; cờ **G (Gateway)** cho biết đích phải tới qua một gateway/next-hop, nên tuyến trực tiếp thường có `U` nhưng không có `G`.
14. **Cấu hình Cisco RIPv2:** Trong chế độ `router rip`, dùng `version 2` để gửi kèm subnet mask và hỗ trợ định tuyến classless; dùng `no auto-summary` để không tự động gộp tuyến về biên mạng classful. Hai lệnh này giúp RIPv2 hỗ trợ đúng **VLSM/CIDR** và các mạng con không liên tục.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Giao thức | Thuật toán | Metric / Tiêu chí | Đóng gói |
| --- | --- | --- | --- |
| **RIP** | Distance Vector (Bellman-Ford) | Hop count (tối đa 15, 16 = $\infty$) | UDP cổng 520 |
| **OSPF** | Link State (Dijkstra SPF) | Cost ($\propto 1 / \text{Bandwidth}$) | IP Protocol 89 |

**Dijkstra:** $D(v)\leftarrow\min(D(v),D(u)+c(u,v))$  |  **RIP:** cập nhật $30\,\text{s}$, hết hạn tuyến $180\,\text{s}$, metric $16=\infty$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Khi Router OSPF nhận LSA có Sequence Number **bằng** bản đang lưu trong LSDB → Router bỏ qua (không flood lại) vì đã có bản mới nhất đó rồi.
- Quên nguyên tắc LPM: nếu IP đích khớp cả `/17` và `/19` thì luôn chọn `/19`.
- Nhầm OSPF Hello với LSA: Hello duy trì neighbor trên liên kết trực tiếp, còn LSA đồng bộ LSDB để tính SPF.
- Nhầm timer RIP: 30 giây là chu kỳ cập nhật, 180 giây là thời gian hết hạn tuyến.
- Split Horizon là không quảng bá ngược tuyến; Poison Reverse là quảng bá ngược với metric 16.
- RPF kiểm tra giao diện gói multicast đi vào có nằm trên đường ngược ngắn nhất về nguồn hay không, không kiểm tra giao diện đích như định tuyến unicast thông thường.
- Gateway 0.0.0.0 không phải địa chỉ gateway thật mà biểu thị tuyến kết nối trực tiếp, thường không có cờ G.
- Chỉ bật `version 2` mà quên `no auto-summary` có thể khiến RIPv2 vẫn gộp tuyến theo classful và làm sai VLSM/CIDR.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo bảng Mục 2, cặp giao thức định tuyến — thuật toán — metric nào sau đây ĐÚNG?

- A. RIP — Link State — Băng thông
- B. OSPF — Link State (Dijkstra) — Cost theo băng thông **(Đáp án đúng)**
- C. OSPF — Distance Vector (Bellman-Ford) — Hop count tối đa 15
- D. RIP — Link State — Chạy trực tiếp trên IP Protocol 89
- *Giải thích:* OSPF dùng Link State (Dijkstra) với metric Cost theo băng thông; RIP dùng Distance Vector (Bellman-Ford, max 15 hop, UDP 520).

**Câu 2:** Áp dụng nguyên tắc LPM: Nếu IP đích khớp đồng thời với 3 tuyến `/16`, `/20` và `/24` trong bảng định tuyến, Router chọn tuyến nào?

- A. Tuyến `/16`
- B. Tuyến `/20`
- C. Tuyến `/24` **(Đáp án đúng)**
- D. Chọn ngẫu nhiên để cân bằng tải
- *Giải thích:* Longest Prefix Match (LPM) luôn chọn mục định tuyến có độ dài tiền tố `/n` lớn nhất (cụ thể nhất), tức `/24`.

---

## Chuyên đề 4.7: Bảo mật tầng mạng (IPsec)

- **Sơ đồ minh họa trực quan (SVG trên web):** `crypto_signature_ipsec`
- **Kế thừa:** Header IPv4/IPv6 (Protocol / Next Header) và nguyên lý mạng riêng ảo VPN.

### Bối cảnh tổng quan

Giao thức IP nguyên thủy không có cơ chế xác thực hay mã hóa dữ liệu nên gói tin rất dễ bị nghe lén hoặc giả mạo khi đi qua Internet. Theo **Mục 5.7 Giáo trình Học viện**, bộ giao thức **IPsec (IP Security)** bổ sung bảo mật trực tiếp ngay tại Tầng Mạng, làm nền tảng tiêu chuẩn để xây dựng mạng riêng ảo **VPN**.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. IPsec là tập hợp các giao thức do IETF thiết kế hoạt động ở **Tầng Mạng** (hỗ trợ cả IPv4 và IPv6), cung cấp dịch vụ xác thực nguồn, bảo vệ toàn vẹn, chống phát lại (anti-replay) và mã hóa bí mật cho gói tin IP.
2. Hai giao thức bảo mật cốt lõi: **AH (Authentication Header — Protocol 51)** chỉ xác thực nguồn và bảo vệ toàn vẹn dữ liệu (**KHÔNG mã hóa**); **ESP (Encapsulating Security Payload — Protocol 50)** cung cấp **cả mã hóa bảo mật lẫn xác thực/toàn vẹn**.
3. Hai chế độ hoạt động: **Transport Mode** (chế độ truyền tải — chỉ bảo vệ phần payload của tầng Giao vận, giữ nguyên IP Header gốc, dùng giữa hai máy chủ đầu cuối) và **Tunnel Mode** (chế độ đường hầm — bảo vệ và đóng gói toàn bộ gói IP gốc vào bên trong một gói IP mới, dùng giữa hai gateway để triển khai **VPN Site-to-Site**).
4. Cơ chế quản lý & chống phát lại: **Hiệp hội bảo mật SA (Security Association)** là kênh bảo mật **một chiều** xác định bởi 3 tham số `(SPI, IP đích, giao thức AH/ESP)`, lưu trong SAD; **Chính sách bảo mật SP** quy định gói nào áp dụng IPsec, lưu trong SPD. Để chống tấn công phát lại (replay), IPsec dùng **số thứ tự (Sequence Number) kết hợp cửa sổ trượt** tại bên nhận.
5. **IKE (Internet Key Exchange):** Là giao thức quản lý khóa và điều khiển của IPsec, thường chạy trên **UDP cổng 500** (khi có NAT-T dùng UDP cổng 4500). IKE **xác thực danh tính đối tác** bằng khóa chia sẻ trước (PSK), chứng thư số/chữ ký số hoặc EAP; đồng thời thương lượng thuật toán mã hóa/xác thực, trao đổi khóa bằng Diffie–Hellman, thống nhất SPI, thời gian sống của SA và các tham số bảo vệ lưu lượng.
6. **Quan hệ IKE–SA:** Sau khi thương lượng thành công, IKE thiết lập **cặp SA một chiều** cho lưu lượng hai hướng và cài các tham số của chúng vào **SAD** để AH/ESP sử dụng khi bảo vệ gói tin. Trong IKEv2, `IKE_SA_INIT` thương lượng thuật toán và trao đổi khóa Diffie–Hellman, `IKE_AUTH` xác thực đối tác và tạo Child SA đầu tiên; `CREATE_CHILD_SA` dùng để tạo thêm hoặc làm mới Child SA. IKEv1 tương ứng gồm Phase 1 thiết lập ISAKMP SA và Phase 2 thiết lập IPsec SA.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Thành phần IPsec | Đặc điểm cốt lõi cần nhớ |
| --- | --- |
| `AH` (Protocol `51`) | Xác thực + Toàn vẹn + Chống phát lại (**không** mã hóa) |
| `ESP` (Protocol `50`) | Mã hóa + Xác thực + Toàn vẹn + Chống phát lại |
| `Transport Mode` | Chỉ bảo vệ payload tầng trên (Host ↔ Host) |
| `Tunnel Mode` | Đóng gói toàn bộ gói IP gốc (VPN Gateway ↔ Gateway) |

**IKE:** Xác thực đối tác + thương lượng khóa/tham số → thiết lập IPsec SA trong SAD → AH/ESP bảo vệ dữ liệu.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm IPsec AH có mã hóa dữ liệu bí mật — chỉ có **ESP** mới mã hóa dữ liệu; AH chỉ xác thực và bảo vệ toàn vẹn.
- Nhầm Transport Mode dùng cho VPN site-to-site ẩn địa chỉ IP nội bộ — phải dùng **ESP ở chế độ Tunnel Mode**.
- Nhầm IKE trực tiếp mã hóa hoặc xác thực từng gói dữ liệu người dùng — IKE chủ yếu xác thực đối tác và thương lượng/thiết lập SA; việc bảo vệ gói IP do **AH/ESP** thực hiện.
- Nhầm IKE SA với IPsec/Child SA — IKE SA bảo vệ kênh điều khiển IKE, còn Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Trong bộ giao thức IPsec tại Tầng Mạng, giao thức và chế độ nào được sử dụng chuẩn để xây dựng mạng riêng ảo VPN Site-to-Site giữa hai Router biên?

- A. AH ở chế độ Transport Mode
- B. ESP ở chế độ Tunnel Mode **(Đáp án đúng)**
- C. AH ở chế độ Broadcast Mode
- D. ESP chỉ hoạt động ở Tầng Ứng dụng
- *Giải thích:* VPN Site-to-Site cần mã hóa toàn bộ gói IP nội bộ gốc (cả header lẫn payload), do đó dùng **ESP ở chế độ Tunnel Mode**.

**Câu 2:** Một Hiệp hội bảo mật SA (Security Association) trong IPsec là kênh bảo mật như thế nào và được định danh bởi bộ 3 thông số nào?

- A. Kênh 2 chiều định danh bởi (MAC nguồn, MAC đích, Port)
- B. Kênh 1 chiều định danh bởi (SPI, địa chỉ IP đích, giao thức AH/ESP) **(Đáp án đúng)**
- C. Kênh quảng bá định danh bởi (Subnet Mask, Gateway, TTL)
- D. Phiên tạm thời định danh bởi (Cookie, URL, DNS)
- *Giải thích:* Mục 5.7 MMT.pdf: SA là kết nối bảo mật **một chiều** xác định duy nhất bởi chỉ số SPI, IP đích và định danh giao thức AH hoặc ESP.

---

# Chương 5: Tầng Liên kết Dữ liệu & LAN

- **Tên chương trong hệ thống:** Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 4 sách `MMT.pdf` (Tầng Liên kết dữ liệu)
- **Số chuyên đề:** 9
- **Kế thừa:** Kế thừa Chương 1 & 4 về gói tin IP được đóng gói trong Data Frame và phân biệt IP (đầu–cuối) với MAC (từng chặng).

## Tóm tắt chương

Nắm vững phạm vi truyền node-to-node (Data Frame), điều khiển luồng & Stop-and-Wait, khoảng cách Hamming, trọng tâm mã kiểm tra lỗi CRC (đa thức sinh, chia XOR, điều kiện bỏ lọt lỗi), ALOHA (thông lượng & Vulnerable Time), CSMA và CSMA/CA, địa chỉ Ethernet (Unicast/Multicast/Broadcast), ARP và các thiết bị NIC/Hub/Repeater/AP/Switch.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Chủ đề con | Công thức / Quy tắc nhanh | Điểm cốt lõi hay thi |
| --- | --- | --- |
| Khoảng cách Hamming $d_{min}$ | Phát hiện $t = d_{min}-1$; Sửa $s = \lfloor(d_{min}-1)/2\rfloor$ | $d_{min}$ nhỏ nhất giữa 2 từ mã bất kỳ |
| Đa thức sinh CRC $G(x)$ bậc $r$ | Gắn $r$ bit `0` → chia XOR → phần dư $r$ bit là FCS | Hệ số đầu/cuối = 1; bỏ lọt lỗi khi $E(x) \vdots G(x)$ |
| Pure / Slotted ALOHA | Pure: $S = Ge^{-2G}$, $T_v = 2T_{fr}$ / Slotted: $S = Ge^{-G}$, $T_v = T_{fr}$ | $T_{fr} = L/R$; thông lượng tối đa $18{,}4\%$ vs $36{,}8\%$ |
| Khung tối thiểu CSMA/CD | $L_{min} = 2 \cdot R \cdot T_p$ | Ethernet 10 Mbps: $512\text{ bit} = 64\text{ byte}$ |
| Nhận diện MAC Ethernet 48-bit | Xét ký tự hex thứ 2 của byte đầu | Chẵn = Unicast · Lẻ = Multicast · Toàn `F` = Broadcast |

---

## Chuyên đề 5.1: Tổng quan tầng liên kết

- **Kế thừa:** Chặng 1: Đóng gói Frame và truyền thông giữa các nút kề nhau.

### Bối cảnh tổng quan

Để một gói tin đi xuyên qua Internet, nó phải vượt qua từng chặng kết nối vật lý liền kề như PC → Switch → Router. **Tầng Liên kết Dữ liệu** đảm nhiệm đúng phạm vi *hop-to-hop* đó bằng cách đóng gói bit thành khung (Frame) và kiểm soát truy cập đường truyền chung. Học xong bài này, bạn sẽ nắm vai trò hai lớp con LLC và MAC theo chuẩn IEEE 802.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Phạm vi của Tầng Liên kết Dữ liệu là truyền khung (Frame) giữa hai nút kề nhau (node-to-node / hop-to-hop) trên cùng một liên kết vật lý hoặc mạng LAN.
2. **Đối chiếu đầu cuối truyền thông của 4 tầng (Câu 1 — 54 câu chuẩn Layer 2):** Liên kết dữ liệu = **nút với nút** (node-to-node); Tầng Mạng = **host với host**; Tầng Giao vận = **tiến trình với tiến trình** (process-to-process); Tầng Ứng dụng = **ứng dụng với ứng dụng** (application-to-application).
3. Ủy ban IEEE 802 chia tầng Liên kết Dữ liệu thành 2 lớp con: LLC (Logical Link Control — giao tiếp với tầng Mạng, điều khiển luồng/lỗi logic) và MAC (Media Access Control — định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền chung).
4. Đóng dữ liệu thành các khung có kích thước hữu hạn giúp đồng bộ ranh giới khung, phát hiện lỗi cục bộ nhanh và tránh phải truyền lại toàn bộ thông điệp lớn khi hỏng 1 bit.
5. **Địa chỉ IP gắn với giao diện mạng:** Địa chỉ IP không gắn cố định với toàn bộ thiết bị mà gắn với **từng giao diện mạng** (interface). Vì vậy, một router có nhiều giao diện thường có nhiều địa chỉ IP, mỗi giao diện kết nối tới một **liên kết hoặc mạng con khác nhau** và nhận địa chỉ thuộc mạng con tương ứng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Cấu trúc 2 lớp con IEEE 802:** Tầng Mạng ↕ `LLC (802.2)` ↕ `MAC (802.3 / 802.11)` ↕ Tầng Vật lý.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm phạm vi Tầng Liên kết (hop-to-hop giữa hai nút liền kề) với Tầng Mạng (host-to-host qua nhiều router).
- Nhầm lớp con LLC (giao tiếp tầng Mạng, điều khiển logic) với lớp con MAC (địa chỉ vật lý 48-bit và điều khiển truy cập môi trường truyền).
- Cho rằng router chỉ có một địa chỉ IP duy nhất; thực tế mỗi giao diện của router thường có một địa chỉ IP riêng thuộc liên kết hoặc mạng con mà giao diện đó kết nối.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo IEEE 802 (Mục 1–2), Tầng Liên kết Dữ liệu được chia thành hai lớp con nào?

- A. TCP và UDP
- B. LLC và MAC **(Đáp án đúng)**
- C. IP và ARP
- D. HDLC và PPP
- *Giải thích:* IEEE 802 chia Tầng Liên kết thành lớp con trên LLC (802.2) và lớp con dưới MAC (802.3/802.11).

**Câu 2:** Phạm vi truyền thông chính của Tầng Liên kết Dữ liệu là gì?

- A. Giữa hai tiến trình trên hai máy khác mạng
- B. Giữa hai nút kề nhau (hop-to-hop) trên cùng một liên kết vật lý/LAN **(Đáp án đúng)**
- C. Định tuyến qua nhiều hệ tự trị AS trên Internet
- D. Mã hóa dữ liệu người dùng cuối ở trình duyệt
- *Giải thích:* Tầng Liên kết chỉ chuyển Frame giữa hai nút kề nhau (node-to-node / hop-to-hop).

---

## Chuyên đề 5.2: Đóng khung và nhồi bit/byte

- **Sơ đồ minh họa trực quan (SVG trên web):** `bit_stuffing_flow`
- **Kế thừa:** Tổng quan tầng liên kết và ranh giới khung.

### Bối cảnh tổng quan

Trên dây dẫn, mọi thứ chỉ là một dòng bit 0 và 1 liên tục — vậy làm sao máy nhận biết được đâu là điểm bắt đầu và kết thúc của một khung dữ liệu? Người ta dùng cờ đánh dấu `01111110`, nhưng dữ liệu người dùng có thể tình cờ chứa y hệt chuỗi cờ đó. Kỹ thuật **nhồi bit / nhồi byte (Stuffing)** ra đời để giải quyết triệt để sự nhầm lẫn này, đồng thời việc chia dữ liệu thành **khung nhỏ** giúp khi có lỗi chỉ phải truyền lại phần bị lỗi.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Chia dữ liệu mạng thành nhiều khung nhỏ thay vì một khung lớn để khi có lỗi chỉ phải truyền lại khung nhỏ bị lỗi (giảm dữ liệu truyền lại và thời gian chiếm dụng đường truyền).
2. Đóng khung hướng ký tự (Byte-oriented) dùng byte đặc biệt FLAG và ESC: mỗi khi trong dữ liệu xuất hiện byte trùng FLAG hoặc ESC, bên gửi chèn thêm 1 byte ESC ngay trước nó (Byte stuffing). Cách này gắn với bảng mã/byte cố định nên kém linh hoạt với dữ liệu nhị phân tự do ngày nay.
3. Đóng khung hướng bit (Bit-oriented, điển hình là HDLC) dùng chuỗi cờ 8-bit `01111110` (bit đầu và cuối bằng 0, ở giữa là 6 bit 1 liên tiếp) đánh dấu đầu và cuối khung.
4. Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ thấy **5 bit 1 liên tiếp** thì bên gửi tự động chèn thêm **1 bit 0** để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì loại bỏ bit 0 chèn đó để khôi phục dữ liệu gốc.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Mẹo nhồi / giải nhồi bit nhanh (cờ `01111110`):**

- **Nhồi bit (Gửi):** Quét từ trái sang phải, đếm đủ `11111` → chèn ngay `0` phía sau, rồi đếm lại từ 0.
- **Giải nhồi (Nhận):** Gặp `111110` → bỏ đúng bit `0` ngay sau 5 bit 1 đó.
- **Nhồi byte (Byte stuffing):** Gặp byte `FLAG` hoặc `ESC` trong dữ liệu → chèn thêm 1 byte `ESC` phía trước.

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên chèn bit 0 ngay cả khi sau 5 bit 1 vốn đã là bit 0 (quy tắc HDLC luôn chèn 0 sau MỌI cụm 5 bit 1 liên tiếp, ví dụ `111110` phải biến thành `1111100`!).
- Nhồi nhầm vào cả phần cờ đầu/cuối `01111110` — chỉ nhồi phần dữ liệu, gắn cờ sau cùng.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Áp dụng quy tắc nhồi bit HDLC cho chuỗi dữ liệu `01111110` (chưa gắn cờ), kết quả thu được là gì?

- A. `01111110`
- B. `011111010` **(Đáp án đúng)**
- C. `011110110`
- D. `011111100`
- *Giải thích:* Gặp đúng 5 bit 1 liên tiếp (`011111`) → chèn ngay 1 bit `0` phía sau rồi giữ tiếp `10` ⇒ `011111010`.

**Câu 2:** Trong nhồi bit HDLC, nếu dữ liệu có đoạn `111110` thì bên gửi xử lý thế nào?

- A. Giữ nguyên `111110` vì đã có sẵn bit 0 phía sau
- B. Vẫn bắt buộc chèn thêm một bit `0` thành `1111100` **(Đáp án đúng)**
- C. Xóa bớt một bit 1 thành `11110`
- D. Đảo toàn bộ bit thành `000001`
- *Giải thích:* Quy tắc HDLC luôn chèn bit 0 sau MỌI cụm 5 bit 1 liên tiếp để bên nhận giải nhồi không bị mất bit 0 gốc.

---

## Chuyên đề 5.3: Phát hiện và sửa lỗi

- **Kế thừa:** Truyền bit qua kênh có nhiễu.

### Bối cảnh tổng quan

Nhiễu điện từ và suy hao luôn có thể làm lật bit từ 0 thành 1 (hoặc ngược lại) khi khung di chuyển qua cáp/sóng. Thay vì tin mù quáng vào dữ liệu nhận được, tầng Liên kết thêm các **bit dư thừa** để máy nhận phát hiện hoặc tự sửa sai. Học xong bài này, bạn sẽ tính thành thạo khoảng cách Hamming $d_{min}$ và xác định ngay số bit tối đa phát hiện được ($t$) hoặc sửa được ($s$).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Lỗi đơn bit (Single-bit error) chỉ có đúng 1 bit bị đảo; Lỗi cụm (Burst error) có từ 2 bit trở lên bị đảo trong cùng một đơn vị dữ liệu (độ dài lỗi cụm tính từ bit lỗi đầu tiên đến bit lỗi cuối cùng).
2. Phát hiện lỗi (Error Detection) chỉ biết khung bị hỏng để hủy và yêu cầu truyền lại (ARQ); Sửa lỗi hướng tới (FEC — Forward Error Correction) tự tính toán khôi phục bit lỗi tại máy nhận mà không cần truyền lại (cần nhiều bit dư thừa hơn).
3. Mã khối $C(n, k)$ biến khối dữ liệu $k$ bit thành từ mã $n$ bit ($2^k$ từ mã hợp lệ trên tổng $2^n$ tổ hợp). Mã khối tuyến tính có tính chất đặc trưng: phép XOR hai từ mã hợp lệ bất kỳ luôn cho ra một từ mã hợp lệ khác (nên $d_{min}$ bằng trọng số Hamming nhỏ nhất của các từ mã khác 0).
4. Bit chẵn lẻ (Parity đơn giản, $n = k+1, d_{min} = 2$) đảm bảo phát hiện mọi lỗi có **số lẻ bit bị sai**, nhưng bỏ lọt mọi lỗi có số chẵn bit bị sai.
5. **Parity hai chiều (2D Parity):** Dữ liệu được xếp thành các hàng, thêm một bit parity cho **mỗi hàng** và một bit parity cho **mỗi cột** (kèm bit parity góc). Bên nhận tính lại parity hàng/cột: **1 bit lỗi** làm đúng một hàng và một cột sai parity, giao điểm của chúng xác định vị trí lỗi nên **sửa được** ($d_{min}=4$, phát hiện tối đa 3 bit lỗi). Nếu **nhiều bit lỗi nằm trên cùng một hàng**: 2 bit lỗi làm parity hàng vẫn đúng nhưng 2 cột sai, còn 3 bit lỗi làm hàng đó và 3 cột sai; cả hai trường hợp đều **phát hiện được nhưng không sửa chắc chắn được** vì không xác định duy nhất được vị trí/hàng chứa lỗi. Riêng 4 bit lỗi tạo thành bốn góc của một hình chữ nhật làm mọi parity hàng/cột đều đúng nên không phát hiện được.
6. **Checksum 16-bit (Internet Checksum):** Dữ liệu được chia thành các từ 16-bit rồi cộng theo số học **bù 1** (carry tràn ra ngoài được cộng vòng lại vào bit thấp nhất); checksum là phần bù 1 của tổng này và được gửi kèm dữ liệu. Bên nhận cộng bù 1 toàn bộ các từ dữ liệu cùng checksum: kết quả bằng `0xFFFF` (tổng bù bằng 0) thì coi như không lỗi, ngược lại khung bị hỏng. Checksum chỉ dựa trên **tổng** nên không phát hiện được **lỗi bù trừ**: một từ tăng $+k$ đồng thời một từ khác giảm $-k$ làm tổng không đổi; tương tự, hoán vị vị trí các từ cũng không làm thay đổi checksum.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Đại lượng | Công thức chuẩn |
| --- | --- |
| Khoảng cách Hamming $d(x, y)$ | Số vị trí bit khác nhau $=$ số bit 1 trong $x \oplus y$ |
| Phát hiện tối đa $t$ bit lỗi | $t = d_{min} - 1 \iff d_{min} \ge t + 1$ |
| Sửa tối đa $s$ bit lỗi | $s = \lfloor (d_{min} - 1) / 2 \rfloor \iff d_{min} \ge 2s + 1$ |
| Parity chẵn (Even parity) | Chọn bit parity sao cho tổng số bit `1` là **số chẵn** |

**Checksum 16-bit:** $C=\sim\left(\sum_i W_i\right)$ với phép cộng bù 1 và carry vòng; kiểm tra: $\sum_i W_i+C=`0xFFFF`$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm $d_{min} = 4$ sửa được 2 bit — thực tế $\lfloor(4-1)/2\rfloor = 1$ bit (chỉ sửa được 2 bit khi $d_{min} \ge 5$!).
- Quên rằng nếu lỗi biến từ mã hợp lệ này thành một từ mã hợp lệ khác (ví dụ lỗi 2 bit trên mã $d_{min}=2$), bộ giải mã sẽ chấp nhận nhầm là không có lỗi.
- Parity hai chiều sửa được 1 bit lỗi, nhưng 2–3 bit lỗi trên cùng một hàng chỉ phát hiện được chứ không sửa được vì không xác định duy nhất vị trí lỗi.
- Checksum đúng không có nghĩa dữ liệu chắc chắn đúng: lỗi $+k$ ở một từ và $-k$ ở từ khác triệt tiêu nhau trong tổng nên checksum vẫn hợp lệ.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo công thức Mục 2: Một mã khối có $d_{min} = 4$ đảm bảo phát hiện tối đa mấy bit lỗi và sửa tối đa mấy bit lỗi?

- A. Phát hiện $4$ bit, sửa $2$ bit
- B. Phát hiện $3$ bit, sửa $1$ bit **(Đáp án đúng)**
- C. Phát hiện $3$ bit, sửa $2$ bit
- D. Phát hiện $2$ bit, sửa $1$ bit
- *Giải thích:* Áp dụng công thức: phát hiện $t = d_{min} - 1 = 3$ bit; sửa $s = \lfloor(4-1)/2\rfloor = 1$ bit.

**Câu 2:** Khoảng cách Hamming giữa hai từ mã `10101` và `11110` bằng bao nhiêu?

- A. $2$
- B. $3$ **(Đáp án đúng)**
- C. $4$
- D. $5$
- *Giải thích:* XOR hai chuỗi: `10101 ⊕ 11110 = 01011` có đúng $3$ bit 1 ⇒ khoảng cách Hamming bằng $3$.

---

## Chuyên đề 5.4: CRC và checksum

- **Sơ đồ minh họa trực quan (SVG trên web):** `crc_division_flow`
- **Kế thừa:** Phát hiện lỗi khối và phép toán modulo-2 (XOR).

### Bối cảnh tổng quan

Bit chẵn lẻ đơn giản (Parity) bỏ lọt hoàn toàn các lỗi chẵn bit, nên mạng thực tế cần những mã kiểm tra mạnh mẽ hơn như **CRC** (ở tầng Liên kết — Ethernet) và **Internet Checksum** (ở IP/TCP/UDP). Cả hai đều dựa trên phép toán nhị phân cực nhanh cho phần cứng/phần mềm. Sau bài học, bạn sẽ nắm chắc 3 bước chia XOR tìm FCS và mẹo kiểm tra tính hợp lệ ở bên nhận.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. CRC (Cyclic Redundancy Check) dùng phép chia đa thức modulo-2 (không nhớ, cộng/trừ đều là XOR). Đa thức sinh $G(x)$ bậc $r$ (độ dài $r+1$ bit) **phải có hệ số cao nhất ($x^r$) và hệ số hằng ($1$) đều bằng 1**. Từ mã hợp lệ thỏa mãn $C(x) \bmod G(x) = 0$.
2. Tại bên nhận, chia toàn bộ từ mã nhận được cho $G(x)$: nếu phần dư (syndrome) bằng 0 thì chấp nhận; khác 0 thì chắc chắn có lỗi và hủy khung. **Lỗi $E(x)$ KHÔNG bị phát hiện khi và chỉ khi $E(x)$ chia hết cho $G(x)$**.
3. So sánh đa thức sinh bậc 3 (Slide 38 ch02.pptx): cả `1011` ($x^3+x+1$) và `1001` ($x^3+1$) đều tạo 3 bit CRC; tuy nhiên `1001` phân tích được thành $(x+1)(x^2+x+1)$ nên bỏ lọt một số mẫu lỗi chia hết cho nhân tử đơn giản, còn **`1011` (bất khả quy) phát hiện lỗi tốt hơn**.
4. Internet Checksum dùng phép cộng bù 1 (1's complement): bên gửi cộng tất cả các từ (có nhớ vòng — wrap-around carry) rồi lấy đảo bit (bù 1). Bên nhận cộng tất cả các từ kèm Checksum: nếu kết quả toàn bit `1` (đảo lại bằng `0`) thì hợp lệ.
5. **Phát hiện lỗi lẻ bit:** Nếu đa thức sinh $G(x)$ chứa nhân tử $(x+1)$, tương đương $G(1)=0$ hay $G(x)$ có **số chẵn hệ số bằng 1**, thì CRC phát hiện **mọi lỗi có số lẻ bit sai**. Thật vậy, đa thức lỗi $E(x)$ có trọng số lẻ thỏa mãn $E(1)=1$ trong modulo-2 nên không chia hết cho $(x+1)$, do đó cũng không chia hết cho $G(x)$.
6. **Phát hiện lỗi cụm (burst error):** CRC với đa thức sinh bậc $r$ **đảm bảo phát hiện mọi lỗi cụm có độ dài tối đa $r$ bit**, trong đó độ dài cụm tính từ bit sai đầu tiên đến bit sai cuối cùng, kể cả hai đầu. Với lỗi cụm dài hơn $r$ bit, một số mẫu lỗi có thể chia hết cho $G(x)$ nên bị bỏ lọt; nếu các mẫu lỗi được xem là ngẫu nhiên, xác suất bỏ lọt xấp xỉ $2^{-r}$ đối với cụm đủ dài.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**3 bước tính CRC nhanh (bậc $r$, bộ chia $r+1$ bit):**

- Gắn đúng $r$ số `0` vào cuối chuỗi dữ liệu $D$.
- Chia XOR: nếu bit đầu đoạn đang xét là `1` thì XOR với bộ chia, nếu là `0` thì dịch sang phải.
- Phần dư cuối cùng dài đúng $r$ bit chính là **FCS**. Từ mã gửi đi $= D \parallel \text{FCS}$.

**Bù 1 của số âm $-x$ trên $m$ bit:** Lấy biểu diễn nhị phân $m$ bit của $x$ rồi đảo tất cả các bit ($0 \leftrightarrow 1$).

**Khả năng phát hiện lỗi cụm của CRC bậc $r$:** độ dài cụm $L \le r$ → phát hiện chắc chắn; $L>r$ → có thể bỏ lọt, xác suất bỏ lọt xấp xỉ $2^{-r}$ khi $L$ đủ lớn.

### 3. Bẫy thi thường gặp (`examTraps`)

- Gắn nhầm $r+1$ số 0 thay vì $r$ số 0 (bộ chia 4 bit `1011` có bậc $r = 3$, chỉ gắn 3 số 0 và FCS dài 3 bit).
- Quên cộng dồn bit nhớ tràn (wrap-around carry) về bit thấp nhất khi tính Internet Checksum bù 1.
- Nhầm điều kiện phát hiện lỗi lẻ bit: cần $G(x)$ có số chẵn hệ số 1, tức chứa nhân tử $(x+1)$, không phải mọi đa thức sinh CRC đều tự động có tính chất này.
- Nhầm ngưỡng lỗi cụm: CRC bậc $r$ bảo đảm phát hiện cụm dài tối đa $r$ bit, không phải bảo đảm phát hiện mọi cụm dài $r+1$ bit; xác suất bỏ lọt cụm dài hơn chỉ xấp xỉ $2^{-r}$, không bằng 0.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Khi tính CRC với đa thức sinh $G(x) = x^3 + x + 1$ (`1011`), bên gửi phải gắn thêm bao nhiêu bit `0` vào cuối dữ liệu trước khi chia?

- A. $2$ bit
- B. $3$ bit **(Đáp án đúng)**
- C. $4$ bit
- D. $5$ bit
- *Giải thích:* Đa thức bậc $r = 3$ (dài $r+1 = 4$ bit) nên chỉ gắn đúng $r = 3$ bit `0` và phần dư FCS dài $3$ bit.

**Câu 2:** Tại bên nhận CRC, nếu chia từ mã nhận được cho $G(x)$ ra phần dư (syndrome) bằng `0` thì kết luận thế nào?

- A. Chắc chắn khung bị lỗi và phải hủy bỏ
- B. Chấp nhận khung (không phát hiện thấy lỗi) **(Đáp án đúng)**
- C. Đảo toàn bộ bit dữ liệu rồi mới giao lên tầng trên
- D. Yêu cầu gửi lại toàn bộ cửa sổ ngay lập tức
- *Giải thích:* Mục 1 nêu rõ: syndrome bằng 0 thì chấp nhận khung; syndrome khác 0 thì chắc chắn có lỗi và hủy khung.

---

## Chuyên đề 5.5: Điều khiển luồng và ARQ

- **Sơ đồ minh họa trực quan (SVG trên web):** `arq_sliding_window`
- **Kế thừa:** Chặng 1 ($d_{trans}, d_{prop}$) và phát hiện lỗi khung.

### Bối cảnh tổng quan

Phát hiện ra khung bị lỗi thôi chưa đủ: bên gửi còn phải biết gửi lại thế nào cho đúng và không bắn quá nhanh làm tràn bộ đệm bên nhận. Họ giao thức **ARQ cửa sổ trượt** (Stop-and-Wait, Go-Back-N, Selective Repeat) cân bằng giữa độ tin cậy và hiệu suất đường truyền. Đây là nền tảng trực tiếp để bạn hiểu cơ chế truyền tin cậy của TCP ở Chặng 4.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Điều khiển luồng (Flow Control) điều tiết tốc độ bên gửi để không làm tràn bộ đệm của bên nhận. Piggybacking là kỹ thuật gắn kèm ACK vào khung dữ liệu chiều ngược lại để tiết kiệm băng thông.
2. Stop-and-Wait ARQ chỉ gửi 1 khung rồi chờ ACK nên cần không gian số thứ tự tối thiểu 2 giá trị (1 bit: 0 và 1) để phân biệt khung mới với khung gửi lại khi mất ACK. Hiệu suất rất thấp trên đường truyền có BDP lớn.
3. Go-Back-N (GBN): Cửa sổ nhận $W_r = 1$ (hủy mọi khung đến sai thứ tự), dùng ACK tích lũy (ACK $n$ xác nhận đã nhận đúng mọi khung tới $n$). Khi 1 khung mất, bên gửi phát lại từ khung mất trở đi. Điều kiện: $W_s \le 2^m - 1$.
4. Selective Repeat (SR): Cửa sổ nhận $W_r = W_s > 1$ (đệm lại các khung đến sớm sai thứ tự và chỉ giao lên tầng trên khi đã nhận đủ liên tiếp). Chỉ truyền lại đúng khung bị mất. Điều kiện: $W_s \le 2^{m-1}$.
5. **Khung lỗi: truyền lại (ARQ) hoặc sửa lỗi trước (FEC):** Khi phát hiện lỗi (ví dụ CRC không khớp), cách thông thường là **loại bỏ khung** và để bên gửi **truyền lại** theo cơ chế ARQ. Ngược lại, **FEC (Forward Error Correction)** gắn thêm thông tin dư thừa để bên nhận **tự sửa lỗi ngay tại chỗ** trong giới hạn khả năng của mã, không cần chờ truyền lại; đổi lại tốn thêm băng thông và độ phức tạp, nhưng hữu ích khi độ trễ truyền lại lớn hoặc kênh quảng bá. Nếu lỗi vượt quá khả năng sửa của FEC, khung vẫn bị loại bỏ và có thể kết hợp thêm ARQ.
6. **Bỏ qua im lặng (silent discard):** Khung bị phát hiện lỗi thường bị bên nhận **hủy bỏ mà không gửi ACK hay NAK**, vì chính header (kể cả số thứ tự) có thể đã sai nên phản hồi dựa trên nó không đáng tin. Bên gửi không nhận được ACK, chờ đến khi **hết timeout** thì suy ra khung hoặc ACK đã mất và **truyền lại** khung.
7. **Giao thức đơn giản cho kênh lý tưởng (Simplest Protocol):** Giả định kênh **không lỗi, không mất/trùng khung** và bên nhận luôn sẵn sàng xử lý. Bên gửi chỉ **đóng khung rồi gửi**, bên nhận gỡ khung và chuyển dữ liệu lên tầng trên; giao thức **không có ACK, số thứ tự, điều khiển luồng hay kiểm soát lỗi**. Đây chỉ là mô hình lý thuyết, không đủ tin cậy cho kênh thực tế.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Cơ chế ARQ | Cửa sổ gửi $W_s$ ($m$ bit Seq) | Cửa sổ nhận $W_r$ | Hiệu suất (không lỗi) |
| --- | --- | --- | --- |
| Stop-and-Wait | $1$ ($m \ge 1$) | $1$ | $U = \frac{T_{fr}}{T_{fr} + \text{RTT}}$ |
| Go-Back-N | $\le 2^m - 1$ | $1$ | $U = \min\left(1,\; \frac{W_s \cdot T_{fr}}{T_{fr} + \text{RTT}}\right)$ |
| Selective Repeat | $\le 2^{m-1}$ | $\le 2^{m-1}$ | $U = \min\left(1,\; \frac{W_s \cdot T_{fr}}{T_{fr} + \text{RTT}}\right)$ |

**BDP (Bandwidth–Delay Product):** $\text{BDP} = R \times \text{RTT}$ (số bit đang nằm trên đường truyền trong 1 RTT).

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm cửa sổ tối đa của GBN ($2^m - 1$) với SR ($2^{m-1}$): với $m = 4$ bit thì GBN là $15$, SR là $8$.
- Quên quy ước ACK tích lũy trong GBN: nếu ACK 2 bị mất nhưng ACK 3 đến trước khi hết timeout thì khung 2 vẫn được hiểu là đã nhận thành công.
- FEC sửa lỗi ngay tại bên nhận nhờ thông tin dư thừa, không chờ bên gửi truyền lại như ARQ; ARQ chỉ truyền lại sau khi phát hiện lỗi hoặc hết timeout.
- Khung lỗi bị bỏ qua im lặng nghĩa là bên nhận không gửi cả ACK lẫn NAK, nên tín hiệu để bên gửi truyền lại là hết timeout chứ không phải nhận được NAK.
- Giao thức đơn giản cho kênh lý tưởng không có ACK, số thứ tự, điều khiển luồng và kiểm soát lỗi; đừng gán cho nó cơ chế chờ ACK của Stop-and-Wait.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo bảng Mục 2: Với trường số thứ tự $m = 3$ bit, cửa sổ gửi tối đa $W_s$ của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?

- A. $8$ và $4$
- B. $7$ và $4$ **(Đáp án đúng)**
- C. $7$ và $7$
- D. $4$ và $2$
- *Giải thích:* GBN: $2^3 - 1 = 7$; Selective Repeat: $2^{3-1} = 2^2 = 4$.

**Câu 2:** Go-Back-N xử lý khung đến sai thứ tự khác Selective Repeat ở điểm nào?

- A. GBN có cửa sổ nhận $W_r = 1$ nên hủy khung sai thứ tự; SR đệm lại để ghép khi khung thiếu tới **(Đáp án đúng)**
- B. SR hủy mọi khung sai thứ tự còn GBN đệm lại
- C. Cả hai đều có cửa sổ nhận $W_r = 1$
- D. Cả hai đều không dùng số thứ tự khung
- *Giải thích:* Theo Mục 1–2: GBN giữ $W_r = 1$ (chỉ nhận đúng thứ tự), còn SR có $W_r = W_s > 1$ nên đệm các khung đến sớm.

---

## Chuyên đề 5.6: Đa truy cập kênh truyền

- **Sơ đồ minh họa trực quan (SVG trên web):** `csma_cd_vs_ca`
- **Kế thừa:** Chế độ truyền bán song công và độ trễ lan truyền $T_p$.

### Bối cảnh tổng quan

Khi hàng chục máy tính hoặc điện thoại cùng dùng chung một sợi cáp hay một kênh sóng Wi-Fi, nếu hai bên phát cùng lúc thì tín hiệu sẽ đâm sầm vào nhau (xung đột). Chuyên đề này trình bày cách mạng giải quyết tranh chấp kênh truyền: từ **ALOHA** cơ bản đến **CSMA/CD** (Ethernet có dây) và **CSMA/CA** (Wi-Fi). Học xong, bạn sẽ giải nhanh bài toán hiệu suất ALOHA, khung tối thiểu $L_{min}$ và cơ chế Backoff.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. 3 nhóm giao thức đa truy cập và phạm vi ứng dụng: (1) Truy cập ngẫu nhiên (Random Access: ALOHA, CSMA, CSMA/CD, CSMA/CA — dùng phổ biến trong mạng LAN), (2) Truy cập có điều khiển (Controlled Access: Reservation, Polling với khung Select/Poll, Token Passing — từng dùng trong mạng vòng trước đây), (3) Phân kênh (Channelization: FDMA theo tần số, TDMA theo thời gian, CDMA theo mã trực giao — dùng trong thông tin di động).
2. Pure ALOHA phát bất cứ lúc nào (vùng dễ tổn thương $2T_{fr}$, thông lượng cực đại $18{,}4\%$ tại $G=0{,}5$). Slotted ALOHA chỉ phát đầu khe thời gian (vùng dễ tổn thương $T_{fr}$, thông lượng cực đại $36{,}8\%$ tại $G=1$).
3. CSMA vẫn xảy ra xung đột do độ trễ lan truyền $T_p > 0$. 3 chiến lược: 1-persistent (rảnh phát ngay, dễ va chạm), non-persistent (bận thì chờ ngẫu nhiên rồi nghe lại), p-persistent (áp dụng cho kênh chia khe: khi rảnh phát với xác suất $p$, chờ khe kế tiếp với xác suất $1-p$).
4. CSMA/CD (Ethernet có dây) nghe kênh khi đang phát: phát hiện xung đột → dừng phát, gửi tín hiệu Jamming báo toàn mạng, rồi chạy lùi nhị phân ngẫu nhiên ($R \in \{0..2^{\min(K,10)}-1\}$, tối đa 16 lần thử). Wi-Fi 802.11 phải dùng CSMA/CA (3 cơ chế tránh xung đột: **IFS** chờ xác nhận kênh thực sự rảnh phòng sóng từ xa chưa tới, **Contention Window** tạo thời gian chờ ngẫu nhiên tránh nhiều trạm phát đồng thời, và **ACK** xác nhận thành công vì tín hiệu không dây suy hao mạnh không tự phát hiện va chạm được) cùng tùy chọn RTS/CTS giảm xung đột nút ẩn.
5. **ACK và cửa sổ tranh chấp trong CSMA/CA:** Sau khi nhận đúng khung unicast, trạm đích chờ SIFS rồi gửi **ACK** xác nhận. Trạm phát không nhận được ACK sẽ suy ra khung có thể đã xung đột hoặc bị mất, mở rộng **cửa sổ tranh chấp** (contention window, CW) và phát lại. CW là khoảng giá trị để trạm chọn ngẫu nhiên bộ đếm backoff; CW thường tăng sau mỗi lần thất bại và trở về giá trị nhỏ nhất sau khi truyền thành công. Ngược lại, CSMA/CD có dây phát hiện xung đột ngay trong lúc phát nên Ethernet thường không cần ACK tầng liên kết cho từng khung.
6. **Reservation:** Ở đầu mỗi khoảng truyền có một khung đặt chỗ gồm các **minislot**, thường mỗi trạm một minislot. Trạm muốn gửi sẽ đánh dấu vào minislot của mình để đăng ký nhu cầu; sau giai đoạn đặt chỗ, các trạm đã đăng ký lần lượt truyền dữ liệu theo thứ tự đã thỏa thuận, tránh tranh chấp trong phần truyền dữ liệu.
7. **Ưu và nhược điểm của Token Passing:** Quyền phát luân phiên giúp giới hạn và dự đoán được thời gian chờ tối đa khi thời gian giữ token bị giới hạn, đồng thời có thể hỗ trợ ưu tiên. Tuy nhiên, hệ thống phải duy trì vòng logic; token bị mất hoặc hỏng, xuất hiện nhiều token, hay trạm đang giữ token gặp sự cố đều có thể làm gián đoạn quyền phát và cần cơ chế giám sát, khôi phục.
8. **Polling, Select và NAK:** **Select** là trạm chính báo sắp gửi dữ liệu xuống một trạm phụ, còn **Poll** là trạm chính mời trạm phụ gửi dữ liệu lên. Nếu được Poll mà không có dữ liệu, trạm phụ phản hồi bằng khung **NAK** để trạm chính chuyển sang trạm kế tiếp.
9. **Tải chào trong ALOHA:** $G=\lambda T_{fr}$, trong đó $\lambda$ là số khung trung bình được đưa lên kênh mỗi giây, kể cả khung phát lại, còn $T_{fr}$ là thời gian truyền một khung. Vì vậy, $G$ không có thứ nguyên và biểu thị số khung trung bình được chào trong một thời gian khung.
10. **Các loại IFS trong 802.11:** **SIFS** ngắn nhất, dùng cho phản hồi tức thời như ACK/CTS; **PIFS** có độ dài trung gian, dùng cho truy cập ưu tiên/PCF; **DIFS** dài hơn, dùng cho dữ liệu DCF thông thường; **EIFS** được dùng sau khi nhận khung lỗi. IFS càng ngắn thì trạm càng sớm được xét truy cập kênh, nên mức ưu tiên càng cao.
11. **Giải mã CDMA:** Bit 1 được mã hóa thành $+1$, bit 0 thành $-1$, rồi nhân với mã chip trực giao của trạm. Bên nhận tính tích vô hướng giữa tín hiệu tổng hợp $\mathbf{s}$ và mã $\mathbf{c}_i$ của trạm cần tách, sau đó chia cho độ dài mã $N$: $\hat{b}_i=(\mathbf{s}\cdot\mathbf{c}_i)/N$. Kết quả $+1$ ứng với bit 1 và $-1$ ứng với bit 0; đóng góp của các trạm khác triệt tiêu nhờ tính trực giao của các mã.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Giao thức | Công thức tính nhanh |
| --- | --- |
| Pure ALOHA | $T_{fr} = L/R$; **Thời gian dễ va chạm $T_v = 2T_{fr}$**; $S = G e^{-2G}$ (max $18{,}4\%$) |
| Slotted ALOHA | **Thời gian dễ va chạm $T_v = T_{fr}$**; $S = G e^{-G}$ (max $36{,}8\%$) |
| Khung tối thiểu CSMA/CD | $L_{min} = 2 \cdot R \cdot T_p$ (đảm bảo phát hiện xung đột trước khi gửi xong) |
| Backoff lần xung đột thứ $K$ | Bốc ngẫu nhiên $R \in \{0, 1, \dots, 2^K - 1\}$, chờ $T_B = R \times T_{slot}$ |

**Ví dụ mẫu (Câu 38 — 54 câu Layer 2):** Khung $1000\text{ bit}$, kênh $1\text{ Mbps} \Rightarrow T_{fr} = 1\text{ ms}$; vùng dễ xung đột Pure ALOHA $= 2\text{ ms}$, Slotted ALOHA $= 1\text{ ms}$. Nếu hệ thống sinh $2000\text{ khung/giây} \Rightarrow G = 2000 \times 0{,}001 = 2$, thông lượng Pure ALOHA $S = 2e^{-4} \approx 3{,}7\%$.

**Tải chào:** $G=\lambda T_{fr}=\lambda L/R$. **Thứ tự IFS:** $\text{SIFS}<\text{PIFS}<\text{DIFS}<\text{EIFS}$. **Giải mã CDMA:** $\hat{b}_i=(\mathbf{s}\cdot\mathbf{c}_i)/N\in\{+1,-1\}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhân nhầm $G$ hai lần khi tính số khung thành công/giây của ALOHA: $S$ là số khung thành công trong 1 $T_{fr}$, nên số khung/giây là $S / T_{fr}$ (với $T_{fr} = L/R$).
- Quên rằng trong CSMA/CA, khi kênh trở nên bận giữa chừng thì bộ đếm Backoff được **đóng băng (tạm dừng)** chứ không reset lại từ đầu.
- Đừng nhầm ACK trong 802.11 là cơ chế trạm phát tự phát hiện xung đột: ACK do trạm đích gửi để xác nhận, còn việc không nhận được ACK chỉ cho phép suy ra truyền thất bại.
- Select và Poll ngược chiều nhau: Select là trạm chính gửi xuống trạm phụ, Poll là mời trạm phụ gửi lên trạm chính; trạm phụ không có dữ liệu khi được Poll sẽ gửi NAK.
- IFS ngắn hơn nghĩa là ưu tiên truy cập cao hơn, không phải thấp hơn.
- Trong CDMA, bit 0 được biểu diễn bằng $-1$, không phải $0$; giá trị $0$ thường biểu thị trạm không phát.
- Minislot trong Reservation chỉ dùng để đăng ký nhu cầu gửi, không dùng để truyền dữ liệu chính.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo công thức Mục 2: Mạng CSMA/CD có $R = 10\text{ Mbps}$ và thời gian lan truyền một chiều $T_p = 25{,}6\,\mu\text{s}$. Kích thước khung tối thiểu $L_{min}$ là bao nhiêu?

- A. $256\text{ bit}$
- B. $512\text{ bit}$ ($64\text{ byte}$) **(Đáp án đúng)**
- C. $1024\text{ bit}$
- D. $1500\text{ byte}$
- *Giải thích:* $L_{min} = 2 \cdot R \cdot T_p = 2 \times 10^7 \times 25{,}6 \times 10^{-6} = 512\text{ bit} = 64\text{ byte}$.

**Câu 2:** Trong CSMA/CA (Wi-Fi 802.11), khi bộ đếm Backoff đang đếm ngược mà kênh truyền trở nên bận thì trạm xử lý thế nào?

- A. Đóng băng (tạm dừng) bộ đếm và đếm tiếp khi kênh rảnh lại **(Đáp án đúng)**
- B. Reset bộ đếm về 0 và phát ngay lập tức
- C. Gửi tín hiệu Jamming rồi tắt card Wi-Fi
- D. Tăng gấp đôi kích thước khung dữ liệu
- *Giải thích:* Bẫy Mục 3: CSMA/CA tạm dừng (freeze) bộ đếm Backoff khi kênh bận để công bằng, không reset lại từ đầu.

---

## Chuyên đề 5.7: Ethernet và địa chỉ MAC

- **Sơ đồ minh họa trực quan (SVG trên web):** `ethernet_frame_mac`
- **Kế thừa:** Đóng khung, CRC và CSMA/CD.

### Bối cảnh tổng quan

Ethernet là công nghệ mạng LAN có dây thống trị thế giới suốt nhiều thập kỷ, và mỗi card mạng đều mang một dấu vân tay riêng là **địa chỉ MAC 48-bit**. Chuyên đề này bóc tách cấu trúc khung Ethernet II (tối thiểu 64 B, tối đa 1518 B) và cách phân biệt nhanh MAC Unicast, Multicast, Broadcast. Nắm chắc bài học giúp bạn xử lý tức thì các câu hỏi nhận diện MAC và mã EtherType.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Khung Ethernet II chuẩn gồm: Dest MAC (6 B) + Src MAC (6 B) + EtherType (2 B, ví dụ `0x0800` = IPv4, `0x0806` = ARP, `0x86DD` = IPv6; lưu ý trong IEEE 802.3 giá trị ≤ `1500` là trường Length) + Payload (46–1500 byte; thiếu 46 byte phải đệm Padding) + FCS/CRC-32 (4 B). Preamble (7 B) + SFD (1 B) thuộc phần đồng bộ tầng Vật lý đứng trước khung.
2. Phân loại địa chỉ MAC 48-bit dựa vào **bit thấp nhất (LSB) của byte đầu tiên**: bit này bằng `0` (chữ số hex thứ 2 là chẵn: 0,2,4,6,8,A,C,E) là **Unicast**; bằng `1` (hex thứ 2 lẻ) là **Multicast**; toàn `FF:FF:FF:FF:FF:FF` là **Broadcast**. Địa chỉ MAC nguồn luôn phải là Unicast.
3. Ethernet cung cấp dịch vụ tầng liên kết không kết nối và không tin cậy (không tự truyền lại khung hỏng CRC — độ tin cậy do tầng Giao vận TCP lo).
4. Trong LAN, ARP phân giải IP → MAC bằng cách gửi gói ARP Request dạng Broadcast (`FF:FF:FF:FF:FF:FF`) và nhận ARP Reply dạng Unicast.
5. **Binary Exponential Backoff:** Sau lần xung đột thứ $m$ trong CSMA/CD, máy chọn ngẫu nhiên $K\in\{0,1,\dots,2^{\min(m,10)}-1\}$ và chờ $K$ khe thời gian (slot time) trước khi thử lại; số lần thử tối đa là 16. Khoảng chờ mở rộng theo lũy thừa của 2 giúp giảm xác suất các máy lại xung đột đồng thời.
6. **IP đầu-cuối, MAC theo từng chặng:** Địa chỉ IP định danh logic nguồn và đích cuối để định tuyến qua nhiều mạng; địa chỉ MAC định danh giao diện trên một liên kết cụ thể. Khi router chuyển tiếp, **IP nguồn và IP đích được giữ nguyên** (trừ trường hợp NAT), nhưng router tháo khung cũ và tạo khung mới nên **MAC nguồn là giao diện ra của router, MAC đích là nút kế tiếp** trên chặng đó.
7. **Đích ngoài mạng cục bộ:** Máy gửi dùng địa chỉ IP đích cuối trong gói IP, nhưng ARP broadcast không xuyên qua router nên không thể tìm trực tiếp MAC của máy đích ở xa. Thay vào đó, máy gửi ARP để tìm MAC của **default gateway** và đặt MAC đó làm địa chỉ đích của khung đầu tiên.
8. **FCS thuộc từng chặng:** Switch store-and-forward kiểm tra FCS và loại bỏ khung lỗi, nhưng không đóng gói lại gói IP. Router kiểm tra khung đến, lấy gói IP ra, rồi đóng gói vào khung của liên kết tiếp theo với header MAC và **FCS mới**.
9. **TTL và traceroute:** Mỗi router giảm TTL của gói IP ít nhất 1; nếu TTL về 0, router loại bỏ gói và gửi **ICMP Time Exceeded (Type 11)** về nguồn. Traceroute gửi các gói thăm dò với TTL lần lượt bằng $1,2,3,\dots$ để buộc từng router trên đường đi trả ICMP Time Exceeded, từ đó suy ra địa chỉ các chặng.
10. **Miền quảng bá:** Switch phát tràn khung broadcast tới mọi cổng trong cùng miền quảng bá/VLAN, trừ cổng nhận khung. Router là ranh giới của miền quảng bá và **không chuyển tiếp broadcast tầng 2** sang mạng khác.
11. **1000BASE-T:** Truyền song công đồng thời trên **cả bốn cặp dây xoắn**, mỗi cặp đảm nhiệm khoảng $250\text{ Mbps}$, tổng cộng $1000\text{ Mbps}$; không phải chỉ dùng một cặp để gửi và một cặp để nhận như 100BASE-TX.
12. **Half-duplex và full-duplex:** Ethernet full-duplex điểm-điểm, thường giữa máy và switch, cho phép gửi và nhận đồng thời nên **không dùng CSMA/CD và không xảy ra xung đột**. Jam signal chỉ được gửi khi phát hiện xung đột trong half-duplex để bảo đảm mọi máy đều nhận biết xung đột trước khi backoff.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Mẹo nhận diện MAC trong 3 giây (nhìn ký tự Hex thứ 2 của byte đầu):**

- `4**A**:30:...` → `A` (10, chẵn) ⇒ **Unicast**
- `4**7**:20:...` → `7` (lẻ) ⇒ **Multicast**
- `FF:FF:FF:FF:FF:FF` ⇒ **Broadcast**

**Kích thước khung Ethernet:** Tối thiểu $64\text{ B}$ (Payload $46\text{ B}$), tối đa $1518\text{ B}$ (Payload $1500\text{ B}$, chưa tính tag VLAN 4 B).

**Một số chuẩn Ethernet vật lý:**

| Chuẩn | Môi trường truyền | Khoảng cách tối đa | Mã hóa đường truyền |
| --- | --- | --- | --- |
| `10BASE-T` | UTP Cat 3 trở lên | $100\text{ m}$ | Manchester |
| `10BASE-2` | Cáp đồng trục mỏng RG-58 | $185\text{ m}$ | Manchester |
| `100BASE-TX` | UTP Cat 5 | $100\text{ m}$ | 4B5B + MLT-3 |
| `100BASE-FX` | Sợi quang đa mode | $412\text{ m}$ half-duplex; $2\text{ km}$ full-duplex | 4B5B + NRZI |

**Backoff:** $K\in\{0,\dots,2^{\min(m,10)}-1\}$ khe thời gian sau lần xung đột thứ $m$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm bit đầu tiên (MSB) với bit thấp nhất (LSB) của byte đầu khi xét Unicast/Multicast — phải nhìn chữ số Hex **thứ hai** của byte đầu.
- Nhầm cáp thẳng vs cáp chéo (trên thiết bị cũ không có Auto-MDIX: cùng loại dùng cáp chéo, khác loại dùng cáp thẳng).
- Khi đích ở mạng khác, MAC đích của khung đầu tiên là MAC của default gateway, không phải MAC của máy đích cuối; IP đích vẫn là IP của máy đích cuối.
- Không nói MAC nguồn/đích giữ nguyên qua router: IP giữ nguyên (trừ NAT), còn MAC thay đổi theo từng chặng.
- Full-duplex không dùng CSMA/CD, jam signal hay backoff vì không có xung đột; các cơ chế này thuộc half-duplex.
- 1000BASE-T dùng đồng thời cả bốn cặp dây, mỗi cặp khoảng 250 Mbps, thay vì chỉ hai cặp như 100BASE-TX.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Áp dụng mẹo 3 giây ở Mục 2: Hai địa chỉ MAC `4A:30:10:21:10:1A` và `47:20:1B:2E:08:EE` lần lượt thuộc loại nào?

- A. Multicast và Unicast
- B. Unicast và Multicast **(Đáp án đúng)**
- C. Cả hai đều là Unicast
- D. Unicast và Broadcast
- *Giải thích:* Nhìn ký tự Hex thứ 2 của byte đầu: `A` (=10, chẵn) ⇒ Unicast; `7` (lẻ) ⇒ Multicast.

**Câu 2:** Giá trị trường EtherType `0x0800` trong khung Ethernet II cho biết phần tải bên trong là gói tin của giao thức nào?

- A. ARP
- B. IPv4 **(Đáp án đúng)**
- C. IPv6
- D. STP
- *Giải thích:* Mục 1 nêu rõ: `0x0800` = IPv4, `0x0806` = ARP, `0x86DD` = IPv6.

---

## Chuyên đề 5.8: Switch và chuyển mạch LAN

- **Sơ đồ minh họa trực quan (SVG trên web):** `switch_vlan_trunk`
- **Kế thừa:** Ethernet, địa chỉ MAC và thiết bị tầng 1–2.

### Bối cảnh tổng quan

Để kết nối nhiều máy tính thành một mạng LAN hiệu quả, ta cần chọn đúng thiết bị ở tầng Vật lý và tầng Liên kết Dữ liệu: **NIC, Repeater, Hub, Access Point (AP) và Switch**. Nắm rõ cách Switch tự động *học bảng MAC nguồn*, chuyển tiếp theo *MAC đích* và tách miền xung đột giúp bạn trả lời chắc chắn mọi câu hỏi phân biệt thiết bị.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Tổng hợp thiết bị mạng tầng 1–2: **NIC** (card mạng giao tiếp vật lý, mang địa chỉ MAC 48-bit), **Repeater** (Tầng 1, khuếch đại tín hiệu điện/quang kéo dài cự ly), **Hub** (Tầng 1, repeater nhiều cổng — toàn bộ cổng chung 1 miền xung đột và 1 miền quảng bá), **Access Point (AP)** (cầu nối chuyển khung giữa mạng không dây Wi-Fi CSMA/CA và mạng LAN có dây), **Bridge / Switch** (Tầng 2, học bảng MAC và chuyển khung đúng cổng).
2. 3 chức năng cốt lõi của Switch tầng 2: (1) Học địa chỉ MAC (Learning — dựa vào **MAC nguồn** và cổng vào của khung), (2) Chuyển tiếp/Lọc khung (Forwarding/Filtering — dựa vào **MAC đích** tra bảng MAC), (3) Tránh vòng lặp (nhờ giao thức **STP/RSTP** khóa dự phòng đường vòng).
3. Xử lý khung tại Switch: Nếu MAC đích có trong bảng và khác cổng vào → gửi duy nhất ra cổng đích (Forward); cùng cổng vào → lọc bỏ (Filter); chưa có trong bảng (Unknown Unicast) hoặc là Broadcast (`FF:FF:FF:FF:FF:FF`) → phát tràn (Flood) ra mọi cổng trừ cổng vào. Mỗi cổng Switch là 1 **miền xung đột riêng**, nhưng tất cả cổng vẫn chung **1 miền quảng bá**.
4. **Ba chế độ chuyển mạch của Switch:** **Store-and-forward** nhận **toàn bộ khung**, kiểm tra FCS/CRC và loại bỏ khung lỗi trước khi chuyển tiếp, nên tin cậy hơn nhưng độ trễ lớn hơn. **Cut-through** chỉ đọc địa chỉ MAC đích ở đầu khung rồi chuyển tiếp ngay, cho độ trễ thấp nhất nhưng không kiểm tra CRC nên có thể lan truyền khung lỗi. **Fragment-free** chờ nhận 64 byte đầu tiên để loại bỏ các mảnh xung đột/runt ngắn hơn 64 byte, nhưng vẫn không kiểm tra CRC của toàn bộ khung; đây là phương án trung gian giữa độ trễ và khả năng lọc lỗi.
5. **Router tầng 3 và định tuyến IP:** Router kết nối các mạng/subnet IP khác nhau và đóng vai trò cổng mặc định để truy cập Internet. Khi nhận gói tin, router tra bảng định tuyến theo **địa chỉ IP đích**, thường chọn tuyến khớp tiền tố dài nhất, rồi chuyển gói tới chặng kế tiếp (next-hop) hoặc mạng đích. Qua mỗi router, TTL giảm đi 1 và khung tầng 2 được đóng gói lại với địa chỉ MAC của chặng mới, trong khi IP nguồn và IP đích thường không đổi nếu không có NAT.
6. **Trạm ẩn (Hidden Terminal) và RTS/CTS:** Trạm ẩn xảy ra khi hai trạm cùng nằm trong vùng phủ của một điểm nhận, chẳng hạn access point, nhưng không nghe được tín hiệu của nhau do khoảng cách hoặc vật cản; cả hai có thể thấy kênh rảnh và cùng gửi, gây xung đột tại điểm nhận. Với **RTS/CTS**, trạm gửi trước một khung RTS ngắn để yêu cầu kênh, điểm nhận trả CTS để xác nhận đặt trước kênh; các trạm nghe thấy RTS hoặc CTS sẽ tạm im lặng theo thời gian đặt trước, nhờ đó giảm xung đột khi truyền dữ liệu, đổi lại phát sinh thêm chi phí điều khiển.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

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

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm Switch học bảng MAC bằng MAC đích — Switch luôn học bằng **MAC nguồn** và chuyển tiếp dựa vào **MAC đích**.
- Nhầm Repeater/Hub đọc được địa chỉ MAC — chỉ Bridge/Switch/AP (Tầng 2) mới xử lý địa chỉ MAC và Frame; Repeater/Hub chỉ khuếch đại/lặp lại tín hiệu bit.
- Chỉ **store-and-forward** mới kiểm tra CRC trước khi chuyển tiếp; fragment-free chỉ lọc khung quá ngắn, còn cut-through ưu tiên độ trễ thấp.
- Router định tuyến dựa trên **IP đích**, không dựa trên MAC đích của máy nhận cuối; địa chỉ MAC thay đổi theo từng chặng.
- RTS/CTS giúp **giảm** xung đột do trạm ẩn nhưng không loại bỏ hoàn toàn mọi xung đột và làm tăng chi phí điều khiển.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo bảng Mục 2: Một Switch tầng 2 nối 8 máy tính vào 8 cổng riêng sẽ tạo ra bao nhiêu miền xung đột và bao nhiêu miền quảng bá?

- A. $1$ miền xung đột, $1$ miền quảng bá
- B. $8$ miền xung đột, $1$ miền quảng bá **(Đáp án đúng)**
- C. $1$ miền xung đột, $8$ miền quảng bá
- D. $8$ miền xung đột, $8$ miền quảng bá
- *Giải thích:* Mỗi cổng Switch là 1 miền xung đột riêng ($8$), nhưng tất cả cổng vẫn thuộc chung $1$ miền quảng bá.

**Câu 2:** Switch tầng 2 học ánh xạ địa chỉ MAC vào bảng chuyển mạch bằng trường nào của khung nhận được?

- A. Địa chỉ MAC đích và cổng ra
- B. Địa chỉ MAC nguồn và cổng vào **(Đáp án đúng)**
- C. Địa chỉ IP nguồn và TTL
- D. Trường FCS cuối khung
- *Giải thích:* Switch luôn học bảng MAC bằng **MAC nguồn + cổng vào**, và tra bảng để chuyển tiếp bằng **MAC đích**.

---

## Chuyên đề 5.9: WLAN và VLAN

- **Sơ đồ minh họa trực quan (SVG trên web):** `switch_vlan_trunk`
- **Kế thừa:** CSMA/CA và Switch tầng 2.

### Bối cảnh tổng quan

Trong một doanh nghiệp, phòng Kế toán và phòng Khách có thể cắm chung Switch hoặc nằm rải rác trên hai tầng khác nhau nhưng cần tách biệt hoàn toàn miền quảng bá và bảo mật — đó là lý do **VLAN (Virtual LAN)** ra đời. Song song đó, **Wi-Fi (WLAN — IEEE 802.11)** mang lại kết nối di động qua **Access Point (AP)** nhưng phải đối mặt với suy hao và hiện tượng truyền đa đường (Multipath).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. VLAN (Virtual LAN — cấu hình bằng phần mềm, IEEE 802.1Q) chia một hoặc nhiều Switch vật lý thành các mạng LAN logic tách biệt, không phụ thuộc vị trí vật lý của thiết bị: cô lập miền quảng bá, tăng bảo mật và linh hoạt gom nhóm phòng ban (ví dụ phòng Kế toán trải dài 2 tầng, 2 Switch mà không cần đi lại dây).
2. Mạng không dây Wi-Fi (WLAN — IEEE 802.11) gồm chế độ Hạ tầng (Infrastructure — kết nối mạng có dây/không dây khác qua **Access Point / AP**) và chế độ Ad-hoc (IBSS — các thiết bị giao tiếp trực tiếp không cần AP).
3. Môi trường vô tuyến gặp suy hao theo khoảng cách, nhiễu đồng kênh và **truyền đa đường (Multipath propagation)** — hiện tượng máy thu nhận nhiều bản sao tín hiệu ở các pha khác nhau từ cùng một nguồn phát do sóng phản xạ. Chỉ số SNR (Signal-to-Noise Ratio) đo tỉ lệ công suất tín hiệu hữu ích trên công suất nhiễu nền: SNR càng cao, kênh càng sạch và tin cậy hơn.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Quy tắc VLAN:** Mỗi VLAN tương ứng với **1 miền quảng bá riêng** và thường gắn với **1 mạng con IP riêng**; giao tiếp giữa hai VLAN khác nhau bắt buộc đi qua thiết bị Tầng 3 (Router / Switch L3).

### 3. Bẫy thi thường gặp (`examTraps`)

- Nghĩ rằng hai máy khác VLAN cắm trên cùng một Switch tầng 2 có thể ping thẳng nhau mà không cần Router/Switch L3.
- Nhầm chỉ số SNR thấp là tín hiệu sạch — SNR càng **cao** thì tín hiệu càng nổi trội so với nhiễu nền và liên kết càng tin cậy.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo quy tắc Mục 2, để hai máy tính thuộc hai VLAN khác nhau trên cùng một Switch tầng 2 giao tiếp được với nhau thì cần thiết bị nào?

- A. Một Hub tầng 1
- B. Thiết bị Tầng 3 (Router hoặc Switch Layer 3) **(Đáp án đúng)**
- C. Một dây cáp chéo nối hai cổng Switch
- D. Không cần thêm gì, Switch tầng 2 tự chuyển thẳng
- *Giải thích:* Mỗi VLAN là một miền quảng bá và mạng con IP tách biệt nên liên thông giữa các VLAN bắt buộc qua thiết bị Tầng 3.

**Câu 2:** Mạng Wi-Fi mà các thiết bị giao tiếp trực tiếp không cần Access Point (AP) gọi là chế độ gì?

- A. Infrastructure
- B. Ad-hoc (IBSS) **(Đáp án đúng)**
- C. VLAN Trunk
- D. Full Mesh có dây
- *Giải thích:* Chế độ Hạ tầng (Infrastructure) dùng AP, còn chế độ Ad-hoc (IBSS) kết nối trực tiếp không cần AP.

---
