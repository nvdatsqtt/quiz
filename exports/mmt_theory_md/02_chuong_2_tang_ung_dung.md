# Chương 2: Tầng Ứng dụng

- **Tên chương trong hệ thống:** Chủ đề 5: Tầng Ứng dụng & Lập trình Socket
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 7 sách `MMT.pdf` (Tầng Ứng dụng)
- **Số chuyên đề:** 7
- **Kế thừa:** Kế thừa Chương 1 về mô hình Client–Server/P2P, PDU Message và kiến trúc phân tầng.

## Tóm tắt chương

Nắm chắc cổng mặc định & giao vận nền (TCP/UDP) cùng nguyên lý hoạt động cốt lõi của HTTP/HTTPS (Cookie, GET/POST/HEAD), DNS (bản ghi A, AAAA, MX, CNAME, NS, PTR), Email (SMTP/POP3/IMAP4), FTP, DHCPv4 (4 bước DORA), TELNET/SSH và toàn trình từ trình duyệt đến Web server.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Giao thức | Cổng mặc định | Giao vận | Đặc điểm cốt lõi |
| --- | --- | --- | --- |
| HTTP / HTTPS | `80` / `443` | TCP | Stateless; dùng `Cookie` (4 thành phần) giữ phiên; `GET/POST/HEAD` |
| DNS | `53` | UDP (chính), TCP | Root → TLD → Authoritative; bản ghi `A, AAAA, CNAME, MX, NS, PTR` |
| DHCPv4 | `67` (Srv) / `68` (Cli) | UDP | 4 bước `DORA`: Discover → Offer → Request → ACK |
| SMTP / POP3 / IMAP4 | `25` / `110` / `143` | TCP | SMTP đẩy thư (Push); POP3/IMAP4 kéo thư (Pull) |
| FTP / TELNET / SSH | `21, 20` / `23` / `22` | TCP | FTP 2 kênh ngoài băng; SSH mã hóa thay Telnet bản rõ |

---

## Chuyên đề 2.1: Kiến trúc ứng dụng

- **Sơ đồ minh họa trực quan (SVG trên web):** `client_server_vs_p2p`
- **Kế thừa:** Chương 1 & 3: Mô hình Client–Server/P2P và Số cổng TCP/UDP.

### Bối cảnh tổng quan

Mọi lý thuyết ở các tầng dưới cuối cùng đều phục vụ cho các ứng dụng người dùng hằng ngày như lướt Web, gửi mail, tải tệp hay xem phim trực tuyến. Chuyên đề mở đầu Chương 2 hệ thống hóa toàn bộ **bảng ánh xạ Giao thức – Cổng – TCP/UDP** và so sánh toán học tốc độ phân phối tệp giữa **Client–Server và P2P** để làm nền cho toàn bộ chương.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Một máy chủ chạy đồng thời nhiều dịch vụ (như HTTP và FTP) trên cùng địa chỉ IP phân biệt yêu cầu thuộc dịch vụ nào dựa vào **số cổng đích (Destination Port)**.
2. Nhớ chính xác cặp Giao thức — Cổng mặc định — Giao vận nền là yêu cầu bắt buộc của Chương 2: HTTP (80/TCP), HTTPS (443/TCP), FTP (21 điều khiển & 20 dữ liệu Active/TCP), SSH (22/TCP), TELNET (23/TCP), SMTP (25/TCP), DNS (53/UDP & TCP), DHCP (67 server & 68 client/UDP), POP3 (110/TCP), IMAP4 (143/TCP).
3. Bài toán thời gian phân phối tệp kích thước $F$ tới $N$ máy khách (băng thông tải lên máy chủ $u_s$, tải xuống thấp nhất $d_{min}$, tổng tải lên các peer $\sum u_i$): Client–Server bị chặn bởi $N \cdot F / u_s$, còn P2P phân tán tải lên nên mở rộng tốt hơn nhiều.
4. **Máy chủ trong Client–Server:** Máy chủ **luôn bật thường trực** (always-on), có **địa chỉ IP cố định hoặc dễ tìm** (thường qua tên miền/DNS) và **lắng nghe (listen)** trên cổng dịch vụ để chờ yêu cầu từ Client; Client chủ động khởi tạo liên lạc và có thể có IP động, bật/tắt tùy ý.
5. **Kiến trúc Peer-to-Peer (P2P):** Không phụ thuộc vào một máy chủ luôn bật cố định; mỗi **peer** vừa là **máy khách yêu cầu dịch vụ** vừa là **máy chủ cung cấp dịch vụ/tài nguyên** cho các peer khác, nên tải được phân tán giữa các nút tham gia.
6. **[Mở rộng tham khảo] Redis:** Là **kho dữ liệu khóa–giá trị (key–value) lưu trong RAM**, thường dùng làm **bộ nhớ đệm (cache)** để truy xuất rất nhanh; ngoài chuỗi đơn giản, Redis còn hỗ trợ nhiều cấu trúc dữ liệu như **hash, list, set, sorted set**.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Mô hình phân phối tệp $F$ tới $N$ máy | Công thức thời gian tối thiểu |
| --- | --- |
| Client–Server | $D_{CS} \ge \max\left(\frac{NF}{u_s},\; \frac{F}{d_{min}}\right)$ |
| P2P | $D_{P2P} \ge \max\left(\frac{F}{u_s},\; \frac{F}{d_{min}},\; \frac{NF}{u_s + \sum u_i}\right)$ |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm cổng SMTP (25) với POP3 (110) hoặc SSH (22) với Telnet (23).
- Nhầm mô hình Client–Server luôn nhanh hơn P2P khi số máy tải $N$ rất lớn — băng thông tải lên của 1 máy chủ ($u_s$) nhanh chóng bị nghẽn, khiến thời gian phân phối tăng tuyến tính theo $N \cdot F / u_s$.
- Nhầm P2P là hoàn toàn không bao giờ dùng máy chủ hỗ trợ — điểm cốt lõi là không phụ thuộc máy chủ luôn bật cố định để cung cấp dịch vụ, dù một số hệ P2P vẫn có máy chủ thư mục/điều phối.
- Nhầm Redis là cơ sở dữ liệu quan hệ lưu chủ yếu trên đĩa — Redis lưu dữ liệu trong RAM theo mô hình khóa–giá trị và thường đóng vai trò cache.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Một máy chủ chạy cả Web (HTTP) và truyền tệp (FTP) trên cùng một địa chỉ IP. Máy chủ phân biệt yêu cầu gửi tới dịch vụ nào dựa vào thông tin gì?

- A. Địa chỉ MAC nguồn
- B. Số cổng đích (Destination Port) **(Đáp án đúng)**
- C. Trường TTL của IPv4
- D. Tên miền DNS gốc
- *Giải thích:* Mục 1 nêu rõ: Máy chủ phân biệt nhiều dịch vụ chạy trên cùng 1 IP dựa vào số cổng đích (HTTP = 80, FTP = 21).

**Câu 2:** Cặp giao thức và cổng mặc định nào sau đây ĐÚNG hoàn toàn?

- A. HTTP: 80, HTTPS: 443, SSH: 22, DNS: 53 **(Đáp án đúng)**
- B. HTTP: 21, HTTPS: 443, SSH: 23, DNS: 53
- C. SMTP: 110, POP3: 25, FTP: 22, SSH: 21
- D. DHCP: 80, HTTP: 67, DNS: 143, IMAP4: 53
- *Giải thích:* Cổng chuẩn: HTTP (80), HTTPS (443), SSH (22), DNS (53); còn Telnet (23), SMTP (25), POP3 (110), IMAP4 (143).

---

## Chuyên đề 2.2: Web và HTTP

- **Sơ đồ minh họa trực quan (SVG trên web):** `http_rtt_timeline`
- **Kế thừa:** Chương 3: Bắt tay 3 bước TCP ($1\text{ RTT}$) và luồng byte.

### Bối cảnh tổng quan

