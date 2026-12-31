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
| Header IPv4 (20 B cơ bản) | B1 Ver+HLEN · B2 ToS · B3–4 TotalLen · B5–6 ID · B7–8 Flags/Offset · B9 TTL · B10 Protocol · B11–12 Checksum | `HLEN=8` $\Rightarrow 32\text{ B}$; Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |
| Header IPv6 (40 B cố định) | B1–4 Ver/TC/Flow · B5–6 PayloadLen · **B7 Next Header** · B8 Hop Limit | `Next Header` nằm ở **byte 7 (bit 48–55)** |
| Chọn Subnet tối ưu ($H$ máy) | Tìm $h$ nhỏ nhất: $2^h - 2 \ge H \Rightarrow /(32-h)$ | 5→`/29`, 10→`/28`, 100→`/25`, 1000→`/22` |
| Phân mảnh IPv4 (Offset) | $\text{Offset} = \text{Byte đầu mảnh} / 8$ | Mảnh 1 tải $552\text{ B} \Rightarrow$ mảnh 2 Offset $= 69$ |
| Bảo mật tầng mạng IPsec | `AH` (51): xác thực · `ESP` (50): mã hóa + xác thực | Transport (giữa 2 host) vs Tunnel (VPN qua 2 gateway) |

---

## Chuyên đề 4.1: Tổng quan tầng mạng & chuyển tiếp

- **Sơ đồ minh họa trực quan (SVG trên web):** `routing_vs_forwarding`
- **Kế thừa:** Chương 1 & 5: Chuyển mạch Datagram, địa chỉ IP vs MAC.

### Bối cảnh tổng quan

Tầng Liên kết chỉ lo đưa khung giữa hai thiết bị kề nhau, nhưng để dữ liệu vượt qua hàng chục mạng khác nhau từ Việt Nam sang Mỹ thì cần **Tầng Mạng (IP)** và các Router. Bài học mở đầu Chương 4 phân tách rạch ròi hai công việc cốt lõi của Router: **Định tuyến (lập bản đồ)** và **Chuyển tiếp (đẩy gói ra cổng)**, kèm vòng lặp xử lý TTL và Checksum tại mỗi chặng.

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
9. **3 công thức trích xuất khối CIDR bằng mặt nạ (MMT.pdf tr. 179):** Số địa chỉ $N = \text{NOT}(\text{mask}) + 1$; Địa chỉ đầu tiên (Network) $= \text{IP} \mathbin{\text{AND}} \text{mask}$; Địa chỉ cuối cùng (Broadcast) $= \text{IP} \mathbin{\text{OR}} (\text{NOT}\,\text{mask})$.
10. **Cơ chế NAT / PAT (NAPT — MMT.pdf Ch.5):** Router biên dịch địa chỉ IP riêng (Private) nội bộ sang IP công cộng (Public) để truy cập Internet nhằm tiết kiệm IPv4. Với **PAT/NAPT** (dịch cả IP lẫn Port), nhiều máy nội bộ dùng chung **1 địa chỉ IP công cộng duy nhất** nhờ bảng ánh xạ cặp `(Private IP, Private Port)` $\leftrightarrow$ `(Public IP, Public Port)`.
11. **Ghi chú theo MMT.pdf tr. 183:** Theo chuẩn IETF, có 3 dải Private (RFC 1918) và `169.254.0.0/16` là Link-Local/APIPA (RFC 3927); tuy nhiên trong **Giáo trình MMT.pdf**, cả 4 dải này được liệt kê chung vào nhóm các khối địa chỉ dành riêng không định tuyến ra Internet.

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
6. **Mẫu giải chuẩn chia VLSM 3 LAN (Ví dụ 5.4 MMT.pdf tr. 180):** Cho mạng gốc `192.168.10.0/24` cần chia cho LAN A ($100$ máy), LAN B ($50$ máy), LAN C ($10$ máy). Bước 1: Sắp xếp từ lớn đến nhỏ ($100 \rightarrow 50 \rightarrow 10$). Bước 2: Tìm $h$ nhỏ nhất sao cho $2^h - 2 \ge \text{Host}$: LAN A ($100$ máy) $\Rightarrow h=7$ (`/25`, Block $128$: `.0/25`, Host `.1–.126`, Broadcast `.127`); LAN B ($50$ máy) $\Rightarrow h=6$ (`/26`, Block $64$: `.128/26`, Host `.129–.190`, Broadcast `.191`); LAN C ($10$ máy) $\Rightarrow h=4$ (`/28`, Block $16$: `.192/28`, Host `.193–.206`, Broadcast `.207`). Lưu ý: đề cho *khối gồm $N$ địa chỉ* dùng $2^h \ge N$; đề cho *phòng $H$ máy/host* bắt buộc dùng $2^h - 2 \ge H$.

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

