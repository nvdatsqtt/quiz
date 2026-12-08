"use client";

/**
 * 8 sơ đồ SVG kỹ thuật tiếng Việt cho Chương 1: Tổng quan Mạng & Mô hình Phân tầng.
 * Thiết kế sắc nét theo hệ tọa độ viewBox chuẩn, dễ đọc trên cả màn hình nhỏ và chế độ phóng to.
 */

export const CH1_DIAGRAMS = {
  topology_comparison: {
    title: "So sánh 4 hình trạng mạng (Topology) phổ biến",
    caption: "Chú ý công thức số liên kết của Mesh đầy đủ: n(n−1)/2 và điểm lỗi đơn (SPOF) ở Star/Bus.",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="So sánh 4 Topology mạng">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {/* Bus */}
        <g transform="translate(15, 16)">
          <rect width="170" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="85" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">BUS (Tuyến tính)</text>
          <line x1="20" y1="100" x2="150" y2="100" stroke="#2563eb" strokeWidth="4" />
          <rect x="14" y="94" width="8" height="12" fill="#dc2626" />
          <rect x="148" y="94" width="8" height="12" fill="#dc2626" />
          {[42, 85, 128].map((x, i) => (
            <g key={i}>
              <line x1={x} y1={i === 1 ? 100 : 62} x2={x} y2={i === 1 ? 138 : 100} stroke="#64748b" strokeWidth="2" />
              <circle cx={x} cy={i === 1 ? 146 : 54} r="10" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
            </g>
          ))}
          <text x="85" y="176" textAnchor="middle" fontSize="10.5" fill="#475569">Đứt cáp trục → sập cả mạng</text>
        </g>
        {/* Star */}
        <g transform="translate(202, 16)">
          <rect width="170" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="85" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">STAR (Hình sao)</text>
          {[[85, 48], [34, 100], [136, 100], [85, 148]].map(([x, y], i) => (
            <g key={i}>
              <line x1="85" y1="98" x2={x} y2={y} stroke="#64748b" strokeWidth="2" />
              <circle cx={x} cy={y} r="9" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
            </g>
          ))}
          <rect x="65" y="86" width="40" height="24" rx="5" fill="#1d4ed8" />
          <text x="85" y="102" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">Switch</text>
          <text x="85" y="176" textAnchor="middle" fontSize="10.5" fill="#475569">Phổ biến nhất ở LAN</text>
        </g>
        {/* Ring */}
        <g transform="translate(389, 16)">
          <rect width="170" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="85" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">RING (Vòng)</text>
          <circle cx="85" cy="98" r="42" fill="none" stroke="#0d9488" strokeWidth="3" />
          {[[85, 56], [127, 98], [85, 140], [43, 98]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="9" fill="#ccfbf1" stroke="#0f766e" strokeWidth="2" />
          ))}
          <text x="85" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f766e">Token ↻</text>
          <text x="85" y="176" textAnchor="middle" fontSize="10.5" fill="#475569">Truyền tuần tự 1 chiều</text>
        </g>
        {/* Full Mesh */}
        <g transform="translate(576, 16)">
          <rect width="170" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="85" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">MESH (Đầy đủ)</text>
          {(() => {
            const pts = [[85, 52], [134, 86], [116, 142], [54, 142], [36, 86]];
            const edges = [];
            for (let i = 0; i < pts.length; i++) {
              for (let j = i + 1; j < pts.length; j++) {
                edges.push(<line key={`${i}-${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke="#94a3b8" strokeWidth="1.5" />);
              }
            }
            return (
              <>
                {edges}
                {pts.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                ))}
              </>
            );
          })()}
          <text x="85" y="176" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b45309">n=5 → 5×4/2 = 10 cáp</text>
        </g>
      </svg>
    ),
  },

  device_domains: {
    title: "Phân chia Miền xung đột (Collision) & Miền quảng bá (Broadcast)",
    caption: "Hub = 1 CD, 1 BD; Switch chia Collision Domain theo từng cổng nhưng giữ chung 1 Broadcast Domain; Router chia cả hai.",
    render: () => (
      <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label="Miền xung đột và miền quảng bá của Hub, Switch, Router">
        <rect width="760" height="230" rx="12" fill="#f8fafc" />
        {/* Hub */}
        <g transform="translate(18, 18)">
          <rect width="228" height="194" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="114" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b91c1c">HUB / REPEATER (Tầng 1)</text>
          <rect x="20" y="38" width="188" height="110" rx="10" fill="#fee2e2" stroke="#ef4444" strokeDasharray="5 3" />
          <text x="114" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991b1b">1 Collision Domain · 1 Broadcast Domain</text>
          <rect x="74" y="66" width="80" height="26" rx="5" fill="#dc2626" />
          <text x="114" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">HUB (4 cổng)</text>
          {[46, 92, 136, 182].map((x, i) => (
            <g key={i}>
              <line x1="114" y1="92" x2={x} y2="124" stroke="#7f1d1d" strokeWidth="1.5" />
              <rect x={x - 12} y="122" width="24" height="16" rx="3" fill="#fff" stroke="#dc2626" />
            </g>
          ))}
          <text x="114" y="176" textAnchor="middle" fontSize="10.5" fill="#475569">Đẩy tín hiệu ra mọi cổng → dễ đụng độ</text>
        </g>
        {/* Switch */}
        <g transform="translate(266, 18)">
          <rect width="228" height="194" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="114" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">SWITCH / BRIDGE (Tầng 2)</text>
          <rect x="18" y="38" width="192" height="110" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeDasharray="5 3" />
          <text x="114" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e40af">1 Broadcast Domain (mặc định)</text>
          <rect x="68" y="64" width="92" height="26" rx="5" fill="#2563eb" />
          <text x="114" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">SWITCH (MAC)</text>
          {[44, 90, 138, 184].map((x, i) => (
            <g key={i}>
              <rect x={x - 18} y="98" width="36" height="44" rx="6" fill="#dcfce7" stroke="#16a34a" />
              <line x1={x} y1="90" x2={x} y2="118" stroke="#166534" strokeWidth="1.5" />
              <text x={x} y="134" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803d">CD {i + 1}</text>
            </g>
          ))}
          <text x="114" y="176" textAnchor="middle" fontSize="10.5" fill="#475569">Mỗi cổng là 1 Collision Domain riêng</text>
        </g>
        {/* Router */}
        <g transform="translate(514, 18)">
          <rect width="228" height="194" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="114" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f766e">ROUTER (Tầng 3)</text>
          <circle cx="114" cy="76" r="22" fill="#0d9488" />
          <text x="114" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">ROUTER</text>
          <line x1="92" y1="84" x2="54" y2="114" stroke="#0f766e" strokeWidth="2" />
          <line x1="136" y1="84" x2="174" y2="114" stroke="#0f766e" strokeWidth="2" />
          <rect x="18" y="108" width="84" height="42" rx="8" fill="#fef3c7" stroke="#d97706" />
          <text x="60" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">LAN 1</text>
          <text x="60" y="141" textAnchor="middle" fontSize="9.5" fill="#92400e">BD 1 · CD 1</text>
          <rect x="126" y="108" width="84" height="42" rx="8" fill="#e0e7ff" stroke="#4f46e5" />
          <text x="168" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3730a3">LAN 2</text>
          <text x="168" y="141" textAnchor="middle" fontSize="9.5" fill="#3730a3">BD 2 · CD 2</text>
          <text x="114" y="176" textAnchor="middle" fontSize="10.5" fill="#475569">Chặn gói Broadcast · Chia cả CD & BD</text>
        </g>
      </svg>
    ),
  },

  duplex_modes: {
    title: "3 Chế độ truyền dẫn theo chiều dữ liệu (Simplex · Half-Duplex · Full-Duplex)",
    caption: "Full-Duplex truyền nhận đồng thời trên 2 kênh độc lập (Switch hiện đại) nên triệt tiêu xung đột.",
    render: () => (
      <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="Ba chế độ truyền Simplex, Half-Duplex, Full-Duplex">
        <rect width="760" height="205" rx="12" fill="#f8fafc" />
        {/* Simplex */}
        <g transform="translate(20, 18)">
          <rect width="720" height="48" rx="8" fill="#ffffff" stroke="#cbd5e1" />
          <text x="16" y="29" fontSize="12.5" fontWeight="700" fill="#1e3a8a">1. Simplex (Đơn công)</text>
          <rect x="210" y="11" width="90" height="26" rx="5" fill="#dbeafe" stroke="#2563eb" />
          <text x="255" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e40af">Bên Phát</text>
          <line x1="308" y1="24" x2="452" y2="24" stroke="#2563eb" strokeWidth="3" />
          <polygon points="452,18 464,24 452,30" fill="#2563eb" />
          <rect x="470" y="11" width="90" height="26" rx="5" fill="#e2e8f0" stroke="#64748b" />
          <text x="515" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">Bên Thu</text>
          <text x="576" y="28" fontSize="11" fill="#475569">Chỉ 1 chiều (TV, Radio)</text>
        </g>
        {/* Half-Duplex */}
        <g transform="translate(20, 78)">
          <rect width="720" height="48" rx="8" fill="#ffffff" stroke="#cbd5e1" />
          <text x="16" y="29" fontSize="12.5" fontWeight="700" fill="#b45309">2. Half-Duplex (Bán song công)</text>
          <rect x="210" y="11" width="90" height="26" rx="5" fill="#fef3c7" stroke="#d97706" />
          <text x="255" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">Máy A</text>
          <line x1="316" y1="18" x2="452" y2="18" stroke="#d97706" strokeWidth="2.5" />
          <polygon points="452,13 462,18 452,23" fill="#d97706" />
          <line x1="458" y1="31" x2="322" y2="31" stroke="#d97706" strokeWidth="2.5" strokeDasharray="5 3" />
          <polygon points="322,26 312,31 322,36" fill="#d97706" />
          <rect x="470" y="11" width="90" height="26" rx="5" fill="#fef3c7" stroke="#d97706" />
          <text x="515" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">Máy B</text>
          <text x="576" y="28" fontSize="11" fill="#475569">Luân phiên 2 chiều (Bộ đàm, Hub)</text>
        </g>
        {/* Full-Duplex */}
        <g transform="translate(20, 138)">
          <rect width="720" height="48" rx="8" fill="#ffffff" stroke="#cbd5e1" />
          <text x="16" y="29" fontSize="12.5" fontWeight="700" fill="#047857">3. Full-Duplex (Song công)</text>
          <rect x="210" y="11" width="90" height="26" rx="5" fill="#d1fae5" stroke="#059669" />
          <text x="255" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">Máy A</text>
          <line x1="312" y1="17" x2="452" y2="17" stroke="#059669" strokeWidth="3" />
          <polygon points="452,12 463,17 452,22" fill="#059669" />
          <line x1="460" y1="32" x2="320" y2="32" stroke="#059669" strokeWidth="3" />
          <polygon points="320,27 309,32 320,37" fill="#059669" />
          <rect x="470" y="11" width="90" height="26" rx="5" fill="#d1fae5" stroke="#059669" />
          <text x="515" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">Máy B</text>
          <text x="576" y="28" fontSize="11" fill="#475569">Đồng thời 2 chiều (Switch, ĐT)</text>
        </g>
      </svg>
    ),
  },

  switching_comparison: {
    title: "Chuyển mạch Kênh (Circuit Switching) vs Chuyển mạch Gói (Packet Switching)",
    caption: "Internet sử dụng Chuyển mạch gói Store-and-Forward để chia sẻ băng thông linh hoạt theo thống kê (Statistical Multiplexing).",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="So sánh Chuyển mạch kênh và Chuyển mạch gói">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {/* Circuit Switching */}
        <g transform="translate(18, 16)">
          <rect width="352" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="176" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9a3412">CHUYỂN MẠCH KÊNH (Circuit Switching)</text>
          <rect x="18" y="54" width="54" height="30" rx="6" fill="#ffedd5" stroke="#ea580c" />
          <text x="45" y="73" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9a3412">Nguồn</text>
          <rect x="280" y="54" width="54" height="30" rx="6" fill="#ffedd5" stroke="#ea580c" />
          <text x="307" y="73" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9a3412">Đích</text>
          <path d="M 72 69 L 130 69 L 222 69 L 280 69" stroke="#ea580c" strokeWidth="6" fill="none" />
          <circle cx="136" cy="69" r="14" fill="#fff" stroke="#ea580c" strokeWidth="2.5" />
          <circle cx="216" cy="69" r="14" fill="#fff" stroke="#ea580c" strokeWidth="2.5" />
          <text x="176" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#c2410c">Dành riêng 1 kênh vật lý cố định (FDM / TDM)</text>
          <text x="20" y="138" fontSize="11" fill="#334155">• 3 pha: Thiết lập kênh → Truyền → Giải phóng</text>
          <text x="20" y="156" fontSize="11" fill="#334155">• Băng thông đảm bảo, trễ ổn định (mạng PSTN)</text>
          <text x="20" y="174" fontSize="11" fill="#dc2626">• Nhược: Lãng phí kênh khi không có dữ liệu gửi</text>
        </g>
        {/* Packet Switching */}
        <g transform="translate(390, 16)">
          <rect width="352" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="176" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">CHUYỂN MẠCH GÓI (Packet Switching)</text>
          <rect x="18" y="54" width="54" height="30" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="45" y="73" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e40af">Nguồn</text>
          <rect x="280" y="54" width="54" height="30" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="307" y="73" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e40af">Đích</text>
          <line x1="72" y1="69" x2="280" y2="69" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="92" y="57" width="28" height="22" rx="4" fill="#2563eb" />
          <text x="106" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">P3</text>
          <rect x="148" y="45" width="56" height="44" rx="7" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="176" y="64" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">Router</text>
          <text x="176" y="79" textAnchor="middle" fontSize="8.5" fill="#1d4ed8">Store &amp; Fwd</text>
          <rect x="226" y="57" width="28" height="22" rx="4" fill="#0d9488" />
          <text x="240" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">P1</text>
          <text x="176" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e40af">Chia thông điệp thành gói nhỏ, dùng chung đường truyền</text>
          <text x="20" y="138" fontSize="11" fill="#334155">• Nhận trọn gói (Store) rồi mới chuyển tiếp (Forward)</text>
          <text x="20" y="156" fontSize="11" fill="#334155">• Hiệu suất sử dụng đường truyền cao hơn hẳn</text>
          <text x="20" y="174" fontSize="11" fill="#b45309">• Nhược: Có thể tắc nghẽn, trễ hàng đợi và mất gói</text>
        </g>
      </svg>
    ),
  },

  osi_tcpip_mapping: {
    title: "Ánh xạ 7 tầng OSI ↔ 5 tầng TCP/IP chuẩn học thuật (Kurose-Ross)",
    caption: "Ghi nhớ: 3 tầng trên cùng của OSI (7, 6, 5) gộp thành 1 tầng Ứng dụng trong TCP/IP; ghi nhớ PDU từng tầng.",
    render: () => (
      <svg viewBox="0 0 760 275" className="w-full h-auto" role="img" aria-label="Ánh xạ mô hình OSI 7 tầng và TCP/IP 5 tầng">
        <rect width="760" height="275" rx="12" fill="#f8fafc" />
        <text x="150" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">MÔ HÌNH OSI (7 TẦNG)</text>
        <text x="415" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f766e">TCP/IP (5 TẦNG)</text>
        <text x="640" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#6b21a8">PDU &amp; GIAO THỨC</text>
        {[
          { y: 36, osi: "7. Ứng dụng (Application)", c: "#dbeafe", s: "#2563eb" },
          { y: 69, osi: "6. Trình diễn (Presentation)", c: "#dbeafe", s: "#2563eb" },
          { y: 102, osi: "5. Phiên (Session)", c: "#dbeafe", s: "#2563eb" },
          { y: 135, osi: "4. Giao vận (Transport)", c: "#d1fae5", s: "#059669" },
          { y: 168, osi: "3. Mạng (Network)", c: "#fef3c7", s: "#d97706" },
          { y: 201, osi: "2. Liên kết dữ liệu (Data Link)", c: "#fce7f3", s: "#db2777" },
          { y: 234, osi: "1. Vật lý (Physical)", c: "#e2e8f0", s: "#475569" },
        ].map((r, i) => (
          <g key={i}>
            <rect x="24" y={r.y} width="252" height="28" rx="6" fill={r.c} stroke={r.s} />
            <text x="36" y={r.y + 18} fontSize="11.5" fontWeight="700" fill="#0f172a">{r.osi}</text>
          </g>
        ))}
        {/* TCP/IP merged top */}
        <rect x="308" y="36" width="214" height="94" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
        <text x="415" y="78" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">5. Ứng dụng (Application)</text>
        <text x="415" y="98" textAnchor="middle" fontSize="10.5" fill="#1e40af">Gộp 7 + 6 + 5 của OSI</text>

        <rect x="308" y="135" width="214" height="28" rx="6" fill="#d1fae5" stroke="#059669" />
        <text x="415" y="153" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#065f46">4. Giao vận (Transport)</text>

        <rect x="308" y="168" width="214" height="28" rx="6" fill="#fef3c7" stroke="#d97706" />
        <text x="415" y="186" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#92400e">3. Mạng (Network / Internet)</text>

        <rect x="308" y="201" width="214" height="28" rx="6" fill="#fce7f3" stroke="#db2777" />
        <text x="415" y="219" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9d174d">2. Liên kết (Link)</text>

        <rect x="308" y="234" width="214" height="28" rx="6" fill="#e2e8f0" stroke="#475569" />
        <text x="415" y="252" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e293b">1. Vật lý (Physical)</text>

        {/* PDU & Protocols */}
        {[
          { y: 36, h: 94, t1: "Message / Data", t2: "HTTP, DNS, SMTP, FTP, DHCP" },
          { y: 135, h: 28, t1: "Segment (TCP) / Datagram (UDP)", t2: "" },
          { y: 168, h: 28, t1: "Packet / Datagram (IP, ICMP, OSPF)", t2: "" },
          { y: 201, h: 28, t1: "Frame (Ethernet, Wi-Fi, PPP, MAC)", t2: "" },
          { y: 234, h: 28, t1: "Bit (Cáp đồng, Quang, Sóng RF)", t2: "" },
        ].map((p, i) => (
          <g key={i}>
            <rect x="536" y={p.y} width="204" height={p.h} rx="6" fill="#ffffff" stroke="#cbd5e1" />
            <text x="638" y={p.y + (p.t2 ? 42 : 18)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#581c87">{p.t1}</text>
            {p.t2 && <text x="638" y={p.y + 62} textAnchor="middle" fontSize="10" fill="#475569">{p.t2}</text>}
          </g>
        ))}
      </svg>
    ),
  },

  encapsulation_addressing: {
    title: "Quá trình Đóng gói (Encapsulation) & Phân biệt địa chỉ qua từng tầng",
    caption: "Tầng 2 là tầng DUY NHẤT vừa thêm Header (H2) ở đầu vừa thêm Trailer/FCS (T2) ở cuối khung.",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="Quá trình đóng gói PDU qua các tầng">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {/* App */}
        <text x="20" y="42" fontSize="11.5" fontWeight="700" fill="#1e3a8a">Tầng Ứng dụng</text>
        <rect x="260" y="22" width="240" height="30" rx="5" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
        <text x="380" y="41" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e40af">DATA (Thông điệp)</text>
        <text x="530" y="41" fontSize="10.5" fill="#475569">PDU: Message</text>

        {/* Transport */}
        <text x="20" y="88" fontSize="11.5" fontWeight="700" fill="#065f46">Tầng Giao vận</text>
        <rect x="200" y="68" width="60" height="30" rx="4" fill="#10b981" />
        <text x="230" y="87" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">H4 (Port)</text>
        <rect x="260" y="68" width="240" height="30" rx="4" fill="#dbeafe" stroke="#2563eb" />
        <text x="380" y="87" textAnchor="middle" fontSize="11" fill="#1e3a8a">DATA</text>
        <text x="530" y="87" fontSize="10.5" fill="#065f46">PDU: Segment · Địa chỉ Cổng</text>

        {/* Network */}
        <text x="20" y="134" fontSize="11.5" fontWeight="700" fill="#b45309">Tầng Mạng</text>
        <rect x="140" y="114" width="60" height="30" rx="4" fill="#f59e0b" />
        <text x="170" y="133" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">H3 (IP)</text>
        <rect x="200" y="114" width="60" height="30" rx="4" fill="#10b981" />
        <text x="230" y="133" textAnchor="middle" fontSize="10" fill="#fff">H4</text>
        <rect x="260" y="114" width="240" height="30" rx="4" fill="#dbeafe" stroke="#2563eb" />
        <text x="380" y="133" textAnchor="middle" fontSize="11" fill="#1e3a8a">DATA</text>
        <text x="530" y="133" fontSize="10.5" fill="#b45309">PDU: Packet · IP (đầu-cuối)</text>

        {/* Data Link */}
        <text x="20" y="180" fontSize="11.5" fontWeight="700" fill="#9d174d">Tầng Liên kết</text>
        <rect x="76" y="160" width="64" height="30" rx="4" fill="#db2777" />
        <text x="108" y="179" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">H2 (MAC)</text>
        <rect x="140" y="160" width="60" height="30" rx="4" fill="#f59e0b" />
        <text x="170" y="179" textAnchor="middle" fontSize="10" fill="#fff">H3</text>
        <rect x="200" y="160" width="60" height="30" rx="4" fill="#10b981" />
        <text x="230" y="179" textAnchor="middle" fontSize="10" fill="#fff">H4</text>
        <rect x="260" y="160" width="240" height="30" rx="4" fill="#dbeafe" stroke="#2563eb" />
        <text x="380" y="179" textAnchor="middle" fontSize="11" fill="#1e3a8a">DATA</text>
        <rect x="500" y="160" width="56" height="30" rx="4" fill="#be185d" />
        <text x="528" y="179" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">T2 (FCS)</text>
        <text x="568" y="179" fontSize="10.5" fontWeight="700" fill="#9d174d">Frame · MAC đổi từng chặng</text>
      </svg>
    ),
  },

  nodal_delay_pipeline: {
    title: "4 Thành phần Trễ Nút (Nodal Delay) tại một Router",
    caption: "Phân biệt rõ d_trans = L/R (phụ thuộc kích thước gói L và tốc độ liên kết R) với d_prop = d/s (phụ thuộc chiều dài cáp d).",
    render: () => (
      <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="4 thành phần trễ nút tại Router">
        <rect width="760" height="205" rx="12" fill="#f8fafc" />
        <text x="380" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
          d_nodal = d_proc + d_queue + d_trans (L/R) + d_prop (d/s)
        </text>
        {[
          { x: 20, w: 162, bg: "#e0e7ff", st: "#4f46e5", t: "1. d_proc (Xử lý)", f: "Kiểm lỗi bit, tra bảng", s: "Vài µs (rất nhỏ)" },
          { x: 204, w: 162, bg: "#fee2e2", st: "#dc2626", t: "2. d_queue (Hàng đợi)", f: "Chờ trong buffer", s: "Biến động theo tải La/R" },
          { x: 388, w: 162, bg: "#fef3c7", st: "#d97706", t: "3. d_trans (Truyền)", f: "d_trans = L / R", s: "Đẩy hết L bit lên dây" },
          { x: 572, w: 168, bg: "#d1fae5", st: "#059669", t: "4. d_prop (Lan truyền)", f: "d_prop = d / s", s: "Sóng chạy từ A → B" },
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x} y="48" width={b.w} height="114" rx="10" fill={b.bg} stroke={b.st} strokeWidth="2" />
            <text x={b.x + b.w / 2} y="74" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{b.t}</text>
            <text x={b.x + b.w / 2} y="106" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={b.st}>{b.f}</text>
            <text x={b.x + b.w / 2} y="138" textAnchor="middle" fontSize="10.5" fill="#334155">{b.s}</text>
            {i < 3 && (
              <>
                <line x1={b.x + b.w + 2} y1="105" x2={b.x + b.w + 16} y2="105" stroke="#475569" strokeWidth="2.5" />
                <polygon points={`${b.x + b.w + 14},99 ${b.x + b.w + 22},105 ${b.x + b.w + 14},111`} fill="#475569" />
              </>
            )}
          </g>
        ))}
        <text x="380" y="186" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          Lưu ý thi: Thông lượng đầu-cuối = min(R₁, R₂, ..., Rₙ) (nút cổ chai). Khi La/R → 1 thì d_queue → ∞ và tràn bộ đệm gây mất gói.
        </text>
      </svg>
    ),
  },

  client_server_vs_p2p: {
    title: "Kiến trúc Client–Server vs Ngang hàng (P2P)",
    caption: "Client–Server có máy chủ luôn bật (IP tĩnh); P2P có khả năng tự mở rộng (Self-scalability) vì mỗi peer vừa tải vừa chia sẻ.",
    render: () => (
      <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="So sánh kiến trúc Client-Server và P2P">
        <rect width="760" height="205" rx="12" fill="#f8fafc" />
        {/* Client-Server */}
        <g transform="translate(18, 16)">
          <rect width="352" height="173" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="176" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">CLIENT – SERVER</text>
          <rect x="136" y="42" width="80" height="36" rx="6" fill="#1d4ed8" />
          <text x="176" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">SERVER</text>
          {[62, 176, 290].map((x, i) => (
            <g key={i}>
              <line x1="176" y1="78" x2={x} y2="118" stroke="#3b82f6" strokeWidth="2" />
              <rect x={x - 32} y="118" width="64" height="26" rx="5" fill="#dbeafe" stroke="#2563eb" />
              <text x={x} y="135" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e40af">Client {i + 1}</text>
            </g>
          ))}
          <text x="176" y="162" textAnchor="middle" fontSize="10.5" fill="#475569">Clients không giao tiếp trực tiếp · Tải dồn về Server</text>
        </g>
        {/* P2P */}
        <g transform="translate(390, 16)">
          <rect width="352" height="173" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="176" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#047857">PEER-TO-PEER (P2P)</text>
          {(() => {
            const pts = [[176, 54], [268, 96], [224, 136], [128, 136], [84, 96]];
            const lines = [];
            for (let i = 0; i < pts.length; i++) {
              for (let j = i + 1; j < pts.length; j++) {
                lines.push(<line key={`${i}-${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke="#10b981" strokeWidth="1.5" />);
              }
            }
            return (
              <>
                {lines}
                {pts.map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r="15" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065f46">P{i + 1}</text>
                  </g>
                ))}
              </>
            );
          })()}
          <text x="176" y="162" textAnchor="middle" fontSize="10.5" fill="#475569">Tự mở rộng băng thông · Không cần server trung tâm</text>
        </g>
      </svg>
    ),
  },
};
