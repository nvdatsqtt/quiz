/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 1 (8 chuyên đề).
 * Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng (chuẩn đề cương ôn thi).
 */

export const CH1_TOPICS = [
  {
    "topic": "Giao thức và chuẩn hóa",
    "order": 1,
    "inheritsFrom": "Khái niệm nền tảng mở đầu toàn môn Mạng máy tính.",
    "contextIntro": "Khi hàng tỉ thiết bị từ nhiều hãng sản xuất khác nhau cùng kết nối vào Internet, chúng không thể hiểu nhau nếu mỗi bên tự đặt một cách nói chuyện riêng. <strong>Giao thức và chuẩn hóa</strong> chính là bộ luật chung (do các tổ chức quốc tế ban hành) giúp mọi máy tính trao đổi dữ liệu thống nhất. Học xong bài này, bạn sẽ nắm 3 yếu tố bắt buộc của giao thức và phân biệt đúng vai trò của IETF, IEEE, ISO, ICANN/IANA.",
    "corePrinciples": [
      "Giao thức mạng (Protocol) là tập hợp quy tắc chi phối truyền thông dữ liệu giữa các thực thể mạng. Theo chuẩn quốc tế (Forouzan), giao thức gồm 3 yếu tố bắt buộc: Cú pháp (Syntax — khuôn dạng/thứ tự bit), Ngữ nghĩa (Semantics — ý nghĩa từng trường) và Thời điểm/Định thời (Timing — khi nào gửi, tốc độ bao nhiêu). Riêng theo <strong>Giáo trình MMT.pdf (Mục 2.1, tr. 53)</strong>, giao thức được đặc trưng bởi 3 thành phần: <strong>Mục đích (Objective)</strong>, <strong>Cú pháp (Syntax)</strong> và <strong>Hoạt động (Behavior — hướng kết nối hoặc không kết nối)</strong>.",
      "Ngăn xếp giao thức (Protocol Stack) là danh sách các giao thức theo từng tầng mà một hệ thống sử dụng cùng nhau.",
      "Các tổ chức chuẩn hóa trọng tâm: IETF xây dựng chuẩn Internet và phát hành loạt tài liệu RFC; IEEE chuẩn hóa LAN/WLAN (họ 802.3 Ethernet, 802.11 Wi-Fi); ISO phát triển mô hình tham chiếu OSI; ITU-T chuẩn hóa viễn thông.",
      "Internet toàn cầu là 'mạng của các mạng' phân cấp gồm các nhà cung cấp dịch vụ (ISP Tier-1, Tier-2, Tier-3) kết nối ngang hàng (peering) và chuyển tiếp (transit), không có một tổ chức duy nhất sở hữu toàn bộ.",
      "<strong>Internet</strong> là hạ tầng “mạng của các mạng” kết nối các hệ thống đầu cuối và mạng thành phần; <strong>World Wide Web (WWW)</strong> chỉ là một dịch vụ ứng dụng chạy trên Internet, chủ yếu qua trình duyệt, máy chủ Web và giao thức <code>HTTP/HTTPS</code>. Ngoài Web, Internet còn hỗ trợ các ứng dụng khác như thư điện tử, DNS và truyền tệp.",
      "Giao thức không chỉ quy định khuôn dạng thông điệp mà còn quy định <strong>hành động phải thực hiện khi gửi, nhận hoặc xảy ra một sự kiện liên quan</strong>, chẳng hạn cách phản hồi, truyền lại hay chuyển trạng thái. Trong kiến trúc phân tầng, giao thức ở tầng trên <strong>sử dụng dịch vụ do tầng dưới cung cấp</strong> thông qua giao diện dịch vụ, thay vì phải biết chi tiết cách tầng dưới triển khai dịch vụ đó.",
      "<strong>Cơ cấu tổ chức Internet mở rộng (MMT.pdf tr. 33, 79–81):</strong> <strong>IAB</strong> (Ủy ban Kiến trúc Internet) giám sát hai nhánh gồm <strong>IETF</strong> (kỹ thuật ngắn/trung hạn, ban hành RFC dưới sự điều hành của IESG) và <strong>IRTF</strong> (nghiên cứu dài hạn dưới IRSG); tổ chức <strong>W3C</strong> (do Tim Berners-Lee sáng lập) chuẩn hóa các công nghệ Web như HTML."
    ],
    "quickFormulas": "<table><thead><tr><th>Tổ chức</th><th>Sản phẩm chuẩn hóa nổi bật</th></tr></thead><tbody><tr><td><strong>IETF</strong></td><td>Chuẩn Internet, bộ giao thức TCP/IP, hệ thống tài liệu <code>RFC</code></td></tr><tr><td><strong>IEEE</strong></td><td><code>802.3</code> (Ethernet), <code>802.11</code> (Wi-Fi), <code>802.1Q</code> (VLAN)</td></tr><tr><td><strong>ISO</strong></td><td>Mô hình tham chiếu 7 tầng <code>OSI</code></td></tr><tr><td><strong>ICANN / IANA</strong></td><td>Điều phối không gian tên miền gốc DNS, phân bổ dải IP và số cổng chuẩn</td></tr><tr><td><strong>IAB / IRTF / W3C</strong></td><td>Giám sát IETF–IRTF / Nghiên cứu dài hạn / Chuẩn hóa Web (HTML)</td></tr></tbody></table><table><thead><tr><th>Khái niệm</th><th>Bản chất</th></tr></thead><tbody><tr><td><strong>Internet</strong></td><td>Hạ tầng mạng của các mạng</td></tr><tr><td><strong>World Wide Web</strong></td><td>Dịch vụ ứng dụng chạy trên Internet</td></tr><tr><td><strong>Quan hệ giữa các tầng</strong></td><td>Tầng $N$ sử dụng dịch vụ của tầng $N-1$</td></tr><tr><td><strong>Quy trình chuẩn hóa RFC</strong></td><td>Proposed Standard $\\rightarrow$ Draft Standard ($\\ge 2$ triển khai độc lập, tối thiểu 4 tháng) $\\rightarrow$ Internet Standard</td></tr></tbody></table>",
    "examTraps": [
      "Nhầm lẫn IETF (viết RFC, giao thức Internet) với IEEE (chuẩn phần cứng LAN/WLAN) hoặc ISO (mô hình OSI).",
      "Quên yếu tố thứ ba của giao thức là Định thời (Timing) — giao thức không chỉ quy định cấu trúc gói tin mà còn quy định tốc độ và trình tự trao đổi.",
      "Đồng nhất Internet với World Wide Web hoặc cho rằng HTTP là hạ tầng tạo nên toàn bộ Internet; thực tế Web và HTTP thuộc phạm vi dịch vụ ứng dụng chạy trên Internet.",
      "Cho rằng giao thức chỉ quy định cấu trúc gói tin, bỏ qua các hành động và phản ứng mà thực thể phải thực hiện khi gửi hoặc nhận thông điệp.",
      "Nhầm quan hệ dịch vụ giữa các tầng: tầng trên sử dụng dịch vụ của tầng dưới, còn các thực thể giao thức cùng tầng trao đổi logic với nhau theo quy tắc của giao thức đó.",
      "Đọc kỹ ngữ cảnh câu hỏi 3 thành phần giao thức: nếu phương án ghi <em>Mục đích, Cú pháp, Hoạt động</em> là bám sát nguyên văn Giáo trình MMT.pdf tr. 53; nếu ghi <em>Cú pháp, Ngữ nghĩa, Định thời</em> là theo chuẩn Forouzan gốc."
    ],
    "quickChecks": [
      {
        "question": "Theo Mục 1 ở trên, ba yếu tố cốt lõi cấu thành một giao thức mạng là gì?",
        "options": [
          "Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Định thời (Timing)",
          "Tốc độ, Băng thông và Độ trễ lan truyền",
          "Địa chỉ MAC, Địa chỉ IP và Số cổng Port",
          "Máy khách, Máy chủ và Bộ định tuyến"
        ],
        "answerIndex": 0,
        "explanation": "Mục 1 nêu rõ 3 yếu tố bắt buộc của giao thức: Cú pháp (khuôn dạng), Ngữ nghĩa (ý nghĩa từng trường) và Định thời (khi nào gửi, tốc độ bao nhiêu)."
      },
      {
        "question": "Tổ chức nào ban hành loạt tài liệu chuẩn Internet <code>RFC</code> và tổ chức nào chuẩn hóa <code>802.3 / 802.11</code>?",
        "options": [
          "ISO ban hành RFC; ITU-T chuẩn hóa 802.3/802.11",
          "IETF ban hành RFC; IEEE chuẩn hóa 802.3/802.11",
          "IEEE ban hành RFC; IETF chuẩn hóa 802.3/802.11",
          "ICANN ban hành RFC; ISO chuẩn hóa 802.3/802.11"
        ],
        "answerIndex": 1,
        "explanation": "Theo bảng Mục 2: IETF phát hành RFC (chuẩn Internet TCP/IP), còn IEEE chuẩn hóa LAN/WLAN (802.3 Ethernet, 802.11 Wi-Fi)."
      }
    ]
  },
  {
    "topic": "Phân loại mạng và topology",
    "diagramKey": "topology_comparison",
    "order": 2,
    "inheritsFrom": "Khái niệm mạng máy tính cơ bản.",
    "contextIntro": "Không phải mọi hệ thống mạng đều được thiết kế giống nhau: kết nối tai nghe cách 2 mét khác hoàn toàn với mạng trục liên tỉnh hay mạng văn phòng 50 máy. Chuyên đề này giúp bạn phân loại mạng theo <strong>phạm vi địa lý</strong> và lựa chọn <strong>hình thái kết nối (topology)</strong> cân bằng giữa chi phí dây dẫn và độ dự phòng. Nắm chắc bài học sẽ giúp bạn tính nhanh số liên kết Full Mesh và nhận diện điểm lỗi đơn của từng sơ đồ.",
    "corePrinciples": [
      "Phân loại theo phạm vi địa lý: PAN (Personal Area Network — mạng cá nhân vài mét như Bluetooth/đồng hồ thông minh), LAN (cục bộ tòa nhà/cơ quan), MAN (đô thị thành phố), WAN (diện rộng liên tỉnh/quốc gia).",
      "Hệ thống phân tán (Distributed System) là tập hợp nhiều máy tính độc lập phối hợp qua mạng nhưng hiển thị trước người dùng như một hệ thống thống nhất, giúp chia sẻ tài nguyên và tăng độ chịu lỗi. Mạng doanh nghiệp (Enterprise Network) kết nối nội bộ các phòng ban/chi nhánh (Intranet/Extranet) và thường dùng VPN (Virtual Private Network) để tạo đường hầm riêng an toàn qua hạ tầng Internet công cộng.",
      "Các topology vật lý cơ bản (cùng với <strong>Tree</strong> ở mục 5 tạo thành 6 topology trọng tâm): Bus (1 cáp trục chung, rẻ nhưng đứt cáp trục là sập toàn mạng), Ring (vòng khép kín, truyền tuần tự qua từng nút), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị và cô lập lỗi từng nhánh nhưng thiết bị trung tâm là điểm lỗi đơn), Mesh (nối đa đường — độ dự phòng cao nhất, chi phí cáp rất lớn), và Hybrid (cấu trúc lai ghép hai hay nhiều topo cơ bản, rất linh hoạt cho doanh nghiệp nhiều phòng ban nhưng chi phí và quản trị phức tạp).",
      "Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau.",
      "<strong>Topology Tree (cây):</strong> Cấu trúc phân cấp <strong>gốc–nhánh</strong>, trong đó nút gốc (thường là switch/hub cấp cao hoặc backbone) nối tới các nút cấp dưới, rồi các nút này tiếp tục phân nhánh tới máy đầu cuối; có thể xem là dạng mở rộng phân cấp của Star. Ưu điểm là <strong>dễ mở rộng theo từng nhánh/phòng ban</strong> và <strong>khoanh vùng lỗi tốt</strong>: hỏng một nhánh chỉ ảnh hưởng cây con dưới nhánh đó. Nhược điểm là <strong>nút gốc và các nút cấp cao là điểm lỗi đơn</strong> đối với toàn bộ cây con phụ thuộc, đồng thời lưu lượng giữa các nhánh phải đi qua nút cấp cao nên dễ tạo tắc nghẽn tại đó.",
      "<strong>Phân loại liên kết &amp; WAN (MMT.pdf tr. 14–15):</strong> <strong>Kết nối điểm–điểm (Point-to-Point)</strong> dành riêng toàn bộ dung lượng đường truyền cho 2 thiết bị; <strong>Kết nối đa điểm (Multipoint)</strong> chia sẻ chung một liên kết cho từ 3 thiết bị trở lên (như topo Bus). <strong>WAN điểm–điểm</strong> nối trực tiếp 2 mạng qua 1 kênh riêng, còn <strong>WAN chuyển mạch</strong> nối nhiều hơn 2 mạng qua các bộ chuyển mạch làm mạng xương sống. Trong mạng doanh nghiệp, <strong>Intranet</strong> chỉ dành cho nội bộ tổ chức còn <strong>Extranet</strong> mở rộng truy cập có kiểm soát cho đối tác bên ngoài.",
      "<strong>Phản ứng khi gặp sự cố của 4 topo cơ bản (MMT.pdf Mục 1.3 &amp; tr. 46):</strong> <strong>Mesh</strong> hỏng 1 liên kết không gián đoạn mạng nhờ đường dự phòng; <strong>Star</strong> hỏng 1 dây/1 trạm chỉ mất đúng trạm đó nhưng hỏng Hub/Switch trung tâm làm sập toàn mạng; <strong>Bus</strong> đứt cáp trục làm sập toàn mạng nhưng hỏng 1 máy trạm không ảnh hưởng máy khác (tín hiệu suy hao thành nhiệt theo chiều dài cáp nên thường gắn <strong>Repeater</strong>); <strong>Ring</strong> dùng Repeater tái tạo tín hiệu tại mỗi nút — vòng đơn không có bypass nên đứt 1 cáp hoặc hỏng 1 trạm làm gián đoạn toàn vòng."
    ],
    "quickFormulas": "<p><strong>Số liên kết song công trong Full Mesh có $N$ nút:</strong> $E = \\frac{N(N - 1)}{2}$ (mỗi nút cần $N - 1$ cổng I/O).</p><table><thead><tr><th>Topology</th><th>Ưu điểm nổi bật</th><th>Nhược điểm / Điểm yếu</th><th>Chi phí &amp; Độ tin cậy</th></tr></thead><tbody><tr><td><strong>Bus</strong></td><td>Ít cáp, dễ lắp đặt mạng nhỏ</td><td>Đứt cáp trục sập toàn mạng, khó dò lỗi</td><td>Thấp / Thấp</td></tr><tr><td><strong>Ring</strong></td><td>Không va chạm kiểu Bus, truyền đều</td><td>Hỏng 1 nút/cáp có thể gián đoạn cả vòng</td><td>Thấp–TB / Trung bình</td></tr><tr><td><strong>Star</strong></td><td>Dễ thêm/bớt máy, hỏng 1 dây không ảnh hưởng nút khác</td><td>Hỏng thiết bị trung tâm sập toàn mạng</td><td>Trung bình / Khá cao</td></tr><tr><td><strong>Mesh</strong></td><td>Nhiều đường dự phòng, bảo mật &amp; chịu lỗi tốt nhất</td><td>Rất tốn cáp và cổng giao tiếp</td><td>Rất cao / Cao nhất</td></tr><tr><td><strong>Hybrid</strong></td><td>Linh hoạt kết hợp ưu điểm nhiều topo theo từng phòng ban</td><td>Thiết kế, bảo trì và chi phí phức tạp</td><td>Cao / Cao</td></tr><tr><td><strong>Tree</strong></td><td>Phân cấp rõ ràng, dễ mở rộng và khoanh vùng lỗi theo nhánh</td><td>Hỏng nút gốc/nút cấp cao làm mất kết nối cây con phía dưới</td><td>Trung bình–Cao / Khá cao</td></tr></tbody></table><table><thead><tr><th>Topo ($n$ thiết bị)</th><th>Số đường cáp / liên kết chính</th><th>Hỏng 1 cáp nhánh / 1 trạm</th><th>Hỏng đường trục / trung tâm</th></tr></thead><tbody><tr><td><strong>Full Mesh</strong></td><td>$\\frac{n(n-1)}{2}$ (mỗi nút $n-1$ cổng)</td><td>Mạng vẫn hoạt động</td><td>Không có điểm lỗi đơn</td></tr><tr><td><strong>Star</strong></td><td>$n$ dây nối vào trung tâm</td><td>Chỉ mất trạm đó</td><td>Sập toàn mạng</td></tr><tr><td><strong>Bus</strong></td><td>$1$ cáp trục + $n$ cáp nhánh (drop line)</td><td>Hỏng 1 trạm không sập mạng</td><td>Đứt cáp trục $\\rightarrow$ sập toàn mạng</td></tr><tr><td><strong>Ring</strong></td><td>$n$ đoạn cáp (qua $n$ Repeater)</td><td>Vòng đơn bị gián đoạn toàn vòng</td><td>Đứt vòng $\\rightarrow$ sập toàn mạng</td></tr></tbody></table>",
    "examTraps": [
      "Quên chia 2 trong công thức Full Mesh (nhầm $N(N-1)$ với $N(N-1)/2$ khi đề nêu liên kết song công).",
      "Nhầm lẫn điểm yếu của Bus (đứt cáp trục chung), Star (hỏng thiết bị trung tâm switch/hub) và Hybrid (khó thiết kế/quản trị do ghép nhiều topo khác nhau).",
      "Nhầm Tree với Hybrid: Tree là cấu trúc phân cấp gốc–nhánh, còn Hybrid là ghép hai hay nhiều topology cơ bản khác nhau.",
      "Cho rằng hỏng bất kỳ nút nào trong Tree cũng sập toàn mạng: hỏng nút nhánh chỉ cô lập cây con dưới nó, chỉ hỏng nút gốc mới ảnh hưởng toàn bộ mạng."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo công thức Mục 2: Một mạng Full Mesh gồm $N = 5$ nút nối song công cần bao nhiêu liên kết?",
        "options": [
          "$5$ liên kết",
          "$10$ liên kết",
          "$20$ liên kết",
          "$25$ liên kết"
        ],
        "answerIndex": 1,
        "explanation": "Áp dụng công thức $E = N(N-1)/2 = 5 \\times 4 / 2 = 10$ liên kết (nhớ chia 2 cho liên kết song công)."
      },
      {
        "question": "Trong topology Star, sự cố nào khiến toàn bộ các máy trạm mất kết nối với nhau?",
        "options": [
          "Một dây cáp nối từ một PC bị đứt",
          "Thiết bị trung tâm (Switch/Hub) bị hỏng hoàn toàn",
          "Một máy trạm tắt nguồn",
          "Thay đổi địa chỉ IP của một máy"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 nêu rõ: trong Star mọi máy đều đi qua Switch/Hub trung tâm nên thiết bị trung tâm là điểm lỗi đơn."
      },
      {
        "question": "Một mạng LAN gồm 6 máy tính nối theo topo Bus (cáp trục chung). Điều gì xảy ra nếu <strong>card mạng của máy số 3 bị hỏng</strong> (cáp trục chính vẫn nguyên vẹn)?",
        "options": [
          "Toàn bộ 5 máy còn lại đều mất kết nối lập tức",
          "Chỉ máy số 3 mất kết nối, 5 máy còn lại vẫn giao tiếp bình thường",
          "Tốc độ truyền của 5 máy còn lại tăng gấp đôi",
          "Toàn mạng tự chuyển sang topo Ring"
        ],
        "answerIndex": 1,
        "explanation": "Trong topo Bus, chỉ khi cáp trục chính bị đứt hoặc mất đầu cuối (terminator) mới làm sập toàn mạng; hỏng riêng một trạm không làm gián đoạn đường trục chung."
      }
    ]
  },
  {
    "topic": "Thành phần và thiết bị mạng",
    "diagramKey": "device_domains",
    "order": 3,
    "inheritsFrom": "Phân loại mạng và mô hình phân tầng cơ bản.",
    "contextIntro": "Khi mở rộng một mạng LAN vượt quá vài máy tính, chúng ta cần biết nên cắm thêm Hub, Switch hay Router để mạng không bị nghẽn và tách biệt đúng các miền lưu lượng. Bài học đặt mỗi thiết bị vào đúng <strong>tầng OSI tương ứng</strong> để thấy rõ đơn vị dữ liệu mà nó đọc và xử lý. Nhờ đó, bạn sẽ tránh nhầm lẫn giữa khả năng tách miền xung đột và tách miền quảng bá trong các câu hỏi tình huống.",
    "corePrinciples": [
      "Card mạng NIC (Network Interface Card) là phần cứng giúp máy tính kết nối vật lý vào mạng, hoạt động chủ yếu ở tầng Vật lý và Liên kết dữ liệu (mang địa chỉ MAC 48-bit).",
      "Phân biệt DTE (Data Terminal Equipment — thiết bị đầu cuối sinh/nhận dữ liệu như PC, Router) và DCE (Data Circuit-terminating Equipment — thiết bị giao tiếp/điều chế đường truyền như Modem, CSU/DSU).",
      "Phân tầng thiết bị mạng: Repeater/Hub (Tầng 1 Vật lý — khuếch đại và phát lại tín hiệu ra mọi cổng, không đọc MAC), Bridge/Switch tầng 2 (Tầng 2 Liên kết — đọc địa chỉ MAC, chuyển khung đúng cổng), Router (Tầng 3 Mạng — đọc địa chỉ IP, định tuyến giữa các mạng khác nhau).",
      "Hệ điều hành mạng (NOS) quản lý tài nguyên chia sẻ, phân quyền người dùng, dịch vụ mạng — không làm nhiệm vụ chế tạo phần cứng hay thay thế trình biên dịch ứng dụng.",
      "<strong>Gateway (MMT.pdf Mục 1.4.6, tr. 25):</strong> Thiết bị kết nối các mạng sử dụng <strong>giao thức khác nhau</strong> (có khả năng biên dịch giao thức lên đến tầng Ứng dụng), đóng vai trò cửa ngõ xử lý đầu vào/đầu ra giữa mạng nội bộ và Internet.",
      "<strong>Access Point (AP):</strong> Thiết bị hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), đóng vai trò cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3)."
    ],
    "quickFormulas": "<table><thead><tr><th>Thiết bị</th><th>Tầng OSI chính</th><th>Đơn vị xử lý</th><th>Phạm vi tác dụng</th></tr></thead><tbody><tr><td>Repeater / Hub</td><td>Tầng 1 (Vật lý)</td><td>Bit / Tín hiệu</td><td>1 miền xung đột chung, phát tràn mọi cổng</td></tr><tr><td>Bridge / Switch L2</td><td>Tầng 2 (Liên kết)</td><td>Frame (MAC)</td><td>Tách miền xung đột theo cổng, cùng miền broadcast</td></tr><tr><td>Access Point (AP)</td><td>Tầng 2 (Liên kết)</td><td>Frame (MAC)</td><td>Cầu nối Wi-Fi (802.11) $\\leftrightarrow$ LAN có dây (802.3)</td></tr><tr><td>Router</td><td>Tầng 3 (Mạng)</td><td>Packet (IP)</td><td>Tách cả miền xung đột lẫn miền broadcast</td></tr><tr><td>Gateway</td><td>Lên tới Tầng 7</td><td>Message / Đa tầng</td><td>Kết nối các mạng <strong>khác giao thức</strong></td></tr></tbody></table>",
    "examTraps": [
      "Nhầm Hub với Switch: Hub tầng 1 phát tín hiệu ra tất cả cổng còn lại gây xung đột; Switch tầng 2 học bảng MAC để chuyển riêng tới cổng đích.",
      "Nhầm Router cần xử lý tới tầng Ứng dụng: Router IP thông thường chỉ xử lý tới Tầng 3 (Mạng), không chạy Tầng 4 (Giao vận) hay Tầng 7 (Ứng dụng) cho lưu lượng quá cảnh."
    ],
    "quickChecks": [
      {
        "question": "Dựa vào bảng Mục 2, thiết bị nào tách được CẢ miền xung đột lẫn miền quảng bá (Broadcast Domain)?",
        "options": [
          "Repeater",
          "Hub",
          "Switch tầng 2 (không VLAN)",
          "Router"
        ],
        "answerIndex": 3,
        "explanation": "Router hoạt động ở Tầng 3 (Mạng), xử lý gói IP nên chặn broadcast tầng 2 và tách cả hai miền."
      },
      {
        "question": "Thiết bị đầu cuối sinh/nhận dữ liệu (PC, Router) gọi là gì để phân biệt với Modem (DCE)?",
        "options": [
          "DTE",
          "NIC",
          "NOS",
          "PDU"
        ],
        "answerIndex": 0,
        "explanation": "Mục 1 nêu rõ: DTE là thiết bị đầu cuối sinh/nhận dữ liệu, còn DCE là thiết bị giao tiếp/điều chế đường truyền."
      },
      {
        "question": "Một doanh nghiệp cần kết nối mạng nội bộ dùng bộ giao thức riêng với mạng Internet sử dụng bộ giao thức TCP/IP, đòi hỏi thiết bị phải có khả năng biên dịch giao thức lên đến tầng Ứng dụng. Thiết bị nào phù hợp nhất theo Giáo trình MMT.pdf?",
        "options": [
          "Repeater",
          "Switch tầng 2",
          "Bridge",
          "Gateway"
        ],
        "answerIndex": 3,
        "explanation": "Theo MMT.pdf Mục 1.4.6 (tr. 25), Gateway là thiết bị dùng để kết nối các mạng sử dụng giao thức khác nhau và có thể xử lý biên dịch giao thức lên tới tầng Ứng dụng."
      }
    ]
  },
  {
    "topic": "Kỹ thuật chuyển mạch",
    "diagramKey": "switching_comparison",
    "order": 4,
    "inheritsFrom": "Thành phần thiết bị mạng và đường truyền chia sẻ.",
    "contextIntro": "Hàng triệu người dùng Internet không thể mỗi người sở hữu một sợi cáp riêng tới máy chủ dịch vụ. <strong>Kỹ thuật chuyển mạch</strong> quyết định dữ liệu chiếm trọn kênh (Circuit) hay chia thành gói nhỏ đi xen kẽ (Packet), đồng thời <strong>QoS (Quản lý chất lượng dịch vụ)</strong> bảo đảm ứng dụng thời gian thực chạy mượt. Học xong bài này, bạn sẽ giải thích được vì sao Internet chọn chuyển mạch gói và nắm chắc 4 thông số QoS.",
    "corePrinciples": [
      "Chuyển mạch kênh (Circuit Switching): Thiết lập kênh vật lý dành riêng trước khi truyền (3 pha: Thiết lập → Truyền → Giải phóng). Đảm bảo băng thông và độ trễ ổn định nhưng lãng phí nghiêm trọng với lưu lượng máy tính có tính đột biến (bursty).",
      "Chuyển mạch gói (Packet Switching): Chia dữ liệu thành các gói nhỏ, chia sẻ băng thông linh hoạt theo nhu cầu (ghép kênh thống kê). Internet chọn chuyển mạch gói (kiểu Datagram không kết nối) thay vì chuyển mạch kênh vì tận dụng đường truyền cao hơn nhiều cho lưu lượng bursty, phục vụ được nhiều người dùng đồng thời và tự động định tuyến vòng qua liên kết hỏng.",
      "Phân biệt 2 kiểu chuyển mạch gói: Datagram (mỗi gói định tuyến độc lập như mạng IP, có thể đến sai thứ tự/gây jitter) và Mạch ảo Virtual Circuit (thiết lập đường logic gắn nhãn VCI trước, mọi gói đi theo đúng một tuyến cố định). Cơ chế nỗ lực tối đa (best-effort) của IP nghĩa là mạng cố gắng chuyển gói nhưng không cam kết băng thông, thứ tự hay chống mất gói.",
      "Quản lý chất lượng dịch vụ (QoS — Quality of Service): Tập cơ chế đo lường và đảm bảo hiệu năng cho từng loại lưu lượng (đặc biệt VoIP, hội nghị truyền hình). 4 tham số QoS cốt lõi gồm: Băng thông (Bandwidth/Throughput), Độ trễ (Delay), Biến thiên độ trễ (Jitter) và Tỉ lệ mất gói (Packet Loss). Các kỹ thuật đảm bảo QoS gồm lập lịch hàng đợi ưu tiên (Priority Queuing), định hình lưu lượng (Traffic Shaping) và phân lớp ưu tiên (DiffServ).",
      "<strong>Ghép kênh thống kê và xác suất nghẽn:</strong> Nếu mỗi người dùng hoạt động độc lập với xác suất $p$, số người cùng hoạt động $X$ tuân theo phân phối nhị thức. Khi đường truyền chỉ phục vụ tối đa 10 người hoạt động đồng thời, xác suất nghẽn là $P(X>10)=\\sum_{n=11}^{N}\\binom{N}{n}p^n(1-p)^{N-n}$. Với $p=0{,}1$ và $N=35$, $P(X>10)=\\sum_{n=11}^{35}\\binom{35}{n}(0{,}1)^n(0{,}9)^{35-n}\\approx0{,}0004<0{,}001$; vì vậy chuyển mạch gói có thể hỗ trợ 35 người dùng với xác suất nghẽn rất nhỏ, trong khi chuyển mạch kênh chỉ dành riêng tài nguyên cho tối đa 10 người.",
      "<strong>Mạng riêng ảo (VPN — Virtual Private Network):</strong> VPN tạo một <strong>đường hầm logic được mã hóa</strong> qua Internet công cộng, cho phép người dùng hoặc chi nhánh truy cập an toàn vào mạng nội bộ doanh nghiệp như đang kết nối trực tiếp tại chỗ. VPN thường kết hợp đóng gói, mã hóa và xác thực để bảo vệ tính bí mật, toàn vẹn và danh tính của các bên tham gia.",
      "<strong>Chuyển mạch thông báo (Message Switching):</strong> Toàn bộ thông báo được gửi tới nút trung gian, được <strong>lưu trữ đầy đủ tại đó</strong> rồi mới chuyển tiếp sang chặng kế tiếp khi đường truyền sẵn sàng, theo cơ chế lưu trữ và chuyển tiếp (<em>store-and-forward</em>). Khác với chuyển mạch gói, thông báo không bị chia thành các gói nhỏ trước khi truyền, nên độ trễ tại mỗi nút thường lớn hơn.",
      "<strong>Trễ truyền và pipelining:</strong> Với gói có độ dài $L$ bit và liên kết có tốc độ $R$ bit/s, trễ truyền một gói qua một liên kết là $d_{trans}=L/R$. Nếu $N$ gói cùng độ dài đi qua $M$ liên kết có cùng tốc độ $R$, bỏ qua trễ lan truyền, xử lý và hàng đợi, gói đầu tiên cần $ML/R$ để tới đích và mỗi gói tiếp theo đến sau thêm $L/R$ nhờ pipelining; tổng thời gian là $T=(N+M-1)L/R$."
    ],
    "quickFormulas": "<table><thead><tr><th>Tiêu chí</th><th>Chuyển mạch kênh</th><th>Gói Datagram (IP)</th><th>Gói Mạch ảo (VC)</th></tr></thead><tbody><tr><td>Pha thiết lập tuyến</td><td>Bắt buộc trước khi gửi</td><td>Không cần</td><td>Bắt buộc (gán nhãn VCI)</td></tr><tr><td>Dành riêng băng thông</td><td>Có (cố định)</td><td>Không (chia sẻ động)</td><td>Tùy chọn (thường chia sẻ)</td></tr><tr><td>Thứ tự gói đến đích</td><td>Luôn đúng thứ tự</td><td>Có thể sai thứ tự</td><td>Giữ đúng thứ tự</td></tr></tbody></table><p><strong>4 chỉ số QoS cốt lõi:</strong> <code>Bandwidth</code> · <code>Delay</code> (trễ) · <code>Jitter</code> (biến thiên trễ) · <code>Packet Loss</code> (tỉ lệ mất gói).</p><p><strong>Công thức bổ sung:</strong> $P(X>10)=\\sum_{n=11}^{N}\\binom{N}{n}p^n(1-p)^{N-n}$ · $d_{trans}=L/R$ · $T_{pipelining}=(N+M-1)L/R$.</p>",
    "examTraps": [
      "Nhầm mạng IP dùng chuyển mạch mạch ảo (IP dùng Datagram không kết nối).",
      "Nhầm Jitter là độ trễ trung bình — Jitter là <strong>độ biến thiên (dao động) của độ trễ</strong> giữa các gói liên tiếp, ảnh hưởng nặng nhất tới âm thanh/video thời gian thực.",
      "VPN không phải là đường truyền vật lý riêng; đây là đường hầm logic, thường được mã hóa, chạy trên hạ tầng mạng công cộng.",
      "Chuyển mạch thông báo lưu và chuyển tiếp <strong>toàn bộ thông báo</strong> tại nút trung gian, còn chuyển mạch gói chia dữ liệu thành các gói nhỏ để pipelining.",
      "Thời gian truyền $N$ gói qua $M$ liên kết là $(N+M-1)L/R$, không phải $NML/R$, vì các gói được truyền chồng lấp theo cơ chế pipelining."
    ],
    "quickChecks": [
      {
        "question": "Lý do cốt lõi nào khiến mạng Internet chọn chuyển mạch gói thay vì chuyển mạch kênh?",
        "options": [
          "Chuyển mạch gói luôn đảm bảo độ trễ cố định bằng 0 cho mọi gói tin",
          "Chuyển mạch gói chia sẻ băng thông linh hoạt cho lưu lượng đột biến (bursty) và chịu lỗi tốt hơn",
          "Chuyển mạch kênh không truyền được tín hiệu số",
          "Chuyển mạch gói không cần địa chỉ đích trong tiêu đề"
        ],
        "answerIndex": 1,
        "explanation": "Nhờ ghép kênh thống kê, chuyển mạch gói tận dụng đường truyền tốt hơn nhiều với lưu lượng bursty của máy tính và dễ định tuyến tránh liên kết đứt."
      },
      {
        "question": "Trong QoS (Quản lý chất lượng dịch vụ), thông số đo sự dao động/không đều về thời gian đến giữa các gói tin liên tiếp gọi là gì?",
        "options": [
          "Bandwidth",
          "Jitter",
          "Throughput",
          "MTU"
        ],
        "answerIndex": 1,
        "explanation": "Bốn chỉ số QoS gồm Bandwidth, Delay, Jitter (biến thiên độ trễ) và Packet Loss; VoIP và họp trực tuyến rất nhạy cảm với Jitter."
      }
    ]
  },
  {
    "topic": "Kiến trúc phân tầng, OSI và TCP/IP",
    "diagramKey": "osi_tcpip_mapping",
    "images": [
      {
        "url": "/images/questions/mmt/tcpip_5_layer_protocols.webp",
        "caption": "Sơ đồ 5 tầng TCP/IP cùng các giao thức đại diện từng tầng",
        "placement": "question"
      }
    ],
    "order": 5,
    "inheritsFrom": "Giao thức mạng và nguyên lý chia để trị (modularization).",
    "contextIntro": "Xây dựng toàn bộ hệ thống truyền tin từ tín hiệu điện đến ứng dụng Web trong một khối duy nhất sẽ cực kỳ rối và khó nâng cấp. <strong>Kiến trúc phân tầng</strong> chia nhỏ bài toán thành các tầng độc lập để có thể thay đổi Wi-Fi sang Ethernet mà không phải viết lại trình duyệt. Bài học này là 'bản đồ xương sống' của cả môn, giúp bạn ánh xạ chuẩn xác giữa mô hình OSI 7 tầng và TCP/IP 4–5 tầng.",
    "corePrinciples": [
      "Kiến trúc phân tầng chia bài toán truyền thông phức tạp thành các tầng độc lập: mỗi tầng cung cấp dịch vụ cho tầng trên qua giao diện (interface) và che giấu chi tiết cài đặt bên trong (tính trừu tượng hóa).",
      "Nguyên tắc giao tiếp đồng cấp (Peer-to-Peer): Tầng $k$ ở máy gửi trao đổi logic trực tiếp với đúng tầng $k$ ở máy nhận bằng giao thức tầng $k$ (tiêu đề do tầng Giao vận máy A gắn sẽ do tầng Giao vận máy B đọc và xử lý).",
      "Thứ tự 7 tầng OSI từ thấp (1) lên cao (7): 1. Vật lý (Physical) → 2. Liên kết dữ liệu (Data Link) → 3. Mạng (Network) → 4. Giao vận (Transport) → 5. Phiên (Session — kiểm soát đối thoại, điểm đồng bộ) → 6. Trình diễn (Presentation — mã hóa, nén, định dạng) → 7. Ứng dụng (Application).",
      "Ánh xạ sang TCP/IP: Mô hình TCP/IP 4 tầng gốc (Truy nhập mạng, Internet/Mạng, Giao vận, Ứng dụng) gộp 3 tầng trên của OSI (5, 6, 7) vào 1 tầng Ứng dụng. Mô hình TCP/IP 5 tầng tách tầng Truy nhập mạng thành Vật lý + Liên kết dữ liệu. Về lịch sử, bộ giao thức TCP/IP ra đời và triển khai thực tế trước mô hình tham chiếu OSI.",
      "<strong>Chức năng cốt lõi theo tầng:</strong> Vật lý truyền bit qua tín hiệu và môi trường vật lý; Liên kết dữ liệu đóng khung <code>frame</code>, dùng địa chỉ MAC để truyền qua một chặng và có thể kiểm soát truy cập môi trường, phát hiện lỗi; <strong>Mạng</strong> đóng gói <code>packet</code>, dùng địa chỉ logic IP để định tuyến và chuyển tiếp qua nhiều mạng tới máy đích; Giao vận truyền dữ liệu tiến trình-tiến trình, với TCP tin cậy, có thứ tự, kiểm soát luồng/tắc nghẽn hoặc UDP nhẹ, không bảo đảm; Phiên quản lý đối thoại và đồng bộ; Trình diễn xử lý cú pháp dữ liệu, mã hóa, nén; Ứng dụng cung cấp dịch vụ trực tiếp cho chương trình người dùng.",
      "<strong>Phân biệt địa chỉ IP và số cổng:</strong> địa chỉ IP ở tầng Mạng xác định máy/giao diện đích để gói tin đi qua các mạng; số cổng ở tầng Giao vận xác định tiến trình hoặc socket đích trong máy đó, giúp phân kênh dữ liệu tới đúng ứng dụng. Vì vậy, IP đưa dữ liệu tới đúng máy, còn cổng đưa dữ liệu tới đúng tiến trình.",
      "<strong>Dịch vụ tầng Ứng dụng của OSI:</strong> thiết bị đầu cuối ảo <code>NVT</code> (Network Virtual Terminal) tạo mô hình terminal chung để che khác biệt giữa các loại thiết bị đầu cuối; <code>FTAM</code> (File Transfer, Access and Management) hỗ trợ truyền, truy cập và quản lý tệp; dịch vụ thư mục lưu trữ và tra cứu tên, địa chỉ cùng các thuộc tính của đối tượng trong mạng.",
      "<strong>Hai nguyên tắc thiết kế phân tầng giao thức (MMT.pdf tr. 81):</strong> (1) Mỗi tầng phải thực hiện <strong>hai nhiệm vụ đối lập</strong> theo hai chiều gửi/nhận (ví dụ đóng gói $\\leftrightarrow$ mở gói, mã hóa $\\leftrightarrow$ giải mã); (2) Hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi và nhận phải <strong>giống hệt nhau</strong>."
    ],
    "quickFormulas": "<table><thead><tr><th>OSI (7 tầng)</th><th>TCP/IP (5 tầng)</th><th>TCP/IP (4 tầng gốc)</th><th>Giao thức điển hình</th></tr></thead><tbody><tr><td>7. Ứng dụng<br/>6. Trình diễn<br/>5. Phiên</td><td>5. Ứng dụng</td><td>4. Ứng dụng</td><td>HTTP, DNS, SMTP, FTP, DHCP, SSH</td></tr><tr><td>4. Giao vận</td><td>4. Giao vận</td><td>3. Giao vận</td><td>TCP, UDP, SCTP</td></tr><tr><td>3. Mạng</td><td>3. Mạng</td><td>2. Internet</td><td>IPv4, IPv6, ICMP, OSPF (ARP ở ranh giới L2/L3)</td></tr><tr><td>2. Liên kết dữ liệu</td><td>2. Liên kết dữ liệu</td><td>1. Truy nhập mạng</td><td>Ethernet, Wi-Fi, PPP, HDLC, ARP</td></tr><tr><td>1. Vật lý</td><td>1. Vật lý</td><td><em>(gộp vào 1. Truy nhập mạng)</em></td><td>Cáp đồng/quang, tín hiệu bit</td></tr></tbody></table><strong>Phạm vi địa chỉ:</strong> MAC = nút kế tiếp trong một chặng; IP = máy/giao diện đích qua nhiều mạng; Port = tiến trình đích trong máy.",
    "examTraps": [
      "Nhầm chức năng Tầng 5 (Phiên: đồng bộ hóa, kiểm soát đối thoại) với Tầng 6 (Trình diễn: mã hóa, nén, chuyển mã ký tự).",
      "Quên rằng 2 tầng Giao vận và Ứng dụng chỉ chạy trên hệ thống đầu cuối (End-hosts), không chạy trên Router lõi thông thường.",
      "Nhầm địa chỉ MAC với địa chỉ IP: MAC phục vụ truyền trong một chặng/liên kết cục bộ, còn IP phục vụ định tuyến qua nhiều mạng tới máy đích.",
      "Nhầm số cổng với địa chỉ máy: cổng không xác định máy đích mà xác định tiến trình đích sau khi gói tin đã tới máy; <code>NVT</code> và <code>FTAM</code> thuộc dịch vụ tầng Ứng dụng OSI, không phải tầng Giao vận."
    ],
    "quickChecks": [
      {
        "question": "Trong mô hình OSI 7 tầng, tầng nào phụ trách mã hóa, nén và chuyển đổi định dạng dữ liệu?",
        "options": [
          "Tầng 4 (Giao vận)",
          "Tầng 5 (Phiên)",
          "Tầng 6 (Trình diễn)",
          "Tầng 7 (Ứng dụng)"
        ],
        "answerIndex": 2,
        "explanation": "Tầng 6 (Presentation — Trình diễn) lo mã hóa, nén, định dạng; Tầng 5 (Session — Phiên) lo kiểm soát đối thoại và điểm đồng bộ."
      },
      {
        "question": "Tiêu đề do Tầng Giao vận máy A thêm vào sẽ được tầng nào tại máy B đọc và xử lý?",
        "options": [
          "Tầng Mạng máy B",
          "Tầng Giao vận máy B (giao tiếp đồng cấp)",
          "Tầng Ứng dụng máy B",
          "Router trung gian gần máy B nhất"
        ],
        "answerIndex": 1,
        "explanation": "Theo nguyên tắc giao tiếp đồng cấp (Peer-to-Peer) ở Mục 1, tầng $k$ máy gửi trao đổi logic trực tiếp với đúng tầng $k$ máy nhận."
      }
    ]
  },
  {
    "topic": "Đóng gói, PDU và địa chỉ",
    "diagramKey": "encapsulation_addressing",
    "order": 6,
    "inheritsFrom": "Kiến trúc phân tầng OSI và TCP/IP.",
    "contextIntro": "Khi bạn gửi một yêu cầu Web, dữ liệu không bay đi 'trần trụi' mà giống như một bức thư được lồng qua nhiều phong bì: ứng dụng, cổng giao vận, địa chỉ IP và khung MAC. Chuyên đề này giúp bạn theo dõi chính xác <strong>đơn vị dữ liệu (PDU)</strong> đổi tên thế nào qua từng tầng và <strong>địa chỉ nào thay đổi, địa chỉ nào giữ nguyên</strong> khi đi qua Router. Đây là chìa khóa để đọc hiểu mọi dấu vết gói tin ở các chương sau.",
    "corePrinciples": [
      "Đóng gói (Encapsulation): Khi đi từ tầng trên xuống tầng dưới tại máy gửi, mỗi tầng thêm tiêu đề (Header) — riêng tầng Liên kết thêm cả phần đuôi (Trailer/FCS). Khi giải đóng gói (Decapsulation) đi từ dưới lên ở máy nhận, mỗi tầng đọc và gỡ bỏ đúng tiêu đề của tầng mình.",
      "Tên gọi PDU chuẩn theo từng tầng: Ứng dụng = Message (Thông điệp) → Giao vận TCP = Segment (Phân đoạn) / UDP = Datagram → Mạng = Packet/Datagram (Gói tin) → Liên kết dữ liệu = Frame (Khung) → Vật lý = Bit.",
      "4 cấp địa chỉ trong bộ giao thức TCP/IP (Giáo trình MTA/Forouzan): (1) Địa chỉ vật lý (MAC 48-bit — thay đổi theo từng chặng qua Router), (2) Địa chỉ logic (IP 32-bit/128-bit — giữ nguyên đầu–cuối trừ khi qua NAT), (3) Địa chỉ cổng (Port 16-bit — xác định tiến trình), (4) Địa chỉ đặc thù ứng dụng (Specific — như URL, địa chỉ Email).",
      "Đầu cuối tiến trình (Socket endpoint) được định danh bởi cặp <code>(Địa chỉ IP, Số cổng Port)</code>. Một Router nối 3 mạng LAN riêng biệt cần tối thiểu 3 giao diện mạng, mỗi giao diện có 1 cặp IP/MAC riêng.",
      "<strong>PDU, SDU và PCI:</strong> Tại tầng $N$, <strong>SDU</strong> (Service Data Unit) là dữ liệu nhận từ tầng trên để tầng $N$ chuyển đi, thường chính là PDU của tầng $N+1$; <strong>PCI</strong> (Protocol Control Information) là thông tin điều khiển của giao thức tầng $N$, chủ yếu nằm trong header và trailer nếu có. <strong>PDU</strong> (Protocol Data Unit) là đơn vị dữ liệu hoàn chỉnh của tầng $N$ sau khi đóng gói: $PDU_N = PCI_N + SDU_N$. Vì vậy, SDU là phần dữ liệu được mang, PCI là phần điều khiển do tầng hiện tại thêm vào, còn PDU là toàn bộ đơn vị được trao cho tầng dưới.",
      "<strong>Phạm vi xử lý tại router IP:</strong> Router IP thông thường chỉ xử lý tới <strong>tầng Mạng</strong>: nó gỡ bỏ khung tầng Liên kết dữ liệu ở cổng vào, đọc địa chỉ IP đích trong tiêu đề IP để tra bảng định tuyến và chọn cổng ra, sau đó đóng gói gói tin vào một khung tầng Liên kết mới. Router không giải đóng gói tới tầng Giao vận hay Ứng dụng để đọc số cổng, segment/datagram hay message, trừ khi có chức năng đặc biệt như NAT, tường lửa hoặc kiểm tra gói sâu."
    ],
    "quickFormulas": "<p><strong>Thứ tự đóng gói HTTP qua Ethernet (từ ngoài vào trong khung truyền):</strong></p><p><code>[Ethernet Header | IP Header | TCP Header | HTTP Message | Ethernet FCS]</code></p><p><strong>Quy tắc biến đổi khi đi qua Router:</strong> Địa chỉ <strong>MAC</strong> đổi ở mỗi chặng (hop-by-hop); địa chỉ <strong>IP nguồn/đích</strong> giữ nguyên đầu–cuối (end-to-end).</p><p><strong>Quan hệ đóng gói theo tầng:</strong> $SDU_N = PDU_{N+1}$ và $PDU_N = PCI_N + SDU_N = PCI_N + PDU_{N+1}$.</p><table><thead><tr><th>Trường phân loại khi giải đóng gói</th><th>Giá trị mã</th><th>Tải bên trong / Giao thức đích</th></tr></thead><tbody><tr><td>IPv4 <code>Protocol</code></td><td><code>1</code></td><td><code>ICMP</code> (Thông điệp điều khiển/báo lỗi mạng)</td></tr><tr><td>IPv4 <code>Protocol</code></td><td><code>6</code></td><td><code>TCP</code> (<code>TCP Segment</code> — tầng Giao vận tin cậy)</td></tr><tr><td>IPv4 <code>Protocol</code></td><td><code>17</code></td><td><code>UDP</code> (<code>UDP Datagram</code> — tầng Giao vận không kết nối)</td></tr><tr><td>IPv4 <code>Protocol</code></td><td><code>50</code> / <code>51</code></td><td><code>ESP</code> / <code>AH</code> (Bảo mật IPsec tầng Mạng)</td></tr><tr><td>Ethernet <code>EtherType</code></td><td><code>0x0800</code> / <code>0x0806</code> / <code>0x86DD</code></td><td><code>IPv4</code> / <code>ARP</code> / <code>IPv6</code></td></tr></tbody></table>",
    "examTraps": [
      "Nhầm chiều đóng gói (từ trên xuống: HTTP → TCP → IP → Ethernet Frame) với chiều giải đóng gói (từ dưới lên).",
      "Nhầm lắp ráp dữ liệu phân mảnh/phân đoạn diễn ra tại mỗi router trung gian — thực tế việc lắp ráp lại diễn ra chủ yếu tại <strong>máy đích</strong>.",
      "Nhầm SDU với PDU: SDU chỉ là phần dữ liệu được tầng hiện tại mang đi, còn PDU gồm cả SDU và PCI của tầng đó.",
      "Cho rằng router phải gỡ tới tầng Giao vận hoặc Ứng dụng để định tuyến; router IP thông thường chỉ cần xử lý khung tầng Liên kết và tiêu đề IP ở tầng Mạng."
    ],
    "quickChecks": [
      {
        "question": "Tên PDU chuẩn tại Tầng Giao vận (TCP), Tầng Mạng và Tầng Liên kết dữ liệu lần lượt là gì?",
        "options": [
          "Frame → Packet → Segment",
          "Segment → Packet → Frame",
          "Message → Frame → Bit",
          "Packet → Segment → Frame"
        ],
        "answerIndex": 1,
        "explanation": "Theo Mục 1: Ứng dụng (Message) → Giao vận TCP (Segment) → Mạng (Packet) → Liên kết dữ liệu (Frame) → Vật lý (Bit)."
      },
      {
        "question": "Khi một gói tin đi qua 3 Router trên Internet (không dùng NAT), địa chỉ nào thay đổi ở mỗi chặng?",
        "options": [
          "Địa chỉ IP nguồn và IP đích thay đổi liên tục",
          "Số cổng đích thay đổi sau mỗi Router",
          "Địa chỉ MAC thay đổi theo từng chặng; địa chỉ IP giữ nguyên đầu–cuối",
          "Cả MAC và IP đều giữ nguyên từ nguồn tới đích"
        ],
        "answerIndex": 2,
        "explanation": "Theo quy tắc Mục 2: MAC dùng cho truyền chặng kề (hop-by-hop) nên đổi qua mỗi Router, còn IP giữ nguyên đầu–cuối (end-to-end)."
      }
    ]
  },
  {
    "topic": "Hiệu năng, độ trễ và thông lượng",
    "diagramKey": "nodal_delay_pipeline",
    "order": 7,
    "inheritsFrom": "Kỹ thuật chuyển mạch gói và kích thước đơn vị dữ liệu.",
    "contextIntro": "Vì sao đường truyền quảng cáo 100 Mbps nhưng xem video vẫn bị giật hoặc chơi game có ping cao? Câu trả lời nằm ở sự phân biệt giữa <strong>tốc độ đẩy bit ra dây ($d_{trans}$)</strong>, <strong>thời gian sóng/ánh sáng lan truyền ($d_{prop}$)</strong> và <strong>nút cổ chai băng thông</strong>. Nắm vững bài học này, bạn sẽ giải nhanh mọi bài toán tính độ trễ 1 gói, pipeline $N$ gói qua $M$ chặng và thông lượng đầu–cuối.",
    "corePrinciples": [
      "Tổng độ trễ tại một nút mạng (Nodal Delay) gồm 4 thành phần: $d_{nodal} = d_{proc} + d_{queue} + d_{trans} + d_{prop}$. Khi lưu lượng đến vượt dung lượng liên kết ra, độ trễ hàng đợi ($d_{queue}$) tăng vọt và tràn bộ đệm gây mất gói (packet loss).",
      "Phân biệt rạch ròi $d_{trans} = L/R$ (phụ thuộc kích thước gói $L$ và tốc độ liên kết $R$) với $d_{prop} = d/s$ (phụ thuộc khoảng cách vật lý $d$ và tốc độ lan truyền tín hiệu $s$, hoàn toàn không phụ thuộc kích thước gói!).",
      "Thông lượng đầu–cuối (End-to-End Throughput) qua nhiều liên kết nối tiếp bị giới hạn bởi liên kết có tốc độ nhỏ nhất (nút cổ chai — Bottleneck Link): $R_{eff} = \\min(R_1, R_2, \\dots, R_M)$.",
      "MTU (Maximum Transmission Unit) giới hạn kích thước tối đa của khung/gói để tránh một gói quá lớn chiếm dụng đường truyền quá lâu, giảm thiệt hại khi phải truyền lại do lỗi bit (BER — Bit Error Rate đo tỉ lệ bit lỗi) và phù hợp bộ đệm nút mạng.",
      "<strong>Thông lượng khả dụng</strong> không chỉ bằng $\\min(R_1,R_2,\\dots,R_M)$ khi các liên kết phải dùng chung với lưu lượng nền: luồng xét chỉ nhận phần dung lượng còn lại hoặc phần chia sẻ trên liên kết cổ chai, nên $R_{eff}\\approx\\min_i R_{i,\\text{khả dụng}}\\le \\min_i R_i$. Ví dụ $N$ luồng chia đều một liên kết cổ chai $R_c$ thì mỗi luồng đạt xấp xỉ $R_c/N$.",
      "<strong>RTT (Round-Trip Time)</strong> là thời gian từ khi nguồn gửi dữ liệu đến khi nhận được phản hồi tương ứng quay về nguồn; RTT gồm độ trễ truyền, lan truyền, xử lý và xếp hàng trên cả chiều đi lẫn chiều về, nên chỉ xấp xỉ $2d_{prop}$ khi các thành phần còn lại không đáng kể.",
      "<strong>Tích băng thông–độ trễ một chiều</strong> $\\text{BDP}=R\\times d_{prop}$ cho lượng bit tối đa đang lan truyền trên liên kết để lấp đầy đường truyền; nếu lượng dữ liệu đang bay nhỏ hơn BDP, liên kết chưa được khai thác hết dung lượng.",
      "<strong>Cường độ lưu lượng</strong> $La/R$, với $L$ là kích thước gói (bit), $a$ là tốc độ gói đến trung bình (gói/s) và $R$ là tốc độ liên kết (bps). Với gói đến ngẫu nhiên, khi $La/R\\to1^{-}$, độ trễ xếp hàng trung bình tăng phi tuyến và tiến tới vô cực trong mô hình bộ đệm vô hạn; khi $La/R>1$, hàng đợi tăng không giới hạn và thực tế sẽ tràn, gây mất gói.",
      "<strong>3 tiêu chí đánh giá hệ thống mạng (MMT.pdf Ch.1):</strong> <strong>Hiệu năng (Performance)</strong> (thời gian truyền, thời gian đáp ứng, thông lượng, độ trễ), <strong>Độ tin cậy (Reliability)</strong> (tần suất lỗi, thời gian phục hồi) và <strong>Bảo mật (Security)</strong>.",
      "<strong>Phân biệt Băng thông (Bandwidth) vs Thông lượng (Throughput):</strong> Băng thông là dung lượng truyền tối đa về mặt lý thuyết của đường truyền (bps), còn Thông lượng là tốc độ dữ liệu thực tế truyền thành công qua mạng (luôn $\\le$ băng thông).",
      "<strong>Hiệu suất truyền tin (Transmission Efficiency):</strong> Trên liên kết gửi 1 gói rồi chờ phản hồi (Stop-and-Wait), hiệu suất bằng $\\eta = \\frac{d_{trans}}{d_{trans}+2d_{prop}} = \\frac{1}{1+2a}$ với $a = \\frac{d_{prop}}{d_{trans}}$; còn hiệu suất sử dụng khung/gói bằng $\\eta_{frame} = \\frac{L_{payload}}{L_{payload}+L_{header}}$."
    ],
    "quickFormulas": "<table><thead><tr><th>Bài toán</th><th>Công thức giải nhanh</th></tr></thead><tbody><tr><td>Đổi đơn vị chuẩn mạng</td><td>$1\\text{ Byte} = 8\\text{ bit}$; $1\\text{ Mbps} = 10^6\\text{ bps}$; $1\\text{ ms} = 10^{-3}\\text{ s}$</td></tr><tr><td>Tỉ số trễ</td><td>$d_{trans} = L/R$, $d_{prop} = d/s$, tỉ số $d_{prop}/d_{trans}$</td></tr><tr><td>Truyền 1 tệp qua nút cổ chai (pipeline lý tưởng)</td><td>$T \\approx \\frac{\\text{Kích thước tệp (bit)}}{\\min(R_1, R_2, \\dots)}$</td></tr><tr><td>1 gói qua $M$ chặng đồng nhất</td><td>$T_1 = M(d_{trans} + d_{prop})$</td></tr><tr><td>$N$ gói pipeline qua $M$ chặng đồng nhất</td><td>$T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$</td></tr><tr><td>Hiệu suất truyền (gửi–chờ)</td><td>$\\eta = \\frac{d_{trans}}{d_{trans}+2d_{prop}} = \\frac{1}{1+2a}$ với $a = d_{prop}/d_{trans}$</td></tr><tr><td>Hiệu suất khung/gói</td><td>$\\eta_{frame} = \\frac{L_{payload}}{L_{total}}$</td></tr><tr><td>Thông lượng khi dùng chung</td><td>$R_{eff}\\approx\\min_i R_{i,\\text{khả dụng}}$; chia đều $N$ luồng trên cổ chai: $R_{eff}\\approx R_c/N$</td></tr><tr><td>BDP một chiều</td><td>$\\text{BDP}=R\\,d_{prop}$ (bit)</td></tr><tr><td>Cường độ lưu lượng</td><td>$\\rho=\\dfrac{La}{R}$; $\\rho\\to1^{-}$ thì $d_{queue}$ trung bình tăng phi tuyến</td></tr></tbody></table>",
    "examTraps": [
      "Quên nhân 8 khi đề cho kích thước gói/tệp bằng Byte hoặc MB trong khi băng thông cho bằng bps/Mbps.",
      "Nhầm công thức Pipeline $N$ gói qua $M$ chặng thành $N \\times M(d_{trans} + d_{prop})$ (đó là gửi tuần tự không pipeline, phải là $M(d_{trans}+d_{prop}) + (N-1)d_{trans}$).",
      "Không lấy ngay $\\min(R_i)$ làm thông lượng thực tế nếu đề cho lưu lượng nền hoặc nhiều luồng dùng chung liên kết cổ chai.",
      "Phân biệt BDP một chiều $R d_{prop}$ với lượng dữ liệu theo RTT $R\\times RTT$; hai giá trị có thể chênh khoảng hai lần khi RTT xấp xỉ $2d_{prop}$.",
      "Trong $La/R$, $a$ phải là số gói đến mỗi giây và $L$ phải đổi sang bit; $La/R$ gần 1 không có nghĩa độ trễ hàng đợi chỉ tăng tuyến tính."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo Mục 2: Gói $L = 1000\\text{ Byte}$ truyền trên liên kết $R = 10\\text{ Mbps}$ có độ trễ truyền dẫn $d_{trans}$ bằng bao nhiêu?",
        "options": [
          "$0{,}1\\text{ ms}$",
          "$0{,}8\\text{ ms}$",
          "$8\\text{ ms}$",
          "$10\\text{ ms}$"
        ],
        "answerIndex": 1,
        "explanation": "Đổi $L = 1000 \\times 8 = 8000\\text{ bit}$, $R = 10^7\\text{ bps} \\Rightarrow d_{trans} = 8000 / 10^7 = 0{,}0008\\text{ s} = 0{,}8\\text{ ms}$."
      },
      {
        "question": "Một luồng dữ liệu đi nối tiếp qua 3 liên kết có băng thông lần lượt $10\\text{ Mbps}$, $2\\text{ Mbps}$ và $100\\text{ Mbps}$. Thông lượng đầu–cuối tối đa bị giới hạn ở mức nào?",
        "options": [
          "$100\\text{ Mbps}$",
          "$37{,}3\\text{ Mbps}$",
          "$10\\text{ Mbps}$",
          "$2\\text{ Mbps}$"
        ],
        "answerIndex": 3,
        "explanation": "Thông lượng đầu–cuối bị chặn bởi nút cổ chai: $R_{eff} = \\min(10, 2, 100) = 2\\text{ Mbps}$."
      },
      {
        "question": "Truyền $N = 5$ gói tin kích thước $L = 1000\\text{ Byte}$ theo cơ chế pipeline (store-and-forward) qua $M = 3$ liên kết nối tiếp đồng nhất, mỗi liên kết dài $d = 200\\text{ km}$, tốc độ $R = 8\\text{ Mbps}$, tốc độ lan truyền $s = 2 \\times 10^8\\text{ m/s}$ (bỏ qua $d_{proc}, d_{queue}$). Tổng thời gian từ lúc bit đầu rời nguồn đến khi bit cuối của gói thứ 5 tới đích là bao nhiêu?",
        "options": [
          "$6\\text{ ms}$",
          "$10\\text{ ms}$",
          "$15\\text{ ms}$",
          "$30\\text{ ms}$"
        ],
        "answerIndex": 1,
        "explanation": "$d_{trans} = \\frac{1000 \\times 8}{8 \\times 10^6} = 1\\text{ ms}$; $d_{prop} = \\frac{2 \\times 10^5}{2 \\times 10^8} = 1\\text{ ms}$. Áp dụng pipeline: $T_5 = 3(1 + 1) + (5 - 1) \\times 1 = 6 + 4 = 10\\text{ ms}$."
      },
      {
        "question": "Trên một liên kết gửi–chờ (Stop-and-Wait), mỗi khung có thời gian truyền dẫn $d_{trans} = 1\\text{ ms}$ và thời gian lan truyền một chiều $d_{prop} = 2\\text{ ms}$. Hiệu suất truyền tin $\\eta$ của liên kết bằng bao nhiêu?",
        "options": [
          "$20\\%$",
          "$33{,}3\\%$",
          "$50\\%$",
          "$80\\%$"
        ],
        "answerIndex": 0,
        "explanation": "Ta có $a = \\frac{d_{prop}}{d_{trans}} = \\frac{2}{1} = 2 \\Rightarrow \\eta = \\frac{1}{1 + 2a} = \\frac{1}{1 + 4} = 0{,}2 = 20\\%$."
      }
    ]
  },
  {
    "topic": "Mô hình ứng dụng mạng",
    "diagramKey": "client_server_vs_p2p",
    "order": 8,
    "inheritsFrom": "Khái niệm tiến trình mạng và kiến trúc đầu cuối.",
    "contextIntro": "Hệ thống mạng hiện đại không chỉ dừng ở việc chọn mô hình <strong>Tập trung (Centralized / Client–Server)</strong> hay <strong>Ngang hàng (Peer-to-Peer / P2P)</strong>, mà còn tách biệt điều khiển qua phần mềm (<strong>SDN</strong>) và cung cấp hạ tầng theo dịch vụ đám mây (<strong>IaaS, PaaS, SaaS, NaaS</strong>). Chuyên đề này giúp bạn phân biệt chính xác từng kiến trúc và tầng trách nhiệm dịch vụ.",
    "corePrinciples": [
      "Mô hình Tập trung (Centralized / Client–Server): Máy chủ (Server) luôn hoạt động với địa chỉ IP cố định, quản trị tập trung và bảo mật tốt cho tổ chức lớn; Máy khách (Client) chủ động khởi tạo yêu cầu (Thin Client phụ thuộc xử lý vào server, Thick Client tự xử lý nhiều cục bộ).",
      "Mô hình Ngang hàng (Peer-to-Peer / P2P): Các nút vừa đóng vai trò khách vừa đóng vai trò chủ, tự mở rộng năng lực khi số người dùng tăng, không cần máy chủ trung tâm chạy liên tục. Unstructured P2P tìm kiếm bằng flooding tốn băng thông; Structured P2P dùng bảng băm phân tán (DHT) định tuyến nhanh hơn.",
      "Kiến trúc SDN (Software-Defined Networking): Tách biệt Mặt phẳng điều khiển (Control Plane — logic định tuyến/quản trị tập trung trên SDN Controller có thể lập trình) khỏi Mặt phẳng dữ liệu (Data Plane — các switch/router chỉ thực hiện chuyển tiếp gói tin nhanh theo bảng luật Flow Table do Controller nạp xuống).",
      "4 mô hình dịch vụ đám mây và mạng: IaaS (Infrastructure as a Service — thuê máy ảo, lưu trữ, mạng cơ bản; người dùng tự quản lý OS và ứng dụng), PaaS (Platform as a Service — thuê nền tảng/môi trường phát triển & chạy ứng dụng), SaaS (Software as a Service — sử dụng phần mềm hoàn chỉnh qua trình duyệt như email/văn phòng), và NaaS (Network as a Service — thuê hạ tầng và chức năng mạng ảo như VPN, định tuyến, tường lửa, băng thông theo nhu cầu).",
      "<strong>Mô hình Hybrid P2P (lai ngang hàng):</strong> Máy chủ trung tâm chỉ đóng vai trò thư mục hoặc <code>tracker</code> để đăng ký, quản lý thông tin và hỗ trợ tra cứu các peer đang giữ tài nguyên; dữ liệu thực tế được truyền trực tiếp giữa các peer với nhau. Mô hình này tìm kiếm nhanh và dễ quản lý hơn P2P thuần túy, đồng thời máy chủ không trở thành nút cổ chai khi truyền dữ liệu, nhưng vẫn có thể là điểm lỗi đơn lẻ ở khâu tra cứu.",
      "<strong>[Mở rộng tham khảo] Lập trình phía máy khách và phía máy chủ:</strong> Lập trình phía máy khách (<code>client-side</code>) chạy trên trình duyệt, chủ yếu xử lý giao diện, tương tác và kiểm tra dữ liệu sơ bộ bằng HTML, CSS, JavaScript; mã nguồn có thể bị người dùng xem nên không đáng tin cậy cho bảo mật. Lập trình phía máy chủ (<code>server-side</code>) chạy trên máy chủ, xử lý nghiệp vụ, xác thực, phân quyền và truy cập cơ sở dữ liệu; kết quả kiểm tra tại máy chủ mới có tính quyết định. Ứng dụng Web hiện đại thường kết hợp cả hai phía thông qua yêu cầu HTTP hoặc API."
    ],
    "quickFormulas": "<table><thead><tr><th>Mô hình dịch vụ</th><th>Nhà cung cấp quản lý</th><th>Người dùng quản lý</th><th>Ví dụ điển hình</th></tr></thead><tbody><tr><td><strong>IaaS</strong></td><td>Phần cứng vật lý, ảo hóa</td><td>Hệ điều hành, runtime, ứng dụng, dữ liệu</td><td>AWS EC2, máy chủ ảo VPS</td></tr><tr><td><strong>PaaS</strong></td><td>Hạ tầng + OS + runtime</td><td>Mã nguồn ứng dụng và dữ liệu</td><td>Google App Engine, Vercel</td></tr><tr><td><strong>SaaS</strong></td><td>Toàn bộ từ hạ tầng tới ứng dụng</td><td>Chỉ cấu hình &amp; dữ liệu người dùng</td><td>Google Workspace, Gmail</td></tr><tr><td><strong>NaaS</strong></td><td>Hạ tầng truyền dẫn &amp; mạng ảo hóa</td><td>Chính sách kết nối / lưu lượng thuê</td><td>VPN theo yêu cầu, SD-WAN</td></tr></tbody></table><table><thead><tr><th>Tiêu chí</th><th>Client-side</th><th>Server-side</th></tr></thead><tbody><tr><td>Nơi thực thi</td><td>Trình duyệt của người dùng</td><td>Máy chủ</td></tr><tr><td>Nhiệm vụ chính</td><td>Giao diện và tương tác</td><td>Nghiệp vụ, xác thực, dữ liệu</td></tr><tr><td>Mức độ tin cậy</td><td>Thấp, mã nguồn bị lộ</td><td>Cao hơn, mã nguồn được ẩn</td></tr></tbody></table>",
    "examTraps": [
      "Nhầm SDN gộp chung cả điều khiển và chuyển tiếp trên từng router — cốt lõi của SDN là <strong>tách Control Plane tập trung lên Controller</strong> khỏi Data Plane chuyển tiếp gói.",
      "Nhầm IaaS (thuê máy ảo/lưu trữ) với PaaS (thuê nền tảng triển khai app) hoặc NaaS (thuê kết nối/chức năng mạng ảo hóa như VPN, băng thông theo yêu cầu).",
      "Nhầm Hybrid P2P với Client–Server thuần túy: trong Hybrid P2P, máy chủ trung tâm chỉ hỗ trợ đăng ký/tra cứu, còn dữ liệu truyền trực tiếp giữa các peer.",
      "Kiểm tra dữ liệu ở phía máy khách chỉ giúp cải thiện trải nghiệm, không thay thế xác thực và kiểm tra nghiệp vụ ở phía máy chủ."
    ],
    "quickChecks": [
      {
        "question": "Nguyên lý cốt lõi nhất của kiến trúc mạng điều khiển bằng phần mềm SDN (Software-Defined Networking) là gì?",
        "options": [
          "Tách mặt phẳng điều khiển (Control Plane) tập trung lên Controller khỏi mặt phẳng dữ liệu (Data Plane)",
          "Loại bỏ hoàn toàn mọi thiết bị chuyển mạch khỏi mạng",
          "Bắt buộc mọi nút mạng chạy theo mô hình P2P không cấu trúc",
          "Thay thế toàn bộ giao thức IP bằng địa chỉ MAC"
        ],
        "answerIndex": 0,
        "explanation": "SDN tách Control Plane tập trung (có thể lập trình) lên SDN Controller và để thiết bị mạng thực hiện Data Plane chuyển tiếp gói nhanh."
      },
      {
        "question": "Một doanh nghiệp thuê dịch vụ kết nối VPN site-to-site và băng thông mạng ảo hóa linh hoạt theo nhu cầu thay vì tự mua đường trục riêng. Đó là mô hình nào?",
        "options": [
          "SaaS",
          "PaaS",
          "NaaS (Network as a Service)",
          "IaaS"
        ],
        "answerIndex": 2,
        "explanation": "NaaS cung cấp trực tiếp hạ tầng và dịch vụ mạng (kết nối ảo, VPN, SD-WAN, băng thông theo yêu cầu) dưới dạng dịch vụ."
      }
    ]
  }
];