**Câu 3:** Một doanh nghiệp được cấp mạng `192.168.10.0/24` và chia VLSM tối ưu (từ lớn đến nhỏ) cho 3 LAN: LAN A ($100$ máy), LAN B ($50$ máy), LAN C ($10$ máy). Địa chỉ mạng và địa chỉ Broadcast của **LAN C** lần lượt là gì?

- A. `192.168.10.192/28` và `192.168.10.207` **(Đáp án đúng)**
- B. `192.168.10.192/29` và `192.168.10.199`
- C. `192.168.10.128/28` và `192.168.10.143`
- D. `192.168.10.200/28` và `192.168.10.215`
- *Giải thích:* LAN A lấy `.0/25` (.0–.127), LAN B lấy `.128/26` (.128–.191), LAN C cần $10$ máy nên dùng `/28` (Block $16$, $14$ host) bắt đầu tại `.192` $\Rightarrow$ Broadcast $= 192 + 16 - 1 = 207$.

---

## Chuyên đề 4.4: Header IPv4 & phân mảnh

- **Sơ đồ minh họa trực quan (SVG trên web):** `ipv4_header_fragmentation`
- **Kế thừa:** MTU (Chương 1) và phép tính byte/bit.

### Bối cảnh tổng quan

Một gói tin IPv4 kích thước lớn khi đi vào liên kết có **MTU nhỏ hơn** sẽ không thể chui lọt nguyên khối — Router buộc phải cắt gói thành nhiều mảnh nhỏ và để máy đích lắp ráp lại. Chuyên đề này giúp bạn giải mã các trường then chốt trong Header IPv4 (`HLEN`, `Total Length`, `TTL`, `Protocol`) và làm chủ quy tắc tính `MF`, `Fragment Offset` (chia 8).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Header IPv4 tối thiểu 20 byte (`HLEN = 5`, đơn vị là từ 4-byte) và tối đa 60 byte (`HLEN = 15`, tối đa 40 byte Options). Nếu 4 bit đầu là `0100` (=4, IPv4) mà 4 bit HLEN nhỏ hơn 5 (như `0010` = 2) thì gói tin lỗi và bị hủy ngay.
2. Trường `Total Length` (16 bit) là tổng kích thước gói IP (Header + Payload). Trường `Protocol` cho biết giao thức tầng trên: `1` = ICMP, `6` = TCP, `17` = UDP. Trường `TTL` giảm 1 sau mỗi router để chống lặp vô hạn.
3. Phân mảnh IPv4 dựa trên 3 trường: `Identification` (giống nhau cho mọi mảnh cùng gói gốc), `Flags` (`DF` = Don't Fragment, `MF` = 1 nếu còn mảnh sau và `MF` = 0 ở mảnh cuối cùng), và `Fragment Offset` (tính bằng đơn vị **8 byte**).
4. Kích thước phần dữ liệu (Payload) của mọi mảnh trước mảnh cuối bắt buộc phải là **bội số của 8 byte** (không vượt quá $\text{MTU} - \text{Header}$).
5. **Header Checksum tính riêng cho từng mảnh:** Trong cùng một lần phân mảnh, mọi mảnh giữ nguyên `Identification`, `TTL` (sau khi router đã giảm 1 cho chặng này), địa chỉ IP nguồn và IP đích; nhưng `Total Length`, cờ `MF` và `Fragment Offset` thay đổi theo từng mảnh nên `Header Checksum` phải được **tính lại riêng cho header của mỗi mảnh**, không sao chép từ gói gốc hay mảnh khác.
6. **DF = 1 và gói vượt MTU:** Nếu `DF = 1` mà kích thước gói lớn hơn MTU của liên kết ra, router **không được phân mảnh**, phải **hủy gói** và gửi ICMP **Fragmentation Needed** (Type 3, Code 4, kèm MTU của chặng tiếp theo) về **máy nguồn** để nguồn giảm kích thước gói/segment rồi gửi lại — cơ chế nền của Path MTU Discovery.
7. **Phân mảnh của mảnh (Re-fragmentation — MMT.pdf Hình 5.18–5.19, tr. 200):** Nếu một mảnh đã được cắt trước đó lại đi vào liên kết có MTU nhỏ hơn nữa, router tiếp tục chia nhỏ mảnh đó. Tất cả các mảnh con vẫn giữ nguyên `Identification`, và trường `Fragment Offset` **luôn tính tương đối so với byte 0 của gói dữ liệu gốc ban đầu** (chỉ mảnh cuối cùng của toàn bộ gói gốc mới có `MF = 0`).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header IPv4 (20 B cố định) | Byte | Bit | Độ dài & Ý nghĩa nhanh |
| --- | --- | --- | --- |
| `Version` (4b) + `HLEN` (4b) | **Byte 1** | Bit 0–3 / 4–7 | IPv4 = 4; Header $= \text{HLEN} \times 4$ B ($5..15$) |
| **`Service Type / ToS` (DSCP + ECN)** | **Byte 2** | **Bit 8–15** | 8 bit — ưu tiên chất lượng dịch vụ (QoS) |
| `Total Length` (16b) | **Byte 3–4** | Bit 16–31 | 16 bit — Tổng gói $= \text{Header} + \text{Payload}$ |
| **`Identification` (16b)** | **Byte 5–6** | **Bit 32–47** | 16 bit — cùng giá trị cho mọi mảnh cùng gói gốc |
| `Flags` (3b: 0, DF, MF) + `Fragment Offset` (13b) | **Byte 7–8** | Bit 48–63 | Offset $=$ byte đầu mảnh $/ 8$ |
| `TTL` (8b) / `Protocol` (8b) | **B9 / B10** | 64–71 / 72–79 | Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |
| `Header Checksum` (16b) | **Byte 11–12** | Bit 80–95 | 16 bit — chỉ kiểm tra Header, tính lại mỗi Router |
| `Source IP` / `Destination IP` | **B13–16 / B17–20** | 96–159 | 32 bit mỗi địa chỉ IPv4 |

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

**Câu 3:** Một gói IPv4 có `Total Length = 3020` byte (Header $20$ byte, `DF = 0`) đi qua liên kết có `MTU = 1420` byte. Gói được cắt thành mấy mảnh và mảnh cuối cùng có bộ giá trị `(Total Length, MF, Fragment Offset)` bằng bao nhiêu?

- A. $3$ mảnh; `(220, 0, 350)` **(Đáp án đúng)**
- B. $3$ mảnh; `(200, 0, 350)`
- C. $3$ mảnh; `(220, 1, 2800)`
- D. $2$ mảnh; `(1620, 0, 175)`
- *Giải thích:* Payload gốc $= 3020 - 20 = 3000\text{ B}$. Tải tối đa mỗi mảnh $= \lfloor(1420-20)/8\rfloor \times 8 = 1400\text{ B}$. Mảnh 1: $1400\text{ B}$ (Offset $0$, MF $=1$); Mảnh 2: $1400\text{ B}$ (Offset $1400/8=175$, MF $=1$); Mảnh 3: còn $200\text{ B}$ $\Rightarrow$ Total Length $= 220\text{ B}$, MF $= 0$, Offset $= 2800/8 = 350$.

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
6. **Hợp nhất giao thức phụ trợ & Tunneling IPv6 (MMT.pdf tr. 191–192, Câu 9–10 tr. 233):** Tầng mạng IPv4 có 3 giao thức phụ trợ gồm **ICMPv4** (báo lỗi/chẩn đoán), **IGMP** (quản lý nhóm Multicast) và **ARP** (phân giải IP $\rightarrow$ MAC); sang IPv6, cả 3 chức năng này được gộp/thay thế bởi một giao thức duy nhất là **ICMPv6**. Địa chỉ IPv6 Global Unicast (`2000::/3`) luôn có **3 bit đầu tiên là `001`**. Khi dùng kỹ thuật **Tunneling** đóng gói gói IPv6 bên trong gói IPv4, trường `Protocol` của Header IPv4 bọc ngoài mang giá trị **`41`**.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header IPv6 (40 B cố định) | Byte | Bit | Độ dài |
| --- | --- | --- | --- |
| `Version` (6) / `Traffic Class` / `Flow Label` | Byte 1–4 | 0–3 / 4–11 / 12–31 | 4b / 8b / 20b |
| `Payload Length` | Byte 5–6 | Bit 32–47 | 16 bit |
| **`Next Header`** (giao thức tầng trên/header mở rộng) | **Byte 7** | **Bit 48–55** | **8 bit** |
| `Hop Limit` (tương đương TTL) | Byte 8 | Bit 56–63 | 8 bit |
| `Source IPv6` / `Destination IPv6` | B9–24 / B25–40 | 64–191 / 192–319 | 128 bit mỗi trường |

**Dải IPv6 cần nhớ:** Loopback `::1/128` | Link-local `fe80::/10` | Unique Local `fc00::/7` | Global Unicast `2000::/3` | Multicast `ff00::/8`.

**Hợp nhất IPv6:** `ICMPv4 + IGMP + ARP` $\rightarrow$ **`ICMPv6`** | **3 bit đầu `2000::/3`:** `001` | **IPv6-in-IPv4 Tunnel:** IPv4 `Protocol = 41`.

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

**Câu 3:** Trong kiến trúc IPv6, ba giao thức phụ trợ nào của tầng mạng IPv4 được hợp nhất vào giao thức `ICMPv6`, và 3 bit đầu tiên của địa chỉ IPv6 Global Unicast (`2000::/3`) là gì?

- A. ICMPv4, IGMP, ARP và 3 bit đầu 001 **(Đáp án đúng)**
- B. TCP, UDP, ARP và 3 bit đầu 111
- C. DNS, DHCP, ICMPv4 và 3 bit đầu 010
- D. OSPF, RIP, BGP và 3 bit đầu 100
- *Giải thích:* Theo Chương 5 MMT.pdf (tr. 233), `ICMPv6` đảm nhận vai trò của cả `ICMPv4`, `IGMP` (quản lý nhóm multicast) và `ARP` (qua NDP); tiền tố `2000::/3` có chữ số hex đầu là `2` (`0010`) nên 3 bit đầu cố định là `001`.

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
14. **So sánh RIPv1 và RIPv2 (classful vs classless):** RIPv1 là giao thức định tuyến phân lớp (classful) không gửi kèm mặt nạ mạng nên không hỗ trợ mạng con độ dài thay đổi; **RIPv2** gửi kèm Subnet Mask trong bản tin cập nhật và không bắt buộc gộp tuyến về biên lớp nên hỗ trợ đầy đủ **VLSM/CIDR** và các mạng con không liên tục.
15. **Phương trình cập nhật Bellman-Ford (MMT.pdf Mục 5.5.2, tr. 207):** Chi phí nhỏ nhất từ nút $x$ tới đích $y$ qua các láng giềng trực tiếp $v \in N(x)$ được tính bằng $D_{xy} = \min_{v \in N(x)} \{c_{xv} + D_{vy}\}$. Khi nhận vector khoảng cách mới từ láng giềng $z$, nút $x$ cập nhật: $D_{xy} = \min\{D_{xy},\; c_{xz} + D_{zy}\}$.
16. **Định tuyến liên hệ tự trị BGP (Border Gateway Protocol):** Giao thức EGP chuẩn của Internet chạy trên **TCP cổng 179**, dùng thuật toán **Path Vector** (quảng bá kèm danh sách các AS đã đi qua trong thuộc tính `AS-PATH` và `NEXT-HOP` để chống vòng lặp định tuyến và áp đặt chính sách giữa các ISP; phân biệt eBGP giữa các AS và iBGP trong cùng AS).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Giao thức | Thuật toán | Metric / Tiêu chí | Đóng gói |
| --- | --- | --- | --- |
| **RIP** | Distance Vector (Bellman-Ford) | Hop count (tối đa 15, 16 = $\infty$) | UDP cổng 520 |
| **OSPF** | Link State (Dijkstra SPF) | Cost ($\propto 1 / \text{Bandwidth}$) | IP Protocol 89 |
| **BGP** | Path Vector | Chính sách AS & `AS-PATH` | TCP cổng 179 |

**Bellman-Ford:** $D_{xy}=\min_{v\in N(x)}\{c_{xv}+D_{vy}\}$  |  **Dijkstra:** $D(v)\leftarrow\min(D(v),D(u)+c(u,v))$  |  **RIP:** cập nhật $30\,\text{s}$, hết hạn tuyến $180\,\text{s}$, metric $16=\infty$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Khi Router OSPF nhận LSA có Sequence Number **bằng** bản đang lưu trong LSDB → Router bỏ qua (không flood lại) vì đã có bản mới nhất đó rồi.
- Quên nguyên tắc LPM: nếu IP đích khớp cả `/17` và `/19` thì luôn chọn `/19`.
- Nhầm OSPF Hello với LSA: Hello duy trì neighbor trên liên kết trực tiếp, còn LSA đồng bộ LSDB để tính SPF.
- Nhầm timer RIP: 30 giây là chu kỳ cập nhật, 180 giây là thời gian hết hạn tuyến.
- Split Horizon là không quảng bá ngược tuyến; Poison Reverse là quảng bá ngược với metric 16.
- RPF kiểm tra giao diện gói multicast đi vào có nằm trên đường ngược ngắn nhất về nguồn hay không, không kiểm tra giao diện đích như định tuyến unicast thông thường.
- Gateway 0.0.0.0 không phải địa chỉ gateway thật mà biểu thị tuyến kết nối trực tiếp, thường không có cờ G.
- RIPv1 không gửi kèm mặt nạ mạng nên không hỗ trợ VLSM/CIDR; phải dùng RIPv2 (có gửi Subnet Mask và tắt tự động gộp tuyến theo biên lớp).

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

**Câu 3:** Trong định tuyến Distance Vector (Bellman-Ford), Router $x$ có 2 láng giềng trực tiếp $a, b$ với chi phí liên kết $c_{xa} = 2$ và $c_{xb} = 5$. Nếu $a$ báo khoảng cách tới mạng $y$ là $D_{ay} = 6$ và $b$ báo $D_{by} = 1$, thì chi phí nhỏ nhất $D_{xy}$ và chặng kế tiếp (Next-hop) mà $x$ chọn là gì?

- A. $D_{xy} = 8$, đi qua $a$
- B. $D_{xy} = 6$, đi qua $b$ **(Đáp án đúng)**
- C. $D_{xy} = 5$, đi qua $b$
- D. $D_{xy} = 3$, đi qua $a$
- *Giải thích:* $D_{xy} = \min(c_{xa}+D_{ay},\; c_{xb}+D_{by}) = \min(2+6,\; 5+1) = \min(8, 6) = 6$, đi qua nút $b$.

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
4. Cơ chế quản lý & chống phát lại: **Hiệp hội bảo mật SA (Security Association)** là kênh bảo mật **một chiều** xác định bởi 3 tham số `(SPI, IP đích, giao thức AH/ESP)`, lưu trong SAD; **Chính sách bảo mật SP** quy định gói nào áp dụng IPsec, lưu trong SPD. Để chống tấn công phát lại (replay), IPsec dùng **số thứ tự (Sequence Number) kết hợp cửa sổ trượt** tại bên nhận (kích thước mặc định **`64`**; bộ đếm `Sequence Number` dài 32 bit — khi chạm giới hạn $2^{32} - 1$ phải hủy SA cũ và thiết lập SA mới).
5. **IKE (Internet Key Exchange):** Là giao thức quản lý khóa và điều khiển của IPsec, thường chạy trên **UDP cổng 500** (khi có NAT-T dùng UDP cổng 4500). IKE **xác thực danh tính đối tác** bằng khóa chia sẻ trước (PSK), chứng thư số/chữ ký số hoặc EAP; đồng thời thương lượng thuật toán mã hóa/xác thực, trao đổi khóa bằng Diffie–Hellman, thống nhất SPI, thời gian sống của SA và các tham số bảo vệ lưu lượng.
6. **Quan hệ IKE–SA:** Sau khi thương lượng thành công, IKE thiết lập **cặp SA một chiều** cho lưu lượng hai hướng và cài các tham số của chúng vào **SAD** để AH/ESP sử dụng khi bảo vệ gói tin. Trong IKEv2, `IKE_SA_INIT` thương lượng thuật toán và trao đổi khóa Diffie–Hellman, `IKE_AUTH` xác thực đối tác và tạo Child SA đầu tiên; `CREATE_CHILD_SA` dùng để tạo thêm hoặc làm mới Child SA. IKEv1 tương ứng gồm Phase 1 thiết lập ISAKMP SA và Phase 2 thiết lập IPsec SA.
7. **Cơ chế tra cứu SPD (MMT.pdf tr. 227–228):** Gồm Outbound SPD (gói đi) và Inbound SPD (gói đến); mỗi gói được tra theo chỉ mục 6 thành phần (*6-tuple*) để quyết định 1 trong **3 hành động**: **Discard** (loại bỏ), **Bypass** (bỏ qua không áp dụng IPsec), hoặc **Apply** (áp dụng bảo mật theo SA trong SAD).
8. **3 giao thức nền tạo nên IKE (MMT.pdf tr. 228):** **Oakley** (tạo khóa), **SKEME** (trao đổi khóa dùng mã hóa khóa công khai xác thực thực thể) và **ISAKMP** (định nghĩa khuôn dạng bản tin chuẩn hóa để thiết lập SA).
9. **So sánh cấu trúc AH vs ESP:** **AH** chỉ có tiêu đề (`Next Header, Payload Length, Reserved, SPI, Sequence Number, Authentication Data`) và **xác thực cả các trường bất biến của IP Header bên ngoài**; **ESP** bao bọc phần tải bằng **ESP Header** (`SPI, Sequence Number`), **ESP Trailer** (`Padding, Pad Length, Next Header` — được mã hóa cùng tải) và **ESP Authentication Data** ở cuối, nhưng **không xác thực IP Header bên ngoài** (do đó ESP tương thích với NAT tốt hơn AH).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Thành phần IPsec | Đặc điểm cốt lõi cần nhớ |
| --- | --- |
| `AH` (Protocol `51`) | Xác thực + Toàn vẹn + Chống phát lại (**không** mã hóa) |
| `ESP` (Protocol `50`) | Mã hóa + Xác thực + Toàn vẹn + Chống phát lại |
| `Transport Mode` | Chỉ bảo vệ payload tầng trên (Host ↔ Host) |
| `Tunnel Mode` | Đóng gói toàn bộ gói IP gốc (VPN Gateway ↔ Gateway) |

**3 hành động của SPD:** `Discard` (hủy) · `Bypass` (bỏ qua IPsec) · `Apply` (áp dụng SA trong SAD).

**Thành phần IKE (MMT.pdf):** `Oakley + SKEME + ISAKMP` | IKE thương lượng SA → AH/ESP bảo vệ dữ liệu.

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
