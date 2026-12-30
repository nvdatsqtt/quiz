/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chương 4 (7 chuyên đề).
 * Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến (chuẩn đề cương ôn thi — đã đưa IPsec vào Tầng Mạng).
 */

export const CH3_TOPICS = [
  {
    "topic": "Tổng quan tầng mạng & chuyển tiếp",
    "diagramKey": "routing_vs_forwarding",
    "order": 1,
    "inheritsFrom": "Chương 1 & 5: Chuyển mạch Datagram, địa chỉ IP vs MAC.",
    "contextIntro": "Tầng Liên kết chỉ lo đưa khung giữa hai thiết bị kề nhau, nhưng để dữ liệu vượt qua hàng chục mạng khác nhau từ Việt Nam sang Mỹ thì cần <strong>Tầng Mạng (IP)</strong> và các Router. Bài học mở đầu Chương 4 phân tách rạch ròi hai công việc cốt lõi của Router: <strong>Định tuyến (lập bản đồ)</strong> và <strong>Chuyển tiếp (đẩy gói ra cổng)</strong>, kèm vòng lặp xử lý TTL và Checksum tại mỗi chặng.",
    "corePrinciples": [
      "Giao thức IPv4 hoạt động theo mô hình Datagram: không kết nối (connectionless) và nỗ lực tối đa (best-effort), không bảo đảm thứ tự hay chống mất gói.",
      "Phân biệt 2 chức năng cốt lõi: Định tuyến (Routing — mặt phẳng điều khiển, dùng thuật toán tính toán tuyến tốt nhất toàn mạng để xây bảng định tuyến) và Chuyển tiếp (Forwarding — mặt phẳng dữ liệu, thao tác cục bộ tại router đọc IP đích và đẩy gói ra đúng cổng ra).",
      "Phân phối trực tiếp (Direct Delivery) xảy ra khi nguồn và đích cùng mạng con (không qua router trung gian); Phân phối gián tiếp (Indirect Delivery) phải chuyển qua một hoặc nhiều router (Next-hop).",
      "Kỹ thuật Next-hop method chỉ lưu địa chỉ chặng kế tiếp thay vì toàn bộ danh sách các router trên đường đi (Route method), giúp bảng định tuyến cực gọn. Khi không khớp tuyến nào (kể cả Default Route <code>0.0.0.0/0</code>), router hủy gói và gửi ICMP Destination Unreachable về nguồn.",
      "<strong>Các trường hợp router hủy gói:</strong> Router có thể hủy gói khi <strong>hàng đợi tràn</strong>, <strong>Header Checksum sai</strong> hoặc <strong>không tìm thấy tuyến</strong> tới mạng đích. Riêng gói IPv4 lớn hơn MTU của liên kết ra nhưng có $DF=0$ thì được <strong>phân mảnh để chuyển tiếp</strong>, không bị hủy chỉ vì vượt MTU.",
      "<strong>Ping:</strong> Lệnh <code>ping</code> gửi bản tin <strong>ICMP Echo Request</strong> tới máy đích; nếu máy đích tới được và xử lý ICMP, nó phản hồi bằng <strong>ICMP Echo Reply</strong>. Cơ chế này dùng để kiểm tra khả năng tới đích, đồng thời đo thời gian khứ hồi và tỉ lệ mất gói.",
      "<strong>Vai trò của ICMP:</strong> IPv4 là giao thức best-effort, không tự báo lỗi hay bảo đảm giao gói. ICMP là giao thức đồng hành giúp IP <strong>báo cáo lỗi</strong> như không tới được đích hoặc hết TTL, đồng thời hỗ trợ <strong>truy vấn và chẩn đoán</strong> như Echo Request/Reply. ICMP chỉ thông báo tình trạng, không làm IP trở thành giao thức tin cậy và không tự truyền lại gói.",
      "<strong>Chuyển mạch mạch ảo:</strong> Khi thiết lập kết nối, mạng chọn một <strong>tuyến cố định</strong> và cài trạng thái chuyển tiếp tại các nút trên tuyến. Gói tin mang nhãn <strong>VCI</strong> ngắn; VCI chỉ có ý nghĩa <strong>cục bộ trên từng liên kết</strong> và được tra trong bảng chuyển tiếp, thường theo cặp cổng vào–VCI vào, để xác định cổng ra và VCI mới.",
      "<strong>Xử lý IP tại máy nhận:</strong> Máy đích kiểm tra <strong>Header Checksum</strong> và hủy gói nếu sai. Nếu gói bị phân mảnh, máy đích <strong>tái lắp các mảnh</strong> thành datagram hoàn chỉnh; sau đó dùng trường <code>Protocol</code> để chuyển payload lên đúng giao thức tầng trên, chẳng hạn TCP, UDP hoặc ICMP.",
      "<strong>Không gửi ICMP error trong một số trường hợp:</strong> Không tạo bản tin lỗi ICMP để đáp lại một <strong>bản tin lỗi ICMP khác</strong>, một <strong>mảnh không phải mảnh đầu tiên</strong>, hoặc gói có địa chỉ đích <strong>multicast/broadcast</strong>. Quy tắc này tránh vòng lặp báo lỗi và bão ICMP do nhiều máy cùng phản hồi.",
      "<strong>Địa chỉ IP của router:</strong> Mỗi giao diện router nối vào một mạng IP riêng cần có một <strong>địa chỉ IP thuộc mạng đó</strong>. Vì vậy, router thường có nhiều địa chỉ IP, mỗi địa chỉ gắn với một giao diện và mạng trực tiếp kết nối tương ứng."
    ],
    "quickFormulas": "<p><strong>Vòng lặp xử lý tại Router IPv4:</strong> Kiểm tra Header Checksum → Giảm <code>TTL</code> đi 1 (nếu $=0$ hủy + gửi ICMP Time Exceeded) → Tra bảng định tuyến theo <strong>LPM</strong> → Tính lại Header Checksum → Đóng khung Layer 2 mới với MAC Next-hop.</p><p><strong>Mốc nhớ nhanh:</strong> ICMP Echo Request/Reply có Type lần lượt là $8/0$; trường <code>Protocol</code> của IPv4: ICMP $=1$, TCP $=6$, UDP $=17$.</p>",
    "examTraps": [
      "Nhầm lẫn giữa Định tuyến (Routing — toàn cục, xây bảng) và Chuyển tiếp (Forwarding — cục bộ, tra bảng đẩy gói).",
      "Quên rằng khi Router giảm <code>TTL</code> đi 1 thì cũng bắt buộc phải tính lại <code>Header Checksum</code> của gói IPv4.",
      "Gói vượt MTU không phải lúc nào cũng bị hủy: với IPv4 và $DF=0$ thì phân mảnh; chỉ khi $DF=1$ router mới hủy gói và gửi ICMP Fragmentation Needed.",
      "Không nhận được Echo Reply chưa chắc máy đích đã tắt, vì ICMP có thể bị lọc bởi tường lửa hoặc chính sách mạng.",
      "ICMP báo lỗi và hỗ trợ chẩn đoán nhưng không bảo đảm giao gói, không sửa lỗi và không tự truyền lại dữ liệu.",
      "VCI không phải địa chỉ đích toàn cục; nó chỉ có ý nghĩa cục bộ trên từng liên kết và có thể thay đổi sau mỗi nút chuyển mạch.",
      "Router không chỉ có một địa chỉ IP cho toàn thiết bị; mỗi giao diện thuộc một mạng riêng thường có địa chỉ IP riêng thuộc mạng đó."
    ],
    "quickChecks": [
      {
        "question": "Theo Mục 1, sự khác biệt cốt lõi giữa Định tuyến (Routing) và Chuyển tiếp (Forwarding) là gì?",
        "options": [
          "Routing là thao tác cục bộ đẩy gói ra cổng; Forwarding là thuật toán tìm đường toàn mạng",
          "Routing xây dựng bảng định tuyến toàn cục; Forwarding tra bảng cục bộ để đẩy gói ra đúng cổng",
          "Routing chạy ở Tầng 2; Forwarding chạy ở Tầng 4",
          "Hai thuật ngữ hoàn toàn đồng nghĩa"
        ],
        "answerIndex": 1,
        "explanation": "Routing thuộc mặt phẳng điều khiển (tính toán đường đi, lập bảng), còn Forwarding thuộc mặt phẳng dữ liệu (tra bảng đẩy gói cục bộ)."
      },
      {
        "question": "Khi Router nhận gói IPv4 mà giảm TTL xuống bằng 0, Router xử lý thế nào theo vòng lặp Mục 2?",
        "options": [
          "Đặt lại TTL = 64 rồi chuyển tiếp tiếp",
          "Hủy gói tin và gửi thông báo ICMP Time Exceeded về địa chỉ nguồn",
          "Phát tràn gói tin ra mọi cổng",
          "Lưu gói tin vào bộ đệm cho tới khi có đường mới"
        ],
        "answerIndex": 1,
        "explanation": "Vòng lặp Mục 2: giảm TTL đi 1, nếu bằng 0 thì hủy gói để chống lặp vô hạn và gửi ICMP Time Exceeded về nguồn."
      }
    ]
  },
  {
    "topic": "Địa chỉ IPv4 & phân lớp",
    "diagramKey": "ipv4_classes_cidr",
    "order": 2,
    "inheritsFrom": "Hệ nhị phân 8-bit (0–255) và phân cấp mạng–máy.",
    "contextIntro": "Để định danh duy nhất hàng tỉ thiết bị trên toàn cầu và giúp Router tìm đường nhanh thay vì lưu từng máy riêng lẻ, <strong>địa chỉ IPv4 32-bit</strong> được chia thành phần mạng và phần máy. Học xong bài này, bạn sẽ nhận diện ngay lớp A/B/C/D/E chỉ từ octet đầu tiên, thuộc lòng 3 dải Private IP (RFC 1918) và ý nghĩa các địa chỉ đặc biệt như <code>0.0.0.0</code>, <code>127.0.0.1</code>, <code>255.255.255.255</code>.",
    "corePrinciples": [
      "Địa chỉ IPv4 dài 32 bit ($2^{32} \\approx 4{,}29$ tỉ địa chỉ), chia thành 4 octet thập phân có dấu chấm (mỗi octet $0..255$, không viết số 0 vô nghĩa ở đầu).",
      "Phân lớp IPv4 truyền thống (Classful) nhận diện qua các bit đầu của octet thứ nhất: Lớp A (<code>0...</code>: 0–127, <code>/8</code>), Lớp B (<code>10...</code>: 128–191, <code>/16</code>), Lớp C (<code>110...</code>: 192–223, <code>/24</code>), Lớp D Multicast (<code>1110...</code>: 224–239), Lớp E Dự phòng (<code>1111...</code>: 240–255).",
      "3 dải IP riêng (Private IP — RFC 1918, không định tuyến công cộng trên Internet): <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> (172.16.0.0–172.31.255.255), <code>192.168.0.0/16</code>.",
      "Các địa chỉ đặc biệt: <code>0.0.0.0/32</code> (chính máy này khi chưa có IP; tuyến mặc định là <code>0.0.0.0/0</code>), <code>127.0.0.0/8</code> (Loopback kiểm tra nội bộ), <code>255.255.255.255/32</code> (Limited Broadcast — chỉ lan trong LAN cục bộ, không bao giờ đi qua Router), và <strong>Default Gateway</strong> (địa chỉ IP giao diện Router nội bộ nơi máy trạm gửi gói khi đích nằm ngoài subnet của mình).",
      "<strong>Địa chỉ mạng và broadcast theo CIDR:</strong> Với tiền tố <code>/p</code>, địa chỉ mạng thu được bằng phép <strong>AND</strong> giữa IP và subnet mask, tức giữ nguyên <code>p</code> bit đầu và đặt các bit host còn lại bằng 0; địa chỉ broadcast giữ nguyên phần tiền tố và đặt mọi bit host bằng 1. Khi tiền tố không trùng ranh giới octet, octet chứa ranh giới được chia thành các khối có kích thước $2^{8-k}$, trong đó $k$ là số bit mạng trong octet đó.",
      "<strong>Ranh giới subnet /9 và /12:</strong> <code>/9</code> có mask <code>255.128.0.0</code>, octet thứ hai chỉ nhận các mốc <code>0</code> hoặc <code>128</code>; ví dụ <code>10.200.5.4/9</code> thuộc mạng <code>10.128.0.0</code> và có broadcast <code>10.255.255.255</code>. <code>/12</code> có mask <code>255.240.0.0</code>, octet thứ hai tăng theo bội số của <code>16</code>; ví dụ <code>172.20.5.4/12</code> thuộc mạng <code>172.16.0.0</code> và có broadcast <code>172.31.255.255</code>.",
      "<strong>Link-Local/APIPA:</strong> Dải <code>169.254.0.0/16</code> là địa chỉ <strong>Link-Local</strong> đặc biệt. Khi máy được cấu hình dùng DHCP nhưng không nhận được phản hồi từ máy chủ DHCP, hệ điều hành có thể tự cấp một địa chỉ APIPA trong dải này để giao tiếp trong cùng liên kết cục bộ. Địa chỉ APIPA không phải IP công cộng, không được định tuyến trên Internet và router không chuyển tiếp gói tin dùng địa chỉ này sang mạng khác; do đó <code>169.254.1.1/16</code> phải bị loại khi câu hỏi yêu cầu địa chỉ IP công cộng hoặc địa chỉ có thể định tuyến trên Internet.",
      "<strong>Mục đích của CIDR:</strong> CIDR dùng độ dài tiền tố linh hoạt thay cho các lớp cố định, cho phép cấp khối địa chỉ sát nhu cầu thực tế, giảm lãng phí địa chỉ và hạn chế cạn kiệt IPv4. Các khối liên tục, căn chỉnh đúng ranh giới còn có thể được <strong>gộp tuyến</strong> thành một tiền tố ngắn hơn, giúp thu nhỏ bảng định tuyến và giảm số mục router phải lưu trữ, xử lý.",
      "<strong>3 công thức trích xuất khối CIDR bằng mặt nạ (MMT.pdf tr. 179):</strong> Số địa chỉ $N = \\text{NOT}(\\text{mask}) + 1$; Địa chỉ đầu tiên (Network) $= \\text{IP} \\mathbin{\\text{AND}} \\text{mask}$; Địa chỉ cuối cùng (Broadcast) $= \\text{IP} \\mathbin{\\text{OR}} (\\text{NOT}\\,\\text{mask})$.",
      "<strong>Cơ chế NAT / PAT (NAPT — MMT.pdf Ch.5):</strong> Router biên dịch địa chỉ IP riêng (Private) nội bộ sang IP công cộng (Public) để truy cập Internet nhằm tiết kiệm IPv4. Với <strong>PAT/NAPT</strong> (dịch cả IP lẫn Port), nhiều máy nội bộ dùng chung <strong>1 địa chỉ IP công cộng duy nhất</strong> nhờ bảng ánh xạ cặp <code>(Private IP, Private Port)</code> $\\leftrightarrow$ <code>(Public IP, Public Port)</code>.",
      "<strong>Ghi chú theo MMT.pdf tr. 183:</strong> Theo chuẩn IETF, có 3 dải Private (RFC 1918) và <code>169.254.0.0/16</code> là Link-Local/APIPA (RFC 3927); tuy nhiên trong <strong>Giáo trình MMT.pdf</strong>, cả 4 dải này được liệt kê chung vào nhóm các khối địa chỉ dành riêng không định tuyến ra Internet."
    ],
    "quickFormulas": "<table><thead><tr><th>Lớp</th><th>Bit đầu</th><th>Octet 1</th><th>Mask mặc định</th><th>Vai trò</th></tr></thead><tbody><tr><td>A</td><td><code>0</code></td><td><code>0 – 127</code></td><td><code>255.0.0.0</code> (/8)</td><td>Unicast mạng rất lớn</td></tr><tr><td>B</td><td><code>10</code></td><td><code>128 – 191</code></td><td><code>255.255.0.0</code> (/16)</td><td>Unicast mạng vừa</td></tr><tr><td>C</td><td><code>110</code></td><td><code>192 – 223</code></td><td><code>255.255.255.0</code> (/24)</td><td>Unicast mạng nhỏ</td></tr><tr><td>D</td><td><code>1110</code></td><td><code>224 – 239</code></td><td>Không có</td><td><strong>Multicast</strong></td></tr><tr><td>E</td><td><code>1111</code></td><td><code>240 – 255</code></td><td>Không có</td><td>Nghiên cứu / dự phòng</td></tr></tbody></table><strong>Công thức CIDR:</strong> Địa chỉ mạng $= IP \\mathbin{\\&} Mask$; Broadcast $=$ địa chỉ mạng với mọi bit host bằng 1; kích thước khối tại octet ranh giới $=2^{8-k}$. Ví dụ gộp tuyến: <code>192.168.0.0/24</code> đến <code>192.168.3.0/24</code> có thể gộp thành <code>192.168.0.0/22</code> nếu đủ bốn khối liên tục và căn chỉnh đúng.",
    "examTraps": [
      "Nhầm <code>172.32.x.x</code> là Private IP — dải Private lớp B chỉ đến <code>172.31.255.255</code> (<code>/12</code>)!",
      "Quên loại trừ địa chỉ Network (phần host toàn 0) và Broadcast (phần host toàn 1) khi chọn địa chỉ gán hợp lệ cho Host.",
      "Không xác định mạng /9 hoặc /12 theo ranh giới octet: /9 chia octet thứ hai thành khối 128, còn /12 chia thành khối 16.",
      "Thấy địa chỉ 169.254.x.x thường là dấu hiệu máy không nhận được DHCP; đây là APIPA/Link-Local, không phải Private IP RFC 1918 hay IP công cộng.",
      "CIDR không chỉ dùng để chia subnet nhỏ hơn mà còn để cấp phát linh hoạt và gộp nhiều tuyến thành một tiền tố ngắn hơn."
    ],
    "quickChecks": [
      {
        "question": "Dựa vào bảng phân lớp Mục 2, địa chỉ IPv4 <code>225.10.20.30</code> thuộc lớp nào và dùng cho mục đích gì?",
        "options": [
          "Lớp B — Unicast mạng vừa",
          "Lớp C — Unicast mạng nhỏ",
          "Lớp D — Multicast",
          "Lớp E — Dự phòng"
        ],
        "answerIndex": 2,
        "explanation": "Octet đầu $225$ nằm trong dải $224$–$239$ (bit đầu <code>1110</code>) ⇒ Lớp D dùng cho Multicast."
      },
      {
        "question": "Trong các địa chỉ sau, địa chỉ nào KHÔNG thuộc dải Private IP (RFC 1918)?",
        "options": [
          "<code>10.25.0.1</code>",
          "<code>172.20.5.10</code>",
          "<code>172.32.1.5</code>",
          "<code>192.168.100.1</code>"
        ],
        "answerIndex": 2,
        "explanation": "Bẫy Mục 3: Dải Private lớp B là <code>172.16.0.0 – 172.31.255.255</code> nên <code>172.32.1.5</code> là Public IP!"
      }
    ]
  },
  {
    "topic": "CIDR, chia mạng con & VLSM",
    "diagramKey": "ipv4_classes_cidr",
    "order": 3,
    "inheritsFrom": "Địa chỉ IPv4 32-bit và lũy thừa của 2 ($2^0..2^{10}$).",
    "contextIntro": "Cách chia lớp A/B/C cứng nhắc gây lãng phí địa chỉ IPv4 khủng khiếp — một công ty cần 500 máy phải lấy cả khối lớp B 65.534 IP. <strong>CIDR, Subnetting và VLSM</strong> giải quyết triệt để bằng cách cắt ranh giới mạng/host linh hoạt theo từng bit. Đây là chuyên đề <em>chiếm tỉ trọng bài tập cao nhất</em> trong đề thi Mạng máy tính, giúp bạn tính nhanh Network, Broadcast, số host và gộp tuyến.",
    "corePrinciples": [
      "CIDR bỏ ranh giới lớp A/B/C cứng nhắc bằng ký hiệu tiền tố <code>/n</code> ($n$ bit 1 bên trái làm phần mạng, $h = 32 - n$ bit 0 bên phải làm phần host). Điều kiện khối CIDR hợp lệ: số địa chỉ là $N = 2^h$ và địa chỉ bắt đầu phải chia hết cho $N$.",
      "Chia đều thành ít nhất $S$ mạng con: mượn $b$ bit sao cho $2^b \\ge S$ (chọn $b$ nhỏ nhất). Mặt nạ mới là <code>/(n + b)</code>. Số host khả dụng mỗi mạng con là $2^h - 2$ (trừ Network ID và Broadcast; riêng liên kết point-to-point RFC 3021 có thể dùng <code>/31</code>).",
      "VLSM (Variable Length Subnet Mask): Luôn sắp xếp nhu cầu các mạng con theo thứ tự <strong>từ LỚN ĐẾN NHỎ</strong>, cấp khối nhỏ nhất thỏa mãn $2^h \\ge \\text{Nhu cầu}$ (hoặc $2^h - 2 \\ge \\text{Host}$) liên tiếp nhau để không bị chồng lấn biên.",
      "Tổng hợp tuyến (Route Summarization / Supernetting): Đổi các mạng cần gộp sang nhị phân, tìm đúng $p$ bit giống hệt nhau liên tiếp từ trái sang phải → địa chỉ gộp là phần chung đó với tiền tố <code>/p</code> (gộp 4 mạng <code>/24</code> liên tiếp từ bội của 4 giảm tiền tố đi $\\log_2 4 = 2$ thành <code>/22</code>).",
      "<strong>Đổi nhị phân sang thập lục phân:</strong> Nhóm các bit thành từng cụm <strong>4 bit</strong> từ phải sang trái, bổ sung số 0 ở phía trái nếu cụm cuối chưa đủ 4 bit; mỗi cụm tương ứng với đúng một chữ số thập lục phân. Các giá trị từ 0 đến 9 giữ nguyên, còn 10–15 lần lượt viết là A–F. Ví dụ: $0000_2=0$, $1001_2=9$, $1010_2=\\text{A}$ và $1111_2=\\text{F}$.",
      "<strong>Mẫu giải chuẩn chia VLSM 3 LAN (Ví dụ 5.4 MMT.pdf tr. 180):</strong> Cho mạng gốc <code>192.168.10.0/24</code> cần chia cho LAN A ($100$ máy), LAN B ($50$ máy), LAN C ($10$ máy). Bước 1: Sắp xếp từ lớn đến nhỏ ($100 \\rightarrow 50 \\rightarrow 10$). Bước 2: Tìm $h$ nhỏ nhất sao cho $2^h - 2 \\ge \\text{Host}$: LAN A ($100$ máy) $\\Rightarrow h=7$ (<code>/25</code>, Block $128$: <code>.0/25</code>, Host <code>.1–.126</code>, Broadcast <code>.127</code>); LAN B ($50$ máy) $\\Rightarrow h=6$ (<code>/26</code>, Block $64$: <code>.128/26</code>, Host <code>.129–.190</code>, Broadcast <code>.191</code>); LAN C ($10$ máy) $\\Rightarrow h=4$ (<code>/28</code>, Block $16$: <code>.192/28</code>, Host <code>.193–.206</code>, Broadcast <code>.207</code>). Lưu ý: đề cho <em>khối gồm $N$ địa chỉ</em> dùng $2^h \\ge N$; đề cho <em>phòng $H$ máy/host</em> bắt buộc dùng $2^h - 2 \\ge H$."
    ],
    "quickFormulas": "<table><thead><tr><th>Tiền tố</th><th>Octet cuối Mask</th><th>Bước nhảy (Block)</th><th>Tổng IP</th><th>Host khả dụng</th></tr></thead><tbody><tr><td><code>/24</code> (<code>/16</code>)</td><td><code>0</code></td><td><code>256</code> (1 ở octet kế)</td><td>256</td><td>254</td></tr><tr><td><code>/25</code> (<code>/17</code>)</td><td><code>128</code></td><td><code>128</code></td><td>128</td><td>126</td></tr><tr><td><code>/26</code> (<code>/18</code>)</td><td><code>192</code></td><td><code>64</code></td><td>64</td><td>62</td></tr><tr><td><code>/27</code> (<code>/19</code>)</td><td><code>224</code></td><td><code>32</code></td><td>32</td><td>30</td></tr><tr><td><code>/28</code> (<code>/20</code>)</td><td><code>240</code></td><td><code>16</code></td><td>16</td><td>14</td></tr><tr><td><code>/29</code> (<code>/21</code>)</td><td><code>248</code></td><td><code>8</code></td><td>8</td><td>6</td></tr><tr><td><code>/30</code> (<code>/22</code>)</td><td><code>252</code></td><td><code>4</code></td><td>4</td><td>2</td></tr></tbody></table><p><strong>Quy tắc tìm nhanh Network &amp; Broadcast tại octet bị cắt:</strong> Lấy giá trị octet chia cho <code>Block</code> lấy phần nguyên nhân lại với <code>Block</code> ra <strong>Network</strong>; cộng <code>Block - 1</code> ra <strong>Broadcast</strong>!</p><p><strong>Bảng chọn Subnet tối ưu cho phòng máy ($2^h - 2 \\ge H$):</strong> <strong>5 máy</strong> → $h=3$ (<code>/29</code>, 6 host) · <strong>10 máy</strong> → $h=4$ (<code>/28</code>, 14 host) · <strong>100 máy</strong> → $h=7$ (<code>/25</code>, 126 host) · <strong>1000 máy</strong> → $h=10$ (<code>/22</code>, 1022 host). Chia <strong>3 mạng LAN</strong> từ 1 mạng gốc → mượn $b=2$ bit ($2^2 = 4 \\ge 3$).</p><p><strong>Nhị phân → thập lục phân:</strong> $0000=0$, $0001=1$, $0010=2$, $0011=3$, $0100=4$, $0101=5$, $0110=6$, $0111=7$, $1000=8$, $1001=9$, $1010=\\text{A}$, $1011=\\text{B}$, $1100=\\text{C}$, $1101=\\text{D}$, $1110=\\text{E}$, $1111=\\text{F}$.</p>",
    "examTraps": [
      "Nhầm tổng số địa chỉ ($2^h$) với số Host khả dụng ($2^h - 2$) — cần 15 host phải dùng <code>/27</code> (30 host), KHÔNG dùng <code>/28</code> (chỉ có $16-2=14$ host!).",
      "Nhầm vị trí octet bị cắt với tiền tố <code>/15</code> (cắt octet 2: <code>255.254.0.0</code>) hay <code>/20</code> (cắt octet 3, Block $= 16$: <code>255.255.240.0</code>).",
      "Khi đổi nhị phân sang thập lục phân, phải nhóm 4 bit từ phải sang trái; nếu nhóm từ trái hoặc quên bổ sung số 0 ở đầu, kết quả có thể sai."
    ],
    "quickChecks": [
      {
        "question": "Tra nhanh bảng Mục 2: Mạng con <code>192.168.10.64/27</code> có bước nhảy (Block Size) và số Host khả dụng lần lượt là bao nhiêu?",
        "options": [
          "Block $= 16$, $14$ host",
          "Block $= 32$, $30$ host",
          "Block $= 32$, $32$ host",
          "Block $= 64$, $62$ host"
        ],
        "answerIndex": 1,
        "explanation": "Tiền tố <code>/27</code> còn $h = 32 - 27 = 5$ bit host ⇒ Block $= 2^5 = 32$, số host khả dụng $= 32 - 2 = 30$."
      },
      {
        "question": "Để cấp đủ tối thiểu $15$ máy trạm khả dụng và tiết kiệm IP nhất, nên chọn tiền tố nào?",
        "options": [
          "<code>/28</code>",
          "<code>/27</code>",
          "<code>/26</code>",
          "<code>/29</code>"
        ],
        "answerIndex": 1,
        "explanation": "Bẫy Mục 3: <code>/28</code> chỉ có $16 - 2 = 14$ host (thiếu 1 host), nên phải chọn <code>/27</code> ($30$ host khả dụng)."
      },
      {
        "question": "Một doanh nghiệp được cấp mạng <code>192.168.10.0/24</code> và chia VLSM tối ưu (từ lớn đến nhỏ) cho 3 LAN: LAN A ($100$ máy), LAN B ($50$ máy), LAN C ($10$ máy). Địa chỉ mạng và địa chỉ Broadcast của <strong>LAN C</strong> lần lượt là gì?",
        "options": [
          "<code>192.168.10.192/28</code> và <code>192.168.10.207</code>",
          "<code>192.168.10.192/29</code> và <code>192.168.10.199</code>",
          "<code>192.168.10.128/28</code> và <code>192.168.10.143</code>",
          "<code>192.168.10.200/28</code> và <code>192.168.10.215</code>"
        ],
        "answerIndex": 0,
        "explanation": "LAN A lấy <code>.0/25</code> (.0–.127), LAN B lấy <code>.128/26</code> (.128–.191), LAN C cần $10$ máy nên dùng <code>/28</code> (Block $16$, $14$ host) bắt đầu tại <code>.192</code> $\\Rightarrow$ Broadcast $= 192 + 16 - 1 = 207$."
      }
    ]
  },
  {
    "topic": "Header IPv4 & phân mảnh",
    "diagramKey": "ipv4_header_fragmentation",
    "order": 4,
    "inheritsFrom": "MTU (Chương 1) và phép tính byte/bit.",
    "contextIntro": "Một gói tin IPv4 kích thước lớn khi đi vào liên kết có <strong>MTU nhỏ hơn</strong> sẽ không thể chui lọt nguyên khối — Router buộc phải cắt gói thành nhiều mảnh nhỏ và để máy đích lắp ráp lại. Chuyên đề này giúp bạn giải mã các trường then chốt trong Header IPv4 (<code>HLEN</code>, <code>Total Length</code>, <code>TTL</code>, <code>Protocol</code>) và làm chủ quy tắc tính <code>MF</code>, <code>Fragment Offset</code> (chia 8).",
    "corePrinciples": [
      "Header IPv4 tối thiểu 20 byte (<code>HLEN = 5</code>, đơn vị là từ 4-byte) và tối đa 60 byte (<code>HLEN = 15</code>, tối đa 40 byte Options). Nếu 4 bit đầu là <code>0100</code> (=4, IPv4) mà 4 bit HLEN nhỏ hơn 5 (như <code>0010</code> = 2) thì gói tin lỗi và bị hủy ngay.",
      "Trường <code>Total Length</code> (16 bit) là tổng kích thước gói IP (Header + Payload). Trường <code>Protocol</code> cho biết giao thức tầng trên: <code>1</code> = ICMP, <code>6</code> = TCP, <code>17</code> = UDP. Trường <code>TTL</code> giảm 1 sau mỗi router để chống lặp vô hạn.",
      "Phân mảnh IPv4 dựa trên 3 trường: <code>Identification</code> (giống nhau cho mọi mảnh cùng gói gốc), <code>Flags</code> (<code>DF</code> = Don't Fragment, <code>MF</code> = 1 nếu còn mảnh sau và <code>MF</code> = 0 ở mảnh cuối cùng), và <code>Fragment Offset</code> (tính bằng đơn vị <strong>8 byte</strong>).",
      "Kích thước phần dữ liệu (Payload) của mọi mảnh trước mảnh cuối bắt buộc phải là <strong>bội số của 8 byte</strong> (không vượt quá $\\text{MTU} - \\text{Header}$).",
      "<strong>Header Checksum tính riêng cho từng mảnh:</strong> Trong cùng một lần phân mảnh, mọi mảnh giữ nguyên <code>Identification</code>, <code>TTL</code> (sau khi router đã giảm 1 cho chặng này), địa chỉ IP nguồn và IP đích; nhưng <code>Total Length</code>, cờ <code>MF</code> và <code>Fragment Offset</code> thay đổi theo từng mảnh nên <code>Header Checksum</code> phải được <strong>tính lại riêng cho header của mỗi mảnh</strong>, không sao chép từ gói gốc hay mảnh khác.",
      "<strong>DF = 1 và gói vượt MTU:</strong> Nếu <code>DF = 1</code> mà kích thước gói lớn hơn MTU của liên kết ra, router <strong>không được phân mảnh</strong>, phải <strong>hủy gói</strong> và gửi ICMP <strong>Fragmentation Needed</strong> (Type 3, Code 4, kèm MTU của chặng tiếp theo) về <strong>máy nguồn</strong> để nguồn giảm kích thước gói/segment rồi gửi lại — cơ chế nền của Path MTU Discovery.",
      "<strong>Phân mảnh của mảnh (Re-fragmentation — MMT.pdf Hình 5.18–5.19, tr. 200):</strong> Nếu một mảnh đã được cắt trước đó lại đi vào liên kết có MTU nhỏ hơn nữa, router tiếp tục chia nhỏ mảnh đó. Tất cả các mảnh con vẫn giữ nguyên <code>Identification</code>, và trường <code>Fragment Offset</code> <strong>luôn tính tương đối so với byte 0 của gói dữ liệu gốc ban đầu</strong> (chỉ mảnh cuối cùng của toàn bộ gói gốc mới có <code>MF = 0</code>)."
    ],
    "quickFormulas": "<table><thead><tr><th>Trường Header IPv4 (20 B cố định)</th><th>Byte</th><th>Bit</th><th>Độ dài &amp; Ý nghĩa nhanh</th></tr></thead><tbody><tr><td><code>Version</code> (4b) + <code>HLEN</code> (4b)</td><td><strong>Byte 1</strong></td><td>Bit 0–3 / 4–7</td><td>IPv4 = 4; Header $= \\text{HLEN} \\times 4$ B ($5..15$)</td></tr><tr><td><strong><code>Service Type / ToS</code> (DSCP + ECN)</strong></td><td><strong>Byte 2</strong></td><td><strong>Bit 8–15</strong></td><td>8 bit — ưu tiên chất lượng dịch vụ (QoS)</td></tr><tr><td><code>Total Length</code> (16b)</td><td><strong>Byte 3–4</strong></td><td>Bit 16–31</td><td>16 bit — Tổng gói $= \\text{Header} + \\text{Payload}$</td></tr><tr><td><strong><code>Identification</code> (16b)</strong></td><td><strong>Byte 5–6</strong></td><td><strong>Bit 32–47</strong></td><td>16 bit — cùng giá trị cho mọi mảnh cùng gói gốc</td></tr><tr><td><code>Flags</code> (3b: 0, DF, MF) + <code>Fragment Offset</code> (13b)</td><td><strong>Byte 7–8</strong></td><td>Bit 48–63</td><td>Offset $=$ byte đầu mảnh $/ 8$</td></tr><tr><td><code>TTL</code> (8b) / <code>Protocol</code> (8b)</td><td><strong>B9 / B10</strong></td><td>64–71 / 72–79</td><td>Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH</td></tr><tr><td><code>Header Checksum</code> (16b)</td><td><strong>Byte 11–12</strong></td><td>Bit 80–95</td><td>16 bit — chỉ kiểm tra Header, tính lại mỗi Router</td></tr><tr><td><code>Source IP</code> / <code>Destination IP</code></td><td><strong>B13–16 / B17–20</strong></td><td>96–159</td><td>32 bit mỗi địa chỉ IPv4</td></tr></tbody></table><p>Payload tối đa mỗi mảnh: $\\lfloor (\\text{MTU} - \\text{Header}) / 8 \\rfloor \\times 8$.</p><p><code>DF = 1</code> và gói $>$ MTU $\\Rightarrow$ hủy gói + ICMP Type 3, Code 4 về nguồn.</p>",
    "examTraps": [
      "Quên trừ đi 20 byte IP Header khỏi MTU trước khi làm tròn xuống bội số của 8.",
      "Quên chia 8 khi tính trường Fragment Offset, hoặc đánh nhầm cờ <code>MF = 1</code> cho mảnh cuối cùng (mảnh cuối luôn có <code>MF = 0</code>).",
      "Nhầm rằng các mảnh cùng <code>Identification</code> thì dùng chung <code>Header Checksum</code>; thực tế <code>Total Length</code>, <code>MF</code> và <code>Fragment Offset</code> khác nhau nên checksum của mỗi mảnh phải tính riêng.",
      "Khi <code>DF = 1</code> và gói $>$ MTU, router không tự phân mảnh hay chuyển tiếp nguyên gói mà hủy gói và báo ICMP Fragmentation Needed về <strong>nguồn</strong>, không phải về đích."
    ],
    "quickChecks": [
      {
        "question": "Tính nhanh theo Mục 2: Một gói IPv4 có <code>HLEN = 6</code> thì chiều dài Header và phần Options lần lượt là bao nhiêu byte?",
        "options": [
          "Header $6\\text{ B}$, Options $1\\text{ B}$",
          "Header $24\\text{ B}$, Options $4\\text{ B}$",
          "Header $24\\text{ B}$, Options $20\\text{ B}$",
          "Header $32\\text{ B}$, Options $12\\text{ B}$"
        ],
        "answerIndex": 1,
        "explanation": "$\\text{Header} = \\text{HLEN} \\times 4 = 6 \\times 4 = 24\\text{ byte}$; $\\text{Options} = 24 - 20 = 4\\text{ byte}$."
      },
      {
        "question": "Mảnh phân mảnh IPv4 thứ hai bắt đầu từ byte dữ liệu thứ $800$ của gói gốc. Giá trị trường <code>Fragment Offset</code> của mảnh này là bao nhiêu?",
        "options": [
          "$800$",
          "$400$",
          "$100$",
          "$80$"
        ],
        "answerIndex": 2,
        "explanation": "Trường Fragment Offset tính theo đơn vị $8$ byte: $\\text{Offset} = 800 / 8 = 100$."
      },
      {
        "question": "Một gói IPv4 có <code>Total Length = 3020</code> byte (Header $20$ byte, <code>DF = 0</code>) đi qua liên kết có <code>MTU = 1420</code> byte. Gói được cắt thành mấy mảnh và mảnh cuối cùng có bộ giá trị <code>(Total Length, MF, Fragment Offset)</code> bằng bao nhiêu?",
        "options": [
          "$3$ mảnh; <code>(220, 0, 350)</code>",
          "$3$ mảnh; <code>(200, 0, 350)</code>",
          "$3$ mảnh; <code>(220, 1, 2800)</code>",
          "$2$ mảnh; <code>(1620, 0, 175)</code>"
        ],
        "answerIndex": 0,
        "explanation": "Payload gốc $= 3020 - 20 = 3000\\text{ B}$. Tải tối đa mỗi mảnh $= \\lfloor(1420-20)/8\\rfloor \\times 8 = 1400\\text{ B}$. Mảnh 1: $1400\\text{ B}$ (Offset $0$, MF $=1$); Mảnh 2: $1400\\text{ B}$ (Offset $1400/8=175$, MF $=1$); Mảnh 3: còn $200\\text{ B}$ $\\Rightarrow$ Total Length $= 220\\text{ B}$, MF $= 0$, Offset $= 2800/8 = 350$."
      }
    ]
  },
  {
    "topic": "IPv6 & chuyển đổi IPv4/IPv6",
    "order": 5,
    "inheritsFrom": "Địa chỉ IPv4, Header IPv4 và Subnetting.",
    "contextIntro": "Khi IPv4 dần cạn kiệt trước sự bùng nổ của thiết bị mạng, thế giới chuyển sang <strong>IPv6 (128-bit)</strong> với nguồn địa chỉ gần như vô tận và <strong>Header cố định đúng 40 byte</strong>. Học xong bài này, bạn sẽ nắm chắc vị trí từng bit/byte trong Header IPv6 (đặc biệt trường <code>Next Header</code> ở byte 7), quy tắc rút gọn địa chỉ <code>::</code> và 3 chiến lược chuyển đổi IPv4/IPv6.",
    "corePrinciples": [
      "IPv6 dùng không gian địa chỉ <strong>128 bit</strong> ($2^{128}$ địa chỉ — 8 nhóm 16-bit viết bằng chữ số Hex ngăn cách bằng dấu <code>:</code>) và Header cơ bản cố định <strong>40 byte</strong> (không còn Header Checksum, không còn trường Options nằm cố định trong base header).",
      "Quy tắc rút gọn địa chỉ IPv6: (1) Bỏ các số 0 đứng đầu trong mỗi nhóm 4 ký tự hex, (2) Thay một dãy liên tiếp các nhóm toàn 0 bằng <code>::</code> (<strong>chỉ được dùng tối đa 1 lần</strong> trong toàn địa chỉ để tránh nhập nhằng).",
      "Khác biệt lớn so với IPv4: IPv6 <strong>không có Broadcast</strong> (thay bằng Multicast/Anycast), Router trung gian <strong>không phân mảnh</strong> (chỉ máy nguồn phân mảnh bằng Path MTU Discovery), dùng NDP (ICMPv6) thay cho ARP.",
      "3 kỹ thuật chuyển đổi IPv4 → IPv6: Dual-Stack (chạy song song cả 2 ngăn xếp), Tunneling (đóng gói gói IPv6 bên trong gói IPv4 để đi qua hạ tầng IPv4), Translation (dịch tiêu đề IPv6/IPv4).",
      "<strong>Anycast:</strong> Một địa chỉ Anycast được gán cho <strong>nhiều nút hoặc giao diện</strong> cùng cung cấp một dịch vụ, nhưng mỗi gói tin chỉ được định tuyến tới <strong>một nút phù hợp nhất</strong> theo metric/topology mạng (thường gọi là nút “gần nhất” theo định tuyến). Khác với <strong>Multicast</strong>, nơi gói tin được nhân bản và gửi tới <strong>mọi thành viên</strong> của nhóm, Anycast chỉ chọn <strong>một</strong> đích trong số các nút mang cùng địa chỉ. Địa chỉ Anycast không có tiền tố riêng như Multicast <code>ff00::/8</code>; về cú pháp, nó trông giống địa chỉ Unicast.",
      "<strong>Hợp nhất giao thức phụ trợ &amp; Tunneling IPv6 (MMT.pdf tr. 191–192, Câu 9–10 tr. 233):</strong> Tầng mạng IPv4 có 3 giao thức phụ trợ gồm <strong>ICMPv4</strong> (báo lỗi/chẩn đoán), <strong>IGMP</strong> (quản lý nhóm Multicast) và <strong>ARP</strong> (phân giải IP $\\rightarrow$ MAC); sang IPv6, cả 3 chức năng này được gộp/thay thế bởi một giao thức duy nhất là <strong>ICMPv6</strong>. Địa chỉ IPv6 Global Unicast (<code>2000::/3</code>) luôn có <strong>3 bit đầu tiên là <code>001</code></strong>. Khi dùng kỹ thuật <strong>Tunneling</strong> đóng gói gói IPv6 bên trong gói IPv4, trường <code>Protocol</code> của Header IPv4 bọc ngoài mang giá trị <strong><code>41</code></strong>."
    ],
    "quickFormulas": "<table><thead><tr><th>Trường Header IPv6 (40 B cố định)</th><th>Byte</th><th>Bit</th><th>Độ dài</th></tr></thead><tbody><tr><td><code>Version</code> (6) / <code>Traffic Class</code> / <code>Flow Label</code></td><td>Byte 1–4</td><td>0–3 / 4–11 / 12–31</td><td>4b / 8b / 20b</td></tr><tr><td><code>Payload Length</code></td><td>Byte 5–6</td><td>Bit 32–47</td><td>16 bit</td></tr><tr><td><strong><code>Next Header</code></strong> (giao thức tầng trên/header mở rộng)</td><td><strong>Byte 7</strong></td><td><strong>Bit 48–55</strong></td><td><strong>8 bit</strong></td></tr><tr><td><code>Hop Limit</code> (tương đương TTL)</td><td>Byte 8</td><td>Bit 56–63</td><td>8 bit</td></tr><tr><td><code>Source IPv6</code> / <code>Destination IPv6</code></td><td>B9–24 / B25–40</td><td>64–191 / 192–319</td><td>128 bit mỗi trường</td></tr></tbody></table><p><strong>Dải IPv6 cần nhớ:</strong> Loopback <code>::1/128</code> | Link-local <code>fe80::/10</code> | Unique Local <code>fc00::/7</code> | Global Unicast <code>2000::/3</code> | Multicast <code>ff00::/8</code>.</p><p><strong>Hợp nhất IPv6:</strong> <code>ICMPv4 + IGMP + ARP</code> $\\rightarrow$ <strong><code>ICMPv6</code></strong> | <strong>3 bit đầu <code>2000::/3</code>:</strong> <code>001</code> | <strong>IPv6-in-IPv4 Tunnel:</strong> IPv4 <code>Protocol = 41</code>.</p>",
    "examTraps": [
      "Dùng <code>::</code> hai lần trong cùng một địa chỉ IPv6 là SAI cú pháp (không xác định được mỗi chỗ rút gọn bao nhiêu nhóm 0).",
      "Nhầm vị trí trường <code>Next Header</code> của IPv6 với <code>Protocol</code> của IPv4: trong IPv6 <code>Next Header</code> nằm ở <strong>byte thứ 7 (bit 48–55)</strong>, còn trong IPv4 <code>Protocol</code> nằm ở <strong>byte thứ 10 (bit 72–79)</strong>.",
      "Nhầm Anycast với Multicast: Anycast gán cho nhiều nút nhưng chỉ một nút nhận gói; Multicast gửi tới tất cả thành viên nhóm. “Gần nhất” trong Anycast được xác định bởi định tuyến, không nhất thiết là gần nhất về địa lý."
    ],
    "quickChecks": [
      {
        "question": "Trong Header IPv6 cơ bản cố định 40 byte, trường <code>Next Header</code> (8 bit) nằm tại vị trí byte và bit nào?",
        "options": [
          "Byte thứ 7 (Bit 48–55)",
          "Byte thứ 8 (Bit 56–63)",
          "Byte thứ 10 (Bit 72–79)",
          "Byte thứ 5–6 (Bit 32–47)"
        ],
        "answerIndex": 0,
        "explanation": "Byte 1–4 là Version/TC/Flow Label, Byte 5–6 là Payload Length, <strong>Byte 7 (bit 48–55) là Next Header</strong> và Byte 8 là Hop Limit."
      },
      {
        "question": "Chuỗi rút gọn IPv6 nào sau đây VI PHẠM quy tắc cú pháp?",
        "options": [
          "<code>2001:db8::1</code>",
          "<code>fe80::1a2b:3c4d</code>",
          "<code>2001::db8::1</code>",
          "<code>::1</code>"
        ],
        "answerIndex": 2,
        "explanation": "Ký hiệu <code>::</code> chỉ được xuất hiện tối đa <strong>1 lần</strong> trong toàn địa chỉ IPv6; <code>2001::db8::1</code> dùng 2 lần nên sai cú pháp."
      },
      {
        "question": "Trong kiến trúc IPv6, ba giao thức phụ trợ nào của tầng mạng IPv4 được hợp nhất vào giao thức <code>ICMPv6</code>, và 3 bit đầu tiên của địa chỉ IPv6 Global Unicast (<code>2000::/3</code>) là gì?",
        "options": [
          "ICMPv4, IGMP, ARP và 3 bit đầu 001",
          "TCP, UDP, ARP và 3 bit đầu 111",
          "DNS, DHCP, ICMPv4 và 3 bit đầu 010",
          "OSPF, RIP, BGP và 3 bit đầu 100"
        ],
        "answerIndex": 0,
        "explanation": "Theo Chương 5 MMT.pdf (tr. 233), <code>ICMPv6</code> đảm nhận vai trò của cả <code>ICMPv4</code>, <code>IGMP</code> (quản lý nhóm multicast) và <code>ARP</code> (qua NDP); tiền tố <code>2000::/3</code> có chữ số hex đầu là <code>2</code> (<code>0010</code>) nên 3 bit đầu cố định là <code>001</code>."
      }
    ]
  },
  {
    "topic": "Định tuyến & chuyển tiếp",
    "diagramKey": "igp_egp_routing",
    "order": 6,
    "inheritsFrom": "CIDR/Subnetting và thuật toán đồ thị.",
    "contextIntro": "Mạng Internet gồm hàng trăm nghìn mạng con thay đổi liên tục nên con người không thể cấu hình đường đi thủ công cho mọi Router. Các giao thức định tuyến động (<strong>RIP, OSPF</strong>) tự động trao đổi thông tin để tìm đường tốt nhất dựa trên thuật toán <strong>Bellman-Ford</strong> và <strong>Dijkstra</strong>, còn Router dùng nguyên tắc <strong>LPM</strong> để chuyển tiếp gói tin.",
    "corePrinciples": [
      "Khi nhiều mục trong bảng định tuyến cùng khớp với địa chỉ IP đích, Router luôn chọn mục có <strong>tiền tố dài nhất (LPM — Longest Prefix Match)</strong>. Phân biệt Định tuyến tĩnh (cấu hình thủ công, ổn định cho mạng nhỏ) với Định tuyến động (tự động thích ứng khi thay đổi topo).",
      "Distance Vector (<strong>RIP</strong>) dùng thuật toán <strong>Bellman-Ford</strong>: mỗi Router định kỳ trao đổi toàn bộ vector khoảng cách với các láng giềng trực tiếp, metric = số bước nhảy (hop count, tối đa 15 hop, 16 là không thể tới đích), hội tụ chậm và có thể gặp vấn đề đếm đến vô cùng (count-to-infinity).",
      "Link State (<strong>OSPF</strong>) dùng thuật toán <strong>Dijkstra (SPF)</strong>: mỗi Router phát ngập thông tin trạng thái liên kết (LSA) để xây bản đồ toàn vùng, metric = chi phí (cost tỷ lệ nghịch băng thông), hội tụ nhanh và không bị lặp vô hạn kiểu RIP.",
      "Thông số gói tin khi đi qua các Router: địa chỉ IP nguồn/đích giữ nguyên đầu–cuối (không NAT), <code>TTL</code> giảm 1 sau mỗi chặng (tính lại Header Checksum IPv4), còn địa chỉ MAC nguồn/đích được đóng lại mới trên từng liên kết chặng kề.",
      "<strong>Các bước Dijkstra:</strong> Đặt $N'$ là tập đỉnh đã chốt đường ngắn nhất. Khởi tạo $D(s)=0$ cho nút nguồn $s$, $D(v)=c(s,v)$ nếu $v$ kề trực tiếp với $s$, ngược lại $D(v)=\\infty$. Lặp lại việc chọn đỉnh $u\\notin N'$ có $D(u)$ nhỏ nhất, đưa $u$ vào $N'$, rồi <strong>nới lỏng</strong> các đỉnh kề $v$ bằng $D(v)=\\min(D(v),D(u)+c(u,v))$ và cập nhật nút tiền nhiệm khi tìm được đường rẻ hơn; thuật toán yêu cầu chi phí liên kết không âm.",
      "<strong>OSPF Hello và LSA:</strong> Bản tin <strong>Hello</strong> được gửi định kỳ trên liên kết để phát hiện router láng giềng trực tiếp, kiểm tra kết nối hai chiều và duy trì quan hệ neighbor/adjacency. Ngược lại, <strong>LSA</strong> chứa thông tin trạng thái liên kết được flood để các router trong area đồng bộ LSDB và chạy SPF; Hello không dùng để quảng bá toàn bộ bảng định tuyến.",
      "<strong>Hệ tự trị (AS) và định tuyến phân cấp:</strong> AS là một miền mạng thuộc một chính quyền quản trị, dùng IGP như RIP/OSPF bên trong và giao thức liên AS như BGP ở biên. Phân cấp giúp <strong>mở rộng quy mô</strong> nhờ gộp tuyến, giảm kích thước bảng định tuyến và lượng cập nhật, đồng thời bảo đảm <strong>quyền tự chủ chính sách</strong> để mỗi AS tự chọn cách định tuyến nội bộ và chính sách trao đổi tuyến với AS khác.",
      "<strong>Timer của RIP:</strong> Router RIP gửi cập nhật định kỳ mỗi <strong>30 giây</strong> qua UDP cổng 520 và có thể gửi cập nhật kích hoạt khi tuyến thay đổi. Nếu không nhận được thông tin mới về một tuyến trong <strong>180 giây</strong>, tuyến bị coi là hết hạn/không còn tới được; 180 giây là thời gian hết hạn, không phải chu kỳ cập nhật.",
      "<strong>Tin xấu lan chậm, Split Horizon và Poison Reverse:</strong> Trong Distance Vector, tin tốt lan nhanh nhưng khi một liên kết hỏng, các router có thể tiếp tục quảng bá cho nhau những tuyến vòng lặp đã lỗi thời, khiến metric tăng dần tới 16 trong hiện tượng <strong>count-to-infinity</strong>. <strong>Split Horizon</strong> không quảng bá một tuyến trở lại láng giềng mà router đã học tuyến đó; <strong>Poison Reverse</strong> vẫn quảng bá ngược nhưng đặt metric bằng <strong>16</strong> để báo tuyến không dùng được, qua đó giảm vòng lặp hai nút và đếm tới vô cực.",
      "<strong>Cây định tuyến multicast:</strong> <strong>Source-Based Tree</strong> xây một cây riêng cho từng cặp (nguồn, nhóm) $(S,G)$, thường cho đường đi tối ưu theo nguồn nhưng cần nhiều trạng thái chuyển tiếp. <strong>Group-Shared Tree</strong> dùng một cây chung cho cả nhóm $(*,G)$ qua điểm hẹn/core <strong>RP (Rendezvous Point)</strong>, giảm trạng thái và đơn giản hóa quản lý nhưng đường đi có thể vòng qua RP nên kém tối ưu hơn.",
      "<strong>Nguyên lý RPF trong multicast:</strong> Router chỉ chuyển tiếp gói multicast nếu gói đến từ giao diện nằm trên <strong>đường ngược ngắn nhất về nguồn</strong> theo bảng unicast; nếu đến từ giao diện khác, gói bị loại bỏ. Kiểm tra RPF giúp tránh vòng lặp và hạn chế gói trùng lặp trong cây phân phối multicast.",
      "<strong>Khả năng mở rộng của OSPF:</strong> OSPF không bị giới hạn tối đa 15 hop như RIP, hỗ trợ <strong>VLSM/CIDR</strong> vì LSA mang thông tin mặt nạ mạng, và cho phép chia mạng lớn thành nhiều <strong>area</strong> để giới hạn phạm vi flood LSA, giảm kích thước LSDB cùng khối lượng tính SPF trong từng area.",
      "<strong>Đọc bảng định tuyến <code>netstat -rn</code>:</strong> Cột Gateway bằng <code>0.0.0.0</code> nghĩa là mạng đích <strong>kết nối trực tiếp</strong> qua giao diện ra, không cần next-hop. Cờ <strong>U (Up)</strong> cho biết tuyến đang hoạt động; cờ <strong>G (Gateway)</strong> cho biết đích phải tới qua một gateway/next-hop, nên tuyến trực tiếp thường có <code>U</code> nhưng không có <code>G</code>.",
      "<strong>So sánh RIPv1 và RIPv2 (classful vs classless):</strong> RIPv1 là giao thức định tuyến phân lớp (classful) không gửi kèm mặt nạ mạng nên không hỗ trợ mạng con độ dài thay đổi; <strong>RIPv2</strong> gửi kèm Subnet Mask trong bản tin cập nhật và không bắt buộc gộp tuyến về biên lớp nên hỗ trợ đầy đủ <strong>VLSM/CIDR</strong> và các mạng con không liên tục.",
      "<strong>Phương trình cập nhật Bellman-Ford (MMT.pdf Mục 5.5.2, tr. 207):</strong> Chi phí nhỏ nhất từ nút $x$ tới đích $y$ qua các láng giềng trực tiếp $v \\in N(x)$ được tính bằng $D_{xy} = \\min_{v \\in N(x)} \\{c_{xv} + D_{vy}\\}$. Khi nhận vector khoảng cách mới từ láng giềng $z$, nút $x$ cập nhật: $D_{xy} = \\min\\{D_{xy},\\; c_{xz} + D_{zy}\\}$.",
      "<strong>Định tuyến liên hệ tự trị BGP (Border Gateway Protocol):</strong> Giao thức EGP chuẩn của Internet chạy trên <strong>TCP cổng 179</strong>, dùng thuật toán <strong>Path Vector</strong> (quảng bá kèm danh sách các AS đã đi qua trong thuộc tính <code>AS-PATH</code> và <code>NEXT-HOP</code> để chống vòng lặp định tuyến và áp đặt chính sách giữa các ISP; phân biệt eBGP giữa các AS và iBGP trong cùng AS)."
    ],
    "quickFormulas": "<table><thead><tr><th>Giao thức</th><th>Thuật toán</th><th>Metric / Tiêu chí</th><th>Đóng gói</th></tr></thead><tbody><tr><td><strong>RIP</strong></td><td>Distance Vector (Bellman-Ford)</td><td>Hop count (tối đa 15, 16 = $\\infty$)</td><td>UDP cổng 520</td></tr><tr><td><strong>OSPF</strong></td><td>Link State (Dijkstra SPF)</td><td>Cost ($\\propto 1 / \\text{Bandwidth}$)</td><td>IP Protocol 89</td></tr><tr><td><strong>BGP</strong></td><td>Path Vector</td><td>Chính sách AS &amp; <code>AS-PATH</code></td><td>TCP cổng 179</td></tr></tbody></table><strong>Bellman-Ford:</strong> $D_{xy}=\\min_{v\\in N(x)}\\{c_{xv}+D_{vy}\\}$ &nbsp;|&nbsp; <strong>Dijkstra:</strong> $D(v)\\leftarrow\\min(D(v),D(u)+c(u,v))$ &nbsp;|&nbsp; <strong>RIP:</strong> cập nhật $30\\,\\text{s}$, hết hạn tuyến $180\\,\\text{s}$, metric $16=\\infty$.",
    "examTraps": [
      "Khi Router OSPF nhận LSA có Sequence Number <strong>bằng</strong> bản đang lưu trong LSDB → Router bỏ qua (không flood lại) vì đã có bản mới nhất đó rồi.",
      "Quên nguyên tắc LPM: nếu IP đích khớp cả <code>/17</code> và <code>/19</code> thì luôn chọn <code>/19</code>.",
      "Nhầm OSPF Hello với LSA: Hello duy trì neighbor trên liên kết trực tiếp, còn LSA đồng bộ LSDB để tính SPF.",
      "Nhầm timer RIP: 30 giây là chu kỳ cập nhật, 180 giây là thời gian hết hạn tuyến.",
      "Split Horizon là không quảng bá ngược tuyến; Poison Reverse là quảng bá ngược với metric 16.",
      "RPF kiểm tra giao diện gói multicast đi vào có nằm trên đường ngược ngắn nhất về nguồn hay không, không kiểm tra giao diện đích như định tuyến unicast thông thường.",
      "Gateway 0.0.0.0 không phải địa chỉ gateway thật mà biểu thị tuyến kết nối trực tiếp, thường không có cờ G.",
      "RIPv1 không gửi kèm mặt nạ mạng nên không hỗ trợ VLSM/CIDR; phải dùng RIPv2 (có gửi Subnet Mask và tắt tự động gộp tuyến theo biên lớp)."
    ],
    "quickChecks": [
      {
        "question": "Theo bảng Mục 2, cặp giao thức định tuyến — thuật toán — metric nào sau đây ĐÚNG?",
        "options": [
          "RIP — Link State — Băng thông",
          "OSPF — Link State (Dijkstra) — Cost theo băng thông",
          "OSPF — Distance Vector (Bellman-Ford) — Hop count tối đa 15",
          "RIP — Link State — Chạy trực tiếp trên IP Protocol 89"
        ],
        "answerIndex": 1,
        "explanation": "OSPF dùng Link State (Dijkstra) với metric Cost theo băng thông; RIP dùng Distance Vector (Bellman-Ford, max 15 hop, UDP 520)."
      },
      {
        "question": "Áp dụng nguyên tắc LPM: Nếu IP đích khớp đồng thời với 3 tuyến <code>/16</code>, <code>/20</code> và <code>/24</code> trong bảng định tuyến, Router chọn tuyến nào?",
        "options": [
          "Tuyến <code>/16</code>",
          "Tuyến <code>/20</code>",
          "Tuyến <code>/24</code>",
          "Chọn ngẫu nhiên để cân bằng tải"
        ],
        "answerIndex": 2,
        "explanation": "Longest Prefix Match (LPM) luôn chọn mục định tuyến có độ dài tiền tố <code>/n</code> lớn nhất (cụ thể nhất), tức <code>/24</code>."
      },
      {
        "question": "Trong định tuyến Distance Vector (Bellman-Ford), Router $x$ có 2 láng giềng trực tiếp $a, b$ với chi phí liên kết $c_{xa} = 2$ và $c_{xb} = 5$. Nếu $a$ báo khoảng cách tới mạng $y$ là $D_{ay} = 6$ và $b$ báo $D_{by} = 1$, thì chi phí nhỏ nhất $D_{xy}$ và chặng kế tiếp (Next-hop) mà $x$ chọn là gì?",
        "options": [
          "$D_{xy} = 8$, đi qua $a$",
          "$D_{xy} = 6$, đi qua $b$",
          "$D_{xy} = 5$, đi qua $b$",
          "$D_{xy} = 3$, đi qua $a$"
        ],
        "answerIndex": 1,
        "explanation": "$D_{xy} = \\min(c_{xa}+D_{ay},\\; c_{xb}+D_{by}) = \\min(2+6,\\; 5+1) = \\min(8, 6) = 6$, đi qua nút $b$."
      }
    ]
  },
  {
    "topic": "Bảo mật tầng mạng (IPsec)",
    "diagramKey": "crypto_signature_ipsec",
    "order": 7,
    "inheritsFrom": "Header IPv4/IPv6 (Protocol / Next Header) và nguyên lý mạng riêng ảo VPN.",
    "contextIntro": "Giao thức IP nguyên thủy không có cơ chế xác thực hay mã hóa dữ liệu nên gói tin rất dễ bị nghe lén hoặc giả mạo khi đi qua Internet. Theo <strong>Mục 5.7 Giáo trình Học viện</strong>, bộ giao thức <strong>IPsec (IP Security)</strong> bổ sung bảo mật trực tiếp ngay tại Tầng Mạng, làm nền tảng tiêu chuẩn để xây dựng mạng riêng ảo <strong>VPN</strong>.",
    "corePrinciples": [
      "IPsec là tập hợp các giao thức do IETF thiết kế hoạt động ở <strong>Tầng Mạng</strong> (hỗ trợ cả IPv4 và IPv6), cung cấp dịch vụ xác thực nguồn, bảo vệ toàn vẹn, chống phát lại (anti-replay) và mã hóa bí mật cho gói tin IP.",
      "Hai giao thức bảo mật cốt lõi: <strong>AH (Authentication Header — Protocol 51)</strong> chỉ xác thực nguồn và bảo vệ toàn vẹn dữ liệu (<strong>KHÔNG mã hóa</strong>); <strong>ESP (Encapsulating Security Payload — Protocol 50)</strong> cung cấp <strong>cả mã hóa bảo mật lẫn xác thực/toàn vẹn</strong>.",
      "Hai chế độ hoạt động: <strong>Transport Mode</strong> (chế độ truyền tải — chỉ bảo vệ phần payload của tầng Giao vận, giữ nguyên IP Header gốc, dùng giữa hai máy chủ đầu cuối) và <strong>Tunnel Mode</strong> (chế độ đường hầm — bảo vệ và đóng gói toàn bộ gói IP gốc vào bên trong một gói IP mới, dùng giữa hai gateway để triển khai <strong>VPN Site-to-Site</strong>).",
      "Cơ chế quản lý &amp; chống phát lại: <strong>Hiệp hội bảo mật SA (Security Association)</strong> là kênh bảo mật <strong>một chiều</strong> xác định bởi 3 tham số <code>(SPI, IP đích, giao thức AH/ESP)</code>, lưu trong SAD; <strong>Chính sách bảo mật SP</strong> quy định gói nào áp dụng IPsec, lưu trong SPD. Để chống tấn công phát lại (replay), IPsec dùng <strong>số thứ tự (Sequence Number) kết hợp cửa sổ trượt</strong> tại bên nhận (kích thước mặc định <strong><code>64</code></strong>; bộ đếm <code>Sequence Number</code> dài 32 bit — khi chạm giới hạn $2^{32} - 1$ phải hủy SA cũ và thiết lập SA mới).",
      "<strong>IKE (Internet Key Exchange):</strong> Là giao thức quản lý khóa và điều khiển của IPsec, thường chạy trên <strong>UDP cổng 500</strong> (khi có NAT-T dùng UDP cổng 4500). IKE <strong>xác thực danh tính đối tác</strong> bằng khóa chia sẻ trước (PSK), chứng thư số/chữ ký số hoặc EAP; đồng thời thương lượng thuật toán mã hóa/xác thực, trao đổi khóa bằng Diffie–Hellman, thống nhất SPI, thời gian sống của SA và các tham số bảo vệ lưu lượng.",
      "<strong>Quan hệ IKE–SA:</strong> Sau khi thương lượng thành công, IKE thiết lập <strong>cặp SA một chiều</strong> cho lưu lượng hai hướng và cài các tham số của chúng vào <strong>SAD</strong> để AH/ESP sử dụng khi bảo vệ gói tin. Trong IKEv2, <code>IKE_SA_INIT</code> thương lượng thuật toán và trao đổi khóa Diffie–Hellman, <code>IKE_AUTH</code> xác thực đối tác và tạo Child SA đầu tiên; <code>CREATE_CHILD_SA</code> dùng để tạo thêm hoặc làm mới Child SA. IKEv1 tương ứng gồm Phase 1 thiết lập ISAKMP SA và Phase 2 thiết lập IPsec SA.",
      "<strong>Cơ chế tra cứu SPD (MMT.pdf tr. 227–228):</strong> Gồm Outbound SPD (gói đi) và Inbound SPD (gói đến); mỗi gói được tra theo chỉ mục 6 thành phần (<em>6-tuple</em>) để quyết định 1 trong <strong>3 hành động</strong>: <strong>Discard</strong> (loại bỏ), <strong>Bypass</strong> (bỏ qua không áp dụng IPsec), hoặc <strong>Apply</strong> (áp dụng bảo mật theo SA trong SAD).",
      "<strong>3 giao thức nền tạo nên IKE (MMT.pdf tr. 228):</strong> <strong>Oakley</strong> (tạo khóa), <strong>SKEME</strong> (trao đổi khóa dùng mã hóa khóa công khai xác thực thực thể) và <strong>ISAKMP</strong> (định nghĩa khuôn dạng bản tin chuẩn hóa để thiết lập SA).",
      "<strong>So sánh cấu trúc AH vs ESP:</strong> <strong>AH</strong> chỉ có tiêu đề (<code>Next Header, Payload Length, Reserved, SPI, Sequence Number, Authentication Data</code>) và <strong>xác thực cả các trường bất biến của IP Header bên ngoài</strong>; <strong>ESP</strong> bao bọc phần tải bằng <strong>ESP Header</strong> (<code>SPI, Sequence Number</code>), <strong>ESP Trailer</strong> (<code>Padding, Pad Length, Next Header</code> — được mã hóa cùng tải) và <strong>ESP Authentication Data</strong> ở cuối, nhưng <strong>không xác thực IP Header bên ngoài</strong> (do đó ESP tương thích với NAT tốt hơn AH)."
    ],
    "quickFormulas": "<table><thead><tr><th>Thành phần IPsec</th><th>Đặc điểm cốt lõi cần nhớ</th></tr></thead><tbody><tr><td><code>AH</code> (Protocol <code>51</code>)</td><td>Xác thực + Toàn vẹn + Chống phát lại (<strong>không</strong> mã hóa)</td></tr><tr><td><code>ESP</code> (Protocol <code>50</code>)</td><td>Mã hóa + Xác thực + Toàn vẹn + Chống phát lại</td></tr><tr><td><code>Transport Mode</code></td><td>Chỉ bảo vệ payload tầng trên (Host ↔ Host)</td></tr><tr><td><code>Tunnel Mode</code></td><td>Đóng gói toàn bộ gói IP gốc (VPN Gateway ↔ Gateway)</td></tr></tbody></table><p><strong>3 hành động của SPD:</strong> <code>Discard</code> (hủy) · <code>Bypass</code> (bỏ qua IPsec) · <code>Apply</code> (áp dụng SA trong SAD).</p><p><strong>Thành phần IKE (MMT.pdf):</strong> <code>Oakley + SKEME + ISAKMP</code> &nbsp;|&nbsp; IKE thương lượng SA → AH/ESP bảo vệ dữ liệu.</p>",
    "examTraps": [
      "Nhầm IPsec AH có mã hóa dữ liệu bí mật — chỉ có <strong>ESP</strong> mới mã hóa dữ liệu; AH chỉ xác thực và bảo vệ toàn vẹn.",
      "Nhầm Transport Mode dùng cho VPN site-to-site ẩn địa chỉ IP nội bộ — phải dùng <strong>ESP ở chế độ Tunnel Mode</strong>.",
      "Nhầm IKE trực tiếp mã hóa hoặc xác thực từng gói dữ liệu người dùng — IKE chủ yếu xác thực đối tác và thương lượng/thiết lập SA; việc bảo vệ gói IP do <strong>AH/ESP</strong> thực hiện.",
      "Nhầm IKE SA với IPsec/Child SA — IKE SA bảo vệ kênh điều khiển IKE, còn Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu."
    ],
    "quickChecks": [
      {
        "question": "Trong bộ giao thức IPsec tại Tầng Mạng, giao thức và chế độ nào được sử dụng chuẩn để xây dựng mạng riêng ảo VPN Site-to-Site giữa hai Router biên?",
        "options": [
          "AH ở chế độ Transport Mode",
          "ESP ở chế độ Tunnel Mode",
          "AH ở chế độ Broadcast Mode",
          "ESP chỉ hoạt động ở Tầng Ứng dụng"
        ],
        "answerIndex": 1,
        "explanation": "VPN Site-to-Site cần mã hóa toàn bộ gói IP nội bộ gốc (cả header lẫn payload), do đó dùng <strong>ESP ở chế độ Tunnel Mode</strong>."
      },
      {
        "question": "Một Hiệp hội bảo mật SA (Security Association) trong IPsec là kênh bảo mật như thế nào và được định danh bởi bộ 3 thông số nào?",
        "options": [
          "Kênh 2 chiều định danh bởi (MAC nguồn, MAC đích, Port)",
          "Kênh 1 chiều định danh bởi (SPI, địa chỉ IP đích, giao thức AH/ESP)",
          "Kênh quảng bá định danh bởi (Subnet Mask, Gateway, TTL)",
          "Phiên tạm thời định danh bởi (Cookie, URL, DNS)"
        ],
        "answerIndex": 1,
        "explanation": "Mục 5.7 MMT.pdf: SA là kết nối bảo mật <strong>một chiều</strong> xác định duy nhất bởi chỉ số SPI, IP đích và định danh giao thức AH hoặc ESP."
      }
    ]
  }
];
