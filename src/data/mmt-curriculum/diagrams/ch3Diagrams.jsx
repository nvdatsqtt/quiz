"use client";

/**
 * 6 sơ đồ SVG kỹ thuật tiếng Việt cho Chương 3: Tầng Mạng, Địa chỉ IP & Định tuyến.
 */

export const CH3_DIAGRAMS = {
  routing_vs_forwarding: {
    title: "Phân biệt Định tuyến (Routing — Control Plane) & Chuyển tiếp (Forwarding — Data Plane)",
    caption: "Forwarding diễn ra ở mức nano giây (phần cứng) dùng quy tắc Longest Prefix Match; Routing tính toán đường đi toàn mạng (mức mili giây/giây).",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="Phân biệt Routing và Forwarding tại Router">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* Control plane */}
        <rect x="24" y="18" width="712" height="72" rx="10" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
        <text x="42" y="42" fontSize="13" fontWeight="700" fill="#1e3a8a">CONTROL PLANE — ĐỊNH TUYẾN (Routing · Toàn mạng · Phần mềm)</text>
        <text x="42" y="64" fontSize="11.5" fill="#1e40af">
          Giao thức định tuyến (OSPF, RIP, BGP) trao đổi thông tin topology → chạy thuật toán (Dijkstra / Bellman-Ford) → tạo Bảng chuyển tiếp.
        </text>

        {/* Arrow down */}
        <line x1="380" y1="90" x2="380" y2="116" stroke="#1d4ed8" strokeWidth="3" />
        <polygon points="373,114 380,124 387,114" fill="#1d4ed8" />
        <text x="394" y="110" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Nạp bảng chuyển tiếp (Forwarding Table)</text>

        {/* Data plane */}
        <rect x="24" y="126" width="712" height="74" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <text x="42" y="150" fontSize="13" fontWeight="700" fill="#065f46">DATA PLANE — CHUYỂN TIẾP (Forwarding · Cục bộ tại 1 Router · Phần cứng)</text>
        <text x="42" y="172" fontSize="11.5" fill="#047857">
          Đọc IP đích của gói tin đến cổng vào → tra bảng theo <tspan fontWeight="700">Longest Prefix Match</tspan> (tiền tố dài nhất) → đẩy ra đúng cổng ra (ns).
        </text>
      </svg>
    ),
  },

  ipv4_classes_cidr: {
    title: "Phân lớp IPv4 (A/B/C), Dải IP Private (RFC 1918) & Quy tắc chia Subnet CIDR",
    caption: "Công thức vàng chia mạng con: số Host hợp lệ = 2^(32 − /n) − 2 (trừ địa chỉ Network và Broadcast).",
    render: () => (
      <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label="Phân lớp IPv4 và CIDR">
        <rect width="760" height="225" rx="12" fill="#f8fafc" />
        {/* Table header */}
        <rect x="20" y="16" width="720" height="28" rx="6" fill="#1e3a8a" />
        <text x="68" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">Lớp</text>
        <text x="190" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">Octet đầu (Bit đầu)</text>
        <text x="330" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">Mask mặc định</text>
        <text x="560" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">Dải IP Private (RFC 1918) / Ghi chú</text>
        {[
          { y: 48, c: "Lớp A", r: "1 – 126 (0...)", m: "/8 (255.0.0.0)", p: "10.0.0.0/8 · (127.0.0.0/8 = Loopback)", bg: "#ffffff" },
          { y: 80, c: "Lớp B", r: "128 – 191 (10...)", m: "/16 (255.255.0.0)", p: "172.16.0.0 – 172.31.255.255 (/12)", bg: "#f1f5f9" },
          { y: 112, c: "Lớp C", r: "192 – 223 (110...)", m: "/24 (255.255.255.0)", p: "192.168.0.0/16 · Phổ biến ở LAN gia đình", bg: "#ffffff" },
          { y: 144, c: "Lớp D / E", r: "224–239 / 240–255", m: "Không chia Net/Host", p: "D: Multicast (1110) · E: Dự phòng (1111)", bg: "#f1f5f9" },
        ].map((row, i) => (
          <g key={i}>
            <rect x="20" y={row.y} width="720" height="30" rx="4" fill={row.bg} stroke="#cbd5e1" />
            <text x="68" y={row.y + 19} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d4ed8">{row.c}</text>
            <text x="190" y={row.y + 19} textAnchor="middle" fontSize="11" fill="#0f172a">{row.r}</text>
            <text x="330" y={row.y + 19} textAnchor="middle" fontSize="11" fontWeight="600" fill="#047857">{row.m}</text>
            <text x="560" y={row.y + 19} textAnchor="middle" fontSize="11" fill="#334155">{row.p}</text>
          </g>
        ))}
        {/* CIDR rule */}
        <rect x="20" y="182" width="720" height="30" rx="6" fill="#fef3c7" stroke="#d97706" />
        <text x="380" y="201" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#92400e">
          Mẹo CIDR: /24→256 IP (254 host) · /25→128 (126) · /26→64 (62) · /27→32 (30) · /28→16 (14) · /30→4 (2 host cho kết nối P2P)
        </text>
      </svg>
    ),
  },

  ipv4_header_fragmentation: {
    title: "Cấu trúc Header IPv4 (20 Byte chuẩn) & Cơ chế Phân mảnh (Fragmentation)",
    caption: "Đơn vị của Fragment Offset là 8 Byte (Payload mỗi mảnh không phải mảnh cuối phải chia hết cho 8). MF=1 còn mảnh sau, MF=0 là mảnh cuối.",
    render: () => (
      <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label="Header IPv4 20 byte và phân mảnh">
        <rect width="760" height="225" rx="12" fill="#f8fafc" />
        {/* 5 rows of 32 bits */}
        <g transform="translate(24, 16)">
          <rect x="0" y="0" width="90" height="30" fill="#dbeafe" stroke="#2563eb" />
          <text x="45" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">Ver (4b)</text>
          <rect x="90" y="0" width="90" height="30" fill="#dbeafe" stroke="#2563eb" />
          <text x="135" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">IHL (4b)</text>
          <rect x="180" y="0" width="180" height="30" fill="#e0e7ff" stroke="#4f46e5" />
          <text x="270" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3730a3">Type of Service / DSCP (8b)</text>
          <rect x="360" y="0" width="352" height="30" fill="#bfdbfe" stroke="#1d4ed8" />
          <text x="536" y="19" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">Total Length (16 bit — Header + Data)</text>

          {/* Row 2: Fragmentation */}
          <rect x="0" y="30" width="360" height="32" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <text x="180" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">Identification (16 bit — Mã nhận diện các mảnh cùng gói)</text>
          <rect x="360" y="30" width="110" height="32" fill="#fde68a" stroke="#d97706" strokeWidth="1.8" />
          <text x="415" y="50" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">Flags (DF, MF)</text>
          <rect x="470" y="30" width="242" height="32" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <text x="591" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">Fragment Offset (13b × 8 Byte)</text>

          {/* Row 3 */}
          <rect x="0" y="62" width="180" height="30" fill="#d1fae5" stroke="#059669" />
          <text x="90" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">TTL (8b — Giảm 1/hop)</text>
          <rect x="180" y="62" width="180" height="30" fill="#d1fae5" stroke="#059669" />
          <text x="270" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">Protocol (6=TCP, 17=UDP)</text>
          <rect x="360" y="62" width="352" height="30" fill="#fce7f3" stroke="#db2777" />
          <text x="536" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9d174d">Header Checksum (16b — Chỉ kiểm tra Header)</text>

          {/* Row 4 & 5 */}
          <rect x="0" y="92" width="712" height="28" fill="#ffffff" stroke="#64748b" />
          <text x="356" y="110" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">Source IP Address (32 bit)</text>
          <rect x="0" y="120" width="712" height="28" fill="#ffffff" stroke="#64748b" />
          <text x="356" y="138" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">Destination IP Address (32 bit)</text>
        </g>

        <rect x="24" y="174" width="712" height="36" rx="8" fill="#fffbeb" stroke="#f59e0b" />
        <text x="380" y="196" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">
          Phân mảnh tại Router (IPv4) · Tái hợp (Reassembly) CHỈ thực hiện tại Host đích · IPv6 KHÔNG phân mảnh tại Router!
        </text>
      </svg>
    ),
  },

  dhcp_dora_arp: {
    title: "Quy trình Cấp IP động DHCP (DORA) & Phân giải Địa chỉ ARP",
    caption: "DHCP dùng UDP (cổng 67/68) gồm 4 bước Discover→Offer→Request→ACK; ARP gửi Request Broadcast và nhận Reply Unicast.",
    render: () => (
      <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label="Quy trình DHCP DORA và ARP">
        <rect width="760" height="225" rx="12" fill="#f8fafc" />
        {/* DHCP DORA */}
        <g transform="translate(18, 16)">
          <rect width="354" height="193" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <text x="177" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">DHCP — 4 bước DORA (UDP 68 ↔ 67)</text>
          <line x1="66" y1="40" x2="66" y2="176" stroke="#94a3b8" strokeWidth="2" />
          <line x1="288" y1="40" x2="288" y2="176" stroke="#94a3b8" strokeWidth="2" />
          <text x="66" y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Client</text>
          <text x="288" y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">DHCP Server</text>

          {[
            { y: 62, dir: "r", lbl: "1. Discover (Broadcast 255.255.255.255)" },
            { y: 94, dir: "l", lbl: "2. Offer (Đề xuất IP + Mask + GW + DNS)" },
            { y: 126, dir: "r", lbl: "3. Request (Broadcast xác nhận chọn IP)" },
            { y: 158, dir: "l", lbl: "4. ACK (Chính thức cấp phát + Lease Time)" },
          ].map((m, i) => (
            <g key={i}>
              <line x1="72" y1={m.y} x2="282" y2={m.y} stroke={m.dir === "r" ? "#2563eb" : "#059669"} strokeWidth="2" />
              {m.dir === "r" ? (
                <polygon points={`278,${m.y - 5} 288,${m.y} 278,${m.y + 5}`} fill="#2563eb" />
              ) : (
                <polygon points={`76,${m.y - 5} 66,${m.y} 76,${m.y + 5}`} fill="#059669" />
              )}
              <text x="177" y={m.y - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">{m.lbl}</text>
            </g>
          ))}
        </g>

        {/* ARP */}
        <g transform="translate(388, 16)">
          <rect width="354" height="193" rx="10" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
          <text x="177" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400e">ARP — Phân giải IP → MAC trong cùng LAN</text>
          <rect x="26" y="44" width="84" height="32" rx="6" fill="#fef3c7" stroke="#d97706" />
          <text x="68" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">Host A</text>
          <rect x="244" y="44" width="84" height="32" rx="6" fill="#d1fae5" stroke="#059669" />
          <text x="286" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">Host B</text>

          <line x1="110" y1="98" x2="244" y2="98" stroke="#dc2626" strokeWidth="2.5" />
          <polygon points="240,93 250,98 240,103" fill="#dc2626" />
          <text x="177" y="92" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#dc2626">ARP Request (Broadcast FF:FF:FF:FF:FF:FF)</text>
          <text x="177" y="112" textAnchor="middle" fontSize="9.8" fill="#475569">&ldquo;Ai có IP 192.168.1.5? Hãy báo MAC cho tôi!&rdquo;</text>

          <line x1="244" y1="142" x2="110" y2="142" stroke="#059669" strokeWidth="2.5" />
          <polygon points="114,137 104,142 114,147" fill="#059669" />
          <text x="177" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">ARP Reply (Unicast trực tiếp về Host A)</text>
          <text x="177" y="156" textAnchor="middle" fontSize="9.8" fill="#475569">&ldquo;Là tôi! MAC của tôi là 00:1A:2B:...&rdquo;</text>

          <text x="177" y="180" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
            Lưu vào ARP Cache (TTL ~20 phút). Không vượt qua Router!
          </text>
        </g>
      </svg>
    ),
  },

  nat_pat_table: {
    title: "Biên dịch Địa chỉ & Cổng NAT / PAT (NAPT) tại Router biên",
    caption: "NAT/PAT ánh xạ cặp (IP Private, Port nội bộ) ↔ (IP Public duy nhất, Port ngoài mới) giúp nhiều máy LAN dùng chung 1 IP Public.",
    render: () => (
      <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="Cơ chế bảng biên dịch NAT PAT">
        <rect width="760" height="205" rx="12" fill="#f8fafc" />
        {/* LAN */}
        <rect x="18" y="24" width="180" height="156" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeDasharray="4 3" />
        <text x="108" y="44" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e40af">Mạng LAN (IP Private)</text>
        <rect x="34" y="58" width="148" height="36" rx="6" fill="#fff" stroke="#2563eb" />
        <text x="108" y="80" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">10.0.0.1 : 3345</text>
        <rect x="34" y="112" width="148" height="36" rx="6" fill="#fff" stroke="#2563eb" />
        <text x="108" y="134" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">10.0.0.2 : 3345</text>

        {/* NAT Router + Table */}
        <rect x="234" y="20" width="292" height="164" rx="10" fill="#ffffff" stroke="#7c3aed" strokeWidth="2" />
        <rect x="234" y="20" width="292" height="30" rx="10" fill="#7c3aed" />
        <text x="380" y="39" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">NAT/PAT Router (IP Public: 138.76.29.7)</text>
        <text x="307" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6b21a8">Phía LAN (Inside)</text>
        <text x="453" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">Phía WAN (Outside)</text>
        <line x1="246" y1="76" x2="514" y2="76" stroke="#cbd5e1" />
        <text x="307" y="98" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#0f172a">10.0.0.1:3345</text>
        <text x="380" y="98" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7c3aed">↔</text>
        <text x="453" y="98" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#047857">138.76.29.7:5001</text>
        <text x="307" y="126" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#0f172a">10.0.0.2:3345</text>
        <text x="380" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7c3aed">↔</text>
        <text x="453" y="126" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#047857">138.76.29.7:5002</text>
        <text x="380" y="164" textAnchor="middle" fontSize="10" fill="#475569">Đổi cả IP nguồn &amp; Port nguồn khi đi ra Internet</text>

        {/* Internet */}
        <rect x="562" y="48" width="180" height="108" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <text x="652" y="76" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065f46">INTERNET</text>
        <text x="652" y="102" textAnchor="middle" fontSize="10.5" fill="#047857">Web Server</text>
        <text x="652" y="122" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#0f172a">128.119.40.186:80</text>

        <line x1="198" y1="102" x2="234" y2="102" stroke="#2563eb" strokeWidth="2.5" />
        <line x1="526" y1="102" x2="562" y2="102" stroke="#059669" strokeWidth="2.5" />
      </svg>
    ),
  },

  igp_egp_routing: {
    title: "Phân tầng Định tuyến Internet: Nội vùng IGP (RIP, OSPF) & Liên vùng EGP (BGP)",
    caption: "RIP dùng Distance-Vector (Bellman-Ford, max 15 hop); OSPF dùng Link-State (Dijkstra, chạy trực tiếp trên IP); BGP dùng Path-Vector (TCP 179).",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="So sánh định tuyến IGP RIP OSPF và EGP BGP">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* AS 1 */}
        <rect x="20" y="20" width="290" height="142" rx="12" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
        <text x="165" y="42" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">AS 1 (Hệ tự trị 1) — Dùng IGP</text>
        <rect x="38" y="56" width="116" height="44" rx="8" fill="#ffffff" stroke="#2563eb" />
        <text x="96" y="74" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">OSPF (Link-State)</text>
        <text x="96" y="90" textAnchor="middle" fontSize="9.5" fill="#475569">Dijkstra · Metric: Cost</text>
        <rect x="176" y="56" width="116" height="44" rx="8" fill="#ffffff" stroke="#2563eb" />
        <text x="234" y="74" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">RIP (Dist-Vector)</text>
        <text x="234" y="90" textAnchor="middle" fontSize="9.5" fill="#475569">Bellman-Ford · ≤15 hop</text>
        <text x="165" y="132" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1e40af">Tối ưu hiệu năng đường đi ngắn nhất trong AS</text>

        {/* BGP Link */}
        <line x1="310" y1="90" x2="450" y2="90" stroke="#dc2626" strokeWidth="4" />
        <rect x="328" y="64" width="104" height="50" rx="8" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
        <text x="380" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b91c1c">eBGP (EGP)</text>
        <text x="380" y="102" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#991b1b">TCP port 179</text>

        {/* AS 2 */}
        <rect x="450" y="20" width="290" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <text x="595" y="42" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#065f46">AS 2 (Hệ tự trị 2) — Dùng IGP</text>
        <circle cx="520" cy="96" r="22" fill="#fff" stroke="#059669" strokeWidth="2" />
        <text x="520" y="100" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">R1</text>
        <circle cx="670" cy="96" r="22" fill="#fff" stroke="#059669" strokeWidth="2" />
        <text x="670" y="100" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">R2</text>
        <line x1="542" y1="96" x2="648" y2="96" stroke="#059669" strokeWidth="2" />
        <text x="595" y="140" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#047857">iBGP lan truyền tuyến ngoài vào trong AS</text>

        <rect x="20" y="174" width="720" height="28" rx="6" fill="#ffffff" stroke="#cbd5e1" />
        <text x="380" y="192" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
          Ghi nhớ thi: BGP định tuyến theo Chính sách (Policy) &amp; AS-PATH (chống lặp tuyến), KHÔNG chỉ chọn đường ngắn nhất.
        </text>
      </svg>
    ),
  },
};