Mỗi khi bạn mở một trang Web có nhiều hình ảnh, trình duyệt phải mở kết nối TCP và trao đổi hàng loạt thông điệp **HTTP**. Việc hiểu sự khác nhau giữa **Non-persistent và Persistent**, vai trò của Cookie/Web Cache cùng các nhóm mã trạng thái `2xx–5xx` giúp bạn tính chính xác số RTT tải trang và giải thích cách Web hiện đại tối ưu tốc độ.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Trình duyệt Web (Giáo trình MTA/Slide 13 Ch05) gồm 3 thành phần: Bộ điều khiển (Controller), Giao thức khách (Client Protocols — HTTP/FTP) và Bộ thông dịch (Interpreters — HTML/CSS/JS). Tài liệu Web chia 3 loại: Tĩnh (Static — lưu sẵn), Động (Dynamic — sinh tại Server khi có yêu cầu), Chủ động (Active — chạy mã tại Browser/Client).
2. HTTP là giao thức không trạng thái (Stateless) chạy trên TCP cổng 80 (HTTPS cổng 443). Các phương thức chính gồm: `GET` (lấy tài nguyên), `POST` (gửi dữ liệu biểu mẫu lên máy chủ xử lý), `HEAD` (chỉ lấy phần tiêu đề, không lấy body), `PUT` (tải/ghi đè tệp lên server) và `DELETE` (xóa tài nguyên).
3. Cơ chế **Cookie** trong HTTP (Slide 31–34 ch05.pptx) giúp duy trì trạng thái phiên làm việc/giỏ hàng gồm đúng 4 thành phần: (1) dòng header `Set-Cookie` trong thông điệp HTTP Response từ server, (2) dòng header `Cookie` trong các HTTP Request tiếp theo từ client, (3) tệp cookie được trình duyệt lưu giữ trên máy người dùng, và (4) cơ sở dữ liệu hậu trường ánh xạ mã cookie tại máy chủ Web.
4. Toàn trình khi nhập URL vào trình duyệt: *(nếu máy mới vào mạng, trước đó cần `DHCP` để lấy IP/DNS/Gateway và `ARP` để tìm MAC của Default Gateway)* → (1) Trình duyệt tách tên miền và truy vấn `DNS` để lấy địa chỉ IP máy chủ Web → (2) Mở kết nối `TCP` bằng bắt tay 3 bước tới cổng 80 (HTTP) hoặc 443 (HTTPS) → (3) Gửi thông điệp `HTTP Request` (ví dụ `GET /index.html`) → (4) Nhận `HTTP Response` (`200 OK` kèm HTML/Cookie) và tiếp tục tải các đối tượng liên quan.
5. Kết nối HTTP/1.0 Non-persistent mở một kết nối TCP riêng cho mỗi đối tượng ($2\text{ RTT}$/đối tượng nếu nối tiếp); HTTP/1.1 Persistent dùng lại 1 kết nối TCP chung ($1\text{ RTT}$ bắt tay + $1\text{ RTT}$ HTML + $1\text{ RTT}$/ảnh nếu không pipeline). Nhóm mã trạng thái: `2xx` (thành công — 200 OK), `3xx` (chuyển hướng/cache — 301, 304), `4xx` (lỗi client — 404), `5xx` (lỗi server — 500).
6. **Cấu trúc thông điệp HTTP:** Dòng đầu là `Request Line` (phương thức, URI, phiên bản) trong yêu cầu hoặc `Status Line` (phiên bản, mã trạng thái, cụm mô tả) trong đáp ứng; tiếp theo là các dòng tiêu đề dạng `Tên: giá trị`, một **dòng trống kết thúc bằng CRLF** (`\r\n`) phân tách phần tiêu đề với phần thân, cuối cùng là **phần thân (body)** nếu có. `GET` thường không có thân yêu cầu, còn `POST`/`PUT` thường mang dữ liệu trong thân.
7. **Tiêu đề Host:** HTTP/1.1 **bắt buộc** có tiêu đề `Host` trong Request, chứa tên miền và có thể kèm cổng, nhưng không chứa đường dẫn. Nhờ đó, một máy chủ có thể **lưu trữ ảo (virtual hosting)** nhiều tên miền trên cùng một địa chỉ IP và cổng, rồi dùng giá trị `Host` để chọn đúng website; thiếu tiêu đề này có thể bị trả `400 Bad Request`.
8. **[Mở rộng tham khảo] Postman:** Là công cụ giao diện đồ họa hỗ trợ soạn, lưu và tổ chức các yêu cầu API, đặc biệt là REST API; gửi yêu cầu tới máy chủ rồi xem mã trạng thái, tiêu đề, phần thân đáp ứng và thời gian phản hồi. Postman là **công cụ kiểm thử/phát triển**, không phải một giao thức hay thành phần bắt buộc của HTTP.
9. **Lưu lượng qua Proxy Cache:** Nếu có $\lambda$ yêu cầu/giây, mỗi đối tượng dài $L$ bit và tỉ lệ trúng đệm là $h$, lưu lượng gốc là $\lambda L$ bit/s. Chỉ phần trượt đệm $(1-h)\lambda L$ bit/s phải đi qua đường truyền truy cập ra Internet, nên mức sử dụng đường truyền này là $U=\dfrac{(1-h)\lambda L}{R_{\text{access}}}$; nếu $L$ tính bằng byte thì nhân thêm $8$.
10. **Lợi ích của Proxy Cache:** Proxy đặt gần phía client lưu các đối tượng thường được truy cập. Khi trúng đệm, client nhận đối tượng ngay từ proxy nên **giảm thời gian phản hồi**, đồng thời **giảm lưu lượng trên đường truyền Internet ra ngoài** và giảm tải cho máy chủ gốc; chỉ khi trượt đệm proxy mới phải lấy đối tượng từ máy chủ gốc.
11. **HTTP/2 và HTTP/3:** HTTP/2 dùng **đóng khung nhị phân**, ghép nhiều **luồng (stream)** độc lập trên **một kết nối TCP** và nén tiêu đề bằng **HPACK**. HTTP/3 thay TCP bằng **QUIC chạy trên UDP**, tích hợp bảo mật TLS và cho các luồng độc lập hơn, giúp giảm ảnh hưởng của nghẽn đầu hàng đợi ở tầng giao vận.
12. **401 so với 403:** `401 Unauthorized` thực chất báo client **chưa xác thực hoặc thông tin xác thực không hợp lệ**, thường kèm tiêu đề `WWW-Authenticate` để yêu cầu đăng nhập. `403 Forbidden` nghĩa là máy chủ hiểu yêu cầu nhưng **từ chối cấp quyền truy cập** tài nguyên; xác thực lại thường không giải quyết được lỗi này.
13. **Conditional GET và 304:** Khi đã có bản đệm, client gửi `GET` kèm `If-Modified-Since` với thời điểm sửa đổi đã lưu. Nếu tài nguyên chưa thay đổi, máy chủ trả `304 Not Modified` với **phần thân rỗng** và client tiếp tục dùng bản đệm; nếu đã thay đổi, máy chủ trả `200 OK` kèm nội dung mới.
14. **Phân nhóm tiêu đề HTTP truyền thống:** Gồm **General Headers** áp dụng cho toàn bộ thông điệp, **Request Headers** mô tả yêu cầu/client, **Response Headers** mô tả đáp ứng/máy chủ và **Entity Headers** mô tả phần thân dữ liệu. Đặc biệt, `Content-Length` cho biết độ dài phần thân và `Content-Type` cho biết kiểu phương tiện của dữ liệu, nên cả hai là **Entity Headers**.
15. **[Mở rộng tham khảo] REST so với GraphQL:** REST tổ chức API quanh các **endpoint theo tài nguyên** như `/users/123`, kết hợp với động từ HTTP như `GET`, `POST`, `PUT`, `DELETE`. GraphQL thường dùng **một endpoint duy nhất** như `/graphql`, tại đó client gửi truy vấn chỉ định đúng các trường dữ liệu cần lấy, giúp hạn chế lấy thừa hoặc thiếu dữ liệu.
16. **Đủ 8 phương thức HTTP (Bảng 7.1 MMT.pdf tr. 318):** `GET` (lấy tài nguyên), `HEAD` (chỉ lấy header), `POST` (gửi dữ liệu xử lý), `PUT` (tải/ghi đè tài nguyên), `DELETE` (xóa tài nguyên), `TRACE` (phản hồi lại yêu cầu để chẩn đoán), `OPTIONS` (hỏi tùy chọn máy chủ hỗ trợ) và `CONNECT` (thiết lập đường hầm qua proxy).
17. **Cấu trúc địa chỉ URL chuẩn:** Gồm 4 thành phần `protocol://host[:port]/path` (ví dụ `https://example.edu.vn:443/index.html`).
18. **Quy trình giao tiếp 6 bước của HTTPS (MMT.pdf Mục 7.9, tr. 364):** HTTPS kết hợp `HTTP + SSL/TLS` (cổng `443`) sử dụng hạ tầng khóa công khai PKI kết hợp mã hóa đối xứng: (1) Client gửi yêu cầu tới địa chỉ `https://...`; (2) Server gửi lại **chứng chỉ số (Certificate)** của mình; (3) Trình duyệt kiểm tra chữ ký số của **CA (Certificate Authority)** và thời hạn chứng chỉ; (4) Client tự sinh **khóa phiên đối xứng ngẫu nhiên**, dùng **Public Key** của Server (trong chứng chỉ) để mã hóa khóa phiên rồi gửi lên Server; (5) Server dùng **Private Key** của mình giải mã để thu được khóa phiên; (6) Hai bên dùng chung **khóa phiên đối xứng** đó để mã hóa/giải mã toàn bộ dữ liệu trao đổi trong phiên.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Chế độ HTTP (1 HTML + $k$ ảnh nhỏ, bỏ qua truyền tệp) | Tổng số RTT tối thiểu |
| --- | --- |
| Non-persistent (tuần tự, 1 TCP/lần) | $2(1 + k)\text{ RTT}$ |
| Persistent không Pipeline | $1\text{ (TCP)} + 1\text{ (HTML)} + k\text{ (ảnh)} = (2 + k)\text{ RTT}$ |
| Persistent có Pipeline | $1\text{ (TCP)} + 1\text{ (HTML)} + 1\text{ (gửi loạt ảnh)} = 3\text{ RTT}$ |

