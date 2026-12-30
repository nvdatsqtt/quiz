/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 5 (9 chuyên đề).
 * Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ (bao gồm Đóng khung/nhồi bit-byte & WLAN/VLAN theo 54 câu chuẩn Layer 2).
 */

export const CH2_TOPICS = [
  {
    "topic": "Tổng quan tầng liên kết",
    "order": 1,
    "inheritsFrom": "Chương 1: Đóng gói Frame và truyền thông giữa các nút kề nhau.",
    "contextIntro": "Để một gói tin đi xuyên qua Internet, nó phải vượt qua từng chặng kết nối vật lý liền kề như PC → Switch → Router. <strong>Tầng Liên kết Dữ liệu</strong> đảm nhiệm đúng phạm vi <em>hop-to-hop</em> đó bằng cách đóng gói bit thành khung (Frame) và kiểm soát truy cập đường truyền chung. Học xong bài này, bạn sẽ nắm vai trò hai lớp con LLC và MAC theo chuẩn IEEE 802.",
    "corePrinciples": [
      "Phạm vi của Tầng Liên kết Dữ liệu là truyền khung (Frame) giữa hai nút kề nhau (node-to-node / hop-to-hop) trên cùng một liên kết vật lý hoặc mạng LAN.",
      "<strong>Đối chiếu đầu cuối truyền thông của 4 tầng (Câu 1 — 54 câu chuẩn Layer 2):</strong> Liên kết dữ liệu = <strong>nút với nút</strong> (node-to-node); Tầng Mạng = <strong>host với host</strong>; Tầng Giao vận = <strong>tiến trình với tiến trình</strong> (process-to-process); Tầng Ứng dụng = <strong>ứng dụng với ứng dụng</strong> (application-to-application).",
      "Ủy ban IEEE 802 chia tầng Liên kết Dữ liệu thành 2 lớp con: LLC (Logical Link Control — giao tiếp với tầng Mạng, điều khiển luồng/lỗi logic) và MAC (Media Access Control — định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền chung).",
      "Đóng dữ liệu thành các khung có kích thước hữu hạn giúp đồng bộ ranh giới khung, phát hiện lỗi cục bộ nhanh và tránh phải truyền lại toàn bộ thông điệp lớn khi hỏng 1 bit.",
      "<strong>Địa chỉ IP gắn với giao diện mạng:</strong> Địa chỉ IP không gắn cố định với toàn bộ thiết bị mà gắn với <strong>từng giao diện mạng</strong> (interface). Vì vậy, một router có nhiều giao diện thường có nhiều địa chỉ IP, mỗi giao diện kết nối tới một <strong>liên kết hoặc mạng con khác nhau</strong> và nhận địa chỉ thuộc mạng con tương ứng."
    ],
    "quickFormulas": "<p><strong>Cấu trúc 2 lớp con IEEE 802:</strong> Tầng Mạng ↕ <code>LLC (802.2)</code> ↕ <code>MAC (802.3 / 802.11)</code> ↕ Tầng Vật lý.</p>",
    "examTraps": [
      "Nhầm phạm vi Tầng Liên kết (hop-to-hop giữa hai nút liền kề) với Tầng Mạng (host-to-host qua nhiều router).",
      "Nhầm lớp con LLC (giao tiếp tầng Mạng, điều khiển logic) với lớp con MAC (địa chỉ vật lý 48-bit và điều khiển truy cập môi trường truyền).",
      "Cho rằng router chỉ có một địa chỉ IP duy nhất; thực tế mỗi giao diện của router thường có một địa chỉ IP riêng thuộc liên kết hoặc mạng con mà giao diện đó kết nối."
    ],
    "quickChecks": [
      {
        "question": "Theo IEEE 802 (Mục 1–2), Tầng Liên kết Dữ liệu được chia thành hai lớp con nào?",
        "options": [
          "TCP và UDP",
          "LLC và MAC",
          "IP và ARP",
          "HDLC và PPP"
        ],
        "answerIndex": 1,
        "explanation": "IEEE 802 chia Tầng Liên kết thành lớp con trên LLC (802.2) và lớp con dưới MAC (802.3/802.11)."
      },
      {
        "question": "Phạm vi truyền thông chính của Tầng Liên kết Dữ liệu là gì?",
        "options": [
          "Giữa hai tiến trình trên hai máy khác mạng",
          "Giữa hai nút kề nhau (hop-to-hop) trên cùng một liên kết vật lý/LAN",
          "Định tuyến qua nhiều hệ tự trị AS trên Internet",
          "Mã hóa dữ liệu người dùng cuối ở trình duyệt"
        ],
        "answerIndex": 1,
        "explanation": "Tầng Liên kết chỉ chuyển Frame giữa hai nút kề nhau (node-to-node / hop-to-hop)."
      }
    ]
  },
  {
    "topic": "Đóng khung và nhồi bit/byte",
    "diagramKey": "bit_stuffing_flow",
    "images": [
      {
        "url": "/images/questions/mmt/bit_stuffing_diagram.webp",
        "caption": "Minh họa chèn bit 0 sau mỗi 5 bit 1 liên tiếp (Bit Stuffing)",
        "placement": "question"
      }
    ],
    "order": 2,
    "inheritsFrom": "Tổng quan tầng liên kết và ranh giới khung.",
    "contextIntro": "Trên dây dẫn, mọi thứ chỉ là một dòng bit 0 và 1 liên tục — vậy làm sao máy nhận biết được đâu là điểm bắt đầu và kết thúc của một khung dữ liệu? Người ta dùng cờ đánh dấu <code>01111110</code>, nhưng dữ liệu người dùng có thể tình cờ chứa y hệt chuỗi cờ đó. Kỹ thuật <strong>nhồi bit / nhồi byte (Stuffing)</strong> ra đời để giải quyết triệt để sự nhầm lẫn này, đồng thời việc chia dữ liệu thành <strong>khung nhỏ</strong> giúp khi có lỗi chỉ phải truyền lại phần bị lỗi.",
    "corePrinciples": [
      "Chia dữ liệu mạng thành nhiều khung nhỏ thay vì một khung lớn để khi có lỗi chỉ phải truyền lại khung nhỏ bị lỗi (giảm dữ liệu truyền lại và thời gian chiếm dụng đường truyền).",
      "Đóng khung hướng ký tự (Byte-oriented) dùng byte đặc biệt FLAG và ESC: mỗi khi trong dữ liệu xuất hiện byte trùng FLAG hoặc ESC, bên gửi chèn thêm 1 byte ESC ngay trước nó (Byte stuffing). Cách này gắn với bảng mã/byte cố định nên kém linh hoạt với dữ liệu nhị phân tự do ngày nay.",
      "Đóng khung hướng bit (Bit-oriented, điển hình là HDLC) dùng chuỗi cờ 8-bit <code>01111110</code> (bit đầu và cuối bằng 0, ở giữa là 6 bit 1 liên tiếp) đánh dấu đầu và cuối khung.",
      "Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ thấy <strong>5 bit 1 liên tiếp</strong> thì bên gửi tự động chèn thêm <strong>1 bit 0</strong> để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì loại bỏ bit 0 chèn đó để khôi phục dữ liệu gốc.",
      "<strong>3 loại khung HDLC (MMT.pdf Hình 4.8):</strong> Mỗi khung <strong>HDLC</strong> chứa tối đa <strong>6 trường</strong>: <code>Flag</code> (8b <code>01111110</code>), <code>Address</code>, <code>Control</code>, <code>Information</code> (vắng mặt ở S-frame), <code>FCS</code> (CRC-16/32) và <code>Flag</code> kết thúc. Phân biệt qua các bit đầu trường Control (8 bit chuẩn): <strong>I-frame</strong> (bit đầu <code>0</code> — mang dữ liệu người dùng, chứa 3 bit <code>N(S)</code>, bit <code>P/F</code> và 3 bit <code>N(R)</code>); <strong>S-frame</strong> (2 bit đầu <code>10</code> — điều khiển luồng/lỗi <code>RR/RNR/REJ/SREJ</code>, không mang dữ liệu); <strong>U-frame</strong> (2 bit đầu <code>11</code> — quản lý và thiết lập/ngắt liên kết, không đánh số).",
      "<strong>Giao thức PPP (Point-to-Point Protocol):</strong> Đóng khung hướng byte (cờ <code>01111110</code>, trường <code>Address</code> cố định <code>11111111</code>, <code>Control</code> cố định <code>00000011</code>, byte thoát <code>ESC = 01111101</code>), gồm <strong>LCP</strong> (Link Control Protocol — thiết lập/cấu hình liên kết), xác thực (<strong>PAP</strong> gửi mật khẩu rõ 2 bước; <strong>CHAP</strong> xác thực thách thức 3 bước an toàn hơn) và <strong>NCP</strong> (Network Control Protocol như IPCP cấu hình IP tầng 3). Đặc biệt, <strong>PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung</strong> (chỉ phát hiện lỗi bằng FCS rồi hủy khung lỗi)."
    ],
    "quickFormulas": "<p><strong>Mẹo nhồi / giải nhồi bit nhanh (cờ <code>01111110</code>):</strong></p><ul><li><strong>Nhồi bit (Gửi):</strong> Quét từ trái sang phải, đếm đủ <code>11111</code> → chèn ngay <code>0</code> phía sau, rồi đếm lại từ 0.</li><li><strong>Giải nhồi (Nhận):</strong> Gặp <code>111110</code> → bỏ đúng bit <code>0</code> ngay sau 5 bit 1 đó.</li><li><strong>Nhồi byte (Byte stuffing):</strong> Gặp byte <code>FLAG</code> hoặc <code>ESC</code> trong dữ liệu → chèn thêm 1 byte <code>ESC</code> phía trước.</li></ul><table><thead><tr><th>Khung HDLC</th><th>Bit đầu Control</th><th>Chức năng chính</th></tr></thead><tbody><tr><td><strong>I-frame</strong></td><td><code>0</code></td><td>Truyền dữ liệu + <code>N(S), P/F, N(R)</code></td></tr><tr><td><strong>S-frame</strong></td><td><code>10</code></td><td>Điều khiển luồng/lỗi (<code>RR/RNR/REJ/SREJ</code>) + <code>N(R)</code></td></tr><tr><td><strong>U-frame</strong></td><td><code>11</code></td><td>Quản trị phiên/liên kết (không đánh số)</td></tr></tbody></table>",
    "examTraps": [
      "Quên chèn bit 0 ngay cả khi sau 5 bit 1 vốn đã là bit 0 (quy tắc HDLC luôn chèn 0 sau MỌI cụm 5 bit 1 liên tiếp, ví dụ <code>111110</code> phải biến thành <code>1111100</code>!).",
      "Nhồi nhầm vào cả phần cờ đầu/cuối <code>01111110</code> — chỉ nhồi phần dữ liệu, gắn cờ sau cùng.",
      "Nhầm PPP có cơ chế kiểm soát luồng và truyền lại khung theo số thứ tự như HDLC — theo MMT.pdf Mục 4.3.2, PPP <strong>không cung cấp kiểm soát luồng và không đánh số thứ tự</strong>."
    ],
    "quickChecks": [
      {
        "question": "Áp dụng quy tắc nhồi bit HDLC cho chuỗi dữ liệu <code>01111110</code> (chưa gắn cờ), kết quả thu được là gì?",
        "options": [
          "<code>01111110</code>",
          "<code>011111010</code>",
          "<code>011110110</code>",
          "<code>011111100</code>"
        ],
        "answerIndex": 1,
        "explanation": "Gặp đúng 5 bit 1 liên tiếp (<code>011111</code>) → chèn ngay 1 bit <code>0</code> phía sau rồi giữ tiếp <code>10</code> ⇒ <code>011111010</code>."
      },
      {
        "question": "Trong nhồi bit HDLC, nếu dữ liệu có đoạn <code>111110</code> thì bên gửi xử lý thế nào?",
        "options": [
          "Giữ nguyên <code>111110</code> vì đã có sẵn bit 0 phía sau",
          "Vẫn bắt buộc chèn thêm một bit <code>0</code> thành <code>1111100</code>",
          "Xóa bớt một bit 1 thành <code>11110</code>",
          "Đảo toàn bộ bit thành <code>000001</code>"
        ],
        "answerIndex": 1,
        "explanation": "Quy tắc HDLC luôn chèn bit 0 sau MỌI cụm 5 bit 1 liên tiếp để bên nhận giải nhồi không bị mất bit 0 gốc."
      }
    ]
  },
  {
    "topic": "Phát hiện và sửa lỗi",
    "order": 3,
    "inheritsFrom": "Truyền bit qua kênh có nhiễu.",
    "contextIntro": "Nhiễu điện từ và suy hao luôn có thể làm lật bit từ 0 thành 1 (hoặc ngược lại) khi khung di chuyển qua cáp/sóng. Thay vì tin mù quáng vào dữ liệu nhận được, tầng Liên kết thêm các <strong>bit dư thừa</strong> để máy nhận phát hiện hoặc tự sửa sai. Học xong bài này, bạn sẽ tính thành thạo khoảng cách Hamming $d_{min}$ và xác định ngay số bit tối đa phát hiện được ($t$) hoặc sửa được ($s$).",
    "corePrinciples": [
      "Lỗi đơn bit (Single-bit error) chỉ có đúng 1 bit bị đảo; Lỗi cụm (Burst error) có từ 2 bit trở lên bị đảo trong cùng một đơn vị dữ liệu (độ dài lỗi cụm tính từ bit lỗi đầu tiên đến bit lỗi cuối cùng).",
      "Phát hiện lỗi (Error Detection) chỉ biết khung bị hỏng để hủy và yêu cầu truyền lại (ARQ); Sửa lỗi hướng tới (FEC — Forward Error Correction) tự tính toán khôi phục bit lỗi tại máy nhận mà không cần truyền lại (cần nhiều bit dư thừa hơn).",
      "Mã khối $C(n, k)$ biến khối dữ liệu $k$ bit thành từ mã $n$ bit ($2^k$ từ mã hợp lệ trên tổng $2^n$ tổ hợp). Mã khối tuyến tính có tính chất đặc trưng: phép XOR hai từ mã hợp lệ bất kỳ luôn cho ra một từ mã hợp lệ khác (nên $d_{min}$ bằng trọng số Hamming nhỏ nhất của các từ mã khác 0).",
      "Bit chẵn lẻ (Parity đơn giản, $n = k+1, d_{min} = 2$) đảm bảo phát hiện mọi lỗi có <strong>số lẻ bit bị sai</strong>, nhưng bỏ lọt mọi lỗi có số chẵn bit bị sai.",
      "<strong>Parity hai chiều (2D Parity):</strong> Dữ liệu được xếp thành các hàng, thêm một bit parity cho <strong>mỗi hàng</strong> và một bit parity cho <strong>mỗi cột</strong> (kèm bit parity góc). Bên nhận tính lại parity hàng/cột: <strong>1 bit lỗi</strong> làm đúng một hàng và một cột sai parity, giao điểm của chúng xác định vị trí lỗi nên <strong>sửa được</strong> ($d_{min}=4$, phát hiện tối đa 3 bit lỗi). Nếu <strong>nhiều bit lỗi nằm trên cùng một hàng</strong>: 2 bit lỗi làm parity hàng vẫn đúng nhưng 2 cột sai, còn 3 bit lỗi làm hàng đó và 3 cột sai; cả hai trường hợp đều <strong>phát hiện được nhưng không sửa chắc chắn được</strong> vì không xác định duy nhất được vị trí/hàng chứa lỗi. Riêng 4 bit lỗi tạo thành bốn góc của một hình chữ nhật làm mọi parity hàng/cột đều đúng nên không phát hiện được.",
      "<strong>Checksum 16-bit (Internet Checksum):</strong> Dữ liệu được chia thành các từ 16-bit rồi cộng theo số học <strong>bù 1</strong> (carry tràn ra ngoài được cộng vòng lại vào bit thấp nhất); checksum là phần bù 1 của tổng này và được gửi kèm dữ liệu. Bên nhận cộng bù 1 toàn bộ các từ dữ liệu cùng checksum: kết quả bằng <code>0xFFFF</code> (tổng bù bằng 0) thì coi như không lỗi, ngược lại khung bị hỏng. Checksum chỉ dựa trên <strong>tổng</strong> nên không phát hiện được <strong>lỗi bù trừ</strong>: một từ tăng $+k$ đồng thời một từ khác giảm $-k$ làm tổng không đổi; tương tự, hoán vị vị trí các từ cũng không làm thay đổi checksum."
    ],
    "quickFormulas": "<table><thead><tr><th>Đại lượng</th><th>Công thức chuẩn</th></tr></thead><tbody><tr><td>Khoảng cách Hamming $d(x, y)$</td><td>Số vị trí bit khác nhau $=$ số bit 1 trong $x \\oplus y$</td></tr><tr><td>Phát hiện tối đa $t$ bit lỗi</td><td>$t = d_{min} - 1 \\iff d_{min} \\ge t + 1$</td></tr><tr><td>Sửa tối đa $s$ bit lỗi</td><td>$s = \\lfloor (d_{min} - 1) / 2 \\rfloor \\iff d_{min} \\ge 2s + 1$</td></tr><tr><td>Parity chẵn (Even parity)</td><td>Chọn bit parity sao cho tổng số bit <code>1</code> là <strong>số chẵn</strong></td></tr></tbody></table><br><strong>Checksum 16-bit:</strong> $C=\\sim\\left(\\sum_i W_i\\right)$ với phép cộng bù 1 và carry vòng; kiểm tra: $\\sum_i W_i + C = \\text{0xFFFF}$.",
    "examTraps": [
      "Nhầm $d_{min} = 4$ sửa được 2 bit — thực tế $\\lfloor(4-1)/2\\rfloor = 1$ bit (chỉ sửa được 2 bit khi $d_{min} \\ge 5$!).",
      "Quên rằng nếu lỗi biến từ mã hợp lệ này thành một từ mã hợp lệ khác (ví dụ lỗi 2 bit trên mã $d_{min}=2$), bộ giải mã sẽ chấp nhận nhầm là không có lỗi.",
      "Parity hai chiều sửa được 1 bit lỗi, nhưng 2–3 bit lỗi trên cùng một hàng chỉ phát hiện được chứ không sửa được vì không xác định duy nhất vị trí lỗi.",
      "Checksum đúng không có nghĩa dữ liệu chắc chắn đúng: lỗi $+k$ ở một từ và $-k$ ở từ khác triệt tiêu nhau trong tổng nên checksum vẫn hợp lệ."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo công thức Mục 2: Một mã khối có $d_{min} = 4$ đảm bảo phát hiện tối đa mấy bit lỗi và sửa tối đa mấy bit lỗi?",
        "options": [
          "Phát hiện $4$ bit, sửa $2$ bit",
          "Phát hiện $3$ bit, sửa $1$ bit",
          "Phát hiện $3$ bit, sửa $2$ bit",
          "Phát hiện $2$ bit, sửa $1$ bit"
        ],
        "answerIndex": 1,
        "explanation": "Áp dụng công thức: phát hiện $t = d_{min} - 1 = 3$ bit; sửa $s = \\lfloor(4-1)/2\\rfloor = 1$ bit."
      },
      {
        "question": "Khoảng cách Hamming giữa hai từ mã <code>10101</code> và <code>11110</code> bằng bao nhiêu?",
        "options": [
          "$2$",
          "$3$",
          "$4$",
          "$5$"
        ],
        "answerIndex": 1,
        "explanation": "XOR hai chuỗi: <code>10101 ⊕ 11110 = 01011</code> có đúng $3$ bit 1 ⇒ khoảng cách Hamming bằng $3$."
      }
    ]
  },
  {
    "topic": "CRC và checksum",
    "diagramKey": "crc_division_flow",
    "order": 4,
    "inheritsFrom": "Phát hiện lỗi khối và phép toán modulo-2 (XOR).",
    "contextIntro": "Bit chẵn lẻ đơn giản (Parity) bỏ lọt hoàn toàn các lỗi chẵn bit, nên mạng thực tế cần những mã kiểm tra mạnh mẽ hơn như <strong>CRC</strong> (ở tầng Liên kết — Ethernet) và <strong>Internet Checksum</strong> (ở IP/TCP/UDP). Cả hai đều dựa trên phép toán nhị phân cực nhanh cho phần cứng/phần mềm. Sau bài học, bạn sẽ nắm chắc 3 bước chia XOR tìm FCS và mẹo kiểm tra tính hợp lệ ở bên nhận.",
    "corePrinciples": [
      "CRC (Cyclic Redundancy Check) dùng phép chia đa thức modulo-2 (không nhớ, cộng/trừ đều là XOR). Đa thức sinh $G(x)$ bậc $r$ (độ dài $r+1$ bit) <strong>phải có hệ số cao nhất ($x^r$) và hệ số hằng ($1$) đều bằng 1</strong>. Từ mã hợp lệ thỏa mãn $C(x) \\bmod G(x) = 0$.",
      "Tại bên nhận, chia toàn bộ từ mã nhận được cho $G(x)$: nếu phần dư (syndrome) bằng 0 thì chấp nhận; khác 0 thì chắc chắn có lỗi và hủy khung. <strong>Lỗi $E(x)$ KHÔNG bị phát hiện khi và chỉ khi $E(x)$ chia hết cho $G(x)$</strong>.",
      "So sánh đa thức sinh bậc 3 (Slide 38 ch02.pptx): cả <code>1011</code> ($x^3+x+1$) và <code>1001</code> ($x^3+1$) đều tạo 3 bit CRC; tuy nhiên <code>1001</code> phân tích được thành $(x+1)(x^2+x+1)$ nên bỏ lọt một số mẫu lỗi chia hết cho nhân tử đơn giản, còn <strong><code>1011</code> (bất khả quy) phát hiện lỗi tốt hơn</strong>.",
      "Internet Checksum dùng phép cộng bù 1 (1's complement): bên gửi cộng tất cả các từ (có nhớ vòng — wrap-around carry) rồi lấy đảo bit (bù 1). Bên nhận cộng tất cả các từ kèm Checksum: nếu kết quả toàn bit <code>1</code> (đảo lại bằng <code>0</code>) thì hợp lệ.",
      "<strong>Phát hiện lỗi lẻ bit:</strong> Nếu đa thức sinh $G(x)$ chứa nhân tử $(x+1)$, tương đương $G(1)=0$ hay $G(x)$ có <strong>số chẵn hệ số bằng 1</strong>, thì CRC phát hiện <strong>mọi lỗi có số lẻ bit sai</strong>. Thật vậy, đa thức lỗi $E(x)$ có trọng số lẻ thỏa mãn $E(1)=1$ trong modulo-2 nên không chia hết cho $(x+1)$, do đó cũng không chia hết cho $G(x)$.",
      "<strong>Phát hiện lỗi cụm (burst error):</strong> CRC với đa thức sinh bậc $r$ (hệ số $x^r$ và $1$ bằng 1) <strong>đảm bảo phát hiện 100% mọi lỗi cụm có độ dài $L \\le r$</strong> (độ dài tính từ bit sai đầu tiên đến bit sai cuối cùng). Với lỗi cụm có độ dài đúng <strong>$L = r + 1$</strong>, xác suất bỏ lọt là <strong>$2^{-(r-1)}$</strong> (do bit đầu và cuối cụm luôn bằng 1 nên chỉ có $r-1$ bit giữa biến thiên); còn với <strong>$L > r + 1$</strong>, xác suất bỏ lọt là <strong>$2^{-r}$</strong>.",
      "<strong>4 điều kiện phát hiện lỗi của $G(x)$ bậc $r$:</strong> (1) Mọi lỗi đơn bit $E(x) = x^i$ luôn phát hiện được; (2) Mọi lỗi 2 bit cô lập phát hiện được nếu $x^t + 1$ không chia hết cho $G(x)$ với $t \\lt n$; (3) Mọi lỗi số lẻ bit phát hiện 100% nếu $G(x)$ chứa nhân tử $(x + 1)$ (số chẵn hệ số bằng 1); (4) Lỗi cụm độ dài $L \\le r$ phát hiện 100%, $L = r + 1$ có xác suất bỏ lọt $2^{-(r-1)}$, và $L \\gt r + 1$ có xác suất bỏ lọt $2^{-r}$.",
      "<strong>Ví dụ mẫu chia XOR tìm FCS từng bước:</strong> Dữ liệu $D = \\texttt{100100}$, đa thức sinh $G(x) = x^3 + x^2 + 1$ (<code>1101</code>, bậc $r=3$). Bước 1: gắn $3$ bit 0 $\\rightarrow$ <code>100100000</code>. Bước 2: chia XOR liên tiếp với <code>1101</code>: <code>1001 ⊕ 1101 = 0100</code> (hạ 0 $\\rightarrow$ <code>1000</code>) $\\rightarrow$ <code>1000 ⊕ 1101 = 0101</code> (hạ 0 $\\rightarrow$ <code>1010</code>) $\\rightarrow$ <code>1010 ⊕ 1101 = 0111</code> (hạ 0 $\\rightarrow$ <code>1110</code>) $\\rightarrow$ <code>1110 ⊕ 1101 = 0011</code> (hạ 00 $\\rightarrow$ <code>1100</code>) $\\rightarrow$ <code>1100 ⊕ 1101 = 0001</code>. Bước 3: phần dư 3 bit cuối là $\\text{FCS} = \\texttt{001}$ $\\Rightarrow$ từ mã gửi đi: <code>100100001</code>."
    ],
    "quickFormulas": "<p><strong>3 bước tính CRC nhanh (bậc $r$, bộ chia $r+1$ bit):</strong></p><ol><li>Gắn đúng $r$ số <code>0</code> vào cuối chuỗi dữ liệu $D$.</li><li>Chia XOR: nếu bit đầu đoạn đang xét là <code>1</code> thì XOR với bộ chia, nếu là <code>0</code> thì dịch sang phải.</li><li>Phần dư cuối cùng dài đúng $r$ bit chính là <strong>FCS</strong>. Từ mã gửi đi $= D \\parallel \\text{FCS}$.</li></ol><p><strong>Bù 1 của số âm $-x$ trên $m$ bit:</strong> Lấy biểu diễn nhị phân $m$ bit của $x$ rồi đảo tất cả các bit ($0 \\leftrightarrow 1$).</p><p><strong>Xác suất bỏ lọt lỗi cụm CRC bậc $r$:</strong> $L \\le r \\Rightarrow 0$ · $L = r + 1 \\Rightarrow 2^{-(r-1)}$ · $L > r + 1 \\Rightarrow 2^{-r}$.</p>",
    "examTraps": [
      "Gắn nhầm $r+1$ số 0 thay vì $r$ số 0 (bộ chia 4 bit <code>1011</code> có bậc $r = 3$, chỉ gắn 3 số 0 và FCS dài 3 bit).",
      "Quên cộng dồn bit nhớ tràn (wrap-around carry) về bit thấp nhất khi tính Internet Checksum bù 1.",
      "Nhầm điều kiện phát hiện lỗi lẻ bit: cần $G(x)$ có số chẵn hệ số 1, tức chứa nhân tử $(x+1)$, không phải mọi đa thức sinh CRC đều tự động có tính chất này.",
      "Nhầm mốc xác suất bỏ lọt lỗi cụm: với $L = r + 1$, xác suất bỏ lọt là <strong>$2^{-(r-1)}$</strong> (không phải $2^{-r}$); chỉ khi $L > r + 1$ mới là $2^{-r}$."
    ],
    "quickChecks": [
      {
        "question": "Khi tính CRC với đa thức sinh $G(x) = x^3 + x + 1$ (<code>1011</code>), bên gửi phải gắn thêm bao nhiêu bit <code>0</code> vào cuối dữ liệu trước khi chia?",
        "options": [
          "$2$ bit",
          "$3$ bit",
          "$4$ bit",
          "$5$ bit"
        ],
        "answerIndex": 1,
        "explanation": "Đa thức bậc $r = 3$ (dài $r+1 = 4$ bit) nên chỉ gắn đúng $r = 3$ bit <code>0</code> và phần dư FCS dài $3$ bit."
      },
      {
        "question": "Cho dữ liệu $D = \\texttt{100100}$ và đa thức sinh $G(x) = x^3 + x^2 + 1$ (<code>1101</code>). Giá trị FCS ($3$ bit) và từ mã CRC gửi đi lần lượt là gì?",
        "options": [
          "FCS = <code>001</code>, từ mã <code>100100001</code>",
          "FCS = <code>101</code>, từ mã <code>100100101</code>",
          "FCS = <code>011</code>, từ mã <code>100100011</code>",
          "FCS = <code>000</code>, từ mã <code>100100000</code>"
        ],
        "answerIndex": 0,
        "explanation": "Gắn $3$ bit 0 thành <code>100100000</code>, chia modulo-2 (XOR) cho <code>1101</code> thu được phần dư $3$ bit cuối là <code>001</code> $\\Rightarrow$ từ mã <code>100100001</code>."
      },
      {
        "question": "Một hệ thống dùng mã CRC có đa thức sinh $G(x)$ bậc $r = 16$. Xác suất bỏ lọt lỗi đối với một lỗi cụm có độ dài đúng $L = 17$ bit là bao nhiêu?",
        "options": [
          "$0$ (phát hiện 100%)",
          "$2^{-15}$",
          "$2^{-16}$",
          "$2^{-17}$"
        ],
        "answerIndex": 1,
        "explanation": "Với lỗi cụm có độ dài đúng $L = r + 1 = 17$, xác suất bỏ lọt bằng $2^{-(r-1)} = 2^{-15}$ (chỉ khi $L > r + 1$ mới bằng $2^{-16}$)."
      }
    ]
  },
  {
    "topic": "Điều khiển luồng và ARQ",
    "diagramKey": "arq_sliding_window",
    "order": 5,
    "inheritsFrom": "Chương 1 ($d_{trans}, d_{prop}$) và phát hiện lỗi khung.",
    "contextIntro": "Phát hiện ra khung bị lỗi thôi chưa đủ: bên gửi còn phải biết gửi lại thế nào cho đúng và không bắn quá nhanh làm tràn bộ đệm bên nhận. Họ giao thức <strong>ARQ cửa sổ trượt</strong> (Stop-and-Wait, Go-Back-N, Selective Repeat) cân bằng giữa độ tin cậy và hiệu suất đường truyền. Đây là nền tảng trực tiếp để bạn hiểu cơ chế truyền tin cậy của TCP ở Chương 3.",
    "corePrinciples": [
      "Điều khiển luồng (Flow Control) điều tiết tốc độ bên gửi để không làm tràn bộ đệm của bên nhận. Piggybacking là kỹ thuật gắn kèm ACK vào khung dữ liệu chiều ngược lại để tiết kiệm băng thông.",
      "Stop-and-Wait ARQ chỉ gửi 1 khung rồi chờ ACK nên cần không gian số thứ tự tối thiểu 2 giá trị (1 bit: 0 và 1) để phân biệt khung mới với khung gửi lại khi mất ACK. Hiệu suất rất thấp trên đường truyền có BDP lớn.",
      "Go-Back-N (GBN): Cửa sổ nhận $W_r = 1$ (hủy mọi khung đến sai thứ tự), dùng ACK tích lũy (ACK $n$ xác nhận đã nhận đúng mọi khung tới $n$). Khi 1 khung mất, bên gửi phát lại từ khung mất trở đi. Điều kiện: $W_s \\le 2^m - 1$.",
      "Selective Repeat (SR): Cửa sổ nhận $W_r = W_s > 1$ (đệm lại các khung đến sớm sai thứ tự và chỉ giao lên tầng trên khi đã nhận đủ liên tiếp). Chỉ truyền lại đúng khung bị mất. Điều kiện: $W_s \\le 2^{m-1}$.",
      "<strong>Khung lỗi: truyền lại (ARQ) hoặc sửa lỗi trước (FEC):</strong> Khi phát hiện lỗi (ví dụ CRC không khớp), cách thông thường là <strong>loại bỏ khung</strong> và để bên gửi <strong>truyền lại</strong> theo cơ chế ARQ. Ngược lại, <strong>FEC (Forward Error Correction)</strong> gắn thêm thông tin dư thừa để bên nhận <strong>tự sửa lỗi ngay tại chỗ</strong> trong giới hạn khả năng của mã, không cần chờ truyền lại; đổi lại tốn thêm băng thông và độ phức tạp, nhưng hữu ích khi độ trễ truyền lại lớn hoặc kênh quảng bá. Nếu lỗi vượt quá khả năng sửa của FEC, khung vẫn bị loại bỏ và có thể kết hợp thêm ARQ.",
      "<strong>Bỏ qua im lặng (silent discard):</strong> Khung bị phát hiện lỗi thường bị bên nhận <strong>hủy bỏ mà không gửi ACK hay NAK</strong>, vì chính header (kể cả số thứ tự) có thể đã sai nên phản hồi dựa trên nó không đáng tin. Bên gửi không nhận được ACK, chờ đến khi <strong>hết timeout</strong> thì suy ra khung hoặc ACK đã mất và <strong>truyền lại</strong> khung.",
      "<strong>Giao thức đơn giản cho kênh lý tưởng (Simplest Protocol):</strong> Giả định kênh <strong>không lỗi, không mất/trùng khung</strong> và bên nhận luôn sẵn sàng xử lý. Bên gửi chỉ <strong>đóng khung rồi gửi</strong>, bên nhận gỡ khung và chuyển dữ liệu lên tầng trên; giao thức <strong>không có ACK, số thứ tự, điều khiển luồng hay kiểm soát lỗi</strong>. Đây chỉ là mô hình lý thuyết, không đủ tin cậy cho kênh thực tế."
    ],
    "quickFormulas": "<table><thead><tr><th>Cơ chế ARQ</th><th>Cửa sổ gửi $W_s$ ($m$ bit Seq)</th><th>Cửa sổ nhận $W_r$</th><th>Hiệu suất (không lỗi)</th></tr></thead><tbody><tr><td>Stop-and-Wait</td><td>$1$ ($m \\ge 1$)</td><td>$1$</td><td>$U = \\frac{T_{fr}}{T_{fr} + \\text{RTT}}$</td></tr><tr><td>Go-Back-N</td><td>$\\le 2^m - 1$</td><td>$1$</td><td>$U = \\min\\left(1,\\; \\frac{W_s \\cdot T_{fr}}{T_{fr} + \\text{RTT}}\\right)$</td></tr><tr><td>Selective Repeat</td><td>$\\le 2^{m-1}$</td><td>$\\le 2^{m-1}$</td><td>$U = \\min\\left(1,\\; \\frac{W_s \\cdot T_{fr}}{T_{fr} + \\text{RTT}}\\right)$</td></tr></tbody></table><p><strong>BDP (Bandwidth–Delay Product):</strong> $\\text{BDP} = R \\times \\text{RTT}$ (số bit đang nằm trên đường truyền trong 1 RTT).</p>",
    "examTraps": [
      "Nhầm cửa sổ tối đa của GBN ($2^m - 1$) với SR ($2^{m-1}$): với $m = 4$ bit thì GBN là $15$, SR là $8$.",
      "Quên quy ước ACK tích lũy trong GBN: nếu ACK 2 bị mất nhưng ACK 3 đến trước khi hết timeout thì khung 2 vẫn được hiểu là đã nhận thành công.",
      "FEC sửa lỗi ngay tại bên nhận nhờ thông tin dư thừa, không chờ bên gửi truyền lại như ARQ; ARQ chỉ truyền lại sau khi phát hiện lỗi hoặc hết timeout.",
      "Khung lỗi bị bỏ qua im lặng nghĩa là bên nhận không gửi cả ACK lẫn NAK, nên tín hiệu để bên gửi truyền lại là hết timeout chứ không phải nhận được NAK.",
      "Giao thức đơn giản cho kênh lý tưởng không có ACK, số thứ tự, điều khiển luồng và kiểm soát lỗi; đừng gán cho nó cơ chế chờ ACK của Stop-and-Wait."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo bảng Mục 2: Với trường số thứ tự $m = 3$ bit, cửa sổ gửi tối đa $W_s$ của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?",
        "options": [
          "$8$ và $4$",
          "$7$ và $4$",
          "$7$ và $7$",
          "$4$ và $2$"
        ],
        "answerIndex": 1,
        "explanation": "GBN: $2^3 - 1 = 7$; Selective Repeat: $2^{3-1} = 2^2 = 4$."
      },
      {
        "question": "Go-Back-N xử lý khung đến sai thứ tự khác Selective Repeat ở điểm nào?",
        "options": [
          "GBN có cửa sổ nhận $W_r = 1$ nên hủy khung sai thứ tự; SR đệm lại để ghép khi khung thiếu tới",
          "SR hủy mọi khung sai thứ tự còn GBN đệm lại",
          "Cả hai đều có cửa sổ nhận $W_r = 1$",
          "Cả hai đều không dùng số thứ tự khung"
        ],
        "answerIndex": 0,
        "explanation": "Theo Mục 1–2: GBN giữ $W_r = 1$ (chỉ nhận đúng thứ tự), còn SR có $W_r = W_s > 1$ nên đệm các khung đến sớm."
      }
    ]
  },
  {
    "topic": "Đa truy cập kênh truyền",
    "diagramKey": "csma_cd_vs_ca",
    "order": 6,
    "inheritsFrom": "Chế độ truyền bán song công và độ trễ lan truyền $T_p$.",
    "contextIntro": "Khi hàng chục máy tính hoặc điện thoại cùng dùng chung một sợi cáp hay một kênh sóng Wi-Fi, nếu hai bên phát cùng lúc thì tín hiệu sẽ đâm sầm vào nhau (xung đột). Chuyên đề này trình bày cách mạng giải quyết tranh chấp kênh truyền: từ <strong>ALOHA</strong> cơ bản đến <strong>CSMA/CD</strong> (Ethernet có dây) và <strong>CSMA/CA</strong> (Wi-Fi). Học xong, bạn sẽ giải nhanh bài toán hiệu suất ALOHA, khung tối thiểu $L_{min}$ và cơ chế Backoff.",
    "corePrinciples": [
      "3 nhóm giao thức đa truy cập và phạm vi ứng dụng: (1) Truy cập ngẫu nhiên (Random Access: ALOHA, CSMA, CSMA/CD, CSMA/CA — dùng phổ biến trong mạng LAN), (2) Truy cập có điều khiển (Controlled Access: Reservation, Polling với khung Select/Poll, Token Passing — từng dùng trong mạng vòng trước đây), (3) Phân kênh (Channelization: FDMA theo tần số, TDMA theo thời gian, CDMA theo mã trực giao — dùng trong thông tin di động).",
      "Pure ALOHA phát bất cứ lúc nào (vùng dễ tổn thương $2T_{fr}$, thông lượng cực đại $18{,}4\\%$ tại $G=0{,}5$). Slotted ALOHA chỉ phát đầu khe thời gian (vùng dễ tổn thương $T_{fr}$, thông lượng cực đại $36{,}8\\%$ tại $G=1$).",
      "CSMA vẫn xảy ra xung đột do độ trễ lan truyền $T_p > 0$. 3 chiến lược: 1-persistent (rảnh phát ngay, dễ va chạm), non-persistent (bận thì chờ ngẫu nhiên rồi nghe lại), p-persistent (áp dụng cho kênh chia khe: khi rảnh phát với xác suất $p$, chờ khe kế tiếp với xác suất $1-p$).",
      "CSMA/CD (Ethernet có dây) nghe kênh khi đang phát: phát hiện xung đột → dừng phát, gửi tín hiệu Jamming báo toàn mạng, rồi chạy lùi nhị phân ngẫu nhiên ($R \\in \\{0..2^{\\min(K,10)}-1\\}$, tối đa 16 lần thử). Wi-Fi 802.11 phải dùng CSMA/CA (3 cơ chế tránh xung đột: <strong>IFS</strong> chờ xác nhận kênh thực sự rảnh phòng sóng từ xa chưa tới, <strong>Contention Window</strong> tạo thời gian chờ ngẫu nhiên tránh nhiều trạm phát đồng thời, và <strong>ACK</strong> xác nhận thành công vì tín hiệu không dây suy hao mạnh không tự phát hiện va chạm được) cùng tùy chọn RTS/CTS giảm xung đột nút ẩn.",
      "<strong>ACK và cửa sổ tranh chấp trong CSMA/CA:</strong> Sau khi nhận đúng khung unicast, trạm đích chờ SIFS rồi gửi <strong>ACK</strong> xác nhận. Trạm phát không nhận được ACK sẽ suy ra khung có thể đã xung đột hoặc bị mất, mở rộng <strong>cửa sổ tranh chấp</strong> (contention window, CW) và phát lại. CW là khoảng giá trị để trạm chọn ngẫu nhiên bộ đếm backoff; CW thường tăng sau mỗi lần thất bại và trở về giá trị nhỏ nhất sau khi truyền thành công. Ngược lại, CSMA/CD có dây phát hiện xung đột ngay trong lúc phát nên Ethernet thường không cần ACK tầng liên kết cho từng khung.",
      "<strong>Reservation:</strong> Ở đầu mỗi khoảng truyền có một khung đặt chỗ gồm các <strong>minislot</strong>, thường mỗi trạm một minislot. Trạm muốn gửi sẽ đánh dấu vào minislot của mình để đăng ký nhu cầu; sau giai đoạn đặt chỗ, các trạm đã đăng ký lần lượt truyền dữ liệu theo thứ tự đã thỏa thuận, tránh tranh chấp trong phần truyền dữ liệu.",
      "<strong>Ưu và nhược điểm của Token Passing:</strong> Quyền phát luân phiên giúp giới hạn và dự đoán được thời gian chờ tối đa khi thời gian giữ token bị giới hạn, đồng thời có thể hỗ trợ ưu tiên. Tuy nhiên, hệ thống phải duy trì vòng logic; token bị mất hoặc hỏng, xuất hiện nhiều token, hay trạm đang giữ token gặp sự cố đều có thể làm gián đoạn quyền phát và cần cơ chế giám sát, khôi phục.",
      "<strong>Polling, Select và NAK:</strong> <strong>Select</strong> là trạm chính báo sắp gửi dữ liệu xuống một trạm phụ, còn <strong>Poll</strong> là trạm chính mời trạm phụ gửi dữ liệu lên. Nếu được Poll mà không có dữ liệu, trạm phụ phản hồi bằng khung <strong>NAK</strong> để trạm chính chuyển sang trạm kế tiếp.",
      "<strong>Tải chào trong ALOHA:</strong> $G=\\lambda T_{fr}$, trong đó $\\lambda$ là số khung trung bình được đưa lên kênh mỗi giây, kể cả khung phát lại, còn $T_{fr}$ là thời gian truyền một khung. Vì vậy, $G$ không có thứ nguyên và biểu thị số khung trung bình được chào trong một thời gian khung.",
      "<strong>Các loại IFS trong 802.11:</strong> <strong>SIFS</strong> ngắn nhất, dùng cho phản hồi tức thời như ACK/CTS; <strong>PIFS</strong> có độ dài trung gian, dùng cho truy cập ưu tiên/PCF; <strong>DIFS</strong> dài hơn, dùng cho dữ liệu DCF thông thường; <strong>EIFS</strong> được dùng sau khi nhận khung lỗi. IFS càng ngắn thì trạm càng sớm được xét truy cập kênh, nên mức ưu tiên càng cao.",
      "<strong>Giải mã CDMA:</strong> Bit 1 được mã hóa thành $+1$, bit 0 thành $-1$, rồi nhân với mã chip trực giao của trạm. Bên nhận tính tích vô hướng giữa tín hiệu tổng hợp $\\mathbf{s}$ và mã $\\mathbf{c}_i$ của trạm cần tách, sau đó chia cho độ dài mã $N$: $\\hat{b}_i=(\\mathbf{s}\\cdot\\mathbf{c}_i)/N$. Kết quả $+1$ ứng với bit 1 và $-1$ ứng với bit 0; đóng góp của các trạm khác triệt tiêu nhờ tính trực giao của các mã.",
      "<strong>Thời gian dễ bị tổn thương (Vulnerable Time) của CSMA (MMT.pdf Hình 4.15, tr. 143):</strong> Đúng bằng <strong>thời gian lan truyền tối đa $T_p$</strong> (khoảng thời gian từ lúc trạm A bắt đầu phát đến khi bit đầu tiên lan tới trạm xa nhất D — nếu D nghe kênh trước thời điểm đó sẽ tưởng kênh rảnh và phát gây va chạm).",
      "<strong>Bộ định thời ảo NAV (Network Allocation Vector) trong CSMA/CA:</strong> Các trạm nghe thấy khung RTS/CTS sẽ đọc trường Duration và đặt đồng hồ NAV để im lặng suốt thời gian truyền dữ liệu + ACK (cảm nhận sóng mang ảo). Phân biệt <strong>Trạm ẩn (Hidden Terminal)</strong> (2 trạm không nghe thấy nhau cùng phát tới AP gây va chạm) với <strong>Trạm lộ (Exposed Terminal)</strong> (trạm nghe thấy hàng xóm phát sang đích khác nên phải chờ dù thực tế không gây nhiễu tại đích của mình)."
    ],
    "quickFormulas": "<table><thead><tr><th>Giao thức</th><th>Thời gian dễ va chạm ($T_v$) / Cửa sổ</th><th>Thông lượng / Công thức tính nhanh</th></tr></thead><tbody><tr><td><strong>Pure ALOHA</strong></td><td>$T_v = 2T_{fr}$</td><td>$T_{fr} = L/R$; $S = G e^{-2G}$ (max $18{,}4\\%$ tại $G=0{,}5$)</td></tr><tr><td><strong>Slotted ALOHA</strong></td><td>$T_v = T_{fr}$</td><td>$S = G e^{-G}$ (max $36{,}8\\%$ tại $G=1$)</td></tr><tr><td><strong>CSMA</strong></td><td>$T_v = T_p$ (lan truyền 1 chiều)</td><td>Phụ thuộc tỉ số $T_p / T_{fr}$</td></tr><tr><td><strong>CSMA/CD</strong></td><td>$T_v = T_p$; phát hiện tối đa $2T_p$</td><td>$L_{min} = 2 \\cdot R \\cdot T_p$ (phát hiện xung đột trước khi gửi xong)</td></tr><tr><td>Backoff lần xung đột thứ $K$</td><td>—</td><td>Bốc ngẫu nhiên $R \\in \\{0, 1, \\dots, 2^{\\min(K,10)} - 1\\}$, chờ $T_B = R \\times T_{slot}$</td></tr></tbody></table><p><strong>Ví dụ mẫu:</strong> Khung $1000\\text{ bit}$, kênh $1\\text{ Mbps} \\Rightarrow T_{fr} = 1\\text{ ms}$; vùng dễ xung đột Pure ALOHA $= 2\\text{ ms}$, Slotted ALOHA $= 1\\text{ ms}$. Nếu hệ thống sinh $2000\\text{ khung/giây} \\Rightarrow G = 2000 \\times 0{,}001 = 2$, thông lượng Pure ALOHA $S = 2e^{-4} \\approx 3{,}7\\%$.</p><p><strong>Tải chào:</strong> $G=\\lambda T_{fr}=\\lambda L/R$. <strong>Thứ tự IFS:</strong> $\\text{SIFS}&lt;\\text{PIFS}&lt;\\text{DIFS}&lt;\\text{EIFS}$. <strong>Giải mã CDMA:</strong> $\\hat{b}_i=(\\mathbf{s}\\cdot\\mathbf{c}_i)/N\\in\\{+1,-1\\}$.</p>",
    "examTraps": [
      "Nhân nhầm $G$ hai lần khi tính số khung thành công/giây của ALOHA: $S$ là số khung thành công trong 1 $T_{fr}$, nên số khung/giây là $S / T_{fr}$ (với $T_{fr} = L/R$).",
      "Quên rằng trong CSMA/CA, khi kênh trở nên bận giữa chừng thì bộ đếm Backoff được <strong>đóng băng (tạm dừng)</strong> chứ không reset lại từ đầu.",
      "Đừng nhầm ACK trong 802.11 là cơ chế trạm phát tự phát hiện xung đột: ACK do trạm đích gửi để xác nhận, còn việc không nhận được ACK chỉ cho phép suy ra truyền thất bại.",
      "Select và Poll ngược chiều nhau: Select là trạm chính gửi xuống trạm phụ, Poll là mời trạm phụ gửi lên trạm chính; trạm phụ không có dữ liệu khi được Poll sẽ gửi NAK.",
      "IFS ngắn hơn nghĩa là ưu tiên truy cập cao hơn, không phải thấp hơn.",
      "Trong CDMA, bit 0 được biểu diễn bằng $-1$, không phải $0$; giá trị $0$ thường biểu thị trạm không phát.",
      "Minislot trong Reservation chỉ dùng để đăng ký nhu cầu gửi, không dùng để truyền dữ liệu chính."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo công thức Mục 2: Mạng CSMA/CD có $R = 10\\text{ Mbps}$ và thời gian lan truyền một chiều $T_p = 25{,}6\\,\\mu\\text{s}$. Kích thước khung tối thiểu $L_{min}$ là bao nhiêu?",
        "options": [
          "$256\\text{ bit}$",
          "$512\\text{ bit}$ ($64\\text{ byte}$)",
          "$1024\\text{ bit}$",
          "$1500\\text{ byte}$"
        ],
        "answerIndex": 1,
        "explanation": "$L_{min} = 2 \\cdot R \\cdot T_p = 2 \\times 10^7 \\times 25{,}6 \\times 10^{-6} = 512\\text{ bit} = 64\\text{ byte}$."
      },
      {
        "question": "Trong CSMA/CA (Wi-Fi 802.11), khi bộ đếm Backoff đang đếm ngược mà kênh truyền trở nên bận thì trạm xử lý thế nào?",
        "options": [
          "Đóng băng (tạm dừng) bộ đếm và đếm tiếp khi kênh rảnh lại",
          "Reset bộ đếm về 0 và phát ngay lập tức",
          "Gửi tín hiệu Jamming rồi tắt card Wi-Fi",
          "Tăng gấp đôi kích thước khung dữ liệu"
        ],
        "answerIndex": 0,
        "explanation": "Bẫy Mục 3: CSMA/CA tạm dừng (freeze) bộ đếm Backoff khi kênh bận để công bằng, không reset lại từ đầu."
      },
      {
        "question": "Một mạng Pure ALOHA truyền các khung dài $L = 2000\\text{ bit}$ trên kênh $R = 2\\text{ Mbps}$, tổng tốc độ sinh khung (kể cả truyền lại) là $\\lambda = 500\\text{ khung/giây}$. Thời gian dễ bị va chạm ($T_v$) và số khung truyền thành công trung bình mỗi giây xấp xỉ bằng bao nhiêu?",
        "options": [
          "$T_v = 1\\text{ ms}$; $303\\text{ khung/giây}$",
          "$T_v = 2\\text{ ms}$; $184\\text{ khung/giây}$",
          "$T_v = 2\\text{ ms}$; $368\\text{ khung/giây}$",
          "$T_v = 1\\text{ ms}$; $184\\text{ khung/giây}$"
        ],
        "answerIndex": 1,
        "explanation": "$T_{fr} = \\frac{2000}{2 \\times 10^6} = 1\\text{ ms}$ $\\Rightarrow$ Pure ALOHA có $T_v = 2T_{fr} = 2\\text{ ms}$ và $G = \\lambda T_{fr} = 500 \\times 0{,}001 = 0{,}5$. Thông lượng $S = 0{,}5e^{-1} \\approx 0{,}184$ $\\Rightarrow$ số khung thành công/giây $= S / T_{fr} = 184\\text{ khung/giây}$."
      }
    ]
  },
  {
    "topic": "Ethernet và địa chỉ MAC",
    "diagramKey": "ethernet_frame_mac",
    "order": 7,
    "inheritsFrom": "Đóng khung, CRC và CSMA/CD.",
    "contextIntro": "Ethernet là công nghệ mạng LAN có dây thống trị thế giới suốt nhiều thập kỷ, và mỗi card mạng đều mang một dấu vân tay riêng là <strong>địa chỉ MAC 48-bit</strong>. Chuyên đề này bóc tách cấu trúc khung Ethernet II (tối thiểu 64 B, tối đa 1518 B) và cách phân biệt nhanh MAC Unicast, Multicast, Broadcast. Nắm chắc bài học giúp bạn xử lý tức thì các câu hỏi nhận diện MAC và mã EtherType.",
    "corePrinciples": [
      "Khung Ethernet II chuẩn gồm: Dest MAC (6 B) + Src MAC (6 B) + EtherType (2 B, ví dụ <code>0x0800</code> = IPv4, <code>0x0806</code> = ARP, <code>0x86DD</code> = IPv6; lưu ý trong IEEE 802.3 giá trị ≤ <code>1500</code> là trường Length) + Payload (46–1500 byte; thiếu 46 byte phải đệm Padding) + FCS/CRC-32 (4 B). Preamble (7 B) + SFD (1 B) thuộc phần đồng bộ tầng Vật lý đứng trước khung.",
      "Phân loại địa chỉ MAC 48-bit dựa vào <strong>bit thấp nhất (LSB) của byte đầu tiên</strong>: bit này bằng <code>0</code> (chữ số hex thứ 2 là chẵn: 0,2,4,6,8,A,C,E) là <strong>Unicast</strong>; bằng <code>1</code> (hex thứ 2 lẻ) là <strong>Multicast</strong>; toàn <code>FF:FF:FF:FF:FF:FF</code> là <strong>Broadcast</strong>. Địa chỉ MAC nguồn luôn phải là Unicast.",
      "Ethernet cung cấp dịch vụ tầng liên kết không kết nối và không tin cậy (không tự truyền lại khung hỏng CRC — độ tin cậy do tầng Giao vận TCP lo).",
      "Trong LAN, ARP phân giải IP → MAC bằng cách gửi gói ARP Request dạng Broadcast (<code>FF:FF:FF:FF:FF:FF</code>) và nhận ARP Reply dạng Unicast.",
      "<strong>Binary Exponential Backoff:</strong> Sau lần xung đột thứ $m$ trong CSMA/CD, máy chọn ngẫu nhiên $K\\in\\{0,1,\\dots,2^{\\min(m,10)}-1\\}$ và chờ $K$ khe thời gian (slot time) trước khi thử lại; số lần thử tối đa là 16. Khoảng chờ mở rộng theo lũy thừa của 2 giúp giảm xác suất các máy lại xung đột đồng thời.",
      "<strong>IP đầu-cuối, MAC theo từng chặng:</strong> Địa chỉ IP định danh logic nguồn và đích cuối để định tuyến qua nhiều mạng; địa chỉ MAC định danh giao diện trên một liên kết cụ thể. Khi router chuyển tiếp, <strong>IP nguồn và IP đích được giữ nguyên</strong> (trừ trường hợp NAT), nhưng router tháo khung cũ và tạo khung mới nên <strong>MAC nguồn là giao diện ra của router, MAC đích là nút kế tiếp</strong> trên chặng đó.",
      "<strong>Đích ngoài mạng cục bộ:</strong> Máy gửi dùng địa chỉ IP đích cuối trong gói IP, nhưng ARP broadcast không xuyên qua router nên không thể tìm trực tiếp MAC của máy đích ở xa. Thay vào đó, máy gửi ARP để tìm MAC của <strong>default gateway</strong> và đặt MAC đó làm địa chỉ đích của khung đầu tiên.",
      "<strong>FCS thuộc từng chặng:</strong> Switch store-and-forward kiểm tra FCS và loại bỏ khung lỗi, nhưng không đóng gói lại gói IP. Router kiểm tra khung đến, lấy gói IP ra, rồi đóng gói vào khung của liên kết tiếp theo với header MAC và <strong>FCS mới</strong>.",
      "<strong>TTL và traceroute:</strong> Mỗi router giảm TTL của gói IP ít nhất 1; nếu TTL về 0, router loại bỏ gói và gửi <strong>ICMP Time Exceeded (Type 11)</strong> về nguồn. Traceroute gửi các gói thăm dò với TTL lần lượt bằng $1,2,3,\\dots$ để buộc từng router trên đường đi trả ICMP Time Exceeded, từ đó suy ra địa chỉ các chặng.",
      "<strong>Miền quảng bá:</strong> Switch phát tràn khung broadcast tới mọi cổng trong cùng miền quảng bá/VLAN, trừ cổng nhận khung. Router là ranh giới của miền quảng bá và <strong>không chuyển tiếp broadcast tầng 2</strong> sang mạng khác.",
      "<strong>1000BASE-T:</strong> Truyền song công đồng thời trên <strong>cả bốn cặp dây xoắn</strong>, mỗi cặp đảm nhiệm khoảng $250\\text{ Mbps}$, tổng cộng $1000\\text{ Mbps}$; không phải chỉ dùng một cặp để gửi và một cặp để nhận như 100BASE-TX.",
      "<strong>Half-duplex và full-duplex:</strong> Ethernet full-duplex điểm-điểm, thường giữa máy và switch, cho phép gửi và nhận đồng thời nên <strong>không dùng CSMA/CD và không xảy ra xung đột</strong>. Jam signal chỉ được gửi khi phát hiện xung đột trong half-duplex để bảo đảm mọi máy đều nhận biết xung đột trước khi backoff.",
      "<strong>Chi tiết hoạt động ARP (EtherType <code>0x0806</code>):</strong> (1) Máy gửi kiểm tra <strong>ARP Cache</strong> cục bộ (mỗi mục có thời hạn TTL tự xóa); (2) Nếu chưa có, phát gói <strong>ARP Request</strong> dạng <strong>Broadcast</strong> (Dst MAC = <code>FF:FF:FF:FF:FF:FF</code>); (3) Chỉ máy trùng IP đích mới cập nhật cache và trả <strong>ARP Reply</strong> dạng <strong>Unicast</strong> kèm MAC; (4) Nếu IP đích ở mạng khác, máy gửi dùng ARP hỏi MAC của <strong>Default Gateway</strong>.",
      "<strong>Quy tắc tính byte đệm (Padding) khung Ethernet II:</strong> Khung tối thiểu $64\\text{ B}$ gồm $14\\text{ B}$ Header + Payload + $4\\text{ B}$ FCS $\\Rightarrow$ Payload tối thiểu $46\\text{ B}$. Nếu gói IP có kích thước $L_{IP} < 46\\text{ B}$, tầng Liên kết chèn thêm $\\text{Padding} = 46 - L_{IP}\\text{ byte}$."
    ],
    "quickFormulas": "<p><strong>Mẹo nhận diện MAC trong 3 giây (nhìn ký tự Hex thứ 2 của byte đầu):</strong></p><ul><li><code>4</code><strong><code>A</code></strong><code>:30:...</code> → <code>A</code> (10, chẵn) ⇒ <strong>Unicast</strong></li><li><code>4</code><strong><code>7</code></strong><code>:20:...</code> → <code>7</code> (lẻ) ⇒ <strong>Multicast</strong></li><li><code>FF:FF:FF:FF:FF:FF</code> ⇒ <strong>Broadcast</strong></li></ul><p><strong>Kích thước khung Ethernet:</strong> Tối thiểu $64\\text{ B}$ (Payload $46\\text{ B}$), tối đa $1518\\text{ B}$ (Payload $1500\\text{ B}$, chưa tính tag VLAN 4 B) · <strong>Padding:</strong> $\\max(0,\\; 46 - L_{IP})\\text{ byte}$.</p><p><strong>Một số chuẩn Ethernet vật lý:</strong></p><table><tr><th>Chuẩn</th><th>Môi trường truyền</th><th>Khoảng cách tối đa</th><th>Mã hóa đường truyền</th></tr><tr><td><code>10BASE-T</code></td><td>UTP Cat 3 trở lên</td><td>$100\\text{ m}$</td><td>Manchester</td></tr><tr><td><code>10BASE-2</code></td><td>Cáp đồng trục mỏng RG-58</td><td>$185\\text{ m}$</td><td>Manchester</td></tr><tr><td><code>100BASE-TX</code></td><td>UTP Cat 5</td><td>$100\\text{ m}$</td><td>4B5B + MLT-3</td></tr><tr><td><code>100BASE-FX</code></td><td>Sợi quang đa mode</td><td>$412\\text{ m}$ half-duplex; $2\\text{ km}$ full-duplex</td><td>4B5B + NRZI</td></tr></table><p><strong>Backoff:</strong> $K\\in\\{0,\\dots,2^{\\min(m,10)}-1\\}$ khe thời gian sau lần xung đột thứ $m$.</p>",
    "examTraps": [
      "Nhầm bit đầu tiên (MSB) với bit thấp nhất (LSB) của byte đầu khi xét Unicast/Multicast — phải nhìn chữ số Hex <strong>thứ hai</strong> của byte đầu.",
      "Nhầm cáp thẳng vs cáp chéo (trên thiết bị cũ không có Auto-MDIX: cùng loại dùng cáp chéo, khác loại dùng cáp thẳng).",
      "Khi đích ở mạng khác, MAC đích của khung đầu tiên là MAC của default gateway, không phải MAC của máy đích cuối; IP đích vẫn là IP của máy đích cuối.",
      "Không nói MAC nguồn/đích giữ nguyên qua router: IP giữ nguyên (trừ NAT), còn MAC thay đổi theo từng chặng.",
      "Full-duplex không dùng CSMA/CD, jam signal hay backoff vì không có xung đột; các cơ chế này thuộc half-duplex.",
      "1000BASE-T dùng đồng thời cả bốn cặp dây, mỗi cặp khoảng 250 Mbps, thay vì chỉ hai cặp như 100BASE-TX."
    ],
    "quickChecks": [
      {
        "question": "Áp dụng mẹo 3 giây ở Mục 2: Hai địa chỉ MAC <code>4A:30:10:21:10:1A</code> và <code>47:20:1B:2E:08:EE</code> lần lượt thuộc loại nào?",
        "options": [
          "Multicast và Unicast",
          "Unicast và Multicast",
          "Cả hai đều là Unicast",
          "Unicast và Broadcast"
        ],
        "answerIndex": 1,
        "explanation": "Nhìn ký tự Hex thứ 2 của byte đầu: <code>A</code> (=10, chẵn) ⇒ Unicast; <code>7</code> (lẻ) ⇒ Multicast."
      },
      {
        "question": "Giá trị trường EtherType <code>0x0800</code> trong khung Ethernet II cho biết phần tải bên trong là gói tin của giao thức nào?",
        "options": [
          "ARP",
          "IPv4",
          "IPv6",
          "STP"
        ],
        "answerIndex": 1,
        "explanation": "Mục 1 nêu rõ: <code>0x0800</code> = IPv4, <code>0x0806</code> = ARP, <code>0x86DD</code> = IPv6."
      },
      {
        "question": "Một gói IPv4 có tổng kích thước $28\\text{ byte}$ được đóng gói vào khung Ethernet II chuẩn (không gắn thẻ VLAN). Cần chèn thêm bao nhiêu byte đệm (Padding) để khung hợp lệ?",
        "options": [
          "$0\\text{ byte}$",
          "$18\\text{ byte}$",
          "$36\\text{ byte}$",
          "$46\\text{ byte}$"
        ],
        "answerIndex": 1,
        "explanation": "Payload tối thiểu của Ethernet II là $46\\text{ B}$ (để $14 + 46 + 4 = 64\\text{ B}$) $\\Rightarrow$ $\\text{Padding} = 46 - 28 = 18\\text{ B}$."
      }
    ]
  },
  {
    "topic": "Switch và chuyển mạch LAN",
    "diagramKey": "switch_vlan_trunk",
    "order": 8,
    "inheritsFrom": "Ethernet, địa chỉ MAC và thiết bị tầng 1–2.",
    "contextIntro": "Để kết nối nhiều máy tính thành một mạng LAN hiệu quả, ta cần chọn đúng thiết bị ở tầng Vật lý và tầng Liên kết Dữ liệu: <strong>NIC, Repeater, Hub, Access Point (AP) và Switch</strong>. Nắm rõ cách Switch tự động <em>học bảng MAC nguồn</em>, chuyển tiếp theo <em>MAC đích</em> và tách miền xung đột giúp bạn trả lời chắc chắn mọi câu hỏi phân biệt thiết bị.",
    "corePrinciples": [
      "Tổng hợp thiết bị mạng tầng 1–2: <strong>NIC</strong> (card mạng giao tiếp vật lý, mang địa chỉ MAC 48-bit), <strong>Repeater</strong> (Tầng 1, khuếch đại tín hiệu điện/quang kéo dài cự ly), <strong>Hub</strong> (Tầng 1, repeater nhiều cổng — toàn bộ cổng chung 1 miền xung đột và 1 miền quảng bá), <strong>Access Point (AP)</strong> (cầu nối chuyển khung giữa mạng không dây Wi-Fi CSMA/CA và mạng LAN có dây), <strong>Bridge / Switch</strong> (Tầng 2, học bảng MAC và chuyển khung đúng cổng).",
      "3 chức năng cốt lõi của Switch tầng 2: (1) Học địa chỉ MAC (Learning — dựa vào <strong>MAC nguồn</strong> và cổng vào của khung), (2) Chuyển tiếp/Lọc khung (Forwarding/Filtering — dựa vào <strong>MAC đích</strong> tra bảng MAC), (3) Tránh vòng lặp (nhờ giao thức <strong>STP/RSTP</strong> khóa dự phòng đường vòng).",
      "Xử lý khung tại Switch: Nếu MAC đích có trong bảng và khác cổng vào → gửi duy nhất ra cổng đích (Forward); cùng cổng vào → lọc bỏ (Filter); chưa có trong bảng (Unknown Unicast) hoặc là Broadcast (<code>FF:FF:FF:FF:FF:FF</code>) → phát tràn (Flood) ra mọi cổng trừ cổng vào. Mỗi cổng Switch là 1 <strong>miền xung đột riêng</strong>, nhưng tất cả cổng vẫn chung <strong>1 miền quảng bá</strong>.",
      "<strong>Ba chế độ chuyển mạch của Switch:</strong> <strong>Store-and-forward</strong> nhận <strong>toàn bộ khung</strong>, kiểm tra FCS/CRC và loại bỏ khung lỗi trước khi chuyển tiếp, nên tin cậy hơn nhưng độ trễ lớn hơn. <strong>Cut-through</strong> chỉ đọc địa chỉ MAC đích ở đầu khung rồi chuyển tiếp ngay, cho độ trễ thấp nhất nhưng không kiểm tra CRC nên có thể lan truyền khung lỗi. <strong>Fragment-free</strong> chờ nhận 64 byte đầu tiên để loại bỏ các mảnh xung đột/runt ngắn hơn 64 byte, nhưng vẫn không kiểm tra CRC của toàn bộ khung; đây là phương án trung gian giữa độ trễ và khả năng lọc lỗi.",
      "<strong>Router tầng 3 và định tuyến IP:</strong> Router kết nối các mạng/subnet IP khác nhau và đóng vai trò cổng mặc định để truy cập Internet. Khi nhận gói tin, router tra bảng định tuyến theo <strong>địa chỉ IP đích</strong>, thường chọn tuyến khớp tiền tố dài nhất, rồi chuyển gói tới chặng kế tiếp (next-hop) hoặc mạng đích. Qua mỗi router, TTL giảm đi 1 và khung tầng 2 được đóng gói lại với địa chỉ MAC của chặng mới, trong khi IP nguồn và IP đích thường không đổi nếu không có NAT.",
      "<strong>Trạm ẩn (Hidden Terminal) và RTS/CTS:</strong> Trạm ẩn xảy ra khi hai trạm cùng nằm trong vùng phủ của một điểm nhận, chẳng hạn access point, nhưng không nghe được tín hiệu của nhau do khoảng cách hoặc vật cản; cả hai có thể thấy kênh rảnh và cùng gửi, gây xung đột tại điểm nhận. Với <strong>RTS/CTS</strong>, trạm gửi trước một khung RTS ngắn để yêu cầu kênh, điểm nhận trả CTS để xác nhận đặt trước kênh; các trạm nghe thấy RTS hoặc CTS sẽ tạm im lặng theo thời gian đặt trước, nhờ đó giảm xung đột khi truyền dữ liệu, đổi lại phát sinh thêm chi phí điều khiển."
    ],
    "quickFormulas": "<table><thead><tr><th>Thiết bị trung tâm ($k$ cổng)</th><th>Tầng OSI</th><th>Số miền xung đột</th><th>Số miền quảng bá</th></tr></thead><tbody><tr><td>Repeater / Hub ($k$ cổng)</td><td>Tầng 1</td><td>$1$</td><td>$1$</td></tr><tr><td>Switch ($k$ cổng)</td><td>Tầng 2</td><td>$k$</td><td>$1$</td></tr><tr><td>Router ($k$ cổng nối $k$ mạng)</td><td>Tầng 3</td><td>$k$</td><td>$k$</td></tr></tbody></table><table><thead><tr><th>Chế độ switch</th><th>Thời điểm bắt đầu chuyển tiếp</th><th>Kiểm tra CRC toàn khung</th></tr></thead><tbody><tr><td>Store-and-forward</td><td>Sau khi nhận toàn bộ khung</td><td>Có</td></tr><tr><td>Cut-through</td><td>Sau khi đọc MAC đích</td><td>Không</td></tr><tr><td>Fragment-free</td><td>Sau 64 byte đầu tiên</td><td>Không</td></tr></tbody></table>",
    "examTraps": [
      "Nhầm Switch học bảng MAC bằng MAC đích — Switch luôn học bằng <strong>MAC nguồn</strong> và chuyển tiếp dựa vào <strong>MAC đích</strong>.",
      "Nhầm Repeater/Hub đọc được địa chỉ MAC — chỉ Bridge/Switch/AP (Tầng 2) mới xử lý địa chỉ MAC và Frame; Repeater/Hub chỉ khuếch đại/lặp lại tín hiệu bit.",
      "Chỉ <strong>store-and-forward</strong> mới kiểm tra CRC trước khi chuyển tiếp; fragment-free chỉ lọc khung quá ngắn, còn cut-through ưu tiên độ trễ thấp.",
      "Router định tuyến dựa trên <strong>IP đích</strong>, không dựa trên MAC đích của máy nhận cuối; địa chỉ MAC thay đổi theo từng chặng.",
      "RTS/CTS giúp <strong>giảm</strong> xung đột do trạm ẩn nhưng không loại bỏ hoàn toàn mọi xung đột và làm tăng chi phí điều khiển."
    ],
    "quickChecks": [
      {
        "question": "Theo bảng Mục 2: Một Switch tầng 2 nối 8 máy tính vào 8 cổng riêng sẽ tạo ra bao nhiêu miền xung đột và bao nhiêu miền quảng bá?",
        "options": [
          "$1$ miền xung đột, $1$ miền quảng bá",
          "$8$ miền xung đột, $1$ miền quảng bá",
          "$1$ miền xung đột, $8$ miền quảng bá",
          "$8$ miền xung đột, $8$ miền quảng bá"
        ],
        "answerIndex": 1,
        "explanation": "Mỗi cổng Switch là 1 miền xung đột riêng ($8$), nhưng tất cả cổng vẫn thuộc chung $1$ miền quảng bá."
      },
      {
        "question": "Switch tầng 2 học ánh xạ địa chỉ MAC vào bảng chuyển mạch bằng trường nào của khung nhận được?",
        "options": [
          "Địa chỉ MAC đích và cổng ra",
          "Địa chỉ MAC nguồn và cổng vào",
          "Địa chỉ IP nguồn và TTL",
          "Trường FCS cuối khung"
        ],
        "answerIndex": 1,
        "explanation": "Switch luôn học bảng MAC bằng <strong>MAC nguồn + cổng vào</strong>, và tra bảng để chuyển tiếp bằng <strong>MAC đích</strong>."
      }
    ]
  },
  {
    "topic": "WLAN và VLAN",
    "diagramKey": "switch_vlan_trunk",
    "order": 9,
    "inheritsFrom": "CSMA/CA và Switch tầng 2.",
    "contextIntro": "Trong một doanh nghiệp, phòng Kế toán và phòng Khách có thể cắm chung Switch hoặc nằm rải rác trên hai tầng khác nhau nhưng cần tách biệt hoàn toàn miền quảng bá và bảo mật — đó là lý do <strong>VLAN (Virtual LAN)</strong> ra đời. Song song đó, <strong>Wi-Fi (WLAN — IEEE 802.11)</strong> mang lại kết nối di động qua <strong>Access Point (AP)</strong> nhưng phải đối mặt với suy hao và hiện tượng truyền đa đường (Multipath).",
    "corePrinciples": [
      "VLAN (Virtual LAN — cấu hình bằng phần mềm, IEEE 802.1Q) chia một hoặc nhiều Switch vật lý thành các mạng LAN logic tách biệt, không phụ thuộc vị trí vật lý của thiết bị: cô lập miền quảng bá, tăng bảo mật và linh hoạt gom nhóm phòng ban (ví dụ phòng Kế toán trải dài 2 tầng, 2 Switch mà không cần đi lại dây).",
      "Mạng không dây Wi-Fi (WLAN — IEEE 802.11) gồm chế độ Hạ tầng (Infrastructure — kết nối mạng có dây/không dây khác qua <strong>Access Point / AP</strong>) và chế độ Ad-hoc (IBSS — các thiết bị giao tiếp trực tiếp không cần AP).",
      "Môi trường vô tuyến gặp suy hao theo khoảng cách, nhiễu đồng kênh và <strong>truyền đa đường (Multipath propagation)</strong> — hiện tượng máy thu nhận nhiều bản sao tín hiệu ở các pha khác nhau từ cùng một nguồn phát do sóng phản xạ. Chỉ số SNR (Signal-to-Noise Ratio) đo tỉ lệ công suất tín hiệu hữu ích trên công suất nhiễu nền: SNR càng cao, kênh càng sạch và tin cậy hơn.",
      "<strong>Kiến trúc IEEE 802.11 (MMT.pdf Mục 4.6):</strong> <strong>BSS</strong> (Basic Service Set) là khối cơ bản gồm các trạm kết nối qua 1 AP (Infrastructure BSS) hoặc nối trực tiếp (IBSS/Ad-hoc); <strong>ESS</strong> (Extended Service Set) nối nhiều BSS qua hệ thống phân phối (Distribution System) để phủ sóng rộng và hỗ trợ chuyển vùng (roaming). Khung dữ liệu 802.11 có tối đa <strong>4 trường địa chỉ MAC</strong> (tùy 2 bit cờ <code>To DS</code> / <code>From DS</code>).",
      "<strong>Cổng VLAN Access vs Trunk (IEEE 802.1Q):</strong> <strong>Access Port</strong> chỉ mang lưu lượng không gắn thẻ (untagged) của 1 VLAN nối tới thiết bị đầu cuối; <strong>Trunk Port</strong> nối giữa hai Switch hoặc Switch–Router, chèn thêm thẻ <strong>802.1Q dài 4 byte</strong> (chứa <strong>12-bit VLAN ID</strong> hỗ trợ tối đa $4094$ VLAN khả dụng) để truyền đồng thời nhiều VLAN trên 1 cáp (khung Ethernet tối đa tăng từ $1518\\text{ B}$ lên $1522\\text{ B}$)."
    ],
    "quickFormulas": "<p><strong>Quy tắc VLAN:</strong> Mỗi VLAN tương ứng với <strong>1 miền quảng bá riêng</strong> và thường gắn với <strong>1 mạng con IP riêng</strong>; giao tiếp giữa hai VLAN khác nhau bắt buộc đi qua thiết bị Tầng 3 (Router / Switch L3).</p><p><strong>Thẻ VLAN 802.1Q:</strong> Chèn thêm $4\\text{ byte}$ (12-bit VID, tối đa $4094$ VLAN khả dụng) $\\Rightarrow$ khung Ethernet tối đa $1522\\text{ B}$.</p>",
    "examTraps": [
      "Nghĩ rằng hai máy khác VLAN cắm trên cùng một Switch tầng 2 có thể ping thẳng nhau mà không cần Router/Switch L3.",
      "Nhầm chỉ số SNR thấp là tín hiệu sạch — SNR càng <strong>cao</strong> thì tín hiệu càng nổi trội so với nhiễu nền và liên kết càng tin cậy.",
      "Nhầm khung Wi-Fi 802.11 chỉ có 2 trường địa chỉ MAC như Ethernet 802.3 — thực tế khung 802.11 có tối đa <strong>4 trường địa chỉ MAC</strong>."
    ],
    "quickChecks": [
      {
        "question": "Theo quy tắc Mục 2, để hai máy tính thuộc hai VLAN khác nhau trên cùng một Switch tầng 2 giao tiếp được với nhau thì cần thiết bị nào?",
        "options": [
          "Một Hub tầng 1",
          "Thiết bị Tầng 3 (Router hoặc Switch Layer 3)",
          "Một dây cáp chéo nối hai cổng Switch",
          "Không cần thêm gì, Switch tầng 2 tự chuyển thẳng"
        ],
        "answerIndex": 1,
        "explanation": "Mỗi VLAN là một miền quảng bá và mạng con IP tách biệt nên liên thông giữa các VLAN bắt buộc qua thiết bị Tầng 3."
      },
      {
        "question": "Mạng Wi-Fi mà các thiết bị giao tiếp trực tiếp không cần Access Point (AP) gọi là chế độ gì?",
        "options": [
          "Infrastructure",
          "Ad-hoc (IBSS)",
          "VLAN Trunk",
          "Full Mesh có dây"
        ],
        "answerIndex": 1,
        "explanation": "Chế độ Hạ tầng (Infrastructure) dùng AP, còn chế độ Ad-hoc (IBSS) kết nối trực tiếp không cần AP."
      }
    ]
  }
];
