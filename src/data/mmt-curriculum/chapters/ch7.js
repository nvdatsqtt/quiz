/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 7 (5 chuyên đề).
 * Chủ đề 7: Bổ trợ Tầng Vật lý & An toàn mạng (Giáo trình MTA MMT.pdf Ch.3, 5.7, 6.4, 6.6, 7.9).
 */

export const CH7_TOPICS = [
  {
    topic: "Tầng vật lý và tín hiệu",
    order: 1,
    inheritsFrom: "Chặng 1: Đơn vị Bit, băng thông và độ trễ truyền dẫn.",
    corePrinciples: [
      "Tầng Vật lý (Tầng 1 OSI) quy định đặc tính cơ khí, điện, chức năng và thủ tục để truyền dòng bit thô (0/1) dưới dạng tín hiệu điện/quang/vô tuyến trên môi trường truyền.",
      "Tín hiệu trên kênh truyền chịu 3 suy giảm chính: Suy hao (Attenuation — giảm năng lượng theo khoảng cách, đo bằng dB), Méo dạng (Distortion — các thành phần tần số lan truyền với vận tốc khác nhau) và Nhiễu (Noise — nhiễu nhiệt, xuyên âm crosstalk, nhiễu xung).",
      "Phân biệt 2 giới hạn dung lượng kênh: <strong>Định lý Nyquist</strong> áp dụng cho <strong>kênh không nhiễu</strong> ($C = 2B\\log_2 L$); <strong>Định lý Shannon</strong> áp dụng cho <strong>kênh có nhiễu</strong> ($C = B\\log_2(1 + \\text{SNR})$).",
      "Phân biệt <strong>Bit rate</strong> (số bit truyền trong 1 giây, đơn vị bps) và <strong>Bit length</strong> (chiều dài vật lý mà 1 bit chiếm trên môi trường truyền $= \\text{Vận tốc lan truyền} \\times \\text{Thời gian 1 bit} = s / R$).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Định lý / Đại lượng</th><th>Công thức chuẩn</th><th>Lưu ý tính nhanh</th></tr></thead><tbody>" +
      "<tr><td>Nyquist (không nhiễu)</td><td>$C = 2 B \\log_2 L$</td><td>$B$ (Hz), $L$ = số mức tín hiệu</td></tr>" +
      "<tr><td>Shannon (có nhiễu)</td><td>$C = B \\log_2(1 + \\text{SNR})$</td><td>Nếu cho $\\text{SNR}_{\\text{dB}}$ phải đổi: $\\text{SNR} = 10^{\\text{dB}/10}$</td></tr>" +
      "<tr><td>Đổi Decibel (dB)</td><td>$\\text{dB} = 10 \\log_{10}(P_2 / P_1)$</td><td>$+3\\text{ dB} \\approx \\times 2$ công suất; $30\\text{ dB} = 10^3 = 1000$</td></tr>" +
      "<tr><td>Chiều dài bit (Bit length)</td><td>$\\text{Bit length} = s \\times T_{bit} = s / R$</td><td>Đơn vị mét (m)</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Thay thẳng giá trị $\\text{SNR}_{\\text{dB}}$ (ví dụ 30 dB) vào công thức Shannon thay vì đổi sang tỷ số công suất $10^{30/10} = 1000$!",
      "Nhầm tốc độ bit (bit rate, bps) với chiều dài vật lý của bit (bit length, mét).",
    ],
  },
  {
    topic: "Mã hóa đường truyền",
    order: 2,
    inheritsFrom: "Tín hiệu số, tốc độ bit N và băng thông B.",
    corePrinciples: [
      "Mã hóa đường truyền (Line Coding) chuyển chuỗi bit số thành tín hiệu số trên dây dẫn. Các đặc tính cần quan tâm: thành phần DC (nên triệt tiêu), khả năng tự đồng bộ nhịp (tránh chuỗi 0/1 kéo dài làm mất đồng bộ clock) và băng thông yêu cầu.",
      "Các sơ đồ phổ biến: <strong>NRZ-L / NRZ-I</strong> (đơn giản, $r = 1$, dễ mất đồng bộ khi nhiều 0/1 liên tiếp và có thành phần DC); <strong>Manchester &amp; Differential Manchester</strong> (luôn có chuyển mức giữa mỗi chu kỳ bit nên tự đồng bộ rất tốt, không DC nhưng tốn gấp đôi băng thông, $r = 1/2$); <strong>Bipolar AMI</strong> (bit 0 = mức 0V, bit 1 luân phiên $+V/-V$ giúp triệt tiêu thành phần DC); mã khối <strong>4B/5B</strong> (tăng nhẹ tốc độ 25% để tránh chuỗi dài toàn 0).",
      "Điều chế số → tương tự: ASK (biên độ), FSK (tần số), PSK (pha) và <strong>QAM</strong> (kết hợp cả biên độ lẫn pha: QAM-$M$ có $M$ trạng thái, mỗi ký hiệu mang $r = \\log_2 M$ bit, ví dụ QAM-16 mang 4 bit/ký hiệu).",
    ],
    quickFormulas:
      "<p><strong>Quan hệ Tốc độ ký hiệu (Baud rate $S$) và Tốc độ bit ($N$):</strong></p>" +
      "$$S = c \\times N \\times \\frac{1}{r} \\quad (\\text{baud})$$" +
      "<ul><li>$r$: số bit dữ liệu trên 1 phần tử tín hiệu (NRZ-L: $r=1$; Manchester: $r=1/2$; QAM-$M$: $r=\\log_2 M$).</li>" +
      "<li>$c$: hệ số trường hợp ($c = 1/2$ cho trung bình, $c = 1$ cho tối đa trong trường hợp xấu nhất).</li>" +
      "<li>Khi cho QAM-$M$ và $S$ (baud) → tốc độ bit $N = S \\times \\log_2 M$.</li></ul>",
    examTraps: [
      "Nhầm Baud rate ($S$, ký hiệu/giây) luôn bằng Bit rate ($N$, bit/giây) — chỉ bằng nhau khi $r = 1$ và $c = 1$; với QAM-16 thì $N = 4S$.",
    ],
  },
  {
    topic: "Phương tiện truyền dẫn",
    order: 3,
    inheritsFrom: "Chặng 1: Môi trường truyền có dây và không dây.",
    corePrinciples: [
      "Môi trường định hướng (có dây): <strong>Cáp xoắn đôi (UTP/STP)</strong> xoắn từng cặp dây để giảm nhiễu xuyên âm và nhiễu điện từ (Cat5e/Cat6 phổ biến cho LAN 1–10 Gbps tối đa 100 m); <strong>Cáp đồng trục (Coaxial)</strong> có lớp lưới chắn nhiễu tốt hơn UTP cơ bản; <strong>Cáp quang (Fiber Optic)</strong> truyền bằng phản xạ toàn phần ánh sáng.",
      "Phân biệt 2 loại cáp quang: <strong>Single-Mode (SMF)</strong> có lõi cực nhỏ (~8–10 $\\mu$m), dùng nguồn Laser, ít tán sắc nên truyền xa hàng chục km tốc độ rất cao; <strong>Multi-Mode (MMF)</strong> có lõi lớn hơn (50/62,5 $\\mu$m), dùng LED rẻ hơn, truyền cự ly ngắn trong tòa nhà/campus.",
      "Môi trường không định hướng (vô tuyến): Sóng Radio (3 kHz–1 GHz, đa hướng, xuyên tường tốt), Sóng Vi ba/Microwave (1–300 GHz, truyền thẳng tầm nhìn LOS — line-of-sight), Sóng Hồng ngoại/Infrared (300 GHz–400 THz, tầm rất ngắn, <strong>không xuyên tường</strong>, dùng cho điều khiển từ xa/IrDA).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Phương tiện</th><th>Đặc trưng cốt lõi</th><th>Cự ly / Ứng dụng</th></tr></thead><tbody>" +
      "<tr><td>UTP (Cat5e/6)</td><td>Xoắn cặp chống xuyên âm, rẻ</td><td>Tối đa 100 m (LAN Ethernet)</td></tr>" +
      "<tr><td>Cáp quang SMF / MMF</td><td>Ánh sáng, miễn nhiễm EMI</td><td>SMF: chục km (WAN); MMF: vài trăm m (LAN)</td></tr>" +
      "<tr><td>Radio / Vi ba / Hồng ngoại</td><td>Đa hướng / Thẳng tầm nhìn / Không xuyên tường</td><td>Wi-Fi, di động / Vệ tinh / Điều khiển tầm ngắn</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm cáp quang Multi-Mode truyền xa hơn Single-Mode — thực tế <strong>Single-Mode</strong> ít tán sắc nên truyền xa hơn rất nhiều.",
    ],
  },
  {
    topic: "Giao thức vận chuyển bổ trợ",
    order: 4,
    inheritsFrom: "Chặng 4: Hạn chế của TCP (1 luồng byte, 1 IP) và UDP.",
    corePrinciples: [
      "<strong>SCTP (Stream Control Transmission Protocol — Chương 6.4 MMT.pdf)</strong> kết hợp ưu điểm tin cậy của TCP với tính hướng thông điệp (message-oriented) của UDP.",
      "2 tính năng đặc trưng nổi bật của SCTP: (1) <strong>Multi-streaming</strong> (chia kết nối thành nhiều luồng độc lập giúp tránh chặn đầu dòng Head-of-Line Blocking khi 1 luồng mất gói), (2) <strong>Multi-homing</strong> (một đầu cuối gắn nhiều địa chỉ IP/giao diện để tự chuyển mạch dự phòng khi 1 đường truyền hỏng), cùng bắt tay 4 bước dùng Cookie chống tấn công SYN Flood.",
    ],
    quickFormulas:
      "<p><strong>Nhớ nhanh SCTP:</strong> Hướng thông điệp + Tin cậy + <code>Multi-streaming</code> (chống HOL blocking) + <code>Multi-homing</code> (dự phòng nhiều IP) + Bắt tay 4 bước.</p>",
    examTraps: [
      "Nhầm SCTP là giao thức không tin cậy giống UDP — SCTP truyền tin cậy đầy đủ như TCP nhưng bổ sung đa luồng và đa địa chỉ.",
    ],
  },
  {
    topic: "Bảo mật mạng và mật mã",
    order: 5,
    inheritsFrom: "Chặng 1, 3, 4, 5: Kiến trúc phân tầng và giao thức mạng/giao vận/ứng dụng.",
    corePrinciples: [
      "Tam giác <strong>CIA</strong>: Bí mật (Confidentiality — chỉ người có quyền mới đọc được, bằng mã hóa), Toàn vẹn (Integrity — phát hiện sửa đổi trái phép, bằng Hash/HMAC), Sẵn sàng (Availability — hệ thống hoạt động ổn định, chống DoS/DDoS).",
      "Mật mã đối xứng (AES, DES — dùng chung 1 khóa bí mật, tốc độ rất nhanh để mã hóa dữ liệu lớn) vs Mật mã bất đối xứng (RSA, ECC, Diffie–Hellman — dùng cặp khóa Công khai/Bí mật để trao đổi khóa và chữ ký số). <strong>Chữ ký số</strong>: người gửi ký bằng <strong>Private Key của mình</strong>, người nhận kiểm chứng bằng <strong>Public Key của người gửi</strong> (đảm bảo xác thực, toàn vẹn và chống chối bỏ).",
      "Bảo mật theo tầng trong <code>MMT.pdf</code>: <strong>IPsec</strong> ở Tầng Mạng gồm AH (chỉ xác thực/toàn vẹn) và ESP (vừa mã hóa vừa xác thực), chạy ở chế độ Transport (chỉ bảo vệ payload) hoặc Tunnel (mã hóa toàn bộ gói IP gốc — dùng cho VPN Site-to-Site); <strong>TLS/SSL</strong> bảo vệ Tầng Giao vận (HTTPS — TLS 1.3 dùng AEAD và trao đổi khóa tạm (EC)DHE đảm bảo Forward Secrecy); <strong>PGP/S-MIME</strong> bảo vệ Email ở Tầng Ứng dụng.",
      "Phòng thủ biên mạng: <strong>Firewall</strong> lọc lưu lượng theo quy tắc cổng/IP/trạng thái (Stateful Inspection); <strong>IDS</strong> giám sát phát hiện xâm nhập và cảnh báo thụ động; <strong>IPS</strong> đặt nối tiếp (inline) vừa phát hiện vừa chủ động chặn gói độc hại.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Mục tiêu</th><th>Khóa sử dụng (Bất đối xứng)</th><th>Đảm bảo thuộc tính</th></tr></thead><tbody>" +
      "<tr><td>Mã hóa giữ bí mật gửi tới Bob</td><td>Mã bằng <strong>Public Key của Bob</strong> → Giải bằng <strong>Private Key của Bob</strong></td><td>Bí mật (Confidentiality)</td></tr>" +
      "<tr><td>Alice tạo Chữ ký số</td><td>Ký bằng <strong>Private Key của Alice</strong> → Kiểm bằng <strong>Public Key của Alice</strong></td><td>Xác thực + Toàn vẹn + Chống chối bỏ</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Đảo ngược khóa dùng trong Mã hóa bí mật (Public của <strong>người nhận</strong>) với Chữ ký số (Private của <strong>người gửi</strong>).",
      "Nhầm IPsec AH có mã hóa dữ liệu — chỉ có <strong>ESP</strong> mới cung cấp mã hóa giữ bí mật; AH chỉ xác thực và bảo vệ toàn vẹn.",
    ],
  },
];
