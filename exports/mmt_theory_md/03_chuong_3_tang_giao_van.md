# Chương 3: Tầng Giao vận (TCP & UDP)

- **Tên chương trong hệ thống:** Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 6 sách `MMT.pdf` (Tầng Giao vận)
- **Số chuyên đề:** 7
- **Kế thừa:** Kế thừa Chương 1–2 về tiến trình ứng dụng, Port mặc định và nhu cầu tin cậy/độ trễ.

## Tóm tắt chương

Đọc sâu vị trí bit/byte của Header UDP (8 B cố định) và TCP (20–60 B, Data Offset, 6 cờ điều khiển), ARQ & Stop-and-Wait, RTT/RTO/MSL (TIME_WAIT = 2MSL), tình huống tính Seq/ACK (nhận 500 B trả ACK 501, đến sai thứ tự N+1 khi chờ N), kiểm soát luồng rwnd, kiểm soát tắc nghẽn TCP (Tahoe/Reno), SCTP và SSL/TLS.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Cơ chế Giao vận | Quy tắc / Bố cục Byte chuẩn | Ghi chú hay hỏi thi |
| --- | --- | --- |
| UDP Header (8 byte cố định) | B1–2 SrcPort · B3–4 DstPort · B5–6 Length · B7–8 Checksum | Payload bắt đầu từ **byte 9**; không khôi phục lỗi |
| TCP Header (20 B cố định) | B1–4 Port · B5–8 Seq · B9–12 Ack · B13 Offset (bit 96–99) · B14 Flags · B15–16 rwnd | Header $= \text{Data Offset} \times 4$ (hợp lệ $5..15$) |
| Tính ACK theo byte | Nhận đủ byte $1..500$ → gửi `ACK = 501` | SYN và FIN mỗi cờ tiêu tốn 1 số thứ tự ảo |
| Ước lượng RTO (RFC 6298) | $\text{Dev}' = (1-\beta)\text{Dev} + \beta\|S - E\|$; $E' = (1-\alpha)E + \alpha S$; $\text{RTO} = E' + 4\text{Dev}'$ | Tính `DevRTT` bằng `EstimatedRTT` cũ |
| MSL & Receive Window | `TIME_WAIT` $= 2\text{MSL}$; Gửi thêm $\le rwnd - \text{inFlight}$ | Chống tràn đệm máy nhận và chống gói cũ lạc mạng |
| Tắc nghẽn TCP, SCTP & SSL/TLS | $W_{eff} = \min(\text{cwnd}, \text{rwnd})$; Reno 3 DupACKs $\Rightarrow \text{cwnd} = \text{cwnd}/2$ | SCTP bắt tay 4 bước (`COOKIE`), CRC-32; SSL/TLS trên TCP |

---

## Chuyên đề 3.1: Tổng quan tầng giao vận, cổng và socket

- **Sơ đồ minh họa trực quan (SVG trên web):** `demux_udp_vs_tcp`
- **Kế thừa:** Chương 1 & 4: Địa chỉ IP (host-to-host) và đóng gói Segment/Datagram.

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

- **Kế thừa:** Số cổng 16-bit và Internet Checksum bù 1 (Chương 5).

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
9. **Quy tắc đặc biệt khi tính UDP Checksum ra `0x0000` (RFC 768):** Trên IPv4, trường Checksum bằng `0x0000` mang nghĩa *không sử dụng checksum*. Do đó, nếu phép tính tổng bù 1 và đảo bit tạo ra kết quả `0x0000`, bên gửi bắt buộc phải ghi giá trị **`0xFFFF`** vào trường Checksum.
10. **Kỹ thuật đọc Header UDP dạng Hex (8 byte = 16 ký tự Hex):** Ví dụ `06 32 00 0D 00 1C E2 17` $\Rightarrow$ Src Port = `0x0632` = $1586$, Dst Port = `0x000D` = $13$ (Daytime), Total Length = `0x001C` = $28\text{ B}$ $\Rightarrow$ Payload = $28 - 8 = 20\text{ B}$, Checksum = `0xE217`.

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

**Câu 3:** Một tiêu đề UDP có nội dung dạng thập lục phân là `CB 84 00 35 00 20 1A 2B`. Gói tin này đang gửi tới dịch vụ chuẩn nào và mang bao nhiêu byte dữ liệu (Payload)?

