/**
 * Script sao lưu toàn diện Turso DB và chuẩn hóa ngân hàng câu hỏi Mạng Máy tính (610 -> 617 câu):
 * - Pha 1: Auto-Backup toàn bộ 4 bảng ra backups/db_backup_mmt_upgrade_<timestamp>.json + .sha256.
 * - Pha 2: Chuẩn hóa topic lạc, khôi phục 7 câu kiến thức chuẩn Slide/Giáo trình MTA (idempotent theo external_key).
 * - Pha 3: Tái phân tầng khoa học 4 lớp source_tier (tier1..tier4) phủ đủ cả 7 chương.
 * - Pha 4: Khử 100% câu nhân bản 4 hint, bổ sung cầu nối nguyên lý cho hint ngắn và tạo question_highlight an toàn.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";
import { MMT_CURRICULUM, getTopicTheory } from "../src/data/mmt-curriculum/index.js";
import { selectBestPrinciple } from "../src/lib/principleMatcher.js";

const MMT_SUBJECT_ID = "f6f612e5-23ba-4efe-8f39-4d49f3542dcf";

const stripHTML = (html) =>
  html ? String(html).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() : "";

// Danh sách 7 câu kiến thức chuẩn tự chứa từ Giáo trình MTA MMT.pdf & 5 slide ch01..ch05.pptx
const RESTORED_MTA_QUESTIONS = [
  {
    external_key: "mmt-mta-20261207-001",
    chapter: "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng",
    topic: "Đóng gói, PDU và địa chỉ",
    difficulty: "easy",
    source_tier: "tier1",
    q_type: "theory",
    question:
      "Trong kiến trúc bộ giao thức TCP/IP (theo giáo trình Mạng máy tính), bốn cấp địa chỉ phối hợp để truyền thông đầu–cuối gồm những cấp nào?",
    options: [
      "Địa chỉ vật lý (MAC), địa chỉ logic (IP), địa chỉ cổng (Port) và địa chỉ đặc thù ứng dụng (URL/Email).",
      "Địa chỉ tuyến tính (RAM), địa chỉ vật lý (MAC), địa chỉ tên miền (DNS) và địa chỉ phiên (Session ID).",
      "Địa chỉ phần cứng (BIOS), địa chỉ mạng con (Mask), địa chỉ định tuyến (AS) và địa chỉ trình duyệt (Cookie).",
      "Địa chỉ kênh truyền (VLAN), địa chỉ logic (IP), địa chỉ bộ đệm (Window) và địa chỉ chứng thư số (CA).",
    ],
    answer:
      "Địa chỉ vật lý (MAC), địa chỉ logic (IP), địa chỉ cổng (Port) và địa chỉ đặc thù ứng dụng (URL/Email).",
    hintObj: {
      question_highlight:
        "Trong kiến trúc bộ giao thức <strong>TCP/IP</strong> (theo giáo trình Mạng máy tính), <strong>bốn cấp địa chỉ</strong> phối hợp để truyền thông đầu–cuối gồm những cấp nào?",
      options: [
        {
          text: "<strong>Địa chỉ vật lý (MAC), địa chỉ logic (IP), địa chỉ cổng (Port) và địa chỉ đặc thù ứng dụng (URL/Email).</strong>",
          hint: "Đúng. Nguyên lý 4 cấp địa chỉ TCP/IP: Tầng Liên kết dùng MAC (chặng kề), Tầng Mạng dùng IP (máy–máy), Tầng Giao vận dùng Port (tiến trình–tiến trình), Tầng Ứng dụng dùng địa chỉ đặc thù (URL, Email).",
        },
        {
          text: "Địa chỉ tuyến tính (RAM), địa chỉ vật lý (MAC), địa chỉ tên miền (DNS) và địa chỉ phiên (Session ID).",
          hint: "Sai: Địa chỉ RAM thuộc kiến trúc máy tính cục bộ, còn Session ID không phải cấp địa chỉ chuẩn trong mô hình 4 cấp của TCP/IP.",
        },
        {
          text: "Địa chỉ phần cứng (BIOS), địa chỉ mạng con (Mask), địa chỉ định tuyến (AS) và địa chỉ trình duyệt (Cookie).",
          hint: "Sai: Mask dùng để tách phần mạng/host của IP, Cookie lưu trạng thái HTTP, không phải 4 cấp địa chỉ định danh truyền thông.",
        },
        {
          text: "Địa chỉ kênh truyền (VLAN), địa chỉ logic (IP), địa chỉ bộ đệm (Window) và địa chỉ chứng thư số (CA).",
          hint: "Sai: Window dùng cho kiểm soát luồng TCP và CA là tổ chức cấp chứng thư số, không phải các cấp địa chỉ truyền thông.",
        },
      ],
    },
  },
  {
    external_key: "mmt-mta-20261207-002",
    chapter: "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng",
    topic: "Đóng gói, PDU và địa chỉ",
    difficulty: "easy",
    source_tier: "tier1",
    q_type: "theory",
    question:
      "Trong hệ thống bốn cấp địa chỉ của TCP/IP, loại địa chỉ nào thân thiện với người dùng và gắn trực tiếp với tài nguyên như địa chỉ e-mail hoặc URL trang web?",
    options: [
      "Địa chỉ đặc thù ứng dụng (Specific Address), được hệ thống ánh xạ xuống địa chỉ IP và cổng khi truyền.",
      "Địa chỉ vật lý (Physical Address / MAC), được nhà sản xuất ghi cố định trên card mạng NIC.",
      "Địa chỉ logic (Logical Address / IP), dùng để xác định duy nhất một giao diện mạng trên liên mạng.",
      "Địa chỉ cổng (Port Address), số nguyên 16-bit giúp phân biệt các tiến trình chạy trên cùng máy chủ.",
    ],
    answer:
      "Địa chỉ đặc thù ứng dụng (Specific Address), được hệ thống ánh xạ xuống địa chỉ IP và cổng khi truyền.",
    hintObj: {
      question_highlight:
        "Trong hệ thống <strong>bốn cấp địa chỉ</strong> của TCP/IP, loại địa chỉ nào <strong>thân thiện với người dùng</strong> và gắn trực tiếp với tài nguyên như địa chỉ e-mail hoặc URL trang web?",
      options: [
        {
          text: "<strong>Địa chỉ đặc thù ứng dụng (Specific Address), được hệ thống ánh xạ xuống địa chỉ IP và cổng khi truyền.</strong>",
          hint: "Đúng. Địa chỉ đặc thù (Specific Address) ở tầng Ứng dụng như URL hay Email giúp con người dễ nhớ, sau đó DNS và giao thức ứng dụng ánh xạ xuống IP và Port.",
        },
        {
          text: "Địa chỉ vật lý (Physical Address / MAC), được nhà sản xuất ghi cố định trên card mạng NIC.",
          hint: "Sai: Địa chỉ MAC 48-bit dạng Hex hoạt động ở Tầng Liên kết dữ liệu, không phải URL hay địa chỉ e-mail.",
        },
        {
          text: "Địa chỉ logic (Logical Address / IP), dùng để xác định duy nhất một giao diện mạng trên liên mạng.",
          hint: "Sai: Địa chỉ IP là chuỗi số 32-bit/128-bit ở Tầng Mạng, dùng để định tuyến giữa các mạng chứ không định danh trực tiếp tài nguyên e-mail/URL.",
        },
        {
          text: "Địa chỉ cổng (Port Address), số nguyên 16-bit giúp phân biệt các tiến trình chạy trên cùng máy chủ.",
          hint: "Sai: Số cổng 16-bit (0–65535) nằm ở Tầng Giao vận để tách kênh tiến trình, không phải định danh thân thiện như URL/Email.",
        },
      ],
    },
  },
  {
    external_key: "mmt-mta-20261207-003",
    chapter: "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ",
    topic: "Đa truy cập kênh truyền",
    difficulty: "medium",
    source_tier: "tier1",
    q_type: "calculation",
    question:
      "Trong thuật toán lùi nhị phân ngẫu nhiên (Binary Exponential Backoff), sau lần xung đột thứ $K = 3$ với thời gian khe $T_{slot} = 2\\text{ ms}$, giá trị nguyên $R$ được chọn ngẫu nhiên từ tập $\\{0, 1, \\dots, 2^K - 1\\}$ và thời gian chờ $T_B = R \\times T_{slot}$ cực đại bằng bao nhiêu?",
    options: [
      "Tập giá trị $R \\in \\{0, 1, \\dots, 7\\}$ và thời gian chờ cực đại $T_{B,\\max} = 14\\text{ ms}$.",
      "Tập giá trị $R \\in \\{1, 2, \\dots, 8\\}$ và thời gian chờ cực đại $T_{B,\\max} = 16\\text{ ms}$.",
      "Tập giá trị $R \\in \\{0, 1, \\dots, 3\\}$ và thời gian chờ cực đại $T_{B,\\max} = 6\\text{ ms}$.",
      "Tập giá trị $R \\in \\{0, 1, \\dots, 15\\}$ và thời gian chờ cực đại $T_{B,\\max} = 30\\text{ ms}$.",
    ],
    answer:
      "Tập giá trị $R \\in \\{0, 1, \\dots, 7\\}$ và thời gian chờ cực đại $T_{B,\\max} = 14\\text{ ms}$.",
    hintObj: {
      question_highlight:
        "Trong thuật toán <strong>lùi nhị phân ngẫu nhiên (Binary Exponential Backoff)</strong>, sau lần xung đột thứ <strong>$K = 3$</strong> với thời gian khe <strong>$T_{slot} = 2\\text{ ms}$</strong>, giá trị nguyên $R$ được chọn ngẫu nhiên từ tập $\\{0, 1, \\dots, 2^K - 1\\}$ và thời gian chờ $T_B = R \\times T_{slot}$ <strong>cực đại</strong> bằng bao nhiêu?",
      options: [
        {
          text: "<strong>Tập giá trị $R \\in \\{0, 1, \\dots, 7\\}$ và thời gian chờ cực đại $T_{B,\\max} = 14\\text{ ms}$.</strong>",
          hint: "Đúng. Công thức Backoff: với $K = 3$, ta có $2^3 - 1 = 7$, nên $R \\in \\{0, 1, \\dots, 7\\}$ và thời gian chờ tối đa $T_{B,\\max} = 7 \\times 2 = 14\\text{ ms}$.",
        },
        {
          text: "Tập giá trị $R \\in \\{1, 2, \\dots, 8\\}$ và thời gian chờ cực đại $T_{B,\\max} = 16\\text{ ms}$.",
          hint: "Sai: Tập chọn $R$ luôn bắt đầu từ $0$ đến $2^K - 1 = 7$, không bắt đầu từ $1$ đến $8$.",
        },
        {
          text: "Tập giá trị $R \\in \\{0, 1, \\dots, 3\\}$ và thời gian chờ cực đại $T_{B,\\max} = 6\\text{ ms}$.",
          hint: "Sai: Tập $\\{0..3\\}$ tương ứng với $K = 2$ ($2^2 - 1 = 3$), còn bài toán cho $K = 3$.",
        },
        {
          text: "Tập giá trị $R \\in \\{0, 1, \\dots, 15\\}$ và thời gian chờ cực đại $T_{B,\\max} = 30\\text{ ms}$.",
          hint: "Sai: Tập $\\{0..15\\}$ tương ứng với $K = 4$ ($2^4 - 1 = 15$), lớn hơn số lần xung đột $K = 3$.",
        },
      ],
    },
  },
  {
    external_key: "mmt-mta-20261207-004",
    chapter: "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ",
    topic: "Đa truy cập kênh truyền",
    difficulty: "medium",
    source_tier: "tier1",
    q_type: "theory",
    question:
      "Trong phương thức truy cập có điều khiển dạng thăm dò (Polling), sự khác nhau giữa khung Select (SEL) và khung Poll do trạm chính gửi đi là gì?",
    options: [
      "Khung Select báo trạm chính sắp gửi dữ liệu tới trạm phụ; khung Poll mời trạm phụ gửi dữ liệu lên trạm chính.",
      "Khung Select mời trạm phụ gửi dữ liệu lên trạm chính; khung Poll báo trạm chính sắp gửi dữ liệu xuống trạm phụ.",
      "Khung Select dùng để truyền thẻ bài vòng tròn giữa các trạm; khung Poll dùng để phát hiện xung đột trên cáp chung.",
      "Khung Select dùng để cấp phát địa chỉ MAC động; khung Poll dùng để kiểm tra lỗi CRC cuối khung dữ liệu.",
    ],
    answer:
      "Khung Select báo trạm chính sắp gửi dữ liệu tới trạm phụ; khung Poll mời trạm phụ gửi dữ liệu lên trạm chính.",
    hintObj: {
      question_highlight:
        "Trong phương thức truy cập có điều khiển dạng <strong>thăm dò (Polling)</strong>, sự khác nhau giữa khung <strong>Select (SEL)</strong> và khung <strong>Poll</strong> do trạm chính gửi đi là gì?",
      options: [
        {
          text: "<strong>Khung Select báo trạm chính sắp gửi dữ liệu tới trạm phụ; khung Poll mời trạm phụ gửi dữ liệu lên trạm chính.</strong>",
          hint: "Đúng. Trong Polling (trạm chính – trạm phụ): Select (chọn đích) dùng khi trạm chính muốn GỬI dữ liệu xuống trạm phụ; Poll (thăm dò) dùng khi trạm chính HỎI/MỜI trạm phụ gửi dữ liệu lên.",
        },
        {
          text: "Khung Select mời trạm phụ gửi dữ liệu lên trạm chính; khung Poll báo trạm chính sắp gửi dữ liệu xuống trạm phụ.",
          hint: "Sai: Phương án này đảo ngược hoàn toàn vai trò của hai khung Select và Poll.",
        },
        {
          text: "Khung Select dùng để truyền thẻ bài vòng tròn giữa các trạm; khung Poll dùng để phát hiện xung đột trên cáp chung.",
          hint: "Sai: Truyền thẻ bài thuộc Token Passing, còn phát hiện xung đột thuộc CSMA/CD — không phải Polling.",
        },
        {
          text: "Khung Select dùng để cấp phát địa chỉ MAC động; khung Poll dùng để kiểm tra lỗi CRC cuối khung dữ liệu.",
          hint: "Sai: Polling là cơ chế phân quyền truy cập đường truyền chung, không làm nhiệm vụ cấp MAC hay tính CRC.",
        },
      ],
    },
  },
  {
    external_key: "mmt-mta-20261207-005",
    chapter: "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket",
    topic: "Web và HTTP",
    difficulty: "easy",
    source_tier: "tier1",
    q_type: "theory",
    question:
      "Theo thời điểm và nơi xác định nội dung hiển thị (theo bài giảng Tầng Ứng dụng), tài liệu Web được phân thành ba nhóm nào?",
    options: [
      "Tài liệu tĩnh (Static — lưu sẵn), tài liệu động (Dynamic — sinh tại máy chủ) và tài liệu chủ động (Active — chạy tại trình duyệt).",
      "Tài liệu văn bản (Plaintext), tài liệu nhị phân (Binary — nén ZIP) và tài liệu mã hóa (Encrypted — chỉ đọc qua SSH).",
      "Tài liệu cục bộ (Local — trên ổ cứng), tài liệu trung gian (Proxy — trên router) và tài liệu gốc (Root — trên DNS).",
      "Tài liệu đồng bộ (Sync — dùng UDP), tài liệu bất đồng bộ (Async — dùng ICMP) và tài liệu phát luồng (Stream — dùng ARP).",
    ],
    answer:
      "Tài liệu tĩnh (Static — lưu sẵn), tài liệu động (Dynamic — sinh tại máy chủ) và tài liệu chủ động (Active — chạy tại trình duyệt).",
    hintObj: {
      question_highlight:
        "Theo thời điểm và nơi xác định nội dung hiển thị (theo bài giảng Tầng Ứng dụng), <strong>tài liệu Web</strong> được phân thành <strong>ba nhóm</strong> nào?",
      options: [
        {
          text: "<strong>Tài liệu tĩnh (Static — lưu sẵn), tài liệu động (Dynamic — sinh tại máy chủ) và tài liệu chủ động (Active — chạy tại trình duyệt).</strong>",
          hint: "Đúng. Nguyên lý phân loại tài liệu Web: Static lưu sẵn cố định trên server; Dynamic được chương trình phía server tạo mới theo từng yêu cầu; Active chứa mã kịch bản (như JavaScript) chạy trực tiếp tại trình duyệt khách.",
        },
        {
          text: "Tài liệu văn bản (Plaintext), tài liệu nhị phân (Binary — nén ZIP) và tài liệu mã hóa (Encrypted — chỉ đọc qua SSH).",
          hint: "Sai: Đây là cách gọi theo định dạng mã hóa tệp, không phải phân loại tài liệu Web theo thời điểm/nơi sinh nội dung.",
        },
        {
          text: "Tài liệu cục bộ (Local — trên ổ cứng), tài liệu trung gian (Proxy — trên router) và tài liệu gốc (Root — trên DNS).",
          hint: "Sai: Router và DNS không lưu trữ tài liệu Web theo phân loại tĩnh/động/chủ động.",
        },
        {
          text: "Tài liệu đồng bộ (Sync — dùng UDP), tài liệu bất đồng bộ (Async — dùng ICMP) và tài liệu phát luồng (Stream — dùng ARP).",
          hint: "Sai: Web/HTTP chạy trên TCP, không phân loại tài liệu theo UDP/ICMP/ARP.",
        },
      ],
    },
  },
  {
    external_key: "mmt-mta-20261207-006",
    chapter: "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket",
    topic: "Thư điện tử",
    difficulty: "easy",
    source_tier: "tier1",
    q_type: "theory",
    question:
      "Trong kiến trúc hệ thống thư điện tử chuẩn trên Internet khi cả người gửi và người nhận đều dùng thiết bị cá nhân kết nối tới máy chủ thư, ba thành phần phần mềm chính phối hợp là gì?",
    options: [
      "User Agent (UA — soạn/đọc thư), Mail Transfer Agent (MTA — chuyển thư bằng SMTP) và Message Access Agent (MAA — lấy thư bằng POP3/IMAP4).",
      "Web Browser (WB — hiển thị HTML), Domain Name Agent (DNA — phân giải IP) và File Transfer Agent (FTA — gửi tệp qua cổng 21).",
      "DHCP Agent (cấp IP động), ARP Agent (phân giải MAC) và NAT Agent (dịch địa chỉ công cộng trên router biên).",
      "Routing Agent (chạy OSPF), Switching Agent (học bảng MAC) và Framing Agent (nhồi bit HDLC trên đường truyền).",
    ],
    answer:
      "User Agent (UA — soạn/đọc thư), Mail Transfer Agent (MTA — chuyển thư bằng SMTP) và Message Access Agent (MAA — lấy thư bằng POP3/IMAP4).",
    hintObj: {
      question_highlight:
        "Trong kiến trúc <strong>hệ thống thư điện tử chuẩn</strong> trên Internet khi cả người gửi và người nhận đều dùng thiết bị cá nhân kết nối tới máy chủ thư, <strong>ba thành phần phần mềm chính</strong> phối hợp là gì?",
      options: [
        {
          text: "<strong>User Agent (UA — soạn/đọc thư), Mail Transfer Agent (MTA — chuyển thư bằng SMTP) và Message Access Agent (MAA — lấy thư bằng POP3/IMAP4).</strong>",
          hint: "Đúng. Kiến trúc Email chuẩn gồm: UA (trình khách soạn/đọc thư), MTA (chuyển tiếp thư bằng giao thức đẩy SMTP) và MAA (kéo thư về hộp thư bằng POP3 hoặc IMAP4).",
        },
        {
          text: "Web Browser (WB — hiển thị HTML), Domain Name Agent (DNA — phân giải IP) và File Transfer Agent (FTA — gửi tệp qua cổng 21).",
          hint: "Sai: Đây là các thành phần của Web, DNS và FTP, không phải bộ ba UA–MTA–MAA của kiến trúc Email.",
        },
        {
          text: "DHCP Agent (cấp IP động), ARP Agent (phân giải MAC) và NAT Agent (dịch địa chỉ công cộng trên router biên).",
          hint: "Sai: DHCP, ARP và NAT thuộc hạ tầng cấp phát/dịch địa chỉ mạng, không phải kiến trúc dịch vụ thư điện tử.",
        },
        {
          text: "Routing Agent (chạy OSPF), Switching Agent (học bảng MAC) và Framing Agent (nhồi bit HDLC trên đường truyền).",
          hint: "Sai: OSPF, chuyển mạch MAC và nhồi bit thuộc tầng Mạng và Liên kết dữ liệu, không thuộc tầng Ứng dụng Email.",
        },
      ],
    },
  },
  {
    external_key: "mmt-mta-20261207-007",
    chapter: "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket",
    topic: "Web và HTTP",
    difficulty: "easy",
    source_tier: "tier1",
    q_type: "theory",
    question:
      "Theo mô hình kiến trúc trình duyệt Web trong giáo trình, ba thành phần chính phối hợp để nhận thao tác người dùng, tải tài liệu và hiển thị lên màn hình là gì?",
    options: [
      "Bộ điều khiển (Controller), các giao thức khách (Client Protocols như HTTP/FTP) và các bộ thông dịch (Interpreters như HTML/JS).",
      "Bộ định tuyến (Router), bảng phân giải địa chỉ (ARP Cache) và bộ đệm kiểm soát tắc nghẽn (Congestion Window).",
      "Máy chủ tên miền gốc (Root DNS), bộ cân bằng tải (Load Balancer) và tường lửa trạng thái (Stateful Firewall).",
      "Bộ mã hóa đường truyền (Line Coder), bộ kiểm tra vòng dư (CRC Checker) và bộ chia mạng con (Subnet Calculator).",
    ],
    answer:
      "Bộ điều khiển (Controller), các giao thức khách (Client Protocols như HTTP/FTP) và các bộ thông dịch (Interpreters như HTML/JS).",
    hintObj: {
      question_highlight:
        "Theo mô hình kiến trúc <strong>trình duyệt Web</strong> trong giáo trình, <strong>ba thành phần chính</strong> phối hợp để nhận thao tác người dùng, tải tài liệu và hiển thị lên màn hình là gì?",
      options: [
        {
          text: "<strong>Bộ điều khiển (Controller), các giao thức khách (Client Protocols như HTTP/FTP) và các bộ thông dịch (Interpreters như HTML/JS).</strong>",
          hint: "Đúng. Trình duyệt Web gồm: Controller (nhận đầu vào bàn phím/chuột), Client Protocols (gọi HTTP/FTP tải tài liệu) và Interpreters (thông dịch HTML/CSS/JavaScript để vẽ ra màn hình).",
        },
        {
          text: "Bộ định tuyến (Router), bảng phân giải địa chỉ (ARP Cache) và bộ đệm kiểm soát tắc nghẽn (Congestion Window).",
          hint: "Sai: Router, ARP và cwnd thuộc tầng Mạng/Giao vận, không phải thành phần bên trong kiến trúc trình duyệt Web.",
        },
        {
          text: "Máy chủ tên miền gốc (Root DNS), bộ cân bằng tải (Load Balancer) và tường lửa trạng thái (Stateful Firewall).",
          hint: "Sai: Đây là các thành phần hạ tầng máy chủ và bảo mật mạng phía ngoài, không nằm trong trình duyệt khách.",
        },
        {
          text: "Bộ mã hóa đường truyền (Line Coder), bộ kiểm tra vòng dư (CRC Checker) và bộ chia mạng con (Subnet Calculator).",
          hint: "Sai: Mã hóa đường truyền và CRC thuộc tầng Vật lý và Liên kết dữ liệu, không thuộc trình duyệt Web.",
        },
      ],
    },
  },
];

// Biểu thức nhận diện các câu hỏi nâng cao/mở rộng ngoài mục lục giáo trình MMT.pdf (đưa về tier4)
const TIER4_OUT_OF_TEXTBOOK_REGEX =
  /\b(VXLAN|OpenFlow|SDN|RPKI|DNSSEC|DoH|DoT|WPA3|SAE|QUIC|CUBIC|BBR|PAWS|NAT64|DNS64|SLAAC|MLD|LSA\s+loại|Area\s+Border\s+Router|ASBR|LocalPref|MED\b|DSCP|ECN|bufferbloat|AQM|CoDel|Anycast|gRPC|Server-Sent\s+Events|WebSocket|Zero\s+Trust|802\.1X|RADIUS|SPF\/DKIM|DMARC|OTDR|PoE\b|PAM-5|1000BASE-TX|carrier\s+extension|frame\s+bursting|EDNS0|in-addr\.arpa|ip6\.arpa|negative\s+caching|MPLS)\b/i;

/**
 * Tạo chuỗi highlight an toàn cho question_highlight mà không làm hỏng công thức KaTeX ($...$) hoặc thẻ HTML.
 */
