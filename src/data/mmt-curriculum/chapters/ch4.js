/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 4 (7 chuyên đề).
 * Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn).
 */

export const CH4_TOPICS = [
  {
    topic: "Tổng quan tầng giao vận, cổng và socket",
    order: 1,
    inheritsFrom: "Chặng 1 & 3: Địa chỉ IP (host-to-host) và đóng gói Segment/Datagram.",
    corePrinciples: [
      "Tầng Mạng cung cấp truyền thông logic giữa các máy chủ (host-to-host), còn Tầng Giao vận cung cấp truyền thông logic giữa các <strong>tiến trình ứng dụng (process-to-process)</strong> chạy trên các máy chủ khác nhau.",
      "Số cổng (Port Number) dài 16 bit ($0..65535$), chia làm 3 dải: Well-known Ports ($0..1023$ cho dịch vụ chuẩn), Registered Ports ($1024..49151$), Dynamic/Ephemeral Ports ($49152..65535$ cho client tạm thời).",
      "Ghép kênh (Multiplexing) thu gom dữ liệu từ nhiều socket gắn tiêu đề giao vận gửi xuống tầng Mạng; Tách kênh (Demultiplexing) dựa vào thông tin cổng/IP trong tiêu đề để giao đúng socket nhận.",
      "Phân biệt định danh socket tách kênh: Socket <strong>UDP</strong> chưa kết nối tách kênh chỉ dựa vào bộ 2 <code>(IP đích, Port đích)</code>; Socket <strong>TCP</strong> tách kênh dựa vào bộ 4 <code>(IP nguồn, Port nguồn, IP đích, Port đích)</code>.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Loại Socket</th><th>Khóa tách kênh (Demultiplexing)</th><th>Ý nghĩa thực tế</th></tr></thead><tbody>" +
      "<tr><td>UDP</td><td>Bộ 2: <code>(IP đích, Port đích)</code></td><td>2 client khác IP gửi tới cùng cổng UDP server → vào chung 1 socket</td></tr>" +
      "<tr><td>TCP</td><td>Bộ 4: <code>(IP nguồn, Port nguồn, IP đích, Port đích)</code></td><td>Mỗi kết nối TCP từ client tạo 1 socket riêng trên server</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm TCP và UDP tách kênh giống nhau — chỉ có TCP mới phân biệt bằng đầy đủ bộ 4 (4-tuple).",
    ],
  },
  {
    topic: "UDP: cấu trúc, checksum và ứng dụng",
    order: 2,
    inheritsFrom: "Số cổng 16-bit và Internet Checksum bù 1 (Chặng 2).",
    corePrinciples: [
      "UDP (User Datagram Protocol) là giao thức không kết nối (không bắt tay), không đảm bảo tin cậy, không kiểm soát luồng/nghẽn → độ trễ thấp, tiêu đề cực gọn cố định <strong>8 byte</strong>.",
      "4 trường của Header UDP (mỗi trường 2 byte = 16 bit): Source Port (byte 1–2), Destination Port (byte 3–4), Length (byte 5–6, bằng 8 + độ dài Payload), Checksum (byte 7–8). Phần dữ liệu UDP bắt đầu từ <strong>byte thứ 9</strong>.",
      "UDP Checksum tính trên 3 phần: Giả tiêu đề (Pseudo-header lấy IP nguồn/đích, Protocol=17, UDP Length từ tầng Mạng để chống giao nhầm máy), UDP Header và UDP Payload (bổ sung byte 0 nếu lẻ byte). Trên IPv4 checksum là tùy chọn, trên IPv6 là bắt buộc.",
      "Ứng dụng phù hợp UDP: DNS, DHCP, SNMP, VoIP, Video Streaming, Game thời gian thực (ưu tiên tốc độ, chịu được mất vài gói nhỏ); ứng dụng cần tin cậy tuyệt đối (HTTP, FTP, SMTP, SSH, ngân hàng) dùng TCP.",
    ],
    quickFormulas:
      "<p><strong>Đọc nhanh Header UDP 8 byte (16 ký tự Hex):</strong></p>" +
      "<p><code>[4 hex: Src Port] [4 hex: Dst Port] [4 hex: Total Length] [4 hex: Checksum]</code></p>" +
      "<p>$\\text{UDP Payload} = \\text{UDP Length} - 8\\text{ byte}$.</p>",
    examTraps: [
      "Quên trừ 8 byte tiêu đề UDP khi tính kích thước phần dữ liệu (Payload) từ trường Length.",
    ],
  },
  {
    topic: "TCP: segment, số thứ tự và cờ điều khiển",
    order: 3,
    inheritsFrom: "UDP Header và truyền theo luồng byte.",
    corePrinciples: [
      "TCP là giao thức hướng kết nối, song công toàn phần (full-duplex), truyền dữ liệu theo <strong>luồng byte có đánh số thứ tự</strong>.",
      "<code>Sequence Number (Seq)</code> là chỉ số của <strong>byte dữ liệu đầu tiên</strong> trong segment. <code>Acknowledgment Number (Ack)</code> là chỉ số của <strong>byte tiếp theo đang mong đợi</strong> (ACK tích lũy: Ack = $X$ nghĩa là đã nhận đủ mọi byte tới $X - 1$).",
      "Trường <code>Data Offset</code> (4 bit) đo chiều dài TCP Header theo đơn vị <strong>từ 4-byte</strong> (tối thiểu $5 \\times 4 = 20\\text{ B}$, tối đa $15 \\times 4 = 60\\text{ B}$). Cổng nguồn nằm ở 16 bit đầu, cổng đích nằm ở 16 bit tiếp theo của 32 bit đầu tiên.",
      "6 cờ điều khiển chính: <code>SYN</code> (đồng bộ thiết lập), <code>ACK</code> (trường Ack hợp lệ), <code>FIN</code> (kết thúc gửi), <code>RST</code> (hủy kết nối tức thì), <code>PSH</code> (đẩy dữ liệu ngay lên ứng dụng không chờ đầy đệm), <code>URG</code> (chứa dữ liệu khẩn chỉ bởi Urgent Pointer).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thông số TCP</th><th>Công thức chuẩn</th></tr></thead><tbody>" +
      "<tr><td>Chiều dài TCP Header</td><td>$\\text{Data Offset} \\times 4\\text{ byte}$ (ví dụ <code>1000</code>$_2 = 8 \\Rightarrow 32\\text{ B}$)</td></tr>" +
      "<tr><td>Tính Ack kế tiếp</td><td>$\\text{Ack}_{\\text{sau}} = \\text{Seq} + \\text{Độ dài Payload (byte)}$ (riêng SYN/FIN tiêu tốn $1$ số thứ tự ảo)</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm TCP đánh số thứ tự theo từng gói tin (segment) — TCP đánh số theo từng <strong>byte</strong> trong luồng dữ liệu.",
      "Đổi nhầm nhị phân 16 bit cổng đích (ví dụ <code>0000 0000 0001 1001</code> $= 16 + 8 + 1 = 25$ → SMTP).",
    ],
  },
  {
    topic: "TCP: thiết lập và đóng kết nối",
    order: 4,
    inheritsFrom: "Cờ SYN, ACK, FIN và số thứ tự Seq/Ack.",
    corePrinciples: [
      "Thiết lập kết nối bằng <strong>Bắt tay 3 bước (3-way Handshake)</strong>: (1) Client gửi <code>SYN</code> ($Seq = x$), (2) Server trả <code>SYN+ACK</code> ($Seq = y, Ack = x+1$), (3) Client gửi <code>ACK</code> ($Seq = x+1, Ack = y+1$, có thể mang kèm dữ liệu). SYN tiêu tốn 1 số thứ tự.",
      "Đóng kết nối chuẩn (4 bước nửa-đóng): mỗi chiều tự đóng độc lập bằng cặp <code>FIN</code> → <code>ACK</code>. Cờ <code>FIN</code> cũng tiêu tốn 1 số thứ tự.",
      "Sau khi gửi gói <code>ACK</code> cuối cùng đáp lại <code>FIN</code> của đối phương, bên chủ động đóng đi vào trạng thái <strong><code>TIME_WAIT</code> trong thời gian $2\\text{MSL}$</strong> (Maximum Segment Lifetime) để: (1) kịp gửi lại ACK cuối nếu ACK bị mất và đối phương gửi lại FIN, (2) đảm bảo mọi segment trễ của kết nối cũ biến mất khỏi mạng trước khi tái sử dụng cùng bộ 4 socket.",
    ],
    quickFormulas:
      "<p><strong>Chuỗi cờ bắt tay 3 bước:</strong> <code>SYN</code> → <code>SYN, ACK</code> → <code>ACK</code>.</p>" +
      "<p><strong>Trạng thái <code>TIME_WAIT</code>:</strong> Thời lượng $= 2 \\times \\text{MSL}$ tại bên <strong>chủ động đóng</strong> kết nối.</p>",
    examTraps: [
      "Quên tăng <code>Ack</code> thêm 1 cho gói <code>SYN</code> và <code>FIN</code> dù phần payload bằng 0 byte.",
    ],
  },
  {
    topic: "TCP: truyền tin cậy và ước lượng RTT",
    order: 5,
    inheritsFrom: "Cơ chế ARQ (Chặng 2) và RTT (Chặng 1).",
    corePrinciples: [
      "TCP kết hợp các ý tưởng của GBN và SR: dùng <strong>ACK tích lũy</strong> nhưng bên nhận thường đệm lại các segment đến sớm sai thứ tự; khi segment bị hỏng checksum thì bên nhận âm thầm hủy bỏ và gửi lại ACK lặp cho byte kế tiếp đang thiếu.",
      "Truyền lại kích hoạt bởi 2 sự kiện: (1) Hết thời gian chờ <strong>Timeout (RTO)</strong>, hoặc (2) Nhận <strong>3 ACK trùng lặp (Triple Duplicate ACKs)</strong> → kích hoạt <strong>Fast Retransmit</strong> gửi lại ngay segment bị mất mà không chờ hết RTO.",
      "Ước lượng RTT theo trung bình động hàm mũ (EWMA — RFC 6298) với $\\alpha = 0{,}125, \\beta = 0{,}25$: luôn tính <code>DevRTT</code> bằng giá trị <code>EstimatedRTT</code> <strong>cũ</strong> rồi mới cập nhật <code>EstimatedRTT</code> mới.",
      "Delayed ACK cho phép bên nhận trì hoãn ngắn (chuẩn RFC không quá 500 ms, thực tế hay dùng 40–200 ms hoặc sau mỗi 2 segment) để gộp ACK hoặc piggyback dữ liệu chiều về nhằm giảm số gói ACK rỗng.",
    ],
    quickFormulas:
      "<p><strong>Công thức RFC 6298 (theo đúng thứ tự tính):</strong></p>" +
      "<ol><li>$\\text{DevRTT}_{\\text{mới}} = (1 - \\beta)\\cdot\\text{DevRTT}_{\\text{cũ}} + \\beta\\cdot|\\text{SampleRTT} - \\text{EstimatedRTT}_{\\text{cũ}}|$</li>" +
      "<li>$\\text{EstimatedRTT}_{\\text{mới}} = (1 - \\alpha)\\cdot\\text{EstimatedRTT}_{\\text{cũ}} + \\alpha\\cdot\\text{SampleRTT}$</li>" +
      "<li>$\\text{RTO} = \\text{EstimatedRTT}_{\\text{mới}} + 4 \\cdot \\text{DevRTT}_{\\text{mới}}$</li></ol>",
    examTraps: [
      "Dùng nhầm <code>EstimatedRTT</code> MỚI thay vì <code>EstimatedRTT</code> CŨ khi tính <code>DevRTT</code> — đây là lỗi tính lệch RTO phổ biến nhất!",
    ],
  },
  {
    topic: "TCP: kiểm soát luồng",
    order: 6,
    inheritsFrom: "Điều khiển luồng và bộ đệm nhận (Chặng 2).",
    corePrinciples: [
      "Kiểm soát luồng (Flow Control) bảo vệ <strong>bộ đệm bên nhận</strong> khỏi bị tràn (khác với Kiểm soát tắc nghẽn bảo vệ mạng trung gian).",
      "Bên nhận quảng bá dung lượng bộ đệm còn trống trong trường <code>rwnd</code> (Receive Window / Advertised Window) ở mọi TCP header gửi về: $\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteRead})$.",
      "Bên gửi phải duy trì lượng dữ liệu đang bay chưa được ACK thỏa mãn: $\\text{LastByteSent} - \\text{LastByteAcked} \\le \\text{rwnd}$.",
      "Khi bên nhận báo <code>rwnd = 0</code>, bên gửi dừng gửi dữ liệu nhưng vẫn định kỳ gửi gói thăm dò 1 byte (Persist Timer / Zero Window Probe) để tránh bế tắc (deadlock) nếu gói cập nhật mở lại cửa sổ bị mất. Thuật toán Nagle và giải pháp Clark khắc phục hội chứng cửa sổ ngớ ngẩn (Silly Window Syndrome).",
    ],
    quickFormulas:
      "<p><strong>Quy tắc cửa sổ nhận:</strong> $\\text{Số byte gửi thêm tối đa} = \\text{rwnd} - \\text{Số byte đang bay chưa ACK}$.</p>" +
      "<p><strong>Window Scale:</strong> $\\text{rwnd thực tế} = \\text{Window thô} \\times 2^{\\text{Shift Count}}$.</p>",
    examTraps: [
      "Nhầm lẫn mục đích của Kiểm soát luồng (bảo vệ máy nhận qua <code>rwnd</code>) với Kiểm soát tắc nghẽn (bảo vệ mạng lõi qua <code>cwnd</code>).",
    ],
  },
  {
    topic: "TCP: kiểm soát tắc nghẽn",
    order: 7,
    inheritsFrom: "Kiểm soát luồng rwnd và Fast Retransmit.",
    corePrinciples: [
      "Bên gửi duy trì cửa sổ tắc nghẽn <code>cwnd</code> và ngưỡng <code>ssthresh</code>; cửa sổ gửi thực tế bị chặn bởi $\\min(rwnd, cwnd)$.",
      "3 giai đoạn của TCP Reno cổ điển: (1) <strong>Slow Start</strong> (khi $cwnd < ssthresh$): mỗi ACK mới tăng $cwnd$ thêm $1\\text{ MSS}$ → tăng <strong>gấp đôi</strong> sau mỗi RTT; (2) <strong>Congestion Avoidance (AIMD)</strong> (khi $cwnd \\ge ssthresh$): tăng tuyến tính $+1\\text{ MSS}$ sau mỗi RTT; (3) <strong>Fast Recovery</strong> sau khi nhận 3 Duplicate ACKs.",
      "Phản ứng khi mất gói trong TCP Reno: Nếu xảy ra <strong>Timeout</strong> (nghẽn nặng) → đặt $ssthresh = cwnd / 2$ và hạ $cwnd = 1\\text{ MSS}$ (quay lại Slow Start). Nếu nhận <strong>3 ACK trùng lặp</strong> (nghẽn nhẹ hơn) → đặt $ssthresh = cwnd / 2$, ngay khi vào Fast Recovery đặt $cwnd = ssthresh + 3\\text{ MSS}$, mỗi DupACK tiếp theo cộng thêm $1\\text{ MSS}$, và khi nhận <strong>New ACK</strong> (thoát Fast Recovery) hạ về $cwnd = ssthresh$ (vào Congestion Avoidance).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Sự kiện mất gói (TCP Reno)</th><th><code>ssthresh</code> mới</th><th><code>cwnd</code> ngay lập tức</th><th><code>cwnd</code> sau New ACK</th></tr></thead><tbody>" +
      "<tr><td><strong>Timeout</strong></td><td>$cwnd / 2$</td><td>$1\\text{ MSS}$ (vào Slow Start)</td><td>Tăng theo Slow Start</td></tr>" +
      "<tr><td><strong>3 Duplicate ACKs</strong></td><td>$cwnd / 2$</td><td>$ssthresh + 3\\text{ MSS}$ (Fast Recovery)</td><td>$ssthresh$ (Congestion Avoidance)</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Đọc kỹ đề hỏi giá trị <code>cwnd</code> <strong>ngay khi vào Fast Recovery (trước New ACK)</strong> ($ssthresh + 3\\text{ MSS}$) hay <strong>sau khi nhận New ACK (thoát Fast Recovery)</strong> ($ssthresh$).",
      "Nhầm TCP Tahoe (luôn đưa $cwnd$ về $1\\text{ MSS}$ kể cả khi có 3 DupACK) với TCP Reno (dùng Fast Recovery giữ $cwnd$ ở mức $ssthresh$).",
    ],
  },
];
