# Đánh giá ngân hàng câu hỏi “Mạng Máy tính” — 03/12/2026

## 1. Kết luận ngắn

Nhận định của Đạt là đúng và mức độ khá nghiêm trọng. Trong **599 câu** của môn **Mạng Máy tính**:

- Đáp án đúng là phương án **dài nhất một cách duy nhất ở 425 câu (71,0%)**. Nếu chọn ngẫu nhiên, một phương án bất kỳ chỉ có khoảng 25% cơ hội là dài nhất duy nhất.
- Độ dài đáp án đúng ở mức trung vị bằng **1,71 lần** độ dài trung bình của ba đáp án nhiễu trong cùng câu.
- **351 câu (58,6%)** có đáp án đúng dài ít nhất 1,5 lần trung bình nhiễu; **236 câu (39,4%)** dài ít nhất gấp đôi.
- Đáp án đúng chứa dấu ngoặc/chú thích ở **394 câu (65,8%)**, trong khi mức tương đương của một đáp án nhiễu trung bình chỉ khoảng **20,3%**.
- Đáp án đúng chứa dấu hai chấm/chấm phẩy — dấu hiệu thường đi kèm giải thích nhiều vế — ở **30,6%**, so với khoảng **9,6%** ở nhiễu.
- Theo thang điểm lộ đáp án tự xây dựng trong báo cáo này, **404 câu (67,4%)** đạt từ 5 điểm trở lên và **98 câu** đạt 8–9 điểm, tức gần như có thể nhận diện bằng hình thức mà chưa cần kiến thức.
- Vị trí đáp án đúng trong CSDL khá cân bằng: A 153, B 148, C 153, D 145. Đây không phải vấn đề chính, dù từng chương có lệch cục bộ.
- Có **3 câu tính toán không có đáp án đúng** cần sửa trước mọi việc khác: `mmt-c2-0030`, `mmt-b6-0022`, `mmt-c7g-0017`.
- Có thêm các câu tiền đề/đáp án sai hoặc lỗi thời rõ: `mmt-c6-0020`, `mmt-c6-0021`, `mmt-c5-0046`.

Ngân hàng có nền kiến thức cổ điển rộng và hint đầy đủ, nhưng hiện đo lẫn hai năng lực: hiểu mạng máy tính và nhận diện phương án được viết đầy đủ nhất. Nếu không cân bằng lại đáp án nhiễu, điểm số sẽ cao hơn năng lực thật, đặc biệt ở câu lý thuyết, Wireshark/CLI và phần bổ trợ vật lý/an toàn mạng.

> Lượt này chỉ sao lưu và đánh giá. **Chưa sửa dữ liệu production.**

## 2. Sao lưu và kiểm chứng phạm vi

- Nguồn: CSDL Turso production của Vercel project `quiz`, lấy cấu hình bằng Vercel CLI vào file tạm quyền 600; không in secret vào báo cáo/log.
- Backup toàn bộ schema và dữ liệu: `backups/quiz-db-full-backup-2026-12-03T14-34-16-486Z.json`
- Checksum: `backups/quiz-db-full-backup-2026-12-03T14-34-16-486Z.json.sha256`
- SHA-256: `d116c5e7415a6d0aad72a1fdaa2fdf7c3834e9649ad44edccf7b4400318b7f61`
- Dung lượng: 2.177.424 byte. Đã đọc lại JSON và chạy `sha256sum -c`: **OK**.
- Số dòng trong backup: `subjects` 3, `questions` 811, `users` 3, `quiz_history` 22.
- Môn đúng là **Mạng Máy tính**, `subject_id = f6f612e5-23ba-4efe-8f39-4d49f3542dcf`, có **599 câu**.
- Sau khi phân tích, đếm lại trực tiếp trên DB production vẫn là 3 môn, 811 câu toàn bộ và 599 câu Mạng Máy tính; khớp backup.
- Thư mục `backups/` và `docs/` đang được `.gitignore` bỏ qua. Backup không được commit vì chứa toàn bộ dữ liệu CSDL, gồm cả bảng người dùng/lịch sử.
- Cả 599 câu đều có 4 phương án, đáp án khớp một phương án, không trùng `external_key`, không trùng nguyên văn câu hỏi và đều có hint `done`. Có 23 câu có ảnh; backup chỉ chứa đường dẫn/caption/alt nên không kiểm chứng trực quan nội dung ảnh.

## 3. Phương pháp đánh giá