function buildQuestionHighlight(rawQuestion) {
  if (!rawQuestion) return "";
  // Tạm bảo vệ các đoạn KaTeX ($...$, $$...$$) và thẻ HTML hiện có
  const protectedTokens = [];
  let safe = String(rawQuestion).replace(
    /(\$\$[\s\S]+?\$\$|\$[^\n$]+?\$|<[^>]+>)/g,
    (m) => {
      const token = `@@P_${protectedTokens.length}@@`;
      protectedTokens.push(m);
      return token;
    }
  );

  // Bôi đỏ in đậm các từ khóa phủ định/giới hạn dễ gây bẫy
  safe = safe.replace(
    /\b(KHÔNG PHẢI|KHÔNG|SAI|ngoại trừ|tối thiểu|tối đa|nhỏ nhất|lớn nhất|đầu tiên|cuối cùng)\b/g,
    '<span class="text-red-500 font-bold" style="color:#ef4444; font-weight:bold">$1</span>'
  );

  // In đậm tối đa 2 thuật ngữ kỹ thuật viết tắt / giao thức nổi bật
  let strongCount = 0;
  safe = safe.replace(
    /\b(OSI|TCP\/IP|TCP|UDP|IPv4|IPv6|CIDR|VLSM|NAT|PAT|ARP|DHCP|ICMP|IGMP|HTTP|HTTPS|DNS|SMTP|POP3|IMAP4|FTP|SSH|TELNET|CRC|HDLC|PPP|CSMA\/CD|CSMA\/CA|ALOHA|STP|VLAN|OSPF|RIP|BGP|Wireshark|MTU|RTT|RTO|BDP|MAC|NIC|PDU|SCTP|IPsec|TLS|SSL|QAM|NRZ-L|Manchester|AMI|Shannon|Nyquist|Fast Recovery|Slow Start|Go-Back-N|Selective Repeat|Stop-and-Wait)\b/g,
    (match) => {
      if (strongCount >= 2) return match;
      strongCount += 1;
      return `<strong>${match}</strong>`;
    }
  );

  // Nếu vẫn chưa có thẻ định dạng nào, in đậm cụm danh từ trọng tâm đầu câu (tối đa 4 từ sau dấu phẩy hoặc từ đầu)
  if (!/<(strong|span)\b/i.test(safe)) {
    safe = safe.replace(/^([^,?.:]{6,45})/, "<strong>$1</strong>");
  }

  return safe.replace(/@@P_(\d+)@@/g, (_, idx) => protectedTokens[Number(idx)] || "");
}

