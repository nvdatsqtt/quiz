# Chương 1: Tổng quan & Phân tầng

- **Tên chương trong hệ thống:** Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 1 + Chương 2 sách `MMT.pdf`
- **Số chuyên đề:** 8
- **Kế thừa:** Chương nền móng đầu tiên — tạo khung tư duy phân loại mạng, topo, QoS, SDN, dịch vụ đám mây, mô hình OSI/TCP-IP và độ trễ.

## Tóm tắt chương

Nắm chắc các chuẩn RFC, PAN/LAN/MAN/WAN, hệ phân tán, VPN, Centralized/P2P, SDN, IaaS/PaaS/SaaS/NaaS, so sánh ưu nhược điểm 6 topology (Bus, Ring, Star, Mesh, Tree, Hybrid), chuyển mạch kênh vs gói, QoS, mô hình OSI/TCP-IP, PDU và hiệu suất truyền tin.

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

1. Giao thức mạng (Protocol) là tập hợp quy tắc chi phối truyền thông dữ liệu giữa các thực thể mạng. Theo chuẩn quốc tế (Forouzan), giao thức gồm 3 yếu tố bắt buộc: Cú pháp (Syntax — khuôn dạng/thứ tự bit), Ngữ nghĩa (Semantics — ý nghĩa từng trường) và Thời điểm/Định thời (Timing — khi nào gửi, tốc độ bao nhiêu). Riêng theo **Giáo trình MMT.pdf (Mục 2.1, tr. 53)**, giao thức được đặc trưng bởi 3 thành phần: **Mục đích (Objective)**, **Cú pháp (Syntax)** và **Hoạt động (Behavior — hướng kết nối hoặc không kết nối)**.
2. Ngăn xếp giao thức (Protocol Stack) là danh sách các giao thức theo từng tầng mà một hệ thống sử dụng cùng nhau.
3. Các tổ chức chuẩn hóa trọng tâm: IETF xây dựng chuẩn Internet và phát hành loạt tài liệu RFC; IEEE chuẩn hóa LAN/WLAN (họ 802.3 Ethernet, 802.11 Wi-Fi); ISO phát triển mô hình tham chiếu OSI; ITU-T chuẩn hóa viễn thông.
4. Internet toàn cầu là 'mạng của các mạng' phân cấp gồm các nhà cung cấp dịch vụ (ISP Tier-1, Tier-2, Tier-3) kết nối ngang hàng (peering) và chuyển tiếp (transit), không có một tổ chức duy nhất sở hữu toàn bộ.
5. **Internet** là hạ tầng “mạng của các mạng” kết nối các hệ thống đầu cuối và mạng thành phần; **World Wide Web (WWW)** chỉ là một dịch vụ ứng dụng chạy trên Internet, chủ yếu qua trình duyệt, máy chủ Web và giao thức `HTTP/HTTPS`. Ngoài Web, Internet còn hỗ trợ các ứng dụng khác như thư điện tử, DNS và truyền tệp.
6. Giao thức không chỉ quy định khuôn dạng thông điệp mà còn quy định **hành động phải thực hiện khi gửi, nhận hoặc xảy ra một sự kiện liên quan**, chẳng hạn cách phản hồi, truyền lại hay chuyển trạng thái. Trong kiến trúc phân tầng, giao thức ở tầng trên **sử dụng dịch vụ do tầng dưới cung cấp** thông qua giao diện dịch vụ, thay vì phải biết chi tiết cách tầng dưới triển khai dịch vụ đó.
7. **Cơ cấu tổ chức Internet mở rộng (MMT.pdf tr. 33, 79–81):** **IAB** (Ủy ban Kiến trúc Internet) giám sát hai nhánh gồm **IETF** (kỹ thuật ngắn/trung hạn, ban hành RFC dưới sự điều hành của IESG) và **IRTF** (nghiên cứu dài hạn dưới IRSG); tổ chức **W3C** (do Tim Berners-Lee sáng lập) chuẩn hóa các công nghệ Web như HTML.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Tổ chức | Sản phẩm chuẩn hóa nổi bật |
| --- | --- |
| **IETF** | Chuẩn Internet, bộ giao thức TCP/IP, hệ thống tài liệu `RFC` |
| **IEEE** | `802.3` (Ethernet), `802.11` (Wi-Fi), `802.1Q` (VLAN) |
| **ISO** | Mô hình tham chiếu 7 tầng `OSI` |
| **ICANN / IANA** | Điều phối không gian tên miền gốc DNS, phân bổ dải IP và số cổng chuẩn |
| **IAB / IRTF / W3C** | Giám sát IETF–IRTF / Nghiên cứu dài hạn / Chuẩn hóa Web (HTML) |

