/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 3 (8 chuyên đề).
 * Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến.
 */

export const CH3_TOPICS = [
  {
    topic: "Tổng quan tầng mạng & chuyển tiếp",
    order: 1,
    inheritsFrom: "Chặng 1–2: Chuyển mạch Datagram, địa chỉ IP vs MAC.",
    corePrinciples: [
      "Giao thức IPv4 hoạt động theo mô hình Datagram: không kết nối (connectionless) và nỗ lực tối đa (best-effort), không bảo đảm thứ tự hay chống mất gói.",
      "Phân biệt 2 chức năng cốt lõi: Định tuyến (Routing — mặt phẳng điều khiển, dùng thuật toán tính toán tuyến tốt nhất toàn mạng để xây bảng định tuyến) và Chuyển tiếp (Forwarding — mặt phẳng dữ liệu, thao tác cục bộ tại router đọc IP đích và đẩy gói ra đúng cổng ra).",
      "Phân phối trực tiếp (Direct Delivery) xảy ra khi nguồn và đích cùng mạng con (không qua router trung gian); Phân phối gián tiếp (Indirect Delivery) phải chuyển qua một hoặc nhiều router (Next-hop).",
      "Kỹ thuật Next-hop method chỉ lưu địa chỉ chặng kế tiếp thay vì toàn bộ danh sách các router trên đường đi (Route method), giúp bảng định tuyến cực gọn. Khi không khớp tuyến nào (kể cả Default Route <code>0.0.0.0/0</code>), router hủy gói và gửi ICMP Destination Unreachable về nguồn.",
    ],
    quickFormulas:
      "<p><strong>Vòng lặp xử lý tại Router IPv4:</strong> Kiểm tra Header Checksum → Giảm <code>TTL</code> đi 1 (nếu $=0$ hủy + gửi ICMP Time Exceeded) → Tra bảng định tuyến theo <strong>LPM</strong> → Tính lại Header Checksum → Đóng khung Layer 2 mới với MAC Next-hop.</p>",
    examTraps: [
      "Nhầm lẫn giữa Định tuyến (Routing — toàn cục, xây bảng) và Chuyển tiếp (Forwarding — cục bộ, tra bảng đẩy gói).",
    ],
  },
  {
    topic: "Địa chỉ IPv4 & phân lớp",
    order: 2,
    inheritsFrom: "Hệ nhị phân 8-bit (0–255) và phân cấp mạng–máy.",
    corePrinciples: [
      "Địa chỉ IPv4 dài 32 bit ($2^{32} \\approx 4{,}29$ tỉ địa chỉ), chia thành 4 octet thập phân có dấu chấm (mỗi octet $0..255$, không viết số 0 vô nghĩa ở đầu).",
      "Phân lớp IPv4 truyền thống (Classful) nhận diện qua các bit đầu của octet thứ nhất: Lớp A (<code>0...</code>: 0–127, <code>/8</code>), Lớp B (<code>10...</code>: 128–191, <code>/16</code>), Lớp C (<code>110...</code>: 192–223, <code>/24</code>), Lớp D Multicast (<code>1110...</code>: 224–239), Lớp E Dự phòng (<code>1111...</code>: 240–255).",
      "3 dải IP riêng (Private IP — RFC 1918, không định tuyến công cộng trên Internet): <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> (172.16.0.0–172.31.255.255), <code>192.168.0.0/16</code>.",
      "Các địa chỉ đặc biệt: <code>0.0.0.0/32</code> (chính máy này khi khởi động chưa có IP / trong DHCP), <code>127.0.0.0/8</code> (Loopback kiểm tra nội bộ), <code>255.255.255.255/32</code> (Limited Broadcast — chỉ lan trong LAN cục bộ, không bao giờ đi qua Router).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Lớp</th><th>Bit đầu</th><th>Octet 1</th><th>Mask mặc định</th><th>Vai trò</th></tr></thead><tbody>" +
      "<tr><td>A</td><td><code>0</code></td><td><code>0 – 127</code></td><td><code>255.0.0.0</code> (/8)</td><td>Unicast mạng rất lớn</td></tr>" +
      "<tr><td>B</td><td><code>10</code></td><td><code>128 – 191</code></td><td><code>255.255.0.0</code> (/16)</td><td>Unicast mạng vừa</td></tr>" +
      "<tr><td>C</td><td><code>110</code></td><td><code>192 – 223</code></td><td><code>255.255.255.0</code> (/24)</td><td>Unicast mạng nhỏ</td></tr>" +
      "<tr><td>D</td><td><code>1110</code></td><td><code>224 – 239</code></td><td>Không có</td><td><strong>Multicast</strong></td></tr>" +
      "<tr><td>E</td><td><code>1111</code></td><td><code>240 – 255</code></td><td>Không có</td><td>Nghiên cứu / dự phòng</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm <code>172.32.x.x</code> là Private IP — dải Private lớp B chỉ đến <code>172.31.255.255</code> (<code>/12</code>)!",
      "Quên loại trừ địa chỉ Network (phần host toàn 0) và Broadcast (phần host toàn 1) khi chọn địa chỉ gán hợp lệ cho Host.",
    ],
  },
  {
    topic: "CIDR, chia mạng con & VLSM",
    order: 3,
    inheritsFrom: "Địa chỉ IPv4 32-bit và lũy thừa của 2 ($2^0..2^{10}$).",
    corePrinciples: [
      "CIDR bỏ ranh giới lớp A/B/C cứng nhắc bằng ký hiệu tiền tố <code>/n</code> ($n$ bit 1 bên trái làm phần mạng, $h = 32 - n$ bit 0 bên phải làm phần host). Điều kiện khối CIDR hợp lệ: số địa chỉ là $N = 2^h$ và địa chỉ bắt đầu phải chia hết cho $N$.",
      "Chia đều thành ít nhất $S$ mạng con: mượn $b$ bit sao cho $2^b \\ge S$ (chọn $b$ nhỏ nhất). Mặt nạ mới là <code>/(n + b)</code>. Số host khả dụng mỗi mạng con là $2^h - 2$ (trừ Network ID và Broadcast; riêng liên kết point-to-point RFC 3021 có thể dùng <code>/31</code>).",
      "VLSM (Variable Length Subnet Mask): Luôn sắp xếp nhu cầu các mạng con theo thứ tự <strong>từ LỚN ĐẾN NHỎ</strong>, cấp khối nhỏ nhất thỏa mãn $2^h \\ge \\text{Nhu cầu}$ (hoặc $2^h - 2 \\ge \\text{Host}$) liên tiếp nhau để không bị chồng lấn biên.",
      "Tổng hợp tuyến (Route Summarization / Supernetting): Đổi các mạng cần gộp sang nhị phân, tìm đúng $p$ bit giống hệt nhau liên tiếp từ trái sang phải → địa chỉ gộp là phần chung đó với tiền tố <code>/p</code> (gộp 4 mạng <code>/24</code> liên tiếp từ bội của 4 giảm tiền tố đi $\\log_2 4 = 2$ thành <code>/22</code>).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Tiền tố</th><th>Octet cuối Mask</th><th>Bước nhảy (Block)</th><th>Tổng IP</th><th>Host khả dụng</th></tr></thead><tbody>" +
      "<tr><td><code>/24</code> (<code>/16</code>)</td><td><code>0</code></td><td><code>256</code> (1 ở octet kế)</td><td>256</td><td>254</td></tr>" +
      "<tr><td><code>/25</code> (<code>/17</code>)</td><td><code>128</code></td><td><code>128</code></td><td>128</td><td>126</td></tr>" +
      "<tr><td><code>/26</code> (<code>/18</code>)</td><td><code>192</code></td><td><code>64</code></td><td>64</td><td>62</td></tr>" +
      "<tr><td><code>/27</code> (<code>/19</code>)</td><td><code>224</code></td><td><code>32</code></td><td>32</td><td>30</td></tr>" +
      "<tr><td><code>/28</code> (<code>/20</code>)</td><td><code>240</code></td><td><code>16</code></td><td>16</td><td>14</td></tr>" +
      "<tr><td><code>/29</code> (<code>/21</code>)</td><td><code>248</code></td><td><code>8</code></td><td>8</td><td>6</td></tr>" +
      "<tr><td><code>/30</code> (<code>/22</code>)</td><td><code>252</code></td><td><code>4</code></td><td>4</td><td>2</td></tr>" +
      "</tbody></table>" +
      "<p><strong>Quy tắc tìm nhanh Network &amp; Broadcast tại octet bị cắt:</strong> Lấy giá trị octet chia cho <code>Block</code> lấy phần nguyên nhân lại với <code>Block</code> ra <strong>Network</strong>; cộng <code>Block - 1</code> ra <strong>Broadcast</strong>!</p>",
    examTraps: [
      "Nhầm tổng số địa chỉ ($2^h$) với số Host khả dụng ($2^h - 2$) — cần 15 host phải dùng <code>/27</code> (30 host), KHÔNG dùng <code>/28</code> (chỉ có $16-2=14$ host!).",
      "Nhầm vị trí octet bị cắt với tiền tố <code>/15</code> (cắt octet 2: <code>255.254.0.0</code>) hay <code>/20</code> (cắt octet 3, Block $= 16$: <code>255.255.240.0</code>).",
    ],
  },
  {
    topic: "Header IPv4 & phân mảnh",
    order: 4,
    inheritsFrom: "MTU (Chặng 1) và phép tính byte/bit.",
    corePrinciples: [
      "Header IPv4 tối thiểu 20 byte (<code>HLEN = 5</code>, đơn vị là từ 4-byte) và tối đa 60 byte (<code>HLEN = 15</code>, tối đa 40 byte Options). Nếu 4 bit đầu là <code>0100</code> (=4, IPv4) mà 4 bit HLEN nhỏ hơn 5 (như <code>0010</code> = 2) thì gói tin lỗi và bị hủy ngay.",
      "Trường <code>Total Length</code> (16 bit) là tổng kích thước gói IP (Header + Payload). Trường <code>Protocol</code> cho biết giao thức tầng trên: <code>1</code> = ICMP, <code>6</code> = TCP, <code>17</code> = UDP. Trường <code>TTL</code> giảm 1 sau mỗi router để chống lặp vô hạn.",
      "Phân mảnh IPv4 dựa trên 3 trường: <code>Identification</code> (giống nhau cho mọi mảnh cùng gói gốc), <code>Flags</code> (<code>DF</code> = Don't Fragment, <code>MF</code> = 1 nếu còn mảnh sau và <code>MF</code> = 0 ở mảnh cuối cùng), và <code>Fragment Offset</code> (tính bằng đơn vị <strong>8 byte</strong>).",
      "Kích thước phần dữ liệu (Payload) của mọi mảnh trước mảnh cuối bắt buộc phải là <strong>bội số của 8 byte</strong> (không vượt quá $\\text{MTU} - \\text{Header}$).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thông số Header IPv4</th><th>Công thức nhanh</th></tr></thead><tbody>" +
      "<tr><td>Chiều dài Header</td><td>$\\text{Header} = \\text{HLEN} \\times 4$ (byte); $\\text{Options} = (\\text{HLEN} - 5) \\times 4$</td></tr>" +
      "<tr><td>Payload</td><td>$\\text{Payload} = \\text{Total Length} - \\text{HLEN} \\times 4$</td></tr>" +
      "<tr><td>Payload tối đa mỗi mảnh</td><td>$\\lfloor (\\text{MTU} - \\text{Header}) / 8 \\rfloor \\times 8$</td></tr>" +
      "<tr><td>Fragment Offset mảnh $k$</td><td>$\\text{Offset}_k = (\\text{Tổng byte dữ liệu các mảnh trước}) / 8$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Quên trừ đi 20 byte IP Header khỏi MTU trước khi làm tròn xuống bội số của 8.",
      "Quên chia 8 khi tính trường Fragment Offset, hoặc đánh nhầm cờ <code>MF = 1</code> cho mảnh cuối cùng (mảnh cuối luôn có <code>MF = 0</code>).",
    ],
  },
  {
    topic: "ARP, DHCP, ICMP & IGMP",
    order: 5,
    inheritsFrom: "Ethernet Broadcast (Chặng 2) và giao thức IPv4.",
    corePrinciples: [
      "ARP ánh xạ IPv4 → MAC trong cùng LAN. Proxy ARP cho phép router trả lời hộ bằng MAC của chính mình khi máy nguồn cấu hình sai subnet mask và gửi ARP cho IP ở mạng khác.",
      "DHCP cấp phát tự động IP, Subnet Mask, Default Gateway và DNS theo 4 bước <strong>DORA</strong>: Discover (Broadcast) → Offer → Request (Broadcast) → ACK.",
      "ICMP bù đắp cho thiếu sót không báo lỗi của IPv4 (Destination Unreachable, Time Exceeded khi TTL=0, Echo Request/Reply). Quy tắc tránh bão ICMP: KHÔNG tạo ICMP error đáp lại một gói ICMP error khác, mảnh không phải mảnh đầu, hay gói đích broadcast/multicast.",
      "IGMP (v2 gồm Query, Membership Report, Leave Group) quản lý thành viên nhóm Multicast trên IPv4; trên IPv6 chức năng tương đương do MLD (thuộc ICMPv6) đảm nhiệm.",
    ],
    quickFormulas:
      "<p><strong>4 bước DHCP (DORA):</strong> <code>Discover</code> (Client→Broadcast) → <code>Offer</code> (Server) → <code>Request</code> (Client→Broadcast) → <code>ACK</code> (Server).</p>" +
      "<p><strong>3 ngoại lệ không gửi ICMP error:</strong> (1) Gói gây lỗi là ICMP error, (2) Mảnh phân mảnh không phải mảnh đầu, (3) Đích là Broadcast/Multicast.</p>",
    examTraps: [
      "Nhầm chiều gửi ICMP Destination Unreachable: Router gặp sự cố luôn gửi ngược về <strong>địa chỉ IP nguồn</strong> của gói tin gốc.",
    ],
  },
  {
    topic: "NAT & dịch địa chỉ",
    order: 6,
    inheritsFrom: "Private IP (RFC 1918) và Số cổng Port.",
    corePrinciples: [
      "NAT (Network Address Translation) ra đời để khắc phục cạn kiệt IPv4 công cộng bằng cách cho phép mạng nội bộ dùng Private IP và dịch sang Public IP tại router biên.",
      "PAT / NAPT (NAT Overload — phổ biến nhất tại gia đình/doanh nghiệp) dùng <strong>1 địa chỉ Public IP duy nhất</strong> cho nhiều máy nội bộ bằng cách ánh xạ đồng thời cặp <code>(IP nội bộ, Port nguồn) ↔ (IP công cộng, Port tạm duy nhất)</code> trong bảng NAT.",
      "Static NAT ánh xạ 1–1 cố định dùng để công khai máy chủ nội bộ (Web/Mail Server) ra Internet.",
    ],
    quickFormulas:
      "<p><strong>Bảng PAT (NAT Overload):</strong> Chiều đi đổi <code>(Src IP, Src Port)</code> → <code>(Public IP, Mapped Port)</code>; chiều về tra ngược <code>Mapped Port</code> để trả đúng về máy nội bộ.</p>",
    examTraps: [
      "Nhầm NAT tăng tốc độ/băng thông mạng — NAT chỉ tiết kiệm địa chỉ IPv4 công cộng và ẩn cấu trúc IP nội bộ, thậm chí phá vỡ nguyên tắc end-to-end thuần túy.",
    ],
  },
  {
    topic: "Định tuyến & chuyển tiếp",
    order: 7,
    inheritsFrom: "CIDR/Subnetting và thuật toán đồ thị.",
    corePrinciples: [
      "Khi nhiều mục trong bảng định tuyến cùng khớp với địa chỉ IP đích, Router luôn chọn mục có <strong>tiền tố dài nhất (LPM — Longest Prefix Match)</strong>.",
      "Phân loại giao thức định tuyến: Nội miền <strong>IGP</strong> (chạy trong 1 Hệ tự trị AS: RIP, OSPF, EIGRP) và Ngoại miền <strong>EGP</strong> (chạy giữa các AS: BGP).",
      "So sánh thuật toán: Distance Vector (<strong>RIP</strong> — Bellman-Ford, metric = số hop tối đa 15, trao đổi bảng định tuyến với láng giềng, hội tụ chậm, dễ gặp count-to-infinity) vs Link State (<strong>OSPF</strong> — Dijkstra SPF, metric = cost theo băng thông, phát ngập LSA xây bản đồ toàn vùng, hội tụ nhanh).",
      "BGP (Path Vector) định tuyến liên AS trên Internet dựa trên chính sách (Policy) và thuộc tính AS-PATH (tránh vòng lặp liên AS), chạy trên nền TCP cổng 179.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Giao thức</th><th>Nhóm</th><th>Thuật toán</th><th>Metric / Tiêu chí</th><th>Đóng gói</th></tr></thead><tbody>" +
      "<tr><td><strong>RIP</strong></td><td>IGP</td><td>Distance Vector (Bellman-Ford)</td><td>Hop count (tối đa 15, 16 = $\\infty$)</td><td>UDP 520</td></tr>" +
      "<tr><td><strong>OSPF</strong></td><td>IGP</td><td>Link State (Dijkstra)</td><td>Cost ($\\propto 1 / \\text{Bandwidth}$)</td><td>IP Protocol 89</td></tr>" +
      "<tr><td><strong>BGP</strong></td><td>EGP</td><td>Path Vector</td><td>Chính sách, AS-PATH, LocalPref</td><td>TCP 179</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Khi Router OSPF nhận LSA có Sequence Number <strong>bằng</strong> bản đang lưu trong LSDB → Router bỏ qua (không flood lại) vì đã có bản mới nhất đó rồi.",
      "Quên nguyên tắc LPM: nếu IP đích khớp cả <code>/17</code> và <code>/19</code> thì luôn chọn <code>/19</code>.",
    ],
  },
  {
    topic: "IPv6 & chuyển đổi IPv4/IPv6",
    order: 8,
    inheritsFrom: "Địa chỉ IPv4, Header IPv4 và Subnetting.",
    corePrinciples: [
      "IPv6 dùng không gian địa chỉ <strong>128 bit</strong> ($2^{128}$ địa chỉ — 8 nhóm 16-bit viết bằng chữ số Hex ngăn cách bằng dấu <code>:</code>), giải quyết triệt để cạn kiệt IPv4 và đơn giản hóa Header cố định <strong>40 byte</strong>.",
      "Quy tắc rút gọn địa chỉ IPv6: (1) Bỏ các số 0 đứng đầu trong mỗi nhóm 4 ký tự hex, (2) Thay một dãy liên tiếp các nhóm toàn 0 bằng <code>::</code> (<strong>chỉ được dùng tối đa 1 lần</strong> trong toàn địa chỉ để tránh nhập nhằng).",
      "Khác biệt lớn so với IPv4: IPv6 <strong>không có Broadcast</strong> (thay bằng Multicast/Anycast), không có Header Checksum, Router trung gian <strong>không phân mảnh</strong> (chỉ máy nguồn phân mảnh bằng Path MTU Discovery), dùng NDP (ICMPv6) thay cho ARP.",
      "3 kỹ thuật chuyển đổi IPv4 → IPv6: Dual-Stack (chạy song song cả 2 ngăn xếp), Tunneling (đóng gói gói IPv6 bên trong gói IPv4 để đi qua hạ tầng IPv4), Translation (NAT64/DNS64 dịch tiêu đề).",
    ],
    quickFormulas:
      "<p><strong>Dải IPv6 cần nhớ:</strong> Loopback <code>::1/128</code> | Link-local <code>fe80::/10</code> (tự sinh trên mọi giao diện) | Global Unicast <code>2000::/3</code> | Multicast <code>ff00::/8</code>.</p>",
    examTraps: [
      "Dùng <code>::</code> hai lần trong cùng một địa chỉ IPv6 là SAI cú pháp (không xác định được mỗi chỗ rút gọn bao nhiêu nhóm 0).",
    ],
  },
];
