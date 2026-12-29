/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Module thuần phục vụ kiểm toán toàn diện 4 tầng kho kiến thức Mạng Máy tính
 * (Ngân hàng câu hỏi trên Turso DB + Module Lý thuyết 5 Chương · 35 Chuyên đề),
 * đối chiếu với transcript giảng viên (29/12/2026), Thống kê mục ôn tập,
 * bộ 54 câu chuẩn Layer 2 và Giáo trình MMT.pdf (HVKTQS 2022).
 */

import { extractTopicAnchors, parseTheoryRefs } from "./theoryAnchorUtils.js";

// Hằng số tên chương chính xác như trên Turso DB và MMT_CURRICULUM
export const MMT_CHAPTER_NAMES = {
  1: "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng",
  2: "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket",
  3: "Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)",
  4: "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến",
  5: "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ",
};

// Ánh xạ số chương thi (1..5 theo chiều Top-Down của GV) -> số chương trong sách MMT.pdf
export const STAGE_TO_PDF_CHAPTERS = {
  1: [1, 2],
  2: [7],
  3: [6],
  4: [5],
  5: [4],
};

// Danh mục 62 đầu mục kiến thức (KU) đúc kết từ transcript 29/12/2026 và Thống kê mục ôn tập.md
export const TEACHER_KNOWLEDGE_UNITS = [
  // ================= CHƯƠNG 1: TỔNG QUAN MẠNG & PHÂN TẦNG =================
  {
    id: "CH1-01", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Chuẩn mạng & tài liệu RFC",
    expectedTypes: ["theory"],
    keywords: ["rfc", "ietf", "ieee", "iso", "chuẩn mạng", "chuẩn hóa", "tiêu chuẩn"],
    pdfSectionHint: "Chương 2, mục 2.5 (tr.73-81)",
  },
  {
    id: "CH1-02", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Phân loại mạng theo phạm vi (PAN, LAN, MAN, WAN)",
    expectedTypes: ["theory"],
    keywords: ["pan", "personal area network", "lan", "man", "wan", "phạm vi"],
    pdfSectionHint: "Chương 1, mục 1.2 (tr.12-17)",
  },
  {
    id: "CH1-03", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Hệ thống phân tán, mạng doanh nghiệp & VPN",
    expectedTypes: ["theory"],
    keywords: ["phân tán", "distributed", "doanh nghiệp", "enterprise", "vpn", "mạng riêng ảo", "intranet", "extranet"],
    pdfSectionHint: "Chương 1, mục 1.1-1.2 & 1.6 (tr.11-45)",
  },
  {
    id: "CH1-04", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Mô hình Centralized (Client–Server) vs Peer-to-Peer (P2P)",
    expectedTypes: ["theory"],
    keywords: ["centralized", "tập trung", "client-server", "khách-chủ", "p2p", "peer-to-peer", "ngang hàng"],
    pdfSectionHint: "Chương 1, mục 1.6 (tr.34-45)",
  },
  {
    id: "CH1-05", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Kiến trúc mạng SDN (Software-Defined Networking)",
    expectedTypes: ["theory"],
    keywords: ["sdn", "software-defined", "control plane", "data plane", "điều khiển mạng bằng phần mềm"],
    pdfSectionHint: "Chương 1 / Bổ trợ kiến trúc hiện đại",
  },
  {
    id: "CH1-06", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Mô hình dịch vụ đám mây & mạng (IaaS, PaaS, SaaS, NaaS)",
    expectedTypes: ["theory"],
    keywords: ["iaas", "paas", "saas", "naas", "cloud", "đám mây"],
    pdfSectionHint: "Chương 1, dịch vụ mạng & đám mây",
  },
  {
    id: "CH1-07", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P0",
    title: "5 Topology mạng (Bus, Ring, Star, Mesh, Hybrid) — so sánh ưu/nhược",
    expectedTypes: ["theory", "calculation"],
    keywords: ["topology", "topo", "bus", "ring", "star", "mesh", "hybrid", "liên kết đầy đủ", "n(n-1)/2"],
    pdfSectionHint: "Chương 1, mục 1.3 (tr.18-22)",
  },
  {
    id: "CH1-08", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P0",
    title: "Chuyển mạch kênh vs Chuyển mạch gói & lý do Internet chọn gói",
    expectedTypes: ["theory", "calculation"],
    keywords: ["chuyển mạch kênh", "circuit switching", "chuyển mạch gói", "packet switching", "store-and-forward", "datagram", "virtual circuit"],
    pdfSectionHint: "Chương 1, mục 1.5 (tr.27-33)",
  },
  {
    id: "CH1-09", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P0",
    title: "Độ trễ (Delay), hiệu suất truyền tin, thông lượng (Throughput) & băng thông",
    expectedTypes: ["theory", "calculation"],
    keywords: ["độ trễ", "delay", "throughput", "thông lượng", "băng thông", "bandwidth", "hiệu suất", "lan truyền", "truyền dẫn", "hàng đợi"],
    pdfSectionHint: "Chương 1, mục 1.5 (tr.29-33)",
  },
  {
    id: "CH1-10", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Quản lý chất lượng dịch vụ (QoS)",
    expectedTypes: ["theory"],
    keywords: ["qos", "quality of service", "chất lượng dịch vụ", "jitter", "packet loss", "mất gói"],
    pdfSectionHint: "Chương 1, QoS & hiệu năng mạng",
  },
  {
    id: "CH1-11", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P0",
    title: "Mô hình OSI 7 tầng, TCP/IP, đóng gói/bóc Header, PDU & thiết bị từng tầng",
    expectedTypes: ["theory", "scenario"],
    keywords: ["osi", "tcp/ip", "pdu", "data", "segment", "packet", "frame", "bit", "đóng gói", "encapsulation", "bóc tách", "header", "thiết bị", "repeater", "hub", "switch", "router"],
    pdfSectionHint: "Chương 1, mục 1.4 & Chương 2, mục 2.3-2.4 (tr.23-26, 58-72)",
  },
  {
    id: "CH1-12", stage: 1, chapter: MMT_CHAPTER_NAMES[1], priority: "P1",
    title: "Nhận diện giao thức cơ bản & phân biệt sơ bộ MAC vs IP, TCP vs UDP",
    expectedTypes: ["theory"],
    keywords: ["http", "tcp", "udp", "ethernet", "mac", "địa chỉ vật lý", "địa chỉ logic"],
    pdfSectionHint: "Chương 2, mục 2.1-2.3 (tr.49-70)",
  },

  // ================= CHƯƠNG 2: TẦNG ỨNG DỤNG =================
  {
    id: "CH2-01", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "Ánh xạ giao thức tầng Ứng dụng – Port mặc định – TCP/UDP",
    expectedTypes: ["theory"],
    keywords: ["port", "cổng", "80", "443", "53", "21", "20", "22", "23", "25", "110", "143", "67", "68"],
    pdfSectionHint: "Chương 7, mục 7.1 (tr.291-298)",
  },
  {
    id: "CH2-02", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P1",
    title: "Kiến trúc ứng dụng & giao thức nền tầng Ứng dụng",
    expectedTypes: ["theory", "calculation"],
    keywords: ["client-server", "p2p", "kiến trúc ứng dụng", "stateless", "phi trạng thái", "push", "pull"],
    pdfSectionHint: "Chương 7, mục 7.1 (tr.291-298)",
  },
  {
    id: "CH2-03", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "HTTP/HTTPS nền tảng, Persistent vs Non-persistent trên TCP",
    expectedTypes: ["theory", "calculation"],
    keywords: ["http", "https", "persistent", "non-persistent", "kết nối liên tục", "rtt", "mã trạng thái", "200", "301", "404"],
    pdfSectionHint: "Chương 7, mục 7.2",
  },
  {
    id: "CH2-04", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "HTTP Cookie (duy trì trạng thái) & các phương thức GET, POST, HEAD",
    expectedTypes: ["theory", "scenario"],
    keywords: ["cookie", "set-cookie", "stateless", "get", "post", "head", "put", "delete", "phương thức http"],
    pdfSectionHint: "Chương 7, mục 7.2",
  },
  {
    id: "CH2-05", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "DNS cấu trúc phân cấp & cơ chế phân giải (đệ quy/lặp, cache)",
    expectedTypes: ["theory", "scenario"],
    keywords: ["dns", "root", "tld", "authoritative", "đệ quy", "recursive", "iterative", "lặp", "cache"],
    pdfSectionHint: "Chương 7, mục 7.5",
  },
  {
    id: "CH2-06", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "DNS bản ghi tài nguyên (RR): A, AAAA, MX, CNAME, NS, PTR",
    expectedTypes: ["theory", "scenario"],
    keywords: ["rr", "resource record", "aaaa", "mx", "cname", "ns", "ptr", "bản ghi"],
    pdfSectionHint: "Chương 7, mục 7.5",
  },
  {
    id: "CH2-07", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "DHCP / DHCPv4 & nguyên lý 4 bước DORA",
    expectedTypes: ["theory", "scenario"],
    keywords: ["dhcp", "dhcpv4", "dora", "discover", "offer", "request", "ack", "67", "68", "lease"],
    pdfSectionHint: "Chương 7, mục 7.6",
  },
  {
    id: "CH2-08", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P1",
    title: "Thư điện tử: SMTP, POP3, IMAP4 (Push vs Pull)",
    expectedTypes: ["theory"],
    keywords: ["smtp", "pop3", "imap", "email", "thư điện tử", "push", "pull", "25", "110", "143"],
    pdfSectionHint: "Chương 7, mục 7.4",
  },
  {
    id: "CH2-09", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P1",
    title: "FTP (2 kết nối điều khiển/dữ liệu, Active/Passive)",
    expectedTypes: ["theory"],
    keywords: ["ftp", "out-of-band", "ngoài băng", "control connection", "data connection", "20", "21", "active", "passive"],
    pdfSectionHint: "Chương 7, mục 7.3",
  },
  {
    id: "CH2-10", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P1",
    title: "TELNET vs SSH (cổng, bảo mật mã hóa)",
    expectedTypes: ["theory"],
    keywords: ["telnet", "ssh", "22", "23", "mã hóa", "bản rõ", "plaintext"],
    pdfSectionHint: "Chương 7, mục 7.7-7.8",
  },
  {
    id: "CH2-11", stage: 2, chapter: MMT_CHAPTER_NAMES[2], priority: "P0",
    title: "Luồng truy cập Web tổng hợp (URL -> DNS -> TCP -> HTTP Request/Response)",
    expectedTypes: ["scenario"],
    keywords: ["nhập url", "trình duyệt", "truy cập web", "dns", "http request", "http response", "bắt tay"],
    pdfSectionHint: "Chương 7, tổng hợp 7.2 & 7.5",
  },

  // ================= CHƯƠNG 3: TẦNG GIAO VẬN =================
  {
    id: "CH3-01", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P1",
    title: "Khái niệm Port, Segment (TCP), Datagram (UDP) & multiplex/demultiplex",
    expectedTypes: ["theory"],
    keywords: ["port", "cổng", "segment", "datagram", "dồn kênh", "phân kênh", "multiplex", "demultiplex", "socket", "tiến trình"],
    pdfSectionHint: "Chương 6, mục 6.1",
  },
  {
    id: "CH3-02", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Lựa chọn TCP vs UDP cho ứng dụng, ưu/nhược & lý do",
    expectedTypes: ["theory", "scenario"],
    keywords: ["chọn tcp", "chọn udp", "tcp hay udp", "không tin cậy", "tin cậy", "so sánh tcp", "voip", "streaming"],
    pdfSectionHint: "Chương 6, mục 6.1-6.3",
  },
  {
    id: "CH3-03", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Cấu trúc sâu Header UDP (8 byte, 4 trường, vị trí bit/byte, checksum)",
    expectedTypes: ["bit_byte_header", "calculation", "theory"],
    keywords: ["header udp", "udp header", "8 byte", "pseudo-header", "checksum udp", "length", "byte 9", "bit"],
    pdfSectionHint: "Chương 6, mục 6.2",
  },
  {
    id: "CH3-04", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Cấu trúc sâu Header TCP (20–60 byte, vị trí bit/byte, Data Offset)",
    expectedTypes: ["bit_byte_header", "calculation", "theory"],
    keywords: ["header tcp", "tcp header", "20 byte", "data offset", "hlen", "options", "bit", "byte", "60 byte"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-05", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Tên và ý nghĩa các cờ điều khiển TCP (SYN, ACK, FIN, RST, PSH, URG)",
    expectedTypes: ["bit_byte_header", "theory", "scenario"],
    keywords: ["syn", "ack", "fin", "rst", "psh", "urg", "flag", "cờ điều khiển", "byte 14"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-06", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P1",
    title: "Thiết lập kết nối 3 bước & đóng kết nối 4 bước TCP",
    expectedTypes: ["theory", "scenario", "calculation"],
    keywords: ["bắt tay 3 bước", "three-way", "3-way", "đóng kết nối", "4 bước", "syn-ack", "fin-ack", "time_wait"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-07", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Nguyên lý ARQ, Stop-and-Wait, Go-Back-N & Selective Repeat",
    expectedTypes: ["theory", "calculation"],
    keywords: ["arq", "stop-and-wait", "dừng và đợi", "go-back-n", "gbn", "selective repeat", "sr", "rdt"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-08", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Xử lý lỗi trong TCP (đối chiếu với UDP không xử lý lỗi)",
    expectedTypes: ["theory", "scenario"],
    keywords: ["xử lý lỗi", "kiểm soát lỗi", "truyền lại", "retransmission", "duplicate ack", "ack lặp", "fast retransmit"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-09", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Công thức tốc độ, RTT, EstimatedRTT, DevRTT, RTO, MSL & TIME_WAIT",
    expectedTypes: ["calculation", "theory"],
    keywords: ["rtt", "rto", "msl", "time_wait", "estimatedrtt", "devrtt", "timeout", "rfc 6298"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-10", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Tình huống tính Sequence Number & ACK kỳ vọng (nhận 500B -> ACK 501)",
    expectedTypes: ["calculation", "scenario"],
    keywords: ["sequence number", "seq", "ack kỳ vọng", "mong chờ", "501", "500 byte", "tính ack", "byte tiếp theo"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-11", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Tình huống mất gói / đến sai thứ tự (chờ N nhưng nhận N+1, byte truyền lại)",
    expectedTypes: ["scenario", "calculation"],
    keywords: ["sai thứ tự", "out-of-order", "mất gói", "n+1", "chờ gói", "số bit truyền lại", "số byte truyền lại", "cumulative ack"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },
  {
    id: "CH3-12", stage: 3, chapter: MMT_CHAPTER_NAMES[3], priority: "P0",
    title: "Kiểm soát luồng TCP với Receive Window (rwnd)",
    expectedTypes: ["theory", "calculation", "scenario"],
    keywords: ["rwnd", "receive window", "cửa sổ nhận", "kiểm soát luồng", "flow control", "lastbytesent", "lastbyteacked", "tràn bộ đệm", "zero window"],
    pdfSectionHint: "Chương 6, mục 6.3",
  },

  // ================= CHƯƠNG 4: TẦNG MẠNG & IPSEC =================
  {
    id: "CH4-01", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P1",
    title: "Tổng quan, nhiệm vụ & đóng gói gói tin tại Tầng Mạng",
    expectedTypes: ["theory"],
    keywords: ["nhiệm vụ tầng mạng", "host-to-host", "forwarding", "routing", "chuyển tiếp", "định tuyến"],
    pdfSectionHint: "Chương 5, mục 5.1 (tr.167-172)",
  },
  {
    id: "CH4-02", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Cấu trúc sâu Header IPv4 (20–60B, HLEN, Header Checksum, Protocol, TTL, vị trí bit/byte)",
    expectedTypes: ["bit_byte_header", "calculation", "theory"],
    keywords: ["header ipv4", "ipv4 header", "hlen", "ihl", "header checksum", "protocol", "ttl", "total length", "identification", "bit", "byte"],
    pdfSectionHint: "Chương 5, mục 5.4",
  },
  {
    id: "CH4-03", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P1",
    title: "Phân mảnh gói tin IPv4 (MTU, MF, DF, Fragment Offset)",
    expectedTypes: ["calculation", "theory"],
    keywords: ["phân mảnh", "fragment", "mtu", "offset", "mf", "df", "more fragments"],
    pdfSectionHint: "Chương 5, mục 5.4",
  },
  {
    id: "CH4-04", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Cấu trúc sâu Header IPv6 (40B cố định, vị trí Next Header, Hop Limit)",
    expectedTypes: ["bit_byte_header", "theory"],
    keywords: ["header ipv6", "ipv6 header", "40 byte", "next header", "hop limit", "traffic class", "flow label", "byte 7", "48"],
    pdfSectionHint: "Chương 5, mục 5.3",
  },
  {
    id: "CH4-05", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Subnetting / CIDR: /24, /26, /28 -> Net ID, Host range, Broadcast, số mạng/host",
    expectedTypes: ["calculation"],
    keywords: ["/24", "/25", "/26", "/27", "/28", "/29", "/30", "cidr", "subnet", "mạng con", "broadcast", "network id", "số host"],
    pdfSectionHint: "Chương 5, mục 5.2",
  },
  {
    id: "CH4-06", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Bài toán tình huống tối ưu Subnet (chia 3 LAN; phòng máy 5/10/100/1000 máy)",
    expectedTypes: ["calculation", "scenario"],
    keywords: ["vlsm", "tối ưu", "phòng máy", "3 lan", "3 mạng", "1000 máy", "100 máy", "10 máy", "5 máy", "bao nhiêu bit"],
    pdfSectionHint: "Chương 5, mục 5.2",
  },
  {
    id: "CH4-07", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P1",
    title: "Địa chỉ IPv4 đặc biệt: Broadcast, Default Gateway, 0.0.0.0, 127.0.0.1, 255.255.255.255",
    expectedTypes: ["theory"],
    keywords: ["default gateway", "0.0.0.0", "127.0.0.1", "255.255.255.255", "loopback", "private ip", "10.0.0.0", "192.168", "172.16"],
    pdfSectionHint: "Chương 5, mục 5.2",
  },
  {
    id: "CH4-08", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Định dạng 128-bit Hex & nguyên tắc rút gọn địa chỉ IPv6",
    expectedTypes: ["calculation", "theory"],
    keywords: ["rút gọn ipv6", "128 bit", "::", "hex", "bỏ số 0", "fe80", "ipv6"],
    pdfSectionHint: "Chương 5, mục 5.3",
  },
  {
    id: "CH4-09", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P1",
    title: "Hoạt động Router, bảng định tuyến & hành trình gói tin qua nhiều Router",
    expectedTypes: ["scenario", "theory"],
    keywords: ["router", "bộ định tuyến", "bảng định tuyến", "routing table", "longest prefix", "next hop", "hành trình"],
    pdfSectionHint: "Chương 5, mục 5.1 & 5.5",
  },
  {
    id: "CH4-10", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Định tuyến tĩnh vs động & thuật toán Bellman-Ford / Dijkstra",
    expectedTypes: ["theory", "calculation"],
    keywords: ["bellman-ford", "dijkstra", "định tuyến tĩnh", "định tuyến động", "distance vector", "link state", "count-to-infinity"],
    pdfSectionHint: "Chương 5, mục 5.5",
  },
  {
    id: "CH4-11", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Giao thức định tuyến RIP & OSPF",
    expectedTypes: ["theory", "calculation"],
    keywords: ["rip", "ospf", "hop count", "15", "16", "metric", "udp 520", "area", "spf"],
    pdfSectionHint: "Chương 5, mục 5.6",
  },
  {
    id: "CH4-12", stage: 4, chapter: MMT_CHAPTER_NAMES[4], priority: "P0",
    title: "Giao thức bảo mật tầng mạng IPsec (mục 5.7): Transport/Tunnel, AH=51, ESP=50, SA/SP",
    expectedTypes: ["theory", "bit_byte_header"],
    keywords: ["ipsec", "transport mode", "tunnel mode", "ah", "esp", "protocol 51", "protocol 50", "security association", "sa", "sp", "ike", "vpn ipsec"],
    pdfSectionHint: "Chương 5, mục 5.7 (tr.219-227)",
  },

  // ================= CHƯƠNG 5: TẦNG LIÊN KẾT DỮ LIỆU & LAN =================
  {
    id: "CH5-01", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "Phạm vi node-to-node, PDU Data Frame & hai lớp con (DLC / MAC)",
    expectedTypes: ["theory"],
    keywords: ["node-to-node", "nút với nút", "nút-đến-nút", "data frame", "khung tin", "lớp con mac", "llc", "dlc"],
    pdfSectionHint: "Chương 4, mục 4.1 (tr.122-125)",
  },
  {
    id: "CH5-02", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "Điều khiển luồng (Flow Control) & xử lý lỗi khung tin, bỏ qua im lặng",
    expectedTypes: ["theory"],
    keywords: ["điều khiển luồng", "flow control", "hiệu suất", "bỏ qua im lặng", "silent discard", "khung lỗi"],
    pdfSectionHint: "Chương 4, mục 4.1 & 4.3",
  },
  {
    id: "CH5-03", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "Đóng khung & nhồi bit/byte (Byte Stuffing ESC, Bit Stuffing cờ 01111110, khung nhỏ)",
    expectedTypes: ["theory", "calculation"],
    keywords: ["01111110", "byte stuffing", "bit stuffing", "chèn byte", "chèn bit", "nhồi bit", "nhồi byte", "esc", "khung nhỏ"],
    pdfSectionHint: "Chương 4, mục 4.3 (tr.134-140) & 54 câu Layer 2 (#21-23, #27)",
  },
  {
    id: "CH5-04", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "Giao thức DLC: Đơn giản & Dừng và Đợi (Stop-and-Wait, mất ACK)",
    expectedTypes: ["theory", "scenario"],
    keywords: ["giao thức đơn giản", "stop-and-wait", "dừng và đợi", "mất ack", "timeout", "kênh lý tưởng", "kênh có nhiễu"],
    pdfSectionHint: "Chương 4, mục 4.3 (tr.134-140)",
  },
  {
    id: "CH5-05", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "Lỗi cụm (Burst Error), kiểm tra chẵn lẻ (Parity) & Checksum ở L3/L4",
    expectedTypes: ["theory", "calculation"],
    keywords: ["lỗi cụm", "burst error", "parity", "chẵn lẻ", "checksum", "tổng kiểm tra", "sửa lỗi khó hơn"],
    pdfSectionHint: "Chương 4, mục 4.2 (tr.126-133)",
  },
  {
    id: "CH5-06", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "Khoảng cách Hamming (d_min, điều kiện phát hiện và sửa lỗi)",
    expectedTypes: ["theory", "calculation"],
    keywords: ["hamming", "khoảng cách hamming", "dmin", "từ mã", "phát hiện tối đa", "sửa tối đa"],
    pdfSectionHint: "Chương 4, mục 4.2 (tr.126-130)",
  },
  {
    id: "CH5-07", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "Mã kiểm tra lỗi CRC (đa thức sinh G(x), bậc r, chia XOR tìm FCS, syndrome=0, bỏ sót lỗi)",
    expectedTypes: ["theory", "calculation", "scenario"],
    keywords: ["crc", "syndrome", "đa thức sinh", "fcs", "modulo-2", "xor", "1011", "1001", "x³", "x^3"],
    pdfSectionHint: "Chương 4, mục 4.2 (tr.130-133)",
  },
  {
    id: "CH5-08", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "ALOHA Pure & Slotted (thông lượng S=Ge^(-2G)/Ge^(-G) & Vulnerable Time 2Tfr/Tfr)",
    expectedTypes: ["calculation", "theory"],
    keywords: ["aloha", "pure aloha", "slotted aloha", "vulnerable time", "dễ bị xung đột", "va chạm", "ge^-2g", "ge^-g", "thông lượng"],
    pdfSectionHint: "Chương 4, mục 4.4 (tr.141-145)",
  },
  {
    id: "CH5-09", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "Ba nhóm đa truy cập, CSMA (1-persistent, p-persistent, non-persistent), Polling NAK",
    expectedTypes: ["theory", "calculation"],
    keywords: ["truy cập ngẫu nhiên", "có điều khiển", "kênh hóa", "channelization", "csma", "kiên trì", "p-persistent", "polling", "thăm dò", "nak"],
    pdfSectionHint: "Chương 4, mục 4.4 (tr.141-149)",
  },
  {
    id: "CH5-10", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "CSMA/CD (Jamming signal, có dây) vs CSMA/CA (IFS, CW, lý do cần ACK)",
    expectedTypes: ["theory", "scenario"],
    keywords: ["csma/cd", "csma/ca", "jamming", "ifs", "contention window", "cửa sổ tranh chấp", "tránh xung đột", "phát hiện xung đột"],
    pdfSectionHint: "Chương 4, mục 4.4 (tr.145-149)",
  },
  {
    id: "CH5-11", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P0",
    title: "Khung Ethernet (46–1500B, padding, Type) & MAC 48-bit (Unicast/Multicast/Broadcast)",
    expectedTypes: ["theory", "calculation"],
    keywords: ["ethernet", "46 byte", "1500 byte", "padding", "đệm", "type", "unicast", "multicast", "broadcast", "ff:ff:ff:ff:ff:ff", "23:5a"],
    pdfSectionHint: "Chương 4, mục 4.5 (tr.150-155)",
  },
  {
    id: "CH5-12", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "Giao thức ARP (Request Broadcast / Reply Unicast) & hành trình IP/MAC qua A->R1->R2->B",
    expectedTypes: ["theory", "scenario"],
    keywords: ["arp", "arp request", "arp reply", "phân giải địa chỉ", "r1", "r2", "đóng gói lại"],
    pdfSectionHint: "Chương 4 & 54 câu Layer 2 (#7-11)",
  },
  {
    id: "CH5-13", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "Thiết bị mạng tầng Liên kết: Hub, Repeater, Access Point, NIC, Switch (miền xung đột/quảng bá)",
    expectedTypes: ["theory", "calculation", "scenario"],
    keywords: ["hub", "repeater", "access point", "nic", "switch", "miền xung đột", "miền quảng bá", "bảng mac", "flood"],
    pdfSectionHint: "Chương 4, mục 4.5-4.6 & Chương 1, mục 1.4",
  },
  {
    id: "CH5-14", stage: 5, chapter: MMT_CHAPTER_NAMES[5], priority: "P1",
    title: "WLAN (Multipath, AP) & VLAN (khái niệm, tình huống phòng ban qua nhiều Switch)",
    expectedTypes: ["theory", "scenario"],
    keywords: ["wlan", "multipath", "truyền đa đường", "vlan", "miền quảng bá riêng", "logic", "phòng kế toán"],
    pdfSectionHint: "Chương 4, mục 4.6 (tr.156-161) & 54 câu Layer 2 (#47-49, #54)",
  },
];

// Từ khóa nhận diện nhanh các câu tier4 nghi bị hạ nhầm khỏi Core
const FALSE_DEMOTION_RULES = [
  { label: "Layer 2 — Bộ 54 câu chuẩn của GV", test: (q) => String(q.external_key || "").startsWith("mmt-layer2-review-") },
  { label: "Layer 2 — Đóng khung & nhồi bit/byte", test: (q) => q.topic === "Đóng khung và nhồi bit/byte" },
  { label: "Layer 2 — WLAN (Multipath/AP) & VLAN", test: (q) => q.topic === "WLAN và VLAN" },
  { label: "Layer 2 — Switch collision/broadcast domain", test: (q) => q.topic === "Switch và chuyển mạch LAN" && /miền xung đột|miền quảng bá|bảng mac/i.test(q.question || "") },
  { label: "Chương 3 — Kiểm soát luồng TCP (rwnd)", test: (q) => q.topic === "TCP: kiểm soát luồng" && /rwnd|cửa sổ nhận|kiểm soát luồng|flow control|lastbytesent/i.test(q.question || "") && !/cwnd|ssthresh|tahoe|reno|cubic/i.test(q.question || "") },
  { label: "Chương 4 — IPsec (mục 5.7)", test: (q) => /ipsec|\bah\b|\besp\b|transport mode|tunnel mode/i.test(q.question || "") && q.chapter === MMT_CHAPTER_NAMES[4] },
  { label: "Chương 1 — SDN / QoS / NaaS / RFC", test: (q) => q.chapter === MMT_CHAPTER_NAMES[1] && /\b(sdn|qos|naas|iaas|paas|saas|rfc)\b/i.test(q.question || "") },
  { label: "Chương 2 — HTTP Cookie / DNS RR / DHCP DORA", test: (q) => q.chapter === MMT_CHAPTER_NAMES[2] && /\b(cookie|dora|dhcpv4|aaaa|cname|ptr|mx)\b/i.test(q.question || "") },
];

/**
 * Chuẩn hóa văn bản về chữ thường không dấu tiếng Việt để so khớp bền vững
 * ngay cả khi văn bản trích xuất từ MMT.pdf (font Quartz) bị rụng dấu.
 * @param {string} text
 * @returns {string}
 */
export function stripVietnameseAccents(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

/**
 * Bỏ thẻ HTML cơ bản và gom khoảng trắng.
 * @param {string} text
 * @returns {string}
 */
export function stripHtmlPlain(text) {
  return String(text || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Bóc tách chính xác 54 mục câu hỏi chuẩn từ nội dung `docs/54 câu chuẩn - Layer 2.md`.
 * @param {string} markdownText Nội dung file markdown.
 * @returns {Array<{id: string, num: number, section: string, title: string, body: string, keywords: string[]}>}
 */
export function parseLayer2Checklist(markdownText) {
  const lines = String(markdownText || "").replace(/\r\n/g, "\n").split("\n");
  const items = [];
  let currentSection = "";
  let current = null;

  const pushCurrent = () => {
    if (!current) return;
    const body = current.lines.join("\n").trim();
    const combined = stripVietnameseAccents(`${current.title} ${body}`);
    // Rút trích các token kỹ thuật/số liệu có giá trị so khớp ứng viên
    const rawTokens = combined.match(/[a-z0-9:./^_-]{2,}/g) || [];
    const stop = new Set([
      "cau", "la", "cua", "cho", "khi", "thi", "va", "co", "duoc", "trong", "khong",
      "mot", "cac", "nhung", "tu", "den", "voi", "ve", "neu", "vi", "nay", "do", "de",
      "ma", "hoac", "nhu", "sau", "se", "can", "phai", "chon", "dap", "an", "luu", "y",
      "vi", "du", "nhu", "hay", "tren", "duoi", "truoc", "ra", "vao", "bi", "theo",
    ]);
    const kwSet = new Set();
    for (const tok of rawTokens) {
      if (stop.has(tok)) continue;
      if (tok.length >= 3 || /\d/.test(tok)) kwSet.add(tok);
    }
    items.push({
      id: `L2-${String(current.num).padStart(2, "0")}`,
      num: current.num,
      section: currentSection,
      title: current.title,
      body,
      keywords: [...kwSet].slice(0, 24),
    });
    current = null;
  };

  for (const line of lines) {
    const clean = line.replace(/\\([->=.<()])/g, "$1");
    const sectionMatch = clean.match(/^#\s*\*?\*?(PHẦN\s+\d+:[^*]+)\*?\*?/i);
    if (sectionMatch) {
      pushCurrent();
      currentSection = sectionMatch[1].trim();
      continue;
    }
    const qMatch = clean.match(/^#\s*\*?\*?Câu\s+(\d+)\s*:\s*([^*]+)\*?\*?/i);
    if (qMatch) {
      pushCurrent();
      current = {
        num: Number(qMatch[1]),
        title: qMatch[2].trim(),
        lines: [],
      };
      continue;
    }
    if (current) {
      current.lines.push(clean);
    }
  }
  pushCurrent();
  return items.sort((a, b) => a.num - b.num);
}

/**
 * Tách văn bản PDF trích xuất từ `pdftotext` (dùng ký tự phân trang `\f`) theo chương sách MMT.pdf.
 * Số trang dựa theo Mục lục Giáo trình HVKTQS 2022 (có bù lệch trang bìa ~1 trang).
 * @param {string} fullPdfText Toàn bộ text từ `pdftotext`.
 * @returns {Record<number, string>} Bản đồ số chương (1..7) -> văn bản chương.
 */
export function extractPdfSectionsByChapter(fullPdfText) {
  const pages = String(fullPdfText || "").split("\f");
  const sliceRange = (startPage1Based, endPage1Based) => {
    const s = Math.max(0, startPage1Based - 1);
    const e = Math.min(pages.length, endPage1Based);
    return pages.slice(s, e).join("\n\n--- PAGE ---\n\n");
  };
  return {
    1: sliceRange(11, 49),
    2: sliceRange(49, 86),
    3: sliceRange(86, 122),
    4: sliceRange(122, 167),
    5: sliceRange(167, 229),
    6: sliceRange(229, 291),
    7: sliceRange(291, pages.length),
  };
}

/**
 * Tìm và trích các đoạn văn bản liên quan nhất trong chương sách `MMT.pdf` dựa trên từ khóa,
 * tự động chuẩn hóa bỏ dấu để không bị mất kết quả do lỗi font PDF macOS Quartz.
 * @param {string} chapterText Văn bản của chương (hoặc gộp 2 chương).
 * @param {string[]} queryTerms Danh sách từ khóa cần tìm.
 * @param {number} [maxChars=6500] Giới hạn ký tự tối đa gửi vào prompt.
 * @returns {string}
 */
export function findRelevantPdfExcerpts(chapterText, queryTerms, maxChars = 6500) {
  const text = String(chapterText || "");
  if (!text.trim()) return "";

  const normalizedTerms = [...new Set(
    (queryTerms || [])
      .map((t) => stripVietnameseAccents(t).trim())
      .filter((t) => t.length >= 2)
  )];
  if (normalizedTerms.length === 0) {
    return text.slice(0, maxChars).trim();
  }

  // Chia thành các khối cửa sổ trượt theo đoạn ~900 ký tự để giữ ngữ cảnh câu hoàn chỉnh
  const chunkSize = 950;
  const step = 750;
  const chunks = [];
  for (let i = 0; i < text.length; i += step) {
    const raw = text.slice(i, i + chunkSize).trim();
    if (raw.length < 40) continue;
    const norm = stripVietnameseAccents(raw);
    let score = 0;
    for (const term of normalizedTerms) {
      if (norm.includes(term)) {
        // Ưu tiên từ khóa dài hoặc có ký hiệu chuyên ngành/số
        score += term.length >= 6 ? 3 : /\d/.test(term) ? 2.5 : 1.5;
      }
    }
    if (score > 0) {
      chunks.push({ idx: i, score, text: raw });
    }
  }

  if (chunks.length === 0) {
    return text.slice(0, Math.min(2500, maxChars)).trim();
  }

  chunks.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const selected = [];
  let totalLen = 0;
  for (const ch of chunks) {
    if (selected.some((s) => Math.abs(s.idx - ch.idx) < step)) continue;
    if (totalLen + ch.text.length + 10 > maxChars) break;
    selected.push(ch);
    totalLen += ch.text.length + 10;
  }

  // Sắp xếp lại theo thứ tự xuất hiện trong sách để AI đọc liền mạch
  selected.sort((a, b) => a.idx - b.idx);
  return selected.map((s) => s.text).join("\n...\n");
}

/**
 * Kiểm tra cân bằng dấu `$` và `$$` cho công thức KaTeX trong chuỗi HTML/text.
 * @param {string} rawText
 * @returns {{ok: boolean, reason: string}}
 */
export function checkKatexBalance(rawText) {
  const s = String(rawText || "");
  if (!s.includes("$")) return { ok: true, reason: "" };
  // Bỏ qua các dấu \$ đã escape và nội dung trong thẻ <code>/<pre>
  const cleaned = s
    .replace(/<(code|pre)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/\\\$/g, "");
  const doubleCount = (cleaned.match(/\$\$/g) || []).length;
  if (doubleCount % 2 !== 0) {
    return { ok: false, reason: `Lệch cặp dấu $$ (${doubleCount})` };
  }
  const withoutDouble = cleaned.replace(/\$\$/g, "");
  const singleCount = (withoutDouble.match(/\$/g) || []).length;
  if (singleCount % 2 !== 0) {
    return { ok: false, reason: `Lệch cặp dấu $ (${singleCount})` };
  }
  return { ok: true, reason: "" };
}

/**
 * Kiểm tra một địa chỉ MAC có phải Multicast hay Unicast theo bit LSB của byte đầu tiên.
 * @param {string} mac Chuỗi MAC dạng `XX:XX:XX:XX:XX:XX` hoặc `XX-XX-...`.
 * @returns {"broadcast"|"multicast"|"unicast"|null}
 */
export function classifyMacAddress(mac) {
  const m = String(mac || "").trim().match(/^([0-9a-fA-F]{2})([:-][0-9a-fA-F]{2}){5}$/);
  if (!m) return null;
  const normalized = m[0].toUpperCase().replace(/-/g, ":");
  if (normalized === "FF:FF:FF:FF:FF:FF") return "broadcast";
  const firstByte = parseInt(m[1], 16);
  return (firstByte & 1) === 1 ? "multicast" : "unicast";
}

/**
 * Kiểm tra cấu trúc nội tại của 1 câu hỏi (JSON, đáp án, trùng phương án, độ dài lệch,
 * Hint v3, KaTeX, mã neo theory_refs).
 * @param {Object} q Bản ghi câu hỏi từ DB.
 * @param {Map<string, Set<string>>} validAnchorsByTopic Bản đồ `chapter|||topic` -> Set mã neo hợp lệ.
 * @returns {Object} Kết quả kiểm tra định lượng cho câu hỏi.
 */
export function auditQuestionStructural(q, validAnchorsByTopic = new Map()) {
  const issues = [];
  let options = [];
  try {
    options = typeof q.options === "string" ? JSON.parse(q.options || "[]") : (q.options || []);
  } catch {
    issues.push("options_invalid_json");
    options = [];
  }

  if (!Array.isArray(options) || options.length < 2) {
    issues.push("options_too_few");
  }

  const answerStr = String(q.answer ?? "");
  if (Array.isArray(options) && options.length > 0 && !options.includes(answerStr)) {
    issues.push("answer_not_in_options");
  }

  const normOpts = Array.isArray(options) ? options.map((o) => stripHtmlPlain(o).toLowerCase()) : [];
  if (normOpts.length > 0 && new Set(normOpts).size < normOpts.length) {
    issues.push("duplicate_options");
  }

  // Kiểm tra Hint v3
  let hintObj = null;
  try {
    hintObj = typeof q.hint_text === "string" ? JSON.parse(q.hint_text || "{}") : q.hint_text;
  } catch {
    issues.push("hint_invalid_json");
  }
  if (hintObj && typeof hintObj === "object") {
    if (!Array.isArray(hintObj.options) || hintObj.options.length !== options.length) {
      issues.push("hint_options_mismatch");
    } else {
      const emptyHints = hintObj.options.filter((h) => stripHtmlPlain(h?.hint || "").length < 8).length;
      if (emptyHints > 0) issues.push("hint_too_short");
      const rawHintStr = JSON.stringify(hintObj);
      if (/chứa chi tiết không chính xác|Giá trị\/thông số \(/i.test(rawHintStr)) {
        issues.push("hint_broken_template");
      }
    }
  } else if (!issues.includes("hint_invalid_json")) {
    issues.push("hint_missing");
  }

  // Kiểm tra cân bằng KaTeX trong đề, phương án, hint
  if (!checkKatexBalance(q.question).ok) issues.push("katex_unbalanced_question");
  for (const o of options) {
    if (!checkKatexBalance(o).ok) {
      issues.push("katex_unbalanced_option");
      break;
    }
  }
  if (q.hint_text && !checkKatexBalance(q.hint_text).ok) issues.push("katex_unbalanced_hint");

  // Kiểm tra độ dài lệch (đáp án đúng có phải phương án dài nhất rõ rệt không)
  let answerIsLongest = false;
  if (options.length >= 2 && options.includes(answerStr)) {
    const lens = options.map((o) => stripHtmlPlain(o).length);
    const maxLen = Math.max(...lens);
    const ansLen = stripHtmlPlain(answerStr).length;
    const countMax = lens.filter((l) => l === maxLen).length;
    answerIsLongest = ansLen === maxLen && countMax === 1 && ansLen > 0;
  }

  // Kiểm tra liên kết theory_refs có trỏ tới anchor còn tồn tại hay không
  const refs = parseTheoryRefs(q.theory_refs);
  let brokenRefs = 0;
  for (const ref of refs) {
    const key = `${ref.chapter || q.chapter}|||${ref.topic || q.topic}`;
    const validSet = validAnchorsByTopic.get(key);
    if (!validSet || !validSet.has(ref.anchor)) {
      brokenRefs += 1;
    }
  }
  if (q.source_tier !== "tier4" && refs.length === 0) {
    issues.push("missing_theory_refs");
  }
  if (brokenRefs > 0) {
    issues.push("broken_theory_refs");
  }

  return {
    id: q.id,
    external_key: q.external_key || "",
    chapter: q.chapter || "",
    topic: q.topic || "",
    source_tier: q.source_tier || "",
    answerIsLongest,
    refsCount: refs.length,
    brokenRefs,
    issues,
  };
}

/**
 * Quét các câu hỏi `tier4` để phát hiện các câu có dấu hiệu bị hạ nhầm khỏi đề cương Core.
 * @param {Array<Object>} tier4Questions
 * @returns {Array<{id: string, external_key: string, chapter: string, topic: string, question: string, reasons: string[]}>}
 */
export function detectFalseDemotedTier4(tier4Questions) {
  const flagged = [];
  for (const q of tier4Questions || []) {
    const reasons = [];
    for (const rule of FALSE_DEMOTION_RULES) {
      if (rule.test(q)) reasons.push(rule.label);
    }
    if (reasons.length > 0) {
      flagged.push({
        id: String(q.id || ""),
        external_key: String(q.external_key || ""),
        chapter: String(q.chapter || ""),
        topic: String(q.topic || ""),
        difficulty: String(q.difficulty || ""),
        q_type: String(q.q_type || ""),
        question: stripHtmlPlain(q.question || ""),
        options: q.options,
        answer: q.answer,
        reasons,
      });
    }
  }
  return flagged;
}

/**
 * Tạo bản đồ `chapter|||topic` -> Set mã neo hợp lệ từ giáo trình đã merge `theory_overrides`.
 * @param {Array<Object>} curriculum
 * @returns {Map<string, Set<string>>}
 */
export function buildValidAnchorsMap(curriculum) {
  const map = new Map();
  for (const st of curriculum || []) {
    for (const t of st.topics || []) {
      const anchors = extractTopicAnchors(t);
      map.set(`${st.chapter}|||${t.topic}`, new Set(anchors.map((a) => a.anchor)));
    }
  }
  return map;
}

/**
 * Đối chiếu đồng bộ giữa mã nguồn tĩnh `ch1..ch5.js` và bảng `theory_overrides` trên Turso DB.
 * @param {Array<Object>} staticCurriculum
 * @param {Array<Object>} overrideRows
 * @returns {Object}
 */
export function auditTheorySync(staticCurriculum, overrideRows) {
  const ovMap = new Map();
  for (const row of overrideRows || []) {
    ovMap.set(`${row.chapter}|||${row.topic}`, row);
  }
  const missingOverrides = [];
  const driftedTopics = [];
  const curKeys = new Set();

  for (const st of staticCurriculum || []) {
    for (const t of st.topics || []) {
      const k = `${st.chapter}|||${t.topic}`;
      curKeys.add(k);
      const ov = ovMap.get(k);
      if (!ov) {
        missingOverrides.push({ chapter: st.chapter, topic: t.topic });
        continue;
      }
      let ovPrinciples = [];
      let ovTraps = [];
      try { ovPrinciples = JSON.parse(ov.core_principles || "[]"); } catch { ovPrinciples = []; }
      try { ovTraps = JSON.parse(ov.exam_traps || "[]"); } catch { ovTraps = []; }
      const staticP = (t.corePrinciples || []).length;
      const staticT = (t.examTraps || []).length;
      const staticFLen = String(t.quickFormulas || "").trim().length;
      const ovFLen = String(ov.quick_formulas || "").trim().length;
      if (
        ovPrinciples.length !== staticP ||
        ovTraps.length !== staticT ||
        Math.abs(ovFLen - staticFLen) > 25
      ) {
        driftedTopics.push({
          chapter: st.chapter,
          topic: t.topic,
          static: { principles: staticP, traps: staticT, formulaLen: staticFLen },
          override: { principles: ovPrinciples.length, traps: ovTraps.length, formulaLen: ovFLen },
          updated_by: ov.updated_by || "",
          updated_at: ov.updated_at || "",
        });
      }
    }
  }

  const extraOverrides = [];
  for (const k of ovMap.keys()) {
    if (!curKeys.has(k)) {
      const [chapter, topic] = k.split("|||");
      extraOverrides.push({ chapter, topic });
    }
  }

  return {
    totalStaticTopics: curKeys.size,
    totalOverrideRows: ovMap.size,
    missingOverrides,
    extraOverrides,
    driftedTopics,
  };
}

/**
 * Trích xuất JSON (object hoặc array) an toàn từ phản hồi văn bản của LLM,
 * tự gỡ markdown code fence và bỏ qua lời dẫn thừa trước/sau.
 * @param {string} rawText
 * @returns {Object|Array|null}
 */
export function safeExtractJson(rawText) {
  if (!rawText) return null;
  let text = String(rawText).trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }
  const tryParse = (str) => {
    try {
      return JSON.parse(str);
    } catch {
      return null;
    }
  };
  const direct = tryParse(text);
  if (direct !== null) return direct;

  // Tìm cặp ngoặc ngoài cùng phù hợp ({...} hoặc [...])
  const firstObj = text.indexOf("{");
  const firstArr = text.indexOf("[");
  const starts = [firstObj, firstArr].filter((i) => i !== -1);
  if (starts.length === 0) return null;
  const start = Math.min(...starts);
  const isArr = start === firstArr;
  const end = isArr ? text.lastIndexOf("]") : text.lastIndexOf("}");
  if (end <= start) return null;
  return tryParse(text.slice(start, end + 1));
}

/**
 * Tóm tắt gọn nội dung một chuyên đề lý thuyết để đưa vào prompt AI mà không làm phình token.
 * @param {Object} topicData
 * @param {number} [maxLen=4200]
 * @returns {string}
 */
export function summarizeTopicTheory(topicData, maxLen = 4200) {
  if (!topicData) return "(Không có dữ liệu lý thuyết)";
  const parts = [];
  if (topicData.contextIntro) {
    parts.push(`Mở đầu: ${stripHtmlPlain(topicData.contextIntro)}`);
  }
  if (Array.isArray(topicData.corePrinciples) && topicData.corePrinciples.length > 0) {
    parts.push("Nguyên lý cốt lõi:\n" + topicData.corePrinciples.map((p, i) => `P${i + 1}: ${stripHtmlPlain(p)}`).join("\n"));
  }
  if (topicData.quickFormulas) {
    parts.push(`Công thức/Bảng nhanh: ${stripHtmlPlain(topicData.quickFormulas)}`);
  }
  if (Array.isArray(topicData.examTraps) && topicData.examTraps.length > 0) {
    parts.push("Bẫy thi:\n" + topicData.examTraps.map((t, i) => `T${i + 1}: ${stripHtmlPlain(t)}`).join("\n"));
  }
  const full = parts.join("\n\n");
  return full.length > maxLen ? full.slice(0, maxLen) + "\n...(đã cắt gọn)" : full;
}

/**
 * Xây dựng prompt Pha 2: Thẩm định chất lượng & độ phủ của 1 chuyên đề lý thuyết.
 */
export function buildTheoryAuditMessages({ stage, topic, mergedTheory, chapterKUs, pdfExcerpt }) {
  const kuList = (chapterKUs || [])
    .map((k) => `- [${k.id} | ${k.priority}] ${k.title}`)
    .join("\n");
  const system =
    "Bạn là chuyên gia thẩm định học thuật môn Mạng Máy tính (Học viện Kỹ thuật Quân sự, giáo trình MMT 2022). " +
    "Hãy đánh giá khách quan, chặt chẽ, không khen sáo rỗng. Chỉ trả về DUY NHẤT một JSON object hợp lệ, không thêm lời dẫn ngoài JSON.";
  const user = [
    `NHIỆM VỤ: Kiểm duyệt chất lượng và độ phủ của chuyên đề lý thuyết sau so với hướng dẫn ôn thi giảng viên và trích đoạn giáo trình MMT.pdf.`,
    `Chương thi: Chương ${stage} | Chuyên đề: ${topic}`,
    `\nDANH MỤC ĐẦU MỤC GIẢNG VIÊN CỦA CHƯƠNG NÀY:\n${kuList}`,
    `\nNỘI DUNG LÝ THUYẾT HIỆN TẠI TRONG HỆ THỐNG:\n${summarizeTopicTheory(mergedTheory, 5200)}`,
    `\nTRÍCH ĐOẠN ĐỐI CHIẾU TỪ MMT.PDF (có thể thiếu nhẹ dấu do font PDF):\n${String(pdfExcerpt || "").slice(0, 5000)}`,
    `\nTrả về ĐÚNG cấu trúc JSON sau:`,
    `{`,
    `  "coverage_score": 0-100,`,
    `  "accuracy_status": "ACCURATE" | "MINOR_ISSUES" | "FACTUAL_ERROR",`,
    `  "missing_concepts": ["tối đa 5 ý cụ thể bị thiếu so với đầu mục liên quan của GV hoặc MMT.pdf"],`,
    `  "factual_issues": ["tối đa 4 điểm nghi sai hoặc mơ hồ kèm lý do kỹ thuật/dẫn chứng MMT.pdf"],`,
    `  "formula_or_bitbyte_gaps": ["thiếu vị trí bit/byte header, công thức hoặc ví dụ tính toán nhanh nào"],`,
    `  "out_of_scope_noise": ["nội dung dư thừa ngoài đề cương nếu có"],`,
    `  "priority_fix": "P0" | "P1" | "P2" | "NONE",`,
    `  "summary": "1-2 câu đánh giá ngắn gọn, súc tích"`,
    `}`,
  ].join("\n");
  return [{ role: "system", content: system }, { role: "user", content: user }];
}

/**
 * Xây dựng prompt Pha 3A: Kiểm duyệt một lô câu hỏi thuộc `54 câu chuẩn - Layer 2.md`.
 */
export function buildLayer2ChecklistMessages({ items, candidatesByItemId, layer2TheorySummary }) {
  const block = items
    .map((it) => {
      const cands = (candidatesByItemId[it.id] || [])
        .map((c) => `  * [${c.external_key || c.id} | tier=${c.source_tier} | topic=${c.topic}] ${stripHtmlPlain(c.question)} => ĐA: ${stripHtmlPlain(c.answer)}`)
        .join("\n");
      return [
        `### ${it.id}: ${it.title}`,
        `Nội dung chuẩn GV: ${it.body.slice(0, 750)}`,
        `Ứng viên trong DB:\n${cands || "  (Không tìm thấy ứng viên gần giống)"}`,
      ].join("\n");
    })
    .join("\n\n");

  const system =
    "Bạn là chuyên gia đối chiếu ngân hàng câu hỏi Mạng Máy tính tầng Liên kết Dữ liệu (Layer 2). " +
    "Hãy kiểm tra chặt chẽ xem từng câu chuẩn của giảng viên đã có câu hỏi Core tương đương trong DB chưa, " +
    "có bị đẩy nhầm xuống tier4 không, hay bị thiếu/chưa đủ sâu. CHỈ trả về JSON object hợp lệ.";

  const user = [
    `TÓM TẮT CÁC CHUYÊN ĐỀ LÝ THUYẾT CHƯƠNG 5 HIỆN CÓ:\n${layer2TheorySummary.slice(0, 2200)}`,
    `\nDANH SÁCH CÂU CHUẨN LAYER 2 CẦN ĐỐI CHIẾU:\n${block}`,
    `\nTrả về JSON object dạng:`,
    `{`,
    `  "results": [`,
    `    {`,
    `      "id": "L2-01",`,
    `      "status": "COVERED_CORE" | "DEMOTED_TIER4" | "PARTIAL" | "MISSING",`,
    `      "matched_keys": ["external_key hoặc id khớp nhất"],`,
    `      "theory_covered": true | false,`,
    `      "gap_note": "ngắn gọn: nếu PARTIAL/DEMOTED_TIER4/MISSING thì thiếu gì hoặc cần khôi phục câu nào"`,
    `    }`,
    `  ]`,
    `}`,
  ].join("\n");
  return [{ role: "system", content: system }, { role: "user", content: user }];
}

/**
 * Xây dựng prompt Pha 3B: Kiểm duyệt độ phủ theo từng KU của một Chương thi.
 */
export function buildChapterCoverageMessages({ stage, chapterName, chapterKUs, coreSummaryLines, tier4CandidatesLines }) {
  const kuText = chapterKUs
    .map((k) => `- ${k.id} [${k.priority} | dạng: ${k.expectedTypes.join(",")}] ${k.title}`)
    .join("\n");
  const system =
    "Bạn là trưởng bộ môn Mạng Máy tính kiểm toán độ phủ ngân hàng câu hỏi theo hướng dẫn ôn thi chính thức. " +
    "Đánh giá khắt khe xem các câu Core hiện có đã phủ đủ lý thuyết, vị trí bit/byte Header, công thức tính toán và bài tập tình huống chưa. " +
    "CHỈ trả về JSON object hợp lệ.";
  const user = [
    `CHƯƠNG ${stage}: ${chapterName}`,
    `\nDANH MỤC ĐẦU MỤC GIẢNG VIÊN (KU):\n${kuText}`,
    `\nTỔNG HỢP CÂU HỎI CORE HIỆN CÓ (${coreSummaryLines.length} câu):\n${coreSummaryLines.join("\n").slice(0, 14000)}`,
    `\nMỘT SỐ CÂU TIER4 TIỀM NĂNG CÙNG CHƯƠNG (nếu có):\n${tier4CandidatesLines.slice(0, 40).join("\n") || "(không có)"}`,
    `\nTrả về JSON object dạng:`,
    `{`,
    `  "stage": ${stage},`,
    `  "overall_coverage_score": 0-100,`,
    `  "ku_results": [`,
    `    {`,
    `      "id": "CHx-yy",`,
    `      "status": "STRONG" | "ADEQUATE" | "THIN" | "MISSING",`,
    `      "est_core_count": 0,`,
    `      "missing_question_types": ["bit_byte_header" | "scenario" | "calculation" | "theory"],`,
    `      "recommended_new_questions": 0,`,
    `      "note": "ngắn gọn điểm mạnh/thiếu hoặc câu tier4 nên khôi phục"`,
    `    }`,
    `  ],`,
    `  "top_gaps": ["tối đa 5 lỗ hổng nghiêm trọng nhất của chương này"]`,
    `}`,
  ].join("\n");
  return [{ role: "system", content: system }, { role: "user", content: user }];
}

/**
 * Xây dựng prompt Pha 4: Kiểm duyệt độ chính xác học thuật một lô câu hỏi Core (batchSize 4..6).
 */
export function buildQuestionVerifyBatchMessages({ chapter, topic, batchQuestions, theorySummary, pdfExcerpt }) {
  const qBlocks = batchQuestions
    .map((q, idx) => {
      const opts = Array.isArray(q.parsedOptions) ? q.parsedOptions : [];
      const optText = opts.map((o, i) => `  ${String.fromCharCode(65 + i)}. ${stripHtmlPlain(o)}`).join("\n");
      const ansIdx = opts.indexOf(q.answer);
      const ansLabel = ansIdx >= 0 ? `${String.fromCharCode(65 + ansIdx)}. ` : "";
      let hintShort = "";
      try {
        const h = JSON.parse(q.hint_text || "{}");
        // Lấy giải thích của ĐÚNG phương án đáp án (không dựa vào thẻ <s> vì muse-curator không dùng <s>)
        const targetHint =
          (ansIdx >= 0 && h.options?.[ansIdx]) ||
          (h.options || []).find((o) => o && !/^<s>/i.test(String(o.text || "")) && /^đúng/i.test(stripHtmlPlain(o.hint || "")));
        if (targetHint?.hint) hintShort = stripHtmlPlain(targetHint.hint).slice(0, 260);
      } catch {
        hintShort = "";
      }
      return [
        `[${idx + 1}] ID: ${q.id} | key: ${q.external_key || "none"} | q_type: ${q.q_type} | diff: ${q.difficulty}`,
        `Hỏi: ${stripHtmlPlain(q.question)}`,
        `Phương án:\n${optText}`,
        `Đáp án DB: ${ansLabel}${stripHtmlPlain(q.answer)}`,
        hintShort ? `Giải thích DB: ${hintShort}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n---\n\n");

  const system =
    "Bạn là hội đồng thẩm định đề thi Mạng Máy tính (giáo trình HVKTQS 2022). " +
    "Hãy kiểm tra TỰ LẬP từng câu hỏi: tính toán lại nếu là bài tập (Subnet, CRC, ALOHA, Seq/ACK, Delay, Padding, Offset, Header bit/byte), " +
    "kiểm tra đáp án DB có đúng hoàn toàn không, có mơ hồ đa đáp án không, hint có mâu thuẫn không, và phạm vi có bám sát đề cương 5 chương của GV không. " +
    "Không tự ý bắt bẻ tiểu tiết văn phong nếu đáp án DB đúng bản chất. CHỈ trả về JSON object hợp lệ.";

  const user = [
    `CHƯƠNG: ${chapter} | CHUYÊN ĐỀ: ${topic}`,
    `\nTÓM TẮT LÝ THUYẾT CHUYÊN ĐỀ:\n${String(theorySummary || "").slice(0, 2000)}`,
    `\nTRÍCH ĐOẠN GIÁO TRÌNH MMT.PDF THAM CHIẾU:\n${String(pdfExcerpt || "").slice(0, 3200)}`,
    `\nDANH SÁCH CÂU HỎI CẦN KIỂM DUYỆT:\n${qBlocks}`,
    `\nTrả về JSON object dạng:`,
    `{`,
    `  "verdicts": [`,
    `    {`,
    `      "id": "<giữ nguyên ID>",`,
    `      "answer_verdict": "CORRECT" | "SUSPECT_WRONG" | "AMBIGUOUS",`,
    `      "hint_verdict": "OK" | "ISSUE",`,
    `      "scope_verdict": "P0_CORE" | "P1_CORE" | "OUT_OF_SCOPE",`,
    `      "quality_flags": [],`,
    `      "reason": "rỗng nếu hoàn toàn ổn; nếu nghi sai/mơ hồ/lỗi thì nêu rõ phép tính hoặc dẫn chứng cụ thể"`,
    `    }`,
    `  ]`,
    `}`,
  ].join("\n");

  return [{ role: "system", content: system }, { role: "user", content: user }];
}

/**
 * Xây dựng prompt Pha 4B: Tái thẩm định sâu (1 câu/request) để loại dương tính giả.
 */
export function buildSingleQuestionDeepVerifyMessages({ question, theorySummary, pdfExcerpt, initialReason }) {
  const opts = Array.isArray(question.parsedOptions) ? question.parsedOptions : [];
  const optText = opts.map((o, i) => `  ${String.fromCharCode(65 + i)}. ${stripHtmlPlain(o)}`).join("\n");
  const ansIdx = opts.indexOf(question.answer);
  const ansLabel = ansIdx >= 0 ? `${String.fromCharCode(65 + ansIdx)}. ` : "";

  const system =
    "Bạn là trọng tài học thuật độc lập môn Mạng Máy tính (HVKTQS 2022). " +
    "Câu hỏi dưới đây đã bị gắn cờ ở vòng 1. Hãy kiểm chứng cẩn thận từng bước tính toán và từng chữ trong đề bài/phương án/giáo trình " +
    "để kết luận chính xác (tránh dương tính giả). CHỈ trả về JSON object hợp lệ.";

  const user = [
    `ID: ${question.id} | key: ${question.external_key || "none"} | ${question.chapter} > ${question.topic}`,
    `Đề bài: ${stripHtmlPlain(question.question)}`,
    `Phương án:\n${optText}`,
    `Đáp án hiện tại trong DB: ${ansLabel}${stripHtmlPlain(question.answer)}`,
    `Hint hiện tại (trích): ${stripHtmlPlain(question.hint_text || "").slice(0, 700)}`,
    `Lý do bị gắn cờ vòng 1: ${initialReason}`,
    `\nTóm tắt lý thuyết:\n${String(theorySummary || "").slice(0, 2200)}`,
    `\nTrích đoạn MMT.pdf liên quan:\n${String(pdfExcerpt || "").slice(0, 4500)}`,
    `\nTrả về JSON object:`,
    `{`,
    `  "id": "${question.id}",`,
    `  "final_verdict": "CONFIRMED_WRONG" | "CONFIRMED_AMBIGUOUS" | "FALSE_POSITIVE_OK",`,
    `  "confidence": 0-100,`,
    `  "suggested_answer": "nguyên văn đáp án đúng đề xuất nếu CONFIRMED_WRONG, để rỗng nếu không",`,
    `  "analysis": "phân tích từng bước ngắn gọn, rõ ràng kèm dẫn chứng"`,
    `}`,
  ].join("\n");

  return [{ role: "system", content: system }, { role: "user", content: user }];
}