- A. Dịch vụ HTTP (cổng 80), Payload $32\text{ B}$
- B. Dịch vụ DNS (cổng 53), Payload $24\text{ B}$ **(Đáp án đúng)**
- C. Dịch vụ DNS (cổng 53), Payload $32\text{ B}$
- D. Dịch vụ DHCP (cổng 67), Payload $20\text{ B}$
- *Giải thích:* Byte 3–4 là Dst Port = `0x0035` = $3 \times 16 + 5 = 53$ (DNS); Byte 5–6 là Length = `0x0020` = $32\text{ B}$ $\Rightarrow$ Payload = $32 - 8 = 24\text{ B}$.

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
8. **Quy tắc tiêu thụ số thứ tự (MMT.pdf Câu 10, tr. 301):** Phân đoạn `SYN` thuần tiêu thụ **1** số; `FIN` thuần tiêu thụ **1** số; `SYN+ACK` tiêu thụ **1** số; `ACK` thuần ($0$ byte dữ liệu) tiêu thụ **0** số; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng **$k$** số.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Trường Header TCP (20 B cố định) | Byte | Bit | Ghi chú |
| --- | --- | --- | --- |
| `Source Port` / `Dest Port` | B1–2 / B3–4 | 0–15 / 16–31 | 16 bit mỗi trường |
| `Sequence Number` | Byte 5–8 | Bit 32–63 | 32 bit, chỉ số byte đầu tiên |
| `Acknowledgment Number` | Byte 9–12 | Bit 64–95 | 32 bit, byte tiếp theo mong đợi |
| `Data Offset` (4 bit) | Byte 13 (4b cao) | Bit 96–99 | Hợp lệ $5..15$ ($\times 4 = 20..60\text{ B}$) |
| `Reserved` (6 bit) | Byte 13–14 | Bit 100–105 | 6 bit dự trữ (= 0 theo RFC 793) |
| Cờ điều khiển (`URG, ACK, PSH, RST, SYN, FIN`) | Byte 14 (6b thấp) | Bit 106–111 | 6 cờ chuẩn trong byte thứ 14 |
| `Receive Window (rwnd)` | Byte 15–16 | Bit 112–127 | 16 bit kiểm soát luồng |
| `Checksum` / `Urgent Pointer` | B17–18 / B19–20 | 128–143 / 144–159 | 16 bit mỗi trường |

**Ví dụ tính ACK chuẩn:** Nhận đủ 500 byte đầu (byte $1..500$) $\Rightarrow$ gửi `ACK = 501` (SYN/FIN tốn 1 số thứ tự ảo).

**Delayed ACK:** $T_{delay} \le 500\text{ ms}$ | **TIME_WAIT:** $T_{wait}=2\times MSL$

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

