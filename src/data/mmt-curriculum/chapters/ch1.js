/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 1 (8 chuyên đề).
 * Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng (chuẩn đề cương ôn thi).
 */

export const CH1_TOPICS = [
  {
    topic: "Giao thức và chuẩn hóa",
    order: 1,
    inheritsFrom: "Khái niệm nền tảng mở đầu toàn môn Mạng máy tính.",
    contextIntro:
      "Khi hàng tỉ thiết bị từ nhiều hãng sản xuất khác nhau cùng kết nối vào Internet, chúng không thể hiểu nhau nếu mỗi bên tự đặt một cách nói chuyện riêng. <strong>Giao thức và chuẩn hóa</strong> chính là bộ luật chung (do các tổ chức quốc tế ban hành) giúp mọi máy tính trao đổi dữ liệu thống nhất. Học xong bài này, bạn sẽ nắm 3 yếu tố bắt buộc của giao thức và phân biệt đúng vai trò của IETF, IEEE, ISO, ICANN/IANA.",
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
    quickChecks: [
      {
        question: "Theo Mục 1 ở trên, ba yếu tố cốt lõi cấu thành một giao thức mạng là gì?",
        options: [
          "Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Định thời (Timing)",
          "Tốc độ, Băng thông và Độ trễ lan truyền",
          "Địa chỉ MAC, Địa chỉ IP và Số cổng Port",
          "Máy khách, Máy chủ và Bộ định tuyến",
        ],
        answerIndex: 0,
        explanation: "Mục 1 nêu rõ 3 yếu tố bắt buộc của giao thức: Cú pháp (khuôn dạng), Ngữ nghĩa (ý nghĩa từng trường) và Định thời (khi nào gửi, tốc độ bao nhiêu).",
      },
      {
        question: "Tổ chức nào ban hành loạt tài liệu chuẩn Internet <code>RFC</code> và tổ chức nào chuẩn hóa <code>802.3 / 802.11</code>?",
        options: [
          "ISO ban hành RFC; ITU-T chuẩn hóa 802.3/802.11",
          "IETF ban hành RFC; IEEE chuẩn hóa 802.3/802.11",
          "IEEE ban hành RFC; IETF chuẩn hóa 802.3/802.11",
          "ICANN ban hành RFC; ISO chuẩn hóa 802.3/802.11",
        ],
        answerIndex: 1,
        explanation: "Theo bảng Mục 2: IETF phát hành RFC (chuẩn Internet TCP/IP), còn IEEE chuẩn hóa LAN/WLAN (802.3 Ethernet, 802.11 Wi-Fi).",
      },
    ],
  },
  {
    topic: "Phân loại mạng và topology",
    diagramKey: "topology_comparison",
    order: 2,
    inheritsFrom: "Khái niệm mạng máy tính cơ bản.",
    contextIntro:
      "Không phải mọi hệ thống mạng đều được thiết kế giống nhau: kết nối tai nghe cách 2 mét khác hoàn toàn với mạng trục liên tỉnh hay mạng văn phòng 50 máy. Chuyên đề này giúp bạn phân loại mạng theo <strong>phạm vi địa lý</strong> và lựa chọn <strong>hình thái kết nối (topology)</strong> cân bằng giữa chi phí dây dẫn và độ dự phòng. Nắm chắc bài học sẽ giúp bạn tính nhanh số liên kết Full Mesh và nhận diện điểm lỗi đơn của từng sơ đồ.",
    corePrinciples: [
      "Phân loại theo phạm vi địa lý: PAN (Personal Area Network — mạng cá nhân vài mét như Bluetooth/đồng hồ thông minh), LAN (cục bộ tòa nhà/cơ quan), MAN (đô thị thành phố), WAN (diện rộng liên tỉnh/quốc gia).",
      "Hệ thống phân tán (Distributed System) là tập hợp nhiều máy tính độc lập phối hợp qua mạng nhưng hiển thị trước người dùng như một hệ thống thống nhất, giúp chia sẻ tài nguyên và tăng độ chịu lỗi. Mạng doanh nghiệp (Enterprise Network) kết nối nội bộ các phòng ban/chi nhánh (Intranet/Extranet) và thường dùng VPN (Virtual Private Network) để tạo đường hầm riêng an toàn qua hạ tầng Internet công cộng.",
      "5 topology vật lý cốt lõi: Bus (1 cáp trục chung, rẻ nhưng đứt cáp trục là sập toàn mạng), Ring (vòng khép kín, truyền tuần tự qua từng nút), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị và cô lập lỗi từng nhánh nhưng thiết bị trung tâm là điểm lỗi đơn), Mesh (nối đa đường — độ dự phòng cao nhất, chi phí cáp rất lớn), và Hybrid (cấu trúc lai ghép hai hay nhiều topo cơ bản, rất linh hoạt cho doanh nghiệp nhiều phòng ban nhưng chi phí và quản trị phức tạp).",
      "Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau.",
    ],
    quickFormulas:
      "<p><strong>Số liên kết song công trong Full Mesh có $N$ nút:</strong> $E = \\frac{N(N - 1)}{2}$ (mỗi nút cần $N - 1$ cổng I/O).</p>" +
      "<table><thead><tr><th>Topology</th><th>Ưu điểm nổi bật</th><th>Nhược điểm / Điểm yếu</th><th>Chi phí &amp; Độ tin cậy</th></tr></thead><tbody>" +
      "<tr><td><strong>Bus</strong></td><td>Ít cáp, dễ lắp đặt mạng nhỏ</td><td>Đứt cáp trục sập toàn mạng, khó dò lỗi</td><td>Thấp / Thấp</td></tr>" +
      "<tr><td><strong>Ring</strong></td><td>Không va chạm kiểu Bus, truyền đều</td><td>Hỏng 1 nút/cáp có thể gián đoạn cả vòng</td><td>Thấp–TB / Trung bình</td></tr>" +
      "<tr><td><strong>Star</strong></td><td>Dễ thêm/bớt máy, hỏng 1 dây không ảnh hưởng nút khác</td><td>Hỏng thiết bị trung tâm sập toàn mạng</td><td>Trung bình / Khá cao</td></tr>" +
      "<tr><td><strong>Mesh</strong></td><td>Nhiều đường dự phòng, bảo mật &amp; chịu lỗi tốt nhất</td><td>Rất tốn cáp và cổng giao tiếp</td><td>Rất cao / Cao nhất</td></tr>" +
      "<tr><td><strong>Hybrid</strong></td><td>Linh hoạt kết hợp ưu điểm nhiều topo theo từng phòng ban</td><td>Thiết kế, bảo trì và chi phí phức tạp</td><td>Cao / Cao</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Quên chia 2 trong công thức Full Mesh (nhầm $N(N-1)$ với $N(N-1)/2$ khi đề nêu liên kết song công).",
      "Nhầm lẫn điểm yếu của Bus (đứt cáp trục chung), Star (hỏng thiết bị trung tâm switch/hub) và Hybrid (khó thiết kế/quản trị do ghép nhiều topo khác nhau).",
    ],
    quickChecks: [
      {
        question: "Tính nhanh theo công thức Mục 2: Một mạng Full Mesh gồm $N = 5$ nút nối song công cần bao nhiêu liên kết?",
        options: ["$5$ liên kết", "$10$ liên kết", "$20$ liên kết", "$25$ liên kết"],
        answerIndex: 1,
        explanation: "Áp dụng công thức $E = N(N-1)/2 = 5 \\times 4 / 2 = 10$ liên kết (nhớ chia 2 cho liên kết song công).",
      },
      {
        question: "Trong topology Star, sự cố nào khiến toàn bộ các máy trạm mất kết nối với nhau?",
        options: [
          "Một dây cáp nối từ một PC bị đứt",
          "Thiết bị trung tâm (Switch/Hub) bị hỏng hoàn toàn",
          "Một máy trạm tắt nguồn",
          "Thay đổi địa chỉ IP của một máy",
        ],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ: trong Star mọi máy đều đi qua Switch/Hub trung tâm nên thiết bị trung tâm là điểm lỗi đơn.",
      },
    ],
  },
  {
    topic: "Thành phần và thiết bị mạng",
    diagramKey: "device_domains",
    order: 3,
    inheritsFrom: "Phân loại mạng và mô hình phân tầng cơ bản.",
    contextIntro:
      "Khi mở rộng một mạng LAN vượt quá vài máy tính, chúng ta cần biết nên cắm thêm Hub, Switch hay Router để mạng không bị nghẽn và tách biệt đúng các miền lưu lượng. Bài học đặt mỗi thiết bị vào đúng <strong>tầng OSI tương ứng</strong> để thấy rõ đơn vị dữ liệu mà nó đọc và xử lý. Nhờ đó, bạn sẽ tránh nhầm lẫn giữa khả năng tách miền xung đột và tách miền quảng bá trong các câu hỏi tình huống.",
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
    quickChecks: [
      {
        question: "Dựa vào bảng Mục 2, thiết bị nào tách được CẢ miền xung đột lẫn miền quảng bá (Broadcast Domain)?",
        options: ["Repeater", "Hub", "Switch tầng 2 (không VLAN)", "Router"],
        answerIndex: 3,
        explanation: "Router hoạt động ở Tầng 3 (Mạng), xử lý gói IP nên chặn broadcast tầng 2 và tách cả hai miền.",
      },
      {
        question: "Thiết bị đầu cuối sinh/nhận dữ liệu (PC, Router) gọi là gì để phân biệt với Modem (DCE)?",
        options: ["DTE", "NIC", "NOS", "PDU"],
        answerIndex: 0,
        explanation: "Mục 1 nêu rõ: DTE là thiết bị đầu cuối sinh/nhận dữ liệu, còn DCE là thiết bị giao tiếp/điều chế đường truyền.",
      },
    ],
  },
  {
    topic: "Kỹ thuật chuyển mạch",
    diagramKey: "switching_comparison",
    order: 4,
    inheritsFrom: "Thành phần thiết bị mạng và đường truyền chia sẻ.",
    contextIntro:
      "Hàng triệu người dùng Internet không thể mỗi người sở hữu một sợi cáp riêng tới máy chủ dịch vụ. <strong>Kỹ thuật chuyển mạch</strong> quyết định dữ liệu chiếm trọn kênh (Circuit) hay chia thành gói nhỏ đi xen kẽ (Packet), đồng thời <strong>QoS (Quản lý chất lượng dịch vụ)</strong> bảo đảm ứng dụng thời gian thực chạy mượt. Học xong bài này, bạn sẽ giải thích được vì sao Internet chọn chuyển mạch gói và nắm chắc 4 thông số QoS.",
    corePrinciples: [
      "Chuyển mạch kênh (Circuit Switching): Thiết lập kênh vật lý dành riêng trước khi truyền (3 pha: Thiết lập → Truyền → Giải phóng). Đảm bảo băng thông và độ trễ ổn định nhưng lãng phí nghiêm trọng với lưu lượng máy tính có tính đột biến (bursty).",
      "Chuyển mạch gói (Packet Switching): Chia dữ liệu thành các gói nhỏ, chia sẻ băng thông linh hoạt theo nhu cầu (ghép kênh thống kê). Internet chọn chuyển mạch gói (kiểu Datagram không kết nối) thay vì chuyển mạch kênh vì tận dụng đường truyền cao hơn nhiều cho lưu lượng bursty, phục vụ được nhiều người dùng đồng thời và tự động định tuyến vòng qua liên kết hỏng.",
      "Phân biệt 2 kiểu chuyển mạch gói: Datagram (mỗi gói định tuyến độc lập như mạng IP, có thể đến sai thứ tự/gây jitter) và Mạch ảo Virtual Circuit (thiết lập đường logic gắn nhãn VCI trước, mọi gói đi theo đúng một tuyến cố định). Cơ chế nỗ lực tối đa (best-effort) của IP nghĩa là mạng cố gắng chuyển gói nhưng không cam kết băng thông, thứ tự hay chống mất gói.",
      "Quản lý chất lượng dịch vụ (QoS — Quality of Service): Tập cơ chế đo lường và đảm bảo hiệu năng cho từng loại lưu lượng (đặc biệt VoIP, hội nghị truyền hình). 4 tham số QoS cốt lõi gồm: Băng thông (Bandwidth/Throughput), Độ trễ (Delay), Biến thiên độ trễ (Jitter) và Tỉ lệ mất gói (Packet Loss). Các kỹ thuật đảm bảo QoS gồm lập lịch hàng đợi ưu tiên (Priority Queuing), định hình lưu lượng (Traffic Shaping) và phân lớp ưu tiên (DiffServ).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Tiêu chí</th><th>Chuyển mạch kênh</th><th>Gói Datagram (IP)</th><th>Gói Mạch ảo (VC)</th></tr></thead><tbody>" +
      "<tr><td>Pha thiết lập tuyến</td><td>Bắt buộc trước khi gửi</td><td>Không cần</td><td>Bắt buộc (gán nhãn VCI)</td></tr>" +
      "<tr><td>Dành riêng băng thông</td><td>Có (cố định)</td><td>Không (chia sẻ động)</td><td>Tùy chọn (thường chia sẻ)</td></tr>" +
      "<tr><td>Thứ tự gói đến đích</td><td>Luôn đúng thứ tự</td><td>Có thể sai thứ tự</td><td>Giữ đúng thứ tự</td></tr>" +
      "</tbody></table>" +
      "<p><strong>4 chỉ số QoS cốt lõi:</strong> <code>Bandwidth</code> · <code>Delay</code> (trễ) · <code>Jitter</code> (biến thiên trễ) · <code>Packet Loss</code> (tỉ lệ mất gói).</p>",
    examTraps: [
      "Nhầm mạng IP dùng chuyển mạch mạch ảo (IP dùng Datagram không kết nối).",
      "Nhầm Jitter là độ trễ trung bình — Jitter là <strong>độ biến thiên (dao động) của độ trễ</strong> giữa các gói liên tiếp, ảnh hưởng nặng nhất tới âm thanh/video thời gian thực.",
    ],
    quickChecks: [
      {
        question: "Lý do cốt lõi nào khiến mạng Internet chọn chuyển mạch gói thay vì chuyển mạch kênh?",
        options: [
          "Chuyển mạch gói luôn đảm bảo độ trễ cố định bằng 0 cho mọi gói tin",
          "Chuyển mạch gói chia sẻ băng thông linh hoạt cho lưu lượng đột biến (bursty) và chịu lỗi tốt hơn",
          "Chuyển mạch kênh không truyền được tín hiệu số",
          "Chuyển mạch gói không cần địa chỉ đích trong tiêu đề",
        ],
        answerIndex: 1,
        explanation: "Nhờ ghép kênh thống kê, chuyển mạch gói tận dụng đường truyền tốt hơn nhiều với lưu lượng bursty của máy tính và dễ định tuyến tránh liên kết đứt.",
      },
      {
        question: "Trong QoS (Quản lý chất lượng dịch vụ), thông số đo sự dao động/không đều về thời gian đến giữa các gói tin liên tiếp gọi là gì?",
        options: ["Bandwidth", "Jitter", "Throughput", "MTU"],
        answerIndex: 1,
        explanation: "Bốn chỉ số QoS gồm Bandwidth, Delay, Jitter (biến thiên độ trễ) và Packet Loss; VoIP và họp trực tuyến rất nhạy cảm với Jitter.",
      },
    ],
  },
  {
    topic: "Kiến trúc phân tầng, OSI và TCP/IP",
    diagramKey: "osi_tcpip_mapping",
    images: [{"url":"/images/questions/mmt/tcpip_5_layer_protocols.webp","caption":"Sơ đồ 5 tầng TCP/IP cùng các giao thức đại diện từng tầng","placement":"question"}],
    order: 5,
    inheritsFrom: "Giao thức mạng và nguyên lý chia để trị (modularization).",
    contextIntro:
      "Xây dựng toàn bộ hệ thống truyền tin từ tín hiệu điện đến ứng dụng Web trong một khối duy nhất sẽ cực kỳ rối và khó nâng cấp. <strong>Kiến trúc phân tầng</strong> chia nhỏ bài toán thành các tầng độc lập để có thể thay đổi Wi-Fi sang Ethernet mà không phải viết lại trình duyệt. Bài học này là 'bản đồ xương sống' của cả môn, giúp bạn ánh xạ chuẩn xác giữa mô hình OSI 7 tầng và TCP/IP 4–5 tầng.",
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
    quickChecks: [
      {
        question: "Trong mô hình OSI 7 tầng, tầng nào phụ trách mã hóa, nén và chuyển đổi định dạng dữ liệu?",
        options: ["Tầng 4 (Giao vận)", "Tầng 5 (Phiên)", "Tầng 6 (Trình diễn)", "Tầng 7 (Ứng dụng)"],
        answerIndex: 2,
        explanation: "Tầng 6 (Presentation — Trình diễn) lo mã hóa, nén, định dạng; Tầng 5 (Session — Phiên) lo kiểm soát đối thoại và điểm đồng bộ.",
      },
      {
        question: "Tiêu đề do Tầng Giao vận máy A thêm vào sẽ được tầng nào tại máy B đọc và xử lý?",
        options: [
          "Tầng Mạng máy B",
          "Tầng Giao vận máy B (giao tiếp đồng cấp)",
          "Tầng Ứng dụng máy B",
          "Router trung gian gần máy B nhất",
        ],
        answerIndex: 1,
        explanation: "Theo nguyên tắc giao tiếp đồng cấp (Peer-to-Peer) ở Mục 1, tầng $k$ máy gửi trao đổi logic trực tiếp với đúng tầng $k$ máy nhận.",
      },
    ],
  },
  {
    topic: "Đóng gói, PDU và địa chỉ",
    diagramKey: "encapsulation_addressing",
    order: 6,
    inheritsFrom: "Kiến trúc phân tầng OSI và TCP/IP.",
    contextIntro:
      "Khi bạn gửi một yêu cầu Web, dữ liệu không bay đi 'trần trụi' mà giống như một bức thư được lồng qua nhiều phong bì: ứng dụng, cổng giao vận, địa chỉ IP và khung MAC. Chuyên đề này giúp bạn theo dõi chính xác <strong>đơn vị dữ liệu (PDU)</strong> đổi tên thế nào qua từng tầng và <strong>địa chỉ nào thay đổi, địa chỉ nào giữ nguyên</strong> khi đi qua Router. Đây là chìa khóa để đọc hiểu mọi dấu vết gói tin ở các chương sau.",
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
    quickChecks: [
      {
        question: "Tên PDU chuẩn tại Tầng Giao vận (TCP), Tầng Mạng và Tầng Liên kết dữ liệu lần lượt là gì?",
        options: [
          "Frame → Packet → Segment",
          "Segment → Packet → Frame",
          "Message → Frame → Bit",
          "Packet → Segment → Frame",
        ],
        answerIndex: 1,
        explanation: "Theo Mục 1: Ứng dụng (Message) → Giao vận TCP (Segment) → Mạng (Packet) → Liên kết dữ liệu (Frame) → Vật lý (Bit).",
      },
      {
        question: "Khi một gói tin đi qua 3 Router trên Internet (không dùng NAT), địa chỉ nào thay đổi ở mỗi chặng?",
        options: [
          "Địa chỉ IP nguồn và IP đích thay đổi liên tục",
          "Số cổng đích thay đổi sau mỗi Router",
          "Địa chỉ MAC thay đổi theo từng chặng; địa chỉ IP giữ nguyên đầu–cuối",
          "Cả MAC và IP đều giữ nguyên từ nguồn tới đích",
        ],
        answerIndex: 2,
        explanation: "Theo quy tắc Mục 2: MAC dùng cho truyền chặng kề (hop-by-hop) nên đổi qua mỗi Router, còn IP giữ nguyên đầu–cuối (end-to-end).",
      },
    ],
  },
  {
    topic: "Hiệu năng, độ trễ và thông lượng",
    diagramKey: "nodal_delay_pipeline",
    order: 7,
    inheritsFrom: "Kỹ thuật chuyển mạch gói và kích thước đơn vị dữ liệu.",
    contextIntro:
      "Vì sao đường truyền quảng cáo 100 Mbps nhưng xem video vẫn bị giật hoặc chơi game có ping cao? Câu trả lời nằm ở sự phân biệt giữa <strong>tốc độ đẩy bit ra dây ($d_{trans}$)</strong>, <strong>thời gian sóng/ánh sáng lan truyền ($d_{prop}$)</strong> và <strong>nút cổ chai băng thông</strong>. Nắm vững bài học này, bạn sẽ giải nhanh mọi bài toán tính độ trễ 1 gói, pipeline $N$ gói qua $M$ chặng và thông lượng đầu–cuối.",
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
    quickChecks: [
      {
        question: "Tính nhanh theo Mục 2: Gói $L = 1000\\text{ Byte}$ truyền trên liên kết $R = 10\\text{ Mbps}$ có độ trễ truyền dẫn $d_{trans}$ bằng bao nhiêu?",
        options: ["$0{,}1\\text{ ms}$", "$0{,}8\\text{ ms}$", "$8\\text{ ms}$", "$10\\text{ ms}$"],
        answerIndex: 1,
        explanation: "Đổi $L = 1000 \\times 8 = 8000\\text{ bit}$, $R = 10^7\\text{ bps} \\Rightarrow d_{trans} = 8000 / 10^7 = 0{,}0008\\text{ s} = 0{,}8\\text{ ms}$.",
      },
      {
        question: "Một luồng dữ liệu đi nối tiếp qua 3 liên kết có băng thông lần lượt $10\\text{ Mbps}$, $2\\text{ Mbps}$ và $100\\text{ Mbps}$. Thông lượng đầu–cuối tối đa bị giới hạn ở mức nào?",
        options: ["$100\\text{ Mbps}$", "$37{,}3\\text{ Mbps}$", "$10\\text{ Mbps}$", "$2\\text{ Mbps}$"],
        answerIndex: 3,
        explanation: "Thông lượng đầu–cuối bị chặn bởi nút cổ chai: $R_{eff} = \\min(10, 2, 100) = 2\\text{ Mbps}$.",
      },
    ],
  },
  {
    topic: "Mô hình ứng dụng mạng",
    diagramKey: "client_server_vs_p2p",
    order: 8,
    inheritsFrom: "Khái niệm tiến trình mạng và kiến trúc đầu cuối.",
    contextIntro:
      "Hệ thống mạng hiện đại không chỉ dừng ở việc chọn mô hình <strong>Tập trung (Centralized / Client–Server)</strong> hay <strong>Ngang hàng (Peer-to-Peer / P2P)</strong>, mà còn tách biệt điều khiển qua phần mềm (<strong>SDN</strong>) và cung cấp hạ tầng theo dịch vụ đám mây (<strong>IaaS, PaaS, SaaS, NaaS</strong>). Chuyên đề này giúp bạn phân biệt chính xác từng kiến trúc và tầng trách nhiệm dịch vụ.",
    corePrinciples: [
      "Mô hình Tập trung (Centralized / Client–Server): Máy chủ (Server) luôn hoạt động với địa chỉ IP cố định, quản trị tập trung và bảo mật tốt cho tổ chức lớn; Máy khách (Client) chủ động khởi tạo yêu cầu (Thin Client phụ thuộc xử lý vào server, Thick Client tự xử lý nhiều cục bộ).",
      "Mô hình Ngang hàng (Peer-to-Peer / P2P): Các nút vừa đóng vai trò khách vừa đóng vai trò chủ, tự mở rộng năng lực khi số người dùng tăng, không cần máy chủ trung tâm chạy liên tục. Unstructured P2P tìm kiếm bằng flooding tốn băng thông; Structured P2P dùng bảng băm phân tán (DHT) định tuyến nhanh hơn.",
      "Kiến trúc SDN (Software-Defined Networking): Tách biệt Mặt phẳng điều khiển (Control Plane — logic định tuyến/quản trị tập trung trên SDN Controller có thể lập trình) khỏi Mặt phẳng dữ liệu (Data Plane — các switch/router chỉ thực hiện chuyển tiếp gói tin nhanh theo bảng luật Flow Table do Controller nạp xuống).",
      "4 mô hình dịch vụ đám mây và mạng: IaaS (Infrastructure as a Service — thuê máy ảo, lưu trữ, mạng cơ bản; người dùng tự quản lý OS và ứng dụng), PaaS (Platform as a Service — thuê nền tảng/môi trường phát triển & chạy ứng dụng), SaaS (Software as a Service — sử dụng phần mềm hoàn chỉnh qua trình duyệt như email/văn phòng), và NaaS (Network as a Service — thuê hạ tầng và chức năng mạng ảo như VPN, định tuyến, tường lửa, băng thông theo nhu cầu).",
    ],
    quickFormulas:
      "<table><thead><tr><th>Mô hình dịch vụ</th><th>Nhà cung cấp quản lý</th><th>Người dùng quản lý</th><th>Ví dụ điển hình</th></tr></thead><tbody>" +
      "<tr><td><strong>IaaS</strong></td><td>Phần cứng vật lý, ảo hóa</td><td>Hệ điều hành, runtime, ứng dụng, dữ liệu</td><td>AWS EC2, máy chủ ảo VPS</td></tr>" +
      "<tr><td><strong>PaaS</strong></td><td>Hạ tầng + OS + runtime</td><td>Mã nguồn ứng dụng và dữ liệu</td><td>Google App Engine, Vercel</td></tr>" +
      "<tr><td><strong>SaaS</strong></td><td>Toàn bộ từ hạ tầng tới ứng dụng</td><td>Chỉ cấu hình &amp; dữ liệu người dùng</td><td>Google Workspace, Gmail</td></tr>" +
      "<tr><td><strong>NaaS</strong></td><td>Hạ tầng truyền dẫn &amp; mạng ảo hóa</td><td>Chính sách kết nối / lưu lượng thuê</td><td>VPN theo yêu cầu, SD-WAN</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm SDN gộp chung cả điều khiển và chuyển tiếp trên từng router — cốt lõi của SDN là <strong>tách Control Plane tập trung lên Controller</strong> khỏi Data Plane chuyển tiếp gói.",
      "Nhầm IaaS (thuê máy ảo/lưu trữ) với PaaS (thuê nền tảng triển khai app) hoặc NaaS (thuê kết nối/chức năng mạng ảo hóa như VPN, băng thông theo yêu cầu).",
    ],
    quickChecks: [
      {
        question: "Nguyên lý cốt lõi nhất của kiến trúc mạng điều khiển bằng phần mềm SDN (Software-Defined Networking) là gì?",
        options: [
          "Tách mặt phẳng điều khiển (Control Plane) tập trung lên Controller khỏi mặt phẳng dữ liệu (Data Plane)",
          "Loại bỏ hoàn toàn mọi thiết bị chuyển mạch khỏi mạng",
          "Bắt buộc mọi nút mạng chạy theo mô hình P2P không cấu trúc",
          "Thay thế toàn bộ giao thức IP bằng địa chỉ MAC",
        ],
        answerIndex: 0,
        explanation: "SDN tách Control Plane tập trung (có thể lập trình) lên SDN Controller và để thiết bị mạng thực hiện Data Plane chuyển tiếp gói nhanh.",
      },
      {
        question: "Một doanh nghiệp thuê dịch vụ kết nối VPN site-to-site và băng thông mạng ảo hóa linh hoạt theo nhu cầu thay vì tự mua đường trục riêng. Đó là mô hình nào?",
        options: ["SaaS", "PaaS", "NaaS (Network as a Service)", "IaaS"],
        answerIndex: 2,
        explanation: "NaaS cung cấp trực tiếp hạ tầng và dịch vụ mạng (kết nối ảo, VPN, SD-WAN, băng thông theo yêu cầu) dưới dạng dịch vụ.",
      },
    ],
  },
];