| Mã trạng thái HTTP | Ý nghĩa chuẩn thi |
| --- | --- |
| `200 OK` | Thành công, trả tài nguyên trong phần thân |
| `301` / `302` / `304` | Chuyển hướng vĩnh viễn / tạm thời / Bản đệm còn hiệu lực (thân rỗng) |
| `400` / `401` / `403` / `404` | Sai cú pháp / Chưa xác thực / Cấm quyền / Không tìm thấy |
| `500` / `503` / `505` | Lỗi nội bộ server / Quá tải bảo trì / Không hỗ trợ phiên bản HTTP |

**Proxy cache:** $R_{\text{gốc}}=\lambda L$, $R_{\text{Internet}}=(1-h)\lambda L$, $U_{\text{access}}=\dfrac{(1-h)\lambda L}{R_{\text{access}}}$ với $\lambda$ là số yêu cầu/giây, $L$ là kích thước đối tượng tính bằng bit và $h$ là tỉ lệ trúng đệm.

**HTTPS (`443/TCP`):** Xác thực chứng chỉ (CA) $\rightarrow$ Trao đổi khóa phiên (bất đối xứng: mã hóa bằng Public Key Server, giải mã bằng Private Key Server) $\rightarrow$ Truyền dữ liệu (đối xứng bằng khóa phiên).

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm số thông điệp HTTP (Request + Response $= 2 \times \text{số đối tượng}$) với số kết nối TCP (Persistent chỉ cần 1 kết nối TCP nhưng vẫn gửi đủ từng cặp Request/Response!).
- Nhầm mã `4xx` (lỗi client) với `5xx` (lỗi server).
- Nhầm `401 Unauthorized` là thiếu quyền truy cập; thực chất 401 liên quan đến xác thực, còn 403 mới là bị từ chối quyền truy cập.
- `304 Not Modified` không phải lỗi và không mang lại thân tài nguyên; client dùng bản đã đệm sau khi vẫn gửi một Conditional GET.
- HTTP/2 ghép nhiều luồng trên một kết nối TCP, còn HTTP/3 dùng QUIC trên UDP chứ không dùng TCP.
- Khi tính lưu lượng qua đường truyền Internet có proxy, chỉ nhân phần trượt đệm $(1-h)$; phần trúng đệm vẫn tạo lưu lượng trong mạng cục bộ nhưng không đi qua đường truyền ra ngoài.
- `Content-Length` và `Content-Type` là Entity Headers vì mô tả phần thân, không phải Request Headers hay Response Headers theo cách phân nhóm truyền thống.
- Nhầm HTTPS dùng mật mã khóa công khai (bất đối xứng) để mã hóa toàn bộ nội dung trang Web — thực tế khóa công khai chỉ dùng để **xác thực và trao đổi khóa phiên**, còn dữ liệu phiên được mã hóa bằng **khóa đối xứng** để đảm bảo tốc độ.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo bảng Mục 2: Tải trang gồm $1$ HTML và $3$ ảnh nhỏ trên cùng server bằng **HTTP/1.1 Persistent không Pipeline** cần tối thiểu bao nhiêu RTT và tổng cộng bao nhiêu thông điệp HTTP?

- A. $5\text{ RTT}$ và $8$ thông điệp (4 Request + 4 Response) **(Đáp án đúng)**
- B. $8\text{ RTT}$ và $4$ thông điệp
- C. $3\text{ RTT}$ và $2$ thông điệp
- D. $4\text{ RTT}$ và $5$ thông điệp
- *Giải thích:* Persistent không Pipeline: $(2 + k)\text{ RTT} = 2 + 3 = 5\text{ RTT}$; $4$ đối tượng cần $4$ Request + $4$ Response $= 8$ thông điệp.

**Câu 2:** Nhóm mã trạng thái HTTP `4xx` và `5xx` lần lượt biểu thị điều gì?

- A. Thành công và Chuyển hướng
- B. Lỗi phía Client (ví dụ 404) và Lỗi phía Server (ví dụ 500) **(Đáp án đúng)**
- C. Lỗi phía Server và Lỗi phía Client
- D. Cache hợp lệ và Hết thời gian kết nối
- *Giải thích:* Mục 1 & 3: `2xx` Thành công, `3xx` Chuyển hướng/Cache (304), `4xx` Lỗi Client, `5xx` Lỗi Server.

**Câu 3:** Trong cơ chế Cookie của HTTP, khi người dùng truy cập lại một trang Web đã đăng nhập trước đó, trình duyệt gửi mã định danh phiên lên máy chủ thông qua thành phần nào?

- A. Dòng tiêu đề `Set-Cookie:` trong HTTP Request
- B. Dòng tiêu đề `Cookie:` trong HTTP Request **(Đáp án đúng)**
- C. Phương thức `HEAD` thay cho `GET`
- D. Trường `Options` trong Header IPv4
- *Giải thích:* Server cấp mã qua header `Set-Cookie:` trong HTTP Response; các lần truy cập sau, trình duyệt đính kèm mã đó vào header `Cookie:` trong HTTP Request.

**Câu 4:** Trong quy trình giao tiếp 6 bước của HTTPS (MMT.pdf Mục 7.9), sau khi trình duyệt xác thực thành công chứng chỉ số của máy chủ Web, trình duyệt dùng khóa nào để mã hóa khóa phiên đối xứng trước khi gửi lên máy chủ?

- A. Khóa riêng (Private Key) của máy chủ
- B. Khóa công khai (Public Key) của máy chủ lấy từ chứng chỉ số **(Đáp án đúng)**
- C. Khóa công khai của trình duyệt
- D. Mật khẩu đăng nhập của người dùng
- *Giải thích:* Client tạo khóa phiên đối xứng ngẫu nhiên, mã hóa bằng **Public Key của Server** (chỉ Private Key của Server mới giải mã được), sau đó hai bên dùng khóa phiên đối xứng đó cho toàn bộ phiên truyền thông.