1. Phân tích định lượng toàn bộ 599 câu: độ dài ký tự đáp án đúng so với trung bình ba nhiễu, vị trí đáp án, ngoặc/chú thích, dấu câu nhiều mệnh đề, công thức/số, từ tuyệt đối trong nhiễu, trùng/gần trùng, phân bố chương/chủ đề/độ khó/dạng câu.
2. Rà định tính toàn bộ câu hỏi, bốn phương án, đáp án và hint theo ba nhóm chương 1–2, 3–4, 5–7; tự tính lại các câu số học/subnet/header/TCP.
3. Điểm lộ đáp án 0–9 là thang nội bộ để xếp ưu tiên, không phải chuẩn đo lường quốc tế: cộng điểm khi đáp án dài nhất, dài hơn trung bình nhiễu theo các mốc 1,1/1,25/1,5 lần, nhiều ngoặc/mệnh đề/công thức hơn, hoặc nhiễu chứa từ tuyệt đối trong khi đáp án đúng không có.
4. Độ phủ được đối chiếu với khung mạng máy tính phổ thông: OSI/TCP-IP, vật lý, liên kết dữ liệu, mạng/IP/định tuyến, giao vận, ứng dụng, không dây, bảo mật, troubleshooting/Wireshark và các mảng hiện đại như IPv6 vận hành, QUIC, cloud/SDN, QoS/quản trị.

## 4. Mức lộ đáp án

### 4.1. Số liệu toàn bộ

| Chỉ số | Kết quả |
|---|---:|
| Đáp án đúng dài nhất duy nhất | 425/599 (71,0%) |
| Đáp án đúng dài hơn trung bình nhiễu | 534/599 (89,1%) |
| Dài ≥1,1 lần trung bình nhiễu | 446/599 (74,5%) |
| Dài ≥1,25 lần | 413/599 (68,9%) |
| Dài ≥1,5 lần | 351/599 (58,6%) |
| Dài ≥2 lần | 236/599 (39,4%) |
| Đáp án đúng ngắn nhất | 73/599 (12,2%) |
| Trung vị độ dài đáp án đúng | 92 ký tự |
| Trung vị độ dài trung bình của nhiễu | 55,7 ký tự |
| Điểm lộ đáp án ≥5 | 404/599 (67,4%) |
| Điểm lộ đáp án ≥6 | 354/599 (59,1%) |
| Điểm lộ đáp án ≥8 | 98/599 (16,4%) |

Đáp án đúng cũng là phương án có mức trùng từ vựng cao nhất một cách duy nhất với câu hỏi ở 244 câu (40,7%). Đây là dấu hiệu phụ: đáp án đúng thường lặp lại thuật ngữ và cấu trúc của đề, còn nhiễu đi sang khái niệm khác.

### 4.2. Theo chương

| Chương | Số câu | Đáp án dài nhất | Trung vị tỉ lệ dài | Điểm lộ ≥5 |
|---|---:|---:|---:|---:|
| 1. Tổng quan & phân tầng | 93 | 68,8% | 1,37 | 56 |
| 2. Liên kết dữ liệu & LAN | 100 | 71,0% | 1,71 | 68 |
| 3. Tầng mạng, IP & định tuyến | 132 | 59,1% | 1,47 | 77 |
| 4. Tầng giao vận | 70 | 78,6% | 1,95 | 52 |
| 5. Ứng dụng & socket | 88 | 73,9% | 1,85 | 63 |
| 6. Wireshark, lab & troubleshooting | 61 | 80,3% | 2,10 | 48 |
| 7. Vật lý & an toàn mạng | 55 | 78,2% | 2,15 | 40 |

Chương 3 đỡ lộ hơn vì nhiều câu subnet/tính toán có phương án số cùng dạng. Chương 6 và 7 lộ nhất: đáp án đúng thường là lời giải thích đầy đủ cơ chế, nhiễu là khẳng định ngắn hoặc thuộc miền khác.

### 4.3. Theo dạng câu và độ khó

| Nhóm | Số câu | Đáp án dài nhất | Trung vị tỉ lệ dài |
|---|---:|---:|---:|
| Lý thuyết | 417 | 83,9% | 1,92 |
| Tính toán | 123 | 20,3% | 1,01 |
| Tình huống/CLI | 36 | 86,1% | 2,11 |
| Phân tích gói tin | 23 | 82,6% | 2,08 |
| Dễ | 219 | 72,1% | 1,55 |
| Trung bình | 336 | 74,4% | 1,97 |
| Khó | 44 | 38,6% | 1,11 |

Câu tính toán cân bằng tốt hơn rõ rệt. Vấn đề tập trung ở câu lý thuyết và tình huống: độ khó danh nghĩa “trung bình” nhưng người học có thể loại nhiễu bằng độ đầy đủ của văn phong.

### 4.4. Ví dụ tiêu biểu

