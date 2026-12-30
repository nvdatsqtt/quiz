/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 3 (7 chuyên đề).
 * Chủ đề 4: Tầng Giao vận (UDP, TCP, Kiểm soát tắc nghẽn, SCTP & SSL/TLS).
 */

export const CH4_TOPICS = [
  {
    "topic": "Tổng quan tầng giao vận, cổng và socket",
    "diagramKey": "demux_udp_vs_tcp",
    "images": [
      {
        "url": "/images/questions/mmt/transport_vs_network_domain.webp",
        "caption": "Phân biệt phạm vi giao tiếp của Tầng Giao vận (tiến trình–tiến trình) và Tầng Mạng (máy–máy)",
        "placement": "question"
      }
    ],
    "order": 1,
    "inheritsFrom": "Chương 1 & 4: Địa chỉ IP (host-to-host) và đóng gói Segment/Datagram.",
    "contextIntro": "Địa chỉ IP mới chỉ đưa gói tin đến đúng chiếc máy tính, nhưng trên máy tính đó có cả trình duyệt, Zalo, game và Zoom cùng chạy song song. <strong>Tầng Giao vận</strong> dùng <strong>số cổng (Port) và Socket</strong> để giao dữ liệu chính xác tới từng tiến trình ứng dụng (<em>process-to-process</em>). Học xong bài này, bạn sẽ phân biệt rõ cơ chế tách kênh bộ 2 của UDP và bộ 4 của TCP.",
    "corePrinciples": [
      "Tầng Mạng cung cấp truyền thông logic giữa các máy chủ (host-to-host), còn Tầng Giao vận cung cấp truyền thông logic giữa các <strong>tiến trình ứng dụng (process-to-process)</strong> chạy trên các máy chủ khác nhau.",
      "Số cổng (Port Number) dài 16 bit ($0..65535$), chia làm 3 dải: Well-known Ports ($0..1023$ cho dịch vụ chuẩn), Registered Ports ($1024..49151$), Dynamic/Ephemeral Ports ($49152..65535$ cho client tạm thời).",
      "Ghép kênh (Multiplexing) thu gom dữ liệu từ nhiều socket gắn tiêu đề giao vận gửi xuống tầng Mạng; Tách kênh (Demultiplexing) dựa vào thông tin cổng/IP trong tiêu đề để giao đúng socket nhận.",
      "Phân biệt định danh socket tách kênh: Socket <strong>UDP</strong> chưa kết nối tách kênh chỉ dựa vào bộ 2 <code>(IP đích, Port đích)</code>; Socket <strong>TCP</strong> tách kênh dựa vào bộ 4 <code>(IP nguồn, Port nguồn, IP đích, Port đích)</code>.",
      "<strong>Ánh xạ ứng dụng với giao vận nền:</strong> Các ứng dụng cần truyền tin cậy, đúng thứ tự như <strong>FTP, POP3, SMTP, HTTP, HTTPS và SSH</strong> thường chạy trên <strong>TCP</strong>. Các ứng dụng ưu tiên độ trễ/chi phí thấp, phát quảng bá hoặc cập nhật định kỳ như <strong>DHCP, TFTP, SNMP và RIP</strong> thường chạy trên <strong>UDP</strong>, tự xử lý mất gói ở tầng ứng dụng nếu cần. <strong>DNS</strong> dùng cả hai: chủ yếu UDP cho truy vấn thông thường, TCP khi đáp ứng lớn, bị cắt ngắn hoặc truyền vùng (zone transfer).",
      "<strong>TCP và UDP có không gian cổng riêng:</strong> Cùng một số cổng có thể đồng thời được dùng bởi một dịch vụ TCP và một dịch vụ UDP mà không xung đột. Hệ điều hành phân biệt chúng nhờ trường <code>Protocol</code> trong tiêu đề IP (<code>6</code> cho TCP, <code>17</code> cho UDP) trước khi tách kênh theo cổng.",
      "<strong>Cổng mặc định của dịch vụ chuẩn:</strong> HTTP <code>TCP 80</code>, HTTPS <code>TCP 443</code>, SSH <code>TCP 22</code>, DNS <code>UDP/TCP 53</code>, SMTP <code>TCP 25</code>, FTP điều khiển <code>TCP 21</code>, POP3 <code>TCP 110</code> và DHCP server <code>UDP 67</code> (client dùng <code>UDP 68</code>). Đây là cổng phía server; cổng phía client thường là cổng tạm thời do hệ điều hành cấp.",
      "<strong>Trình tự socket TCP phía server:</strong> <code>socket()</code> tạo socket, <code>bind()</code> gắn socket với địa chỉ IP/cổng cục bộ, <code>listen()</code> chuyển socket thành socket lắng nghe và thiết lập hàng đợi kết nối chờ, rồi <code>accept()</code> lấy một kết nối đã hoàn tất bắt tay ra khỏi hàng đợi. <code>accept()</code> tạo một <strong>socket kết nối mới</strong> dành riêng cho client đó để trao đổi dữ liệu, trong khi socket lắng nghe ban đầu vẫn tiếp tục chờ các client khác.",
      "<strong>Mô hình push và pull:</strong> Trong mô hình <strong>push</strong>, bên gửi chủ động đẩy dữ liệu sang bên nhận ngay khi có dữ liệu; nếu ứng dụng nhận đọc chậm hơn tốc độ dữ liệu đến, đệm nhận sẽ đầy và có thể tràn, gây mất dữ liệu hoặc buộc phải tạo áp lực ngược (backpressure). Trong mô hình <strong>pull</strong>, bên nhận chủ động yêu cầu/đọc dữ liệu theo nhịp của mình nên dễ kiểm soát tốc độ hơn. Kiểm soát luồng của TCP giúp hạn chế tràn đệm trong mô hình push bằng cách giới hạn lượng dữ liệu chưa được xác nhận theo cửa sổ nhận còn trống.",
      "<strong>Tệp <code>/etc/services</code> trên UNIX/Linux:</strong> Tệp này ánh xạ tên dịch vụ với số cổng và giao thức, ví dụ <code>http 80/tcp</code> hoặc <code>domain 53/udp</code>, để chương trình tra cứu cổng chuẩn theo tên dịch vụ. Việc có một dòng trong tệp chỉ cho biết ánh xạ quy ước, không chứng tỏ dịch vụ đó đang thực sự chạy trên máy."
    ],
    "quickFormulas": "<table><thead><tr><th>Loại Socket</th><th>Khóa tách kênh (Demultiplexing)</th><th>Ý nghĩa thực tế</th></tr></thead><tbody><tr><td>UDP</td><td>Bộ 2: <code>(IP đích, Port đích)</code></td><td>2 client khác IP gửi tới cùng cổng UDP server → vào chung 1 socket</td></tr><tr><td>TCP</td><td>Bộ 4: <code>(IP nguồn, Port nguồn, IP đích, Port đích)</code></td><td>Mỗi kết nối TCP từ client tạo 1 socket riêng trên server</td></tr></tbody></table><table><thead><tr><th>Dịch vụ</th><th>Giao vận</th><th>Cổng mặc định phía server</th></tr></thead><tbody><tr><td>HTTP</td><td>TCP</td><td>80</td></tr><tr><td>HTTPS</td><td>TCP</td><td>443</td></tr><tr><td>SSH</td><td>TCP</td><td>22</td></tr><tr><td>DNS</td><td>UDP/TCP</td><td>53</td></tr><tr><td>SMTP</td><td>TCP</td><td>25</td></tr><tr><td>FTP (điều khiển)</td><td>TCP</td><td>21</td></tr><tr><td>POP3</td><td>TCP</td><td>110</td></tr><tr><td>DHCP</td><td>UDP</td><td>67 (server), 68 (client)</td></tr><tr><td>TFTP</td><td>UDP</td><td>69</td></tr><tr><td>SNMP</td><td>UDP</td><td>161</td></tr><tr><td>RIP</td><td>UDP</td><td>520</td></tr></tbody></table>",
    "examTraps": [
      "Nhầm TCP và UDP tách kênh giống nhau — chỉ có TCP mới phân biệt bằng đầy đủ bộ 4 (4-tuple).",
      "Nhầm dải Well-known Ports (<code>0–1023</code>, dành cho dịch vụ hệ thống chuẩn) với dải Ephemeral/Dynamic Ports (<code>49152–65535</code>, do hệ điều hành cấp tạm cho client).",
      "Nhầm DNS chỉ dùng UDP — DNS dùng UDP/TCP cùng cổng 53, TCP được dùng khi đáp ứng lớn, bị cắt ngắn hoặc truyền vùng.",
      "Cho rằng TCP và UDP không thể dùng trùng số cổng — chúng có không gian cổng riêng và được phân biệt bằng trường Protocol trong tiêu đề IP.",
      "Nhầm socket lắng nghe với socket kết nối: accept() tạo socket mới cho từng client, còn socket lắng nghe vẫn tiếp tục nhận kết nối mới.",
      "Nhầm cổng DHCP: server nghe trên UDP 67, client dùng UDP 68; đồng thời phân biệt FTP điều khiển TCP 21 với dữ liệu FTP chủ động truyền thống trên TCP 20.",
      "Cho rằng push luôn hiệu quả hơn pull — push có thể làm tràn đệm nhận nếu bên nhận xử lý chậm và không có kiểm soát luồng/áp lực ngược."
    ],
    "quickChecks": [
      {
        "question": "Theo bảng Mục 2, Socket TCP tách kênh (Demultiplexing) dựa trên thông tin nào?",
        "options": [
          "Chỉ dựa vào số cổng đích (Destination Port)",
          "Bộ 2: (IP đích, Port đích)",
          "Bộ 4: (IP nguồn, Port nguồn, IP đích, Port đích)",
          "Địa chỉ MAC nguồn và MAC đích"
        ],
        "answerIndex": 2,
        "explanation": "TCP định danh mỗi kết nối bằng đầy đủ bộ 4 (4-tuple), còn UDP chưa kết nối chỉ dùng bộ 2 (IP đích, Port đích)."
      },
      {
        "question": "Số cổng (Port Number) ở Tầng Giao vận dài bao nhiêu bit và dải Well-known Ports nằm trong khoảng nào?",
        "options": [
          "$8$ bit; $0$–$255$",
          "$16$ bit; $0$–$1023$",
          "$32$ bit; $1024$–$49151$",
          "$16$ bit; $49152$–$65535$"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 nêu rõ: Port dài $16$ bit ($0..65535$), trong đó Well-known Ports là $0..1023$."
      }
    ]
  },
  {
    "topic": "UDP: cấu trúc, checksum và ứng dụng",
    "images": [
      {
        "url": "/images/questions/mmt/udp_header_format.webp",
        "caption": "Cấu trúc Header UDP 8 Byte (Source Port, Dest Port, Length, Checksum)",
        "placement": "question"
      },
      {
        "url": "/images/questions/mmt/udp_datagram_structure.webp",
        "caption": "Cấu trúc đầy đủ của gói UDP Datagram",
        "placement": "question"
      }
    ],
    "order": 2,
    "inheritsFrom": "Số cổng 16-bit và Internet Checksum bù 1 (Chương 5).",
    "contextIntro": "Với cuộc gọi thoại VoIP, livestream hay truy vấn DNS ngắn ngủi, việc chờ bắt tay và truyền lại gói cũ chỉ làm tăng độ trễ vô ích. <strong>UDP</strong> chọn cách tối giản tối đa: không kết nối, Header cố định chỉ <strong>8 byte</strong> và giao gói ngay lập tức. Nắm vững bài học giúp bạn đọc nhanh Header UDP dạng Hex, tính đúng kích thước Payload và chọn đúng khi nào nên dùng UDP thay vì TCP.",
    "corePrinciples": [
      "UDP (User Datagram Protocol) là giao thức không kết nối (không bắt tay), không đảm bảo tin cậy, không kiểm soát luồng/nghẽn → độ trễ thấp, tiêu đề cực gọn cố định <strong>8 byte</strong>.",
      "4 trường của Header UDP (mỗi trường 2 byte = 16 bit): Source Port (byte 1–2), Destination Port (byte 3–4), Length (byte 5–6, bằng 8 + độ dài Payload), Checksum (byte 7–8). Phần dữ liệu UDP bắt đầu từ <strong>byte thứ 9</strong>.",
      "UDP Checksum tính trên 3 phần: Giả tiêu đề (Pseudo-header lấy IP nguồn/đích, Protocol=17, UDP Length từ tầng Mạng để chống giao nhầm máy), UDP Header và UDP Payload (bổ sung byte 0 nếu lẻ byte). Trên IPv4 checksum là tùy chọn, trên IPv6 là bắt buộc.",
      "Ứng dụng phù hợp UDP: DNS, DHCP, SNMP, VoIP, Video Streaming, Game thời gian thực (ưu tiên tốc độ, chịu được mất vài gói nhỏ); ứng dụng cần tin cậy tuyệt đối (HTTP, FTP, SMTP, SSH, ngân hàng) dùng TCP.",
      "<strong>Quy trình Internet Checksum:</strong> Chia dữ liệu cần tính thành các <strong>từ 16 bit</strong> rồi cộng theo phép cộng bù một. Mỗi khi phép cộng sinh <strong>bit nhớ tràn</strong> vượt quá bit 15, phải <strong>gập bit nhớ đó trở lại và cộng vào bit thấp nhất</strong>, lặp lại đến khi không còn tràn. Cuối cùng, <strong>đảo toàn bộ 16 bit</strong> của tổng để thu được trường <code>Checksum</code>.",
      "<strong>Khi UDP Checksum sai:</strong> Bên nhận <strong>loại bỏ/hủy datagram hỏng</strong>, không chuyển dữ liệu đó cho ứng dụng. UDP <strong>không gửi NACK</strong> và <strong>không tự yêu cầu truyền lại</strong>; tùy hệ điều hành, lỗi có thể được báo/ghi nhận cho ứng dụng, còn việc khôi phục dữ liệu nếu cần phải do ứng dụng tự thực hiện.",
      "<strong>Hàng đợi nhận của socket UDP:</strong> Mỗi socket UDP có <strong>hàng đợi nhận riêng</strong> để chứa các datagram đã đến đang chờ ứng dụng đọc. Mỗi lần nhận lấy <strong>trọn một datagram</strong>, nên UDP <strong>giữ ranh giới bản tin</strong>, không gộp hoặc tách dữ liệu như dòng byte. UDP không bảo đảm datagram đến đúng thứ tự đã gửi và không tự sắp xếp lại.",
      "<strong>Phân kênh UDP:</strong> Một socket UDP chưa kết nối được xác định bởi cặp <strong>(IP đích, cổng đích)</strong>; các datagram từ nhiều IP/cổng nguồn khác nhau nhưng gửi tới cùng cặp đích này có thể vào cùng một socket. Điều này khác TCP, nơi một kết nối được phân biệt bằng <strong>bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích)</strong>.",
      "<strong>Quy tắc đặc biệt khi tính UDP Checksum ra <code>0x0000</code> (RFC 768):</strong> Trên IPv4, trường Checksum bằng <code>0x0000</code> mang nghĩa <em>không sử dụng checksum</em>. Do đó, nếu phép tính tổng bù 1 và đảo bit tạo ra kết quả <code>0x0000</code>, bên gửi bắt buộc phải ghi giá trị <strong><code>0xFFFF</code></strong> vào trường Checksum.",
      "<strong>Kỹ thuật đọc Header UDP dạng Hex (8 byte = 16 ký tự Hex):</strong> Ví dụ <code>06 32 00 0D 00 1C E2 17</code> $\\Rightarrow$ Src Port = <code>0x0632</code> = $1586$, Dst Port = <code>0x000D</code> = $13$ (Daytime), Total Length = <code>0x001C</code> = $28\\text{ B}$ $\\Rightarrow$ Payload = $28 - 8 = 20\\text{ B}$, Checksum = <code>0xE217</code>."
    ],
    "quickFormulas": "<table><thead><tr><th>Trường Header UDP (8 byte cố định)</th><th>Byte</th><th>Bit</th><th>Độ dài</th></tr></thead><tbody><tr><td><code>Source Port</code></td><td>Byte 1–2</td><td>Bit 0–15</td><td>16 bit</td></tr><tr><td><code>Destination Port</code></td><td>Byte 3–4</td><td>Bit 16–31</td><td>16 bit</td></tr><tr><td><code>Length</code> (Header + Payload)</td><td>Byte 5–6</td><td>Bit 32–47</td><td>16 bit</td></tr><tr><td><code>Checksum</code></td><td>Byte 7–8</td><td>Bit 48–63</td><td>16 bit</td></tr></tbody></table><p>Payload bắt đầu từ <strong>byte thứ 9</strong>; $\\text{UDP Payload} = \\text{UDP Length} - 8\\text{ byte}$.</p><p>$\\text{Checksum}=\\overline{\\text{fold}_{16}\\left(\\sum_i w_i\\right)}$; bên nhận kiểm tra $\\text{fold}_{16}\\left(\\sum_i w_i+\\text{Checksum}\\right)=\\text{0xFFFF}$ nếu datagram không bị lỗi.</p>",
    "examTraps": [
      "Quên trừ 8 byte tiêu đề UDP khi tính kích thước phần dữ liệu (Payload) từ trường Length.",
      "Nhầm Checksum của UDP trên IPv6 là tùy chọn như IPv4 — trên <strong>IPv6</strong>, UDP Checksum là <strong>bắt buộc</strong> (vì IPv6 không còn Header Checksum ở tầng Mạng).",
      "Cho rằng UDP gửi NACK hoặc tự yêu cầu truyền lại khi checksum sai — thực tế UDP chỉ hủy datagram hỏng.",
      "Nhầm UDP là giao thức dòng byte như TCP — UDP giữ nguyên ranh giới của từng datagram khi ứng dụng nhận dữ liệu.",
      "Dùng bộ bốn của TCP để xác định socket UDP chưa kết nối — socket này được xác định bởi cặp IP đích và cổng đích.",
      "Chỉ cộng các từ 16 bit theo phép cộng thông thường mà quên gập bit nhớ tràn trở lại bit thấp nhất hoặc quên đảo toàn bộ bit của tổng cuối."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo Mục 2: Một gói UDP có trường <code>Length = 28</code> byte. Phần dữ liệu tải (UDP Payload) dài bao nhiêu byte và bắt đầu ở byte thứ mấy?",
        "options": [
          "$28$ byte, bắt đầu ở byte thứ $1$",
          "$20$ byte, bắt đầu ở byte thứ $9$",
          "$20$ byte, bắt đầu ở byte thứ $8$",
          "$8$ byte, bắt đầu ở byte thứ $21$"
        ],
        "answerIndex": 1,
        "explanation": "Header UDP cố định $8$ byte (byte 1–8) ⇒ $\\text{Payload} = 28 - 8 = 20$ byte và bắt đầu từ byte thứ $9$."
      },
      {
        "question": "Nhóm ứng dụng nào sau đây phù hợp với UDP hơn TCP?",
        "options": [
          "Truyền tệp FTP và giao dịch ngân hàng trực tuyến",
          "Quản trị từ xa SSH và gửi thư SMTP",
          "DNS, DHCP và gọi thoại VoIP thời gian thực",
          "Tải trang Web HTTPS cần đủ 100% byte"
        ],
        "answerIndex": 2,
        "explanation": "Mục 1: UDP không bắt tay, trễ thấp nên phù hợp DNS, DHCP, VoIP, Video Streaming."
      },
      {
        "question": "Một tiêu đề UDP có nội dung dạng thập lục phân là <code>CB 84 00 35 00 20 1A 2B</code>. Gói tin này đang gửi tới dịch vụ chuẩn nào và mang bao nhiêu byte dữ liệu (Payload)?",
        "options": [
          "Dịch vụ HTTP (cổng 80), Payload $32\\text{ B}$",
          "Dịch vụ DNS (cổng 53), Payload $24\\text{ B}$",
          "Dịch vụ DNS (cổng 53), Payload $32\\text{ B}$",
          "Dịch vụ DHCP (cổng 67), Payload $20\\text{ B}$"
        ],
        "answerIndex": 1,
        "explanation": "Byte 3–4 là Dst Port = <code>0x0035</code> = $3 \\times 16 + 5 = 53$ (DNS); Byte 5–6 là Length = <code>0x0020</code> = $32\\text{ B}$ $\\Rightarrow$ Payload = $32 - 8 = 24\\text{ B}$."
      }
    ]
  },
  {
    "topic": "TCP: segment, số thứ tự và cờ điều khiển",
    "diagramKey": "tcp_header_handshake",
    "order": 3,
    "inheritsFrom": "UDP Header và truyền theo luồng byte.",
    "contextIntro": "Khác với gọi thoại, khi tải một tệp phần mềm hay giao dịch ngân hàng thì thiếu hoặc đảo dù chỉ 1 byte cũng gây hỏng toàn bộ dữ liệu. <strong>TCP</strong> xây dựng một luồng byte tin cậy trên nền IP bằng cách đánh số thứ tự từng byte và gắn các cờ điều khiển (<code>SYN, ACK, FIN, RST, PSH, URG</code>). Bài học giúp bạn tính nhanh <code>Seq/Ack</code> và giải mã chiều dài TCP Header từ trường <code>Data Offset</code>.",
    "corePrinciples": [
      "TCP là giao thức hướng kết nối, song công toàn phần (full-duplex), truyền dữ liệu theo <strong>luồng byte có đánh số thứ tự</strong>.",
      "<code>Sequence Number (Seq)</code> là chỉ số của <strong>byte dữ liệu đầu tiên</strong> trong segment. <code>Acknowledgment Number (Ack)</code> là chỉ số của <strong>byte tiếp theo đang mong đợi</strong> (ACK tích lũy: Ack = $X$ nghĩa là đã nhận đủ mọi byte tới $X - 1$).",
      "Trường <code>Data Offset</code> (4 bit) đo chiều dài TCP Header theo đơn vị <strong>từ 4-byte</strong> (tối thiểu $5 \\times 4 = 20\\text{ B}$, tối đa $15 \\times 4 = 60\\text{ B}$). Cổng nguồn nằm ở 16 bit đầu, cổng đích nằm ở 16 bit tiếp theo của 32 bit đầu tiên.",
      "6 cờ điều khiển chính: <code>SYN</code> (đồng bộ thiết lập), <code>ACK</code> (trường Ack hợp lệ), <code>FIN</code> (kết thúc gửi), <code>RST</code> (hủy kết nối tức thì), <code>PSH</code> (đẩy dữ liệu ngay lên ứng dụng không chờ đầy đệm), <code>URG</code> (chứa dữ liệu khẩn chỉ bởi Urgent Pointer).",
      "<strong>Delayed ACK:</strong> Bên nhận có thể trì hoãn ACK trong thời gian ngắn để <strong>gộp ACK tích lũy</strong> cho segment tiếp theo hoặc <strong>cõng ACK</strong> (piggyback) vào dữ liệu chiều ngược lại, qua đó giảm số segment ACK thuần. Độ trễ không được vượt quá <strong>500 ms</strong>; nếu segment dữ liệu thứ hai đến trước khi hết thời gian chờ, bên nhận gửi ACK ngay thay vì tiếp tục trì hoãn.",
      "<strong>Đóng kết nối TCP:</strong> Mỗi chiều truyền được đóng độc lập bằng <code>FIN</code>, và FIN tiêu tốn <strong>1 số thứ tự</strong>. Bên chủ động đóng gửi FIN rồi vào <code>FIN_WAIT_1</code>, nhận ACK của FIN thì chuyển sang <code>FIN_WAIT_2</code>, sau khi nhận FIN từ đối phương và gửi ACK cuối thì vào <code>TIME_WAIT</code>. Bên bị động nhận FIN thì vào <code>CLOSE_WAIT</code>, gửi FIN của mình rồi vào <code>LAST_ACK</code>, nhận ACK cuối thì chuyển sang <code>CLOSED</code>. Nếu ACK và FIN chiều ngược lại được gộp trong cùng một segment, quá trình đóng có thể chỉ gồm 3 segment thay vì 4.",
      "<strong>TIME_WAIT = $2 \\times MSL$:</strong> Trạng thái này nằm ở bên gửi ACK cuối, thường là bên chủ động đóng trước. Nếu ACK cuối bị mất, đối phương sẽ phát lại FIN và bên đang ở TIME_WAIT vẫn còn trạng thái để gửi lại ACK. Thời gian chờ này cũng giúp các segment trễ hoặc trùng lặp của kết nối cũ hết hạn trong mạng, tránh bị hiểu nhầm là dữ liệu của kết nối mới sử dụng lại cùng bộ bốn <code>(IP nguồn, cổng nguồn, IP đích, cổng đích)</code>.",
      "<strong>Quy tắc tiêu thụ số thứ tự (MMT.pdf Câu 10, tr. 301):</strong> Phân đoạn <code>SYN</code> thuần tiêu thụ <strong>1</strong> số; <code>FIN</code> thuần tiêu thụ <strong>1</strong> số; <code>SYN+ACK</code> tiêu thụ <strong>1</strong> số; <code>ACK</code> thuần ($0$ byte dữ liệu) tiêu thụ <strong>0</strong> số; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng <strong>$k$</strong> số."
    ],
    "quickFormulas": "<table><thead><tr><th>Trường Header TCP (20 B cố định)</th><th>Byte</th><th>Bit</th><th>Ghi chú</th></tr></thead><tbody><tr><td><code>Source Port</code> / <code>Dest Port</code></td><td>B1–2 / B3–4</td><td>0–15 / 16–31</td><td>16 bit mỗi trường</td></tr><tr><td><code>Sequence Number</code></td><td>Byte 5–8</td><td>Bit 32–63</td><td>32 bit, chỉ số byte đầu tiên</td></tr><tr><td><code>Acknowledgment Number</code></td><td>Byte 9–12</td><td>Bit 64–95</td><td>32 bit, byte tiếp theo mong đợi</td></tr><tr><td><code>Data Offset</code> (4 bit)</td><td>Byte 13 (4b cao)</td><td>Bit 96–99</td><td>Hợp lệ $5..15$ ($\\times 4 = 20..60\\text{ B}$)</td></tr><tr><td><code>Reserved</code> (6 bit)</td><td>Byte 13–14</td><td>Bit 100–105</td><td>6 bit dự trữ (= 0 theo RFC 793)</td></tr><tr><td>Cờ điều khiển (<code>URG, ACK, PSH, RST, SYN, FIN</code>)</td><td>Byte 14 (6b thấp)</td><td>Bit 106–111</td><td>6 cờ chuẩn trong byte thứ 14</td></tr><tr><td><code>Receive Window (rwnd)</code></td><td>Byte 15–16</td><td>Bit 112–127</td><td>16 bit kiểm soát luồng</td></tr><tr><td><code>Checksum</code> / <code>Urgent Pointer</code></td><td>B17–18 / B19–20</td><td>128–143 / 144–159</td><td>16 bit mỗi trường</td></tr></tbody></table><p><strong>Ví dụ tính ACK chuẩn:</strong> Nhận đủ 500 byte đầu (byte $1..500$) $\\Rightarrow$ gửi <code>ACK = 501</code> (SYN/FIN tốn 1 số thứ tự ảo).</p><p><strong>Delayed ACK:</strong> $T_{delay} \\le 500\\text{ ms}$ &nbsp;|&nbsp; <strong>TIME_WAIT:</strong> $T_{wait}=2\\times MSL$</p>",
    "examTraps": [
      "Nhầm TCP đánh số thứ tự theo từng gói tin (segment) — TCP đánh số theo từng <strong>byte</strong> trong luồng dữ liệu.",
      "Đổi nhầm nhị phân 16 bit cổng đích (ví dụ <code>0000 0000 0001 1001</code> $= 16 + 8 + 1 = 25$ → SMTP).",
      "Delayed ACK không có nghĩa là bên nhận chờ vô hạn hoặc segment đã bị mất; độ trễ ACK tối đa theo chuẩn là 500 ms.",
      "TIME_WAIT nằm ở bên gửi ACK cuối, thường là bên chủ động đóng trước, không mặc định nằm ở server.",
      "FIN tiêu tốn 1 số thứ tự, còn ACK thuần không tiêu tốn số thứ tự."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo bảng Mục 2: Trường <code>Data Offset</code> của TCP Header mang giá trị nhị phân <code>0111</code> ($= 7$). Chiều dài TCP Header bằng bao nhiêu byte?",
        "options": [
          "$7$ byte",
          "$14$ byte",
          "$20$ byte",
          "$28$ byte"
        ],
        "answerIndex": 3,
        "explanation": "Chiều dài TCP Header $= \\text{Data Offset} \\times 4 = 7 \\times 4 = 28$ byte."
      },
      {
        "question": "Bên gửi truyền segment TCP có <code>Seq = 1000</code> mang $500$ byte dữ liệu. Nếu nhận trọn vẹn, bên nhận trả <code>Ack</code> bằng bao nhiêu?",
        "options": [
          "$1001$",
          "$1499$",
          "$1500$",
          "$500$"
        ],
        "answerIndex": 2,
        "explanation": "TCP đánh số theo từng byte: $\\text{Ack} = \\text{Seq} + \\text{Payload} = 1000 + 500 = 1500$ (byte kế tiếp đang mong đợi)."
      }
    ]
  },
  {
    "topic": "TCP: thiết lập và đóng kết nối",
    "diagramKey": "tcp_header_handshake",
    "images": [
      {
        "url": "/images/questions/mmt/wireshark_tcp_handshake_trace.webp",
        "caption": "Dấu vết Wireshark quá trình bắt tay 3 bước TCP thực tế",
        "placement": "question"
      }
    ],
    "order": 4,
    "inheritsFrom": "Cờ SYN, ACK, FIN và số thứ tự Seq/Ack.",
    "contextIntro": "Trước khi trao đổi dữ liệu tin cậy, hai đầu TCP cần thống nhất số thứ tự khởi đầu và trạng thái sẵn sàng — đó là lý do tồn tại <strong>bắt tay 3 bước (3-way Handshake)</strong>. Tương tự, khi kết thúc cũng cần đóng độc lập từng chiều (4 bước) và chờ <code>TIME_WAIT</code> để không bị gói trễ của phiên cũ làm nhiễu phiên mới. Học xong, bạn sẽ theo dõi chuẩn xác từng số <code>Seq/Ack</code> qua suốt vòng đời kết nối TCP.",
    "corePrinciples": [
      "Thiết lập kết nối bằng <strong>Bắt tay 3 bước (3-way Handshake)</strong>: (1) Client gửi <code>SYN</code> ($Seq = x$), (2) Server trả <code>SYN+ACK</code> ($Seq = y, Ack = x+1$), (3) Client gửi <code>ACK</code> ($Seq = x+1, Ack = y+1$, có thể mang kèm dữ liệu). SYN tiêu tốn 1 số thứ tự.",
      "Đóng kết nối chuẩn (4 bước nửa-đóng): mỗi chiều tự đóng độc lập bằng cặp <code>FIN</code> → <code>ACK</code>. Cờ <code>FIN</code> cũng tiêu tốn 1 số thứ tự.",
      "Sau khi gửi gói <code>ACK</code> cuối cùng đáp lại <code>FIN</code> của đối phương, bên chủ động đóng đi vào trạng thái <strong><code>TIME_WAIT</code> trong thời gian $2\\text{MSL}$</strong> (Maximum Segment Lifetime) để: (1) kịp gửi lại ACK cuối nếu ACK bị mất và đối phương gửi lại FIN, (2) đảm bảo mọi segment trễ của kết nối cũ biến mất khỏi mạng trước khi tái sử dụng cùng bộ 4 socket.",
      "<strong>Kết nối bán mở và SYN Cookies:</strong> Thông thường, sau khi nhận <code>SYN</code>, server cấp phát trạng thái/hàng đợi cho kết nối bán mở ở trạng thái <code>SYN_RCVD</code> trong lúc chờ ACK bước ba, nên có thể bị làm cạn tài nguyên bởi SYN flood. Với <strong>SYN Cookies</strong>, server không lưu trạng thái này mà mã hóa thông tin cần thiết của kết nối vào số thứ tự $Seq=y$ của gói <code>SYN+ACK</code>; chỉ khi nhận ACK hợp lệ với $Ack=y+1$, server mới kiểm chứng cookie và tạo trạng thái kết nối.",
      "<strong>Cờ <code>RST</code>:</strong> Dùng để <strong>reset/hủy bỏ ngay</strong> một kết nối hoặc từ chối một segment không hợp lệ, chẳng hạn segment thuộc kết nối không tồn tại, có số thứ tự không chấp nhận được, hoặc gửi tới cổng không có tiến trình lắng nghe. Khác với <code>FIN</code>, <code>RST</code> không thực hiện đóng kết nối mềm theo từng chiều; bên nhận <code>RST</code> hợp lệ sẽ hủy trạng thái kết nối tương ứng.",
      "<strong><code>CLOSE_WAIT</code>:</strong> Đây là trạng thái của bên bị động đóng sau khi đã nhận <code>FIN</code> và gửi <code>ACK</code> đáp lại. Kết nối đang ở trạng thái nửa-đóng và vẫn chờ ứng dụng cục bộ đóng socket; khi ứng dụng đóng, TCP mới gửi <code>FIN</code> theo chiều còn lại rồi chuyển sang <code>LAST_ACK</code>.",
      "<strong>SYN gửi tới cổng TCP đóng:</strong> Nếu cổng đích không có tiến trình lắng nghe và không có kết nối tương ứng, máy đích thường đáp bằng <code>RST+ACK</code> với $Seq=0$ và $Ack=Seq_{SYN}+1$, vì cờ <code>SYN</code> tiêu tốn một số thứ tự."
    ],
    "quickFormulas": "<p><strong>Chuỗi cờ bắt tay 3 bước:</strong> <code>SYN</code> → <code>SYN, ACK</code> → <code>ACK</code>.</p><p><strong>Trạng thái <code>TIME_WAIT</code>:</strong> Thời lượng $= 2 \\times \\text{MSL}$ tại bên <strong>chủ động đóng</strong> kết nối.</p><p><strong>Cổng đóng nhận SYN:</strong> $Seq_{SYN}=x \\Rightarrow$ đáp <code>RST+ACK</code> với $Seq=0,\\ Ack=x+1$.</p><p><strong>Đóng bị động:</strong> nhận <code>FIN</code> → gửi <code>ACK</code> → <code>CLOSE_WAIT</code> → ứng dụng đóng socket → gửi <code>FIN</code> → <code>LAST_ACK</code>.</p>",
    "examTraps": [
      "Quên tăng <code>Ack</code> thêm 1 cho gói <code>SYN</code> và <code>FIN</code> dù phần payload bằng 0 byte.",
      "Nhầm cả hai bên đều vào trạng thái <code>TIME_WAIT</code> khi đóng kết nối — chỉ có bên <strong>chủ động đóng</strong> (bên gửi <code>FIN</code> trước và gửi <code>ACK</code> cuối) mới chờ $2\\text{MSL}$.",
      "SYN Cookies không có nghĩa là server bỏ qua SYN: server vẫn gửi SYN+ACK, nhưng không cấp phát trạng thái cho kết nối bán mở trước khi ACK bước ba được kiểm chứng.",
      "Nhầm CLOSE_WAIT với TIME_WAIT: CLOSE_WAIT thuộc bên bị động đóng và chờ ứng dụng cục bộ đóng socket, còn TIME_WAIT thuộc bên chủ động đóng sau ACK cuối.",
      "Nhầm RST với FIN: RST hủy/reset kết nối ngay, không phải bước đóng mềm và không chờ trao đổi FIN/ACK hai chiều.",
      "Khi cổng đóng nhận SYN có Seq = x, gói RST+ACK dùng Ack = x + 1 chứ không phải Ack = x."
    ],
    "quickChecks": [
      {
        "question": "Trong bắt tay 3 bước TCP, Client gửi gói <code>SYN</code> có <code>Seq = 100</code> (0 byte payload). Gói <code>SYN+ACK</code> của Server sẽ mang giá trị <code>Ack</code> bằng bao nhiêu?",
        "options": [
          "$100$",
          "$101$",
          "$0$",
          "$102$"
        ],
        "answerIndex": 1,
        "explanation": "Bẫy Mục 3: Cờ <code>SYN</code> (và <code>FIN</code>) tiêu tốn $1$ số thứ tự ảo nên $\\text{Ack} = 100 + 1 = 101$."
      },
      {
        "question": "Bên chủ động đóng kết nối TCP đi vào trạng thái <code>TIME_WAIT</code> trong $2\\text{MSL}$ nhằm mục đích chính nào?",
        "options": [
          "Tăng tốc độ truyền dữ liệu cho kết nối mới",
          "Kịp gửi lại ACK cuối nếu bị mất và để các segment trễ của kết nối cũ biến mất khỏi mạng",
          "Đợi Router cập nhật lại bảng định tuyến OSPF",
          "Giải phóng địa chỉ IP về lại máy chủ DHCP"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 nêu rõ 2 lý do cốt lõi của trạng thái <code>TIME_WAIT</code> ($2\\text{MSL}$) tại bên chủ động đóng."
      }
    ]
  },
  {
    "topic": "TCP: truyền tin cậy và ước lượng RTT",
    "images": [
      {
        "url": "/images/questions/mmt/tcp_rto_vs_fast_retransmit.webp",
        "caption": "So sánh truyền lại do hết giờ (RTO Timeout) và Truyền lại nhanh (Fast Retransmit khi nhận 3 Dup ACKs)",
        "placement": "question"
      }
    ],
    "order": 5,
    "inheritsFrom": "Cơ chế ARQ (Chương 5) và RTT (Chương 1).",
    "contextIntro": "Độ trễ trên Internet thay đổi từng giây: nếu đặt thời gian chờ truyền lại (<code>RTO</code>) quá ngắn sẽ gây gửi lại thừa, còn quá dài sẽ khiến mạng chậm chạp khi mất gói. Chuyên đề này trình bày cách TCP tự đo <strong>RTT</strong> theo trung bình động (RFC 6298) để chọn <code>RTO</code> thích nghi và dùng <strong>Fast Retransmit</strong> (3 DupACKs) để cứu gói mất sớm mà không cần chờ hết giờ.",
    "corePrinciples": [
      "TCP kế thừa các nguyên lý <strong>ARQ</strong> (Stop-and-Wait gửi từng khung chờ ACK, Go-Back-N và Selective Repeat): dùng <strong>ACK tích lũy</strong> nhưng bên nhận thường đệm lại các segment đến sớm sai thứ tự; khi segment hỏng checksum thì âm thầm hủy bỏ.",
      "Tình huống đến sai thứ tự (ví dụ bên nhận đang chờ gói/byte thứ $N$ nhưng không nhận được $N$ mà nhận được $N+1$): TCP <strong>giữ tạm $N+1$ trong bộ đệm</strong> và lập tức gửi lại <strong>Duplicate ACK yêu cầu đúng $N$</strong> (trong GBN sẽ hủy $N+1$). Khi nhận đủ <strong>3 Duplicate ACKs</strong>, bên gửi kích hoạt <strong>Fast Retransmit</strong> gửi lại ngay gói $N$ mà không chờ hết RTO.",
      "Ước lượng RTT theo trung bình động hàm mũ (EWMA — RFC 6298) với $\\alpha = 0{,}125, \\beta = 0{,}25$: luôn tính <code>DevRTT</code> bằng giá trị <code>EstimatedRTT</code> <strong>cũ</strong> rồi mới cập nhật <code>EstimatedRTT</code> mới.",
      "Delayed ACK cho phép bên nhận trì hoãn ngắn (không quá 500 ms) để gộp ACK hoặc piggyback dữ liệu chiều về nhằm giảm số gói ACK rỗng.",
      "<strong>Selective Repeat (SR) so với Go-Back-N (GBN):</strong> SR đệm các gói đến sớm trong cửa sổ nhận và chỉ truyền lại gói bị mất hoặc hết hạn. GBN dùng ACK tích lũy, hủy gói đến sai thứ tự theo mô hình cổ điển; khi một gói bị mất, bên gửi phải truyền lại gói đó cùng mọi gói chưa được ACK phía sau trong cửa sổ.",
      "<strong>Cửa sổ trượt và pipelining:</strong> Bên gửi được phép có nhiều gói/segment chưa nhận ACK cùng đang truyền trên đường, thay vì gửi một gói rồi chờ ACK như Stop-and-Wait. Nhờ đường truyền tiếp tục bận trong thời gian chờ ACK quay về, pipelining khắc phục hiệu năng thấp của Stop-and-Wait, đặc biệt khi RTT lớn so với thời gian truyền một gói.",
      "<strong>Nguyên tắc Karn/Partridge:</strong> Không lấy <code>SampleRTT</code> từ segment đã truyền lại, vì ACK nhận được gây nhập nhằng: không biết nó đáp lại lần gửi đầu hay lần gửi lại. Đo từ lần gửi đầu có thể làm RTT bị ước lượng quá cao, còn đo từ lần gửi lại có thể làm RTT bị ước lượng quá thấp; chỉ dùng mẫu từ segment được truyền đúng một lần, trừ khi có cơ chế như TCP timestamp để phân biệt.",
      "<strong>Ý nghĩa của <code>DevRTT</code>:</strong> <code>DevRTT</code> đo độ dao động của RTT quanh giá trị ước lượng, không đo RTT trung bình. Số hạng $4\\cdot\\text{DevRTT}$ tạo biên an toàn phía trên <code>EstimatedRTT</code>, giúp RTO không hết hạn giả khi RTT tạm thời cao hơn mức trung bình; RTT càng biến động thì biên này càng lớn, đổi lại việc phát hiện mất gói bằng timeout có thể chậm hơn.",
      "<strong>Kịch bản chuẩn xử lý mất gói / đến sai thứ tự:</strong> Giả sử A gửi 4 segment (mỗi segment $200$ byte): Seg 1 (<code>Seq=101</code>), Seg 2 (<code>Seq=301</code>, bị mất), Seg 3 (<code>Seq=501</code>), Seg 4 (<code>Seq=701</code>). B nhận Seg 1 (byte $101..300$) trả <code>ACK = 301</code>; khi nhận Seg 3 ($501..700$) và Seg 4 ($701..900$) trong lúc vẫn thiếu byte $301$, B <strong>lưu đệm cả Seg 3 và Seg 4</strong> và mỗi lần đều gửi lại <strong>Duplicate ACK = 301</strong>. Ngay khi Seg 2 được truyền lại và tới đích, B ghép liền mạch byte $101..900$ và trả thẳng <strong>ACK tích lũy = 901</strong>."
    ],
    "quickFormulas": "<p><strong>Công thức RFC 6298 (theo đúng thứ tự tính):</strong></p><ol><li>$\\text{DevRTT}_{\\text{mới}} = (1 - \\beta)\\cdot\\text{DevRTT}_{\\text{cũ}} + \\beta\\cdot|\\text{SampleRTT} - \\text{EstimatedRTT}_{\\text{cũ}}|$</li><li>$\\text{EstimatedRTT}_{\\text{mới}} = (1 - \\alpha)\\cdot\\text{EstimatedRTT}_{\\text{cũ}} + \\alpha\\cdot\\text{SampleRTT}$</li><li>$\\text{RTO} = \\text{EstimatedRTT}_{\\text{mới}} + 4 \\cdot \\text{DevRTT}_{\\text{mới}}$</li></ol><p><strong>Hiệu năng Stop-and-Wait:</strong> $U_{SW}=\\dfrac{L/R}{RTT+L/R}$, trong đó $L$ là kích thước gói và $R$ là tốc độ truyền. Pipelining khai thác tốt đường truyền khi cửa sổ đủ lớn để không bị rỗi trong lúc chờ ACK, xấp xỉ $W_{\\text{bit}}\\gtrsim R\\cdot RTT$.</p>",
    "examTraps": [
      "Dùng nhầm <code>EstimatedRTT</code> MỚI thay vì <code>EstimatedRTT</code> CŨ khi tính <code>DevRTT</code> — đây là lỗi tính lệch RTO phổ biến nhất!",
      "Nhầm Fast Retransmit chạy khi có đúng 1 hoặc 2 ACK trùng lặp — theo chuẩn TCP, bên gửi cần nhận đủ <strong>3 Duplicate ACKs</strong> (tức tổng cộng 4 gói ACK cùng một giá trị Ack) mới truyền lại nhanh.",
      "Nhầm SR truyền lại toàn bộ cửa sổ như GBN: SR chỉ truyền lại gói mất, còn GBN truyền lại gói mất và các gói chưa được ACK phía sau.",
      "Lấy <code>SampleRTT</code> từ segment đã truyền lại là vi phạm nguyên tắc Karn/Partridge vì ACK không cho biết nó thuộc lần truyền nào.",
      "<code>DevRTT</code> không phải phương sai hay độ lệch chuẩn của RTT; nó là trung bình động của độ lệch tuyệt đối giữa <code>SampleRTT</code> và <code>EstimatedRTT</code> cũ."
    ],
    "quickChecks": [
      {
        "question": "Theo công thức RFC 6298 ở Mục 2–3, khi có mẫu <code>SampleRTT</code> mới, ta tính <code>DevRTT</code> mới bằng giá trị <code>EstimatedRTT</code> nào?",
        "options": [
          "Dùng <code>EstimatedRTT</code> <strong>cũ</strong> trước khi cập nhật <code>EstimatedRTT</code> mới",
          "Phải tính <code>EstimatedRTT</code> mới trước rồi mới thay vào <code>DevRTT</code>",
          "Không cần dùng <code>EstimatedRTT</code>, chỉ lấy <code>SampleRTT / 4</code>",
          "Luôn đặt cố định <code>DevRTT = 0</code>"
        ],
        "answerIndex": 0,
        "explanation": "Bẫy Mục 3: Theo đúng thứ tự RFC 6298, bước 1 phải tính $\\text{DevRTT}_{\\text{mới}}$ bằng $\\text{EstimatedRTT}_{\\text{cũ}}$."
      },
      {
        "question": "Cơ chế Fast Retransmit trong TCP được kích hoạt ngay lập tức khi bên gửi nhận được tín hiệu nào?",
        "options": [
          "Đúng 1 gói ACK mới",
          "3 gói ACK trùng lặp (Triple Duplicate ACKs)",
          "Cờ PSH từ máy nhận",
          "Gói ICMP Echo Reply"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1: Nhận 3 ACK trùng lặp kích hoạt Fast Retransmit truyền lại ngay segment bị mất mà không cần chờ hết RTO."
      },
      {
        "question": "Bên A gửi 4 segment TCP (mỗi segment dài $200\\text{ byte}$): Seg 1 (<code>Seq=101</code>), Seg 2 (<code>Seq=301</code>), Seg 3 (<code>Seq=501</code>), Seg 4 (<code>Seq=701</code>). Nếu chỉ riêng Seg 2 bị mất, bên B sẽ gửi giá trị ACK nào sau khi nhận Seg 3, Seg 4 và sau khi nhận Seg 2 truyền lại?",
        "options": [
          "ACK 701, ACK 901, ACK 501",
          "ACK 301, ACK 301, ACK 901",
          "ACK 301, ACK 301, ACK 501",
          "Hủy Seg 3 và Seg 4, chỉ gửi ACK 501"
        ],
        "answerIndex": 1,
        "explanation": "Seg 3 và Seg 4 đến sớm được đệm lại nhưng vẫn báo thiếu byte 301 (DupACK 301). Khi Seg 2 ($301..500$) tới, B đã có liền mạch tới byte $900$ nên trả ACK tích lũy 901."
      },
      {
        "question": "Cho $\\text{EstimatedRTT}_{\\text{cũ}} = 100\\text{ ms}$, $\\text{DevRTT}_{\\text{cũ}} = 10\\text{ ms}$ ($\\alpha = 0{,}125$, $\\beta = 0{,}25$). Sau khi đo được $\\text{SampleRTT} = 140\\text{ ms}$, giá trị <code>RTO</code> mới theo RFC 6298 bằng bao nhiêu?",
        "options": [
          "$155\\text{ ms}$",
          "$170\\text{ ms}$",
          "$175\\text{ ms}$",
          "$180\\text{ ms}$"
        ],
        "answerIndex": 2,
        "explanation": "$\\text{DevRTT}_{\\text{mới}} = 0{,}75(10) + 0{,}25|140-100| = 17{,}5\\text{ ms}$; $\\text{EstimatedRTT}_{\\text{mới}} = 0{,}875(100) + 0{,}125(140) = 105\\text{ ms}$ $\\Rightarrow$ $\\text{RTO} = 105 + 4(17{,}5) = 175\\text{ ms}$."
      }
    ]
  },
  {
    "topic": "TCP: kiểm soát luồng",
    "images": [
      {
        "url": "/images/questions/mmt/tcp_flow_rwnd.webp",
        "caption": "Cơ chế cửa sổ nhận rwnd chống tràn bộ đệm bên thu trong TCP",
        "placement": "question"
      }
    ],
    "order": 6,
    "inheritsFrom": "Điều khiển luồng và bộ đệm nhận (Chương 5).",
    "contextIntro": "Ngay cả khi đường truyền Internet hoàn toàn thông thoáng, một máy chủ tốc độ cao vẫn có thể làm tràn bộ nhớ của chiếc điện thoại nhận dữ liệu chậm hơn. Cơ chế <strong>kiểm soát luồng qua cửa sổ <code>rwnd</code></strong> giúp bên nhận liên tục báo lại dung lượng đệm còn trống. Sau bài học, bạn sẽ tính ngay được số byte tối đa được gửi thêm và hiểu cách TCP tránh bế tắc khi <code>rwnd = 0</code>.",
    "corePrinciples": [
      "Kiểm soát luồng (Flow Control) bảo vệ <strong>bộ đệm bên nhận</strong> khỏi bị tràn (khác với Kiểm soát tắc nghẽn bảo vệ mạng trung gian).",
      "Bên nhận quảng bá dung lượng bộ đệm còn trống trong trường <code>rwnd</code> (Receive Window / Advertised Window) ở mọi TCP header gửi về: $\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteRead})$.",
      "Bên gửi phải duy trì lượng dữ liệu đang bay chưa được ACK thỏa mãn: $\\text{LastByteSent} - \\text{LastByteAcked} \\le \\text{rwnd}$.",
      "Khi bên nhận báo <code>rwnd = 0</code>, bên gửi dừng gửi dữ liệu nhưng vẫn định kỳ gửi gói thăm dò 1 byte (Persist Timer / Zero Window Probe) để tránh bế tắc (deadlock) nếu gói cập nhật mở lại cửa sổ bị mất. Thuật toán Nagle và giải pháp Clark khắc phục hội chứng cửa sổ ngớ ngẩn (Silly Window Syndrome).",
      "<strong>Nagle (phía gửi) và Clark (phía nhận) chống Silly Window Syndrome:</strong> Nagle gửi ngay segment nhỏ đầu tiên, sau đó gom các dữ liệu nhỏ tiếp theo trong bộ đệm gửi cho đến khi nhận được ACK hoặc tích đủ một <code>MSS</code>, tránh phát nhiều segment vụn. Ngược lại, Clark không quảng bá ngay mỗi khoảng trống nhỏ vừa giải phóng; bên nhận chờ đến khi có thể mở cửa sổ ít nhất một <code>MSS</code> hoặc khoảng một nửa <code>RcvBuffer</code> rồi mới gửi cập nhật cửa sổ.",
      "<strong>Giới hạn trường Window 16 bit:</strong> Không có Window Scale, giá trị quảng bá tối đa là $2^{16}-1=65535$ byte, tức khoảng $64$ KB dữ liệu chưa ACK được phép đang bay trong mỗi RTT, nên thông lượng bị chặn ở khoảng $65535/\\text{RTT}$ byte/s dù băng thông đường truyền còn lớn. Tùy chọn Window Scale thương lượng khi thiết lập kết nối dùng Shift Count tối đa $14$, cho cửa sổ hiệu dụng tối đa $65535\\times2^{14}=1073725440$ byte, khoảng $1$ GB.",
      "<strong>Không được thu nhỏ cửa sổ đã quảng bá:</strong> Bờ phải của cửa sổ nhận là $\\text{ACK lũy tích}+\\text{rwnd}$; các byte nằm trước bờ phải này đã được cấp phép cho bên gửi. Bên nhận không được dịch bờ phải lùi sang trái trong quảng bá sau, kể cả khi bộ đệm trở nên chật hơn, vì bên gửi có thể đã truyền các byte thuộc phần bị thu hồi. Giá trị <code>rwnd</code> có thể giảm khi ACK tăng tương ứng, miễn là bờ phải không lùi."
    ],
    "quickFormulas": "<p><strong>Quy tắc cửa sổ nhận:</strong> $\\text{Số byte gửi thêm tối đa} = \\text{rwnd} - \\text{Số byte đang bay chưa ACK}$.</p><p><strong>Window Scale:</strong> $\\text{rwnd thực tế} = \\text{Window thô} \\times 2^{\\text{Shift Count}}$.</p><p><strong>Trần thông lượng không Window Scale:</strong> $\\text{Throughput}_{\\max}\\approx\\dfrac{65535\\ \\text{byte}}{\\text{RTT}}$; <strong>cửa sổ tối đa có Window Scale:</strong> $65535\\times2^{14}\\approx1$ GB.</p>",
    "examTraps": [
      "Nhầm lẫn mục đích của Kiểm soát luồng (bảo vệ máy nhận qua <code>rwnd</code>) với Kiểm soát tắc nghẽn (bảo vệ mạng lõi qua <code>cwnd</code>).",
      "Quên cơ chế Zero Window Probe (Persist Timer): khi <code>rwnd = 0</code>, bên gửi không được im lặng vô thời hạn mà vẫn thăm dò 1 byte định kỳ để không bị deadlock.",
      "Đảo vai trò Nagle và Clark: Nagle gom dữ liệu nhỏ ở phía gửi, còn Clark trì hoãn quảng bá khoảng trống nhỏ ở phía nhận.",
      "$65535$ byte là lượng tối đa đang bay trong một RTT khi chưa có Window Scale, không phải giới hạn $64$ KB mỗi giây.",
      "Không kết luận cửa sổ bị thu nhỏ chỉ vì <code>rwnd</code> giảm; phải kiểm tra bờ phải $\\text{ACK}+\\text{rwnd}$ có dịch lùi hay không."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo Mục 2: Bên nhận quảng bá <code>rwnd = 4000</code> byte và bên gửi đang có $1500$ byte đang bay chưa được ACK. Bên gửi được phép gửi thêm tối đa bao nhiêu byte?",
        "options": [
          "$5500$ byte",
          "$4000$ byte",
          "$2500$ byte",
          "$1500$ byte"
        ],
        "answerIndex": 2,
        "explanation": "Số byte gửi thêm tối đa $= \\text{rwnd} - \\text{đang bay} = 4000 - 1500 = 2500$ byte."
      },
      {
        "question": "Khi bên nhận báo <code>rwnd = 0</code>, bên gửi xử lý thế nào để tránh bế tắc (deadlock) nếu gói mở lại cửa sổ bị mất?",
        "options": [
          "Đóng ngay kết nối TCP bằng cờ RST",
          "Định kỳ gửi gói thăm dò 1 byte (Zero Window Probe / Persist Timer)",
          "Bỏ qua <code>rwnd = 0</code> và tiếp tục gửi toàn tốc độ",
          "Chuyển sang giao thức UDP"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 nêu rõ: Bên gửi dùng Persist Timer gửi gói thăm dò 1 byte định kỳ để hỏi lại kích thước <code>rwnd</code> mới."
      }
    ]
  },
  {
    "topic": "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    "order": 7,
    "inheritsFrom": "Chương 3: Truyền tin cậy TCP, cửa sổ nhận rwnd và ghép/tách kênh.",
    "contextIntro": "Ngoài việc bảo vệ bộ đệm máy nhận (<code>rwnd</code>), TCP còn phải bảo vệ toàn bộ mạng trung gian khỏi sụp đổ khi quá tải bằng <strong>Kiểm soát tắc nghẽn (Congestion Control)</strong>. Chuyên đề này tổng hợp trọn bộ 3 mục lớn của Chương 6 giáo trình <code>MMT.pdf</code>: <strong>Kiểm soát tắc nghẽn TCP (Slow Start, AIMD, Tahoe/Reno)</strong>, <strong>giao thức SCTP</strong> (Mục 6.4) và <strong>bảo mật tầng giao vận SSL/TLS</strong> (Mục 6.6).",
    "corePrinciples": [
      "<strong>Kiểm soát tắc nghẽn TCP (MMT.pdf Mục 6.5, tr. 286):</strong> Bảo vệ mạng trung gian khỏi quá tải bằng biến cửa sổ tắc nghẽn <code>cwnd</code>. Cửa sổ gửi hiệu dụng của bên gửi luôn thỏa mãn $W_{eff} = \\min(\\text{cwnd}, \\text{rwnd})$.",
      "<strong>3 pha kiểm soát tắc nghẽn TCP:</strong> (1) <strong>Slow Start</strong>: khởi tạo $\\text{cwnd} = 1\\text{ MSS}$, mỗi ACK tăng thêm $1\\text{ MSS}$ $\\Rightarrow$ <strong>tăng gấp đôi theo hàm mũ sau mỗi RTT</strong> cho đến ngưỡng <code>ssthresh</code>; (2) <strong>Congestion Avoidance (AIMD)</strong>: khi $\\text{cwnd} \\ge \\text{ssthresh}$, tăng tuyến tính chỉ <strong>$+1\\text{ MSS}$ mỗi RTT</strong>; (3) <strong>Phát hiện mất gói &amp; Phục hồi nhanh</strong>: khi <strong>Timeout</strong>, cả Tahoe và Reno đặt $\\text{ssthresh} = \\text{cwnd}/2$ và kéo $\\text{cwnd} = 1\\text{ MSS}$; khi nhận <strong>3 Duplicate ACKs</strong>, <strong>TCP Tahoe</strong> vẫn kéo $\\text{cwnd} = 1\\text{ MSS}$, còn <strong>TCP Reno</strong> đặt $\\text{ssthresh} = \\text{cwnd}/2$ và $\\text{cwnd} = \\text{ssthresh}$ (vào Fast Recovery).",
      "<strong>Giao thức SCTP (MMT.pdf Mục 6.4, tr. 273–283):</strong> Kết hợp độ tin cậy của TCP với bảo toàn ranh giới thông điệp (<em>message-oriented</em>) của UDP; hỗ trợ <strong>đa luồng (multi-streaming)</strong> tránh nghẽn đầu hàng đợi và <strong>đa địa chỉ (multi-homing)</strong> dự phòng đường truyền. Gói SCTP gồm <strong>General Header 12 byte</strong> (<code>Source Port</code> 16b, <code>Dest Port</code> 16b, <code>Verification Tag</code> 32b định danh liên kết, <code>Checksum CRC-32</code> 32b) theo sau là các <code>Control Chunks</code> (đứng trước) và <code>Data Chunks</code>. Trong mỗi <code>DATA Chunk</code> dùng 3 bộ số tách biệt: <strong>TSN</strong> (đánh số khối dữ liệu để truyền tin cậy, xác nhận bằng <code>SACK</code>), <strong>SI</strong> (Stream Identifier — định danh luồng) và <strong>SSN</strong> (Stream Sequence Number — thứ tự trong luồng; bỏ qua nếu bật cờ <code>U</code> không thứ tự). Thiết lập liên kết bằng <strong>bắt tay 4 bước</strong> (<code>INIT</code> $\\rightarrow$ <code>INIT-ACK</code> kèm <code>COOKIE</code> chống SYN Flood $\\rightarrow$ <code>COOKIE-ECHO</code> $\\rightarrow$ <code>COOKIE-ACK</code>); <strong>đóng liên kết bằng 3 bước</strong> (<code>SHUTDOWN</code> $\\rightarrow$ <code>SHUTDOWN-ACK</code> $\\rightarrow$ <code>SHUTDOWN-COMPLETE</code>) và <strong>không hỗ trợ nửa-đóng (half-close)</strong> như TCP.",
      "<strong>Bảo mật tầng giao vận SSL/TLS (MMT.pdf Mục 6.6, tr. 292–298):</strong> Hoạt động giữa tầng Ứng dụng và giao thức hướng kết nối TCP (không dùng cho UDP hay giao tiếp 1 chiều như Email). Kiến trúc SSL gồm <strong>4 giao thức con</strong>: (1) <strong>Handshake Protocol</strong> (thương lượng bộ mật mã, xác thực chứng chỉ, tạo tham số bí mật), (2) <strong>ChangeCipherSpec Protocol</strong> (báo hiệu sẵn sàng chuyển sang dùng bộ khóa/mật mã vừa thương lượng), (3) <strong>Alert Protocol</strong> (báo lỗi hoặc sự kiện bất thường), và (4) <strong>Record Protocol</strong> (phân mảnh $\\le 2^{14}\\text{ byte}$, nén tùy chọn, gắn mã xác thực <code>MAC</code>, mã hóa đối xứng và đóng khung gửi xuống TCP). SSL phân biệt rõ <strong>Phiên (Session)</strong> (lưu thông tin chung dài hạn như Session ID, chứng chỉ, bộ mật mã, Master Secret) với <strong>Kết nối (Connection)</strong> (1 phiên có thể gồm nhiều kết nối đóng–mở lại mà không cần bắt tay xác thực lại từ đầu)."
    ],
    "quickFormulas": "<table><thead><tr><th>Sự kiện tắc nghẽn TCP</th><th><code>ssthresh</code> mới</th><th><code>cwnd</code> mới (TCP Tahoe)</th><th><code>cwnd</code> mới (TCP Reno)</th></tr></thead><tbody><tr><td><strong>Hết giờ (Timeout)</strong></td><td>$\\text{cwnd}/2$</td><td>$1\\text{ MSS}$ (Slow Start)</td><td>$1\\text{ MSS}$ (Slow Start)</td></tr><tr><td><strong>3 Duplicate ACKs</strong></td><td>$\\text{cwnd}/2$</td><td>$1\\text{ MSS}$ (Slow Start)</td><td><code>ssthresh</code> (Fast Recovery)</td></tr></tbody></table><table><thead><tr><th>Giao thức</th><th>Thành phần cốt lõi cần nhớ</th><th>Điểm phân biệt với TCP</th></tr></thead><tbody><tr><td><strong>SCTP</strong></td><td>General Header <code>12 B</code> (<code>Verification Tag</code>, <code>CRC-32</code>); <code>TSN</code> (truyền) vs <code>SI/SSN</code> (luồng)</td><td>Bắt tay <strong>4 bước</strong> (<code>COOKIE</code>); đóng <strong>3 bước</strong> (<strong>không</strong> half-close)</td></tr><tr><td><strong>SSL/TLS</strong></td><td>4 giao thức con: <code>Handshake</code>, <code>ChangeCipherSpec</code>, <code>Alert</code>, <code>Record</code></td><td>Phân biệt <strong>Session</strong> (lưu Master Secret) vs <strong>Connection</strong></td></tr></tbody></table><p><strong>Cửa sổ gửi hiệu dụng:</strong> $W_{eff} = \\min(\\text{cwnd}, \\text{rwnd})$.</p>",
    "examTraps": [
      "Nhầm Slow Start tăng tuyến tính — thực tế Slow Start tăng <strong>hàm mũ</strong> (gấp đôi mỗi RTT), chỉ Congestion Avoidance mới tăng tuyến tính ($+1\\text{ MSS}$/RTT).",
      "Nhầm SCTP bắt tay 3 bước như TCP — SCTP dùng <strong>bắt tay 4 bước</strong> kèm <code>COOKIE</code> để chống tấn công SYN Flood.",
      "Nhầm SSL/TLS bảo vệ ở tầng Mạng như IPsec — SSL/TLS hoạt động phía trên TCP ở tầng Giao vận (end-to-end cho từng kết nối ứng dụng).",
      "Nhầm SCTP hỗ trợ đóng kết nối nửa-đóng (half-close) 4 bước như TCP — SCTP đóng liên kết bằng <strong>3 bước</strong> và <strong>không hỗ trợ half-close</strong>.",
      "Nhầm SSL/TLS chạy được trên UDP — theo MMT.pdf tr. 292, SSL/TLS yêu cầu tầng giao vận hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.",
      "Nhầm <strong>Session</strong> và <strong>Connection</strong> trong SSL là một — một <strong>Session</strong> có thể chứa nhiều <strong>Connection</strong> kế tiếp nhau dùng chung Master Secret."
    ],
    "quickChecks": [
      {
        "question": "Một kết nối <strong>TCP Reno</strong> có $\\text{MSS} = 1\\text{ KB}$, đang ở Congestion Avoidance với $\\text{cwnd} = 16\\text{ KB}$ ($\\text{rwnd} = 64\\text{ KB}$). Khi nhận được <strong>3 Duplicate ACKs</strong>, giá trị <code>ssthresh</code> và <code>cwnd</code> mới lần lượt là bao nhiêu?",
        "options": [
          "$\\text{ssthresh} = 8\\text{ KB},\\; \\text{cwnd} = 1\\text{ KB}$",
          "$\\text{ssthresh} = 8\\text{ KB},\\; \\text{cwnd} = 8\\text{ KB}$",
          "$\\text{ssthresh} = 16\\text{ KB},\\; \\text{cwnd} = 8\\text{ KB}$",
          "$\\text{ssthresh} = 8\\text{ KB},\\; \\text{cwnd} = 16\\text{ KB}$"
        ],
        "answerIndex": 1,
        "explanation": "Gặp 3 DupACKs, TCP Reno đặt $\\text{ssthresh} = \\text{cwnd}/2 = 8\\text{ KB}$ và giảm một nửa $\\text{cwnd} = \\text{ssthresh} = 8\\text{ KB}$ (chỉ TCP Tahoe hoặc Timeout mới kéo $\\text{cwnd} = 1\\text{ KB}$)."
      },
      {
        "question": "Đặc điểm nào sau đây thuộc về giao thức SCTP (Mục 6.4 Giáo trình MMT.pdf)?",
        "options": [
          "Hướng dòng byte không ranh giới, bắt tay 3 bước",
          "Bảo toàn ranh giới thông điệp, hỗ trợ multi-streaming, multi-homing và bắt tay 4 bước dùng COOKIE",
          "Không kết nối, không đảm bảo tin cậy như UDP",
          "Chỉ chạy ở tầng Liên kết dữ liệu"
        ],
        "answerIndex": 1,
        "explanation": "SCTP kết hợp truyền tin cậy và bảo toàn ranh giới thông điệp, hỗ trợ đa luồng/đa giao diện và dùng bắt tay 4 bước với <code>INIT-ACK</code> mang <code>COOKIE</code>."
      },
      {
        "question": "Trong giao thức SSL/TLS (MMT.pdf Mục 6.6), nhận định nào sau đây ĐÚNG về kiến trúc và hoạt động của SSL?",
        "options": [
          "SSL gồm 4 giao thức con (Handshake, ChangeCipherSpec, Alert, Record) và phân biệt rõ Phiên (Session) với Kết nối (Connection)",
          "SSL có thể chạy trực tiếp trên UDP để bảo vệ mọi gói tin không kết nối",
          "SSL chỉ có duy nhất giao thức Record để mã hóa dữ liệu",
          "Trong SSL, mỗi kết nối mới bắt buộc phải tạo một chứng chỉ số hoàn toàn mới"
        ],
        "answerIndex": 0,
        "explanation": "Kiến trúc SSL gồm 4 giao thức con (<code>Handshake</code>, <code>ChangeCipherSpec</code>, <code>Alert</code>, <code>Record</code>), chạy trên tầng giao vận hướng kết nối (TCP) và tách bạch Session với Connection."
      },
      {
        "question": "Trong một kết nối TCP, cửa sổ tắc nghẽn $\\text{cwnd} = 4000\\text{ byte}$, cửa sổ nhận $\\text{rwnd} = 5000\\text{ byte}$. Bên gửi đã truyền $2000\\text{ byte}$ chưa được xác nhận (ACK). Bên gửi được phép truyền thêm tối đa bao nhiêu byte nữa?",
        "options": [
          "$2000\\text{ byte}$",
          "$3000\\text{ byte}$",
          "$4000\\text{ byte}$",
          "$5000\\text{ byte}$"
        ],
        "answerIndex": 0,
        "explanation": "Cửa sổ gửi hiệu dụng $W_{eff} = \\min(\\text{cwnd}, \\text{rwnd}) = \\min(4000, 5000) = 4000\\text{ byte}$. Vì đã có $2000\\text{ byte}$ đang bay chưa ACK nên chỉ được gửi thêm tối đa $4000 - 2000 = 2000\\text{ byte}$."
      }
    ]
  }
];
