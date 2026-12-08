"use client";

/**
 * 4 sơ đồ SVG kỹ thuật tiếng Việt cho Chương 5: Tầng Ứng dụng (HTTP, DNS, Email/FTP, Socket).
 */

export const CH5_DIAGRAMS = {
  http_rtt_timeline: {
    title: "So sánh thời gian tải trang: HTTP Non-Persistent vs Persistent (Giữ kết nối)",
    caption: "Tải 1 trang HTML + N đối tượng ảnh: Non-persistent tốn 2(N+1) RTT (mở TCP mới cho mỗi file); Persistent tốn 2 + N RTT (hoặc 2 RTT nếu có Pipelining).",
    render: () => (
      <svg viewBox="0 0 760 215" className="w-full h-auto" role="img" aria-label="So sánh số RTT của HTTP Non-Persistent và Persistent">
        <rect width="760" height="215" rx="12" fill="#f8fafc" />
        {/* Non-Persistent */}
        <g transform="translate(18, 16)">
          <rect width="352" height="183" rx="10" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
          <rect width="352" height="30" rx="10" fill="#fee2e2" />
          <text x="176" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#991b1b">Non-Persistent HTTP (HTTP/1.0)</text>
          <text x="18" y="54" fontSize="11" fontWeight="700" fill="#0f172a">Tải file HTML gốc:</text>
          <rect x="18" y="62" width="145" height="22" rx="4" fill="#fca5a5" />
          <text x="90" y="77" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7f1d1d">1 RTT (TCP Handshake)</text>
          <rect x="168" y="62" width="166" height="22" rx="4" fill="#fecaca" />
          <text x="251" y="77" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7f1d1d">1 RTT (GET + HTML)</text>

          <text x="18" y="108" fontSize="11" fontWeight="700" fill="#0f172a">Mỗi ảnh tiếp theo (đóng &amp; mở lại TCP):</text>
          <rect x="18" y="116" width="145" height="22" rx="4" fill="#fca5a5" />
          <text x="90" y="131" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7f1d1d">1 RTT (TCP mới)</text>
          <rect x="168" y="116" width="166" height="22" rx="4" fill="#fecaca" />
          <text x="251" y="131" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7f1d1d">1 RTT (GET + Ảnh)</text>

          <text x="176" y="168" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b91c1c">Tổng 1 HTML + N ảnh (tuần tự) = 2(N + 1) RTT</text>
        </g>

        {/* Persistent */}
        <g transform="translate(390, 16)">
          <rect width="352" height="183" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="2" />
          <rect width="352" height="30" rx="10" fill="#d1fae5" />
          <text x="176" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065f46">Persistent HTTP (Mặc định HTTP/1.1)</text>
          <text x="18" y="54" fontSize="11" fontWeight="700" fill="#0f172a">Chỉ mở TCP ĐÚNG 1 LẦN duy nhất:</text>
          <rect x="18" y="62" width="145" height="22" rx="4" fill="#6ee7b7" />
          <text x="90" y="77" textAnchor="middle" fontSize="10" fontWeight="700" fill="#064e3b">1 RTT (TCP 1 lần)</text>
          <rect x="168" y="62" width="166" height="22" rx="4" fill="#a7f3d0" />
          <text x="251" y="77" textAnchor="middle" fontSize="10" fontWeight="700" fill="#064e3b">1 RTT (GET + HTML)</text>

          <text x="18" y="108" fontSize="11" fontWeight="700" fill="#0f172a">Tái sử dụng kết nối TCP cho N ảnh:</text>
          <rect x="18" y="116" width="316" height="22" rx="4" fill="#d1fae5" stroke="#10b981" />
          <text x="176" y="131" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">Mỗi ảnh chỉ tốn 1 RTT (hoặc gộp 1 RTT nếu Pipelining)</text>

          <text x="176" y="168" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#047857">Tổng = (2 + N) RTT (không pipeline) · 3 RTT (pipeline)</text>
        </g>
      </svg>
    ),
  },

  dns_hierarchy_resolution: {
    title: "Kiến trúc Phân cấp DNS & Quy trình Truy vấn Đệ quy (Recursive) + Lặp (Iterative)",
    caption: "Client gửi truy vấn Đệ quy tới Local DNS; sau đó Local DNS thường thực hiện truy vấn Lặp lần lượt tới Root → TLD (.com/.vn) → Authoritative.",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="Cơ chế phân giải tên miền DNS đệ quy và lặp">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {/* Host */}
        <rect x="24" y="136" width="110" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
        <text x="79" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">Máy khách</text>
        <text x="79" y="172" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">(UDP port 53)</text>

        {/* Local DNS */}
        <rect x="234" y="136" width="140" height="44" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <text x="304" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">Local DNS Server</text>
        <text x="304" y="172" textAnchor="middle" fontSize="9.5" fill="#b45309">(Có DNS Cache)</text>

        {/* Root, TLD, Auth */}
        <rect x="520" y="18" width="210" height="38" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
        <text x="625" y="41" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991b1b">1. Root DNS Server (.)</text>

        <rect x="520" y="76" width="210" height="38" rx="8" fill="#f3e8ff" stroke="#7c3aed" strokeWidth="1.8" />
        <text x="625" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6b21a8">2. TLD DNS (.com, .vn, .edu)</text>

        <rect x="520" y="136" width="210" height="44" rx="8" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
        <text x="625" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">3. Authoritative DNS</text>
        <text x="625" y="172" textAnchor="middle" fontSize="9.5" fill="#047857">(Trả bản ghi A / AAAA / MX)</text>

        {/* Arrows */}
        <line x1="134" y1="158" x2="234" y2="158" stroke="#2563eb" strokeWidth="2.5" />
        <text x="184" y="148" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#1d4ed8">Đệ quy (1 &amp; 8)</text>

        <line x1="374" y1="142" x2="520" y2="38" stroke="#dc2626" strokeWidth="1.8" />
        <text x="430" y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">Lặp (2, 3)</text>

        <line x1="374" y1="152" x2="520" y2="95" stroke="#7c3aed" strokeWidth="1.8" />
        <text x="454" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b21a8">Lặp (4, 5)</text>

        <line x1="374" y1="162" x2="520" y2="162" stroke="#059669" strokeWidth="2" />
        <text x="448" y="176" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">Lặp (6, 7) → IP đích</text>

        <text x="380" y="206" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">
          Bản ghi thi hay hỏi: A (IPv4) · AAAA (IPv6) · NS (Authoritative) · CNAME (Bí danh) · MX (Mail Server)
        </text>
      </svg>
    ),
  },

  email_ftp_architecture: {
    title: "Kiến trúc Email (SMTP Đẩy · POP3/IMAP Kéo) & FTP 2 Kênh (Out-of-Band)",
    caption: "SMTP luôn là giao thức ĐẨY (Push, TCP 25); POP3/IMAP dùng để KÉO thư về máy người nhận. FTP tách riêng kênh Điều khiển (TCP 21) và Dữ liệu (TCP 20).",
    render: () => (
      <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="Kiến trúc Email SMTP POP3 IMAP và FTP 2 kênh">
        <rect width="760" height="220" rx="12" fill="#f8fafc" />
        {/* Email top */}
        <g transform="translate(18, 14)">
          <rect width="724" height="92" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="1.8" />
          <text x="16" y="22" fontSize="12" fontWeight="700" fill="#1e3a8a">EMAIL: User Agent → Mail Server Gửi → Mail Server Nhận → User Agent Nhận</text>
          <rect x="20" y="38" width="110" height="38" rx="6" fill="#dbeafe" stroke="#2563eb" />
          <text x="75" y="61" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">Alice (UA)</text>

          <line x1="130" y1="57" x2="196" y2="57" stroke="#2563eb" strokeWidth="2" />
          <polygon points="192,52 202,57 192,62" fill="#2563eb" />
          <text x="166" y="49" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">SMTP (25)</text>

          <rect x="202" y="38" width="128" height="38" rx="6" fill="#eff6ff" stroke="#1d4ed8" />
          <text x="266" y="61" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e40af">Mail Server Alice</text>

          <line x1="330" y1="57" x2="404" y2="57" stroke="#2563eb" strokeWidth="2" />
          <polygon points="400,52 410,57 400,62" fill="#2563eb" />
          <text x="370" y="49" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">SMTP (Push)</text>

          <rect x="410" y="38" width="128" height="38" rx="6" fill="#eff6ff" stroke="#1d4ed8" />
          <text x="474" y="61" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e40af">Mail Server Bob</text>

          <line x1="538" y1="57" x2="604" y2="57" stroke="#059669" strokeWidth="2" />
          <polygon points="600,52 610,57 600,62" fill="#059669" />
          <text x="574" y="49" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">POP3/IMAP</text>

          <rect x="610" y="38" width="96" height="38" rx="6" fill="#d1fae5" stroke="#059669" />
          <text x="658" y="61" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">Bob (UA)</text>
        </g>

        {/* FTP bottom */}
        <g transform="translate(18, 118)">
          <rect width="724" height="88" rx="10" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.8" />
          <text x="16" y="22" fontSize="12" fontWeight="700" fill="#6b21a8">FTP (File Transfer Protocol) — Truyền điều khiển ngoài băng (Out-of-Band) · Có trạng thái (Stateful)</text>
          <rect x="40" y="36" width="120" height="38" rx="6" fill="#f3e8ff" stroke="#7c3aed" />
          <text x="100" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6b21a8">FTP Client</text>

          <line x1="160" y1="45" x2="554" y2="45" stroke="#7c3aed" strokeWidth="2.5" />
          <text x="357" y="40" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6b21a8">Kênh Điều khiển (TCP Port 21) — Giữ suốt phiên (Lệnh USER, PASS, LIST, RETR)</text>

          <line x1="160" y1="67" x2="554" y2="67" stroke="#d97706" strokeWidth="2.5" strokeDasharray="6 4" />
          <text x="357" y="80" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b45309">Kênh Dữ liệu (TCP Port 20) — Mở mới cho mỗi file truyền rồi đóng ngay</text>

          <rect x="554" y="36" width="120" height="38" rx="6" fill="#f3e8ff" stroke="#7c3aed" />
          <text x="614" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6b21a8">FTP Server</text>
        </g>
      </svg>
    ),
  },

  socket_tcp_flow: {
    title: "Chu trình Lập trình Socket TCP (Server vs Client)",
    caption: "TCP Server có 2 loại socket: Welcome Socket (chỉ dùng để listen/accept) và Connection Socket mới tạo ra cho từng Client.",
    render: () => (
      <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="Chu trình lập trình Socket TCP">
        <rect width="760" height="205" rx="12" fill="#f8fafc" />
        {/* Server row */}
        <text x="24" y="48" fontSize="12" fontWeight="700" fill="#1e3a8a">TCP SERVER:</text>
        {["socket()", "bind(port)", "listen()", "accept()", "recv / send", "close()"].map((fn, i) => {
          const x = 128 + i * 102;
          return (
            <g key={i}>
              <rect x={x} y="24" width="88" height="38" rx="6" fill={i === 3 ? "#fef3c7" : "#dbeafe"} stroke={i === 3 ? "#d97706" : "#2563eb"} strokeWidth="1.8" />
              <text x={x + 44} y="47" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#0f172a">{fn}</text>
              {i < 5 && <line x1={x + 88} y1="43" x2={x + 102} y2="43" stroke="#475569" strokeWidth="2" />}
            </g>
          );
        })}

        {/* Handshake connector */}
        <line x1="478" y1="62" x2="478" y2="122" stroke="#059669" strokeWidth="2.5" strokeDasharray="4 3" />
        <text x="488" y="96" fontSize="10.5" fontWeight="700" fill="#047857">Bắt tay 3 bước TCP</text>

        {/* Client row */}
        <text x="24" y="146" fontSize="12" fontWeight="700" fill="#047857">TCP CLIENT:</text>
        {[
          { x: 230, fn: "socket()" },
          { x: 434, fn: "connect()" },
          { x: 536, fn: "send / recv" },
          { x: 638, fn: "close()" },
        ].map((item, i, arr) => (
          <g key={i}>
            <rect x={item.x} y="122" width="88" height="38" rx="6" fill="#d1fae5" stroke="#059669" strokeWidth="1.8" />
            <text x={item.x + 44} y="145" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#064e3b">{item.fn}</text>
            {i < arr.length - 1 && (
              <line x1={item.x + 88} y1="141" x2={arr[i + 1].x} y2="141" stroke="#475569" strokeWidth="2" />
            )}
          </g>
        ))}

        <text x="380" y="188" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
          Khác biệt UDP Socket: KHÔNG gọi listen(), accept(), connect() — truyền trực tiếp bằng sendto() và recvfrom().
        </text>
      </svg>
    ),
  },
};