| Khái niệm | Bản chất |
| --- | --- |
| **Internet** | Hạ tầng mạng của các mạng |
| **World Wide Web** | Dịch vụ ứng dụng chạy trên Internet |
| **Quan hệ giữa các tầng** | Tầng $N$ sử dụng dịch vụ của tầng $N-1$ |
| **Quy trình chuẩn hóa RFC** | Proposed Standard $\rightarrow$ Draft Standard ($\ge 2$ triển khai độc lập, tối thiểu 4 tháng) $\rightarrow$ Internet Standard |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm lẫn IETF (viết RFC, giao thức Internet) với IEEE (chuẩn phần cứng LAN/WLAN) hoặc ISO (mô hình OSI).
- Quên yếu tố thứ ba của giao thức là Định thời (Timing) — giao thức không chỉ quy định cấu trúc gói tin mà còn quy định tốc độ và trình tự trao đổi.
- Đồng nhất Internet với World Wide Web hoặc cho rằng HTTP là hạ tầng tạo nên toàn bộ Internet; thực tế Web và HTTP thuộc phạm vi dịch vụ ứng dụng chạy trên Internet.
- Cho rằng giao thức chỉ quy định cấu trúc gói tin, bỏ qua các hành động và phản ứng mà thực thể phải thực hiện khi gửi hoặc nhận thông điệp.
- Nhầm quan hệ dịch vụ giữa các tầng: tầng trên sử dụng dịch vụ của tầng dưới, còn các thực thể giao thức cùng tầng trao đổi logic với nhau theo quy tắc của giao thức đó.
- Đọc kỹ ngữ cảnh câu hỏi 3 thành phần giao thức: nếu phương án ghi *Mục đích, Cú pháp, Hoạt động* là bám sát nguyên văn Giáo trình MMT.pdf tr. 53; nếu ghi *Cú pháp, Ngữ nghĩa, Định thời* là theo chuẩn Forouzan gốc.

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
3. Các topology vật lý cơ bản (cùng với **Tree** ở mục 5 tạo thành 6 topology trọng tâm): Bus (1 cáp trục chung, rẻ nhưng đứt cáp trục là sập toàn mạng), Ring (vòng khép kín, truyền tuần tự qua từng nút), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị và cô lập lỗi từng nhánh nhưng thiết bị trung tâm là điểm lỗi đơn), Mesh (nối đa đường — độ dự phòng cao nhất, chi phí cáp rất lớn), và Hybrid (cấu trúc lai ghép hai hay nhiều topo cơ bản, rất linh hoạt cho doanh nghiệp nhiều phòng ban nhưng chi phí và quản trị phức tạp).
4. Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau.
5. **Topology Tree (cây):** Cấu trúc phân cấp **gốc–nhánh**, trong đó nút gốc (thường là switch/hub cấp cao hoặc backbone) nối tới các nút cấp dưới, rồi các nút này tiếp tục phân nhánh tới máy đầu cuối; có thể xem là dạng mở rộng phân cấp của Star. Ưu điểm là **dễ mở rộng theo từng nhánh/phòng ban** và **khoanh vùng lỗi tốt**: hỏng một nhánh chỉ ảnh hưởng cây con dưới nhánh đó. Nhược điểm là **nút gốc và các nút cấp cao là điểm lỗi đơn** đối với toàn bộ cây con phụ thuộc, đồng thời lưu lượng giữa các nhánh phải đi qua nút cấp cao nên dễ tạo tắc nghẽn tại đó.
6. **Phân loại liên kết & WAN (MMT.pdf tr. 14–15):** **Kết nối điểm–điểm (Point-to-Point)** dành riêng toàn bộ dung lượng đường truyền cho 2 thiết bị; **Kết nối đa điểm (Multipoint)** chia sẻ chung một liên kết cho từ 3 thiết bị trở lên (như topo Bus). **WAN điểm–điểm** nối trực tiếp 2 mạng qua 1 kênh riêng, còn **WAN chuyển mạch** nối nhiều hơn 2 mạng qua các bộ chuyển mạch làm mạng xương sống. Trong mạng doanh nghiệp, **Intranet** chỉ dành cho nội bộ tổ chức còn **Extranet** mở rộng truy cập có kiểm soát cho đối tác bên ngoài.
7. **Phản ứng khi gặp sự cố của 4 topo cơ bản (MMT.pdf Mục 1.3 & tr. 46):** **Mesh** hỏng 1 liên kết không gián đoạn mạng nhờ đường dự phòng; **Star** hỏng 1 dây/1 trạm chỉ mất đúng trạm đó nhưng hỏng Hub/Switch trung tâm làm sập toàn mạng; **Bus** đứt cáp trục làm sập toàn mạng nhưng hỏng 1 máy trạm không ảnh hưởng máy khác (tín hiệu suy hao thành nhiệt theo chiều dài cáp nên thường gắn **Repeater**); **Ring** dùng Repeater tái tạo tín hiệu tại mỗi nút — vòng đơn không có bypass nên đứt 1 cáp hoặc hỏng 1 trạm làm gián đoạn toàn vòng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Số liên kết song công trong Full Mesh có $N$ nút:** $E = \frac{N(N - 1)}{2}$ (mỗi nút cần $N - 1$ cổng I/O).

