/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 2 (10 chuyên đề).
 * Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ.
 */

export const CH2_TOPICS = [
  {
    topic: "Tổng quan tầng liên kết",
    order: 1,
    inheritsFrom: "Chặng 1: Đóng gói Frame và truyền thông giữa các nút kề nhau.",
    contextIntro:
      "Để một gói tin đi xuyên qua Internet, nó phải vượt qua từng chặng kết nối vật lý liền kề như PC → Switch → Router. <strong>Tầng Liên kết Dữ liệu</strong> đảm nhiệm đúng phạm vi <em>hop-to-hop</em> đó bằng cách đóng gói bit thành khung (Frame) và kiểm soát truy cập đường truyền chung. Học xong bài này, bạn sẽ nắm vai trò hai lớp con LLC và MAC theo chuẩn IEEE 802.",
    corePrinciples: [
      "Phạm vi của Tầng Liên kết Dữ liệu là truyền khung (Frame) giữa hai nút kề nhau (node-to-node / hop-to-hop) trên cùng một liên kết vật lý hoặc mạng LAN.",
      "Ủy ban IEEE 802 chia tầng Liên kết Dữ liệu thành 2 lớp con: LLC (Logical Link Control — giao tiếp với tầng Mạng, điều khiển luồng/lỗi logic) và MAC (Media Access Control — định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền chung).",
      "Đóng dữ liệu thành các khung có kích thước hữu hạn giúp đồng bộ ranh giới khung, phát hiện lỗi cục bộ nhanh và tránh phải truyền lại toàn bộ thông điệp lớn khi hỏng 1 bit.",
    ],
    quickFormulas:
      "<p><strong>Cấu trúc 2 lớp con IEEE 802:</strong> Tầng Mạng ↕ <code>LLC (802.2)</code> ↕ <code>MAC (802.3 / 802.11)</code> ↕ Tầng Vật lý.</p>",
    examTraps: [
      "Nhầm phạm vi Tầng Liên kết (hop-to-hop giữa hai nút liền kề) với Tầng Mạng (host-to-host qua nhiều router).",
      "Nhầm lớp con LLC (giao tiếp tầng Mạng, điều khiển logic) với lớp con MAC (địa chỉ vật lý 48-bit và điều khiển truy cập môi trường truyền).",
    ],
    quickChecks: [
      {
        question: "Theo IEEE 802 (Mục 1–2), Tầng Liên kết Dữ liệu được chia thành hai lớp con nào?",
        options: ["TCP và UDP", "LLC và MAC", "IP và ARP", "HDLC và PPP"],
        answerIndex: 1,
        explanation: "IEEE 802 chia Tầng Liên kết thành lớp con trên LLC (802.2) và lớp con dưới MAC (802.3/802.11).",
      },
      {
        question: "Phạm vi truyền thông chính của Tầng Liên kết Dữ liệu là gì?",
        options: [
          "Giữa hai tiến trình trên hai máy khác mạng",
          "Giữa hai nút kề nhau (hop-to-hop) trên cùng một liên kết vật lý/LAN",
          "Định tuyến qua nhiều hệ tự trị AS trên Internet",
          "Mã hóa dữ liệu người dùng cuối ở trình duyệt",
        ],
        answerIndex: 1,
        explanation: "Tầng Liên kết chỉ chuyển Frame giữa hai nút kề nhau (node-to-node / hop-to-hop).",
      },
    ],
  },
  {
    topic: "Đóng khung và nhồi bit/byte",
    diagramKey: "bit_stuffing_flow",
    images: [{"url":"/images/questions/mmt/bit_stuffing_diagram.webp","caption":"Minh họa chèn bit 0 sau mỗi 5 bit 1 liên tiếp (Bit Stuffing)","placement":"question"}],
    order: 2,
    inheritsFrom: "Tổng quan tầng liên kết và ranh giới khung.",
    contextIntro:
      "Trên dây dẫn, mọi thứ chỉ là một dòng bit 0 và 1 liên tục — vậy làm sao máy nhận biết được đâu là điểm bắt đầu và kết thúc của một khung dữ liệu? Người ta dùng cờ đánh dấu <code>01111110</code>, nhưng lại nảy sinh vấn đề dữ liệu người dùng có thể tình cờ chứa y hệt chuỗi cờ đó. Kỹ thuật <strong>nhồi bit / nhồi byte (Stuffing)</strong> ra đời để giải quyết triệt để sự nhầm lẫn này, và bạn sẽ thực hành thuần thục quy tắc chèn bit <code>0</code> sau mỗi 5 bit <code>1</code>.",
    corePrinciples: [
      "Đóng khung hướng ký tự (Byte-oriented) dùng byte đặc biệt FLAG và ESC: mỗi khi trong dữ liệu xuất hiện byte trùng FLAG hoặc ESC, bên gửi chèn thêm 1 byte ESC ngay trước nó (Byte stuffing). Cách này kém linh hoạt với dữ liệu nhị phân tự do ngày nay.",
      "Đóng khung hướng bit (Bit-oriented, điển hình là HDLC) dùng chuỗi cờ 8-bit <code>01111110</code> (6 bit 1 liên tiếp) đánh dấu đầu và cuối khung.",
      "Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ sau đúng <strong>5 bit 1 liên tiếp</strong> thì bên gửi tự động chèn thêm <strong>1 bit 0</strong> để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì xóa bỏ bit 0 đó để khôi phục nguyên bản.",
    ],
    quickFormulas:
      "<p><strong>Mẹo nhồi / giải nhồi bit nhanh:</strong></p>" +
      "<ul><li><strong>Nhồi bit (Gửi):</strong> Quét từ trái sang phải, đếm đủ <code>11111</code> → chèn ngay <code>0</code> phía sau, rồi đếm lại từ 0.</li>" +
      "<li><strong>Giải nhồi (Nhận):</strong> Gặp <code>111110</code> → bỏ đúng bit <code>0</code> ngay sau 5 bit 1 đó.</li></ul>",
    examTraps: [
      "Quên chèn bit 0 ngay cả khi sau 5 bit 1 vốn đã là bit 0 (quy tắc HDLC luôn chèn 0 sau MỌI cụm 5 bit 1 liên tiếp, kể cả <code>111110</code> phải biến thành <code>1111100</code>!).",
      "Nhồi nhầm vào cả phần cờ đầu/cuối <code>01111110</code> — chỉ nhồi phần dữ liệu, gắn cờ sau cùng.",
    ],
    quickChecks: [
      {
        question: "Áp dụng quy tắc nhồi bit HDLC ở Mục 2 cho chuỗi dữ liệu <code>01111110</code> (chưa gắn cờ), kết quả thu được là gì?",
        options: ["<code>01111110</code>", "<code>011111010</code>", "<code>011110110</code>", "<code>011111100</code>"],
        answerIndex: 1,
        explanation: "Gặp đúng 5 bit 1 liên tiếp (<code>011111</code>) → chèn ngay 1 bit <code>0</code> phía sau rồi giữ tiếp <code>10</code> ⇒ <code>011111010</code>.",
      },
      {
        question: "Trong nhồi bit HDLC, nếu dữ liệu có đoạn <code>111110</code> thì bên gửi xử lý thế nào?",
        options: [
          "Giữ nguyên <code>111110</code> vì đã có sẵn bit 0 phía sau",
          "Vẫn bắt buộc chèn thêm một bit <code>0</code> thành <code>1111100</code>",
          "Xóa bớt một bit 1 thành <code>11110</code>",
          "Đảo toàn bộ bit thành <code>000001</code>",
        ],
        answerIndex: 1,
        explanation: "Bẫy Mục 3: Quy tắc HDLC luôn chèn bit 0 sau MỌI cụm 5 bit 1 liên tiếp để bên nhận giải nhồi không bị mất bit 0 gốc.",
      },
    ],
  },
  {
    topic: "HDLC và PPP",
    images: [{"url":"/images/questions/mmt/hdlc_frame_format.webp","caption":"Cấu trúc chuẩn của khung HDLC (Flag · Address · Control · Data · FCS · Flag)","placement":"question"}],
    order: 3,
    inheritsFrom: "Đóng khung hướng bit và liên kết điểm–điểm.",
    contextIntro:
      "Khi hai router nối trực tiếp với nhau qua đường truyền WAN điểm–điểm (không có nhiều máy tranh chấp như LAN), ta cần giao thức gọn nhẹ nhưng vẫn thiết lập, xác thực và cấu hình IP được. <strong>HDLC</strong> (nền tảng hướng bit) và <strong>PPP</strong> (phổ biến trên đường nối tiếp/DSL) chính là hai giao thức tiêu biểu giải quyết bài toán đó. Sau bài học, bạn sẽ phân biệt được 3 loại khung HDLC (I/S/U) và 3 thành phần của PPP (LCP, PAP/CHAP, NCP).",
    corePrinciples: [
      "HDLC (High-level Data Link Control) định nghĩa 3 loại khung dựa trên trường Control: Khung I (Information — mang dữ liệu người dùng và piggyback ACK), Khung S (Supervisory — điều khiển luồng/lỗi như RR, RNR, REJ, SREJ), Khung U (Unnumbered — quản lý thiết lập/ngắt liên kết).",
      "PPP (Point-to-Point Protocol) là giao thức điểm–điểm phổ biến trên đường truyền nối tiếp/DSL gồm 3 thành phần chính: LCP (Link Control Protocol — thiết lập, cấu hình, kiểm tra và ngắt liên kết), giao thức xác thực (PAP bản rõ hoặc CHAP thách thức-phản hồi), và NCP (Network Control Protocol — cấu hình giao thức tầng mạng như IPCP cho IPv4).",
      "Khác với PAP gửi tên đăng nhập và mật khẩu dạng bản rõ (2 chiều đơn giản), CHAP dùng cơ chế thách thức–phản hồi (3 bước dựa trên hàm băm MD5) nên không truyền mật khẩu gốc qua đường truyền và an toàn hơn hẳn.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thành phần PPP</th><th>Chức năng chính</th></tr></thead><tbody>" +
      "<tr><td><code>LCP</code></td><td>Thiết lập, đàm phán tham số và đóng liên kết vật lý/data-link</td></tr>" +
      "<tr><td><code>PAP / CHAP</code></td><td>Xác thực danh tính hai đầu kết nối (CHAP an toàn hơn PAP)</td></tr>" +
      "<tr><td><code>NCP (IPCP)</code></td><td>Đàm phán địa chỉ IP và tham số tầng Mạng</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm vai trò LCP (tầng liên kết) với NCP/IPCP (cấu hình tầng mạng IP).",
      "Nhầm PAP an toàn hơn CHAP — thực tế PAP gửi mật khẩu bản rõ, còn CHAP dùng thách thức–phản hồi (challenge–response) nên bảo mật hơn.",
    ],
    quickChecks: [
      {
        question: "Theo bảng Mục 2, thành phần nào trong PPP đảm nhiệm việc đàm phán địa chỉ IP ở Tầng Mạng?",
        options: ["LCP", "PAP", "CHAP", "NCP (cụ thể là IPCP)"],
        answerIndex: 3,
        explanation: "LCP thiết lập liên kết tầng 2, PAP/CHAP xác thực, còn NCP (như IPCP) cấu hình tham số Tầng Mạng (IP).",
      },
      {
        question: "HDLC phân loại khung theo trường Control thành ba nhóm nào?",
        options: [
          "Khung I (Information), S (Supervisory) và U (Unnumbered)",
          "Khung A (Address), B (Broadcast) và C (Control)",
          "Khung SYN, ACK và FIN",
          "Khung Unicast, Multicast và Broadcast",
        ],
        answerIndex: 0,
        explanation: "Mục 1 nêu rõ 3 loại khung HDLC: I (mang dữ liệu), S (điều khiển luồng/lỗi) và U (quản lý liên kết).",
      },
    ],
  },
  {
    topic: "Phát hiện và sửa lỗi",
    order: 4,
    inheritsFrom: "Truyền bit qua kênh có nhiễu.",
    contextIntro:
      "Nhiễu điện từ và suy hao luôn có thể làm lật bit từ 0 thành 1 (hoặc ngược lại) khi khung di chuyển qua cáp/sóng. Thay vì tin mù quáng vào dữ liệu nhận được, tầng Liên kết thêm các <strong>bit dư thừa</strong> để máy nhận phát hiện hoặc tự sửa sai. Học xong bài này, bạn sẽ tính thành thạo khoảng cách Hamming $d_{min}$ và xác định ngay số bit tối đa phát hiện được ($t$) hoặc sửa được ($s$).",
    corePrinciples: [
      "Lỗi đơn bit (Single-bit error) chỉ có đúng 1 bit bị đảo; Lỗi cụm (Burst error) có từ 2 bit trở lên bị đảo trong cùng một đơn vị dữ liệu (độ dài lỗi cụm tính từ bit lỗi đầu tiên đến bit lỗi cuối cùng).",
      "Phát hiện lỗi (Error Detection) chỉ biết khung bị hỏng để hủy và yêu cầu truyền lại (ARQ); Sửa lỗi hướng tới (FEC — Forward Error Correction) tự tính toán khôi phục bit lỗi tại máy nhận mà không cần truyền lại (cần nhiều bit dư thừa hơn).",
      "Mã khối $C(n, k)$ biến khối dữ liệu $k$ bit thành từ mã $n$ bit ($2^k$ từ mã hợp lệ trên tổng $2^n$ tổ hợp). Mã khối tuyến tính có tính chất đặc trưng: phép XOR hai từ mã hợp lệ bất kỳ luôn cho ra một từ mã hợp lệ khác (nên $d_{min}$ bằng trọng số Hamming nhỏ nhất của các từ mã khác 0).",
      "Bit chẵn lẻ (Parity đơn giản, $n = k+1, d_{min} = 2$) đảm bảo phát hiện mọi lỗi có <strong>số lẻ bit bị sai</strong>, nhưng bỏ lọt mọi lỗi có số chẵn bit bị sai.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Đại lượng</th><th>Công thức chuẩn</th></tr></thead><tbody>" +
      "<tr><td>Khoảng cách Hamming $d(x, y)$</td><td>Số vị trí bit khác nhau $=$ số bit 1 trong $x \\oplus y$</td></tr>" +
      "<tr><td>Phát hiện tối đa $t$ bit lỗi</td><td>$t = d_{min} - 1 \\iff d_{min} \\ge t + 1$</td></tr>" +
      "<tr><td>Sửa tối đa $s$ bit lỗi</td><td>$s = \\lfloor (d_{min} - 1) / 2 \\rfloor \\iff d_{min} \\ge 2s + 1$</td></tr>" +
      "<tr><td>Parity chẵn (Even parity)</td><td>Chọn bit parity sao cho tổng số bit <code>1</code> là <strong>số chẵn</strong></td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm $d_{min} = 4$ sửa được 2 bit — thực tế $\\lfloor(4-1)/2\\rfloor = 1$ bit (chỉ sửa được 2 bit khi $d_{min} \\ge 5$!).",
      "Quên rằng nếu lỗi biến từ mã hợp lệ này thành một từ mã hợp lệ khác (ví dụ lỗi 2 bit trên mã $d_{min}=2$), bộ giải mã sẽ chấp nhận nhầm là không có lỗi.",
    ],
    quickChecks: [
      {
        question: "Tính nhanh theo công thức Mục 2: Một mã khối có $d_{min} = 4$ đảm bảo phát hiện tối đa mấy bit lỗi và sửa tối đa mấy bit lỗi?",
        options: [
          "Phát hiện $4$ bit, sửa $2$ bit",
          "Phát hiện $3$ bit, sửa $1$ bit",
          "Phát hiện $3$ bit, sửa $2$ bit",
          "Phát hiện $2$ bit, sửa $1$ bit",
        ],
        answerIndex: 1,
        explanation: "Áp dụng công thức: phát hiện $t = d_{min} - 1 = 3$ bit; sửa $s = \\lfloor(4-1)/2\\rfloor = 1$ bit.",
      },
      {
        question: "Khoảng cách Hamming giữa hai từ mã <code>10101</code> và <code>11110</code> bằng bao nhiêu?",
        options: ["$2$", "$3$", "$4$", "$5$"],
        answerIndex: 1,
        explanation: "XOR hai chuỗi: <code>10101 ⊕ 11110 = 01011</code> có đúng $3$ bit 1 ⇒ khoảng cách Hamming bằng $3$.",
      },
    ],
  },
  {
    topic: "CRC và checksum",
    diagramKey: "crc_division_flow",
    order: 5,
    inheritsFrom: "Phát hiện lỗi khối và phép toán modulo-2 (XOR).",
    contextIntro:
      "Bit chẵn lẻ đơn giản (Parity) bỏ lọt hoàn toàn các lỗi chẵn bit, nên mạng thực tế cần những mã kiểm tra mạnh mẽ hơn như <strong>CRC</strong> (ở tầng Liên kết — Ethernet) và <strong>Internet Checksum</strong> (ở IP/TCP/UDP). Cả hai đều dựa trên phép toán nhị phân cực nhanh cho phần cứng/phần mềm. Sau bài học, bạn sẽ nắm chắc 3 bước chia XOR tìm FCS và mẹo kiểm tra tính hợp lệ ở bên nhận.",
    corePrinciples: [
      "CRC (Cyclic Redundancy Check) dùng phép chia đa thức modulo-2 (không nhớ, cộng và trừ đều là XOR). Với đa thức sinh $G(x)$ bậc $r$ (độ dài $r+1$ bit), bên gửi thêm $r$ bit <code>0</code> vào cuối dữ liệu, chia cho $G(x)$ lấy phần dư $r$ bit gọi là FCS rồi ghép vào cuối dữ liệu tạo từ mã.",
      "Tại bên nhận, chia toàn bộ từ mã nhận được cho $G(x)$: nếu phần dư (syndrome) bằng 0 thì chấp nhận (không phát hiện lỗi), khác 0 thì chắc chắn có lỗi và hủy khung.",
      "Năng lực phát hiện của CRC bậc $r$: phát hiện 100% lỗi cụm dài $\\le r$ bit; nếu $G(x)$ có nhân tử $(x+1)$ (tức số lượng bit 1 trong $G(x)$ là số chẵn) thì phát hiện mọi lỗi số lẻ bit; đa thức nhiều hạng tử hơn (như <code>1011</code> so với <code>1001</code>) bắt lỗi tốt hơn.",
      "Internet Checksum dùng phép cộng bù 1 (1's complement): bên gửi cộng tất cả các từ (có nhớ vòng — wrap-around carry) rồi lấy đảo bit (bù 1). Bên nhận cộng tất cả các từ kèm Checksum: nếu kết quả toàn bit <code>1</code> (đảo lại bằng <code>0</code>) thì hợp lệ.",
    ],
    quickFormulas:
      "<p><strong>3 bước tính CRC nhanh (bậc $r$, bộ chia $r+1$ bit):</strong></p>" +
      "<ol><li>Gắn đúng $r$ số <code>0</code> vào cuối chuỗi dữ liệu $D$.</li>" +
      "<li>Chia XOR: nếu bit đầu đoạn đang xét là <code>1</code> thì XOR với bộ chia, nếu là <code>0</code> thì dịch sang phải.</li>" +
      "<li>Phần dư cuối cùng dài đúng $r$ bit chính là <strong>FCS</strong>. Từ mã gửi đi $= D \\parallel \\text{FCS}$.</li></ol>" +
      "<p><strong>Bù 1 của số âm $-x$ trên $m$ bit:</strong> Lấy biểu diễn nhị phân $m$ bit của $x$ rồi đảo tất cả các bit ($0 \\leftrightarrow 1$).</p>",
    examTraps: [
      "Gắn nhầm $r+1$ số 0 thay vì $r$ số 0 (bộ chia 4 bit <code>1011</code> có bậc $r = 3$, chỉ gắn 3 số 0 và FCS dài 3 bit).",
      "Quên cộng dồn bit nhớ tràn (wrap-around carry) về bit thấp nhất khi tính Internet Checksum bù 1.",
    ],
    quickChecks: [
      {
        question: "Khi tính CRC với đa thức sinh $G(x) = x^3 + x + 1$ (<code>1011</code>), bên gửi phải gắn thêm bao nhiêu bit <code>0</code> vào cuối dữ liệu trước khi chia?",
        options: ["$2$ bit", "$3$ bit", "$4$ bit", "$5$ bit"],
        answerIndex: 1,
        explanation: "Đa thức bậc $r = 3$ (dài $r+1 = 4$ bit) nên chỉ gắn đúng $r = 3$ bit <code>0</code> và phần dư FCS dài $3$ bit.",
      },
      {
        question: "Tại bên nhận CRC, nếu chia từ mã nhận được cho $G(x)$ ra phần dư (syndrome) bằng <code>0</code> thì kết luận thế nào?",
        options: [
          "Chắc chắn khung bị lỗi và phải hủy bỏ",
          "Chấp nhận khung (không phát hiện thấy lỗi)",
          "Đảo toàn bộ bit dữ liệu rồi mới giao lên tầng trên",
          "Yêu cầu gửi lại toàn bộ cửa sổ ngay lập tức",
        ],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ: syndrome bằng 0 thì chấp nhận khung; syndrome khác 0 thì chắc chắn có lỗi và hủy khung.",
      },
    ],
  },
  {
    topic: "Điều khiển luồng và ARQ",
    diagramKey: "arq_sliding_window",
    order: 6,
    inheritsFrom: "Chặng 1 ($d_{trans}, d_{prop}$) và phát hiện lỗi khung.",
    contextIntro:
      "Phát hiện ra khung bị lỗi thôi chưa đủ: bên gửi còn phải biết gửi lại thế nào cho đúng và không bắn quá nhanh làm tràn bộ đệm bên nhận. Họ giao thức <strong>ARQ cửa sổ trượt</strong> (Stop-and-Wait, Go-Back-N, Selective Repeat) cân bằng giữa độ tin cậy và hiệu suất đường truyền. Đây là nền tảng trực tiếp để bạn hiểu cơ chế truyền tin cậy của TCP ở Chặng 4.",
    corePrinciples: [
      "Điều khiển luồng (Flow Control) điều tiết tốc độ bên gửi để không làm tràn bộ đệm của bên nhận. Piggybacking là kỹ thuật gắn kèm ACK vào khung dữ liệu chiều ngược lại để tiết kiệm băng thông.",
      "Stop-and-Wait ARQ chỉ gửi 1 khung rồi chờ ACK nên cần không gian số thứ tự tối thiểu 2 giá trị (1 bit: 0 và 1) để phân biệt khung mới với khung gửi lại khi mất ACK. Hiệu suất rất thấp trên đường truyền có BDP lớn.",
      "Go-Back-N (GBN): Cửa sổ nhận $W_r = 1$ (hủy mọi khung đến sai thứ tự), dùng ACK tích lũy (ACK $n$ xác nhận đã nhận đúng mọi khung tới $n$). Khi 1 khung mất, bên gửi phát lại từ khung mất trở đi. Điều kiện: $W_s \\le 2^m - 1$.",
      "Selective Repeat (SR): Cửa sổ nhận $W_r = W_s > 1$ (đệm lại các khung đến sớm sai thứ tự và chỉ giao lên tầng trên khi đã nhận đủ liên tiếp). Chỉ truyền lại đúng khung bị mất. Điều kiện: $W_s \\le 2^{m-1}$.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Cơ chế ARQ</th><th>Cửa sổ gửi $W_s$ ($m$ bit Seq)</th><th>Cửa sổ nhận $W_r$</th><th>Hiệu suất (không lỗi)</th></tr></thead><tbody>" +
      "<tr><td>Stop-and-Wait</td><td>$1$ ($m \\ge 1$)</td><td>$1$</td><td>$U = \\frac{T_{fr}}{T_{fr} + \\text{RTT}}$</td></tr>" +
      "<tr><td>Go-Back-N</td><td>$\\le 2^m - 1$</td><td>$1$</td><td>$U = \\min\\left(1,\\; \\frac{W_s \\cdot T_{fr}}{T_{fr} + \\text{RTT}}\\right)$</td></tr>" +
      "<tr><td>Selective Repeat</td><td>$\\le 2^{m-1}$</td><td>$\\le 2^{m-1}$</td><td>$U = \\min\\left(1,\\; \\frac{W_s \\cdot T_{fr}}{T_{fr} + \\text{RTT}}\\right)$</td></tr>" +
      "</tbody></table>" +
      "<p><strong>BDP (Bandwidth–Delay Product):</strong> $\\text{BDP} = R \\times \\text{RTT}$ (số bit đang nằm trên đường truyền trong 1 RTT).</p>",
    examTraps: [
      "Nhầm cửa sổ tối đa của GBN ($2^m - 1$) với SR ($2^{m-1}$): với $m = 4$ bit thì GBN là $15$, SR là $8$.",
      "Quên quy ước ACK tích lũy trong GBN: nếu ACK 2 bị mất nhưng ACK 3 đến trước khi hết timeout thì khung 2 vẫn được hiểu là đã nhận thành công.",
    ],
    quickChecks: [
      {
        question: "Tính nhanh theo bảng Mục 2: Với trường số thứ tự $m = 3$ bit, cửa sổ gửi tối đa $W_s$ của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?",
        options: ["$8$ và $4$", "$7$ và $4$", "$7$ và $7$", "$4$ và $2$"],
        answerIndex: 1,
        explanation: "GBN: $2^3 - 1 = 7$; Selective Repeat: $2^{3-1} = 2^2 = 4$.",
      },
      {
        question: "Go-Back-N xử lý khung đến sai thứ tự khác Selective Repeat ở điểm nào?",
        options: [
          "GBN có cửa sổ nhận $W_r = 1$ nên hủy khung sai thứ tự; SR đệm lại để ghép khi khung thiếu tới",
          "SR hủy mọi khung sai thứ tự còn GBN đệm lại",
          "Cả hai đều có cửa sổ nhận $W_r = 1$",
          "Cả hai đều không dùng số thứ tự khung",
        ],
        answerIndex: 0,
        explanation: "Theo Mục 1–2: GBN giữ $W_r = 1$ (chỉ nhận đúng thứ tự), còn SR có $W_r = W_s > 1$ nên đệm các khung đến sớm.",
      },
    ],
  },
  {
    topic: "Đa truy cập kênh truyền",
    diagramKey: "csma_cd_vs_ca",
    order: 7,
    inheritsFrom: "Chế độ truyền bán song công và độ trễ lan truyền $T_p$.",
    contextIntro:
      "Khi hàng chục máy tính hoặc điện thoại cùng dùng chung một sợi cáp hay một kênh sóng Wi-Fi, nếu hai bên phát cùng lúc thì tín hiệu sẽ đâm sầm vào nhau (xung đột). Chuyên đề này trình bày cách mạng giải quyết tranh chấp kênh truyền: từ <strong>ALOHA</strong> cơ bản đến <strong>CSMA/CD</strong> (Ethernet có dây) và <strong>CSMA/CA</strong> (Wi-Fi). Học xong, bạn sẽ giải nhanh bài toán hiệu suất ALOHA, khung tối thiểu $L_{min}$ và cơ chế Backoff.",
    corePrinciples: [
      "3 nhóm giao thức đa truy cập: (1) Truy cập ngẫu nhiên (Random Access: ALOHA, CSMA, CSMA/CD, CSMA/CA), (2) Truy cập có điều khiển (Controlled Access: Reservation, Polling với khung Select/Poll, Token Passing), (3) Phân kênh (Channelization: FDMA theo tần số, TDMA theo thời gian, CDMA theo mã trực giao).",
      "Pure ALOHA phát bất cứ lúc nào (vùng dễ tổn thương $2T_{fr}$, thông lượng cực đại $18{,}4\\%$ tại $G=0{,}5$). Slotted ALOHA chỉ phát đầu khe thời gian (vùng dễ tổn thương $T_{fr}$, thông lượng cực đại $36{,}8\\%$ tại $G=1$).",
      "CSMA vẫn xảy ra xung đột do độ trễ lan truyền $T_p > 0$. 3 chiến lược: 1-persistent (rảnh phát ngay), non-persistent (bận thì chờ ngẫu nhiên rồi nghe lại), p-persistent (rảnh phát với xác suất $p$).",
      "CSMA/CD (Ethernet có dây) nghe kênh khi đang phát: phát hiện xung đột → dừng phát, gửi tín hiệu Jamming báo toàn mạng, rồi chạy lùi nhị phân ngẫu nhiên ($R \\in \\{0..2^K-1\\}$). Wi-Fi 802.11 phải dùng CSMA/CA (tránh xung đột bằng khoảng chờ IFS, bộ đếm Backoff tạm dừng khi kênh bận, và tùy chọn RTS/CTS giải quyết nút ẩn) vì tín hiệu phát quá mạnh che lấp tín hiệu thu và có bài toán trạm ẩn.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Giao thức</th><th>Công thức tính nhanh</th></tr></thead><tbody>" +
      "<tr><td>Pure ALOHA</td><td>$G = \\lambda \\cdot T_{fr}$; $S = G e^{-2G}$; Khung thành công/s $= S / T_{fr}$</td></tr>" +
      "<tr><td>Slotted ALOHA</td><td>$S = G e^{-G}$; Khung thành công/s $= S / T_{fr}$</td></tr>" +
      "<tr><td>Khung tối thiểu CSMA/CD</td><td>$L_{min} = 2 \\cdot R \\cdot T_p$ (đảm bảo phát hiện xung đột trước khi truyền xong khung)</td></tr>" +
      "<tr><td>Backoff lần xung đột thứ $K$</td><td>Bốc ngẫu nhiên $R \\in \\{0, 1, \\dots, 2^K - 1\\}$, chờ $T_B = R \\times T_{slot}$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhân nhầm $G$ hai lần khi tính số khung thành công/giây của ALOHA: $S$ là số khung thành công trong 1 $T_{fr}$, nên số khung/giây là $S / T_{fr}$ (với $T_{fr} = L/R$).",
      "Quên rằng trong CSMA/CA, khi kênh trở nên bận giữa chừng thì bộ đếm Backoff được <strong>đóng băng (tạm dừng)</strong> chứ không reset lại từ đầu.",
    ],
    quickChecks: [
      {
        question: "Tính nhanh theo công thức Mục 2: Mạng CSMA/CD có $R = 10\\text{ Mbps}$ và thời gian lan truyền một chiều $T_p = 25{,}6\\,\\mu\\text{s}$. Kích thước khung tối thiểu $L_{min}$ là bao nhiêu?",
        options: ["$256\\text{ bit}$", "$512\\text{ bit}$ ($64\\text{ byte}$)", "$1024\\text{ bit}$", "$1500\\text{ byte}$"],
        answerIndex: 1,
        explanation: "$L_{min} = 2 \\cdot R \\cdot T_p = 2 \\times 10^7 \\times 25{,}6 \\times 10^{-6} = 512\\text{ bit} = 64\\text{ byte}$.",
      },
      {
        question: "Trong CSMA/CA (Wi-Fi 802.11), khi bộ đếm Backoff đang đếm ngược mà kênh truyền trở nên bận thì trạm xử lý thế nào?",
        options: [
          "Đóng băng (tạm dừng) bộ đếm và đếm tiếp khi kênh rảnh lại",
          "Reset bộ đếm về 0 và phát ngay lập tức",
          "Gửi tín hiệu Jamming rồi tắt card Wi-Fi",
          "Tăng gấp đôi kích thước khung dữ liệu",
        ],
        answerIndex: 0,
        explanation: "Bẫy Mục 3: CSMA/CA tạm dừng (freeze) bộ đếm Backoff khi kênh bận để công bằng, không reset lại từ đầu.",
      },
    ],
  },
  {
    topic: "Ethernet và địa chỉ MAC",
    diagramKey: "ethernet_frame_mac",
    order: 8,
    inheritsFrom: "Đóng khung, CRC và CSMA/CD.",
    contextIntro:
      "Ethernet là công nghệ mạng LAN có dây thống trị thế giới suốt nhiều thập kỷ, và mỗi card mạng đều mang một dấu vân tay riêng là <strong>địa chỉ MAC 48-bit</strong>. Chuyên đề này bóc tách cấu trúc khung Ethernet II (tối thiểu 64 B, tối đa 1518 B) và cách phân biệt nhanh MAC Unicast, Multicast, Broadcast. Nắm chắc bài học giúp bạn xử lý tức thì các câu hỏi nhận diện MAC và mã EtherType.",
    corePrinciples: [
      "Khung Ethernet II chuẩn gồm: Dest MAC (6 B) + Src MAC (6 B) + EtherType (2 B, ví dụ <code>0x0800</code> = IPv4, <code>0x0806</code> = ARP, <code>0x86DD</code> = IPv6) + Payload (46–1500 byte) + FCS/CRC-32 (4 B). Preamble (7 B) + SFD (1 B) thuộc phần đồng bộ tầng Vật lý đứng trước khung.",
      "Phân loại địa chỉ MAC 48-bit dựa vào <strong>bit thấp nhất (LSB) của byte đầu tiên</strong>: bit này bằng <code>0</code> (chữ số hex thứ 2 là chẵn: 0,2,4,6,8,A,C,E) là <strong>Unicast</strong>; bằng <code>1</code> (hex thứ 2 lẻ) là <strong>Multicast</strong>; toàn <code>FF:FF:FF:FF:FF:FF</code> là <strong>Broadcast</strong>. Địa chỉ MAC nguồn luôn phải là Unicast.",
      "Ethernet cung cấp dịch vụ tầng liên kết không kết nối và không tin cậy (không tự truyền lại khung hỏng CRC — độ tin cậy do tầng Giao vận TCP lo).",
      "Trong LAN, ARP phân giải IP → MAC bằng cách gửi gói ARP Request dạng Broadcast (<code>FF:FF:FF:FF:FF:FF</code>) và nhận ARP Reply dạng Unicast.",
    ],
    quickFormulas:
      "<p><strong>Mẹo nhận diện MAC trong 3 giây (nhìn ký tự Hex thứ 2 của byte đầu):</strong></p>" +
      "<ul><li><code>4<strong>A</strong>:30:...</code> → <code>A</code> (10, chẵn) ⇒ <strong>Unicast</strong></li>" +
      "<li><code>4<strong>7</strong>:20:...</code> → <code>7</code> (lẻ) ⇒ <strong>Multicast</strong></li>" +
      "<li><code>FF:FF:FF:FF:FF:FF</code> ⇒ <strong>Broadcast</strong></li></ul>" +
      "<p><strong>Kích thước khung Ethernet:</strong> Tối thiểu $64\\text{ B}$ (Payload $46\\text{ B}$), tối đa $1518\\text{ B}$ (Payload $1500\\text{ B}$, chưa tính tag VLAN 4 B).</p>",
    examTraps: [
      "Nhầm bit đầu tiên (MSB) với bit thấp nhất (LSB) của byte đầu khi xét Unicast/Multicast — phải nhìn chữ số Hex <strong>thứ hai</strong> của byte đầu.",
      "Nhầm cáp thẳng vs cáp chéo (trên thiết bị cũ không có Auto-MDIX: cùng loại dùng cáp chéo, khác loại dùng cáp thẳng).",
    ],
    quickChecks: [
      {
        question: "Áp dụng mẹo 3 giây ở Mục 2: Hai địa chỉ MAC <code>4A:30:10:21:10:1A</code> và <code>47:20:1B:2E:08:EE</code> lần lượt thuộc loại nào?",
        options: [
          "Multicast và Unicast",
          "Unicast và Multicast",
          "Cả hai đều là Unicast",
          "Unicast và Broadcast",
        ],
        answerIndex: 1,
        explanation: "Nhìn ký tự Hex thứ 2 của byte đầu: <code>A</code> (=10, chẵn) ⇒ Unicast; <code>7</code> (lẻ) ⇒ Multicast.",
      },
      {
        question: "Giá trị trường EtherType <code>0x0800</code> trong khung Ethernet II cho biết phần tải bên trong là gói tin của giao thức nào?",
        options: ["ARP", "IPv4", "IPv6", "STP"],
        answerIndex: 1,
        explanation: "Mục 1 nêu rõ: <code>0x0800</code> = IPv4, <code>0x0806</code> = ARP, <code>0x86DD</code> = IPv6.",
      },
    ],
  },
  {
    topic: "Switch và chuyển mạch LAN",
    diagramKey: "switch_vlan_trunk",
    order: 9,
    inheritsFrom: "Ethernet, địa chỉ MAC và thiết bị tầng 2.",
    contextIntro:
      "Thay vì dùng Hub làm mọi máy cùng tranh chấp chung một miền xung đột, mạng LAN hiện đại đặt <strong>Switch tầng 2</strong> ở trung tâm để chuyển khung riêng tới đúng cổng đích. Hiểu rõ cách Switch tự động <em>học bảng MAC</em>, khi nào Forward/Filter/Flood và sự khác nhau với Hub/Router là kiến thức cốt lõi cho cả thi lý thuyết lẫn cấu hình mạng thực tế.",
    corePrinciples: [
      "3 chức năng cốt lõi của Switch tầng 2 / Transparent Bridge: (1) Học địa chỉ MAC (Learning — dựa vào <strong>MAC nguồn</strong> và cổng vào của khung), (2) Chuyển tiếp/Lọc khung (Forwarding/Filtering — dựa vào <strong>MAC đích</strong> tra bảng MAC), (3) Tránh vòng lặp (Loop avoidance bằng STP).",
      "Xử lý khung tại Switch: Nếu MAC đích có trong bảng và khác cổng vào → gửi duy nhất ra cổng đích (Forward); cùng cổng vào → lọc bỏ (Filter); chưa có trong bảng (Unknown Unicast) hoặc là Broadcast (<code>FF:FF:FF:FF:FF:FF</code>) → phát tràn (Flood) ra mọi cổng trừ cổng vào.",
      "Chế độ chuyển tiếp Store-and-Forward nhận trọn khung và kiểm tra FCS/CRC trước khi chuyển tiếp nên loại bỏ khung lỗi (khác Cut-through đọc sớm MAC đích). Switch chia mỗi cổng thành 1 <strong>miền xung đột riêng</strong>, nhưng tất cả cổng (khi chưa chia VLAN) vẫn thuộc chung <strong>1 miền quảng bá</strong>.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thiết bị trung tâm ($k$ máy)</th><th>Số miền xung đột</th><th>Số miền quảng bá</th></tr></thead><tbody>" +
      "<tr><td>Hub ($k$ cổng)</td><td>$1$</td><td>$1$</td></tr>" +
      "<tr><td>Switch không VLAN ($k$ cổng)</td><td>$k$</td><td>$1$</td></tr>" +
      "<tr><td>Router ($k$ cổng nối $k$ mạng)</td><td>$k$</td><td>$k$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm Switch học bảng MAC bằng MAC đích — Switch luôn học bằng <strong>MAC nguồn</strong> và chuyển tiếp dựa vào <strong>MAC đích</strong>.",
      "Nhầm Switch tầng 2 có thể thay hoàn toàn Router — Switch tầng 2 không định tuyến liên mạng giữa các dải IP khác nhau và không ra Internet độc lập được.",
    ],
    quickChecks: [
      {
        question: "Theo bảng Mục 2: Một Switch tầng 2 không chia VLAN nối 8 máy tính vào 8 cổng riêng sẽ tạo ra bao nhiêu miền xung đột và bao nhiêu miền quảng bá?",
        options: [
          "$1$ miền xung đột, $1$ miền quảng bá",
          "$8$ miền xung đột, $1$ miền quảng bá",
          "$1$ miền xung đột, $8$ miền quảng bá",
          "$8$ miền xung đột, $8$ miền quảng bá",
        ],
        answerIndex: 1,
        explanation: "Mỗi cổng Switch là 1 miền xung đột riêng ($8$), nhưng khi chưa chia VLAN tất cả cổng thuộc chung $1$ miền quảng bá.",
      },
      {
        question: "Switch tầng 2 học ánh xạ địa chỉ MAC vào bảng chuyển mạch bằng trường nào của khung nhận được?",
        options: [
          "Địa chỉ MAC đích và cổng ra",
          "Địa chỉ MAC nguồn và cổng vào",
          "Địa chỉ IP nguồn và TTL",
          "Trường FCS cuối khung",
        ],
        answerIndex: 1,
        explanation: "Mục 1 & Mục 3: Switch luôn học bảng MAC bằng <strong>MAC nguồn + cổng vào</strong>, và tra bảng để chuyển tiếp bằng <strong>MAC đích</strong>.",
      },
    ],
  },
  {
    topic: "WLAN và VLAN",
    diagramKey: "switch_vlan_trunk",
    order: 10,
    inheritsFrom: "CSMA/CA và Switch tầng 2.",
    contextIntro:
      "Trong một doanh nghiệp, phòng Kế toán và phòng Khách có thể cắm chung vào một Switch nhưng lại cần tách biệt hoàn toàn lưu lượng broadcast và bảo mật — đó là lý do <strong>VLAN (802.1Q)</strong> ra đời. Song song đó, <strong>Wi-Fi (802.11)</strong> mang lại sự di động nhưng phải đối mặt với suy hao và truyền đa đường. Bài học giúp bạn nắm rõ quy tắc liên thông VLAN và đặc thù môi trường vô tuyến.",
    corePrinciples: [
      "VLAN (Virtual LAN — IEEE 802.1Q) chia một Switch vật lý thành nhiều mạng LAN logic tách biệt: cô lập miền quảng bá (giảm nhiễu broadcast), tăng cường bảo mật và linh hoạt gom nhóm người dùng không phụ thuộc vị trí vật lý.",
      "Mạng không dây Wi-Fi (IEEE 802.11) gồm chế độ Hạ tầng (Infrastructure — qua Access Point) và chế độ Ad-hoc (IBSS — các thiết bị giao tiếp trực tiếp không cần AP).",
      "Môi trường vô tuyến gặp suy hao theo khoảng cách, nhiễu đồng kênh và truyền đa đường (Multipath propagation — sóng phản xạ đến máy thu theo nhiều đường lệch pha gây mờ tín hiệu/giao thoa). Chỉ số SNR (Signal-to-Noise Ratio) đo tỉ lệ công suất tín hiệu trên công suất nhiễu nền: SNR càng lớn, kênh càng sạch và truyền được tốc độ càng cao.",
    ],
    quickFormulas:
      "<p><strong>Quy tắc VLAN:</strong> Mỗi VLAN tương ứng với <strong>1 miền quảng bá riêng</strong> và thường gắn với <strong>1 mạng con IP riêng</strong>; giao tiếp giữa hai VLAN khác nhau bắt buộc đi qua thiết bị Tầng 3 (Router / Switch L3).</p>",
    examTraps: [
      "Nghĩ rằng hai máy khác VLAN cắm trên cùng một Switch tầng 2 có thể ping thẳng nhau mà không cần Router/Switch L3.",
      "Nhầm chỉ số SNR thấp là tín hiệu sạch — SNR (Signal-to-Noise Ratio) càng <strong>cao</strong> thì tín hiệu càng nổi trội so với nhiễu nền và tốc độ truyền càng tốt.",
    ],
    quickChecks: [
      {
        question: "Theo quy tắc Mục 2, để hai máy tính thuộc hai VLAN khác nhau trên cùng một Switch tầng 2 giao tiếp được với nhau thì cần thiết bị nào?",
        options: [
          "Một Hub tầng 1",
          "Thiết bị Tầng 3 (Router hoặc Switch Layer 3)",
          "Một dây cáp chéo nối hai cổng Switch",
          "Không cần thêm gì, Switch tầng 2 tự chuyển thẳng",
        ],
        answerIndex: 1,
        explanation: "Mỗi VLAN là một miền quảng bá và mạng con IP tách biệt nên liên thông giữa các VLAN bắt buộc qua thiết bị Tầng 3.",
      },
      {
        question: "Mạng Wi-Fi mà các thiết bị giao tiếp trực tiếp không cần Access Point (AP) gọi là chế độ gì?",
        options: ["Infrastructure", "Ad-hoc (IBSS)", "VLAN Trunk", "Full Mesh có dây"],
        answerIndex: 1,
        explanation: "Mục 1 phân biệt: chế độ Hạ tầng (Infrastructure) dùng AP, còn chế độ Ad-hoc (IBSS) kết nối trực tiếp không cần AP.",
      },
    ],
  },
];
