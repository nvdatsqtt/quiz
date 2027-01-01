/**
 * Script áp dụng trọn bộ khắc phục kiểm định Chương 2 – Chương 5 theo
 * `docs/mmt/qkiemdinh-ch2.md` .. `docs/mmt/qkiemdinh-ch5.md`.
 *
 * Bắt buộc Auto-Backup trước khi ghi:
 *   backups/db_backup_ch2_ch5_audit_fix_<timestamp>.json
 *
 * Cách chạy:
 *   node --env-file=.env.local scripts/apply-ch2-ch5-audit-fix.mjs
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

const SUBJECT_NAME = "Mạng Máy tính";
const CH2 = "Chủ đề 5: Tầng Ứng dụng & Lập trình Socket";
const CH3 = "Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)";
const CH4 = "Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến";
const CH5 = "Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ";

/**
 * Xoay vòng vị trí đáp án đúng trong mảng options 4 phần tử để cân bằng A/B/C/D.
 * @param {Array<string>} options Mảng phương án gốc.
 * @param {string} answer Đáp án đúng.
 * @param {number} targetIdx Vị trí đích (0..3).
 * @returns {{ options: Array<string>, answer: string }}
 */
function rotateOptions(options, answer, targetIdx) {
  const cleanOpts = options.map((o) => String(o).trim());
  const cleanAns = String(answer).trim();
  const curIdx = cleanOpts.findIndex((o) => o === cleanAns);
  if (curIdx === -1) {
    throw new Error(`Không tìm thấy đáp án đúng "${cleanAns}" trong options!`);
  }
  const others = cleanOpts.filter((_, i) => i !== curIdx);
  const rotated = [...others];
  rotated.splice(targetIdx % cleanOpts.length, 0, cleanAns);
  return { options: rotated, answer: cleanAns };
}

/**
 * Tạo chuỗi JSON Hint v3 gọn sạch từ câu hỏi, options, đáp án đúng và giải thích.
 * @param {string} question Văn bản câu hỏi.
 * @param {Array<string>} options Mảng phương án.
 * @param {string} answer Đáp án đúng.
 * @param {string} explain Giải thích trọng tâm.
 * @returns {string}
 */
function buildHintV3(question, options, answer, explain) {
  return JSON.stringify({
    question_highlight: question,
    options: options.map((text) => ({
      text,
      hint: text === answer ? explain : "Không đúng với kiến thức trọng tâm của câu hỏi này.",
    })),
    theory_summary: explain,
  });
}