| Topology | Ưu điểm nổi bật | Nhược điểm / Điểm yếu | Chi phí & Độ tin cậy |
| --- | --- | --- | --- |
| **Bus** | Ít cáp, dễ lắp đặt mạng nhỏ | Đứt cáp trục sập toàn mạng, khó dò lỗi | Thấp / Thấp |
| **Ring** | Không va chạm kiểu Bus, truyền đều | Hỏng 1 nút/cáp có thể gián đoạn cả vòng | Thấp–TB / Trung bình |
| **Star** | Dễ thêm/bớt máy, hỏng 1 dây không ảnh hưởng nút khác | Hỏng thiết bị trung tâm sập toàn mạng | Trung bình / Khá cao |
| **Mesh** | Nhiều đường dự phòng, bảo mật & chịu lỗi tốt nhất | Rất tốn cáp và cổng giao tiếp | Rất cao / Cao nhất |
| **Hybrid** | Linh hoạt kết hợp ưu điểm nhiều topo theo từng phòng ban | Thiết kế, bảo trì và chi phí phức tạp | Cao / Cao |
| **Tree** | Phân cấp rõ ràng, dễ mở rộng và khoanh vùng lỗi theo nhánh | Hỏng nút gốc/nút cấp cao làm mất kết nối cây con phía dưới | Trung bình–Cao / Khá cao |

| Topo ($n$ thiết bị) | Số đường cáp / liên kết chính | Hỏng 1 cáp nhánh / 1 trạm | Hỏng đường trục / trung tâm |
| --- | --- | --- | --- |
| **Full Mesh** | $\frac{n(n-1)}{2}$ (mỗi nút $n-1$ cổng) | Mạng vẫn hoạt động | Không có điểm lỗi đơn |
| **Star** | $n$ dây nối vào trung tâm | Chỉ mất trạm đó | Sập toàn mạng |
| **Bus** | $1$ cáp trục + $n$ cáp nhánh (drop line) | Hỏng 1 trạm không sập mạng | Đứt cáp trục $\rightarrow$ sập toàn mạng |
| **Ring** | $n$ đoạn cáp (qua $n$ Repeater) | Vòng đơn bị gián đoạn toàn vòng | Đứt vòng $\rightarrow$ sập toàn mạng |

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

**Câu 3:** Một mạng LAN gồm 6 máy tính nối theo topo Bus (cáp trục chung). Điều gì xảy ra nếu **card mạng của máy số 3 bị hỏng** (cáp trục chính vẫn nguyên vẹn)?