- `mmt-c4-0042` — Delayed ACK: đáp án đúng dài gấp 3,34 lần trung bình nhiễu, chứa ngưỡng 200 ms, piggybacking và mục đích; nhiễu gồm gửi ACK 3 lần, tắt checksum, trì hoãn 30 giây. Chỉ cần chọn phương án kỹ thuật đầy đủ nhất.
- `mmt-c6-0041` — mật khẩu router: đáp án đúng giải thích cả `enable password` và `line console`; nhiễu nói NAT, FTP và mật khẩu Wi-Fi.
- `mmt-c5-0045` — DNS record: đáp án đúng liệt kê đúng A/AAAA/MX/CNAME; nhiễu ghép record với MAC, UDP, HTTP và TCP congestion.
- `mmt-c7-0035` — bit rate/bit length: đáp án đúng định nghĩa cả hai; nhiễu đổi đơn vị vô lý hoặc nói hai khái niệm luôn bằng nhau.
- `mmt-b6-0055` — hỏi phân biệt POP3/IMAP4 nhưng phương án không có IMAP4; nhiễu là SMTP, DNS, TELNET. Đối thủ cạnh tranh chính bị vắng mặt.

## 5. Lỗi kiến thức và câu mơ hồ ưu tiên cao

### 5.1. Không có đáp án đúng

1. **`mmt-c2-0030` — Pure ALOHA.** Khung 200 bit, kênh 200 kbps, sinh 500 khung/giây cho `G=0,5`, `S=G e^-2G≈0,184` khung thành công trên một thời gian khung, tương ứng khoảng **184 khung/giây**. Đáp án khóa 92 khung/giây do nhân `G` hai lần; 184 không có trong phương án.
2. **`mmt-b6-0022` — CRC.** Dữ liệu `100100`, đa thức `1011`, phần dư đúng là **`101`**, không phải `001`; `101` không có trong phương án.
3. **`mmt-c7g-0017` — RTO/RFC 6298.** DevRTT phải cập nhật bằng EstimatedRTT cũ: DevRTT mới 12,5 ms, EstimatedRTT mới 102,5 ms, RTO **152,5 ms**. Đáp án khóa 150 ms và 152,5 không có trong phương án.

### 5.2. Tiền đề hoặc đáp án sai/lỗi thời rõ

- **`mmt-c6-0020`**: nói `traceroute` Linux dùng ICMP; mặc định Linux traceroute dùng UDP tới cổng cao, ICMP là tùy chọn. Mâu thuẫn với `mmt-c7g-0030`.
- **`mmt-c6-0021`**: hỏi lệnh xem IP, subnet mask và Default Gateway nhưng đáp án Linux `ip a`/`ifconfig` không hiện gateway; cần `ip route`.
- **`mmt-c5-0046`**: quy tắc DNS UDP ≤512 byte/chuyển TCP khi lớn hơn đã lỗi thời vì EDNS0; TCP dùng khi `TC=1`, zone transfer hoặc lựa chọn của client/server.
- **`mmt-b6-0076`**: gộp sai 1000BASE-T với 1000BASE-TX; mô tả 4 cặp/PAM-5 thuộc 1000BASE-T.
- **FTP cổng 20** ở `mmt-b6-0105`, `mmt-c5-0029`, `mmt-c7-0039` chỉ đúng phía server trong Active FTP; Passive FTP dùng cổng tạm.
- **TLS cũ** ở `mmt-c7-0023`, `mmt-c7-0024`, `mmt-c7-0038`: nén/MAC-then-encrypt/RSA key transport/ChangeCipherSpec không còn mô tả TLS 1.3 với AEAD và (EC)DHE.
- **`mmt-c7-0012`**: hint nhầm baud rate AMI với băng thông tối thiểu xấp xỉ.

### 5.3. Mơ hồ, thiếu điều kiện hoặc nhiều đáp án bảo vệ được

