/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 4 (7 chuyên đề).
 * Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến (chuẩn đề cương ôn thi — đã đưa IPsec vào Tầng Mạng).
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
      "Các địa chỉ đặc biệt: <code>0.0.0.0/32</code> (chính máy này khi chưa có IP; tuyến mặc định là <code>0.0.0.0/0</code>), <code>127.0.0.0/8</code> (Loopback kiểm tra nội bộ), <code>255.255.255.255/32</code> (Limited Broadcast — chỉ lan trong LAN cục bộ, không bao giờ đi qua Router), và <strong>Default Gateway</strong> (địa chỉ IP giao diện Router nội bộ nơi máy trạm gửi gói khi đích nằm ngoài subnet của mình).",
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
      "<p><strong>Quy tắc tìm nhanh Network &amp; Broadcast tại octet bị cắt:</strong> Lấy giá trị octet chia cho <code>Block</code> lấy phần nguyên nhân lại với <code>Block</code> ra <strong>Network</strong>; cộng <code>Block - 1</code> ra <strong>Broadcast</strong>!</p>" +
      "<p><strong>Bảng chọn Subnet tối ưu cho phòng máy ($2^h - 2 \\ge H$):</strong> <strong>5 máy</strong> → $h=3$ (<code>/29</code>, 6 host) · <strong>10 máy</strong> → $h=4$ (<code>/28</code>, 14 host) · <strong>100 máy</strong> → $h=7$ (<code>/25</code>, 126 host) · <strong>1000 máy</strong> → $h=10$ (<code>/22</code>, 1022 host). Chia <strong>3 mạng LAN</strong> từ 1 mạng gốc → mượn $b=2$ bit ($2^2 = 4 \\ge 3$).</p>",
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
      "<table><thead><tr><th>Trường Header IPv4 (20 B cố định)</th><th>Byte</th><th>Bit</th><th>Ý nghĩa nhanh</th></tr></thead><tbody>" +
      "<tr><td><code>Version</code> (4b) + <code>HLEN</code> (4b)</td><td>Byte 1</td><td>Bit 0–3 / 4–7</td><td>Header $= \\text{HLEN} \\times 4$ B ($5..15$)</td></tr>" +
      "<tr><td><code>Total Length</code> (16b)</td><td>Byte 3–4</td><td>Bit 16–31</td><td>Tổng gói $= \\text{Header} + \\text{Payload}$</td></tr>" +
      "<tr><td><code>Flags</code> (3b) + <code>Fragment Offset</code> (13b)</td><td>Byte 7–8</td><td>Bit 48–63</td><td>Offset $=$ byte đầu mảnh $/ 8$</td></tr>" +
      "<tr><td><code>TTL</code> (8b) / <code>Protocol</code> (8b)</td><td>B9 / B10</td><td>64–71 / 72–79</td><td>Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH</td></tr>" +
      "<tr><td><code>Header Checksum</code> (16b)</td><td>Byte 11–12</td><td>Bit 80–95</td><td>Tính lại tại mỗi Router khi giảm TTL</td></tr>" +
      "<tr><td><code>Source IP</code> / <code>Destination IP</code></td><td>B13–16 / B17–20</td><td>96–159</td><td>32 bit mỗi địa chỉ IPv4</td></tr>" +
      "</tbody></table>" +
      "<p>Payload tối đa mỗi mảnh: $\\lfloor (\\text{MTU} - \\text{Header}) / 8 \\rfloor \\times 8$.</p>",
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
    topic: "IPv6 & chuyển đổi IPv4/IPv6",
    order: 5,
    inheritsFrom: "Địa chỉ IPv4, Header IPv4 và Subnetting.",
    contextIntro:
      "Khi IPv4 dần cạn kiệt trước sự bùng nổ của thiết bị mạng, thế giới chuyển sang <strong>IPv6 (128-bit)</strong> với nguồn địa chỉ gần như vô tận và <strong>Header cố định đúng 40 byte</strong>. Học xong bài này, bạn sẽ nắm chắc vị trí từng bit/byte trong Header IPv6 (đặc biệt trường <code>Next Header</code> ở byte 7), quy tắc rút gọn địa chỉ <code>::</code> và 3 chiến lược chuyển đổi IPv4/IPv6.",
    corePrinciples: [
      "IPv6 dùng không gian địa chỉ <strong>128 bit</strong> ($2^{128}$ địa chỉ — 8 nhóm 16-bit viết bằng chữ số Hex ngăn cách bằng dấu <code>:</code>) và Header cơ bản cố định <strong>40 byte</strong> (không còn Header Checksum, không còn trường Options nằm cố định trong base header).",
      "Quy tắc rút gọn địa chỉ IPv6: (1) Bỏ các số 0 đứng đầu trong mỗi nhóm 4 ký tự hex, (2) Thay một dãy liên tiếp các nhóm toàn 0 bằng <code>::</code> (<strong>chỉ được dùng tối đa 1 lần</strong> trong toàn địa chỉ để tránh nhập nhằng).",
      "Khác biệt lớn so với IPv4: IPv6 <strong>không có Broadcast</strong> (thay bằng Multicast/Anycast), Router trung gian <strong>không phân mảnh</strong> (chỉ máy nguồn phân mảnh bằng Path MTU Discovery), dùng NDP (ICMPv6) thay cho ARP.",
      "3 kỹ thuật chuyển đổi IPv4 → IPv6: Dual-Stack (chạy song song cả 2 ngăn xếp), Tunneling (đóng gói gói IPv6 bên trong gói IPv4 để đi qua hạ tầng IPv4), Translation (dịch tiêu đề IPv6/IPv4).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Trường Header IPv6 (40 B cố định)</th><th>Byte</th><th>Bit</th><th>Độ dài</th></tr></thead><tbody>" +
      "<tr><td><code>Version</code> (6) / <code>Traffic Class</code> / <code>Flow Label</code></td><td>Byte 1–4</td><td>0–3 / 4–11 / 12–31</td><td>4b / 8b / 20b</td></tr>" +
      "<tr><td><code>Payload Length</code></td><td>Byte 5–6</td><td>Bit 32–47</td><td>16 bit</td></tr>" +
      "<tr><td><strong><code>Next Header</code></strong> (giao thức tầng trên/header mở rộng)</td><td><strong>Byte 7</strong></td><td><strong>Bit 48–55</strong></td><td><strong>8 bit</strong></td></tr>" +
      "<tr><td><code>Hop Limit</code> (tương đương TTL)</td><td>Byte 8</td><td>Bit 56–63</td><td>8 bit</td></tr>" +
      "<tr><td><code>Source IPv6</code> / <code>Destination IPv6</code></td><td>B9–24 / B25–40</td><td>64–191 / 192–319</td><td>128 bit mỗi trường</td></tr>" +
      "</tbody></table>" +
      "<p><strong>Dải IPv6 cần nhớ:</strong> Loopback <code>::1/128</code> | Link-local <code>fe80::/10</code> | Global Unicast <code>2000::/3</code> | Multicast <code>ff00::/8</code>.</p>",
    examTraps: [
      "Dùng <code>::</code> hai lần trong cùng một địa chỉ IPv6 là SAI cú pháp (không xác định được mỗi chỗ rút gọn bao nhiêu nhóm 0).",
      "Nhầm vị trí trường <code>Next Header</code> của IPv6 với <code>Protocol</code> của IPv4: trong IPv6 <code>Next Header</code> nằm ở <strong>byte thứ 7 (bit 48–55)</strong>, còn trong IPv4 <code>Protocol</code> nằm ở <strong>byte thứ 10 (bit 72–79)</strong>.",
    ],
    quickChecks: [
      {
        question: "Trong Header IPv6 cơ bản cố định 40 byte, trường <code>Next Header</code> (8 bit) nằm tại vị trí byte và bit nào?",
        options: [
          "Byte thứ 7 (Bit 48–55)",
          "Byte thứ 8 (Bit 56–63)",
          "Byte thứ 10 (Bit 72–79)",
          "Byte thứ 5–6 (Bit 32–47)",
        ],
        answerIndex: 0,
        explanation: "Byte 1–4 là Version/TC/Flow Label, Byte 5–6 là Payload Length, <strong>Byte 7 (bit 48–55) là Next Header</strong> và Byte 8 là Hop Limit.",
      },
      {
        question: "Chuỗi rút gọn IPv6 nào sau đây VI PHẠM quy tắc cú pháp?",
        options: [
          "<code>2001:db8::1</code>",
          "<code>fe80::1a2b:3c4d</code>",
          "<code>2001::db8::1</code>",
          "<code>::1</code>",
        ],
        answerIndex: 2,
        explanation: "Ký hiệu <code>::</code> chỉ được xuất hiện tối đa <strong>1 lần</strong> trong toàn địa chỉ IPv6; <code>2001::db8::1</code> dùng 2 lần nên sai cú pháp.",
      },
    ],
  },
  {
    topic: "Định tuyến & chuyển tiếp",
    diagramKey: "igp_egp_routing",
    order: 6,
    inheritsFrom: "CIDR/Subnetting và thuật toán đồ thị.",
    contextIntro:
      "Mạng Internet gồm hàng trăm nghìn mạng con thay đổi liên tục nên con người không thể cấu hình đường đi thủ công cho mọi Router. Các giao thức định tuyến động (<strong>RIP, OSPF</strong>) tự động trao đổi thông tin để tìm đường tốt nhất dựa trên thuật toán <strong>Bellman-Ford</strong> và <strong>Dijkstra</strong>, còn Router dùng nguyên tắc <strong>LPM</strong> để chuyển tiếp gói tin.",
    corePrinciples: [
      "Khi nhiều mục trong bảng định tuyến cùng khớp với địa chỉ IP đích, Router luôn chọn mục có <strong>tiền tố dài nhất (LPM — Longest Prefix Match)</strong>. Phân biệt Định tuyến tĩnh (cấu hình thủ công, ổn định cho mạng nhỏ) với Định tuyến động (tự động thích ứng khi thay đổi topo).",
      "Distance Vector (<strong>RIP</strong>) dùng thuật toán <strong>Bellman-Ford</strong>: mỗi Router định kỳ trao đổi toàn bộ vector khoảng cách với các láng giềng trực tiếp, metric = số bước nhảy (hop count, tối đa 15 hop, 16 là không thể tới đích), hội tụ chậm và có thể gặp vấn đề đếm đến vô cùng (count-to-infinity).",
      "Link State (<strong>OSPF</strong>) dùng thuật toán <strong>Dijkstra (SPF)</strong>: mỗi Router phát ngập thông tin trạng thái liên kết (LSA) để xây bản đồ toàn vùng, metric = chi phí (cost tỷ lệ nghịch băng thông), hội tụ nhanh và không bị lặp vô hạn kiểu RIP.",
      "Thông số gói tin khi đi qua các Router: địa chỉ IP nguồn/đích giữ nguyên đầu–cuối (không NAT), <code>TTL</code> giảm 1 sau mỗi chặng (tính lại Header Checksum IPv4), còn địa chỉ MAC nguồn/đích được đóng lại mới trên từng liên kết chặng kề.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Giao thức</th><th>Thuật toán</th><th>Metric / Tiêu chí</th><th>Đóng gói</th></tr></thead><tbody>" +
      "<tr><td><strong>RIP</strong></td><td>Distance Vector (Bellman-Ford)</td><td>Hop count (tối đa 15, 16 = $\\infty$)</td><td>UDP cổng 520</td></tr>" +
      "<tr><td><strong>OSPF</strong></td><td>Link State (Dijkstra SPF)</td><td>Cost ($\\propto 1 / \\text{Bandwidth}$)</td><td>IP Protocol 89</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Khi Router OSPF nhận LSA có Sequence Number <strong>bằng</strong> bản đang lưu trong LSDB → Router bỏ qua (không flood lại) vì đã có bản mới nhất đó rồi.",
      "Quên nguyên tắc LPM: nếu IP đích khớp cả <code>/17</code> và <code>/19</code> thì luôn chọn <code>/19</code>.",
    ],
    quickChecks: [
      {
        question: "Theo bảng Mục 2, cặp giao thức định tuyến — thuật toán — metric nào sau đây ĐÚNG?",
        options: [
          "RIP — Link State — Băng thông",
          "OSPF — Link State (Dijkstra) — Cost theo băng thông",
          "OSPF — Distance Vector (Bellman-Ford) — Hop count tối đa 15",
          "RIP — Link State — Chạy trực tiếp trên IP Protocol 89",
        ],
        answerIndex: 1,
        explanation: "OSPF dùng Link State (Dijkstra) với metric Cost theo băng thông; RIP dùng Distance Vector (Bellman-Ford, max 15 hop, UDP 520).",
      },
      {
        question: "Áp dụng nguyên tắc LPM: Nếu IP đích khớp đồng thời với 3 tuyến <code>/16</code>, <code>/20</code> và <code>/24</code> trong bảng định tuyến, Router chọn tuyến nào?",
        options: ["Tuyến <code>/16</code>", "Tuyến <code>/20</code>", "Tuyến <code>/24</code>", "Chọn ngẫu nhiên để cân bằng tải"],
        answerIndex: 2,
        explanation: "Longest Prefix Match (LPM) luôn chọn mục định tuyến có độ dài tiền tố <code>/n</code> lớn nhất (cụ thể nhất), tức <code>/24</code>.",
      },
    ],
  },
  {
    topic: "Bảo mật tầng mạng (IPsec)",
    diagramKey: "crypto_signature_ipsec",
    order: 7,
    inheritsFrom: "Header IPv4/IPv6 (Protocol / Next Header) và nguyên lý mạng riêng ảo VPN.",
    contextIntro:
      "Giao thức IP nguyên thủy không có cơ chế xác thực hay mã hóa dữ liệu nên gói tin rất dễ bị nghe lén hoặc giả mạo khi đi qua Internet. Theo <strong>Mục 5.7 Giáo trình Học viện</strong>, bộ giao thức <strong>IPsec (IP Security)</strong> bổ sung bảo mật trực tiếp ngay tại Tầng Mạng, làm nền tảng tiêu chuẩn để xây dựng mạng riêng ảo <strong>VPN</strong>.",
    corePrinciples: [
      "IPsec là tập hợp các giao thức do IETF thiết kế hoạt động ở <strong>Tầng Mạng</strong> (hỗ trợ cả IPv4 và IPv6), cung cấp dịch vụ xác thực nguồn, bảo vệ toàn vẹn, chống phát lại (anti-replay) và mã hóa bí mật cho gói tin IP.",
      "Hai giao thức bảo mật cốt lõi: <strong>AH (Authentication Header — Protocol 51)</strong> chỉ xác thực nguồn và bảo vệ toàn vẹn dữ liệu (<strong>KHÔNG mã hóa</strong>); <strong>ESP (Encapsulating Security Payload — Protocol 50)</strong> cung cấp <strong>cả mã hóa bảo mật lẫn xác thực/toàn vẹn</strong>.",
      "Hai chế độ hoạt động: <strong>Transport Mode</strong> (chế độ truyền tải — chỉ bảo vệ phần payload của tầng Giao vận, giữ nguyên IP Header gốc, dùng giữa hai máy chủ đầu cuối) và <strong>Tunnel Mode</strong> (chế độ đường hầm — bảo vệ và đóng gói toàn bộ gói IP gốc vào bên trong một gói IP mới, dùng giữa hai gateway để triển khai <strong>VPN Site-to-Site</strong>).",
      "Cơ chế quản lý &amp; chống phát lại: <strong>Hiệp hội bảo mật SA (Security Association)</strong> là kênh bảo mật <strong>một chiều</strong> xác định bởi 3 tham số <code>(SPI, IP đích, giao thức AH/ESP)</code>, lưu trong SAD; <strong>Chính sách bảo mật SP</strong> quy định gói nào áp dụng IPsec, lưu trong SPD. Để chống tấn công phát lại (replay), IPsec dùng <strong>số thứ tự (Sequence Number) kết hợp cửa sổ trượt</strong> tại bên nhận.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thành phần IPsec</th><th>Đặc điểm cốt lõi cần nhớ</th></tr></thead><tbody>" +
      "<tr><td><code>AH</code> (Protocol <code>51</code>)</td><td>Xác thực + Toàn vẹn + Chống phát lại (<strong>không</strong> mã hóa)</td></tr>" +
      "<tr><td><code>ESP</code> (Protocol <code>50</code>)</td><td>Mã hóa + Xác thực + Toàn vẹn + Chống phát lại</td></tr>" +
      "<tr><td><code>Transport Mode</code></td><td>Chỉ bảo vệ payload tầng trên (Host ↔ Host)</td></tr>" +
      "<tr><td><code>Tunnel Mode</code></td><td>Đóng gói toàn bộ gói IP gốc (VPN Gateway ↔ Gateway)</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm IPsec AH có mã hóa dữ liệu bí mật — chỉ có <strong>ESP</strong> mới mã hóa dữ liệu; AH chỉ xác thực và bảo vệ toàn vẹn.",
      "Nhầm Transport Mode dùng cho VPN site-to-site ẩn địa chỉ IP nội bộ — phải dùng <strong>ESP ở chế độ Tunnel Mode</strong>.",
    ],
    quickChecks: [
      {
        question: "Trong bộ giao thức IPsec tại Tầng Mạng, giao thức và chế độ nào được sử dụng chuẩn để xây dựng mạng riêng ảo VPN Site-to-Site giữa hai Router biên?",
        options: [
          "AH ở chế độ Transport Mode",
          "ESP ở chế độ Tunnel Mode",
          "AH ở chế độ Broadcast Mode",
          "ESP chỉ hoạt động ở Tầng Ứng dụng",
        ],
        answerIndex: 1,
        explanation: "VPN Site-to-Site cần mã hóa toàn bộ gói IP nội bộ gốc (cả header lẫn payload), do đó dùng <strong>ESP ở chế độ Tunnel Mode</strong>.",
      },
      {
        question: "Một Hiệp hội bảo mật SA (Security Association) trong IPsec là kênh bảo mật như thế nào và được định danh bởi bộ 3 thông số nào?",
        options: [
          "Kênh 2 chiều định danh bởi (MAC nguồn, MAC đích, Port)",
          "Kênh 1 chiều định danh bởi (SPI, địa chỉ IP đích, giao thức AH/ESP)",
          "Kênh quảng bá định danh bởi (Subnet Mask, Gateway, TTL)",
          "Phiên tạm thời định danh bởi (Cookie, URL, DNS)",
        ],
        answerIndex: 1,
        explanation: "Mục 5.7 MMT.pdf: SA là kết nối bảo mật <strong>một chiều</strong> xác định duy nhất bởi chỉ số SPI, IP đích và định danh giao thức AH hoặc ESP.",
      },
    ],
  },
];