- A. Toàn bộ 5 máy còn lại đều mất kết nối lập tức
- B. Chỉ máy số 3 mất kết nối, 5 máy còn lại vẫn giao tiếp bình thường **(Đáp án đúng)**
- C. Tốc độ truyền của 5 máy còn lại tăng gấp đôi
- D. Toàn mạng tự chuyển sang topo Ring
- *Giải thích:* Trong topo Bus, chỉ khi cáp trục chính bị đứt hoặc mất đầu cuối (terminator) mới làm sập toàn mạng; hỏng riêng một trạm không làm gián đoạn đường trục chung.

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
5. **Gateway (MMT.pdf Mục 1.4.6, tr. 25):** Thiết bị kết nối các mạng sử dụng **giao thức khác nhau** (có khả năng biên dịch giao thức lên đến tầng Ứng dụng), đóng vai trò cửa ngõ xử lý đầu vào/đầu ra giữa mạng nội bộ và Internet.
6. **Access Point (AP):** Thiết bị hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), đóng vai trò cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Thiết bị | Tầng OSI chính | Đơn vị xử lý | Phạm vi tác dụng |
| --- | --- | --- | --- |
| Repeater / Hub | Tầng 1 (Vật lý) | Bit / Tín hiệu | 1 miền xung đột chung, phát tràn mọi cổng |
| Bridge / Switch L2 | Tầng 2 (Liên kết) | Frame (MAC) | Tách miền xung đột theo cổng, cùng miền broadcast |
| Access Point (AP) | Tầng 2 (Liên kết) | Frame (MAC) | Cầu nối Wi-Fi (802.11) $\leftrightarrow$ LAN có dây (802.3) |
| Router | Tầng 3 (Mạng) | Packet (IP) | Tách cả miền xung đột lẫn miền broadcast |
| Gateway | Lên tới Tầng 7 | Message / Đa tầng | Kết nối các mạng **khác giao thức** |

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

**Câu 3:** Một doanh nghiệp cần kết nối mạng nội bộ dùng bộ giao thức riêng với mạng Internet sử dụng bộ giao thức TCP/IP, đòi hỏi thiết bị phải có khả năng biên dịch giao thức lên đến tầng Ứng dụng. Thiết bị nào phù hợp nhất theo Giáo trình MMT.pdf?

- A. Repeater
- B. Switch tầng 2
- C. Bridge
- D. Gateway **(Đáp án đúng)**
- *Giải thích:* Theo MMT.pdf Mục 1.4.6 (tr. 25), Gateway là thiết bị dùng để kết nối các mạng sử dụng giao thức khác nhau và có thể xử lý biên dịch giao thức lên tới tầng Ứng dụng.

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
8. **Trễ truyền và pipelining:** Với gói có độ dài $L$ bit và liên kết có tốc độ $R$ bit/s, trễ truyền một gói qua một liên kết là $d_{trans}=L/R$. Nếu $N$ gói cùng độ dài đi qua $M$ liên kết có cùng tốc độ $R$, bỏ qua trễ lan truyền, xử lý và hàng đợi, gói đầu tiên cần $ML/R$ để tới đích và mỗi gói tiếp theo đến sau thêm $L/R$ nhờ pipelining; tổng thời gian là $T=(N+M-1)L/R$.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Tiêu chí | Chuyển mạch kênh | Gói Datagram (IP) | Gói Mạch ảo (VC) |
| --- | --- | --- | --- |
| Pha thiết lập tuyến | Bắt buộc trước khi gửi | Không cần | Bắt buộc (gán nhãn VCI) |
| Dành riêng băng thông | Có (cố định) | Không (chia sẻ động) | Tùy chọn (thường chia sẻ) |
| Thứ tự gói đến đích | Luôn đúng thứ tự | Có thể sai thứ tự | Giữ đúng thứ tự |

**4 chỉ số QoS cốt lõi:** `Bandwidth` · `Delay` (trễ) · `Jitter` (biến thiên trễ) · `Packet Loss` (tỉ lệ mất gói).