- `mmt-b6-0081`, `mmt-b6-0020`: Preamble/SFD có thuộc khung/header Ethernet hay không phụ thuộc quy ước.
- `mmt-c1-0043`: thời gian truyền tệp qua nút cổ chai thiếu giả thiết chia gói/pipeline.
- `mmt-c2-0022`, `mmt-c2-0023`: hiệu suất ARQ phụ thuộc định nghĩa RTT có gồm thời gian truyền khung/ACK hay không.
- `mmt-c2-0070`: chưa nêu quy ước đánh số ACK của Go-Back-N.
- `mmt-c3-0017`, `mmt-c3-0018`: thiếu chữ “ít nhất/tối ưu/nhỏ nhất” trong bài subnet.
- `mmt-b6-0046`: Fast Recovery chưa nêu thời điểm trước/sau New ACK nên cwnd có thể hiểu 8400 hoặc 4200 byte.
- `mmt-c3-0081`: point-to-point “tiết kiệm tối đa” hiện có `/31` theo RFC 3021, không chỉ `/30` truyền thống.
- `mmt-c3-0079`, `mmt-c7g-0015`: IGMP report suppression/loại bản tin phụ thuộc phiên bản v2/v3 nhưng đề không ghi.
- `mmt-c3-0078`: TTL không khác nhau giữa các mảnh sinh ra cùng lần phân mảnh như cách diễn đạt hiện tại.
- `mmt-c6-0033`: đáp án dùng HTTP header 1.066 byte từ trace nhưng đề không cho dữ kiện này.
- `mmt-c5-0034`: quá trình đọc webmail chưa xác định HTTPS hay IMAP/POP3 nên đáp án chưa đầy đủ theo wording.
- Một số câu trình bày mô hình giáo trình như quy luật phổ quát: best-effort “chỉ gửi một lần” (`mmt-b6-0001`), Internet “bình đẳng” (`mmt-b6-0010`), cáp chéo bắt buộc (`mmt-c6-0017`), RTT Việt Nam–Mỹ như hằng số (`mmt-c6-0011`), ping broadcast luôn có phản hồi (`mmt-c6-0022`).

## 6. Trùng ý và chất lượng nhiễu

Không có câu trùng nguyên văn. Chỉ có một cặp gần trùng theo độ tương đồng từ vựng trên 0,72: `mmt-c1-0055` và `mmt-b6-0070` cùng hỏi half-duplex/full-duplex. Tuy nhiên trùng **ý/kỹ năng** khá dày:

- OSI/PDU/đóng gói/địa chỉ socket/thiết bị theo tầng.
- Nhồi bit, parity/Hamming/CRC, switch học MAC/flood, CSMA/CD, CSMA/CA, ARP.
- Classful IPv4, subnet mask/network/broadcast/số host, NAT/PAT, ICMP/TTL, phân mảnh, RIP/OSPF/BGP nhận diện.
- Flow control/congestion control, TIME_WAIT, Nagle/silly window, Fast Recovery/timeout, RTO.
- HTTP request/RTT, DNS recursive/iterative/cache, FTP cổng 20/21, email push/pull, HTTP status.
- STP, netstat/ss, ping/traceroute, Cisco show/save, VLAN/trunk và nhiều số liệu của cùng một Wireshark TCP trace.
- Line coding, cáp quang, dải sóng, Shannon, QAM, cáp thẳng/chéo, firewall/IDS/IPS.

Nhiễu thường không phải quan niệm sai thường gặp mà là phát biểu phi lý hoặc khác tầng/khác miền: giao thức biến dữ liệu thành 1 bit, NAT tăng băng thông cáp quang, tầng giao vận dùng RJ-45, SSH/ngân hàng phù hợp UDP, MX record liên quan MAC máy chủ web, QAM liên quan màu ánh sáng. Kiểu này có thể dùng ít ở câu dễ nhận diện thuật ngữ, nhưng đang xuất hiện cả ở câu trung bình/khó.

Hint là điểm mạnh về độ đầy đủ: 599/599 câu có hint và thường giải thích từng phương án. Nhưng hint của các câu sai cũng sai theo đáp án; nhiều hint viện dẫn slide/file nội bộ, chứa mô hình cũ hoặc lỗi biên tập/công thức cụt. Nếu hint chỉ hiện sau khi trả lời thì tốt; nếu hiện trước, chữ “Đúng/Sai” và gạch ngang phương án sai sẽ lộ đáp án hoàn toàn.

## 7. Độ phủ kiến thức

### 7.1. Phân bố hiện tại

| Chương | Câu | Tỷ lệ |
|---|---:|---:|
| 1. Tổng quan & phân tầng | 93 | 15,5% |
| 2. Liên kết dữ liệu & LAN | 100 | 16,7% |
| 3. Tầng mạng, IP & định tuyến | 132 | 22,0% |
| 4. Tầng giao vận | 70 | 11,7% |
| 5. Ứng dụng & socket | 88 | 14,7% |
| 6. Wireshark, lab & troubleshooting | 61 | 10,2% |
| 7. Vật lý & an toàn mạng | 55 | 9,2% |

Độ khó: dễ 219 (36,6%), trung bình 336 (56,1%), khó 44 (7,3%). Dạng câu: lý thuyết 417 (69,6%), tính toán 123 (20,5%), tình huống/CLI 36 (6,0%), phân tích gói 23 (3,8%). Ngân hàng có **153 topic**, trong đó **92 topic chỉ có tối đa 2 câu**; nhãn topic đang bị chia quá vụn, khó dùng để bảo đảm độ phủ theo ma trận ổn định.

### 7.2. Mảng mạnh

