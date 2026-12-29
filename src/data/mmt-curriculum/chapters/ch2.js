/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 5 (7 chuyên đề).
 * Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ (chuẩn đề cương ôn thi — bỏ HDLC/PPP/Nhồi bit/VLAN).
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
    topic: "Phát hiện và sửa lỗi",
    order: 2,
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
    order: 3,
    inheritsFrom: "Phát hiện lỗi khối và phép toán modulo-2 (XOR).",
    contextIntro:
      "Bit chẵn lẻ đơn giản (Parity) bỏ lọt hoàn toàn các lỗi chẵn bit, nên mạng thực tế cần những mã kiểm tra mạnh mẽ hơn như <strong>CRC</strong> (ở tầng Liên kết — Ethernet) và <strong>Internet Checksum</strong> (ở IP/TCP/UDP). Cả hai đều dựa trên phép toán nhị phân cực nhanh cho phần cứng/phần mềm. Sau bài học, bạn sẽ nắm chắc 3 bước chia XOR tìm FCS và mẹo kiểm tra tính hợp lệ ở bên nhận.",
    corePrinciples: [
      "CRC (Cyclic Redundancy Check) dùng phép chia đa thức modulo-2 (không nhớ, cộng/trừ đều là XOR). Đa thức sinh $G(x)$ bậc $r$ (độ dài $r+1$ bit) <strong>phải có hệ số cao nhất ($x^r$) và hệ số hằng ($1$) đều bằng 1</strong>. Từ mã hợp lệ thỏa mãn $C(x) \\bmod G(x) = 0$.",
      "Tại bên nhận, chia toàn bộ từ mã nhận được cho $G(x)$: nếu phần dư (syndrome) bằng 0 thì chấp nhận; khác 0 thì chắc chắn có lỗi và hủy khung. <strong>Lỗi $E(x)$ KHÔNG bị phát hiện khi và chỉ khi $E(x)$ chia hết cho $G(x)$</strong>.",
      "So sánh đa thức sinh bậc 3 (Slide 38 ch02.pptx): cả <code>1011</code> ($x^3+x+1$) và <code>1001</code> ($x^3+1$) đều tạo 3 bit CRC; tuy nhiên <code>1001</code> phân tích được thành $(x+1)(x^2+x+1)$ nên bỏ lọt một số mẫu lỗi chia hết cho nhân tử đơn giản, còn <strong><code>1011</code> (bất khả quy) phát hiện lỗi tốt hơn</strong>.",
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
    order: 4,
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
    order: 5,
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
      "<tr><td>Pure ALOHA</td><td>$T_{fr} = L/R$; <strong>Thời gian dễ va chạm $T_v = 2T_{fr}$</strong>; $S = G e^{-2G}$ (max $18{,}4\\%$)</td></tr>" +
      "<tr><td>Slotted ALOHA</td><td><strong>Thời gian dễ va chạm $T_v = T_{fr}$</strong>; $S = G e^{-G}$ (max $36{,}8\\%$)</td></tr>" +
      "<tr><td>Khung tối thiểu CSMA/CD</td><td>$L_{min} = 2 \\cdot R \\cdot T_p$ (đảm bảo phát hiện xung đột trước khi gửi xong)</td></tr>" +
      "<tr><td>Backoff lần xung đột thứ $K$</td><td>Bốc ngẫu nhiên $R \\in \\{0, 1, \\dots, 2^K - 1\\}$, chờ $T_B = R \\times T_{slot}$</td></tr>" +
      "</tbody></table>" +
      "<p><strong>Ví dụ Slide 66–67 ch02.pptx:</strong> Khung $200\\text{ bit}$, băng thông $200\\text{ kbps} \\Rightarrow T_{fr} = 1\\text{ ms}$, thời gian dễ va chạm Pure ALOHA $= 2T_{fr} = 2\\text{ ms}$.</p>",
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
    order: 6,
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
    order: 7,
    inheritsFrom: "Ethernet, địa chỉ MAC và thiết bị tầng 1–2.",
    contextIntro:
      "Để kết nối nhiều máy tính thành một mạng LAN hiệu quả, ta cần chọn đúng thiết bị ở tầng Vật lý và tầng Liên kết Dữ liệu: <strong>NIC, Repeater, Hub, Access Point (AP) và Switch</strong>. Nắm rõ cách Switch tự động <em>học bảng MAC nguồn</em>, chuyển tiếp theo <em>MAC đích</em> và tách miền xung đột giúp bạn trả lời chắc chắn mọi câu hỏi phân biệt thiết bị.",
    corePrinciples: [
      "Tổng hợp thiết bị mạng tầng 1–2: <strong>NIC</strong> (card mạng giao tiếp vật lý, mang địa chỉ MAC 48-bit), <strong>Repeater</strong> (Tầng 1, khuếch đại tín hiệu điện/quang kéo dài cự ly), <strong>Hub</strong> (Tầng 1, repeater nhiều cổng — toàn bộ cổng chung 1 miền xung đột và 1 miền quảng bá), <strong>Access Point (AP)</strong> (cầu nối chuyển khung giữa mạng không dây Wi-Fi CSMA/CA và mạng LAN có dây), <strong>Bridge / Switch</strong> (Tầng 2, học bảng MAC và chuyển khung đúng cổng).",
      "3 chức năng cốt lõi của Switch tầng 2: (1) Học địa chỉ MAC (Learning — dựa vào <strong>MAC nguồn</strong> và cổng vào của khung), (2) Chuyển tiếp/Lọc khung (Forwarding/Filtering — dựa vào <strong>MAC đích</strong> tra bảng MAC), (3) Tránh vòng lặp.",
      "Xử lý khung tại Switch: Nếu MAC đích có trong bảng và khác cổng vào → gửi duy nhất ra cổng đích (Forward); cùng cổng vào → lọc bỏ (Filter); chưa có trong bảng (Unknown Unicast) hoặc là Broadcast (<code>FF:FF:FF:FF:FF:FF</code>) → phát tràn (Flood) ra mọi cổng trừ cổng vào. Mỗi cổng Switch là 1 <strong>miền xung đột riêng</strong>, nhưng tất cả cổng vẫn chung <strong>1 miền quảng bá</strong>.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Thiết bị trung tâm ($k$ cổng)</th><th>Tầng OSI</th><th>Số miền xung đột</th><th>Số miền quảng bá</th></tr></thead><tbody>" +
      "<tr><td>Repeater / Hub ($k$ cổng)</td><td>Tầng 1</td><td>$1$</td><td>$1$</td></tr>" +
      "<tr><td>Switch ($k$ cổng)</td><td>Tầng 2</td><td>$k$</td><td>$1$</td></tr>" +
      "<tr><td>Router ($k$ cổng nối $k$ mạng)</td><td>Tầng 3</td><td>$k$</td><td>$k$</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm Switch học bảng MAC bằng MAC đích — Switch luôn học bằng <strong>MAC nguồn</strong> và chuyển tiếp dựa vào <strong>MAC đích</strong>.",
      "Nhầm Repeater/Hub đọc được địa chỉ MAC — chỉ Bridge/Switch/AP (Tầng 2) mới xử lý địa chỉ MAC và Frame; Repeater/Hub chỉ khuếch đại/lặp lại tín hiệu bit.",
    ],
    quickChecks: [
      {
        question: "Theo bảng Mục 2: Một Switch tầng 2 nối 8 máy tính vào 8 cổng riêng sẽ tạo ra bao nhiêu miền xung đột và bao nhiêu miền quảng bá?",
        options: [
          "$1$ miền xung đột, $1$ miền quảng bá",
          "$8$ miền xung đột, $1$ miền quảng bá",
          "$1$ miền xung đột, $8$ miền quảng bá",
          "$8$ miền xung đột, $8$ miền quảng bá",
        ],
        answerIndex: 1,
        explanation: "Mỗi cổng Switch là 1 miền xung đột riêng ($8$), nhưng tất cả cổng vẫn thuộc chung $1$ miền quảng bá.",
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
        explanation: "Switch luôn học bảng MAC bằng <strong>MAC nguồn + cổng vào</strong>, và tra bảng để chuyển tiếp bằng <strong>MAC đích</strong>.",
      },
    ],
  },
];