/**
 * Tạo lời giải thích riêng biệt cho một phương án sai khi phát hiện câu bị nhân bản 4 hint giống hệt nhau.
 */
function buildDistinctWrongHint(wrongOptPlain, correctOptPlain, topicTitle, qType) {
  const cleanWrong = wrongOptPlain.replace(/\s+/g, " ").trim();
  const cleanCorrect = correctOptPlain.replace(/\s+/g, " ").trim();

  // Trích các con số hoặc thuật ngữ đặc trưng có trong phương án sai mà không có trong đáp án đúng
  const wrongTokens = cleanWrong.match(/[A-Za-z0-9_./:-]{2,}/g) || [];
  const correctSet = new Set(
    (cleanCorrect.match(/[A-Za-z0-9_./:-]{2,}/g) || []).map((t) => t.toLowerCase())
  );
  const diffTokens = [...new Set(wrongTokens.filter((t) => !correctSet.has(t.toLowerCase())))].slice(0, 3);

  const shortWrong = cleanWrong.length > 95 ? cleanWrong.slice(0, 92) + "..." : cleanWrong;
  if (qType === "calculation" && diffTokens.length > 0) {
    return `Sai: Giá trị/thông số (${diffTokens.join(", ")}) không khớp kết quả tính toán đúng của chuyên đề "${topicTitle}". Hãy đối chiếu lại công thức và đơn vị trong lời giải đáp án đúng.`;
  }
  if (diffTokens.length > 0) {
    return `Sai: Phương án này chứa chi tiết không chính xác (${diffTokens.join(", ")}) so với cơ chế chuẩn của chuyên đề "${topicTitle}".`;
  }
  return `Sai: Nhận định "${shortWrong}" không phù hợp với nguyên lý chuẩn của chuyên đề "${topicTitle}" (xem so sánh ở phần giải thích đáp án đúng).`;
}