- **Kế thừa:** Cơ chế ARQ (Chương 5) và RTT (Chương 1).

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
9. **Kịch bản chuẩn xử lý mất gói / đến sai thứ tự:** Giả sử A gửi 4 segment (mỗi segment $200$ byte): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`, bị mất), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). B nhận Seg 1 (byte $101..300$) trả `ACK = 301`; khi nhận Seg 3 ($501..700$) và Seg 4 ($701..900$) trong lúc vẫn thiếu byte $301$, B **lưu đệm cả Seg 3 và Seg 4** và mỗi lần đều gửi lại **Duplicate ACK = 301**. Ngay khi Seg 2 được truyền lại và tới đích, B ghép liền mạch byte $101..900$ và trả thẳng **ACK tích lũy = 901**.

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

**Câu 3:** Bên A gửi 4 segment TCP (mỗi segment dài $200\text{ byte}$): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). Nếu chỉ riêng Seg 2 bị mất, bên B sẽ gửi giá trị ACK nào sau khi nhận Seg 3, Seg 4 và sau khi nhận Seg 2 truyền lại?

- A. ACK 701, ACK 901, ACK 501
- B. ACK 301, ACK 301, ACK 901 **(Đáp án đúng)**
- C. ACK 301, ACK 301, ACK 501
- D. Hủy Seg 3 và Seg 4, chỉ gửi ACK 501
- *Giải thích:* Seg 3 và Seg 4 đến sớm được đệm lại nhưng vẫn báo thiếu byte 301 (DupACK 301). Khi Seg 2 ($301..500$) tới, B đã có liền mạch tới byte $900$ nên trả ACK tích lũy 901.

**Câu 4:** Cho $\text{EstimatedRTT}_{\text{cũ}} = 100\text{ ms}$, $\text{DevRTT}_{\text{cũ}} = 10\text{ ms}$ ($\alpha = 0{,}125$, $\beta = 0{,}25$). Sau khi đo được $\text{SampleRTT} = 140\text{ ms}$, giá trị `RTO` mới theo RFC 6298 bằng bao nhiêu?

- A. $155\text{ ms}$
- B. $170\text{ ms}$
- C. $175\text{ ms}$ **(Đáp án đúng)**
- D. $180\text{ ms}$
- *Giải thích:* $\text{DevRTT}_{\text{mới}} = 0{,}75(10) + 0{,}25|140-100| = 17{,}5\text{ ms}$; $\text{EstimatedRTT}_{\text{mới}} = 0{,}875(100) + 0{,}125(140) = 105\text{ ms}$ $\Rightarrow$ $\text{RTO} = 105 + 4(17{,}5) = 175\text{ ms}$.

---

## Chuyên đề 3.6: TCP: kiểm soát luồng

- **Kế thừa:** Điều khiển luồng và bộ đệm nhận (Chương 5).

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

## Chuyên đề 3.7: Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS

- **Kế thừa:** Chương 3: Truyền tin cậy TCP, cửa sổ nhận rwnd và ghép/tách kênh.

### Bối cảnh tổng quan

Ngoài việc bảo vệ bộ đệm máy nhận (`rwnd`), TCP còn phải bảo vệ toàn bộ mạng trung gian khỏi sụp đổ khi quá tải bằng **Kiểm soát tắc nghẽn (Congestion Control)**. Chuyên đề này tổng hợp trọn bộ 3 mục lớn của Chương 6 giáo trình `MMT.pdf`: **Kiểm soát tắc nghẽn TCP (Slow Start, AIMD, Tahoe/Reno)**, **giao thức SCTP** (Mục 6.4) và **bảo mật tầng giao vận SSL/TLS** (Mục 6.6).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. **Kiểm soát tắc nghẽn TCP (MMT.pdf Mục 6.5, tr. 286):** Bảo vệ mạng trung gian khỏi quá tải bằng biến cửa sổ tắc nghẽn `cwnd`. Cửa sổ gửi hiệu dụng của bên gửi luôn thỏa mãn $W_{eff} = \min(\text{cwnd}, \text{rwnd})$.
2. **3 pha kiểm soát tắc nghẽn TCP:** (1) **Slow Start**: khởi tạo $\text{cwnd} = 1\text{ MSS}$, mỗi ACK tăng thêm $1\text{ MSS}$ $\Rightarrow$ **tăng gấp đôi theo hàm mũ sau mỗi RTT** cho đến ngưỡng `ssthresh`; (2) **Congestion Avoidance (AIMD)**: khi $\text{cwnd} \ge \text{ssthresh}$, tăng tuyến tính chỉ **$+1\text{ MSS}$ mỗi RTT**; (3) **Phát hiện mất gói & Phục hồi nhanh**: khi **Timeout**, cả Tahoe và Reno đặt $\text{ssthresh} = \text{cwnd}/2$ và kéo $\text{cwnd} = 1\text{ MSS}$; khi nhận **3 Duplicate ACKs**, **TCP Tahoe** vẫn kéo $\text{cwnd} = 1\text{ MSS}$, còn **TCP Reno** đặt $\text{ssthresh} = \text{cwnd}/2$ và $\text{cwnd} = \text{ssthresh}$ (vào Fast Recovery).
3. **Giao thức SCTP (MMT.pdf Mục 6.4, tr. 273–283):** Kết hợp độ tin cậy của TCP với bảo toàn ranh giới thông điệp (*message-oriented*) của UDP; hỗ trợ **đa luồng (multi-streaming)** tránh nghẽn đầu hàng đợi và **đa địa chỉ (multi-homing)** dự phòng đường truyền. Gói SCTP gồm **General Header 12 byte** (`Source Port` 16b, `Dest Port` 16b, `Verification Tag` 32b định danh liên kết, `Checksum CRC-32` 32b) theo sau là các `Control Chunks` (đứng trước) và `Data Chunks`. Trong mỗi `DATA Chunk` dùng 3 bộ số tách biệt: **TSN** (đánh số khối dữ liệu để truyền tin cậy, xác nhận bằng `SACK`), **SI** (Stream Identifier — định danh luồng) và **SSN** (Stream Sequence Number — thứ tự trong luồng; bỏ qua nếu bật cờ `U` không thứ tự). Thiết lập liên kết bằng **bắt tay 4 bước** (`INIT` $\rightarrow$ `INIT-ACK` kèm `COOKIE` chống SYN Flood $\rightarrow$ `COOKIE-ECHO` $\rightarrow$ `COOKIE-ACK`); **đóng liên kết bằng 3 bước** (`SHUTDOWN` $\rightarrow$ `SHUTDOWN-ACK` $\rightarrow$ `SHUTDOWN-COMPLETE`) và **không hỗ trợ nửa-đóng (half-close)** như TCP.
4. **Bảo mật tầng giao vận SSL/TLS (MMT.pdf Mục 6.6, tr. 292–298):** Hoạt động giữa tầng Ứng dụng và giao thức hướng kết nối TCP (không dùng cho UDP hay giao tiếp 1 chiều như Email). Kiến trúc SSL gồm **4 giao thức con**: (1) **Handshake Protocol** (thương lượng bộ mật mã, xác thực chứng chỉ, tạo tham số bí mật), (2) **ChangeCipherSpec Protocol** (báo hiệu sẵn sàng chuyển sang dùng bộ khóa/mật mã vừa thương lượng), (3) **Alert Protocol** (báo lỗi hoặc sự kiện bất thường), và (4) **Record Protocol** (phân mảnh $\le 2^{14}\text{ byte}$, nén tùy chọn, gắn mã xác thực `MAC`, mã hóa đối xứng và đóng khung gửi xuống TCP). SSL phân biệt rõ **Phiên (Session)** (lưu thông tin chung dài hạn như Session ID, chứng chỉ, bộ mật mã, Master Secret) với **Kết nối (Connection)** (1 phiên có thể gồm nhiều kết nối đóng–mở lại mà không cần bắt tay xác thực lại từ đầu).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Sự kiện tắc nghẽn TCP | `ssthresh` mới | `cwnd` mới (TCP Tahoe) | `cwnd` mới (TCP Reno) |
| --- | --- | --- | --- |
| **Hết giờ (Timeout)** | $\text{cwnd}/2$ | $1\text{ MSS}$ (Slow Start) | $1\text{ MSS}$ (Slow Start) |
| **3 Duplicate ACKs** | $\text{cwnd}/2$ | $1\text{ MSS}$ (Slow Start) | `ssthresh` (Fast Recovery) |

| Giao thức | Thành phần cốt lõi cần nhớ | Điểm phân biệt với TCP |
| --- | --- | --- |
| **SCTP** | General Header `12 B` (`Verification Tag`, `CRC-32`); `TSN` (truyền) vs `SI/SSN` (luồng) | Bắt tay **4 bước** (`COOKIE`); đóng **3 bước** (**không** half-close) |
| **SSL/TLS** | 4 giao thức con: `Handshake`, `ChangeCipherSpec`, `Alert`, `Record` | Phân biệt **Session** (lưu Master Secret) vs **Connection** |

**Cửa sổ gửi hiệu dụng:** $W_{eff} = \min(\text{cwnd}, \text{rwnd})$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm Slow Start tăng tuyến tính — thực tế Slow Start tăng **hàm mũ** (gấp đôi mỗi RTT), chỉ Congestion Avoidance mới tăng tuyến tính ($+1\text{ MSS}$/RTT).
- Nhầm SCTP bắt tay 3 bước như TCP — SCTP dùng **bắt tay 4 bước** kèm `COOKIE` để chống tấn công SYN Flood.
- Nhầm SSL/TLS bảo vệ ở tầng Mạng như IPsec — SSL/TLS hoạt động phía trên TCP ở tầng Giao vận (end-to-end cho từng kết nối ứng dụng).
- Nhầm SCTP hỗ trợ đóng kết nối nửa-đóng (half-close) 4 bước như TCP — SCTP đóng liên kết bằng **3 bước** và **không hỗ trợ half-close**.
- Nhầm SSL/TLS chạy được trên UDP — theo MMT.pdf tr. 292, SSL/TLS yêu cầu tầng giao vận hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.
- Nhầm **Session** và **Connection** trong SSL là một — một **Session** có thể chứa nhiều **Connection** kế tiếp nhau dùng chung Master Secret.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Một kết nối **TCP Reno** có $\text{MSS} = 1\text{ KB}$, đang ở Congestion Avoidance với $\text{cwnd} = 16\text{ KB}$ ($\text{rwnd} = 64\text{ KB}$). Khi nhận được **3 Duplicate ACKs**, giá trị `ssthresh` và `cwnd` mới lần lượt là bao nhiêu?

- A. $\text{ssthresh} = 8\text{ KB},\; \text{cwnd} = 1\text{ KB}$
- B. $\text{ssthresh} = 8\text{ KB},\; \text{cwnd} = 8\text{ KB}$ **(Đáp án đúng)**
- C. $\text{ssthresh} = 16\text{ KB},\; \text{cwnd} = 8\text{ KB}$
- D. $\text{ssthresh} = 8\text{ KB},\; \text{cwnd} = 16\text{ KB}$
- *Giải thích:* Gặp 3 DupACKs, TCP Reno đặt $\text{ssthresh} = \text{cwnd}/2 = 8\text{ KB}$ và giảm một nửa $\text{cwnd} = \text{ssthresh} = 8\text{ KB}$ (chỉ TCP Tahoe hoặc Timeout mới kéo $\text{cwnd} = 1\text{ KB}$).

**Câu 2:** Đặc điểm nào sau đây thuộc về giao thức SCTP (Mục 6.4 Giáo trình MMT.pdf)?

- A. Hướng dòng byte không ranh giới, bắt tay 3 bước
- B. Bảo toàn ranh giới thông điệp, hỗ trợ multi-streaming, multi-homing và bắt tay 4 bước dùng COOKIE **(Đáp án đúng)**
- C. Không kết nối, không đảm bảo tin cậy như UDP
- D. Chỉ chạy ở tầng Liên kết dữ liệu
- *Giải thích:* SCTP kết hợp truyền tin cậy và bảo toàn ranh giới thông điệp, hỗ trợ đa luồng/đa giao diện và dùng bắt tay 4 bước với `INIT-ACK` mang `COOKIE`.

**Câu 3:** Trong giao thức SSL/TLS (MMT.pdf Mục 6.6), nhận định nào sau đây ĐÚNG về kiến trúc và hoạt động của SSL?

- A. SSL gồm 4 giao thức con (Handshake, ChangeCipherSpec, Alert, Record) và phân biệt rõ Phiên (Session) với Kết nối (Connection) **(Đáp án đúng)**
- B. SSL có thể chạy trực tiếp trên UDP để bảo vệ mọi gói tin không kết nối
- C. SSL chỉ có duy nhất giao thức Record để mã hóa dữ liệu
- D. Trong SSL, mỗi kết nối mới bắt buộc phải tạo một chứng chỉ số hoàn toàn mới
- *Giải thích:* Kiến trúc SSL gồm 4 giao thức con (`Handshake`, `ChangeCipherSpec`, `Alert`, `Record`), chạy trên tầng giao vận hướng kết nối (TCP) và tách bạch Session với Connection.

**Câu 4:** Trong một kết nối TCP, cửa sổ tắc nghẽn $\text{cwnd} = 4000\text{ byte}$, cửa sổ nhận $\text{rwnd} = 5000\text{ byte}$. Bên gửi đã truyền $2000\text{ byte}$ chưa được xác nhận (ACK). Bên gửi được phép truyền thêm tối đa bao nhiêu byte nữa?

- A. $2000\text{ byte}$ **(Đáp án đúng)**
- B. $3000\text{ byte}$
- C. $4000\text{ byte}$
- D. $5000\text{ byte}$
- *Giải thích:* Cửa sổ gửi hiệu dụng $W_{eff} = \min(\text{cwnd}, \text{rwnd}) = \min(4000, 5000) = 4000\text{ byte}$. Vì đã có $2000\text{ byte}$ đang bay chưa ACK nên chỉ được gửi thêm tối đa $4000 - 2000 = 2000\text{ byte}$.

---