---

## Chuyên đề 2.3: DNS

- **Sơ đồ minh họa trực quan (SVG trên web):** `dns_hierarchy_resolution`
- **Kế thừa:** UDP cổng 53, IPv4/IPv6 và kiến trúc phân cấp.

### Bối cảnh tổng quan

Con người dễ nhớ tên miền như `vnexpress.net` nhưng Router và máy tính chỉ định tuyến bằng địa chỉ IP khô khan. **DNS** đóng vai trò 'danh bạ toàn cầu' phân cấp gồm Root → TLD → Authoritative để dịch tên miền sang IP cực nhanh mà không bị quá tải. Học xong bài này, bạn sẽ nắm chắc truy vấn đệ quy/lặp, các bản ghi `A, AAAA, CNAME, MX, NS, PTR` và mẹo đảo octet.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. DNS phân giải tên miền sang địa chỉ IP (và ngược lại) theo cấu trúc cây phân cấp 3 lớp máy chủ: **Root DNS → TLD DNS (.vn, .com, .edu) → Authoritative DNS**. Tên miền đọc từ phải sang trái theo cấp giảm dần; mỗi nhãn tối đa 63 ký tự, toàn tên tối đa 255 byte.
2. Phân giải Đệ quy (Recursive — máy khách hỏi Local DNS, Local DNS lo đi tìm trọn gói) vs Phân giải Lặp (Iterative — Local DNS tự lần lượt hỏi Root → TLD → Authoritative theo địa chỉ giới thiệu). Bản ghi DNS được lưu đệm (Cache) theo thời gian `TTL`; Bộ nhớ đệm âm (Negative Caching) lưu tạm kết quả không tồn tại (`NXDOMAIN`).
3. Các loại bản ghi tài nguyên (RR): `A` (tên → IPv4), `AAAA` (tên → IPv6), `CNAME` (tên bí danh → tên chính tắc), `MX` (máy chủ nhận thư của miền), `NS` (máy chủ DNS có thẩm quyền của miền), `PTR` (phân giải ngược IP → tên miền dùng `in-addr.arpa` đảo thứ tự 4 octet IPv4).
4. Thông điệp đáp ứng DNS ngoài Header và Question chứa 3 phần bản ghi: **Answer** (câu trả lời), **Authority** (máy chủ NS có thẩm quyền), **Additional** (thông tin phụ trợ như IP của NS/MX). Máy chủ Primary lưu bản gốc vùng (zone file), máy chủ Secondary đồng bộ bản sao từ Primary qua Zone Transfer (TCP cổng 53).
5. **Nhà đăng ký tên miền (registrar):** Là tổ chức được **registry** (đơn vị quản lý cơ sở dữ liệu của một TLD như `.com`, `.vn`) ủy quyền làm đầu mối đăng ký cho người dùng: kiểm tra tên còn trống, thu phí, gửi thông tin chủ thể cùng tên/IP của các máy chủ NS lên registry để được ghi vào vùng TLD, và xử lý gia hạn/chuyển nhượng. Registrar không tự quản lý cơ sở dữ liệu TLD mà chỉ là kênh được ủy quyền.
6. **DDNS (Dynamic DNS):** Cơ chế **tự động cập nhật bản ghi DNS** (thường là `A`/`AAAA`) mỗi khi địa chỉ IP của máy thay đổi, điển hình với IP công cộng động của hộ gia đình. Một chương trình trên máy/router phát hiện IP mới và gửi yêu cầu cập nhật có xác thực tới nhà cung cấp DDNS/máy chủ có thẩm quyền, nhờ vậy tên miền cố định luôn trỏ đúng tới máy dù IP thay đổi; TTL thường đặt ngắn để bản ghi mới lan truyền nhanh.
7. **Cấu trúc bản ghi tài nguyên (Resource Record):** Mỗi RR gồm 5 thành phần `(Tên miền, Loại, Lớp, TTL, Giá trị)`, trong đó **Lớp** thường là `IN` (Internet), **TTL** tính bằng giây cho biết thời gian được phép lưu đệm, và **Giá trị** (RDATA) phụ thuộc vào Loại. Ví dụ: `(www.example.com., A, IN, 3600, 192.0.2.10)`.
8. **Trường Identification 16-bit:** Nằm trong tiêu đề DNS, do máy khách chọn khi gửi truy vấn và máy chủ **sao chép nguyên vẹn vào đáp ứng**. Máy khách dựa vào giá trị này (kết hợp địa chỉ/cổng nguồn) để **khớp đáp ứng nhận được với đúng truy vấn đang chờ**, phân biệt nhiều truy vấn đồng thời và loại bỏ đáp ứng lạ/không khớp; đây không phải số thứ tự đảm bảo thứ tự truyền như trong TCP.
9. **FQDN và PQDN:** **FQDN** (Fully Qualified Domain Name) là tên đầy đủ từ máy chủ tới gốc, thường viết kèm **dấu chấm cuối** đại diện cho root, ví dụ `www.example.com.` — dấu chấm này ngăn resolver gắn thêm hậu tố tìm kiếm. **PQDN** (Partially Qualified Domain Name) thiếu hậu tố miền, ví dụ `www` hoặc `www.example`, nên resolver phải gắn **miền mặc định (search domain)** để hoàn thiện thành FQDN trước khi phân giải.
10. **Glue Record và vòng lặp phụ thuộc:** Khi máy chủ NS nằm **ngay trong miền nó có thẩm quyền** (in-bailiwick), ví dụ miền `example.com` dùng NS là `ns1.example.com`, xảy ra vòng lặp: muốn hỏi `ns1.example.com` cần biết IP của nó, nhưng muốn biết IP đó lại phải hỏi chính máy chủ này. Để phá vòng lặp, vùng cha (TLD) lưu kèm **Glue Record** — bản ghi `A`/`AAAA` chứa IP của NS — và trả về trong phần Additional; thông tin glue do registrar gửi lên registry khi đăng ký.
11. **Cấu trúc Header bản tin DNS (cố định 12 byte):** Gồm `Identification` (16 bit), `Flags` (16 bit chứa các cờ: `QR` 0=Query/1=Response, `AA` Authoritative Answer, `TC` Truncated — nếu `TC=1` client phải chuyển sang truy vấn lại bằng **TCP**, `RD` Recursion Desired, `RA` Recursion Available, `RCODE` 0=NoError / 3=NXDOMAIN) và 4 bộ đếm 16-bit (`QDCOUNT`, `ANCOUNT`, `NSCOUNT`, `ARCOUNT`).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Phân giải ngược IPv4 (PTR):** Đảo ngược 4 octet rồi gắn `.in-addr.arpa`. / Ví dụ: `192.168.10.25` → `25.10.168.192.in-addr.arpa`.

**Thứ tự hỏi lặp chưa có cache:** `Local DNS` → `Root` → `TLD` → `Authoritative`.

**Header DNS cố định 12 byte:** `ID (2B) | Flags (2B) | QDCOUNT (2B) | ANCOUNT (2B) | NSCOUNT (2B) | ARCOUNT (2B)`.

**Bản ghi tài nguyên:** `(Name, Type, Class, TTL, Value)`, ví dụ `(mail.example.com., MX, IN, 3600, 10 mail.example.com.)`.

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên đảo thứ tự 4 octet khi viết tên phân giải ngược `in-addr.arpa` (hoặc nhầm với `ip6.arpa` của IPv6).
- Nhầm DNS chỉ dùng UDP — DNS dùng TCP khi cờ cắt cụt `TC = 1`, khi truyền vùng (Zone Transfer) hoặc tùy chọn của client/server.
- Nhầm registrar với registry: registry quản lý cơ sở dữ liệu TLD, registrar là đơn vị được ủy quyền để tiếp nhận đăng ký từ người dùng.
- FQDN có dấu chấm cuối tới gốc nên resolver không gắn thêm search domain; PQDN thiếu hậu tố thì bắt buộc cần miền mặc định để hoàn thiện.
- Glue Record chỉ bắt buộc khi tên máy chủ NS nằm trong chính miền nó phục vụ; NS thuộc miền khác thì không tạo vòng lặp phụ thuộc.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Áp dụng quy tắc Mục 2: Tên miền phân giải ngược (PTR) cho địa chỉ IPv4 `10.20.30.40` viết đúng là gì?

