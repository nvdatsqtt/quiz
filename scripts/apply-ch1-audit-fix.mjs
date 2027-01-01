/**
 * Script áp dụng trọn bộ khắc phục kiểm định Chương 1 theo `docs/mmt/qkiemdinh-ch1.md`.
 * Tuân thủ nghiêm ngặt chính sách Auto-Backup trước khi thực thi bất kỳ lệnh ghi nào lên Turso DB:
 * lưu toàn bộ `questions` Chương 1 + `question_theory_links` liên quan vào `backups/db_backup_ch1_audit_fix_*.json`.
 *
 * Cách chạy:
 *   node --env-file=.env.local scripts/apply-ch1-audit-fix.mjs
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@libsql/client";
import { guardLegacyQuestionWrites } from "./guard-legacy-question-writes.mjs";

const SUBJECT_NAME = "Mạng Máy tính";
const CHAPTER_NAME = "Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng";

/**
 * Xoay vòng mảng options sao cho đáp án đúng nằm ở vị trí `targetIdx` (0..3) để cân bằng A/B/C/D.
 * @param {Array<string>} options Mảng 4 phương án gốc.
 * @param {string} answer Đáp án đúng.
 * @param {number} targetIdx Vị trí mong muốn (0=A, 1=B, 2=C, 3=D).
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
 * Tạo đối tượng `hint_text` chuẩn JSON Hint v3 gọn sạch từ lời giải ngắn.
 * @param {string} question Văn bản câu hỏi.
 * @param {Array<string>} options Mảng 4 phương án.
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

// 16 câu hỏi mới (Phần 4 của docs/mmt/qkiemdinh-ch1.md) — xoay vòng đáp án đều A/B/C/D
const NEW_QUESTIONS_RAW = [
  {
    externalKey: "mmt_ch1_audit_20261231_q01",
    targetBlockId: "mmt_ch1_t01__p5",
    topic: "Giao thức và chuẩn hóa",
    difficulty: "easy",
    qType: "theory",
    question: "Phát biểu nào sau đây phân biệt chính xác nhất mối quan hệ giữa **Internet** và **World Wide Web (WWW)**?",
    options: [
      "Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet.",
      "World Wide Web là hạ tầng cáp quang toàn cầu; Internet là giao thức trình duyệt để hiển thị trang web.",
      "Internet và World Wide Web là hai tên gọi tương đương của cùng một dịch vụ truyền tải siêu văn bản HTTP.",
      "World Wide Web bao trùm toàn bộ Internet, bao gồm cả các dịch vụ thư điện tử, DNS và truyền tệp FTP.",
    ],
    answer: "Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet.",
    explain: "Internet là hạ tầng kết nối toàn cầu giữa các mạng và hệ thống đầu cuối. World Wide Web (WWW) chỉ là một dịch vụ ứng dụng chạy trên nền Internet (qua HTTP/HTTPS), bên cạnh nhiều dịch vụ khác như Email, DNS hay FTP.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q02",
    targetBlockId: "mmt_ch1_t01__t6",
    topic: "Giao thức và chuẩn hóa",
    difficulty: "medium",
    qType: "trap",
    question: "Theo Giáo trình Mạng máy tính (`MMT.pdf`, Mục 2.1), một giao thức mạng được đặc trưng bởi ba thành phần cơ bản nào sau đây?",
    options: [
      "Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior).",
      "Băng thông (Bandwidth), Độ trễ (Delay) và Thông lượng (Throughput).",
      "Địa chỉ vật lý (MAC), Địa chỉ logic (IP) và Số hiệu cổng (Port).",
      "Máy khách (Client), Máy chủ (Server) và Bộ định tuyến (Router).",
    ],
    answer: "Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior).",
    explain: "Cần đọc kỹ hệ quy chiếu đề bài: Giáo trình MMT.pdf (tr. 53) định nghĩa 3 thành phần giao thức là Mục đích, Cú pháp và Hoạt động (hướng kết nối hoặc không kết nối), khác với bộ thuật ngữ Cú pháp, Ngữ nghĩa, Định thời theo sách Forouzan gốc.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q03",
    targetBlockId: "mmt_ch1_t01__f1",
    topic: "Giao thức và chuẩn hóa",
    difficulty: "medium",
    qType: "theory",
    question: "Trong quy trình chuẩn hóa tài liệu RFC của IETF, để một đặc tả chuyển từ **Proposed Standard** lên **Draft Standard**, điều kiện tối thiểu cần đáp ứng là gì?",
    options: [
      "Có ít nhất hai triển khai độc lập, tương thích với nhau và được kiểm thử tối thiểu 4 tháng.",
      "Được ít nhất một hãng sản xuất phần cứng công bố và sử dụng thử nghiệm trong 30 ngày.",
      "Được tổ chức ISO phê duyệt tích hợp trực tiếp vào mô hình tham chiếu 7 tầng OSI.",
      "Được toàn bộ các nhà cung cấp dịch vụ Internet cấp 1 ký thỏa thuận chuyển tiếp bắt buộc.",
    ],
    answer: "Có ít nhất hai triển khai độc lập, tương thích với nhau và được kiểm thử tối thiểu 4 tháng.",
    explain: "Quy trình chuẩn hóa RFC gồm 3 mức: Proposed Standard → Draft Standard (yêu cầu ≥ 2 triển khai độc lập, hoạt động ổn định tối thiểu 4 tháng) → Internet Standard.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q04",
    targetBlockId: "mmt_ch1_t01__t5",
    topic: "Giao thức và chuẩn hóa",
    difficulty: "medium",
    qType: "trap",
    question: "Trong kiến trúc phân tầng mạng, nhận định nào sau đây mô tả ĐÚNG quan hệ giữa các tầng trên cùng một máy và giữa hai máy giao tiếp với nhau?",
    options: [
      "Tầng $N$ sử dụng dịch vụ của tầng $N-1$ qua giao diện; các thực thể tầng $N$ ở hai máy trao đổi logic theo giao thức tầng $N$.",
      "Tầng $N$ sử dụng dịch vụ của tầng $N+1$ qua giao diện; các thực thể tầng $N$ ở hai máy truyền tín hiệu vật lý trực tiếp cho nhau.",
      "Tầng $N$ chỉ cung cấp dịch vụ cho tầng $N-1$ bên dưới; giao thức tầng $N$ quy định cấu trúc phần cứng của mọi tầng khác.",
      "Tầng $N$ hoạt động hoàn toàn độc lập, không cần dịch vụ của tầng $N-1$ và không cần thống nhất giao thức với máy nhận.",
    ],
    answer: "Tầng $N$ sử dụng dịch vụ của tầng $N-1$ qua giao diện; các thực thể tầng $N$ ở hai máy trao đổi logic theo giao thức tầng $N$.",
    explain: "Bẫy thi thường đảo ngược chiều dịch vụ: tầng trên ($N$) luôn sử dụng dịch vụ của tầng ngay dưới ($N-1$), còn hai thực thể cùng tầng $N$ ở hai đầu trao đổi logic đồng cấp (peer-to-peer).",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q05",
    targetBlockId: "mmt_ch1_t01__p7",
    topic: "Giao thức và chuẩn hóa",
    difficulty: "medium",
    qType: "theory",
    question: "Theo cơ cấu tổ chức chuẩn hóa Internet trong `MMT.pdf`, vai trò tương ứng của **IAB**, **IRTF** và **W3C** là gì?",
    options: [
      "IAB giám sát IETF và IRTF; IRTF phụ trách nghiên cứu dài hạn; W3C chuẩn hóa các công nghệ Web như HTML.",
      "IAB chuẩn hóa cáp mạng LAN; IRTF cấp phát tên miền gốc; W3C ban hành toàn bộ bộ giao thức định tuyến IP.",
      "IRTF giám sát IAB và IETF; IAB phụ trách nghiên cứu dài hạn; W3C quản lý dải địa chỉ IPv4 toàn cầu.",
      "W3C giám sát IETF và IRTF; IAB chuẩn hóa mô hình OSI 7 tầng; IRTF điều hành hệ thống chứng chỉ số CA.",
    ],
    answer: "IAB giám sát IETF và IRTF; IRTF phụ trách nghiên cứu dài hạn; W3C chuẩn hóa các công nghệ Web như HTML.",
    explain: "Theo MMT.pdf (tr. 33, 79–81), IAB giám sát hai nhánh là IETF (kỹ thuật ngắn/trung hạn, ban hành RFC dưới IESG) và IRTF (nghiên cứu dài hạn dưới IRSG); W3C chuẩn hóa công nghệ Web.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q06",
    targetBlockId: "mmt_ch1_t02__p6",
    topic: "Phân loại mạng và topology",
    difficulty: "easy",
    qType: "theory",
    question: "Theo phân loại đường truyền trong `MMT.pdf`, sự khác biệt cốt lõi giữa **kết nối điểm–điểm (Point-to-Point)** và **kết nối đa điểm (Multipoint)** là gì?",
    options: [
      "Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên.",
      "Điểm–điểm chia sẻ chung một cáp trục cho nhiều thiết bị; đa điểm dành riêng toàn bộ dung lượng kênh cho đúng 2 thiết bị.",
      "Điểm–điểm chỉ dùng cho sóng vô tuyến Wi-Fi; đa điểm chỉ dùng cho cáp quang nối trực tiếp hai bộ định tuyến.",
      "Điểm–điểm không thể truyền dữ liệu hai chiều; đa điểm luôn yêu cầu một thiết bị chuyển mạch trung tâm duy nhất.",
    ],
    answer: "Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên.",
    explain: "Theo MMT.pdf tr. 14–15, kết nối điểm–điểm cấp toàn bộ dung lượng liên kết cho đúng 2 thiết bị (như Star/Mesh), còn đa điểm chia sẻ chung một liên kết cho ≥ 3 thiết bị (như Bus).",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q07",
    targetBlockId: "mmt_ch1_t02__p6",
    topic: "Phân loại mạng và topology",
    difficulty: "medium",
    qType: "theory",
    question: "Trong mạng doanh nghiệp và mạng diện rộng, cặp khái niệm **Intranet / Extranet** và **WAN điểm–điểm / WAN chuyển mạch** được phân biệt đúng như thế nào?",
    options: [
      "Intranet chỉ dành cho nội bộ, Extranet mở rộng có kiểm soát cho đối tác; WAN điểm–điểm nối 2 mạng, WAN chuyển mạch nối nhiều hơn 2 mạng qua chuyển mạch.",
      "Extranet chỉ dành cho nội bộ, Intranet mở rộng tự do cho công chúng; WAN điểm–điểm nối nhiều mạng, WAN chuyển mạch chỉ nối 2 máy cá nhân.",
      "Intranet và Extranet đều là mạng công cộng không cần xác thực; WAN điểm–điểm và WAN chuyển mạch đều chỉ hoạt động trong một tòa nhà.",
      "Intranet dùng để nối các chi nhánh qua vệ tinh, Extranet dùng trong phòng lab; WAN chuyển mạch không sử dụng bất kỳ bộ chuyển mạch nào.",
    ],
    answer: "Intranet chỉ dành cho nội bộ, Extranet mở rộng có kiểm soát cho đối tác; WAN điểm–điểm nối 2 mạng, WAN chuyển mạch nối nhiều hơn 2 mạng qua chuyển mạch.",
    explain: "Intranet giới hạn trong nội bộ tổ chức, còn Extranet cho phép đối tác/khách hàng bên ngoài truy cập có kiểm soát. WAN điểm–điểm nối trực tiếp 2 mạng, còn WAN chuyển mạch kết nối nhiều hơn 2 mạng qua hệ thống chuyển mạch xương sống.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q08",
    targetBlockId: "mmt_ch1_t02__p7",
    topic: "Phân loại mạng và topology",
    difficulty: "medium",
    qType: "trap",
    question: "Xét hai mạng LAN độc lập cùng có 6 máy trạm: mạng 1 dùng **topo Bus** (cáp trục chung) và mạng 2 dùng **topo Ring đơn** (không có cơ chế bypass). Nếu **đúng 1 máy trạm bị hỏng phần cứng** (cáp trục Bus vẫn nguyên vẹn), hệ quả ở hai mạng lần lượt là gì?",
    options: [
      "Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn liên lạc.",
      "Mạng Bus: toàn bộ mạng bị sập ngay lập tức; Mạng Ring đơn: 5 máy còn lại vẫn hoạt động bình thường.",
      "Cả hai mạng đều sập hoàn toàn vì mọi trạm đều phải chuyển tiếp tín hiệu cho nhau.",
      "Cả hai mạng đều không bị ảnh hưởng vì các máy còn lại tự động tạo đường dự phòng kiểu Mesh.",
    ],
    answer: "Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn liên lạc.",
    explain: "Theo MMT.pdf (tr. 46), trong Bus chỉ đứt cáp trục mới sập mạng, hỏng 1 trạm không ảnh hưởng trạm khác. Ngược lại, trong Ring đơn mỗi nút chứa một Repeater chuyển tiếp tín hiệu, nên hỏng 1 trạm làm đứt vòng.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q09",
    targetBlockId: "mmt_ch1_t02__p7",
    topic: "Phân loại mạng và topology",
    difficulty: "medium",
    qType: "calculation",
    question: "Một mạng gồm $n = 8$ thiết bị cần kết nối. Số đường cáp/liên kết chính cần thiết cho 4 topology cơ bản **Full Mesh, Star, Bus (tính cáp trục + cáp nhánh) và Ring** lần lượt là bao nhiêu?",
    options: [
      "Full Mesh: $28$; Star: $8$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.",
      "Full Mesh: $56$; Star: $8$; Bus: $8$ cáp trục $+ 1$ cáp nhánh; Ring: $7$ đoạn cáp.",
      "Full Mesh: $28$; Star: $7$; Bus: $1$ cáp trục $+ 7$ cáp nhánh; Ring: $16$ đoạn cáp.",
      "Full Mesh: $64$; Star: $16$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.",
    ],
    answer: "Full Mesh: $28$; Star: $8$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.",
    explain: "Theo bài tập cuối Chương 1 MMT.pdf (tr. 46): với $n=8$, Full Mesh cần $\\frac{n(n-1)}{2} = 28$ liên kết; Star cần $n=8$ dây; Bus cần $1$ cáp trục và $n=8$ cáp nhánh (drop line); Ring cần $n=8$ đoạn cáp tạo vòng kín.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q10",
    targetBlockId: "mmt_ch1_t02__t3",
    topic: "Phân loại mạng và topology",
    difficulty: "medium",
    qType: "trap",
    question: "Điểm phân biệt bản chất giữa **topology Tree** và **topology Hybrid** trong thiết kế mạng doanh nghiệp là gì?",
    options: [
      "Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên.",
      "Tree là sự kết hợp bắt buộc giữa Bus và Ring; Hybrid là cấu trúc hình sao mở rộng có đúng một nút gốc trung tâm.",
      "Tree không có điểm lỗi đơn ở nút cấp cao; Hybrid luôn có chi phí triển khai và bảo trì thấp nhất trong mọi topology.",
      "Tree chỉ áp dụng cho mạng không dây PAN; Hybrid chỉ áp dụng cho mạng đường trục kết nối giữa các quốc gia.",
    ],
    answer: "Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên.",
    explain: "Bẫy thi hay đánh đồng Tree với Hybrid. Tree là cấu trúc phân cấp thuần gốc–nhánh (mở rộng nhiều cấp của Star), còn Hybrid lai ghép ≥ 2 topology khác loại (ví dụ Star ở phòng ban kết hợp Ring ở backbone).",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q11",
    targetBlockId: "mmt_ch1_t03__p6",
    topic: "Thành phần và thiết bị mạng",
    difficulty: "easy",
    qType: "theory",
    question: "Thiết bị **Access Point (AP)** trong mạng cục bộ hoạt động chủ yếu ở tầng nào của mô hình OSI và đảm nhiệm vai trò gì?",
    options: [
      "Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).",
      "Tầng 1 (Vật lý); chỉ khuếch đại điện áp tín hiệu trên cáp đồng trục mà không đọc địa chỉ MAC của khung.",
      "Tầng 3 (Mạng); chạy giao thức định tuyến BGP để kết nối trực tiếp giữa các nhà cung cấp dịch vụ Internet.",
      "Tầng 7 (Ứng dụng); biên dịch giao thức giữa các mạng khác kiến trúc và lưu trữ cơ sở dữ liệu người dùng.",
    ],
    answer: "Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).",
    explain: "Access Point (AP) hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), xử lý đơn vị Frame (MAC) để kết nối các thiết bị không dây IEEE 802.11 vào hệ thống mạng LAN có dây IEEE 802.3.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q12",
    targetBlockId: "mmt_ch1_t04__t5",
    topic: "Kỹ thuật chuyển mạch",
    difficulty: "hard",
    qType: "calculation",
    question: "Truyền $N = 5$ gói tin cùng kích thước $L = 1\\text{ Mb}$ qua $M = 4$ liên kết nối tiếp (3 router trung gian) có cùng tốc độ $R = 2\\text{ Mb/s}$ theo cơ chế **pipelining** (bỏ qua trễ lan truyền, xử lý và hàng đợi). Tổng thời gian truyền xong cả 5 gói là bao nhiêu?",
    options: [
      "$4{,}0\\text{ giây}$",
      "$10{,}0\\text{ giây}$",
      "$4{,}5\\text{ giây}$",
      "$2{,}5\\text{ giây}$",
    ],
    answer: "$4{,}0\\text{ giây}$",
    explain: "Trễ truyền 1 gói trên 1 liên kết là $d_{trans} = L/R = 1/2 = 0{,}5\\text{ s}$. Áp dụng công thức pipelining: $T = (N + M - 1)\\frac{L}{R} = (5 + 4 - 1)\\times 0{,}5 = 4{,}0\\text{ giây}$. Lưu ý bẫy: không nhân $N \\times M \\times \\frac{L}{R} = 10\\text{ s}$.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q13",
    targetBlockId: "mmt_ch1_t05__p8",
    topic: "Kiến trúc phân tầng, OSI và TCP/IP",
    difficulty: "medium",
    qType: "theory",
    question: "Theo Giáo trình `MMT.pdf` (tr. 81), hai nguyên tắc cốt lõi khi thiết kế kiến trúc phân tầng giao thức là gì?",
    options: [
      "Mỗi tầng thực hiện hai nhiệm vụ đối lập theo hai chiều gửi/nhận, và hai đối tượng dưới cùng một tầng ở hai đầu phải giống hệt nhau.",
      "Mỗi tầng chỉ thực hiện một nhiệm vụ theo chiều gửi, và hai đầu gửi/nhận có thể dùng số lượng tầng khác nhau tùy ý.",
      "Tầng trên phải biết rõ chi tiết cài đặt phần cứng của tầng dưới, và mọi router trung gian phải chạy đủ cả 7 tầng OSI.",
      "Các tầng kề nhau phải dùng chung một tiêu đề duy nhất, và dữ liệu chỉ được đóng gói lại tại máy chủ đích cuối cùng.",
    ],
    answer: "Mỗi tầng thực hiện hai nhiệm vụ đối lập theo hai chiều gửi/nhận, và hai đối tượng dưới cùng một tầng ở hai đầu phải giống hệt nhau.",
    explain: "Nguyên văn MMT.pdf tr. 81 nêu 2 nguyên tắc: (1) mỗi tầng đảm nhận hai nhiệm vụ đối lập theo chiều gửi/nhận (như đóng gói ↔ mở gói, mã hóa ↔ giải mã); (2) hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi–nhận phải giống hệt nhau.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q14",
    targetBlockId: "mmt_ch1_t05__t4",
    topic: "Kiến trúc phân tầng, OSI và TCP/IP",
    difficulty: "medium",
    qType: "trap",
    question: "Trong mô hình OSI và TCP/IP, phát biểu nào sau đây là **CHÍNH XÁC** về số cổng (Port) và hai dịch vụ **NVT**, **FTAM**?",
    options: [
      "Số cổng xác định tiến trình đích bên trong máy sau khi gói đã tới đúng máy; NVT và FTAM là dịch vụ của tầng Ứng dụng OSI.",
      "Số cổng xác định máy đích trên liên mạng thay cho địa chỉ IP; NVT và FTAM là giao thức của tầng Giao vận OSI.",
      "Số cổng chỉ dùng để định tuyến qua các router trung gian; NVT và FTAM là dịch vụ nén dữ liệu của tầng Trình diễn OSI.",
      "Số cổng xác định giao diện vật lý của card mạng NIC; NVT và FTAM là hai chuẩn đóng khung của tầng Liên kết dữ liệu.",
    ],
    answer: "Số cổng xác định tiến trình đích bên trong máy sau khi gói đã tới đúng máy; NVT và FTAM là dịch vụ của tầng Ứng dụng OSI.",
    explain: "Tránh hai bẫy phổ biến: (1) IP đưa gói tới đúng máy, còn Port mới xác định tiến trình đích bên trong máy; (2) NVT (Network Virtual Terminal) và FTAM (File Transfer, Access and Management) thuộc Tầng Ứng dụng (tầng 7) OSI.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q15",
    targetBlockId: "mmt_ch1_t07__p9",
    topic: "Hiệu năng, độ trễ và thông lượng",
    difficulty: "easy",
    qType: "theory",
    question: "Theo Chương 1 Giáo trình `MMT.pdf`, ba tiêu chí cơ bản nhất thường dùng để đánh giá hoạt động của một hệ thống mạng máy tính là gì?",
    options: [
      "Hiệu năng (Performance), Độ tin cậy (Reliability) và Bảo mật (Security).",
      "Băng thông (Bandwidth), Độ dài cáp (Distance) và Số lượng cổng (Port).",
      "Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Định thời (Timing).",
      "Phân tầng (Layering), Đóng gói (Encapsulation) và Định tuyến (Routing).",
    ],
    answer: "Hiệu năng (Performance), Độ tin cậy (Reliability) và Bảo mật (Security).",
    explain: "Câu 1 phần ôn tập Chương 1 MMT.pdf (tr. 46) xác định 3 tiêu chí đánh giá mạng: Hiệu năng (thời gian truyền, đáp ứng, thông lượng, độ trễ), Độ tin cậy (tần suất lỗi, thời gian phục hồi) và Bảo mật.",
  },
  {
    externalKey: "mmt_ch1_audit_20261231_q16",
    targetBlockId: "mmt_ch1_t07__p10",
    topic: "Hiệu năng, độ trễ và thông lượng",
    difficulty: "easy",
    qType: "theory",
    question: "Nhận định nào sau đây phân biệt ĐÚNG giữa **Băng thông (Bandwidth)** và **Thông lượng (Throughput)** của một đường truyền mạng?",
    options: [
      "Băng thông là dung lượng truyền tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\\le$ băng thông.",
      "Thông lượng là dung lượng truyền tối đa về lý thuyết (bps); Băng thông là tốc độ thực tế đo được và luôn lớn hơn thông lượng.",
      "Băng thông và Thông lượng luôn bằng nhau trên mọi liên kết thực tế khi không có hiện tượng mất gói tin trên đường truyền.",
      "Băng thông chỉ đo bằng đơn vị mili-giây (ms); Thông lượng chỉ đo số lượng kết nối đồng thời tối đa của máy chủ.",
    ],
    answer: "Băng thông là dung lượng truyền tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\\le$ băng thông.",
    explain: "Băng thông (Bandwidth) là khả năng truyền tải cực đại trên lý thuyết của kênh, còn Thông lượng (Throughput) là lượng dữ liệu hữu ích thực sự truyền thành công qua mạng mỗi giây (luôn ≤ băng thông do overhead, nhiễu, tắc nghẽn).",
  },
];

async function main() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || "";
  if (!url || !authToken) {
    throw new Error("Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN.");
  }
  const client = createClient({ url, authToken });
  // Không để script cũ áp dụng một phần lên ngân hàng đã có revision.
  await guardLegacyQuestionWrites(client, { scriptName: "apply-ch1-audit-fix.mjs" });

  // Lấy subject_id
  const subjRes = await client.execute({
    sql: "SELECT id FROM subjects WHERE LOWER(name) = LOWER(?)",
    args: [SUBJECT_NAME],
  });
  if (!subjRes.rows.length) {
    throw new Error(`Không tìm thấy môn học "${SUBJECT_NAME}"`);
  }
  const subjectId = String(subjRes.rows[0].id);

  // Tải metadata các block Chương 1 để dựng `theory_refs` chuẩn
  const blkRes = await client.execute({
    sql: `SELECT tb.id, tb.anchor_code, tb.content, tt.topic
          FROM theory_blocks tb
          INNER JOIN theory_topics tt ON tt.id = tb.topic_id
          WHERE tb.id LIKE 'mmt_ch1_%' AND tb.is_archived = 0`,
    args: [],
  });
  const blockMeta = new Map();
  for (const row of blkRes.rows || []) {
    blockMeta.set(String(row.id), {
      blockId: String(row.id),
      anchor: String(row.anchor_code || "").toLowerCase(),
      topic: String(row.topic || ""),
      chapter: CHAPTER_NAME,
      quote: String(row.content || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 140),
    });
  }

  // Helper tìm UUID đầy đủ từ tiền tố id8
  const ch1QsRes = await client.execute({
    sql: "SELECT * FROM questions WHERE subject_id = ? AND chapter = ?",
    args: [subjectId, CHAPTER_NAME],
  });
  const ch1Rows = ch1QsRes.rows || [];
  const ch1Ids = ch1Rows.map((r) => String(r.id));

  const linksRes = await client.execute({
    sql: `SELECT question_id, block_id
          FROM question_theory_links
          WHERE block_id LIKE 'mmt_ch1_%'`,
    args: [],
  });

  // =========================================================================
  // BƯỚC A — AUTO-BACKUP BẮT BUỘC TRƯỚC KHI GHI
  // =========================================================================
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.resolve(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `db_backup_ch1_audit_fix_${stamp}.json`);
  const ch1IdSet = new Set(ch1Ids);
  const backupPayload = {
    createdAt: new Date().toISOString(),
    subject: SUBJECT_NAME,
    chapter: CHAPTER_NAME,
    questions: ch1Rows,
    question_theory_links: (linksRes.rows || []).filter((l) => ch1IdSet.has(String(l.question_id))),
  };
  fs.writeFileSync(backupPath, JSON.stringify(backupPayload, null, 2), "utf8");
  console.log(`[BACKUP] Đã lưu ${ch1Rows.length} câu hỏi & ${backupPayload.question_theory_links.length} liên kết tại: ${backupPath}`);

  const findUuid = (id8) => {
    const match = ch1Rows.find((r) => String(r.id).startsWith(id8));
    if (!match) throw new Error(`Không tìm thấy câu hỏi Chương 1 với tiền tố id8=${id8}`);
    return String(match.id);
  };

  /**
   * Đồng bộ `question_theory_links` và `questions.theory_refs` cho 1 câu hỏi (chế độ thay thế hoặc bổ sung).
   */
  const syncQuestionLinks = async (questionId, blockIds, mode = "replace") => {
    for (const bid of blockIds) {
      if (!blockMeta.has(bid)) {
        throw new Error(`block_id không tồn tại trong Chương 1: ${bid}`);
      }
    }
    let finalIds = [...new Set(blockIds)];
    if (mode === "append") {
      const cur = await client.execute({
        sql: "SELECT block_id FROM question_theory_links WHERE question_id = ?",
        args: [questionId],
      });
      const existing = (cur.rows || []).map((r) => String(r.block_id));
      finalIds = [...new Set([...existing, ...blockIds])];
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

  // =========================================================================
  // BƯỚC B — CHÈN 16 CÂU HỎI MỚI (PHẦN 4)
  // =========================================================================
  let insertedCount = 0;
  for (let i = 0; i < NEW_QUESTIONS_RAW.length; i += 1) {
    const raw = NEW_QUESTIONS_RAW[i];
    const dupCheck = await client.execute({
      sql: "SELECT id FROM questions WHERE external_key = ?",
      args: [raw.externalKey],
    });
    if (dupCheck.rows.length > 0) {
      console.log(`[SKIP] Đã tồn tại ${raw.externalKey}`);
      continue;
    }

    const newId = crypto.randomUUID();
    const { options, answer } = rotateOptions(raw.options, raw.answer, i % 4);
    const hintText = buildHintV3(raw.question, options, answer, raw.explain);
    const meta = blockMeta.get(raw.targetBlockId);
    const refs = JSON.stringify([
      {
        chapter: CHAPTER_NAME,
        topic: raw.topic,
        anchor: meta.anchor,
        quote: meta.quote,
        blockId: meta.blockId,
      },
    ]);

    await client.execute({
      sql: `INSERT INTO questions (
              id, subject_id, question, options, answer, hint_text, hint_status, hint_updated_by,
              chapter, topic, difficulty, source_tier, q_type, external_key, images,
              theory_refs, question_role, parent_question_id, concept_tag
            ) VALUES (?, ?, ?, ?, ?, ?, 'approved', 'ch1-audit-fix', ?, ?, ?, 'tier1', ?, ?, '[]', ?, 'representative', NULL, ?)`,
      args: [
        newId,
        subjectId,
        raw.question,
        JSON.stringify(options),
        answer,
        hintText,
        CHAPTER_NAME,
        raw.topic,
        raw.difficulty,
        raw.qType,
        raw.externalKey,
        refs,
        raw.externalKey,
      ],
    });
    await client.execute({
      sql: "INSERT OR IGNORE INTO question_theory_links (question_id, block_id) VALUES (?, ?)",
      args: [newId, raw.targetBlockId],
    });
    insertedCount += 1;
  }
  console.log(`[STEP B] Đã chèn mới ${insertedCount} câu hỏi (Phần 4).`);

  // =========================================================================
  // BƯỚC C — GẮN MÃ NEO CHO 9 CÂU CHƯA GẮN NEO (PHẦN 3)
  // =========================================================================
  const part3Links = [
    ["7639cda2", ["mmt_ch1_t01__p3", "mmt_ch1_t01__f1"]],
    ["2a71aef7", ["mmt_ch1_t02__p2"]],
    ["331b4841", ["mmt_ch1_t02__p6", "mmt_ch1_t02__p3"]],
    ["7de58c43", ["mmt_ch1_t02__f1", "mmt_ch1_t02__t1"]],
    ["53ffaef5", ["mmt_ch1_t03__f1", "mmt_ch1_t03__p3"]],
    ["424cb1d2", ["mmt_ch1_t05__p5"]],
    ["4af29aa3", ["mmt_ch1_t05__p5"]],
    ["811211ac", ["mmt_ch1_t06__p3"]],
    ["e723818d", ["mmt_ch1_t04__p4"]],
  ];
  for (const [id8, bids] of part3Links) {
    await syncQuestionLinks(findUuid(id8), bids, "replace");
  }
  await client.execute({
    sql: "UPDATE questions SET topic = ? WHERE id = ?",
    args: ["Kỹ thuật chuyển mạch", findUuid("e723818d")],
  });
  console.log("[STEP C] Đã gắn mã neo cho 9/9 câu chưa gắn neo (Phần 3) và chuyển e723818d sang 1.4.");

  // =========================================================================
  // BƯỚC D — GẮN BỔ SUNG MÃ NEO CHO CÁC BLOCK GAP P2 & P0 (PHẦN 1)
  // =========================================================================
  const part1Appends = [
    ["badf73d3", ["mmt_ch1_t01__t2"]],
    ["8bb27e53", ["mmt_ch1_t01__t4"]],
    ["8878c0dc", ["mmt_ch1_t01__t4"]],
    ["70f5ebc1", ["mmt_ch1_t02__t4"]],
    ["fc2571a9", ["mmt_ch1_t02__t4"]],
    ["b7251b6e", ["mmt_ch1_t04__t5"]],
    ["4718dab6", ["mmt_ch1_t04__t5"]],
    ["710244c0", ["mmt_ch1_t08__t4"]],
  ];
  for (const [id8, bids] of part1Appends) {
    await syncQuestionLinks(findUuid(id8), bids, "append");
  }
  console.log("[STEP D] Đã gắn bổ sung mã neo cho các block GAP P2 & P0 (Phần 1).");

  // =========================================================================
  // BƯỚC E — SỬA TRỌN VẸN 13 VẤN ĐỀ CHẤT LƯỢNG (PHẦN 2)
  // =========================================================================

  // E1. Sửa hint_text câu 811211ac
  {
    const id = findUuid("811211ac");
    const row = ch1Rows.find((r) => String(r.id) === id);
    const opts = JSON.parse(String(row.options));
    const explain =
      "Theo mô hình TCP/IP, 4 cấp địa chỉ gồm: địa chỉ vật lý (MAC 48-bit theo chặng), địa chỉ logic (IP định tuyến đầu–cuối), địa chỉ cổng (Port 16-bit định danh tiến trình) và địa chỉ đặc thù ứng dụng (URL, Email).";
    await client.execute({
      sql: "UPDATE questions SET hint_text = ?, hint_updated_by = 'ch1-audit-fix' WHERE id = ?",
      args: [buildHintV3(String(row.question), opts, String(row.answer), explain), id],
    });
  }

  // E2. Chuyển neo SDN d989dd35 & 40fc5a02
  await syncQuestionLinks(findUuid("d989dd35"), ["mmt_ch1_t08__p3", "mmt_ch1_t08__t1"], "replace");
  await syncQuestionLinks(findUuid("40fc5a02"), ["mmt_ch1_t08__p3"], "replace");

  // E3. Chuyển neo cụm Repeater/Switch/Router
  for (const id8 of ["d9b7cef6", "09b10f67", "fcef8288"]) {
    await syncQuestionLinks(findUuid(id8), ["mmt_ch1_t03__p3", "mmt_ch1_t03__f1"], "replace");
  }

  // E4. Tách & chuyển neo các câu MR lệch cụm
  for (const [id8, newTopic, bids] of [
    ["ba78b4ab", null, ["mmt_ch1_t02__p3", "mmt_ch1_t02__f1"]],
    ["b13225f2", null, ["mmt_ch1_t02__p3"]],
    ["3d3c624b", null, ["mmt_ch1_t07__p10"]],
    ["6cde859c", "Kỹ thuật chuyển mạch", ["mmt_ch1_t04__p4", "mmt_ch1_t04__t2"]],
  ]) {
    const id = findUuid(id8);
    if (newTopic) {
      await client.execute({
        sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL, topic = ? WHERE id = ?",
        args: [newTopic, id],
      });
    } else {
      await client.execute({
        sql: "UPDATE questions SET question_role = 'representative', parent_question_id = NULL WHERE id = ?",
        args: [id],
      });
    }
    await syncQuestionLinks(id, bids, "replace");
  }

  // E5. Tránh trùng cặp d426f500 / be3250f0: đổi d426f500 -> ISO (OSI), 18c2f6a3 -> ICANN/IANA
  {
    const idIso = findUuid("d426f500");
    const qIso = "Tổ chức chuẩn hóa quốc tế nào chịu trách nhiệm phát triển và ban hành mô hình tham chiếu **7 tầng OSI**?";
    const ansIso = "ISO (International Organization for Standardization).";
    const optsIso = [
      "IETF (Internet Engineering Task Force).",
      ansIso,
      "IEEE (Institute of Electrical and Electronics Engineers).",
      "W3C (World Wide Web Consortium).",
    ];
    const explainIso = "ISO phát triển mô hình tham chiếu 7 tầng OSI; IETF phát hành chuẩn Internet/RFC; IEEE chuẩn hóa LAN/WLAN (802.3, 802.11); W3C chuẩn hóa công nghệ Web.";
    await client.execute({
      sql: "UPDATE questions SET question = ?, options = ?, answer = ?, hint_text = ?, hint_updated_by = 'ch1-audit-fix' WHERE id = ?",
      args: [qIso, JSON.stringify(optsIso), ansIso, buildHintV3(qIso, optsIso, ansIso, explainIso), idIso],
    });
    await syncQuestionLinks(idIso, ["mmt_ch1_t01__p3", "mmt_ch1_t01__f1"], "replace");

    const idIana = findUuid("18c2f6a3");
    const qIana = "Tổ chức nào chịu trách nhiệm điều phối không gian tên miền gốc **DNS**, phân bổ dải địa chỉ **IP** và số hiệu cổng chuẩn trên Internet?";
    const ansIana = "ICANN / IANA.";
    const optsIana = [
      "ITU-T.",
      "ISO.",
      ansIana,
      "IEEE.",
    ];
    const explainIana = "ICANN cùng bộ phận kỹ thuật IANA chịu trách nhiệm điều phối tên miền gốc DNS, phân bổ dải địa chỉ IP và quản lý số hiệu cổng chuẩn (Port Numbers).";
    await client.execute({
      sql: "UPDATE questions SET question = ?, options = ?, answer = ?, hint_text = ?, hint_updated_by = 'ch1-audit-fix' WHERE id = ?",
      args: [qIana, JSON.stringify(optsIana), ansIana, buildHintV3(qIana, optsIana, ansIana, explainIana), idIana],
    });
    await syncQuestionLinks(idIana, ["mmt_ch1_t01__p3", "mmt_ch1_t01__f1"], "replace");
  }

  // E6. Gộp 2 cặp câu ĐD trùng lặp (MTU & BER)
  {
    const id25 = findUuid("25c33fcc");
    const id80 = findUuid("80ee78a1");
    await client.execute({
      sql: "UPDATE questions SET question_role = 'variant', parent_question_id = ? WHERE id = ?",
      args: [id25, id80],
    });
    // Chuyển mọi biến thể con của 80ee78a1 (như e198eeab) về cha mới 25c33fcc
    await client.execute({
      sql: "UPDATE questions SET parent_question_id = ? WHERE parent_question_id = ?",
      args: [id25, id80],
    });

    const idBa = findUuid("ba1a3b1f");
    const id43 = findUuid("434919f9");
    await client.execute({
      sql: "UPDATE questions SET question_role = 'variant', parent_question_id = ? WHERE id = ?",
      args: [idBa, id43],
    });
  }

  // E7. Sửa hint_text lệch nguồn của 2a71aef7 & 331b4841
  for (const [id8, explain] of [
    [
      "2a71aef7",
      "VPN tạo đường hầm mã hóa và xác thực (tunneling) qua hạ tầng Internet công cộng, giúp doanh nghiệp mở rộng mạng riêng nối các chi nhánh an toàn với chi phí thấp hơn kênh thuê riêng vật lý.",
    ],
    [
      "331b4841",
      "Topo Bus sử dụng kết nối đa điểm (Multipoint): nhiều trạm cùng chia sẻ chung một cáp trục chính (backbone) thông qua các cáp nhánh (drop line).",
    ],
  ]) {
    const id = findUuid(id8);
    const row = ch1Rows.find((r) => String(r.id) === id);
    const opts = JSON.parse(String(row.options));
    await client.execute({
      sql: "UPDATE questions SET hint_text = ?, hint_updated_by = 'ch1-audit-fix' WHERE id = ?",
      args: [buildHintV3(String(row.question), opts, String(row.answer), explain), id],
    });
  }

  // E8. Nâng chất lượng phương án nhiễu cho 3 câu MR (c0ff0b95, 710244c0, b4427369)
  const distractorFixes = [
    {
      id8: "c0ff0b95",
      options: [
        "Đóng gói đường hầm (tunneling) kết hợp mã hóa và xác thực gói tin giữa hai đầu kết nối.",
        "Ánh xạ địa chỉ IP nội bộ sang IP công cộng bằng NAT mà không cần mã hóa nội dung gói tin.",
        "Phân tách các phòng ban bằng VLAN 802.1Q trên cùng một switch tầng 2 trong mạng cục bộ.",
        "Sử dụng bộ nhớ đệm của máy chủ Proxy HTTP để tăng tốc độ tải lại các trang web tĩnh.",
      ],
      explain: "VPN bảo vệ dữ liệu qua Internet bằng cơ chế đóng gói đường hầm (tunneling) kết hợp mã hóa và xác thực; NAT, VLAN hay HTTP Proxy không tự tạo đường hầm mã hóa đầu–cuối qua Internet.",
    },
    {
      id8: "710244c0",
      options: [
        "Dữ liệu và mã chạy trên máy khách có thể bị người dùng chỉnh sửa/giả mạo, chỉ phía máy chủ mới đảm bảo tin cậy.",
        "Cấu hình VLAN trên switch nội bộ chỉ cho phép xác thực giao dịch khi chạy qua giao thức UDP.",
        "NAT tại router biên sẽ tự động loại bỏ các trường kiểm tra quyền nếu đặt logic tại máy chủ.",
        "Chứng chỉ số SSL/TLS chỉ mã hóa dữ liệu theo chiều từ máy chủ về trình duyệt, không bảo vệ chiều ngược lại.",
      ],
      explain: "Trong mô hình Client–Server, phía máy khách luôn có thể bị can thiệp (DevTools, sửa request); mọi nghiệp vụ phân quyền và tính toán nhạy cảm bắt buộc kiểm tra tại máy chủ.",
    },
    {
      id8: "b4427369",
      options: [
        "Hai thực thể không thể giải mã và phản hồi chính xác các thông điệp điều khiển của nhau.",
        "Địa chỉ NAT tại router biên sẽ tự động dịch cú pháp khác nhau giữa mọi giao thức tầng ứng dụng.",
        "Switch tầng 2 sẽ tự động gắn thẻ VLAN 802.1Q để đồng bộ khuôn dạng dữ liệu hai đầu.",
        "Giao thức SSL/TLS sẽ thay thế toàn bộ tiêu đề tầng giao vận để hai máy tự hiểu nhau.",
      ],
      explain: "Nếu không thống nhất chung giao thức (cú pháp, ngữ nghĩa, định thời), hai thực thể không thể hiểu và phản hồi đúng thông điệp của nhau; NAT, VLAN hay SSL/TLS không làm nhiệm vụ biên dịch giao thức.",
    },
  ];
  for (const fx of distractorFixes) {
    const id = findUuid(fx.id8);
    const row = ch1Rows.find((r) => String(r.id) === id);
    const ans = String(row.answer);
    await client.execute({
      sql: "UPDATE questions SET options = ?, hint_text = ?, hint_updated_by = 'ch1-audit-fix' WHERE id = ?",
      args: [
        JSON.stringify(fx.options),
        buildHintV3(String(row.question), fx.options, ans, fx.explain),
        id,
      ],
    });
  }
  console.log("[STEP E] Đã hoàn tất 13 hạng mục cải thiện chất lượng Chương 1 (Phần 2).");

  // =========================================================================
  // BƯỚC F — AUDIT HẬU KỲ CHƯƠNG 1
  // =========================================================================
  const postQs = (
    await client.execute({
      sql: "SELECT id, parent_question_id, options, answer FROM questions WHERE subject_id = ? AND chapter = ?",
      args: [subjectId, CHAPTER_NAME],
    })
  ).rows;
  const postQMap = new Map(postQs.map((r) => [String(r.id), r]));

  let badParents = 0;
  let badAnswers = 0;
  for (const q of postQs) {
    const p = q.parent_question_id ? String(q.parent_question_id).trim() : "";
    if (p) {
      const parentRow = postQMap.get(p);
      if (!parentRow || (parentRow.parent_question_id && String(parentRow.parent_question_id).trim())) {
        badParents += 1;
      }
    }
    try {
      const opts = JSON.parse(String(q.options || "[]"));
      if (!opts.includes(String(q.answer || ""))) {
        badAnswers += 1;
      }
    } catch {
      badAnswers += 1;
    }
  }

  const unlinkedRes = await client.execute({
    sql: `SELECT COUNT(*) AS cnt
          FROM questions q
          LEFT JOIN question_theory_links qtl ON qtl.question_id = q.id
          WHERE q.subject_id = ? AND q.chapter = ? AND qtl.question_id IS NULL`,
    args: [subjectId, CHAPTER_NAME],
  });
  const unlinkedCount = Number(unlinkedRes.rows?.[0]?.cnt || 0);

  const gapRes = await client.execute({
    sql: `SELECT tb.id
          FROM theory_blocks tb
          LEFT JOIN question_theory_links qtl ON qtl.block_id = tb.id
          WHERE tb.id LIKE 'mmt_ch1_%' AND tb.is_archived = 0 AND qtl.block_id IS NULL`,
    args: [],
  });
  const gapIds = (gapRes.rows || []).map((r) => String(r.id));

  console.log(
    JSON.stringify(
      {
        backupPath,
        totalCh1QuestionsAfter: postQs.length,
        BAD_PARENTS: badParents,
        BAD_ANSWERS: badAnswers,
        UNLINKED_CH1: unlinkedCount,
        GAP_BLOCKS_CH1: gapIds.length,
        gapIds,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[apply-ch1-audit-fix Error]:", err);
  process.exit(1);
});
