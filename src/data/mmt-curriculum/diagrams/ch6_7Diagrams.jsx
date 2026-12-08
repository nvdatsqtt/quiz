"use client";

/**
 * 3 sơ đồ SVG kỹ thuật tiếng Việt cho Chương 6 (Thực hành & Cấu hình) và Chương 7 (Vật lý & An toàn mạng).
 */

export const CH6_7_DIAGRAMS = {
  cisco_ios_stp: {
    title: "Cây chuyển đổi Chế độ CLI Cisco IOS & Cơ chế Chống lặp STP (IEEE 802.1D)",
    caption: "Các lệnh cấu hình (hostname, ip address, vlan) phải ở chế độ Global/Interface Config; lưu cấu hình NVRAM bằng copy running-config startup-config.",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="Chế độ CLI Cisco IOS và giao thức STP">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* Cisco IOS modes */}
        <g transform="translate(18, 16)">
          <rect width="414" height="183" rx="10" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2" />
          <text x="207" y="24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">Các Chế độ CLI Cisco IOS</text>

          <rect x="20" y="38" width="110" height="32" rx="6" fill="#e2e8f0" stroke="#475569" />
          <text x="75" y="58" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#0f172a">Router&gt;</text>

          <line x1="130" y1="54" x2="178" y2="54" stroke="#2563eb" strokeWidth="2" />
          <text x="154" y="48" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">enable</text>

          <rect x="178" y="38" width="110" height="32" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="233" y="58" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#1e3a8a">Router#</text>

          <line x1="233" y1="70" x2="233" y2="96" stroke="#059669" strokeWidth="2" />
          <text x="275" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">conf t</text>

          <rect x="156" y="96" width="154" height="32" rx="6" fill="#d1fae5" stroke="#059669" />
          <text x="233" y="116" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#065f46">Router(config)#</text>

          <line x1="233" y1="128" x2="233" y2="146" stroke="#d97706" strokeWidth="2" />
          <rect x="130" y="146" width="206" height="28" rx="6" fill="#fef3c7" stroke="#d97706" />
          <text x="233" y="164" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#92400e">Router(config-if)# / (config-line)#</text>
        </g>

        {/* STP */}
        <g transform="translate(448, 16)">
          <rect width="294" height="183" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="2" />
          <text x="147" y="24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#065f46">STP (802.1D) — Chống vòng lặp L2</text>
          <rect x="92" y="42" width="110" height="30" rx="6" fill="#059669" />
          <text x="147" y="61" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">Root Bridge (BID nhỏ nhất)</text>

          <line x1="115" y1="72" x2="72" y2="120" stroke="#059669" strokeWidth="2.5" />
          <line x1="179" y1="72" x2="222" y2="120" stroke="#059669" strokeWidth="2.5" />
          <line x1="106" y1="136" x2="188" y2="136" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="5 3" />

          <rect x="34" y="120" width="74" height="30" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="71" y="139" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">SW 2</text>
          <rect x="186" y="120" width="74" height="30" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="223" y="139" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">SW 3</text>

          <text x="147" y="128" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#dc2626">✖ BLOCKED</text>
          <text x="147" y="172" textAnchor="middle" fontSize="10" fill="#334155">Chặn 1 cổng dự phòng để tránh Broadcast Storm</text>
        </g>
      </svg>
    ),
  },

  line_coding_waveforms: {
    title: "Dạng sóng Mã hóa Đường truyền (Line Coding): NRZ-L vs Manchester (Chuỗi 1 0 1 1 0)",
    caption: "Manchester (dùng trong Ethernet 10Mbps) luôn có chuyển mức điện áp ở GIỮA mỗi chu kỳ bit → tự đồng bộ xung nhịp (Self-clocking).",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="Dạng sóng mã hóa NRZ-L và Manchester">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* Bit headers */}
        {[1, 0, 1, 1, 0].map((b, i) => (
          <g key={i}>
            <line x1={180 + i * 104} y1="26" x2={180 + i * 104} y2="188" stroke="#cbd5e1" strokeDasharray="4 3" />
            <text x={232 + i * 104} y="24" textAnchor="middle" fontSize="14" fontFamily="monospace" fontWeight="900" fill="#1e3a8a">
              Bit {b}
            </text>
          </g>
        ))}
        <line x1="700" y1="26" x2="700" y2="188" stroke="#cbd5e1" strokeDasharray="4 3" />

        {/* NRZ-L */}
        <text x="24" y="68" fontSize="12" fontWeight="700" fill="#1d4ed8">NRZ-L</text>
        <text x="24" y="84" fontSize="10" fill="#475569">(1=Cao, 0=Thấp)</text>
        <path
          d="M 180 48 L 284 48 L 284 86 L 388 86 L 388 48 L 596 48 L 596 86 L 700 86"
          stroke="#2563eb"
          strokeWidth="3.5"
          fill="none"
        />

        {/* Manchester (IEEE 802.3: 1 = Low->High, 0 = High->Low) */}
        <text x="24" y="142" fontSize="12" fontWeight="700" fill="#047857">Manchester</text>
        <text x="24" y="158" fontSize="10" fill="#475569">(802.3: 1=↑, 0=↓)</text>
        <path
          d="M 180 166 L 232 166 L 232 126 L 284 126 L 336 126 L 336 166 L 388 166 L 440 166 L 440 126 L 492 126 L 492 166 L 544 166 L 544 126 L 596 126 L 648 126 L 648 166 L 700 166"
          stroke="#059669"
          strokeWidth="3.5"
          fill="none"
        />

        <text x="380" y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">
          Ghi nhớ thi: Định lý Nyquist (kênh không nhiễu): C = 2B·log₂(M) · Định lý Shannon (kênh có nhiễu): C = B·log₂(1 + SNR).
        </text>
      </svg>
    ),
  },

  crypto_signature_ipsec: {
    title: "Phân biệt Mã hóa Khóa công khai (Bảo mật) vs Chữ ký số (Xác thực & Toàn vẹn)",
    caption: "Nhớ ngược chiều khóa: Muốn GIỮ BÍ MẬT cho Bob → mã hóa bằng Public Key của Bob. Muốn KÝ XÁC THỰC từ Alice → ký bằng Private Key của Alice.",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="So sánh Mã hóa khóa công khai và Chữ ký số">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* Confidentiality */}
        <g transform="translate(18, 16)">
          <rect width="724" height="84" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="1.8" />
          <text x="16" y="22" fontSize="12" fontWeight="700" fill="#1e3a8a">1. BẢO MẬT (Confidentiality — Chống nghe lén): Dùng cặp khóa của NGƯỜI NHẬN (Bob)</text>
          <rect x="20" y="34" width="120" height="36" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="80" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">Bản rõ M (Alice)</text>

          <line x1="140" y1="52" x2="210" y2="52" stroke="#2563eb" strokeWidth="2" />
          <rect x="210" y="34" width="174" height="36" rx="6" fill="#eff6ff" stroke="#1d4ed8" />
          <text x="297" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Mã hóa: Public Key Bob</text>

          <line x1="384" y1="52" x2="454" y2="52" stroke="#2563eb" strokeWidth="2" />
          <rect x="454" y="34" width="174" height="36" rx="6" fill="#d1fae5" stroke="#059669" />
          <text x="541" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">Giải mã: Private Key Bob</text>

          <text x="676" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">→ M</text>
        </g>

        {/* Digital Signature */}
        <g transform="translate(18, 114)">
          <rect width="724" height="86" rx="10" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.8" />
          <text x="16" y="22" fontSize="12" fontWeight="700" fill="#6b21a8">2. CHỮ KÝ SỐ (Xác thực, Toàn vẹn &amp; Chống chối bỏ): Dùng cặp khóa của NGƯỜI GỬI (Alice)</text>
          <rect x="20" y="34" width="120" height="36" rx="6" fill="#f3e8ff" stroke="#7c3aed" />
          <text x="80" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6b21a8">Băm H(M) (SHA)</text>

          <line x1="140" y1="52" x2="210" y2="52" stroke="#7c3aed" strokeWidth="2" />
          <rect x="210" y="34" width="174" height="36" rx="6" fill="#fae8ff" stroke="#a21caf" />
          <text x="297" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#86198f">Ký: Private Key Alice</text>

          <line x1="384" y1="52" x2="454" y2="52" stroke="#7c3aed" strokeWidth="2" />
          <rect x="454" y="34" width="174" height="36" rx="6" fill="#fef3c7" stroke="#d97706" />
          <text x="541" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">Kiểm tra: Public Key Alice</text>

          <text x="676" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">Khớp ✓</text>
        </g>
      </svg>
    ),
  },
};