- A. `10.20.30.40.in-addr.arpa`
- B. `40.30.20.10.in-addr.arpa` **(Đáp án đúng)**
- C. `40.30.20.10.ip6.arpa`
- D. `10.20.30.40.ptr.dns`
- *Giải thích:* Phân giải ngược IPv4 phải đảo ngược thứ tự 4 octet rồi gắn `.in-addr.arpa` ⇒ `40.30.20.10.in-addr.arpa`.

**Câu 2:** Bản ghi DNS nào dùng để ánh xạ tên miền sang máy chủ nhận thư điện tử (Mail Server)?

- A. Bản ghi `A`
- B. Bản ghi `CNAME`
- C. Bản ghi `MX` **(Đáp án đúng)**
- D. Bản ghi `PTR`
- *Giải thích:* Mục 1: `A` (IPv4), `AAAA` (IPv6), `CNAME` (bí danh), `MX` (Mail Server), `NS` (DNS thẩm quyền), `PTR` (ngược).

**Câu 3:** Khi máy khách nhận được gói đáp ứng DNS qua UDP có cờ `TC = 1` (Truncated) trong phần Header 12 byte, hành động đúng tiếp theo của máy khách là gì?

- A. Bỏ qua hoàn toàn tên miền vì tên miền không tồn tại (NXDOMAIN)
- B. Chuyển sang mở kết nối TCP cổng 53 để truy vấn lại toàn bộ bản tin đáp ứng **(Đáp án đúng)**
- C. Gửi lại gói UDP với trường TTL tăng gấp đôi
- D. Đổi sang giao thức DHCP cổng 67 để xin lại địa chỉ IP
- *Giải thích:* Cờ `TC = 1` báo hiệu bản tin đáp ứng vượt kích thước gói UDP và bị cắt cụt; khi đó máy khách phải chuyển sang dùng **TCP cổng 53** để nhận đầy đủ dữ liệu.

---

## Chuyên đề 2.4: Thư điện tử

- **Sơ đồ minh họa trực quan (SVG trên web):** `email_ftp_architecture`
- **Kế thừa:** DNS bản ghi MX và giao thức TCP.

### Bối cảnh tổng quan

Khác với trang Web bạn bấm là mở ngay, gửi một bức thư điện tử không yêu cầu máy tính người nhận phải đang bật lúc đó — bức thư cần đi qua các 'bưu cục trung gian' (Mail Server). Chuyên đề này làm rõ sự phối hợp giữa **SMTP (đẩy thư đi)**, **MIME (đính kèm tệp)** và **POP3/IMAP4 (kéo thư về)** trong kiến trúc Email hoàn chỉnh.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Kiến trúc hệ thống Email chuẩn gồm 3 thành phần: **UA (User Agent** — phần mềm đọc/soạn thư như Outlook/Webmail), **MTA (Mail Transfer Agent** — máy chủ chuyển tiếp thư dùng SMTP), và **MAA (Message Access Agent** — dịch vụ lấy thư về hộp thư người dùng bằng POP3/IMAP4).
2. **SMTP (TCP cổng 25)** là giao thức **đẩy (Push)** dùng để gửi thư từ máy khách lên máy chủ gửi và chuyển tiếp giữa các máy chủ thư (MTA ↔ MTA). Tiêu chuẩn **MIME** mở rộng SMTP để đính kèm tệp nhị phân, ảnh và ký tự không phải ASCII (tiếng Việt UTF-8).
3. Truy cập hộp thư nhận dùng giao thức **kéo (Pull)**: **POP3 (cổng 110)** tải thư về máy cục bộ (có tùy chọn giữ/xóa trên server nhưng không đồng bộ thư mục/trạng thái giữa nhiều thiết bị); **IMAP4 (cổng 143)** giữ thư trên máy chủ và đồng bộ hóa thư mục, trạng thái đã đọc trên mọi thiết bị.
4. **Mailbox so với hàng đợi spool/queue:** **Mailbox** nằm trên máy chủ thư nhận, lưu thư **đã giao thành công** cho một người nhận cụ thể để người đó truy cập bằng POP3/IMAP4/Webmail. **Hàng đợi spool/queue** nằm tại MTA gửi hoặc MTA chuyển tiếp, lưu tạm thư **đang chờ chuyển tiếp hoặc thử gửi lại** khi máy chủ đích chưa sẵn sàng; thư được xóa khỏi hàng đợi sau khi chuyển giao thành công hoặc bị trả lại khi hết thời gian thử lại.
5. **Cấu trúc địa chỉ thư:** Địa chỉ có dạng `local-part@domain`. Phần **domain** sau dấu `@` xác định miền thư đích, dùng để tìm máy chủ nhận thư của miền đó; phần **local-part** trước dấu `@` định danh hộp thư cục bộ của người nhận trong miền thư, do hệ thống thư của miền đích diễn giải.
6. **Kết thúc nội dung thư trong SMTP:** Sau khi máy khách gửi lệnh `DATA` và máy chủ phản hồi `354`, máy khách gửi các trường tiêu đề, một dòng trống rồi đến nội dung thư. Toàn bộ dữ liệu kết thúc bằng một dòng chỉ chứa dấu chấm, tức chuỗi `<CRLF>.<CRLF>`; chỉ khi nhận được dấu kết thúc này máy chủ mới xử lý và phản hồi kết quả chấp nhận thư.
7. **Quy trình lệnh & mã phản hồi SMTP đầy đủ:** Mở TCP cổng 25 và nhận `220` từ server $\rightarrow$ `HELO/EHLO` $\rightarrow$ `MAIL FROM:<người_gửi>` (địa chỉ phong bì) $\rightarrow$ `RCPT TO:<người_nhận>` $\rightarrow$ `DATA` (server trả `354`) $\rightarrow$ nội dung thư kết thúc bằng `<CRLF>.<CRLF>` (server trả `250 OK`) $\rightarrow$ `QUIT` (`221`). Lưu ý: `MAIL FROM:` là địa chỉ trên phong bì giao thức SMTP, khác với header `From:` bên trong nội dung thư.
8. **Bảo mật tầng ứng dụng cho Email (MMT.pdf Mục 6.6 & 7.9, tr. 292, 369–371):** Thư điện tử là giao tiếp **một chiều** (người gửi và người nhận không cần trực tuyến đồng thời) nên không thể áp dụng trực tiếp SSL/TLS (vốn yêu cầu kết nối hai chiều). Do đó, bảo mật đầu–cuối cho Email dùng **PGP (Pretty Good Privacy)** hoặc **S/MIME**. **3 ứng dụng chính của PGP:** (1) Mã hóa email bảo mật nội dung, (2) Xác minh danh tính người gửi & toàn vẹn (chữ ký số — người nhận dùng Public Key của người gửi để kiểm tra), và (3) Mã hóa tệp lưu trữ trên thiết bị/cloud (thường dùng RSA). Lưu ý đặc thù trong giáo trình: PGP **không cung cấp công cụ khôi phục mật khẩu** nếu người dùng quên khóa bảo vệ.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Luồng đi 1 bức thư chuẩn:** `Người gửi (UA)` —[SMTP/HTTPS]→ `Mail Server gửi (MTA)` —[SMTP:25]→ `Mail Server nhận (MTA)` —[POP3:110 / IMAP4:143 / HTTPS]→ `Người nhận (UA)`.

