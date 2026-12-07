/**
 * Nội dung Nền tảng Lý thuyết & Công thức Giải nhanh — Chặng 6 (4 chuyên đề).
 * Chủ đề 6: Thực hành Wireshark, Lab Mạng & Troubleshooting.
 */

export const CH6_TOPICS = [
  {
    topic: "Lệnh chẩn đoán và khắc phục sự cố mạng",
    order: 1,
    inheritsFrom: "Chặng 2–5: ARP, IP, ICMP, TCP/UDP Port và DNS.",
    corePrinciples: [
      "Chẩn đoán sự cố theo phương pháp chia tầng (từ dưới lên hoặc chia đôi tại Tầng 3): kiểm tra giao diện/cáp (L1–2) → kiểm tra IP/Mask/Gateway & ping gateway (L3) → kiểm tra DNS & dịch vụ cổng (L4–7).",
      "Bộ lệnh chẩn đoán cốt lõi: <code>ping</code> (ICMP Echo Request Type 8 / Echo Reply Type 0); <code>tracert</code> trên Windows dùng ICMP Echo còn <code>traceroute</code> mặc định trên Linux dùng <strong>UDP cổng cao</strong> (tăng dần TTL=1,2,3... để nhận ICMP Time Exceeded).",
      "Xem cấu hình IP & Gateway: Windows dùng <code>ipconfig /all</code>; Linux dùng <code>ip a</code> (hoặc <code>ifconfig</code>) để xem IP/Mask và dùng <strong><code>ip route</code></strong> để xem Default Gateway.",
      "Xem kết nối & cổng đang mở (LISTENING, ESTABLISHED): dùng <code>netstat -an</code> (Windows/Linux) hoặc <code>ss -tulnp</code> (Linux hiện đại). Xem bảng IP–MAC dùng <code>arp -a</code>; kiểm tra phân giải tên miền dùng <code>nslookup</code> hoặc <code>dig</code>.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Mục đích chẩn đoán</th><th>Windows</th><th>Linux</th></tr></thead><tbody>" +
      "<tr><td>IP, Subnet Mask &amp; Gateway</td><td><code>ipconfig /all</code></td><td><code>ip a</code> + <code>ip route</code></td></tr>" +
      "<tr><td>Dò tuyến từng hop (TTL)</td><td><code>tracert</code> (ICMP)</td><td><code>traceroute</code> (mặc định UDP)</td></tr>" +
      "<tr><td>Cổng TCP/UDP &amp; trạng thái</td><td><code>netstat -ano</code></td><td><code>ss -tulnp</code> / <code>netstat -an</code></td></tr>" +
      "<tr><td>Bảng ARP / Truy vấn DNS</td><td><code>arp -a</code> / <code>nslookup</code></td><td><code>ip neigh</code> / <code>dig</code>, <code>nslookup</code></td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Nhầm <code>ip a</code> hoặc <code>ifconfig</code> trên Linux hiển thị luôn Default Gateway — phải dùng <code>ip route</code> (hoặc <code>route -n</code>).",
      "Nhầm <code>traceroute</code> mặc định trên Linux dùng ICMP giống Windows <code>tracert</code> — mặc định Linux dùng UDP cổng cao (từ 33434 trở đi).",
    ],
  },
  {
    topic: "Wireshark và phân tích gói tin",
    order: 2,
    inheritsFrom: "Chặng 1, 3, 4, 5: Cấu trúc Header Ethernet, IP, TCP, UDP, DNS, HTTP.",
    corePrinciples: [
      "Phân biệt Capture Filter (cú pháp BPF áp dụng <em>trước khi bắt</em> như <code>tcp port 80</code>, <code>host 10.0.0.1</code>) với Display Filter (cú pháp riêng của Wireshark lọc <em>sau khi bắt</em> như <code>dns || http</code>, <code>tcp.port == 443</code>, <code>ip.src == 192.168.1.10</code>).",
      "Trong bản bắt Wireshark của bắt tay 3 bước TCP thành công, 3 gói đầu mang cờ theo đúng thứ tự: <code>[SYN]</code> → <code>[SYN, ACK]</code> → <code>[ACK]</code>. Lưu ý Wireshark mặc định hiển thị <em>Relative Sequence Number</em> bắt đầu từ 0 cho dễ đọc.",
      "Đọc nhanh thông số gói tin: UDP Payload = <code>UDP Length - 8</code>; TCP Payload = <code>IP Total Length - IP Header - TCP Header</code>; cặp gói hỏi–đáp (DNS Query → Response) có Source Port và Destination Port <strong>đảo ngược nhau</strong>.",
    ],
    quickFormulas:
      "<p><strong>Toán tử Display Filter Wireshark:</strong> So sánh bằng <code>==</code>, khác <code>!=</code>, VÀ <code>&amp;&amp;</code>, HOẶC <code>||</code>, PHỦ ĐỊNH <code>!</code>.<br/>Ví dụ: <code>(dns || http) &amp;&amp; ip.addr == 192.168.1.5</code>.</p>",
    examTraps: [
      "Dùng dấu <code>=</code> đơn thay vì <code>==</code> trong Display Filter của Wireshark.",
    ],
  },
  {
    topic: "VLAN, chuyển mạch và topo mạng",
    order: 3,
    inheritsFrom: "Chặng 2: Switch tầng 2, bảng MAC và VLAN 802.1Q.",
    corePrinciples: [
      "Spanning Tree Protocol (<strong>STP — IEEE 802.1D</strong> / RSTP 802.1w) tự động khóa (Blocking) một số cổng dự phòng trên Switch để <strong>ngăn chặn vòng lặp tầng 2 (Layer 2 Loop)</strong> gây bão quảng bá (Broadcast Storm) và trôi bảng MAC.",
      "Cổng <strong>Access</strong> kết nối tới máy trạm PC và chỉ thuộc 1 VLAN duy nhất (khung không gắn thẻ tag khi ra PC); cổng <strong>Trunk</strong> (IEEE 802.1Q) nối giữa hai Switch hoặc Switch–Router để vận chuyển lưu lượng của <strong>nhiều VLAN</strong> cùng lúc (gắn thẻ 4 byte VLAN ID).",
      "Chuỗi lệnh Cisco IOS gán cổng vào VLAN 10: vào cổng <code>interface Fa0/5</code> → <code>switchport mode access</code> → <code>switchport access vlan 10</code>. Lệnh <code>show mac address-table</code> hiển thị bảng ánh xạ <strong>VLAN – Địa chỉ MAC – Kiểu học (Dynamic/Static) – Cổng Switch</strong>.",
    ],
    quickFormulas:
      "<pre><code>Switch(config)# interface FastEthernet0/5\nSwitch(config-if)# switchport mode access\nSwitch(config-if)# switchport access vlan 10</code></pre>",
    examTraps: [
      "Nhầm chức năng STP (chống vòng lặp tầng 2 trên Switch) với giao thức định tuyến OSPF/RIP ở tầng 3.",
    ],
  },
  {
    topic: "Cisco IOS, định tuyến và NAT",
    order: 4,
    inheritsFrom: "Chặng 3: Định tuyến tĩnh/động, Default Route và NAT Overload.",
    corePrinciples: [
      "3 chế độ dòng lệnh Cisco IOS cơ bản: User EXEC (<code>Router&gt;</code> — chỉ xem hạn chế), Privileged EXEC (<code>Router#</code> — vào bằng lệnh <code>enable</code>, dùng để xem toàn bộ cấu hình và lưu), Global Configuration (<code>Router(config)#</code> — vào bằng <code>configure terminal</code> để thay đổi cấu hình).",
      "Phân biệt 2 bộ nhớ cấu hình: <code>running-config</code> nằm trong <strong>RAM</strong> (mất khi tắt điện, xem bằng <code>show running-config</code>); <code>startup-config</code> nằm trong <strong>NVRAM</strong> (lưu lâu dài bằng lệnh <code>copy running-config startup-config</code> hoặc <code>write memory</code>).",
      "Định tuyến tĩnh (Static Route): <code>ip route &lt;mạng đích&gt; &lt;mask&gt; &lt;next-hop | cổng ra&gt;</code>; tuyến mặc định dùng <code>ip route 0.0.0.0 0.0.0.0 &lt;next-hop&gt;</code>. Cấu hình bảo mật cơ bản: <code>enable secret</code> (bảo vệ chế độ <code>#</code>) và <code>line console 0</code> (bảo vệ cổng console).",
      "Cấu hình NAT Overload (PAT) cần gắn <code>ip nat inside</code> cho giao diện LAN, <code>ip nat outside</code> cho giao diện WAN, tạo ACL khớp dải LAN và dùng lệnh <code>ip nat inside source list ... interface ... overload</code>.",
    ],
    quickFormulas:
      "<table><thead><tr><th>Lệnh Cisco IOS</th><th>Chức năng chính</th></tr></thead><tbody>" +
      "<tr><td><code>show running-config</code></td><td>Xem cấu hình đang chạy trong RAM (tại dấu nhắc <code>#</code>)</td></tr>" +
      "<tr><td><code>copy running-config startup-config</code></td><td>Lưu cấu hình từ RAM xuống NVRAM</td></tr>" +
      "<tr><td><code>show ip route</code> / <code>show ip interface brief</code></td><td>Xem bảng định tuyến / trạng thái các cổng giao diện</td></tr>" +
      "</tbody></table>",
    examTraps: [
      "Quên rằng <code>running-config</code> lưu trên RAM sẽ mất sạch sau khi khởi động lại nếu không chạy <code>copy running-config startup-config</code>.",
    ],
  },
];
