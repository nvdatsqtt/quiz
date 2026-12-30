/**
 * Cấu hình Lộ trình Học Cuốn Chiếu theo Đề cương Ôn thi Chính thức (5 Chương · 38 Chuyên đề)
 * cho học phần Mạng Máy tính (Học viện Kỹ thuật Quân sự — Giáo trình 2022, trình tự Top-Down).
 * Giữ nguyên chuỗi khóa `chapter` để tương thích tuyệt đối với dữ liệu bảng `questions` trên Turso DB.
 */

export const MMT_ROADMAP_STAGES = [
  {
    stage: 1,
    slug: "ch1",
    shortTitle: "Chương 1: Tổng quan & Phân tầng",
    chapter: "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng",
    inheritsFromStages: [],
    inheritanceSummary: "Chương nền móng đầu tiên — tạo khung tư duy phân loại mạng, topo, QoS, SDN, dịch vụ đám mây, mô hình OSI/TCP-IP và độ trễ.",
    chapterSummary:
      "Nắm chắc các chuẩn RFC, PAN/LAN/MAN/WAN, hệ phân tán, VPN, Centralized/P2P, SDN, IaaS/PaaS/SaaS/NaaS, so sánh ưu nhược điểm 6 topology (Bus, Ring, Star, Mesh, Tree, Hybrid), chuyển mạch kênh vs gói, QoS, mô hình OSI/TCP-IP, PDU và hiệu suất truyền tin.",
    masterFormulaSheet:
      "<table><thead><tr><th>Chủ đề</th><th>Công thức / Quy tắc trọng tâm</th><th>Lưu ý thi</th></tr></thead><tbody>" +
      "<tr><td>Độ trễ truyền dẫn &amp; lan truyền</td><td>$d_{trans} = L/R$; $d_{prop} = d/s$</td><td>Đổi $L$ sang bit ($1\\text{ B} = 8\\text{ bit}$), $R$ sang bps</td></tr>" +
      "<tr><td>Pipeline $N$ gói qua $M$ liên kết đồng nhất</td><td>$T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$</td><td>Store-and-forward, bỏ qua $d_{proc}, d_{queue}$</td></tr>" +
      "<tr><td>Số liên kết Full Mesh ($N$ nút)</td><td>$E = N(N - 1)/2$</td><td>Liên kết song công giữa mọi cặp nút</td></tr>" +
      "<tr><td>4 chỉ số đánh giá QoS</td><td>Bandwidth, Delay, Jitter, Packet Loss</td><td>VoIP/hội nghị nhạy cảm với Delay và Jitter</td></tr>" +
      "<tr><td>4 mô hình dịch vụ đám mây / mạng</td><td><code>IaaS</code> (hạ tầng), <code>PaaS</code> (nền tảng), <code>SaaS</code> (phần mềm), <code>NaaS</code> (mạng ảo/VPN)</td><td>Phân biệt rõ tầng trách nhiệm quản trị</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Giao thức và chuẩn hóa",
      "Phân loại mạng và topology",
      "Thành phần và thiết bị mạng",
      "Kỹ thuật chuyển mạch",
      "Kiến trúc phân tầng, OSI và TCP/IP",
      "Đóng gói, PDU và địa chỉ",
      "Hiệu năng, độ trễ và thông lượng",
      "Mô hình ứng dụng mạng",
    ],
  },
  {
    stage: 2,
    slug: "ch5",
    shortTitle: "Chương 2: Tầng Ứng dụng",
    chapter: "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket",
    inheritsFromStages: [1],
    inheritanceSummary: "Kế thừa Chương 1 về mô hình Client–Server/P2P, PDU Message và kiến trúc phân tầng.",
    chapterSummary:
      "Nắm chắc cổng mặc định & giao vận nền (TCP/UDP) cùng nguyên lý hoạt động cốt lõi của HTTP/HTTPS (Cookie, GET/POST/HEAD), DNS (bản ghi A, AAAA, MX, CNAME, NS, PTR), Email (SMTP/POP3/IMAP4), FTP, DHCPv4 (4 bước DORA), TELNET/SSH và toàn trình từ trình duyệt đến Web server.",
    masterFormulaSheet:
      "<table><thead><tr><th>Giao thức</th><th>Cổng mặc định</th><th>Giao vận</th><th>Đặc điểm cốt lõi</th></tr></thead><tbody>" +
      "<tr><td>HTTP / HTTPS</td><td><code>80</code> / <code>443</code></td><td>TCP</td><td>Stateless; dùng <code>Cookie</code> (4 thành phần) giữ phiên; <code>GET/POST/HEAD</code></td></tr>" +
      "<tr><td>DNS</td><td><code>53</code></td><td>UDP (chính), TCP</td><td>Root → TLD → Authoritative; bản ghi <code>A, AAAA, CNAME, MX, NS, PTR</code></td></tr>" +
      "<tr><td>DHCPv4</td><td><code>67</code> (Srv) / <code>68</code> (Cli)</td><td>UDP</td><td>4 bước <code>DORA</code>: Discover → Offer → Request → ACK</td></tr>" +
      "<tr><td>SMTP / POP3 / IMAP4</td><td><code>25</code> / <code>110</code> / <code>143</code></td><td>TCP</td><td>SMTP đẩy thư (Push); POP3/IMAP4 kéo thư (Pull)</td></tr>" +
      "<tr><td>FTP / TELNET / SSH</td><td><code>21, 20</code> / <code>23</code> / <code>22</code></td><td>TCP</td><td>FTP 2 kênh ngoài băng; SSH mã hóa thay Telnet bản rõ</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Kiến trúc ứng dụng",
      "Web và HTTP",
      "DNS",
      "Thư điện tử",
      "FTP",
      "DHCP",
      "TELNET và SSH",
    ],
  },
  {
    stage: 3,
    slug: "ch4",
    shortTitle: "Chương 3: Tầng Giao vận (TCP & UDP)",
    chapter: "Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)",
    inheritsFromStages: [1, 2],
    inheritanceSummary: "Kế thừa Chương 1–2 về tiến trình ứng dụng, Port mặc định và nhu cầu tin cậy/độ trễ.",
    chapterSummary:
      "Đọc sâu vị trí bit/byte của Header UDP (8 B cố định) và TCP (20–60 B, Data Offset, 6 cờ điều khiển), ARQ & Stop-and-Wait, RTT/RTO/MSL (TIME_WAIT = 2MSL), tình huống tính Seq/ACK (nhận 500 B trả ACK 501, đến sai thứ tự N+1 khi chờ N), kiểm soát luồng rwnd, kiểm soát tắc nghẽn TCP (Tahoe/Reno), SCTP và SSL/TLS.",
    masterFormulaSheet:
      "<table><thead><tr><th>Cơ chế Giao vận</th><th>Quy tắc / Bố cục Byte chuẩn</th><th>Ghi chú hay hỏi thi</th></tr></thead><tbody>" +
      "<tr><td>UDP Header (8 byte cố định)</td><td>B1–2 SrcPort · B3–4 DstPort · B5–6 Length · B7–8 Checksum</td><td>Payload bắt đầu từ <strong>byte 9</strong>; không khôi phục lỗi</td></tr>" +
      "<tr><td>TCP Header (20 B cố định)</td><td>B1–4 Port · B5–8 Seq · B9–12 Ack · B13 Offset (bit 96–99) · B14 Flags · B15–16 rwnd</td><td>Header $= \\text{Data Offset} \\times 4$ (hợp lệ $5..15$)</td></tr>" +
      "<tr><td>Tính ACK theo byte</td><td>Nhận đủ byte $1..500$ → gửi <code>ACK = 501</code></td><td>SYN và FIN mỗi cờ tiêu tốn 1 số thứ tự ảo</td></tr>" +
      "<tr><td>Ước lượng RTO (RFC 6298)</td><td>$\\text{Dev}' = (1-\\beta)\\text{Dev} + \\beta|S - E|$; $E' = (1-\\alpha)E + \\alpha S$; $\\text{RTO} = E' + 4\\text{Dev}'$</td><td>Tính <code>DevRTT</code> bằng <code>EstimatedRTT</code> cũ</td></tr>" +
      "<tr><td>MSL &amp; Receive Window</td><td><code>TIME_WAIT</code> $= 2\\text{MSL}$; Gửi thêm $\\le rwnd - \\text{inFlight}$</td><td>Chống tràn đệm máy nhận và chống gói cũ lạc mạng</td></tr>" +
      "<tr><td>Tắc nghẽn TCP, SCTP &amp; SSL/TLS</td><td>$W_{eff} = \\min(\\text{cwnd}, \\text{rwnd})$; Reno 3 DupACKs $\\Rightarrow \\text{cwnd} = \\text{cwnd}/2$</td><td>SCTP bắt tay 4 bước (<code>COOKIE</code>), CRC-32; SSL/TLS trên TCP</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tổng quan tầng giao vận, cổng và socket",
      "UDP: cấu trúc, checksum và ứng dụng",
      "TCP: segment, số thứ tự và cờ điều khiển",
      "TCP: thiết lập và đóng kết nối",
      "TCP: truyền tin cậy và ước lượng RTT",
      "TCP: kiểm soát luồng",
      "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    ],
  },
  {
    stage: 4,
    slug: "ch3",
    shortTitle: "Chương 4: Tầng Mạng, IP, Định tuyến & IPsec",
    chapter: "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến",
    inheritsFromStages: [1, 3],
    inheritanceSummary: "Kế thừa Chương 1 & 3 về địa chỉ IP đầu–cuối, trường Protocol (6=TCP, 17=UDP) và cơ chế đóng gói Packet.",
    chapterSummary:
      "Làm chủ vị trí bit/byte Header IPv4 (20–60 B) và IPv6 (40 B cố định, Next Header byte 7 / bit 48–55), quy tắc rút gọn IPv6, chia Subnet/VLSM tối ưu cho phòng máy (5/10/100/1000 máy & 3 LAN), Default Gateway/Broadcast, hoạt động Router, định tuyến tĩnh/động (Bellman-Ford, RIP, OSPF) và bảo mật tầng mạng IPsec (AH/ESP, Transport/Tunnel, SA/SP).",
    masterFormulaSheet:
      "<table><thead><tr><th>Dạng bài Tầng Mạng</th><th>Công thức / Bố cục nhanh</th><th>Ví dụ chuẩn đề thi</th></tr></thead><tbody>" +
      "<tr><td>Header IPv4 (20 B cơ bản)</td><td>B1 Ver+HLEN · B2 ToS · B3–4 TotalLen · B5–6 ID · B7–8 Flags/Offset · B9 TTL · B10 Protocol · B11–12 Checksum</td><td><code>HLEN=8</code> $\\Rightarrow 32\\text{ B}$; Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH</td></tr>" +
      "<tr><td>Header IPv6 (40 B cố định)</td><td>B1–4 Ver/TC/Flow · B5–6 PayloadLen · <strong>B7 Next Header</strong> · B8 Hop Limit</td><td><code>Next Header</code> nằm ở <strong>byte 7 (bit 48–55)</strong></td></tr>" +
      "<tr><td>Chọn Subnet tối ưu ($H$ máy)</td><td>Tìm $h$ nhỏ nhất: $2^h - 2 \\ge H \\Rightarrow /(32-h)$</td><td>5→<code>/29</code>, 10→<code>/28</code>, 100→<code>/25</code>, 1000→<code>/22</code></td></tr>" +
      "<tr><td>Phân mảnh IPv4 (Offset)</td><td>$\\text{Offset} = \\text{Byte đầu mảnh} / 8$</td><td>Mảnh 1 tải $552\\text{ B} \\Rightarrow$ mảnh 2 Offset $= 69$</td></tr>" +
      "<tr><td>Bảo mật tầng mạng IPsec</td><td><code>AH</code> (51): xác thực · <code>ESP</code> (50): mã hóa + xác thực</td><td>Transport (giữa 2 host) vs Tunnel (VPN qua 2 gateway)</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tổng quan tầng mạng & chuyển tiếp",
      "Địa chỉ IPv4 & phân lớp",
      "CIDR, chia mạng con & VLSM",
      "Header IPv4 & phân mảnh",
      "IPv6 & chuyển đổi IPv4/IPv6",
      "Định tuyến & chuyển tiếp",
      "Bảo mật tầng mạng (IPsec)",
    ],
  },
  {
    stage: 5,
    slug: "ch2",
    shortTitle: "Chương 5: Tầng Liên kết Dữ liệu & LAN",
    chapter: "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ",
    inheritsFromStages: [1, 4],
    inheritanceSummary: "Kế thừa Chương 1 & 4 về gói tin IP được đóng gói trong Data Frame và phân biệt IP (đầu–cuối) với MAC (từng chặng).",
    chapterSummary:
      "Nắm vững phạm vi truyền node-to-node (Data Frame), điều khiển luồng & Stop-and-Wait, khoảng cách Hamming, trọng tâm mã kiểm tra lỗi CRC (đa thức sinh, chia XOR, điều kiện bỏ lọt lỗi), ALOHA (thông lượng & Vulnerable Time), CSMA và CSMA/CA, địa chỉ Ethernet (Unicast/Multicast/Broadcast), ARP và các thiết bị NIC/Hub/Repeater/AP/Switch.",
    masterFormulaSheet:
      "<table><thead><tr><th>Chủ đề con</th><th>Công thức / Quy tắc nhanh</th><th>Điểm cốt lõi hay thi</th></tr></thead><tbody>" +
      "<tr><td>Khoảng cách Hamming $d_{min}$</td><td>Phát hiện $t = d_{min}-1$; Sửa $s = \\lfloor(d_{min}-1)/2\\rfloor$</td><td>$d_{min}$ nhỏ nhất giữa 2 từ mã bất kỳ</td></tr>" +
      "<tr><td>Đa thức sinh CRC $G(x)$ bậc $r$</td><td>Gắn $r$ bit <code>0</code> → chia XOR → phần dư $r$ bit là FCS</td><td>Hệ số đầu/cuối = 1; bỏ lọt lỗi khi $E(x) \\vdots G(x)$</td></tr>" +
      "<tr><td>Pure / Slotted ALOHA</td><td>Pure: $S = Ge^{-2G}$, $T_v = 2T_{fr}$<br/>Slotted: $S = Ge^{-G}$, $T_v = T_{fr}$</td><td>$T_{fr} = L/R$; thông lượng tối đa $18{,}4\\%$ vs $36{,}8\\%$</td></tr>" +
      "<tr><td>Khung tối thiểu CSMA/CD</td><td>$L_{min} = 2 \\cdot R \\cdot T_p$</td><td>Ethernet 10 Mbps: $512\\text{ bit} = 64\\text{ byte}$</td></tr>" +
      "<tr><td>Nhận diện MAC Ethernet 48-bit</td><td>Xét ký tự hex thứ 2 của byte đầu</td><td>Chẵn = Unicast · Lẻ = Multicast · Toàn <code>F</code> = Broadcast</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tổng quan tầng liên kết",
      "Đóng khung và nhồi bit/byte",
      "Phát hiện và sửa lỗi",
      "CRC và checksum",
      "Điều khiển luồng và ARQ",
      "Đa truy cập kênh truyền",
      "Ethernet và địa chỉ MAC",
      "Switch và chuyển mạch LAN",
      "WLAN và VLAN",
    ],
  },
];