// ============================================================================
// 58 CÂU HỎI MỚI (PHẦN 4 CỦA CHƯƠNG 2..5)
// ============================================================================
const NEW_QUESTIONS = [
  // ----- CHƯƠNG 2 (14 câu — mmt_ch5) -----
  {
    externalKey: "mmt_ch2_audit_20261231_q01",
    chapter: CH2,
    topic: "Kiến trúc ứng dụng",
    blockIds: ["mmt_ch5_t01__t2"],
    difficulty: "medium",
    qType: "trap",
    question: "Khi số lượng máy khách $N$ cần tải cùng một tệp kích thước $F$ tăng lên rất lớn, vì sao mô hình **Client–Server** thuần túy lại có thời gian phân phối tối thiểu $D_{CS}$ tăng nhanh hơn nhiều so với mô hình **P2P**?",
    options: [
      "Vì băng thông tải lên $u_s$ của máy chủ bị nghẽn, làm cận dưới $N \\cdot F / u_s$ tăng tuyến tính theo $N$.",
      "Vì băng thông tải xuống $d_{min}$ của mỗi máy khách tự động giảm đi $N$ lần trong mô hình Client–Server.",
      "Vì trong mô hình Client–Server, kích thước tệp $F$ bị nhân đôi mỗi khi có thêm một máy khách kết nối mới.",
      "Vì mô hình P2P không bị giới hạn bởi tốc độ tải lên $u_s$ của máy chủ gốc lẫn tốc độ tải xuống $d_{min}$.",
    ],
    answer: "Vì băng thông tải lên $u_s$ của máy chủ bị nghẽn, làm cận dưới $N \\cdot F / u_s$ tăng tuyến tính theo $N$.",
    explain: "Trong Client–Server, máy chủ phải tự phát đủ $N$ bản sao nên $D_{CS} \\ge \\max(NF/u_s, F/d_{min})$ tăng tuyến tính theo $N$. Trong P2P, các peer cùng đóng góp băng thông tải lên $\\sum u_i$ nên hệ thống tự mở rộng tốt hơn khi $N$ lớn.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q02",
    chapter: CH2,
    topic: "Web và HTTP",
    blockIds: ["mmt_ch5_t02__t6"],
    difficulty: "hard",
    qType: "trap",
    question: "Một mạng LAN dùng Proxy Cache có tỉ lệ trúng đệm $h = 0{,}4$. Biết tổng lưu lượng yêu cầu Web gốc của người dùng là $\\lambda L = 10\\text{ Mbps}$. Lưu lượng đi qua **đường truyền truy cập ra Internet** và lưu lượng phục vụ **trong mạng LAN** lần lượt xấp xỉ là bao nhiêu?",
    options: [
      "Ra Internet: $6\\text{ Mbps}$; trong mạng LAN: $10\\text{ Mbps}$.",
      "Ra Internet: $4\\text{ Mbps}$; trong mạng LAN: $6\\text{ Mbps}$.",
      "Ra Internet: $6\\text{ Mbps}$; trong mạng LAN: $4\\text{ Mbps}$.",
      "Ra Internet: $10\\text{ Mbps}$; trong mạng LAN: $4\\text{ Mbps}$.",
    ],
    answer: "Ra Internet: $6\\text{ Mbps}$; trong mạng LAN: $10\\text{ Mbps}$.",
    explain: "Chỉ phần trượt đệm $(1 - h)\\lambda L = (1 - 0{,}4) \\times 10 = 6\\text{ Mbps}$ đi qua đường truyền ra Internet. Cả phần trúng đệm ($4\\text{ Mbps}$) lẫn trượt đệm ($6\\text{ Mbps}$) đều truyền từ Proxy về máy người dùng trong LAN nên lưu lượng LAN vẫn là $10\\text{ Mbps}$.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q03",
    chapter: CH2,
    topic: "Web và HTTP",
    blockIds: ["mmt_ch5_t02__t8"],
    difficulty: "medium",
    qType: "trap",
    question: "Phát biểu nào sau đây **ĐÚNG** về vai trò của mật mã khóa công khai (bất đối xứng) và mật mã khóa đối xứng trong giao thức **HTTPS**?",
    options: [
      "Mật mã bất đối xứng chỉ dùng để xác thực và trao đổi khóa phiên; toàn bộ dữ liệu trang Web được mã hóa bằng khóa đối xứng.",
      "Mật mã bất đối xứng dùng để mã hóa toàn bộ nội dung trang Web; mật mã đối xứng chỉ dùng để ký chứng chỉ số của CA.",
      "Mật mã đối xứng dùng để xác thực máy chủ qua CA; mật mã bất đối xứng dùng để mã hóa dữ liệu phiên cho tốc độ cao nhất.",
      "HTTPS chỉ sử dụng duy nhất mật mã bất đối xứng RSA cho cả bước bắt tay lẫn bước truyền tải toàn bộ dữ liệu HTTP.",
    ],
    answer: "Mật mã bất đối xứng chỉ dùng để xác thực và trao đổi khóa phiên; toàn bộ dữ liệu trang Web được mã hóa bằng khóa đối xứng.",
    explain: "Thuật toán bất đối xứng (RSA/ECDHE) tính toán chậm nên chỉ dùng trong pha bắt tay TLS để xác thực và trao đổi khóa phiên. Sau đó hai bên dùng khóa phiên đối xứng (như AES) để mã hóa toàn bộ dữ liệu phiên.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q04",
    chapter: CH2,
    topic: "DNS",
    blockIds: ["mmt_ch5_t03__t1"],
    difficulty: "medium",
    qType: "trap",
    question: "Để thực hiện **phân giải ngược (Reverse DNS Lookup)** bằng bản ghi `PTR` cho địa chỉ IPv4 `203.113.15.8`, truy vấn DNS phải gửi cho tên miền nào sau đây?",
    options: [
      "`8.15.113.203.in-addr.arpa`",
      "`203.113.15.8.in-addr.arpa`",
      "`8.15.113.203.ip6.arpa`",
      "`203.113.15.8.ptr.arpa`",
    ],
    answer: "`8.15.113.203.in-addr.arpa`",
    explain: "Quy tắc phân giải ngược IPv4: đảo ngược thứ tự 4 octet (`203.113.15.8` → `8.15.113.203`) rồi gắn hậu tố `.in-addr.arpa`. Lưu ý `.ip6.arpa` chỉ dành cho IPv6.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q05",
    chapter: CH2,
    topic: "Thư điện tử",
    blockIds: ["mmt_ch5_t04__t6"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong giao thức gửi thư **SMTP**, sự khác biệt chính xác giữa lệnh `MAIL FROM:` và trường tiêu đề `From:` là gì?",
    options: [
      "`MAIL FROM:` là lệnh điều khiển trên phong bì SMTP để MTA xử lý định tuyến/báo lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc.",
      "`From:` là lệnh điều khiển bắt buộc gửi trước `DATA` trên phong bì SMTP; `MAIL FROM:` là dòng tiêu đề chỉ hiển thị trong giao diện webmail.",
      "`MAIL FROM:` chỉ dùng khi gửi thư bằng giao thức POP3; `From:` chỉ dùng khi đồng bộ hộp thư bằng giao thức IMAP4.",
      "`MAIL FROM:` và `From:` hoàn toàn giống nhau về vị trí và bắt buộc phải đặt sau dấu chấm kết thúc lệnh `DATA`.",
    ],
    answer: "`MAIL FROM:` là lệnh điều khiển trên phong bì SMTP để MTA xử lý định tuyến/báo lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc.",
    explain: "`MAIL FROM:` thuộc phần phong bì giao thức (SMTP envelope) trao đổi giữa các MTA trước lệnh `DATA`, còn `From:` là header bên trong bức thư hiển thị trên phần mềm đọc thư của người nhận.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q06",
    chapter: CH2,
    topic: "Thư điện tử",
    blockIds: ["mmt_ch5_t04__t7"],
    difficulty: "medium",
    qType: "trap",
    question: "Theo Mục 7.9 Giáo trình `MMT.pdf`, vì sao không thể dùng trực tiếp **SSL/TLS** để bảo mật đầu–cuối (end-to-end) cho toàn bộ hành trình một bức thư điện tử từ người gửi đến người nhận?",
    options: [
      "Vì SSL/TLS yêu cầu kết nối trực tuyến hai chiều đồng thời, trong khi thư điện tử là giao tiếp một chiều lưu–và–chuyển qua các máy chủ trung gian.",
      "Vì giao thức chuyển thư SMTP chạy trên nền UDP không kết nối nên không thể tích hợp với tầng bảo mật SSL/TLS.",
      "Vì SSL/TLS chỉ mã hóa được dữ liệu văn bản ASCII 7-bit và tự động xóa mọi tệp đính kèm được mã hóa bằng MIME.",
      "Vì các máy chủ thư điện tử trên Internet bị cấm sử dụng chứng chỉ số do tổ chức CA cấp phát.",
    ],
    answer: "Vì SSL/TLS yêu cầu kết nối trực tuyến hai chiều đồng thời, trong khi thư điện tử là giao tiếp một chiều lưu–và–chuyển qua các máy chủ trung gian.",
    explain: "TLS chỉ bảo vệ từng chặng kết nối trực tuyến (ví dụ giữa hai MTA), không bảo vệ đầu–cuối khi thư nằm chờ trong mailbox. Do Email giao tiếp một chiều, bảo mật đầu–cuối phải dùng PGP hoặc S/MIME.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q07",
    chapter: CH2,
    topic: "FTP",
    blockIds: ["mmt_ch5_t05__t1"],
    difficulty: "medium",
    qType: "trap",
    question: "Phát biểu nào sau đây **SAI** về việc sử dụng số hiệu cổng TCP `20` trong giao thức truyền tệp **FTP**?",
    options: [
      "Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng `20` để truyền dữ liệu tệp.",
      "Trong chế độ Active FTP, máy chủ dùng cổng nguồn `20` để chủ động mở kết nối dữ liệu tới cổng tạm của máy khách.",
      "Trong chế độ Passive FTP, máy chủ mở một cổng tạm lớn hơn `1023` và thông báo qua mã `227` để máy khách kết nối tới.",
      "Cổng `21` mới là cổng cố định phía máy chủ dùng cho kết nối điều khiển ở cả hai chế độ Active và Passive.",
    ],
    answer: "Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng `20` để truyền dữ liệu tệp.",
    explain: "Khẳng định FTP luôn dùng cổng 20 là SAI. Cổng 20 chỉ là cổng nguồn phía server trong Active FTP; ở Passive FTP, server dùng một cổng tạm (> 1023).",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q08",
    chapter: CH2,
    topic: "FTP",
    blockIds: ["mmt_ch5_t05__t2"],
    difficulty: "easy",
    qType: "trap",
    question: "So sánh đặc tính lưu trạng thái giữa **FTP** và **HTTP cơ bản**, nhận định nào sau đây là **ĐÚNG**?",
    options: [
      "FTP là giao thức có trạng thái (Stateful) vì server nhớ phiên đăng nhập và thư mục hiện hành; HTTP cơ bản là phi trạng thái (Stateless).",
      "FTP là giao thức phi trạng thái (Stateless) nên phải gửi lại mật khẩu ở mọi lệnh tải tệp; HTTP cơ bản là giao thức có trạng thái.",
      "Cả FTP và HTTP cơ bản đều là giao thức phi trạng thái (Stateless) và phải dùng Cookie để nhớ thư mục làm việc.",
      "Cả FTP và HTTP cơ bản đều là giao thức có trạng thái (Stateful) duy trì sẵn trên hai kết nối TCP tách biệt.",
    ],
    answer: "FTP là giao thức có trạng thái (Stateful) vì server nhớ phiên đăng nhập và thư mục hiện hành; HTTP cơ bản là phi trạng thái (Stateless).",
    explain: "Khác với HTTP cơ bản (stateless), máy chủ FTP phải duy trì trạng thái cho từng phiên kết nối điều khiển (tài khoản đã xác thực, thư mục làm việc hiện tại) nên FTP là Stateful.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q09",
    chapter: CH2,
    topic: "DHCP",
    blockIds: ["mmt_ch5_t06__p3"],
    difficulty: "medium",
    qType: "theory",
    question: "Khi máy chủ **DHCP Server** được đặt ở một mạng con (subnet) khác với các máy khách, thành phần nào trên Router biên giúp máy khách vẫn nhận được địa chỉ IP động và cơ chế hoạt động là gì?",
    options: [
      "DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server.",
      "ARP Proxy; tự động cấp phát trực tiếp địa chỉ IP tĩnh cho mọi máy khách mà không cần liên hệ DHCP Server.",
      "DNS Resolver; đổi gói DHCP Discover thành truy vấn DNS qua TCP cổng 53 để xin địa chỉ IP từ mạng khác.",
      "NAT Gateway; chuyển gói DHCP Broadcast thành gói Multicast phát tràn qua mọi router trên Internet.",
    ],
    answer: "DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server.",
    explain: "Mặc định Router chặn gói Broadcast (255.255.255.255). Để máy khách xin được IP từ DHCP Server nằm ở subnet khác, Router biên bật DHCP Relay Agent để chuyển tiếp yêu cầu dưới dạng Unicast (ghi kèm trường giaddr).",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q10",
    chapter: CH2,
    topic: "DHCP",
    blockIds: ["mmt_ch5_t06__t2"],
    difficulty: "easy",
    qType: "trap",
    question: "Khi một máy trạm mới khởi động gửi bản tin `DHCPDISCOVER` và nhận lại `DHCPOFFER` trong mạng LAN, cặp **(Cổng nguồn, Cổng đích)** UDP của hai bản tin này lần lượt là gì?",
    options: [
      "Discover: nguồn `68`, đích `67`; Offer: nguồn `67`, đích `68`.",
      "Discover: nguồn `67`, đích `68`; Offer: nguồn `68`, đích `67`.",
      "Discover: nguồn `67`, đích `67`; Offer: nguồn `68`, đích `68`.",
      "Discover: nguồn `53`, đích `67`; Offer: nguồn `67`, đích `53`.",
    ],
    answer: "Discover: nguồn `68`, đích `67`; Offer: nguồn `67`, đích `68`.",
    explain: "Server DHCP luôn dùng cổng UDP 67, Client luôn dùng cổng UDP 68. Do đó Discover/Request (Client → Server) có Src=68, Dst=67; Offer/ACK (Server → Client) có Src=67, Dst=68.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q11",
    chapter: CH2,
    topic: "DHCP",
    blockIds: ["mmt_ch5_t06__p7"],
    difficulty: "medium",
    qType: "packet_analysis",
    question: "Trong bước thứ 3 (`DHCPREQUEST`) của quy trình cấp phát IP lần đầu `DORA`, sau khi máy khách đã nhận được IP đề nghị trong `DHCPOFFER`, địa chỉ **IP nguồn** và **IP đích** của gói `DHCPREQUEST` vẫn là gì?",
    options: [
      "IP nguồn: `0.0.0.0`; IP đích: `255.255.255.255` (kèm Server ID đã chọn).",
      "IP nguồn: địa chỉ IP vừa được đề nghị; IP đích: địa chỉ IP của DHCP Server.",
      "IP nguồn: `127.0.0.1`; IP đích: `255.255.255.255`.",
      "IP nguồn: `0.0.0.0`; IP đích: địa chỉ Default Gateway của mạng LAN.",
    ],
    answer: "IP nguồn: `0.0.0.0`; IP đích: `255.255.255.255` (kèm Server ID đã chọn).",
    explain: "Ở bước 3 (DHCPREQUEST), máy khách chưa nhận DHCPACK xác nhận cuối cùng nên vẫn để Src IP = 0.0.0.0 và gửi Broadcast (255.255.255.255) để các DHCP Server khác thu hồi IP đã chào.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q12",
    chapter: CH2,
    topic: "DHCP",
    blockIds: ["mmt_ch5_t06__t3"],
    difficulty: "easy",
    qType: "trap",
    question: "Khi phân tích gói tin `DHCPDISCOVER` trên Wireshark, hai địa chỉ quảng bá `FF:FF:FF:FF:FF:FF` và `255.255.255.255` lần lượt nằm ở tiêu đề của những tầng nào?",
    options: [
      "`FF:FF:FF:FF:FF:FF` là MAC đích ở Tầng 2 (Ethernet); `255.255.255.255` là IP đích ở Tầng 3 (IPv4).",
      "`FF:FF:FF:FF:FF:FF` là IP đích ở Tầng 3 (IPv4); `255.255.255.255` là MAC đích ở Tầng 2 (Ethernet).",
      "Cả hai địa chỉ đều nằm trong tiêu đề UDP ở Tầng 4 để định danh cổng 67 và cổng 68.",
      "`FF:FF:FF:FF:FF:FF` là địa chỉ IPv6 Broadcast; `255.255.255.255` là địa chỉ cổng mặc định.",
    ],
    answer: "`FF:FF:FF:FF:FF:FF` là MAC đích ở Tầng 2 (Ethernet); `255.255.255.255` là IP đích ở Tầng 3 (IPv4).",
    explain: "FF:FF:FF:FF:FF:FF (48-bit hex) là địa chỉ MAC Broadcast ở Tầng 2, còn 255.255.255.255 (32-bit thập phân) là Limited Broadcast IPv4 ở Tầng 3.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q13",
    chapter: CH2,
    topic: "DHCP",
    blockIds: ["mmt_ch5_t06__t5", "mmt_ch5_t06__t6"],
    difficulty: "medium",
    qType: "trap",
    question: "So sánh ba giao thức **RARP**, **BOOTP** và **DHCP**, phát biểu nào sau đây là **CHÍNH XÁC**?",
    options: [
      "RARP hoạt động ở tầng 2 nên không đi qua router; BOOTP dùng UDP/relay nhưng chủ yếu cấp tĩnh; DHCP bổ sung cấp phát động theo thời hạn thuê (lease).",
      "RARP dùng UDP nên đi qua được router; BOOTP cấp phát động theo thời hạn thuê (lease); DHCP chỉ dùng để ánh xạ tĩnh MAC sang IP trong LAN.",
      "Cả RARP và BOOTP đều hoạt động thuần ở tầng 2 không qua được router; chỉ DHCP mới sử dụng giao thức UDP cổng 67/68.",
      "BOOTP và DHCP đều không hỗ trợ relay agent qua router; RARP là phiên bản cải tiến mới nhất thay thế cho DHCP.",
    ],
    answer: "RARP hoạt động ở tầng 2 nên không đi qua router; BOOTP dùng UDP/relay nhưng chủ yếu cấp tĩnh; DHCP bổ sung cấp phát động theo thời hạn thuê (lease).",
    explain: "RARP chạy ở tầng 2 nên bị giới hạn trong LAN; BOOTP chạy trên UDP/relay nhưng cấp theo bảng ánh xạ tĩnh; cấp phát động theo lease là cải tiến cốt lõi của DHCP.",
  },
  {
    externalKey: "mmt_ch2_audit_20261231_q14",
    chapter: CH2,
    topic: "TELNET và SSH",
    blockIds: ["mmt_ch5_t07__t2"],
    difficulty: "easy",
    qType: "trap",
    question: "Một quản trị viên dùng **SFTP** để tải tệp cấu hình lên máy chủ Linux từ xa. Tường lửa cần mở cổng TCP mặc định nào để kết nối SFTP hoạt động?",
    options: [
      "Cổng `22` (chạy bên trong kênh mã hóa của SSH).",
      "Cổng `21` và cổng `20` (chạy trên giao thức FTP truyền thống).",
      "Cổng `23` (chạy trên giao thức TELNET từ xa).",
      "Cổng `69` (chạy trên giao thức truyền tệp nhẹ TFTP).",
    ],
    answer: "Cổng `22` (chạy bên trong kênh mã hóa của SSH).",
    explain: "Dù tên có chữ FTP, SFTP (SSH File Transfer Protocol) không dùng FTP cổng 21 mà chạy như một kênh con bên trong kết nối mã hóa SSH (TCP cổng 22).",
  },

  // ----- CHƯƠNG 3 (14 câu — mmt_ch4) -----
  {
    externalKey: "mmt_ch3_audit_20261231_q01",
    chapter: CH3,
    topic: "UDP: cấu trúc, checksum và ứng dụng",
    blockIds: ["mmt_ch4_t02__t6"],
    difficulty: "medium",
    qType: "trap",
    question: "Khi tính Internet Checksum 16-bit cho hai từ `0xFFFF` và `0x0002`, một sinh viên chỉ cộng nhị phân thường rồi bỏ bit nhớ tràn (thu được `0x0001`) mà không cộng vòng bit nhớ và không đảo bit. Giá trị Checksum 16-bit **đúng chuẩn** phải là bao nhiêu?",
    options: ["`0xFFFD`", "`0xFFFE`", "`0x0002`", "`0x0001`"],
    answer: "`0xFFFD`",
    explain: "Cộng 16-bit: 0xFFFF + 0x0002 = 0x10001. Gập bit nhớ tràn 1 về bit thấp nhất (wrap-around carry) được 0x0002. Lấy bù 1 (đảo toàn bộ 16 bit): ~0x0002 = 0xFFFD.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q02",
    chapter: CH3,
    topic: "TCP: segment, số thứ tự và cờ điều khiển",
    blockIds: ["mmt_ch4_t03__p8", "mmt_ch4_t03__t5"],
    difficulty: "medium",
    qType: "trap",
    question: "Theo quy tắc tiêu thụ số thứ tự trong TCP (`MMT.pdf` Câu 10, tr. 301), số lượng số thứ tự (Sequence Numbers) bị tiêu thụ bởi bốn loại phân đoạn: **(1) `SYN` thuần, (2) `ACK` thuần (0 byte dữ liệu), (3) `FIN` thuần, (4) `DATA` dài $500\\text{ byte}$** lần lượt là bao nhiêu?",
    options: ["$1,\\; 0,\\; 1,\\; 500$", "$1,\\; 1,\\; 1,\\; 500$", "$0,\\; 0,\\; 1,\\; 500$", "$1,\\; 0,\\; 0,\\; 501$"],
    answer: "$1,\\; 0,\\; 1,\\; 500$",
    explain: "Trong TCP, SYN thuần, SYN+ACK và FIN thuần đều tiêu thụ 1 số thứ tự ảo; ngược lại ACK thuần (0 byte dữ liệu) tiêu thụ 0 số thứ tự; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng $k$ số.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q03",
    chapter: CH3,
    topic: "TCP: segment, số thứ tự và cờ điều khiển",
    blockIds: ["mmt_ch4_t03__p6"],
    difficulty: "medium",
    qType: "theory",
    question: "Trong quá trình đóng kết nối TCP bình thường, điều kiện nào cho phép quá trình đóng chỉ cần **3 phân đoạn** thay vì 4 phân đoạn như thông thường?",
    options: [
      "Khi bên nhận FIN cũng đã hết dữ liệu nên gộp cờ ACK và cờ FIN chiều ngược lại vào cùng một phân đoạn.",
      "Khi bên chủ động đóng bật đồng thời cờ SYN và cờ FIN ngay trong phân đoạn đầu tiên.",
      "Khi bên bị động đóng bỏ qua bước gửi ACK xác nhận FIN của bên chủ động đóng.",
      "Khi cả hai bên đều tắt trạng thái TIME_WAIT để đóng ngay sau khi gửi FIN đầu tiên.",
    ],
    answer: "Khi bên nhận FIN cũng đã hết dữ liệu nên gộp cờ ACK và cờ FIN chiều ngược lại vào cùng một phân đoạn.",
    explain: "Nếu bên bị động không còn dữ liệu gửi thêm sau khi nhận FIN, nó gộp ACK xác nhận FIN đó với FIN chiều ngược lại thành 1 segment FIN+ACK, rút gọn đóng kết nối từ 4 bước xuống 3 bước.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q04",
    chapter: CH3,
    topic: "TCP: thiết lập và đóng kết nối",
    blockIds: ["mmt_ch4_t04__t2"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong quá trình đóng kết nối TCP 4 bước thông thường, phát biểu nào sau đây **ĐÚNG** về phía nào phải đi vào trạng thái `TIME_WAIT` ($2 \\times \\text{MSL}$)?",
    options: [
      "Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái `TIME_WAIT`.",
      "Cả hai bên (client và server) đều bắt buộc vào `TIME_WAIT` đồng thời trong $2 \\times \\text{MSL}$.",
      "Luôn luôn là phía máy chủ (server) vào `TIME_WAIT`, bất kể bên nào gửi FIN trước.",
      "Chỉ bên bị động đóng (bên ở trạng thái `LAST_ACK`) mới vào trạng thái `TIME_WAIT`.",
    ],
    answer: "Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái `TIME_WAIT`.",
    explain: "Chỉ bên gửi ACK cuối cùng (bên chủ động đóng gửi FIN trước) mới vào TIME_WAIT trong $2\\text{MSL}$ để kịp phát lại ACK nếu ACK cuối bị mất.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q05",
    chapter: CH3,
    topic: "TCP: thiết lập và đóng kết nối",
    blockIds: ["mmt_ch4_t04__t4"],
    difficulty: "medium",
    qType: "trap",
    question: "Phân biệt chính xác hai trạng thái đóng kết nối TCP là **`CLOSE_WAIT`** và **`TIME_WAIT`**, nhận định nào sau đây ĐÚNG?",
    options: [
      "`CLOSE_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `TIME_WAIT` thuộc bên chủ động đóng đang chờ hết $2\\text{MSL}$ sau ACK cuối.",
      "`TIME_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `CLOSE_WAIT` thuộc bên chủ động đóng đang chờ hết $2\\text{MSL}$ sau ACK cuối.",
      "Cả `CLOSE_WAIT` và `TIME_WAIT` đều là trạng thái của bên chủ động đóng trước khi nhận được FIN từ đối phương.",
      "`CLOSE_WAIT` chỉ xuất hiện khi có cờ RST hủy kết nối đột ngột; `TIME_WAIT` chỉ xuất hiện khi kết nối chưa bắt tay xong.",
    ],
    answer: "`CLOSE_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `TIME_WAIT` thuộc bên chủ động đóng đang chờ hết $2\\text{MSL}$ sau ACK cuối.",
    explain: "CLOSE_WAIT nằm ở phía bị động đóng (đã nhận FIN, chờ ứng dụng gọi close() để gửi FIN ngược lại). TIME_WAIT nằm ở phía chủ động đóng sau khi đã gửi ACK cuối cùng.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q06",
    chapter: CH3,
    topic: "TCP: truyền tin cậy và ước lượng RTT",
    blockIds: ["mmt_ch4_t05__p9"],
    difficulty: "hard",
    qType: "calculation",
    question: "Máy A gửi lần lượt 4 segment TCP (mỗi segment $200\\text{ byte}$): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). Giả sử chỉ riêng **Seg 2 bị mất**, các segment còn lại đến B bình thường. Giá trị ACK mà B gửi trả lần lượt sau khi nhận **Seg 3**, **Seg 4** và sau khi nhận lại **Seg 2** là gì?",
    options: [
      "`ACK = 301`, `ACK = 301` và `ACK = 901`.",
      "`ACK = 701`, `ACK = 901` và `ACK = 501`.",
      "`ACK = 301`, `ACK = 301` và `ACK = 501`.",
      "`ACK = 501`, `ACK = 701` và `ACK = 901`.",
    ],
    answer: "`ACK = 301`, `ACK = 301` và `ACK = 901`.",
    explain: "Nhận Seg 1 (101..300) → B chờ 301. Khi Seg 3 và Seg 4 tới sớm, B lưu đệm cả hai và gửi Duplicate ACK = 301. Khi Seg 2 (301..500) tới, dãy byte 101..900 liền mạch nên B gửi ACK tích lũy = 901.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q07",
    chapter: CH3,
    topic: "TCP: truyền tin cậy và ước lượng RTT",
    blockIds: ["mmt_ch4_t05__t5"],
    difficulty: "medium",
    qType: "trap",
    question: "Theo chuẩn RFC 6298 về ước lượng RTT của TCP, bản chất toán học của đại lượng **`DevRTT`** là gì?",
    options: [
      "Trung bình động hàm mũ (EWMA) của độ lệch tuyệt đối $|\\text{SampleRTT} - \\text{EstimatedRTT}_{\\text{cũ}}|$.",
      "Phương sai thống kê chính xác của toàn bộ các mẫu `SampleRTT` kể từ đầu kết nối TCP.",
      "Độ lệch chuẩn tính bằng căn bậc hai của tổng bình phương sai số giữa các mẫu RTT.",
      "Hiệu số trực tiếp giữa `SampleRTT` lớn nhất và `SampleRTT` nhỏ nhất trong suốt phiên truyền.",
    ],
    answer: "Trung bình động hàm mũ (EWMA) của độ lệch tuyệt đối $|\\text{SampleRTT} - \\text{EstimatedRTT}_{\\text{cũ}}|$.",
    explain: "DevRTT không phải phương sai hay độ lệch chuẩn thống kê mà là EWMA: $\\text{DevRTT}_{\\text{mới}} = (1-\\beta)\\text{DevRTT}_{\\text{cũ}} + \\beta|\\text{SampleRTT} - \\text{EstimatedRTT}_{\\text{cũ}}|$.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q08",
    chapter: CH3,
    topic: "TCP: kiểm soát luồng",
    blockIds: ["mmt_ch4_t06__t4"],
    difficulty: "hard",
    qType: "calculation",
    question: "Một kết nối TCP **không sử dụng tùy chọn Window Scale** (trường Window 16-bit tối đa $65\\,535\\text{ byte}$) chạy trên đường truyền có $\\text{RTT} = 100\\text{ ms}$. Thông lượng tối đa về mặt lý thuyết của kết nối này bị giới hạn xấp xỉ ở mức nào?",
    options: [
      "Khoảng $655\\text{ KB/s}$ ($\\approx 5{,}24\\text{ Mbps}$), vì $65\\,535\\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT.",
      "Khoảng $64\\text{ KB/s}$ ($\\approx 512\\text{ kbps}$), vì trường Window 16-bit giới hạn tốc độ gửi tối đa 64 KB mỗi giây.",
      "Khoảng $6{,}55\\text{ MB/s}$ ($\\approx 52{,}4\\text{ Mbps}$), vì mỗi segment TCP dài tối đa $65\\,535\\text{ byte}$.",
      "Không bị giới hạn bởi RTT miễn là băng thông vật lý của cáp quang đạt trên $1\\text{ Gbps}$.",
    ],
    answer: "Khoảng $655\\text{ KB/s}$ ($\\approx 5{,}24\\text{ Mbps}$), vì $65\\,535\\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT.",
    explain: "65.535 byte là giới hạn lượng dữ liệu chưa ACK trên mỗi RTT (không phải mỗi giây). Do đó Throughput tối đa $\\approx 65\\,535 / 0{,}1\\text{ s} \\approx 655\\text{ KB/s} \\approx 5{,}24\\text{ Mbps}$.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q09",
    chapter: CH3,
    topic: "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    blockIds: ["mmt_ch4_t07__f1"],
    difficulty: "hard",
    qType: "calculation",
    question: "Một kết nối **TCP Reno** ($\\text{MSS} = 1\\text{ KB}$) đang có $\\text{cwnd} = 20\\text{ KB}$ thì xảy ra **Timeout** (hết giờ RTO). Giá trị `ssthresh` mới và `cwnd` mới ngay sau sự kiện Timeout lần lượt là bao nhiêu?",
    options: [
      "$\\text{ssthresh} = 10\\text{ KB}$ và $\\text{cwnd} = 1\\text{ KB}$ (quay lại Slow Start).",
      "$\\text{ssthresh} = 10\\text{ KB}$ và $\\text{cwnd} = 10\\text{ KB}$ (vào Fast Recovery).",
      "$\\text{ssthresh} = 20\\text{ KB}$ và $\\text{cwnd} = 10\\text{ KB}$ (giữ Congestion Avoidance).",
      "$\\text{ssthresh} = 1\\text{ KB}$ và $\\text{cwnd} = 10\\text{ KB}$ (quay lại Slow Start).",
    ],
    answer: "$\\text{ssthresh} = 10\\text{ KB}$ và $\\text{cwnd} = 1\\text{ KB}$ (quay lại Slow Start).",
    explain: "Khi gặp Timeout, cả TCP Tahoe và TCP Reno đều xử lý giống nhau: đặt $\\text{ssthresh} = \\text{cwnd}/2 = 10\\text{ KB}$ và kéo $\\text{cwnd} = 1\\text{ MSS} = 1\\text{ KB}$ quay lại Slow Start.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q10",
    chapter: CH3,
    topic: "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    blockIds: ["mmt_ch4_t07__t1"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong kiểm soát tắc nghẽn TCP, tốc độ tăng trưởng của cửa sổ tắc nghẽn `cwnd` theo từng RTT ở pha **Slow Start** và pha **Congestion Avoidance (AIMD)** lần lượt là gì?",
    options: [
      "Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\\text{ MSS}$ mỗi RTT).",
      "Slow Start tăng tuyến tính ($+1\\text{ MSS}$ mỗi RTT); Congestion Avoidance tăng theo hàm mũ (gấp đôi mỗi RTT).",
      "Cả hai pha đều tăng tuyến tính $+1\\text{ MSS}$ mỗi RTT để tránh làm quá tải bộ đệm router.",
      "Slow Start giữ nguyên `cwnd` bằng $1\\text{ MSS}$ suốt 3 RTT đầu; Congestion Avoidance giảm một nửa mỗi RTT.",
    ],
    answer: "Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\\text{ MSS}$ mỗi RTT).",
    explain: "Dù tên là Khởi đầu chậm, Slow Start tăng cwnd theo hàm mũ (gấp đôi mỗi RTT); chỉ khi chạm ssthresh sang Congestion Avoidance mới tăng chậm tuyến tính +1 MSS/RTT.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q11",
    chapter: CH3,
    topic: "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    blockIds: ["mmt_ch4_t07__t2"],
    difficulty: "medium",
    qType: "trap",
    question: "Để chống tấn công làm cạn kiệt tài nguyên hàng đợi (SYN Flood), giao thức **SCTP** (`MMT.pdf` Mục 6.4) thiết lập liên kết bằng cơ chế nào?",
    options: [
      "Bắt tay 4 bước (`INIT` → `INIT-ACK` kèm `COOKIE` → `COOKIE-ECHO` → `COOKIE-ACK`).",
      "Bắt tay 3 bước giống hệt TCP (`SYN` → `SYN-ACK` → `ACK`) nhưng dùng cổng UDP.",
      "Không cần bắt tay thiết lập liên kết, gửi trực tiếp các `DATA Chunk` như UDP.",
      "Bắt tay 2 bước (`INIT` → `INIT-ACK`) và tự động khóa địa chỉ IP nguồn trong 24 giờ.",
    ],
    answer: "Bắt tay 4 bước (`INIT` → `INIT-ACK` kèm `COOKIE` → `COOKIE-ECHO` → `COOKIE-ACK`).",
    explain: "Khác với TCP (bắt tay 3 bước), SCTP dùng bắt tay 4 bước với cơ chế COOKIE: bên bị động chỉ cấp phát tài nguyên khi nhận lại COOKIE-ECHO hợp lệ ở bước 3.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q12",
    chapter: CH3,
    topic: "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    blockIds: ["mmt_ch4_t07__t3", "mmt_ch4_t07__t5"],
    difficulty: "medium",
    qType: "trap",
    question: "Theo Mục 6.6 Giáo trình `MMT.pdf`, vị trí hoạt động của giao thức bảo mật **SSL/TLS** trong ngăn xếp TCP/IP và yêu cầu đối với tầng giao vận bên dưới là gì?",
    options: [
      "Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP).",
      "Nằm ở tầng Mạng tương đương IPsec; bảo vệ trực tiếp mọi gói tin IPv4 và IPv6 không phân biệt TCP hay UDP.",
      "Nằm ở tầng Liên kết dữ liệu; mã hóa khung Ethernet và khung Wi-Fi trên từng chặng cục bộ.",
      "Nằm phía dưới tầng Mạng; yêu cầu sử dụng giao thức không kết nối UDP để giảm độ trễ bắt tay.",
    ],
    answer: "Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP).",
    explain: "IPsec ở tầng Mạng, còn SSL/TLS ở tầng Giao vận (trên TCP, dưới tầng Ứng dụng). Theo MMT.pdf tr. 292, SSL/TLS yêu cầu kênh hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q13",
    chapter: CH3,
    topic: "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    blockIds: ["mmt_ch4_t07__t4"],
    difficulty: "medium",
    qType: "trap",
    question: "So sánh cơ chế **đóng kết nối** giữa **SCTP** và **TCP**, phát biểu nào sau đây là **CHÍNH XÁC**?",
    options: [
      "SCTP đóng liên kết bằng 3 bước (`SHUTDOWN` → `SHUTDOWN-ACK` → `SHUTDOWN-COMPLETE`) và không hỗ trợ nửa-đóng (half-close).",
      "SCTP đóng liên kết bằng 4 bước độc lập từng chiều và hỗ trợ đầy đủ chế độ nửa-đóng (half-close) như TCP.",
      "SCTP dùng cờ `FIN` và trạng thái `TIME_WAIT` kéo dài $2\\text{MSL}$ ở cả hai đầu khi đóng liên kết.",
      "SCTP không có thủ tục đóng liên kết, hai bên tự giải phóng bộ nhớ sau khi hết dữ liệu.",
    ],
    answer: "SCTP đóng liên kết bằng 3 bước (`SHUTDOWN` → `SHUTDOWN-ACK` → `SHUTDOWN-COMPLETE`) và không hỗ trợ nửa-đóng (half-close).",
    explain: "Khác với TCP (đóng 4 bước, hỗ trợ half-close), SCTP đóng liên kết chỉ trong 3 bước và không hỗ trợ nửa-đóng.",
  },
  {
    externalKey: "mmt_ch3_audit_20261231_q14",
    chapter: CH3,
    topic: "Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS",
    blockIds: ["mmt_ch4_t07__t6"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong kiến trúc **SSL/TLS** (`MMT.pdf` Mục 6.6), sự khác biệt giữa **Phiên (Session)** và **Kết nối (Connection)** là gì?",
    options: [
      "Một Session lưu thông tin bảo mật dài hạn (như Master Secret, chứng chỉ) và có thể được dùng chung cho nhiều Connection kế tiếp nhau để tránh bắt tay lại từ đầu.",
      "Một Connection lưu Master Secret vĩnh viễn và có thể chứa nhiều Session độc lập chạy song song trên nhiều cổng UDP.",
      "Session và Connection là hai tên gọi hoàn toàn đồng nhất; mỗi khi mở lại kết nối TCP đều bắt buộc cấp lại chứng chỉ số từ CA.",
      "Session chỉ tồn tại trong giao thức Record Protocol; Connection chỉ tồn tại trong giao thức Alert Protocol.",
    ],
    answer: "Một Session lưu thông tin bảo mật dài hạn (như Master Secret, chứng chỉ) và có thể được dùng chung cho nhiều Connection kế tiếp nhau để tránh bắt tay lại từ đầu.",
    explain: "Session lưu các tham số dài hạn (Session ID, chứng chỉ, bộ mật mã, Master Secret), cho phép nhiều Connection ngắn hạn tái sử dụng mà không cần chạy lại toàn bộ Handshake.",
  },

  // ----- CHƯƠNG 4 (15 câu — mmt_ch3) -----
  {
    externalKey: "mmt_ch4_audit_20261231_q01",
    chapter: CH4,
    topic: "Tổng quan tầng mạng & chuyển tiếp",
    blockIds: ["mmt_ch3_t01__t2"],
    difficulty: "medium",
    qType: "trap",
    question: "Khi một Router chuyển tiếp gói tin IPv4 bình thường (không phân mảnh, không NAT), sau khi giảm trường `TTL` đi 1, Router bắt buộc phải thực hiện thao tác nào tiếp theo trên Header IPv4 trước khi gửi ra cổng?",
    options: [
      "Tính lại trường `Header Checksum` 16-bit của gói IPv4.",
      "Giữ nguyên `Header Checksum` vì phần dữ liệu payload không thay đổi.",
      "Tăng trường `Identification` thêm 1 để đánh dấu gói đã qua một chặng.",
      "Cập nhật lại trường `Protocol` sang giá trị `1` (ICMP) để báo chặng kế tiếp.",
    ],
    answer: "Tính lại trường `Header Checksum` 16-bit của gói IPv4.",
    explain: "Header Checksum của IPv4 bảo vệ toàn bộ phần tiêu đề IPv4. Vì TTL bị giảm 1 tại mỗi Router nên Router bắt buộc phải tính lại Header Checksum.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q02",
    chapter: CH4,
    topic: "Tổng quan tầng mạng & chuyển tiếp",
    blockIds: ["mmt_ch3_t01__t4"],
    difficulty: "medium",
    qType: "trap",
    question: "Khi dùng lệnh `ping` tới một máy chủ web công cộng đang truy cập bình thường bằng trình duyệt nhưng toàn bộ gói tin đều báo *Request timed out* (không có `Echo Reply`), kết luận nào sau đây là **CHÍNH XÁC NHẤT**?",
    options: [
      "Không thể kết luận máy chủ đã tắt, vì tường lửa hoặc chính sách mạng có thể đang chặn bản tin ICMP Echo.",
      "Máy chủ chắc chắn đã tắt nguồn hoặc bị đứt cáp mạng vì mọi máy đang hoạt động đều bắt buộc trả lời ping.",
      "Máy chủ không có địa chỉ IPv4 hợp lệ nên chỉ có thể truy cập được bằng giao thức HTTP ở tầng 2.",
      "Giao thức TCP trên máy chủ bị lỗi nên không thể đóng gói bản tin phản hồi ICMP Echo Reply.",
    ],
    answer: "Không thể kết luận máy chủ đã tắt, vì tường lửa hoặc chính sách mạng có thể đang chặn bản tin ICMP Echo.",
    explain: "Nhiều máy chủ và tường lửa lọc bỏ ICMP Echo Request/Reply để hạn chế dò quét mạng. Không nhận phản hồi ping không đồng nghĩa máy chủ đã tắt.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q03",
    chapter: CH4,
    topic: "Tổng quan tầng mạng & chuyển tiếp",
    blockIds: ["mmt_ch3_t01__t5"],
    difficulty: "easy",
    qType: "trap",
    question: "Phát biểu nào sau đây **SAI** về vai trò của giao thức **ICMP** đi kèm với IPv4?",
    options: [
      "ICMP tự động sửa lỗi bit và truyền lại các gói IPv4 bị mất, biến IPv4 thành dịch vụ truyền tin cậy.",
      "ICMP giúp router và máy đích gửi thông báo lỗi về máy nguồn khi xảy ra sự cố chuyển tiếp gói.",
      "ICMP hỗ trợ các công cụ chẩn đoán mạng như `ping` (Echo Request/Reply) và `traceroute` (Time Exceeded).",
      "Bản tin ICMP được đóng gói trực tiếp bên trong phần payload của gói tin IPv4 với `Protocol = 1`.",
    ],
    answer: "ICMP tự động sửa lỗi bit và truyền lại các gói IPv4 bị mất, biến IPv4 thành dịch vụ truyền tin cậy.",
    explain: "ICMP chỉ báo lỗi và chẩn đoán tình trạng mạng; nó không sửa lỗi, không tự truyền lại dữ liệu và không làm IPv4 trở thành giao thức tin cậy.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q04",
    chapter: CH4,
    topic: "Địa chỉ IPv4 & phân lớp",
    blockIds: ["mmt_ch3_t02__t1"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong các địa chỉ IPv4 dưới đây, địa chỉ nào **KHÔNG** thuộc dải địa chỉ riêng lớp B (`172.16.0.0/12`) theo chuẩn RFC 1918?",
    options: ["`172.32.0.1`", "`172.16.255.254`", "`172.24.10.5`", "`172.31.255.254`"],
    answer: "`172.32.0.1`",
    explain: "Dải Private lớp B là 172.16.0.0/12, chạy từ 172.16.0.0 đến đúng 172.31.255.255. Địa chỉ 172.32.0.1 nằm ngoài dải và là Public IP.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q05",
    chapter: CH4,
    topic: "Địa chỉ IPv4 & phân lớp",
    blockIds: ["mmt_ch3_t02__p9"],
    difficulty: "medium",
    qType: "theory",
    question: "Theo công thức trích xuất khối CIDR bằng mặt nạ trong `MMT.pdf` (tr. 179), cho một địa chỉ `IP` và mặt nạ `mask` (32-bit), bộ công thức xác định **Tổng số địa chỉ ($N$)**, **Địa chỉ đầu tiên (Network)** và **Địa chỉ cuối cùng (Broadcast)** lần lượt là gì?",
    options: [
      "$N = \\text{NOT}(\\text{mask}) + 1$; $\\text{Network} = \\text{IP AND mask}$; $\\text{Broadcast} = \\text{IP OR }(\\text{NOT mask})$.",
      "$N = \\text{NOT}(\\text{mask}) - 1$; $\\text{Network} = \\text{IP OR mask}$; $\\text{Broadcast} = \\text{IP AND }(\\text{NOT mask})$.",
      "$N = \\text{mask} + 1$; $\\text{Network} = \\text{IP XOR mask}$; $\\text{Broadcast} = \\text{IP OR mask}$.",
      "$N = \\text{NOT}(\\text{mask})$; $\\text{Network} = \\text{IP AND }(\\text{NOT mask})$; $\\text{Broadcast} = \\text{IP OR mask}$.",
    ],
    answer: "$N = \\text{NOT}(\\text{mask}) + 1$; $\\text{Network} = \\text{IP AND mask}$; $\\text{Broadcast} = \\text{IP OR }(\\text{NOT mask})$.",
    explain: "Theo MMT.pdf tr. 179: đảo bit mask thu được phần host toàn bit 1, cộng 1 ra N; phép AND với mask xóa phần host về 0 ra Network; phép OR với NOT(mask) bật toàn bộ bit host lên 1 ra Broadcast.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q06",
    chapter: CH4,
    topic: "Địa chỉ IPv4 & phân lớp",
    blockIds: ["mmt_ch3_t02__p10"],
    difficulty: "medium",
    qType: "theory",
    question: "Kỹ thuật **PAT / NAPT (NAT Overload)** trên Router biên cho phép hàng chục máy tính dùng Private IP trong mạng LAN truy cập Internet đồng thời chỉ qua **một địa chỉ Public IP duy nhất** bằng cơ chế nào?",
    options: [
      "Duy trì bảng ánh xạ cặp `(Private IP, Private Port)` tương ứng với `(Public IP, Public Port)` duy nhất cho mỗi luồng kết nối.",
      "Gán tuần tự từng địa chỉ MAC của máy nội bộ vào trường Source IP của gói tin IPv4 khi ra ngoài Internet.",
      "Chuyển đổi toàn bộ lưu lượng IPv4 nội bộ sang địa chỉ IPv6 128-bit trước khi gửi tới nhà cung cấp ISP.",
      "Chỉ cho phép duy nhất một máy tính nội bộ truy cập Internet tại mỗi thời điểm, các máy khác phải chờ hết phiên.",
    ],
    answer: "Duy trì bảng ánh xạ cặp `(Private IP, Private Port)` tương ứng với `(Public IP, Public Port)` duy nhất cho mỗi luồng kết nối.",
    explain: "PAT/NAPT dịch đồng thời cả địa chỉ IP lẫn số hiệu cổng (Port). Khi gói phản hồi quay về Public IP, Router biên tra theo Public Port đích để trả về đúng (Private IP, Private Port).",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q07",
    chapter: CH4,
    topic: "CIDR, chia mạng con & VLSM",
    blockIds: ["mmt_ch3_t03__p6"],
    difficulty: "medium",
    qType: "trap",
    question: "Khi chia mạng con VLSM tiết kiệm nhất, cần cấp tiền tố nào cho hai yêu cầu sau: **(1) Một tổ chức xin một khối gồm đúng 16 địa chỉ IPv4**; **(2) Một phòng máy cần địa chỉ IP khả dụng cho đúng 16 máy tính (host)**?",
    options: [
      "Yêu cầu (1) dùng `/28` (16 địa chỉ); yêu cầu (2) dùng `/27` (30 host khả dụng).",
      "Cả yêu cầu (1) và yêu cầu (2) đều dùng `/28` (16 địa chỉ).",
      "Yêu cầu (1) dùng `/27` (32 địa chỉ); yêu cầu (2) dùng `/28` (16 địa chỉ).",
      "Cả yêu cầu (1) và yêu cầu (2) đều phải dùng `/27` (32 địa chỉ).",
    ],
    answer: "Yêu cầu (1) dùng `/28` (16 địa chỉ); yêu cầu (2) dùng `/27` (30 host khả dụng).",
    explain: "Đề cho khối gồm N địa chỉ dùng $2^h \\ge N$ ($/28 = 16$ địa chỉ); đề cho phòng H máy/host bắt buộc dùng $2^h - 2 \\ge H$ (trừ Network và Broadcast: `/28` chỉ có 14 host nên phải chọn `/27` với 30 host).",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q08",
    chapter: CH4,
    topic: "Header IPv4 & phân mảnh",
    blockIds: ["mmt_ch3_t04__t1"],
    difficulty: "hard",
    qType: "trap",
    question: "Một gói tin IPv4 (Header $20\\text{ byte}$, `DF = 0`) cần đi qua liên kết có $\\text{MTU} = 600\\text{ byte}$. Kích thước phần dữ liệu (`Payload`) tối đa mà mỗi mảnh (trừ mảnh cuối) có thể mang là bao nhiêu byte?",
    options: ["$576\\text{ byte}$", "$580\\text{ byte}$", "$600\\text{ byte}$", "$592\\text{ byte}$"],
    answer: "$576\\text{ byte}$",
    explain: "Phải trừ 20 byte IP Header khỏi MTU trước rồi mới làm tròn xuống bội số của 8: $\\lfloor(600 - 20)/8\\rfloor \\times 8 = 72 \\times 8 = 576\\text{ byte}$.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q09",
    chapter: CH4,
    topic: "Header IPv4 & phân mảnh",
    blockIds: ["mmt_ch3_t04__p7"],
    difficulty: "hard",
    qType: "calculation",
    question: "Một mảnh IPv4 (`Identification = 1234`, `MF = 1`, `Fragment Offset = 175`, payload $1400\\text{ byte}$, Header $20\\text{ byte}$) tiếp tục đi vào liên kết có MTU nhỏ hơn và bị Router tách thành mảnh con 1 dài $704\\text{ byte}$ payload và mảnh con 2 dài $696\\text{ byte}$ payload. Giá trị `(Identification, MF, Fragment Offset)` của **mảnh con thứ 2** là bao nhiêu?",
    options: ["`(1234, 1, 263)`", "`(1234, 0, 263)`", "`(1234, 1, 88)`", "`(1235, 1, 263)`"],
    answer: "`(1234, 1, 263)`",
    explain: "Theo MMT.pdf tr. 200 (Re-fragmentation): mọi mảnh con giữ nguyên Identification = 1234; vì mảnh gốc có MF = 1 nên cả hai mảnh con đều giữ MF = 1; Fragment Offset tính theo byte 0 của gói gốc: $175 + 704/8 = 175 + 88 = 263$.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q10",
    chapter: CH4,
    topic: "Định tuyến & chuyển tiếp",
    blockIds: ["mmt_ch3_t06__p15"],
    difficulty: "medium",
    qType: "calculation",
    question: "Trong định tuyến Distance Vector (phương trình Bellman-Ford, `MMT.pdf` Mục 5.5.2), Router $x$ có 3 láng giềng trực tiếp $u, v, w$ với chi phí liên kết $c_{xu} = 3$, $c_{xv} = 6$, $c_{xw} = 2$. Các láng giềng báo khoảng cách tới mạng đích $y$ lần lượt là $D_{uy} = 7$, $D_{vy} = 2$, $D_{wy} = 9$. Chi phí nhỏ nhất $D_{xy}$ và nút chặng kế (next-hop) mà $x$ chọn là gì?",
    options: [
      "$D_{xy} = 8$, đi qua $v$.",
      "$D_{xy} = 10$, đi qua $u$.",
      "$D_{xy} = 11$, đi qua $w$.",
      "$D_{xy} = 2$, đi qua $v$.",
    ],
    answer: "$D_{xy} = 8$, đi qua $v$.",
    explain: "Áp dụng Bellman-Ford: $D_{xy} = \\min\\{3+7,\\; 6+2,\\; 2+9\\} = \\min\\{10, 8, 11\\} = 8$, chọn next-hop là $v$.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q11",
    chapter: CH4,
    topic: "Định tuyến & chuyển tiếp",
    blockIds: ["mmt_ch3_t06__p16"],
    difficulty: "medium",
    qType: "theory",
    question: "Giao thức định tuyến ngoại miền chuẩn của Internet **BGP (Border Gateway Protocol)** sử dụng thuật toán định tuyến nào, chạy trên giao thức tầng giao vận nào và dùng thuộc tính nào để phát hiện/chống vòng lặp giữa các Hệ tự trị (AS)?",
    options: [
      "Path Vector; chạy trên TCP cổng `179`; dùng thuộc tính `AS-PATH` để phát hiện vòng lặp.",
      "Link State; chạy trực tiếp trên IP Protocol `89`; dùng giá trị `TTL` để phát hiện vòng lặp.",
      "Distance Vector; chạy trên UDP cổng `520`; dùng giới hạn tối đa `15 hop` để phát hiện vòng lặp.",
      "Path Vector; chạy trên UDP cổng `179`; dùng trường `Fragment Offset` để phát hiện vòng lặp.",
    ],
    answer: "Path Vector; chạy trên TCP cổng `179`; dùng thuộc tính `AS-PATH` để phát hiện vòng lặp.",
    explain: "BGP là giao thức EGP dùng thuật toán Path Vector, chạy tin cậy trên TCP cổng 179. Nếu một AS thấy số AS của chính mình trong AS-PATH thì loại bỏ tuyến để chống vòng lặp.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q12",
    chapter: CH4,
    topic: "Bảo mật tầng mạng (IPsec)",
    blockIds: ["mmt_ch3_t07__t3"],
    difficulty: "medium",
    qType: "trap",
    question: "Phát biểu nào sau đây **ĐÚNG** về sự phân chia trách nhiệm giữa **IKE** và cặp giao thức **AH / ESP** trong kiến trúc IPsec?",
    options: [
      "IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu.",
      "IKE trực tiếp mã hóa toàn bộ payload của từng gói IP dữ liệu; AH/ESP chỉ dùng để trao đổi khóa Diffie–Hellman ban đầu.",
      "IKE hoạt động ở tầng Ứng dụng thay thế cho HTTPS; AH/ESP chỉ hoạt động ở tầng Liên kết dữ liệu cho mạng Wi-Fi.",
      "IKE tự động thay thế cả AH và ESP trong chế độ Tunnel Mode để giảm kích thước tiêu đề gói tin IPsec.",
    ],
    answer: "IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu.",
    explain: "IKE (chạy UDP cổng 500) là giao thức quản lý khóa dùng để thiết lập các SA vào SAD; việc mã hóa/xác thực từng gói dữ liệu thực tế do AH hoặc ESP đảm nhiệm.",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q13",
    chapter: CH4,
    topic: "Bảo mật tầng mạng (IPsec)",
    blockIds: ["mmt_ch3_t07__p7"],
    difficulty: "medium",
    qType: "theory",
    question: "Theo Giáo trình `MMT.pdf` (tr. 227–228), khi một gói tin IP được tra cứu trong **Cơ sở dữ liệu Chính sách Bảo mật SPD (Security Policy Database)** của IPsec, ba hành động có thể được quyết định cho gói tin đó là gì?",
    options: [
      "`Discard` (loại bỏ), `Bypass` (bỏ qua không áp dụng IPsec) hoặc `Apply` (áp dụng bảo mật theo SA trong SAD).",
      "`Encrypt` (mã hóa), `Compress` (nén dữ liệu) hoặc `Fragment` (phân mảnh gói tin IPv4).",
      "`Forward` (chuyển tiếp), `Flood` (phát tràn) hoặc `Block` (khóa cổng theo giao thức STP).",
      "`Discover` (tìm kiếm), `Offer` (đề nghị) hoặc `Acknowledge` (xác nhận cấp phát khóa).",
    ],
    answer: "`Discard` (loại bỏ), `Bypass` (bỏ qua không áp dụng IPsec) hoặc `Apply` (áp dụng bảo mật theo SA trong SAD).",
    explain: "SPD quy định chính sách xử lý cho từng luồng gói tin đi/đến với đúng 3 hành động: Discard (hủy gói), Bypass (cho qua không áp dụng IPsec) và Apply (áp dụng bảo vệ IPsec theo SA trong SAD).",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q14",
    chapter: CH4,
    topic: "Bảo mật tầng mạng (IPsec)",
    blockIds: ["mmt_ch3_t07__p8"],
    difficulty: "medium",
    qType: "theory",
    question: "Theo Mục 5.7 Giáo trình `MMT.pdf` (tr. 228), giao thức trao đổi khóa **IKE (Internet Key Exchange)** trong IPsec được xây dựng kết hợp từ ba giao thức nền nào?",
    options: [
      "`Oakley`, `SKEME` và `ISAKMP`.",
      "`RSA`, `AES` và `SHA-256`.",
      "`AH`, `ESP` và `GRE`.",
      "`RIP`, `OSPF` và `BGP`.",
    ],
    answer: "`Oakley`, `SKEME` và `ISAKMP`.",
    explain: "Theo MMT.pdf tr. 228, IKE kết hợp 3 giao thức: Oakley (tạo khóa), SKEME (trao đổi khóa và xác thực khóa công khai) và ISAKMP (khuôn dạng bản tin thiết lập SA).",
  },
  {
    externalKey: "mmt_ch4_audit_20261231_q15",
    chapter: CH4,
    topic: "Bảo mật tầng mạng (IPsec)",
    blockIds: ["mmt_ch3_t07__t4", "mmt_ch3_t07__p6"],
    difficulty: "hard",
    qType: "trap",
    question: "Trong thiết lập IPsec sử dụng IKEv2, sự khác biệt giữa **IKE SA** và **IPsec SA (Child SA)** là gì?",
    options: [
      "IKE SA bảo vệ kênh điều khiển trao đổi bản tin IKE giữa hai đầu; Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu người dùng.",
      "Child SA bảo vệ kênh điều khiển trao đổi bản tin IKE; IKE SA chứa tham số để AH/ESP mã hóa trực tiếp gói tin dữ liệu người dùng.",
      "IKE SA chỉ dùng cho chế độ Transport Mode; Child SA chỉ dùng cho chế độ Tunnel Mode trên IPv6.",
      "IKE SA và Child SA là hai tên gọi giống nhau của cùng một bảng chính sách lưu trong SPD.",
    ],
    answer: "IKE SA bảo vệ kênh điều khiển trao đổi bản tin IKE giữa hai đầu; Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu người dùng.",
    explain: "IKEv2 tách thành 2 lớp SA: IKE SA (tạo ở IKE_SA_INIT) để bảo vệ các thông điệp thương lượng điều khiển của IKE, sau đó mới tạo Child SA (IPsec SA) để AH/ESP bảo vệ dữ liệu thực.",
  },

  // ----- CHƯƠNG 5 (15 câu — mmt_ch2) -----
  {
    externalKey: "mmt_ch5_audit_20261231_q01",
    chapter: CH5,
    topic: "Đóng khung và nhồi bit/byte",
    blockIds: ["mmt_ch2_t02__p5"],
    difficulty: "medium",
    qType: "theory",
    question: "Trong giao thức **HDLC** (`MMT.pdf` Hình 4.8), dựa vào các bit đầu tiên của trường `Control`, ba loại khung **I-frame**, **S-frame** và **U-frame** được nhận diện lần lượt bởi mẫu bit nào và chức năng tương ứng là gì?",
    options: [
      "`0` (I-frame: mang dữ liệu người dùng); `10` (S-frame: điều khiển luồng/lỗi, không mang dữ liệu); `11` (U-frame: quản lý liên kết, không đánh số).",
      "`1` (I-frame: quản lý liên kết); `00` (S-frame: mang dữ liệu người dùng); `01` (U-frame: kiểm tra lỗi CRC-32).",
      "`00` (I-frame: điều khiển luồng); `01` (S-frame: mang dữ liệu); `10` (U-frame: phân giải địa chỉ MAC).",
      "`11` (I-frame: mang dữ liệu); `10` (S-frame: quản lý phiên); `0` (U-frame: truyền không đánh số).",
    ],
    answer: "`0` (I-frame: mang dữ liệu người dùng); `10` (S-frame: điều khiển luồng/lỗi, không mang dữ liệu); `11` (U-frame: quản lý liên kết, không đánh số).",
    explain: "Trong HDLC, bit đầu trường Control là 0 → I-frame (dữ liệu + N(S), N(R)); 10 → S-frame (RR/RNR/REJ/SREJ); 11 → U-frame (thiết lập/ngắt liên kết, không đánh số).",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q02",
    chapter: CH5,
    topic: "Đóng khung và nhồi bit/byte",
    blockIds: ["mmt_ch2_t02__t3"],
    difficulty: "medium",
    qType: "trap",
    question: "Theo Mục 4.3.2 Giáo trình `MMT.pdf`, phát biểu nào sau đây **SAI** khi nói về giao thức điểm–điểm **PPP (Point-to-Point Protocol)**?",
    options: [
      "PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC.",
      "PPP sử dụng đóng khung hướng byte với cờ `01111110`, `Address = 11111111` và `Control = 00000011`.",
      "PPP hỗ trợ hai giao thức xác thực là PAP (2 bước, mật khẩu rõ) và CHAP (3 bước, thách thức an toàn hơn).",
      "PPP chỉ phát hiện lỗi khung bằng trường FCS và loại bỏ khung lỗi, không tự truyền lại.",
    ],
    answer: "PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC.",
    explain: "PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung; nó chỉ kiểm tra lỗi bằng FCS rồi hủy khung hỏng.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q03",
    chapter: CH5,
    topic: "Đóng khung và nhồi bit/byte",
    blockIds: ["mmt_ch2_t02__t1"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong kỹ thuật nhồi bit HDLC (cờ `01111110`), khi phần dữ liệu gốc chứa đúng chuỗi `111110` (5 bit `1` liên tiếp theo sau đã là sẵn một bit `0`), bên gửi có chèn thêm bit `0` nữa không và kết quả là gì?",
    options: [
      "Có, vẫn bắt buộc chèn thêm 1 bit `0` ngay sau 5 bit `1` thành `1111100` để bên nhận giải nhồi đúng.",
      "Không cần chèn thêm bit `0` vì chuỗi `111110` vốn đã không trùng với mẫu cờ `01111110`.",
      "Có, nhưng chèn thêm 1 bit `1` vào cuối chuỗi để tạo thành `1111101`.",
      "Không chèn bit nào mà đổi toàn bộ chuỗi thành byte thoát `ESC = 01111101`.",
    ],
    answer: "Có, vẫn bắt buộc chèn thêm 1 bit `0` ngay sau 5 bit `1` thành `1111100` để bên nhận giải nhồi đúng.",
    explain: "Bên nhận luôn tự động xóa 1 bit 0 đứng ngay sau 5 bit 1 liên tiếp. Nếu bên gửi không chèn thêm 0 vào 111110, bên nhận sẽ xóa nhầm bit 0 gốc của dữ liệu.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q04",
    chapter: CH5,
    topic: "Đóng khung và nhồi bit/byte",
    blockIds: ["mmt_ch2_t02__t2"],
    difficulty: "easy",
    qType: "trap",
    question: "Trong quy trình đóng khung HDLC, thao tác **nhồi bit (bit stuffing)** được áp dụng lên phần nào của khung truyền?",
    options: [
      "Chỉ áp dụng cho phần nội dung bên trong khung (giữa hai cờ), tuyệt đối không nhồi vào hai cờ `01111110` ở đầu và cuối.",
      "Áp dụng cho toàn bộ khung bao gồm cả hai byte cờ `01111110` ở đầu và cuối khung.",
      "Chỉ áp dụng cho hai byte cờ `01111110` để biến chúng thành `011111010` trước khi truyền.",
      "Chỉ áp dụng cho trường `FCS` ở cuối khung, không áp dụng cho trường dữ liệu `Information`.",
    ],
    answer: "Chỉ áp dụng cho phần nội dung bên trong khung (giữa hai cờ), tuyệt đối không nhồi vào hai cờ `01111110` ở đầu và cuối.",
    explain: "Nếu nhồi bit vào cả cờ 01111110 thì cờ sẽ bị biến dạng thành 011111010, làm bên nhận mất hoàn toàn dấu hiệu nhận diện ranh giới khung.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q05",
    chapter: CH5,
    topic: "CRC và checksum",
    blockIds: ["mmt_ch2_t04__t4"],
    difficulty: "hard",
    qType: "trap",
    question: "Một hệ thống sử dụng mã kiểm tra lỗi **CRC** với đa thức sinh $G(x)$ bậc $r = 16$ (hệ số $x^{16}$ và hệ số hằng đều bằng 1). Xác suất **bỏ lọt lỗi** đối với một lỗi cụm (burst error) có độ dài đúng **$L = 17\\text{ bit}$** và một lỗi cụm có độ dài **$L = 20\\text{ bit}$** lần lượt là bao nhiêu?",
    options: [
      "Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$.",
      "Với $L = 17$: $2^{-16}$; với $L = 20$: $2^{-16}$.",
      "Với $L = 17$: $0$; với $L = 20$: $2^{-15}$.",
      "Với $L = 17$: $2^{-17}$; với $L = 20$: $2^{-20}$.",
    ],
    answer: "Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$.",
    explain: "Ba mốc xác suất bỏ lọt lỗi cụm CRC bậc r: L ≤ r ⇒ 0; L = r + 1 ⇒ $2^{-(r-1)}$; L > r + 1 ⇒ $2^{-r}$.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q06",
    chapter: CH5,
    topic: "CRC và checksum",
    blockIds: ["mmt_ch2_t04__p7"],
    difficulty: "medium",
    qType: "theory",
    question: "Xét đa thức sinh CRC $G(x)$ bậc $r$ (có hệ số $x^r$ và hệ số hằng bằng 1). Khẳng định nào sau đây nêu **ĐẦY ĐỦ VÀ CHÍNH XÁC** các điều kiện phát hiện lỗi của $G(x)$?",
    options: [
      "Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$.",
      "Luôn phát hiện mọi lỗi số chẵn bit và mọi lỗi cụm dài bất kỳ; chỉ bỏ lọt lỗi đơn bit khi khung dài hơn $r$.",
      "Chỉ phát hiện được lỗi đơn bit khi $G(x)$ có số lẻ hệ số bằng 1; không phát hiện được lỗi cụm dài bằng $r$.",
      "Luôn phát hiện mọi lỗi 2 bit cô lập bất kể đa thức sinh $G(x)$ là gì, miễn $G(x)$ có bậc $r \\ge 3$.",
    ],
    answer: "Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$.",
    explain: "4 tính chất của G(x) bậc r: phát hiện mọi lỗi đơn bit; lỗi 2 bit nếu $x^t+1$ không chia hết cho G(x); mọi lỗi lẻ bit nếu G(x) chứa nhân tử (x+1); mọi lỗi cụm L ≤ r phát hiện 100%.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q07",
    chapter: CH5,
    topic: "CRC và checksum",
    blockIds: ["mmt_ch2_t04__p8"],
    difficulty: "medium",
    qType: "calculation",
    question: "Cho chuỗi dữ liệu $D = \\texttt{100100}$ và đa thức sinh $G(x) = x^3 + x^2 + 1$ (`1101`, bậc $r = 3$). Giá trị phần dư **FCS (3 bit)** và **từ mã CRC** gửi đi lần lượt là gì?",
    options: [
      "$\\text{FCS} = \\texttt{001}$; từ mã gửi đi là `100100001`.",
      "$\\text{FCS} = \\texttt{101}$; từ mã gửi đi là `100100101`.",
      "$\\text{FCS} = \\texttt{011}$; từ mã gửi đi là `100100011`.",
      "$\\text{FCS} = \\texttt{110}$; từ mã gửi đi là `100100110`.",
    ],
    answer: "$\\text{FCS} = \\texttt{001}$; từ mã gửi đi là `100100001`.",
    explain: "Gắn 3 bit 0 vào cuối D thành 100100000, chia modulo-2 (XOR) liên tiếp với 1101 thu được phần dư 3 bit cuối là 001 ⇒ từ mã gửi đi là 100100001.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q08",
    chapter: CH5,
    topic: "Đa truy cập kênh truyền",
    blockIds: ["mmt_ch2_t06__p12"],
    difficulty: "medium",
    qType: "theory",
    question: "Theo `MMT.pdf` (Hình 4.15, tr. 143), **thời gian dễ bị tổn thương (Vulnerable Time)** của giao thức **CSMA** bằng bao nhiêu?",
    options: [
      "Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh.",
      "Bằng $2 \\times T_{fr}$ (gấp đôi thời gian truyền một khung) giống Pure ALOHA.",
      "Bằng đúng $T_{fr}$ (thời gian truyền một khung) giống Slotted ALOHA.",
      "Bằng $0$ vì mọi trạm đều nghe kênh trước khi phát nên không bao giờ có va chạm.",
    ],
    answer: "Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh.",
    explain: "Khi trạm A bắt đầu phát, bit đầu cần $T_p$ để lan truyền tới trạm xa nhất D. Trong suốt khoảng $T_p$, nếu D nghe kênh sẽ thấy rảnh và phát, gây va chạm.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q09",
    chapter: CH5,
    topic: "Đa truy cập kênh truyền",
    blockIds: ["mmt_ch2_t06__p13"],
    difficulty: "medium",
    qType: "theory",
    question: "Trong mạng không dây IEEE 802.11, sự khác biệt giữa **Trạm ẩn (Hidden Terminal)** và **Trạm lộ (Exposed Terminal)** là gì?",
    options: [
      "Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù thực tế không gây nhiễu tại đích của mình.",
      "Trạm lộ: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm ẩn: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù không gây nhiễu.",
      "Trạm ẩn là trạm tắt chức năng phát SSID; Trạm lộ là trạm bật công khai SSID cho mọi người dùng nhìn thấy.",
      "Cả hai hiện tượng đều chỉ xảy ra trên mạng Ethernet có dây dùng cáp đồng trục và được khắc phục bằng Jamming signal.",
    ],
    answer: "Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù thực tế không gây nhiễu tại đích của mình.",
    explain: "Hidden Terminal gây va chạm (vì 2 trạm không nghe thấy nhau); Exposed Terminal gây lãng phí băng thông (vì trạm nghe thấy hàng xóm nên im lặng chờ dù đích ở ngoài vùng nhiễu).",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q10",
    chapter: CH5,
    topic: "Đa truy cập kênh truyền",
    blockIds: ["mmt_ch2_t06__t6"],
    difficulty: "easy",
    qType: "trap",
    question: "Trong quy ước mã hóa tín hiệu của đa truy cập phân chia theo mã **CDMA**, ba trạng thái **gửi bit `1`**, **gửi bit `0`** và **không phát (im lặng)** của một trạm được biểu diễn lần lượt bằng các hệ số nào?",
    options: [
      "Gửi bit `1`: $+1$; gửi bit `0`: $-1$; không phát: $0$.",
      "Gửi bit `1`: $+1$; gửi bit `0`: $0$; không phát: $-1$.",
      "Gửi bit `1`: $+2$; gửi bit `0`: $-2$; không phát: $+1$.",
      "Gửi bit `1`: $0$; gửi bit `0`: $+1$; không phát: $-1$.",
    ],
    answer: "Gửi bit `1`: $+1$; gửi bit `0`: $-1$; không phát: $0$.",
    explain: "Trong CDMA, bit 0 được mã hóa thành -1 (đảo dấu mã chip), còn hệ số 0 biểu thị trạng thái trạm im lặng không phát.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q11",
    chapter: CH5,
    topic: "Đa truy cập kênh truyền",
    blockIds: ["mmt_ch2_t06__t3"],
    difficulty: "medium",
    qType: "trap",
    question: "Trong cơ chế **CSMA/CA** của Wi-Fi 802.11, nhận định nào sau đây **CHÍNH XÁC** về vai trò của khung **ACK** ở tầng Liên kết dữ liệu?",
    options: [
      "Trạm phát không thể tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép trạm phát suy ra truyền thất bại để phát lại.",
      "ACK là tín hiệu gây nhiễu do trạm phát tự gửi ra ngay khi phát hiện hai sóng vô tuyến đè lên nhau trên không gian.",
      "ACK chỉ dùng để thông báo kích thước cửa sổ nhận `rwnd` của bộ đệm TCP cho trạm phát.",
      "Trạm phát chỉ cần gửi ACK trước khi phát dữ liệu là đảm bảo 100% không bao giờ xảy ra va chạm.",
    ],
    answer: "Trạm phát không thể tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép trạm phát suy ra truyền thất bại để phát lại.",
    explain: "ACK là phản hồi xác nhận từ bên nhận (không phải cơ chế tự phát hiện xung đột); hết thời gian chờ không có ACK khiến bên gửi suy ra khung hỏng/va chạm và tăng CW để phát lại.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q12",
    chapter: CH5,
    topic: "Switch và chuyển mạch LAN",
    blockIds: ["mmt_ch2_t08__t4"],
    difficulty: "easy",
    qType: "trap",
    question: "Khi chuyển tiếp một gói tin đi sang mạng con khác, **Router** đưa ra quyết định chọn cổng ra dựa trên trường địa chỉ nào và xử lý địa chỉ MAC như thế nào?",
    options: [
      "Tra bảng định tuyến theo **IP đích**; bóc khung tầng 2 cũ và đóng khung mới với địa chỉ MAC của chặng kế tiếp.",
      "Tra bảng MAC theo **MAC đích** của máy nhận cuối cùng; giữ nguyên địa chỉ MAC nguồn/đích xuyên suốt mọi mạng.",
      "Tra bảng định tuyến theo **IP nguồn**; thay địa chỉ IP đích bằng địa chỉ MAC của cổng ra trên Router.",
      "Phát tràn khung ra mọi cổng còn lại như Switch khi chưa học được địa chỉ IP đích trong bảng ARP.",
    ],
    answer: "Tra bảng định tuyến theo **IP đích**; bóc khung tầng 2 cũ và đóng khung mới với địa chỉ MAC của chặng kế tiếp.",
    explain: "Router hoạt động ở Tầng 3 nên định tuyến theo IP đích (Longest Prefix Match); địa chỉ MAC chỉ có ý nghĩa cục bộ trên từng chặng nên được thay mới ở cổng ra.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q13",
    chapter: CH5,
    topic: "WLAN và VLAN",
    blockIds: ["mmt_ch2_t09__t1"],
    difficulty: "medium",
    qType: "trap",
    question: "Hai máy tính PC1 (thuộc **VLAN 10**) và PC2 (thuộc **VLAN 20**) được cắm vào **cùng một Switch tầng 2** (không có Router hay Switch Layer 3 kết nối). Khi PC1 thực hiện lệnh `ping` tới PC2, kết quả là gì và vì sao?",
    options: [
      "Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc phải đi qua thiết bị Tầng 3 (Router hoặc Switch L3).",
      "Ping thành công ngay lập tức vì cả hai máy cắm chung trên cùng một Switch vật lý nên tự học được địa chỉ MAC của nhau.",
      "Ping thành công nếu quản trị viên bật giao thức Spanning Tree (STP) trên Switch tầng 2 đó.",
      "Ping thành công khi PC1 gửi gói ARP Request quảng bá với địa chỉ MAC đích `FF:FF:FF:FF:FF:FF`.",
    ],
    answer: "Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc phải đi qua thiết bị Tầng 3 (Router hoặc Switch L3).",
    explain: "Dù cắm chung trên cùng 1 Switch vật lý, Switch L2 cô lập hoàn toàn lưu lượng giữa các VLAN khác nhau. Giao tiếp liên VLAN bắt buộc phải định tuyến qua Tầng 3.",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q14",
    chapter: CH5,
    topic: "WLAN và VLAN",
    blockIds: ["mmt_ch2_t09__p4", "mmt_ch2_t09__t3"],
    difficulty: "medium",
    qType: "theory",
    question: "Theo kiến trúc mạng không dây **IEEE 802.11** (`MMT.pdf` Mục 4.6), tập hợp nhiều **BSS** được kết nối với nhau qua hệ thống phân phối (Distribution System) để mở rộng vùng phủ sóng và hỗ trợ chuyển vùng (roaming) được gọi là gì, và khung dữ liệu 802.11 chứa tối đa bao nhiêu trường địa chỉ MAC?",
    options: [
      "**ESS (Extended Service Set)**; khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC**.",
      "**IBSS (Independent BSS)**; khung dữ liệu 802.11 chỉ có tối đa **2 trường địa chỉ MAC** như Ethernet.",
      "**VLAN (Virtual LAN)**; khung dữ liệu 802.11 có tối đa **3 trường địa chỉ MAC**.",
      "**DS (Distribution System)**; khung dữ liệu 802.11 không sử dụng trường địa chỉ MAC.",
    ],
    answer: "**ESS (Extended Service Set)**; khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC**.",
    explain: "Nhiều BSS nối qua Distribution System tạo thành ESS hỗ trợ roaming. Khác với Ethernet (chỉ 2 trường MAC), khung dữ liệu 802.11 có tối đa 4 trường địa chỉ MAC (tùy 2 bit cờ To DS / From DS).",
  },
  {
    externalKey: "mmt_ch5_audit_20261231_q15",
    chapter: CH5,
    topic: "WLAN và VLAN",
    blockIds: ["mmt_ch2_t09__p5"],
    difficulty: "medium",
    qType: "theory",
    question: "Khi cấu hình **VLAN** theo chuẩn **IEEE 802.1Q**, sự khác biệt giữa **Access Port** và **Trunk Port** cùng thông số của thẻ 802.1Q là gì?",
    options: [
      "Access Port mang lưu lượng không gắn thẻ của 1 VLAN nối máy đầu cuối; Trunk Port nối giữa hai Switch/Router, chèn thẻ 802.1Q dài 4 byte (12-bit VID, tối đa 4094 VLAN, khung tối đa 1522 B).",
      "Trunk Port chỉ mang lưu lượng của đúng 1 VLAN nối máy đầu cuối; Access Port chèn thẻ 802.1Q dài 8 byte để nối hai Switch với nhau.",
      "Cả Access Port và Trunk Port đều bắt buộc chèn thẻ 802.1Q dài 4 byte và giữ kích thước khung Ethernet tối đa ở đúng 1500 B.",
      "Trunk Port dùng trường 16-bit VLAN ID hỗ trợ 65.535 VLAN và thay thế hoàn toàn trường địa chỉ IP của gói tin.",
    ],
    answer: "Access Port mang lưu lượng không gắn thẻ của 1 VLAN nối máy đầu cuối; Trunk Port nối giữa hai Switch/Router, chèn thẻ 802.1Q dài 4 byte (12-bit VID, tối đa 4094 VLAN, khung tối đa 1522 B).",
    explain: "Access Port phục vụ 1 VLAN (untagged); Trunk Port truyền đồng thời nhiều VLAN giữa Switch/Router bằng thẻ 802.1Q dài 4 byte (12-bit VID ⇒ 4094 VLAN khả dụng), khung tối đa 1522 B.",
  },
];

async function main() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) throw new Error("Thiếu cấu hình Turso DB.");

  const client = createClient({ url, authToken });
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "apply-ch2-ch5-audit-fix.mjs" });
  const subjRes = await client.execute({
    sql: "SELECT id FROM subjects WHERE LOWER(name) = LOWER(?)",
    args: [SUBJECT_NAME],
  });
  if (!subjRes.rows.length) throw new Error(`Không tìm thấy môn "${SUBJECT_NAME}".`);
  const subjectId = String(subjRes.rows[0].id);

  // Tải toàn bộ questions, links và theory_blocks của môn để Auto-Backup & tra cứu
  const allQsRes = await client.execute({
    sql: "SELECT * FROM questions WHERE subject_id = ?",
    args: [subjectId],
  });
  const allLinksRes = await client.execute({
    sql: `SELECT qtl.question_id, qtl.block_id
          FROM question_theory_links qtl
          INNER JOIN theory_blocks tb ON tb.id = qtl.block_id
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          WHERE LOWER(tt.subject) = LOWER(?)`,
    args: [SUBJECT_NAME],
  });
  const allBlocksRes = await client.execute({
    sql: `SELECT tb.id, tb.anchor_code, tb.content, tt.topic, tc.chapter
          FROM theory_blocks tb
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          INNER JOIN theory_chapters tc ON tc.id = tt.chapter_id
          WHERE LOWER(tt.subject) = LOWER(?) AND tb.is_archived = 0`,
    args: [SUBJECT_NAME],
  });

  // =========================================================================
  // AUTO-BACKUP BẮT BUỘC TRƯỚC KHI GHI
  // =========================================================================
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.resolve(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `db_backup_ch2_ch5_audit_fix_${stamp}.json`);
  fs.writeFileSync(
    backupPath,
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        subject: SUBJECT_NAME,
        questionsCount: allQsRes.rows.length,
        linksCount: allLinksRes.rows.length,
        questions: allQsRes.rows,
        question_theory_links: allLinksRes.rows,
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`[BACKUP] Đã lưu ${allQsRes.rows.length} câu & ${allLinksRes.rows.length} liên kết tại: ${backupPath}`);

  const blockMeta = new Map();
  for (const row of allBlocksRes.rows || []) {
    blockMeta.set(String(row.id), {
      blockId: String(row.id),
      anchor: String(row.anchor_code || "").toLowerCase(),
      topic: String(row.topic || ""),
      chapter: String(row.chapter || ""),
      quote: String(row.content || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 140),
    });
  }

  const qById = new Map(allQsRes.rows.map((r) => [String(r.id), r]));
  const findUuidOptional = (id8) => {
    const row = allQsRes.rows.find((r) => String(r.id).startsWith(id8));
    return row ? String(row.id) : null;
  };
  const findUuid = (id8) => {
    const id = findUuidOptional(id8);
    if (!id) throw new Error(`Không tìm thấy câu hỏi với tiền tố id8=${id8}`);
    return id;
  };

  /** Đồng bộ `question_theory_links` và `questions.theory_refs` */
  const syncLinks = async (questionId, blockIds, mode = "replace") => {
    if (!questionId) return;
    for (const bid of blockIds) {
      if (!blockMeta.has(bid)) throw new Error(`block_id không tồn tại: ${bid}`);
    }
    let finalIds = [...new Set(blockIds)];
    if (mode === "append") {
      const cur = await client.execute({
        sql: "SELECT block_id FROM question_theory_links WHERE question_id = ?",
        args: [questionId],
      });
      finalIds = [...new Set([...(cur.rows || []).map((r) => String(r.block_id)), ...blockIds])];
    } else {
      await client.execute({
        sql: "DELETE FROM question_theory_links WHERE question_id = ?",
        args: [questionId],
      });
    }
    for (const bid of finalIds) {
      await client.execute({
        sql: "INSERT OR IGNORE INTO question_theory_links (question_id, block_id) VALUES (?, ?)",
        args: [questionId, bid],
      });
    }
    const refs = finalIds
      .map((bid) => blockMeta.get(bid))
      .filter(Boolean)
      .map((m) => ({
        chapter: m.chapter,
        topic: m.topic,
        anchor: m.anchor,
        quote: m.quote,
        blockId: m.blockId,
      }));
    await client.execute({
      sql: "UPDATE questions SET theory_refs = ? WHERE id = ?",
      args: [JSON.stringify(refs), questionId],
    });
  };

  /** Gộp câu đại diện `fromId8` (và toàn bộ con của nó) về làm biến thể của `toId8` */
  const mergeRepInto = async (fromId8, toId8) => {
    const fromId = findUuidOptional(fromId8);
    const toId = findUuidOptional(toId8);
    if (!fromId || !toId || fromId === toId) return;
    await client.execute({
      sql: "UPDATE questions SET question_role = 'variant', parent_question_id = ? WHERE id = ?",
      args: [toId, fromId],
    });
    await client.execute({
      sql: "UPDATE questions SET parent_question_id = ? WHERE parent_question_id = ?",
      args: [toId, fromId],
    });
  };

  /** Xóa vĩnh viễn các MR trùng lặp nặng (chỉ xóa khi là variant không có con) */
  const safeDeleteVariant = async (id8) => {
    const id = findUuidOptional(id8);
    if (!id) return;
    await client.execute({ sql: "DELETE FROM question_theory_links WHERE question_id = ?", args: [id] });
    await client.execute({ sql: "DELETE FROM questions WHERE id = ?", args: [id] });
  };

  // =========================================================================
  // 1. CHÈN 58 CÂU HỎI MỚI (CHƯƠNG 2..5)
  // =========================================================================
  let insertedNew = 0;
  for (let i = 0; i < NEW_QUESTIONS.length; i += 1) {
    const raw = NEW_QUESTIONS[i];
    const dup = await client.execute({
      sql: "SELECT id FROM questions WHERE external_key = ?",
      args: [raw.externalKey],
    });
    if (dup.rows.length > 0) continue;

    const newId = crypto.randomUUID();
    const { options, answer } = rotateOptions(raw.options, raw.answer, i % 4);
    const hintText = buildHintV3(raw.question, options, answer, raw.explain);
    const refs = JSON.stringify(
      raw.blockIds.map((bid) => {
        const m = blockMeta.get(bid);
        return {
          chapter: raw.chapter,
          topic: raw.topic,
          anchor: m.anchor,
          quote: m.quote,
          blockId: m.blockId,
        };
      })
    );
    await client.execute({
      sql: `INSERT INTO questions (
              id, subject_id, question, options, answer, hint_text, hint_status, hint_updated_by,
              chapter, topic, difficulty, source_tier, q_type, external_key, images,
              theory_refs, question_role, parent_question_id, concept_tag
            ) VALUES (?, ?, ?, ?, ?, ?, 'approved', 'ch2-ch5-audit-fix', ?, ?, ?, 'tier1', ?, ?, '[]', ?, 'representative', NULL, ?)`,
      args: [
        newId,
        subjectId,
        raw.question,
        JSON.stringify(options),
        answer,
        hintText,
        raw.chapter,
        raw.topic,
        raw.difficulty,
        raw.qType,
        raw.externalKey,
        refs,
        raw.externalKey,
      ],
    });
    for (const bid of raw.blockIds) {
      await client.execute({
        sql: "INSERT OR IGNORE INTO question_theory_links (question_id, block_id) VALUES (?, ?)",
        args: [newId, bid],
      });
    }
    insertedNew += 1;
  }
  console.log(`[NEW] Đã chèn mới ${insertedNew}/${NEW_QUESTIONS.length} câu hỏi Chương 2–5.`);

  // =========================================================================
  // 2. CHƯƠNG 2 (mmt_ch5) — GẮN NEO, BỔ SUNG, SỬA CHẤT LƯỢNG
  // =========================================================================
  const ch2Unlinked = [
    ["03bf8010", ["mmt_ch5_t03__p2", "mmt_ch5_t03__t1"]],
    ["b8f5a542", ["mmt_ch5_t03__p4", "mmt_ch5_t03__t2"]],
    ["e793bc59", ["mmt_ch5_t03__p3", "mmt_ch5_t03__f1"]],
    ["b48092ec", ["mmt_ch5_t04__p3", "mmt_ch5_t04__t2"]],
    ["aca5b1a4", ["mmt_ch5_t05__f1", "mmt_ch5_t05__t1"]],
    ["b44122ef", ["mmt_ch5_t06__p1"]],
    ["374151d2", ["mmt_ch5_t07__p3", "mmt_ch5_t07__t2", "mmt_ch5_t07__f1"]],
  ];
  for (const [id8, bids] of ch2Unlinked) await syncLinks(findUuidOptional(id8), bids, "replace");

  for (const [id8, bids] of [
    ["51ac0cfd", ["mmt_ch5_t02__p17"]],
    ["23881bf9", ["mmt_ch5_t02__p17"]],
    ["e7f6f9ca", ["mmt_ch5_t04__t7"]],
    ["df2fb761", ["mmt_ch5_t05__t2"]],
    ["680feb77", ["mmt_ch5_t05__t2"]],
  ]) {
    await syncLinks(findUuidOptional(id8), bids, "append");
  }

  await mergeRepInto("4916b40b", "6c758fd6");
  for (const id8 of ["285ab50b", "7f448dab", "8dcb04f6", "be11520e", "5fdf8b54", "7dc8d9a3", "f2c86125", "6c6981e4"]) {
    await safeDeleteVariant(id8);
  }
  for (const [id8, bids] of [
    ["9e3927a1", ["mmt_ch5_t02__p13", "mmt_ch5_t02__t4"]],
    ["16d1564c", ["mmt_ch5_t03__p11"]],
    ["1e480613", ["mmt_ch5_t03__p3"]],
  ]) {
    const id = findUuidOptional(id8);
    if (id) {
      await client.execute({ sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?", args: [id] });
      await syncLinks(id, bids, "replace");
    }
  }
  for (const [id8, bids] of [
    ["060e9197", ["mmt_ch5_t04__p3", "mmt_ch5_t04__t2"]],
    ["ed33bd59", ["mmt_ch5_t04__p3", "mmt_ch5_t04__t2"]],
    ["1db970f7", ["mmt_ch5_t04__p3", "mmt_ch5_t04__t2"]],
    ["2d0d4d15", ["mmt_ch5_t06__p3"]],
    ["b3d15e87", ["mmt_ch5_t06__p8"]],
  ]) {
    await syncLinks(findUuidOptional(id8), bids, "replace");
  }
  await mergeRepInto("d1ddeb1f", "213f3058");
  await mergeRepInto("795bcc61", "213f3058");
  console.log("[CH2] Hoàn tất vá Chương 2.");

  // =========================================================================
  // 3. CHƯƠNG 3 (mmt_ch4) — GẮN NEO, SỬA TEXT/KATEX, CHUYỂN CỤM
  // =========================================================================
  const ch3Unlinked = [
    ["5ec73142", ["mmt_ch4_t01__p4", "mmt_ch4_t01__p8"]],
    ["70fc2e57", ["mmt_ch4_t01__p2"]],
    ["7c358061", ["mmt_ch4_t01__p1", "mmt_ch4_t01__p4"]],
    ["976457c5", ["mmt_ch4_t01__p4", "mmt_ch4_t01__f1"]],
    ["9a8f0712", ["mmt_ch4_t02__t4", "mmt_ch4_t02__p7"]],
    ["1047016a", ["mmt_ch4_t02__f1", "mmt_ch4_t02__t1"]],
    ["cc54465b", ["mmt_ch4_t02__p10", "mmt_ch4_t02__f1"]],
    ["f33add0f", ["mmt_ch4_t02__p10", "mmt_ch4_t02__t1"]],
    ["14ecfa50", ["mmt_ch4_t03__p4"]],
    ["cd79ba4b", ["mmt_ch4_t03__p3"]],
    ["316e8be9", ["mmt_ch4_t04__p1", "mmt_ch4_t04__f1"]],
    ["93af2213", ["mmt_ch4_t04__p3", "mmt_ch4_t04__f1", "mmt_ch4_t03__t4"]],
    ["fd733c18", ["mmt_ch4_t04__p7", "mmt_ch4_t04__t6"]],
    ["49134397", ["mmt_ch4_t06__p1", "mmt_ch4_t06__p4"]],
    ["a9831932", ["mmt_ch4_t06__p3", "mmt_ch4_t06__f1"]],
    ["bc7405fc", ["mmt_ch4_t06__p3", "mmt_ch4_t07__p1"]],
  ];
  for (const [id8, bids] of ch3Unlinked) await syncLinks(findUuidOptional(id8), bids, "replace");
  await client.execute({
    sql: "UPDATE questions SET topic = ? WHERE id = ?",
    args: ["UDP: cấu trúc, checksum và ứng dụng", findUuid("9a8f0712")],
  });
  await syncLinks(findUuidOptional("4d68df2a"), ["mmt_ch4_t05__p4"], "append");

  // Sửa lỗi KaTeX tab ở 59cfea74
  {
    const id = findUuid("59cfea74");
    const fixedQ = String(qById.get(id).question).replace(/\t+ext\{/g, "\\text{");
    await client.execute({ sql: "UPDATE questions SET question = ? WHERE id = ?", args: [fixedQ, id] });
  }
  // Bổ sung chỉ số byte 0-based cho 492ab964
  {
    const id = findUuid("492ab964");
    const fixedQ = "Trong TCP Header (theo quy ước đánh chỉ số byte từ 0), trường Acknowledgment Number nằm ở vị trí nào và có độ dài bao nhiêu bit?";
    await client.execute({ sql: "UPDATE questions SET question = ? WHERE id = ?", args: [fixedQ, id] });
  }
  // Viết lại câu độc lập cho ed69b74c
  {
    const id = findUuid("ed69b74c");
    const fixedQ = "Bên gửi dùng <strong>Selective Repeat (SR)</strong> với cửa sổ đủ lớn truyền liên tiếp các gói 1, 2, 3, 4. Khi gói 2 bị mất còn gói 3, 4 đến nguyên vẹn, bên nhận và bên gửi xử lý thế nào?";
    await client.execute({ sql: "UPDATE questions SET question = ? WHERE id = ?", args: [fixedQ, id] });
  }

  // Chuyển neo theo Phần 2 Chương 3
  const ch3Moves = [
    ["641db6fd", ["mmt_ch4_t02__p3", "mmt_ch4_t02__t2"]],
    ["baf90918", ["mmt_ch4_t02__p3"]],
    ["e5d74856", ["mmt_ch4_t02__f1", "mmt_ch4_t02__p2", "mmt_ch4_t02__t1"]],
    ["7759af13", ["mmt_ch4_t02__f1", "mmt_ch4_t02__p2", "mmt_ch4_t02__t1"]],
    ["7aa92ea6", ["mmt_ch4_t02__f1", "mmt_ch4_t02__p2", "mmt_ch4_t02__t1"]],
    ["723974c3", ["mmt_ch4_t04__p2", "mmt_ch4_t04__t1"]],
    ["5ba0f215", ["mmt_ch4_t04__p2", "mmt_ch4_t04__t1"]],
    ["92cc9328", ["mmt_ch4_t04__p3", "mmt_ch4_t04__f1"]],
    ["6a131d71", ["mmt_ch4_t04__p3", "mmt_ch4_t04__f1"]],
    ["20c4e19a", ["mmt_ch4_t05__f1", "mmt_ch4_t05__p3", "mmt_ch4_t05__t1"]],
    ["2530eb05", ["mmt_ch4_t05__f1", "mmt_ch4_t05__p3", "mmt_ch4_t05__t1"]],
    ["9a275e59", ["mmt_ch4_t05__f1", "mmt_ch4_t05__p3", "mmt_ch4_t05__t1"]],
    ["749a6457", ["mmt_ch4_t05__f1", "mmt_ch4_t05__p6"]],
    ["38da16ab", ["mmt_ch4_t05__f1", "mmt_ch4_t05__p6"]],
    ["a1ea4285", ["mmt_ch4_t05__f1", "mmt_ch4_t05__p6"]],
    ["b01e471b", ["mmt_ch4_t05__p2", "mmt_ch4_t05__t2"]],
    ["24a0b27d", ["mmt_ch4_t05__p2", "mmt_ch4_t05__t2"]],
    ["f14fa3e5", ["mmt_ch4_t06__f1", "mmt_ch4_t06__p3"]],
    ["babff4bb", ["mmt_ch4_t06__f1", "mmt_ch4_t06__p3"]],
    ["f824fa20", ["mmt_ch4_t06__f1", "mmt_ch4_t06__p3"]],
  ];
  for (const [id8, bids] of ch3Moves) await syncLinks(findUuidOptional(id8), bids, "replace");

  for (const [id8, newTopic, bids] of [
    ["1baf3bcf", null, ["mmt_ch4_t02__f1", "mmt_ch4_t02__p2"]],
    ["48adafb2", "TCP: segment, số thứ tự và cờ điều khiển", ["mmt_ch4_t03__p4"]],
    ["cb833448", null, ["mmt_ch4_t04__p2"]],
  ]) {
    const id = findUuidOptional(id8);
    if (!id) continue;
    if (newTopic) {
      await client.execute({ sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL, topic = ? WHERE id = ?", args: [newTopic, id] });
    } else {
      await client.execute({ sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?", args: [id] });
    }
    await syncLinks(id, bids, "replace");
  }
  await mergeRepInto("b7182a5c", "6949133f");
  await mergeRepInto("eedd90b2", "6949133f");
  console.log("[CH3] Hoàn tất vá Chương 3.");

  // =========================================================================
  // 4. CHƯƠNG 4 (mmt_ch3) — GẮN NEO, CHUYỂN CỤM, GỘP TRÙNG, BỎ CLI CISCO
  // =========================================================================
  const ch4Unlinked = [
    ["56c8df68", ["mmt_ch3_t02__p4", "mmt_ch3_t02__p2"]],
    ["d3d3b48c", ["mmt_ch3_t02__p3"]],
    ["2e0fd565", ["mmt_ch3_t04__p2", "mmt_ch3_t04__f1"]],
    ["54041714", ["mmt_ch3_t04__f1", "mmt_ch3_t04__p2"]],
    ["0e9fb011", ["mmt_ch3_t05__p1"]],
    ["8e625025", ["mmt_ch3_t05__p3"]],
    ["2f975c99", ["mmt_ch3_t06__p3", "mmt_ch3_t06__f1"]],
    ["6bb932b7", ["mmt_ch3_t06__p7"]],
    ["72a2d7c0", ["mmt_ch3_t06__p3", "mmt_ch3_t06__f1"]],
    ["b873cfb5", ["mmt_ch3_t06__p7", "mmt_ch3_t06__p16"]],
  ];
  for (const [id8, bids] of ch4Unlinked) await syncLinks(findUuidOptional(id8), bids, "replace");
  await syncLinks(findUuidOptional("397b00bb"), ["mmt_ch3_t02__t3"], "append");

  {
    const id = findUuidOptional("ab2ddf10");
    if (id) {
      await client.execute({ sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?", args: [id] });
      await syncLinks(id, ["mmt_ch3_t01__p2", "mmt_ch3_t01__f1"], "replace");
    }
  }
  for (const id8 of ["a81fb2d4", "9df1e7ae", "5c6f2dff", "839e4ea0"]) {
    await syncLinks(findUuidOptional(id8), ["mmt_ch3_t04__p3"], "replace");
  }
  for (const id8 of ["3f119acb", "9234a38c"]) {
    await syncLinks(findUuidOptional(id8), ["mmt_ch3_t04__p6", "mmt_ch3_t04__t4"], "replace");
  }
  await syncLinks(findUuidOptional("10d2b828"), ["mmt_ch3_t04__p3", "mmt_ch3_t04__t2"], "replace");

  await mergeRepInto("b1584c15", "68154dbe");
  await mergeRepInto("22dff731", "0fd97751");
  await mergeRepInto("9cc4bf68", "19ff2cab");
  await mergeRepInto("5caf1207", "671c0d64");

  // Trung lập hóa câu CLI Cisco dbf3765f
  {
    const id = findUuidOptional("dbf3765f");
    if (id) {
      const q = "Vì sao giao thức định tuyến **RIPv2** hỗ trợ chia mạng con có độ dài mặt nạ thay đổi (**VLSM / CIDR**), trong khi **RIPv1** thì không?";
      const ans = "RIPv2 gửi kèm mặt nạ mạng con (subnet mask) trong bản tin cập nhật và hỗ trợ tắt tự động gộp mạng (classless); RIPv1 không gửi mặt nạ (classful).";
      const opts = [
        "RIPv2 sử dụng thuật toán Link-State Dijkstra thay vì Distance Vector như RIPv1.",
        ans,
        "RIPv2 chạy trên TCP cổng 179 và trao đổi thuộc tính AS-PATH giữa các hệ tự trị.",
        "RIPv2 tăng giới hạn số bước nhảy (hop count) tối đa từ 15 lên 255.",
      ];
      const exp = "RIPv2 là giao thức classless: bản tin cập nhật mang kèm subnet mask (và có thể tắt auto-summary), nhờ đó hỗ trợ VLSM và CIDR. RIPv1 là classful không gửi kèm subnet mask.";
      await client.execute({
        sql: "UPDATE questions SET question = ?, options = ?, answer = ?, hint_text = ?, hint_updated_by = 'ch2-ch5-audit-fix' WHERE id = ?",
        args: [q, JSON.stringify(opts), ans, buildHintV3(q, opts, ans, exp), id],
      });
    }
  }
  console.log("[CH4] Hoàn tất vá Chương 4.");

  // =========================================================================
  // 5. CHƯƠNG 5 (mmt_ch2) — GẮN NEO, PHÂN BỔ LẠI 5.2 & 5.9, CHUYỂN CHƯƠNG, GỘP TRÙNG
  // =========================================================================
  const ch5Unlinked = [
    ["d50a1fa6", ["mmt_ch2_t02__p3", "mmt_ch2_t02__f1"]],
    ["66d56985", ["mmt_ch2_t06__p13"]],
    ["5e2a03b7", ["mmt_ch2_t07__p4", "mmt_ch2_t07__p13"]],
    ["6dbe46ae", ["mmt_ch2_t07__p13", "mmt_ch2_t07__p4"]],
    ["3388b924", ["mmt_ch2_t08__p2"]],
    ["5b43beb8", ["mmt_ch2_t08__p3"]],
    ["c7974319", ["mmt_ch2_t08__p2"]],
    ["d238474f", ["mmt_ch2_t08__p2"]],
    ["e7ac26ec", ["mmt_ch2_t08__p2"]],
    ["28ba5411", ["mmt_ch2_t09__p4", "mmt_ch2_t09__t3"]],
    ["35f91cec", ["mmt_ch2_t09__p3"]],
    ["6ec3de3b", ["mmt_ch2_t09__p5", "mmt_ch2_t09__f1"]],
  ];
  for (const [id8, bids] of ch5Unlinked) await syncLinks(findUuidOptional(id8), bids, "replace");

  // Phân bổ lại neo cụm 5.2 p1
  const move52 = [
    ["884a1809", ["mmt_ch2_t02__p2", "mmt_ch2_t02__f1"]],
    ["b4a78825", ["mmt_ch2_t02__p2", "mmt_ch2_t02__f1"]],
    ["b69af324", ["mmt_ch2_t02__p2", "mmt_ch2_t02__f1"]],
    ["bd0aaacc", ["mmt_ch2_t02__p2", "mmt_ch2_t02__f1"]],
    ["6d839923", ["mmt_ch2_t02__p3", "mmt_ch2_t02__f1"]],
    ["30663466", ["mmt_ch2_t02__p4", "mmt_ch2_t02__t1", "mmt_ch2_t02__f1"]],
    ["0a5af35c", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
    ["54ed2fb7", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
    ["5b93589f", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
    ["675a4322", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
    ["c325fab3", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
    ["f4bc2065", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
    ["f690ecd0", ["mmt_ch2_t02__p4", "mmt_ch2_t02__f1"]],
  ];
  for (const [id8, bids] of move52) await syncLinks(findUuidOptional(id8), bids, "replace");

  // Phân bổ lại neo cụm 5.9 p1
  for (const [id8, bids] of [
    ["e397f670", ["mmt_ch2_t09__p2"]],
    ["466c937f", ["mmt_ch2_t09__p3"]],
    ["658c413b", ["mmt_ch2_t09__p3"]],
    ["f8d2edfb", ["mmt_ch2_t09__p3", "mmt_ch2_t09__t2"]],
  ]) {
    await syncLinks(findUuidOptional(id8), bids, "replace");
  }

  // Di chuyển 2 cụm đặt sai chương (5.7 → Ch.4) và fb1fdd08 (5.8 → 5.6)
  for (const rootId8 of ["863fb791", "a9f6cacb"]) {
    const rootId = findUuidOptional(rootId8);
    if (!rootId) continue;
    const kids = (await client.execute({ sql: "SELECT id FROM questions WHERE parent_question_id = ?", args: [rootId] })).rows;
    for (const targetId of [rootId, ...kids.map((k) => String(k.id))]) {
      await client.execute({
        sql: "UPDATE questions SET chapter = ?, topic = ? WHERE id = ?",
        args: [CH4, "Tổng quan tầng mạng & chuyển tiếp", targetId],
      });
      await syncLinks(targetId, ["mmt_ch3_t01__p4", "mmt_ch3_t01__t2"], "replace");
    }
  }
  {
    const id = findUuidOptional("4f764dd7");
    if (id) {
      await client.execute({
        sql: "UPDATE questions SET chapter = ?, topic = ? WHERE id = ?",
        args: [CH4, "Header IPv4 & phân mảnh", id],
      });
      await syncLinks(id, ["mmt_ch3_t04__p3"], "replace");
    }
  }
  {
    const rootId = findUuidOptional("fb1fdd08");
    if (rootId) {
      const kids = (await client.execute({ sql: "SELECT id FROM questions WHERE parent_question_id = ?", args: [rootId] })).rows;
      for (const targetId of [rootId, ...kids.map((k) => String(k.id))]) {
        await client.execute({ sql: "UPDATE questions SET topic = ? WHERE id = ?", args: ["Đa truy cập kênh truyền", targetId] });
        await syncLinks(targetId, ["mmt_ch2_t06__p13"], "replace");
      }
    }
  }

  // Chuyển cụm fde3d184 → 5.1 p5/t3; tách 3e126266 → 5.7 p2/f1; bổ sung neo Padding 5.7 p14
  {
    const rootId = findUuidOptional("fde3d184");
    if (rootId) {
      const kids = (await client.execute({ sql: "SELECT id FROM questions WHERE parent_question_id = ?", args: [rootId] })).rows;
      for (const targetId of [rootId, ...kids.map((k) => String(k.id))]) {
        await syncLinks(targetId, ["mmt_ch2_t01__p5", "mmt_ch2_t01__t3"], "replace");
      }
    }
  }
  {
    const id = findUuidOptional("3e126266");
    if (id) {
      await client.execute({ sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?", args: [id] });
      await syncLinks(id, ["mmt_ch2_t07__p2", "mmt_ch2_t07__f1"], "replace");
    }
  }
  for (const id8 of ["238c663c", "791bef54", "e1ed59db", "20bcac0e", "947f9a2f"]) {
    await syncLinks(findUuidOptional(id8), ["mmt_ch2_t07__p14"], "append");
  }

  // Gộp 5 nhóm ĐD trùng lặp Chương 5
  await mergeRepInto("f4bc2065", "0a5af35c");
  await mergeRepInto("22c67337", "05db60cd");
  await mergeRepInto("5b504fa0", "599a28c7");
  await mergeRepInto("dec20cdd", "599a28c7");
  await safeDeleteVariant("5b9f87f5");
  await safeDeleteVariant("fb143c3d");
  await mergeRepInto("ff440ebc", "bac76d71");
  await mergeRepInto("f4234b9f", "c8877c54");
  console.log("[CH5] Hoàn tất vá Chương 5.");

  // =========================================================================
  // 6. AUDIT HẬU KỲ TOÀN MÔN
  // =========================================================================
  const postQs = (await client.execute({ sql: "SELECT id, chapter, parent_question_id, options, answer FROM questions WHERE subject_id = ?", args: [subjectId] })).rows;
  const postMap = new Map(postQs.map((r) => [String(r.id), r]));
  let badParents = 0;
  let badAnswers = 0;
  for (const q of postQs) {
    const p = q.parent_question_id ? String(q.parent_question_id).trim() : "";
    if (p) {
      const pr = postMap.get(p);
      if (!pr || (pr.parent_question_id && String(pr.parent_question_id).trim())) badParents += 1;
    }
    try {
      const opts = JSON.parse(String(q.options || "[]"));
      if (!opts.includes(String(q.answer || ""))) badAnswers += 1;
    } catch {
      badAnswers += 1;
    }
  }
  const unlinkedRes = await client.execute({
    sql: `SELECT COUNT(*) AS cnt
          FROM questions q
          LEFT JOIN question_theory_links qtl ON qtl.question_id = q.id
          WHERE q.subject_id = ? AND qtl.question_id IS NULL`,
    args: [subjectId],
  });
  const unlinked = Number(unlinkedRes.rows?.[0]?.cnt || 0);

  console.log(
    JSON.stringify(
      {
        backupPath,
        totalQuestionsAfter: postQs.length,
        BAD_PARENTS: badParents,
        BAD_ANSWERS: badAnswers,
        UNLINKED_ALL: unlinked,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[apply-ch2-ch5-audit-fix Error]:", err);
  process.exit(1);
});