- **Nền tảng/phân tầng:** OSI, TCP/IP, đóng gói/PDU, địa chỉ MAC/IP/port, chuyển mạch, độ trễ/thông lượng/MTU.
- **Liên kết dữ liệu:** đa truy cập, ALOHA/CSMA, Ethernet/MAC/switch, framing, ARQ, parity/Hamming/CRC/checksum.
- **Tầng mạng cổ điển:** IPv4/classful/private address, CIDR/subnet/VLSM/summarization/LPM, header/phân mảnh, ARP/DHCP/ICMP/IGMP, NAT/PAT, RIP/OSPF/BGP ở mức nhận diện.
- **Giao vận cổ điển:** UDP/TCP header, Seq/Ack, handshake, rwnd/cwnd, Nagle, slow start/AIMD, fast retransmit/recovery, timeout, RTO.
- **Ứng dụng:** HTTP, DNS, email, FTP, socket TCP và tính hiệu năng HTTP/cache/P2P.
- **Thực hành:** một Wireshark TCP trace được khai thác sâu; UDP trace, Cisco IOS, VLAN, static route, NAT overload, DHCP.
- **Vật lý cổ điển:** tín hiệu, Nyquist/Shannon, điều chế, line coding, phương tiện truyền dẫn.

### 7.3. Mảng yếu hoặc thiếu

| Mảng | Đánh giá |
|---|---|
| IPv6 vận hành | Chỉ khoảng 9–10 câu nhắc IPv6; thiếu SLAAC, NDP, DHCPv6, extension header, subnetting IPv6, PMTUDv6, NAT64/DNS64. |
| Wireless | Chỉ khoảng 15 câu chạm không dây và rất ít 802.11 thực chất; thiếu khung 802.11, association, ACK/NAV chi tiết, WPA2/WPA3, roaming, channel planning. |
| Bảo mật hiện đại | Khoảng 48 câu chạm bảo mật nhưng nhiều nội dung cũ; thiếu TLS 1.3/ECDHE/AEAD/forward secrecy, DNSSEC/DoH/DoT, SPF/DKIM/DMARC, 802.1X/RADIUS, zero trust, route hijack/RPKI. |
| Định tuyến nâng cao | Ít bài tính Dijkstra/Bellman-Ford, OSPF area/LSA/DR-BDR, BGP policy/AS-path/local-pref/MED, hội tụ và troubleshooting bảng định tuyến. |
| Router/switch thực tế | Thiếu STP/RSTP cơ chế, VLAN tagging/trunk/native VLAN sâu, aging MAC, queueing/scheduling, HOL blocking, bufferbloat/AQM, QoS/DSCP/ECN. |
| TCP hiện đại | Thiếu SACK, timestamps/PAWS, Karn/backoff, CUBIC, BDP/throughput trace, fairness, QUIC/HTTP3; BBR mới ở mức mô tả. |
| Ứng dụng hiện đại | Thiếu WebSocket/SSE/gRPC thực chất, API auth/idempotency/versioning, CORS/cookie security, cache-control/ETag/range, SMTP submission/STARTTLS. |
| Troubleshooting hệ thống | Mạnh một trace TCP/Cisco nhưng yếu phương pháp chia tầng, capture filter BPF/SPAN/TAP, DNS/TCP/TLS/HTTP fault isolation, IPv6/NDP, OSPF/STP packet, log/firewall. |
| Cloud/virtualization/SDN | Gần như vắng: chỉ khoảng 5 câu chạm từ khóa liên quan, không có hệ thống câu về virtual switch, overlay/VXLAN, SDN, container networking, load balancing/anycast/CDN. |
| QoS/quản trị/giám sát | Khoảng 12 câu chạm từ khóa; thiếu SNMP/NetFlow/telemetry, SLA/jitter, DSCP/queueing và vận hành mạng. |
| Vật lý thực tế | Nhiều coaxial/RG/IrDA cổ điển; thiếu category cáp/tốc độ/khoảng cách, suy hao quang/OTDR, PoE, autonegotiation/duplex mismatch, lỗi cáp thực tế. |

Kết luận độ phủ: **rộng theo giáo trình mạng cổ điển, nhưng chưa cân bằng theo mạng hiện hành**. Phần thừa nằm ở định nghĩa lặp, classful/subnet thao tác giống nhau, nhận diện RIP/OSPF, Fast Recovery, trace/slide cụ thể và công nghệ cũ. Phần thiếu nằm ở IPv6, wireless, bảo mật hiện đại, troubleshooting chuyển giao được sang tình huống mới và vận hành mạng thực tế.

## 8. Danh sách ưu tiên sửa

### P0 — sửa kiến thức trước