**Địa chỉ thư:** `local-part@domain` | **Kết thúc DATA:** `354` → tiêu đề + dòng trống + nội dung → `<CRLF>.<CRLF>` → `250 OK` → `QUIT (221)`.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm SMTP dùng để lấy thư từ hộp thư nhận về máy người dùng — SMTP chỉ dùng để **đẩy thư đi**; lấy thư về phải dùng POP3, IMAP4 hoặc HTTPS (Webmail).
- Nhầm POP3 đồng bộ trạng thái đã đọc/thư mục giữa điện thoại và laptop giống IMAP4 — chỉ có **IMAP4** (cổng 143) giữ thư và đồng bộ đầy đủ trên máy chủ.
- Nhầm mailbox với hàng đợi spool/queue: mailbox chứa thư đã giao cho người nhận, còn spool/queue chứa thư đang chờ chuyển tiếp hoặc gửi lại tại MTA.
- Nhầm vai trò hai phần của địa chỉ thư: domain sau dấu @ xác định miền thư đích, còn local-part trước dấu @ định danh hộp thư trong miền đó.
- Cho rằng nội dung thư kết thúc ngay khi hết phần thân thư: trong SMTP DATA, phải gửi thêm dòng chỉ chứa dấu chấm `<CRLF>.<CRLF>` sau phản hồi 354.
- Nhầm `MAIL FROM:` (lệnh điều khiển trên phong bì SMTP) với trường tiêu đề `From:` (phần nội dung hiển thị cho người đọc thư).
- Nhầm SSL/TLS có thể bảo vệ trực tiếp đầu–cuối cho toàn bộ luồng Email giữa người gửi và người nhận — vì Email giao tiếp một chiều nên phải dùng giao thức tầng ứng dụng chuyên biệt như **PGP** hoặc **S/MIME**.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo luồng đi bức thư ở Mục 2, giao thức nào dùng để **đẩy thư** giữa các máy chủ thư (MTA ↔ MTA)?

- A. POP3 (cổng 110)
- B. IMAP4 (cổng 143)
- C. SMTP (cổng 25) **(Đáp án đúng)**
- D. FTP (cổng 21)
- *Giải thích:* SMTP (cổng 25) là giao thức đẩy thư (Push) giữa các MTA; POP3/IMAP4 là giao thức kéo thư (Pull) về hộp thư người nhận.

**Câu 2:** Ưu điểm chính của IMAP4 so với POP3 khi người dùng đọc thư trên nhiều thiết bị (điện thoại + laptop) là gì?

- A. IMAP4 chạy trên UDP nên nhanh hơn
- B. IMAP4 giữ thư trên máy chủ và đồng bộ thư mục, trạng thái đã đọc giữa các thiết bị **(Đáp án đúng)**
- C. IMAP4 tự động xóa thư trên máy chủ ngay sau khi tải
- D. IMAP4 thay thế hoàn toàn SMTP khi gửi thư đi
- *Giải thích:* Mục 1: POP3 thiên về tải về cục bộ không đồng bộ thư mục/trạng thái; IMAP4 đồng bộ trạng thái trên máy chủ.

**Câu 3:** Trong phiên gửi thư SMTP, sau khi máy chủ phản hồi mã `354` cho lệnh `DATA`, máy khách dùng chuỗi ký tự nào để báo hiệu kết thúc nội dung bức thư?

- A. Chuỗi `QUIT` trên một dòng riêng
- B. Chuỗi `<CRLF>.<CRLF>` (một dòng chỉ chứa duy nhất dấu chấm `.`) **(Đáp án đúng)**
- C. Chuỗi `EOF` in hoa
- D. Dòng tiêu đề `Content-Length: 0`
- *Giải thích:* Theo chuẩn SMTP, sau mã `354`, máy khách truyền tiêu đề, dòng trống, nội dung và kết thúc bằng `<CRLF>.<CRLF>` để máy chủ xác nhận `250 OK`.

---

## Chuyên đề 2.5: FTP

- **Sơ đồ minh họa trực quan (SVG trên web):** `email_ftp_architecture`
- **Kế thừa:** TCP và kiến trúc Client–Server có trạng thái.

### Bối cảnh tổng quan

Khi truyền các tệp lớn hai chiều giữa máy trạm và máy chủ, **FTP** tách hẳn kênh gửi lệnh (đăng nhập, chuyển thư mục) khỏi kênh truyền dữ liệu tệp để dễ kiểm soát và ngắt truyền kịp thời. Hiểu rõ kiến trúc **2 kết nối TCP (ngoài băng)** và sự khác nhau giữa **Active vs Passive mode** sẽ giúp bạn tránh bẫy về cổng 20/21 và lỗi tường lửa/NAT.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. FTP (File Transfer Protocol) chạy trên TCP và sử dụng **điều khiển ngoài băng (Out-of-band control)** bằng 2 kết nối TCP tách biệt: Kết nối Điều khiển (Control — cổng `21`, giữ suốt phiên đăng nhập) và Kết nối Dữ liệu (Data — mở mới cho mỗi lần truyền tệp/danh sách thư mục).
2. FTP là giao thức **có trạng thái (Stateful)** vì máy chủ phải lưu thư mục hiện hành và trạng thái xác thực của từng phiên.
3. Phân biệt 2 chế độ dữ liệu: Trong **Active FTP**, máy chủ chủ động mở kết nối dữ liệu từ cổng `20` tới cổng của máy khách (dễ bị tường lửa/NAT phía client chặn); trong **Passive FTP (PASV)**, máy khách chủ động mở kết nối dữ liệu tới một cổng tạm do máy chủ thông báo (thân thiện với NAT/Firewall).
4. **Lệnh FTP cơ bản:** `USER` gửi tên đăng nhập, `PASS` gửi mật khẩu, `RETR` tải tệp từ máy chủ về máy khách, `STOR` tải tệp từ máy khách lên máy chủ, `LIST` yêu cầu danh sách thư mục và `QUIT` kết thúc phiên. Các lệnh này đi qua kết nối điều khiển; nội dung tệp hoặc danh sách thư mục được truyền qua kết nối dữ liệu.
5. **Cấu trúc dữ liệu và chế độ truyền mặc định:** FTP mặc định dùng cấu trúc **File** (`STRU F`) và chế độ **Stream** (`MODE S`). Các lựa chọn cấu trúc khác gồm **Record** (`STRU R`) và **Page** (`STRU P`); các chế độ truyền khác gồm **Block** (`MODE B`) và **Compressed** (`MODE C`).
6. **Đối chiếu với HTTP:** HTTP cơ bản là giao thức **stateless** và dùng điều khiển **in-band**: dòng yêu cầu/đáp ứng, các header và phần body được gửi trong cùng một kết nối TCP, thay vì tách kênh điều khiển và kênh dữ liệu như FTP.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Hai kênh FTP (TCP):** Kênh lệnh `Port 21` (duy trì suốt phiên) | Kênh dữ liệu `Port 20` (chỉ phía server trong **Active Mode**; Passive Mode dùng cổng tạm > 1023).

| Mã đáp ứng FTP | Ý nghĩa |
| --- | --- |
| `220` | Dịch vụ sẵn sàng cho người dùng mới |
| `331` | Tên người dùng hợp lệ, cần gửi mật khẩu |
| `230` | Đăng nhập thành công |
| `150` | Sắp mở kết nối dữ liệu |
| `221` | Đóng phiên và kết nối điều khiển |

### 3. Bẫy thi thường gặp (`examTraps`)

- Khẳng định cứng rằng FTP luôn dùng cổng 20 cho mọi chế độ — cổng 20 chỉ là cổng nguồn phía máy chủ trong **Active FTP**.
- Nhầm FTP là giao thức không trạng thái (Stateless) như HTTP — FTP phải nhớ trạng thái đăng nhập và thư mục hiện hành của từng phiên nên là **Stateful**.
- Đảo chiều `RETR` và `STOR`: `RETR` là tải xuống từ máy chủ, còn `STOR` là tải lên máy chủ.
- Mã `331` chỉ cho biết máy chủ đang yêu cầu mật khẩu; đăng nhập chỉ thành công khi nhận mã `230`.
- Trộn lẫn hai nhóm lựa chọn của FTP: File/Record/Page là **cấu trúc dữ liệu**, còn Stream/Block/Compressed là **chế độ truyền**; mặc định là File và Stream.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Vì sao FTP được gọi là giao thức điều khiển ngoài băng (Out-of-band control)?

