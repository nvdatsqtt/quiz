/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 2 (7 chuyên đề).
 * Chủ đề 5: Tầng Ứng dụng & Lập trình Socket (chuẩn đề cương ôn thi — đã bỏ Lập trình socket).
 */

export const CH5_TOPICS = [
  {
    "topic": "Kiến trúc ứng dụng",
    "diagramKey": "client_server_vs_p2p",
    "order": 1,
    "inheritsFrom": "Chương 1 & 3: Mô hình Client–Server/P2P và Số cổng TCP/UDP.",
    "contextIntro": "Mọi lý thuyết ở các tầng dưới cuối cùng đều phục vụ cho các ứng dụng người dùng hằng ngày như lướt Web, gửi mail, tải tệp hay xem phim trực tuyến. Chuyên đề mở đầu Chương 2 hệ thống hóa toàn bộ <strong>bảng ánh xạ Giao thức – Cổng – TCP/UDP</strong> và so sánh toán học tốc độ phân phối tệp giữa <strong>Client–Server và P2P</strong> để làm nền cho toàn bộ chương.",
    "corePrinciples": [
      "Một máy chủ chạy đồng thời nhiều dịch vụ (như HTTP và FTP) trên cùng địa chỉ IP phân biệt yêu cầu thuộc dịch vụ nào dựa vào <strong>số cổng đích (Destination Port)</strong>.",
      "Nhớ chính xác cặp Giao thức — Cổng mặc định — Giao vận nền là yêu cầu bắt buộc của Chương 2: HTTP (80/TCP), HTTPS (443/TCP), FTP (21 điều khiển & 20 dữ liệu Active/TCP), SSH (22/TCP), TELNET (23/TCP), SMTP (25/TCP), DNS (53/UDP & TCP), DHCP (67 server & 68 client/UDP), POP3 (110/TCP), IMAP4 (143/TCP).",
      "Bài toán thời gian phân phối tệp kích thước $F$ tới $N$ máy khách (băng thông tải lên máy chủ $u_s$, tải xuống thấp nhất $d_{min}$, tổng tải lên các peer $\\sum u_i$): Client–Server bị chặn bởi $N \\cdot F / u_s$, còn P2P phân tán tải lên nên mở rộng tốt hơn nhiều.",
      "<strong>Máy chủ trong Client–Server:</strong> Máy chủ <strong>luôn bật thường trực</strong> (always-on), có <strong>địa chỉ IP cố định hoặc dễ tìm</strong> (thường qua tên miền/DNS) và <strong>lắng nghe (listen)</strong> trên cổng dịch vụ để chờ yêu cầu từ Client; Client chủ động khởi tạo liên lạc và có thể có IP động, bật/tắt tùy ý.",
      "<strong>Kiến trúc Peer-to-Peer (P2P):</strong> Không phụ thuộc vào một máy chủ luôn bật cố định; mỗi <strong>peer</strong> vừa là <strong>máy khách yêu cầu dịch vụ</strong> vừa là <strong>máy chủ cung cấp dịch vụ/tài nguyên</strong> cho các peer khác, nên tải được phân tán giữa các nút tham gia.",
      "<strong>[Mở rộng tham khảo] Redis:</strong> Là <strong>kho dữ liệu khóa–giá trị (key–value) lưu trong RAM</strong>, thường dùng làm <strong>bộ nhớ đệm (cache)</strong> để truy xuất rất nhanh; ngoài chuỗi đơn giản, Redis còn hỗ trợ nhiều cấu trúc dữ liệu như <strong>hash, list, set, sorted set</strong>."
    ],
    "quickFormulas": "<table><thead><tr><th>Mô hình phân phối tệp $F$ tới $N$ máy</th><th>Công thức thời gian tối thiểu</th></tr></thead><tbody><tr><td>Client–Server</td><td>$D_{CS} \\ge \\max\\left(\\frac{NF}{u_s},\\; \\frac{F}{d_{min}}\\right)$</td></tr><tr><td>P2P</td><td>$D_{P2P} \\ge \\max\\left(\\frac{F}{u_s},\\; \\frac{F}{d_{min}},\\; \\frac{NF}{u_s + \\sum u_i}\\right)$</td></tr></tbody></table>",
    "examTraps": [
      "Nhầm cổng SMTP (25) với POP3 (110) hoặc SSH (22) với Telnet (23).",
      "Nhầm mô hình Client–Server luôn nhanh hơn P2P khi số máy tải $N$ rất lớn — băng thông tải lên của 1 máy chủ ($u_s$) nhanh chóng bị nghẽn, khiến thời gian phân phối tăng tuyến tính theo $N \\cdot F / u_s$.",
      "Nhầm P2P là hoàn toàn không bao giờ dùng máy chủ hỗ trợ — điểm cốt lõi là không phụ thuộc máy chủ luôn bật cố định để cung cấp dịch vụ, dù một số hệ P2P vẫn có máy chủ thư mục/điều phối.",
      "Nhầm Redis là cơ sở dữ liệu quan hệ lưu chủ yếu trên đĩa — Redis lưu dữ liệu trong RAM theo mô hình khóa–giá trị và thường đóng vai trò cache."
    ],
    "quickChecks": [
      {
        "question": "Một máy chủ chạy cả Web (HTTP) và truyền tệp (FTP) trên cùng một địa chỉ IP. Máy chủ phân biệt yêu cầu gửi tới dịch vụ nào dựa vào thông tin gì?",
        "options": [
          "Địa chỉ MAC nguồn",
          "Số cổng đích (Destination Port)",
          "Trường TTL của IPv4",
          "Tên miền DNS gốc"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 nêu rõ: Máy chủ phân biệt nhiều dịch vụ chạy trên cùng 1 IP dựa vào số cổng đích (HTTP = 80, FTP = 21)."
      },
      {
        "question": "Cặp giao thức và cổng mặc định nào sau đây ĐÚNG hoàn toàn?",
        "options": [
          "HTTP: 80, HTTPS: 443, SSH: 22, DNS: 53",
          "HTTP: 21, HTTPS: 443, SSH: 23, DNS: 53",
          "SMTP: 110, POP3: 25, FTP: 22, SSH: 21",
          "DHCP: 80, HTTP: 67, DNS: 143, IMAP4: 53"
        ],
        "answerIndex": 0,
        "explanation": "Cổng chuẩn: HTTP (80), HTTPS (443), SSH (22), DNS (53); còn Telnet (23), SMTP (25), POP3 (110), IMAP4 (143)."
      }
    ]
  },
  {
    "topic": "Web và HTTP",
    "diagramKey": "http_rtt_timeline",
    "images": [
      {
        "url": "/images/questions/mmt/wireshark_tcp_http_post.webp",
        "caption": "Dấu vết Wireshark phân tích thông điệp HTTP POST chạy trên TCP",
        "placement": "question"
      }
    ],
    "order": 2,
    "inheritsFrom": "Chương 3: Bắt tay 3 bước TCP ($1\\text{ RTT}$) và luồng byte.",
    "contextIntro": "Mỗi khi bạn mở một trang Web có nhiều hình ảnh, trình duyệt phải mở kết nối TCP và trao đổi hàng loạt thông điệp <strong>HTTP</strong>. Việc hiểu sự khác nhau giữa <strong>Non-persistent và Persistent</strong>, vai trò của Cookie/Web Cache cùng các nhóm mã trạng thái <code>2xx–5xx</code> giúp bạn tính chính xác số RTT tải trang và giải thích cách Web hiện đại tối ưu tốc độ.",
    "corePrinciples": [
      "Trình duyệt Web (Giáo trình MTA/Slide 13 Ch05) gồm 3 thành phần: Bộ điều khiển (Controller), Giao thức khách (Client Protocols — HTTP/FTP) và Bộ thông dịch (Interpreters — HTML/CSS/JS). Tài liệu Web chia 3 loại: Tĩnh (Static — lưu sẵn), Động (Dynamic — sinh tại Server khi có yêu cầu), Chủ động (Active — chạy mã tại Browser/Client).",
      "HTTP là giao thức không trạng thái (Stateless) chạy trên TCP cổng 80 (HTTPS cổng 443). Các phương thức chính gồm: <code>GET</code> (lấy tài nguyên), <code>POST</code> (gửi dữ liệu biểu mẫu lên máy chủ xử lý), <code>HEAD</code> (chỉ lấy phần tiêu đề, không lấy body), <code>PUT</code> (tải/ghi đè tệp lên server) và <code>DELETE</code> (xóa tài nguyên).",
      "Cơ chế <strong>Cookie</strong> trong HTTP (Slide 31–34 ch05.pptx) giúp duy trì trạng thái phiên làm việc/giỏ hàng gồm đúng 4 thành phần: (1) dòng header <code>Set-Cookie</code> trong thông điệp HTTP Response từ server, (2) dòng header <code>Cookie</code> trong các HTTP Request tiếp theo từ client, (3) tệp cookie được trình duyệt lưu giữ trên máy người dùng, và (4) cơ sở dữ liệu hậu trường ánh xạ mã cookie tại máy chủ Web.",
      "Toàn trình khi nhập URL vào trình duyệt: <em>(nếu máy mới vào mạng, trước đó cần <code>DHCP</code> để lấy IP/DNS/Gateway và <code>ARP</code> để tìm MAC của Default Gateway)</em> → (1) Trình duyệt tách tên miền và truy vấn <code>DNS</code> để lấy địa chỉ IP máy chủ Web → (2) Mở kết nối <code>TCP</code> bằng bắt tay 3 bước tới cổng 80 (HTTP) hoặc 443 (HTTPS) → (3) Gửi thông điệp <code>HTTP Request</code> (ví dụ <code>GET /index.html</code>) → (4) Nhận <code>HTTP Response</code> (<code>200 OK</code> kèm HTML/Cookie) và tiếp tục tải các đối tượng liên quan.",
      "Kết nối HTTP/1.0 Non-persistent mở một kết nối TCP riêng cho mỗi đối tượng ($2\\text{ RTT}$/đối tượng nếu nối tiếp); HTTP/1.1 Persistent dùng lại 1 kết nối TCP chung ($1\\text{ RTT}$ bắt tay + $1\\text{ RTT}$ HTML + $1\\text{ RTT}$/ảnh nếu không pipeline). Nhóm mã trạng thái: <code>2xx</code> (thành công — 200 OK), <code>3xx</code> (chuyển hướng/cache — 301, 304), <code>4xx</code> (lỗi client — 404), <code>5xx</code> (lỗi server — 500).",
      "<strong>Cấu trúc thông điệp HTTP:</strong> Dòng đầu là <code>Request Line</code> (phương thức, URI, phiên bản) trong yêu cầu hoặc <code>Status Line</code> (phiên bản, mã trạng thái, cụm mô tả) trong đáp ứng; tiếp theo là các dòng tiêu đề dạng <code>Tên: giá trị</code>, một <strong>dòng trống kết thúc bằng CRLF</strong> (<code>\\r\\n</code>) phân tách phần tiêu đề với phần thân, cuối cùng là <strong>phần thân (body)</strong> nếu có. <code>GET</code> thường không có thân yêu cầu, còn <code>POST</code>/<code>PUT</code> thường mang dữ liệu trong thân.",
      "<strong>Tiêu đề Host:</strong> HTTP/1.1 <strong>bắt buộc</strong> có tiêu đề <code>Host</code> trong Request, chứa tên miền và có thể kèm cổng, nhưng không chứa đường dẫn. Nhờ đó, một máy chủ có thể <strong>lưu trữ ảo (virtual hosting)</strong> nhiều tên miền trên cùng một địa chỉ IP và cổng, rồi dùng giá trị <code>Host</code> để chọn đúng website; thiếu tiêu đề này có thể bị trả <code>400 Bad Request</code>.",
      "<strong>[Mở rộng tham khảo] Postman:</strong> Là công cụ giao diện đồ họa hỗ trợ soạn, lưu và tổ chức các yêu cầu API, đặc biệt là REST API; gửi yêu cầu tới máy chủ rồi xem mã trạng thái, tiêu đề, phần thân đáp ứng và thời gian phản hồi. Postman là <strong>công cụ kiểm thử/phát triển</strong>, không phải một giao thức hay thành phần bắt buộc của HTTP.",
      "<strong>Lưu lượng qua Proxy Cache:</strong> Nếu có $\\lambda$ yêu cầu/giây, mỗi đối tượng dài $L$ bit và tỉ lệ trúng đệm là $h$, lưu lượng gốc là $\\lambda L$ bit/s. Chỉ phần trượt đệm $(1-h)\\lambda L$ bit/s phải đi qua đường truyền truy cập ra Internet, nên mức sử dụng đường truyền này là $U=\\dfrac{(1-h)\\lambda L}{R_{\\text{access}}}$; nếu $L$ tính bằng byte thì nhân thêm $8$.",
      "<strong>Lợi ích của Proxy Cache:</strong> Proxy đặt gần phía client lưu các đối tượng thường được truy cập. Khi trúng đệm, client nhận đối tượng ngay từ proxy nên <strong>giảm thời gian phản hồi</strong>, đồng thời <strong>giảm lưu lượng trên đường truyền Internet ra ngoài</strong> và giảm tải cho máy chủ gốc; chỉ khi trượt đệm proxy mới phải lấy đối tượng từ máy chủ gốc.",
      "<strong>HTTP/2 và HTTP/3:</strong> HTTP/2 dùng <strong>đóng khung nhị phân</strong>, ghép nhiều <strong>luồng (stream)</strong> độc lập trên <strong>một kết nối TCP</strong> và nén tiêu đề bằng <strong>HPACK</strong>. HTTP/3 thay TCP bằng <strong>QUIC chạy trên UDP</strong>, tích hợp bảo mật TLS và cho các luồng độc lập hơn, giúp giảm ảnh hưởng của nghẽn đầu hàng đợi ở tầng giao vận.",
      "<strong>401 so với 403:</strong> <code>401 Unauthorized</code> thực chất báo client <strong>chưa xác thực hoặc thông tin xác thực không hợp lệ</strong>, thường kèm tiêu đề <code>WWW-Authenticate</code> để yêu cầu đăng nhập. <code>403 Forbidden</code> nghĩa là máy chủ hiểu yêu cầu nhưng <strong>từ chối cấp quyền truy cập</strong> tài nguyên; xác thực lại thường không giải quyết được lỗi này.",
      "<strong>Conditional GET và 304:</strong> Khi đã có bản đệm, client gửi <code>GET</code> kèm <code>If-Modified-Since</code> với thời điểm sửa đổi đã lưu. Nếu tài nguyên chưa thay đổi, máy chủ trả <code>304 Not Modified</code> với <strong>phần thân rỗng</strong> và client tiếp tục dùng bản đệm; nếu đã thay đổi, máy chủ trả <code>200 OK</code> kèm nội dung mới.",
      "<strong>Phân nhóm tiêu đề HTTP truyền thống:</strong> Gồm <strong>General Headers</strong> áp dụng cho toàn bộ thông điệp, <strong>Request Headers</strong> mô tả yêu cầu/client, <strong>Response Headers</strong> mô tả đáp ứng/máy chủ và <strong>Entity Headers</strong> mô tả phần thân dữ liệu. Đặc biệt, <code>Content-Length</code> cho biết độ dài phần thân và <code>Content-Type</code> cho biết kiểu phương tiện của dữ liệu, nên cả hai là <strong>Entity Headers</strong>.",
      "<strong>[Mở rộng tham khảo] REST so với GraphQL:</strong> REST tổ chức API quanh các <strong>endpoint theo tài nguyên</strong> như <code>/users/123</code>, kết hợp với động từ HTTP như <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>DELETE</code>. GraphQL thường dùng <strong>một endpoint duy nhất</strong> như <code>/graphql</code>, tại đó client gửi truy vấn chỉ định đúng các trường dữ liệu cần lấy, giúp hạn chế lấy thừa hoặc thiếu dữ liệu.",
      "<strong>Đủ 8 phương thức HTTP (Bảng 7.1 MMT.pdf tr. 318):</strong> <code>GET</code> (lấy tài nguyên), <code>HEAD</code> (chỉ lấy header), <code>POST</code> (gửi dữ liệu xử lý), <code>PUT</code> (tải/ghi đè tài nguyên), <code>DELETE</code> (xóa tài nguyên), <code>TRACE</code> (phản hồi lại yêu cầu để chẩn đoán), <code>OPTIONS</code> (hỏi tùy chọn máy chủ hỗ trợ) và <code>CONNECT</code> (thiết lập đường hầm qua proxy).",
      "<strong>Cấu trúc địa chỉ URL chuẩn:</strong> Gồm 4 thành phần <code>protocol://host[:port]/path</code> (ví dụ <code>https://example.edu.vn:443/index.html</code>).",
      "<strong>Quy trình giao tiếp 6 bước của HTTPS (MMT.pdf Mục 7.9, tr. 364):</strong> HTTPS kết hợp <code>HTTP + SSL/TLS</code> (cổng <code>443</code>) sử dụng hạ tầng khóa công khai PKI kết hợp mã hóa đối xứng: (1) Client gửi yêu cầu tới địa chỉ <code>https://...</code>; (2) Server gửi lại <strong>chứng chỉ số (Certificate)</strong> của mình; (3) Trình duyệt kiểm tra chữ ký số của <strong>CA (Certificate Authority)</strong> và thời hạn chứng chỉ; (4) Client tự sinh <strong>khóa phiên đối xứng ngẫu nhiên</strong>, dùng <strong>Public Key</strong> của Server (trong chứng chỉ) để mã hóa khóa phiên rồi gửi lên Server; (5) Server dùng <strong>Private Key</strong> của mình giải mã để thu được khóa phiên; (6) Hai bên dùng chung <strong>khóa phiên đối xứng</strong> đó để mã hóa/giải mã toàn bộ dữ liệu trao đổi trong phiên."
    ],
    "quickFormulas": "<table><thead><tr><th>Chế độ HTTP (1 HTML + $k$ ảnh nhỏ, bỏ qua truyền tệp)</th><th>Tổng số RTT tối thiểu</th></tr></thead><tbody><tr><td>Non-persistent (tuần tự, 1 TCP/lần)</td><td>$2(1 + k)\\text{ RTT}$</td></tr><tr><td>Persistent không Pipeline</td><td>$1\\text{ (TCP)} + 1\\text{ (HTML)} + k\\text{ (ảnh)} = (2 + k)\\text{ RTT}$</td></tr><tr><td>Persistent có Pipeline</td><td>$1\\text{ (TCP)} + 1\\text{ (HTML)} + 1\\text{ (gửi loạt ảnh)} = 3\\text{ RTT}$</td></tr></tbody></table><table><thead><tr><th>Mã trạng thái HTTP</th><th>Ý nghĩa chuẩn thi</th></tr></thead><tbody><tr><td><code>200 OK</code></td><td>Thành công, trả tài nguyên trong phần thân</td></tr><tr><td><code>301</code> / <code>302</code> / <code>304</code></td><td>Chuyển hướng vĩnh viễn / tạm thời / Bản đệm còn hiệu lực (thân rỗng)</td></tr><tr><td><code>400</code> / <code>401</code> / <code>403</code> / <code>404</code></td><td>Sai cú pháp / Chưa xác thực / Cấm quyền / Không tìm thấy</td></tr><tr><td><code>500</code> / <code>503</code> / <code>505</code></td><td>Lỗi nội bộ server / Quá tải bảo trì / Không hỗ trợ phiên bản HTTP</td></tr></tbody></table><p><strong>Proxy cache:</strong> $R_{\\text{gốc}}=\\lambda L$, $R_{\\text{Internet}}=(1-h)\\lambda L$, $U_{\\text{access}}=\\dfrac{(1-h)\\lambda L}{R_{\\text{access}}}$ với $\\lambda$ là số yêu cầu/giây, $L$ là kích thước đối tượng tính bằng bit và $h$ là tỉ lệ trúng đệm.</p><p><strong>HTTPS (<code>443/TCP</code>):</strong> Xác thực chứng chỉ (CA) $\\rightarrow$ Trao đổi khóa phiên (bất đối xứng: mã hóa bằng Public Key Server, giải mã bằng Private Key Server) $\\rightarrow$ Truyền dữ liệu (đối xứng bằng khóa phiên).</p>",
    "examTraps": [
      "Nhầm số thông điệp HTTP (Request + Response $= 2 \\times \\text{số đối tượng}$) với số kết nối TCP (Persistent chỉ cần 1 kết nối TCP nhưng vẫn gửi đủ từng cặp Request/Response!).",
      "Nhầm mã <code>4xx</code> (lỗi client) với <code>5xx</code> (lỗi server).",
      "Nhầm <code>401 Unauthorized</code> là thiếu quyền truy cập; thực chất 401 liên quan đến xác thực, còn 403 mới là bị từ chối quyền truy cập.",
      "<code>304 Not Modified</code> không phải lỗi và không mang lại thân tài nguyên; client dùng bản đã đệm sau khi vẫn gửi một Conditional GET.",
      "HTTP/2 ghép nhiều luồng trên một kết nối TCP, còn HTTP/3 dùng QUIC trên UDP chứ không dùng TCP.",
      "Khi tính lưu lượng qua đường truyền Internet có proxy, chỉ nhân phần trượt đệm $(1-h)$; phần trúng đệm vẫn tạo lưu lượng trong mạng cục bộ nhưng không đi qua đường truyền ra ngoài.",
      "<code>Content-Length</code> và <code>Content-Type</code> là Entity Headers vì mô tả phần thân, không phải Request Headers hay Response Headers theo cách phân nhóm truyền thống.",
      "Nhầm HTTPS dùng mật mã khóa công khai (bất đối xứng) để mã hóa toàn bộ nội dung trang Web — thực tế khóa công khai chỉ dùng để <strong>xác thực và trao đổi khóa phiên</strong>, còn dữ liệu phiên được mã hóa bằng <strong>khóa đối xứng</strong> để đảm bảo tốc độ."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo bảng Mục 2: Tải trang gồm $1$ HTML và $3$ ảnh nhỏ trên cùng server bằng <strong>HTTP/1.1 Persistent không Pipeline</strong> cần tối thiểu bao nhiêu RTT và tổng cộng bao nhiêu thông điệp HTTP?",
        "options": [
          "$5\\text{ RTT}$ và $8$ thông điệp (4 Request + 4 Response)",
          "$8\\text{ RTT}$ và $4$ thông điệp",
          "$3\\text{ RTT}$ và $2$ thông điệp",
          "$4\\text{ RTT}$ và $5$ thông điệp"
        ],
        "answerIndex": 0,
        "explanation": "Persistent không Pipeline: $(2 + k)\\text{ RTT} = 2 + 3 = 5\\text{ RTT}$; $4$ đối tượng cần $4$ Request + $4$ Response $= 8$ thông điệp."
      },
      {
        "question": "Nhóm mã trạng thái HTTP <code>4xx</code> và <code>5xx</code> lần lượt biểu thị điều gì?",
        "options": [
          "Thành công và Chuyển hướng",
          "Lỗi phía Client (ví dụ 404) và Lỗi phía Server (ví dụ 500)",
          "Lỗi phía Server và Lỗi phía Client",
          "Cache hợp lệ và Hết thời gian kết nối"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 & 3: <code>2xx</code> Thành công, <code>3xx</code> Chuyển hướng/Cache (304), <code>4xx</code> Lỗi Client, <code>5xx</code> Lỗi Server."
      },
      {
        "question": "Trong cơ chế Cookie của HTTP, khi người dùng truy cập lại một trang Web đã đăng nhập trước đó, trình duyệt gửi mã định danh phiên lên máy chủ thông qua thành phần nào?",
        "options": [
          "Dòng tiêu đề <code>Set-Cookie:</code> trong HTTP Request",
          "Dòng tiêu đề <code>Cookie:</code> trong HTTP Request",
          "Phương thức <code>HEAD</code> thay cho <code>GET</code>",
          "Trường <code>Options</code> trong Header IPv4"
        ],
        "answerIndex": 1,
        "explanation": "Server cấp mã qua header <code>Set-Cookie:</code> trong HTTP Response; các lần truy cập sau, trình duyệt đính kèm mã đó vào header <code>Cookie:</code> trong HTTP Request."
      },
      {
        "question": "Trong quy trình giao tiếp 6 bước của HTTPS (MMT.pdf Mục 7.9), sau khi trình duyệt xác thực thành công chứng chỉ số của máy chủ Web, trình duyệt dùng khóa nào để mã hóa khóa phiên đối xứng trước khi gửi lên máy chủ?",
        "options": [
          "Khóa riêng (Private Key) của máy chủ",
          "Khóa công khai (Public Key) của máy chủ lấy từ chứng chỉ số",
          "Khóa công khai của trình duyệt",
          "Mật khẩu đăng nhập của người dùng"
        ],
        "answerIndex": 1,
        "explanation": "Client tạo khóa phiên đối xứng ngẫu nhiên, mã hóa bằng <strong>Public Key của Server</strong> (chỉ Private Key của Server mới giải mã được), sau đó hai bên dùng khóa phiên đối xứng đó cho toàn bộ phiên truyền thông."
      }
    ]
  },
  {
    "topic": "DNS",
    "diagramKey": "dns_hierarchy_resolution",
    "images": [
      {
        "url": "/images/questions/mmt/dns_nslookup_example.webp",
        "caption": "Kết quả lệnh nslookup minh họa phân giải tên miền DNS thực tế",
        "placement": "question"
      }
    ],
    "order": 3,
    "inheritsFrom": "UDP cổng 53, IPv4/IPv6 và kiến trúc phân cấp.",
    "contextIntro": "Con người dễ nhớ tên miền như <code>vnexpress.net</code> nhưng Router và máy tính chỉ định tuyến bằng địa chỉ IP khô khan. <strong>DNS</strong> đóng vai trò 'danh bạ toàn cầu' phân cấp gồm Root → TLD → Authoritative để dịch tên miền sang IP cực nhanh mà không bị quá tải. Học xong bài này, bạn sẽ nắm chắc truy vấn đệ quy/lặp, các bản ghi <code>A, AAAA, CNAME, MX, NS, PTR</code> và mẹo đảo octet.",
    "corePrinciples": [
      "DNS phân giải tên miền sang địa chỉ IP (và ngược lại) theo cấu trúc cây phân cấp 3 lớp máy chủ: <strong>Root DNS → TLD DNS (.vn, .com, .edu) → Authoritative DNS</strong>. Tên miền đọc từ phải sang trái theo cấp giảm dần; mỗi nhãn tối đa 63 ký tự, toàn tên tối đa 255 byte.",
      "Phân giải Đệ quy (Recursive — máy khách hỏi Local DNS, Local DNS lo đi tìm trọn gói) vs Phân giải Lặp (Iterative — Local DNS tự lần lượt hỏi Root → TLD → Authoritative theo địa chỉ giới thiệu). Bản ghi DNS được lưu đệm (Cache) theo thời gian <code>TTL</code>; Bộ nhớ đệm âm (Negative Caching) lưu tạm kết quả không tồn tại (<code>NXDOMAIN</code>).",
      "Các loại bản ghi tài nguyên (RR): <code>A</code> (tên → IPv4), <code>AAAA</code> (tên → IPv6), <code>CNAME</code> (tên bí danh → tên chính tắc), <code>MX</code> (máy chủ nhận thư của miền), <code>NS</code> (máy chủ DNS có thẩm quyền của miền), <code>PTR</code> (phân giải ngược IP → tên miền dùng <code>in-addr.arpa</code> đảo thứ tự 4 octet IPv4).",
      "Thông điệp đáp ứng DNS ngoài Header và Question chứa 3 phần bản ghi: <strong>Answer</strong> (câu trả lời), <strong>Authority</strong> (máy chủ NS có thẩm quyền), <strong>Additional</strong> (thông tin phụ trợ như IP của NS/MX). Máy chủ Primary lưu bản gốc vùng (zone file), máy chủ Secondary đồng bộ bản sao từ Primary qua Zone Transfer (TCP cổng 53).",
      "<strong>Nhà đăng ký tên miền (registrar):</strong> Là tổ chức được <strong>registry</strong> (đơn vị quản lý cơ sở dữ liệu của một TLD như <code>.com</code>, <code>.vn</code>) ủy quyền làm đầu mối đăng ký cho người dùng: kiểm tra tên còn trống, thu phí, gửi thông tin chủ thể cùng tên/IP của các máy chủ NS lên registry để được ghi vào vùng TLD, và xử lý gia hạn/chuyển nhượng. Registrar không tự quản lý cơ sở dữ liệu TLD mà chỉ là kênh được ủy quyền.",
      "<strong>DDNS (Dynamic DNS):</strong> Cơ chế <strong>tự động cập nhật bản ghi DNS</strong> (thường là <code>A</code>/<code>AAAA</code>) mỗi khi địa chỉ IP của máy thay đổi, điển hình với IP công cộng động của hộ gia đình. Một chương trình trên máy/router phát hiện IP mới và gửi yêu cầu cập nhật có xác thực tới nhà cung cấp DDNS/máy chủ có thẩm quyền, nhờ vậy tên miền cố định luôn trỏ đúng tới máy dù IP thay đổi; TTL thường đặt ngắn để bản ghi mới lan truyền nhanh.",
      "<strong>Cấu trúc bản ghi tài nguyên (Resource Record):</strong> Mỗi RR gồm 5 thành phần <code>(Tên miền, Loại, Lớp, TTL, Giá trị)</code>, trong đó <strong>Lớp</strong> thường là <code>IN</code> (Internet), <strong>TTL</strong> tính bằng giây cho biết thời gian được phép lưu đệm, và <strong>Giá trị</strong> (RDATA) phụ thuộc vào Loại. Ví dụ: <code>(www.example.com., A, IN, 3600, 192.0.2.10)</code>.",
      "<strong>Trường Identification 16-bit:</strong> Nằm trong tiêu đề DNS, do máy khách chọn khi gửi truy vấn và máy chủ <strong>sao chép nguyên vẹn vào đáp ứng</strong>. Máy khách dựa vào giá trị này (kết hợp địa chỉ/cổng nguồn) để <strong>khớp đáp ứng nhận được với đúng truy vấn đang chờ</strong>, phân biệt nhiều truy vấn đồng thời và loại bỏ đáp ứng lạ/không khớp; đây không phải số thứ tự đảm bảo thứ tự truyền như trong TCP.",
      "<strong>FQDN và PQDN:</strong> <strong>FQDN</strong> (Fully Qualified Domain Name) là tên đầy đủ từ máy chủ tới gốc, thường viết kèm <strong>dấu chấm cuối</strong> đại diện cho root, ví dụ <code>www.example.com.</code> — dấu chấm này ngăn resolver gắn thêm hậu tố tìm kiếm. <strong>PQDN</strong> (Partially Qualified Domain Name) thiếu hậu tố miền, ví dụ <code>www</code> hoặc <code>www.example</code>, nên resolver phải gắn <strong>miền mặc định (search domain)</strong> để hoàn thiện thành FQDN trước khi phân giải.",
      "<strong>Glue Record và vòng lặp phụ thuộc:</strong> Khi máy chủ NS nằm <strong>ngay trong miền nó có thẩm quyền</strong> (in-bailiwick), ví dụ miền <code>example.com</code> dùng NS là <code>ns1.example.com</code>, xảy ra vòng lặp: muốn hỏi <code>ns1.example.com</code> cần biết IP của nó, nhưng muốn biết IP đó lại phải hỏi chính máy chủ này. Để phá vòng lặp, vùng cha (TLD) lưu kèm <strong>Glue Record</strong> — bản ghi <code>A</code>/<code>AAAA</code> chứa IP của NS — và trả về trong phần Additional; thông tin glue do registrar gửi lên registry khi đăng ký.",
      "<strong>Cấu trúc Header bản tin DNS (cố định 12 byte):</strong> Gồm <code>Identification</code> (16 bit), <code>Flags</code> (16 bit chứa các cờ: <code>QR</code> 0=Query/1=Response, <code>AA</code> Authoritative Answer, <code>TC</code> Truncated — nếu <code>TC=1</code> client phải chuyển sang truy vấn lại bằng <strong>TCP</strong>, <code>RD</code> Recursion Desired, <code>RA</code> Recursion Available, <code>RCODE</code> 0=NoError / 3=NXDOMAIN) và 4 bộ đếm 16-bit (<code>QDCOUNT</code>, <code>ANCOUNT</code>, <code>NSCOUNT</code>, <code>ARCOUNT</code>)."
    ],
    "quickFormulas": "<p><strong>Phân giải ngược IPv4 (PTR):</strong> Đảo ngược 4 octet rồi gắn <code>.in-addr.arpa</code>.<br/>Ví dụ: <code>192.168.10.25</code> → <code>25.10.168.192.in-addr.arpa</code>.</p><p><strong>Thứ tự hỏi lặp chưa có cache:</strong> <code>Local DNS</code> → <code>Root</code> → <code>TLD</code> → <code>Authoritative</code>.</p><p><strong>Header DNS cố định 12 byte:</strong> <code>ID (2B) | Flags (2B) | QDCOUNT (2B) | ANCOUNT (2B) | NSCOUNT (2B) | ARCOUNT (2B)</code>.</p><p><strong>Bản ghi tài nguyên:</strong> <code>(Name, Type, Class, TTL, Value)</code>, ví dụ <code>(mail.example.com., MX, IN, 3600, 10 mail.example.com.)</code>.</p>",
    "examTraps": [
      "Quên đảo thứ tự 4 octet khi viết tên phân giải ngược <code>in-addr.arpa</code> (hoặc nhầm với <code>ip6.arpa</code> của IPv6).",
      "Nhầm DNS chỉ dùng UDP — DNS dùng TCP khi cờ cắt cụt <code>TC = 1</code>, khi truyền vùng (Zone Transfer) hoặc tùy chọn của client/server.",
      "Nhầm registrar với registry: registry quản lý cơ sở dữ liệu TLD, registrar là đơn vị được ủy quyền để tiếp nhận đăng ký từ người dùng.",
      "FQDN có dấu chấm cuối tới gốc nên resolver không gắn thêm search domain; PQDN thiếu hậu tố thì bắt buộc cần miền mặc định để hoàn thiện.",
      "Glue Record chỉ bắt buộc khi tên máy chủ NS nằm trong chính miền nó phục vụ; NS thuộc miền khác thì không tạo vòng lặp phụ thuộc."
    ],
    "quickChecks": [
      {
        "question": "Áp dụng quy tắc Mục 2: Tên miền phân giải ngược (PTR) cho địa chỉ IPv4 <code>10.20.30.40</code> viết đúng là gì?",
        "options": [
          "<code>10.20.30.40.in-addr.arpa</code>",
          "<code>40.30.20.10.in-addr.arpa</code>",
          "<code>40.30.20.10.ip6.arpa</code>",
          "<code>10.20.30.40.ptr.dns</code>"
        ],
        "answerIndex": 1,
        "explanation": "Phân giải ngược IPv4 phải đảo ngược thứ tự 4 octet rồi gắn <code>.in-addr.arpa</code> ⇒ <code>40.30.20.10.in-addr.arpa</code>."
      },
      {
        "question": "Bản ghi DNS nào dùng để ánh xạ tên miền sang máy chủ nhận thư điện tử (Mail Server)?",
        "options": [
          "Bản ghi <code>A</code>",
          "Bản ghi <code>CNAME</code>",
          "Bản ghi <code>MX</code>",
          "Bản ghi <code>PTR</code>"
        ],
        "answerIndex": 2,
        "explanation": "Mục 1: <code>A</code> (IPv4), <code>AAAA</code> (IPv6), <code>CNAME</code> (bí danh), <code>MX</code> (Mail Server), <code>NS</code> (DNS thẩm quyền), <code>PTR</code> (ngược)."
      },
      {
        "question": "Khi máy khách nhận được gói đáp ứng DNS qua UDP có cờ <code>TC = 1</code> (Truncated) trong phần Header 12 byte, hành động đúng tiếp theo của máy khách là gì?",
        "options": [
          "Bỏ qua hoàn toàn tên miền vì tên miền không tồn tại (NXDOMAIN)",
          "Chuyển sang mở kết nối TCP cổng 53 để truy vấn lại toàn bộ bản tin đáp ứng",
          "Gửi lại gói UDP với trường TTL tăng gấp đôi",
          "Đổi sang giao thức DHCP cổng 67 để xin lại địa chỉ IP"
        ],
        "answerIndex": 1,
        "explanation": "Cờ <code>TC = 1</code> báo hiệu bản tin đáp ứng vượt kích thước gói UDP và bị cắt cụt; khi đó máy khách phải chuyển sang dùng <strong>TCP cổng 53</strong> để nhận đầy đủ dữ liệu."
      }
    ]
  },
  {
    "topic": "Thư điện tử",
    "diagramKey": "email_ftp_architecture",
    "order": 4,
    "inheritsFrom": "DNS bản ghi MX và giao thức TCP.",
    "contextIntro": "Khác với trang Web bạn bấm là mở ngay, gửi một bức thư điện tử không yêu cầu máy tính người nhận phải đang bật lúc đó — bức thư cần đi qua các 'bưu cục trung gian' (Mail Server). Chuyên đề này làm rõ sự phối hợp giữa <strong>SMTP (đẩy thư đi)</strong>, <strong>MIME (đính kèm tệp)</strong> và <strong>POP3/IMAP4 (kéo thư về)</strong> trong kiến trúc Email hoàn chỉnh.",
    "corePrinciples": [
      "Kiến trúc hệ thống Email chuẩn gồm 3 thành phần: <strong>UA (User Agent</strong> — phần mềm đọc/soạn thư như Outlook/Webmail), <strong>MTA (Mail Transfer Agent</strong> — máy chủ chuyển tiếp thư dùng SMTP), và <strong>MAA (Message Access Agent</strong> — dịch vụ lấy thư về hộp thư người dùng bằng POP3/IMAP4).",
      "<strong>SMTP (TCP cổng 25)</strong> là giao thức <strong>đẩy (Push)</strong> dùng để gửi thư từ máy khách lên máy chủ gửi và chuyển tiếp giữa các máy chủ thư (MTA ↔ MTA). Tiêu chuẩn <strong>MIME</strong> mở rộng SMTP để đính kèm tệp nhị phân, ảnh và ký tự không phải ASCII (tiếng Việt UTF-8).",
      "Truy cập hộp thư nhận dùng giao thức <strong>kéo (Pull)</strong>: <strong>POP3 (cổng 110)</strong> tải thư về máy cục bộ (có tùy chọn giữ/xóa trên server nhưng không đồng bộ thư mục/trạng thái giữa nhiều thiết bị); <strong>IMAP4 (cổng 143)</strong> giữ thư trên máy chủ và đồng bộ hóa thư mục, trạng thái đã đọc trên mọi thiết bị.",
      "<strong>Mailbox so với hàng đợi spool/queue:</strong> <strong>Mailbox</strong> nằm trên máy chủ thư nhận, lưu thư <strong>đã giao thành công</strong> cho một người nhận cụ thể để người đó truy cập bằng POP3/IMAP4/Webmail. <strong>Hàng đợi spool/queue</strong> nằm tại MTA gửi hoặc MTA chuyển tiếp, lưu tạm thư <strong>đang chờ chuyển tiếp hoặc thử gửi lại</strong> khi máy chủ đích chưa sẵn sàng; thư được xóa khỏi hàng đợi sau khi chuyển giao thành công hoặc bị trả lại khi hết thời gian thử lại.",
      "<strong>Cấu trúc địa chỉ thư:</strong> Địa chỉ có dạng <code>local-part@domain</code>. Phần <strong>domain</strong> sau dấu <code>@</code> xác định miền thư đích, dùng để tìm máy chủ nhận thư của miền đó; phần <strong>local-part</strong> trước dấu <code>@</code> định danh hộp thư cục bộ của người nhận trong miền thư, do hệ thống thư của miền đích diễn giải.",
      "<strong>Kết thúc nội dung thư trong SMTP:</strong> Sau khi máy khách gửi lệnh <code>DATA</code> và máy chủ phản hồi <code>354</code>, máy khách gửi các trường tiêu đề, một dòng trống rồi đến nội dung thư. Toàn bộ dữ liệu kết thúc bằng một dòng chỉ chứa dấu chấm, tức chuỗi <code>&lt;CRLF&gt;.&lt;CRLF&gt;</code>; chỉ khi nhận được dấu kết thúc này máy chủ mới xử lý và phản hồi kết quả chấp nhận thư.",
      "<strong>Quy trình lệnh &amp; mã phản hồi SMTP đầy đủ:</strong> Mở TCP cổng 25 và nhận <code>220</code> từ server $\\rightarrow$ <code>HELO/EHLO</code> $\\rightarrow$ <code>MAIL FROM:&lt;người_gửi&gt;</code> (địa chỉ phong bì) $\\rightarrow$ <code>RCPT TO:&lt;người_nhận&gt;</code> $\\rightarrow$ <code>DATA</code> (server trả <code>354</code>) $\\rightarrow$ nội dung thư kết thúc bằng <code>&lt;CRLF&gt;.&lt;CRLF&gt;</code> (server trả <code>250 OK</code>) $\\rightarrow$ <code>QUIT</code> (<code>221</code>). Lưu ý: <code>MAIL FROM:</code> là địa chỉ trên phong bì giao thức SMTP, khác với header <code>From:</code> bên trong nội dung thư.",
      "<strong>Bảo mật tầng ứng dụng cho Email (MMT.pdf Mục 6.6 &amp; 7.9, tr. 292, 369–371):</strong> Thư điện tử là giao tiếp <strong>một chiều</strong> (người gửi và người nhận không cần trực tuyến đồng thời) nên không thể áp dụng trực tiếp SSL/TLS (vốn yêu cầu kết nối hai chiều). Do đó, bảo mật đầu–cuối cho Email dùng <strong>PGP (Pretty Good Privacy)</strong> hoặc <strong>S/MIME</strong>. <strong>3 ứng dụng chính của PGP:</strong> (1) Mã hóa email bảo mật nội dung, (2) Xác minh danh tính người gửi &amp; toàn vẹn (chữ ký số — người nhận dùng Public Key của người gửi để kiểm tra), và (3) Mã hóa tệp lưu trữ trên thiết bị/cloud (thường dùng RSA). Lưu ý đặc thù trong giáo trình: PGP <strong>không cung cấp công cụ khôi phục mật khẩu</strong> nếu người dùng quên khóa bảo vệ."
    ],
    "quickFormulas": "<p><strong>Luồng đi 1 bức thư chuẩn:</strong> <code>Người gửi (UA)</code> —[SMTP/HTTPS]→ <code>Mail Server gửi (MTA)</code> —[SMTP:25]→ <code>Mail Server nhận (MTA)</code> —[POP3:110 / IMAP4:143 / HTTPS]→ <code>Người nhận (UA)</code>.</p><p><strong>Địa chỉ thư:</strong> <code>local-part@domain</code> &nbsp;|&nbsp; <strong>Kết thúc DATA:</strong> <code>354</code> → tiêu đề + dòng trống + nội dung → <code>&lt;CRLF&gt;.&lt;CRLF&gt;</code> → <code>250 OK</code> → <code>QUIT (221)</code>.</p>",
    "examTraps": [
      "Nhầm SMTP dùng để lấy thư từ hộp thư nhận về máy người dùng — SMTP chỉ dùng để <strong>đẩy thư đi</strong>; lấy thư về phải dùng POP3, IMAP4 hoặc HTTPS (Webmail).",
      "Nhầm POP3 đồng bộ trạng thái đã đọc/thư mục giữa điện thoại và laptop giống IMAP4 — chỉ có <strong>IMAP4</strong> (cổng 143) giữ thư và đồng bộ đầy đủ trên máy chủ.",
      "Nhầm mailbox với hàng đợi spool/queue: mailbox chứa thư đã giao cho người nhận, còn spool/queue chứa thư đang chờ chuyển tiếp hoặc gửi lại tại MTA.",
      "Nhầm vai trò hai phần của địa chỉ thư: domain sau dấu @ xác định miền thư đích, còn local-part trước dấu @ định danh hộp thư trong miền đó.",
      "Cho rằng nội dung thư kết thúc ngay khi hết phần thân thư: trong SMTP DATA, phải gửi thêm dòng chỉ chứa dấu chấm <code>&lt;CRLF&gt;.&lt;CRLF&gt;</code> sau phản hồi 354.",
      "Nhầm <code>MAIL FROM:</code> (lệnh điều khiển trên phong bì SMTP) với trường tiêu đề <code>From:</code> (phần nội dung hiển thị cho người đọc thư).",
      "Nhầm SSL/TLS có thể bảo vệ trực tiếp đầu–cuối cho toàn bộ luồng Email giữa người gửi và người nhận — vì Email giao tiếp một chiều nên phải dùng giao thức tầng ứng dụng chuyên biệt như <strong>PGP</strong> hoặc <strong>S/MIME</strong>."
    ],
    "quickChecks": [
      {
        "question": "Theo luồng đi bức thư ở Mục 2, giao thức nào dùng để <strong>đẩy thư</strong> giữa các máy chủ thư (MTA ↔ MTA)?",
        "options": [
          "POP3 (cổng 110)",
          "IMAP4 (cổng 143)",
          "SMTP (cổng 25)",
          "FTP (cổng 21)"
        ],
        "answerIndex": 2,
        "explanation": "SMTP (cổng 25) là giao thức đẩy thư (Push) giữa các MTA; POP3/IMAP4 là giao thức kéo thư (Pull) về hộp thư người nhận."
      },
      {
        "question": "Ưu điểm chính của IMAP4 so với POP3 khi người dùng đọc thư trên nhiều thiết bị (điện thoại + laptop) là gì?",
        "options": [
          "IMAP4 chạy trên UDP nên nhanh hơn",
          "IMAP4 giữ thư trên máy chủ và đồng bộ thư mục, trạng thái đã đọc giữa các thiết bị",
          "IMAP4 tự động xóa thư trên máy chủ ngay sau khi tải",
          "IMAP4 thay thế hoàn toàn SMTP khi gửi thư đi"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1: POP3 thiên về tải về cục bộ không đồng bộ thư mục/trạng thái; IMAP4 đồng bộ trạng thái trên máy chủ."
      },
      {
        "question": "Trong phiên gửi thư SMTP, sau khi máy chủ phản hồi mã <code>354</code> cho lệnh <code>DATA</code>, máy khách dùng chuỗi ký tự nào để báo hiệu kết thúc nội dung bức thư?",
        "options": [
          "Chuỗi <code>QUIT</code> trên một dòng riêng",
          "Chuỗi <code>&lt;CRLF&gt;.&lt;CRLF&gt;</code> (một dòng chỉ chứa duy nhất dấu chấm <code>.</code>)",
          "Chuỗi <code>EOF</code> in hoa",
          "Dòng tiêu đề <code>Content-Length: 0</code>"
        ],
        "answerIndex": 1,
        "explanation": "Theo chuẩn SMTP, sau mã <code>354</code>, máy khách truyền tiêu đề, dòng trống, nội dung và kết thúc bằng <code>&lt;CRLF&gt;.&lt;CRLF&gt;</code> để máy chủ xác nhận <code>250 OK</code>."
      }
    ]
  },
  {
    "topic": "FTP",
    "diagramKey": "email_ftp_architecture",
    "order": 5,
    "inheritsFrom": "TCP và kiến trúc Client–Server có trạng thái.",
    "contextIntro": "Khi truyền các tệp lớn hai chiều giữa máy trạm và máy chủ, <strong>FTP</strong> tách hẳn kênh gửi lệnh (đăng nhập, chuyển thư mục) khỏi kênh truyền dữ liệu tệp để dễ kiểm soát và ngắt truyền kịp thời. Hiểu rõ kiến trúc <strong>2 kết nối TCP (ngoài băng)</strong> và sự khác nhau giữa <strong>Active vs Passive mode</strong> sẽ giúp bạn tránh bẫy về cổng 20/21 và lỗi tường lửa/NAT.",
    "corePrinciples": [
      "FTP (File Transfer Protocol) chạy trên TCP và sử dụng <strong>điều khiển ngoài băng (Out-of-band control)</strong> bằng 2 kết nối TCP tách biệt: Kết nối Điều khiển (Control — cổng <code>21</code>, giữ suốt phiên đăng nhập) và Kết nối Dữ liệu (Data — mở mới cho mỗi lần truyền tệp/danh sách thư mục).",
      "FTP là giao thức <strong>có trạng thái (Stateful)</strong> vì máy chủ phải lưu thư mục hiện hành và trạng thái xác thực của từng phiên.",
      "Phân biệt 2 chế độ dữ liệu: Trong <strong>Active FTP</strong>, máy chủ chủ động mở kết nối dữ liệu từ cổng <code>20</code> tới cổng của máy khách (dễ bị tường lửa/NAT phía client chặn); trong <strong>Passive FTP (PASV)</strong>, máy khách chủ động mở kết nối dữ liệu tới một cổng tạm do máy chủ thông báo (thân thiện với NAT/Firewall).",
      "<strong>Lệnh FTP cơ bản:</strong> <code>USER</code> gửi tên đăng nhập, <code>PASS</code> gửi mật khẩu, <code>RETR</code> tải tệp từ máy chủ về máy khách, <code>STOR</code> tải tệp từ máy khách lên máy chủ, <code>LIST</code> yêu cầu danh sách thư mục và <code>QUIT</code> kết thúc phiên. Các lệnh này đi qua kết nối điều khiển; nội dung tệp hoặc danh sách thư mục được truyền qua kết nối dữ liệu.",
      "<strong>Cấu trúc dữ liệu và chế độ truyền mặc định:</strong> FTP mặc định dùng cấu trúc <strong>File</strong> (<code>STRU F</code>) và chế độ <strong>Stream</strong> (<code>MODE S</code>). Các lựa chọn cấu trúc khác gồm <strong>Record</strong> (<code>STRU R</code>) và <strong>Page</strong> (<code>STRU P</code>); các chế độ truyền khác gồm <strong>Block</strong> (<code>MODE B</code>) và <strong>Compressed</strong> (<code>MODE C</code>).",
      "<strong>Đối chiếu với HTTP:</strong> HTTP cơ bản là giao thức <strong>stateless</strong> và dùng điều khiển <strong>in-band</strong>: dòng yêu cầu/đáp ứng, các header và phần body được gửi trong cùng một kết nối TCP, thay vì tách kênh điều khiển và kênh dữ liệu như FTP."
    ],
    "quickFormulas": "<p><strong>Hai kênh FTP (TCP):</strong> Kênh lệnh <code>Port 21</code> (duy trì suốt phiên) | Kênh dữ liệu <code>Port 20</code> (chỉ phía server trong <strong>Active Mode</strong>; Passive Mode dùng cổng tạm &gt; 1023).</p><table><tr><th>Mã đáp ứng FTP</th><th>Ý nghĩa</th></tr><tr><td><code>220</code></td><td>Dịch vụ sẵn sàng cho người dùng mới</td></tr><tr><td><code>331</code></td><td>Tên người dùng hợp lệ, cần gửi mật khẩu</td></tr><tr><td><code>230</code></td><td>Đăng nhập thành công</td></tr><tr><td><code>150</code></td><td>Sắp mở kết nối dữ liệu</td></tr><tr><td><code>221</code></td><td>Đóng phiên và kết nối điều khiển</td></tr></table>",
    "examTraps": [
      "Khẳng định cứng rằng FTP luôn dùng cổng 20 cho mọi chế độ — cổng 20 chỉ là cổng nguồn phía máy chủ trong <strong>Active FTP</strong>.",
      "Nhầm FTP là giao thức không trạng thái (Stateless) như HTTP — FTP phải nhớ trạng thái đăng nhập và thư mục hiện hành của từng phiên nên là <strong>Stateful</strong>.",
      "Đảo chiều <code>RETR</code> và <code>STOR</code>: <code>RETR</code> là tải xuống từ máy chủ, còn <code>STOR</code> là tải lên máy chủ.",
      "Mã <code>331</code> chỉ cho biết máy chủ đang yêu cầu mật khẩu; đăng nhập chỉ thành công khi nhận mã <code>230</code>.",
      "Trộn lẫn hai nhóm lựa chọn của FTP: File/Record/Page là <strong>cấu trúc dữ liệu</strong>, còn Stream/Block/Compressed là <strong>chế độ truyền</strong>; mặc định là File và Stream."
    ],
    "quickChecks": [
      {
        "question": "Vì sao FTP được gọi là giao thức điều khiển ngoài băng (Out-of-band control)?",
        "options": [
          "Vì FTP chạy hoàn toàn trên giao thức UDP",
          "Vì FTP tách riêng kết nối TCP điều khiển (cổng 21) và kết nối TCP truyền dữ liệu",
          "Vì FTP không lưu trạng thái thư mục hiện hành",
          "Vì FTP truyền dữ liệu bằng sóng hồng ngoại"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1: FTP dùng 2 kết nối TCP độc lập — kênh lệnh cổng 21 duy trì suốt phiên và kênh dữ liệu mở riêng khi truyền tệp."
      },
      {
        "question": "Chế độ FTP nào thân thiện với NAT/Firewall phía Client vì chính Client chủ động mở kết nối dữ liệu tới cổng tạm của Server?",
        "options": [
          "Active FTP",
          "Passive FTP (PASV)",
          "Stateless FTP",
          "Broadcast FTP"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1–3: Trong Passive FTP, Client chủ động kết nối tới cổng tạm của Server; còn cổng 20 chỉ dùng phía Server ở Active FTP."
      }
    ]
  },
  {
    "topic": "DHCP",
    "diagramKey": "dhcp_dora_arp",
    "order": 6,
    "inheritsFrom": "Chương 4: IPv4, Subnet Mask, Gateway và Chương 3: UDP.",
    "contextIntro": "Thử tưởng tượng bạn phải tự gõ tay IP, Subnet Mask, Gateway và DNS mỗi khi bước vào quán cà phê hay lớp học mới — vừa chậm vừa dễ trùng IP. <strong>DHCP</strong> tự động hóa hoàn toàn việc đó chỉ trong vài mili-giây bằng chu trình <strong>DORA</strong> trên nền UDP Broadcast. Bài học giúp bạn nắm chắc cặp cổng <code>67/68</code>, 4 thông số cấp phát và khái niệm thời hạn thuê (Lease Time).",
    "corePrinciples": [
      "DHCPv4 (Dynamic Host Configuration Protocol) chạy ở tầng Ứng dụng trên nền <strong>UDP (Server cổng 67, Client cổng 68)</strong>, giúp tự động cấp phát 4 thông số mạng thiết yếu: Địa chỉ IP, Mặt nạ mạng con (Subnet Mask), Cổng mặc định (Default Gateway) và Máy chủ DNS.",
      "Chu trình cấp phát 4 bước <strong>DORA</strong> (Client chưa có IP nên dùng nguồn <code>0.0.0.0</code>, đích quảng bá <code>255.255.255.255</code>): (1) <strong>Discover</strong> (Client tìm server), (2) <strong>Offer</strong> (Server đề nghị IP), (3) <strong>Request</strong> (Client xin nhận IP đã chọn), (4) <strong>ACK</strong> (Server xác nhận cấp phát kèm thời hạn thuê Lease Time).",
      "Nếu máy chủ DHCP nằm ở mạng con khác, Router biên đóng vai trò <strong>DHCP Relay Agent</strong> chuyển tiếp bản tin quảng bá Discover/Request thành gói Unicast gửi thẳng tới DHCP Server (vì mặc định Router chặn Broadcast).",
      "<strong>Quảng bá ở cả tầng 2 và tầng 3:</strong> Khung Ethernet mang <strong>DHCP Discover</strong> dùng địa chỉ MAC đích quảng bá <code>FF:FF:FF:FF:FF:FF</code>, kết hợp với IP đích <code>255.255.255.255</code>, để mọi thiết bị trong LAN nhận được bản tin dù client chưa biết địa chỉ của DHCP Server.",
      "<strong>Tiến hóa RARP → BOOTP → DHCP:</strong> <strong>RARP</strong> hoạt động ở tầng 2 để ánh xạ MAC sang IP, chỉ quảng bá trong LAN và không đi qua router. <strong>BOOTP</strong> chuyển lên UDP/IP, có thể qua relay, nhưng chủ yếu cấp cấu hình theo ánh xạ tĩnh đã đăng ký. <strong>DHCP</strong> kế thừa BOOTP và bổ sung cấp phát động từ dải địa chỉ, thời hạn thuê <strong>lease</strong>, gia hạn và nhiều tùy chọn cấu hình.",
      "<strong>Vì sao DHCPREQUEST gửi quảng bá:</strong> Sau khi chọn một Offer, client quảng bá <strong>DHCPREQUEST</strong> kèm định danh server được chọn để server đó xác nhận bằng ACK, đồng thời thông báo cho các DHCP Server còn lại biết lựa chọn và <strong>thu hồi các địa chỉ IP đã chào</strong> về dải cấp phát.",
      "<strong>Chi tiết địa chỉ trong 4 bước DORA:</strong> (1) <code>DHCPDISCOVER</code>: Client gửi Broadcast (Src IP = <code>0.0.0.0</code>, Dst IP = <code>255.255.255.255</code>, Dst MAC = <code>FF:FF:FF:FF:FF:FF</code>); (2) <code>DHCPOFFER</code>: Server đề nghị IP (Unicast hoặc Broadcast tùy cờ Broadcast); (3) <code>DHCPREQUEST</code>: Client gửi Broadcast (Src IP = <code>0.0.0.0</code>, Dst IP = <code>255.255.255.255</code>) kèm Server ID đã chọn; (4) <code>DHCPACK</code>: Server xác nhận cấp phát kèm Lease Time.",
      "<strong>Chu kỳ gia hạn thời gian thuê (Lease Renewal):</strong> Tại mốc $T_1 = 50\\%$ thời hạn thuê, Client gửi <code>DHCPREQUEST</code> dạng <strong>Unicast</strong> trực tiếp tới server đã cấp để gia hạn; nếu không được phản hồi đến mốc $T_2 = 87{,}5\\%$ (Rebinding), Client gửi <code>DHCPREQUEST</code> dạng <strong>Broadcast</strong> tới mọi DHCP Server; hết $100\\%$ thời hạn vẫn thất bại thì giải phóng IP và làm lại DORA từ đầu."
    ],
    "quickFormulas": "<p><strong>Ghi nhớ DHCP:</strong> Giao vận <code>UDP 67/68</code> | Quy trình <code>D-O-R-A</code> | Cấp: <code>IP + Mask + Gateway + DNS</code>.</p><p><strong>Mốc gia hạn Lease:</strong> $T_1 = 0{,}5 \\times \\text{Lease}$ (Unicast) $\\rightarrow$ $T_2 = 0{,}875 \\times \\text{Lease}$ (Broadcast) $\\rightarrow$ Hết hạn (làm lại DORA).</p><p><strong>Discover:</strong> MAC đích <code>FF:FF:FF:FF:FF:FF</code> | <strong>RARP:</strong> tầng 2, trong LAN | <strong>BOOTP:</strong> UDP/relay, cấp tĩnh | <strong>DHCP:</strong> cấp động theo lease.</p>",
    "examTraps": [
      "Nhầm DHCP chạy trên TCP — vì máy khách mới vào mạng chưa có địa chỉ IP nên không thể bắt tay 3 bước TCP, bắt buộc phải dùng UDP Broadcast.",
      "Đảo nhầm cổng Server (<code>67</code>) với cổng Client (<code>68</code>) trong DHCP, hoặc quên rằng máy chủ DHCP khác mạng con cần có DHCP Relay Agent.",
      "Nhầm <code>FF:FF:FF:FF:FF:FF</code> là địa chỉ IP quảng bá; đây là địa chỉ MAC đích, còn IP đích của DHCP Discover là <code>255.255.255.255</code>.",
      "Cho rằng DHCPREQUEST luôn gửi unicast tới server đã chọn; trong bước chọn Offer, nó được quảng bá để các server không được chọn thu hồi IP đã chào.",
      "Nhầm RARP dùng UDP và qua được router như BOOTP/DHCP; RARP là giao thức tầng 2, bị giới hạn trong LAN.",
      "Cho rằng BOOTP cấp IP động theo lease như DHCP; BOOTP chủ yếu dựa trên cấu hình/ánh xạ tĩnh, còn lease là đặc trưng của DHCP."
    ],
    "quickChecks": [
      {
        "question": "Theo Mục 2, DHCP chạy trên giao thức giao vận và cặp cổng mặc định nào?",
        "options": [
          "TCP 20/21",
          "UDP 67 (Server) / 68 (Client)",
          "TCP 80/443",
          "UDP 53"
        ],
        "answerIndex": 1,
        "explanation": "DHCP dùng UDP (Server cổng 67, Client cổng 68) để máy mới vào mạng chưa có IP có thể gửi quảng bá Discover."
      },
      {
        "question": "Một máy trạm được cấp IP qua DHCPv4 với thời hạn thuê Lease Time $= 24$ giờ. Vào thời điểm nào máy trạm bắt đầu gửi gói <code>DHCPREQUEST</code> dạng <strong>Unicast</strong> để xin gia hạn với máy chủ đã cấp?",
        "options": [
          "Sau $6$ giờ ($25\\%$ thời hạn thuê)",
          "Sau $12$ giờ ($50\\%$ thời hạn thuê — mốc $T_1$)",
          "Sau $21$ giờ ($87{,}5\\%$ thời hạn thuê — mốc $T_2$)",
          "Đúng sau $24$ giờ khi địa chỉ IP đã hết hạn hoàn toàn"
        ],
        "answerIndex": 1,
        "explanation": "Mốc $T_1 = 50\\%$ ($12$ giờ) client gửi Unicast gia hạn; mốc $T_2 = 87{,}5\\%$ ($21$ giờ) mới gửi Broadcast rebinding."
      }
    ]
  },
  {
    "topic": "TELNET và SSH",
    "order": 7,
    "inheritsFrom": "TCP và mật mã hóa kênh truyền.",
    "contextIntro": "Quản trị viên mạng thường xuyên phải đăng nhập từ xa vào Switch, Router hoặc máy chủ Linux đặt ở phòng máy cách hàng trăm kilômét. Trước đây <strong>TELNET</strong> làm việc này nhưng để lộ nguyên mật khẩu dạng văn bản rõ trên đường dây, dẫn tới sự ra đời của <strong>SSH</strong> mã hóa toàn bộ phiên. Sau bài học, bạn sẽ ghi nhớ ngay cặp cổng <code>22/23</code> và lý do bảo mật đằng sau.",
    "corePrinciples": [
      "TELNET (TCP cổng <code>23</code>) cho phép truy cập dòng lệnh từ xa nhưng truyền toàn bộ dữ liệu (bao gồm tên đăng nhập và mật khẩu) ở dạng <strong>văn bản rõ (plaintext)</strong> nên rất dễ bị nghe lén bằng Wireshark.",
      "SSH (Secure Shell — TCP cổng <code>22</code>) thay thế an toàn cho Telnet bằng cách mã hóa toàn bộ phiên làm việc, xác thực máy chủ/người dùng bằng mật mã khóa công khai và đảm bảo toàn vẹn dữ liệu.",
      "Ngoài dòng lệnh từ xa, SSH còn hỗ trợ truyền tệp an toàn qua các kênh tích hợp như <strong>SCP / SFTP</strong> và tạo đường hầm mã hóa (SSH Tunneling / Port Forwarding) bảo vệ lưu lượng ứng dụng khác.",
      "<strong>NVT trong TELNET:</strong> <strong>Network Virtual Terminal (NVT)</strong> là biểu diễn đầu cuối trừu tượng, trung gian chung mà hai phía cùng hiểu. Mỗi phía ánh xạ đặc tính đầu cuối cục bộ của mình sang NVT khi gửi và chuyển từ NVT sang định dạng cục bộ khi nhận, nhờ đó các loại đầu cuối khác nhau vẫn tương thích mà không cần biết chi tiết của nhau.",
      "<strong>Đàm phán tùy chọn TELNET bằng IAC:</strong> Byte <code>IAC</code> (Interpret As Command, giá trị <code>255</code>) báo hiệu dãy lệnh điều khiển, thường theo dạng <code>IAC &lt;lệnh&gt; &lt;tùy chọn&gt;</code>. <code>DO</code>/<code>DONT</code> yêu cầu <strong>phía bên kia</strong> bật/tắt một tùy chọn, còn <code>WILL</code>/<code>WONT</code> tuyên bố <strong>bên gửi</strong> sẽ/không thực hiện tùy chọn đó. Ví dụ <code>IAC WILL ECHO</code> nghĩa là bên gửi sẽ tự echo ký tự, trong khi <code>IAC DO ECHO</code> là yêu cầu phía bên kia thực hiện echo.",
      "<strong>Kiến trúc SSH-2:</strong> SSH-2 gồm ba giao thức con: <strong>SSH-TRANS</strong> (Transport Layer Protocol) thiết lập kênh truyền an toàn, <strong>SSH-AUTH</strong> (User Authentication Protocol) xác thực người dùng và <strong>SSH-CONN</strong> (Connection Protocol) quản lý phiên ứng dụng. SSH-CONN ghép nhiều <strong>kênh logic</strong> trên một kết nối SSH đã mã hóa duy nhất, chẳng hạn phiên shell, lệnh thực thi, SFTP/SCP và chuyển tiếp cổng.",
      "<strong>Thứ tự xếp chồng SSH-2:</strong> SSH-TRANS nằm <strong>ngay trên TCP</strong> và thực hiện trao đổi khóa, xác thực máy chủ, mã hóa cùng bảo vệ toàn vẹn để tạo kênh truyền an toàn. SSH-AUTH chạy trên kênh đó để xác thực người dùng; sau khi xác thực thành công, SSH-CONN mở và quản lý các kênh logic cho ứng dụng.",
      "<strong>Dịch vụ quản trị &amp; truyền tệp nhẹ (MMT.pdf):</strong> <strong>SNMP</strong> (Simple Network Management Protocol — UDP cổng <code>161</code> cho truy vấn/thiết lập, <code>162</code> cho cảnh báo Trap) dùng quản trị thiết bị mạng; <strong>TFTP</strong> (Trivial FTP — UDP cổng <code>69</code>) truyền tệp cấu hình/khởi động đơn giản không xác thực."
    ],
    "quickFormulas": "<table><thead><tr><th>Giao thức</th><th>Cổng TCP</th><th>Mã hóa kênh truyền</th><th>Khuyến nghị thực tế</th></tr></thead><tbody><tr><td>TELNET</td><td><code>23</code></td><td>Không (bản rõ)</td><td>Không dùng trên mạng sản xuất</td></tr><tr><td>SSH</td><td><code>22</code></td><td><strong>Có</strong> (mã hóa &amp; toàn vẹn)</td><td>Tiêu chuẩn quản trị từ xa</td></tr></tbody></table><table><thead><tr><th>Chồng giao thức SSH-2</th><th>Vai trò</th></tr></thead><tbody><tr><td>SSH-CONN</td><td>Ghép nhiều kênh logic: shell, SFTP/SCP, port forwarding</td></tr><tr><td>SSH-AUTH</td><td>Xác thực người dùng</td></tr><tr><td>SSH-TRANS</td><td>Trao đổi khóa, mã hóa, toàn vẹn</td></tr><tr><td>TCP cổng <code>22</code></td><td>Kết nối truyền tải nền</td></tr></tbody></table><p><strong>TELNET:</strong> <code>IAC DO/DONT &lt;tùy chọn&gt;</code> yêu cầu phía bên kia; <code>IAC WILL/WONT &lt;tùy chọn&gt;</code> tuyên bố của bên gửi.</p>",
    "examTraps": [
      "Đảo nhầm số cổng giữa SSH (22) và Telnet (23).",
      "Nhầm SFTP chạy trên FTP cổng 21 — thực tế SFTP (và SCP) chạy bên trong kết nối mã hóa của <strong>SSH (TCP cổng 22)</strong>.",
      "Nhầm <code>DO</code> với <code>WILL</code>: <code>DO</code> yêu cầu phía bên kia bật tùy chọn, còn <code>WILL</code> là bên gửi tuyên bố chính mình sẽ thực hiện tùy chọn.",
      "Đặt SSH-TRANS trên SSH-AUTH hoặc SSH-CONN — thực tế SSH-TRANS nằm ngay trên TCP, còn SSH-AUTH và SSH-CONN chạy trên kênh an toàn do SSH-TRANS tạo.",
      "Cho rằng mỗi kênh SSH-CONN cần một kết nối TCP riêng — nhiều kênh logic được ghép trên cùng một kết nối SSH đã mã hóa."
    ],
    "quickChecks": [
      {
        "question": "Theo bảng Mục 2, lý do cốt lõi khiến SSH (cổng 22) thay thế hoàn toàn TELNET (cổng 23) trong quản trị từ xa là gì?",
        "options": [
          "SSH chạy trên UDP nên nhanh hơn",
          "SSH mã hóa toàn bộ phiên làm việc và mật khẩu, còn TELNET truyền văn bản rõ (plaintext)",
          "TELNET không chạy được trên TCP/IP",
          "SSH không cần mật khẩu hay khóa xác thực"
        ],
        "answerIndex": 1,
        "explanation": "TELNET truyền toàn bộ lệnh và mật khẩu dạng bản rõ dễ bị nghe lén; SSH mã hóa và đảm bảo toàn vẹn phiên."
      },
      {
        "question": "Cổng TCP mặc định của SSH và TELNET lần lượt là bao nhiêu?",
        "options": [
          "23 và 22",
          "22 và 23",
          "21 và 22",
          "25 và 23"
        ],
        "answerIndex": 1,
        "explanation": "Bẫy Mục 3: SSH dùng cổng <code>22</code>, TELNET dùng cổng <code>23</code> (nhớ mẹo: S đứng trước T như 22 đứng trước 23)."
      }
    ]
  }
];