async function run() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN;
  if (!url || !authToken) {
    console.error("Thiếu biến môi trường kết nối Turso DB.");
    process.exit(1);
  }
  const client = createClient({ url, authToken });
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "upgrade-mmt-bank.mjs" });

  // --- PHA 1: AUTO-BACKUP TOÀN BỘ 4 BẢNG & KIỂM CHỨNG CHECKSUM ---
  console.log("[Pha 1] Đang sao lưu toàn bộ 4 bảng từ Turso DB...");
  const [subjectsRes, questionsRes, usersRes, historyRes] = await Promise.all([
    client.execute("SELECT * FROM subjects"),
    client.execute("SELECT * FROM questions"),
    client.execute("SELECT * FROM users"),
    client.execute("SELECT * FROM quiz_history"),
  ]);

  const backupDir = path.resolve("backups");
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(backupDir, `db_backup_mmt_upgrade_${ts}.json`);
  const shaFile = `${backupFile}.sha256`;

  const payload = {
    created_at: new Date().toISOString(),
    counts: {
      subjects: subjectsRes.rows.length,
      questions: questionsRes.rows.length,
      users: usersRes.rows.length,
      quiz_history: historyRes.rows.length,
    },
    subjects: subjectsRes.rows,
    questions: questionsRes.rows,
    users: usersRes.rows,
    quiz_history: historyRes.rows,
  };
  const jsonStr = JSON.stringify(payload, null, 2);
  fs.writeFileSync(backupFile, jsonStr, "utf-8");
  const sha = crypto.createHash("sha256").update(jsonStr).digest("hex");
  fs.writeFileSync(shaFile, `${sha}  ${path.basename(backupFile)}\n`, "utf-8");

  // Đọc ngược lại kiểm chứng
  const verifyRaw = fs.readFileSync(backupFile, "utf-8");
  const verifySha = crypto.createHash("sha256").update(verifyRaw).digest("hex");
  const verifyObj = JSON.parse(verifyRaw);
  const mmtBefore = verifyObj.questions.filter((q) => q.subject_id === MMT_SUBJECT_ID);
  if (verifySha !== sha || verifyObj.questions.length < 800 || mmtBefore.length < 610) {
    console.error("Xác minh backup thất bại! Dừng thao tác.");
    process.exit(1);
  }
  console.log(
    `[Pha 1 OK] Backup: ${backupFile} | SHA-256 khớp | Tổng questions=${verifyObj.questions.length}, MMT=${mmtBefore.length}`
  );

  // --- PHA 2: KHÔI PHỤC 7 CÂU CHUẨN MTA (IDEMPOTENT THEO external_key) ---
  const existingKeys = new Set(mmtBefore.map((q) => q.external_key).filter(Boolean));
  let insertedCount = 0;
  for (const item of RESTORED_MTA_QUESTIONS) {
    if (existingKeys.has(item.external_key)) continue;
    const newId = crypto.randomUUID();
    await client.execute({
      sql: `INSERT INTO questions
        (id, subject_id, question, options, answer, hint_text, hint_status, chapter, topic, difficulty, source_tier, q_type, external_key, images)
        VALUES (?, ?, ?, ?, ?, ?, 'done', ?, ?, ?, ?, ?, ?, '[]')`,
      args: [
        newId,
        MMT_SUBJECT_ID,
        item.question,
        JSON.stringify(item.options),
        item.answer,
        JSON.stringify(item.hintObj),
        item.chapter,
        item.topic,
        item.difficulty,
        item.source_tier,
        item.q_type,
        item.external_key,
      ],
    });
    insertedCount++;
  }
  console.log(`[Pha 2 OK] Đã khôi phục ${insertedCount} câu kiến thức chuẩn MTA.`);

  // Tải lại toàn bộ câu MMT sau khi khôi phục
  const mmtRows = (
    await client.execute({
      sql: "SELECT * FROM questions WHERE subject_id = ?",
      args: [MMT_SUBJECT_ID],
    })
  ).rows;
  console.log(`Tổng câu MMT hiện tại để chuẩn hóa: ${mmtRows.length}`);

  // --- PHA 3 & 4: CHUẨN HÓA TOPIC, PHÂN TẦNG 4 LỚP & NÂNG CẤP HINT V3 ---
  // Bước 3a: Chuẩn hóa topic lạc trước và đếm số câu easy trong từng topic để phân tier1 cân bằng
  const prepared = mmtRows.map((q) => {
    let chapter = q.chapter || "";
    let topic = q.topic || "";
    if (q.external_key === "mmt-new-20261203-039" && chapter.includes("Chủ đề 3")) {
      topic = "Định tuyến & chuyển tiếp";
    }
    return { ...q, chapter, topic };
  });

  // Đếm phân loại sơ bộ để bảo đảm mỗi topic có câu nền tảng ở tier1
  const topicTier1Quota = new Map();
  const updates = [];
  let fixedDuplicatedHints = 0;
  let enrichedShortHints = 0;
  let addedQuestionHighlights = 0;

  // Sắp xếp ổn định để lựa chọn tier1 nhất quán (easy trước, rồi medium theory, rồi medium calculation)
  const sortedForTiering = [...prepared].sort((a, b) => {
    const dRank = { easy: 0, medium: 1, hard: 2 };
    const tRank = { theory: 0, calculation: 1, packet_analysis: 2, scenario_cli: 3 };
    return (
      (dRank[a.difficulty] ?? 1) - (dRank[b.difficulty] ?? 1) ||
      (tRank[a.q_type] ?? 1) - (tRank[b.q_type] ?? 1) ||
      String(a.external_key || "").localeCompare(String(b.external_key || ""))
    );
  });

  for (const q of sortedForTiering) {
    const extKey = q.external_key || "";
    const qPlain = stripHTML(q.question);
    const ansPlain = stripHTML(q.answer);
    const fullText = `${qPlain} ${ansPlain}`;
    const opts = JSON.parse(q.options || "[]");

    // 1. Xác định source_tier chuẩn 4 lớp
    let newTier = q.source_tier || "tier2";
    const isModernNew = extKey.startsWith("mmt-new-");
    const isOutOfTextbook = isModernNew || TIER4_OUT_OF_TEXTBOOK_REGEX.test(fullText);

    const topicKey = `${q.chapter}|||${q.topic}`;
    const currentT1 = topicTier1Quota.get(topicKey) || 0;

    if (extKey.startsWith("mmt-mta-")) {
      newTier = "tier1";
      topicTier1Quota.set(topicKey, currentT1 + 1);
    } else if (isOutOfTextbook) {
      newTier = "tier4";
    } else if (q.difficulty === "easy") {
      newTier = "tier1";
      topicTier1Quota.set(topicKey, currentT1 + 1);
    } else if (q.difficulty === "medium" && currentT1 < 3) {
      // Bảo đảm mọi chuyên đề (kể cả chuyên đề ít câu easy như nhồi bit, HDLC, VLSM) đều có nền tảng ở Lớp 1
      newTier = "tier1";
      topicTier1Quota.set(topicKey, currentT1 + 1);
    } else if (q.difficulty === "hard" || q.q_type === "calculation") {
      newTier = "tier3";
    } else {
      newTier = "tier2";
    }

    // 2. Kiểm tra & nâng cấp Hint v3 (bảo toàn 100% stripHTML(o.text) === stripHTML(opt))
    let ph;
    try {
      ph = JSON.parse(q.hint_text || "{}");
    } catch {
      ph = { question_highlight: q.question, options: opts.map((o) => ({ text: o, hint: "" })) };
    }
    if (!Array.isArray(ph.options) || ph.options.length !== opts.length) {
      ph.options = opts.map((o) => ({ text: o, hint: "" }));
    }

    // Đảm bảo mỗi option trong ph.options khớp chính xác với opts
    const alignedOptions = opts.map((opt) => {
      const optClean = stripHTML(opt);
      const found = ph.options.find((o) => stripHTML(o.text || "") === optClean);
      return {
        text: found ? found.text : opt,
        hint: found ? String(found.hint || "").trim() : "",
        isCorrect: opt === q.answer,
        plain: optClean,
      };
    });

    // Kiểm tra lỗi nhân bản 4 hint giống hệt nhau
    const normBodies = alignedOptions.map((o) =>
      stripHTML(o.hint).replace(/^(Đúng|Sai)\s*[:.]\s*/i, "").trim()
    );
    const uniqueBodies = new Set(normBodies.filter(Boolean));
    const isDuplicated4 = uniqueBodies.size === 1 && alignedOptions.length === 4;

    const topicTheoryObj = getTopicTheory(MMT_CURRICULUM, q.chapter, q.topic);
    const corePrinciples = topicTheoryObj?.topicData?.corePrinciples || [];

    if (isDuplicated4) {
      fixedDuplicatedHints++;
      for (const o of alignedOptions) {
        if (!o.isCorrect) {
          o.hint = buildDistinctWrongHint(o.plain, ansPlain, q.topic, q.q_type);
        }
      }
    }

    // Bổ sung cầu nối nguyên lý phù hợp nhất theo từ khóa nếu lời giải quá cụt (< 90 ký tự)
    const correctObj = alignedOptions.find((o) => o.isCorrect);
    const matchedPrinciple =
      correctObj && stripHTML(correctObj.hint).length < 90
        ? selectBestPrinciple({
            question: q.question,
            answer: q.answer,
            directHint: correctObj.hint,
            corePrinciples,
          })
        : null;
    if (correctObj && matchedPrinciple) {
      correctObj.hint = `${correctObj.hint}\n💡 Nguyên lý gốc (${q.topic}): ${matchedPrinciple}`;
      enrichedShortHints++;
    }

    // Khôi phục question_highlight nếu chưa có thẻ định dạng
    let qHighlight = ph.question_highlight || q.question;
    if (!/<(strong|b|u|s|span|mark)\b/i.test(qHighlight)) {
      qHighlight = buildQuestionHighlight(q.question);
      addedQuestionHighlights++;
    }

    const finalHintObj = {
      question_highlight: qHighlight,
      options: alignedOptions.map((o) => ({ text: o.text, hint: o.hint })),
    };

    // KIỂM CHỨNG AN TOÀN NGHIÊM NGẶT TRƯỚC KHI ĐƯA VÀO BATCH
    if (!opts.includes(q.answer)) {
      throw new Error(`Lỗi đáp án không khớp phương án tại ${extKey}`);
    }
    for (let i = 0; i < opts.length; i++) {
      if (stripHTML(finalHintObj.options[i].text) !== stripHTML(opts[i])) {
        throw new Error(`Lỗi lệch văn bản hint option tại ${extKey} (index ${i})`);
      }
    }

    updates.push({
      id: q.id,
      topic: q.topic,
      source_tier: newTier,
      hint_text: JSON.stringify(finalHintObj),
    });
  }

  // Ghi cập nhật theo lô batch 50 câu/lượt
  const BATCH_SIZE = 50;
  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const chunk = updates.slice(i, i + BATCH_SIZE);
    await client.batch(
      chunk.map((u) => ({
        sql: "UPDATE questions SET topic = ?, source_tier = ?, hint_text = ?, hint_status = 'done' WHERE id = ?",
        args: [u.topic, u.source_tier, u.hint_text, u.id],
      })),
      "write"
    );
  }

  console.log("=== HOÀN TẤT CẬP NHẬT TURSO DB ===");
  console.log({
    totalUpdated: updates.length,
    insertedMTAQuestions: insertedCount,
    fixedDuplicatedHints,
    enrichedShortHints,
    addedQuestionHighlights,
    backupKeptAt: backupFile,
  });
}

run().catch((err) => {
  console.error("Lỗi thực thi upgrade-mmt-bank:", err);
  process.exit(1);
});