**Công thức bổ sung:** $P(X>10)=\sum_{n=11}^{N}\binom{N}{n}p^n(1-p)^{N-n}$ · $d_{trans}=L/R$ · $T_{pipelining}=(N+M-1)L/R$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm mạng IP dùng chuyển mạch mạch ảo (IP dùng Datagram không kết nối).
- Nhầm Jitter là độ trễ trung bình — Jitter là **độ biến thiên (dao động) của độ trễ** giữa các gói liên tiếp, ảnh hưởng nặng nhất tới âm thanh/video thời gian thực.
- VPN không phải là đường truyền vật lý riêng; đây là đường hầm logic, thường được mã hóa, chạy trên hạ tầng mạng công cộng.
- Chuyển mạch thông báo lưu và chuyển tiếp **toàn bộ thông báo** tại nút trung gian, còn chuyển mạch gói chia dữ liệu thành các gói nhỏ để pipelining.
- Thời gian truyền $N$ gói qua $M$ liên kết là $(N+M-1)L/R$, không phải $NML/R$, vì các gói được truyền chồng lấp theo cơ chế pipelining.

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
8. **Hai nguyên tắc thiết kế phân tầng giao thức (MMT.pdf tr. 81):** (1) Mỗi tầng phải thực hiện **hai nhiệm vụ đối lập** theo hai chiều gửi/nhận (ví dụ đóng gói $\leftrightarrow$ mở gói, mã hóa $\leftrightarrow$ giải mã); (2) Hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi và nhận phải **giống hệt nhau**.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| OSI (7 tầng) | TCP/IP (5 tầng) | TCP/IP (4 tầng gốc) | Giao thức điển hình |
| --- | --- | --- | --- |
| 7. Ứng dụng / 6. Trình diễn / 5. Phiên | 5. Ứng dụng | 4. Ứng dụng | HTTP, DNS, SMTP, FTP, DHCP, SSH |
| 4. Giao vận | 4. Giao vận | 3. Giao vận | TCP, UDP, SCTP |
| 3. Mạng | 3. Mạng | 2. Internet | IPv4, IPv6, ICMP, OSPF (ARP ở ranh giới L2/L3) |
| 2. Liên kết dữ liệu | 2. Liên kết dữ liệu | 1. Truy nhập mạng | Ethernet, Wi-Fi, PPP, HDLC, ARP |
| 1. Vật lý | 1. Vật lý | *(gộp vào 1. Truy nhập mạng)* | Cáp đồng/quang, tín hiệu bit |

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

| Trường phân loại khi giải đóng gói | Giá trị mã | Tải bên trong / Giao thức đích |
| --- | --- | --- |
| IPv4 `Protocol` | `1` | `ICMP` (Thông điệp điều khiển/báo lỗi mạng) |
| IPv4 `Protocol` | `6` | `TCP` (`TCP Segment` — tầng Giao vận tin cậy) |
| IPv4 `Protocol` | `17` | `UDP` (`UDP Datagram` — tầng Giao vận không kết nối) |
| IPv4 `Protocol` | `50` / `51` | `ESP` / `AH` (Bảo mật IPsec tầng Mạng) |
| Ethernet `EtherType` | `0x0800` / `0x0806` / `0x86DD` | `IPv4` / `ARP` / `IPv6` |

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
9. **3 tiêu chí đánh giá hệ thống mạng (MMT.pdf Ch.1):** **Hiệu năng (Performance)** (thời gian truyền, thời gian đáp ứng, thông lượng, độ trễ), **Độ tin cậy (Reliability)** (tần suất lỗi, thời gian phục hồi) và **Bảo mật (Security)**.
10. **Phân biệt Băng thông (Bandwidth) vs Thông lượng (Throughput):** Băng thông là dung lượng truyền tối đa về mặt lý thuyết của đường truyền (bps), còn Thông lượng là tốc độ dữ liệu thực tế truyền thành công qua mạng (luôn $\le$ băng thông).
11. **Hiệu suất truyền tin (Transmission Efficiency):** Trên liên kết gửi 1 gói rồi chờ phản hồi (Stop-and-Wait), hiệu suất bằng $\eta = \frac{d_{trans}}{d_{trans}+2d_{prop}} = \frac{1}{1+2a}$ với $a = \frac{d_{prop}}{d_{trans}}$; còn hiệu suất sử dụng khung/gói bằng $\eta_{frame} = \frac{L_{payload}}{L_{payload}+L_{header}}$.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Bài toán | Công thức giải nhanh |
| --- | --- |
| Đổi đơn vị chuẩn mạng | $1\text{ Byte} = 8\text{ bit}$; $1\text{ Mbps} = 10^6\text{ bps}$; $1\text{ ms} = 10^{-3}\text{ s}$ |
| Tỉ số trễ | $d_{trans} = L/R$, $d_{prop} = d/s$, tỉ số $d_{prop}/d_{trans}$ |
| Truyền 1 tệp qua nút cổ chai (pipeline lý tưởng) | $T \approx \frac{\text{Kích thước tệp (bit)}}{\min(R_1, R_2, \dots)}$ |
| 1 gói qua $M$ chặng đồng nhất | $T_1 = M(d_{trans} + d_{prop})$ |
| $N$ gói pipeline qua $M$ chặng đồng nhất | $T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$ |
| Hiệu suất truyền (gửi–chờ) | $\eta = \frac{d_{trans}}{d_{trans}+2d_{prop}} = \frac{1}{1+2a}$ với $a = d_{prop}/d_{trans}$ |
| Hiệu suất khung/gói | $\eta_{frame} = \frac{L_{payload}}{L_{total}}$ |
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

