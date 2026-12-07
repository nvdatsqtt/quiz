/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 5 (8 chuyên đề).
 * Chủ đề 5: Tầng Ứng dụng & Lập trình Socket.
 */

export const CH5_TOPICS = [
  {
    topic: "Kiến trúc ứng dụng",
    order: 1,
    inheritsFrom: "Chặng 1 & 4: Mô hình Client–Server/P2P và Số cổng TCP/UDP.",
    corePrinciples: [
      "Một máy chủ chạy đồng thời nhiều dịch vụ (như HTTP và FTP) trên cùng địa chỉ IP phân biệt yêu cầu thuộc dịch vụ nào dựa vào <strong>số cổng đích (Destination Port)</strong>.",
      "Nhớ chính xác cặp Giao thức — Cổng mặc định — Giao vận nền là yêu cầu bắt buộc của Chương 5: HTTP (80/TCP), HTTPS (443/TCP), FTP (21 điều khiển & 20 dữ liệu Active/TCP), SSH (22/TCP), TELNET (23/TCP), SMTP (25/TCP), DNS (53/UDP & TCP), DHCP (67 server & 68 client/UDP), POP3 (110/TCP), IMAP4 (143/TCP).",
      "Bài toán thời gian phân phối tệp kích thước $F$ tới $N$ máy khách (băng thông tải lên máy chủ $u_s$, tải xuống thấp nhất $d_{min}$, tổng tải lên các peer $\\sum u_i$): Client–Server bị chặn bởi $N \\cdot F / u_s$, còn P2P phân tán tải lên nên mở rộng tốt hơn nhiều.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Mô hình phân phối tệp $F$ tới $N$ máy</th><th>Công thức thời gian tối thiểu</th></tr></thead><tbody>" +
      "<tr><td>Client–Server</td><td>$D_{CS} \\ge \\max\\left(\\frac{NF}{u_s},\\; \\frac{F}{d_{min}}\\right)$</td></tr>" +
      "<tr><td>P2P</td><td>$D_{P2P} \\ge \\max\\left(\\frac{F}{u_s},\\; \\frac{F}{d_{min}},\\; \\frac{NF}{u_s + \\sum u_i}\\right)$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm cổng SMTP (25) với POP3 (110) hoặc SSH (22) với Telnet (23).",
    ],
  },
  {
    topic: "Web và HTTP",
    order: 2,
    inheritsFrom: "Chặng 4: Bắt tay 3 bước TCP ($1\\text{ RTT}$) và luồng byte.",
    corePrinciples: [
      "Trình duyệt Web (Giáo trình MTA/Slide 13 Ch05) gồm 3 thành phần: Bộ điều khiển (Controller), Giao thức khách (Client Protocols — HTTP/FTP) và Bộ thông dịch (Interpreters — HTML/CSS/JS). Tài liệu Web chia 3 loại: Tĩnh (Static — lưu sẵn), Động (Dynamic — sinh tại Server khi có yêu cầu), Chủ động (Active — chạy mã tại Browser/Client).",
      "HTTP là giao thức không trạng thái (Stateless) chạy trên TCP cổng 80 (HTTPS cổng 443). Phương thức <code>GET</code> lấy tài nguyên, <code>POST</code> gửi dữ liệu biểu mẫu lên máy chủ xử lý, <code>HEAD</code> chỉ lấy tiêu đề.",
      "Kết nối HTTP/1.0 Non-persistent mở một kết nối TCP riêng cho mỗi đối tượng ($2\\text{ RTT}$ cho mỗi đối tượng nếu nối tiếp). Kết nối HTTP/1.1 Persistent (mặc định) dùng lại 1 kết nối TCP chung ($1\\text{ RTT}$ bắt tay + $1\\text{ RTT}$ lấy HTML + $1\\text{ RTT}$/đối tượng nếu không pipeline, hoặc gộp $1\\text{ RTT}$ chung nếu có pipeline). Lưu ý: mỗi đối tượng vẫn cần 1 Request và 1 Response (1 HTML + 4 ảnh = 5 cặp = 10 thông điệp!).",
      "Nhóm mã trạng thái HTTP: <code>2xx</code> (Thành công — 200 OK), <code>3xx</code> (Chuyển hướng / Cache hợp lệ — 301, 304 Not Modified), <code>4xx</code> (Lỗi phía Client — 400, 403, 404 Not Found), <code>5xx</code> (Lỗi phía Server — 500, 503). Cookie giúp duy trì trạng thái phiên làm việc; Web Cache (Proxy) dùng <code>If-Modified-Since</code> để tiết kiệm băng thông.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Chế độ HTTP (1 HTML + $k$ ảnh nhỏ, bỏ qua truyền tệp)</th><th>Tổng số RTT tối thiểu</th></tr></thead><tbody>" +
      "<tr><td>Non-persistent (tuần tự, 1 TCP/lần)</td><td>$2(1 + k)\\text{ RTT}$</td></tr>" +
      "<tr><td>Persistent không Pipeline</td><td>$1\\text{ (TCP)} + 1\\text{ (HTML)} + k\\text{ (ảnh)} = (2 + k)\\text{ RTT}$</td></tr>" +
      "<tr><td>Persistent có Pipeline</td><td>$1\\text{ (TCP)} + 1\\text{ (HTML)} + 1\\text{ (gửi loạt ảnh)} = 3\\text{ RTT}$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm số thông điệp HTTP (Request + Response $= 2 \\times \\text{số đối tượng}$) với số kết nối TCP (Persistent chỉ cần 1 kết nối TCP nhưng vẫn gửi đủ từng cặp Request/Response!).",
      "Nhầm mã <code>4xx</code> (lỗi client) với <code>5xx</code> (lỗi server).",
    ],
  },
  {
    topic: "DNS",
    order: 3,
    inheritsFrom: "UDP cổng 53, IPv4/IPv6 và kiến trúc phân cấp.",
    corePrinciples: [
      "DNS phân giải tên miền sang địa chỉ IP (và ngược lại) theo cấu trúc cây phân cấp 3 lớp máy chủ: <strong>Root DNS → TLD DNS (.vn, .com, .edu) → Authoritative DNS</strong>. Tên miền đọc từ phải sang trái theo cấp giảm dần; mỗi nhãn tối đa 63 ký tự, toàn tên tối đa 255 byte.",
      "Phân giải Đệ quy (Recursive — máy khách hỏi Local DNS, Local DNS lo đi tìm trọn gói) vs Phân giải Lặp (Iterative — Local DNS tự lần lượt hỏi Root → TLD → Authoritative theo địa chỉ giới thiệu). Bản ghi DNS được lưu đệm (Cache) theo thời gian <code>TTL</code>; Bộ nhớ đệm âm (Negative Caching) lưu tạm kết quả không tồn tại (<code>NXDOMAIN</code>).",
      "Các loại bản ghi tài nguyên (RR): <code>A</code> (tên → IPv4), <code>AAAA</code> (tên → IPv6), <code>CNAME</code> (tên bí danh → tên chính tắc), <code>MX</code> (máy chủ nhận thư của miền), <code>NS</code> (máy chủ DNS có thẩm quyền của miền), <code>PTR</code> (phân giải ngược IP → tên miền dùng <code>in-addr.arpa</code> đảo thứ tự 4 octet IPv4).",
      "Thông điệp đáp ứng DNS ngoài Header và Question chứa 3 phần bản ghi: <strong>Answer</strong> (câu trả lời), <strong>Authority</strong> (máy chủ NS có thẩm quyền), <strong>Additional</strong> (thông tin phụ trợ như IP của NS/MX). Máy chủ Primary lưu bản gốc vùng (zone file), máy chủ Secondary đồng bộ bản sao từ Primary qua Zone Transfer (TCP cổng 53).",
    ],
    quickFormulas:
      "<p><strong>Phân giải ngược IPv4 (PTR):</strong> Đảo ngược 4 octet rồi gắn <code>.in-addr.arpa</code>.<br/>Ví dụ: <code>192.168.10.25</code> → <code>25.10.168.192.in-addr.arpa</code>.</p>" +
      "<p><strong>Thứ tự hỏi lặp chưa có cache:</strong> <code>Local DNS</code> → <code>Root</code> → <code>TLD</code> → <code>Authoritative</code>.</p>",
    examTraps: [
      "Quên đảo thứ tự 4 octet khi viết tên phân giải ngược <code>in-addr.arpa</code> (hoặc nhầm với <code>ip6.arpa</code> của IPv6).",
      "Nhầm DNS chỉ dùng UDP — DNS dùng TCP khi cờ cắt cụt <code>TC = 1</code>, khi truyền vùng (Zone Transfer) hoặc tùy chọn của client/server.",
    ],
  },
  {
    topic: "Thư điện tử",
    order: 4,
    inheritsFrom: "DNS bản ghi MX và giao thức TCP.",
    corePrinciples: [
      "Kiến trúc hệ thống Email chuẩn gồm 3 thành phần: <strong>UA (User Agent</strong> — phần mềm đọc/soạn thư như Outlook/Webmail), <strong>MTA (Mail Transfer Agent</strong> — máy chủ chuyển tiếp thư dùng SMTP), và <strong>MAA (Message Access Agent</strong> — dịch vụ lấy thư về hộp thư người dùng bằng POP3/IMAP4).",
      "<strong>SMTP (TCP cổng 25)</strong> là giao thức <strong>đẩy (Push)</strong> dùng để gửi thư từ máy khách lên máy chủ gửi và chuyển tiếp giữa các máy chủ thư (MTA ↔ MTA). Tiêu chuẩn <strong>MIME</strong> mở rộng SMTP để đính kèm tệp nhị phân, ảnh và ký tự không phải ASCII (tiếng Việt UTF-8).",
      "Truy cập hộp thư nhận dùng giao thức <strong>kéo (Pull)</strong>: <strong>POP3 (cổng 110)</strong> tải thư về máy cục bộ (có tùy chọn giữ/xóa trên server nhưng không đồng bộ thư mục/trạng thái giữa nhiều thiết bị); <strong>IMAP4 (cổng 143)</strong> giữ thư trên máy chủ và đồng bộ hóa thư mục, trạng thái đã đọc trên mọi thiết bị.",
    ],
    quickFormulas:
      "<p><strong>Luồng đi 1 bức thư chuẩn:</strong> <code>Người gửi (UA)</code> —[SMTP/HTTPS]→ <code>Mail Server gửi (MTA)</code> —[SMTP:25]→ <code>Mail Server nhận (MTA)</code> —[POP3:110 / IMAP4:143 / HTTPS]→ <code>Người nhận (UA)</code>.</p>",
    examTraps: [
      "Nhầm SMTP dùng để lấy thư từ hộp thư nhận về máy người dùng — SMTP chỉ dùng để <strong>đẩy thư đi</strong>; lấy thư về phải dùng POP3, IMAP4 hoặc HTTPS (Webmail).",
    ],
  },
  {
    topic: "FTP",
    order: 5,
    inheritsFrom: "TCP và kiến trúc Client–Server có trạng thái.",
    corePrinciples: [
      "FTP (File Transfer Protocol) chạy trên TCP và sử dụng <strong>điều khiển ngoài băng (Out-of-band control)</strong> bằng 2 kết nối TCP tách biệt: Kết nối Điều khiển (Control — cổng <code>21</code>, giữ suốt phiên đăng nhập) và Kết nối Dữ liệu (Data — mở mới cho mỗi lần truyền tệp/danh sách thư mục).",
      "FTP là giao thức <strong>có trạng thái (Stateful)</strong> vì máy chủ phải lưu thư mục hiện hành và trạng thái xác thực của từng phiên.",
      "Phân biệt 2 chế độ dữ liệu: Trong <strong>Active FTP</strong>, máy chủ chủ động mở kết nối dữ liệu từ cổng <code>20</code> tới cổng của máy khách (dễ bị tường lửa/NAT phía client chặn); trong <strong>Passive FTP (PASV)</strong>, máy khách chủ động mở kết nối dữ liệu tới một cổng tạm do máy chủ thông báo (thân thiện với NAT/Firewall).",
    ],
    quickFormulas:
      "<p><strong>Hai kênh FTP (TCP):</strong> Kênh lệnh <code>Port 21</code> (duy trì suốt phiên) | Kênh dữ liệu <code>Port 20</code> (chỉ phía server trong <strong>Active Mode</strong>; Passive Mode dùng cổng tạm &gt; 1023).</p>",
    examTraps: [
      "Khẳng định cứng rằng FTP luôn dùng cổng 20 cho mọi chế độ — cổng 20 chỉ là cổng nguồn phía máy chủ trong <strong>Active FTP</strong>.",
    ],
  },
  {
    topic: "DHCP",
    order: 6,
    inheritsFrom: "Chặng 3: IPv4, Subnet Mask, Gateway và UDP.",
    corePrinciples: [
      "DHCP (Dynamic Host Configuration Protocol) chạy ở tầng Ứng dụng trên nền <strong>UDP (Server cổng 67, Client cổng 68)</strong>, giúp tự động cấp phát 4 thông số mạng thiết yếu: Địa chỉ IP, Mặt nạ mạng con (Subnet Mask), Cổng mặc định (Default Gateway) và Máy chủ DNS.",
      "Chu trình cấp phát 4 bước <strong>DORA</strong> (Discover → Offer → Request → ACK) kèm thời hạn thuê địa chỉ (Lease Time) để thu hồi và tái sử dụng IP khi thiết bị rời mạng.",
    ],
    quickFormulas:
      "<p><strong>Ghi nhớ DHCP:</strong> Giao vận <code>UDP 67/68</code> | Quy trình <code>D-O-R-A</code> | Cấp: <code>IP + Mask + Gateway + DNS</code>.</p>",
    examTraps: [
      "Nhầm DHCP chạy trên TCP — vì máy khách mới vào mạng chưa có địa chỉ IP nên không thể bắt tay 3 bước TCP, bắt buộc phải dùng UDP Broadcast.",
    ],
  },
  {
    topic: "TELNET và SSH",
    order: 7,
    inheritsFrom: "TCP và mật mã hóa kênh truyền.",
    corePrinciples: [
      "TELNET (TCP cổng <code>23</code>) cho phép truy cập dòng lệnh từ xa nhưng truyền toàn bộ dữ liệu (bao gồm tên đăng nhập và mật khẩu) ở dạng <strong>văn bản rõ (plaintext)</strong> nên rất dễ bị nghe lén bằng Wireshark.",
      "SSH (Secure Shell — TCP cổng <code>22</code>) thay thế an toàn cho Telnet bằng cách mã hóa toàn bộ phiên làm việc, xác thực máy chủ/người dùng bằng mật mã khóa công khai và đảm bảo toàn vẹn dữ liệu.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Giao thức</th><th>Cổng TCP</th><th>Mã hóa kênh truyền</th><th>Khuyến nghị thực tế</th></tr></thead><tbody>" +
      "<tr><td>TELNET</td><td><code>23</code></td><td>Không (bản rõ)</td><td>Không dùng trên mạng sản xuất</td></tr>" +
      "<tr><td>SSH</td><td><code>22</code></td><td><strong>Có</strong> (mã hóa &amp; toàn vẹn)</td><td>Tiêu chuẩn quản trị từ xa</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Đảo nhầm số cổng giữa SSH (22) và Telnet (23).",
    ],
  },
  {
    topic: "Lập trình socket",
    order: 8,
    inheritsFrom: "Chặng 4: Socket TCP (4-tuple) và Socket UDP (2-tuple).",
    corePrinciples: [
      "Socket là giao diện lập trình (API) giữa tầng Ứng dụng và tầng Giao vận do Hệ điều hành cung cấp.",
      "Trình tự chuẩn của <strong>TCP Server</strong>: <code>socket(SOCK_STREAM)</code> → <code>bind()</code> (gắn IP/Port) → <code>listen()</code> (chờ kết nối) → <code>accept()</code> (chấp nhận và tạo <strong>socket kết nối mới riêng biệt</strong> cho từng client) → <code>recv()/send()</code> → <code>close()</code>. <strong>TCP Client</strong> chỉ cần <code>socket()</code> → <code>connect()</code> → <code>send()/recv()</code>.",
      "<strong>UDP Server</strong> (<code>SOCK_DGRAM</code>) không gọi <code>listen()</code> hay <code>accept()</code>: chỉ cần <code>socket()</code> → <code>bind()</code> → dùng <code>recvfrom()</code> / <code>sendto()</code> kèm địa chỉ nguồn/đích trên từng gói tin độc lập.",
    ],
    quickFormulas:
      "<p><strong>TCP Server:</strong> <code>socket() → bind() → listen() → accept() → recv/send() → close()</code></p>" +
      "<p><strong>UDP Server:</strong> <code>socket() → bind() → recvfrom/sendto() → close()</code> (KHÔNG có <code>listen/accept/connect</code> bắt buộc).</p>",
    examTraps: [
      "Nhầm TCP Server chỉ dùng 1 socket duy nhất cho mọi client — socket ở <code>listen()</code> là Welcoming Socket, còn mỗi lệnh <code>accept()</code> trả về một Connection Socket riêng.",
    ],
  },
];
