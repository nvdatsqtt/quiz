# CHƯƠNG 1: Chủ đề 1: Tổng quan Mạng & Kiến trúc Phân tầng

- **Thời điểm xuất:** `2026-12-31 11:49:22`
- **Môn học:** Mạng Máy tính · **`chapter_id`:** `mmt_ch1`
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 1 + Chương 2 sách `MMT.pdf`
- **Độ phủ block lý thuyết:** **101/101** block có câu hỏi · **0 block GAP (0 câu hỏi)**
- **Quy mô câu hỏi của chương:** **327 câu** (**151** `[ĐẠI DIỆN]` + **176** `[MỞ RỘNG]`) · Đã gắn neo: **327** · **Chưa gắn neo: 0**

> **Quy ước đọc tệp:** Mỗi câu hỏi xuất hiện đầy đủ 1 lần (ở block đầu tiên nó gắn tới) kèm phương án, đáp án đúng (`✅`), giải thích và metadata. Nếu câu hỏi gắn vào thêm block khác trong cùng chương, tệp ghi 1 dòng tham chiếu chéo `↪ Xem đầy đủ tại [anchor]` để tránh lặp nhưng vẫn bảo toàn 100% ánh xạ.

## Tổng quan độ phủ câu hỏi theo Chuyên đề

| Mã | Chuyên đề | Block có câu / Tổng | Mã neo GAP (0 câu) | Câu ĐD | Câu MR | Chưa gắn neo |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| 1.1 | Giao thức và chuẩn hóa | 14/14 | — | 13 | 12 | 0 |
| 1.2 | Phân loại mạng và topology | 12/12 | — | 24 | 34 | 0 |
| 1.3 | Thành phần và thiết bị mạng | 9/9 | — | 11 | 16 | 0 |
| 1.4 | Kỹ thuật chuyển mạch | 14/14 | — | 18 | 21 | 0 |
| 1.5 | Kiến trúc phân tầng, OSI và TCP/IP | 13/13 | — | 23 | 23 | 0 |
| 1.6 | Đóng gói, PDU và địa chỉ | 11/11 | — | 19 | 21 | 0 |
| 1.7 | Hiệu năng, độ trễ và thông lượng | 17/17 | — | 26 | 29 | 0 |
| 1.8 | Mô hình ứng dụng mạng | 11/11 | — | 17 | 20 | 0 |

---

## 1.1. Giao thức và chuẩn hóa

- **`topic_id`:** `mmt_ch1_t01` · **`topic` (tên chuẩn DB):** `Giao thức và chuẩn hóa` · **Blocks:** 14

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t01__f1` (3 đại diện + 2 mở rộng)

| Tổ chức | Sản phẩm chuẩn hóa nổi bật |
| --- | --- |
| **IETF** | Chuẩn Internet, bộ giao thức TCP/IP, hệ thống tài liệu `RFC` |
| **IEEE** | `802.3` (Ethernet), `802.11` (Wi-Fi), `802.1Q` (VLAN) |
| **ISO** | Mô hình tham chiếu 7 tầng `OSI` |
| **ICANN / IANA** | Điều phối không gian tên miền gốc DNS, phân bổ dải IP và số cổng chuẩn |
| **IAB / IRTF / W3C** | Giám sát IETF–IRTF / Nghiên cứu dài hạn / Chuẩn hóa Web (HTML) |

| Khái niệm | Bản chất |
| --- | --- |
| **Internet** | Hạ tầng mạng của các mạng |
| **World Wide Web** | Dịch vụ ứng dụng chạy trên Internet |
| **Quan hệ giữa các tầng** | Tầng $N$ sử dụng dịch vụ của tầng $N-1$ |
| **Quy trình chuẩn hóa RFC** | Proposed Standard $\rightarrow$ Draft Standard ($\ge 2$ triển khai độc lập, tối thiểu 4 tháng) $\rightarrow$ Internet Standard |

- `[ĐẠI DIỆN]` (id:`7639cda2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Bộ chuẩn IEEE 802.3 và IEEE 802.11 lần lượt quy định chuẩn kỹ thuật cho hai công nghệ mạng nào?
  - A. Ethernet có dây và mạng LAN không dây (Wi-Fi). ✅
  - B. Giao thức TCP và giao thức UDP.
  - C. Giao thức định tuyến OSPF và BGP.
  - D. Thư điện tử SMTP và trình duyệt HTTP.
  - *Giải thích:* Đáp án đúng: Đúng: IEEE 802.3 là chuẩn Ethernet (LAN có dây), còn IEEE 802.11 là chuẩn WLAN (Wi-Fi).
- `[ĐẠI DIỆN]` (id:`d426f500` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Tổ chức chuẩn hóa quốc tế nào chịu trách nhiệm phát triển và ban hành mô hình tham chiếu **7 tầng OSI**?
  - A. IETF (Internet Engineering Task Force).
  - B. ISO (International Organization for Standardization). ✅
  - C. IEEE (Institute of Electrical and Electronics Engineers).
  - D. W3C (World Wide Web Consortium).
  - *Giải thích:* Đáp án đúng: ISO phát triển mô hình tham chiếu 7 tầng OSI; IETF phát hành chuẩn Internet/RFC; IEEE chuẩn hóa LAN/WLAN (802.3, 802.11); W3C chuẩn hóa công nghệ Web. | ISO phát triển mô hình tham chiếu 7 tầng OSI; IETF phát hành chuẩn Internet/RFC; IEEE chuẩn hóa LAN/WLAN (802.3, 802.11); W3C chuẩn hóa công nghệ Web.
  - `[MỞ RỘNG của d426f500]` (id:`18c2f6a3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Tổ chức nào chịu trách nhiệm điều phối không gian tên miền gốc **DNS**, phân bổ dải địa chỉ **IP** và số hiệu cổng chuẩn trên Internet?
    - A. ITU-T.
    - B. ISO.
    - C. ICANN / IANA. ✅
    - D. IEEE.
    - *Giải thích:* Đáp án đúng: ICANN cùng bộ phận kỹ thuật IANA chịu trách nhiệm điều phối tên miền gốc DNS, phân bổ dải địa chỉ IP và quản lý số hiệu cổng chuẩn (Port Numbers). | ICANN cùng bộ phận kỹ thuật IANA chịu trách nhiệm điều phối tên miền gốc DNS, phân bổ dải địa chỉ IP và quản lý số hiệu cổng chuẩn (Port Numbers).
- `[ĐẠI DIỆN]` (id:`dabed314` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong quy trình chuẩn hóa tài liệu RFC của IETF, để một đặc tả chuyển từ **Proposed Standard** lên **Draft Standard**, điều kiện tối thiểu cần đáp ứng là gì?
  - A. Được ít nhất một hãng sản xuất phần cứng công bố và sử dụng thử nghiệm trong 30 ngày.
  - B. Được tổ chức ISO phê duyệt tích hợp trực tiếp vào mô hình tham chiếu 7 tầng OSI.
  - C. Có ít nhất hai triển khai độc lập, tương thích với nhau và được kiểm thử tối thiểu 4 tháng. ✅
  - D. Được toàn bộ các nhà cung cấp dịch vụ Internet cấp 1 ký thỏa thuận chuyển tiếp bắt buộc.
  - *Giải thích:* Đáp án đúng: Quy trình chuẩn hóa RFC gồm 3 mức: Proposed Standard → Draft Standard (yêu cầu ≥ 2 triển khai độc lập, hoạt động ổn định tối thiểu 4 tháng) → Internet Standard. | Quy trình chuẩn hóa RFC gồm 3 mức: Proposed Standard → Draft Standard (yêu cầu ≥ 2 triển khai độc lập, hoạt động ổn định tối thiểu 4 tháng) → Internet Standard.
  - `[MỞ RỘNG của dabed314]` (id:`27494cb6` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một đặc tả RFC đang ở mức Proposed Standard được đề xuất nâng lên Draft Standard. Trường hợp nào sau đây đáp ứng điều kiện tối thiểu để xét nâng cấp?
    - A. Một đội duy nhất viết một mã nguồn, chạy ổn định trên mạng thật và tích lũy kinh nghiệm vận hành ít nhất mười hai tháng.
    - B. Hai đội dùng chung một mã nguồn gốc, đóng gói thành hai sản phẩm và chạy liên thông thành công ít nhất sáu tháng.
    - C. Hai đội độc lập viết hai mã nguồn riêng, chạy liên thông thành công và tích lũy kinh nghiệm vận hành ít nhất bốn tháng. ✅
    - D. Nhiều hãng lớn cùng ký văn bản ủng hộ đặc tả, nhưng chưa đội nào triển khai và chạy thử đặc tả trên mạng thật.
    - *Giải thích:* Đáp án đúng: Đúng: thỏa mãn tính độc lập, khác mã nguồn, khả năng liên thông và thời gian kiểm thử, vận hành tối thiểu.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t01__p1` (3 đại diện + 3 mở rộng)

Giao thức mạng (Protocol) là tập hợp quy tắc chi phối truyền thông dữ liệu giữa các thực thể mạng. Theo chuẩn quốc tế (Forouzan), giao thức gồm 3 yếu tố bắt buộc: Cú pháp (Syntax — khuôn dạng/thứ tự bit), Ngữ nghĩa (Semantics — ý nghĩa từng trường) và Thời điểm/Định thời (Timing — khi nào gửi, tốc độ bao nhiêu). Riêng theo **Giáo trình MMT.pdf (Mục 2.1, tr. 53)**, giao thức được đặc trưng bởi 3 thành phần: **Mục đích (Objective)**, **Cú pháp (Syntax)** và **Hoạt động (Behavior — hướng kết nối hoặc không kết nối)**.

- `[ĐẠI DIỆN]` (id:`8bb27e53` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p6`, `t4`])
  **Câu hỏi:** Phát biểu nào SAI về giao thức truyền thông mạng?
  - A. Giao thức quy định thứ tự và thời điểm gửi, nhận các thông điệp.
  - B. Giao thức quy định khuôn dạng và ý nghĩa các trường trong thông điệp.
  - C. Giao thức quy định hành động xử lý khi nhận một thông điệp nhất định.
  - D. Mỗi giao thức hoạt động tách biệt hoàn toàn, không dùng dịch vụ giao thức khác. ✅
  - *Giải thích:* Đáp án đúng: Đúng là phát biểu sai. Trong ngăn xếp giao thức, giao thức ở tầng trên sử dụng dịch vụ của tầng dưới và các giao thức phải phối hợp với nhau.
  - `[MỞ RỘNG của 8bb27e53]` (id:`8878c0dc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p6`, `t4`])
    **Câu hỏi:** Một máy trạm gửi yêu cầu tới máy chủ web rồi nhận phản hồi. Nhận định nào sau đây mô tả đúng vai trò của giao thức trong quá trình trao đổi này?
    - A. Giao thức chỉ quyết định tốc độ truyền vật lý trên đường truyền, không liên quan đến nội dung thông điệp.
    - B. Giao thức cho phép mỗi thiết bị tự đặt khuôn dạng thông điệp riêng mà không cần thống nhất với thiết bị còn lại.
    - C. Giao thức quy định khuôn dạng thông điệp, thứ tự trao đổi và cách xử lý khi nhận được thông điệp. ✅
    - D. Giao thức thay thế hoàn toàn nhu cầu đánh địa chỉ thiết bị và xác định đường đi của dữ liệu trong mạng.
    - *Giải thích:* Đáp án đúng: Đúng. Đây là ba nội dung cốt lõi mà một giao thức truyền thông quy định.
- `[ĐẠI DIỆN]` (id:`ec1ec7ce` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong mạng máy tính, giao thức mạng (Network Protocol) được hiểu chính xác nhất là gì?
  - A. Tập hợp quy tắc về khuôn dạng, ý nghĩa thông điệp và trình tự trao đổi giữa các thực thể. ✅
  - B. Sơ đồ bố trí dây cáp và vị trí các máy tính trong một phòng hoặc một tòa nhà cụ thể.
  - C. Phần mềm hệ điều hành chạy trên máy chủ để quản lý tài khoản và tài nguyên dùng chung.
  - D. Phần cứng giao diện trong máy tính giúp nối vật lý với cáp đồng, cáp quang hoặc sóng vô tuyến.
  - *Giải thích:* Đáp án đúng: Đúng: Giao thức gồm cú pháp về khuôn dạng, ngữ nghĩa của thông điệp và định thời/trình tự trao đổi giữa các thực thể.
  - `[MỞ RỘNG của ec1ec7ce]` (id:`b4427369` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi hai máy tính giao tiếp qua mạng, nếu chúng **không** tuân thủ chung một giao thức (khác khuôn dạng hoặc khác trình tự bản tin), hệ quả trực tiếp là gì?
    - A. Hai thực thể không thể giải mã và phản hồi chính xác các thông điệp điều khiển của nhau. ✅
    - B. Địa chỉ NAT tại router biên sẽ tự động dịch cú pháp khác nhau giữa mọi giao thức tầng ứng dụng.
    - C. Switch tầng 2 sẽ tự động gắn thẻ VLAN 802.1Q để đồng bộ khuôn dạng dữ liệu hai đầu.
    - D. Giao thức SSL/TLS sẽ thay thế toàn bộ tiêu đề tầng giao vận để hai máy tự hiểu nhau.
    - *Giải thích:* Đáp án đúng: Nếu không thống nhất chung giao thức (cú pháp, ngữ nghĩa, định thời), hai thực thể không thể hiểu và phản hồi đúng thông điệp của nhau; NAT, VLAN hay SSL/TLS không làm nhiệm vụ biên dịch giao thức. | Nếu không thống nhất chung giao thức (cú pháp, ngữ nghĩa, định thời), hai thực thể không thể hiểu và phản hồi đúng thông điệp của nhau; NAT, VLAN hay SSL/TLS không làm nhiệm vụ biên dịch giao thức.
- `[ĐẠI DIỆN]` (id:`f95501a8` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`, `p6`])
  **Câu hỏi:** Trong định nghĩa giao thức mạng, thành phần 'Ngữ nghĩa' (Semantics) quy định điều gì?
  - A. Ý nghĩa của từng phần bit/trường thông tin và hành động cần thực hiện tương ứng. ✅
  - B. Tốc độ truyền bit tối đa trên cáp quang.
  - C. Thứ tự sắp xếp vị trí các bit trong một gói tin.
  - D. Thời điểm và trình tự gửi phản hồi giữa hai thực thể.
  - *Giải thích:* Đáp án đúng: Đúng: Ngữ nghĩa cho biết mỗi trường bit có ý nghĩa gì, ví dụ địa chỉ hay mã lỗi, và bên nhận phải xử lý ra sao.
  - `[MỞ RỘNG của f95501a8]` (id:`badf73d3` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`, `p6`, `t2`])
    **Câu hỏi:** Trong 3 yếu tố cấu thành một giao thức mạng, thành phần **Cú pháp (Syntax)** và **Định thời (Timing)** lần lượt quy định điều gì?
    - A. Cú pháp: cấu trúc/khuôn dạng và thứ tự trường dữ liệu; Định thời: thời điểm gửi và tốc độ trao đổi. ✅
    - B. Cú pháp: ý nghĩa của từng bit điều khiển; Định thời: dung lượng ổ cứng của máy chủ.
    - C. Cú pháp: vị trí lắp đặt cáp mạng; Định thời: số lượng máy tối đa trong một phòng.
    - D. Cú pháp: mật khẩu truy cập Wi-Fi; Định thời: độ dài tối đa của địa chỉ MAC.
    - *Giải thích:* Đáp án đúng: Đúng: Cú pháp quy định khuôn dạng bản tin, còn Định thời điều phối trình tự thời gian và tốc độ.

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t01__t1` (1 đại diện + 1 mở rộng)

Nhầm lẫn IETF (viết RFC, giao thức Internet) với IEEE (chuẩn phần cứng LAN/WLAN) hoặc ISO (mô hình OSI).

- `[ĐẠI DIỆN]` (id:`be3250f0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
  **Câu hỏi:** Tổ chức kỹ thuật nào phát triển các chuẩn Internet được công bố trong loạt tài liệu RFC?
  - A. ITU-T (International Telecommunication Union)
  - B. ISO (International Organization for Standardization)
  - C. IETF (Internet Engineering Task Force) ✅
  - D. IEEE (Institute of Electrical and Electronics Engineers)
  - *Giải thích:* Đáp án đúng: Đúng. IETF phát triển các chuẩn Internet, bao gồm nhiều giao thức trong bộ TCP/IP, và công bố chúng dưới dạng tài liệu RFC.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 7639cda2]` (id:`597a82e6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Một kỹ sư cần tra cứu chuẩn cho mạng LAN có dây Ethernet và mạng LAN không dây Wi-Fi để bảo đảm thiết bị của các hãng khác nhau tương thích. Tổ chức nào ban hành các chuẩn thuộc họ IEEE 802, chẳng hạn 802.3 và 802.11?
    - A. ISO (International Organization for Standardization)
    - B. IETF (Internet Engineering Task Force)
    - C. IEEE (Institute of Electrical and Electronics Engineers) ✅
    - D. ITU-T (International Telecommunication Union)
    - *Giải thích:* Đáp án đúng: Đúng: IEEE 802.3 quy định Ethernet, còn IEEE 802.11 quy định mạng LAN không dây.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t01__p2` (1 đại diện + 1 mở rộng)

Ngăn xếp giao thức (Protocol Stack) là danh sách các giao thức theo từng tầng mà một hệ thống sử dụng cùng nhau.

- `[ĐẠI DIỆN]` (id:`30f6ebb9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Danh sách giao thức theo từng tầng mà một hệ thống sử dụng được gọi là gì?
  - A. Bảng định tuyến (Routing Table)
  - B. Ngăn xếp giao thức (Protocol Stack) ✅
  - C. Mặt nạ mạng con (Subnet Mask)
  - D. Miền xung đột (Collision Domain)
  - *Giải thích:* Đáp án đúng: Đúng. Ngăn xếp giao thức là tập hợp các giao thức được tổ chức theo từng tầng và phối hợp với nhau trong một hệ thống.
  - `[MỞ RỘNG của 30f6ebb9]` (id:`ef23a95d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một thiết bị chạy bộ giao thức HTTP → TCP → IP → Ethernet được coi là đang vận hành theo mô hình tổ chức nào sau đây?
    - A. Ngăn xếp giao thức (Protocol Stack) gồm nhiều tầng phối hợp từ trên xuống. ✅
    - B. Bảng chuyển mạch MAC (MAC Table) lưu vị trí cổng vật lý của từng máy trạm.
    - C. Danh sách kiểm soát truy cập (ACL) dùng để lọc gói tin tại tường lửa.
    - D. Bảng phân giải tên miền (DNS Cache) ánh xạ URL sang địa chỉ IPv4.
    - *Giải thích:* Đáp án đúng: Đúng: HTTP/TCP/IP/Ethernet hợp thành một ngăn xếp giao thức phân tầng hoàn chỉnh.

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t01__t2` (0 đại diện + 1 mở rộng)

Quên yếu tố thứ ba của giao thức là Định thời (Timing) — giao thức không chỉ quy định cấu trúc gói tin mà còn quy định tốc độ và trình tự trao đổi.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của f95501a8]` `id:badf73d3` — Trong 3 yếu tố cấu thành một giao thức mạng, thành phần **Cú pháp (Syntax)** và **Định thời (Timing)** lần lượt quy địn…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t01__p3` (3 đại diện + 2 mở rộng)

Các tổ chức chuẩn hóa trọng tâm: IETF xây dựng chuẩn Internet và phát hành loạt tài liệu RFC; IEEE chuẩn hóa LAN/WLAN (họ 802.3 Ethernet, 802.11 Wi-Fi); ISO phát triển mô hình tham chiếu OSI; ITU-T chuẩn hóa viễn thông.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7639cda2` — Bộ chuẩn IEEE 802.3 và IEEE 802.11 lần lượt quy định chuẩn kỹ thuật cho hai công nghệ mạng nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 7639cda2]` `id:597a82e6` — Một kỹ sư cần tra cứu chuẩn cho mạng LAN có dây Ethernet và mạng LAN không dây Wi-Fi để bảo đảm thiết bị của các hãng k…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:be3250f0` — Tổ chức kỹ thuật nào phát triển các chuẩn Internet được công bố trong loạt tài liệu RFC?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:d426f500` — Tổ chức chuẩn hóa quốc tế nào chịu trách nhiệm phát triển và ban hành mô hình tham chiếu **7 tầng OSI**?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d426f500]` `id:18c2f6a3` — Tổ chức nào chịu trách nhiệm điều phối không gian tên miền gốc **DNS**, phân bổ dải địa chỉ **IP** và số hiệu cổng chuẩ…

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t01__t3` (1 đại diện + 1 mở rộng)

Đồng nhất Internet với World Wide Web hoặc cho rằng HTTP là hạ tầng tạo nên toàn bộ Internet; thực tế Web và HTTP thuộc phạm vi dịch vụ ứng dụng chạy trên Internet.

- `[ĐẠI DIỆN]` (id:`1af67f8d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
  **Câu hỏi:** Phát biểu nào ĐÚNG về tổ chức của Internet toàn cầu?
  - A. Internet và World Wide Web là hai tên gọi hoàn toàn đồng nhất của cùng hệ thống.
  - B. Một nhà cung cấp toàn cầu sở hữu và điều hành các mạng thành phần của Internet.
  - C. Internet là mạng của các mạng tự trị, kết nối tự nguyện qua giao thức chung. ✅
  - D. Các mạng tham gia đều ngang hàng tuyệt đối về quy mô, chính sách và lưu lượng.
  - *Giải thích:* Đáp án đúng: Đúng. Internet gồm nhiều mạng tự trị kết nối với nhau qua peering hoặc transit và cùng tuân thủ các giao thức chung, nên được gọi là mạng của các mạng.
  - `[MỞ RỘNG của 1af67f8d]` (id:`8395de71` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
    **Câu hỏi:** Mạng của một trường đại học kết nối với mạng của nhà cung cấp dịch vụ để sinh viên truy cập các máy chủ ở nước ngoài. Điều kiện cốt lõi giúp hai mạng độc lập này trao đổi lưu lượng với nhau là gì?
    - A. Hai mạng phải thuộc cùng một chủ sở hữu và dùng chung hệ thống quản trị nội bộ.
    - B. Hai mạng tuân thủ các giao thức chung và thỏa thuận kết nối tại điểm trao đổi. ✅
    - C. Hai mạng phải có quy mô, băng thông và chính sách lưu lượng hoàn toàn giống nhau.
    - D. Hai mạng chỉ cần cùng dùng trình duyệt web, không cần thống nhất quy tắc truyền tin.
    - *Giải thích:* Đáp án đúng: Đúng vì giao thức chung và thỏa thuận kết nối là nền tảng để các mạng tự trị trao đổi lưu lượng.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t01__p4` (1 đại diện + 1 mở rộng)

Internet toàn cầu là 'mạng của các mạng' phân cấp gồm các nhà cung cấp dịch vụ (ISP Tier-1, Tier-2, Tier-3) kết nối ngang hàng (peering) và chuyển tiếp (transit), không có một tổ chức duy nhất sở hữu toàn bộ.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:1af67f8d` — Phát biểu nào ĐÚNG về tổ chức của Internet toàn cầu?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 1af67f8d]` `id:8395de71` — Mạng của một trường đại học kết nối với mạng của nhà cung cấp dịch vụ để sinh viên truy cập các máy chủ ở nước ngoài. Đ…

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t01__t4` (1 đại diện + 1 mở rộng)

Cho rằng giao thức chỉ quy định cấu trúc gói tin, bỏ qua các hành động và phản ứng mà thực thể phải thực hiện khi gửi hoặc nhận thông điệp.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:8bb27e53` — Phát biểu nào SAI về giao thức truyền thông mạng?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8bb27e53]` `id:8878c0dc` — Một máy trạm gửi yêu cầu tới máy chủ web rồi nhận phản hồi. Nhận định nào sau đây mô tả đúng vai trò của giao thức tron…

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t01__p5` (1 đại diện + 1 mở rộng)

**Internet** là hạ tầng “mạng của các mạng” kết nối các hệ thống đầu cuối và mạng thành phần; **World Wide Web (WWW)** chỉ là một dịch vụ ứng dụng chạy trên Internet, chủ yếu qua trình duyệt, máy chủ Web và giao thức `HTTP/HTTPS`. Ngoài Web, Internet còn hỗ trợ các ứng dụng khác như thư điện tử, DNS và truyền tệp.

- `[ĐẠI DIỆN]` (id:`9cff034e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Phát biểu nào sau đây phân biệt chính xác nhất mối quan hệ giữa **Internet** và **World Wide Web (WWW)**?
  - A. Internet là hạ tầng mạng của các mạng; World Wide Web là một dịch vụ ứng dụng chạy trên Internet. ✅
  - B. World Wide Web là hạ tầng cáp quang toàn cầu; Internet là giao thức trình duyệt để hiển thị trang web.
  - C. Internet và World Wide Web là hai tên gọi tương đương của cùng một dịch vụ truyền tải siêu văn bản HTTP.
  - D. World Wide Web bao trùm toàn bộ Internet, bao gồm cả các dịch vụ thư điện tử, DNS và truyền tệp FTP.
  - *Giải thích:* Đáp án đúng: Internet là hạ tầng kết nối toàn cầu giữa các mạng và hệ thống đầu cuối. World Wide Web (WWW) chỉ là một dịch vụ ứng dụng chạy trên nền Internet (qua HTTP/HTTPS), bên cạnh nhiều dịch vụ khác như Email, DNS hay FTP. | Internet là hạ tầng kết nối toàn cầu giữa các mạng và hệ thống đầu cuối. World Wide Web (WWW) chỉ là một dịch vụ ứng dụng chạy trên nền Internet (qua HTTP/HTTPS), bên cạnh nhiều dịch vụ khác như Email, DNS hay FTP.
  - `[MỞ RỘNG của 9cff034e]` (id:`4326ad93` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Một văn phòng vẫn gửi email, phân giải DNS và truyền tệp FTP bình thường, nhưng không mở được trang web nào do các máy chủ HTTP gặp sự cố. Nhận định nào sau đây là đúng nhất?
    - A. Internet vẫn hoạt động bình thường, chỉ dịch vụ Web chạy trên đó đang bị gián đoạn. ✅
    - B. Internet đã ngừng hoạt động hoàn toàn, vì Web chính là toàn bộ hạ tầng của Internet.
    - C. Web vẫn hoạt động bình thường, chỉ hạ tầng Internet bên dưới nó đang bị gián đoạn.
    - D. Cả Internet và Web đều ngừng hoạt động, vì chúng là hai tên của cùng một dịch vụ.
    - *Giải thích:* Đáp án đúng: Đúng: các dịch vụ khác còn chạy chứng tỏ hạ tầng Internet vẫn hoạt động.

### `[t5]` Bẫy thi thường gặp — `mmt_ch1_t01__t5` (1 đại diện + 1 mở rộng)

Nhầm quan hệ dịch vụ giữa các tầng: tầng trên sử dụng dịch vụ của tầng dưới, còn các thực thể giao thức cùng tầng trao đổi logic với nhau theo quy tắc của giao thức đó.

- `[ĐẠI DIỆN]` (id:`f233a4b1` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t5`])
  **Câu hỏi:** Trong kiến trúc phân tầng mạng, nhận định nào sau đây mô tả ĐÚNG quan hệ giữa các tầng trên cùng một máy và giữa hai máy giao tiếp với nhau?
  - A. Tầng $N$ sử dụng dịch vụ của tầng $N+1$ qua giao diện; các thực thể tầng $N$ ở hai máy truyền tín hiệu vật lý trực tiếp cho nhau.
  - B. Tầng $N$ chỉ cung cấp dịch vụ cho tầng $N-1$ bên dưới; giao thức tầng $N$ quy định cấu trúc phần cứng của mọi tầng khác.
  - C. Tầng $N$ hoạt động hoàn toàn độc lập, không cần dịch vụ của tầng $N-1$ và không cần thống nhất giao thức với máy nhận.
  - D. Tầng $N$ sử dụng dịch vụ của tầng $N-1$ qua giao diện; các thực thể tầng $N$ ở hai máy trao đổi logic theo giao thức tầng $N$. ✅
  - *Giải thích:* Đáp án đúng: Bẫy thi thường đảo ngược chiều dịch vụ: tầng trên ($N$) luôn sử dụng dịch vụ của tầng ngay dưới ($N-1$), còn hai thực thể cùng tầng $N$ ở hai đầu trao đổi logic đồng cấp (peer-to-peer). | Bẫy thi thường đảo ngược chiều dịch vụ: tầng trên ($N$) luôn sử dụng dịch vụ của tầng ngay dưới ($N-1$), còn hai thực thể cùng tầng $N$ ở hai đầu trao đổi logic đồng cấp (peer-to-peer).
  - `[MỞ RỘNG của f233a4b1]` (id:`4643b245` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t5`])
    **Câu hỏi:** Một ứng dụng chat trên máy A gửi tin nhắn tới máy B. Xét một tầng $N$ bất kỳ trong quá trình này, nhận định nào mô tả đúng cả đường đi thực tế của dữ liệu và quan hệ logic giữa hai máy?
    - A. Dữ liệu của tầng $N$ ở máy A đi trực tiếp theo chiều ngang sang tầng $N$ ở máy B, còn tầng $N-1$ chỉ cung cấp giao diện hiển thị cho người dùng cuối.
    - B. Tầng $N$ ở máy A dùng dịch vụ của tầng $N-1$ để chuyển dữ liệu xuống dưới, nhưng về logic vẫn tuân theo giao thức tầng $N$ với thực thể đồng đẳng ở máy B. ✅
    - C. Tầng $N$ ở máy A phải sử dụng dịch vụ của tầng $N+1$ trước, vì tầng phía trên luôn chịu trách nhiệm đóng gói dữ liệu và truyền tín hiệu qua môi trường vật lý.
    - D. Hai thực thể tầng $N$ chỉ cần có cùng giao diện nội bộ với tầng kề là đủ, không cần thống nhất định dạng dữ liệu hay quy tắc trao đổi giữa hai máy.
    - *Giải thích:* Đáp án đúng: Đúng vì kết hợp đúng quan hệ dịch vụ theo chiều dọc và giao thức đồng đẳng theo chiều ngang.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t01__p6` (2 đại diện + 2 mở rộng)

Giao thức không chỉ quy định khuôn dạng thông điệp mà còn quy định **hành động phải thực hiện khi gửi, nhận hoặc xảy ra một sự kiện liên quan**, chẳng hạn cách phản hồi, truyền lại hay chuyển trạng thái. Trong kiến trúc phân tầng, giao thức ở tầng trên **sử dụng dịch vụ do tầng dưới cung cấp** thông qua giao diện dịch vụ, thay vì phải biết chi tiết cách tầng dưới triển khai dịch vụ đó.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:8bb27e53` — Phát biểu nào SAI về giao thức truyền thông mạng?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8bb27e53]` `id:8878c0dc` — Một máy trạm gửi yêu cầu tới máy chủ web rồi nhận phản hồi. Nhận định nào sau đây mô tả đúng vai trò của giao thức tron…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:f95501a8` — Trong định nghĩa giao thức mạng, thành phần 'Ngữ nghĩa' (Semantics) quy định điều gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của f95501a8]` `id:badf73d3` — Trong 3 yếu tố cấu thành một giao thức mạng, thành phần **Cú pháp (Syntax)** và **Định thời (Timing)** lần lượt quy địn…

### `[t6]` Bẫy thi thường gặp — `mmt_ch1_t01__t6` (1 đại diện + 1 mở rộng)

Đọc kỹ ngữ cảnh câu hỏi 3 thành phần giao thức: nếu phương án ghi *Mục đích, Cú pháp, Hoạt động* là bám sát nguyên văn Giáo trình MMT.pdf tr. 53; nếu ghi *Cú pháp, Ngữ nghĩa, Định thời* là theo chuẩn Forouzan gốc.

- `[ĐẠI DIỆN]` (id:`dd07c5bc` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
  **Câu hỏi:** Theo Giáo trình Mạng máy tính (`MMT.pdf`, Mục 2.1), một giao thức mạng được đặc trưng bởi ba thành phần cơ bản nào sau đây?
  - A. Băng thông (Bandwidth), Độ trễ (Delay) và Thông lượng (Throughput).
  - B. Mục đích (Objective), Cú pháp (Syntax) và Hoạt động (Behavior). ✅
  - C. Địa chỉ vật lý (MAC), Địa chỉ logic (IP) và Số hiệu cổng (Port).
  - D. Máy khách (Client), Máy chủ (Server) và Bộ định tuyến (Router).
  - *Giải thích:* Đáp án đúng: Cần đọc kỹ hệ quy chiếu đề bài: Giáo trình MMT.pdf (tr. 53) định nghĩa 3 thành phần giao thức là Mục đích, Cú pháp và Hoạt động (hướng kết nối hoặc không kết nối), khác với bộ thuật ngữ Cú pháp, Ngữ nghĩa, Định thời theo sách Forouzan gốc. | Cần đọc kỹ hệ quy chiếu đề bài: Giáo trình MMT.pdf (tr. 53) định nghĩa 3 thành phần giao thức là Mục đích, Cú pháp và Hoạt động (hướng kết nối hoặc không kết nối), khác với bộ thuật ngữ Cú pháp,…
  - `[MỞ RỘNG của dd07c5bc]` (id:`4aae93a2` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Một kỹ sư mô tả giao thức mới như sau: nó phục vụ việc đồng bộ dữ liệu, gói tin gồm trường loại và số thứ tự theo định dạng cố định, khi nhận trùng số thứ tự thì bỏ qua và gửi lại xác nhận. Cách mô tả này đang nêu đúng ba thành phần nào của giao thức?
    - A. Thông lượng, độ trễ và tỉ lệ mất gói của đường truyền dữ liệu
    - B. Địa chỉ MAC, địa chỉ IP và số cổng của hai đầu liên lạc
    - C. Mục đích, cú pháp và hoạt động của quá trình trao đổi thông tin ✅
    - D. Máy khách, máy chủ và bộ định tuyến tham gia quá trình truyền tin
    - *Giải thích:* Đáp án đúng: Đúng, vì ba chi tiết lần lượt thể hiện mục đích, cú pháp và hoạt động.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch1_t01__p7` (1 đại diện + 1 mở rộng)

**Cơ cấu tổ chức Internet mở rộng (MMT.pdf tr. 33, 79–81):** **IAB** (Ủy ban Kiến trúc Internet) giám sát hai nhánh gồm **IETF** (kỹ thuật ngắn/trung hạn, ban hành RFC dưới sự điều hành của IESG) và **IRTF** (nghiên cứu dài hạn dưới IRSG); tổ chức **W3C** (do Tim Berners-Lee sáng lập) chuẩn hóa các công nghệ Web như HTML.

- `[ĐẠI DIỆN]` (id:`767ac16a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Theo cơ cấu tổ chức chuẩn hóa Internet trong `MMT.pdf`, vai trò tương ứng của **IAB**, **IRTF** và **W3C** là gì?
  - A. IAB giám sát IETF và IRTF; IRTF phụ trách nghiên cứu dài hạn; W3C chuẩn hóa các công nghệ Web như HTML. ✅
  - B. IAB chuẩn hóa cáp mạng LAN; IRTF cấp phát tên miền gốc; W3C ban hành toàn bộ bộ giao thức định tuyến IP.
  - C. IRTF giám sát IAB và IETF; IAB phụ trách nghiên cứu dài hạn; W3C quản lý dải địa chỉ IPv4 toàn cầu.
  - D. W3C giám sát IETF và IRTF; IAB chuẩn hóa mô hình OSI 7 tầng; IRTF điều hành hệ thống chứng chỉ số CA.
  - *Giải thích:* Đáp án đúng: Theo MMT.pdf (tr. 33, 79–81), IAB giám sát hai nhánh là IETF (kỹ thuật ngắn/trung hạn, ban hành RFC dưới IESG) và IRTF (nghiên cứu dài hạn dưới IRSG); W3C chuẩn hóa công nghệ Web. | Theo MMT.pdf (tr. 33, 79–81), IAB giám sát hai nhánh là IETF (kỹ thuật ngắn/trung hạn, ban hành RFC dưới IESG) và IRTF (nghiên cứu dài hạn dưới IRSG); W3C chuẩn hóa công nghệ Web.
  - `[MỞ RỘNG của 767ac16a]` (id:`aa4649e3` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một nhóm kỹ sư cần thực hiện ba việc: định hướng kiến trúc và giám sát hoạt động của IETF/IRTF, nghiên cứu dài hạn về kiến trúc Internet tương lai, và chuẩn hóa tính năng mới cho HTML. Thứ tự tổ chức phù hợp nhất cho ba việc này là gì?
    - A. IAB phụ trách việc thứ nhất, IRTF phụ trách việc thứ hai, W3C phụ trách việc thứ ba. ✅
    - B. IRTF phụ trách việc thứ nhất, W3C phụ trách việc thứ hai, IAB phụ trách việc thứ ba.
    - C. W3C phụ trách việc thứ nhất, IAB phụ trách việc thứ hai, IRTF phụ trách việc thứ ba.
    - D. IAB phụ trách việc thứ nhất, W3C phụ trách việc thứ hai, IRTF phụ trách việc thứ ba.
    - *Giải thích:* Đáp án đúng: Đúng: khớp vai trò giám sát của IAB, nghiên cứu dài hạn của IRTF và chuẩn hóa Web của W3C.

---

## 1.2. Phân loại mạng và topology

- **`topic_id`:** `mmt_ch1_t02` · **`topic` (tên chuẩn DB):** `Phân loại mạng và topology` · **Blocks:** 12

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t02__f1` (7 đại diện + 10 mở rộng)

**Số liên kết song công trong Full Mesh có $N$ nút:** $E = \frac{N(N - 1)}{2}$ (mỗi nút cần $N - 1$ cổng I/O).

| Topology | Ưu điểm nổi bật | Nhược điểm / Điểm yếu | Chi phí & Độ tin cậy |
| --- | --- | --- | --- |
| **Bus** | Ít cáp, dễ lắp đặt mạng nhỏ | Đứt cáp trục sập toàn mạng, khó dò lỗi | Thấp / Thấp |
| **Ring** | Không va chạm kiểu Bus, truyền đều | Hỏng 1 nút/cáp có thể gián đoạn cả vòng | Thấp–TB / Trung bình |
| **Star** | Dễ thêm/bớt máy, hỏng 1 dây không ảnh hưởng nút khác | Hỏng thiết bị trung tâm sập toàn mạng | Trung bình / Khá cao |
| **Mesh** | Nhiều đường dự phòng, bảo mật & chịu lỗi tốt nhất | Rất tốn cáp và cổng giao tiếp | Rất cao / Cao nhất |
| **Hybrid** | Linh hoạt kết hợp ưu điểm nhiều topo theo từng phòng ban | Thiết kế, bảo trì và chi phí phức tạp | Cao / Cao |
| **Tree** | Phân cấp rõ ràng, dễ mở rộng và khoanh vùng lỗi theo nhánh | Hỏng nút gốc/nút cấp cao làm mất kết nối cây con phía dưới | Trung bình–Cao / Khá cao |

| Topo ($n$ thiết bị) | Số đường cáp / liên kết chính | Hỏng 1 cáp nhánh / 1 trạm | Hỏng đường trục / trung tâm |
| --- | --- | --- | --- |
| **Full Mesh** | $\frac{n(n-1)}{2}$ (mỗi nút $n-1$ cổng) | Mạng vẫn hoạt động | Không có điểm lỗi đơn |
| **Star** | $n$ dây nối vào trung tâm | Chỉ mất trạm đó | Sập toàn mạng |
| **Bus** | $1$ cáp trục + $n$ cáp nhánh (drop line) | Hỏng 1 trạm không sập mạng | Đứt cáp trục $\rightarrow$ sập toàn mạng |
| **Ring** | $n$ đoạn cáp (qua $n$ Repeater) | Vòng đơn bị gián đoạn toàn vòng | Đứt vòng $\rightarrow$ sập toàn mạng |

- `[ĐẠI DIỆN]` (id:`0813526f` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một mạng Full Mesh có $N=6$ nút, mỗi cặp nút có một liên kết song công. Cần bao nhiêu liên kết?
  - A. $6$ liên kết
  - B. $12$ liên kết
  - C. $15$ liên kết ✅
  - D. $30$ liên kết
  - *Giải thích:* Đáp án đúng: Đúng. Số cặp nút là $E=\frac{N(N-1)}{2}=\frac{6\times5}{2}=15$ liên kết song công.
  - `[MỞ RỘNG của 0813526f]` (id:`89608bd0` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một mạng Full Mesh gồm $N=8$ nút; giữa mỗi cặp nút có đúng một liên kết song công. Tổng số liên kết cần thiết là bao nhiêu?
    - A. $14$ liên kết
    - B. $28$ liên kết ✅
    - C. $56$ liên kết
    - D. $64$ liên kết
    - *Giải thích:* Đáp án đúng: Đúng vì $\frac{8\times7}{2}=28$ liên kết.
  - `[MỞ RỘNG của 0813526f]` (id:`a6b3b58f` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Để kết nối $12$ thiết bị theo topology Full Mesh, sao cho mọi cặp thiết bị đều có một liên kết song công riêng, cần lắp đặt bao nhiêu liên kết?
    - A. $11$ liên kết
    - B. $22$ liên kết
    - C. $132$ liên kết
    - D. $66$ liên kết ✅
    - *Giải thích:* Đáp án đúng: Đúng vì $\frac{12\times11}{2}=66$ liên kết.
- `[ĐẠI DIỆN]` (id:`670b05ba` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
  **Câu hỏi:** Ưu điểm lớn nhất của topology Tree trong mạng tổ chức nhiều cấp là gì?
  - A. Dễ thêm nhánh theo phân cấp và khoanh vùng lỗi theo từng nhánh của cây. ✅
  - B. Không phụ thuộc nút gốc hay liên kết trục khi một nút cấp cao của cây bị hỏng.
  - C. Các nút nối trực tiếp với nhau như trong lưới toàn phần.
  - D. Không cần cáp giữa các cấp vì dữ liệu tự lan truyền qua không khí.
  - *Giải thích:* Đáp án đúng: Đúng. Tree tổ chức theo phân cấp gốc–nhánh–lá nên dễ mở rộng thêm nhánh theo từng cấp và cô lập sự cố trong phạm vi nhánh bị lỗi.
  - `[MỞ RỘNG của 670b05ba]` (id:`70f5ebc1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`, `t4`])
    **Câu hỏi:** Một trường có switch trung tâm nối tới switch từng tòa nhà, mỗi tòa nhà lại nối tới switch từng phòng. Khi cáp từ trung tâm tới một tòa nhà bị đứt, hiện tượng nào đúng nhất?
    - A. Toàn bộ các tòa nhà đều mất kết nối vì mọi lưu lượng phải đi qua tòa nhà bị đứt cáp.
    - B. Chỉ tòa nhà đó mất kết nối tới phần còn lại, các tòa khác vẫn hoạt động bình thường. ✅
    - C. Các phòng trong tòa nhà đó vẫn liên lạc được với máy chủ đặt ở tòa nhà khác như cũ.
    - D. Mạng tự chuyển thành lưới toàn phần để các tòa nhà nối trực tiếp với nhau không qua trung tâm.
    - *Giải thích:* Đáp án đúng: Đúng, lỗi được khoanh vùng trong nhánh tòa nhà bị mất liên kết lên trung tâm.
  - `[MỞ RỘNG của 670b05ba]` (id:`fc2571a9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`, `t4`])
    **Câu hỏi:** Trong topology Tree, rủi ro lớn nhất khi switch ở cấp trên cùng (nút gốc) bị hỏng là gì?
    - A. Chỉ một máy trạm ở lá cây bị ảnh hưởng, các nhánh còn lại vẫn trao đổi dữ liệu bình thường.
    - B. Dữ liệu tự tìm đường vòng qua các lá cây khác mà không cần thêm liên kết dự phòng nào.
    - C. Mọi nhánh phụ thuộc vào nút gốc đều mất đường kết nối tới nhau và tới mạng bên ngoài. ✅
    - D. Các switch cấp dưới tự động trở thành nút gốc mới và duy trì toàn bộ cấu trúc phân cấp cũ.
    - *Giải thích:* Đáp án đúng: Đúng, đây là điểm lỗi tập trung tại nút gốc của cấu trúc cây.
- `[ĐẠI DIỆN]` (id:`aa5118b3` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một mạng lưới đầy đủ (Full Mesh) gồm 7 nút nối bằng liên kết song công điểm–điểm cần tổng cộng bao nhiêu liên kết?
  - A. 21 liên kết. ✅
  - B. 42 liên kết.
  - C. 14 liên kết.
  - D. 49 liên kết.
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi nút nối với 6 nút còn lại, nhưng mỗi liên kết song công được tính hai lần nên $E=\frac{N(N-1)}{2}=\frac{7\times6}{2}=21$.
  - `[MỞ RỘNG của aa5118b3]` (id:`471f2554` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một mạng lưới đầy đủ (Full Mesh) dùng các liên kết song công điểm–điểm có tổng cộng 55 liên kết. Mạng này gồm bao nhiêu nút?
    - A. 10 nút.
    - B. 11 nút. ✅
    - C. 12 nút.
    - D. 20 nút.
    - *Giải thích:* Đáp án đúng: Đúng: 11 nút cần $\frac{11\times10}{2}=55$ liên kết.
- `[ĐẠI DIỆN]` (id:`ba78b4ab` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Trong một phòng thực hành, mỗi máy tính được nối bằng một cáp riêng tới switch đặt ở trung tâm; một cáp nhánh bị đứt chỉ làm máy tương ứng mất kết nối. Đây là topology nào?
  - A. Topology hình bus (Bus)
  - B. Topology hình vòng (Ring)
  - C. Topology lưới đầy đủ (Mesh)
  - D. Topology hình sao (Star) ✅
  - *Giải thích:* Đáp án đúng: Đúng: các nút nối riêng về thiết bị trung tâm tạo thành hình sao.
- `[ĐẠI DIỆN]` (id:`cdfb2740` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Trong một mạng hình sao, mỗi PC nối bằng một cáp riêng tới switch trung tâm. Nếu chỉ cáp nối của PC A bị đứt và các thiết bị khác vẫn hoạt động bình thường, ảnh hưởng trực tiếp là gì?
  - A. Switch bắt buộc ngừng hoạt động trên mọi cổng.
  - B. PC A mất kết nối tới switch; các PC khác vẫn có thể trao đổi với nhau. ✅
  - C. Mạng tự chuyển thành cấu trúc vòng.
  - D. Tất cả PC đều mất kết nối vì cùng dùng một cáp trục.
  - *Giải thích:* Đáp án đúng: Đúng: Topology Star cô lập lỗi theo từng nhánh; chỉ PC A bị tách khỏi mạng, các PC khác vẫn giao tiếp qua switch.
  - `[MỞ RỘNG của cdfb2740]` (id:`a6e2fa88` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một văn phòng đang dùng mạng hình sao với switch trung tâm còn cổng trống. Khi cần bổ sung một PC mới mà không làm gián đoạn các PC hiện có, cách thực hiện đúng là gì?
    - A. Dừng toàn bộ mạng rồi nối lại mọi PC vào một cáp trục chung duy nhất.
    - B. Nối PC mới bằng một cáp riêng tới cổng trống của switch trung tâm. ✅
    - C. Cắt cáp của PC kề bên rồi chèn PC mới vào giữa hai PC đó.
    - D. Nối PC mới vào cáp của một PC khác mà không cần sử dụng switch.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi PC trong mạng hình sao có liên kết riêng tới switch trung tâm.
  - `[MỞ RỘNG của cdfb2740]` (id:`d7020344` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một phòng thực hành có 20 PC, mỗi PC nối bằng cáp riêng tới cùng một switch trung tâm. Switch bị mất nguồn trong khi toàn bộ cáp và PC vẫn bình thường. Ảnh hưởng trực tiếp là gì?
    - A. Chỉ PC gần switch nhất mất kết nối, các PC còn lại vẫn trao đổi trực tiếp.
    - B. Các PC tự kết nối thành vòng qua cáp của nhau để duy trì trao đổi dữ liệu.
    - C. Toàn bộ PC mất khả năng trao đổi qua mạng vì mất thiết bị trung tâm chung. ✅
    - D. Chỉ máy chủ mất kết nối, các PC vẫn trao đổi nhờ cáp nối riêng từng máy.
    - *Giải thích:* Đáp án đúng: Đúng: switch là điểm kết nối trung tâm nên sự cố của nó ảnh hưởng toàn bộ mạng hình sao.
- `[ĐẠI DIỆN]` (id:`e69e7718` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Ưu điểm lớn nhất của topology Mesh trong mạng xương sống là gì?
  - A. Tiết kiệm tối đa cáp, cổng kết nối và công sức cấu hình khi triển khai ban đầu.
  - B. Có nhiều đường dự phòng nên vẫn liên lạc được khi một liên kết hoặc nút hỏng. ✅
  - C. Không cần thuật toán chọn đường vì gói tự biết tuyến ngắn nhất tới đích.
  - D. Mỗi nút chỉ cần một dây nối bất kể số nút còn lại trong mạng lưới.
  - *Giải thích:* Đáp án đúng: Đúng: nhiều đường dự phòng giúp Mesh duy trì liên lạc khi một liên kết hoặc nút gặp sự cố, cho độ chịu lỗi cao.
  - `[MỞ RỘNG của e69e7718]` (id:`7a1e59f1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Khi số nút trong một mạng Mesh đầy đủ tăng lên đáng kể, nhược điểm nào trở nên nghiêm trọng nhất đối với việc triển khai và vận hành?
    - A. Mỗi nút phải chờ toàn bộ mạng rảnh mới được phép bắt đầu truyền dữ liệu đi.
    - B. Dữ liệu bắt buộc đi qua một máy chủ trung tâm nên dễ gây tắc nghẽn tại điểm này.
    - C. Số liên kết, cổng kết nối và công việc cấu hình tăng nhanh theo số lượng nút. ✅
    - D. Một nút hỏng sẽ làm mất toàn bộ kết nối giữa tất cả các nút còn lại trong mạng.
    - *Giải thích:* Đáp án đúng: Đúng: số liên kết tăng gần theo bình phương số nút, gây tốn kém và phức tạp.
  - `[MỞ RỘNG của e69e7718]` (id:`b2871479` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một mạng xương sống nối các tòa nhà bằng nhiều bộ định tuyến, yêu cầu khi một tuyến cáp quang bị đứt thì lưu lượng vẫn được chuyển qua tuyến khác mà không mất kết nối. Topology nào đáp ứng tốt nhất yêu cầu này?
    - A. Topology Bus dùng một trục cáp chung cho mọi nút trong toàn bộ mạng xương sống.
    - B. Topology Mesh tạo nhiều đường liên kết dự phòng giữa các nút để chuyển hướng lưu lượng. ✅
    - C. Topology Ring nối các nút thành vòng kín và chỉ truyền dữ liệu theo một chiều cố định.
    - D. Topology Star nối mọi nút về một thiết bị trung tâm duy nhất để tập trung quản lý.
    - *Giải thích:* Đáp án đúng: Đúng: nhiều đường dự phòng giúp mạng duy trì liên lạc khi xảy ra sự cố.
- `[ĐẠI DIỆN]` (id:`fd310ba9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Nhược điểm lớn nhất của topology vòng đơn khi một trạm hoặc đoạn cáp hỏng là gì?
  - A. Vòng truyền một chiều bị đứt, làm gián đoạn liên lạc và khó thêm/bớt trạm. ✅
  - B. Hai đầu vòng phải lắp điện trở đầu cuối để triệt tiêu phản xạ trên cáp trục.
  - C. Số cáp tăng theo $n(n-1)/2$, nhiều hơn cả mạng lưới toàn phần cùng số nút.
  - D. Hub trung tâm nhân bản gói vô hạn, gây bão quảng bá khắp mạng LAN.
  - *Giải thích:* Đáp án đúng: Đúng: vòng đơn không có đường dự phòng, nên một điểm hỏng có thể cắt vòng và làm gián đoạn liên lạc toàn mạng.
  - `[MỞ RỘNG của fd310ba9]` (id:`5ebb3c40` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một hệ thống điều khiển yêu cầu mọi cặp nút có đường riêng để một liên kết hỏng không cô lập nút nào. Khi tăng từ 6 lên 10 nút trong mesh toàn phần, nhận định nào đúng?
    - A. Tăng từ 15 lên 25 liên kết, vì mỗi nút mới chỉ cần nối tới một thiết bị trung tâm.
    - B. Tăng từ 15 lên 20 liên kết, vì các nút chỉ cần nối tiếp thành một vòng kín duy nhất.
    - C. Tăng từ 15 lên 45 liên kết, vì mỗi cặp nút đều cần một đường truyền riêng trực tiếp. ✅
    - D. Tăng từ 15 lên 90 liên kết, vì mỗi liên kết giữa hai nút phải tính hai chiều riêng biệt.
    - *Giải thích:* Đáp án đúng: Đúng: áp dụng $n(n-1)/2$ cho $n=6$ và $n=10$ được $15$ và $45$ liên kết.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t02__p1` (4 đại diện + 7 mở rộng)

Phân loại theo phạm vi địa lý: PAN (Personal Area Network — mạng cá nhân vài mét như Bluetooth/đồng hồ thông minh), LAN (cục bộ tòa nhà/cơ quan), MAN (đô thị thành phố), WAN (diện rộng liên tỉnh/quốc gia).

- `[ĐẠI DIỆN]` (id:`016b3757` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một mạng kết nối các máy tính trong phạm vi một tòa nhà văn phòng hoặc khuôn viên trường học thường được xếp vào loại mạng nào?
  - A. LAN (Local Area Network). ✅
  - B. WAN (Wide Area Network).
  - C. PAN (Personal Area Network).
  - D. MAN (Metropolitan Area Network).
  - *Giải thích:* Đáp án đúng: Đúng. LAN là mạng cục bộ, phạm vi điển hình là một phòng, tòa nhà hoặc khuôn viên cơ quan/trường học.
  - `[MỞ RỘNG của 016b3757]` (id:`78552b85` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một học viện kết nối các phòng máy, thư viện và ký túc xá trong cùng khuôn viên rộng khoảng 800 m bằng cáp Ethernet và Wi-Fi. Mạng này thuộc loại nào?
    - A. PAN (Personal Area Network)
    - B. MAN (Metropolitan Area Network)
    - C. LAN (Local Area Network) ✅
    - D. WAN (Wide Area Network)
    - *Giải thích:* Đáp án đúng: Đúng: LAN bao phủ phạm vi cục bộ như tòa nhà hoặc khuôn viên.
  - `[MỞ RỘNG của 016b3757]` (id:`ba85d0e7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một nhà cung cấp triển khai hạ tầng kết nối nhiều cơ quan, trường học và doanh nghiệp trong phạm vi một thành phố, thường được xếp vào loại mạng nào?
    - A. PAN (Personal Area Network).
    - B. LAN (Local Area Network).
    - C. MAN (Metropolitan Area Network). ✅
    - D. WAN (Wide Area Network).
    - *Giải thích:* Đáp án đúng: Đúng: MAN bao phủ phạm vi một thành phố hoặc đô thị.
- `[ĐẠI DIỆN]` (id:`30fb89d4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một doanh nghiệp có nhiều chi nhánh muốn kết nối mạng nội bộ an toàn qua hạ tầng Internet công cộng mà không tốn chi phí thuê đường riêng vật lý. Giải pháp mạng phù hợp nhất là gì?
  - A. Mạng cá nhân PAN (Bluetooth).
  - B. Mạng riêng ảo VPN (Virtual Private Network). ✅
  - C. Mạng hình tuyến Bus dùng cáp đồng trục.
  - D. Mạng nội bộ không dây Ad-hoc.
  - *Giải thích:* Đáp án đúng: Đúng: VPN thiết lập đường hầm logic được mã hóa trên nền Internet công cộng giúp kết nối an toàn các chi nhánh doanh nghiệp.
  - `[MỞ RỘNG của 30fb89d4]` (id:`61008a4d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nhân viên làm việc tại nhà cần truy cập máy chủ tệp nội bộ qua Internet, với dữ liệu được mã hóa như đang kết nối trực tiếp vào mạng của công ty. Giải pháp phù hợp nhất là gì?
    - A. Thiết lập mạng đô thị MAN để nối các tòa nhà trong thành phố.
    - B. Dùng mạng cá nhân PAN để kết nối thiết bị quanh một người dùng.
    - C. Thiết lập mạng riêng ảo VPN để mã hóa lưu lượng qua Internet. ✅
    - D. Dùng mạng hình tuyến Bus để các máy chia sẻ một cáp truyền chung.
    - *Giải thích:* Đáp án đúng: Đúng. VPN mã hóa và đóng gói lưu lượng, tạo đường hầm an toàn qua Internet.
  - `[MỞ RỘNG của 30fb89d4]` (id:`a4332c5d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Hai chi nhánh muốn trao đổi dữ liệu nội bộ qua Internet như trên một mạng riêng mà không thuê đường truyền vật lý riêng. Kỹ thuật cốt lõi giúp VPN thực hiện điều này là gì?
    - A. Cấp phát địa chỉ IP động cho các máy trạm trong mạng nội bộ.
    - B. Chia một switch vật lý thành nhiều miền quảng bá logic riêng.
    - C. Dịch địa chỉ IP riêng thành địa chỉ IP công cộng khi ra Internet.
    - D. Tạo đường hầm mã hóa để đóng gói lưu lượng truyền qua Internet. ✅
    - *Giải thích:* Đáp án đúng: Đúng. Đường hầm mã hóa là cơ chế cốt lõi để VPN truyền dữ liệu nội bộ qua Internet.
- `[ĐẠI DIỆN]` (id:`bc8f8f05` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Tiêu chí căn bản nhất để phân biệt LAN, MAN và WAN là gì?
  - A. Phiên bản địa chỉ IP mà các gói tin trong mạng sử dụng.
  - B. Quyền sở hữu và cách quản trị hạ tầng của tổ chức vận hành.
  - C. Công nghệ truyền dẫn và cấu trúc liên kết giữa các nút mạng.
  - D. Phạm vi địa lý và khoảng cách kết nối mà mạng bao phủ. ✅
  - *Giải thích:* Đáp án đúng: Đúng: LAN bao phủ khu vực cục bộ, MAN bao phủ đô thị và WAN bao phủ khoảng cách lớn như liên tỉnh hoặc quốc gia.
  - `[MỞ RỘNG của bc8f8f05]` (id:`42cd9749` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một trường đại học kết nối các tòa nhà giảng đường, thư viện và ký túc xá nằm rải rác trong cùng một thành phố bằng cáp quang đô thị. Mạng này được phân loại là gì?
    - A. Mạng PAN, vì các thiết bị chỉ kết nối trong phạm vi cá nhân rất nhỏ.
    - B. Mạng MAN, vì mạng bao phủ phạm vi một đô thị hoặc thành phố. ✅
    - C. Mạng LAN, vì mọi thiết bị đều thuộc cùng một tổ chức quản lý.
    - D. Mạng WAN, vì cáp quang luôn được dùng cho kết nối đường dài.
    - *Giải thích:* Đáp án đúng: Đúng: phạm vi thành phố là đặc trưng của MAN.
- `[ĐẠI DIỆN]` (id:`de93c561` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một mạng không dây kết nối điện thoại thông minh, tai nghe Bluetooth và đồng hồ đeo tay trong phạm vi vài mét quanh người dùng thuộc loại mạng nào?
  - A. PAN (Personal Area Network). ✅
  - B. LAN (Local Area Network).
  - C. MAN (Metropolitan Area Network).
  - D. WAN (Wide Area Network).
  - *Giải thích:* Đáp án đúng: Đúng: PAN là mạng cá nhân phạm vi vài mét, điển hình là kết nối Bluetooth giữa điện thoại, tai nghe và đồng hồ thông minh.
  - `[MỞ RỘNG của de93c561]` (id:`e258e1e1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một doanh nghiệp kết nối trụ sở tại Hà Nội với các chi nhánh tại Đà Nẵng và Thành phố Hồ Chí Minh bằng đường truyền thuê riêng. Đây là loại mạng nào?
    - A. Mạng đô thị (MAN)
    - B. Mạng diện rộng (WAN) ✅
    - C. Mạng cá nhân (PAN)
    - D. Mạng cục bộ (LAN)
    - *Giải thích:* Đáp án đúng: Đúng. WAN kết nối các mạng ở khoảng cách địa lý lớn như liên tỉnh hoặc liên quốc gia.
  - `[MỞ RỘNG của de93c561]` (id:`fdfd6494` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một nhà mạng dùng cáp quang để kết nối mạng nội bộ của nhiều trường học phân bố khắp một thành phố. Mạng kết nối này thuộc loại nào?
    - A. Mạng cục bộ (LAN)
    - B. Mạng cá nhân (PAN)
    - C. Mạng đô thị (MAN) ✅
    - D. Mạng diện rộng (WAN)
    - *Giải thích:* Đáp án đúng: Đúng. MAN kết nối các mạng trong phạm vi một đô thị hoặc thành phố.

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t02__t1` (2 đại diện + 3 mở rộng)

Quên chia 2 trong công thức Full Mesh (nhầm $N(N-1)$ với $N(N-1)/2$ khi đề nêu liên kết song công).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:0813526f` — Một mạng Full Mesh có $N=6$ nút, mỗi cặp nút có một liên kết song công. Cần bao nhiêu liên kết?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 0813526f]` `id:89608bd0` — Một mạng Full Mesh gồm $N=8$ nút; giữa mỗi cặp nút có đúng một liên kết song công. Tổng số liên kết cần thiết là bao nh…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 0813526f]` `id:a6b3b58f` — Để kết nối $12$ thiết bị theo topology Full Mesh, sao cho mọi cặp thiết bị đều có một liên kết song công riêng, cần lắp…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:aa5118b3` — Một mạng lưới đầy đủ (Full Mesh) gồm 7 nút nối bằng liên kết song công điểm–điểm cần tổng cộng bao nhiêu liên kết?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của aa5118b3]` `id:471f2554` — Một mạng lưới đầy đủ (Full Mesh) dùng các liên kết song công điểm–điểm có tổng cộng 55 liên kết. Mạng này gồm bao nhiêu…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t02__p2` (1 đại diện + 3 mở rộng)

Hệ thống phân tán (Distributed System) là tập hợp nhiều máy tính độc lập phối hợp qua mạng nhưng hiển thị trước người dùng như một hệ thống thống nhất, giúp chia sẻ tài nguyên và tăng độ chịu lỗi. Mạng doanh nghiệp (Enterprise Network) kết nối nội bộ các phòng ban/chi nhánh (Intranet/Extranet) và thường dùng VPN (Virtual Private Network) để tạo đường hầm riêng an toàn qua hạ tầng Internet công cộng.

- `[ĐẠI DIỆN]` (id:`aee61166` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Phát biểu nào mô tả chính xác nhất đặc điểm cốt lõi của một hệ thống phân tán (Distributed System)?
  - A. Nhiều máy tính độc lập phối hợp qua mạng nhưng hiển thị như một hệ thống thống nhất. ✅
  - B. Toàn bộ xử lý và lưu trữ đều dồn duy nhất vào một máy tính lớn không kết nối mạng.
  - C. Mọi thiết bị phải nối trực tiếp vào cùng một sợi cáp đồng trục duy nhất.
  - D. Chỉ cho phép một người dùng truy cập tài nguyên tại mỗi thời điểm nhất định.
  - *Giải thích:* Đáp án đúng: Đúng: Các máy độc lập phối hợp qua mạng, trong khi người dùng nhìn thấy chúng như một hệ thống thống nhất duy nhất.
  - `[MỞ RỘNG của aee61166]` (id:`af9d5cf0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong một hệ thống đặt vé, nhiều nút độc lập cùng chia sẻ dữ liệu ghế; một nút ngừng hoạt động nhưng dịch vụ vẫn tiếp tục qua các nút còn lại. Nhận định nào đúng nhất về hệ thống này?
    - A. Hệ thống chỉ là một máy đơn lẻ vì người dùng nhìn thấy một giao diện duy nhất.
    - B. Các nút độc lập phối hợp qua mạng để tạo thành một dịch vụ thống nhất, bền vững. ✅
    - C. Mỗi nút hoạt động hoàn toàn tách biệt và không cần trao đổi thông tin với nút khác.
    - D. Người dùng phải kết nối lần lượt tới từng nút để hoàn thành một lần đặt vé duy nhất.
    - *Giải thích:* Đáp án đúng: Đúng: các nút độc lập phối hợp qua mạng để tạo thành một dịch vụ thống nhất.
  - `[MỞ RỘNG của aee61166]` (id:`df52cc48` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một dịch vụ ngân hàng chạy trên nhiều máy chủ tại Hà Nội, Đà Nẵng và TP.HCM; khách hàng chỉ đăng nhập một lần và sử dụng như một hệ thống duy nhất. Đặc điểm nào làm đây là hệ thống phân tán?
    - A. Các máy chủ phải dùng chung một hệ điều hành và đặt trong cùng một phòng máy.
    - B. Mọi giao dịch đều được xử lý tập trung trên một máy chủ chính duy nhất.
    - C. Nhiều máy độc lập phối hợp qua mạng, che giấu sự phân tán khỏi người dùng. ✅
    - D. Khách hàng phải tự chọn máy chủ cụ thể cho từng giao dịch cần thực hiện.
    - *Giải thích:* Đáp án đúng: Đúng: nhiều nút độc lập phối hợp qua mạng và ẩn sự phân tán khỏi người dùng.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 30fb89d4]` (id:`2a71aef7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** **VPN** giải quyết nhu cầu kết nối chi nhánh của doanh nghiệp thế nào?
    - A. Tạo đường cáp quang vật lý riêng miễn phí qua Internet để mọi chi nhánh dùng chung một switch.
    - B. Tắt TCP/UDP giữa các chi nhánh và thay bằng địa chỉ MAC để gói tin không cần định tuyến IP.
    - C. Tạo đường hầm mã hóa/xác thực qua mạng công cộng để mở rộng mạng riêng với chi phí thấp hơn thuê riêng. ✅
    - D. Thay thế switch trong từng chi nhánh bằng một máy chủ DNS dùng chung cho toàn doanh nghiệp.
    - *Giải thích:* Đáp án đúng: VPN tạo đường hầm mã hóa và xác thực (tunneling) qua hạ tầng Internet công cộng, giúp doanh nghiệp mở rộng mạng riêng nối các chi nhánh an toàn với chi phí thấp hơn kênh thuê riêng vật lý. | VPN tạo đường hầm mã hóa và xác thực (tunneling) qua hạ tầng Internet công cộng, giúp doanh nghiệp mở rộng mạng riêng nối các chi nhánh an toàn với chi phí thấp hơn kênh thuê riêng vật lý.

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t02__t2` (3 đại diện + 5 mở rộng)

Nhầm lẫn điểm yếu của Bus (đứt cáp trục chung), Star (hỏng thiết bị trung tâm switch/hub) và Hybrid (khó thiết kế/quản trị do ghép nhiều topo khác nhau).

- `[ĐẠI DIỆN]` (id:`4537c6dc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** Nhược điểm nghiêm trọng nhất của topology Bus dùng một cáp trục chung là gì?
  - A. Cáp trục đứt hoặc đầu kết thúc hỏng có thể làm gián đoạn liên lạc của toàn mạng. ✅
  - B. Dữ liệu phải đi qua máy chủ trung tâm trước khi tới được máy đích trong mạng.
  - C. Chi phí cáp và số cổng lớn hơn các topology khác, kể cả lưới toàn phần.
  - D. Mỗi máy phải có nhiều card mạng để nối đồng thời vào các đoạn của cáp trục chung.
  - *Giải thích:* Đáp án đúng: Đúng. Mọi máy cùng phụ thuộc vào một cáp trục, nên đứt cáp hay hỏng đầu kết thúc là điểm lỗi chung làm gián đoạn toàn mạng.
  - `[MỞ RỘNG của 4537c6dc]` (id:`8502bc3d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Vì sao topology Mesh toàn phần ít được dùng cho mạng LAN có rất nhiều máy, dù khả năng dự phòng đường truyền cao?
    - A. Vì mỗi máy chỉ được phép nối với một máy khác nên không tạo được đường dự phòng.
    - B. Vì số liên kết và cổng cần thiết tăng rất nhanh, làm chi phí và độ phức tạp cao. ✅
    - C. Vì dữ liệu bắt buộc phải đi qua một máy chủ trung tâm trước khi tới máy đích.
    - D. Vì toàn bộ máy phải dùng chung một cáp trục nên dễ xảy ra xung đột tín hiệu.
    - *Giải thích:* Đáp án đúng: Đúng, số liên kết tăng theo bình phương số máy nên tốn kém và khó mở rộng.
- `[ĐẠI DIỆN]` (id:`5f71bed2` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** So sánh nhược điểm chí mạng của topology Bus, Star và nhược điểm chính của Hybrid Topology, nhận định nào sau đây đúng?
  - A. Bus sợ đứt cáp trục, Star sợ hỏng nút trung tâm, Hybrid phức tạp thiết kế và bảo trì. ✅
  - B. Bus tốn nhiều cáp nhất, Star không thêm máy mới được, Hybrid không thể mở rộng.
  - C. Bus không có xung đột, Star đứt 1 dây PC là sập toàn mạng, Hybrid chỉ dùng cáp quang.
  - D. Bus luôn nhanh hơn Mesh, Star luôn rẻ hơn Bus, Hybrid chỉ chạy trong phạm vi PAN.
  - *Giải thích:* Đáp án đúng: Đúng. Bus phụ thuộc cáp trục chung, Star phụ thuộc switch/hub trung tâm, còn Hybrid linh hoạt nhưng thiết kế, chi phí và bảo trì phức tạp do ghép nhiều topo.
  - `[MỞ RỘNG của 5f71bed2]` (id:`356ae81e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một doanh nghiệp có nhiều phòng ban, mỗi phòng dùng topology phù hợp với nhu cầu riêng rồi kết nối thành một mạng chung. Vì sao mô hình này được chọn và phải đánh đổi điều gì?
    - A. Vì Hybrid loại bỏ hoàn toàn điểm hỏng đơn lẻ và không cần nhân viên quản trị mạng.
    - B. Vì Hybrid luôn rẻ hơn mọi topology khác và không cần thiết kế trước khi triển khai.
    - C. Vì Hybrid linh hoạt theo từng bộ phận nhưng phức tạp hơn trong thiết kế, vận hành và bảo trì. ✅
    - D. Vì Hybrid chỉ phù hợp với mạng nhỏ và buộc mọi phòng ban dùng cùng một topology.
    - *Giải thích:* Đáp án đúng: Đúng: tính linh hoạt là ưu điểm, còn độ phức tạp là nhược điểm chính của Hybrid.
  - `[MỞ RỘNG của 5f71bed2]` (id:`f2ad0272` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một phòng lab dùng Bus bị cắt cáp trục, một phòng khác dùng Star bị hỏng switch trung tâm, còn mạng Hybrid của tòa nhà gồm nhiều topology khác nhau. Nhận định nào đúng về điểm yếu của ba mô hình này?
    - A. Bus chỉ mất một máy, Star chỉ mất một máy, Hybrid luôn đơn giản nhất khi bảo trì.
    - B. Bus có thể mất liên lạc toàn đoạn, Star có thể tê liệt toàn mạng, Hybrid khó quản trị do kết hợp nhiều topology. ✅
    - C. Bus không bị ảnh hưởng bởi đứt cáp, Star không phụ thuộc thiết bị trung tâm, Hybrid không cần quản trị viên.
    - D. Bus chỉ hỏng khi mọi máy cùng tắt, Star chỉ hỏng khi đứt mọi cáp, Hybrid chỉ dùng được trong mạng cá nhân.
    - *Giải thích:* Đáp án đúng: Đúng: đây là các điểm yếu đặc trưng của Bus, Star và Hybrid.
- `[ĐẠI DIỆN]` (id:`d4bd9f0b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** Trong topology Star, nếu switch trung tâm hỏng hoàn toàn thì điều gì xảy ra?
  - A. Các máy tự nối trực tiếp thành vòng để tiếp tục truyền dữ liệu cho nhau.
  - B. Mạng tự chuyển thành lưới nhờ các liên kết dự phòng giữa các máy trạm.
  - C. Các nút nối vào switch đó mất đường liên lạc qua mạng hình sao này. ✅
  - D. Chỉ máy ở xa switch nhất mất kết nối, các máy còn lại vẫn trao đổi được.
  - *Giải thích:* Đáp án đúng: Đúng: switch trung tâm là điểm lỗi đơn của Star, nên khi nó hỏng, các nút nối vào đó mất đường liên lạc qua mạng.
  - `[MỞ RỘNG của d4bd9f0b]` (id:`76d0c39c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Trong topology Ring đơn không có vòng dự phòng, nếu một nút ngừng chuyển tiếp khung dữ liệu thì điều gì xảy ra?
    - A. Các nút còn lại tự tạo liên kết lưới để bỏ qua nút hỏng và tiếp tục truyền dữ liệu.
    - B. Dữ liệu không thể đi trọn vòng truyền nên việc liên lạc trên vòng bị gián đoạn. ✅
    - C. Chỉ nút nằm ngay phía trước nút hỏng mất kết nối, các nút khác vẫn liên lạc bình thường.
    - D. Thiết bị trung tâm tự định tuyến lại toàn bộ khung dữ liệu qua một đường truyền khác.
    - *Giải thích:* Đáp án đúng: Đúng, vòng truyền bị gián đoạn khi một nút không chuyển tiếp.
  - `[MỞ RỘNG của d4bd9f0b]` (id:`fd226cc8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một công ty dùng topology Star trong từng phòng ban, đồng thời nối các switch của các phòng bằng một vòng backbone. Đây là topology nào?
    - A. Bus thuần túy, vì các phòng ban cùng chia sẻ một đường truyền xương sống chung.
    - B. Mesh đầy đủ, vì mọi máy trạm đều có liên kết trực tiếp với mọi máy trạm khác.
    - C. Hybrid, vì mạng kết hợp topology Star ở các phòng với vòng backbone kết nối chúng. ✅
    - D. Star thuần túy, vì trong mỗi phòng ban các máy đều nối về một switch trung tâm.
    - *Giải thích:* Đáp án đúng: Đúng, đây là sự kết hợp của Star và Ring.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t02__p3` (10 đại diện + 12 mở rộng)

Các topology vật lý cơ bản (cùng với **Tree** ở mục 5 tạo thành 6 topology trọng tâm): Bus (1 cáp trục chung, rẻ nhưng đứt cáp trục là sập toàn mạng), Ring (vòng khép kín, truyền tuần tự qua từng nút), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị và cô lập lỗi từng nhánh nhưng thiết bị trung tâm là điểm lỗi đơn), Mesh (nối đa đường — độ dự phòng cao nhất, chi phí cáp rất lớn), và Hybrid (cấu trúc lai ghép hai hay nhiều topo cơ bản, rất linh hoạt cho doanh nghiệp nhiều phòng ban nhưng chi phí và quản trị phức tạp).

- `[ĐẠI DIỆN]` (id:`331b4841` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `p6`])
  **Câu hỏi:** Trong các topo Bus, Ring, Star và Mesh, topo nào dùng kết nối đa điểm trên một cáp trục chung?
  - A. Topo vòng (Ring), các trạm nối thành vòng bằng liên kết điểm–điểm kề nhau.
  - B. Topo sao (Star), các trạm nối điểm–điểm tới thiết bị trung tâm của mạng.
  - C. Topo lưới (Mesh), các nút nối bằng nhiều liên kết điểm–điểm với nhau.
  - D. Topo tuyến (Bus), nhiều trạm cùng nối vào một cáp trục chính dùng chung. ✅
  - *Giải thích:* Đáp án đúng: Topo Bus sử dụng kết nối đa điểm (Multipoint): nhiều trạm cùng chia sẻ chung một cáp trục chính (backbone) thông qua các cáp nhánh (drop line). | Topo Bus sử dụng kết nối đa điểm (Multipoint): nhiều trạm cùng chia sẻ chung một cáp trục chính (backbone) thông qua các cáp nhánh (drop line).
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:4537c6dc` — Nhược điểm nghiêm trọng nhất của topology Bus dùng một cáp trục chung là gì?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 4537c6dc]` `id:8502bc3d` — Vì sao topology Mesh toàn phần ít được dùng cho mạng LAN có rất nhiều máy, dù khả năng dự phòng đường truyền cao?
- `[ĐẠI DIỆN]` (id:`57a518e5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Một tập đoàn kết hợp topology Star cho từng phòng ban và nối các switch trung tâm theo dạng Ring dự phòng. Cấu trúc toàn mạng được gọi là gì?
  - A. Hybrid Topology (Cấu trúc lai). ✅
  - B. Bus Topology (Cấu trúc tuyến).
  - C. Simple Star Topology (Hình sao đơn).
  - D. Full Mesh Topology (Lưới đầy đủ).
  - *Giải thích:* Đáp án đúng: Đúng. Hybrid là cấu trúc lai ghép từ hai hay nhiều topology cơ bản, ở đây là Star trong từng phòng ban kết hợp Ring ở trục nối các switch.
  - `[MỞ RỘNG của 57a518e5]` (id:`9391f1fe` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một doanh nghiệp muốn mỗi phòng ban tự chọn topology phù hợp với nhu cầu riêng, nhưng vẫn liên kết thành một mạng thống nhất và linh hoạt khi mở rộng. Lựa chọn nào đáp ứng đúng yêu cầu này?
    - A. Chỉ dùng một topology Bus cho mọi phòng ban
    - B. Chỉ dùng một topology Ring cho mọi phòng ban
    - C. Kết hợp nhiều topology thành mạng Hybrid ✅
    - D. Chỉ dùng một topology Star cho mọi phòng ban
    - *Giải thích:* Đáp án đúng: Đúng, Hybrid kết hợp nhiều topology và thường gặp ở tổ chức lớn nhiều phòng ban.
  - `[MỞ RỘNG của 57a518e5]` (id:`f657f9aa` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một bệnh viện có khoa khám bệnh nối máy theo hình sao quanh switch, khoa xét nghiệm dùng vòng Token Ring, hai khu được nối bằng tuyến backbone chung. Toàn bộ mạng thuộc loại topology nào?
    - A. Topology hình cây phân cấp nhiều tầng
    - B. Topology lai kết hợp nhiều dạng khác nhau ✅
    - C. Topology hình sao mở rộng một trung tâm
    - D. Topology lưới đầy đủ giữa mọi nút mạng
    - *Giải thích:* Đáp án đúng: Đúng, vì mạng kết hợp Star và Ring thành một cấu trúc thống nhất.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:5f71bed2` — So sánh nhược điểm chí mạng của topology Bus, Star và nhược điểm chính của Hybrid Topology, nhận định nào sau đây đúng?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 5f71bed2]` `id:356ae81e` — Một doanh nghiệp có nhiều phòng ban, mỗi phòng dùng topology phù hợp với nhu cầu riêng rồi kết nối thành một mạng chung…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 5f71bed2]` `id:f2ad0272` — Một phòng lab dùng Bus bị cắt cáp trục, một phòng khác dùng Star bị hỏng switch trung tâm, còn mạng Hybrid của tòa nhà…
- `[ĐẠI DIỆN]` (id:`b13225f2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong một công ty lớn, mỗi phòng ban dùng topology hình sao quanh switch riêng, còn các switch phòng ban được nối với nhau bằng một vòng backbone. Cấu trúc tổng thể này là topology nào?
  - A. Topology bus, vì mọi nút cùng chia sẻ một đường trục truyền dẫn chung.
  - B. Topology vòng, vì toàn bộ máy tính đều nằm trực tiếp trên một vòng kín.
  - C. Topology hybrid, vì kết hợp topology hình sao với topology vòng backbone. ✅
  - D. Topology hình sao, vì mọi kết nối trong mạng đều quy về một nút trung tâm.
  - *Giải thích:* Đáp án đúng: Đúng: hai kiểu topology khác nhau được kết hợp trong một mạng.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ba78b4ab` — Trong một phòng thực hành, mỗi máy tính được nối bằng một cáp riêng tới switch đặt ở trung tâm; một cáp nhánh bị đứt ch…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cdfb2740` — Trong một mạng hình sao, mỗi PC nối bằng một cáp riêng tới switch trung tâm. Nếu chỉ cáp nối của PC A bị đứt và các thi…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cdfb2740]` `id:a6e2fa88` — Một văn phòng đang dùng mạng hình sao với switch trung tâm còn cổng trống. Khi cần bổ sung một PC mới mà không làm gián…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cdfb2740]` `id:d7020344` — Một phòng thực hành có 20 PC, mỗi PC nối bằng cáp riêng tới cùng một switch trung tâm. Switch bị mất nguồn trong khi to…
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:d4bd9f0b` — Trong topology Star, nếu switch trung tâm hỏng hoàn toàn thì điều gì xảy ra?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của d4bd9f0b]` `id:76d0c39c` — Trong topology Ring đơn không có vòng dự phòng, nếu một nút ngừng chuyển tiếp khung dữ liệu thì điều gì xảy ra?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của d4bd9f0b]` `id:fd226cc8` — Một công ty dùng topology Star trong từng phòng ban, đồng thời nối các switch của các phòng bằng một vòng backbone. Đây…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e69e7718` — Ưu điểm lớn nhất của topology Mesh trong mạng xương sống là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e69e7718]` `id:7a1e59f1` — Khi số nút trong một mạng Mesh đầy đủ tăng lên đáng kể, nhược điểm nào trở nên nghiêm trọng nhất đối với việc triển kha…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e69e7718]` `id:b2871479` — Một mạng xương sống nối các tòa nhà bằng nhiều bộ định tuyến, yêu cầu khi một tuyến cáp quang bị đứt thì lưu lượng vẫn…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fd310ba9` — Nhược điểm lớn nhất của topology vòng đơn khi một trạm hoặc đoạn cáp hỏng là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fd310ba9]` `id:5ebb3c40` — Một hệ thống điều khiển yêu cầu mọi cặp nút có đường riêng để một liên kết hỏng không cô lập nút nào. Khi tăng từ 6 lên…

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t02__t3` (1 đại diện + 1 mở rộng)

Nhầm Tree với Hybrid: Tree là cấu trúc phân cấp gốc–nhánh, còn Hybrid là ghép hai hay nhiều topology cơ bản khác nhau.

- `[ĐẠI DIỆN]` (id:`aea264a9` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
  **Câu hỏi:** Điểm phân biệt bản chất giữa **topology Tree** và **topology Hybrid** trong thiết kế mạng doanh nghiệp là gì?
  - A. Tree là sự kết hợp bắt buộc giữa Bus và Ring; Hybrid là cấu trúc hình sao mở rộng có đúng một nút gốc trung tâm.
  - B. Tree là cấu trúc phân cấp gốc–nhánh (mở rộng của Star); Hybrid là sự kết hợp từ hai loại topology cơ bản khác nhau trở lên. ✅
  - C. Tree không có điểm lỗi đơn ở nút cấp cao; Hybrid luôn có chi phí triển khai và bảo trì thấp nhất trong mọi topology.
  - D. Tree chỉ áp dụng cho mạng không dây PAN; Hybrid chỉ áp dụng cho mạng đường trục kết nối giữa các quốc gia.
  - *Giải thích:* Đáp án đúng: Bẫy thi hay đánh đồng Tree với Hybrid. Tree là cấu trúc phân cấp thuần gốc–nhánh (mở rộng nhiều cấp của Star), còn Hybrid lai ghép ≥ 2 topology khác loại (ví dụ Star ở phòng ban kết hợp Ring ở backbone). | Bẫy thi hay đánh đồng Tree với Hybrid. Tree là cấu trúc phân cấp thuần gốc–nhánh (mở rộng nhiều cấp của Star), còn Hybrid lai ghép ≥ 2 topology khác loại (ví dụ Star ở phòng ban kết hợp Ring ở backbone).
  - `[MỞ RỘNG của aea264a9]` (id:`f8d97aaf` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
    **Câu hỏi:** Một kỹ sư gọi mạng văn phòng là **Hybrid** chỉ vì nó có switch lõi ở tầng trên, nhiều switch phòng ban ở tầng dưới và máy trạm ở lá, tất cả đều nối dạng sao phân nhánh. Nhận định nào đúng nhất về cách gọi này?
    - A. Đúng, vì bất kỳ mạng nào có từ hai tầng switch trở lên đều tự động trở thành Hybrid, bất kể nguyên lý nối.
    - B. Sai, đây là Tree vì vẫn là Star mở rộng phân cấp gốc–nhánh; Hybrid phải kết hợp từ hai topology cơ bản khác nhau. ✅
    - C. Sai, đây là Bus vì switch lõi đóng vai cáp trục chung, còn các switch phòng ban chỉ là cáp nhánh nối vào trục.
    - D. Đúng, vì Tree bắt buộc phải có nút gốc là máy chủ, còn mạng dùng switch làm nút gốc thì phải gọi là Hybrid.
    - *Giải thích:* Đáp án đúng: Đúng bản chất Tree và Hybrid.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t02__p4` (1 đại diện + 2 mở rộng)

Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau.

- `[ĐẠI DIỆN]` (id:`5287ed69` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Trong LAN, segment và backbone khác nhau thế nào?
  - A. Segment là nhóm nút trong một miền truyền thông; backbone là trục nối các segment. ✅
  - B. Segment là trục tốc độ cao nối các tòa nhà; backbone là nhóm máy trạm trong một phòng làm việc.
  - C. Segment là router tầng 3; backbone là card mạng gắn trong từng máy trạm cuối.
  - D. Segment chỉ tồn tại ở tầng Phiên; backbone chỉ nối hai máy bằng Bluetooth.
  - *Giải thích:* Đáp án đúng: Đúng. Segment là phân đoạn/miền truyền thông cục bộ, còn backbone là liên kết trục tốc độ cao nối nhiều segment hoặc switch lại với nhau.
  - `[MỞ RỘNG của 5287ed69]` (id:`1454cafb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Nếu backbone của một LAN doanh nghiệp bị đứt, hệ quả điển hình nhất là gì?
    - A. Mọi máy trong cùng một segment đều mất khả năng truyền nội bộ
    - B. Card mạng của từng máy trạm sẽ tự chuyển thành router tầng 3
    - C. Các segment vẫn hoạt động nội bộ nhưng không liên lạc được với nhau ✅
    - D. Toàn bộ mạng tự động chuyển sang topology vòng không cần cấu hình
    - *Giải thích:* Đáp án đúng: Đúng vì backbone là trục nối các segment với nhau.
  - `[MỞ RỘNG của 5287ed69]` (id:`4c542ac7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một trường đại học có mỗi phòng lab dùng chung một kênh truyền, các phòng lab được nối với nhau bằng một trục truyền tốc độ cao. Cách gọi đúng là gì?
    - A. Mỗi phòng lab là backbone, trục nối các phòng lab là segment
    - B. Mỗi phòng lab là segment, trục nối các phòng lab là backbone ✅
    - C. Mỗi phòng lab là topology, trục nối các phòng lab là segment
    - D. Mỗi phòng lab là backbone, trục nối các phòng lab là topology
    - *Giải thích:* Đáp án đúng: Đúng: segment là nhóm nút, backbone nối các segment.

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t02__t4` (0 đại diện + 2 mở rộng)

Cho rằng hỏng bất kỳ nút nào trong Tree cũng sập toàn mạng: hỏng nút nhánh chỉ cô lập cây con dưới nó, chỉ hỏng nút gốc mới ảnh hưởng toàn bộ mạng.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 670b05ba]` `id:70f5ebc1` — Một trường có switch trung tâm nối tới switch từng tòa nhà, mỗi tòa nhà lại nối tới switch từng phòng. Khi cáp từ trung…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 670b05ba]` `id:fc2571a9` — Trong topology Tree, rủi ro lớn nhất khi switch ở cấp trên cùng (nút gốc) bị hỏng là gì?

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t02__p5` (1 đại diện + 2 mở rộng)

**Topology Tree (cây):** Cấu trúc phân cấp **gốc–nhánh**, trong đó nút gốc (thường là switch/hub cấp cao hoặc backbone) nối tới các nút cấp dưới, rồi các nút này tiếp tục phân nhánh tới máy đầu cuối; có thể xem là dạng mở rộng phân cấp của Star. Ưu điểm là **dễ mở rộng theo từng nhánh/phòng ban** và **khoanh vùng lỗi tốt**: hỏng một nhánh chỉ ảnh hưởng cây con dưới nhánh đó. Nhược điểm là **nút gốc và các nút cấp cao là điểm lỗi đơn** đối với toàn bộ cây con phụ thuộc, đồng thời lưu lượng giữa các nhánh phải đi qua nút cấp cao nên dễ tạo tắc nghẽn tại đó.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:670b05ba` — Ưu điểm lớn nhất của topology Tree trong mạng tổ chức nhiều cấp là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 670b05ba]` `id:70f5ebc1` — Một trường có switch trung tâm nối tới switch từng tòa nhà, mỗi tòa nhà lại nối tới switch từng phòng. Khi cáp từ trung…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 670b05ba]` `id:fc2571a9` — Trong topology Tree, rủi ro lớn nhất khi switch ở cấp trên cùng (nút gốc) bị hỏng là gì?

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t02__p6` (3 đại diện + 2 mở rộng)

**Phân loại liên kết & WAN (MMT.pdf tr. 14–15):** **Kết nối điểm–điểm (Point-to-Point)** dành riêng toàn bộ dung lượng đường truyền cho 2 thiết bị; **Kết nối đa điểm (Multipoint)** chia sẻ chung một liên kết cho từ 3 thiết bị trở lên (như topo Bus). **WAN điểm–điểm** nối trực tiếp 2 mạng qua 1 kênh riêng, còn **WAN chuyển mạch** nối nhiều hơn 2 mạng qua các bộ chuyển mạch làm mạng xương sống. Trong mạng doanh nghiệp, **Intranet** chỉ dành cho nội bộ tổ chức còn **Extranet** mở rộng truy cập có kiểm soát cho đối tác bên ngoài.

- `[ĐẠI DIỆN]` (id:`0f2fda15` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Trong mạng doanh nghiệp và mạng diện rộng, cặp khái niệm **Intranet / Extranet** và **WAN điểm–điểm / WAN chuyển mạch** được phân biệt đúng như thế nào?
  - A. Extranet chỉ dành cho nội bộ, Intranet mở rộng tự do cho công chúng; WAN điểm–điểm nối nhiều mạng, WAN chuyển mạch chỉ nối 2 máy cá nhân.
  - B. Intranet và Extranet đều là mạng công cộng không cần xác thực; WAN điểm–điểm và WAN chuyển mạch đều chỉ hoạt động trong một tòa nhà.
  - C. Intranet chỉ dành cho nội bộ, Extranet mở rộng có kiểm soát cho đối tác; WAN điểm–điểm nối 2 mạng, WAN chuyển mạch nối nhiều hơn 2 mạng qua chuyển mạch. ✅
  - D. Intranet dùng để nối các chi nhánh qua vệ tinh, Extranet dùng trong phòng lab; WAN chuyển mạch không sử dụng bất kỳ bộ chuyển mạch nào.
  - *Giải thích:* Đáp án đúng: Intranet giới hạn trong nội bộ tổ chức, còn Extranet cho phép đối tác/khách hàng bên ngoài truy cập có kiểm soát. WAN điểm–điểm nối trực tiếp 2 mạng, còn WAN chuyển mạch kết nối nhiều hơn 2 mạng qua hệ thống chuyển mạch xương sống. | Intranet giới hạn trong nội bộ tổ chức, còn Extranet cho phép đối tác/khách hàng bên ngoài truy cập có kiểm soát. WAN điểm–điểm nối trực tiếp 2 mạng, còn WAN chuyển mạch kết nối nhiều hơn 2 mạng qua hệ…
  - `[MỞ RỘNG của 0f2fda15]` (id:`ee0bcbcf` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Một công ty logistics có cổng web chỉ nhân viên đăng nhập được, đồng thời mở riêng mục tra cứu đơn hàng cho đối tác vận chuyển được cấp tài khoản. Công ty thuê một đường truyền riêng nối trụ sở với kho chính, và dùng dịch vụ của nhà mạng để nối 5 chi nhánh qua các nút chuyển mạch. Nhận định nào đúng?
    - A. Cổng nhân viên là Extranet, mục cho đối tác là Intranet; đường riêng là WAN chuyển mạch, mạng 5 chi nhánh là WAN điểm–điểm.
    - B. Cổng nhân viên là Intranet, mục cho đối tác là Extranet; đường riêng là WAN điểm–điểm, mạng 5 chi nhánh là WAN chuyển mạch. ✅
    - C. Cổng nhân viên và mục đối tác đều là Intranet công cộng; cả hai kết nối chi nhánh đều là WAN điểm–điểm vì dùng đường truyền thuê.
    - D. Cổng nhân viên và mục đối tác đều là Extranet mở tự do; cả hai kết nối chi nhánh đều là WAN chuyển mạch vì đều đi qua nhà mạng.
    - *Giải thích:* Đáp án đúng: Đúng: nội bộ là Intranet, đối tác có kiểm soát là Extranet; hai đầu là điểm–điểm, nhiều mạng qua chuyển mạch là WAN chuyển mạch.
- ↪ *(Xem đầy đủ tại `p3`)* `[ĐẠI DIỆN]` `id:331b4841` — Trong các topo Bus, Ring, Star và Mesh, topo nào dùng kết nối đa điểm trên một cáp trục chung?
- `[ĐẠI DIỆN]` (id:`a4db310a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Theo phân loại đường truyền trong `MMT.pdf`, sự khác biệt cốt lõi giữa **kết nối điểm–điểm (Point-to-Point)** và **kết nối đa điểm (Multipoint)** là gì?
  - A. Điểm–điểm chia sẻ chung một cáp trục cho nhiều thiết bị; đa điểm dành riêng toàn bộ dung lượng kênh cho đúng 2 thiết bị.
  - B. Điểm–điểm dành riêng toàn bộ dung lượng kênh cho 2 thiết bị; đa điểm chia sẻ chung một kênh cho từ 3 thiết bị trở lên. ✅
  - C. Điểm–điểm chỉ dùng cho sóng vô tuyến Wi-Fi; đa điểm chỉ dùng cho cáp quang nối trực tiếp hai bộ định tuyến.
  - D. Điểm–điểm không thể truyền dữ liệu hai chiều; đa điểm luôn yêu cầu một thiết bị chuyển mạch trung tâm duy nhất.
  - *Giải thích:* Đáp án đúng: Theo MMT.pdf tr. 14–15, kết nối điểm–điểm cấp toàn bộ dung lượng liên kết cho đúng 2 thiết bị (như Star/Mesh), còn đa điểm chia sẻ chung một liên kết cho ≥ 3 thiết bị (như Bus). | Theo MMT.pdf tr. 14–15, kết nối điểm–điểm cấp toàn bộ dung lượng liên kết cho đúng 2 thiết bị (như Star/Mesh), còn đa điểm chia sẻ chung một liên kết cho ≥ 3 thiết bị (như Bus).
  - `[MỞ RỘNG của a4db310a]` (id:`bee67039` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Hai máy chủ sao lưu dữ liệu qua một đường cáp quang riêng, không thiết bị nào khác dùng chung; trong khi 10 máy tính trong phòng lab cùng sử dụng một kênh truyền dùng chung. Cách phân loại đúng cho hai trường hợp lần lượt là gì?
    - A. Cả hai đều là đa điểm vì mọi kết nối đều có thể truyền dữ liệu theo hai chiều.
    - B. Trường hợp đầu là điểm–điểm, trường hợp sau là đa điểm vì kênh được chia sẻ. ✅
    - C. Trường hợp đầu là đa điểm, trường hợp sau là điểm–điểm vì có nhiều máy tính hơn.
    - D. Cả hai đều là điểm–điểm vì mỗi lần truyền chỉ có một máy gửi và một máy nhận.
    - *Giải thích:* Đáp án đúng: Đúng: kênh riêng cho 2 máy chủ là điểm–điểm, kênh chung cho 10 máy là đa điểm.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch1_t02__p7` (2 đại diện + 2 mở rộng)

**Phản ứng khi gặp sự cố của 4 topo cơ bản (MMT.pdf Mục 1.3 & tr. 46):** **Mesh** hỏng 1 liên kết không gián đoạn mạng nhờ đường dự phòng; **Star** hỏng 1 dây/1 trạm chỉ mất đúng trạm đó nhưng hỏng Hub/Switch trung tâm làm sập toàn mạng; **Bus** đứt cáp trục làm sập toàn mạng nhưng hỏng 1 máy trạm không ảnh hưởng máy khác (tín hiệu suy hao thành nhiệt theo chiều dài cáp nên thường gắn **Repeater**); **Ring** dùng Repeater tái tạo tín hiệu tại mỗi nút — vòng đơn không có bypass nên đứt 1 cáp hoặc hỏng 1 trạm làm gián đoạn toàn vòng.

- `[ĐẠI DIỆN]` (id:`6189cdd0` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Một mạng gồm $n = 8$ thiết bị cần kết nối. Số đường cáp/liên kết chính cần thiết cho 4 topology cơ bản **Full Mesh, Star, Bus (tính cáp trục + cáp nhánh) và Ring** lần lượt là bao nhiêu?
  - A. Full Mesh: $28$; Star: $8$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp. ✅
  - B. Full Mesh: $56$; Star: $8$; Bus: $8$ cáp trục $+ 1$ cáp nhánh; Ring: $7$ đoạn cáp.
  - C. Full Mesh: $28$; Star: $7$; Bus: $1$ cáp trục $+ 7$ cáp nhánh; Ring: $16$ đoạn cáp.
  - D. Full Mesh: $64$; Star: $16$; Bus: $1$ cáp trục $+ 8$ cáp nhánh; Ring: $8$ đoạn cáp.
  - *Giải thích:* Đáp án đúng: Theo bài tập cuối Chương 1 MMT.pdf (tr. 46): với $n=8$, Full Mesh cần $\frac{n(n-1)}{2} = 28$ liên kết; Star cần $n=8$ dây; Bus cần $1$ cáp trục và $n=8$ cáp nhánh (drop line); Ring cần $n=8$ đoạn cáp tạo vòng kín. | Theo bài tập cuối Chương 1 MMT.pdf (tr. 46): với $n=8$, Full Mesh cần $\frac{n(n-1)}{2} = 28$ liên kết; Star cần $n=8$ dây; Bus cần $1$ cáp trục và $n=8$ cáp nhánh (drop line); Ring cần $n=8$ đoạn cáp tạo vòng kín.
  - `[MỞ RỘNG của 6189cdd0]` (id:`c661e030` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một hệ thống có $n=12$ nút mạng cần liên kết. Hãy xác định số cáp/liên kết chính của **Full Mesh, Star, Bus (cáp trục + cáp nhánh) và Ring** theo đúng thứ tự.
    - A. Full Mesh: $66$; Star: $12$; Bus: $1$ cáp trục $+12$ cáp nhánh; Ring: $12$ đoạn cáp. ✅
    - B. Full Mesh: $132$; Star: $12$; Bus: $12$ cáp trục $+1$ cáp nhánh; Ring: $11$ đoạn cáp.
    - C. Full Mesh: $66$; Star: $11$; Bus: $1$ cáp trục $+11$ cáp nhánh; Ring: $24$ đoạn cáp.
    - D. Full Mesh: $144$; Star: $24$; Bus: $1$ cáp trục $+12$ cáp nhánh; Ring: $12$ đoạn cáp.
    - *Giải thích:* Đáp án đúng: Đúng vì Full Mesh có $66$ cặp nút, còn Star, cáp nhánh Bus và Ring đều cần $12$ kết nối.
- `[ĐẠI DIỆN]` (id:`b1ea48d8` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Xét hai mạng LAN độc lập cùng có 6 máy trạm: mạng 1 dùng **topo Bus** (cáp trục chung) và mạng 2 dùng **topo Ring đơn** (không có cơ chế bypass). Nếu **đúng 1 máy trạm bị hỏng phần cứng** (cáp trục Bus vẫn nguyên vẹn), hệ quả ở hai mạng lần lượt là gì?
  - A. Mạng Bus: toàn bộ mạng bị sập ngay lập tức; Mạng Ring đơn: 5 máy còn lại vẫn hoạt động bình thường.
  - B. Cả hai mạng đều sập hoàn toàn vì mọi trạm đều phải chuyển tiếp tín hiệu cho nhau.
  - C. Cả hai mạng đều không bị ảnh hưởng vì các máy còn lại tự động tạo đường dự phòng kiểu Mesh.
  - D. Mạng Bus: 5 máy còn lại vẫn hoạt động bình thường; Mạng Ring đơn: toàn bộ vòng bị gián đoạn liên lạc. ✅
  - *Giải thích:* Đáp án đúng: Theo MMT.pdf (tr. 46), trong Bus chỉ đứt cáp trục mới sập mạng, hỏng 1 trạm không ảnh hưởng trạm khác. Ngược lại, trong Ring đơn mỗi nút chứa một Repeater chuyển tiếp tín hiệu, nên hỏng 1 trạm làm đứt vòng. | Theo MMT.pdf (tr. 46), trong Bus chỉ đứt cáp trục mới sập mạng, hỏng 1 trạm không ảnh hưởng trạm khác. Ngược lại, trong Ring đơn mỗi nút chứa một Repeater chuyển tiếp tín hiệu, nên hỏng 1 trạm làm đứt vòng.
  - `[MỞ RỘNG của b1ea48d8]` (id:`aaa5fa7d` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một xưởng có hai hệ thống độc lập, mỗi hệ thống gồm 8 bộ điều khiển: hệ thống X dùng topo Bus với cáp trục chung, hệ thống Y dùng topo Ring đơn không có cơ chế bypass. Khi đúng 1 bộ điều khiển bị tắt nguồn để bảo trì và cáp trục Bus vẫn nguyên vẹn, nhận định nào sau đây là đúng?
    - A. Hệ thống X ngừng toàn bộ vì mất một điểm kết nối, còn hệ thống Y vẫn hoạt động nhờ các nút tự nối tắt vòng.
    - B. Cả hai hệ thống đều tiếp tục hoạt động vì tín hiệu luôn tự tìm được đường truyền thay thế qua các nút còn lại.
    - C. Hệ thống X vẫn cho 7 bộ còn lại liên lạc bình thường, còn hệ thống Y bị gián đoạn toàn bộ vòng truyền. ✅
    - D. Cả hai hệ thống đều ngừng hoạt động vì mọi bộ điều khiển đều phải chuyển tiếp tín hiệu cho các bộ còn lại.
    - *Giải thích:* Đáp án đúng: Đúng vì Bus vẫn duy trì cáp trục chung, còn Ring đơn mất một mắt xích chuyển tiếp nên vòng bị gián đoạn.

---

## 1.3. Thành phần và thiết bị mạng

- **`topic_id`:** `mmt_ch1_t03` · **`topic` (tên chuẩn DB):** `Thành phần và thiết bị mạng` · **Blocks:** 9

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t03__f1` (4 đại diện + 8 mở rộng)

| Thiết bị | Tầng OSI chính | Đơn vị xử lý | Phạm vi tác dụng |
| --- | --- | --- | --- |
| Repeater / Hub | Tầng 1 (Vật lý) | Bit / Tín hiệu | 1 miền xung đột chung, phát tràn mọi cổng |
| Bridge / Switch L2 | Tầng 2 (Liên kết) | Frame (MAC) | Tách miền xung đột theo cổng, cùng miền broadcast |
| Access Point (AP) | Tầng 2 (Liên kết) | Frame (MAC) | Cầu nối Wi-Fi (802.11) $\leftrightarrow$ LAN có dây (802.3) |
| Router | Tầng 3 (Mạng) | Packet (IP) | Tách cả miền xung đột lẫn miền broadcast |
| Gateway | Lên tới Tầng 7 | Message / Đa tầng | Kết nối các mạng **khác giao thức** |

- `[ĐẠI DIỆN]` (id:`3fd2a6c1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Cặp thiết bị và tầng hoạt động chủ yếu nào sau đây đúng?
  - A. Hub và Repeater: tầng 1 (Vật lý); Switch và Bridge: tầng 2 (Liên kết); Router: tầng 3 (Mạng). ✅
  - B. Switch và Bridge: tầng 1 (Vật lý); Hub và Repeater: tầng 3 (Mạng); Gateway: tầng 2 (Liên kết).
  - C. Repeater và Hub: tầng 2 (Liên kết); Bridge và Switch: tầng 3 (Mạng); Router: tầng 1 (Vật lý).
  - D. Hub và Repeater: tầng 2 (Liên kết); Switch và Bridge: tầng 3 (Mạng); Router: tầng 4 (Giao vận).
  - *Giải thích:* Đáp án đúng: Đúng: Hub/Repeater xử lý bit và tín hiệu ở tầng 1, Switch/Bridge chuyển khung theo MAC ở tầng 2, còn Router chuyển gói theo IP ở tầng 3.
  - `[MỞ RỘNG của 3fd2a6c1]` (id:`09b10f67` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trên một đoạn cáp dài, tín hiệu bị suy hao và cần được khuếch đại hoặc tái tạo để truyền tiếp, nhưng không cần đọc địa chỉ MAC hay địa chỉ IP. Thiết bị nào phù hợp nhất với yêu cầu này?
    - A. Router ở tầng 3, chọn đường đi dựa trên địa chỉ IP đích của gói tin.
    - B. Switch ở tầng 2, chọn cổng ra dựa trên địa chỉ MAC đích của khung.
    - C. Bridge ở tầng 2, lọc và chuyển khung giữa hai đoạn mạng cục bộ.
    - D. Repeater ở tầng 1, khuếch đại và tái tạo tín hiệu trên đường truyền. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Repeater xử lý tín hiệu ở tầng vật lý và không đọc địa chỉ.
  - `[MỞ RỘNG của 3fd2a6c1]` (id:`7080a951` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Thiết bị nào dưới đây có khả năng **chia nhỏ miền xung đột (Collision Domain)** trên từng cổng nhưng **KHÔNG chia nhỏ miền quảng bá (Broadcast Domain)** (khi chưa chia VLAN)?
    - A. Switch tầng 2 (hoặc Bridge). ✅
    - B. Hub tầng 1.
    - C. Repeater tầng 1.
    - D. Router tầng 3.
    - *Giải thích:* Đáp án đúng: Đúng: Switch chia collision domain theo từng cổng, còn mặc định vẫn giữ chung 1 broadcast domain.
  - `[MỞ RỘNG của 3fd2a6c1]` (id:`d9b7cef6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Sắp xếp các thiết bị `Repeater`, `Switch`, `Router` tương ứng đúng theo tầng hoạt động chính trong mô hình OSI?
    - A. Tầng 1 (Vật lý), Tầng 2 (Liên kết dữ liệu), Tầng 3 (Mạng). ✅
    - B. Tầng 2 (Liên kết dữ liệu), Tầng 1 (Vật lý), Tầng 3 (Mạng).
    - C. Tầng 1 (Vật lý), Tầng 3 (Mạng), Tầng 4 (Giao vận).
    - D. Tầng 3 (Mạng), Tầng 2 (Liên kết dữ liệu), Tầng 1 (Vật lý).
    - *Giải thích:* Đáp án đúng: Đúng: Repeater/Hub khuếch đại tín hiệu (Tầng 1); Bridge/Switch học bảng MAC (Tầng 2); Router định tuyến theo IP (Tầng 3).
  - `[MỞ RỘNG của 3fd2a6c1]` (id:`fcef8288` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một kỹ thuật viên cần nối các máy trong cùng một mạng LAN, chuyển khung dựa trên địa chỉ MAC đích và không định tuyến giữa các mạng IP khác nhau. Thiết bị phù hợp nhất là thiết bị nào?
    - A. Hub hoạt động ở tầng 1, phát tín hiệu nhận được ra mọi cổng còn lại.
    - B. Switch hoạt động ở tầng 2, chuyển khung theo địa chỉ MAC đích. ✅
    - C. Router hoạt động ở tầng 3, chuyển gói theo địa chỉ IP đích.
    - D. Repeater hoạt động ở tầng 1, khuếch đại và tái tạo tín hiệu truyền.
    - *Giải thích:* Đáp án đúng: Đúng: Switch đọc địa chỉ MAC đích và chuyển khung tới cổng tương ứng.
- `[ĐẠI DIỆN]` (id:`4aa4f0c6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
  **Câu hỏi:** Bridge và switch cơ bản hoạt động ở tầng nào, xử lý đơn vị dữ liệu nào?
  - A. Tầng Giao vận (tầng 4); kiểm tra số cổng TCP/UDP của từng đoạn dữ liệu.
  - B. Tầng Liên kết dữ liệu (tầng 2); chuyển khung dựa trên địa chỉ MAC đích. ✅
  - C. Tầng Vật lý (tầng 1); khuếch đại bit mà không đọc địa chỉ trong khung.
  - D. Tầng Mạng (tầng 3); định tuyến gói dựa trên địa chỉ IP của máy đích.
  - *Giải thích:* Đáp án đúng: Đúng: bridge/switch tầng 2 học địa chỉ MAC nguồn, tra bảng MAC và chuyển khung tới cổng tương ứng với MAC đích.
  - `[MỞ RỘNG của 4aa4f0c6]` (id:`8bb0dae9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một switch Ethernet nhận khung từ cổng 3; địa chỉ MAC nguồn chưa có trong bảng MAC, còn địa chỉ MAC đích đã được ghi nhận ở cổng 7. Switch cơ bản xử lý khung này như thế nào?
    - A. Phát khung ra mọi cổng còn lại, đồng thời ghi địa chỉ MAC đích gắn với cổng 3.
    - B. Ghi địa chỉ MAC nguồn gắn với cổng 3, rồi chuyển khung chỉ ra cổng 7. ✅
    - C. Đọc địa chỉ IP đích trong gói tin, rồi chọn tuyến chuyển khung tới mạng đích.
    - D. Khuếch đại tín hiệu của khung, rồi lặp lại nguyên vẹn trên tất cả các cổng.
    - *Giải thích:* Đáp án đúng: Đúng: switch học MAC nguồn và chuyển khung theo MAC đích đã biết.
  - `[MỞ RỘNG của 4aa4f0c6]` (id:`e6e4929b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
    **Câu hỏi:** Bridge nối hai đoạn LAN A và B. Hai máy thuộc đoạn A trao đổi với nhau và bridge đã biết cả hai địa chỉ MAC đều nằm ở đoạn A. Bridge xử lý các khung này ra sao?
    - A. Chuyển mọi khung sang đoạn B để router kiểm tra địa chỉ IP của máy đích.
    - B. Phát mọi khung sang đoạn B vì bridge không đọc được địa chỉ trong khung.
    - C. Không chuyển khung sang đoạn B vì máy nguồn và máy đích cùng thuộc đoạn A. ✅
    - D. Đóng gói lại khung thành gói IP rồi định tuyến sang đoạn B theo bảng tuyến.
    - *Giải thích:* Đáp án đúng: Đúng: bridge giữ lưu lượng nội bộ trong đoạn A, giảm tải cho đoạn B.
- `[ĐẠI DIỆN]` (id:`53ffaef5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** So sánh Switch tầng 2 (không chia VLAN) và Router về khả năng phân tách miền mạng, nhận định nào đúng?
  - A. Switch tầng 2 tách miền xung đột (collision domain) trên mỗi cổng nhưng giữ chung miền quảng bá (broadcast domain); Router tách cả hai. ✅
  - B. Switch tầng 2 tách cả miền xung đột lẫn miền quảng bá; Router chỉ tách miền xung đột.
  - C. Cả Switch và Router đều gộp chung toàn bộ mạng thành một miền xung đột duy nhất.
  - D. Router chuyển tiếp mọi gói broadcast tầng 2 qua tất cả các mạng con.
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi cổng Switch là một miền xung đột riêng nhưng vẫn chuyển tiếp broadcast tầng 2 ra mọi cổng; Router chặn broadcast tầng 2 nên tách cả hai miền.
- `[ĐẠI DIỆN]` (id:`91f55436` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
  **Câu hỏi:** Vì sao switch tầng 2 thường được dùng để nối các máy trong cùng một LAN thay vì router?
  - A. Switch hoạt động ở tầng Ứng dụng nên đọc và tăng tốc nội dung trang web.
  - B. Switch tự cấp tên miền toàn cầu và thay thế hệ thống DNS của LAN.
  - C. Router không thể nối cáp xoắn đôi nên chỉ dùng được cho liên kết quang đường dài.
  - D. Switch chuyển khung theo MAC trong cùng mạng, không cần định tuyến IP giữa các mạng. ✅
  - *Giải thích:* Đáp án đúng: Đúng, trong cùng LAN các máy trao đổi khung theo địa chỉ MAC, nên switch tầng 2 đủ để chuyển đúng cổng mà không cần định tuyến IP.
  - `[MỞ RỘNG của 91f55436]` (id:`2b49ea64` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một phòng thực hành có 24 máy cùng thuộc mạng 192.168.10.0/24 và cần trao đổi file nội bộ. Thiết bị nào phù hợp nhất để kết nối chúng thành một LAN, và vì sao?
    - A. Router, vì mỗi máy phải được định tuyến IP qua một mạng khác mới gửi được file nội bộ.
    - B. Switch tầng 2, vì nó chuyển khung theo địa chỉ MAC giữa các máy trong cùng một mạng. ✅
    - C. Modem, vì nó cấp địa chỉ MAC cho từng máy và chuyển khung dựa trên địa chỉ đó.
    - D. Hub, vì nó học bảng địa chỉ MAC và chỉ gửi khung tới đúng cổng của máy đích đến.
    - *Giải thích:* Đáp án đúng: Đúng: switch tầng 2 dùng bảng MAC để chuyển khung trong cùng LAN.
  - `[MỞ RỘNG của 91f55436]` (id:`8ff2c59e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
    **Câu hỏi:** Máy X thuộc mạng 10.0.1.0/24 muốn gửi gói tin tới máy Y thuộc mạng 10.0.2.0/24. Vì sao switch tầng 2 thông thường không tự hoàn thành việc chuyển tiếp này?
    - A. Vì switch tầng 2 chỉ hoạt động với cáp quang, không nhận khung truyền qua cáp xoắn đôi.
    - B. Vì switch tầng 2 không có cổng Ethernet nên phải nhờ router làm thiết bị trung gian.
    - C. Vì hai máy thuộc hai mạng IP khác nhau, cần router định tuyến gói tin giữa các mạng. ✅
    - D. Vì địa chỉ MAC của máy Y thay đổi mỗi lần gửi nên switch không thể học được địa chỉ.
    - *Giải thích:* Đáp án đúng: Đúng: khác mạng IP thì cần chức năng định tuyến của router.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t03__p1` (1 đại diện + 1 mở rộng)

Card mạng NIC (Network Interface Card) là phần cứng giúp máy tính kết nối vật lý vào mạng, hoạt động chủ yếu ở tầng Vật lý và Liên kết dữ liệu (mang địa chỉ MAC 48-bit).

- `[ĐẠI DIỆN]` (id:`1984b561` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Phần cứng trong máy tính giúp máy gửi và nhận khung qua môi trường truyền mạng là gì?
  - A. Bộ lặp (Repeater) tái tạo tín hiệu giữa hai đoạn cáp của cùng liên kết
  - B. Modem chuyển đổi tín hiệu giữa đường truyền thuê bao và mạng nội bộ
  - C. Bộ định tuyến (Router) chọn đường cho gói tin giữa các mạng IP khác nhau
  - D. Card giao diện mạng (NIC) nối máy với liên kết và mang địa chỉ MAC ✅
  - *Giải thích:* Đáp án đúng: Đúng: NIC kết nối máy với liên kết, hoạt động ở tầng Vật lý và Liên kết dữ liệu, đồng thời mang địa chỉ MAC 48-bit để gửi và nhận khung.
  - `[MỞ RỘNG của 1984b561]` (id:`2bcfeeab` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Thành phần **Card giao diện mạng (NIC)** trên máy tính hoạt động trải qua hai tầng thấp nhất nào của mô hình OSI?
    - A. Tầng Vật lý (tầng 1) và Tầng Liên kết dữ liệu (tầng 2). ✅
    - B. Tầng Giao vận (tầng 4) và Tầng Ứng dụng (tầng 7).
    - C. Tầng Mạng (tầng 3) và Tầng Phiên (tầng 5).
    - D. Tầng Trình diễn (tầng 6) và Tầng Ứng dụng (tầng 7).
    - *Giải thích:* Đáp án đúng: Đúng: NIC hiện thực trực tiếp chức năng của tầng Vật lý và tầng Liên kết dữ liệu.

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t03__t1` (1 đại diện + 3 mở rộng)

Nhầm Hub với Switch: Hub tầng 1 phát tín hiệu ra tất cả cổng còn lại gây xung đột; Switch tầng 2 học bảng MAC để chuyển riêng tới cổng đích.

- `[ĐẠI DIỆN]` (id:`60ac4c48` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
  **Câu hỏi:** Trong mạng máy tính, thiết bị nào hoạt động thuần túy ở Tầng 1 (Vật lý), chỉ khuếch đại và phát lại tín hiệu ra tất cả các cổng còn lại mà không đọc địa chỉ MAC hay IP?
  - A. Hub / Repeater. ✅
  - B. Switch tầng 2.
  - C. Router.
  - D. Firewall tầng ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng, Hub/Repeater chỉ xử lý bit/tín hiệu ở tầng Vật lý, khuếch đại rồi phát ra mọi cổng còn lại nên tạo một miền xung đột chung.
  - `[MỞ RỘNG của 60ac4c48]` (id:`919db939` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** So với **Hub**, điểm nâng cấp quan trọng nhất của **Switch tầng 2** khi kết nối nhiều máy tính trong cùng mạng LAN là gì?
    - A. Switch học địa chỉ MAC nguồn và chỉ chuyển khung đích xác ra cổng của máy nhận (unicast). ✅
    - B. Switch tự động cấp phát địa chỉ IP công cộng cho toàn bộ máy khách.
    - C. Switch sử dụng thuật toán OSPF để định tuyến giữa các quốc gia.
    - D. Switch chỉ phát lại tín hiệu tương tự mà không cần đọc trường địa chỉ nào.
    - *Giải thích:* Đáp án đúng: Đúng: Học MAC nguồn và chuyển khung theo MAC đích giúp Switch tách biệt các miền xung đột.
  - `[MỞ RỘNG của 60ac4c48]` (id:`e4202177` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Khi cắm $12$ máy tính vào một **Hub 12 cổng**, hệ thống này có bao nhiêu miền xung đột (Collision Domain) và khả năng truyền đồng thời ra sao?
    - A. Chỉ $1$ miền xung đột chung; tại một thời điểm chỉ một trạm phát thành công. ✅
    - B. $12$ miền xung đột riêng biệt; cả 6 cặp máy có thể phát song song không xung đột.
    - C. $12$ miền quảng bá riêng biệt tách nhau hoàn toàn.
    - D. $0$ miền xung đột vì Hub tự động định tuyến bằng địa chỉ IP.
    - *Giải thích:* Đáp án đúng: Đúng: Hub gộp tất cả các cổng vào 1 collision domain chung dễ va chạm.
  - `[MỞ RỘNG của 60ac4c48]` (id:`f3482755` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Hub tầng Vật lý xử lý tín hiệu nhận ở một cổng như thế nào?
    - A. Đọc địa chỉ IP để chọn tuyến tối ưu sang một mạng khác ngoài LAN.
    - B. Lưu toàn bộ thông điệp để kiểm tra virus trước khi gửi tới máy đích.
    - C. Tái tạo tín hiệu và lặp ra mọi cổng còn lại, không chọn theo địa chỉ MAC. ✅
    - D. Đọc địa chỉ MAC đích rồi chỉ gửi khung ra cổng của máy nhận tương ứng.
    - *Giải thích:* Đáp án đúng: Đúng vì Hub là bộ lặp nhiều cổng ở tầng 1: nó tái tạo tín hiệu rồi phát ra mọi cổng còn lại mà không đọc địa chỉ MAC để chọn cổng đích.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t03__p2` (1 đại diện + 1 mở rộng)

Phân biệt DTE (Data Terminal Equipment — thiết bị đầu cuối sinh/nhận dữ liệu như PC, Router) và DCE (Data Circuit-terminating Equipment — thiết bị giao tiếp/điều chế đường truyền như Modem, CSU/DSU).

- `[ĐẠI DIỆN]` (id:`5f537414` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** DTE và DCE được phân biệt thế nào trong truyền thông dữ liệu?
  - A. DTE là modem chuyển đổi tín hiệu; DCE là máy tính tạo và nhận dữ liệu người dùng.
  - B. DTE và DCE là hai loại cáp xoắn đôi dùng cho hai tốc độ Ethernet khác nhau.
  - C. DTE chỉ có trong Wi-Fi; DCE chỉ có trong mạng cáp quang đường dài liên tỉnh.
  - D. DTE là đầu cuối tạo và nhận dữ liệu, còn DCE là thiết bị truyền dẫn và chuyển đổi tín hiệu. ✅
  - *Giải thích:* Đáp án đúng: Đúng: DTE là thiết bị đầu cuối sinh và nhận dữ liệu như PC, còn DCE như modem hay CSU/DSU đảm nhiệm giao tiếp, điều chế và truyền dẫn trên đường truyền.
  - `[MỞ RỘNG của 5f537414]` (id:`72f87ee8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong kết nối Internet tại hộ gia đình, cặp thiết bị **Máy tính cá nhân (PC)** và **Modem/ONT quang** đóng vai trò nào tương ứng theo phân loại DTE / DCE?
    - A. PC là DTE (thiết bị đầu cuối dữ liệu); Modem/ONT là DCE (thiết bị truyền dẫn/chuyển đổi tín hiệu). ✅
    - B. PC là DCE; Modem/ONT là DTE.
    - C. Cả PC và Modem/ONT đều là thiết bị DTE không có chức năng chuyển đổi tín hiệu.
    - D. Cả PC và Modem/ONT đều là bộ lặp tầng 1 (Repeater) thuần túy.
    - *Giải thích:* Đáp án đúng: Đúng: PC tạo/tiêu thụ dữ liệu (DTE), Modem/ONT điều chế và truyền tín hiệu trên đường thuê bao (DCE).

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t03__t2` (1 đại diện + 1 mở rộng)

Nhầm Router cần xử lý tới tầng Ứng dụng: Router IP thông thường chỉ xử lý tới Tầng 3 (Mạng), không chạy Tầng 4 (Giao vận) hay Tầng 7 (Ứng dụng) cho lưu lượng quá cảnh.

- `[ĐẠI DIỆN]` (id:`94780f86` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
  **Câu hỏi:** Vì sao router IP thông thường chỉ cần xử lý tới tầng Mạng khi chuyển tiếp gói?
  - A. Vì router không có bộ nhớ hay hệ điều hành để chạy giao thức tầng trên.
  - B. Vì địa chỉ IP nằm ở tầng Ứng dụng nên router không cần kiểm tra địa chỉ.
  - C. Vì nhiệm vụ của nó là chuyển gói theo IP, còn giao vận và ứng dụng xử lý ở đầu cuối. ✅
  - D. Vì router không đọc được tiêu đề khung của liên kết đến và liên kết đi kế tiếp.
  - *Giải thích:* Đáp án đúng: Đúng, router chuyển tiếp gói dựa trên địa chỉ IP ở tầng Mạng, còn tầng Giao vận và Ứng dụng do các đầu cuối xử lý.
  - `[MỞ RỘNG của 94780f86]` (id:`41a50089` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
    **Câu hỏi:** Khi kiểm tra hoạt động của một **Router IP thông thường**, phát biểu nào sau đây **SAI**?
    - A. Router luôn đọc nội dung tệp HTML của gói HTTP để quyết định cổng ra định tuyến. ✅
    - B. Router kiểm tra địa chỉ IP đích trong header tầng 3 để tra bảng định tuyến.
    - C. Router giảm trường TTL đi 1 và cập nhật lại IPv4 Header Checksum.
    - D. Router bóc header tầng 2 cũ và đóng gói header tầng 2 mới cho chặng kế tiếp.
    - *Giải thích:* Đáp án đúng: Đúng (đây là phát biểu SAI): Router IP không đọc nội dung HTML để định tuyến gói tin.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t03__p3` (6 đại diện + 12 mở rộng)

Phân tầng thiết bị mạng: Repeater/Hub (Tầng 1 Vật lý — khuếch đại và phát lại tín hiệu ra mọi cổng, không đọc MAC), Bridge/Switch tầng 2 (Tầng 2 Liên kết — đọc địa chỉ MAC, chuyển khung đúng cổng), Router (Tầng 3 Mạng — đọc địa chỉ IP, định tuyến giữa các mạng khác nhau).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:3fd2a6c1` — Cặp thiết bị và tầng hoạt động chủ yếu nào sau đây đúng?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3fd2a6c1]` `id:09b10f67` — Trên một đoạn cáp dài, tín hiệu bị suy hao và cần được khuếch đại hoặc tái tạo để truyền tiếp, nhưng không cần đọc địa…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3fd2a6c1]` `id:7080a951` — Thiết bị nào dưới đây có khả năng **chia nhỏ miền xung đột (Collision Domain)** trên từng cổng nhưng **KHÔNG chia nhỏ m…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3fd2a6c1]` `id:d9b7cef6` — Sắp xếp các thiết bị `Repeater`, `Switch`, `Router` tương ứng đúng theo tầng hoạt động chính trong mô hình OSI?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3fd2a6c1]` `id:fcef8288` — Một kỹ thuật viên cần nối các máy trong cùng một mạng LAN, chuyển khung dựa trên địa chỉ MAC đích và không định tuyến g…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4aa4f0c6` — Bridge và switch cơ bản hoạt động ở tầng nào, xử lý đơn vị dữ liệu nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4aa4f0c6]` `id:8bb0dae9` — Một switch Ethernet nhận khung từ cổng 3; địa chỉ MAC nguồn chưa có trong bảng MAC, còn địa chỉ MAC đích đã được ghi nh…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4aa4f0c6]` `id:e6e4929b` — Bridge nối hai đoạn LAN A và B. Hai máy thuộc đoạn A trao đổi với nhau và bridge đã biết cả hai địa chỉ MAC đều nằm ở đ…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:53ffaef5` — So sánh Switch tầng 2 (không chia VLAN) và Router về khả năng phân tách miền mạng, nhận định nào đúng?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:60ac4c48` — Trong mạng máy tính, thiết bị nào hoạt động thuần túy ở Tầng 1 (Vật lý), chỉ khuếch đại và phát lại tín hiệu ra tất cả…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 60ac4c48]` `id:919db939` — So với **Hub**, điểm nâng cấp quan trọng nhất của **Switch tầng 2** khi kết nối nhiều máy tính trong cùng mạng LAN là g…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 60ac4c48]` `id:e4202177` — Khi cắm $12$ máy tính vào một **Hub 12 cổng**, hệ thống này có bao nhiêu miền xung đột (Collision Domain) và khả năng t…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 60ac4c48]` `id:f3482755` — Hub tầng Vật lý xử lý tín hiệu nhận ở một cổng như thế nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:91f55436` — Vì sao switch tầng 2 thường được dùng để nối các máy trong cùng một LAN thay vì router?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 91f55436]` `id:2b49ea64` — Một phòng thực hành có 24 máy cùng thuộc mạng 192.168.10.0/24 và cần trao đổi file nội bộ. Thiết bị nào phù hợp nhất để…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 91f55436]` `id:8ff2c59e` — Máy X thuộc mạng 10.0.1.0/24 muốn gửi gói tin tới máy Y thuộc mạng 10.0.2.0/24. Vì sao switch tầng 2 thông thường không…
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:94780f86` — Vì sao router IP thông thường chỉ cần xử lý tới tầng Mạng khi chuyển tiếp gói?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 94780f86]` `id:41a50089` — Khi kiểm tra hoạt động của một **Router IP thông thường**, phát biểu nào sau đây **SAI**?

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t03__p4` (1 đại diện + 1 mở rộng)

Hệ điều hành mạng (NOS) quản lý tài nguyên chia sẻ, phân quyền người dùng, dịch vụ mạng — không làm nhiệm vụ chế tạo phần cứng hay thay thế trình biên dịch ứng dụng.

- `[ĐẠI DIỆN]` (id:`8fef4eff` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Chức năng nào sau đây KHÔNG thuộc hệ điều hành mạng (NOS)?
  - A. Khuếch đại tín hiệu quang suy hao trên tuyến cáp quang đường dài. ✅
  - B. Ghi nhật ký, giám sát an ninh và hỗ trợ sao lưu dữ liệu hệ thống.
  - C. Quản lý tài khoản, nhóm người dùng và quyền truy cập tài nguyên dùng chung.
  - D. Điều phối tệp chia sẻ, hàng đợi in và các dịch vụ mạng cho máy khách.
  - *Giải thích:* Đáp án đúng: Đúng, khuếch đại tín hiệu quang là nhiệm vụ của thiết bị tầng Vật lý như bộ lặp quang, không phải phần mềm NOS.
  - `[MỞ RỘNG của 8fef4eff]` (id:`4229b843` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Nhóm chức năng nào sau đây thuộc phạm vi quản lý trực tiếp của **Hệ điều hành mạng (NOS — Network Operating System)** trên máy chủ?
    - A. Quản lý định danh người dùng, phân quyền truy cập tài nguyên chia sẻ và dịch vụ tệp/in mạng. ✅
    - B. Điều chế xung ánh sáng laser truyền trên sợi cáp quang liên lục địa.
    - C. Thiết kế mạch điện tử của đầu nối vật lý RJ-45.
    - D. Quy định ngưỡng điện áp 0/1 của tín hiệu điện trên cáp đồng.
    - *Giải thích:* Đáp án đúng: Đúng: Quản lý tài khoản, bảo mật và chia sẻ tài nguyên là nhiệm vụ cốt lõi của NOS.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t03__p5` (1 đại diện + 0 mở rộng)

**Gateway (MMT.pdf Mục 1.4.6, tr. 25):** Thiết bị kết nối các mạng sử dụng **giao thức khác nhau** (có khả năng biên dịch giao thức lên đến tầng Ứng dụng), đóng vai trò cửa ngõ xử lý đầu vào/đầu ra giữa mạng nội bộ và Internet.

- `[ĐẠI DIỆN]` (id:`217fca0f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Một doanh nghiệp cần kết nối mạng nội bộ dùng bộ giao thức riêng với mạng Internet sử dụng bộ giao thức TCP/IP, đòi hỏi thiết bị có khả năng biên dịch giao thức lên đến tầng Ứng dụng. Thiết bị nào phù hợp nhất?
  - A. Repeater
  - B. Switch tầng 2
  - C. Bridge
  - D. Gateway ✅
  - *Giải thích:* Theo Giáo trình **MMT.pdf** Mục 1.4.6 (tr. 25), **Gateway** là thiết bị kết nối các mạng khác bộ giao thức và có thể biên dịch giao thức lên tới tầng Ứng dụng. Repeater chỉ khuếch đại tín hiệu tầng 1; Bridge và Switch tầng 2 chỉ chuyển khung theo địa chỉ MAC.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t03__p6` (1 đại diện + 1 mở rộng)

**Access Point (AP):** Thiết bị hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), đóng vai trò cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).

- `[ĐẠI DIỆN]` (id:`13985107` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Thiết bị **Access Point (AP)** trong mạng cục bộ hoạt động chủ yếu ở tầng nào của mô hình OSI và đảm nhiệm vai trò gì?
  - A. Tầng 1 (Vật lý); chỉ khuếch đại điện áp tín hiệu trên cáp đồng trục mà không đọc địa chỉ MAC của khung.
  - B. Tầng 3 (Mạng); chạy giao thức định tuyến BGP để kết nối trực tiếp giữa các nhà cung cấp dịch vụ Internet.
  - C. Tầng 2 (Liên kết dữ liệu); làm cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3). ✅
  - D. Tầng 7 (Ứng dụng); biên dịch giao thức giữa các mạng khác kiến trúc và lưu trữ cơ sở dữ liệu người dùng.
  - *Giải thích:* Đáp án đúng: Access Point (AP) hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), xử lý đơn vị Frame (MAC) để kết nối các thiết bị không dây IEEE 802.11 vào hệ thống mạng LAN có dây IEEE 802.3. | Access Point (AP) hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), xử lý đơn vị Frame (MAC) để kết nối các thiết bị không dây IEEE 802.11 vào hệ thống mạng LAN có dây IEEE 802.3.
  - `[MỞ RỘNG của 13985107]` (id:`381ef7b8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Trong văn phòng, laptop kết nối Wi-Fi vào Access Point còn máy in cắm cáp Ethernet vào switch trong cùng LAN. Khi laptop gửi dữ liệu tới máy in, Access Point chủ yếu xử lý như thế nào?
    - A. Định tuyến gói tin dựa trên địa chỉ IP đích và bảng định tuyến BGP giữa các hệ tự trị khác nhau.
    - B. Chuyển đổi khung giữa chuẩn 802.11 và 802.3, chuyển tiếp dựa trên địa chỉ MAC trong cùng một LAN. ✅
    - C. Khuếch đại tín hiệu vật lý rồi phát lặp lại tới mọi cổng mà không cần đọc địa chỉ của khung.
    - D. Giải mã nội dung ứng dụng in ấn, lưu trữ tài liệu và biên dịch giao thức ở tầng ứng dụng.
    - *Giải thích:* Đáp án đúng: Đúng: Access Point là cầu nối tầng 2 giữa Wi-Fi 802.11 và Ethernet 802.3.

---

## 1.4. Kỹ thuật chuyển mạch

- **`topic_id`:** `mmt_ch1_t04` · **`topic` (tên chuẩn DB):** `Kỹ thuật chuyển mạch` · **Blocks:** 14

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t04__f1` (5 đại diện + 5 mở rộng)

| Tiêu chí | Chuyển mạch kênh | Gói Datagram (IP) | Gói Mạch ảo (VC) |
| --- | --- | --- | --- |
| Pha thiết lập tuyến | Bắt buộc trước khi gửi | Không cần | Bắt buộc (gán nhãn VCI) |
| Dành riêng băng thông | Có (cố định) | Không (chia sẻ động) | Tùy chọn (thường chia sẻ) |
| Thứ tự gói đến đích | Luôn đúng thứ tự | Có thể sai thứ tự | Giữ đúng thứ tự |

**4 chỉ số QoS cốt lõi:** `Bandwidth` · `Delay` (trễ) · `Jitter` (biến thiên trễ) · `Packet Loss` (tỉ lệ mất gói).

**Công thức bổ sung:** $P(X>10)=\sum_{n=11}^{N}\binom{N}{n}p^n(1-p)^{N-n}$ · $d_{trans}=L/R$ · $T_{pipelining}=(N+M-1)L/R$.

- `[ĐẠI DIỆN]` (id:`1cbf0d56` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Trong quản lý chất lượng dịch vụ QoS, bốn tham số cơ bản thường dùng để đánh giá chất lượng đường truyền gồm những tham số nào?
  - A. Băng thông, Độ trễ (Delay), Biến thiên độ trễ (Jitter) và Tỉ lệ mất gói. ✅
  - B. Địa chỉ MAC, Địa chỉ IP, Số cổng Port và Thời gian sống TTL.
  - C. Kích thước cửa sổ rwnd, Số thứ tự Seq, Cờ SYN và Đa thức CRC.
  - D. Bậc đa thức sinh, Khoảng cách Hamming, Số kênh Wi-Fi và Chuẩn RFC.
  - *Giải thích:* Đáp án đúng: Đúng: bốn chỉ số QoS cốt lõi là băng thông/thông lượng, độ trễ, biến thiên độ trễ và tỉ lệ mất gói.
  - `[MỞ RỘNG của 1cbf0d56]` (id:`a06feca4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Trong 4 tham số QoS cơ bản, tham số nào đo **mức độ chênh lệch/biến thiên độ trễ** giữa các gói tin liên tiếp đến đích?
    - A. Jitter (Độ rung/biến thiên trễ). ✅
    - B. Bandwidth (Băng thông).
    - C. Throughput (Thông lượng).
    - D. Packet Loss Rate (Tỉ lệ mất gói).
    - *Giải thích:* Đáp án đúng: Đúng: Jitter là thước đo độ biến thiên của độ trễ truyền gói.
- `[ĐẠI DIỆN]` (id:`75ca9704` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
  **Câu hỏi:** Một liên kết 1 Mb/s được chia sẻ cho nhiều người dùng. Mỗi người dùng khi hoạt động cần 100 kb/s, nhưng chỉ hoạt động 10% thời gian. So với chuyển mạch kênh (tối đa 10 người dùng), chuyển mạch gói cho phép tối đa khoảng bao nhiêu người dùng cùng xác suất nghẽn rất thấp (dưới 0,001)?
  - A. 35 người dùng. ✅
  - B. 10 người dùng.
  - C. 100 người dùng.
  - D. 5 người dùng.
  - *Giải thích:* Đáp án đúng: Đúng: Liên kết chịu được tối đa $10$ người phát đồng thời; với $35$ người và xác suất hoạt động $0{,}1$, xác suất có hơn $10$ người cùng phát theo phân phối nhị thức chỉ khoảng $0{,}0004 < 0{,}001$.
  - `[MỞ RỘNG của 75ca9704]` (id:`ce088c22` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một liên kết 3 Mb/s được chia sẻ cho nhiều người dùng hoạt động độc lập. Mỗi người dùng khi hoạt động cần 200 kb/s, nhưng chỉ hoạt động 10% thời gian. So với chuyển mạch kênh (tối đa 15 người dùng), chuyển mạch gói cho phép tối đa bao nhiêu người dùng với xác suất có nhiều người cùng hoạt động hơn khả năng phục vụ của liên kết nhỏ hơn 0,001?
    - A. 15 người dùng.
    - B. 45 người dùng.
    - C. 68 người dùng. ✅
    - D. 150 người dùng.
    - *Giải thích:* Đáp án đúng: Đúng. Với 68 người, xác suất hơn 15 người cùng hoạt động xấp xỉ 0,00091, vẫn nhỏ hơn 0,001.
- `[ĐẠI DIỆN]` (id:`a0103959` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
  **Câu hỏi:** Phát biểu nào đúng khi so sánh mạng datagram với mạng mạch ảo (Virtual Circuit)?
  - A. Datagram cần pha thiết lập trước; mạch ảo gửi gói đầu tiên mà không cần trạng thái.
  - B. Datagram định tuyến từng gói theo địa chỉ đích; mạch ảo chuyển tiếp theo nhãn đã thiết lập. ✅
  - C. Datagram dùng nhãn tại router; mạch ảo tra địa chỉ đích đầy đủ ở từng chặng nhảy.
  - D. Datagram bảo đảm các gói tới đúng thứ tự; mạch ảo để gói đi nhiều tuyến tùy ý.
  - *Giải thích:* Đáp án đúng: Đúng: datagram quyết định tuyến cho từng gói dựa trên địa chỉ đích, còn mạch ảo chuyển tiếp dựa trên nhãn VCI gắn với tuyến đã thiết lập.
  - `[MỞ RỘNG của a0103959]` (id:`9ce00383` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trong mạng chuyển mạch gói **mạch ảo (Virtual Circuit)**, thông tin nào trong header mỗi gói giúp router tra cứu nhanh cổng ra và đổi nhãn mà không cần dùng địa chỉ đích toàn cục dài?
    - A. Số định danh mạch ảo (VC Identifier / Label) ngắn được thiết lập sẵn cho phiên. ✅
    - B. Địa chỉ MAC nguồn 48-bit của card mạng gốc.
    - C. Tên miền đầy đủ (FQDN) của máy chủ đích.
    - D. Đa thức kiểm tra lỗi CRC-32 ở cuối khung Ethernet.
    - *Giải thích:* Đáp án đúng: Đúng: Mỗi chặng chỉ tra và hoán đổi VC ID ngắn gọn trong bảng chuyển tiếp.
- `[ĐẠI DIỆN]` (id:`aa3ae2ef` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p1`])
  **Câu hỏi:** Phát biểu nào đúng về thời gian thiết lập trước khi truyền dữ liệu đầu tiên?
  - A. Chuyển mạch kênh không cần thiết lập vì các thuê bao đã nối dây cố định với nhau.
  - B. Datagram phải thiết lập mạch vật lý lâu hơn chuyển mạch kênh trước gói đầu tiên.
  - C. Cả hai đều phải thiết lập kênh xong mới được tách dữ liệu thành các gói nhỏ.
  - D. Chuyển mạch kênh cần thiết lập kênh dành riêng, còn datagram gửi gói mà không cần mạch trước. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì chuyển mạch kênh phải dành riêng tài nguyên trên toàn tuyến trước khi truyền, trong khi datagram không cần pha thiết lập này.
  - `[MỞ RỘNG của aa3ae2ef]` (id:`51be9496` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p1`])
    **Câu hỏi:** Trong một mạng có độ trễ khứ hồi rất cao, nếu cần gửi ngay **chỉ một gói thông báo cực nhỏ** (vài chục byte) mà không cần giữ tài nguyên lâu, ưu thế lớn nhất của chuyển mạch gói datagram so với chuyển mạch kênh là gì?
    - A. Phát gói đi ngay lập tức mà không mất thời gian pha thiết lập kênh (call setup) trước đó. ✅
    - B. Không bao giờ cần thêm bất kỳ byte header nào vào gói dữ liệu.
    - C. Luôn bảo đảm không bao giờ xảy ra trễ hàng đợi tại mọi router.
    - D. Tự động tạo đường truyền quang vật lý riêng nối thẳng tới đích.
    - *Giải thích:* Đáp án đúng: Đúng: Loại bỏ pha thiết lập kênh giúp gói tin nhỏ được đẩy đi ngay lập tức.
- `[ĐẠI DIỆN]` (id:`b7251b6e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p8`, `t5`])
  **Câu hỏi:** Cần gửi một thông điệp dài 6 Mb qua 3 liên kết nối tiếp (2 router ở giữa) đều có tốc độ 1,5 Mb/s. Nếu chia thông điệp thành 3 gói bằng nhau (mỗi gói 2 Mb) và truyền theo kiểu chuyển mạch gói có ống dẫn (pipelining), bỏ qua trễ lan truyền và header, tổng thời gian gửi xong toàn bộ thông điệp là bao nhiêu?
  - A. 6,67 giây. ✅
  - B. 12 giây.
  - C. 4 giây.
  - D. 8 giây.
  - *Giải thích:* Đáp án đúng: Đúng vì mỗi gói cần $2/1{,}5=4/3$ giây trên một liên kết; gói đầu tới đích sau $3\times4/3=4$ giây, hai gói sau nối tiếp cách nhau $4/3$ giây nên tổng là $4+2\times4/3=20/3\approx6{,}67$ giây.
  - `[MỞ RỘNG của b7251b6e]` (id:`4718dab6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p8`, `t5`])
    **Câu hỏi:** Cần gửi một thông điệp dài $8\text{ Mb}$ qua 3 liên kết nối tiếp (2 router trung gian) đều có tốc độ $2\text{ Mb/s}$. Chia thông điệp thành $4$ gói bằng nhau (mỗi gói $2\text{ Mb}$) và truyền pipeline liên tục, bỏ qua trễ lan truyền và header. Tổng thời gian gửi xong toàn bộ thông điệp là bao nhiêu?
    - A. $6\text{ giây}$. ✅
    - B. $12\text{ giây}$.
    - C. $4\text{ giây}$.
    - D. $8\text{ giây}$.
    - *Giải thích:* Đáp án đúng: Đúng: Gói 1 tới đích hết 3 s, 3 gói còn lại nối đuôi mỗi gói 1 s $\Rightarrow 6\text{ giây}$.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t04__p1` (3 đại diện + 8 mở rộng)

Chuyển mạch kênh (Circuit Switching): Thiết lập kênh vật lý dành riêng trước khi truyền (3 pha: Thiết lập → Truyền → Giải phóng). Đảm bảo băng thông và độ trễ ổn định nhưng lãng phí nghiêm trọng với lưu lượng máy tính có tính đột biến (bursty).

- `[ĐẠI DIỆN]` (id:`4d934e46` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
  **Câu hỏi:** Nhược điểm chính của chuyển mạch kênh so với chuyển mạch gói khi phục vụ lưu lượng truy cập web có tính bùng nổ theo đợt (bursty traffic) là gì?
  - A. Lãng phí băng thông trong các khoảng thời gian im lặng giữa hai đợt truyền. ✅
  - B. Không thể đảm bảo thứ tự dữ liệu nhận được ở phía đích.
  - C. Mỗi gói dữ liệu phải mang theo địa chỉ IP đích đầy đủ.
  - D. Luôn bị mất gói tại hàng đợi của mọi router trung gian.
  - *Giải thích:* Đáp án đúng: Đúng: Kênh được dành riêng suốt phiên, nên khi người dùng ngừng tải để đọc trang, băng thông vẫn bị giữ và không thể chia cho người khác.
  - `[MỞ RỘNG của 4d934e46]` (id:`80d66d2e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Vì sao chuyển mạch kênh kém hiệu quả với lưu lượng máy tính có tính đột biến (bursty)?
    - A. Các gói thường đến sai thứ tự vì mỗi gói được định tuyến độc lập qua mạng lõi.
    - B. Độ trễ biến thiên lớn vì tuyến truyền thay đổi liên tục trong cùng một phiên.
    - C. Không thể truyền thoại thời gian thực vì băng thông của kênh không được bảo đảm.
    - D. Kênh dành riêng vẫn bị giữ trong lúc hai bên không gửi, gây lãng phí băng thông. ✅
    - *Giải thích:* Đáp án đúng: Đúng: lưu lượng bursty có nhiều khoảng im lặng, nhưng kênh dành riêng vẫn bị chiếm và không thể chia cho người dùng khác, gây lãng phí băng thông.
  - `[MỞ RỘNG của 4d934e46]` (id:`d4fd5e97` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Khi lưu lượng truy cập web có tính chất bùng nổ (gửi 1 đợt rồi im lặng dài), điểm mạnh khiến **chuyển mạch gói** vượt trội hơn chuyển mạch kênh về mặt **khả năng chịu lỗi nút** là gì?
    - A. Nếu một router trung gian hỏng, các gói tin sau có thể định tuyến vòng qua đường khác mà không làm mất hết kết nối cố định. ✅
    - B. Mọi gói tin tự động được lưu vĩnh viễn trên card mạng khi toàn bộ mạng mất điện.
    - C. Chuyển mạch gói hoàn toàn không sử dụng thiết bị router trung gian.
    - D. Chuyển mạch gói luôn giữ cố định đường đi vật lý ngay cả khi đứt cáp.
    - *Giải thích:* Đáp án đúng: Đúng: Tính phi trạng thái của mạng datagram giúp định tuyến lại linh hoạt khi liên kết/nút lỗi.
  - `[MỞ RỘNG của 4d934e46]` (id:`e502769a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Nếu một liên kết $1\text{ Mbps}$ phục vụ người dùng duyệt web chỉ phát dữ liệu $10\%$ thời gian (mỗi người cần $100\text{ kbps}$ khi hoạt động), tại sao **chuyển mạch gói** phục vụ được nhiều người hơn hẳn **chuyển mạch kênh**?
    - A. Chuyển mạch gói dùng ghép kênh thống kê (statistical multiplexing) nên tận dụng khoảng im lặng của người này cho người khác. ✅
    - B. Chuyển mạch gói nén tốc độ ánh sáng trong cáp quang xuống bằng một phần mười.
    - C. Chuyển mạch kênh chỉ cho phép đúng 1 người kết nối trên mọi đường truyền $1\text{ Mbps}$.
    - D. Chuyển mạch gói tự động nhân đôi băng thông vật lý khi có nhiều người truy cập cùng lúc.
    - *Giải thích:* Đáp án đúng: Đúng: Ghép kênh thống kê giúp chia sẻ linh hoạt toàn bộ băng thông theo nhu cầu thực tế.
- `[ĐẠI DIỆN]` (id:`7ee49a36` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Đặc điểm cốt lõi của chuyển mạch kênh (Circuit Switching) là gì?
  - A. Lưu toàn bộ bản tin tại mỗi nút trung gian rồi mới chuyển tiếp sang nút kế tiếp.
  - B. Dành riêng một kênh có băng thông xác định cho phiên truyền từ lúc thiết lập tới lúc giải phóng. ✅
  - C. Chia kênh thành các khe thời gian và cấp phát động cho nhiều phiên theo nhu cầu tức thời.
  - D. Gửi ngay từng gói độc lập, mỗi gói tự chọn tuyến mà không cần thiết lập trước.
  - *Giải thích:* Đáp án đúng: Đúng: Chuyển mạch kênh thiết lập trước một kênh dành riêng có băng thông xác định, giữ kênh trong suốt quá trình truyền rồi mới giải phóng.
  - `[MỞ RỘNG của 7ee49a36]` (id:`4c9ebef4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một cuộc gọi thoại truyền thống, sau khi hai bên kết nối, đường truyền vẫn được giữ nguyên cho riêng cuộc gọi đó ngay cả khi cả hai cùng im lặng vài giây. Hiện tượng này phản ánh đặc tính nào của chuyển mạch kênh?
    - A. Tài nguyên được cấp phát động theo từng gói tin gửi đi
    - B. Tài nguyên được dành riêng suốt phiên dù không có dữ liệu ✅
    - C. Dữ liệu được lưu đệm tại mỗi nút trước khi chuyển tiếp
    - D. Mỗi đoạn dữ liệu tự chọn tuyến độc lập tới đích đến
    - *Giải thích:* Đáp án đúng: Đúng, kênh được giữ riêng suốt phiên bất kể mức sử dụng thực tế.
  - `[MỞ RỘNG của 7ee49a36]` (id:`c0cab279` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Kỹ thuật chuyển mạch nào thiết lập và dành riêng một kênh truyền vật lý cố định suốt thời gian liên lạc giữa hai đầu mút (như mạng điện thoại PSTN truyền thống)?
    - A. Chuyển mạch kênh (Circuit Switching). ✅
    - B. Chuyển mạch gói (Packet Switching).
    - C. Định tuyến trạng thái liên kết (Link-State).
    - D. Đa truy cập tránh xung đột (CSMA/CA).
    - *Giải thích:* Đáp án đúng: Đúng: Chuyển mạch kênh thiết lập trước một kênh dành riêng từ đầu đến cuối và giữ cố định băng thông suốt phiên liên lạc, đúng cơ chế của PSTN truyền thống.
  - `[MỞ RỘNG của 7ee49a36]` (id:`c734b0f0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một ứng dụng yêu cầu độ trễ truyền ổn định và băng thông bảo đảm liên tục trong suốt phiên, chấp nhận lãng phí khi lưu lượng thấp. Kỹ thuật chuyển mạch nào phù hợp nhất với yêu cầu này?
    - A. Chuyển mạch gói vì chia sẻ kênh linh hoạt giữa nhiều phiên
    - B. Chuyển mạch thông báo vì lưu toàn bộ bản tin tại nút trung gian
    - C. Chuyển mạch kênh vì thiết lập trước kênh riêng có băng thông cố định ✅
    - D. Chuyển mạch gói datagram vì mỗi gói tự chọn tuyến tối ưu nhất
    - *Giải thích:* Đáp án đúng: Đúng, kênh riêng được thiết lập trước bảo đảm băng thông và độ trễ ổn định.
  - `[MỞ RỘNG của 7ee49a36]` (id:`d2aa9ad7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Để chia sẻ một đường trục vật lý giữa nhiều cuộc gọi đồng thời trong **chuyển mạch kênh**, hai kỹ thuật ghép kênh kinh điển thường được sử dụng là gì?
    - A. Ghép kênh phân chia tần số (FDM) và ghép kênh phân chia thời gian (TDM). ✅
    - B. Phát hiện xung đột (CSMA/CD) và tránh xung đột (CSMA/CA).
    - C. Định tuyến vectơ khoảng cách (RIP) và trạng thái liên kết (OSPF).
    - D. Nhồi bit (Bit Stuffing) và nhồi byte (Byte Stuffing).
    - *Giải thích:* Đáp án đúng: Đúng: FDM và TDM là hai kỹ thuật ghép kênh nền tảng của chuyển mạch kênh.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:aa3ae2ef` — Phát biểu nào đúng về thời gian thiết lập trước khi truyền dữ liệu đầu tiên?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của aa3ae2ef]` `id:51be9496` — Trong một mạng có độ trễ khứ hồi rất cao, nếu cần gửi ngay **chỉ một gói thông báo cực nhỏ** (vài chục byte) mà không c…

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t04__t1` (1 đại diện + 1 mở rộng)

Nhầm mạng IP dùng chuyển mạch mạch ảo (IP dùng Datagram không kết nối).

- `[ĐẠI DIỆN]` (id:`90941651` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
  **Câu hỏi:** Mạng IP của Internet chuyển tiếp dữ liệu ở tầng mạng chủ yếu theo cơ chế nào?
  - A. Chuyển mạch gói datagram, định tuyến từng gói dựa trên địa chỉ đích ✅
  - B. Chuyển mạch mạch ảo, gán nhãn cố định cho các gói trong một phiên
  - C. Chuyển mạch kênh, thiết lập mạch vật lý dành riêng trước mỗi phiên truyền
  - D. Chuyển mạch thông báo, lưu trọn bản tin tại từng nút trước khi chuyển tiếp
  - *Giải thích:* Đáp án đúng: Đúng: IP là mạng datagram không kết nối; mỗi gói mang địa chỉ đích và được router chuyển tiếp độc lập theo bảng định tuyến.
  - `[MỞ RỘNG của 90941651]` (id:`52a21d5c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Hệ thống **điện thoại cố định truyền thống (PSTN)** sử dụng kỹ thuật chuyển mạch nào để bảo đảm độ trễ ổn định và băng thông dành riêng suốt cuộc gọi?
    - A. Chuyển mạch kênh (Circuit Switching). ✅
    - B. Chuyển mạch gói không kết nối (Datagram Packet Switching).
    - C. Chuyển mạch khung quảng bá (Ethernet Broadcast).
    - D. Truy cập ngẫu nhiên không khe (Pure ALOHA).
    - *Giải thích:* Đáp án đúng: Đúng: PSTN là ví dụ kinh điển nhất của chuyển mạch kênh dành riêng tài nguyên.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t04__p2` (1 đại diện + 1 mở rộng)

Chuyển mạch gói (Packet Switching): Chia dữ liệu thành các gói nhỏ, chia sẻ băng thông linh hoạt theo nhu cầu (ghép kênh thống kê). Internet chọn chuyển mạch gói (kiểu Datagram không kết nối) thay vì chuyển mạch kênh vì tận dụng đường truyền cao hơn nhiều cho lưu lượng bursty, phục vụ được nhiều người dùng đồng thời và tự động định tuyến vòng qua liên kết hỏng.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:4d934e46` — Nhược điểm chính của chuyển mạch kênh so với chuyển mạch gói khi phục vụ lưu lượng truy cập web có tính bùng nổ theo đợ…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 4d934e46]` `id:d4fd5e97` — Khi lưu lượng truy cập web có tính chất bùng nổ (gửi 1 đợt rồi im lặng dài), điểm mạnh khiến **chuyển mạch gói** vượt t…

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t04__t2` (4 đại diện + 3 mở rộng)

Nhầm Jitter là độ trễ trung bình — Jitter là **độ biến thiên (dao động) của độ trễ** giữa các gói liên tiếp, ảnh hưởng nặng nhất tới âm thanh/video thời gian thực.

- `[ĐẠI DIỆN]` (id:`01c3a513` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
  **Câu hỏi:** Khi thiết kế QoS, vì sao lưu lượng thoại và hội nghị trực tiếp nhạy với jitter và độ trễ hơn là với thông lượng thuần túy?
  - A. Vì thoại cần băng thông rất lớn nên mọi biến động thông lượng đều làm tiếng bị vỡ ngay lập tức
  - B. Vì giao thức thoại tự tăng tốc độ gửi khi độ trễ tăng nên dễ gây nghẽn cho mạng lõi
  - C. Vì dữ liệu thoại phát theo thời gian thực, gói tới muộn hoặc lệch nhịp sẽ không dùng được nữa ✅
  - D. Vì thoại dùng TCP nên mỗi gói tới muộn đều kích hoạt truyền lại toàn bộ cuộc gọi
  - *Giải thích:* Đáp án đúng: Đúng: âm thanh và hình ảnh phải được phát theo đúng nhịp thời gian thực, nên gói đến quá muộn hoặc lệch nhịp sẽ bị bỏ như gói mất.
  - `[MỞ RỘNG của 01c3a513]` (id:`ab5956f5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
    **Câu hỏi:** Để giảm ảnh hưởng của **jitter (biến thiên độ trễ)** đối với cuộc gọi thoại VoIP hoặc phát video trực tiếp, phía máy nhận thường áp dụng kỹ thuật gì?
    - A. Bộ đệm chống rung (Jitter Buffer / Playout Buffer) để phát lại đều đặn theo nhịp thời gian. ✅
    - B. Tăng thời gian chờ TCP handshake lên gấp 10 lần trước khi mở micro.
    - C. Gửi lại toàn bộ cuộc gọi qua giao thức SMTP để đảm bảo thứ tự.
    - D. Tắt hoàn toàn việc đánh dấu thời gian (timestamp) trong gói tin.
    - *Giải thích:* Đáp án đúng: Đúng: Playout/Jitter Buffer là giải pháp chuẩn để hấp thụ độ lệch nhịp của các gói thời gian thực.
- `[ĐẠI DIỆN]` (id:`6cde859c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
  **Câu hỏi:** Khi gọi thoại qua Internet, tiếng nói lúc nhanh lúc chậm, có đoạn bị ngắt quãng dù tốc độ trung bình vẫn đủ cao. Hiện tượng biến thiên độ trễ giữa các gói tin này được gọi là gì?
  - A. Độ trễ xử lý tại các nút chuyển mạch trung gian
  - B. Độ rung pha của độ trễ, thường gọi là jitter ✅
  - C. Thời gian xếp hàng của gói tin trong bộ đệm
  - D. Thời gian phát một gói tin lên đường truyền
  - *Giải thích:* Đáp án đúng: Đúng, jitter mô tả mức độ thay đổi của độ trễ giữa các gói.
- `[ĐẠI DIỆN]` (id:`8f886d28` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
  **Câu hỏi:** Vì sao chuyển mạch gói datagram có thể gây jitter và giao gói sai thứ tự?
  - A. Tốc độ ánh sáng trong sợi quang thay đổi theo nội dung của từng gói tin.
  - B. Mỗi gói không mang địa chỉ đích nên router phải đoán tuyến cho từng gói.
  - C. Các gói có thể chờ hàng đợi khác nhau hoặc đi theo tuyến khác nhau. ✅
  - D. Một kênh vật lý cố định bị khóa trước nên gói sau phải chờ phiên kết thúc.
  - *Giải thích:* Đáp án đúng: Đúng: mỗi gói được định tuyến độc lập nên có thể đi các tuyến khác nhau hoặc chờ hàng đợi lâu ngắn khác nhau, làm độ trễ dao động và thứ tự đến bị đảo.
  - `[MỞ RỘNG của 8f886d28]` (id:`3d60cfa5` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
    **Câu hỏi:** Trong trường hợp hai gói tin của cùng một kết nối TCP tới máy đích bị **đảo ngược thứ tự** (gói 2 đến trước gói 1) trên mạng datagram, tầng nào chịu trách nhiệm xếp lại cho đúng thứ tự ban đầu?
    - A. Tầng Giao vận (TCP) tại máy đích dựa trên số thứ tự (Sequence Number). ✅
    - B. Tầng Mạng (IP) tại router trung gian cuối cùng trước máy đích.
    - C. Tầng Liên kết dữ liệu (Ethernet) thông qua trường FCS.
    - D. Tầng Vật lý bằng cách đảo chiều điện áp trên đường dây.
    - *Giải thích:* Đáp án đúng: Đúng: TCP dùng Sequence Number để khôi phục chính xác thứ tự dòng byte tại máy nhận.
- `[ĐẠI DIỆN]` (id:`ba1f653a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
  **Câu hỏi:** Loại ứng dụng nào chịu ảnh hưởng nghiêm trọng nhất khi mạng có độ biến thiên trễ (Jitter) cao dù băng thông trung bình vẫn lớn?
  - A. Cuộc gọi thoại VoIP và hội nghị truyền hình thời gian thực. ✅
  - B. Tải tệp tài liệu dung lượng lớn về máy tính để xem sau.
  - C. Gửi thư điện tử văn bản không yêu cầu phản hồi tức thì.
  - D. Sao lưu dữ liệu định kỳ vào ban đêm sang máy chủ dự phòng.
  - *Giải thích:* Đáp án đúng: Đúng vì thoại và hình ảnh thời gian thực cần các gói đến đều nhịp để phát liên tục; jitter cao gây giật hình, méo tiếng hoặc mất đoạn âm thanh.
  - `[MỞ RỘNG của ba1f653a]` (id:`9fba510b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
    **Câu hỏi:** Ngược lại với VoIP, ứng dụng nào dưới đây **chấp nhận độ trễ và jitter tương đối cao** nhưng đòi hỏi **bảo toàn dữ liệu tuyệt đối (0% mất mát)**?
    - A. Tải tệp tài liệu cài đặt phần mềm hoặc sao lưu cơ sở dữ liệu. ✅
    - B. Cuộc gọi video trực tiếp hai chiều (Video Conferencing).
    - C. Trò chuyện thoại trực tiếp qua mạng (VoIP).
    - D. Điều khiển drone/robot theo thời gian thực qua mạng vô tuyến.
    - *Giải thích:* Đáp án đúng: Đúng: Tải tệp/CSDL ưu tiên toàn vẹn tuyệt đối (dùng TCP) hơn là độ trễ siêu thấp.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t04__p3` (4 đại diện + 4 mở rộng)

Phân biệt 2 kiểu chuyển mạch gói: Datagram (mỗi gói định tuyến độc lập như mạng IP, có thể đến sai thứ tự/gây jitter) và Mạch ảo Virtual Circuit (thiết lập đường logic gắn nhãn VCI trước, mọi gói đi theo đúng một tuyến cố định). Cơ chế nỗ lực tối đa (best-effort) của IP nghĩa là mạng cố gắng chuyển gói nhưng không cam kết băng thông, thứ tự hay chống mất gói.

- `[ĐẠI DIỆN]` (id:`05b0a6d7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Cơ chế truyền “nỗ lực tối đa” (best-effort) của mạng gói tin nghĩa là gì?
  - A. Mạng cố gắng chuyển tiếp gói nhưng không bảo đảm giao, thứ tự hay độ trễ. ✅
  - B. Mạng chỉ gửi mỗi gói một lần và cấm tầng trên truyền lại khi phát hiện mất.
  - C. Mạng bảo đảm giao gói đúng thứ tự nhưng không bảo đảm độ trễ tối đa.
  - D. Mạng dành riêng băng thông cho mỗi phiên để tránh mất gói khi tắc nghẽn.
  - *Giải thích:* Đáp án đúng: Đúng: best-effort nghĩa là mạng cố chuyển gói nhưng không cam kết giao thành công, đúng thứ tự, đúng hạn hay đủ băng thông.
  - `[MỞ RỘNG của 05b0a6d7]` (id:`6959a2fb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi ứng dụng cần truyền dữ liệu **tin cậy** (đủ bit, đúng thứ tự) trên nền mạng IP "nỗ lực tối đa" (best-effort), phần bù độ tin cậy này được bổ sung chủ yếu ở đâu?
    - A. Ở tầng Giao vận đầu cuối (TCP) thông qua cơ chế số thứ tự, ACK và truyền lại. ✅
    - B. Ở dây cáp đồng vật lý bằng cách tăng điện áp phát tín hiệu.
    - C. Ở từng bộ lặp (Repeater) tầng 1 dọc theo đường truyền.
    - D. Ở bản thân thiết kế best-effort của giao thức IPv4 mà không cần TCP.
    - *Giải thích:* Đáp án đúng: Đúng: TCP (tầng 4 tại hai host đầu cuối) biến kênh best-effort thành luồng byte tin cậy.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:8f886d28` — Vì sao chuyển mạch gói datagram có thể gây jitter và giao gói sai thứ tự?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 8f886d28]` `id:3d60cfa5` — Trong trường hợp hai gói tin của cùng một kết nối TCP tới máy đích bị **đảo ngược thứ tự** (gói 2 đến trước gói 1) trên…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:90941651` — Mạng IP của Internet chuyển tiếp dữ liệu ở tầng mạng chủ yếu theo cơ chế nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 90941651]` `id:52a21d5c` — Hệ thống **điện thoại cố định truyền thống (PSTN)** sử dụng kỹ thuật chuyển mạch nào để bảo đảm độ trễ ổn định và băng…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:a0103959` — Phát biểu nào đúng khi so sánh mạng datagram với mạng mạch ảo (Virtual Circuit)?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a0103959]` `id:9ce00383` — Trong mạng chuyển mạch gói **mạch ảo (Virtual Circuit)**, thông tin nào trong header mỗi gói giúp router tra cứu nhanh…

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t04__t3` (1 đại diện + 1 mở rộng)

VPN không phải là đường truyền vật lý riêng; đây là đường hầm logic, thường được mã hóa, chạy trên hạ tầng mạng công cộng.

- `[ĐẠI DIỆN]` (id:`459e1aba` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t3`])
  **Câu hỏi:** Khi nhiều nhân viên làm việc từ xa cần kết nối an toàn vào mạng doanh nghiệp nội bộ qua Internet công cộng, giải pháp nào được ưu tiên sử dụng?
  - A. Mạng riêng ảo VPN (Virtual Private Network). ✅
  - B. Chuyển mạch kênh cố định tới từng máy cá nhân.
  - C. Phát quảng bá trực tiếp dữ liệu nội bộ ra toàn cầu.
  - D. Cấu hình máy khách không dùng giao thức mạng IP.
  - *Giải thích:* Đáp án đúng: Đúng: VPN tạo đường hầm mã hóa qua Internet, giúp máy từ xa truy cập mạng nội bộ như đang ở trong doanh nghiệp.
  - `[MỞ RỘNG của 459e1aba]` (id:`c0ff0b95` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t3`])
    **Câu hỏi:** Cơ chế nào giúp **mạng riêng ảo (VPN)** bảo vệ dữ liệu nội bộ khi truyền qua hạ tầng Internet công cộng không tin cậy?
    - A. Đóng gói đường hầm (tunneling) kết hợp mã hóa và xác thực gói tin giữa hai đầu kết nối. ✅
    - B. Ánh xạ địa chỉ IP nội bộ sang IP công cộng bằng NAT mà không cần mã hóa nội dung gói tin.
    - C. Phân tách các phòng ban bằng VLAN 802.1Q trên cùng một switch tầng 2 trong mạng cục bộ.
    - D. Sử dụng bộ nhớ đệm của máy chủ Proxy HTTP để tăng tốc độ tải lại các trang web tĩnh.
    - *Giải thích:* Đáp án đúng: VPN bảo vệ dữ liệu qua Internet bằng cơ chế đóng gói đường hầm (tunneling) kết hợp mã hóa và xác thực; NAT, VLAN hay HTTP Proxy không tự tạo đường hầm mã hóa đầu–cuối qua Internet. | VPN bảo vệ dữ liệu qua Internet bằng cơ chế đóng gói đường hầm (tunneling) kết hợp mã hóa và xác thực; NAT, VLAN hay HTTP Proxy không tự tạo đường hầm mã hóa đầu–cuối qua Internet.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t04__p4` (6 đại diện + 4 mở rộng)

Quản lý chất lượng dịch vụ (QoS — Quality of Service): Tập cơ chế đo lường và đảm bảo hiệu năng cho từng loại lưu lượng (đặc biệt VoIP, hội nghị truyền hình). 4 tham số QoS cốt lõi gồm: Băng thông (Bandwidth/Throughput), Độ trễ (Delay), Biến thiên độ trễ (Jitter) và Tỉ lệ mất gói (Packet Loss). Các kỹ thuật đảm bảo QoS gồm lập lịch hàng đợi ưu tiên (Priority Queuing), định hình lưu lượng (Traffic Shaping) và phân lớp ưu tiên (DiffServ).

- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:01c3a513` — Khi thiết kế QoS, vì sao lưu lượng thoại và hội nghị trực tiếp nhạy với jitter và độ trễ hơn là với thông lượng thuần t…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 01c3a513]` `id:ab5956f5` — Để giảm ảnh hưởng của **jitter (biến thiên độ trễ)** đối với cuộc gọi thoại VoIP hoặc phát video trực tiếp, phía máy nh…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1cbf0d56` — Trong quản lý chất lượng dịch vụ QoS, bốn tham số cơ bản thường dùng để đánh giá chất lượng đường truyền gồm những tham…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1cbf0d56]` `id:a06feca4` — Trong 4 tham số QoS cơ bản, tham số nào đo **mức độ chênh lệch/biến thiên độ trễ** giữa các gói tin liên tiếp đến đích?
- `[ĐẠI DIỆN]` (id:`4dd2c603` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Kỹ thuật nào sau đây được router sử dụng để triển khai QoS nhằm ưu tiên lưu lượng thoại/video đi trước lưu lượng tải tệp thông thường?
  - A. Lập lịch hàng đợi ưu tiên (Priority Queuing) và phân lớp lưu lượng. ✅
  - B. Tắt kiểm tra tiêu đề gói tin IPv4 tại mọi chặng trung gian.
  - C. Chuyển toàn bộ các gói tin thành bản tin quảng bá Broadcast.
  - D. Tăng gấp đôi giá trị TTL của tất cả gói tin đi qua mạng.
  - *Giải thích:* Đáp án đúng: Đúng: Router phân lớp gói tin, chẳng hạn theo DiffServ, rồi dùng hàng đợi ưu tiên để phục vụ lưu lượng thời gian thực trước lưu lượng tải tệp.
  - `[MỞ RỘNG của 4dd2c603]` (id:`cfc68d6a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong mô hình **DiffServ** để triển khai QoS trên mạng lõi IP, router biên và router lõi phối hợp như thế nào nhằm ưu tiên gói thoại/video?
    - A. Router biên phân loại và đánh dấu trường DSCP; router lõi ưu tiên lập lịch hàng đợi theo nhãn đó. ✅
    - B. Mọi router lõi phải mở từng gói thoại để giải mã toàn bộ âm thanh trước khi chuyển tiếp.
    - C. Router biên chuyển toàn bộ gói thoại sang giao thức email SMTP để đi đường riêng.
    - D. Router lõi xóa toàn bộ địa chỉ IP đích để giảm thời gian kiểm tra gói.
    - *Giải thích:* Đáp án đúng: Đúng: Phân loại/đánh dấu tại biên (Edge) và chuyển tiếp theo lớp (Core) là nguyên lý của DiffServ.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:6cde859c` — Khi gọi thoại qua Internet, tiếng nói lúc nhanh lúc chậm, có đoạn bị ngắt quãng dù tốc độ trung bình vẫn đủ cao. Hiện t…
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:ba1f653a` — Loại ứng dụng nào chịu ảnh hưởng nghiêm trọng nhất khi mạng có độ biến thiên trễ (Jitter) cao dù băng thông trung bình…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của ba1f653a]` `id:9fba510b` — Ngược lại với VoIP, ứng dụng nào dưới đây **chấp nhận độ trễ và jitter tương đối cao** nhưng đòi hỏi **bảo toàn dữ liệu…
- `[ĐẠI DIỆN]` (id:`e723818d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Lưu lượng thoại VoIP thường được đánh dấu DSCP EF và đưa vào hàng đợi ưu tiên. Vì sao hàng đợi ưu tiên này vẫn cần giới hạn băng thông?
  - A. Để các gói thoại bị đánh dấu lại thành best-effort khi mạng bắt đầu có dấu hiệu nghẽn
  - B. Để router có thời gian mã hóa lại lưu lượng thoại trước khi chuyển tiếp ra liên kết
  - C. Để địa chỉ IP của điện thoại không bị lộ ra ngoài khi lưu lượng đi qua mạng lõi
  - D. Để thoại không chiếm hết liên kết và làm đói (starvation) các loại lưu lượng còn lại ✅
  - *Giải thích:* Đáp án đúng: Đúng: Hàng đợi ưu tiên nghiêm ngặt phục vụ thoại trước mọi lưu lượng khác; nếu không giới hạn tốc độ, lưu lượng ưu tiên có thể chiếm toàn bộ liên kết và làm đói dữ liệu thường. Giới hạn băng thông cho hàng đợi EF giữ độ trễ thoại thấp mà vẫn chừa chỗ cho lưu lượng khác.

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t04__t4` (1 đại diện + 2 mở rộng)

Chuyển mạch thông báo lưu và chuyển tiếp **toàn bộ thông báo** tại nút trung gian, còn chuyển mạch gói chia dữ liệu thành các gói nhỏ để pipelining.

- `[ĐẠI DIỆN]` (id:`b68272d1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
  **Câu hỏi:** Trong chuyển mạch thông báo (Message Switching), nút trung gian phải làm gì?
  - A. Tách thông báo thành gói nhỏ để gửi song song theo nhiều tuyến khác nhau.
  - B. Thiết lập đường dây dành riêng nối thẳng nguồn với đích trước khi nhận tin.
  - C. Nhận và lưu toàn bộ thông báo rồi mới chuyển tiếp khi tuyến ra sẵn sàng. ✅
  - D. Chuyển tiếp từng bit ngay khi nhận, không cần đệm hay kiểm tra tính trọn vẹn.
  - *Giải thích:* Đáp án đúng: Đúng vì chuyển mạch thông báo hoạt động theo nguyên lý lưu trữ và chuyển tiếp: nút trung gian nhận trọn thông báo, lưu lại rồi mới gửi tiếp.
  - `[MỞ RỘNG của b68272d1]` (id:`8fb5c532` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
    **Câu hỏi:** Một hệ thống chuyển điện báo nhận được toàn bộ bản tin tại nút trung gian nhưng tuyến ra đang bận. Nút này xử lý bản tin như thế nào?
    - A. Chia bản tin thành nhiều gói nhỏ rồi gửi đồng thời qua các tuyến khác nhau.
    - B. Lưu toàn bộ bản tin trong bộ đệm, chờ tuyến ra rảnh rồi chuyển tiếp nguyên vẹn. ✅
    - C. Thiết lập kênh truyền dành riêng giữa nguồn và đích trước khi chuyển bản tin.
    - D. Phát lại từng ký tự ngay khi nhận được mà không chờ nhận đủ toàn bộ bản tin.
    - *Giải thích:* Đáp án đúng: Đúng: toàn bộ thông báo được lưu đệm và chỉ chuyển tiếp khi tuyến ra sẵn sàng.
  - `[MỞ RỘNG của b68272d1]` (id:`d6d584ec` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
    **Câu hỏi:** Vì sao chuyển mạch thông báo thường gây độ trễ lớn và không phù hợp với truyền thoại thời gian thực?
    - A. Vì mỗi nút phải thiết lập một kênh vật lý dành riêng trước khi nhận thông báo.
    - B. Vì thông báo bị chia thành các gói nhỏ nên đích phải chờ sắp xếp lại thứ tự.
    - C. Vì mỗi nút phải nhận đủ và lưu toàn bộ thông báo trước khi chuyển tiếp sang nút kế. ✅
    - D. Vì mỗi nút chỉ chuyển tiếp từng bit nên phải chờ nút cuối kiểm tra toàn bộ thông báo.
    - *Giải thích:* Đáp án đúng: Đúng: cơ chế lưu trữ và chuyển tiếp toàn bộ thông báo làm tăng độ trễ tại mỗi nút.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t04__p5` (1 đại diện + 1 mở rộng)

**Ghép kênh thống kê và xác suất nghẽn:** Nếu mỗi người dùng hoạt động độc lập với xác suất $p$, số người cùng hoạt động $X$ tuân theo phân phối nhị thức. Khi đường truyền chỉ phục vụ tối đa 10 người hoạt động đồng thời, xác suất nghẽn là $P(X>10)=\sum_{n=11}^{N}\binom{N}{n}p^n(1-p)^{N-n}$. Với $p=0{,}1$ và $N=35$, $P(X>10)=\sum_{n=11}^{35}\binom{35}{n}(0{,}1)^n(0{,}9)^{35-n}\approx0{,}0004<0{,}001$; vì vậy chuyển mạch gói có thể hỗ trợ 35 người dùng với xác suất nghẽn rất nhỏ, trong khi chuyển mạch kênh chỉ dành riêng tài nguyên cho tối đa 10 người.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:75ca9704` — Một liên kết 1 Mb/s được chia sẻ cho nhiều người dùng. Mỗi người dùng khi hoạt động cần 100 kb/s, nhưng chỉ hoạt động 1…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 75ca9704]` `id:ce088c22` — Một liên kết 3 Mb/s được chia sẻ cho nhiều người dùng hoạt động độc lập. Mỗi người dùng khi hoạt động cần 200 kb/s, như…

### `[t5]` Bẫy thi thường gặp — `mmt_ch1_t04__t5` (2 đại diện + 1 mở rộng)

Thời gian truyền $N$ gói qua $M$ liên kết là $(N+M-1)L/R$, không phải $NML/R$, vì các gói được truyền chồng lấp theo cơ chế pipelining.

- `[ĐẠI DIỆN]` (id:`57681e9b` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`t5`])
  **Câu hỏi:** Truyền $N = 5$ gói tin cùng kích thước $L = 1\text{ Mb}$ qua $M = 4$ liên kết nối tiếp (3 router trung gian) có cùng tốc độ $R = 2\text{ Mb/s}$ theo cơ chế **pipelining** (bỏ qua trễ lan truyền, xử lý và hàng đợi). Tổng thời gian truyền xong cả 5 gói là bao nhiêu?
  - A. $10{,}0\text{ giây}$
  - B. $4{,}5\text{ giây}$
  - C. $2{,}5\text{ giây}$
  - D. $4{,}0\text{ giây}$ ✅
  - *Giải thích:* Đáp án đúng: Trễ truyền 1 gói trên 1 liên kết là $d_{trans} = L/R = 1/2 = 0{,}5\text{ s}$. Áp dụng công thức pipelining: $T = (N + M - 1)\frac{L}{R} = (5 + 4 - 1)\times 0{,}5 = 4{,}0\text{ giây}$. Lưu ý bẫy: không nhân $N \times M \times \frac{L}{R} = 10\text{ s}$. | Trễ truyền 1 gói trên 1 liên kết là $d_{trans} = L/R = 1/2 = 0{,}5\text{ s}$. Áp dụng công thức pipelining: $T = (N + M - 1)\frac{L}{R} = (5 + 4 - 1)\times 0{,}5 = 4{,}0\text{ giây}…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b7251b6e` — Cần gửi một thông điệp dài 6 Mb qua 3 liên kết nối tiếp (2 router ở giữa) đều có tốc độ 1,5 Mb/s. Nếu chia thông điệp t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b7251b6e]` `id:4718dab6` — Cần gửi một thông điệp dài $8\text{ Mb}$ qua 3 liên kết nối tiếp (2 router trung gian) đều có tốc độ $2\text{ Mb/s}$. C…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t04__p6` (1 đại diện + 1 mở rộng)

**Mạng riêng ảo (VPN — Virtual Private Network):** VPN tạo một **đường hầm logic được mã hóa** qua Internet công cộng, cho phép người dùng hoặc chi nhánh truy cập an toàn vào mạng nội bộ doanh nghiệp như đang kết nối trực tiếp tại chỗ. VPN thường kết hợp đóng gói, mã hóa và xác thực để bảo vệ tính bí mật, toàn vẹn và danh tính của các bên tham gia.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:459e1aba` — Khi nhiều nhân viên làm việc từ xa cần kết nối an toàn vào mạng doanh nghiệp nội bộ qua Internet công cộng, giải pháp n…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 459e1aba]` `id:c0ff0b95` — Cơ chế nào giúp **mạng riêng ảo (VPN)** bảo vệ dữ liệu nội bộ khi truyền qua hạ tầng Internet công cộng không tin cậy?

### `[p7]` Nguyên lý cốt lõi — `mmt_ch1_t04__p7` (1 đại diện + 2 mở rộng)

**Chuyển mạch thông báo (Message Switching):** Toàn bộ thông báo được gửi tới nút trung gian, được **lưu trữ đầy đủ tại đó** rồi mới chuyển tiếp sang chặng kế tiếp khi đường truyền sẵn sàng, theo cơ chế lưu trữ và chuyển tiếp (*store-and-forward*). Khác với chuyển mạch gói, thông báo không bị chia thành các gói nhỏ trước khi truyền, nên độ trễ tại mỗi nút thường lớn hơn.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:b68272d1` — Trong chuyển mạch thông báo (Message Switching), nút trung gian phải làm gì?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của b68272d1]` `id:8fb5c532` — Một hệ thống chuyển điện báo nhận được toàn bộ bản tin tại nút trung gian nhưng tuyến ra đang bận. Nút này xử lý bản ti…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của b68272d1]` `id:d6d584ec` — Vì sao chuyển mạch thông báo thường gây độ trễ lớn và không phù hợp với truyền thoại thời gian thực?

### `[p8]` Nguyên lý cốt lõi — `mmt_ch1_t04__p8` (1 đại diện + 1 mở rộng)

**Trễ truyền và pipelining:** Với gói có độ dài $L$ bit và liên kết có tốc độ $R$ bit/s, trễ truyền một gói qua một liên kết là $d_{trans}=L/R$. Nếu $N$ gói cùng độ dài đi qua $M$ liên kết có cùng tốc độ $R$, bỏ qua trễ lan truyền, xử lý và hàng đợi, gói đầu tiên cần $ML/R$ để tới đích và mỗi gói tiếp theo đến sau thêm $L/R$ nhờ pipelining; tổng thời gian là $T=(N+M-1)L/R$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b7251b6e` — Cần gửi một thông điệp dài 6 Mb qua 3 liên kết nối tiếp (2 router ở giữa) đều có tốc độ 1,5 Mb/s. Nếu chia thông điệp t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b7251b6e]` `id:4718dab6` — Cần gửi một thông điệp dài $8\text{ Mb}$ qua 3 liên kết nối tiếp (2 router trung gian) đều có tốc độ $2\text{ Mb/s}$. C…

---

## 1.5. Kiến trúc phân tầng, OSI và TCP/IP

- **`topic_id`:** `mmt_ch1_t05` · **`topic` (tên chuẩn DB):** `Kiến trúc phân tầng, OSI và TCP/IP` · **Blocks:** 13

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t05__f1` (5 đại diện + 7 mở rộng)

| OSI (7 tầng) | TCP/IP (5 tầng) | TCP/IP (4 tầng gốc) | Giao thức điển hình |
| --- | --- | --- | --- |
| 7. Ứng dụng 6. Trình diễn 5. Phiên | 5. Ứng dụng | 4. Ứng dụng | HTTP, DNS, SMTP, FTP, DHCP, SSH |
| 4. Giao vận | 4. Giao vận | 3. Giao vận | TCP, UDP, SCTP |
| 3. Mạng | 3. Mạng | 2. Internet | IPv4, IPv6, ICMP, OSPF (ARP ở ranh giới L2/L3) |
| 2. Liên kết dữ liệu | 2. Liên kết dữ liệu | 1. Truy nhập mạng | Ethernet, Wi-Fi, PPP, HDLC, ARP |
| 1. Vật lý | 1. Vật lý | *(gộp vào 1. Truy nhập mạng)* | Cáp đồng/quang, tín hiệu bit |

**Phạm vi địa chỉ:** MAC = nút kế tiếp trong một chặng; IP = máy/giao diện đích qua nhiều mạng; Port = tiến trình đích trong máy.

- `[ĐẠI DIỆN]` (id:`1c73a379` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** HTTP, FTP, SMTP và DNS hoạt động tại tầng nào trong TCP/IP và OSI?
  - A. Tầng Ứng dụng (Application Layer — tầng 7) ✅
  - B. Tầng Phiên (Session Layer — tầng 5)
  - C. Tầng Mạng (Network Layer — tầng 3)
  - D. Tầng Giao vận (Transport Layer — tầng 4)
  - *Giải thích:* Đáp án đúng: Đúng: HTTP, FTP, SMTP và DNS đều là giao thức phục vụ trực tiếp ứng dụng nên thuộc tầng Ứng dụng.
  - `[MỞ RỘNG của 1c73a379]` (id:`09dcdecd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trong mô hình OSI, tầng nào cung cấp dịch vụ trực tiếp cho các chương trình người dùng như duyệt web, gửi thư điện tử, truyền tệp và phân giải tên miền?
    - A. Tầng Phiên, quản lý việc thiết lập và duy trì các phiên đối thoại giữa hai hệ thống đầu cuối
    - B. Tầng Ứng dụng, cung cấp giao diện và dịch vụ mạng trực tiếp cho các chương trình người dùng ✅
    - C. Tầng Trình diễn, chuyển đổi định dạng dữ liệu và thực hiện mã hóa hoặc nén dữ liệu truyền đi
    - D. Tầng Giao vận, truyền dữ liệu giữa các tiến trình và kiểm soát độ tin cậy của luồng truyền
    - *Giải thích:* Đáp án đúng: Đúng, tầng Ứng dụng là nơi các giao thức HTTP, FTP, SMTP và DNS hoạt động.
  - `[MỞ RỘNG của 1c73a379]` (id:`fff8ed45` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Khi đối chiếu OSI với TCP/IP, chức năng của tầng Phiên và tầng Trình diễn trong OSI thường được xử lý ở đâu trong mô hình TCP/IP?
    - A. Được gộp vào tầng Mạng để định tuyến và chuyển tiếp gói tin giữa các mạng khác nhau
    - B. Được gộp vào tầng Giao vận để kiểm soát luồng và đảm bảo truyền dữ liệu tin cậy
    - C. Được gộp vào tầng Ứng dụng cùng với các giao thức phục vụ trực tiếp cho người dùng ✅
    - D. Được gộp vào tầng Liên kết dữ liệu để đóng gói khung và kiểm soát truy cập môi trường
    - *Giải thích:* Đáp án đúng: Đúng, TCP/IP gộp các chức năng phiên và trình diễn vào tầng Ứng dụng khi cần thiết.
- `[ĐẠI DIỆN]` (id:`1d168af7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Ba tầng trên của OSI (Phiên, Trình diễn, Ứng dụng) tương ứng chủ yếu với tầng nào trong TCP/IP?
  - A. Tầng Giao vận (Transport Layer)
  - B. Tầng Liên mạng (Internet Layer)
  - C. Tầng Truy nhập mạng (Network Access Layer)
  - D. Tầng Ứng dụng (Application Layer) ✅
  - *Giải thích:* Đáp án đúng: Đúng: TCP/IP gộp chức năng của Phiên, Trình diễn và Ứng dụng của OSI chủ yếu vào một tầng Ứng dụng duy nhất.
  - `[MỞ RỘNG của 1d168af7]` (id:`11cdb049` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Trong mô hình TCP/IP 4 tầng gốc, giao thức nén/giải mã TLS hay quản lý phiên ứng dụng được xếp nằm gọn bên trong tầng nào?
    - A. Tầng Ứng dụng (Application Layer). ✅
    - B. Tầng Giao vận (Transport Layer).
    - C. Tầng Liên mạng (Internet Layer).
    - D. Tầng Truy nhập mạng (Network Access Layer).
    - *Giải thích:* Đáp án đúng: Đúng: Tầng Ứng dụng của TCP/IP bao trùm cả 3 tầng trên cùng (5, 6, 7) của mô hình OSI.
- `[ĐẠI DIỆN]` (id:`c0f2662b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Bốn tầng của mô hình TCP/IP gốc, từ dưới lên, là gì?
  - A. Vật lý → Liên kết dữ liệu → Giao vận → Ứng dụng mạng
  - B. Truy nhập mạng → Liên mạng → Giao vận → Ứng dụng ✅
  - C. Truy nhập mạng → Liên mạng → Phiên → Ứng dụng
  - D. Vật lý → Liên kết dữ liệu → Mạng → Giao vận
  - *Giải thích:* Đáp án đúng: Đúng, mô hình TCP/IP bốn tầng gốc gồm Truy nhập mạng, Liên mạng (Internet), Giao vận và Ứng dụng theo thứ tự từ dưới lên.
  - `[MỞ RỘNG của c0f2662b]` (id:`584c00bf` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Trong mô hình TCP/IP 4 tầng gốc, tầng nào đảm nhiệm đúng chức năng tương đương với sự **gộp chung** của Tầng Vật lý và Tầng Liên kết dữ liệu bên OSI?
    - A. Tầng Truy nhập mạng (Network Access / Link Layer). ✅
    - B. Tầng Liên mạng (Internet Layer).
    - C. Tầng Giao vận (Transport Layer).
    - D. Tầng Ứng dụng (Application Layer).
    - *Giải thích:* Đáp án đúng: Đúng: Tầng Truy nhập mạng bao trùm cả phần cứng truyền dẫn (1) và đóng khung liên kết (2).
- `[ĐẠI DIỆN]` (id:`c66bab2e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
  **Câu hỏi:** Đồng bộ bit và đặc tính cơ–điện của tín hiệu trên cáp thuộc tầng OSI nào?
  - A. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2)
  - B. Tầng Mạng (Network Layer — tầng 3)
  - C. Tầng Vật lý (Physical Layer — tầng 1) ✅
  - D. Tầng Phiên (Session Layer — tầng 5)
  - *Giải thích:* Đáp án đúng: Đúng, tầng Vật lý quy định cách biểu diễn bit bằng tín hiệu, đặc tính cơ–điện của giao diện và việc đồng bộ bit giữa hai đầu truyền.
  - `[MỞ RỘNG của c66bab2e]` (id:`1864444b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Kỹ thuật viên quy định mức điện áp biểu diễn bit 0 và bit 1, đồng thời chọn đầu nối RJ45 cho cáp xoắn đôi. Các quy định này thuộc tầng OSI nào?
    - A. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2)
    - B. Tầng Vật lý (Physical Layer — tầng 1) ✅
    - C. Tầng Vận chuyển (Transport Layer — tầng 4)
    - D. Tầng Trình diễn (Presentation Layer — tầng 6)
    - *Giải thích:* Đáp án đúng: Đúng, tầng 1 quy định đặc tính cơ, điện và cách truyền bit trên cáp.
  - `[MỞ RỘNG của c66bab2e]` (id:`1e9a77e3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Khi thay cáp đồng bằng cáp quang, xung điện được thay bằng xung ánh sáng nhưng khung Ethernet phía trên vẫn giữ nguyên. Thay đổi này chủ yếu diễn ra ở tầng OSI nào?
    - A. Tầng Mạng (Network Layer — tầng 3)
    - B. Tầng Phiên (Session Layer — tầng 5)
    - C. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2)
    - D. Tầng Vật lý (Physical Layer — tầng 1) ✅
    - *Giải thích:* Đáp án đúng: Đúng, tầng 1 truyền bit qua tín hiệu điện, quang hoặc sóng vô tuyến.
- `[ĐẠI DIỆN]` (id:`eb1dea44` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Thứ tự bảy tầng OSI từ thấp đến cao là gì?
  - A. Vật lý → Liên kết dữ liệu → Giao vận → Mạng → Phiên → Trình diễn → Ứng dụng
  - B. Vật lý → Liên kết dữ liệu → Mạng → Giao vận → Phiên → Trình diễn → Ứng dụng ✅
  - C. Vật lý → Mạng → Liên kết dữ liệu → Giao vận → Trình diễn → Phiên → Ứng dụng
  - D. Ứng dụng → Trình diễn → Phiên → Giao vận → Mạng → Liên kết dữ liệu → Vật lý
  - *Giải thích:* Đáp án đúng: Đúng. Thứ tự từ tầng 1 đến tầng 7 là Vật lý, Liên kết dữ liệu, Mạng, Giao vận, Phiên, Trình diễn và Ứng dụng.
  - `[MỞ RỘNG của eb1dea44]` (id:`6b8a1431` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Sắp xếp đúng thứ tự 4 tầng trên cùng của mô hình OSI theo chiều **từ cao xuống thấp** (từ tầng 7 xuống tầng 4):
    - A. Ứng dụng → Trình diễn → Phiên → Giao vận. ✅
    - B. Ứng dụng → Phiên → Trình diễn → Giao vận.
    - C. Trình diễn → Ứng dụng → Phiên → Giao vận.
    - D. Giao vận → Phiên → Trình diễn → Ứng dụng.
    - *Giải thích:* Đáp án đúng: Đúng: Thứ tự chuẩn 7 → 6 → 5 → 4.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t05__p1` (3 đại diện + 3 mở rộng)

Kiến trúc phân tầng chia bài toán truyền thông phức tạp thành các tầng độc lập: mỗi tầng cung cấp dịch vụ cho tầng trên qua giao diện (interface) và che giấu chi tiết cài đặt bên trong (tính trừu tượng hóa).

- `[ĐẠI DIỆN]` (id:`704cb692` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Mục đích cốt lõi của kiến trúc phân tầng giao thức là gì?
  - A. Tăng kích thước tiêu đề gói tin để đường truyền bận liên tục và tận dụng hết băng thông sẵn có.
  - B. Buộc switch và router xử lý các tầng như thiết bị đầu cuối trong từng trường hợp.
  - C. Cho phép mỗi tầng truy cập trực tiếp cấu trúc dữ liệu nội bộ của các tầng khác.
  - D. Chia hệ thống thành mô-đun có giao diện rõ ràng để dễ thiết kế, bảo trì và thay thế. ✅
  - *Giải thích:* Đáp án đúng: Đúng. Chia thành các mô-đun độc lập với giao diện rõ ràng giúp hệ thống dễ thiết kế, bảo trì và thay thế từng phần mà không ảnh hưởng toàn bộ.
  - `[MỞ RỘNG của 704cb692]` (id:`9ad65f7d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Nhờ kiến trúc phân tầng mô-đun hóa, nếu một doanh nghiệp nâng cấp hạ tầng vật lý từ **cáp đồng Ethernet** sang **Wi-Fi**, ứng dụng trình duyệt web (HTTP) trên máy trạm có cần viết lại mã nguồn không?
    - A. Không, vì thay đổi ở tầng dưới (1–2) được che giấu khỏi tầng Ứng dụng thông qua giao diện chuẩn. ✅
    - B. Có, vì HTTP chỉ hoạt động được khi chạy trực tiếp trên cáp đồng xoắn đôi.
    - C. Có, vì đổi từ Ethernet sang Wi-Fi bắt buộc đổi toàn bộ cú pháp URL thành địa chỉ MAC.
    - D. Có, vì trình duyệt phải tự điều khiển sóng vô tuyến thay cho card mạng.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng trên chỉ cần giao tiếp qua giao diện chuẩn, độc lập với công nghệ truyền dẫn bên dưới.
- `[ĐẠI DIỆN]` (id:`8c9822a9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Phát biểu nào ĐÚNG về kiến trúc phân tầng?
  - A. Tầng dưới cung cấp dịch vụ cho tầng trên qua điểm truy cập dịch vụ (SAP). ✅
  - B. Tầng trên quyết định thuật toán cài đặt bên trong của các tầng phía dưới.
  - C. Thứ tự tầng có thể đổi tùy ý giữa hai máy mà vẫn giao tiếp bình thường.
  - D. Thiết bị trung gian đều phải chạy đầy đủ từ tầng Vật lý tới Ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng. Mỗi tầng cung cấp dịch vụ cho tầng ngay trên qua giao diện xác định, tức điểm truy cập dịch vụ (SAP), và che giấu cách cài đặt bên trong.
  - `[MỞ RỘNG của 8c9822a9]` (id:`a3fb214b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Trong mô hình phân tầng, **điểm truy cập dịch vụ (SAP — Service Access Point)** đóng vai trò gì giữa tầng $N$ và tầng $N+1$ trên cùng một máy?
    - A. Là giao diện logic nơi tầng $N+1$ gọi và nhận dịch vụ từ tầng $N$ ngay bên dưới. ✅
    - B. Là đường cáp vật lý nối hai máy chủ đặt ở hai thành phố khác nhau.
    - C. Là địa chỉ IP công cộng duy nhất do ISP cấp phát cho từng hộ gia đình.
    - D. Là vùng nhớ dùng để lưu trữ vĩnh viễn bảng định tuyến OSPF.
    - *Giải thích:* Đáp án đúng: Đúng: SAP xác định giao diện chuẩn để tầng trên sử dụng dịch vụ của tầng dưới.
- `[ĐẠI DIỆN]` (id:`dafa7ef0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Tính trừu tượng hóa giữa các tầng thể hiện ở điểm nào?
  - A. Tầng Vật lý có thể bỏ qua các tầng giữa và giao thẳng dữ liệu cho ứng dụng đích.
  - B. Các tầng đều đọc được toàn bộ nội dung ứng dụng, kể cả dữ liệu đã mã hóa đầu cuối.
  - C. Các tầng dùng chung một giao thức để tránh chuyển đổi định dạng.
  - D. Tầng trên dùng dịch vụ qua giao diện chuẩn mà không cần biết cài đặt bên trong tầng dưới. ✅
  - *Giải thích:* Đáp án đúng: Đúng, mỗi tầng cung cấp dịch vụ cho tầng trên qua giao diện xác định và che giấu cách cài đặt bên trong, nhờ đó có thể thay đổi công nghệ ở một tầng mà ít ảnh hưởng các tầng khác.
  - `[MỞ RỘNG của dafa7ef0]` (id:`c647ffa6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Khi ứng dụng Web gọi hàm `socket.send()`, lập trình viên không cần tự viết thuật toán chia mảnh IP hay sửa lỗi CRC trên Ethernet. Đây là minh họa cho lợi ích nào của kiến trúc phân tầng?
    - A. Trừu tượng hóa (Abstraction) và ẩn giấu chi tiết cài đặt của các tầng dưới. ✅
    - B. Loại bỏ hoàn toàn mọi tiêu đề (header) để giảm kích thước gói tin.
    - C. Buộc tất cả router lõi phải đọc nội dung HTML của ứng dụng Web.
    - D. Thay thế giao thức TCP bằng chuyển mạch kênh vật lý.
    - *Giải thích:* Đáp án đúng: Đúng: Đóng gói chi tiết cài đặt giúp giảm độ phức tạp khi phát triển phần mềm mạng.

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t05__t1` (2 đại diện + 2 mở rộng)

Nhầm chức năng Tầng 5 (Phiên: đồng bộ hóa, kiểm soát đối thoại) với Tầng 6 (Trình diễn: mã hóa, nén, chuyển mã ký tự).

- `[ĐẠI DIỆN]` (id:`a4d54e3c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t1`])
  **Câu hỏi:** Tầng OSI nào phụ trách biểu diễn dữ liệu như mã hóa, nén và chuyển đổi định dạng?
  - A. Tầng Giao vận (Transport Layer — tầng 4)
  - B. Tầng Phiên (Session Layer — tầng 5)
  - C. Tầng Trình diễn (Presentation Layer — tầng 6) ✅
  - D. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2)
  - *Giải thích:* Đáp án đúng: Đúng: tầng Trình diễn chịu trách nhiệm về biểu diễn dữ liệu, gồm mã hóa, nén và chuyển đổi định dạng.
  - `[MỞ RỘNG của a4d54e3c]` (id:`963c9c9a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t1`])
    **Câu hỏi:** Việc chuyển đổi bảng mã ký tự (ASCII ↔ UTF-8/EBCDIC), nén dữ liệu hình ảnh và định dạng cấu trúc trước khi giao cho ứng dụng được mô hình OSI xếp vào tầng nào?
    - A. Tầng Trình diễn (Presentation Layer — tầng 6). ✅
    - B. Tầng Phiên (Session Layer — tầng 5).
    - C. Tầng Mạng (Network Layer — tầng 3).
    - D. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2).
    - *Giải thích:* Đáp án đúng: Đúng: Chuyển đổi bảng mã, nén và mã hóa là ba chức năng kinh điển của Tầng Trình diễn.
- `[ĐẠI DIỆN]` (id:`f21405e5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
  **Câu hỏi:** Kiểm soát đối thoại và điểm đồng bộ hóa trong OSI thuộc tầng nào?
  - A. Tầng Trình diễn (Presentation Layer — tầng 6)
  - B. Tầng Phiên (Session Layer — tầng 5) ✅
  - C. Tầng Mạng (Network Layer — tầng 3)
  - D. Tầng Ứng dụng (Application Layer — tầng 7)
  - *Giải thích:* Đáp án đúng: Đúng. Tầng Phiên thiết lập và duy trì phiên đối thoại, đồng thời đặt các điểm đồng bộ để có thể khôi phục quá trình trao đổi.
  - `[MỞ RỘNG của f21405e5]` (id:`efbdaa0e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Khi đang tải một tệp lớn mà đường truyền tạm ngắt, cơ chế đặt **điểm kiểm tra (checkpoint)** để tiếp tục phiên trao đổi mà không bắt đầu lại từ đầu thuộc chức năng khái niệm của tầng OSI nào?
    - A. Tầng Phiên (Session Layer — tầng 5). ✅
    - B. Tầng Trình diễn (Presentation Layer — tầng 6).
    - C. Tầng Vật lý (Physical Layer — tầng 1).
    - D. Tầng Mạng (Network Layer — tầng 3).
    - *Giải thích:* Đáp án đúng: Đúng: Đồng bộ hóa bằng checkpoint là nhiệm vụ đặc trưng của Tầng Phiên (tầng 5).

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t05__p2` (2 đại diện + 2 mở rộng)

Nguyên tắc giao tiếp đồng cấp (Peer-to-Peer): Tầng $k$ ở máy gửi trao đổi logic trực tiếp với đúng tầng $k$ ở máy nhận bằng giao thức tầng $k$ (tiêu đề do tầng Giao vận máy A gắn sẽ do tầng Giao vận máy B đọc và xử lý).

- `[ĐẠI DIỆN]` (id:`8cf4db04` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Nguyên tắc giao tiếp đồng cấp (peer-to-peer) trong mô hình phân tầng nghĩa là gì?
  - A. Tầng $k$ hai đầu trao đổi logic theo cùng giao thức, dù dữ liệu đi qua các tầng dưới. ✅
  - B. Hai tầng kề nhau trên cùng máy dùng chung địa chỉ IP để trao đổi dữ liệu nội bộ.
  - C. Tầng $k$ máy gửi truyền trực tiếp vật lý sang tầng $k$ máy nhận, bỏ qua các tầng dưới của mạng.
  - D. Thiết bị phải kết nối ngang hàng và không được dùng máy chủ trung tâm nào.
  - *Giải thích:* Đáp án đúng: Đúng: thực thể tầng $k$ ở máy gửi và máy nhận dùng chung giao thức tầng $k$ để trao đổi logic, còn việc vận chuyển thật do các tầng dưới đảm nhiệm.
  - `[MỞ RỘNG của 8cf4db04]` (id:`d5b91778` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong quá trình truyền thông theo mô hình phân tầng, **luồng dữ liệu vật lý thực tế** đi theo con đường nào giữa máy gửi và máy nhận?
    - A. Đi từ tầng trên xuống tầng Vật lý ở máy gửi, qua môi trường truyền, rồi đi từ tầng Vật lý lên lại tầng trên ở máy nhận. ✅
    - B. Đi ngang trực tiếp giữa hai tầng Ứng dụng mà không hề chạm tới tầng Mạng hay tầng Vật lý.
    - C. Nhảy cóc từ tầng Giao vận máy gửi thẳng sang tầng Mạng của máy nhận.
    - D. Chỉ truyền một chiều ở tầng Liên kết dữ liệu mà không cần giải đóng gói.
    - *Giải thích:* Đáp án đúng: Đúng: Đóng gói đi xuống ở bên gửi → truyền bit vật lý → bóc tách đi lên ở bên nhận.
- `[ĐẠI DIỆN]` (id:`9b05646e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Tiêu đề do tầng Giao vận máy A thêm vào sẽ được tầng nào ở máy B xử lý?
  - A. Tầng Giao vận (tầng 4) của máy B ✅
  - B. Tầng Phiên (tầng 5) của máy B
  - C. Tầng Mạng (tầng 3) của các router trên đường
  - D. Tầng Liên kết dữ liệu (tầng 2) của máy B
  - *Giải thích:* Đáp án đúng: Đúng: theo nguyên tắc đồng cấp, tiêu đề Giao vận do máy A gắn sẽ do thực thể Giao vận ở máy B đọc và xử lý.
  - `[MỞ RỘNG của 9b05646e]` (id:`a48bc138` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một gói tin đi từ máy A qua 2 router R1, R2 tới máy B. Tiêu đề **Ethernet (tầng 2)** do máy A gắn vào sẽ được thiết bị nào đọc và gỡ bỏ đầu tiên?
    - A. Bộ định tuyến R1 (nút kề tiếp theo trên liên kết đầu tiên). ✅
    - B. Máy đích B sau khi đi qua toàn bộ 2 router.
    - C. Tầng Ứng dụng của máy chủ web đích B.
    - D. Tầng Giao vận (TCP) của bộ định tuyến R2.
    - *Giải thích:* Đáp án đúng: Đúng: R1 là nút kề nhận khung đầu tiên, phải bóc header tầng 2 cũ để định tuyến gói IP.

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t05__t2` (1 đại diện + 1 mở rộng)

Quên rằng 2 tầng Giao vận và Ứng dụng chỉ chạy trên hệ thống đầu cuối (End-hosts), không chạy trên Router lõi thông thường.

- `[ĐẠI DIỆN]` (id:`af487c35` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`t2`])
  **Câu hỏi:** Trong TCP/IP, hai tầng nào chỉ chạy trên hệ thống đầu cuối, không chạy trên router lõi thông thường?
  - A. Tầng Vật lý và tầng Mạng
  - B. Tầng Giao vận và tầng Ứng dụng ✅
  - C. Tầng Mạng và tầng Liên kết dữ liệu
  - D. Tầng Vật lý và tầng Liên kết dữ liệu
  - *Giải thích:* Đáp án đúng: Đúng, vì tầng Giao vận cung cấp truyền dữ liệu giữa các tiến trình còn tầng Ứng dụng phục vụ chương trình người dùng; router lõi chỉ chuyển gói nên không cần hai tầng này.
  - `[MỞ RỘNG của af487c35]` (id:`8972e7e8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`t2`])
    **Câu hỏi:** Trong sơ đồ truyền dữ liệu từ PC1 qua Switch S1 và Router R1 tới PC2, tầng **Giao vận (TCP/UDP)** xuất hiện hoạt động ở những thiết bị nào?
    - A. Chỉ ở hai hệ thống đầu cuối PC1 và PC2. ✅
    - B. Chỉ ở Switch S1 và Router R1 trung gian.
    - C. Ở cả PC1, S1, R1 và PC2 giống nhau hoàn toàn.
    - D. Chỉ ở Router R1 vì nó làm nhiệm vụ định tuyến gói tin.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng 4 (Giao vận) và tầng 7 (Ứng dụng) chỉ thực thi tại các hệ thống đầu cuối.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t05__p3` (3 đại diện + 3 mở rộng)

Thứ tự 7 tầng OSI từ thấp (1) lên cao (7): 1. Vật lý (Physical) → 2. Liên kết dữ liệu (Data Link) → 3. Mạng (Network) → 4. Giao vận (Transport) → 5. Phiên (Session — kiểm soát đối thoại, điểm đồng bộ) → 6. Trình diễn (Presentation — mã hóa, nén, định dạng) → 7. Ứng dụng (Application).

- `[ĐẠI DIỆN]` (id:`68569965` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Hai tầng kề trực tiếp với tầng Giao vận (tầng 4) trong OSI là gì?
  - A. Tầng Vật lý ở dưới và tầng Phiên ở trên
  - B. Tầng Mạng ở dưới và tầng Ứng dụng ở trên
  - C. Tầng Liên kết dữ liệu ở dưới và tầng Trình diễn ở trên
  - D. Tầng Mạng ở dưới và tầng Phiên ở trên ✅
  - *Giải thích:* Đáp án đúng: Đúng: thứ tự OSI là Mạng, Giao vận rồi Phiên, nên Mạng nằm ngay dưới và Phiên nằm ngay trên Giao vận.
  - `[MỞ RỘNG của 68569965]` (id:`55318705` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong mô hình OSI 7 tầng, hai tầng kề trực tiếp phía dưới và phía trên của **Tầng Mạng (tầng 3)** lần lượt là gì?
    - A. Tầng Liên kết dữ liệu (tầng 2) ở dưới và Tầng Giao vận (tầng 4) ở trên. ✅
    - B. Tầng Vật lý (tầng 1) ở dưới và Tầng Phiên (tầng 5) ở trên.
    - C. Tầng Giao vận (tầng 4) ở dưới và Tầng Liên kết dữ liệu (tầng 2) ở trên.
    - D. Tầng Liên kết dữ liệu (tầng 2) ở dưới và Tầng Trình diễn (tầng 6) ở trên.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng 3 nhận dịch vụ từ Tầng 2 và cung cấp dịch vụ trực tiếp cho Tầng 4.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:eb1dea44` — Thứ tự bảy tầng OSI từ thấp đến cao là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của eb1dea44]` `id:6b8a1431` — Sắp xếp đúng thứ tự 4 tầng trên cùng của mô hình OSI theo chiều **từ cao xuống thấp** (từ tầng 7 xuống tầng 4):
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:f21405e5` — Kiểm soát đối thoại và điểm đồng bộ hóa trong OSI thuộc tầng nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của f21405e5]` `id:efbdaa0e` — Khi đang tải một tệp lớn mà đường truyền tạm ngắt, cơ chế đặt **điểm kiểm tra (checkpoint)** để tiếp tục phiên trao đổi…

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t05__t3` (1 đại diện + 1 mở rộng)

Nhầm địa chỉ MAC với địa chỉ IP: MAC phục vụ truyền trong một chặng/liên kết cục bộ, còn IP phục vụ định tuyến qua nhiều mạng tới máy đích.

- `[ĐẠI DIỆN]` (id:`a91f4c9b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Nhiệm vụ chính của tầng Mạng trong OSI là gì?
  - A. Chuyển đổi bit thành xung điện, xung quang hoặc sóng vô tuyến trên kênh.
  - B. Đánh địa chỉ logic và định tuyến gói từ nguồn tới đích qua nhiều mạng. ✅
  - C. Truyền khung giữa hai nút kề nhau bằng địa chỉ vật lý của giao diện.
  - D. Chia luồng dữ liệu thành đoạn và giao cho đúng tiến trình bằng số cổng.
  - *Giải thích:* Đáp án đúng: Đúng: tầng Mạng dùng địa chỉ logic như IP và định tuyến để đưa gói từ nguồn tới đích qua nhiều mạng trung gian.
  - `[MỞ RỘNG của a91f4c9b]` (id:`7b177bd4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Nếu so sánh phạm vi nhiệm vụ giữa Tầng Mạng (tầng 3) và Tầng Liên kết dữ liệu (tầng 2), phát biểu nào nêu đúng sự khác biệt?
    - A. Tầng Mạng đưa gói từ máy nguồn tới máy đích xuyên qua nhiều mạng; Tầng Liên kết chỉ chuyển khung giữa hai nút kề nhau. ✅
    - B. Tầng Mạng chỉ hoạt động trong phạm vi một cáp đồng; Tầng Liên kết định tuyến trên toàn Internet.
    - C. Tầng Mạng dùng địa chỉ MAC 48-bit; Tầng Liên kết dùng địa chỉ IPv4 32-bit.
    - D. Tầng Mạng chỉ dùng cho Wi-Fi; Tầng Liên kết chỉ dùng cho cáp quang.
    - *Giải thích:* Đáp án đúng: Đúng: Host-to-host liên mạng (tầng 3) đối lập với node-to-node từng chặng (tầng 2).

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t05__p4` (4 đại diện + 4 mở rộng)

Ánh xạ sang TCP/IP: Mô hình TCP/IP 4 tầng gốc (Truy nhập mạng, Internet/Mạng, Giao vận, Ứng dụng) gộp 3 tầng trên của OSI (5, 6, 7) vào 1 tầng Ứng dụng. Mô hình TCP/IP 5 tầng tách tầng Truy nhập mạng thành Vật lý + Liên kết dữ liệu. Về lịch sử, bộ giao thức TCP/IP ra đời và triển khai thực tế trước mô hình tham chiếu OSI.

- `[ĐẠI DIỆN]` (id:`07d3de72` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Nhận định nào đúng về lịch sử TCP/IP và mô hình OSI?
  - A. TCP/IP là bản mở rộng chín tầng tách ra trực tiếp từ mô hình OSI bảy tầng.
  - B. Cả hai ra đời cùng lúc bởi một nhóm tác giả cho mạng LAN Token Ring.
  - C. OSI được triển khai rộng rãi hơn hai mươi năm trước khi TCP/IP xuất hiện.
  - D. TCP/IP được phát triển và triển khai trước khi mô hình OSI được chuẩn hóa. ✅
  - *Giải thích:* Đáp án đúng: Đúng: bộ giao thức TCP/IP ra đời và được triển khai trên thực tế trước khi mô hình tham chiếu OSI được chuẩn hóa.
  - `[MỞ RỘNG của 07d3de72]` (id:`31e3c7bd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Vì sao trong thực tế mạng Internet vận hành bằng bộ giao thức **TCP/IP**, nhưng các giáo trình mạng vẫn dùng **mô hình OSI 7 tầng** để giảng dạy?
    - A. OSI phân tách chi tiết từng chức năng thành 7 tầng chuẩn giúp dễ hiểu, mô tả và gỡ lỗi theo từng lớp. ✅
    - B. TCP/IP không có tầng Giao vận và tầng Mạng nên không thể chạy ứng dụng Web.
    - C. Mọi thiết bị router hiện đại đều chạy nguyên bản giao thức Phiên và Trình diễn của OSI.
    - D. Mô hình OSI được thiết kế sau năm 2020 để thay thế hoàn toàn địa chỉ IPv4.
    - *Giải thích:* Đáp án đúng: Đúng: Mô hình OSI là khung tham chiếu chuẩn mực giúp phân tích rõ trách nhiệm từng tầng.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1d168af7` — Ba tầng trên của OSI (Phiên, Trình diễn, Ứng dụng) tương ứng chủ yếu với tầng nào trong TCP/IP?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1d168af7]` `id:11cdb049` — Trong mô hình TCP/IP 4 tầng gốc, giao thức nén/giải mã TLS hay quản lý phiên ứng dụng được xếp nằm gọn bên trong tầng n…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c0f2662b` — Bốn tầng của mô hình TCP/IP gốc, từ dưới lên, là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c0f2662b]` `id:584c00bf` — Trong mô hình TCP/IP 4 tầng gốc, tầng nào đảm nhiệm đúng chức năng tương đương với sự **gộp chung** của Tầng Vật lý và…
- `[ĐẠI DIỆN]` (id:`e2666d5c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Trong mô hình TCP/IP năm tầng, tầng Truy nhập mạng của mô hình bốn tầng được tách thành hai tầng nào?
  - A. Tầng Vật lý (Physical) và tầng Liên kết dữ liệu (Data Link) ✅
  - B. Tầng Liên kết dữ liệu (Data Link) và tầng Mạng (Network)
  - C. Tầng Phiên (Session) và tầng Trình diễn (Presentation)
  - D. Tầng Mạng (Network) và tầng Giao vận (Transport) của ngăn xếp
  - *Giải thích:* Đáp án đúng: Đúng. Mô hình năm tầng tách Truy nhập mạng thành Vật lý, lo truyền bit trên môi trường, và Liên kết dữ liệu, lo truyền khung trên một liên kết.
  - `[MỞ RỘNG của e2666d5c]` (id:`823cf7f9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Điểm giống nhau giữa mô hình **TCP/IP 5 tầng (hybrid)** và mô hình **OSI 7 tầng** ở hai tầng dưới cùng là gì?
    - A. Cả hai đều tách riêng Tầng Vật lý (tầng 1) và Tầng Liên kết dữ liệu (tầng 2). ✅
    - B. Cả hai đều gộp chung Tầng Mạng và Tầng Giao vận thành một tầng duy nhất.
    - C. Cả hai đều đặt Tầng Ứng dụng ngay sát trên Tầng Vật lý.
    - D. Cả hai đều loại bỏ hoàn toàn chức năng của Tầng Liên kết dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: TCP/IP 5 tầng khớp 1–1 với OSI ở cả 4 tầng dưới cùng (Vật lý, Liên kết, Mạng, Giao vận).

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t05__t4` (1 đại diện + 1 mở rộng)

Nhầm số cổng với địa chỉ máy: cổng không xác định máy đích mà xác định tiến trình đích sau khi gói tin đã tới máy; `NVT` và `FTAM` thuộc dịch vụ tầng Ứng dụng OSI, không phải tầng Giao vận.

- `[ĐẠI DIỆN]` (id:`ebbf6382` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** Trong mô hình OSI và TCP/IP, phát biểu nào sau đây là **CHÍNH XÁC** về số cổng (Port) và hai dịch vụ **NVT**, **FTAM**?
  - A. Số cổng xác định máy đích trên liên mạng thay cho địa chỉ IP; NVT và FTAM là giao thức của tầng Giao vận OSI.
  - B. Số cổng xác định tiến trình đích bên trong máy sau khi gói đã tới đúng máy; NVT và FTAM là dịch vụ của tầng Ứng dụng OSI. ✅
  - C. Số cổng chỉ dùng để định tuyến qua các router trung gian; NVT và FTAM là dịch vụ nén dữ liệu của tầng Trình diễn OSI.
  - D. Số cổng xác định giao diện vật lý của card mạng NIC; NVT và FTAM là hai chuẩn đóng khung của tầng Liên kết dữ liệu.
  - *Giải thích:* Đáp án đúng: Tránh hai bẫy phổ biến: (1) IP đưa gói tới đúng máy, còn Port mới xác định tiến trình đích bên trong máy; (2) NVT (Network Virtual Terminal) và FTAM (File Transfer, Access and Management) thuộc Tầng Ứng dụng (tầng 7) OSI. | Tránh hai bẫy phổ biến: (1) IP đưa gói tới đúng máy, còn Port mới xác định tiến trình đích bên trong máy; (2) NVT (Network Virtual Terminal) và FTAM (File Transfer, Access and Management) thuộc Tầng Ứng dụng (tần…
  - `[MỞ RỘNG của ebbf6382]` (id:`ac8aead1` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một gói tin đã tới đúng máy chủ nhờ địa chỉ IP nhưng lại được chuyển tới ứng dụng web thay vì dịch vụ truyền tệp mong muốn. Thành phần nào quyết định việc phân phối này, và trong OSI, NVT cùng FTAM thuộc tầng nào?
    - A. Địa chỉ MAC quyết định tiến trình nhận dữ liệu trong máy; NVT và FTAM thuộc tầng Liên kết dữ liệu.
    - B. Số cổng đích quyết định tiến trình nhận dữ liệu trong máy; NVT và FTAM thuộc tầng Ứng dụng. ✅
    - C. Địa chỉ IP quyết định tiến trình nhận dữ liệu trong máy; NVT và FTAM thuộc tầng Giao vận.
    - D. Số thứ tự gói quyết định tiến trình nhận dữ liệu trong máy; NVT và FTAM thuộc tầng Trình diễn.
    - *Giải thích:* Đáp án đúng: Đúng: cổng phân biệt tiến trình trong máy; NVT và FTAM là dịch vụ tầng Ứng dụng.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t05__p5` (6 đại diện + 5 mở rộng)

**Chức năng cốt lõi theo tầng:** Vật lý truyền bit qua tín hiệu và môi trường vật lý; Liên kết dữ liệu đóng khung `frame`, dùng địa chỉ MAC để truyền qua một chặng và có thể kiểm soát truy cập môi trường, phát hiện lỗi; **Mạng** đóng gói `packet`, dùng địa chỉ logic IP để định tuyến và chuyển tiếp qua nhiều mạng tới máy đích; Giao vận truyền dữ liệu tiến trình-tiến trình, với TCP tin cậy, có thứ tự, kiểm soát luồng/tắc nghẽn hoặc UDP nhẹ, không bảo đảm; Phiên quản lý đối thoại và đồng bộ; Trình diễn xử lý cú pháp dữ liệu, mã hóa, nén; Ứng dụng cung cấp dịch vụ trực tiếp cho chương trình người dùng.

- `[ĐẠI DIỆN]` (id:`424cb1d2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Chức năng cốt lõi của **Tầng Vật lý (Physical Layer)** là gì?
  - A. Định tuyến gói tin qua nhiều router, chọn đường đi dựa trên địa chỉ IP đích.
  - B. Đóng khung dữ liệu, đánh địa chỉ MAC và kiểm soát truy cập môi trường truyền cục bộ.
  - C. Truyền dòng bit thô giữa hai nút kề nhau bằng tín hiệu điện, quang hoặc vô tuyến. ✅
  - D. Truyền tin cậy đầu-cuối giữa hai tiến trình, gồm đánh số và phát lại dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: tầng Vật lý chuyển bit thành tín hiệu trên môi trường truyền. 💡 Nguyên lý gốc (Tầng vật lý và tín hiệu): Tầng Vật lý (Tầng 1 OSI) quy định đặc tính cơ khí, điện, chức năng và thủ tục để truyền dòng bit thô (0/1) dưới dạng tín hiệu điện/quang/vô tuyến trên môi trường truyền.
- `[ĐẠI DIỆN]` (id:`4af29aa3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Tầng Vật lý trong mô hình OSI quy định nhóm đặc điểm nào?
  - A. Cấu trúc câu lệnh truy vấn cơ sở dữ liệu và cách máy chủ trả kết quả cho ứng dụng.
  - B. Thuật toán định tuyến giữa các router và cách chọn đường đi theo địa chỉ IP đích.
  - C. Đặc điểm cơ học của cáp/đầu nối, thông số điện/quang và cách truyền, đồng bộ bit. ✅
  - D. Định dạng chứng chỉ số, chữ ký RSA và cách trình duyệt kiểm tra máy chủ web.
  - *Giải thích:* Đáp án đúng: Đúng: tầng Vật lý quy định giao diện vật lý và tín hiệu, không hiểu nội dung dữ liệu. 💡 Nguyên lý gốc (Tầng vật lý và tín hiệu): Tầng Vật lý (Tầng 1 OSI) quy định đặc tính cơ khí, điện, chức năng và thủ tục để truyền dòng bit thô (0/1) dưới dạng tín hiệu điện/quang/vô tuyến trên môi trường truyền.
- `[ĐẠI DIỆN]` (id:`6873fcdc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `p6`])
  **Câu hỏi:** Tầng OSI nào truyền dữ liệu giữa các tiến trình bằng số cổng dịch vụ?
  - A. Tầng Mạng (Network Layer — tầng 3)
  - B. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2)
  - C. Tầng Vật lý (Physical Layer — tầng 1)
  - D. Tầng Giao vận (Transport Layer — tầng 4) ✅
  - *Giải thích:* Đáp án đúng: Đúng. Tầng Giao vận dùng số cổng để phân kênh dữ liệu tới đúng tiến trình ứng dụng ở hai đầu cuối.
  - `[MỞ RỘNG của 6873fcdc]` (id:`27df4cea` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `p6`])
    **Câu hỏi:** Trên cùng một máy chủ có địa chỉ IP `203.113.10.5` đang chạy đồng thời dịch vụ Web (cổng `443`) và SSH (cổng `22`). Tầng nào chịu trách nhiệm phân kênh dữ liệu vào đúng tiến trình tương ứng?
    - A. Tầng Giao vận (Transport Layer — tầng 4). ✅
    - B. Tầng Mạng (Network Layer — tầng 3).
    - C. Tầng Liên kết dữ liệu (Data Link Layer — tầng 2).
    - D. Tầng Vật lý (Physical Layer — tầng 1).
    - *Giải thích:* Đáp án đúng: Đúng: Phân kênh/dồn kênh (multiplexing/demultiplexing) theo số cổng là chức năng của Tầng Giao vận.
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:a4d54e3c` — Tầng OSI nào phụ trách biểu diễn dữ liệu như mã hóa, nén và chuyển đổi định dạng?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của a4d54e3c]` `id:963c9c9a` — Việc chuyển đổi bảng mã ký tự (ASCII ↔ UTF-8/EBCDIC), nén dữ liệu hình ảnh và định dạng cấu trúc trước khi giao cho ứng…
- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:a91f4c9b` — Nhiệm vụ chính của tầng Mạng trong OSI là gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của a91f4c9b]` `id:7b177bd4` — Nếu so sánh phạm vi nhiệm vụ giữa Tầng Mạng (tầng 3) và Tầng Liên kết dữ liệu (tầng 2), phát biểu nào nêu đúng sự khác…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c66bab2e` — Đồng bộ bit và đặc tính cơ–điện của tín hiệu trên cáp thuộc tầng OSI nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c66bab2e]` `id:1864444b` — Kỹ thuật viên quy định mức điện áp biểu diễn bit 0 và bit 1, đồng thời chọn đầu nối RJ45 cho cáp xoắn đôi. Các quy định…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c66bab2e]` `id:1e9a77e3` — Khi thay cáp đồng bằng cáp quang, xung điện được thay bằng xung ánh sáng nhưng khung Ethernet phía trên vẫn giữ nguyên.…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t05__p6` (1 đại diện + 1 mở rộng)

**Phân biệt địa chỉ IP và số cổng:** địa chỉ IP ở tầng Mạng xác định máy/giao diện đích để gói tin đi qua các mạng; số cổng ở tầng Giao vận xác định tiến trình hoặc socket đích trong máy đó, giúp phân kênh dữ liệu tới đúng ứng dụng. Vì vậy, IP đưa dữ liệu tới đúng máy, còn cổng đưa dữ liệu tới đúng tiến trình.

- ↪ *(Xem đầy đủ tại `p5`)* `[ĐẠI DIỆN]` `id:6873fcdc` — Tầng OSI nào truyền dữ liệu giữa các tiến trình bằng số cổng dịch vụ?
  - ↪ *(Xem đầy đủ tại `p5`)* `[MỞ RỘNG của 6873fcdc]` `id:27df4cea` — Trên cùng một máy chủ có địa chỉ IP `203.113.10.5` đang chạy đồng thời dịch vụ Web (cổng `443`) và SSH (cổng `22`). Tần…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch1_t05__p7` (1 đại diện + 1 mở rộng)

**Dịch vụ tầng Ứng dụng của OSI:** thiết bị đầu cuối ảo `NVT` (Network Virtual Terminal) tạo mô hình terminal chung để che khác biệt giữa các loại thiết bị đầu cuối; `FTAM` (File Transfer, Access and Management) hỗ trợ truyền, truy cập và quản lý tệp; dịch vụ thư mục lưu trữ và tra cứu tên, địa chỉ cùng các thuộc tính của đối tượng trong mạng.

- `[ĐẠI DIỆN]` (id:`779050ed` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
  **Câu hỏi:** Chức năng nào thuộc tầng Ứng dụng (tầng 7) của OSI?
  - A. Định tuyến gói qua nhiều mạng bằng địa chỉ IP và thuật toán chọn đường.
  - B. Cung cấp dịch vụ như thiết bị đầu cuối ảo, truyền tệp và thư mục mạng. ✅
  - C. Điều chế tín hiệu và quy định mức điện áp trên đầu nối vật lý RJ-45.
  - D. Phát hiện lỗi bit trên khung giữa hai nút kề bằng mã kiểm tra CRC.
  - *Giải thích:* Đáp án đúng: Đúng. Thiết bị đầu cuối ảo (NVT), truyền tệp (FTAM) và dịch vụ thư mục là các dịch vụ điển hình của tầng Ứng dụng OSI.
  - `[MỞ RỘNG của 779050ed]` (id:`02d92777` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
    **Câu hỏi:** Bộ ba giao thức **HTTP, SMTP, DNS** nằm trực tiếp tại tầng nào của cả hai mô hình OSI và TCP/IP?
    - A. Tầng Ứng dụng (Application Layer). ✅
    - B. Tầng Giao vận (Transport Layer).
    - C. Tầng Mạng (Network Layer).
    - D. Tầng Liên kết dữ liệu (Data Link Layer).
    - *Giải thích:* Đáp án đúng: Đúng: HTTP, SMTP, DNS đều là giao thức Tầng Ứng dụng điển hình.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch1_t05__p8` (1 đại diện + 1 mở rộng)

**Hai nguyên tắc thiết kế phân tầng giao thức (MMT.pdf tr. 81):** (1) Mỗi tầng phải thực hiện **hai nhiệm vụ đối lập** theo hai chiều gửi/nhận (ví dụ đóng gói $\leftrightarrow$ mở gói, mã hóa $\leftrightarrow$ giải mã); (2) Hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi và nhận phải **giống hệt nhau**.

- `[ĐẠI DIỆN]` (id:`5eea3ce4` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Theo Giáo trình `MMT.pdf` (tr. 81), hai nguyên tắc cốt lõi khi thiết kế kiến trúc phân tầng giao thức là gì?
  - A. Mỗi tầng thực hiện hai nhiệm vụ đối lập theo hai chiều gửi/nhận, và hai đối tượng dưới cùng một tầng ở hai đầu phải giống hệt nhau. ✅
  - B. Mỗi tầng chỉ thực hiện một nhiệm vụ theo chiều gửi, và hai đầu gửi/nhận có thể dùng số lượng tầng khác nhau tùy ý.
  - C. Tầng trên phải biết rõ chi tiết cài đặt phần cứng của tầng dưới, và mọi router trung gian phải chạy đủ cả 7 tầng OSI.
  - D. Các tầng kề nhau phải dùng chung một tiêu đề duy nhất, và dữ liệu chỉ được đóng gói lại tại máy chủ đích cuối cùng.
  - *Giải thích:* Đáp án đúng: Nguyên văn MMT.pdf tr. 81 nêu 2 nguyên tắc: (1) mỗi tầng đảm nhận hai nhiệm vụ đối lập theo chiều gửi/nhận (như đóng gói ↔ mở gói, mã hóa ↔ giải mã); (2) hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi–nhận phải giống hệt nhau. | Nguyên văn MMT.pdf tr. 81 nêu 2 nguyên tắc: (1) mỗi tầng đảm nhận hai nhiệm vụ đối lập theo chiều gửi/nhận (như đóng gói ↔ mở gói, mã hóa ↔ giải mã); (2) hai đối tượng nằm dưới cùng một tầng ở hai đầu gử…
  - `[MỞ RỘNG của 5eea3ce4]` (id:`2a2d5f60` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`])
    **Câu hỏi:** Một nhóm thiết kế chồng giao thức cho cảm biến: máy gửi dùng tầng 3 để nén và đóng gói dữ liệu, nhưng máy nhận dùng một giao thức tầng 3 khác, đồng thời để tầng 4 giải nén còn tầng 3 chỉ chuyển dữ liệu lên trên. Vì sao thiết kế này vi phạm nguyên tắc phân tầng?
    - A. Vì mọi tầng phải dùng chung một định dạng tiêu đề, và việc giải nén bắt buộc được thực hiện tại router trung gian đầu tiên trên đường truyền.
    - B. Vì hai đầu bắt buộc phải có đủ bảy tầng như nhau, và tầng 4 không được xử lý bất kỳ dữ liệu nào do tầng 3 ở máy gửi tạo ra.
    - C. Vì hai đối tượng tầng 3 ở hai đầu phải giống hệt nhau, thực hiện hai nhiệm vụ đối lập: nén, đóng gói khi gửi và mở gói, giải nén khi nhận. ✅
    - D. Vì tầng dưới phải biết rõ chi tiết ứng dụng của tầng trên, và máy nhận chỉ được giải nén khi dữ liệu đã tới tầng ứng dụng cuối cùng.
    - *Giải thích:* Đáp án đúng: Đúng vì đây là hai nguyên tắc cốt lõi: đối tượng ngang hàng giống hệt nhau và nhiệm vụ gửi/nhận đối lập nhau.

---

## 1.6. Đóng gói, PDU và địa chỉ

- **`topic_id`:** `mmt_ch1_t06` · **`topic` (tên chuẩn DB):** `Đóng gói, PDU và địa chỉ` · **Blocks:** 11

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t06__f1` (4 đại diện + 6 mở rộng)

**Thứ tự đóng gói HTTP qua Ethernet (từ ngoài vào trong khung truyền):**

`[Ethernet Header | IP Header | TCP Header | HTTP Message | Ethernet FCS]`

**Quy tắc biến đổi khi đi qua Router:** Địa chỉ **MAC** đổi ở mỗi chặng (hop-by-hop); địa chỉ **IP nguồn/đích** giữ nguyên đầu–cuối (end-to-end).

**Quan hệ đóng gói theo tầng:** $SDU_N = PDU_{N+1}$ và $PDU_N = PCI_N + SDU_N = PCI_N + PDU_{N+1}$.

| Trường phân loại khi giải đóng gói | Giá trị mã | Tải bên trong / Giao thức đích |
| --- | --- | --- |
| IPv4 `Protocol` | `1` | `ICMP` (Thông điệp điều khiển/báo lỗi mạng) |
| IPv4 `Protocol` | `6` | `TCP` (`TCP Segment` — tầng Giao vận tin cậy) |
| IPv4 `Protocol` | `17` | `UDP` (`UDP Datagram` — tầng Giao vận không kết nối) |
| IPv4 `Protocol` | `50` / `51` | `ESP` / `AH` (Bảo mật IPsec tầng Mạng) |
| Ethernet `EtherType` | `0x0800` / `0x0806` / `0x86DD` | `IPv4` / `ARP` / `IPv6` |

- `[ĐẠI DIỆN]` (id:`7a01c95a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
  **Câu hỏi:** Khi gói tin qua nhiều router, địa chỉ nào thay đổi theo từng chặng và địa chỉ nào thường giữ nguyên đầu–cuối?
  - A. Cổng thay đổi tại mỗi switch; MAC giữ nguyên từ máy gửi tới máy nhận cuối cùng.
  - B. IP thay đổi tại từng router; MAC và cổng giữ nguyên trên toàn bộ hành trình.
  - C. MAC thay đổi theo chặng (hop); IP (nếu không qua NAT) và cổng thường giữ nguyên đầu–cuối. ✅
  - D. MAC, IP và cổng đều được viết lại tại từng router để phản ánh chặng kế tiếp.
  - *Giải thích:* Đáp án đúng: Đúng vì MAC phục vụ việc chuyển khung trên từng liên kết nên đổi theo hop, trong khi IP và cổng định danh đầu cuối nên thường giữ nguyên, trừ trường hợp NAT.
  - `[MỞ RỘNG của 7a01c95a]` (id:`42022429` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trong tình huống gói tin từ mạng gia đình đi ra Internet có đi qua **router biên chạy NAT (Network Address Translation)**, trường địa chỉ nào bị router NAT sửa đổi ngoài địa chỉ MAC?
    - A. Địa chỉ IP nguồn (và có thể cả số cổng nguồn khi chạy PAT/NAPT). ✅
    - B. Địa chỉ MAC đích được giữ nguyên cố định trên toàn Internet.
    - C. Số phiên bản IPv4 (Version) bị đổi thành 6.
    - D. Cả giao thức HTTP bị tự động đổi sang SMTP.
    - *Giải thích:* Đáp án đúng: Đúng: NAT/PAT là ngoại lệ phổ biến khiến IP nguồn và cổng nguồn bị viết lại tại router biên.
- `[ĐẠI DIỆN]` (id:`c399520a` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Một thông điệp ứng dụng dài 1.400 byte được truyền qua TCP (header 20 byte), IPv4 (header 20 byte) và Ethernet (header 14 byte, FCS 4 byte). Hiệu suất sử dụng khung (tỷ lệ dữ liệu ứng dụng trên tổng số byte của Ethernet frame) bằng bao nhiêu?
  - A. 1400 / 1458 (≈ 96,0%). ✅
  - B. 1400 / 1440 (≈ 97,2%).
  - C. 1400 / 1454 (≈ 96,3%).
  - D. 1400 / 1400 (100%).
  - *Giải thích:* Đáp án đúng: Đúng vì tổng kích thước frame là $1400+20+20+14+4=1458$ byte, nên hiệu suất bằng $1400/1458\approx96{,}0\%$.
  - `[MỞ RỘNG của c399520a]` (id:`b87982f0` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một thông điệp ứng dụng dài $1\,000\text{ byte}$ được truyền qua UDP (header $8\text{ byte}$), IPv4 (header $20\text{ byte}$) và Ethernet (header $14\text{ byte}$, FCS $4\text{ byte}$). Hiệu suất sử dụng khung Ethernet bằng bao nhiêu?
    - A. $1000 / 1046$ ($\approx 95{,}6\%$). ✅
    - B. $1000 / 1042$ ($\approx 96{,}0\%$).
    - C. $1000 / 1028$ ($\approx 97{,}3\%$).
    - D. $1000 / 1058$ ($\approx 94{,}5\%$).
    - *Giải thích:* Đáp án đúng: Đúng: $1000 / (1000 + 8 + 20 + 14 + 4) = 1000/1046 \approx 95{,}6\%$.
- `[ĐẠI DIỆN]` (id:`cb85f4ca` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Khi trình duyệt gửi yêu cầu HTTP qua TCP/IP trên Ethernet, thứ tự đóng gói từ trên xuống là gì?
  - A. FTP → TCP → Ethernet → IP
  - B. HTTP → UDP → IP → Ethernet
  - C. Ethernet → IP → TCP → HTTP
  - D. HTTP → TCP → IP → Ethernet ✅
  - *Giải thích:* Đáp án đúng: Đúng. Dữ liệu đi từ Ứng dụng xuống Giao vận, Mạng rồi Liên kết dữ liệu: HTTP → TCP → IP → Ethernet.
  - `[MỞ RỘNG của cb85f4ca]` (id:`9e74a5fd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Khi máy chủ web **nhận** khung Ethernet mang yêu cầu HTTP và **giải đóng gói** từ dưới lên, thứ tự các giao thức xử lý đúng là gì?
    - A. Ethernet → IP → TCP → HTTP. ✅
    - B. HTTP → TCP → IP → Ethernet.
    - C. IP → Ethernet → HTTP → TCP.
    - D. TCP → IP → Ethernet → HTTP.
    - *Giải thích:* Đáp án đúng: Đúng: Bóc khung Ethernet trước, kiểm tra gói IP, chuyển đoạn TCP rồi giao bản tin HTTP.
- `[ĐẠI DIỆN]` (id:`fbd4e487` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Gói tin đi từ máy chủ A (IP_A, MAC_A) qua Router R1, Router R2 rồi tới máy chủ B (IP_B, MAC_B) (không có NAT). Khi frame rời cổng ra của Router R1 để hướng tới R2, các địa chỉ nguồn và đích trong header Ethernet và header IP thay đổi như thế nào?
  - A. MAC nguồn là cổng ra của R1, MAC đích là cổng vào của R2; IP nguồn vẫn là IP_A, IP đích vẫn là IP_B. ✅
  - B. MAC nguồn vẫn là MAC_A, MAC đích là MAC_B; chỉ địa chỉ IP thay đổi theo từng router.
  - C. Cả MAC và IP nguồn đều đổi thành của R1; MAC đích đổi thành MAC_B.
  - D. MAC nguồn là cổng ra R1, MAC đích là MAC_B; IP đích đổi thành IP của R2.
  - *Giải thích:* Đáp án đúng: Đúng vì MAC có phạm vi theo từng chặng nên R1 đóng khung lại với MAC nguồn là cổng ra của R1 và MAC đích là cổng vào của R2, trong khi IP nguồn IP_A và IP đích IP_B giữ nguyên đầu–cuối khi không có NAT.
  - `[MỞ RỘNG của fbd4e487]` (id:`231362dc` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Máy tính P có địa chỉ 192.168.1.10/24 gửi gói tin tới máy chủ Internet 203.0.113.20 thông qua cổng mặc định 192.168.1.1, không dùng NAT tại máy P. Trong khung Ethernet đầu tiên P gửi trên mạng LAN, địa chỉ đích ở tầng liên kết và tầng mạng là gì?
    - A. MAC đích là MAC của máy chủ 203.0.113.20; IP đích là 192.168.1.1.
    - B. MAC đích là MAC của cổng mặc định 192.168.1.1; IP đích là 203.0.113.20. ✅
    - C. MAC đích là địa chỉ quảng bá Ethernet; IP đích là 203.0.113.20.
    - D. MAC đích là MAC của cổng mặc định 192.168.1.1; IP đích là 192.168.1.1.
    - *Giải thích:* Đáp án đúng: Đúng vì MAC đích là chặng kế tiếp, còn IP đích là đích cuối của gói tin.
  - `[MỞ RỘNG của fbd4e487]` (id:`faadb449` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Máy tính xách tay L gửi dữ liệu tới máy chủ S ở mạng khác qua hai router R1 và R2, không dùng NAT. Sau R2, khung Ethernet được một switch trong mạng của S chuyển tiếp tới S. Trong khung khi S nhận được, các địa chỉ MAC và IP là gì?
    - A. MAC nguồn là MAC của L, MAC đích là MAC của S; IP nguồn là IP của L, IP đích là IP của S.
    - B. MAC nguồn là cổng ra của R2, MAC đích là MAC của switch; IP nguồn là IP của R2, IP đích là IP của S.
    - C. MAC nguồn là cổng ra của R2, MAC đích là MAC của S; IP nguồn là IP của L, IP đích là IP của S. ✅
    - D. MAC nguồn là MAC của switch, MAC đích là MAC của S; IP nguồn là IP của L, IP đích là IP của R2.
    - *Giải thích:* Đáp án đúng: Đúng vì MAC thay đổi theo từng chặng, còn IP giữ nguyên khi không có NAT.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 5df3232b]` (id:`a4563526` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`])
    **Câu hỏi:** Khi tầng Mạng tại máy nhận giải đóng gói một gói **IPv4 Packet** (có trường Protocol = 6), phần tải bên trong được chuyển lên tầng Giao vận là gì?
    - A. Đoạn TCP (TCP Segment). ✅
    - B. Gói tin UDP (UDP Datagram).
    - C. Khung Ethernet (Ethernet Frame).
    - D. Bản tin ICMP Echo.
    - *Giải thích:* Đáp án đúng: Đúng: Mã Protocol = 6 định danh gói tải bên trong là một TCP Segment.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t06__p1` (5 đại diện + 5 mở rộng)

Đóng gói (Encapsulation): Khi đi từ tầng trên xuống tầng dưới tại máy gửi, mỗi tầng thêm tiêu đề (Header) — riêng tầng Liên kết thêm cả phần đuôi (Trailer/FCS). Khi giải đóng gói (Decapsulation) đi từ dưới lên ở máy nhận, mỗi tầng đọc và gỡ bỏ đúng tiêu đề của tầng mình.

- `[ĐẠI DIỆN]` (id:`2da243cd` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `t1`])
  **Câu hỏi:** Khi giải đóng gói từ tầng thấp lên tầng cao, mỗi tầng làm gì với tiêu đề của mình?
  - A. Thêm một tiêu đề mới trước khi chuyển phần dữ liệu lên tầng phía trên.
  - B. Xóa cả phần tải ứng dụng và chỉ giữ địa chỉ IP cho tầng phía trên.
  - C. Đọc thông tin điều khiển, gỡ tiêu đề của tầng mình rồi chuyển tải tin lên trên. ✅
  - D. Giữ nguyên các tiêu đề để ứng dụng tự phân tích toàn bộ ngăn xếp giao thức mạng.
  - *Giải thích:* Đáp án đúng: Đúng: mỗi tầng xử lý thông tin điều khiển dành cho mình, gỡ tiêu đề tương ứng rồi chuyển phần dữ liệu còn lại lên trên.
  - `[MỞ RỘNG của 2da243cd]` (id:`8e2a53e3` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `t1`])
    **Câu hỏi:** Ở máy đích, điều gì xảy ra nếu **tầng Mạng** chưa gỡ bỏ tiêu đề IPv4 trước khi giao phần payload lên cho **tầng Giao vận (TCP)**?
    - A. TCP sẽ đọc sai vị trí các trường (như cổng nguồn/đích, Sequence Number) do bị lệch kích thước header IP. ✅
    - B. Hệ điều hành tự động đổi định dạng tệp sang PDF để người dùng dễ đọc.
    - C. Độ dài địa chỉ MAC đích tăng gấp đôi thành 96 bit.
    - D. Không có ảnh hưởng gì vì TCP và IP dùng chung một cấu trúc header giống hệt nhau.
    - *Giải thích:* Đáp án đúng: Đúng: Không gỡ header IP làm lệch offset byte khi phân tích header TCP.
- `[ĐẠI DIỆN]` (id:`5df3232b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p2`])
  **Câu hỏi:** Khi giải đóng gói một Frame tại nút nhận, phần tải bên trong thường là gì?
  - A. Gói tin tầng Mạng (Packet, Datagram) ✅
  - B. Đoạn tầng Giao vận (Segment) chưa qua gói IP
  - C. Dòng bit vật lý chưa được đồng bộ khung
  - D. Thông điệp ứng dụng chưa qua tầng Giao vận
  - *Giải thích:* Đáp án đúng: Đúng: Frame của tầng Liên kết dữ liệu mang gói tin tầng Mạng làm phần tải; sau khi gỡ Ethernet header và FCS, Packet/Datagram được chuyển lên tầng Mạng.
- `[ĐẠI DIỆN]` (id:`6899ecaa` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Khi đóng gói dữ liệu đi xuống các tầng tại máy gửi, mỗi tầng thường làm gì?
  - A. Nén toàn bộ dữ liệu thành một bit trước khi chuyển xuống tầng Vật lý.
  - B. Nhận dữ liệu tầng trên làm tải tin và thêm tiêu đề, có thể thêm đuôi kiểm tra. ✅
  - C. Xóa tiêu đề của tầng trên rồi thay bằng tiêu đề của tầng hiện tại.
  - D. Đổi địa chỉ IP đích thành địa chỉ MAC ngay tại tầng Ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng: mỗi tầng coi PDU của tầng trên là phần tải, thêm tiêu đề điều khiển của mình; riêng tầng Liên kết dữ liệu còn thêm đuôi kiểm tra FCS.
  - `[MỞ RỘNG của 6899ecaa]` (id:`dbf70469` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong ngăn xếp giao thức TCP/IP, tầng nào thường gắn thêm cả **Header ở đầu** lẫn **Trailer (đuôi FCS kiểm tra lỗi)** vào xung quanh dữ liệu tầng trên?
    - A. Tầng Liên kết dữ liệu (ví dụ khung Ethernet gắn Header 14 B và FCS 4 B). ✅
    - B. Tầng Mạng IPv4.
    - C. Tầng Giao vận UDP.
    - D. Tầng Ứng dụng HTTP.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng Liên kết dữ liệu là tầng điển hình thêm cả Header lẫn Trailer (FCS).
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c399520a` — Một thông điệp ứng dụng dài 1.400 byte được truyền qua TCP (header 20 byte), IPv4 (header 20 byte) và Ethernet (header…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c399520a]` `id:b87982f0` — Một thông điệp ứng dụng dài $1\,000\text{ byte}$ được truyền qua UDP (header $8\text{ byte}$), IPv4 (header $20\text{ b…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cb85f4ca` — Khi trình duyệt gửi yêu cầu HTTP qua TCP/IP trên Ethernet, thứ tự đóng gói từ trên xuống là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cb85f4ca]` `id:9e74a5fd` — Khi máy chủ web **nhận** khung Ethernet mang yêu cầu HTTP và **giải đóng gói** từ dưới lên, thứ tự các giao thức xử lý…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của adf503b7]` (id:`9470a4c1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong mô hình TCP/IP, đơn vị dữ liệu **Frame** được sinh ra ngay sau khi tầng nào thêm thông tin điều khiển vào gói tin tầng trên?
    - A. Tầng Liên kết dữ liệu (Data Link Layer). ✅
    - B. Tầng Mạng (Network Layer).
    - C. Tầng Giao vận (Transport Layer).
    - D. Tầng Vật lý (Physical Layer).
    - *Giải thích:* Đáp án đúng: Đúng: Frame (Khung) là PDU đặc trưng do Tầng Liên kết dữ liệu tạo ra.

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t06__t1` (2 đại diện + 2 mở rộng)

Nhầm chiều đóng gói (từ trên xuống: HTTP → TCP → IP → Ethernet Frame) với chiều giải đóng gói (từ dưới lên).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:2da243cd` — Khi giải đóng gói từ tầng thấp lên tầng cao, mỗi tầng làm gì với tiêu đề của mình?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 2da243cd]` `id:8e2a53e3` — Ở máy đích, điều gì xảy ra nếu **tầng Mạng** chưa gỡ bỏ tiêu đề IPv4 trước khi giao phần payload lên cho **tầng Giao vậ…
- `[ĐẠI DIỆN]` (id:`adf503b7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Trong quá trình đóng gói (Encapsulation) từ trên xuống tại máy gửi của mô hình TCP/IP, đơn vị dữ liệu đi qua các tầng theo thứ tự nào?
  - A. Data → Segment → Packet (Datagram) → Frame → Bit. ✅
  - B. Bit → Frame → Packet → Segment → Data.
  - C. Segment → Data → Frame → Packet → Bit.
  - D. Packet → Segment → Frame → Data → Bit.
  - *Giải thích:* Đáp án đúng: Đúng vì dữ liệu ứng dụng được tầng Giao vận tạo thành Segment, tầng Mạng đóng thành Packet, tầng Liên kết tạo Frame rồi tầng Vật lý truyền dưới dạng Bit.
  - `[MỞ RỘNG của adf503b7]` (id:`1b67ea8b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Ngược lại với chiều đóng gói, khi một khung tín hiệu đến card mạng máy nhận và đi theo chiều **giải đóng gói (Decapsulation)** từ dưới lên, thứ tự PDU đúng là gì?
    - A. Bit → Frame → Packet (Datagram) → Segment → Data. ✅
    - B. Data → Segment → Packet → Frame → Bit.
    - C. Frame → Bit → Packet → Segment → Data.
    - D. Packet → Frame → Bit → Data → Segment.
    - *Giải thích:* Đáp án đúng: Đúng: Tầng 1 nhận Bit, tầng 2 ghép thành Frame, tầng 3 tách Packet, tầng 4 tách Segment, tầng 7 nhận Data.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t06__p2` (4 đại diện + 3 mở rộng)

Tên gọi PDU chuẩn theo từng tầng: Ứng dụng = Message (Thông điệp) → Giao vận TCP = Segment (Phân đoạn) / UDP = Datagram → Mạng = Packet/Datagram (Gói tin) → Liên kết dữ liệu = Frame (Khung) → Vật lý = Bit.

- `[ĐẠI DIỆN]` (id:`1a8492e9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** PDU tại tầng Liên kết dữ liệu và tầng Mạng lần lượt được gọi là gì?
  - A. Đoạn (Segment) và khung (Frame)
  - B. Gói tin dữ liệu (Packet) và dòng bit (Bit stream)
  - C. Khung (Frame) và gói tin (Packet, Datagram) ✅
  - D. Dòng bit (Bit stream) và khung (Frame)
  - *Giải thích:* Đáp án đúng: Đúng: tầng Liên kết dữ liệu đóng gói gói tin thành Frame, còn PDU của tầng Mạng là Packet hoặc Datagram.
  - `[MỞ RỘNG của 1a8492e9]` (id:`8a4beb51` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** PDU tại **Tầng Vật lý (tầng 1)** và **Tầng Giao vận TCP (tầng 4)** lần lượt được gọi là gì?
    - A. Bit (Dòng bit) và Segment (Đoạn). ✅
    - B. Frame (Khung) và Packet (Gói tin).
    - C. Segment (Đoạn) và Bit (Dòng bit).
    - D. Packet (Gói tin) và Message (Thông điệp).
    - *Giải thích:* Đáp án đúng: Đúng: Tầng 1 → Bit, Tầng 4 (TCP) → Segment.
- `[ĐẠI DIỆN]` (id:`5afebe39` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Tên PDU tại Ứng dụng, Giao vận TCP, Mạng và Liên kết dữ liệu lần lượt là gì?
  - A. Message → Segment → Datagram → Frame ✅
  - B. Frame → Packet → Segment → Message
  - C. Bit → Datagram → Frame → Segment
  - D. Packet → Frame → Message → Port
  - *Giải thích:* Đáp án đúng: Đúng: khi đóng gói đi xuống, Message của tầng Ứng dụng trở thành Segment của TCP, rồi Datagram/Packet của tầng Mạng và cuối cùng là Frame của tầng Liên kết dữ liệu.
  - `[MỞ RỘNG của 5afebe39]` (id:`89b295c5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Khi ứng dụng dùng **UDP** (thay vì TCP), tên gọi PDU chuẩn ở tầng Giao vận thường được gọi là gì?
    - A. Datagram (User Datagram). ✅
    - B. Frame (Khung).
    - C. Byte Stream (Dòng byte).
    - D. Symbol (Ký hiệu sóng).
    - *Giải thích:* Đáp án đúng: Đúng: UDP gửi các thông điệp độc lập gọi là Datagram.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:5df3232b` — Khi giải đóng gói một Frame tại nút nhận, phần tải bên trong thường là gì?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:adf503b7` — Trong quá trình đóng gói (Encapsulation) từ trên xuống tại máy gửi của mô hình TCP/IP, đơn vị dữ liệu đi qua các tầng t…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của adf503b7]` `id:1b67ea8b` — Ngược lại với chiều đóng gói, khi một khung tín hiệu đến card mạng máy nhận và đi theo chiều **giải đóng gói (Decapsula…

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t06__t2` (1 đại diện + 1 mở rộng)

Nhầm lắp ráp dữ liệu phân mảnh/phân đoạn diễn ra tại mỗi router trung gian — thực tế việc lắp ráp lại diễn ra chủ yếu tại **máy đích**.

- `[ĐẠI DIỆN]` (id:`066bee49` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Việc lắp ráp lại dữ liệu bị phân đoạn/phân mảnh diễn ra chủ yếu ở đâu?
  - A. Tầng Giao vận đích xếp lại segment, còn tầng Mạng đích ghép lại mảnh IP nếu có. ✅
  - B. Switch tầng 2 ghép toàn bộ tệp trước khi gửi khung ra cổng của máy đích.
  - C. Router trung gian ghép các đoạn TCP thành thông điệp rồi mới chuyển tiếp.
  - D. Tầng Vật lý ghép các bit thành tệp ứng dụng hoàn chỉnh tại mỗi nút mạng.
  - *Giải thích:* Đáp án đúng: Đúng: TCP tại máy đích sắp xếp lại các segment theo thứ tự, còn các mảnh IP cũng được ghép lại tại tầng Mạng của máy đích.
  - `[MỞ RỘNG của 066bee49]` (id:`4331ac76` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Khi nói **máy chủ đích** ghép lại các mảnh IPv4 bị phân mảnh trên đường truyền, điều đó khác với việc **lắp ráp lại các segment TCP** ở tầng nào?
    - A. Ghép mảnh IPv4 diễn ra ở Tầng Mạng (tầng 3); lắp ráp lại TCP segment diễn ra ở Tầng Giao vận (tầng 4). ✅
    - B. Ghép mảnh IPv4 diễn ra ở Tầng Vật lý (tầng 1); lắp ráp TCP ở Tầng Liên kết (tầng 2).
    - C. Cả hai quá trình đều do Switch tầng 2 thực hiện trước khi gửi tới máy đích.
    - D. Cả hai quá trình đều diễn ra trên Router đầu tiên ngay cạnh máy nguồn.
    - *Giải thích:* Đáp án đúng: Đúng: Mỗi tầng tự chịu trách nhiệm tái hợp đơn vị dữ liệu do chính tầng đó chia nhỏ.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t06__p3` (5 đại diện + 5 mở rộng)

4 cấp địa chỉ trong bộ giao thức TCP/IP (Giáo trình MTA/Forouzan): (1) Địa chỉ vật lý (MAC 48-bit — thay đổi theo từng chặng qua Router), (2) Địa chỉ logic (IP 32-bit/128-bit — giữ nguyên đầu–cuối trừ khi qua NAT), (3) Địa chỉ cổng (Port 16-bit — xác định tiến trình), (4) Địa chỉ đặc thù ứng dụng (Specific — như URL, địa chỉ Email).

- `[ĐẠI DIỆN]` (id:`3ac0b356` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong hệ thống bốn cấp địa chỉ của TCP/IP, loại địa chỉ nào thân thiện với người dùng và gắn trực tiếp với tài nguyên như địa chỉ e-mail hoặc URL trang web?
  - A. Địa chỉ đặc thù ứng dụng (Specific Address), được hệ thống ánh xạ xuống địa chỉ IP và cổng khi truyền. ✅
  - B. Địa chỉ vật lý (Physical Address / MAC), được nhà sản xuất ghi cố định trên card mạng NIC.
  - C. Địa chỉ logic (Logical Address / IP), dùng để xác định duy nhất một giao diện mạng trên liên mạng.
  - D. Địa chỉ cổng (Port Address), số nguyên 16-bit giúp phân biệt các tiến trình chạy trên cùng máy chủ.
  - *Giải thích:* Đáp án đúng: Đúng: địa chỉ đặc thù ứng dụng như URL hay địa chỉ e-mail được thiết kế để con người dễ nhớ và sử dụng, sau đó hệ thống ánh xạ xuống địa chỉ IP và cổng để truyền dữ liệu.
  - `[MỞ RỘNG của 3ac0b356]` (id:`c776ae49` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong 4 cấp địa chỉ của mô hình TCP/IP (Vật lý/MAC, Logic/IP, Cổng/Port, Đặc thù/Specific), cặp địa chỉ nào có phạm vi ý nghĩa **chỉ trong nội bộ một liên kết mạng cục bộ**?
    - A. Địa chỉ vật lý (MAC Address 48-bit). ✅
    - B. Địa chỉ logic (IP Address 32/128-bit).
    - C. Địa chỉ cổng (Port Address 16-bit).
    - D. Địa chỉ đặc thù ứng dụng (URL/Email).
    - *Giải thích:* Đáp án đúng: Đúng: MAC chỉ có hiệu lực trên từng chặng liên kết cục bộ (hop-by-hop).
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7a01c95a` — Khi gói tin qua nhiều router, địa chỉ nào thay đổi theo từng chặng và địa chỉ nào thường giữ nguyên đầu–cuối?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7a01c95a]` `id:42022429` — Trong tình huống gói tin từ mạng gia đình đi ra Internet có đi qua **router biên chạy NAT (Network Address Translation)…
- `[ĐẠI DIỆN]` (id:`811211ac` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong kiến trúc bộ giao thức TCP/IP (theo giáo trình Mạng máy tính), bốn cấp địa chỉ phối hợp để truyền thông đầu–cuối gồm những cấp nào?
  - A. Địa chỉ vật lý (MAC), địa chỉ logic (IP), địa chỉ cổng (Port) và địa chỉ đặc thù ứng dụng (URL/Email). ✅
  - B. Địa chỉ tuyến tính (RAM), địa chỉ vật lý (MAC), địa chỉ tên miền (DNS) và địa chỉ phiên (Session ID).
  - C. Địa chỉ phần cứng (BIOS), địa chỉ mạng con (Mask), địa chỉ định tuyến (AS) và địa chỉ trình duyệt (Cookie).
  - D. Địa chỉ kênh truyền (VLAN), địa chỉ logic (IP), địa chỉ bộ đệm (Window) và địa chỉ chứng thư số (CA).
  - *Giải thích:* Đáp án đúng: Theo mô hình TCP/IP, 4 cấp địa chỉ gồm: địa chỉ vật lý (MAC 48-bit theo chặng), địa chỉ logic (IP định tuyến đầu–cuối), địa chỉ cổng (Port 16-bit định danh tiến trình) và địa chỉ đặc thù ứng dụng (URL, Email). | Theo mô hình TCP/IP, 4 cấp địa chỉ gồm: địa chỉ vật lý (MAC 48-bit theo chặng), địa chỉ logic (IP định tuyến đầu–cuối), địa chỉ cổng (Port 16-bit định danh tiến trình) và địa chỉ đặc thù ứng dụng (URL, Email).
- `[ĐẠI DIỆN]` (id:`cedaed29` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Địa chỉ MAC Ethernet và số cổng tầng Giao vận có độ dài lần lượt là bao nhiêu?
  - A. MAC dài 32 bit; cổng dài 8 bit.
  - B. MAC dài 48 bit; cổng dài 16 bit. ✅
  - C. MAC dài 64 bit; cổng dài 32 bit.
  - D. MAC dài 128 bit; cổng dài 16 bit.
  - *Giải thích:* Đáp án đúng: Đúng. Địa chỉ MAC Ethernet dài 48 bit, tương đương 6 byte; số cổng TCP/UDP dài 16 bit, cho các giá trị từ 0 đến 65535.
  - `[MỞ RỘNG của cedaed29]` (id:`22df5323` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Số hiệu cổng (Port) dài $16\text{ bit}$ cho phép dải giá trị cổng hợp lệ nằm trong khoảng nào?
    - A. Từ $0$ đến $65\,535$ ($2^{16}$ giá trị). ✅
    - B. Từ $0$ đến $255$ ($2^8$ giá trị).
    - C. Từ $0$ đến $1\,023$ ($2^{10}$ giá trị).
    - D. Từ $0$ đến $4\,294\,967\,295$ ($2^{32}$ giá trị).
    - *Giải thích:* Đáp án đúng: Đúng: $2^{16} - 1 = 65\,535$ là số cổng lớn nhất của TCP/UDP.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fbd4e487` — Gói tin đi từ máy chủ A (IP_A, MAC_A) qua Router R1, Router R2 rồi tới máy chủ B (IP_B, MAC_B) (không có NAT). Khi fram…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fbd4e487]` `id:231362dc` — Máy tính P có địa chỉ 192.168.1.10/24 gửi gói tin tới máy chủ Internet 203.0.113.20 thông qua cổng mặc định 192.168.1.1…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fbd4e487]` `id:faadb449` — Máy tính xách tay L gửi dữ liệu tới máy chủ S ở mạng khác qua hai router R1 và R2, không dùng NAT. Sau R2, khung Ethern…

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t06__t3` (2 đại diện + 3 mở rộng)

Nhầm SDU với PDU: SDU chỉ là phần dữ liệu được tầng hiện tại mang đi, còn PDU gồm cả SDU và PCI của tầng đó.

- `[ĐẠI DIỆN]` (id:`22da52db` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** PDU (Protocol Data Unit) trong kiến trúc phân tầng là gì?
  - A. Phần tiêu đề điều khiển của một tầng gắn vào dữ liệu trước khi chuyển xuống tầng dưới
  - B. Dữ liệu nhận từ tầng trên trước khi tầng hiện tại đóng gói thêm thông tin điều khiển
  - C. Đơn vị dữ liệu gồm tải tin và thông tin điều khiển của một tầng giao thức ✅
  - D. Tên gọi chung của địa chỉ MAC, địa chỉ IP và cổng để định danh các điểm cuối mạng
  - *Giải thích:* Đáp án đúng: Đúng: PDU gồm dữ liệu được đóng gói cùng thông tin điều khiển mà tầng giao thức thêm vào.
  - `[MỞ RỘNG của 22da52db]` (id:`ad1f276e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Mối quan hệ chính xác giữa **SDU (Service Data Unit)** và **PDU (Protocol Data Unit)** tại một tầng giao thức bất kỳ là gì?
    - A. PDU = thông tin điều khiển của tầng (PCI/Header/Trailer) + SDU nhận từ tầng trên. ✅
    - B. SDU = PDU của tầng hiện tại cộng thêm địa chỉ MAC nguồn.
    - C. PDU và SDU luôn có độ dài giống hệt nhau ở mọi tầng.
    - D. SDU là đơn vị vật lý đo tốc độ ánh sáng trong sợi cáp quang.
    - *Giải thích:* Đáp án đúng: Đúng: Công thức khái niệm chuẩn của phân tầng là $\text{PDU} = \text{PCI} + \text{SDU}$.
- `[ĐẠI DIỆN]` (id:`c7c49909` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Một bản tin ứng dụng được đưa từ tầng ứng dụng xuống tầng giao vận. Đối với tầng giao vận, bản tin nhận từ tầng trên được xem là gì trước khi bổ sung header của chính tầng này?
  - A. Header của tầng vật lý.
  - B. Dữ liệu cần được chuyên chở bởi giao thức tầng giao vận. ✅
  - C. Bảng định tuyến của máy gửi.
  - D. Địa chỉ MAC của máy đích.
  - *Giải thích:* Đáp án đúng: Đúng. Bản tin ứng dụng là dữ liệu tải (payload) đối với tầng Giao vận; tầng này thêm header TCP hoặc UDP để tạo segment hoặc datagram.
  - `[MỞ RỘNG của c7c49909]` (id:`abacd717` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Khi tầng mạng chuyển một datagram IP xuống tầng liên kết dữ liệu để gửi qua một liên kết Ethernet, tầng liên kết xem toàn bộ datagram đó là gì?
    - A. Một bản ghi định tuyến dùng để chọn chặng kế tiếp.
    - B. Phần tải dữ liệu được đặt trong khung Ethernet. ✅
    - C. Một yêu cầu phân giải địa chỉ MAC của máy đích.
    - D. Phần tiêu đề điều khiển của giao thức Ethernet.
    - *Giải thích:* Đáp án đúng: Đúng: datagram IP được xem là dữ liệu cần chuyên chở và được đóng gói trong khung Ethernet.
  - `[MỞ RỘNG của c7c49909]` (id:`d5827d9e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một router nhận khung từ giao diện vào rồi bóc bỏ header và trailer của tầng liên kết. Phần còn lại được chuyển lên tầng mạng vì router xem nó là gì?
    - A. Dữ liệu ứng dụng đã sẵn sàng cho tiến trình đích.
    - B. Tín hiệu vật lý cần được tái tạo trước khi phát tiếp.
    - C. Gói tin IP cần kiểm tra và định tuyến tới chặng kế. ✅
    - D. Bản tin điều khiển dùng để cập nhật bảng chuyển mạch.
    - *Giải thích:* Đáp án đúng: Đúng: phần tải của khung là gói tin IP, được tầng mạng xử lý để định tuyến.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t06__p4` (2 đại diện + 2 mở rộng)

Đầu cuối tiến trình (Socket endpoint) được định danh bởi cặp `(Địa chỉ IP, Số cổng Port)`. Một Router nối 3 mạng LAN riêng biệt cần tối thiểu 3 giao diện mạng, mỗi giao diện có 1 cặp IP/MAC riêng.

- `[ĐẠI DIỆN]` (id:`b76dbff9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Vì sao router nối ba mạng LAN khác nhau thường cần ba cặp địa chỉ IP/MAC?
  - A. Mỗi mạng LAN yêu cầu router có một tên miền DNS riêng để phân giải địa chỉ máy khách trong mạng nội bộ.
  - B. Một giao diện vật lý chỉ gửi được tới một máy, nên ba mạng cần ba giao diện độc lập.
  - C. Ba cặp địa chỉ giúp CPU router xử lý nhanh gấp ba nhờ chia đều gói tin đến.
  - D. Mỗi giao diện nối vào một mạng riêng nên cần IP thuộc mạng đó và MAC của chính giao diện. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì mỗi giao diện là điểm hiện diện của router trên một LAN, nên cần địa chỉ IP thuộc mạng đó và địa chỉ MAC riêng để nhận, gửi khung trên liên kết tương ứng.
  - `[MỞ RỘNG của b76dbff9]` (id:`70693d01` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Vì sao một **Switch tầng 2 thông thường** (không phải Switch Layer 3 định tuyến) chỉ cần tối đa một địa chỉ IP quản trị (SVI), khác với Router phải có một địa chỉ IP riêng cho từng cổng mạng?
    - A. Switch chuyển tiếp khung thuần ở tầng 2 theo bảng MAC chứ không làm nút định tuyến IP giữa các subnet. ✅
    - B. Switch không có bất kỳ cổng mạng vật lý nào để kết nối máy tính.
    - C. Switch chỉ hoạt động trên mạng không dây Wi-Fi 5 GHz.
    - D. Switch không thể chuyển tiếp khung dữ liệu nếu các máy dùng IPv4.
    - *Giải thích:* Đáp án đúng: Đúng: Switch chuyển tiếp trong suốt ở tầng 2, còn Router nối các subnet khác nhau nên mỗi cổng cần 1 IP.
- `[ĐẠI DIỆN]` (id:`faedf33e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Để xác định một đầu cuối tiến trình (socket endpoint) trong TCP/IP cần cặp thông tin nào?
  - A. Mặt nạ mạng con (Subnet Mask) và địa chỉ cổng mặc định (Default Gateway)
  - B. Địa chỉ IP của máy và số cổng (Port Number) của tiến trình trên máy đó ✅
  - C. Địa chỉ IP nguồn và địa chỉ quảng bá (Broadcast Address) của mạng con
  - D. Địa chỉ MAC của máy và tên máy chủ (Hostname) của tiến trình đang chạy
  - *Giải thích:* Đáp án đúng: Đúng vì địa chỉ IP xác định máy hoặc giao diện mạng, còn số cổng xác định tiến trình trên máy đó; cặp (IP, Port) định danh duy nhất một socket endpoint.
  - `[MỞ RỘNG của faedf33e]` (id:`046622bc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Trên một máy khách chạy đồng thời 2 tab trình duyệt cùng tải trang từ máy chủ `142.250.190.14:443`, yếu tố nào giúp hệ điều hành máy khách phân biệt chính xác dữ liệu trả về cho từng tab?
    - A. Số hiệu cổng nguồn ngẫu nhiên (ephemeral port) khác nhau gắn với mỗi socket kết nối. ✅
    - B. Hai tab sử dụng hai địa chỉ MAC phần cứng hoàn toàn khác nhau.
    - C. Hai tab tự động được cấp hai địa chỉ IP công cộng khác nhau.
    - D. Trình duyệt dựa vào trường TTL trong header Ethernet.
    - *Giải thích:* Đáp án đúng: Đúng: Cặp `(IP nguồn, Ephemeral Port)` riêng biệt giúp phân kênh chính xác về từng tab/socket.

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t06__t4` (1 đại diện + 1 mở rộng)

Cho rằng router phải gỡ tới tầng Giao vận hoặc Ứng dụng để định tuyến; router IP thông thường chỉ cần xử lý khung tầng Liên kết và tiêu đề IP ở tầng Mạng.

- `[ĐẠI DIỆN]` (id:`f2095885` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Tại một router IP thông thường (không làm firewall ứng dụng), gói tin đi qua chỉ được xử lý tới tầng nào trước khi đóng khung gửi ra cổng kế tiếp?
  - A. Tầng Mạng (Tầng 3). ✅
  - B. Tầng Vật lý (Tầng 1).
  - C. Tầng Giao vận (Tầng 4).
  - D. Tầng Ứng dụng (Tầng 7).
  - *Giải thích:* Đáp án đúng: Đúng. Router gỡ khung đến, đọc địa chỉ IP đích ở tầng Mạng để tra bảng định tuyến, rồi đóng gói tin vào khung mới cho chặng tiếp theo.
  - `[MỞ RỘNG của f2095885]` (id:`8df5d0a2` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Trong mô hình 5 tầng TCP/IP, một **Switch tầng 2 thông thường** xử lý gói tin đi qua chỉ dừng lại ở tối đa tầng nào?
    - A. Tầng Liên kết dữ liệu (Tầng 2). ✅
    - B. Tầng Mạng (Tầng 3).
    - C. Tầng Giao vận (Tầng 4).
    - D. Tầng Ứng dụng (Tầng 5/7).
    - *Giải thích:* Đáp án đúng: Đúng: Switch tầng 2 chỉ đọc địa chỉ MAC ở tầng Liên kết dữ liệu để chuyển khung.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t06__p5` (2 đại diện + 3 mở rộng)

**PDU, SDU và PCI:** Tại tầng $N$, **SDU** (Service Data Unit) là dữ liệu nhận từ tầng trên để tầng $N$ chuyển đi, thường chính là PDU của tầng $N+1$; **PCI** (Protocol Control Information) là thông tin điều khiển của giao thức tầng $N$, chủ yếu nằm trong header và trailer nếu có. **PDU** (Protocol Data Unit) là đơn vị dữ liệu hoàn chỉnh của tầng $N$ sau khi đóng gói: $PDU_N = PCI_N + SDU_N$. Vì vậy, SDU là phần dữ liệu được mang, PCI là phần điều khiển do tầng hiện tại thêm vào, còn PDU là toàn bộ đơn vị được trao cho tầng dưới.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:22da52db` — PDU (Protocol Data Unit) trong kiến trúc phân tầng là gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 22da52db]` `id:ad1f276e` — Mối quan hệ chính xác giữa **SDU (Service Data Unit)** và **PDU (Protocol Data Unit)** tại một tầng giao thức bất kỳ là…
- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:c7c49909` — Một bản tin ứng dụng được đưa từ tầng ứng dụng xuống tầng giao vận. Đối với tầng giao vận, bản tin nhận từ tầng trên đư…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của c7c49909]` `id:abacd717` — Khi tầng mạng chuyển một datagram IP xuống tầng liên kết dữ liệu để gửi qua một liên kết Ethernet, tầng liên kết xem to…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của c7c49909]` `id:d5827d9e` — Một router nhận khung từ giao diện vào rồi bóc bỏ header và trailer của tầng liên kết. Phần còn lại được chuyển lên tần…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t06__p6` (1 đại diện + 1 mở rộng)

**Phạm vi xử lý tại router IP:** Router IP thông thường chỉ xử lý tới **tầng Mạng**: nó gỡ bỏ khung tầng Liên kết dữ liệu ở cổng vào, đọc địa chỉ IP đích trong tiêu đề IP để tra bảng định tuyến và chọn cổng ra, sau đó đóng gói gói tin vào một khung tầng Liên kết mới. Router không giải đóng gói tới tầng Giao vận hay Ứng dụng để đọc số cổng, segment/datagram hay message, trừ khi có chức năng đặc biệt như NAT, tường lửa hoặc kiểm tra gói sâu.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:f2095885` — Tại một router IP thông thường (không làm firewall ứng dụng), gói tin đi qua chỉ được xử lý tới tầng nào trước khi đóng…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của f2095885]` `id:8df5d0a2` — Trong mô hình 5 tầng TCP/IP, một **Switch tầng 2 thông thường** xử lý gói tin đi qua chỉ dừng lại ở tối đa tầng nào?

---

## 1.7. Hiệu năng, độ trễ và thông lượng

- **`topic_id`:** `mmt_ch1_t07` · **`topic` (tên chuẩn DB):** `Hiệu năng, độ trễ và thông lượng` · **Blocks:** 17

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t07__f1` (10 đại diện + 10 mở rộng)

| Bài toán | Công thức giải nhanh |
| --- | --- |
| Đổi đơn vị chuẩn mạng | $1\text{ Byte} = 8\text{ bit}$; $1\text{ Mbps} = 10^6\text{ bps}$; $1\text{ ms} = 10^{-3}\text{ s}$ |
| Tỉ số trễ | $d_{trans} = L/R$, $d_{prop} = d/s$, tỉ số $d_{prop}/d_{trans}$ |
| Truyền 1 tệp qua nút cổ chai (pipeline lý tưởng) | $T \approx \frac{\text{Kích thước tệp (bit)}}{\min(R_1, R_2, \dots)}$ |
| 1 gói qua $M$ chặng đồng nhất | $T_1 = M(d_{trans} + d_{prop})$ |
| $N$ gói pipeline qua $M$ chặng đồng nhất | $T_N = M(d_{trans} + d_{prop}) + (N - 1)d_{trans}$ |
| Hiệu suất truyền (gửi–chờ) | $\eta = \frac{d_{trans}}{d_{trans}+2d_{prop}} = \frac{1}{1+2a}$ với $a = d_{prop}/d_{trans}$ |
| Hiệu suất khung/gói | $\eta_{frame} = \frac{L_{payload}}{L_{total}}$ |
| Thông lượng khi dùng chung | $R_{eff}\approx\min_i R_{i,\text{khả dụng}}$; chia đều $N$ luồng trên cổ chai: $R_{eff}\approx R_c/N$ |
| BDP một chiều | $\text{BDP}=R\,d_{prop}$ (bit) |
| Cường độ lưu lượng | $\rho=\dfrac{La}{R}$; $\rho\to1^{-}$ thì $d_{queue}$ trung bình tăng phi tuyến |

- `[ĐẠI DIỆN]` (id:`00b78615` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một gói tin dài 10.000 bit đi từ máy A qua 1 router R tới máy B theo cơ chế lưu-và-chuyển (store-and-forward). Cả hai liên kết A–R và R–B đều có tốc độ 10 Mb/s, chiều dài 1.000 km và tốc độ lan truyền tín hiệu 2 × 10^8 m/s. Bỏ qua trễ xử lý và xếp hàng, tổng độ trễ đầu-cuối (end-to-end) là bao nhiêu?
  - A. 12 ms. ✅
  - B. 7 ms.
  - C. 11 ms.
  - D. 6 ms.
  - *Giải thích:* Đáp án đúng: Đúng: mỗi chặng có $d_{trans}=10.000/10^7=1\text{ ms}$ và $d_{prop}=10^6/(2\times10^8)=5\text{ ms}$; qua 2 chặng, tổng là $2\times(1+5)=12\text{ ms}$.
  - `[MỞ RỘNG của 00b78615]` (id:`1a9ab315` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một gói tin dài $20\,000\text{ bit}$ truyền từ A qua 1 router R tới B (store-and-forward). Cả hai liên kết A–R và R–B đều có tốc độ $20\text{ Mb/s}$, dài $600\text{ km}$ và vận tốc lan truyền $2 \times 10^8\text{ m/s}$. Bỏ qua xử lý và xếp hàng, tổng độ trễ đầu-cuối là bao nhiêu?
    - A. $8\text{ ms}$. ✅
    - B. $4\text{ ms}$.
    - C. $7\text{ ms}$.
    - D. $5\text{ ms}$.
    - *Giải thích:* Đáp án đúng: Đúng: $2 \times (1\text{ ms} + 3\text{ ms}) = 8\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`11c2c8e8` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
  **Câu hỏi:** Ba liên kết nối tiếp, mỗi liên kết có $d_{trans}=2\text{ ms}$ và $d_{prop}=3\text{ ms}$. Ba gói cùng kích thước được gửi pipeline liên tục; từ lúc bắt đầu gửi gói 1 tới khi nhận trọn gói 3 mất bao lâu?
  - A. $15\text{ ms}$
  - B. $19\text{ ms}$ ✅
  - C. $25\text{ ms}$
  - D. $45\text{ ms}$
  - *Giải thích:* Đáp án đúng: Đúng: theo công thức pipeline, $T=3\times(2+3)+(3-1)\times2=15+4=19\text{ ms}$, vì các gói sau hoàn thành cách nhau theo nhịp $d_{trans}$.
  - `[MỞ RỘNG của 11c2c8e8]` (id:`0cc527b7` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Dữ liệu được truyền qua 2 router trung gian (tạo thành 3 chặng liên kết đồng nhất). Thời gian đẩy mỗi gói lên đường dây là $3\text{ ms}$ và thời gian tín hiệu lan truyền hết một chặng là $2\text{ ms}$. Nếu máy nguồn phát liên tiếp $4$ gói cùng kích thước theo cơ chế ống dẫn (pipelining), khoảng thời gian từ lúc bit đầu tiên của gói 1 rời nguồn tới khi bit cuối cùng của gói 4 tới đích là bao nhiêu?
    - A. $24\text{ ms}$ ✅
    - B. $15\text{ ms}$
    - C. $20\text{ ms}$
    - D. $60\text{ ms}$
    - *Giải thích:* Đáp án đúng: Đúng: Thời gian pipeline $= H(d_{trans}+d_{prop}) + (K-1)d_{trans} = 3(5) + 3(3) = 24\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`30d8a4bd` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Hai nút cách nhau 400 km nối bằng cáp quang có tốc độ lan truyền tín hiệu 2 × 10^8 m/s. Độ trễ lan truyền (propagation delay) một chiều trên liên kết này bằng bao nhiêu?
  - A. 2 ms. ✅
  - B. 0,5 ms.
  - C. 20 ms.
  - D. 4 ms.
  - *Giải thích:* Đáp án đúng: Đúng: $d_{prop}=d/s=(400\times10^3)/(2\times10^8)=2\times10^{-3}$ s $=2$ ms.
  - `[MỞ RỘNG của 30d8a4bd]` (id:`116c6df4` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Hai thiết bị cách nhau 600 km được nối bằng liên kết có tốc độ lan truyền tín hiệu $2,4 \times 10^8$ m/s. Độ trễ lan truyền (propagation delay) một chiều trên liên kết này bằng bao nhiêu?
    - A. 0,25 ms.
    - B. 5 ms.
    - C. 25 ms.
    - D. 2,5 ms. ✅
    - *Giải thích:* Đáp án đúng: Đúng: $600$ km $=6\times10^5$ m; chia cho $2,4\times10^8$ m/s được $2,5$ ms.
- `[ĐẠI DIỆN]` (id:`4178abf1` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Một tệp dung lượng 4 MB được truyền từ server tới client qua 3 liên kết nối tiếp có băng thông lần lượt là 20 Mb/s, 8 Mb/s và 40 Mb/s (không chia sẻ với luồng khác). Bỏ qua header và trễ lan truyền, thời gian truyền xong toàn bộ tệp xấp xỉ bao nhiêu giây (lấy 1 MB = 8 × 10^6 bit)?
  - A. 4 giây. ✅
  - B. 0,5 giây.
  - C. 1,6 giây.
  - D. 12 giây.
  - *Giải thích:* Đáp án đúng: Đúng: Nút cổ chai là $\min(20,8,40)=8\text{ Mb/s}$; tệp có $4\times8=32\text{ Mb}$, nên thời gian xấp xỉ $32/8=4$ giây.
  - `[MỞ RỘNG của 4178abf1]` (id:`b95be61b` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một tệp dung lượng $6\text{ MB}$ (lấy $1\text{ MB} = 8 \times 10^6\text{ bit}$) được truyền qua 3 liên kết nối tiếp có băng thông $24\text{ Mb/s}$, $12\text{ Mb/s}$ và $50\text{ Mb/s}$ (không chia sẻ luồng khác). Bỏ qua header và trễ lan truyền, thời gian truyền xấp xỉ là bao nhiêu?
    - A. $4\text{ giây}$. ✅
    - B. $2\text{ giây}$.
    - C. $0{,}5\text{ giây}$.
    - D. $6\text{ giây}$.
    - *Giải thích:* Đáp án đúng: Đúng: $48\text{ Mb} / 12\text{ Mb/s} = 4\text{ giây}$.
- `[ĐẠI DIỆN]` (id:`465375e8` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Liên kết dài $2400\text{ km}$, $R=10\text{ Mbps}$, tốc độ lan truyền $2\times10^8\text{ m/s}$, gói $1500$ byte. Tỉ số $d_{prop}/d_{trans}$ bằng bao nhiêu?
  - A. Gấp $10$ lần ($12\text{ ms}/1{,}2\text{ ms}$) ✅
  - B. Bằng $1$ ($12\text{ ms}/12\text{ ms}$)
  - C. Gấp $0{,}1$ lần ($1{,}2\text{ ms}/12\text{ ms}$)
  - D. Gấp $80$ lần ($96\text{ ms}/1{,}2\text{ ms}$)
  - *Giải thích:* Đáp án đúng: Đúng: $d_{prop}=2{,}4\times10^6/(2\times10^8)=12\text{ ms}$ và $d_{trans}=(1500\times8)/10^7=1{,}2\text{ ms}$, nên tỉ số bằng $12/1{,}2=10$.
  - `[MỞ RỘNG của 465375e8]` (id:`39e0763e` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Liên kết dài $600$ km, $R=20$ Mbps, tốc độ lan truyền $2\times10^8$ m/s, gói $2000$ byte. Tỉ số $d_{prop}/d_{trans}$ bằng bao nhiêu?
    - A. Gấp $0{,}267$ lần ($0{,}8$ ms/$3$ ms)
    - B. Gấp $30$ lần ($3$ ms/$0{,}1$ ms)
    - C. Gấp $3{,}75$ lần ($3$ ms/$0{,}8$ ms) ✅
    - D. Gấp $37{,}5$ lần ($30$ ms/$0{,}8$ ms)
    - *Giải thích:* Đáp án đúng: Đúng: $d_{prop}=3$ ms và $d_{trans}=0{,}8$ ms nên tỉ số bằng $3{,}75$.
- `[ĐẠI DIỆN]` (id:`4fca51bc` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một liên kết có tốc độ 1 Mb/s cần phát một gói dài 1000 bit. Bỏ qua thời gian lan truyền và mọi overhead. Thời gian phát hết các bit của gói lên liên kết là bao nhiêu?
  - A. 10 ms.
  - B. 1 ms. ✅
  - C. 1 s.
  - D. 100 ms.
  - *Giải thích:* Đáp án đúng: Đúng: đây là trễ truyền dẫn $d_{trans}=L/R=1000/10^6=0{,}001\text{ s}=1\text{ ms}$.
  - `[MỞ RỘNG của 4fca51bc]` (id:`d83289a4` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một liên kết có băng thông $5\text{ Mb/s}$ phát một khung dữ liệu dài $2\,500\text{ bit}$. Bỏ qua trễ lan truyền và overhead, thời gian phát hết khung đó là bao nhiêu?
    - A. $0{,}5\text{ ms}$. ✅
    - B. $2\text{ ms}$.
    - C. $5\text{ ms}$.
    - D. $0{,}05\text{ ms}$.
    - *Giải thích:* Đáp án đúng: Đúng: $2\,500 / 5\,000\,000\text{ s} = 0{,}5\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`517f0f95` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Gói $L=12\,000$ bit qua liên kết $R=10\text{ Mbps}$, dài $d=2\text{ km}$, tốc độ lan truyền $s=2\times10^8\text{ m/s}$. Bỏ qua xử lý và hàng đợi, tổng $d_{trans}+d_{prop}$ là bao nhiêu?
  - A. $0{,}13\text{ ms}$
  - B. $1{,}20\text{ ms}$
  - C. $1{,}21\text{ ms}$ ✅
  - D. $2{,}41\text{ ms}$
  - *Giải thích:* Đáp án đúng: Đúng: $d_{trans}=12\,000/10^7=1{,}20\text{ ms}$ và $d_{prop}=2000/(2\times10^8)=0{,}01\text{ ms}$, nên tổng là $1{,}21\text{ ms}$.
  - `[MỞ RỘNG của 517f0f95]` (id:`728d9825` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một gói tin kích thước $L = 16\,000\text{ bit}$ đi qua một liên kết có băng thông $R = 8\text{ Mbps}$, chiều dài $d = 4\text{ km}$, tốc độ lan truyền $s = 2 \times 10^8\text{ m/s}$. Bỏ qua xử lý và hàng đợi, tổng $d_{trans} + d_{prop}$ bằng bao nhiêu?
    - A. $2{,}02\text{ ms}$ ✅
    - B. $2{,}00\text{ ms}$
    - C. $2{,}20\text{ ms}$
    - D. $0{,}22\text{ ms}$
    - *Giải thích:* Đáp án đúng: Đúng: $d_{trans} = 2\text{ ms}$ và $d_{prop} = 0{,}02\text{ ms} \Rightarrow 2{,}02\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`acfa5057` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một liên kết tốc độ 100 Mb/s dài 2.000 km (tốc độ lan truyền 2 × 10^8 m/s). Kích thước gói tối thiểu L bằng bao nhiêu để độ trễ truyền (d_trans = L/R) bằng đúng độ trễ lan truyền (d_prop)?
  - A. 1.000.000 bit (1 Mb). ✅
  - B. 100.000 bit (100 kb).
  - C. 2.000.000 bit (2 Mb).
  - D. 500.000 bit (500 kb).
  - *Giải thích:* Đáp án đúng: Đúng vì $d_{prop}=(2\times10^6)/(2\times10^8)=0{,}01$ giây, nên $L=R\,d_{prop}=100\times10^6\times0{,}01=1.000.000$ bit.
  - `[MỞ RỘNG của acfa5057]` (id:`bfefeb90` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một liên kết tốc độ 1 Gb/s dài 800 km (tốc độ lan truyền 2 × 10^8 m/s). Kích thước gói L bằng bao nhiêu để độ trễ truyền (d_trans = L/R) bằng đúng độ trễ lan truyền (d_prop)?
    - A. 2.000.000 bit (2 Mb).
    - B. 8.000.000 bit (8 Mb).
    - C. 4.000.000 bit (4 Mb). ✅
    - D. 1.000.000 bit (1 Mb).
    - *Giải thích:* Đáp án đúng: Đúng: L = 1 × 10^9 × 0,004 = 4.000.000 bit.
- `[ĐẠI DIỆN]` (id:`cb1fdb5d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Ba liên kết nối tiếp, mỗi liên kết có $d_{trans}=2\text{ ms}$ và $d_{prop}=3\text{ ms}$. Bỏ qua xử lý/hàng đợi, một gói truyền lưu–chuyển tiếp mất bao lâu từ bit đầu tiên rời nguồn tới bit cuối cùng tới đích?
  - A. $5\text{ ms}$
  - B. $9\text{ ms}$
  - C. $11\text{ ms}$
  - D. $15\text{ ms}$ ✅
  - *Giải thích:* Đáp án đúng: Đúng: mỗi chặng tốn $d_{trans}+d_{prop}=5\text{ ms}$, ba chặng nối tiếp tốn $3\times5=15\text{ ms}$.
  - `[MỞ RỘNG của cb1fdb5d]` (id:`90c6a627` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một gói đi qua bốn liên kết nối tiếp giống nhau theo cơ chế lưu–chuyển tiếp, mỗi liên kết có $d_{trans}=3\text{ ms}$ và $d_{prop}=4\text{ ms}$. Bỏ qua độ trễ xử lý và hàng đợi, thời gian từ lúc bit đầu tiên rời nguồn đến lúc bit cuối cùng tới đích là bao nhiêu?
    - A. $16\text{ ms}$
    - B. $21\text{ ms}$
    - C. $28\text{ ms}$ ✅
    - D. $12\text{ ms}$
    - *Giải thích:* Đáp án đúng: Đúng vì mỗi chặng tốn $3+4=7\text{ ms}$ và có bốn chặng, nên tổng là $28\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`cb6bb6d7` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Một tệp $10\text{ MB}$ ($1\text{ MB}=8\text{ Mb}$) được chia thành rất nhiều gói nhỏ và truyền pipeline lý tưởng qua ba liên kết nối tiếp $4$, $1$ và $2\text{ Mbps}$. Bỏ qua tiêu đề, trễ lan truyền/xử lý và thời gian lấp ống, thời gian truyền xấp xỉ là bao nhiêu?
  - A. $20\text{ s}$
  - B. $40\text{ s}$
  - C. $80\text{ s}$ ✅
  - D. $140\text{ s}$
  - *Giải thích:* Đáp án đúng: Đúng: tệp có $10\times8=80\text{ Mb}$ và nút cổ chai là $\min(4,1,2)=1\text{ Mbps}$, nên $T\approx80/1=80\text{ s}$.
  - `[MỞ RỘNG của cb6bb6d7]` (id:`c7c117bb` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một tệp dung lượng $15\text{ MB}$ ($1\text{ MB}=8\text{ Mb}$) được chia thành nhiều gói nhỏ và truyền pipeline lý tưởng qua ba liên kết nối tiếp có tốc độ lần lượt là $6$, $3$ và $10\text{ Mbps}$. Bỏ qua header và trễ lan truyền, thời gian truyền xấp xỉ là bao nhiêu?
    - A. $40\text{ s}$ ✅
    - B. $20\text{ s}$
    - C. $12\text{ s}$
    - D. $60\text{ s}$
    - *Giải thích:* Đáp án đúng: Đúng: $120\text{ Mb} / 3\text{ Mbps} = 40\text{ s}$ theo nút cổ chai $3\text{ Mbps}$.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t07__p1` (3 đại diện + 4 mở rộng)

Tổng độ trễ tại một nút mạng (Nodal Delay) gồm 4 thành phần: $d_{nodal} = d_{proc} + d_{queue} + d_{trans} + d_{prop}$. Khi lưu lượng đến vượt dung lượng liên kết ra, độ trễ hàng đợi ($d_{queue}$) tăng vọt và tràn bộ đệm gây mất gói (packet loss).

- `[ĐẠI DIỆN]` (id:`09f1af9e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Khi lưu lượng đến vượt dung lượng liên kết ra của router, thành phần độ trễ nào tăng mạnh và có thể gây mất gói?
  - A. Độ trễ xử lý tiêu đề (Processing Delay)
  - B. Độ trễ truyền dẫn một gói (Transmission Delay)
  - C. Độ trễ hàng đợi (Queuing Delay) ✅
  - D. Độ trễ lan truyền (Propagation Delay)
  - *Giải thích:* Đáp án đúng: Đúng: gói đến nhanh hơn tốc độ liên kết ra phải chờ trong bộ đệm nên $d_{queue}$ tăng mạnh; khi bộ đệm đầy, gói đến sau sẽ bị loại bỏ.
  - `[MỞ RỘNG của 09f1af9e]` (id:`f22bca92` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Khi cường độ lưu lượng $La/R$ tiến sát hoặc vượt quá $1$ tại bộ đệm đầu ra của một router, điều gì xảy ra với độ trễ hàng đợi trung bình?
    - A. Tăng rất nhanh theo hàm phi tuyến và dẫn tới tràn bộ đệm gây mất gói (packet loss). ✅
    - B. Giảm về $0$ vì router tự động tăng băng thông vật lý của cổng ra.
    - C. Luôn giữ nguyên ở mức hằng số bằng đúng độ trễ lan truyền $d/s$.
    - D. Biến đổi thành trễ xử lý tiêu đề nhưng không bao giờ làm rớt gói tin.
    - *Giải thích:* Đáp án đúng: Đúng: Khi tốc độ đến tiệm cận hoặc vượt tốc độ phục vụ ($La/R \ge 1$), trễ hàng đợi bùng nổ và rớt gói.
- `[ĐẠI DIỆN]` (id:`2eeab676` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Tổng độ trễ tại một nút (nodal delay) gồm những thành phần nào?
  - A. Hàng đợi, định tuyến, phân mảnh và lắp ráp lại
  - B. Truyền dẫn, lan truyền, báo nhận và truyền lại
  - C. Xử lý, hàng đợi, truyền dẫn và lan truyền ✅
  - D. Mã hóa, cấp phát địa chỉ, bắt tay và giải mã
  - *Giải thích:* Đáp án đúng: Đúng: $d_{nodal}=d_{proc}+d_{queue}+d_{trans}+d_{prop}$, tương ứng với xử lý, hàng đợi, truyền dẫn và lan truyền.
  - `[MỞ RỘNG của 2eeab676]` (id:`916d7128` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một gói tin đến bộ định tuyến khi cổng ra đang bận phục vụ nhiều gói khác, nên phải chờ trong bộ đệm trước khi được đẩy lên đường truyền. Thời gian chờ này thuộc thành phần độ trễ nào?
    - A. Độ trễ xử lý tại nút mạng
    - B. Độ trễ hàng đợi tại nút mạng ✅
    - C. Độ trễ truyền dẫn trên liên kết
    - D. Độ trễ lan truyền trên liên kết
    - *Giải thích:* Đáp án đúng: Đúng: thời gian gói tin chờ trong bộ đệm trước khi được truyền đi.
  - `[MỞ RỘNG của 2eeab676]` (id:`d7b7b5ec` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi giữ nguyên kích thước gói tin và chiều dài liên kết, việc tăng băng thông của liên kết sẽ làm giảm trực tiếp thành phần độ trễ nào?
    - A. Độ trễ xử lý tại nút trung gian
    - B. Độ trễ lan truyền của tín hiệu
    - C. Độ trễ hàng đợi tại bộ đệm ra
    - D. Độ trễ truyền dẫn của gói tin ✅
    - *Giải thích:* Đáp án đúng: Đúng: tăng băng thông giúp đẩy các bit của gói tin lên liên kết nhanh hơn.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cb1fdb5d` — Ba liên kết nối tiếp, mỗi liên kết có $d_{trans}=2\text{ ms}$ và $d_{prop}=3\text{ ms}$. Bỏ qua xử lý/hàng đợi, một gói…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cb1fdb5d]` `id:90c6a627` — Một gói đi qua bốn liên kết nối tiếp giống nhau theo cơ chế lưu–chuyển tiếp, mỗi liên kết có $d_{trans}=3\text{ ms}$ và…

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t07__t1` (1 đại diện + 1 mở rộng)

Quên nhân 8 khi đề cho kích thước gói/tệp bằng Byte hoặc MB trong khi băng thông cho bằng bps/Mbps.

- `[ĐẠI DIỆN]` (id:`74ee2f1d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
  **Câu hỏi:** Liên kết $R=100\text{ Mbps}$ truyền thông điệp $50\text{ MB}$ với quy ước $1\text{ MB}=8\text{ Mb}$. Độ trễ truyền dẫn để đẩy hết thông điệp lên liên kết là bao nhiêu?
  - A. $0{,}5\text{ giây}$
  - B. $2\text{ giây}$
  - C. $4\text{ giây}$ ✅
  - D. $8\text{ giây}$
  - *Giải thích:* Đáp án đúng: Đúng vì thông điệp dài $50\times 8=400\text{ Mb}$, nên $d_{trans}=L/R=400/100=4$ giây.
  - `[MỞ RỘNG của 74ee2f1d]` (id:`b7b4fdcf` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một liên kết có tốc độ $R = 200\text{ Mbps}$ cần truyền một tệp dung lượng $25\text{ MB}$ (quy ước $1\text{ MB} = 8\text{ Mb}$). Độ trễ truyền dẫn để đẩy toàn bộ tệp lên đường truyền là bao nhiêu?
    - A. $1\text{ giây}$ ✅
    - B. $0{,}125\text{ giây}$
    - C. $8\text{ giây}$
    - D. $4\text{ giây}$
    - *Giải thích:* Đáp án đúng: Đúng: $L = 200\text{ Mb}$, $R = 200\text{ Mbps} \Rightarrow d_{trans} = 1\text{ giây}$.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t07__p2` (8 đại diện + 8 mở rộng)

Phân biệt rạch ròi $d_{trans} = L/R$ (phụ thuộc kích thước gói $L$ và tốc độ liên kết $R$) với $d_{prop} = d/s$ (phụ thuộc khoảng cách vật lý $d$ và tốc độ lan truyền tín hiệu $s$, hoàn toàn không phụ thuộc kích thước gói!).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:00b78615` — Một gói tin dài 10.000 bit đi từ máy A qua 1 router R tới máy B theo cơ chế lưu-và-chuyển (store-and-forward). Cả hai l…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 00b78615]` `id:1a9ab315` — Một gói tin dài $20\,000\text{ bit}$ truyền từ A qua 1 router R tới B (store-and-forward). Cả hai liên kết A–R và R–B đ…
- `[ĐẠI DIỆN]` (id:`0e18ea34` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
  **Câu hỏi:** Độ trễ truyền dẫn $d_{trans}=L/R$ khác độ trễ lan truyền $d_{prop}=d/s$ ở điểm nào?
  - A. Truyền dẫn phụ thuộc chiều dài cáp; lan truyền phụ thuộc kích thước gói tin.
  - B. Truyền dẫn là đẩy toàn bộ bit lên liên kết; lan truyền là bit đi hết quãng đường. ✅
  - C. Truyền dẫn do hàng đợi tại router; lan truyền do tốc độ xử lý tiêu đề gói tin.
  - D. Truyền dẫn chỉ xảy ra ở máy gửi; lan truyền chỉ xảy ra tại máy nhận cuối cùng.
  - *Giải thích:* Đáp án đúng: Đúng: $d_{trans}=L/R$ là thời gian đẩy toàn bộ bit của gói lên liên kết, còn $d_{prop}=d/s$ là thời gian một bit di chuyển hết quãng đường.
  - `[MỞ RỘNG của 0e18ea34]` (id:`96be41d6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Nếu kỹ sư nâng **băng thông liên kết $R$** lên gấp đôi (giữ nguyên độ dài gói $L$, chiều dài cáp $d$ và vận tốc sóng $s$), thành phần độ trễ nào giảm đi một nửa và thành phần nào giữ nguyên?
    - A. Độ trễ truyền dẫn $d_{trans} = L/R$ giảm một nửa; độ trễ lan truyền $d_{prop} = d/s$ giữ nguyên. ✅
    - B. Độ trễ lan truyền $d_{prop} = d/s$ giảm một nửa; độ trễ truyền dẫn $d_{trans} = L/R$ giữ nguyên.
    - C. Cả $d_{trans}$ lẫn $d_{prop}$ đều giảm đi một nửa do tín hiệu chạy nhanh gấp đôi.
    - D. Cả $d_{trans}$ lẫn $d_{prop}$ đều không đổi vì chiều dài gói $L$ giữ nguyên.
    - *Giải thích:* Đáp án đúng: Đúng: Tăng gấp đôi $R$ làm thời gian đẩy bit $L/R$ giảm 2 lần, còn $d/s$ không phụ thuộc $R$.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:30d8a4bd` — Hai nút cách nhau 400 km nối bằng cáp quang có tốc độ lan truyền tín hiệu 2 × 10^8 m/s. Độ trễ lan truyền (propagation…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 30d8a4bd]` `id:116c6df4` — Hai thiết bị cách nhau 600 km được nối bằng liên kết có tốc độ lan truyền tín hiệu $2,4 \times 10^8$ m/s. Độ trễ lan tr…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:465375e8` — Liên kết dài $2400\text{ km}$, $R=10\text{ Mbps}$, tốc độ lan truyền $2\times10^8\text{ m/s}$, gói $1500$ byte. Tỉ số $…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 465375e8]` `id:39e0763e` — Liên kết dài $600$ km, $R=20$ Mbps, tốc độ lan truyền $2\times10^8$ m/s, gói $2000$ byte. Tỉ số $d_{prop}/d_{trans}$ bằ…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4fca51bc` — Một liên kết có tốc độ 1 Mb/s cần phát một gói dài 1000 bit. Bỏ qua thời gian lan truyền và mọi overhead. Thời gian phá…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4fca51bc]` `id:d83289a4` — Một liên kết có băng thông $5\text{ Mb/s}$ phát một khung dữ liệu dài $2\,500\text{ bit}$. Bỏ qua trễ lan truyền và ove…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:517f0f95` — Gói $L=12\,000$ bit qua liên kết $R=10\text{ Mbps}$, dài $d=2\text{ km}$, tốc độ lan truyền $s=2\times10^8\text{ m/s}$.…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 517f0f95]` `id:728d9825` — Một gói tin kích thước $L = 16\,000\text{ bit}$ đi qua một liên kết có băng thông $R = 8\text{ Mbps}$, chiều dài $d = 4…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:74ee2f1d` — Liên kết $R=100\text{ Mbps}$ truyền thông điệp $50\text{ MB}$ với quy ước $1\text{ MB}=8\text{ Mb}$. Độ trễ truyền dẫn…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 74ee2f1d]` `id:b7b4fdcf` — Một liên kết có tốc độ $R = 200\text{ Mbps}$ cần truyền một tệp dung lượng $25\text{ MB}$ (quy ước $1\text{ MB} = 8\tex…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:acfa5057` — Một liên kết tốc độ 100 Mb/s dài 2.000 km (tốc độ lan truyền 2 × 10^8 m/s). Kích thước gói tối thiểu L bằng bao nhiêu đ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của acfa5057]` `id:bfefeb90` — Một liên kết tốc độ 1 Gb/s dài 800 km (tốc độ lan truyền 2 × 10^8 m/s). Kích thước gói L bằng bao nhiêu để độ trễ truyề…

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t07__t2` (1 đại diện + 1 mở rộng)

Nhầm công thức Pipeline $N$ gói qua $M$ chặng thành $N \times M(d_{trans} + d_{prop})$ (đó là gửi tuần tự không pipeline, phải là $M(d_{trans}+d_{prop}) + (N-1)d_{trans}$).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:11c2c8e8` — Ba liên kết nối tiếp, mỗi liên kết có $d_{trans}=2\text{ ms}$ và $d_{prop}=3\text{ ms}$. Ba gói cùng kích thước được gử…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 11c2c8e8]` `id:0cc527b7` — Dữ liệu được truyền qua 2 router trung gian (tạo thành 3 chặng liên kết đồng nhất). Thời gian đẩy mỗi gói lên đường dây…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t07__p3` (2 đại diện + 2 mở rộng)

Thông lượng đầu–cuối (End-to-End Throughput) qua nhiều liên kết nối tiếp bị giới hạn bởi liên kết có tốc độ nhỏ nhất (nút cổ chai — Bottleneck Link): $R_{eff} = \min(R_1, R_2, \dots, R_M)$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4178abf1` — Một tệp dung lượng 4 MB được truyền từ server tới client qua 3 liên kết nối tiếp có băng thông lần lượt là 20 Mb/s, 8 M…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4178abf1]` `id:b95be61b` — Một tệp dung lượng $6\text{ MB}$ (lấy $1\text{ MB} = 8 \times 10^6\text{ bit}$) được truyền qua 3 liên kết nối tiếp có…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cb6bb6d7` — Một tệp $10\text{ MB}$ ($1\text{ MB}=8\text{ Mb}$) được chia thành rất nhiều gói nhỏ và truyền pipeline lý tưởng qua ba…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cb6bb6d7]` `id:c7c117bb` — Một tệp dung lượng $15\text{ MB}$ ($1\text{ MB}=8\text{ Mb}$) được chia thành nhiều gói nhỏ và truyền pipeline lý tưởng…

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t07__t3` (2 đại diện + 3 mở rộng)

Không lấy ngay $\min(R_i)$ làm thông lượng thực tế nếu đề cho lưu lượng nền hoặc nhiều luồng dùng chung liên kết cổ chai.

- `[ĐẠI DIỆN]` (id:`2b251683` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
  **Câu hỏi:** Thông lượng đầu–cuối qua nhiều liên kết nối tiếp bị giới hạn chủ yếu bởi yếu tố nào?
  - A. Tổng băng thông của các liên kết cộng lại trên toàn bộ tuyến đường truyền
  - B. Liên kết cổ chai chậm nhất và phần băng thông còn lại sau lưu lượng nền ✅
  - C. Kích thước cửa sổ ứng dụng hiển thị trên màn hình của máy người dùng
  - D. Băng thông liên kết đầu tiên, bất kể các liên kết phía sau chậm hơn bao nhiêu
  - *Giải thích:* Đáp án đúng: Đúng: thông lượng không thể vượt quá khả năng của liên kết cổ chai, và lưu lượng nền dùng chung còn làm giảm phần băng thông thực tế dành cho luồng dữ liệu này.
  - `[MỞ RỘNG của 2b251683]` (id:`ea8619b3` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một đường truyền từ máy chủ đến máy khách đi qua 2 liên kết $100\text{ Mbps}$ và ở giữa có 1 liên kết trục $50\text{ Mbps}$ đang chia sẻ công bằng cho $5$ luồng dữ liệu giống hệt nhau. Thông lượng xấp xỉ mỗi luồng đạt được là bao nhiêu?
    - A. $10\text{ Mbps}$. ✅
    - B. $50\text{ Mbps}$.
    - C. $100\text{ Mbps}$.
    - D. $250\text{ Mbps}$.
    - *Giải thích:* Đáp án đúng: Đúng: Nút cổ chai $50\text{ Mbps}$ chia cho 5 luồng đồng thời cho thông lượng $10\text{ Mbps}$/luồng.
- `[ĐẠI DIỆN]` (id:`4128a8be` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Một tuyến lõi có băng thông 100 Mb/s được chia sẻ đồng thời cho 10 cặp truyền tải giống nhau qua một liên kết truy cập tốc độ 15 Mb/s ở mỗi đầu. Thông lượng tối đa mỗi kết nối đạt được là bao nhiêu?
  - A. 10 Mb/s. ✅
  - B. 15 Mb/s.
  - C. 100 Mb/s.
  - D. 1,5 Mb/s.
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi kết nối được chia $100/10=10\text{ Mb/s}$ trên tuyến lõi, nhỏ hơn giới hạn truy cập $15\text{ Mb/s}$, nên thông lượng tối đa là $10\text{ Mb/s}$.
  - `[MỞ RỘNG của 4128a8be]` (id:`2d7b2f9b` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một liên kết lõi 240 Mb/s được 12 cặp máy chia sẻ đồng thời và công bằng, mỗi máy nối vào lõi qua liên kết truy cập 25 Mb/s. Thông lượng tối đa của mỗi kết nối là bao nhiêu?
    - A. 25 Mb/s.
    - B. 20 Mb/s. ✅
    - C. 12 Mb/s.
    - D. 40 Mb/s.
    - *Giải thích:* Đáp án đúng: Đúng: min(25, 240/12) = min(25, 20) = 20 Mb/s.
  - `[MỞ RỘNG của 4128a8be]` (id:`f48de3cb` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Có 8 cặp truyền tải giống nhau cùng dùng một tuyến lõi 160 Mb/s, trong khi liên kết truy cập ở mỗi đầu của từng cặp chỉ đạt 14 Mb/s. Thông lượng tối đa mỗi kết nối đạt được là bao nhiêu?
    - A. 20 Mb/s.
    - B. 8 Mb/s.
    - C. 14 Mb/s. ✅
    - D. 28 Mb/s.
    - *Giải thích:* Đáp án đúng: Đúng: nút cổ chai là liên kết truy cập 14 Mb/s.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t07__p4` (2 đại diện + 4 mở rộng)

MTU (Maximum Transmission Unit) giới hạn kích thước tối đa của khung/gói để tránh một gói quá lớn chiếm dụng đường truyền quá lâu, giảm thiệt hại khi phải truyền lại do lỗi bit (BER — Bit Error Rate đo tỉ lệ bit lỗi) và phù hợp bộ đệm nút mạng.

- `[ĐẠI DIỆN]` (id:`25c33fcc` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Vì sao liên kết mạng quy định MTU để giới hạn kích thước khung/gói?
  - A. Tăng tỉ lệ tiêu đề so với tải tin để router nhận diện gói dễ dàng hơn.
  - B. Giảm tốc độ xung nhịp của card mạng xuống mức phù hợp với cáp đồng.
  - C. Giảm chi phí khi khung lỗi phải truyền lại và hạn chế chiếm liên kết quá lâu. ✅
  - D. Loại bỏ nhu cầu định tuyến vì gói đều vừa trong một khung.
  - *Giải thích:* Đáp án đúng: Đúng: khung nhỏ hơn giúp giảm lượng dữ liệu phải truyền lại khi xảy ra lỗi và tránh để một gói chiếm liên kết quá lâu, gây chờ đợi cho các gói khác.
  - `[MỞ RỘNG của 25c33fcc]` (id:`e198eeab` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Khi xét một khung dữ liệu Ethernet chuẩn, giới hạn MTU mặc định cho phần tải tầng mạng (payload IP) là bao nhiêu byte?
    - A. $1500\text{ byte}$. ✅
    - B. $576\text{ byte}$.
    - C. $64\text{ byte}$.
    - D. $65535\text{ byte}$.
    - *Giải thích:* Đáp án đúng: Đúng: $1500\text{ byte}$ là MTU chuẩn của Ethernet cho phần tải tin IP.
  - `[MỞ RỘNG của 25c33fcc]` (id:`e32ca46f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Nếu một liên kết cho phép khung dữ liệu dài tới hàng trăm MB không giới hạn MTU, rủi ro lớn nhất đối với các máy trạm khác dùng chung liên kết và khi gặp nhiễu là gì?
    - A. Một khung lỗi gây truyền lại rất tốn băng thông và một trạm có thể độc chiếm kênh truyền quá lâu. ✅
    - B. Các bộ định tuyến sẽ không còn đọc được địa chỉ IPv4 32-bit trong gói tin.
    - C. Hiệu suất phần header so với tải tin sẽ tụt xuống bằng 0% ngay lập tức.
    - D. Các khung tin sẽ bị đổi sang dạng tín hiệu tương tự không thể khôi phục.
    - *Giải thích:* Đáp án đúng: Đúng: Khung quá lớn làm chi phí phát lại cao khi lỗi và gây nghẽn chờ cho gói tin nhỏ khác.
- `[ĐẠI DIỆN]` (id:`ba1a3b1f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Chỉ số BER (Bit Error Rate) đánh giá trực tiếp đặc trưng nào của đường truyền?
  - A. Kích thước khung tối đa mà liên kết chấp nhận
  - B. Tốc độ truyền danh định tối đa của liên kết
  - C. Thời gian khứ hồi trung bình giữa hai đầu cuối
  - D. Mức độ tin cậy qua tỉ lệ bit bị lỗi khi truyền ✅
  - *Giải thích:* Đáp án đúng: Đúng: BER là tỉ lệ giữa số bit bị lỗi và tổng số bit đã truyền, nên càng thấp đường truyền càng tin cậy.
  - `[MỞ RỘNG của ba1a3b1f]` (id:`237ebffb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Hai liên kết có cùng băng thông và độ trễ truyền lan, nhưng liên kết X có BER = 10^-9 còn liên kết Y có BER = 10^-5. Nhận xét nào đúng khi truyền dữ liệu yêu cầu độ chính xác cao?
    - A. Liên kết Y đáng tin cậy hơn vì BER lớn cho thấy ít bit bị lỗi hơn khi truyền qua đường truyền
    - B. Liên kết X đáng tin cậy hơn vì BER nhỏ cho thấy tỉ lệ bit bị lỗi thấp hơn khi truyền dữ liệu ✅
    - C. Hai liên kết đáng tin cậy như nhau vì BER không liên quan đến lỗi bit mà chỉ liên quan đến độ trễ
    - D. Liên kết Y có thông lượng hiệu dụng cao hơn vì BER lớn giúp giảm số lần phải truyền lại dữ liệu
    - *Giải thích:* Đáp án đúng: Đúng vì BER = 10^-9 nhỏ hơn 10^-5 nên tỉ lệ bit lỗi thấp hơn.
  - `[MỞ RỘNG của ba1a3b1f]` (id:`ec5db83f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một đường truyền giữ nguyên băng thông và khoảng cách, nhưng nhiễu tăng làm BER tăng mạnh. Hệ quả nào có khả năng xảy ra nhất đối với ứng dụng truyền tệp tin cậy?
    - A. Độ trễ truyền lan tăng tỉ lệ thuận với BER vì tín hiệu phải đi xa hơn trên đường truyền vật lý
    - B. Băng thông danh định tăng lên để bù lại số bit bị lỗi do nhiễu gây ra trên đường truyền hiện tại
    - C. Nhiều khung bị hỏng và phải truyền lại hơn, khiến thông lượng hiệu dụng giảm dù băng thông không đổi ✅
    - D. Kích thước khung tối đa tự động tăng lên để chứa thêm các bit bị lỗi trong mỗi lần truyền dữ liệu
    - *Giải thích:* Đáp án đúng: Đúng vì lỗi tăng dẫn đến truyền lại nhiều hơn và thông lượng hiệu dụng giảm.

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t07__t4` (1 đại diện + 1 mở rộng)

Phân biệt BDP một chiều $R d_{prop}$ với lượng dữ liệu theo RTT $R\times RTT$; hai giá trị có thể chênh khoảng hai lần khi RTT xấp xỉ $2d_{prop}$.

- `[ĐẠI DIỆN]` (id:`685f5d7f` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p7`, `t4`])
  **Câu hỏi:** Một đường truyền vệ tinh có băng thông 10 Mb/s và độ trễ lan truyền một chiều là 250 ms. Tích băng thông – độ trễ (Bandwidth-Delay Product) của liên kết một chiều này bằng bao nhiêu bit?
  - A. 2.500.000 bit. ✅
  - B. 250.000 bit.
  - C. 5.000.000 bit.
  - D. 25.000.000 bit.
  - *Giải thích:* Đáp án đúng: Đúng: $\text{BDP}=R\times d_{prop}=(10\times10^6)\times0{,}25=2\,500\,000$ bit đang có thể nằm trên đường truyền cùng lúc.
  - `[MỞ RỘNG của 685f5d7f]` (id:`90e5ad43` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p7`, `t4`])
    **Câu hỏi:** Một đường truyền vô tuyến đường dài có băng thông 12 Mb/s và độ trễ lan truyền một chiều là 300 ms. Tích băng thông – độ trễ (Bandwidth-Delay Product) của liên kết một chiều này bằng bao nhiêu bit?
    - A. 450.000 bit.
    - B. 1.800.000 bit.
    - C. 7.200.000 bit.
    - D. 3.600.000 bit. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì $12\times10^6 \times 0{,}300 = 3.600.000$ bit.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t07__p5` (2 đại diện + 3 mở rộng)

**Thông lượng khả dụng** không chỉ bằng $\min(R_1,R_2,\dots,R_M)$ khi các liên kết phải dùng chung với lưu lượng nền: luồng xét chỉ nhận phần dung lượng còn lại hoặc phần chia sẻ trên liên kết cổ chai, nên $R_{eff}\approx\min_i R_{i,\text{khả dụng}}\le \min_i R_i$. Ví dụ $N$ luồng chia đều một liên kết cổ chai $R_c$ thì mỗi luồng đạt xấp xỉ $R_c/N$.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:2b251683` — Thông lượng đầu–cuối qua nhiều liên kết nối tiếp bị giới hạn chủ yếu bởi yếu tố nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 2b251683]` `id:ea8619b3` — Một đường truyền từ máy chủ đến máy khách đi qua 2 liên kết $100\text{ Mbps}$ và ở giữa có 1 liên kết trục $50\text{ Mb…
- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4128a8be` — Một tuyến lõi có băng thông 100 Mb/s được chia sẻ đồng thời cho 10 cặp truyền tải giống nhau qua một liên kết truy cập…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4128a8be]` `id:2d7b2f9b` — Một liên kết lõi 240 Mb/s được 12 cặp máy chia sẻ đồng thời và công bằng, mỗi máy nối vào lõi qua liên kết truy cập 25…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4128a8be]` `id:f48de3cb` — Có 8 cặp truyền tải giống nhau cùng dùng một tuyến lõi 160 Mb/s, trong khi liên kết truy cập ở mỗi đầu của từng cặp chỉ…

### `[t5]` Bẫy thi thường gặp — `mmt_ch1_t07__t5` (1 đại diện + 2 mở rộng)

Trong $La/R$, $a$ phải là số gói đến mỗi giây và $L$ phải đổi sang bit; $La/R$ gần 1 không có nghĩa độ trễ hàng đợi chỉ tăng tuyến tính.

- `[ĐẠI DIỆN]` (id:`a7a6e341` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
  **Câu hỏi:** Tại một liên kết ra của router có tốc độ R và kích thước gói trung bình L, các gói đến theo quy luật ngẫu nhiên với tốc độ trung bình a (gói/giây). Điều gì xảy ra với độ trễ xếp hàng trung bình khi cường độ lưu lượng La/R tiến dần tới 1?
  - A. Độ trễ xếp hàng tiến tới vô cực (hàng đợi tràn và mất gói). ✅
  - B. Độ trễ xếp hàng giảm về 0 vì liên kết được tận dụng 100%.
  - C. Độ trễ xếp hàng giữ nguyên bằng đúng L/R.
  - D. Độ trễ xếp hàng tăng tuyến tính tỉ lệ thuận với 1/R.
  - *Giải thích:* Đáp án đúng: Đúng vì khi $La/R\to 1$, tốc độ đến trung bình gần bằng khả năng phục vụ nhưng các đợt gói đến ngẫu nhiên tạo hàng đợi tích lũy ngày càng lớn, khiến độ trễ xếp hàng tăng vọt và bộ đệm hữu hạn bị tràn.
  - `[MỞ RỘNG của a7a6e341]` (id:`2a47e2c5` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
    **Câu hỏi:** Một cổng ra của switch có hệ số sử dụng liên kết tăng từ 0,80 lên 0,98 do các gói đến theo từng đợt ngẫu nhiên, trong khi tốc độ liên kết không đổi. Nhận xét nào đúng về độ trễ xếp hàng trung bình?
    - A. Độ trễ xếp hàng trung bình giảm dần vì liên kết được khai thác gần như liên tục.
    - B. Độ trễ xếp hàng trung bình tăng rất mạnh và phi tuyến khi hệ số sử dụng gần 1. ✅
    - C. Độ trễ xếp hàng trung bình tăng đúng tỉ lệ thuận với mức tăng của lưu lượng đến.
    - D. Độ trễ xếp hàng trung bình không đổi vì tốc độ truyền của liên kết vẫn giữ nguyên.
    - *Giải thích:* Đáp án đúng: Đúng: gần mức bão hòa, một đợt gói đến dễ tạo tồn đọng kéo dài trong hàng đợi.
  - `[MỞ RỘNG của a7a6e341]` (id:`645d4eae` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
    **Câu hỏi:** Một router có bộ đệm hữu hạn và trong thời gian dài tốc độ bit đến trung bình lớn hơn tốc độ liên kết ra, tức La/R > 1. Điều gì sẽ xảy ra tại hàng đợi của liên kết ra này?
    - A. Hàng đợi tự ổn định ở mức thấp vì router tăng tốc độ xử lý theo lưu lượng đến.
    - B. Độ trễ xếp hàng giảm về 0 vì mọi gói đều được truyền ngay khi vừa tới router.
    - C. Thông lượng đầu ra tăng vượt tốc độ liên kết để giải phóng toàn bộ hàng đợi tồn đọng.
    - D. Hàng đợi liên tục đầy lên, độ trễ tăng lớn và các gói đến sau bị loại bỏ khi hết đệm. ✅
    - *Giải thích:* Đáp án đúng: Đúng: tồn đọng tăng liên tục, đệm hữu hạn đầy lên và gây mất gói.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t07__p6` (1 đại diện + 2 mở rộng)

**RTT (Round-Trip Time)** là thời gian từ khi nguồn gửi dữ liệu đến khi nhận được phản hồi tương ứng quay về nguồn; RTT gồm độ trễ truyền, lan truyền, xử lý và xếp hàng trên cả chiều đi lẫn chiều về, nên chỉ xấp xỉ $2d_{prop}$ khi các thành phần còn lại không đáng kể.

- `[ĐẠI DIỆN]` (id:`64be8e6b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** RTT (Round-Trip Time) là đại lượng nào?
  - A. Thời gian từ lúc gửi dữ liệu tới khi nhận phản hồi tương ứng quay về nguồn. ✅
  - B. Thời gian router tính lại bảng định tuyến sau khi topology mạng kết nối thay đổi.
  - C. Số bit tối đa có thể đẩy lên liên kết trong một giây ở điều kiện lý tưởng.
  - D. Kích thước tối đa của cửa sổ nhận mà bên nhận thông báo cho bên gửi.
  - *Giải thích:* Đáp án đúng: Đúng: RTT đo trọn thời gian đi của dữ liệu và quay về của phản hồi tương ứng, gồm cả truyền dẫn, lan truyền, xử lý và xếp hàng trên hai chiều.
  - `[MỞ RỘNG của 64be8e6b]` (id:`80caaa2b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Hai liên kết cùng có băng thông 1 Gbps, nhưng liên kết vệ tinh có RTT 600 ms còn liên kết cáp quang có RTT 20 ms. Với ứng dụng gửi yêu cầu rồi chờ phản hồi mới gửi tiếp, nhận định nào đúng?
    - A. Liên kết vệ tinh phản hồi chậm hơn dù băng thông danh định của hai liên kết bằng nhau. ✅
    - B. Liên kết vệ tinh phản hồi nhanh hơn vì tín hiệu đi qua vệ tinh có tốc độ lan truyền cao.
    - C. Hai liên kết phản hồi nhanh như nhau vì băng thông bằng nhau quyết định toàn bộ độ trễ.
    - D. Liên kết cáp quang có băng thông thực tế thấp hơn vì RTT của nó nhỏ hơn liên kết vệ tinh.
    - *Giải thích:* Đáp án đúng: Đúng: RTT lớn khiến mỗi chu trình yêu cầu-phản hồi kéo dài hơn.
  - `[MỞ RỘNG của 64be8e6b]` (id:`fb0e80f9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Máy A gửi một yêu cầu tới máy B và nhận được phản hồi tương ứng. Nếu khoảng cách và tốc độ liên kết không đổi nhưng thời gian xử lý tại B tăng lên, RTT đo được sẽ thay đổi thế nào?
    - A. RTT tăng vì thời gian xử lý tại B là một phần của chu trình gửi và nhận phản hồi. ✅
    - B. RTT giảm vì B xử lý chậm hơn giúp giảm số gói tin đang chờ trên đường truyền.
    - C. RTT không đổi vì RTT chỉ phụ thuộc vào khoảng cách vật lý giữa hai máy A và B.
    - D. RTT không đổi vì RTT chỉ phụ thuộc vào băng thông tối đa của liên kết nối A và B.
    - *Giải thích:* Đáp án đúng: Đúng: thời gian xử lý tại đầu nhận làm chậm phản hồi quay về nguồn.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch1_t07__p7` (1 đại diện + 1 mở rộng)

**Tích băng thông–độ trễ một chiều** $\text{BDP}=R\times d_{prop}$ cho lượng bit tối đa đang lan truyền trên liên kết để lấp đầy đường truyền; nếu lượng dữ liệu đang bay nhỏ hơn BDP, liên kết chưa được khai thác hết dung lượng.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:685f5d7f` — Một đường truyền vệ tinh có băng thông 10 Mb/s và độ trễ lan truyền một chiều là 250 ms. Tích băng thông – độ trễ (Band…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 685f5d7f]` `id:90e5ad43` — Một đường truyền vô tuyến đường dài có băng thông 12 Mb/s và độ trễ lan truyền một chiều là 300 ms. Tích băng thông – đ…

### `[p8]` Nguyên lý cốt lõi — `mmt_ch1_t07__p8` (1 đại diện + 2 mở rộng)

**Cường độ lưu lượng** $La/R$, với $L$ là kích thước gói (bit), $a$ là tốc độ gói đến trung bình (gói/s) và $R$ là tốc độ liên kết (bps). Với gói đến ngẫu nhiên, khi $La/R\to1^{-}$, độ trễ xếp hàng trung bình tăng phi tuyến và tiến tới vô cực trong mô hình bộ đệm vô hạn; khi $La/R>1$, hàng đợi tăng không giới hạn và thực tế sẽ tràn, gây mất gói.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:a7a6e341` — Tại một liên kết ra của router có tốc độ R và kích thước gói trung bình L, các gói đến theo quy luật ngẫu nhiên với tốc…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của a7a6e341]` `id:2a47e2c5` — Một cổng ra của switch có hệ số sử dụng liên kết tăng từ 0,80 lên 0,98 do các gói đến theo từng đợt ngẫu nhiên, trong k…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của a7a6e341]` `id:645d4eae` — Một router có bộ đệm hữu hạn và trong thời gian dài tốc độ bit đến trung bình lớn hơn tốc độ liên kết ra, tức La/R > 1.…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch1_t07__p9` (1 đại diện + 1 mở rộng)

**3 tiêu chí đánh giá hệ thống mạng (MMT.pdf Ch.1):** **Hiệu năng (Performance)** (thời gian truyền, thời gian đáp ứng, thông lượng, độ trễ), **Độ tin cậy (Reliability)** (tần suất lỗi, thời gian phục hồi) và **Bảo mật (Security)**.

- `[ĐẠI DIỆN]` (id:`6d706c17` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p9`])
  **Câu hỏi:** Theo Chương 1 Giáo trình `MMT.pdf`, ba tiêu chí cơ bản nhất thường dùng để đánh giá hoạt động của một hệ thống mạng máy tính là gì?
  - A. Băng thông (Bandwidth), Độ dài cáp (Distance) và Số lượng cổng (Port).
  - B. Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Định thời (Timing).
  - C. Hiệu năng (Performance), Độ tin cậy (Reliability) và Bảo mật (Security). ✅
  - D. Phân tầng (Layering), Đóng gói (Encapsulation) và Định tuyến (Routing).
  - *Giải thích:* Đáp án đúng: Câu 1 phần ôn tập Chương 1 MMT.pdf (tr. 46) xác định 3 tiêu chí đánh giá mạng: Hiệu năng (thời gian truyền, đáp ứng, thông lượng, độ trễ), Độ tin cậy (tần suất lỗi, thời gian phục hồi) và Bảo mật. | Câu 1 phần ôn tập Chương 1 MMT.pdf (tr. 46) xác định 3 tiêu chí đánh giá mạng: Hiệu năng (thời gian truyền, đáp ứng, thông lượng, độ trễ), Độ tin cậy (tần suất lỗi, thời gian phục hồi) và Bảo mật.
  - `[MỞ RỘNG của 6d706c17]` (id:`b2caf5d2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p9`])
    **Câu hỏi:** Một mạng công ty tải file rất nhanh nhưng hay rớt kết nối và từng bị truy cập trái phép vào dữ liệu nội bộ. Cách đánh giá đúng nhất về mạng này là gì?
    - A. Chỉ xét hiệu năng là đủ, vì truyền nhanh sẽ tự bảo đảm ổn định và an toàn.
    - B. Phải xét hiệu năng, độ tin cậy và bảo mật, vì chúng phản ánh các mặt khác nhau. ✅
    - C. Chỉ xét độ tin cậy là đủ, vì ít mất kết nối sẽ tự bảo đảm nhanh và an toàn.
    - D. Phải xét cú pháp, ngữ nghĩa và định thời, vì chúng phản ánh chất lượng vận hành.
    - *Giải thích:* Đáp án đúng: Đúng: ba tiêu chí cơ bản là hiệu năng, độ tin cậy và bảo mật.

### `[p10]` Nguyên lý cốt lõi — `mmt_ch1_t07__p10` (2 đại diện + 1 mở rộng)

**Phân biệt Băng thông (Bandwidth) vs Thông lượng (Throughput):** Băng thông là dung lượng truyền tối đa về mặt lý thuyết của đường truyền (bps), còn Thông lượng là tốc độ dữ liệu thực tế truyền thành công qua mạng (luôn $\le$ băng thông).

- `[ĐẠI DIỆN]` (id:`35b9fab4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p10`])
  **Câu hỏi:** Nhận định nào sau đây phân biệt ĐÚNG giữa **Băng thông (Bandwidth)** và **Thông lượng (Throughput)** của một đường truyền mạng?
  - A. Thông lượng là dung lượng truyền tối đa về lý thuyết (bps); Băng thông là tốc độ thực tế đo được và luôn lớn hơn thông lượng.
  - B. Băng thông và Thông lượng luôn bằng nhau trên mọi liên kết thực tế khi không có hiện tượng mất gói tin trên đường truyền.
  - C. Băng thông chỉ đo bằng đơn vị mili-giây (ms); Thông lượng chỉ đo số lượng kết nối đồng thời tối đa của máy chủ.
  - D. Băng thông là dung lượng truyền tối đa về lý thuyết (bps); Thông lượng là tốc độ dữ liệu thực tế truyền thành công và luôn $\le$ băng thông. ✅
  - *Giải thích:* Đáp án đúng: Băng thông (Bandwidth) là khả năng truyền tải cực đại trên lý thuyết của kênh, còn Thông lượng (Throughput) là lượng dữ liệu hữu ích thực sự truyền thành công qua mạng mỗi giây (luôn ≤ băng thông do overhead, nhiễu, tắc nghẽn). | Băng thông (Bandwidth) là khả năng truyền tải cực đại trên lý thuyết của kênh, còn Thông lượng (Throughput) là lượng dữ liệu hữu ích thực sự truyền thành công qua mạng mỗi giây (luôn ≤ băng thông do overhea…
  - `[MỞ RỘNG của 35b9fab4]` (id:`142f7580` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p10`])
    **Câu hỏi:** Một đường truyền được quảng cáo có tốc độ tối đa $1\ \text{Gbps}$, nhưng khi tải một tệp lớn, tốc độ đo được ổn định ở $620\ \text{Mbps}$. Nhận định nào sau đây là đúng?
    - A. $1\ \text{Gbps}$ là thông lượng thực tế, còn $620\ \text{Mbps}$ là băng thông tối đa của đường truyền.
    - B. Cả hai giá trị đều là băng thông, vì thông lượng chỉ dùng để đo độ trễ trung bình của đường truyền theo mili-giây.
    - C. $1\ \text{Gbps}$ là băng thông tối đa lý thuyết, còn $620\ \text{Mbps}$ là thông lượng thực tế đạt được. ✅
    - D. Thông lượng thực tế luôn bằng băng thông tối đa, nên kết quả $620\ \text{Mbps}$ chỉ là sai số của phép đo.
    - *Giải thích:* Đáp án đúng: Đúng vì giá trị quảng cáo là giới hạn tối đa, giá trị đo được là tốc độ thực tế.
- `[ĐẠI DIỆN]` (id:`3d3c624b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p10`])
  **Câu hỏi:** Một liên kết quảng cáo tốc độ 100 Mbps, nhưng khi tải tệp lớn trong giờ cao điểm, tốc độ dữ liệu hữu ích đo được chỉ đạt khoảng 38 Mbps. Giá trị 38 Mbps này phản ánh trực tiếp thông số nào?
  - A. Băng thông danh định tối đa của liên kết vật lý
  - B. Độ trễ lan truyền tín hiệu trên môi trường truyền
  - C. Thông lượng thực tế đạt được của đường truyền ✅
  - D. Kích thước tối đa của một gói tin trên liên kết
  - *Giải thích:* Đáp án đúng: Đúng, đây là tốc độ dữ liệu hữu ích thực tế đạt được.

### `[p11]` Nguyên lý cốt lõi — `mmt_ch1_t07__p11` (2 đại diện + 0 mở rộng)

**Hiệu suất truyền tin (Transmission Efficiency):** Trên liên kết gửi 1 gói rồi chờ phản hồi (Stop-and-Wait), hiệu suất bằng $\eta = \frac{d_{trans}}{d_{trans}+2d_{prop}} = \frac{1}{1+2a}$ với $a = \frac{d_{prop}}{d_{trans}}$; còn hiệu suất sử dụng khung/gói bằng $\eta_{frame} = \frac{L_{payload}}{L_{payload}+L_{header}}$.

- `[ĐẠI DIỆN]` (id:`f6c1f699` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p11`])
  **Câu hỏi:** Truyền một gói $L = 1000\text{ Byte}$ trên liên kết $R = 8\text{ Mbps}$ có độ trễ lan truyền một chiều $d_{prop} = 2\text{ ms}$ theo cơ chế gửi–chờ (Stop-and-Wait). Hiệu suất truyền tin $\eta = \frac{1}{1+2a}$ bằng bao nhiêu?
  - A. $20\%$ ✅
  - B. $33{,}3\%$
  - C. $50\%$
  - D. $80\%$
  - *Giải thích:* Đáp án đúng: $d_{trans} = \frac{1000 \times 8}{8 \times 10^6} = 1\text{ ms} \Rightarrow a = \frac{d_{prop}}{d_{trans}} = \frac{2}{1} = 2 \Rightarrow \eta = \frac{1}{1 + 2(2)} = \frac{1}{5} = 20\%$. | $d_{trans} = \frac{1000 \times 8}{8 \times 10^6} = 1\text{ ms} \Rightarrow a = \frac{d_{prop}}{d_{trans}} = \frac{2}{1} = 2 \Rightarrow \eta = \frac{1}{1 + 2(2)} = \frac{1}{5} = 20\%$.
- `[ĐẠI DIỆN]` (id:`f6fd6106` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p11`])
  **Câu hỏi:** Trên một liên kết gửi–chờ (Stop-and-Wait), mỗi khung có thời gian truyền dẫn $d_{trans} = 1\text{ ms}$ và thời gian lan truyền một chiều $d_{prop} = 2\text{ ms}$. Hiệu suất truyền tin $\eta$ của liên kết bằng bao nhiêu?
  - A. $20\%$ ✅
  - B. $33{,}3\%$
  - C. $50\%$
  - D. $80\%$
  - *Giải thích:* Áp dụng công thức $a = \frac{d_{prop}}{d_{trans}} = \frac{2}{1} = 2 \Rightarrow \eta = \frac{1}{1 + 2a} = \frac{1}{1 + 4} = 0{,}2 = 20\%$.

---

## 1.8. Mô hình ứng dụng mạng

- **`topic_id`:** `mmt_ch1_t08` · **`topic` (tên chuẩn DB):** `Mô hình ứng dụng mạng` · **Blocks:** 11

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch1_t08__f1` (5 đại diện + 5 mở rộng)

| Mô hình dịch vụ | Nhà cung cấp quản lý | Người dùng quản lý | Ví dụ điển hình |
| --- | --- | --- | --- |
| **IaaS** | Phần cứng vật lý, ảo hóa | Hệ điều hành, runtime, ứng dụng, dữ liệu | AWS EC2, máy chủ ảo VPS |
| **PaaS** | Hạ tầng + OS + runtime | Mã nguồn ứng dụng và dữ liệu | Google App Engine, Vercel |
| **SaaS** | Toàn bộ từ hạ tầng tới ứng dụng | Chỉ cấu hình & dữ liệu người dùng | Google Workspace, Gmail |
| **NaaS** | Hạ tầng truyền dẫn & mạng ảo hóa | Chính sách kết nối / lưu lượng thuê | VPN theo yêu cầu, SD-WAN |

| Tiêu chí | Client-side | Server-side |
| --- | --- | --- |
| Nơi thực thi | Trình duyệt của người dùng | Máy chủ |
| Nhiệm vụ chính | Giao diện và tương tác | Nghiệp vụ, xác thực, dữ liệu |
| Mức độ tin cậy | Thấp, mã nguồn bị lộ | Cao hơn, mã nguồn được ẩn |

- `[ĐẠI DIỆN]` (id:`18b4bd39` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Nhân viên văn phòng mở trình duyệt web để sử dụng trực tiếp hệ thống thư điện tử và soạn thảo văn bản trực tuyến theo thuê bao. Đây là ví dụ của mô hình nào?
  - A. SaaS (Software as a Service). ✅
  - B. IaaS (Infrastructure as a Service).
  - C. PaaS (Platform as a Service).
  - D. NaaS (Network as a Service).
  - *Giải thích:* Đáp án đúng: Đúng. SaaS cung cấp phần mềm hoàn chỉnh qua trình duyệt, nhà cung cấp vận hành từ hạ tầng đến ứng dụng, người dùng chỉ đăng nhập và sử dụng.
  - `[MỞ RỘNG của 18b4bd39]` (id:`28393172` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Trong ba mô hình **IaaS, PaaS, SaaS**, mô hình nào mang lại mức độ **quản trị hệ thống nhàn nhất** cho người dùng cuối nhưng **ít khả năng tùy biến hạ tầng nhất**?
    - A. SaaS (Software as a Service). ✅
    - B. PaaS (Platform as a Service).
    - C. IaaS (Infrastructure as a Service).
    - D. On-Premises (Tự đầu tư phòng máy chủ riêng).
    - *Giải thích:* Đáp án đúng: Đúng: SaaS cho dùng ngay phần mềm có sẵn, người dùng không quản lý máy chủ hay HĐH.
- `[ĐẠI DIỆN]` (id:`25505748` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Sắp xếp các mô hình IaaS, PaaS, SaaS theo mức độ nhà cung cấp đảm nhiệm quản trị hệ thống TĂNG DẦN (từ ít nhất đến nhiều nhất):
  - A. IaaS → PaaS → SaaS. ✅
  - B. SaaS → PaaS → IaaS.
  - C. PaaS → IaaS → SaaS.
  - D. IaaS → SaaS → PaaS.
  - *Giải thích:* Đáp án đúng: Đúng. Ở IaaS nhà cung cấp chỉ quản lý hạ tầng, ở PaaS quản lý thêm hệ điều hành và runtime, còn ở SaaS quản lý toàn bộ đến ứng dụng.
  - `[MỞ RỘNG của 25505748]` (id:`114a9321` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Nếu sắp xếp ngược lại theo mức độ **khách hàng phải tự quản trị giảm dần** (từ nhiều trách nhiệm nhất xuống ít trách nhiệm nhất), thứ tự đúng là gì?
    - A. On-Premises → IaaS → PaaS → SaaS. ✅
    - B. SaaS → PaaS → IaaS → On-Premises.
    - C. IaaS → SaaS → PaaS → On-Premises.
    - D. On-Premises → SaaS → PaaS → IaaS.
    - *Giải thích:* Đáp án đúng: Đúng: Trách nhiệm tự vận hành giảm dần từ On-Premises xuống SaaS.
- `[ĐẠI DIỆN]` (id:`2b258b44` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Một nhóm lập trình viên chỉ muốn đưa mã nguồn ứng dụng web lên đám mây mà không tự cài đặt hay vá lỗi hệ điều hành máy chủ. Mô hình dịch vụ phù hợp nhất là gì?
  - A. IaaS — Infrastructure as a Service.
  - B. PaaS — Platform as a Service. ✅
  - C. SaaS — Software as a Service.
  - D. NaaS — Network as a Service.
  - *Giải thích:* Đáp án đúng: Đúng: PaaS cung cấp sẵn hạ tầng, hệ điều hành và runtime, lập trình viên chỉ cần triển khai mã nguồn và dữ liệu ứng dụng.
  - `[MỞ RỘNG của 2b258b44]` (id:`cbca488c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Trong mô hình **PaaS (Platform as a Service)**, ranh giới trách nhiệm giữa **khách hàng** và **nhà cung cấp** được phân chia như thế nào?
    - A. Khách hàng quản lý mã nguồn ứng dụng và dữ liệu; nhà cung cấp quản lý runtime, hệ điều hành và phần cứng. ✅
    - B. Khách hàng tự lắp ráp máy chủ vật lý và kéo cáp quang; nhà cung cấp chỉ cấp tên miền.
    - C. Khách hàng không cần viết mã nguồn mà chỉ mở ứng dụng văn phòng có sẵn.
    - D. Nhà cung cấp bắt khách hàng tự biên dịch lại nhân hệ điều hành mỗi tuần.
    - *Giải thích:* Đáp án đúng: Đúng: Khách hàng chịu trách nhiệm ứng dụng + dữ liệu; phần còn lại do nhà cung cấp PaaS lo.
- `[ĐẠI DIỆN]` (id:`5a024244` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Trong điện toán đám mây, mô hình dịch vụ nào cho phép người dùng thuê máy ảo, lưu trữ và mạng cơ bản nhưng tự quản lý hệ điều hành cùng ứng dụng?
  - A. IaaS (Infrastructure as a Service). ✅
  - B. PaaS (Platform as a Service).
  - C. SaaS (Software as a Service).
  - D. NaaS (Network as a Service).
  - *Giải thích:* Đáp án đúng: Đúng: IaaS cho thuê hạ tầng thô như máy ảo, lưu trữ và mạng, còn người dùng tự cài đặt và quản lý hệ điều hành, runtime và ứng dụng.
  - `[MỞ RỘNG của 5a024244]` (id:`71b46a85` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một công ty thuê hạ tầng máy chủ ảo trên đám mây (như Amazon EC2), tự chọn cài Ubuntu Linux, tự cấu hình Nginx và cơ sở dữ liệu PostgreSQL. Đây là mô hình đám mây nào?
    - A. IaaS (Infrastructure as a Service). ✅
    - B. PaaS (Platform as a Service).
    - C. SaaS (Software as a Service).
    - D. NaaS (Network as a Service).
    - *Giải thích:* Đáp án đúng: Đúng: Tự thuê máy ảo và tự cài đặt hệ điều hành/phần mềm là đặc trưng của IaaS.
- `[ĐẠI DIỆN]` (id:`baeca471` · diff:`easy` · type:`theory` · tier:`tier3` · neo:[`f1`, `p6`])
  **Câu hỏi:** Lập trình phía máy khách khác lập trình phía máy chủ ở điểm nào?
  - A. Cả hai phía phải viết bằng hợp ngữ để card mạng hiểu được gói tin HTTP.
  - B. Phía khách lưu cơ sở dữ liệu tập trung; phía chủ chỉ dựng giao diện trên trình duyệt.
  - C. Phía khách chạy trên trình duyệt xử lý giao diện; phía chủ xử lý nghiệp vụ và dữ liệu. ✅
  - D. Phía chủ chạy trong bộ nhớ trình duyệt và không cần kết nối tới máy chủ từ xa.
  - *Giải thích:* Đáp án đúng: Đúng: mã phía máy khách chạy trong trình duyệt để hiển thị và tương tác, còn mã phía máy chủ xử lý logic nghiệp vụ, xác thực và truy xuất dữ liệu.
  - `[MỞ RỘNG của baeca471]` (id:`710244c0` · diff:`easy` · type:`theory` · tier:`tier3` · neo:[`f1`, `p6`, `t4`])
    **Câu hỏi:** Khi xây dựng một ứng dụng web ngân hàng, vì sao việc kiểm tra quyền truy cập và tính toán số dư bắt buộc phải thực hiện ở **phía máy chủ (Server-side)** thay vì chỉ kiểm tra ở trình duyệt (Client-side)?
    - A. Dữ liệu và mã chạy trên máy khách có thể bị người dùng chỉnh sửa/giả mạo, chỉ phía máy chủ mới đảm bảo tin cậy. ✅
    - B. Cấu hình VLAN trên switch nội bộ chỉ cho phép xác thực giao dịch khi chạy qua giao thức UDP.
    - C. NAT tại router biên sẽ tự động loại bỏ các trường kiểm tra quyền nếu đặt logic tại máy chủ.
    - D. Chứng chỉ số SSL/TLS chỉ mã hóa dữ liệu theo chiều từ máy chủ về trình duyệt, không bảo vệ chiều ngược lại.
    - *Giải thích:* Đáp án đúng: Trong mô hình Client–Server, phía máy khách luôn có thể bị can thiệp (DevTools, sửa request); mọi nghiệp vụ phân quyền và tính toán nhạy cảm bắt buộc kiểm tra tại máy chủ. | Trong mô hình Client–Server, phía máy khách luôn có thể bị can thiệp (DevTools, sửa request); mọi nghiệp vụ phân quyền và tính toán nhạy cảm bắt buộc kiểm tra tại máy chủ.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch1_t08__p1` (5 đại diện + 5 mở rộng)

Mô hình Tập trung (Centralized / Client–Server): Máy chủ (Server) luôn hoạt động với địa chỉ IP cố định, quản trị tập trung và bảo mật tốt cho tổ chức lớn; Máy khách (Client) chủ động khởi tạo yêu cầu (Thin Client phụ thuộc xử lý vào server, Thick Client tự xử lý nhiều cục bộ).

- `[ĐẠI DIỆN]` (id:`12e6f262` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong mô hình khách–chủ, loại máy khách nào phụ thuộc nhiều nhất vào xử lý và tài nguyên của máy chủ?
  - A. Máy khách mỏng (Thin Client), chủ yếu hiển thị và nhận thao tác nhập ✅
  - B. Máy trạm độc lập (Standalone Client), tự lưu trữ và xử lý dữ liệu
  - C. Máy khách dày (Thick Client), tự chạy phần lớn logic ứng dụng tại chỗ
  - D. Máy khách lai (Hybrid Client), chia xử lý giữa máy trạm và máy chủ
  - *Giải thích:* Đáp án đúng: Đúng. Thin Client gần như chỉ hiển thị giao diện và gửi thao tác nhập, còn tính toán, lưu trữ và logic ứng dụng chủ yếu nằm trên máy chủ.
  - `[MỞ RỘNG của 12e6f262]` (id:`f5cddb54` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Điểm mạnh nổi bật của mô hình **máy khách dày (Thick/Fat Client)** so với máy khách mỏng (Thin Client) là gì?
    - A. Vẫn có thể xử lý phần lớn nghiệp vụ và làm việc cục bộ ngay cả khi kết nối mạng tạm gián đoạn. ✅
    - B. Không cần bất kỳ bộ nhớ RAM hay CPU nào ở phía máy người dùng.
    - C. Toàn bộ dữ liệu và giao diện chỉ chạy trên trình duyệt mà không cài đặt gì.
    - D. Loại bỏ hoàn toàn chi phí bảo trì cập nhật phần mềm trên các máy trạm.
    - *Giải thích:* Đáp án đúng: Đúng: Năng lực xử lý cục bộ giúp Thick Client phản hồi nhanh và chịu lỗi mất mạng tốt hơn.
- `[ĐẠI DIỆN]` (id:`38ab1a02` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p2`])
  **Câu hỏi:** Cặp ví dụ nào phân biệt đúng mô hình P2P và mô hình khách–chủ?
  - A. P2P: máy khách gửi truy vấn tới DNS server; Khách–chủ: hai máy chia sẻ tệp trực tiếp
  - B. P2P: ứng dụng gửi thư qua SMTP server; Khách–chủ: các nút DHT tự định tuyến truy vấn
  - C. P2P: trình duyệt tải trang từ web server; Khách–chủ: các peer BitTorrent trao đổi mảnh tệp
  - D. P2P: các peer BitTorrent trao đổi mảnh tệp; Khách–chủ: trình duyệt tải trang từ web server ✅
  - *Giải thích:* Đáp án đúng: Đúng: các peer BitTorrent vừa tải vừa chia sẻ mảnh tệp với nhau, trong khi trình duyệt đóng vai trò máy khách yêu cầu trang từ web server.
  - `[MỞ RỘNG của 38ab1a02]` (id:`c5ed592c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p2`])
    **Câu hỏi:** Đặc tính **"tự mở rộng" (self-scalability)** khiến kiến trúc **P2P** phân phối tệp lớn cho hàng nghìn người dùng tốt hơn mô hình Khách–Chủ thuần túy là gì?
    - A. Mỗi peer mới tham gia vừa tạo thêm nhu cầu tải xuống vừa đóng góp thêm băng thông tải lên cho cộng đồng. ✅
    - B. Càng nhiều peer tham gia thì tệp dữ liệu gốc tự động co dung lượng xuống còn 1 byte.
    - C. Mô hình P2P tự động nâng băng thông đường truyền cáp của máy chủ lên vô hạn.
    - D. Trong P2P chỉ duy nhất nút khởi tạo được phép gửi dữ liệu lên mạng.
    - *Giải thích:* Đáp án đúng: Đúng: Khả năng vừa tiêu thụ vừa chia sẻ băng thông tải lên tạo nên tính tự mở rộng của P2P.
- `[ĐẠI DIỆN]` (id:`7d000c5a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong mô hình Khách–Chủ (Client–Server), thành phần nào chủ động khởi tạo kết nối và gửi yêu cầu dịch vụ?
  - A. Client (Máy khách). ✅
  - B. Server (Máy chủ).
  - C. Repeater (Bộ lặp).
  - D. Switch tầng 2.
  - *Giải thích:* Đáp án đúng: Đúng: Client là bên cần dịch vụ nên chủ động mở kết nối tới Server và gửi yêu cầu khi phát sinh nhu cầu.
  - `[MỞ RỘNG của 7d000c5a]` (id:`3b66d0de` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong quá trình trao đổi thông thường của mô hình **Khách–Chủ**, sau khi máy khách gửi yêu cầu (request), hành động chuẩn của máy chủ là gì?
    - A. Tiếp nhận yêu cầu, xử lý nghiệp vụ và gửi lại thông điệp phản hồi (response) cho máy khách. ✅
    - B. Tự động xóa tài khoản của máy khách và ngắt nguồn điện hệ thống.
    - C. Phát quảng bá mật khẩu cơ sở dữ liệu ra toàn mạng LAN.
    - D. Đợi máy khách đóng gói lại địa chỉ MAC mới trả lời.
    - *Giải thích:* Đáp án đúng: Đúng: Server lắng nghe, xử lý yêu cầu và trả kết quả (response) về cho đúng Client.
- `[ĐẠI DIỆN]` (id:`80150078` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Mô tả nào đúng về máy khách và máy chủ trong mô hình khách–chủ?
  - A. Hai máy khách luôn trao đổi trực tiếp, bỏ qua máy chủ trong các ứng dụng.
  - B. Máy chủ chờ yêu cầu tại cổng ổn định, còn khách chủ động khởi tạo kết nối. ✅
  - C. Máy chủ chỉ phục vụ một máy khách trong toàn bộ vòng đời phần mềm.
  - D. Máy khách phải mạnh hơn máy chủ và mở cổng cố định liên tục suốt ngày đêm.
  - *Giải thích:* Đáp án đúng: Đúng: Server luôn sẵn sàng tại địa chỉ và cổng dịch vụ ổn định để lắng nghe, còn Client chủ động kết nối khi cần gửi yêu cầu.
  - `[MỞ RỘNG của 80150078]` (id:`d27b661a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong kiến trúc Khách–Chủ (Client–Server), vì sao **máy chủ (Server)** thường được gán **địa chỉ IP tĩnh** (hoặc tên miền DNS ổn định) và luôn bật (always-on)?
    - A. Để máy khách có thể chủ động tìm thấy và gửi yêu cầu kết nối bất kỳ lúc nào. ✅
    - B. Để máy chủ tự động biến thành bộ chuyển mạch tầng 2 thay cho Switch.
    - C. Vì hệ điều hành máy chủ không hỗ trợ sử dụng số hiệu cổng (Port).
    - D. Để đảm bảo hai máy khách không bao giờ cần kết nối Internet.
    - *Giải thích:* Đáp án đúng: Đúng: Địa chỉ ổn định và hoạt động liên tục giúp Client luôn liên hệ được Server.
- `[ĐẠI DIỆN]` (id:`a3bbdfd2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Ưu điểm quản trị của mô hình khách–chủ so với P2P trong tổ chức lớn là gì?
  - A. Máy khách tự chia sẻ ổ đĩa trực tiếp nên không cần chính sách truy cập chung.
  - B. Dữ liệu, sao lưu và phân quyền được quản lý tập trung, nhất quán tại máy chủ. ✅
  - C. Máy chủ không cần hệ điều hành mạng vì máy khách tự điều phối các dịch vụ.
  - D. Máy chủ không quá tải dù số yêu cầu đồng thời tăng không giới hạn.
  - *Giải thích:* Đáp án đúng: Đúng: Tập trung dữ liệu và dịch vụ tại Server giúp tổ chức sao lưu, phân quyền và bảo mật theo một chính sách thống nhất, dễ kiểm soát.
  - `[MỞ RỘNG của a3bbdfd2]` (id:`10272ea7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Hạn chế **về độ sẵn sàng và khả năng mở rộng** phổ biến nhất của mô hình **Khách–Chủ (Client–Server)** thuần túy so với P2P là gì?
    - A. Nguy cơ điểm lỗi đơn lẻ (Single Point of Failure) và dễ quá tải khi lượng khách tăng đột biến. ✅
    - B. Máy khách không thể gửi bất kỳ yêu cầu nào qua giao thức HTTP.
    - C. Dữ liệu không bao giờ có thể sao lưu tập trung trên máy chủ.
    - D. Mỗi máy khách bắt buộc phải chia sẻ ổ cứng trực tiếp cho mọi máy lạ trên Internet.
    - *Giải thích:* Đáp án đúng: Đúng: Điểm lỗi đơn lẻ và nút cổ chai tài nguyên tại server là nhược điểm cố hữu của mô hình tập trung.

### `[t1]` Bẫy thi thường gặp — `mmt_ch1_t08__t1` (1 đại diện + 3 mở rộng)

Nhầm SDN gộp chung cả điều khiển và chuyển tiếp trên từng router — cốt lõi của SDN là **tách Control Plane tập trung lên Controller** khỏi Data Plane chuyển tiếp gói.

- `[ĐẠI DIỆN]` (id:`28c728f8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
  **Câu hỏi:** Đặc trưng kiến trúc cốt lõi của mạng điều khiển bằng phần mềm SDN (Software-Defined Networking) là gì?
  - A. Tách mặt phẳng điều khiển (Control Plane) khỏi mặt phẳng dữ liệu (Data Plane). ✅
  - B. Gộp chặt bộ định tuyến với ứng dụng người dùng trên cùng một thiết bị đầu cuối.
  - C. Loại bỏ hoàn toàn giao thức IP và chỉ sử dụng chuyển mạch kênh vật lý.
  - D. Bắt buộc mọi switch phải tự chạy giao thức định tuyến phân tán độc lập.
  - *Giải thích:* Đáp án đúng: Đúng: SDN đưa logic điều khiển tập trung lên Controller có thể lập trình, còn switch/router ở mặt phẳng dữ liệu chỉ chuyển tiếp gói theo Flow Table được nạp xuống.
  - `[MỞ RỘNG của 28c728f8]` (id:`316041dd` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Kiến trúc mạng định nghĩa bằng phần mềm SDN tách bạch hai mặt phẳng nào và lợi ích chính là gì?
    - A. Tách mặt phẳng người dùng khỏi mặt phẳng quản trị để người dùng tự cấu hình mạng của mình
    - B. Tách mặt phẳng vật lý khỏi mặt phẳng ứng dụng để ứng dụng chạy không cần hệ điều hành
    - C. Tách mặt phẳng mã hóa khỏi mặt phẳng giải mã để tăng tốc độ xử lý gói tin tại switch
    - D. Tách mặt phẳng điều khiển tập trung khỏi mặt phẳng dữ liệu chuyển tiếp gói theo bảng luồng ✅
    - *Giải thích:* Đáp án đúng: Đúng: Control Plane tập trung trên Controller ra quyết định định tuyến, còn Data Plane trên switch/router chỉ chuyển tiếp gói nhanh theo Flow Table.
  - `[MỞ RỘNG của 28c728f8]` (id:`95274712` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Trong mạng IP **truyền thống** (không dùng SDN), mặt phẳng điều khiển và mặt phẳng dữ liệu được bố trí như thế nào?
    - A. Tích hợp chung trên từng router/switch riêng lẻ và tự trao đổi thông tin định tuyến phân tán. ✅
    - B. Mặt phẳng điều khiển đặt toàn bộ ở máy tính người dùng cuối.
    - C. Hoàn toàn không tồn tại mặt phẳng điều khiển trong mạng truyền thống.
    - D. Tách rời sẵn và bắt buộc điều khiển qua một máy chủ HTTP bên ngoài.
    - *Giải thích:* Đáp án đúng: Đúng: Hai mặt phẳng gắn chặt trên từng thiết bị mạng là đặc điểm của kiến trúc truyền thống.
  - `[MỞ RỘNG của 28c728f8]` (id:`c663cc31` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Trong kiến trúc **SDN**, hai thành phần **mặt phẳng dữ liệu (Data Plane)** và **mặt phẳng điều khiển (Control Plane)** lần lượt thực hiện công việc gì?
    - A. Data Plane chuyển tiếp gói tin nhanh theo bảng luồng; Control Plane tính toán đường đi và chính sách toàn mạng. ✅
    - B. Data Plane tính toán thuật toán Dijkstra; Control Plane khuếch đại điện áp trên cáp đồng.
    - C. Data Plane lưu trữ tệp người dùng; Control Plane biên dịch mã nguồn ứng dụng web.
    - D. Cả hai mặt phẳng đều chạy giống hệt nhau bên trong card mạng của từng máy tính cá nhân.
    - *Giải thích:* Đáp án đúng: Đúng: Control Plane quyết định *nên làm gì*, Data Plane thực thi *chuyển tiếp* thật nhanh theo luật.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch1_t08__p2` (3 đại diện + 3 mở rộng)

Mô hình Ngang hàng (Peer-to-Peer / P2P): Các nút vừa đóng vai trò khách vừa đóng vai trò chủ, tự mở rộng năng lực khi số người dùng tăng, không cần máy chủ trung tâm chạy liên tục. Unstructured P2P tìm kiếm bằng flooding tốn băng thông; Structured P2P dùng bảng băm phân tán (DHT) định tuyến nhanh hơn.

- `[ĐẠI DIỆN]` (id:`3372b723` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
  **Câu hỏi:** Mạng ngang hàng có cấu trúc (Structured P2P) khác mạng không có cấu trúc chủ yếu ở điểm nào?
  - A. Chỉ vận hành trong mạng nhỏ dưới năm máy vì cấu trúc cố định không mở rộng được.
  - B. Dùng máy chủ trung tâm (central server) lưu các tệp, còn các nút chỉ gửi yêu cầu tải xuống từ máy chủ.
  - C. Cấm mỗi nút vừa tải xuống vừa tải lên để tránh xung đột quyền sở hữu dữ liệu chia sẻ.
  - D. Tổ chức nút và khóa dữ liệu theo cấu trúc xác định, thường bằng bảng băm phân tán (DHT). ✅
  - *Giải thích:* Đáp án đúng: Đúng: Structured P2P sắp xếp nút và khóa dữ liệu theo một cấu trúc xác định, thường là bảng băm phân tán (DHT), giúp định tuyến truy vấn hiệu quả hơn flooding.
  - `[MỞ RỘNG của 3372b723]` (id:`dc402426` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Lợi thế nổi bật nhất của **bảng băm phân tán (DHT)** trong mạng ngang hàng có cấu trúc (Structured P2P) là gì?
    - A. Định vị nhanh nút lưu trữ dữ liệu theo hàm băm khóa mà không phải lan truyền tràn ngập toàn mạng. ✅
    - B. Loại bỏ hoàn toàn nhu cầu kết nối mạng IP giữa các nút.
    - C. Tập trung toàn bộ tệp của cả mạng vào duy nhất một máy chủ mạnh nhất.
    - D. Chuyển toàn bộ lưu lượng sang chuyển mạch kênh điện thoại PSTN.
    - *Giải thích:* Đáp án đúng: Đúng: DHT đảm bảo tìm kiếm xác định, hiệu quả cao ngay cả với tài nguyên hiếm.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:38ab1a02` — Cặp ví dụ nào phân biệt đúng mô hình P2P và mô hình khách–chủ?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 38ab1a02]` `id:c5ed592c` — Đặc tính **"tự mở rộng" (self-scalability)** khiến kiến trúc **P2P** phân phối tệp lớn cho hàng nghìn người dùng tốt hơ…
- `[ĐẠI DIỆN]` (id:`e9972092` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Nhược điểm chính của mạng ngang hàng không có cấu trúc (Unstructured P2P) là gì?
  - A. Phải duy trì máy chủ trung tâm đắt tiền để lưu toàn bộ tệp và chỉ mục của các nút.
  - B. Khó tìm tài nguyên hiếm vì truy vấn thường phải lan truyền qua các nút lân cận. ✅
  - C. Không thể chia sẻ tệp nếu thiếu hệ điều hành máy chủ chuyên dụng quản lý tập trung.
  - D. Mỗi nút mới tham gia đều làm giảm băng thông đóng góp của toàn bộ mạng ngang hàng.
  - *Giải thích:* Đáp án đúng: Đúng: liên kết giữa các nút không tổ chức theo chỉ mục xác định nên truy vấn phải lan truyền kiểu flooding, tốn băng thông và dễ không gặp nút giữ tài nguyên hiếm.
  - `[MỞ RỘNG của e9972092]` (id:`a09cc823` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Kỹ thuật tìm kiếm cơ bản nào thường được dùng trong mạng **ngang hàng không có cấu trúc (Unstructured P2P)** khi một nút muốn tìm một tệp mà không có máy chủ chỉ mục trung tâm?
    - A. Tràn ngập truy vấn (Query Flooding) qua các liên kết lân cận với giới hạn bước nhảy (TTL). ✅
    - B. Băm trực tiếp khóa dữ liệu trên vòng định danh DHT (như Chord).
    - C. Gửi truy vấn trực tiếp tới máy chủ gốc DNS Root Server.
    - D. Phát tín hiệu Jamming báo xung đột theo chuẩn CSMA/CD.
    - *Giải thích:* Đáp án đúng: Đúng: Flooding kèm giới hạn TTL là cách tra cứu điển hình trong Unstructured P2P.

### `[t2]` Bẫy thi thường gặp — `mmt_ch1_t08__t2` (1 đại diện + 1 mở rộng)

Nhầm IaaS (thuê máy ảo/lưu trữ) với PaaS (thuê nền tảng triển khai app) hoặc NaaS (thuê kết nối/chức năng mạng ảo hóa như VPN, băng thông theo yêu cầu).

- `[ĐẠI DIỆN]` (id:`30bb5c94` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
  **Câu hỏi:** Dịch vụ NaaS (Network as a Service) khác biệt trực tiếp với IaaS, PaaS và SaaS ở đặc điểm nào sau đây?
  - A. Cung cấp hạ tầng kết nối, VPN, SD-WAN và băng thông ảo hóa theo nhu cầu. ✅
  - B. Chuyên cung cấp phần mềm kế toán và quản lý nhân sự qua trình duyệt web.
  - C. Chỉ cho phép lập trình viên biên dịch ứng dụng mà không có kết nối mạng.
  - D. Yêu cầu doanh nghiệp tự kéo cáp quang vật lý nối trực tiếp tới trung tâm dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: NaaS cho thuê chính hạ tầng và chức năng mạng như VPN, định tuyến, tường lửa, SD-WAN và băng thông theo nhu cầu.
  - `[MỞ RỘNG của 30bb5c94]` (id:`47d8b7a1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
    **Câu hỏi:** Một doanh nghiệp nhiều chi nhánh muốn thuê dịch vụ kết nối **SD-WAN và băng thông liên chi nhánh linh hoạt** theo tháng từ nhà cung cấp đám mây thay vì tự đầu tư toàn bộ tuyến thuê riêng. Mô hình phù hợp nhất là gì?
    - A. NaaS (Network as a Service). ✅
    - B. SaaS (Software as a Service).
    - C. PaaS (Platform as a Service).
    - D. Chỉ sử dụng cáp đồng trục 10Base-2.
    - *Giải thích:* Đáp án đúng: Đúng: Dịch vụ mạng ảo hóa, SD-WAN và VPN theo yêu cầu là phạm vi của NaaS.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch1_t08__p3` (3 đại diện + 6 mở rộng)

Kiến trúc SDN (Software-Defined Networking): Tách biệt Mặt phẳng điều khiển (Control Plane — logic định tuyến/quản trị tập trung trên SDN Controller có thể lập trình) khỏi Mặt phẳng dữ liệu (Data Plane — các switch/router chỉ thực hiện chuyển tiếp gói tin nhanh theo bảng luật Flow Table do Controller nạp xuống).

- `[ĐẠI DIỆN]` (id:`24342a7b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong kiến trúc SDN, thành phần SDN Controller có nhiệm vụ chính nào sau đây?
  - A. Nắm góc nhìn toàn mạng để tính toán chính sách và nạp bảng luật xuống các switch. ✅
  - B. Thay thế cáp quang và bộ khuếch đại tín hiệu vật lý tại các đường truyền xa.
  - C. Lưu trữ tệp cookie người dùng cuối và phân giải tên miền DNS cho trình duyệt.
  - D. Thực hiện chuyển đổi tín hiệu tương tự sang số trên card mạng không dây.
  - *Giải thích:* Đáp án đúng: Đúng. Controller thuộc Control Plane tập trung, có góc nhìn toàn mạng để tính chính sách định tuyến và nạp Flow Table xuống các switch thuộc Data Plane.
  - `[MỞ RỘNG của 24342a7b]` (id:`573afe4a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Nhờ tách **Control Plane** về **SDN Controller**, các thiết bị chuyển mạch (Switch) ở **Data Plane** của mạng SDN trở nên như thế nào?
    - A. Đơn giản hơn, tập trung xử lý so khớp và chuyển tiếp gói tốc độ cao theo bảng luồng do Controller nạp xuống. ✅
    - B. Phải tự chạy đồng thời cả 3 giao thức định tuyến RIP, OSPF và BGP.
    - C. Không còn cổng vật lý để cắm cáp đồng hay cáp quang.
    - D. Đảm nhiệm luôn chức năng lưu trữ cơ sở dữ liệu khách hàng.
    - *Giải thích:* Đáp án đúng: Đúng: Chuyên môn hóa phần cứng chuyển tiếp giúp Switch SDN nhanh và dễ lập trình.
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:28c728f8` — Đặc trưng kiến trúc cốt lõi của mạng điều khiển bằng phần mềm SDN (Software-Defined Networking) là gì?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 28c728f8]` `id:316041dd` — Kiến trúc mạng định nghĩa bằng phần mềm SDN tách bạch hai mặt phẳng nào và lợi ích chính là gì?
  - `[MỞ RỘNG của 28c728f8]` (id:`40fc5a02` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong mạng **SDN**, giao thức tiêu chuẩn phổ biến dùng để **SDN Controller** giao tiếp xuống (southbound API) nhằm nạp các quy tắc bảng luồng (flow table) cho Switch là gì?
    - A. OpenFlow. ✅
    - B. SMTP.
    - C. POP3.
    - D. FTP.
    - *Giải thích:* Đáp án đúng: Đúng: OpenFlow chuẩn hóa kênh điều khiển southbound giữa Controller và các Switch.
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 28c728f8]` `id:95274712` — Trong mạng IP **truyền thống** (không dùng SDN), mặt phẳng điều khiển và mặt phẳng dữ liệu được bố trí như thế nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 28c728f8]` `id:c663cc31` — Trong kiến trúc **SDN**, hai thành phần **mặt phẳng dữ liệu (Data Plane)** và **mặt phẳng điều khiển (Control Plane)**…
- `[ĐẠI DIỆN]` (id:`3f79585f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** So với mạng IP truyền thống, ưu điểm nổi bật của việc điều khiển mạng tập trung bằng phần mềm SDN là gì?
  - A. Cấu hình chính sách linh hoạt qua phần mềm và tối ưu lưu lượng toàn cục nhanh chóng. ✅
  - B. Triệt tiêu hoàn toàn độ trễ lan truyền vật lý trên các liên kết cáp quang dài.
  - C. Loại bỏ nhu cầu sử dụng địa chỉ MAC hoặc kiểm tra lỗi khung tại mọi nút mạng.
  - D. Giúp băng thông mỗi sợi cáp tự động tăng gấp đôi mà không cần thay thiết bị.
  - *Giải thích:* Đáp án đúng: Đúng: SDN Controller có cái nhìn toàn cục và có thể lập trình, nên chính sách định tuyến, bảo mật và điều tiết lưu lượng được thay đổi linh hoạt, đồng bộ.
  - `[MỞ RỘNG của 3f79585f]` (id:`3d687879` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Khi triển khai **SDN**, rủi ro kỹ thuật nào cần đặc biệt lưu ý về **mặt phẳng điều khiển tập trung** nếu chỉ chạy duy nhất một Controller?
    - A. Nguy cơ điểm lỗi đơn lẻ (Single Point of Failure) và tắc nghẽn xử lý khi mạng mở rộng quá lớn. ✅
    - B. Mọi cáp quang trong mạng lập tức mất khả năng dẫn ánh sáng.
    - C. Các máy trạm không thể đọc được gói tin có địa chỉ IPv4 nữa.
    - D. Toàn bộ thiết bị tự động hạ tốc độ xuống còn 10 kbps.
    - *Giải thích:* Đáp án đúng: Đúng: Dùng một Controller duy nhất tạo điểm lỗi đơn lẻ; thực tế luôn triển khai cụm dự phòng.

### `[t3]` Bẫy thi thường gặp — `mmt_ch1_t08__t3` (1 đại diện + 1 mở rộng)

Nhầm Hybrid P2P với Client–Server thuần túy: trong Hybrid P2P, máy chủ trung tâm chỉ hỗ trợ đăng ký/tra cứu, còn dữ liệu truyền trực tiếp giữa các peer.

- `[ĐẠI DIỆN]` (id:`4645cb0a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Trong hệ thống ứng dụng lai (Hybrid P2P + Client–Server), máy chủ trung tâm thường chỉ đảm nhiệm vai trò gì?
  - A. Đăng ký và tra cứu vị trí các nút ngang hàng đang trực tuyến. ✅
  - B. Lưu trữ và truyền tải toàn bộ nội dung tệp của mọi nút.
  - C. Thay thế giao thức IP để định tuyến gói tin trong Internet.
  - D. Cấp phát địa chỉ MAC cho từng card mạng mới.
  - *Giải thích:* Đáp án đúng: Đúng: máy chủ trung tâm giữ vai trò thư mục hoặc tracker để các peer đăng ký và tìm thấy nhau, còn dữ liệu được trao đổi trực tiếp giữa các peer.
  - `[MỞ RỘNG của 4645cb0a]` (id:`e2625a2e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Trong ứng dụng **Hybrid P2P** (ví dụ hệ thống gọi/chia sẻ tệp có máy chủ định danh), sau khi máy khách tra cứu xong địa chỉ IP của bạn bè từ máy chủ trung tâm, dữ liệu nội dung chính (âm thanh/tệp tin) sẽ được truyền đi theo hướng nào?
    - A. Truyền trực tiếp giữa hai peer (Client ↔ Client) để giảm tải cho máy chủ trung tâm. ✅
    - B. Bắt buộc đi vòng qua máy chủ trung tâm để mã hóa lại từng byte.
    - C. Gửi thông qua giao thức SMTP của nhà cung cấp email.
    - D. Phát quảng bá Ethernet tới mọi máy tính trên toàn thế giới.
    - *Giải thích:* Đáp án đúng: Đúng: Máy chủ chỉ điều phối định danh; luồng dữ liệu nặng chạy trực tiếp giữa các peer.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch1_t08__p4` (5 đại diện + 5 mở rộng)

4 mô hình dịch vụ đám mây và mạng: IaaS (Infrastructure as a Service — thuê máy ảo, lưu trữ, mạng cơ bản; người dùng tự quản lý OS và ứng dụng), PaaS (Platform as a Service — thuê nền tảng/môi trường phát triển & chạy ứng dụng), SaaS (Software as a Service — sử dụng phần mềm hoàn chỉnh qua trình duyệt như email/văn phòng), và NaaS (Network as a Service — thuê hạ tầng và chức năng mạng ảo như VPN, định tuyến, tường lửa, băng thông theo nhu cầu).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:18b4bd39` — Nhân viên văn phòng mở trình duyệt web để sử dụng trực tiếp hệ thống thư điện tử và soạn thảo văn bản trực tuyến theo t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 18b4bd39]` `id:28393172` — Trong ba mô hình **IaaS, PaaS, SaaS**, mô hình nào mang lại mức độ **quản trị hệ thống nhàn nhất** cho người dùng cuối…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:25505748` — Sắp xếp các mô hình IaaS, PaaS, SaaS theo mức độ nhà cung cấp đảm nhiệm quản trị hệ thống TĂNG DẦN (từ ít nhất đến nhiề…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 25505748]` `id:114a9321` — Nếu sắp xếp ngược lại theo mức độ **khách hàng phải tự quản trị giảm dần** (từ nhiều trách nhiệm nhất xuống ít trách nh…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:2b258b44` — Một nhóm lập trình viên chỉ muốn đưa mã nguồn ứng dụng web lên đám mây mà không tự cài đặt hay vá lỗi hệ điều hành máy…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 2b258b44]` `id:cbca488c` — Trong mô hình **PaaS (Platform as a Service)**, ranh giới trách nhiệm giữa **khách hàng** và **nhà cung cấp** được phân…
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:30bb5c94` — Dịch vụ NaaS (Network as a Service) khác biệt trực tiếp với IaaS, PaaS và SaaS ở đặc điểm nào sau đây?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 30bb5c94]` `id:47d8b7a1` — Một doanh nghiệp nhiều chi nhánh muốn thuê dịch vụ kết nối **SD-WAN và băng thông liên chi nhánh linh hoạt** theo tháng…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:5a024244` — Trong điện toán đám mây, mô hình dịch vụ nào cho phép người dùng thuê máy ảo, lưu trữ và mạng cơ bản nhưng tự quản lý h…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 5a024244]` `id:71b46a85` — Một công ty thuê hạ tầng máy chủ ảo trên đám mây (như Amazon EC2), tự chọn cài Ubuntu Linux, tự cấu hình Nginx và cơ sở…

### `[t4]` Bẫy thi thường gặp — `mmt_ch1_t08__t4` (0 đại diện + 1 mở rộng)

Kiểm tra dữ liệu ở phía máy khách chỉ giúp cải thiện trải nghiệm, không thay thế xác thực và kiểm tra nghiệp vụ ở phía máy chủ.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của baeca471]` `id:710244c0` — Khi xây dựng một ứng dụng web ngân hàng, vì sao việc kiểm tra quyền truy cập và tính toán số dư bắt buộc phải thực hiện…

### `[p5]` Nguyên lý cốt lõi — `mmt_ch1_t08__p5` (1 đại diện + 1 mở rộng)

**Mô hình Hybrid P2P (lai ngang hàng):** Máy chủ trung tâm chỉ đóng vai trò thư mục hoặc `tracker` để đăng ký, quản lý thông tin và hỗ trợ tra cứu các peer đang giữ tài nguyên; dữ liệu thực tế được truyền trực tiếp giữa các peer với nhau. Mô hình này tìm kiếm nhanh và dễ quản lý hơn P2P thuần túy, đồng thời máy chủ không trở thành nút cổ chai khi truyền dữ liệu, nhưng vẫn có thể là điểm lỗi đơn lẻ ở khâu tra cứu.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4645cb0a` — Trong hệ thống ứng dụng lai (Hybrid P2P + Client–Server), máy chủ trung tâm thường chỉ đảm nhiệm vai trò gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4645cb0a]` `id:e2625a2e` — Trong ứng dụng **Hybrid P2P** (ví dụ hệ thống gọi/chia sẻ tệp có máy chủ định danh), sau khi máy khách tra cứu xong địa…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch1_t08__p6` (1 đại diện + 1 mở rộng)

**[Mở rộng tham khảo] Lập trình phía máy khách và phía máy chủ:** Lập trình phía máy khách (`client-side`) chạy trên trình duyệt, chủ yếu xử lý giao diện, tương tác và kiểm tra dữ liệu sơ bộ bằng HTML, CSS, JavaScript; mã nguồn có thể bị người dùng xem nên không đáng tin cậy cho bảo mật. Lập trình phía máy chủ (`server-side`) chạy trên máy chủ, xử lý nghiệp vụ, xác thực, phân quyền và truy cập cơ sở dữ liệu; kết quả kiểm tra tại máy chủ mới có tính quyết định. Ứng dụng Web hiện đại thường kết hợp cả hai phía thông qua yêu cầu HTTP hoặc API.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:baeca471` — Lập trình phía máy khách khác lập trình phía máy chủ ở điểm nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của baeca471]` `id:710244c0` — Khi xây dựng một ứng dụng web ngân hàng, vì sao việc kiểm tra quyền truy cập và tính toán số dư bắt buộc phải thực hiện…