**Câu 3:** Truyền $N = 5$ gói tin kích thước $L = 1000\text{ Byte}$ theo cơ chế pipeline (store-and-forward) qua $M = 3$ liên kết nối tiếp đồng nhất, mỗi liên kết dài $d = 200\text{ km}$, tốc độ $R = 8\text{ Mbps}$, tốc độ lan truyền $s = 2 \times 10^8\text{ m/s}$ (bỏ qua $d_{proc}, d_{queue}$). Tổng thời gian từ lúc bit đầu rời nguồn đến khi bit cuối của gói thứ 5 tới đích là bao nhiêu?

- A. $6\text{ ms}$
- B. $10\text{ ms}$ **(Đáp án đúng)**
- C. $15\text{ ms}$
- D. $30\text{ ms}$
- *Giải thích:* $d_{trans} = \frac{1000 \times 8}{8 \times 10^6} = 1\text{ ms}$; $d_{prop} = \frac{2 \times 10^5}{2 \times 10^8} = 1\text{ ms}$. Áp dụng pipeline: $T_5 = 3(1 + 1) + (5 - 1) \times 1 = 6 + 4 = 10\text{ ms}$.

**Câu 4:** Trên một liên kết gửi–chờ (Stop-and-Wait), mỗi khung có thời gian truyền dẫn $d_{trans} = 1\text{ ms}$ và thời gian lan truyền một chiều $d_{prop} = 2\text{ ms}$. Hiệu suất truyền tin $\eta$ của liên kết bằng bao nhiêu?

- A. $20\%$ **(Đáp án đúng)**
- B. $33{,}3\%$
- C. $50\%$
- D. $80\%$
- *Giải thích:* Ta có $a = \frac{d_{prop}}{d_{trans}} = \frac{2}{1} = 2 \Rightarrow \eta = \frac{1}{1 + 2a} = \frac{1}{1 + 4} = 0{,}2 = 20\%$.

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
6. **[Mở rộng tham khảo] Lập trình phía máy khách và phía máy chủ:** Lập trình phía máy khách (`client-side`) chạy trên trình duyệt, chủ yếu xử lý giao diện, tương tác và kiểm tra dữ liệu sơ bộ bằng HTML, CSS, JavaScript; mã nguồn có thể bị người dùng xem nên không đáng tin cậy cho bảo mật. Lập trình phía máy chủ (`server-side`) chạy trên máy chủ, xử lý nghiệp vụ, xác thực, phân quyền và truy cập cơ sở dữ liệu; kết quả kiểm tra tại máy chủ mới có tính quyết định. Ứng dụng Web hiện đại thường kết hợp cả hai phía thông qua yêu cầu HTTP hoặc API.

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