- Không có đáp án đúng: `mmt-c2-0030`, `mmt-b6-0022`, `mmt-c7g-0017`.
- Tiền đề/đáp án sai rõ: `mmt-c6-0020`, `mmt-c6-0021`, `mmt-c5-0046`.
- Gộp sai chuẩn: `mmt-b6-0076`.
- Thêm điều kiện phạm vi cho FTP Active/Passive, TLS cổ điển/TLS 1.3, IGMP v2/v3, `/30` truyền thống/`/31`, Preamble/SFD, Fast Recovery theo thời điểm.

### P1 — 98 câu lộ đáp án mức 8–9

mmt-c1-0021, mmt-c1-0023, mmt-c1-0041, mmt-c1-0065, mmt-c2-0016, mmt-c2-0018, mmt-c2-0020, mmt-c2-0024, mmt-c2-0033, mmt-c2-0035, mmt-c2-0038, mmt-c2-0061, mmt-c2-0064, mmt-c2-0065, mmt-c1-0069, mmt-c2-0066, mmt-c2-0068, mmt-c2-0069, mmt-c2-0071, mmt-c3-0003, mmt-c3-0007, mmt-c3-0011, mmt-c3-0023, mmt-c3-0028, mmt-c3-0039, mmt-c3-0043, mmt-c3-0050, mmt-c3-0051, mmt-c3-0053, mmt-c3-0065, mmt-c3-0070, mmt-c3-0071, mmt-c3-0074, mmt-c3-0086, mmt-c3-0087, mmt-c3-0089, mmt-c3-0090, mmt-c3-0094, mmt-c4-0001, mmt-c4-0003, mmt-c4-0006, mmt-c4-0012, mmt-c4-0018, mmt-c4-0021, mmt-c4-0022, mmt-c4-0030, mmt-c4-0032, mmt-c4-0036, mmt-c4-0039, mmt-c4-0040, mmt-c4-0042, mmt-c4-0050, mmt-c5-0012, mmt-c5-0013, mmt-c5-0015, mmt-c5-0019, mmt-c5-0026, mmt-c5-0033, mmt-c5-0034, mmt-c5-0040, mmt-c5-0045, mmt-c5-0046, mmt-c5-0050, mmt-c5-0051, mmt-c5-0063, mmt-c5-0069, mmt-c5-0070, mmt-c6-0003, mmt-c6-0017, mmt-c6-0027, mmt-c6-0029, mmt-c6-0030, mmt-c6-0031, mmt-c6-0033, mmt-c6-0034, mmt-c6-0038, mmt-c6-0041, mmt-c7-0001, mmt-c7-0008, mmt-c7-0009, mmt-c7-0012, mmt-c7-0015, mmt-c7-0017, mmt-c7-0025, mmt-c7-0032, mmt-c7-0035, mmt-c7-0039, mmt-b6-0038, mmt-b6-0046, mmt-b6-0069, mmt-b6-0073, mmt-b6-0075, mmt-b6-0077, mmt-b6-0106, mmt-c7g-0019, mmt-c7g-0029, mmt-c7g-0030, mmt-c7g-0034

### P2 — cân bằng hệ thống

- 256 câu điểm lộ 6–7.
- 67 câu điểm lộ 4–5.
- Ưu tiên câu lý thuyết/tình huống ở chương 6, 7, 4, 5 trước; câu tính toán chỉ sửa khi nhiễu không cùng dạng số/công thức.

Bảng đầy đủ 599 câu, gồm điểm lộ, tỉ lệ dài, cờ dấu hiệu và câu hỏi, nằm ở `docs/quiz-mang-may-tinh-danh-gia-uu-tien-sua-20261203.csv`. Bảng này để xếp hàng sửa, không tự động kết luận mọi câu điểm cao đều sai kiến thức.

## 9. Nguyên tắc viết lại đáp án nhiễu

