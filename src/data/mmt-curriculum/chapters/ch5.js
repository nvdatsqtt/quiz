/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 5 (8 chuyên đề).
 * Chủ đề 5: Tầng Ứng dụng & Lập trình Socket.
 */

export const CH5_TOPICS = [
  {
    topic: "Kiến trúc ứng dụng",
    diagramKey: "client_server_vs_p2p",
    order: 1,
    inheritsFrom: "Chặng 1 & 4: Mô hình Client–Server/P2P và Số cổng TCP/UDP.",
    contextIntro:
      "Mọi lý thuyết ở các tầng dưới cuối cùng đều phục vụ cho các ứng dụng người dùng hằng ngày như lướt Web, gửi mail, tải tệp hay xem phim trực tuyến. Chuyên đề mở đầu Chặng 5 hệ thống hóa toàn bộ <strong>bảng ánh xạ Giao thức – Cổng – TCP/UDP</strong> và so sánh toán học tốc độ phân phối tệp giữa <strong>Client–Server và P2P</strong> để làm nền cho toàn bộ chương.",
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
      "Nhầm mô hình Client–Server luôn nhanh hơn P2P khi số máy tải $N$ rất lớn — băng thông tải lên của 1 máy chủ ($u_s$) nhanh chóng bị nghẽn, khiến thời gian phân phối tăng tuyến tính theo $N \\cdot F / u_s$.",
    ],
    quickChecks: [
      {
        question: "Một máy chủ chạy cả Web (HTTP) và truyền tệp (FTP) trên cùng một địa chỉ IP. Máy chủ phân biệt yêu cầu gửi tới dịch vụ nào dựa vào thông tin gì?",
        options: ["Địa chỉ MAC nguồn", "Số cổng đích (Destination Port)", "Trường TTL của IPv4", "Tên miền DNS gốc"],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ: Máy chủ phân biệt nhiều dịch vụ chạy trên cùng 1 IP dựa vào số cổng đích (HTTP = 80, FTP = 21).",
      },
      {
        question: "Cặp giao thức và cổng mặc định nào sau đây ĐÚNG hoàn toàn?",
        options: [
          "HTTP: 80, HTTPS: 443, SSH: 22, DNS: 53",
          "HTTP: 21, HTTPS: 443, SSH: 23, DNS: 53",
          "SMTP: 110, POP3: 25, FTP: 22, SSH: 21",
          "DHCP: 80, HTTP: 67, DNS: 143, IMAP4: 53",
        ],
        answerIndex: 0,
        explanation: "Cổng chuẩn: HTTP (80), HTTPS (443), SSH (22), DNS (53); còn Telnet (23), SMTP (25), POP3 (110), IMAP4 (143).",
      },
    ],
  },
  {
    topic: "Web và HTTP",
    diagramKey: "http_rtt_timeline",
    images: [{"url":"/images/questions/mmt/wireshark_tcp_http_post.webp","caption":"Dấu vết Wireshark phân tích thông điệp HTTP POST chạy trên TCP","placement":"question"}],
    order: 2,
    inheritsFrom: "Chặng 4: Bắt tay 3 bước TCP ($1\\text{ RTT}$) và luồng byte.",
    contextIntro:
      "Mỗi khi bạn mở một trang Web có nhiều hình ảnh, trình duyệt phải mở kết nối TCP và trao đổi hàng loạt thông điệp <strong>HTTP</strong>. Việc hiểu sự khác nhau giữa <strong>Non-persistent và Persistent</strong>, vai trò của Cookie/Web Cache cùng các nhóm mã trạng thái <code>2xx–5xx</code> giúp bạn tính chính xác số RTT tải trang và giải thích cách Web hiện đại tối ưu tốc độ.",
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
    quickChecks: [
      {
        question: "Tính nhanh theo bảng Mục 2: Tải trang gồm $1$ HTML và $3$ ảnh nhỏ trên cùng server bằng <strong>HTTP/1.1 Persistent không Pipeline</strong> cần tối thiểu bao nhiêu RTT và tổng cộng bao nhiêu thông điệp HTTP?",
        options: [
          "$5\\text{ RTT}$ và $8$ thông điệp (4 Request + 4 Response)",
          "$8\\text{ RTT}$ và $4$ thông điệp",
          "$3\\text{ RTT}$ và $2$ thông điệp",
          "$4\\text{ RTT}$ và $5$ thông điệp",
        ],
        answerIndex: 0,
        explanation: "Persistent không Pipeline: $(2 + k)\\text{ RTT} = 2 + 3 = 5\\text{ RTT}$; $4$ đối tượng cần $4$ Request + $4$ Response $= 8$ thông điệp.",
      },
      {
        question: "Nhóm mã trạng thái HTTP <code>4xx</code> và <code>5xx</code> lần lượt biểu thị điều gì?",
        options: [
          "Thành công và Chuyển hướng",
          "Lỗi phía Client (ví dụ 404) và Lỗi phía Server (ví dụ 500)",
          "Lỗi phía Server và Lỗi phía Client",
          "Cache hợp lệ và Hết thời gian kết nối",
        ],
        answerIndex: 1,
        explanation: "Mục 1 & 3: <code>2xx</code> Thành công, <code>3xx</code> Chuyển hướng/Cache (304), <code>4xx</code> Lỗi Client, <code>5xx</code> Lỗi Server.",
      },
    ],
  },
  {
    topic: "DNS",
    diagramKey: "dns_hierarchy_resolution",
    images: [{"url":"/images/questions/mmt/dns_nslookup_example.webp","caption":"Kết quả lệnh nslookup minh họa phân giải tên miền DNS thực tế","placement":"question"}],
    order: 3,
    inheritsFrom: "UDP cổng 53, IPv4/IPv6 và kiến trúc phân cấp.",
    contextIntro:
      "Con người dễ nhớ tên miền như <code>vnexpress.net</code> nhưng Router và máy tính chỉ định tuyến bằng địa chỉ IP khô khan. <strong>DNS</strong> đóng vai trò 'danh bạ toàn cầu' phân cấp gồm Root → TLD → Authoritative để dịch tên miền sang IP cực nhanh mà không bị quá tải. Học xong bài này, bạn sẽ nắm chắc truy vấn đệ quy/lặp, các bản ghi <code>A, AAAA, CNAME, MX, NS, PTR</code> và mẹo đảo octet.",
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
    quickChecks: [
      {
        question: "Áp dụng quy tắc Mục 2: Tên miền phân giải ngược (PTR) cho địa chỉ IPv4 <code>10.20.30.40</code> viết đúng là gì?",
        options: [
          "<code>10.20.30.40.in-addr.arpa</code>",
          "<code>40.30.20.10.in-addr.arpa</code>",
          "<code>40.30.20.10.ip6.arpa</code>",
          "<code>10.20.30.40.ptr.dns</code>",
        ],
        answerIndex: 1,
        explanation: "Phân giải ngược IPv4 phải đảo ngược thứ tự 4 octet rồi gắn <code>.in-addr.arpa</code> ⇒ <code>40.30.20.10.in-addr.arpa</code>.",
      },
      {
        question: "Bản ghi DNS nào dùng để ánh xạ tên miền sang máy chủ nhận thư điện tử (Mail Server)?",
        options: ["Bản ghi <code>A</code>", "Bản ghi <code>CNAME</code>", "Bản ghi <code>MX</code>", "Bản ghi <code>PTR</code>"],
        answerIndex: 2,
        explanation: "Mục 1: <code>A</code> (IPv4), <code>AAAA</code> (IPv6), <code>CNAME</code> (bí danh), <code>MX</code> (Mail Server), <code>NS</code> (DNS thẩm quyền), <code>PTR</code> (ngược).",
      },
    ],
  },
  {
    topic: "Thư điện tử",
    diagramKey: "email_ftp_architecture",
    order: 4,
    inheritsFrom: "DNS bản ghi MX và giao thức TCP.",
    contextIntro:
      "Khác với trang Web bạn bấm là mở ngay, gửi một bức thư điện tử không yêu cầu máy tính người nhận phải đang bật lúc đó — bức thư cần đi qua các 'bưu cục trung gian' (Mail Server). Chuyên đề này làm rõ sự phối hợp giữa <strong>SMTP (đẩy thư đi)</strong>, <strong>MIME (đính kèm tệp)</strong> và <strong>POP3/IMAP4 (kéo thư về)</strong> trong kiến trúc Email hoàn chỉnh.",
    corePrinciples: [
      "Kiến trúc hệ thống Email chuẩn gồm 3 thành phần: <strong>UA (User Agent</strong> — phần mềm đọc/soạn thư như Outlook/Webmail), <strong>MTA (Mail Transfer Agent</strong> — máy chủ chuyển tiếp thư dùng SMTP), và <strong>MAA (Message Access Agent</strong> — dịch vụ lấy thư về hộp thư người dùng bằng POP3/IMAP4).",
      "<strong>SMTP (TCP cổng 25)</strong> là giao thức <strong>đẩy (Push)</strong> dùng để gửi thư từ máy khách lên máy chủ gửi và chuyển tiếp giữa các máy chủ thư (MTA ↔ MTA). Tiêu chuẩn <strong>MIME</strong> mở rộng SMTP để đính kèm tệp nhị phân, ảnh và ký tự không phải ASCII (tiếng Việt UTF-8).",
      "Truy cập hộp thư nhận dùng giao thức <strong>kéo (Pull)</strong>: <strong>POP3 (cổng 110)</strong> tải thư về máy cục bộ (có tùy chọn giữ/xóa trên server nhưng không đồng bộ thư mục/trạng thái giữa nhiều thiết bị); <strong>IMAP4 (cổng 143)</strong> giữ thư trên máy chủ và đồng bộ hóa thư mục, trạng thái đã đọc trên mọi thiết bị.",
    ],
    quickFormulas:
      "<p><strong>Luồng đi 1 bức thư chuẩn:</strong> <code>Người gửi (UA)</code> —[SMTP/HTTPS]→ <code>Mail Server gửi (MTA)</code> —[SMTP:25]→ <code>Mail Server nhận (MTA)</code> —[POP3:110 / IMAP4:143 / HTTPS]→ <code>Người nhận (UA)</code>.</p>",
    examTraps: [
      "Nhầm SMTP dùng để lấy thư từ hộp thư nhận về máy người dùng — SMTP chỉ dùng để <strong>đẩy thư đi</strong>; lấy thư về phải dùng POP3, IMAP4 hoặc HTTPS (Webmail).",
      "Nhầm POP3 đồng bộ trạng thái đã đọc/thư mục giữa điện thoại và laptop giống IMAP4 — chỉ có <strong>IMAP4</strong> (cổng 143) giữ thư và đồng bộ đầy đủ trên máy chủ.",
    ],
    quickChecks: [
      {
        question: "Theo luồng đi bức thư ở Mục 2, giao thức nào dùng để <strong>đẩy thư</strong> giữa các máy chủ thư (MTA ↔ MTA)?",
        options: ["POP3 (cổng 110)", "IMAP4 (cổng 143)", "SMTP (cổng 25)", "FTP (cổng 21)"],
        answerIndex: 2,
        explanation: "SMTP (cổng 25) là giao thức đẩy thư (Push) giữa các MTA; POP3/IMAP4 là giao thức kéo thư (Pull) về hộp thư người nhận.",
      },
      {
        question: "Ưu điểm chính của IMAP4 so với POP3 khi người dùng đọc thư trên nhiều thiết bị (điện thoại + laptop) là gì?",
        options: [
          "IMAP4 chạy trên UDP nên nhanh hơn",
          "IMAP4 giữ thư trên máy chủ và đồng bộ thư mục, trạng thái đã đọc giữa các thiết bị",
          "IMAP4 tự động xóa thư trên máy chủ ngay sau khi tải",
          "IMAP4 thay thế hoàn toàn SMTP khi gửi thư đi",
        ],
        answerIndex: 1,
        explanation: "Mục 1: POP3 thiên về tải về cục bộ không đồng bộ thư mục/trạng thái; IMAP4 đồng bộ trạng thái trên máy chủ.",
      },
    ],
  },
  {
    topic: "FTP",
    diagramKey: "email_ftp_architecture",
    order: 5,
    inheritsFrom: "TCP và kiến trúc Client–Server có trạng thái.",
    contextIntro:
      "Khi truyền các tệp lớn hai chiều giữa máy trạm và máy chủ, <strong>FTP</strong> tách hẳn kênh gửi lệnh (đăng nhập, chuyển thư mục) khỏi kênh truyền dữ liệu tệp để dễ kiểm soát và ngắt truyền kịp thời. Hiểu rõ kiến trúc <strong>2 kết nối TCP (ngoài băng)</strong> và sự khác nhau giữa <strong>Active vs Passive mode</strong> sẽ giúp bạn tránh bẫy về cổng 20/21 và lỗi tường lửa/NAT.",
    corePrinciples: [
      "FTP (File Transfer Protocol) chạy trên TCP và sử dụng <strong>điều khiển ngoài băng (Out-of-band control)</strong> bằng 2 kết nối TCP tách biệt: Kết nối Điều khiển (Control — cổng <code>21</code>, giữ suốt phiên đăng nhập) và Kết nối Dữ liệu (Data — mở mới cho mỗi lần truyền tệp/danh sách thư mục).",
      "FTP là giao thức <strong>có trạng thái (Stateful)</strong> vì máy chủ phải lưu thư mục hiện hành và trạng thái xác thực của từng phiên.",
      "Phân biệt 2 chế độ dữ liệu: Trong <strong>Active FTP</strong>, máy chủ chủ động mở kết nối dữ liệu từ cổng <code>20</code> tới cổng của máy khách (dễ bị tường lửa/NAT phía client chặn); trong <strong>Passive FTP (PASV)</strong>, máy khách chủ động mở kết nối dữ liệu tới một cổng tạm do máy chủ thông báo (thân thiện với NAT/Firewall).",
    ],
    quickFormulas:
      "<p><strong>Hai kênh FTP (TCP):</strong> Kênh lệnh <code>Port 21</code> (duy trì suốt phiên) | Kênh dữ liệu <code>Port 20</code> (chỉ phía server trong <strong>Active Mode</strong>; Passive Mode dùng cổng tạm &gt; 1023).</p>",
    examTraps: [
      "Khẳng định cứng rằng FTP luôn dùng cổng 20 cho mọi chế độ — cổng 20 chỉ là cổng nguồn phía máy chủ trong <strong>Active FTP</strong>.",
      "Nhầm FTP là giao thức không trạng thái (Stateless) như HTTP — FTP phải nhớ trạng thái đăng nhập và thư mục hiện hành của từng phiên nên là <strong>Stateful</strong>.",
    ],
    quickChecks: [
      {
        question: "Vì sao FTP được gọi là giao thức điều khiển ngoài băng (Out-of-band control)?",
        options: [
          "Vì FTP chạy hoàn toàn trên giao thức UDP",
          "Vì FTP tách riêng kết nối TCP điều khiển (cổng 21) và kết nối TCP truyền dữ liệu",
          "Vì FTP không lưu trạng thái thư mục hiện hành",
          "Vì FTP truyền dữ liệu bằng sóng hồng ngoại",
        ],
        answerIndex: 1,
        explanation: "Mục 1: FTP dùng 2 kết nối TCP độc lập — kênh lệnh cổng 21 duy trì suốt phiên và kênh dữ liệu mở riêng khi truyền tệp.",
      },
      {
        question: "Chế độ FTP nào thân thiện với NAT/Firewall phía Client vì chính Client chủ động mở kết nối dữ liệu tới cổng tạm của Server?",
        options: ["Active FTP", "Passive FTP (PASV)", "Stateless FTP", "Broadcast FTP"],
        answerIndex: 1,
        explanation: "Mục 1–3: Trong Passive FTP, Client chủ động kết nối tới cổng tạm của Server; còn cổng 20 chỉ dùng phía Server ở Active FTP.",
      },
    ],
  },
  {
    topic: "DHCP",
    diagramKey: "dhcp_dora_arp",
    order: 6,
    inheritsFrom: "Chặng 3: IPv4, Subnet Mask, Gateway và UDP.",
    contextIntro:
      "Thử tưởng tượng bạn phải tự gõ tay IP, Subnet Mask, Gateway và DNS mỗi khi bước vào quán cà phê hay lớp học mới — vừa chậm vừa dễ trùng IP. <strong>DHCP</strong> tự động hóa hoàn toàn việc đó chỉ trong vài mili-giây bằng chu trình <strong>DORA</strong> trên nền UDP Broadcast. Bài học giúp bạn nắm chắc cặp cổng <code>67/68</code>, 4 thông số cấp phát và khái niệm thời hạn thuê (Lease Time).",
    corePrinciples: [
      "DHCP (Dynamic Host Configuration Protocol) chạy ở tầng Ứng dụng trên nền <strong>UDP (Server cổng 67, Client cổng 68)</strong>, giúp tự động cấp phát 4 thông số mạng thiết yếu: Địa chỉ IP, Mặt nạ mạng con (Subnet Mask), Cổng mặc định (Default Gateway) và Máy chủ DNS.",
      "Chu trình cấp phát 4 bước <strong>DORA</strong> (Discover → Offer → Request → ACK) kèm thời hạn thuê địa chỉ (Lease Time) để thu hồi và tái sử dụng IP khi thiết bị rời mạng.",
      "Nếu máy chủ DHCP nằm ở mạng con khác, Router biên đóng vai trò <strong>DHCP Relay Agent</strong> chuyển tiếp bản tin quảng bá Discover/Request thành gói Unicast gửi thẳng tới DHCP Server (vì mặc định Router chặn Broadcast).",
    ],
    quickFormulas:
      "<p><strong>Ghi nhớ DHCP:</strong> Giao vận <code>UDP 67/68</code> | Quy trình <code>D-O-R-A</code> | Cấp: <code>IP + Mask + Gateway + DNS</code>.</p>",
    examTraps: [
      "Nhầm DHCP chạy trên TCP — vì máy khách mới vào mạng chưa có địa chỉ IP nên không thể bắt tay 3 bước TCP, bắt buộc phải dùng UDP Broadcast.",
      "Đảo nhầm cổng Server (<code>67</code>) với cổng Client (<code>68</code>) trong DHCP, hoặc quên rằng máy chủ DHCP khác mạng con cần có DHCP Relay Agent.",
    ],
    quickChecks: [
      {
        question: "Theo Mục 2, DHCP chạy trên giao thức giao vận và cặp cổng mặc định nào?",
        options: ["TCP 20/21", "UDP 67 (Server) / 68 (Client)", "TCP 80/443", "UDP 53"],
        answerIndex: 1,
        explanation: "DHCP dùng UDP (Server cổng 67, Client cổng 68) để máy mới vào mạng chưa có IP có thể gửi quảng bá Discover.",
      },
      {
        question: "Bốn thông số mạng thiết yếu mà máy chủ DHCP thường cấp tự động cho máy trạm mới gồm những gì?",
        options: [
          "Địa chỉ IP, Subnet Mask, Default Gateway và máy chủ DNS",
          "Địa chỉ MAC, tốc độ quạt CPU, mật khẩu BIOS và DNS",
          "Bảng định tuyến BGP, khóa RSA, VLAN ID và MTU",
          "Chỉ cấp duy nhất địa chỉ IP, các thông số khác phải gõ tay",
        ],
        answerIndex: 0,
        explanation: "Mục 1–2: DHCP cấp trọn bộ 4 thông số: IP + Mask + Default Gateway + DNS Server.",
      },
    ],
  },
  {
    topic: "TELNET và SSH",
    order: 7,
    inheritsFrom: "TCP và mật mã hóa kênh truyền.",
    contextIntro:
      "Quản trị viên mạng thường xuyên phải đăng nhập từ xa vào Switch, Router hoặc máy chủ Linux đặt ở phòng máy cách hàng trăm kilômét. Trước đây <strong>TELNET</strong> làm việc này nhưng để lộ nguyên mật khẩu dạng văn bản rõ trên đường dây, dẫn tới sự ra đời của <strong>SSH</strong> mã hóa toàn bộ phiên. Sau bài học, bạn sẽ ghi nhớ ngay cặp cổng <code>22/23</code> và lý do bảo mật đằng sau.",
    corePrinciples: [
      "TELNET (TCP cổng <code>23</code>) cho phép truy cập dòng lệnh từ xa nhưng truyền toàn bộ dữ liệu (bao gồm tên đăng nhập và mật khẩu) ở dạng <strong>văn bản rõ (plaintext)</strong> nên rất dễ bị nghe lén bằng Wireshark.",
      "SSH (Secure Shell — TCP cổng <code>22</code>) thay thế an toàn cho Telnet bằng cách mã hóa toàn bộ phiên làm việc, xác thực máy chủ/người dùng bằng mật mã khóa công khai và đảm bảo toàn vẹn dữ liệu.",
      "Ngoài dòng lệnh từ xa, SSH còn hỗ trợ truyền tệp an toàn qua các kênh tích hợp như <strong>SCP / SFTP</strong> và tạo đường hầm mã hóa (SSH Tunneling / Port Forwarding) bảo vệ lưu lượng ứng dụng khác.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Giao thức</th><th>Cổng TCP</th><th>Mã hóa kênh truyền</th><th>Khuyến nghị thực tế</th></tr></thead><tbody>" +
      "<tr><td>TELNET</td><td><code>23</code></td><td>Không (bản rõ)</td><td>Không dùng trên mạng sản xuất</td></tr>" +
      "<tr><td>SSH</td><td><code>22</code></td><td><strong>Có</strong> (mã hóa &amp; toàn vẹn)</td><td>Tiêu chuẩn quản trị từ xa</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Đảo nhầm số cổng giữa SSH (22) và Telnet (23).",
      "Nhầm SFTP chạy trên FTP cổng 21 — thực tế SFTP (và SCP) chạy bên trong kết nối mã hóa của <strong>SSH (TCP cổng 22)</strong>.",
    ],
    quickChecks: [
      {
        question: "Theo bảng Mục 2, lý do cốt lõi khiến SSH (cổng 22) thay thế hoàn toàn TELNET (cổng 23) trong quản trị từ xa là gì?",
        options: [
          "SSH chạy trên UDP nên nhanh hơn",
          "SSH mã hóa toàn bộ phiên làm việc và mật khẩu, còn TELNET truyền văn bản rõ (plaintext)",
          "TELNET không chạy được trên TCP/IP",
          "SSH không cần mật khẩu hay khóa xác thực",
        ],
        answerIndex: 1,
        explanation: "TELNET truyền toàn bộ lệnh và mật khẩu dạng bản rõ dễ bị nghe lén; SSH mã hóa và đảm bảo toàn vẹn phiên.",
      },
      {
        question: "Cổng TCP mặc định của SSH và TELNET lần lượt là bao nhiêu?",
        options: ["23 và 22", "22 và 23", "21 và 22", "25 và 23"],
        answerIndex: 1,
        explanation: "Bẫy Mục 3: SSH dùng cổng <code>22</code>, TELNET dùng cổng <code>23</code> (nhớ mẹo: S đứng trước T như 22 đứng trước 23).",
      },
    ],
  },
  {
    topic: "Lập trình socket",
    diagramKey: "socket_tcp_flow",
    order: 8,
    inheritsFrom: "Chặng 4: Socket TCP (4-tuple) và Socket UDP (2-tuple).",
    contextIntro:
      "Mọi giao thức tầng Ứng dụng (HTTP, DNS, SSH, chat...) khi biến thành mã nguồn chạy được đều phải đi qua giao diện <strong>Socket API</strong> do hệ điều hành cung cấp. Chuyên đề này đặt hai luồng gọi hàm <strong>TCP Server/Client</strong> và <strong>UDP Server/Client</strong> cạnh nhau để bạn nhớ ngay hàm nào chỉ thuộc về TCP (<code>listen, accept</code>) và hàm nào dùng cho UDP (<code>recvfrom, sendto</code>).",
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
      "Nhầm UDP Server phải gọi <code>listen()</code> và <code>accept()</code> giống TCP Server — UDP không hướng kết nối nên chỉ cần <code>socket() → bind() → recvfrom()/sendto()</code>.",
    ],
    quickChecks: [
      {
        question: "Theo Mục 2, trình tự gọi hàm chuẩn để khởi tạo và đón kết nối của một <strong>TCP Server</strong> là gì?",
        options: [
          "<code>socket() → bind() → listen() → accept()</code>",
          "<code>socket() → connect() → listen() → bind()</code>",
          "<code>bind() → accept() → socket() → recvfrom()</code>",
          "<code>socket() → bind() → sendto() → close()</code>",
        ],
        answerIndex: 0,
        explanation: "TCP Server luôn theo thứ tự <code>socket() → bind() → listen() → accept()</code> để mở cổng và nhận kết nối.",
      },
      {
        question: "Khác với TCP Server, <strong>UDP Server</strong> (<code>SOCK_DGRAM</code>) KHÔNG cần gọi cặp hàm nào?",
        options: [
          "<code>socket()</code> và <code>bind()</code>",
          "<code>listen()</code> và <code>accept()</code>",
          "<code>recvfrom()</code> và <code>sendto()</code>",
          "<code>close()</code>",
        ],
        answerIndex: 1,
        explanation: "UDP không hướng kết nối nên không có bước lắng nghe/chấp nhận kết nối (<code>listen()</code>, <code>accept()</code>).",
      },
    ],
  },
];