- A. Vì FTP chạy hoàn toàn trên giao thức UDP
- B. Vì FTP tách riêng kết nối TCP điều khiển (cổng 21) và kết nối TCP truyền dữ liệu **(Đáp án đúng)**
- C. Vì FTP không lưu trạng thái thư mục hiện hành
- D. Vì FTP truyền dữ liệu bằng sóng hồng ngoại
- *Giải thích:* Mục 1: FTP dùng 2 kết nối TCP độc lập — kênh lệnh cổng 21 duy trì suốt phiên và kênh dữ liệu mở riêng khi truyền tệp.

**Câu 2:** Chế độ FTP nào thân thiện với NAT/Firewall phía Client vì chính Client chủ động mở kết nối dữ liệu tới cổng tạm của Server?

- A. Active FTP
- B. Passive FTP (PASV) **(Đáp án đúng)**
- C. Stateless FTP
- D. Broadcast FTP
- *Giải thích:* Mục 1–3: Trong Passive FTP, Client chủ động kết nối tới cổng tạm của Server; còn cổng 20 chỉ dùng phía Server ở Active FTP.

---

## Chuyên đề 2.6: DHCP

- **Sơ đồ minh họa trực quan (SVG trên web):** `dhcp_dora_arp`
- **Kế thừa:** Chương 4: IPv4, Subnet Mask, Gateway và Chương 3: UDP.

### Bối cảnh tổng quan

Thử tưởng tượng bạn phải tự gõ tay IP, Subnet Mask, Gateway và DNS mỗi khi bước vào quán cà phê hay lớp học mới — vừa chậm vừa dễ trùng IP. **DHCP** tự động hóa hoàn toàn việc đó chỉ trong vài mili-giây bằng chu trình **DORA** trên nền UDP Broadcast. Bài học giúp bạn nắm chắc cặp cổng `67/68`, 4 thông số cấp phát và khái niệm thời hạn thuê (Lease Time).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. DHCPv4 (Dynamic Host Configuration Protocol) chạy ở tầng Ứng dụng trên nền **UDP (Server cổng 67, Client cổng 68)**, giúp tự động cấp phát 4 thông số mạng thiết yếu: Địa chỉ IP, Mặt nạ mạng con (Subnet Mask), Cổng mặc định (Default Gateway) và Máy chủ DNS.
2. Chu trình cấp phát 4 bước **DORA** (Client chưa có IP nên dùng nguồn `0.0.0.0`, đích quảng bá `255.255.255.255`): (1) **Discover** (Client tìm server), (2) **Offer** (Server đề nghị IP), (3) **Request** (Client xin nhận IP đã chọn), (4) **ACK** (Server xác nhận cấp phát kèm thời hạn thuê Lease Time).
3. Nếu máy chủ DHCP nằm ở mạng con khác, Router biên đóng vai trò **DHCP Relay Agent** chuyển tiếp bản tin quảng bá Discover/Request thành gói Unicast gửi thẳng tới DHCP Server (vì mặc định Router chặn Broadcast).
4. **Quảng bá ở cả tầng 2 và tầng 3:** Khung Ethernet mang **DHCP Discover** dùng địa chỉ MAC đích quảng bá `FF:FF:FF:FF:FF:FF`, kết hợp với IP đích `255.255.255.255`, để mọi thiết bị trong LAN nhận được bản tin dù client chưa biết địa chỉ của DHCP Server.
5. **Tiến hóa RARP → BOOTP → DHCP:** **RARP** hoạt động ở tầng 2 để ánh xạ MAC sang IP, chỉ quảng bá trong LAN và không đi qua router. **BOOTP** chuyển lên UDP/IP, có thể qua relay, nhưng chủ yếu cấp cấu hình theo ánh xạ tĩnh đã đăng ký. **DHCP** kế thừa BOOTP và bổ sung cấp phát động từ dải địa chỉ, thời hạn thuê **lease**, gia hạn và nhiều tùy chọn cấu hình.
6. **Vì sao DHCPREQUEST gửi quảng bá:** Sau khi chọn một Offer, client quảng bá **DHCPREQUEST** kèm định danh server được chọn để server đó xác nhận bằng ACK, đồng thời thông báo cho các DHCP Server còn lại biết lựa chọn và **thu hồi các địa chỉ IP đã chào** về dải cấp phát.
7. **Chi tiết địa chỉ trong 4 bước DORA:** (1) `DHCPDISCOVER`: Client gửi Broadcast (Src IP = `0.0.0.0`, Dst IP = `255.255.255.255`, Dst MAC = `FF:FF:FF:FF:FF:FF`); (2) `DHCPOFFER`: Server đề nghị IP (Unicast hoặc Broadcast tùy cờ Broadcast); (3) `DHCPREQUEST`: Client gửi Broadcast (Src IP = `0.0.0.0`, Dst IP = `255.255.255.255`) kèm Server ID đã chọn; (4) `DHCPACK`: Server xác nhận cấp phát kèm Lease Time.
8. **Chu kỳ gia hạn thời gian thuê (Lease Renewal):** Tại mốc $T_1 = 50\%$ thời hạn thuê, Client gửi `DHCPREQUEST` dạng **Unicast** trực tiếp tới server đã cấp để gia hạn; nếu không được phản hồi đến mốc $T_2 = 87{,}5\%$ (Rebinding), Client gửi `DHCPREQUEST` dạng **Broadcast** tới mọi DHCP Server; hết $100\%$ thời hạn vẫn thất bại thì giải phóng IP và làm lại DORA từ đầu.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Ghi nhớ DHCP:** Giao vận `UDP 67/68` | Quy trình `D-O-R-A` | Cấp: `IP + Mask + Gateway + DNS`.

**Mốc gia hạn Lease:** $T_1 = 0{,}5 \times \text{Lease}$ (Unicast) $\rightarrow$ $T_2 = 0{,}875 \times \text{Lease}$ (Broadcast) $\rightarrow$ Hết hạn (làm lại DORA).

**Discover:** MAC đích `FF:FF:FF:FF:FF:FF` | **RARP:** tầng 2, trong LAN | **BOOTP:** UDP/relay, cấp tĩnh | **DHCP:** cấp động theo lease.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm DHCP chạy trên TCP — vì máy khách mới vào mạng chưa có địa chỉ IP nên không thể bắt tay 3 bước TCP, bắt buộc phải dùng UDP Broadcast.
- Đảo nhầm cổng Server (`67`) với cổng Client (`68`) trong DHCP, hoặc quên rằng máy chủ DHCP khác mạng con cần có DHCP Relay Agent.
- Nhầm `FF:FF:FF:FF:FF:FF` là địa chỉ IP quảng bá; đây là địa chỉ MAC đích, còn IP đích của DHCP Discover là `255.255.255.255`.
- Cho rằng DHCPREQUEST luôn gửi unicast tới server đã chọn; trong bước chọn Offer, nó được quảng bá để các server không được chọn thu hồi IP đã chào.
- Nhầm RARP dùng UDP và qua được router như BOOTP/DHCP; RARP là giao thức tầng 2, bị giới hạn trong LAN.
- Cho rằng BOOTP cấp IP động theo lease như DHCP; BOOTP chủ yếu dựa trên cấu hình/ánh xạ tĩnh, còn lease là đặc trưng của DHCP.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo Mục 2, DHCP chạy trên giao thức giao vận và cặp cổng mặc định nào?

- A. TCP 20/21
- B. UDP 67 (Server) / 68 (Client) **(Đáp án đúng)**
- C. TCP 80/443
- D. UDP 53
- *Giải thích:* DHCP dùng UDP (Server cổng 67, Client cổng 68) để máy mới vào mạng chưa có IP có thể gửi quảng bá Discover.