1. **Cùng cấp độ chi tiết:** nếu đáp án đúng nêu cơ chế + điều kiện + mục đích, ít nhất hai nhiễu cũng phải có cấu trúc tương tự nhưng sai ở một mắt xích.
2. **Độ dài mục tiêu:** độ dài đáp án đúng nên nằm trong khoảng 0,8–1,25 lần trung bình nhiễu ở đa số câu; không để đáp án đúng là dài nhất duy nhất quá khoảng 25–35% ngân hàng.
3. **Nhiễu từ quan niệm sai thật:** đảo chiều gửi/nhận, nhầm tầng kề, nhầm điều kiện phiên bản, đúng một nửa, sai một bước tính, nhầm rwnd/cwnd, nhầm prefix dài/ngắn, nhầm active/passive, nhầm recursive/iterative.
4. **Cùng miền thuật ngữ:** không dùng khái niệm khác chương để lấp chỗ, trừ câu dễ nhận diện và chỉ tối đa một nhiễu như vậy.
5. **Cân bằng dấu hiệu hình thức:** ngoặc chú thích, công thức, số liệu, dấu hai chấm, tên tiếng Anh và độ cụ thể phải xuất hiện ở cả nhiễu khi đáp án đúng có.
6. **Tránh từ tuyệt đối một phía:** “luôn”, “không bao giờ”, “tất cả”, “duy nhất”, “bắt buộc” không nên chỉ nằm trong nhiễu.
7. **Đáp án đúng không chứa bài giảng:** chuyển phần giải thích dài sang hint sau khi trả lời; phương án chỉ giữ mệnh đề cần chọn.
8. **Mỗi câu một mục tiêu đo:** tránh hỏi gộp bốn record/bốn cơ chế trong một phương án nếu nhiễu chỉ nêu hai mục; hoặc mọi phương án đều phải gộp đủ số mục.
9. **Ghi điều kiện chuẩn/phiên bản:** RFC, IGMPv2/v3, TLS 1.2/1.3, Active/Passive FTP, mô hình giáo trình cổ điển hay hiện hành.
10. **Kiểm tra mù:** người rà soát chỉ nhìn bốn phương án, không nhìn đáp án, thử đoán bằng độ dài/văn phong; nếu đoán đúng nhờ hình thức thì viết lại.

## 10. Kế hoạch sửa theo đợt đề xuất

### Đợt 0 — khóa an toàn dữ liệu

- Giữ backup hiện tại và checksum; trước mỗi đợt ghi DB tạo backup mới.
- Sửa trên bản sao/staging hoặc xuất diff để duyệt; không sửa hàng loạt trực tiếp khi chưa có danh sách thay đổi.
- Sau mỗi đợt, kiểm tra số câu, đáp án khớp phương án, hint khớp đáp án và chạy lại thống kê lộ đáp án.

### Đợt 1 — sửa lỗi kiến thức

- Sửa 3 câu không có đáp án đúng, 3 câu tiền đề/đáp án sai rõ và các câu thiếu điều kiện phiên bản/phạm vi.
- Sửa hint đi kèm, không chỉ sửa `answer`.

### Đợt 2 — 98 câu P1 lộ đáp án 8–9

- Viết lại nhiễu theo nguyên tắc trên, ưu tiên chương 6/7/4/5.
- Mục tiêu sau đợt: không còn câu nào đáp án đúng dài gấp trên 2 lần trung bình nhiễu mà nhiễu lại khác miền.

### Đợt 3 — 323 câu điểm lộ 4–7

- Xử lý theo chương/topic, dùng CSV để theo dõi.
- Mục tiêu toàn ngân hàng: đáp án dài nhất duy nhất giảm từ 71% xuống dưới 35%; trung vị tỉ lệ dài giảm từ 1,71 xuống khoảng 1,0–1,15.

### Đợt 4 — giảm trùng và bổ sung độ phủ

- Gộp/loại bớt câu trùng ý hoặc nâng một câu trong cụm thành tình huống suy luận.
- Bổ sung IPv6 vận hành, wireless/WPA3, TLS 1.3, DNSSEC/DoH, OSPF/BGP scenario, TCP SACK/CUBIC/QUIC, troubleshooting chia tầng, QoS/giám sát và cloud/SDN nếu phù hợp đề cương.
- Chuẩn hóa topic từ 153 nhãn vụn thành ma trận chủ đề ổn định, gắn mục tiêu số câu/độ khó/dạng câu cho từng mảng.

## 11. Giới hạn của đánh giá

- Chưa đối chiếu với đề cương/slide gốc của lớp; một số điểm được xếp “phụ thuộc giáo trình” thay vì kết luận sai tuyệt đối.
- Không có dữ liệu đáp án của người học thật nên chưa tính độ khó thực nghiệm, độ phân biệt, tỷ lệ chọn từng nhiễu hay Cronbach/IRT. Điểm lộ đáp án là chỉ báo hình thức, không thay thế phân tích item từ bài làm thật.
- Ảnh trong 23 câu chưa được kiểm chứng trực quan từ backup.
- Đánh giá kiến thức dựa trên chuẩn/giao thức phổ biến hiện hành; nếu mục tiêu là bám một giáo trình cũ, cần ghi rõ phạm vi trong câu hỏi thay vì để người học hiểu là quy luật hiện tại.


## Loại bỏ câu phụ thuộc bài giảng/giáo trình (03/12/2026)

Bài giảng trong `docs/bai_giang` chỉ được dùng để xác định quy mô, mức độ và trình độ: tổng quan/mô hình, liên kết dữ liệu, tầng mạng, giao vận, ứng dụng, vật lý/an toàn và thực hành mạng ở mức đại học. Không sao chép nội dung bài giảng vào câu hỏi.

