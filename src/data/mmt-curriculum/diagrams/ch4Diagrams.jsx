"use client";

/**
 * 3 sơ đồ SVG kỹ thuật tiếng Việt cho Chương 4: Tầng Giao vận (UDP & TCP).
 */

export const CH4_DIAGRAMS = {
  demux_udp_vs_tcp: {
    title: "Phân kênh (Demultiplexing): Socket UDP (2-tuple) vs Socket TCP (4-tuple)",
    caption: "UDP chỉ dựa vào (IP đích, Port đích) → nhiều Client gửi cùng 1 Socket Server; TCP phân biệt bằng bộ 4 (IP nguồn, Port nguồn, IP đích, Port đích).",
    render: () => (
      <svg viewBox="0 0 760 210" className="w-full h-auto" role="img" aria-label="So sánh phân kênh UDP 2-tuple và TCP 4-tuple">
        <rect width="760" height="210" rx="12" fill="#f8fafc" />
        {/* UDP */}
        <g transform="translate(18, 16)">
          <rect width="352" height="178" rx="10" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
          <rect width="352" height="30" rx="10" fill="#fef3c7" />
          <text x="176" y="20" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#92400e">UDP — Phân kênh 2-tuple (Phi kết nối)</text>
          <rect x="20" y="48" width="96" height="32" rx="6" fill="#ffedd5" stroke="#ea580c" />
          <text x="68" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9a3412">Client A (SP:5001)</text>
          <rect x="20" y="106" width="96" height="32" rx="6" fill="#ffedd5" stroke="#ea580c" />
          <text x="68" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9a3412">Client B (SP:6002)</text>

          <line x1="116" y1="64" x2="210" y2="92" stroke="#d97706" strokeWidth="2" />
          <line x1="116" y1="122" x2="210" y2="96" stroke="#d97706" strokeWidth="2" />

          <rect x="210" y="68" width="124" height="52" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <text x="272" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">1 Socket UDP</text>
          <text x="272" y="108" textAnchor="middle" fontSize="10" fill="#b45309">(IP_S, Port 53)</text>
          <text x="176" y="162" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b45309">Chung 1 Socket đích dù khác IP/Port nguồn</text>
        </g>

        {/* TCP */}
        <g transform="translate(390, 16)">
          <rect width="352" height="178" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <rect width="352" height="30" rx="10" fill="#dbeafe" />
          <text x="176" y="20" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">TCP — Phân kênh 4-tuple (Hướng kết nối)</text>
          <rect x="20" y="48" width="96" height="32" rx="6" fill="#eff6ff" stroke="#2563eb" />
          <text x="68" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e40af">Client A (SP:5001)</text>
          <rect x="20" y="106" width="96" height="32" rx="6" fill="#eff6ff" stroke="#2563eb" />
          <text x="68" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e40af">Client B (SP:5001)</text>

          <line x1="116" y1="64" x2="206" y2="64" stroke="#2563eb" strokeWidth="2" />
          <line x1="116" y1="122" x2="206" y2="122" stroke="#059669" strokeWidth="2" />

          <rect x="206" y="46" width="128" height="36" rx="6" fill="#dbeafe" stroke="#1d4ed8" />
          <text x="270" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">Socket riêng cho A</text>
          <rect x="206" y="104" width="128" height="36" rx="6" fill="#d1fae5" stroke="#059669" />
          <text x="270" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">Socket riêng cho B</text>
          <text x="176" y="162" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Định danh bằng 4 giá trị: (IP_s, Port_s, IP_d, Port_d)</text>
        </g>
      </svg>
    ),
  },

  tcp_header_handshake: {
    title: "Bắt tay 3 bước (3-Way Handshake) & Đóng kết nối 4 bước (4-Way Teardown) của TCP",
    caption: "Quy tắc số thứ tự: SYN và FIN mỗi cờ tiêu tốn 1 đơn vị số thứ tự (Seq); số ACK luôn là số byte tiếp theo bên nhận mong đợi.",
    render: () => (
      <svg viewBox="0 0 760 230" className="w-full h-auto" role="img" aria-label="Bắt tay 3 bước và đóng kết nối 4 bước TCP">
        <rect width="760" height="230" rx="12" fill="#f8fafc" />
        {/* 3-way handshake */}
        <g transform="translate(18, 14)">
          <rect width="354" height="202" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <text x="177" y="23" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">THIẾT LẬP: Bắt tay 3 bước (1.5 RTT)</text>
          <line x1="64" y1="38" x2="64" y2="186" stroke="#94a3b8" strokeWidth="2" />
          <line x1="290" y1="38" x2="290" y2="186" stroke="#94a3b8" strokeWidth="2" />
          <text x="64" y="35" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Client</text>
          <text x="290" y="35" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Server</text>

          {/* Step 1 */}
          <line x1="66" y1="58" x2="284" y2="78" stroke="#2563eb" strokeWidth="2.2" />
          <polygon points="280,73 290,78 279,83" fill="#2563eb" />
          <text x="177" y="61" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">1. SYN=1, Seq = x</text>

          {/* Step 2 */}
          <line x1="288" y1="104" x2="70" y2="124" stroke="#059669" strokeWidth="2.2" />
          <polygon points="74,119 64,124 75,129" fill="#059669" />
          <text x="177" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">2. SYN=1, ACK=1, Seq=y, Ack=x+1</text>

          {/* Step 3 */}
          <line x1="66" y1="148" x2="284" y2="168" stroke="#7c3aed" strokeWidth="2.2" />
          <polygon points="280,163 290,168 279,173" fill="#7c3aed" />
          <text x="177" y="151" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6b21a8">3. ACK=1, Seq=x+1, Ack=y+1 (có thể kèm Data)</text>
          <text x="177" y="194" textAnchor="middle" fontSize="10" fill="#475569">ESTABLISHED — Header TCP chuẩn = 20 Byte</text>
        </g>

        {/* 4-way close */}
        <g transform="translate(388, 14)">
          <rect width="354" height="202" rx="10" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
          <text x="177" y="23" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#991b1b">ĐÓNG KẾT NỐI: 4 bước (Song công độc lập)</text>
          <line x1="64" y1="38" x2="64" y2="186" stroke="#94a3b8" strokeWidth="2" />
          <line x1="290" y1="38" x2="290" y2="186" stroke="#94a3b8" strokeWidth="2" />
          <text x="64" y="35" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b91c1c">Client</text>
          <text x="290" y="35" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b91c1c">Server</text>

          <line x1="66" y1="54" x2="284" y2="68" stroke="#dc2626" strokeWidth="2" />
          <polygon points="280,63 290,68 279,73" fill="#dc2626" />
          <text x="177" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">1. FIN=1 (Client muốn đóng chiều gửi)</text>

          <line x1="288" y1="88" x2="70" y2="100" stroke="#64748b" strokeWidth="2" />
          <polygon points="74,95 64,100 75,105" fill="#64748b" />
          <text x="177" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">2. ACK=1 (Server xác nhận — CLOSE_WAIT)</text>

          <line x1="288" y1="120" x2="70" y2="134" stroke="#dc2626" strokeWidth="2" />
          <polygon points="74,129 64,134 75,139" fill="#dc2626" />
          <text x="177" y="121" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">3. FIN=1 (Server đóng chiều còn lại)</text>

          <line x1="66" y1="154" x2="284" y2="168" stroke="#059669" strokeWidth="2" />
          <polygon points="280,163 290,168 279,173" fill="#059669" />
          <text x="177" y="155" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">4. ACK=1 → Client chờ TIME_WAIT (2×MSL)</text>
          <text x="177" y="194" textAnchor="middle" fontSize="10" fill="#475569">TIME_WAIT đảm bảo gói ACK cuối tới nơi an toàn</text>
        </g>
      </svg>
    ),
  },

  tcp_congestion_reno: {
    title: "Biểu đồ Điều khiển Tắc nghẽn TCP: Slow Start · AIMD · Tahoe vs Reno",
    caption: "Timeout (nặng): ssthresh = cwnd/2, cwnd tụt về 1 MSS. 3 Duplicate ACKs (nhẹ): TCP Reno hạ cwnd = ssthresh (Fast Recovery), TCP Tahoe tụt về 1 MSS.",
    render: () => (
      <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label="Biểu đồ cwnd TCP Slow Start, Congestion Avoidance, Tahoe và Reno">
        <rect width="760" height="225" rx="12" fill="#f8fafc" />
        {/* Axes */}
        <line x1="64" y1="176" x2="720" y2="176" stroke="#334155" strokeWidth="2" />
        <line x1="64" y1="24" x2="64" y2="176" stroke="#334155" strokeWidth="2" />
        <text x="390" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">Thời gian (Số vòng RTT)</text>
        <text x="26" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155" transform="rotate(-90 26 102)">cwnd (MSS)</text>

        {/* ssthresh dashed line */}
        <line x1="64" y1="108" x2="360" y2="108" stroke="#d97706" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="72" y="102" fontSize="10" fontWeight="700" fill="#b45309">ssthresh ban đầu (vd: 8 MSS)</text>

        {/* Slow Start curve (exponential) */}
        <path d="M 68 170 L 115 160 L 155 142 L 195 108" stroke="#2563eb" strokeWidth="3" fill="none" />
        <text x="115" y="132" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Slow Start</text>
        <text x="115" y="146" fontSize="9.5" fill="#1e40af">(×2 mỗi RTT)</text>

        {/* Congestion Avoidance (linear) */}
        <path d="M 195 108 L 340 48" stroke="#059669" strokeWidth="3" fill="none" />
        <text x="255" y="64" fontSize="10.5" fontWeight="700" fill="#047857">Congestion Avoidance</text>
        <text x="255" y="78" fontSize="9.5" fill="#065f46">(+1 MSS mỗi RTT — AIMD)</text>

        {/* Event 1: 3 Dup ACK -> Reno */}
        <circle cx="340" cy="48" r="5" fill="#7c3aed" />
        <text x="345" y="38" fontSize="10.5" fontWeight="700" fill="#6b21a8">3 Dup ACKs (TCP Reno)</text>
        <path d="M 340 48 L 340 112 L 480 62" stroke="#7c3aed" strokeWidth="3" fill="none" />
        <text x="415" y="118" fontSize="10" fontWeight="700" fill="#6b21a8">cwnd = cwnd/2 (Fast Recovery)</text>

        {/* Event 2: Timeout -> drop to 1 */}
        <circle cx="480" cy="62" r="5" fill="#dc2626" />
        <text x="490" y="54" fontSize="10.5" fontWeight="700" fill="#b91c1c">Timeout (hoặc Tahoe)</text>
        <path d="M 480 62 L 480 170 L 555 152 L 605 118 L 700 84" stroke="#dc2626" strokeWidth="3" fill="none" />
        <text x="580" y="166" fontSize="10" fontWeight="700" fill="#b91c1c">cwnd tụt về 1 MSS → Slow Start lại</text>
      </svg>
    ),
  },
};
