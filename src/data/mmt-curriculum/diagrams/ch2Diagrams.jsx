"use client";

/**
 * 6 sơ đồ SVG kỹ thuật tiếng Việt cho Chương 2: Tầng Liên kết Dữ liệu & Mạng LAN.
 */

export const CH2_DIAGRAMS = {
  bit_stuffing_flow: {
    title: "Cơ chế Chèn bit (Bit Stuffing) trong khung HDLC (Cờ 01111110)",
    caption: "Phía phát: cứ thấy 5 bit 1 liên tiếp trong dữ liệu thì chèn thêm 1 bit 0. Phía thu: thấy 5 bit 1 theo sau bởi 0 thì xóa bit 0 đó.",
    render: () => (
      <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="Cơ chế Bit Stuffing HDLC">
        <rect width="760" height="205" rx="12" fill="#f8fafc" />
        {/* Input */}
        <text x="24" y="42" fontSize="12" fontWeight="700" fill="#1e293b">1. Dữ liệu gốc:</text>
        <rect x="170" y="22" width="460" height="32" rx="6" fill="#ffffff" stroke="#cbd5e1" />
        <text x="400" y="43" textAnchor="middle" fontSize="14" fontFamily="monospace" fontWeight="700" fill="#0f172a">
          0 1 1 1 1 1 1 0 1 1 1 1 1 0
        </text>
        <rect x="275" y="25" width="90" height="26" rx="4" fill="#fef3c7" stroke="#d97706" fillOpacity="0.65" />
        <rect x="424" y="25" width="90" height="26" rx="4" fill="#fef3c7" stroke="#d97706" fillOpacity="0.65" />
        <text x="645" y="42" fontSize="10.5" fill="#b45309">Có chuỗi năm bit 1</text>

        {/* Arrow down */}
        <line x1="400" y1="56" x2="400" y2="82" stroke="#2563eb" strokeWidth="2.5" />
        <polygon points="394,80 400,90 406,80" fill="#2563eb" />
        <text x="415" y="76" fontSize="11" fontWeight="700" fill="#1d4ed8">Chèn bit 0 sau mỗi 5 bit 1 liên tiếp</text>

        {/* Stuffed frame */}
        <text x="24" y="118" fontSize="12" fontWeight="700" fill="#1d4ed8">2. Truyền đi:</text>
        <rect x="145" y="96" width="84" height="34" rx="6" fill="#1e3a8a" />
        <text x="187" y="117" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#fff">01111110</text>
        <rect x="233" y="96" width="388" height="34" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
        <text x="427" y="118" textAnchor="middle" fontSize="13.5" fontFamily="monospace" fontWeight="700" fill="#0f172a">
          0 11111<tspan fill="#dc2626" fontWeight="900">[0]</tspan> 1 0 11111<tspan fill="#dc2626" fontWeight="900">[0]</tspan> 0
        </text>
        <rect x="625" y="96" width="84" height="34" rx="6" fill="#1e3a8a" />
        <text x="667" y="117" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#fff">01111110</text>

        {/* Legend */}
        <text x="187" y="148" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">Flag mở đầu</text>
        <text x="427" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#dc2626">[0] = Bit 0 được chèn để không bao giờ xuất hiện 6 bit 1 trong payload</text>
        <text x="667" y="148" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">Flag kết thúc</text>

        <rect x="24" y="164" width="712" height="28" rx="6" fill="#ecfdf5" stroke="#10b981" />
        <text x="380" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill="#065f46">
          Quy tắc giải nhanh: Gặp đúng 5 bit 1 liên tiếp trong chuỗi gốc → chèn ngay 1 bit 0 (bất kể bit tiếp theo là 0 hay 1).
        </text>
      </svg>
    ),
  },

  crc_division_flow: {
    title: "Quy trình Tạo & Kiểm tra Mã dư vòng CRC (Phép chia Modulo-2 / XOR)",
    caption: "Đa thức sinh G bậc r (gồm r+1 bit) → gắn r bit 0 vào D → chia XOR lấy dư R (r bit) → gửi T = D||R.",
    render: () => (
      <svg viewBox="0 0 760 200" className="w-full h-auto" role="img" aria-label="Quy trình tính và kiểm tra CRC">
        <rect width="760" height="200" rx="12" fill="#f8fafc" />
        {[
          { x: 20, w: 164, bg: "#dbeafe", st: "#2563eb", h: "Bước 1: Nối r bit 0", b1: "G có r+1 bit (bậc r)", b2: "D' = D × 2ʳ (nối r số 0)" },
          { x: 206, w: 164, bg: "#fef3c7", st: "#d97706", h: "Bước 2: Chia XOR", b1: "Chia D' cho G (mod-2)", b2: "Cộng/trừ đều là XOR (⊕)" },
          { x: 392, w: 164, bg: "#d1fae5", st: "#059669", h: "Bước 3: Ghép dư R", b1: "Lấy phần dư R (r bit)", b2: "Truyền đi: T = D || R" },
          { x: 578, w: 162, bg: "#f3e8ff", st: "#7c3aed", h: "Bước 4: Bên Thu", b1: "Chia T nhận được cho G", b2: "Dư = 0 → Đúng; ≠ 0 → Lỗi" },
        ].map((s, i) => (
          <g key={i}>
            <rect x={s.x} y="24" width={s.w} height="114" rx="10" fill={s.bg} stroke={s.st} strokeWidth="2" />
            <text x={s.x + s.w / 2} y="50" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{s.h}</text>
            <text x={s.x + s.w / 2} y="82" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">{s.b1}</text>
            <text x={s.x + s.w / 2} y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill={s.st}>{s.b2}</text>
            {i < 3 && (
              <>
                <line x1={s.x + s.w + 2} y1="81" x2={s.x + s.w + 16} y2="81" stroke="#475569" strokeWidth="2.5" />
                <polygon points={`${s.x + s.w + 14},75 ${s.x + s.w + 22},81 ${s.x + s.w + 14},87`} fill="#475569" />
              </>
            )}
          </g>
        ))}
        <rect x="20" y="152" width="720" height="34" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="380" y="173" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">
          Lưu ý bảng XOR: 0⊕0 = 0 · 1⊕1 = 0 · 0⊕1 = 1 · 1⊕0 = 1 (Không bao giờ có nhớ/mượn!) · Ví dụ: G = x³+x+1 → 1011 (r = 3 bit 0).
        </text>
      </svg>
    ),
  },

  arq_sliding_window: {
    title: "So sánh 3 cơ chế ARQ: Stop-and-Wait · Go-Back-N · Selective Repeat",
    caption: "Với k bit đánh số thứ tự (2ᵏ số): Stop-and-Wait W=1; Go-Back-N W_send ≤ 2ᵏ − 1; Selective Repeat W_send ≤ 2ᵏ⁻¹.",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="So sánh 3 cơ chế ARQ cửa sổ trượt">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {[
          {
            x: 18,
            title: "1. Stop-and-Wait",
            color: "#475569",
            bg: "#f1f5f9",
            ws: "W_gửi = 1 · W_nhận = 1",
            ack: "Gửi 1 khung, chờ ACK xong mới gửi tiếp",
            err: "Mất khung → timeout gửi lại 1 khung đó",
            eff: "Hiệu suất thấp khi RTT lớn",
          },
          {
            x: 266,
            title: "2. Go-Back-N (GBN)",
            color: "#1d4ed8",
            bg: "#eff6ff",
            ws: "W_gửi ≤ 2ᵏ − 1 · W_nhận = 1",
            ack: "ACK tích lũy (Cumulative ACK)",
            err: "Mất khung n → phát lại TỪ n trở đi",
            eff: "Bên nhận loại bỏ gói đến sai thứ tự",
          },
          {
            x: 514,
            title: "3. Selective Repeat (SR)",
            color: "#047857",
            bg: "#ecfdf5",
            ws: "W_gửi = W_nhận ≤ 2ᵏ⁻¹",
            ack: "ACK độc lập từng khung (Individual)",
            err: "Mất khung n → CHỈ phát lại đúng khung n",
            eff: "Bên nhận có bộ đệm lưu gói sai thứ tự",
          },
        ].map((c, i) => (
          <g key={i} transform={`translate(${c.x}, 18)`}>
            <rect width="228" height="184" rx="10" fill="#ffffff" stroke={c.color} strokeWidth="2" />
            <rect width="228" height="34" rx="10" fill={c.bg} />
            <text x="114" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill={c.color}>{c.title}</text>
            <rect x="14" y="46" width="200" height="28" rx="6" fill={c.bg} />
            <text x="114" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={c.color}>{c.ws}</text>
            <text x="14" y="96" fontSize="10.8" fill="#1e293b">• {c.ack}</text>
            <text x="14" y="122" fontSize="10.8" fontWeight="700" fill="#b91c1c">• {c.err}</text>
            <text x="14" y="148" fontSize="10.8" fill="#334155">• {c.eff}</text>
            <text x="114" y="172" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
              {i === 0 ? "Ví dụ k=1: W=1" : i === 1 ? "Ví dụ k=3: W_max = 7" : "Ví dụ k=3: W_max = 4"}
            </text>
          </g>
        ))}
      </svg>
    ),
  },

  csma_cd_vs_ca: {
    title: "CSMA/CD (Ethernet có dây) vs CSMA/CA (Wi-Fi 802.11 không dây)",
    caption: "Wi-Fi không phát hiện được xung đột (vì bài toán Nút ẩn & suy hao sóng) nên phải né tránh bằng RTS/CTS và ACK bắt buộc.",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="So sánh CSMA/CD và CSMA/CA">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* CSMA/CD */}
        <g transform="translate(18, 16)">
          <rect width="352" height="183" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <rect width="352" height="32" rx="10" fill="#dbeafe" />
          <text x="176" y="21" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">CSMA/CD (Ethernet 802.3 — Có dây)</text>
          <text x="16" y="56" fontSize="11.5" fill="#0f172a">1. Nghe đường truyền rảnh → Phát ngay khung.</text>
          <text x="16" y="78" fontSize="11.5" fill="#0f172a">2. Vừa phát vừa nghe: nếu đụng độ → phát tín hiệu Jam.</text>
          <text x="16" y="100" fontSize="11.5" fontWeight="700" fill="#1d4ed8">3. Binary Exponential Backoff:</text>
          <text x="28" y="118" fontSize="11" fill="#334155">Chọn ngẫu nhiên K ∈ &#123;0, 1, ..., 2ᵐ − 1&#125; (m = min(n, 10)).</text>
          <rect x="16" y="134" width="320" height="36" rx="6" fill="#eff6ff" stroke="#93c5fd" />
          <text x="176" y="156" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e40af">Điều kiện khung tối thiểu: L_min / R ≥ 2 × d_prop (64 Byte)</text>
        </g>
        {/* CSMA/CA */}
        <g transform="translate(390, 16)">
          <rect width="352" height="183" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="2" />
          <rect width="352" height="32" rx="10" fill="#d1fae5" />
          <text x="176" y="21" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065f46">CSMA/CA (Wi-Fi 802.11 — Không dây)</text>
          <text x="16" y="56" fontSize="11.5" fill="#0f172a">1. Nghe kênh rảnh trong khoảng DIFS → đếm lùi Backoff.</text>
          <text x="16" y="78" fontSize="11.5" fill="#0f172a">2. Gửi gói RTS ↔ AP trả CTS (đặt chỗ kênh, chống Nút ẩn).</text>
          <text x="16" y="100" fontSize="11.5" fontWeight="700" fill="#047857">3. Truyền DATA → Chờ SIFS → Nhận ACK bắt buộc.</text>
          <text x="28" y="118" fontSize="11" fill="#334155">Các trạm khác cập nhật NAV (Virtual Carrier Sensing).</text>
          <rect x="16" y="134" width="320" height="36" rx="6" fill="#ecfdf5" stroke="#6ee7b7" />
          <text x="176" y="156" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#065f46">SIFS &lt; DIFS · Khắc phục Hidden Terminal Problem</text>
        </g>
      </svg>
    ),
  },

  ethernet_frame_mac: {
    title: "Cấu trúc Khung Ethernet II (IEEE 802.3) & Địa chỉ MAC 48-bit",
    caption: "Kích thước khung Ethernet hợp lệ: 64 Byte → 1518 Byte (chưa tính 8 Byte Preamble+SFD); MTU Payload = 1500 Byte.",
    render: () => (
      <svg viewBox="0 0 760 195" className="w-full h-auto" role="img" aria-label="Cấu trúc khung Ethernet II và địa chỉ MAC">
        <rect width="760" height="195" rx="12" fill="#f8fafc" />
        {/* Frame boxes */}
        {[
          { x: 18, w: 84, bg: "#e2e8f0", st: "#64748b", t: "Preamble", b: "7 B + 1 B SFD" },
          { x: 102, w: 112, bg: "#dbeafe", st: "#2563eb", t: "MAC Đích", b: "6 Byte" },
          { x: 214, w: 112, bg: "#bfdbfe", st: "#1d4ed8", t: "MAC Nguồn", b: "6 Byte" },
          { x: 326, w: 80, bg: "#fef3c7", st: "#d97706", t: "Type", b: "2 Byte" },
          { x: 406, w: 236, bg: "#d1fae5", st: "#059669", t: "Payload (Gói IP / ARP)", b: "46 – 1500 Byte" },
          { x: 642, w: 100, bg: "#fce7f3", st: "#db2777", t: "FCS (CRC-32)", b: "4 Byte" },
        ].map((f, i) => (
          <g key={i}>
            <rect x={f.x} y="30" width={f.w} height="62" rx="4" fill={f.bg} stroke={f.st} strokeWidth="1.8" />
            <text x={f.x + f.w / 2} y="56" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">{f.t}</text>
            <text x={f.x + f.w / 2} y="76" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={f.st}>{f.b}</text>
          </g>
        ))}
        {/* Frame length brace */}
        <line x1="102" y1="106" x2="742" y2="106" stroke="#1e3a8a" strokeWidth="2" />
        <line x1="102" y1="100" x2="102" y2="112" stroke="#1e3a8a" strokeWidth="2" />
        <line x1="742" y1="100" x2="742" y2="112" stroke="#1e3a8a" strokeWidth="2" />
        <text x="422" y="123" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">
          Khung Ethernet: 6 + 6 + 2 + (46..1500) + 4 = 64 → 1518 Byte (VLAN 802.1Q cộng thêm 4 Byte = 1522 Byte)
        </text>
        {/* MAC structure */}
        <rect x="18" y="140" width="724" height="40" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="380" y="157" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
          Địa chỉ MAC = 48 bit (6 Byte · 12 số Hex): [ 24 bit OUI (Nhà sản xuất) ] : [ 24 bit NIC (Định danh card) ]
        </text>
        <text x="380" y="173" textAnchor="middle" fontSize="10.8" fill="#b91c1c">
          MAC Broadcast = FF:FF:FF:FF:FF:FF · EtherType 0x0800 = IPv4 · 0x0806 = ARP · 0x86DD = IPv6
        </text>
      </svg>
    ),
  },

  switch_vlan_trunk: {
    title: "Switch Tự học Bảng MAC & Chia VLAN (Access vs Trunk 802.1Q)",
    caption: "Switch học địa chỉ MAC NGUỒN của khung đến; nếu chưa biết MAC ĐÍCH thì Flood ra mọi cổng trong cùng VLAN (trừ cổng vào).",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="Switch học MAC và VLAN Trunking 802.1Q">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {/* Switch 1 */}
        <rect x="130" y="42" width="140" height="44" rx="8" fill="#1d4ed8" />
        <text x="200" y="61" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">SWITCH 1</text>
        <text x="200" y="77" textAnchor="middle" fontSize="9.5" fill="#bfdbfe">Bảng MAC (học Source)</text>

        {/* Switch 2 */}
        <rect x="490" y="42" width="140" height="44" rx="8" fill="#1d4ed8" />
        <text x="560" y="61" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">SWITCH 2</text>
        <text x="560" y="77" textAnchor="middle" fontSize="9.5" fill="#bfdbfe">VLAN 10 &amp; VLAN 20</text>

        {/* Trunk link */}
        <line x1="270" y1="64" x2="490" y2="64" stroke="#7c3aed" strokeWidth="5" />
        <rect x="314" y="42" width="132" height="20" rx="5" fill="#f3e8ff" stroke="#7c3aed" />
        <text x="380" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6b21a8">TRUNK (802.1Q Tag 4B)</text>
        <text x="380" y="84" textAnchor="middle" fontSize="10" fill="#6b21a8">Chở đồng thời nhiều VLAN</text>

        {/* Access ports SW1 */}
        <line x1="165" y1="86" x2="90" y2="132" stroke="#059669" strokeWidth="2.5" />
        <rect x="36" y="132" width="108" height="34" rx="6" fill="#d1fae5" stroke="#059669" />
        <text x="90" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">PC-A (VLAN 10)</text>
        <text x="90" y="161" textAnchor="middle" fontSize="9.5" fill="#047857">Access Port</text>

        <line x1="235" y1="86" x2="265" y2="132" stroke="#d97706" strokeWidth="2.5" />
        <rect x="210" y="132" width="110" height="34" rx="6" fill="#fef3c7" stroke="#d97706" />
        <text x="265" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">PC-B (VLAN 20)</text>
        <text x="265" y="161" textAnchor="middle" fontSize="9.5" fill="#b45309">Access Port</text>

        {/* Access ports SW2 */}
        <line x1="525" y1="86" x2="495" y2="132" stroke="#059669" strokeWidth="2.5" />
        <rect x="440" y="132" width="110" height="34" rx="6" fill="#d1fae5" stroke="#059669" />
        <text x="495" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">PC-C (VLAN 10)</text>
        <text x="495" y="161" textAnchor="middle" fontSize="9.5" fill="#047857">Cùng BD với PC-A</text>

        <line x1="595" y1="86" x2="670" y2="132" stroke="#d97706" strokeWidth="2.5" />
        <rect x="615" y="132" width="110" height="34" rx="6" fill="#fef3c7" stroke="#d97706" />
        <text x="670" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">PC-D (VLAN 20)</text>
        <text x="670" y="161" textAnchor="middle" fontSize="9.5" fill="#b45309">Cùng BD với PC-B</text>

        <rect x="24" y="180" width="712" height="28" rx="6" fill="#ffffff" stroke="#cbd5e1" />
        <text x="380" y="198" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          VLAN tách 1 Switch vật lý thành nhiều Broadcast Domain độc lập. Muốn liên lạc giữa VLAN 10 ↔ VLAN 20 bắt buộc phải qua Router (Layer 3).
        </text>
      </svg>
    ),
  },
};