Tiêu chí xóa: câu không trả lời được bằng kiến thức mạng máy tính phổ quát cùng dữ kiện tự chứa trong đề; phụ thuộc slide, hình, ví dụ, trace/lab, packet/số liệu cụ thể, thuật ngữ hoặc quy ước riêng của giáo trình. Câu kiến thức phổ quát tự chứa được giữ dù chủ đề xuất hiện trong bài giảng.

Đã sao lưu toàn bộ CSDL trước khi xóa, kiểm tra checksum và đọc lại. Đã xóa **23** câu, còn **576** câu Mạng Máy tính. Hai môn còn lại không đổi (122 và 90 câu). API production trả 576 câu.

### Số câu theo chương

| Chương | Đã xóa | Còn lại |
|---|---:|---:|
| Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng | 2 | 91 |
| Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ | 2 | 98 |
| Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến | 0 | 132 |
| Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn) | 0 | 70 |
| Chủ đề 5: Tầng Ứng dụng & Lập trình Socket | 5 | 83 |
| Chủ đề 6: Thực hành Wireshark, Lab Mạng & Troubleshooting | 14 | 47 |
| Chủ đề 7: Bổ trợ Tầng Vật lý & An toàn mạng (Giáo trình) | 0 | 55 |

Danh sách mã câu và lý do nằm ở `docs/quiz-mang-may-tinh-cau-da-xoa-phu-thuoc-bai-giang-20261203.csv`.

Giới hạn: phân loại dựa trên nội dung đề/đáp án hiện tại; câu phổ quát nhưng từng được biên soạn từ bài giảng vẫn được giữ vì không phụ thuộc trực tiếp vào bài giảng để trả lời.

## Trạng thái sau khi thực hiện toàn bộ đề xuất (03/12/2026)

Đã thực hiện trên production sau khi Đạt ra lệnh. Trước đợt ghi đã tạo backup toàn bộ CSDL `backups/quiz-db-full-backup-2026-12-03T15-16-07-215Z.json`, kiểm tra SHA-256 và đọc lại; backup không commit.

- Ngân hàng Mạng Máy tính: **576 → 610 câu** = cập nhật 568 câu, xóa 8 câu trùng ý, thêm 42 câu mới. Hai môn còn lại không đổi: 122 và 90 câu.
- Đã sửa các lỗi P0/mơ hồ nêu trong báo cáo còn tồn tại sau khi xóa 23 câu phụ thuộc bài giảng, gồm Pure ALOHA, CRC, RTO, traceroute/gateway, DNS EDNS0, 1000BASE-T, FTP Active/Passive, TLS 1.2/1.3, IGMPv2, `/31`, Preamble/SFD và Fast Recovery theo thời điểm; hint đã sửa khớp.
- Viết lại đáp án/nhiễu toàn ngân hàng: đáp án đúng dài nhất duy nhất giảm **71,9% (414/576) → 24,1% (147/610)**; trung vị tỉ lệ độ dài đáp án đúng/trung bình nhiễu giảm **1,846 → 1,019**; khoảng tỉ lệ cuối **0,75–1,20**, không còn câu >1,5 hay >2.
- Dấu hiệu hình thức cuối: ngoặc ở đáp án đúng 14,1% so với trung bình nhiễu 11,3%; dấu hai chấm/chấm phẩy 31,5% so với 26,3%; chữ số 45,1% so với 46,2%.
- Topic chuẩn hóa từ 153 nhãn vụn xuống **52 nhãn** theo chương. Chương 7 bỏ chữ “Giáo trình” khỏi tên chương.
- 8 câu xóa do trùng ý: `mmt-b6-0070`, `mmt-b6-0018`, `mmt-b6-0068`, `mmt-b6-0013`, `mmt-c7g-0027`, `mmt-b6-0067`, `mmt-b6-0084`, `mmt-c3-0009`; mỗi câu có câu song sinh cùng kỹ năng được giữ.
- 42 câu mới `mmt-new-20261203-001` đến `-042` bổ sung IPv6 vận hành, wireless/WPA3, TLS 1.3/DNSSEC/DoH, OSPF/BGP tình huống, SACK/CUBIC/QUIC, troubleshooting chia tầng, QoS/giám sát và cloud/SDN ở mức đại học; tự chứa, không phụ thuộc bài giảng.
- Phân bố cuối theo chương: 96 / 103 / 143 / 75 / 86 / 52 / 55 câu.
- Kiểm chứng độc lập hai nửa ngân hàng, tính lại câu toán/subnet, kiểm tra 4 phương án/đáp án/hint/trùng khóa; production khớp staging 610/610. Trang chủ HTTP 200; API production trả Mạng Máy tính 610 câu.
- CSV trạng thái cuối: `docs/quiz-mang-may-tinh-trang-thai-cuoi-20261203.csv`.
