/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 3 (8 chuyên đề).
 * Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến.
 */

export const CH3_TOPICS = [
  {
    topic: "Tổng quan tầng mạng & chuyển tiếp",
    diagramKey: "routing_vs_forwarding",
    order: 1,
    inheritsFrom: "Chặng 1–2: Chuyển mạch Datagram, địa chỉ IP vs MAC.",
    contextIntro:
      "Tầng Liên kết chỉ lo đưa khung giữa hai thiết bị kề nhau, nhưng để dữ liệu vượt qua hàng chục mạng khác nhau từ Việt Nam sang Mỹ thì cần <strong>Tầng Mạng (IP)</strong> và các Router. Bài học mở đầu Chặng 3 phân tách rạch ròi hai công việc cốt lõi của Router: <strong>Định tuyến (lập bản đồ)</strong> và <strong>Chuyển tiếp (đẩy gói ra cổng)</strong>, kèm vòng lặp xử lý TTL và Checksum tại mỗi chặng.",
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
      "Quên rằng khi Router giảm <code>TTL</code> đi 1 thì cũng bắt buộc phải tính lại <code>Header Checksum</code> của gói IPv4.",
    ],
    quickChecks: [
      {
        question: "Theo Mục 1, sự khác biệt cốt lõi giữa Định tuyến (Routing) và Chuyển tiếp (Forwarding) là gì?",
        options: [
          "Routing là thao tác cục bộ đẩy gói ra cổng; Forwarding là thuật toán tìm đường toàn mạng",
          "Routing xây dựng bảng định tuyến toàn cục; Forwarding tra bảng cục bộ để đẩy gói ra đúng cổng",
          "Routing chạy ở Tầng 2; Forwarding chạy ở Tầng 4",
          "Hai thuật ngữ hoàn toàn đồng nghĩa",
        ],
        answerIndex: 1,
        explanation: "Routing thuộc mặt phẳng điều khiển (tính toán đường đi, lập bảng), còn Forwarding thuộc mặt phẳng dữ liệu (tra bảng đẩy gói cục bộ).",
      },
      {
        question: "Khi Router nhận gói IPv4 mà giảm TTL xuống bằng 0, Router xử lý thế nào theo vòng lặp Mục 2?",
        options: [
          "Đặt lại TTL = 64 rồi chuyển tiếp tiếp",
          "Hủy gói tin và gửi thông báo ICMP Time Exceeded về địa chỉ nguồn",
          "Phát tràn gói tin ra mọi cổng",
          "Lưu gói tin vào bộ đệm cho tới khi có đường mới",
        ],
        answerIndex: 1,
        explanation: "Vòng lặp Mục 2: giảm TTL đi 1, nếu bằng 0 thì hủy gói để chống lặp vô hạn và gửi ICMP Time Exceeded về nguồn.",
      },
    ],
  },
  {
    topic: "Địa chỉ IPv4 & phân lớp",
    diagramKey: "ipv4_classes_cidr",
    order: 2,
    inheritsFrom: "Hệ nhị phân 8-bit (0–255) và phân cấp mạng–máy.",
    contextIntro:
      "Để định danh duy nhất hàng tỉ thiết bị trên toàn cầu và giúp Router tìm đường nhanh thay vì lưu từng máy riêng lẻ, <strong>địa chỉ IPv4 32-bit</strong> được chia thành phần mạng và phần máy. Học xong bài này, bạn sẽ nhận diện ngay lớp A/B/C/D/E chỉ từ octet đầu tiên, thuộc lòng 3 dải Private IP (RFC 1918) và ý nghĩa các địa chỉ đặc biệt như <code>0.0.0.0</code>, <code>127.0.0.1</code>, <code>255.255.255.255</code>.",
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
    quickChecks: [
      {
        question: "Dựa vào bảng phân lớp Mục 2, địa chỉ IPv4 <code>225.10.20.30</code> thuộc lớp nào và dùng cho mục đích gì?",
        options: [
          "Lớp B — Unicast mạng vừa",
          "Lớp C — Unicast mạng nhỏ",
          "Lớp D — Multicast",
          "Lớp E — Dự phòng",
        ],
        answerIndex: 2,
        explanation: "Octet đầu $225$ nằm trong dải $224$–$239$ (bit đầu <code>1110</code>) ⇒ Lớp D dùng cho Multicast.",
      },
      {
        question: "Trong các địa chỉ sau, địa chỉ nào KHÔNG thuộc dải Private IP (RFC 1918)?",
        options: ["<code>10.25.0.1</code>", "<code>172.20.5.10</code>", "<code>172.32.1.5</code>", "<code>192.168.100.1</code>"],
        answerIndex: 2,
        explanation: "Bẫy Mục 3: Dải Private lớp B là <code>172.16.0.0 – 172.31.255.255</code> nên <code>172.32.1.5</code> là Public IP!",
      },
    ],
  },
  {
    topic: "CIDR, chia mạng con & VLSM",
    diagramKey: "ipv4_classes_cidr",
    order: 3,
    inheritsFrom: "Địa chỉ IPv4 32-bit và lũy thừa của 2 ($2^0..2^{10}$).",
    contextIntro:
      "Cách chia lớp A/B/C cứng nhắc gây lãng phí địa chỉ IPv4 khủng khiếp — một công ty cần 500 máy phải lấy cả khối lớp B 65.534 IP. <strong>CIDR, Subnetting và VLSM</strong> giải quyết triệt để bằng cách cắt ranh giới mạng/host linh hoạt theo từng bit. Đây là chuyên đề <em>chiếm tỉ trọng bài tập cao nhất</em> trong đề thi Mạng máy tính, giúp bạn tính nhanh Network, Broadcast, số host và gộp tuyến.",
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
    quickChecks: [
      {
        question: "Tra nhanh bảng Mục 2: Mạng con <code>192.168.10.64/27</code> có bước nhảy (Block Size) và số Host khả dụng lần lượt là bao nhiêu?",
        options: [
          "Block $= 16$, $14$ host",
          "Block $= 32$, $30$ host",
          "Block $= 32$, $32$ host",
          "Block $= 64$, $62$ host",
        ],
        answerIndex: 1,
        explanation: "Tiền tố <code>/27</code> còn $h = 32 - 27 = 5$ bit host ⇒ Block $= 2^5 = 32$, số host khả dụng $= 32 - 2 = 30$.",
      },
      {
        question: "Để cấp đủ tối thiểu $15$ máy trạm khả dụng và tiết kiệm IP nhất, nên chọn tiền tố nào?",
        options: ["<code>/28</code>", "<code>/27</code>", "<code>/26</code>", "<code>/29</code>"],
        answerIndex: 1,
        explanation: "Bẫy Mục 3: <code>/28</code> chỉ có $16 - 2 = 14$ host (thiếu 1 host), nên phải chọn <code>/27</code> ($30$ host khả dụng).",
      },
    ],
  },
  {
    topic: "Header IPv4 & phân mảnh",
    diagramKey: "ipv4_header_fragmentation",
    order: 4,
    inheritsFrom: "MTU (Chặng 1) và phép tính byte/bit.",
    contextIntro:
      "Một gói tin IPv4 kích thước lớn khi đi vào liên kết có <strong>MTU nhỏ hơn</strong> sẽ không thể chui lọt nguyên khối — Router buộc phải cắt gói thành nhiều mảnh nhỏ và để máy đích lắp ráp lại. Chuyên đề này giúp bạn giải mã các trường then chốt trong Header IPv4 (<code>HLEN</code>, <code>Total Length</code>, <code>TTL</code>, <code>Protocol</code>) và làm chủ quy tắc tính <code>MF</code>, <code>Fragment Offset</code> (chia 8).",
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
    quickChecks: [
      {
        question: "Tính nhanh theo Mục 2: Một gói IPv4 có <code>HLEN = 6</code> thì chiều dài Header và phần Options lần lượt là bao nhiêu byte?",
        options: [
          "Header $6\\text{ B}$, Options $1\\text{ B}$",
          "Header $24\\text{ B}$, Options $4\\text{ B}$",
          "Header $24\\text{ B}$, Options $20\\text{ B}$",
          "Header $32\\text{ B}$, Options $12\\text{ B}$",
        ],
        answerIndex: 1,
        explanation: "$\\text{Header} = \\text{HLEN} \\times 4 = 6 \\times 4 = 24\\text{ byte}$; $\\text{Options} = 24 - 20 = 4\\text{ byte}$.",
      },
      {
        question: "Mảnh phân mảnh IPv4 thứ hai bắt đầu từ byte dữ liệu thứ $800$ của gói gốc. Giá trị trường <code>Fragment Offset</code> của mảnh này là bao nhiêu?",
        options: ["$800$", "$400$", "$100$", "$80$"],
        answerIndex: 2,
        explanation: "Trường Fragment Offset tính theo đơn vị $8$ byte: $\\text{Offset} = 800 / 8 = 100$.",
      },
    ],
  },
  {
    topic: "ARP, DHCP, ICMP & IGMP",
    diagramKey: "dhcp_dora_arp",
    order: 5,
    inheritsFrom: "Ethernet Broadcast (Chặng 2) và giao thức IPv4.",
    contextIntro:
      "Chỉ riêng giao thức IPv4 chưa đủ để một máy tính hoạt động được trong mạng thực tế: nó còn cần biết <em>địa chỉ MAC của hàng xóm</em> (ARP), <em>tự động xin IP khi mới cắm dây</em> (DHCP), <em>báo lỗi khi mất đường</em> (ICMP) và <em>tham gia nhóm Multicast</em> (IGMP). Bài học tổng hợp trọn bộ 4 giao thức phụ trợ sống còn của tầng Mạng IPv4.",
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
      "Nhầm ARP Request gửi dạng Unicast — thực tế máy gửi chưa biết MAC đích nên ARP Request phải gửi <strong>Broadcast</strong> (<code>FF:FF:FF:FF:FF:FF</code>), còn ARP Reply mới gửi Unicast.",
    ],
    quickChecks: [
      {
        question: "Theo Mục 2, thứ tự 4 bản tin trong chu trình cấp phát IP động DHCP (DORA) là gì?",
        options: [
          "Discover → Offer → Request → ACK",
          "Discover → Request → Offer → ACK",
          "Offer → Discover → Request → ACK",
          "SYN → SYN-ACK → ACK → FIN",
        ],
        answerIndex: 0,
        explanation: "Chu trình chuẩn viết tắt DORA: Discover (Client tìm) → Offer (Server đề nghị) → Request (Client xin) → ACK (Server xác nhận).",
      },
      {
        question: "Theo 3 ngoại lệ tránh bão ICMP ở Mục 2, trường hợp nào sau đây KHÔNG tạo thêm bản tin ICMP error?",
        options: [
          "Gói unicast thông thường hết TTL tại router",
          "Gói UDP tới cổng đóng trên máy đích unicast",
          "Gói gây lỗi chính là một bản tin ICMP error hoặc có đích broadcast",
          "Gói unicast không có tuyến trong bảng định tuyến",
        ],
        answerIndex: 2,
        explanation: "Mục 2 nêu rõ: không gửi ICMP error đáp lại ICMP error khác, mảnh không phải mảnh đầu, hoặc gói đích broadcast/multicast.",
      },
    ],
  },
  {
    topic: "NAT & dịch địa chỉ",
    diagramKey: "nat_pat_table",
    order: 6,
    inheritsFrom: "Private IP (RFC 1918) và Số cổng Port.",
    contextIntro:
      "Không gian IPv4 công cộng chỉ có khoảng 4,29 tỉ địa chỉ nên không thể cấp riêng cho từng điện thoại, laptop hay camera trong mỗi gia đình. <strong>NAT / PAT (NAT Overload)</strong> chính là 'cứu cánh' giúp hàng chục thiết bị dùng dải IP riêng (như <code>192.168.1.x</code>) cùng ra Internet qua đúng <strong>1 địa chỉ Public IP</strong> bằng cách phân biệt qua số cổng Port.",
    corePrinciples: [
      "NAT (Network Address Translation) ra đời để khắc phục cạn kiệt IPv4 công cộng bằng cách cho phép mạng nội bộ dùng Private IP và dịch sang Public IP tại router biên.",
      "PAT / NAPT (NAT Overload — phổ biến nhất tại gia đình/doanh nghiệp) dùng <strong>1 địa chỉ Public IP duy nhất</strong> cho nhiều máy nội bộ bằng cách ánh xạ đồng thời cặp <code>(IP nội bộ, Port nguồn) ↔ (IP công cộng, Port tạm duy nhất)</code> trong bảng NAT.",
      "Static NAT ánh xạ 1–1 cố định dùng để công khai máy chủ nội bộ (Web/Mail Server) ra Internet.",
    ],
    quickFormulas:
      "<p><strong>Bảng PAT (NAT Overload):</strong> Chiều đi đổi <code>(Src IP, Src Port)</code> → <code>(Public IP, Mapped Port)</code>; chiều về tra ngược <code>Mapped Port</code> để trả đúng về máy nội bộ.</p>",
    examTraps: [
      "Nhầm NAT tăng tốc độ/băng thông mạng — NAT chỉ tiết kiệm địa chỉ IPv4 công cộng và ẩn cấu trúc IP nội bộ, thậm chí phá vỡ nguyên tắc end-to-end thuần túy.",
      "Nhầm PAT chỉ dịch địa chỉ IP mà không đụng tới số cổng — để nhiều máy nội bộ dùng chung 1 Public IP, PAT bắt buộc ánh xạ cả <code>Port nguồn</code> sang một <code>Port tạm</code> duy nhất.",
    ],
    quickChecks: [
      {
        question: "PAT / NAT Overload giúp hàng chục máy tính trong LAN cùng dùng chung 1 địa chỉ Public IP bằng cách nào?",
        options: [
          "Dùng chung cùng một địa chỉ MAC trên Internet",
          "Ánh xạ đồng thời cặp (IP nội bộ, Port nguồn) sang (Public IP, Port tạm duy nhất)",
          "Tăng gấp đôi băng thông đường truyền cáp quang",
          "Cấp lần lượt Public IP theo chu kỳ 1 phút/máy",
        ],
        answerIndex: 1,
        explanation: "Mục 1–2: PAT sử dụng số cổng (Port) tạm khác nhau để phân biệt từng kết nối của nhiều máy nội bộ trên cùng 1 Public IP.",
      },
      {
        question: "Loại NAT nào ánh xạ cố định 1–1 giữa một Private IP và một Public IP để công khai Web Server nội bộ ra Internet?",
        options: ["PAT (NAT Overload)", "Static NAT", "Proxy ARP", "Loopback NAT"],
        answerIndex: 1,
        explanation: "Static NAT ánh xạ 1–1 cố định giúp người dùng từ Internet luôn truy cập tới đúng máy chủ nội bộ.",
      },
    ],
  },
  {
    topic: "Định tuyến & chuyển tiếp",
    diagramKey: "igp_egp_routing",
    order: 7,
    inheritsFrom: "CIDR/Subnetting và thuật toán đồ thị.",
    contextIntro:
      "Mạng Internet gồm hàng trăm nghìn mạng con thay đổi liên tục nên con người không thể cấu hình đường đi thủ công cho mọi Router. Các giao thức định tuyến động (<strong>RIP, OSPF, BGP</strong>) tự động trao đổi thông tin để tìm đường tốt nhất, còn Router dùng nguyên tắc <strong>LPM</strong> để chọn đúng tuyến. Học xong bài này, bạn sẽ so sánh rạch ròi Distance Vector, Link State và Path Vector.",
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
    quickChecks: [
      {
        question: "Theo bảng Mục 2, cặp giao thức — thuật toán — metric nào sau đây ĐÚNG?",
        options: [
          "RIP — Link State — Băng thông",
          "OSPF — Link State (Dijkstra) — Cost theo băng thông",
          "OSPF — Distance Vector — Hop count tối đa 15",
          "BGP — Link State — Chạy trên UDP cổng 520",
        ],
        answerIndex: 1,
        explanation: "Bảng Mục 2: OSPF là IGP dùng Link State (Dijkstra) với metric là Cost theo băng thông; RIP dùng Distance Vector (max 15 hop).",
      },
      {
        question: "Áp dụng nguyên tắc LPM (Mục 1 & 3): Nếu IP đích khớp đồng thời với 3 tuyến <code>/16</code>, <code>/20</code> và <code>/24</code> trong bảng định tuyến, Router chọn tuyến nào?",
        options: ["Tuyến <code>/16</code>", "Tuyến <code>/20</code>", "Tuyến <code>/24</code>", "Chọn ngẫu nhiên để cân bằng tải"],
        answerIndex: 2,
        explanation: "Longest Prefix Match (LPM) luôn chọn mục định tuyến có độ dài tiền tố <code>/n</code> lớn nhất (cụ thể nhất), tức <code>/24</code>.",
      },
    ],
  },
  {
    topic: "IPv6 & chuyển đổi IPv4/IPv6",
    order: 8,
    inheritsFrom: "Địa chỉ IPv4, Header IPv4 và Subnetting.",
    contextIntro:
      "Khi NAT chỉ là giải pháp tình thế trước sự cạn kiệt IPv4 và sự bùng nổ của thiết bị IoT, thế giới mạng cần một thế hệ địa chỉ mới rộng lớn và tinh gọn hơn. <strong>IPv6 (128-bit)</strong> mang lại nguồn địa chỉ gần như vô tận, Header cố định 40 byte và loại bỏ Broadcast/phân mảnh tại Router. Sau bài học, bạn sẽ rút gọn chuẩn xác địa chỉ IPv6 và phân biệt 3 kỹ thuật chuyển đổi Dual-Stack, Tunneling, Translation.",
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
      "Nhầm IPv6 vẫn còn địa chỉ Broadcast và vẫn dùng ARP như IPv4 — IPv6 bỏ Broadcast (thay bằng Multicast/Anycast) và dùng <strong>NDP (ICMPv6)</strong> thay cho ARP.",
    ],
    quickChecks: [
      {
        question: "Theo Mục 1, địa chỉ IPv6 dài bao nhiêu bit và Header IPv6 cơ bản có kích thước cố định bao nhiêu byte?",
        options: [
          "$64\\text{ bit}$ và Header $20\\text{ byte}$",
          "$128\\text{ bit}$ và Header $40\\text{ byte}$",
          "$128\\text{ bit}$ và Header thay đổi $20$–$60\\text{ byte}$",
          "$256\\text{ bit}$ và Header $40\\text{ byte}$",
        ],
        answerIndex: 1,
        explanation: "IPv6 dùng địa chỉ $128$ bit và tiêu đề cơ bản cố định đúng $40$ byte giúp router xử lý nhanh hơn IPv4.",
      },
      {
        question: "Chuỗi rút gọn IPv6 nào sau đây VI PHẠM quy tắc cú pháp ở Mục 3?",
        options: [
          "<code>2001:db8::1</code>",
          "<code>fe80::1a2b:3c4d</code>",
          "<code>2001::db8::1</code>",
          "<code>::1</code>",
        ],
        answerIndex: 2,
        explanation: "Bẫy Mục 3: Ký hiệu <code>::</code> chỉ được xuất hiện tối đa <strong>1 lần</strong> trong toàn địa chỉ IPv6; <code>2001::db8::1</code> dùng 2 lần nên sai cú pháp.",
      },
    ],
  },
];
