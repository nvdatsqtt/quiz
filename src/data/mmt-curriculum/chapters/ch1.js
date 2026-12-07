/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 1 (10 chuyên đề).
 * Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng.
 */

export const CH1_TOPICS = [
  {
    topic: "Giao thức và chuẩn hóa",
    order: 1,
    inheritsFrom: "Khái niệm nền tảng mở đầu toàn môn Mạng máy tính.",
    corePrinciples: [
      "Giao thức mạng (Protocol) là tập hợp quy tắc chi phối truyền thông dữ liệu giữa các thực thể mạng, gồm 3 yếu tố bắt buộc: Cú pháp (Syntax — khuôn dạng/thứ tự bit), Ngữ nghĩa (Semantics — ý nghĩa từng trường) và Thời điểm/Định thời (Timing — khi nào gửi, tốc độ bao nhiêu).",
      "Ngăn xếp giao thức (Protocol Stack) là danh sách các giao thức theo từng tầng mà một hệ thống sử dụng cùng nhau.",
      "Các tổ chức chuẩn hóa trọng tâm: IETF xây dựng chuẩn Internet và phát hành loạt tài liệu RFC; IEEE chuẩn hóa LAN/WLAN (họ 802.3 Ethernet, 802.11 Wi-Fi); ISO phát triển mô hình tham chiếu OSI; ITU-T chuẩn hóa viễn thông.",
      "Internet toàn cầu là 'mạng của các mạng' phân cấp gồm các nhà cung cấp dịch vụ (ISP Tier-1, Tier-2, Tier-3) kết nối ngang hàng (peering) và chuyển tiếp (transit), không có một tổ chức duy nhất sở hữu toàn bộ.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Tổ chức</th><th>Sản phẩm chuẩn hóa nổi bật</th></tr></thead><tbody>" +
      "<tr><td><strong>IETF</strong></td><td>Chuẩn Internet, bộ giao thức TCP/IP, hệ thống tài liệu <code>RFC</code></td></tr>" +
      "<tr><td><strong>IEEE</strong></td><td><code>802.3</code> (Ethernet), <code>802.11</code> (Wi-Fi), <code>802.1Q</code> (VLAN)</td></tr>" +
      "<tr><td><strong>ISO</strong></td><td>Mô hình tham chiếu 7 tầng <code>OSI</code></td></tr>" +
      "<tr><td><strong>ICANN / IANA</strong></td><td>Điều phối không gian tên miền gốc DNS, phân bổ dải IP và số cổng chuẩn</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm lẫn IETF (viết RFC, giao thức Internet) với IEEE (chuẩn phần cứng LAN/WLAN) hoặc ISO (mô hình OSI).",
      "Quên yếu tố thứ ba của giao thức là Định thời (Timing) — giao thức không chỉ quy định cấu trúc gói tin mà còn quy định tốc độ và trình tự trao đổi.",
    ],
  },
  {
    topic: "Phân loại mạng và topology",
    order: 2,
    inheritsFrom: "Khái niệm mạng máy tính cơ bản.",
    corePrinciples: [
      "Phân loại theo phạm vi địa lý: PAN (cá nhân vài mét — Bluetooth/đồng hồ thông minh), LAN (cục bộ tòa nhà/cơ quan), MAN (đô thị thành phố), WAN (diện rộng liên tỉnh/quốc gia).",
      "Topology vật lý cốt lõi: Bus (1 cáp trục chung, đứt cáp trục là sập toàn mạng), Ring (vòng khép kín), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị nhưng trung tâm là điểm lỗi đơn), Tree (phân cấp nhiều tầng phù hợp tổ chức lớn), Mesh (nối đa đường — độ dự phòng cao nhất, dùng cho mạng xương sống).",
      "Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau.",
    ],
    quickFormulas:
      "<p><strong>Số liên kết song công trong Full Mesh có $N$ nút:</strong></p>" +
      "$$E = \\frac{N(N - 1)}{2}$$" +
      "<p>Ví dụ: $N = 6$ nút $\\Rightarrow E = \\frac{6 \\times 5}{2} = 15$ liên kết; mỗi nút cần $N - 1 = 5$ cổng I/O.</p>",
    examTraps: [
      "Quên chia 2 trong công thức Full Mesh (nhầm $N(N-1)$ với $N(N-1)/2$ khi đề nêu liên kết song công).",
      "Nhầm lẫn điểm yếu của Bus (đứt cáp trục chung) với điểm yếu của Star (hỏng thiết bị trung tâm switch/hub).",
    ],
  },
  {
    topic: "Thành phần và thiết bị mạng",
    order: 3,
    inheritsFrom: "Phân loại mạng và mô hình phân tầng cơ bản.",
    corePrinciples: [
      "Card mạng NIC (Network Interface Card) là phần cứng giúp máy tính kết nối vật lý vào mạng, hoạt động chủ yếu ở tầng Vật lý và Liên kết dữ liệu (mang địa chỉ MAC 48-bit).",
      "Phân biệt DTE (Data Terminal Equipment — thiết bị đầu cuối sinh/nhận dữ liệu như PC, Router) và DCE (Data Circuit-terminating Equipment — thiết bị giao tiếp/điều chế đường truyền như Modem, CSU/DSU).",
      "Phân tầng thiết bị mạng: Repeater/Hub (Tầng 1 Vật lý — khuếch đại và phát lại tín hiệu ra mọi cổng, không đọc MAC), Bridge/Switch tầng 2 (Tầng 2 Liên kết — đọc địa chỉ MAC, chuyển khung đúng cổng), Router (Tầng 3 Mạng — đọc địa chỉ IP, định tuyến giữa các mạng khác nhau).",
      "Hệ điều hành mạng (NOS) quản lý tài nguyên chia sẻ, phân quyền người dùng, dịch vụ mạng — không làm nhiệm vụ chế tạo phần cứng hay thay thế trình biên dịch ứng dụng.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thiết bị</th><th>Tầng OSI chính</th><th>Đơn vị xử lý</th><th>Phạm vi tác dụng</th></tr></thead><tbody>" +
      "<tr><td>Repeater / Hub</td><td>Tầng 1 (Vật lý)</td><td>Bit / Tín hiệu</td><td>1 miền xung đột chung, phát tràn mọi cổng</td></tr>" +
      "<tr><td>Bridge / Switch L2</td><td>Tầng 2 (Liên kết)</td><td>Frame (MAC)</td><td>Tách miền xung đột theo cổng, cùng miền broadcast</td></tr>" +
      "<tr><td>Router</td><td>Tầng 3 (Mạng)</td><td>Packet (IP)</td><td>Tách cả miền xung đột lẫn miền broadcast</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm Hub với Switch: Hub tầng 1 phát tín hiệu ra tất cả cổng còn lại gây xung đột; Switch tầng 2 học bảng MAC để chuyển riêng tới cổng đích.",
      "Nhầm Router cần xử lý tới tầng Ứng dụng: Router IP thông thường chỉ xử lý tới Tầng 3 (Mạng), không chạy Tầng 4 (Giao vận) hay Tầng 7 (Ứng dụng) cho lưu lượng quá cảnh.",
    ],
  },
  {
    topic: "Môi trường và chế độ truyền dẫn",
    order: 4,
    inheritsFrom: "Thành phần phần cứng truyền tin.",
    corePrinciples: [
      "Ba chế độ truyền theo chiều dữ liệu: Simplex (đơn công — chỉ 1 chiều cố định như TV/Radio), Half-Duplex (bán song công — truyền 2 chiều nhưng tại mỗi thời điểm chỉ 1 bên phát như bộ đàm, Hub Ethernet cũ), Full-Duplex (song công toàn phần — gửi và nhận đồng thời trên 2 kênh độc lập như Switch hiện đại, điện thoại).",
      "Cáp quang (Fiber Optic) truyền bằng xung ánh sáng nên đạt tốc độ rất cao, cự ly hàng chục km và miễn nhiễm hoàn toàn với nhiễu điện từ (EMI).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Chế độ</th><th>Chiều truyền</th><th>Đồng thời?</th><th>Ví dụ điển hình</th></tr></thead><tbody>" +
      "<tr><td>Simplex</td><td>1 chiều</td><td>Không</td><td>Bàn phím, phát sóng truyền hình</td></tr>" +
      "<tr><td>Half-Duplex</td><td>2 chiều</td><td>Không (luân phiên)</td><td>Bộ đàm, Ethernet dùng Hub</td></tr>" +
      "<tr><td>Full-Duplex</td><td>2 chiều</td><td><strong>Có</strong></td><td>Switch Ethernet hiện đại, điện thoại</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm Half-Duplex chỉ truyền được 1 chiều (thực tế truyền được cả 2 chiều nhưng không đồng thời).",
    ],
  },
  {
    topic: "Kỹ thuật chuyển mạch",
    order: 5,
    inheritsFrom: "Thành phần thiết bị mạng và đường truyền chia sẻ.",
    corePrinciples: [
      "Chuyển mạch kênh (Circuit Switching): Thiết lập kênh vật lý dành riêng trước khi truyền (3 pha: Thiết lập → Truyền → Giải phóng). Đảm bảo băng thông ổn định nhưng lãng phí nghiêm trọng với lưu lượng máy tính có tính đột biến (bursty).",
      "Chuyển mạch thông báo (Message Switching): Nút trung gian lưu toàn bộ thông điệp lớn vào bộ nhớ rồi mới chuyển tiếp (store-and-forward toàn thông điệp) → độ trễ rất lớn và cần bộ đệm khổng lồ.",
      "Chuyển mạch gói (Packet Switching): Chia dữ liệu thành các gói nhỏ, chia sẻ băng thông linh hoạt theo nhu cầu (thống kê ghép kênh). Chia làm 2 kiểu: Datagram (không kết nối, mỗi gói định tuyến độc lập như mạng IP, có thể đến sai thứ tự/gây jitter) và Mạch ảo Virtual Circuit (thiết lập đường logic gắn nhãn VCI trước, mọi gói đi theo đúng một tuyến cố định).",
      "Chuyển mạch tế bào ATM dùng các tế bào (cell) kích thước cố định 53 byte (5 byte header + 48 byte payload) để chuyển mạch phần cứng cực nhanh và ổn định độ trễ. Cơ chế 'nỗ lực tối đa' (best-effort) của IP nghĩa là mạng cố gắng chuyển gói nhưng không cam kết băng thông, thứ tự hay chống mất gói.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Tiêu chí</th><th>Chuyển mạch kênh</th><th>Gói Datagram (IP)</th><th>Gói Mạch ảo (VC)</th></tr></thead><tbody>" +
      "<tr><td>Pha thiết lập tuyến</td><td>Bắt buộc trước khi gửi</td><td>Không cần</td><td>Bắt buộc (gán nhãn VCI)</td></tr>" +
      "<tr><td>Dành riêng băng thông</td><td>Có (cố định)</td><td>Không (chia sẻ động)</td><td>Tùy chọn (thường chia sẻ)</td></tr>" +
      "<tr><td>Thứ tự gói đến đích</td><td>Luôn đúng thứ tự</td><td>Có thể sai thứ tự</td><td>Giữ đúng thứ tự</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm mạng IP dùng chuyển mạch mạch ảo (IP dùng Datagram không kết nối).",
      "Nhầm best-effort là 'chỉ gửi 1 lần rồi bỏ cuộc mọi tầng' — thực chất đó là cam kết ở tầng Mạng IP, còn độ tin cậy do tầng Giao vận TCP đảm nhiệm.",
    ],
  },
  {
    topic: "Kiến trúc phân tầng, OSI và TCP/IP",
    order: 6,
    inheritsFrom: "Giao thức mạng và nguyên lý chia để trị (modularization).",
    corePrinciples: [
      "Kiến trúc phân tầng chia bài toán truyền thông phức tạp thành các tầng độc lập: mỗi tầng cung cấp dịch vụ cho tầng trên qua giao diện (interface) và che giấu chi tiết cài đặt bên trong (tính trừu tượng hóa).",
      "Nguyên tắc giao tiếp đồng cấp (Peer-to-Peer): Tầng $k$ ở máy gửi trao đổi logic trực tiếp với đúng tầng $k$ ở máy nhận bằng giao thức tầng $k$ (tiêu đề do tầng Giao vận máy A gắn sẽ do tầng Giao vận máy B đọc và xử lý).",
      "Thứ tự 7 tầng OSI từ thấp (1) lên cao (7): 1. Vật lý (Physical) → 2. Liên kết dữ liệu (Data Link) → 3. Mạng (Network) → 4. Giao vận (Transport) → 5. Phiên (Session — kiểm soát đối thoại, điểm đồng bộ) → 6. Trình diễn (Presentation — mã hóa, nén, định dạng) → 7. Ứng dụng (Application).",
      "Ánh xạ sang TCP/IP: Mô hình TCP/IP 4 tầng gốc (Truy nhập mạng, Internet/Mạng, Giao vận, Ứng dụng) gộp 3 tầng trên của OSI (5, 6, 7) vào 1 tầng Ứng dụng. Mô hình TCP/IP 5 tầng tách tầng Truy nhập mạng thành Vật lý + Liên kết dữ liệu. Về lịch sử, bộ giao thức TCP/IP ra đời và triển khai thực tế trước mô hình tham chiếu OSI.",
    ],
    quickFormulas:
      "<table><thead><tr><th>OSI (7 tầng)</th><th>TCP/IP (5 tầng)</th><th>TCP/IP (4 tầng gốc)</th><th>Giao thức điển hình</th></tr></thead><tbody>" +
      "<tr><td>7. Ứng dụng<br/>6. Trình diễn<br/>5. Phiên</td><td>5. Ứng dụng</td><td>4. Ứng dụng</td><td>HTTP, DNS, SMTP, FTP, DHCP, SSH</td></tr>" +
      "<tr><td>4. Giao vận</td><td>4. Giao vận</td><td>3. Giao vận</td><td>TCP, UDP, SCTP</td></tr>" +
      "<tr><td>3. Mạng</td><td>3. Mạng</td><td>2. Internet</td><td>IPv4, IPv6, ICMP, ARP, OSPF</td></tr>" +
      "<tr><td>2. Liên kết dữ liệu</td><td>2. Liên kết dữ liệu</td><td rowspan='2'>1. Truy nhập mạng</td><td>Ethernet, Wi-Fi, PPP, HDLC</td></tr>" +
      "<tr><td>1. Vật lý</td><td>1. Vật lý</td><td>Cáp đồng/quang, tín hiệu bit</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm chức năng Tầng 5 (Phiên: đồng bộ hóa, kiểm soát đối thoại) với Tầng 6 (Trình diễn: mã hóa, nén, chuyển mã ký tự).",
      "Quên rằng 2 tầng Giao vận và Ứng dụng chỉ chạy trên hệ thống đầu cuối (End-hosts), không chạy trên Router lõi thông thường.",
    ],
  },
  {
    topic: "Đóng gói, PDU và địa chỉ",
    order: 7,
    inheritsFrom: "Kiến trúc phân tầng OSI và TCP/IP.",
    corePrinciples: [
      "Đóng gói (Encapsulation): Khi đi từ tầng trên xuống tầng dưới tại máy gửi, mỗi tầng thêm tiêu đề (Header) — riêng tầng Liên kết thêm cả phần đuôi (Trailer/FCS). Khi giải đóng gói (Decapsulation) đi từ dưới lên ở máy nhận, mỗi tầng đọc và gỡ bỏ đúng tiêu đề của tầng mình.",
      "Tên gọi PDU chuẩn theo từng tầng: Ứng dụng = Message (Thông điệp) → Giao vận TCP = Segment (Phân đoạn) / UDP = Datagram → Mạng = Packet/Datagram (Gói tin) → Liên kết dữ liệu = Frame (Khung) → Vật lý = Bit.",
      "4 cấp địa chỉ trong bộ giao thức TCP/IP (Giáo trình MTA/Forouzan): (1) Địa chỉ vật lý (MAC 48-bit — thay đổi theo từng chặng qua Router), (2) Địa chỉ logic (IP 32-bit/128-bit — giữ nguyên đầu–cuối trừ khi qua NAT), (3) Địa chỉ cổng (Port 16-bit — xác định tiến trình), (4) Địa chỉ đặc thù ứng dụng (Specific — như URL, địa chỉ Email).",
      "Đầu cuối tiến trình (Socket endpoint) được định danh bởi cặp <code>(Địa chỉ IP, Số cổng Port)</code>. Một Router nối 3 mạng LAN riêng biệt cần tối thiểu 3 giao diện mạng, mỗi giao diện có 1 cặp IP/MAC riêng.",
    ],
    quickFormulas:
      "<p><strong>Thứ tự đóng gói HTTP qua Ethernet (từ ngoài vào trong khung truyền):</strong></p>" +
      "<p><code>[Ethernet Header | IP Header | TCP Header | HTTP Message | Ethernet FCS]</code></p>" +
      "<p><strong>Quy tắc biến đổi khi đi qua Router:</strong> Địa chỉ <strong>MAC</strong> đổi ở mỗi chặng (hop-by-hop); địa chỉ <strong>IP nguồn/đích</strong> giữ nguyên đầu–cuối (end-to-end).</p>",
    examTraps: [
      "Nhầm chiều đóng gói (từ trên xuống: HTTP → TCP → IP → Ethernet Frame) với chiều giải đóng gói (từ dưới lên).",
      "Nhầm lắp ráp dữ liệu phân mảnh/phân đoạn diễn ra tại mỗi router trung gian — thực tế việc lắp ráp lại diễn ra chủ yếu tại <strong>máy đích</strong>.",
    ],
  },
  {
    topic: "Hiệu năng, độ trễ và thông lượng",
    order: 8,
    inheritsFrom: "Kỹ thuật chuyển mạch gói và kích thước đơn vị dữ liệu.",
    corePrinciples: [
      "Tổng độ trễ tại một nút mạng (Nodal Delay) gồm 4 thành phần: $d_{nodal} = d_{proc} + d_{queue} + d_{trans} + d_{prop}$. Khi lưu lượng đến vượt dung lượng liên kết ra, độ trễ hàng đợi ($d_{queue}$) tăng vọt và tràn bộ đệm gây mất gói (packet loss).",
      "Phân biệt rạch ròi $d_{trans} = L/R$ (phụ thuộc kích thước gói $L$ và tốc độ liên kết $R$) với $d_{prop} = d/s$ (phụ thuộc khoảng cách vật lý $d$ và tốc độ lan truyền tín hiệu $s$, hoàn toàn không phụ thuộc kích thước gói!).",
      "Thông lượng đầu–cuối (End-to-End Throughput) qua nhiều liên kết nối tiếp bị giới hạn bởi liên kết có tốc độ nhỏ nhất (nút cổ chai — Bottleneck Link): $R_{eff} = \\min(R_1, R_2, \\dots, R_M)$.",
      "MTU (Maximum Transmission Unit) giới hạn kích thước tối đa của khung/gói để tránh một gói quá lớn chiếm dụng đường truyền quá lâu, giảm thiệt hại khi phải truyền lại do lỗi bit (BER — Bit Error Rate đo tỉ lệ bit lỗi) và phù hợp bộ đệm nút mạng.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Bài toán</th><th>Công thức giải nhanh</th></tr></thead><tbody>" +
      "<tr><td>Đổi đơn vị chuẩn mạng</td><td>$1\\text{ Byte} = 8\\text{ bit}$; $1\\text{ Mbps} = 10^6\\text{ bps}$; $1\\text{ ms} = 10^{-3}\\text{ s}$</td></tr>" +
      "<tr><td>Tỉ số trễ</td><td>$d_{trans} = L/R$, $d_{prop} = d/s$, tỉ số $d_{prop}/d_{trans}$</td></tr>" +
      "<tr><td>Truyền 1 tệp qua nút cổ chai (pipeline lý tưởng)</td><td>$T \\approx \\frac{\\text{Kích thước tệp (bit)}}{\\min(R_1, R_2, \\dots)}$</td></tr>" +
      "<tr><td>1 gói qua $M$ chặng đồng nhất</td><td>$T_1 = M(d_{trans} + d_{prop})$</td></tr>" +
      "<tr><td>$N$ gói pipeline qua $M$ chặng đồng nhất</td><td>$T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Quên nhân 8 khi đề cho kích thước gói/tệp bằng Byte hoặc MB trong khi băng thông cho bằng bps/Mbps.",
      "Nhầm công thức Pipeline $N$ gói qua $M$ chặng thành $N \\times M(d_{trans} + d_{prop})$ (đó là gửi tuần tự không pipeline, phải là $M(d_{trans}+d_{prop}) + (N-1)d_{trans}$).",
    ],
  },
  {
    topic: "Mô hình ứng dụng mạng",
    order: 9,
    inheritsFrom: "Khái niệm tiến trình mạng và kiến trúc đầu cuối.",
    corePrinciples: [
      "Mô hình Khách–Chủ (Client–Server): Máy chủ (Server) luôn hoạt động với địa chỉ IP cố định, quản trị tập trung và bảo mật tốt cho tổ chức lớn; Máy khách (Client) chủ động khởi tạo yêu cầu. Thin Client phụ thuộc phần lớn xử lý vào máy chủ, còn Thick Client tự xử lý nhiều cục bộ.",
      "Mô hình Ngang hàng (P2P — Peer-to-Peer): Các nút vừa là khách vừa là chủ, tự mở rộng năng lực khi số người dùng tăng (ví dụ BitTorrent), không cần máy chủ trung tâm chạy liên tục.",
      "P2P không có cấu trúc (Unstructured P2P) liên kết ngẫu nhiên nên tìm kiếm tệp khó khăn, tốn lưu lượng quảng bá (flooding); P2P có cấu trúc (Structured P2P) tổ chức theo bảng băm phân tán (DHT) giúp định tuyến tìm kiếm nhanh và xác định.",
      "So với kết xuất phía máy khách (CSR), kết xuất phía máy chủ (SSR) gửi sẵn HTML hoàn chỉnh giúp hiển thị nội dung ban đầu nhanh hơn và thân thiện hơn với máy tìm kiếm (SEO).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Tiêu chí</th><th>Client–Server</th><th>Peer-to-Peer (P2P)</th></tr></thead><tbody>" +
      "<tr><td>Máy chủ luôn trực</td><td>Bắt buộc (IP tĩnh)</td><td>Không bắt buộc</td></tr>" +
      "<tr><td>Khả năng tự mở rộng</td><td>Bị nghẽn tại Server khi quá tải</td><td>Cao (mỗi peer vừa tải vừa chia sẻ)</td></tr>" +
      "<tr><td>Quản trị &amp; bảo mật</td><td>Tập trung, dễ kiểm soát</td><td>Phân tán, khó kiểm soát</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm máy khách luôn phải có IP tĩnh (chỉ máy chủ mới cần IP cố định/tên miền ổn định).",
    ],
  },
  {
    topic: "Công cụ mô phỏng và phân tích gói tin",
    order: 10,
    inheritsFrom: "Đóng gói PDU qua các tầng OSI/TCP-IP.",
    corePrinciples: [
      "Wireshark là công cụ bắt và phân tích gói tin theo từng tầng giao thức, gồm 3 vùng hiển thị chính: (1) Packet List (danh sách gói theo thời gian), (2) Packet Details (cây phân tích tiêu đề các tầng từ Frame → IP → TCP/UDP → App), (3) Packet Bytes (dữ liệu thô dạng Hex và ASCII).",
      "Lệnh <code>ping</code> dùng bản tin ICMP (Echo Request / Echo Reply) để kiểm tra khả năng tới được (reachability) và đo RTT tới máy đích.",
      "Phân biệt Mô phỏng mạng (Network Simulation — dùng mô hình toán học/sự kiện rời rạc chạy trong thời gian ảo như NS-3, Packet Tracer) với Giả lập mạng (Network Emulation — chạy trực tiếp phần mềm/hệ điều hành/giao thức thật trong môi trường ảo hóa như GNS3, EVE-NG, Mininet).",
    ],
    quickFormulas:
      "<p><strong>3 vùng Wireshark:</strong> <code>Packet List</code> (trên) → <code>Packet Details</code> (giữa, cấu trúc phân tầng) → <code>Packet Bytes</code> (dưới, Hex/ASCII).</p>",
    examTraps: [
      "Nhầm lệnh <code>ping</code> chạy trên TCP hoặc UDP — <code>ping</code> dùng trực tiếp giao thức <strong>ICMP</strong> ở Tầng Mạng.",
    ],
  },
];
