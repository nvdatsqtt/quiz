/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 4 (7 chuyên đề).
 * Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn).
 */

export const CH4_TOPICS = [
  {
    topic: "Tổng quan tầng giao vận, cổng và socket",
    diagramKey: "demux_udp_vs_tcp",
    images: [{"url":"/images/questions/mmt/transport_vs_network_domain.webp","caption":"Phân biệt phạm vi giao tiếp của Tầng Giao vận (tiến trình–tiến trình) và Tầng Mạng (máy–máy)","placement":"question"}],
    order: 1,
    inheritsFrom: "Chặng 1 & 3: Địa chỉ IP (host-to-host) và đóng gói Segment/Datagram.",
    contextIntro:
      "Địa chỉ IP mới chỉ đưa gói tin đến đúng chiếc máy tính, nhưng trên máy tính đó có cả trình duyệt, Zalo, game và Zoom cùng chạy song song. <strong>Tầng Giao vận</strong> dùng <strong>số cổng (Port) và Socket</strong> để giao dữ liệu chính xác tới từng tiến trình ứng dụng (<em>process-to-process</em>). Học xong bài này, bạn sẽ phân biệt rõ cơ chế tách kênh bộ 2 của UDP và bộ 4 của TCP.",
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
      "Nhầm dải Well-known Ports (<code>0–1023</code>, dành cho dịch vụ hệ thống chuẩn) với dải Ephemeral/Dynamic Ports (<code>49152–65535</code>, do hệ điều hành cấp tạm cho client).",
    ],
    quickChecks: [
      {
        question: "Theo bảng Mục 2, Socket TCP tách kênh (Demultiplexing) dựa trên thông tin nào?",
        options: [
          "Chỉ dựa vào số cổng đích (Destination Port)",
          "Bộ 2: (IP đích, Port đích)",
          "Bộ 4: (IP nguồn, Port nguồn, IP đích, Port đích)",
          "Địa chỉ MAC nguồn và MAC đích",
        ],
        answerIndex: 2,
        explanation: "TCP định danh mỗi kết nối bằng đầy đủ bộ 4 (4-tuple), còn UDP chưa kết nối chỉ dùng bộ 2 (IP đích, Port đích).",
      },
      {
        question: "Số cổng (Port Number) ở Tầng Giao vận dài bao nhiêu bit và dải Well-known Ports nằm trong khoảng nào?",
        options: [
          "$8$ bit; $0$–$255$",
          "$16$ bit; $0$–$1023$",
          "$32$ bit; $1024$–$49151$",
          "$16$ bit; $49152$–$65535$",
        ],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ: Port dài $16$ bit ($0..65535$), trong đó Well-known Ports là $0..1023$.",
      },
    ],
  },
  {
    topic: "UDP: cấu trúc, checksum và ứng dụng",
    images: [{"url":"/images/questions/mmt/udp_header_format.webp","caption":"Cấu trúc Header UDP 8 Byte (Source Port, Dest Port, Length, Checksum)","placement":"question"},{"url":"/images/questions/mmt/udp_datagram_structure.webp","caption":"Cấu trúc đầy đủ của gói UDP Datagram","placement":"question"}],
    order: 2,
    inheritsFrom: "Số cổng 16-bit và Internet Checksum bù 1 (Chặng 2).",
    contextIntro:
      "Với cuộc gọi thoại VoIP, livestream hay truy vấn DNS ngắn ngủi, việc chờ bắt tay và truyền lại gói cũ chỉ làm tăng độ trễ vô ích. <strong>UDP</strong> chọn cách tối giản tối đa: không kết nối, Header cố định chỉ <strong>8 byte</strong> và giao gói ngay lập tức. Nắm vững bài học giúp bạn đọc nhanh Header UDP dạng Hex, tính đúng kích thước Payload và chọn đúng khi nào nên dùng UDP thay vì TCP.",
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
      "Nhầm Checksum của UDP trên IPv6 là tùy chọn như IPv4 — trên <strong>IPv6</strong>, UDP Checksum là <strong>bắt buộc</strong> (vì IPv6 không còn Header Checksum ở tầng Mạng).",
    ],
    quickChecks: [
      {
        question: "Tính nhanh theo Mục 2: Một gói UDP có trường <code>Length = 28</code> byte. Phần dữ liệu tải (UDP Payload) dài bao nhiêu byte và bắt đầu ở byte thứ mấy?",
        options: [
          "$28$ byte, bắt đầu ở byte thứ $1$",
          "$20$ byte, bắt đầu ở byte thứ $9$",
          "$20$ byte, bắt đầu ở byte thứ $8$",
          "$8$ byte, bắt đầu ở byte thứ $21$",
        ],
        answerIndex: 1,
        explanation: "Header UDP cố định $8$ byte (byte 1–8) ⇒ $\\text{Payload} = 28 - 8 = 20$ byte và bắt đầu từ byte thứ $9$.",
      },
      {
        question: "Nhóm ứng dụng nào sau đây phù hợp với UDP hơn TCP?",
        options: [
          "Truyền tệp FTP và giao dịch ngân hàng trực tuyến",
          "Quản trị từ xa SSH và gửi thư SMTP",
          "DNS, DHCP và gọi thoại VoIP thời gian thực",
          "Tải trang Web HTTPS cần đủ 100% byte",
        ],
        answerIndex: 2,
        explanation: "Mục 1: UDP không bắt tay, trễ thấp nên phù hợp DNS, DHCP, VoIP, Video Streaming.",
      },
    ],
  },
  {
    topic: "TCP: segment, số thứ tự và cờ điều khiển",
    diagramKey: "tcp_header_handshake",
    order: 3,
    inheritsFrom: "UDP Header và truyền theo luồng byte.",
    contextIntro:
      "Khác với gọi thoại, khi tải một tệp phần mềm hay giao dịch ngân hàng thì thiếu hoặc đảo dù chỉ 1 byte cũng gây hỏng toàn bộ dữ liệu. <strong>TCP</strong> xây dựng một luồng byte tin cậy trên nền IP bằng cách đánh số thứ tự từng byte và gắn các cờ điều khiển (<code>SYN, ACK, FIN, RST, PSH, URG</code>). Bài học giúp bạn tính nhanh <code>Seq/Ack</code> và giải mã chiều dài TCP Header từ trường <code>Data Offset</code>.",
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
    quickChecks: [
      {
        question: "Tính nhanh theo bảng Mục 2: Trường <code>Data Offset</code> của TCP Header mang giá trị nhị phân <code>0111</code> ($= 7$). Chiều dài TCP Header bằng bao nhiêu byte?",
        options: ["$7$ byte", "$14$ byte", "$20$ byte", "$28$ byte"],
        answerIndex: 3,
        explanation: "Chiều dài TCP Header $= \\text{Data Offset} \\times 4 = 7 \\times 4 = 28$ byte.",
      },
      {
        question: "Bên gửi truyền segment TCP có <code>Seq = 1000</code> mang $500$ byte dữ liệu. Nếu nhận trọn vẹn, bên nhận trả <code>Ack</code> bằng bao nhiêu?",
        options: ["$1001$", "$1499$", "$1500$", "$500$"],
        answerIndex: 2,
        explanation: "TCP đánh số theo từng byte: $\\text{Ack} = \\text{Seq} + \\text{Payload} = 1000 + 500 = 1500$ (byte kế tiếp đang mong đợi).",
      },
    ],
  },
  {
    topic: "TCP: thiết lập và đóng kết nối",
    diagramKey: "tcp_header_handshake",
    images: [{"url":"/images/questions/mmt/wireshark_tcp_handshake_trace.webp","caption":"Dấu vết Wireshark quá trình bắt tay 3 bước TCP thực tế","placement":"question"}],
    order: 4,
    inheritsFrom: "Cờ SYN, ACK, FIN và số thứ tự Seq/Ack.",
    contextIntro:
      "Trước khi trao đổi dữ liệu tin cậy, hai đầu TCP cần thống nhất số thứ tự khởi đầu và trạng thái sẵn sàng — đó là lý do tồn tại <strong>bắt tay 3 bước (3-way Handshake)</strong>. Tương tự, khi kết thúc cũng cần đóng độc lập từng chiều (4 bước) và chờ <code>TIME_WAIT</code> để không bị gói trễ của phiên cũ làm nhiễu phiên mới. Học xong, bạn sẽ theo dõi chuẩn xác từng số <code>Seq/Ack</code> qua suốt vòng đời kết nối TCP.",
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
      "Nhầm cả hai bên đều vào trạng thái <code>TIME_WAIT</code> khi đóng kết nối — chỉ có bên <strong>chủ động đóng</strong> (bên gửi <code>FIN</code> trước và gửi <code>ACK</code> cuối) mới chờ $2\\text{MSL}$.",
    ],
    quickChecks: [
      {
        question: "Trong bắt tay 3 bước TCP, Client gửi gói <code>SYN</code> có <code>Seq = 100</code> (0 byte payload). Gói <code>SYN+ACK</code> của Server sẽ mang giá trị <code>Ack</code> bằng bao nhiêu?",
        options: ["$100$", "$101$", "$0$", "$102$"],
        answerIndex: 1,
        explanation: "Bẫy Mục 3: Cờ <code>SYN</code> (và <code>FIN</code>) tiêu tốn $1$ số thứ tự ảo nên $\\text{Ack} = 100 + 1 = 101$.",
      },
      {
        question: "Bên chủ động đóng kết nối TCP đi vào trạng thái <code>TIME_WAIT</code> trong $2\\text{MSL}$ nhằm mục đích chính nào?",
        options: [
          "Tăng tốc độ truyền dữ liệu cho kết nối mới",
          "Kịp gửi lại ACK cuối nếu bị mất và để các segment trễ của kết nối cũ biến mất khỏi mạng",
          "Đợi Router cập nhật lại bảng định tuyến OSPF",
          "Giải phóng địa chỉ IP về lại máy chủ DHCP",
        ],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ 2 lý do cốt lõi của trạng thái <code>TIME_WAIT</code> ($2\\text{MSL}$) tại bên chủ động đóng.",
      },
    ],
  },
  {
    topic: "TCP: truyền tin cậy và ước lượng RTT",
    images: [{"url":"/images/questions/mmt/tcp_rto_vs_fast_retransmit.webp","caption":"So sánh truyền lại do hết giờ (RTO Timeout) và Truyền lại nhanh (Fast Retransmit khi nhận 3 Dup ACKs)","placement":"question"}],
    order: 5,
    inheritsFrom: "Cơ chế ARQ (Chặng 2) và RTT (Chặng 1).",
    contextIntro:
      "Độ trễ trên Internet thay đổi từng giây: nếu đặt thời gian chờ truyền lại (<code>RTO</code>) quá ngắn sẽ gây gửi lại thừa, còn quá dài sẽ khiến mạng chậm chạp khi mất gói. Chuyên đề này trình bày cách TCP tự đo <strong>RTT</strong> theo trung bình động (RFC 6298) để chọn <code>RTO</code> thích nghi và dùng <strong>Fast Retransmit</strong> (3 DupACKs) để cứu gói mất sớm mà không cần chờ hết giờ.",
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
      "Nhầm Fast Retransmit chạy khi có đúng 1 hoặc 2 ACK trùng lặp — theo chuẩn TCP, bên gửi cần nhận đủ <strong>3 Duplicate ACKs</strong> (tức tổng cộng 4 gói ACK cùng một giá trị Ack) mới truyền lại nhanh.",
    ],
    quickChecks: [
      {
        question: "Theo công thức RFC 6298 ở Mục 2–3, khi có mẫu <code>SampleRTT</code> mới, ta tính <code>DevRTT</code> mới bằng giá trị <code>EstimatedRTT</code> nào?",
        options: [
          "Dùng <code>EstimatedRTT</code> <strong>cũ</strong> trước khi cập nhật <code>EstimatedRTT</code> mới",
          "Phải tính <code>EstimatedRTT</code> mới trước rồi mới thay vào <code>DevRTT</code>",
          "Không cần dùng <code>EstimatedRTT</code>, chỉ lấy <code>SampleRTT / 4</code>",
          "Luôn đặt cố định <code>DevRTT = 0</code>",
        ],
        answerIndex: 0,
        explanation: "Bẫy Mục 3: Theo đúng thứ tự RFC 6298, bước 1 phải tính $\\text{DevRTT}_{\\text{mới}}$ bằng $\\text{EstimatedRTT}_{\\text{cũ}}$.",
      },
      {
        question: "Cơ chế Fast Retransmit trong TCP được kích hoạt ngay lập tức khi bên gửi nhận được tín hiệu nào?",
        options: [
          "Đúng 1 gói ACK mới",
          "3 gói ACK trùng lặp (Triple Duplicate ACKs)",
          "Cờ PSH từ máy nhận",
          "Gói ICMP Echo Reply",
        ],
        answerIndex: 1,
        explanation: "Mục 1: Nhận 3 ACK trùng lặp kích hoạt Fast Retransmit truyền lại ngay segment bị mất mà không cần chờ hết RTO.",
      },
    ],
  },
  {
    topic: "TCP: kiểm soát luồng",
    images: [{"url":"/images/questions/mmt/tcp_flow_rwnd.webp","caption":"Cơ chế cửa sổ nhận rwnd chống tràn bộ đệm bên thu trong TCP","placement":"question"}],
    order: 6,
    inheritsFrom: "Điều khiển luồng và bộ đệm nhận (Chặng 2).",
    contextIntro:
      "Ngay cả khi đường truyền Internet hoàn toàn thông thoáng, một máy chủ tốc độ cao vẫn có thể làm tràn bộ nhớ của chiếc điện thoại nhận dữ liệu chậm hơn. Cơ chế <strong>kiểm soát luồng qua cửa sổ <code>rwnd</code></strong> giúp bên nhận liên tục báo lại dung lượng đệm còn trống. Sau bài học, bạn sẽ tính ngay được số byte tối đa được gửi thêm và hiểu cách TCP tránh bế tắc khi <code>rwnd = 0</code>.",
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
      "Quên cơ chế Zero Window Probe (Persist Timer): khi <code>rwnd = 0</code>, bên gửi không được im lặng vô thời hạn mà vẫn thăm dò 1 byte định kỳ để không bị deadlock.",
    ],
    quickChecks: [
      {
        question: "Tính nhanh theo Mục 2: Bên nhận quảng bá <code>rwnd = 4000</code> byte và bên gửi đang có $1500$ byte đang bay chưa được ACK. Bên gửi được phép gửi thêm tối đa bao nhiêu byte?",
        options: ["$5500$ byte", "$4000$ byte", "$2500$ byte", "$1500$ byte"],
        answerIndex: 2,
        explanation: "Số byte gửi thêm tối đa $= \\text{rwnd} - \\text{đang bay} = 4000 - 1500 = 2500$ byte.",
      },
      {
        question: "Khi bên nhận báo <code>rwnd = 0</code>, bên gửi xử lý thế nào để tránh bế tắc (deadlock) nếu gói mở lại cửa sổ bị mất?",
        options: [
          "Đóng ngay kết nối TCP bằng cờ RST",
          "Định kỳ gửi gói thăm dò 1 byte (Zero Window Probe / Persist Timer)",
          "Bỏ qua <code>rwnd = 0</code> và tiếp tục gửi toàn tốc độ",
          "Chuyển sang giao thức UDP",
        ],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ: Bên gửi dùng Persist Timer gửi gói thăm dò 1 byte định kỳ để hỏi lại kích thước <code>rwnd</code> mới.",
      },
    ],
  },
  {
    topic: "TCP: kiểm soát tắc nghẽn",
    diagramKey: "tcp_congestion_reno",
    images: [{"url":"/images/questions/mmt/tcp_congestion_cwnd.webp","caption":"Diễn biến cửa sổ tắc nghẽn cwnd qua các pha Slow Start và Congestion Avoidance","placement":"question"}],
    order: 7,
    inheritsFrom: "Kiểm soát luồng rwnd và Fast Retransmit.",
    contextIntro:
      "Nếu hàng triệu máy tính đồng loạt đẩy tối đa tốc độ ra Internet khi các Router lõi đang nghẽn, mạng sẽ rơi vào sụp đổ tắc nghẽn (<em>congestion collapse</em>) vì gói tin liên tục bị rơi và gửi lại. <strong>Kiểm soát tắc nghẽn TCP</strong> (Slow Start, AIMD, Fast Recovery) tự động thăm dò năng lực mạng bằng cửa sổ <code>cwnd</code>. Nắm chắc bảng phản ứng TCP Reno giúp bạn ăn trọn điểm dạng bài tính <code>cwnd</code> và <code>ssthresh</code>.",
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
    quickChecks: [
      {
        question: "Tính nhanh theo bảng Mục 2: TCP Reno đang có <code>cwnd = 8000</code> byte ($\\text{MSS} = 1000\\text{ B}$) và xảy ra <strong>Timeout</strong>. Giá trị <code>ssthresh</code> và <code>cwnd</code> mới lần lượt là bao nhiêu?",
        options: [
          "<code>ssthresh = 4000</code>, <code>cwnd = 1000</code> (1 MSS)",
          "<code>ssthresh = 4000</code>, <code>cwnd = 4000</code>",
          "<code>ssthresh = 8000</code>, <code>cwnd = 1000</code>",
          "<code>ssthresh = 4000</code>, <code>cwnd = 7000</code>",
        ],
        answerIndex: 0,
        explanation: "Khi Timeout (nghẽn nặng): $ssthresh = cwnd / 2 = 4000$ byte và $cwnd$ hạ về $1\\text{ MSS} = 1000$ byte (quay lại Slow Start).",
      },
      {
        question: "Trong giai đoạn Congestion Avoidance (AIMD, khi $cwnd \\ge ssthresh$), tốc độ tăng của <code>cwnd</code> sau mỗi RTT (không mất gói) là bao nhiêu?",
        options: [
          "Tăng gấp đôi ($\\times 2$)",
          "Tăng tuyến tính thêm $+1\\text{ MSS}$ mỗi RTT",
          "Giữ nguyên không đổi",
          "Giảm đi một nửa mỗi RTT",
        ],
        answerIndex: 1,
        explanation: "Mục 1: Slow Start tăng gấp đôi mỗi RTT, còn Congestion Avoidance (AIMD) tăng tuyến tính $+1\\text{ MSS}$ mỗi RTT.",
      },
    ],
  },
];