**Câu 2:** Một máy trạm được cấp IP qua DHCPv4 với thời hạn thuê Lease Time $= 24$ giờ. Vào thời điểm nào máy trạm bắt đầu gửi gói `DHCPREQUEST` dạng **Unicast** để xin gia hạn với máy chủ đã cấp?

- A. Sau $6$ giờ ($25\%$ thời hạn thuê)
- B. Sau $12$ giờ ($50\%$ thời hạn thuê — mốc $T_1$) **(Đáp án đúng)**
- C. Sau $21$ giờ ($87{,}5\%$ thời hạn thuê — mốc $T_2$)
- D. Đúng sau $24$ giờ khi địa chỉ IP đã hết hạn hoàn toàn
- *Giải thích:* Mốc $T_1 = 50\%$ ($12$ giờ) client gửi Unicast gia hạn; mốc $T_2 = 87{,}5\%$ ($21$ giờ) mới gửi Broadcast rebinding.

---

## Chuyên đề 2.7: TELNET và SSH

- **Kế thừa:** TCP và mật mã hóa kênh truyền.

### Bối cảnh tổng quan

Quản trị viên mạng thường xuyên phải đăng nhập từ xa vào Switch, Router hoặc máy chủ Linux đặt ở phòng máy cách hàng trăm kilômét. Trước đây **TELNET** làm việc này nhưng để lộ nguyên mật khẩu dạng văn bản rõ trên đường dây, dẫn tới sự ra đời của **SSH** mã hóa toàn bộ phiên. Sau bài học, bạn sẽ ghi nhớ ngay cặp cổng `22/23` và lý do bảo mật đằng sau.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. TELNET (TCP cổng `23`) cho phép truy cập dòng lệnh từ xa nhưng truyền toàn bộ dữ liệu (bao gồm tên đăng nhập và mật khẩu) ở dạng **văn bản rõ (plaintext)** nên rất dễ bị nghe lén bằng Wireshark.
2. SSH (Secure Shell — TCP cổng `22`) thay thế an toàn cho Telnet bằng cách mã hóa toàn bộ phiên làm việc, xác thực máy chủ/người dùng bằng mật mã khóa công khai và đảm bảo toàn vẹn dữ liệu.
3. Ngoài dòng lệnh từ xa, SSH còn hỗ trợ truyền tệp an toàn qua các kênh tích hợp như **SCP / SFTP** và tạo đường hầm mã hóa (SSH Tunneling / Port Forwarding) bảo vệ lưu lượng ứng dụng khác.
4. **NVT trong TELNET:** **Network Virtual Terminal (NVT)** là biểu diễn đầu cuối trừu tượng, trung gian chung mà hai phía cùng hiểu. Mỗi phía ánh xạ đặc tính đầu cuối cục bộ của mình sang NVT khi gửi và chuyển từ NVT sang định dạng cục bộ khi nhận, nhờ đó các loại đầu cuối khác nhau vẫn tương thích mà không cần biết chi tiết của nhau.
5. **Đàm phán tùy chọn TELNET bằng IAC:** Byte `IAC` (Interpret As Command, giá trị `255`) báo hiệu dãy lệnh điều khiển, thường theo dạng `IAC <lệnh> <tùy chọn>`. `DO`/`DONT` yêu cầu **phía bên kia** bật/tắt một tùy chọn, còn `WILL`/`WONT` tuyên bố **bên gửi** sẽ/không thực hiện tùy chọn đó. Ví dụ `IAC WILL ECHO` nghĩa là bên gửi sẽ tự echo ký tự, trong khi `IAC DO ECHO` là yêu cầu phía bên kia thực hiện echo.
6. **Kiến trúc SSH-2:** SSH-2 gồm ba giao thức con: **SSH-TRANS** (Transport Layer Protocol) thiết lập kênh truyền an toàn, **SSH-AUTH** (User Authentication Protocol) xác thực người dùng và **SSH-CONN** (Connection Protocol) quản lý phiên ứng dụng. SSH-CONN ghép nhiều **kênh logic** trên một kết nối SSH đã mã hóa duy nhất, chẳng hạn phiên shell, lệnh thực thi, SFTP/SCP và chuyển tiếp cổng.
7. **Thứ tự xếp chồng SSH-2:** SSH-TRANS nằm **ngay trên TCP** và thực hiện trao đổi khóa, xác thực máy chủ, mã hóa cùng bảo vệ toàn vẹn để tạo kênh truyền an toàn. SSH-AUTH chạy trên kênh đó để xác thực người dùng; sau khi xác thực thành công, SSH-CONN mở và quản lý các kênh logic cho ứng dụng.
8. **Dịch vụ quản trị & truyền tệp nhẹ (MMT.pdf):** **SNMP** (Simple Network Management Protocol — UDP cổng `161` cho truy vấn/thiết lập, `162` cho cảnh báo Trap) dùng quản trị thiết bị mạng; **TFTP** (Trivial FTP — UDP cổng `69`) truyền tệp cấu hình/khởi động đơn giản không xác thực.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Giao thức | Cổng TCP | Mã hóa kênh truyền | Khuyến nghị thực tế |
| --- | --- | --- | --- |
| TELNET | `23` | Không (bản rõ) | Không dùng trên mạng sản xuất |
| SSH | `22` | **Có** (mã hóa & toàn vẹn) | Tiêu chuẩn quản trị từ xa |

| Chồng giao thức SSH-2 | Vai trò |
| --- | --- |
| SSH-CONN | Ghép nhiều kênh logic: shell, SFTP/SCP, port forwarding |
| SSH-AUTH | Xác thực người dùng |
| SSH-TRANS | Trao đổi khóa, mã hóa, toàn vẹn |
| TCP cổng `22` | Kết nối truyền tải nền |

**TELNET:** `IAC DO/DONT <tùy chọn>` yêu cầu phía bên kia; `IAC WILL/WONT <tùy chọn>` tuyên bố của bên gửi.

### 3. Bẫy thi thường gặp (`examTraps`)

- Đảo nhầm số cổng giữa SSH (22) và Telnet (23).
- Nhầm SFTP chạy trên FTP cổng 21 — thực tế SFTP (và SCP) chạy bên trong kết nối mã hóa của **SSH (TCP cổng 22)**.
- Nhầm `DO` với `WILL`: `DO` yêu cầu phía bên kia bật tùy chọn, còn `WILL` là bên gửi tuyên bố chính mình sẽ thực hiện tùy chọn.
- Đặt SSH-TRANS trên SSH-AUTH hoặc SSH-CONN — thực tế SSH-TRANS nằm ngay trên TCP, còn SSH-AUTH và SSH-CONN chạy trên kênh an toàn do SSH-TRANS tạo.
- Cho rằng mỗi kênh SSH-CONN cần một kết nối TCP riêng — nhiều kênh logic được ghép trên cùng một kết nối SSH đã mã hóa.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo bảng Mục 2, lý do cốt lõi khiến SSH (cổng 22) thay thế hoàn toàn TELNET (cổng 23) trong quản trị từ xa là gì?

- A. SSH chạy trên UDP nên nhanh hơn
- B. SSH mã hóa toàn bộ phiên làm việc và mật khẩu, còn TELNET truyền văn bản rõ (plaintext) **(Đáp án đúng)**
- C. TELNET không chạy được trên TCP/IP
- D. SSH không cần mật khẩu hay khóa xác thực
- *Giải thích:* TELNET truyền toàn bộ lệnh và mật khẩu dạng bản rõ dễ bị nghe lén; SSH mã hóa và đảm bảo toàn vẹn phiên.

**Câu 2:** Cổng TCP mặc định của SSH và TELNET lần lượt là bao nhiêu?

- A. 23 và 22
- B. 22 và 23 **(Đáp án đúng)**
- C. 21 và 22
- D. 25 và 23
- *Giải thích:* Bẫy Mục 3: SSH dùng cổng `22`, TELNET dùng cổng `23` (nhớ mẹo: S đứng trước T như 22 đứng trước 23).

---
