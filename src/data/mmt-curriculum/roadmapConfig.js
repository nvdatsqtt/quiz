/**
 * Cấu hình Lộ trình Học Cuốn Chiếu Có Tính Kế Thừa (7 Chặng · 52 Chuyên đề)
 * cho học phần Mạng Máy tính (Chương trình Kỹ sư CNTT — Giáo trình MTA 2022 / Forouzan).
 */

export const MMT_ROADMAP_STAGES = [
  {
    stage: 1,
    slug: "ch1",
    shortTitle: "Chặng 1: Tổng quan & Phân tầng",
    chapter: "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng",
    inheritsFromStages: [],
    inheritanceSummary: "Chặng nền móng đầu tiên — tạo khung tư duy phân tầng, địa chỉ và công thức độ trễ cho toàn môn.",
    chapterSummary:
      "Nắm vững bản chất giao thức, mô hình OSI 7 tầng vs TCP/IP 4–5 tầng, quy trình đóng gói PDU, 4 cấp địa chỉ và 4 thành phần độ trễ mạng.",
    masterFormulaSheet:
      "<table><thead><tr><th>Đại lượng</th><th>Công thức chuẩn</th><th>Lưu ý đơn vị</th></tr></thead><tbody>" +
      "<tr><td>Độ trễ truyền dẫn</td><td>$d_{trans} = L / R$</td><td>Đổi $L$ sang bit ($1\\text{ Byte} = 8\\text{ bit}$), $R$ sang bps</td></tr>" +
      "<tr><td>Độ trễ lan truyền</td><td>$d_{prop} = d / s$</td><td>$d$ (mét), $s \\approx 2\\times 10^8\\text{ m/s}$ (cáp) hoặc $3\\times 10^8\\text{ m/s}$ (chân không)</td></tr>" +
      "<tr><td>Tổng trễ 1 gói qua $M$ liên kết đồng nhất</td><td>$T_1 = M(d_{trans} + d_{prop})$</td><td>Store-and-forward, bỏ qua $d_{proc}, d_{queue}$</td></tr>" +
      "<tr><td>Pipeline $N$ gói qua $M$ liên kết đồng nhất</td><td>$T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$</td><td>Gói sau nối đuôi gói trước sau mỗi $d_{trans}$</td></tr>" +
      "<tr><td>Số liên kết Full Mesh ($N$ nút)</td><td>$N(N - 1) / 2$</td><td>Liên kết song công giữa mọi cặp nút</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Giao thức và chuẩn hóa",
      "Phân loại mạng và topology",
      "Thành phần và thiết bị mạng",
      "Môi trường và chế độ truyền dẫn",
      "Kỹ thuật chuyển mạch",
      "Kiến trúc phân tầng, OSI và TCP/IP",
      "Đóng gói, PDU và địa chỉ",
      "Hiệu năng, độ trễ và thông lượng",
      "Mô hình ứng dụng mạng",
      "Công cụ mô phỏng và phân tích gói tin",
    ],
  },
  {
    stage: 2,
    slug: "ch2",
    shortTitle: "Chặng 2: Liên kết Dữ liệu & LAN",
    chapter: "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ",
    inheritsFromStages: [1],
    inheritanceSummary: "Kế thừa Chặng 1 về đơn vị Frame, $d_{trans}$/$d_{prop}$, thiết bị Hub/Bridge/Switch và chuyển mạch.",
    chapterSummary:
      "Hiểu cơ chế truyền khung giữa hai nút kề nhau (hop-to-hop): đóng khung/nhồi bit, phát hiện & sửa lỗi (Hamming, CRC, Checksum), điều khiển luồng ARQ, đa truy cập (ALOHA, CSMA/CD, CSMA/CA), Ethernet/MAC và Switch/VLAN.",
    masterFormulaSheet:
      "<table><thead><tr><th>Chủ đề con</th><th>Công thức / Quy tắc nhanh</th><th>Điểm cốt lõi</th></tr></thead><tbody>" +
      "<tr><td>Khoảng cách Hamming $d_{min}$</td><td>Phát hiện $t = d_{min}-1$; Sửa $s = \\lfloor(d_{min}-1)/2\\rfloor$</td><td>$d_{min}$ là khoảng cách nhỏ nhất giữa 2 từ mã bất kỳ</td></tr>" +
      "<tr><td>Nhồi bit HDLC (cờ <code>01111110</code>)</td><td>Gặp <code>11111</code> (5 bit 1) → chèn ngay <code>0</code></td><td>Bên nhận xóa bit <code>0</code> ngay sau 5 bit 1 liên tiếp</td></tr>" +
      "<tr><td>Cửa sổ gửi tối đa ARQ ($m$ bit Seq)</td><td>GBN: $W_s \\le 2^m - 1$; SR: $W_s \\le 2^{m-1}$</td><td>SR cần $W_s = W_r \\le 2^{m-1}$ để tránh trùng cửa sổ</td></tr>" +
      "<tr><td>Hiệu suất ALOHA</td><td>Pure: $S = Ge^{-2G}$ (max $18{,}4\\%$); Slotted: $S = Ge^{-G}$ (max $36{,}8\\%$)</td><td>Số khung thành công/s $= S / T_{fr}$</td></tr>" +
      "<tr><td>Khung tối thiểu CSMA/CD</td><td>$L_{min} = 2 \\cdot R \\cdot T_p$</td><td>Ethernet 10 Mbps: $64\\text{ byte} = 512\\text{ bit}$</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tổng quan tầng liên kết",
      "Đóng khung và nhồi bit/byte",
      "HDLC và PPP",
      "Phát hiện và sửa lỗi",
      "CRC và checksum",
      "Điều khiển luồng và ARQ",
      "Đa truy cập kênh truyền",
      "Ethernet và địa chỉ MAC",
      "Switch và chuyển mạch LAN",
      "WLAN và VLAN",
    ],
  },
  {
    stage: 3,
    slug: "ch3",
    shortTitle: "Chặng 3: Tầng Mạng, IP & Định tuyến",
    chapter: "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến",
    inheritsFromStages: [1, 2],
    inheritanceSummary: "Kế thừa Chặng 1–2 về đóng gói Packet trong Frame, phân biệt MAC (chặng) vs IP (đầu–cuối) và ARP.",
    chapterSummary:
      "Làm chủ bài toán trọng tâm chiếm tỉ trọng cao nhất đề thi: IPv4 Classful, CIDR/Subnetting/VLSM/Supernetting, Header IPv4 & Phân mảnh, ARP/DHCP/ICMP/IGMP, NAT/PAT, định tuyến LPM (RIP/OSPF/BGP) và IPv6.",
    masterFormulaSheet:
      "<table><thead><tr><th>Dạng bài</th><th>Công thức bấm nhanh 15 giây</th><th>Ví dụ áp dụng</th></tr></thead><tbody>" +
      "<tr><td>Số địa chỉ &amp; Host khả dụng ($/n$)</td><td>Tổng $= 2^{32-n}$; Host $= 2^{32-n} - 2$</td><td>$/27 \\Rightarrow 2^5 = 32$ IP, $30$ host dùng được</td></tr>" +
      "<tr><td>Bước nhảy (Block Size)</td><td>$\\text{Block} = 256 - \\text{Octet Mask}$</td><td><code>255.255.255.224</code> $\\Rightarrow 256 - 224 = 32$</td></tr>" +
      "<tr><td>Header IPv4 &amp; Payload</td><td>$\\text{Header} = \\text{HLEN} \\times 4$; $\\text{Payload} = \\text{Total Length} - \\text{Header}$</td><td>$\\text{HLEN}=8 \\Rightarrow 32\\text{ B}$ (Options $= 12\\text{ B}$)</td></tr>" +
      "<tr><td>Phân mảnh IPv4 (Offset)</td><td>$\\text{Offset} = \\text{Byte đầu của mảnh} / 8$</td><td>Dữ liệu mảnh 1 dài $552\\text{ B} \\Rightarrow$ mảnh 2 có Offset $= 552/8 = 69$</td></tr>" +
      "<tr><td>Khớp tiền tố dài nhất (LPM)</td><td>Chọn tuyến khớp có <code>/n</code> lớn nhất</td><td><code>/19</code> thắng <code>/17</code> khi cả hai cùng khớp IP đích</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tổng quan tầng mạng & chuyển tiếp",
      "Địa chỉ IPv4 & phân lớp",
      "CIDR, chia mạng con & VLSM",
      "Header IPv4 & phân mảnh",
      "ARP, DHCP, ICMP & IGMP",
      "NAT & dịch địa chỉ",
      "Định tuyến & chuyển tiếp",
      "IPv6 & chuyển đổi IPv4/IPv6",
    ],
  },
  {
    stage: 4,
    slug: "ch4",
    shortTitle: "Chặng 4: Tầng Giao vận (UDP & TCP)",
    chapter: "Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)",
    inheritsFromStages: [1, 2, 3],
    inheritanceSummary: "Kế thừa Chặng 1–3 về địa chỉ IP (máy–máy), RTT và nguyên lý cửa sổ trượt ARQ để xây dựng truyền tin cậy tiến trình–tiến trình.",
    chapterSummary:
      "Phân biệt UDP tối giản vs TCP tin cậy; đọc Header TCP/UDP, bắt tay 3 bước, đóng kết nối TIME_WAIT, ước lượng RTT/RTO, kiểm soát luồng rwnd và kiểm soát tắc nghẽn cwnd (Slow Start, AIMD, Fast Recovery).",
    masterFormulaSheet:
      "<table><thead><tr><th>Cơ chế Giao vận</th><th>Công thức / Quy tắc chuẩn</th><th>Ghi chú hay hỏi thi</th></tr></thead><tbody>" +
      "<tr><td>UDP Header</td><td>Cố định $8\\text{ byte}$ ($4$ trường $\\times 2\\text{ B}$)</td><td>Payload bắt đầu từ byte thứ $9$; Length gồm cả $8\\text{ B}$ header</td></tr>" +
      "<tr><td>TCP Header Length</td><td>$\\text{Data Offset} \\times 4\\text{ byte}$ (tối thiểu $20\\text{ B}$)</td><td>Data Offset nhị phân <code>1000</code> $= 8 \\Rightarrow 32\\text{ byte}$</td></tr>" +
      "<tr><td>Ước lượng RTO (RFC 6298)</td><td>$\\text{DevRTT}' = (1-\\beta)\\text{DevRTT} + \\beta|\\text{Sample} - \\text{Est}|$<br/>$\\text{Est}' = (1-\\alpha)\\text{Est} + \\alpha\\text{Sample}$; $\\text{RTO} = \\text{Est}' + 4\\text{DevRTT}'$</td><td>Cập nhật <code>DevRTT</code> bằng <code>EstimatedRTT</code> <strong>cũ</strong> ($\\alpha=0{,}125, \\beta=0{,}25$)</td></tr>" +
      "<tr><td>Cửa sổ gửi hiệu dụng TCP</td><td>$\\text{Effective Window} = \\min(rwnd, cwnd)$</td><td>$rwnd$ chống tràn máy nhận; $cwnd$ chống nghẽn mạng</td></tr>" +
      "<tr><td>TCP Reno khi mất gói</td><td>Timeout: $ssthresh = cwnd/2, cwnd = 1\\text{ MSS}$<br/>3 DupACK: $ssthresh = cwnd/2, cwnd = ssthresh + 3\\text{ MSS} \\to ssthresh$</td><td>Phân biệt rõ trước New ACK ($ssthresh + 3\\text{ MSS}$) và sau New ACK ($ssthresh$)</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tổng quan tầng giao vận, cổng và socket",
      "UDP: cấu trúc, checksum và ứng dụng",
      "TCP: segment, số thứ tự và cờ điều khiển",
      "TCP: thiết lập và đóng kết nối",
      "TCP: truyền tin cậy và ước lượng RTT",
      "TCP: kiểm soát luồng",
      "TCP: kiểm soát tắc nghẽn",
    ],
  },
  {
    stage: 5,
    slug: "ch5",
    shortTitle: "Chặng 5: Tầng Ứng dụng & Socket",
    chapter: "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket",
    inheritsFromStages: [1, 3, 4],
    inheritanceSummary: "Kế thừa Chặng 1, 3, 4 về TCP/UDP, Port, Socket và RTT để hiểu cách vận hành Web/HTTP, DNS, Email, FTP, DHCP, SSH.",
    chapterSummary:
      "Nắm chắc các giao thức ứng dụng phổ biến nhất (cổng chuẩn, giao thức giao vận nền, mô hình hoạt động), bài toán tính số RTT HTTP và quy trình gọi hàm lập trình Socket TCP/UDP.",
    masterFormulaSheet:
      "<table><thead><tr><th>Giao thức</th><th>Cổng mặc định</th><th>Giao vận</th><th>Đặc điểm cốt lõi</th></tr></thead><tbody>" +
      "<tr><td>HTTP / HTTPS</td><td><code>80</code> / <code>443</code></td><td>TCP</td><td>Stateless; Persistent giữ kết nối TCP ($1\\text{ RTT}$ bắt tay + yêu cầu)</td></tr>" +
      "<tr><td>DNS</td><td><code>53</code></td><td>UDP (chính), TCP</td><td>Phân cấp Root → TLD → Authoritative; bản ghi A, AAAA, CNAME, MX, NS, PTR</td></tr>" +
      "<tr><td>SMTP / POP3 / IMAP4</td><td><code>25</code> / <code>110</code> / <code>143</code></td><td>TCP</td><td>SMTP đẩy thư (Push); POP3/IMAP4 kéo thư (Pull)</td></tr>" +
      "<tr><td>FTP</td><td><code>21</code> (Control), <code>20</code> (Data Active)</td><td>TCP</td><td>Điều khiển ngoài băng (Out-of-band), có trạng thái (Stateful)</td></tr>" +
      "<tr><td>DHCP / TELNET / SSH</td><td><code>67,68</code> / <code>23</code> / <code>22</code></td><td>UDP / TCP / TCP</td><td>DHCP cấp IP động (DORA); SSH mã hóa thay thế Telnet bản rõ</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Kiến trúc ứng dụng",
      "Web và HTTP",
      "DNS",
      "Thư điện tử",
      "FTP",
      "DHCP",
      "TELNET và SSH",
      "Lập trình socket",
    ],
  },
  {
    stage: 6,
    slug: "ch6",
    shortTitle: "Chặng 6: Thực hành Wireshark & CLI",
    chapter: "Chủ đề 6: Thực hành Wireshark, Lab Mạng & Troubleshooting",
    inheritsFromStages: [2, 3, 4, 5],
    inheritanceSummary: "Kế thừa tổng hợp Chặng 2–5: vận dụng hiểu biết về VLAN/STP, IP/NAT/Routing, TCP/UDP và DNS/HTTP để đọc gói tin Wireshark và chẩn đoán sự cố CLI.",
    chapterSummary:
      "Chuyển hóa lý thuyết thành kỹ năng nhận diện nhanh bộ lọc Wireshark, bộ lệnh chẩn đoán Windows/Linux, cấu hình VLAN/STP và các chế độ lệnh Cisco IOS.",
    masterFormulaSheet:
      "<table><thead><tr><th>Nhóm công cụ</th><th>Lệnh / Cú pháp trọng tâm</th><th>Tác dụng chính</th></tr></thead><tbody>" +
      "<tr><td>Chẩn đoán kết nối</td><td><code>ping</code>, <code>tracert</code> (Win-ICMP), <code>traceroute</code> (Linux-UDP)</td><td>Kiểm tra thông mạch, đo RTT và dò từng chặng TTL</td></tr>" +
      "<tr><td>Cấu hình IP &amp; Định tuyến</td><td><code>ipconfig /all</code>; Linux: <code>ip a</code> + <code>ip route</code></td><td><code>ip a</code> chỉ xem IP/mask; xem Gateway trên Linux phải dùng <code>ip route</code></td></tr>" +
      "<tr><td>Socket &amp; ARP &amp; DNS</td><td><code>netstat -an</code> / <code>ss -tulnp</code>, <code>arp -a</code>, <code>nslookup</code> / <code>dig</code></td><td>Xem cổng mở, bảng ánh xạ IP–MAC và truy vấn bản ghi DNS</td></tr>" +
      "<tr><td>Wireshark Display Filter</td><td><code>tcp.port == 80</code>, <code>ip.addr == ...</code>, <code>dns || http</code></td><td>Dùng toán tử <code>==</code>, <code>&amp;&amp;</code>, <code>||</code>, <code>!</code> (khác Capture Filter BPF)</td></tr>" +
      "<tr><td>Cisco IOS CLI</td><td><code>&gt;</code> (User) → <code>#</code> (<code>enable</code>) → <code>(config)#</code> (<code>conf t</code>)</td><td><code>show running-config</code> (RAM), <code>copy run start</code> (lưu NVRAM)</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Lệnh chẩn đoán và khắc phục sự cố mạng",
      "Wireshark và phân tích gói tin",
      "VLAN, chuyển mạch và topo mạng",
      "Cisco IOS, định tuyến và NAT",
    ],
  },
  {
    stage: 7,
    slug: "ch7",
    shortTitle: "Chặng 7: Tầng Vật lý & An toàn mạng",
    chapter: "Chủ đề 7: Bổ trợ Tầng Vật lý & An toàn mạng",
    inheritsFromStages: [1, 2, 4, 5],
    inheritanceSummary: "Tổng hợp Chương 3 Tầng Vật lý & các mục Bảo mật đa tầng (5.7, 6.4, 6.6, 7.9) trong Giáo trình MMT.pdf nhằm phủ kín 100% phạm vi thi trắc nghiệm.",
    chapterSummary:
      "Nắm chắc công thức Nyquist/Shannon, tốc độ ký hiệu Baud vs Bit rate, mã hóa đường truyền (NRZ, Manchester, AMI, QAM), cáp/sóng vô tuyến, giao thức SCTP và các trụ cột An toàn mạng (CIA, mật mã, IPsec, TLS, Firewall/IDS/IPS).",
    masterFormulaSheet:
      "<table><thead><tr><th>Chủ đề</th><th>Công thức / Quy tắc chuẩn</th><th>Bẫy thường gặp</th></tr></thead><tbody>" +
      "<tr><td>Định lý Nyquist (không nhiễu)</td><td>$C = 2 B \\log_2 L$ (bps)</td><td>$B$: băng thông (Hz), $L$: số mức tín hiệu</td></tr>" +
      "<tr><td>Định lý Shannon (có nhiễu)</td><td>$C = B \\log_2(1 + \\text{SNR})$</td><td>Phải đổi $\\text{SNR}_{\\text{dB}}$ sang tỷ số: $\\text{SNR} = 10^{\\text{dB}/10}$</td></tr>" +
      "<tr><td>Tốc độ tín hiệu (Baud) vs Bit rate</td><td>$S = c \\cdot N \\cdot (1/r)$ (baud); QAM-$M$: $r = \\log_2 M$</td><td>$c = 1/2$ (trung bình), $c = 1$ (tối đa); QAM-16 có $r = 4\\text{ bit/ký hiệu}$</td></tr>" +
      "<tr><td>Mật mã &amp; Chữ ký số</td><td>Mã hóa bí mật: dùng <strong>Public Key người nhận</strong><br/>Chữ ký số: ký bằng <strong>Private Key người gửi</strong></td><td>Băm (Hash) bảo vệ toàn vẹn; Chữ ký số thêm xác thực &amp; chống chối bỏ</td></tr>" +
      "<tr><td>Bảo mật theo tầng</td><td>IPsec (Tầng Mạng), TLS (Tầng Giao vận), PGP/S-MIME (Tầng Ứng dụng)</td><td>IPsec AH chỉ xác thực; ESP vừa mã hóa vừa xác thực</td></tr>" +
      "</tbody></table>",
    topicOrder: [
      "Tầng vật lý và tín hiệu",
      "Mã hóa đường truyền",
      "Phương tiện truyền dẫn",
      "Giao thức vận chuyển bổ trợ",
      "Bảo mật mạng và mật mã",
    ],
  },
];
