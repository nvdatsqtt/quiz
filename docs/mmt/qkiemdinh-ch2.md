# BÁO CÁO KIỂM ĐỊNH TOÀN DIỆN CHƯƠNG 2
**Chủ đề 5: Tầng Ứng dụng & Lập trình Socket** (`mmt_ch5`)

- **Tệp đối chiếu:** `02_chuong_2_qa_mapping.md` ↔ Giáo trình gốc `MMT.pdf` (Chương 7: Tầng Ứng dụng)
- **Quy mô kiểm định:** **112** block lý thuyết (93 có câu hỏi, **19 block GAP**) · **312** câu hỏi (131 `[ĐẠI DIỆN]`, 181 `[MỞ RỘNG]`, **7** câu chưa gắn mã neo).

---

## Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)

Dưới đây là toàn bộ **19 block đang bị GAP (0 câu hỏi)** của Chương 2, phân loại theo mức độ ưu tiên:

| Chuyên đề | `block_id` | `[anchor_code]` | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |
| :--- | :--- | :---: | :---: | :--- |
| 2.1 Kiến trúc ứng dụng | `mmt_ch5_t01__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy tư duy cốt lõi: nhầm Client–Server luôn nhanh hơn P2P khi $N$ lớn, quên nút thắt $N \cdot F / u_s$ tăng tuyến tính theo $N$. |
| 2.2 Web và HTTP | `mmt_ch5_t02__t6` | `[t6]` | **[P0]** | **GAP (0 câu):** Bẫy tính toán Proxy Cache hay sai nhất: nhầm lưu lượng ra Internet là $h\lambda L$ thay vì $(1-h)\lambda L$, hoặc quên phần trúng đệm vẫn tạo lưu lượng trong mạng LAN. |
| 2.2 Web và HTTP | `mmt_ch5_t02__t8` | `[t8]` | **[P0]** | **GAP (0 câu):** Bẫy thi kinh điển về **HTTPS** (`MMT.pdf` Mục 7.9): nhầm mật mã bất đối xứng dùng để mã hóa toàn bộ trang Web thay vì chỉ xác thực & trao đổi khóa phiên đối xứng. |
| 2.2 Web và HTTP | `mmt_ch5_t02__p17` | `[p17]` | **[P2]** | **GAP (0 câu):** Cấu trúc URL `protocol://host[:port]/path` đã được kiểm tra trực tiếp qua `51ac0cfd` và `23881bf9` ở `p4/p7`; chỉ cần gắn bổ sung neo `p17`. |
| 2.2 Web và HTTP | `mmt_ch5_t02__p15` | `[p15]` | **[P2]** | **GAP (0 câu):** Nội dung mở rộng tham khảo (`REST` vs `GraphQL`), không nằm trong trọng tâm thi của `MMT.pdf`. |
| 2.3 DNS | `mmt_ch5_t03__t1` | `[t1]` | **[P0]** | **GAP (0 câu):** Bẫy thi rất hay ra: quên đảo thứ tự 4 octet khi viết tên phân giải ngược `in-addr.arpa` (hoặc nhầm với `ip6.arpa`). Hiện có câu `03bf8010` chưa gắn neo, cần gắn neo `t1` và bổ sung thêm câu tính trực tiếp. |
| 2.4 Thư điện tử | `mmt_ch5_t04__t6` | `[t6]` | **[P0]** | **GAP (0 câu):** Bẫy phân biệt lệnh phong bì `MAIL FROM:` (SMTP envelope) với trường tiêu đề `From:` bên trong nội dung thư (header). |
| 2.4 Thư điện tử | `mmt_ch5_t04__t7` | `[t7]` | **[P1]** | **GAP (0 câu):** Bẫy bảo mật Email (`MMT.pdf` Mục 7.9): nhầm SSL/TLS bảo vệ đầu–cuối trực tiếp cho luồng Email một chiều thay vì PGP / S/MIME. (Có thể gắn thêm neo `t7` cho `e7f6f9ca` và bổ sung 1 câu bẫy). |
| 2.5 FTP | `mmt_ch5_t05__t1` | `[t1]` | **[P0]** | **GAP (0 câu):** Bẫy kinh điển: khẳng định cứng FTP luôn dùng cổng 20 cho mọi chế độ (thực tế cổng 20 chỉ là cổng nguồn phía server trong Active FTP). |
| 2.5 FTP | `mmt_ch5_t05__t2` | `[t2]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm FTP là stateless như HTTP; đã kiểm tra gián tiếp qua `df2fb761`, `680feb77` nhưng cần gắn neo `t2` và thêm 1 câu bẫy trực diện. |
| 2.6 DHCP | `mmt_ch5_t06__p3` | `[p3]` | **[P0]** | **GAP (0 câu):** Nguyên lý **DHCP Relay Agent** chuyển tiếp Discover/Request thành Unicast khi DHCP Server nằm khác mạng con (do Router chặn Broadcast). |
| 2.6 DHCP | `mmt_ch5_t06__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy đảo cổng DHCP Server (`67`) ↔ Client (`68`) và quên vai trò Relay Agent qua Router. |
| 2.6 DHCP | `mmt_ch5_t06__p7` | `[p7]` | **[P1]** | **GAP (0 câu):** Chi tiết địa chỉ Src/Dst IP & MAC trong đủ 4 bước DORA (đặc biệt bước 2 `DHCPOFFER` có thể Unicast/Broadcast tùy cờ và bước 3 `DHCPREQUEST` vẫn dùng Src IP `0.0.0.0`). |
| 2.6 DHCP | `mmt_ch5_t06__t3` | `[t3]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm `FF:FF:FF:FF:FF:FF` (MAC broadcast tầng 2) với `255.255.255.255` (IP broadcast tầng 3). |
| 2.6 DHCP | `mmt_ch5_t06__t5` | `[t5]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm RARP dùng UDP và đi qua được Router như BOOTP/DHCP (RARP ở tầng 2, chỉ trong LAN). |
| 2.6 DHCP | `mmt_ch5_t06__t6` | `[t6]` | **[P1]** | **GAP (0 câu):** Bẫy nhầm BOOTP cấp IP động theo lease như DHCP (BOOTP cấp tĩnh, lease là đặc trưng của DHCP). |
| 2.7 TELNET và SSH | `mmt_ch5_t07__p3` | `[p3]` | **[P1]** | **GAP (0 câu):** Tính năng tích hợp của SSH (SCP/SFTP và SSH Tunneling/Port Forwarding). Hiện có câu `374151d2` chưa gắn neo khớp đúng block này. |
| 2.7 TELNET và SSH | `mmt_ch5_t07__t2` | `[t2]` | **[P0]** | **GAP (0 câu):** Bẫy thi hay gặp: nhầm **SFTP** chạy trên FTP cổng 21 thay vì chạy bên trong kênh mã hóa **SSH cổng 22**. |
| 2.7 TELNET và SSH | `mmt_ch5_t07__f1` | `[f1]` | **[P2]** | **GAP (0 câu):** Bảng tổng hợp TELNET vs SSH & chồng SSH-2 đã được phủ bởi `p1`, `p2`, `p6`, `p7`; chỉ cần gắn thêm neo `f1` cho các câu so sánh hiện có. |

---

## Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)

Toàn bộ **312 câu hỏi** của Chương 2 đều có **đáp án đúng chính xác về mặt kiến thức**. Tuy nhiên, quá trình kiểm định phát hiện **11 vấn đề chất lượng** về lỗi hiển thị ký tự đặc biệt, gắn nhầm block, lệch cụm và trùng lặp cao:

| `id8` | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |
| :--- | :---: | :--- | :--- | :--- |
| `6c758fd6`, `4916b40b` | ĐD (2.4) | **Trùng lặp + Lỗi hiển thị `<CRLF>`** | Cả hai câu ĐD hỏi cùng 1 ý (kết thúc lệnh `DATA` sau `354`). Ngoài ra, chuỗi `<CRLF>.<CRLF>` bị mất thẻ HTML nên hiển thị cụt thành dấu `.`. | Sửa hiển thị thành `` `<CRLF>.<CRLF>` `` (hoặc *một dòng chỉ chứa dấu chấm `.` kết thúc bằng CRLF*). Gộp `4916b40b` làm MR hoặc đổi sang hỏi phân biệt `MAIL FROM:` và `From:`. |
| `20024f8c` (cụm 6 MR) | ĐD + MR (2.2) | **Trùng lặp nặng** | 1 câu ĐD + 6 câu MR (`285ab50b`, `5491e89a`, `6198bee4`, `7f448dab`, `8dcb04f6`, `be11520e`) đều hỏi duy nhất phương thức `HEAD`. | Chỉ giữ tối đa 2 câu MR tốt nhất (`5491e89a`, `6198bee4`), xóa hoặc chuyển 4 câu còn lại sang kiểm tra `PUT`, `DELETE`, `CONNECT`, `TRACE`. |
| `2ea0a7a6` (cụm 7 MR) | ĐD + MR (2.2) | **Trùng lặp nặng** | 1 câu ĐD + 7 câu MR đều xoay quanh ý HTTP stateless dùng Cookie. | Chỉ giữ 2–3 câu MR có tình huống khác biệt (`e8e9234b`, `ec2e80ae`, `2dc62471`), loại bỏ các câu trùng ý (`5fdf8b54`, `7dc8d9a3`, `f2c86125`). |
| `9e3927a1` | MR (2.2) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `39da8d1d` hỏi header `Host:` (`p7`), nhưng MR này hỏi `If-Modified-Since` (thuộc Conditional GET). | Tách khỏi `39da8d1d` và chuyển neo sang `mmt_ch5_t02__p13`, `mmt_ch5_t02__t4`. |
| `16d1564c`, `1e480613` | MR (2.3) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `0dd9da3f` hỏi 3 phần Answer/Authority/Additional (`p4`), nhưng `16d1564c` hỏi cờ `AA` (`p11`) và `1e480613` hỏi bản ghi `MX` (`p3`). | Gắn lại `16d1564c` vào `mmt_ch5_t03__p11`; gắn `1e480613` vào `mmt_ch5_t03__p3`. |
| `060e9197`, `ed33bd59`, `1db970f7` | MR (2.4) | **Lệch cụm & Gắn nhầm block** | Các câu ĐD (`2838ebc3`, `965e129f`, `b60a744e`) hỏi về **SMTP** (`p2`), nhưng cả 3 MR này đều hỏi chọn **IMAP** thay POP3 (thuộc `p3`, `t2`). | Chuyển neo cả 3 câu MR sang `mmt_ch5_t04__p3`, `mmt_ch5_t04__t2`. |
| `213f3058`, `d1ddeb1f`, `795bcc61` | ĐD (2.6) | **Trùng lặp cao** | 3 câu ĐD hỏi gần như y hệt nhau về thứ tự 4 bước DORA và cặp cổng UDP 67/68. | Giữ 1 câu ĐD (`213f3058`), chuyển 2 câu còn lại thành MR hoặc gộp nhóm. |
| `2d0d4d15` | MR (2.6) | **Gắn nhầm `block_id`** | Hỏi về **DHCP Relay Agent** và trường `giaddr`, hiện gắn vào `p1`. | Chuyển neo sang `mmt_ch5_t06__p3` (lấp trực tiếp GAP `p3`). |
| `b3d15e87`, `6c6981e4` | MR (2.6) | **Gắn nhầm `block_id` & Trùng lặp** | Cả 2 câu MR đều hỏi hành động gia hạn Unicast tại mốc $T_1 = 50\%$ Lease Time, hiện gắn ở `f1/p2` và `p1`. | Chuyển neo cả 2 câu sang `mmt_ch5_t06__p8` (và chỉ giữ 1 câu). |
| `b44122ef` | ĐD (2.6) | **Lệch chuyên đề** | Hỏi về địa chỉ tự gán `169.254.23.7/16` (APIPA) khi không liên lạc được DHCP. | Giữ ở 2.6 thì gắn `mmt_ch5_t06__p1`, hoặc chuyển sang Chuyên đề 4.2 (`mmt_ch3_t02__p7`, `t4`) nơi có block lý thuyết APIPA. |
| `mmt_ch5_t07__f1`, `p5` | Block lý thuyết (2.7) | **Lỗi hiển thị thẻ `<OPTION>`** | Trong lý thuyết ghi `IAC DO/DONT ` và `IAC  ` bị mất chuỗi `<OPTION>` do trình phân tích Markdown hiểu nhầm là thẻ HTML. | Bọc trong backtick: `` `IAC DO/DONT <OPTION>` `` và `` `IAC <COMMAND> <OPTION>` ``. |

---

## Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo

Dưới đây là đề xuất gán chính xác `block_id` cho toàn bộ **7 câu hỏi** đang ở trạng thái `[chưa gắn]` của Chương 2:

| `id8` | Chuyên đề | `block_id` đề xuất | Lý do ngắn gọn |
| :--- | :--- | :--- | :--- |
| `03bf8010` | 2.3 DNS | `mmt_ch5_t03__p2`, `mmt_ch5_t03__t1` | Kiểm tra trực tiếp Negative Caching (`NXDOMAIN`) và bẫy đảo ngược 4 octet `25.10.168.192.in-addr.arpa`. |
| `b8f5a542` | 2.3 DNS | `mmt_ch5_t03__p4`, `mmt_ch5_t03__t2` | Kiểm tra quy tắc dùng UDP (EDNS0) vs TCP cổng 53 khi `TC = 1` hoặc truyền vùng. |
| `e793bc59` | 2.3 DNS | `mmt_ch5_t03__p3`, `mmt_ch5_t03__f1` | Kiểm tra mục đích nhánh tên miền ngược `in-addr.arpa` và bản ghi `PTR`. |
| `b48092ec` | 2.4 Thư điện tử | `mmt_ch5_t04__p3`, `mmt_ch5_t04__t2` | Kiểm tra tình huống chọn POP3 (tải về 1 máy và xóa trên server) thay vì IMAP. |
| `aca5b1a4` | 2.5 FTP | `mmt_ch5_t05__f1`, `mmt_ch5_t05__t1` | So sánh FTP (gửi rõ, cổng 21/20 Active hoặc cổng tạm Passive) với SFTP (mã hóa qua SSH cổng 22). |
| `b44122ef` | 2.6 DHCP | `mmt_ch5_t06__p1` *(hoặc `mmt_ch3_t02__p7`)* | Hỏi tình huống máy không liên lạc được DHCP Server nên tự gán địa chỉ link-local APIPA `169.254.0.0/16`. |
| `374151d2` | 2.7 TELNET và SSH | `mmt_ch5_t07__p3`, `mmt_ch5_t07__t2` | Kiểm tra các tính năng tích hợp trên kênh mã hóa SSH (SFTP/SCP và SSH Tunneling). |

---

## Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)

Dưới đây là **14 câu hỏi trắc nghiệm mới** lấp kín toàn bộ các block GAP **P0** và các **P1** trọng tâm của Chương 2, định dạng chuẩn nạp thẳng vào cơ sở dữ liệu:

### Câu 1 — Lấp GAP `mmt_ch5_t01__t2` [P0]
- `target_block_id`: `mmt_ch5_t01__t2`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `Kiến trúc ứng dụng`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Khi số lượng máy khách $N$ cần tải cùng một tệp kích thước $F$ tăng lên rất lớn, vì sao mô hình **Client–Server** thuần túy lại có thời gian phân phối tối thiểu $D_{CS}$ tăng nhanh hơn nhiều so với mô hình **P2P**?
- `options`:
  - A. Vì băng thông tải lên $u_s$ của máy chủ bị nghẽn, làm cận dưới $N \cdot F / u_s$ tăng tuyến tính theo $N$.
  - B. Vì băng thông tải xuống $d_{min}$ của mỗi máy khách tự động giảm đi $N$ lần trong mô hình Client–Server.
  - C. Vì trong mô hình Client–Server, kích thước tệp $F$ bị nhân đôi mỗi khi có thêm một máy khách kết nối mới.
  - D. Vì mô hình P2P không bị giới hạn bởi tốc độ tải lên $u_s$ của máy chủ gốc lẫn tốc độ tải xuống $d_{min}$.
- `answer`: `Vì băng thông tải lên $u_s$ của máy chủ bị nghẽn, làm cận dưới $N \cdot F / u_s$ tăng tuyến tính theo $N$.`
- `hint_text`: Trong Client–Server, máy chủ phải tự phát đủ $N$ bản sao nên $D_{CS} \ge \max(NF/u_s, F/d_{min})$ tăng tuyến tính theo $N$. Trong P2P, các peer cùng đóng góp băng thông tải lên $\sum u_i$ nên hệ thống tự mở rộng tốt hơn khi $N$ lớn.

### Câu 2 — Lấp GAP `mmt_ch5_t02__t6` [P0]
- `target_block_id`: `mmt_ch5_t02__t6`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `Web và HTTP`
- `difficulty`: `hard`
- `q_type`: `trap`
- `question`: Một mạng LAN dùng Proxy Cache có tỉ lệ trúng đệm $h = 0{,}4$. Biết tổng lưu lượng yêu cầu Web gốc của người dùng là $\lambda L = 10\text{ Mbps}$. Lưu lượng đi qua **đường truyền truy cập ra Internet** và lưu lượng phục vụ **trong mạng LAN** lần lượt xấp xỉ là bao nhiêu?
- `options`:
  - A. Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $10\text{ Mbps}$.
  - B. Ra Internet: $4\text{ Mbps}$; trong mạng LAN: $6\text{ Mbps}$.
  - C. Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $4\text{ Mbps}$.
  - D. Ra Internet: $10\text{ Mbps}$; trong mạng LAN: $4\text{ Mbps}$.
- `answer`: `Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $10\text{ Mbps}$.`
- `hint_text`: Bẫy thi kinh điển: chỉ phần **trượt đệm** $(1 - h)\lambda L = (1 - 0{,}4) \times 10 = 6\text{ Mbps}$ đi qua đường truyền ra Internet. Tuy nhiên, cả phần trúng đệm ($4\text{ Mbps}$) lẫn trượt đệm ($6\text{ Mbps}$) đều phải truyền từ Proxy về máy người dùng trong LAN nên lưu lượng LAN vẫn là $10\text{ Mbps}$.

### Câu 3 — Lấp GAP `mmt_ch5_t02__t8` [P0]
- `target_block_id`: `mmt_ch5_t02__t8`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `Web và HTTP`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Phát biểu nào sau đây **ĐÚNG** về vai trò của mật mã khóa công khai (bất đối xứng) và mật mã khóa đối xứng trong giao thức **HTTPS**?
- `options`:
  - A. Mật mã bất đối xứng chỉ dùng để xác thực và trao đổi khóa phiên; toàn bộ dữ liệu trang Web được mã hóa bằng khóa đối xứng.
  - B. Mật mã bất đối xứng dùng để mã hóa toàn bộ nội dung trang Web; mật mã đối xứng chỉ dùng để ký chứng chỉ số của CA.
  - C. Mật mã đối xứng dùng để xác thực máy chủ qua CA; mật mã bất đối xứng dùng để mã hóa dữ liệu phiên cho tốc độ cao nhất.
  - D. HTTPS chỉ sử dụng duy nhất mật mã bất đối xứng RSA cho cả bước bắt tay lẫn bước truyền tải toàn bộ dữ liệu HTTP.
- `answer`: `Mật mã bất đối xứng chỉ dùng để xác thực và trao đổi khóa phiên; toàn bộ dữ liệu trang Web được mã hóa bằng khóa đối xứng.`
- `hint_text`: Thuật toán bất đối xứng (RSA/ECDHE) tính toán rất chậm nên chỉ dùng trong pha bắt tay TLS để xác thực và trao đổi khóa phiên. Sau đó, hai bên dùng **khóa phiên đối xứng** (như AES) để mã hóa toàn bộ dữ liệu phiên cho nhanh.

### Câu 4 — Lấp GAP `mmt_ch5_t03__t1` [P0]
- `target_block_id`: `mmt_ch5_t03__t1`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `DNS`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Để thực hiện **phân giải ngược (Reverse DNS Lookup)** bằng bản ghi `PTR` cho địa chỉ IPv4 `203.113.15.8`, truy vấn DNS phải gửi cho tên miền nào sau đây?
- `options`:
  - A. `8.15.113.203.in-addr.arpa`
  - B. `203.113.15.8.in-addr.arpa`
  - C. `8.15.113.203.ip6.arpa`
  - D. `203.113.15.8.ptr.arpa`
- `answer`: `8.15.113.203.in-addr.arpa`
- `hint_text`: Quy tắc phân giải ngược IPv4: **đảo ngược thứ tự 4 octet** (`203.113.15.8` $\rightarrow$ `8.15.113.203`) rồi gắn hậu tố `.in-addr.arpa`. Lưu ý `.ip6.arpa` chỉ dành cho IPv6.

### Câu 5 — Lấp GAP `mmt_ch5_t04__t6` [P0]
- `target_block_id`: `mmt_ch5_t04__t6`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `Thư điện tử`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong giao thức gửi thư **SMTP**, sự khác biệt chính xác giữa lệnh `MAIL FROM:` và trường tiêu đề `From:` là gì?
- `options`:
  - A. `MAIL FROM:` là lệnh điều khiển trên phong bì SMTP để MTA xử lý định tuyến/báo lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc.
  - B. `From:` là lệnh điều khiển bắt buộc gửi trước `DATA` trên phong bì SMTP; `MAIL FROM:` là dòng tiêu đề chỉ hiển thị trong giao diện webmail.
  - C. `MAIL FROM:` chỉ dùng khi gửi thư bằng giao thức POP3; `From:` chỉ dùng khi đồng bộ hộp thư bằng giao thức IMAP4.
  - D. `MAIL FROM:` và `From:` hoàn toàn giống nhau về vị trí và bắt buộc phải đặt sau dấu chấm kết thúc lệnh `DATA`.
- `answer`: `MAIL FROM:` là lệnh điều khiển trên phong bì SMTP để MTA xử lý định tuyến/báo lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc.
- `hint_text`: `MAIL FROM:` thuộc phần **phong bì giao thức (SMTP envelope)** trao đổi giữa các MTA trước lệnh `DATA`, còn `From:` là **header bên trong bức thư** (nằm trong phần `DATA`) hiển thị trên phần mềm đọc thư của người nhận.

### Câu 6 — Lấp GAP `mmt_ch5_t04__t7` [P1]
- `target_block_id`: `mmt_ch5_t04__t7`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `Thư điện tử`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo Mục 7.9 Giáo trình `MMT.pdf`, vì sao không thể dùng trực tiếp **SSL/TLS** để bảo mật đầu–cuối (end-to-end) cho toàn bộ hành trình một bức thư điện tử từ người gửi đến người nhận?
- `options`:
  - A. Vì SSL/TLS yêu cầu kết nối trực tuyến hai chiều đồng thời, trong khi thư điện tử là giao tiếp một chiều lưu–và–chuyển qua các máy chủ trung gian.
  - B. Vì giao thức chuyển thư SMTP chạy trên nền UDP không kết nối nên không thể tích hợp với tầng bảo mật SSL/TLS.
  - C. Vì SSL/TLS chỉ mã hóa được dữ liệu văn bản ASCII 7-bit và tự động xóa mọi tệp đính kèm được mã hóa bằng MIME.
  - D. Vì các máy chủ thư điện tử trên Internet bị cấm sử dụng chứng chỉ số do tổ chức CA cấp phát.
- `answer`: `Vì SSL/TLS yêu cầu kết nối trực tuyến hai chiều đồng thời, trong khi thư điện tử là giao tiếp một chiều lưu–và–chuyển qua các máy chủ trung gian.`
- `hint_text`: TLS chỉ bảo vệ từng chặng kết nối trực tuyến (ví dụ giữa hai MTA), không bảo vệ đầu–cuối khi thư nằm chờ trong mailbox. Do Email giao tiếp **một chiều**, bảo mật đầu–cuối phải dùng **PGP** hoặc **S/MIME**.

### Câu 7 — Lấp GAP `mmt_ch5_t05__t1` [P0]
- `target_block_id`: `mmt_ch5_t05__t1`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `FTP`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Phát biểu nào sau đây **SAI** về việc sử dụng số hiệu cổng TCP `20` trong giao thức truyền tệp **FTP**?
- `options`:
  - A. Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng `20` để truyền dữ liệu tệp.
  - B. Trong chế độ Active FTP, máy chủ dùng cổng nguồn `20` để chủ động mở kết nối dữ liệu tới cổng tạm của máy khách.
  - C. Trong chế độ Passive FTP, máy chủ mở một cổng tạm lớn hơn `1023` và thông báo qua mã `227` để máy khách kết nối tới.
  - D. Cổng `21` mới là cổng cố định phía máy chủ dùng cho kết nối điều khiển ở cả hai chế độ Active và Passive.
- `answer`: `Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng `20` để truyền dữ liệu tệp.`
- `hint_text`: Bẫy thi phổ biến: khẳng định FTP **luôn** dùng cổng 20 là SAI. Cổng `20` chỉ là cổng nguồn phía server trong **Active FTP**; ở **Passive FTP**, server dùng một cổng tạm (`> 1023`).

### Câu 8 — Lấp GAP `mmt_ch5_t05__t2` [P1]
- `target_block_id`: `mmt_ch5_t05__t2`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `FTP`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: So sánh đặc tính lưu trạng thái giữa **FTP** và **HTTP cơ bản**, nhận định nào sau đây là **ĐÚNG**?
- `options`:
  - A. FTP là giao thức có trạng thái (Stateful) vì server nhớ phiên đăng nhập và thư mục hiện hành; HTTP cơ bản là phi trạng thái (Stateless).
  - B. FTP là giao thức phi trạng thái (Stateless) nên phải gửi lại mật khẩu ở mọi lệnh tải tệp; HTTP cơ bản là giao thức có trạng thái.
  - C. Cả FTP và HTTP cơ bản đều là giao thức phi trạng thái (Stateless) và phải dùng Cookie để nhớ thư mục làm việc.
  - D. Cả FTP và HTTP cơ bản đều là giao thức có trạng thái (Stateful) duy trì sẵn trên hai kết nối TCP tách biệt.
- `answer`: `FTP là giao thức có trạng thái (Stateful) vì server nhớ phiên đăng nhập và thư mục hiện hành; HTTP cơ bản là phi trạng thái (Stateless).`
- `hint_text`: Khác với HTTP cơ bản (stateless), máy chủ FTP phải duy trì trạng thái cho từng phiên kết nối điều khiển (tài khoản đã xác thực, thư mục làm việc hiện tại) nên FTP là **Stateful**.

### Câu 9 — Lấp GAP `mmt_ch5_t06__p3` [P0]
- `target_block_id`: `mmt_ch5_t06__p3`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `DHCP`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Khi máy chủ **DHCP Server** được đặt ở một mạng con (subnet) khác với các máy khách, thành phần nào trên Router biên giúp máy khách vẫn nhận được địa chỉ IP động và cơ chế hoạt động là gì?
- `options`:
  - A. DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server.
  - B. ARP Proxy; tự động cấp phát trực tiếp địa chỉ IP tĩnh cho mọi máy khách mà không cần liên hệ DHCP Server.
  - C. DNS Resolver; đổi gói DHCP Discover thành truy vấn DNS qua TCP cổng 53 để xin địa chỉ IP từ mạng khác.
  - D. NAT Gateway; chuyển gói DHCP Broadcast thành gói Multicast phát tràn qua mọi router trên Internet.
- `answer`: `DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server.`
- `hint_text`: Mặc định Router chặn gói Broadcast (`255.255.255.255`). Để máy khách xin được IP từ DHCP Server nằm ở subnet khác, Router biên phải bật **DHCP Relay Agent** để bọc và chuyển tiếp yêu cầu dưới dạng **Unicast** (ghi kèm trường `giaddr`).

### Câu 10 — Lấp GAP `mmt_ch5_t06__t2` [P0]
- `target_block_id`: `mmt_ch5_t06__t2`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `DHCP`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Khi một máy trạm mới khởi động gửi bản tin `DHCPDISCOVER` và nhận lại `DHCPOFFER` trong mạng LAN, cặp **(Cổng nguồn, Cổng đích)** UDP của hai bản tin này lần lượt là gì?
- `options`:
  - A. Discover: nguồn `68`, đích `67`; Offer: nguồn `67`, đích `68`.
  - B. Discover: nguồn `67`, đích `68`; Offer: nguồn `68`, đích `67`.
  - C. Discover: nguồn `67`, đích `67`; Offer: nguồn `68`, đích `68`.
  - D. Discover: nguồn `53`, đích `67`; Offer: nguồn `67`, đích `53`.
- `answer`: `Discover: nguồn `68`, đích `67`; Offer: nguồn `67`, đích `68`.`
- `hint_text`: Tránh bẫy đảo cổng DHCP: **Server luôn dùng cổng UDP 67**, **Client luôn dùng cổng UDP 68**. Vì vậy bản tin đi từ Client $\rightarrow$ Server (`Discover`/`Request`) có Src=68, Dst=67; chiều ngược lại (`Offer`/`ACK`) có Src=67, Dst=68.

### Câu 11 — Lấp GAP `mmt_ch5_t06__p7` [P1]
- `target_block_id`: `mmt_ch5_t06__p7`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `DHCP`
- `difficulty`: `medium`
- `q_type`: `packet_analysis`
- `question`: Trong bước thứ 3 (`DHCPREQUEST`) của quy trình cấp phát IP lần đầu `DORA`, sau khi máy khách đã nhận được IP đề nghị trong `DHCPOFFER`, địa chỉ **IP nguồn** và **IP đích** của gói `DHCPREQUEST` vẫn là gì?
- `options`:
  - A. IP nguồn: `0.0.0.0`; IP đích: `255.255.255.255` (kèm Server ID đã chọn).
  - B. IP nguồn: địa chỉ IP vừa được đề nghị; IP đích: địa chỉ IP của DHCP Server.
  - C. IP nguồn: `127.0.0.1`; IP đích: `255.255.255.255`.
  - D. IP nguồn: `0.0.0.0`; IP đích: địa chỉ Default Gateway của mạng LAN.
- `answer`: `IP nguồn: `0.0.0.0`; IP đích: `255.255.255.255` (kèm Server ID đã chọn).`
- `hint_text`: Ở bước 3 (`DHCPREQUEST`), máy khách chưa nhận được `DHCPACK` xác nhận cuối cùng nên chưa chính thức sử dụng IP mới (vẫn để Src IP = `0.0.0.0`) và vẫn gửi Broadcast (`255.255.255.255`) để các DHCP Server khác thu hồi IP đã chào.

### Câu 12 — Lấp GAP `mmt_ch5_t06__t3` [P1]
- `target_block_id`: `mmt_ch5_t06__t3`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `DHCP`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Khi phân tích gói tin `DHCPDISCOVER` trên Wireshark, hai địa chỉ quảng bá `FF:FF:FF:FF:FF:FF` và `255.255.255.255` lần lượt nằm ở tiêu đề của những tầng nào?
- `options`:
  - A. `FF:FF:FF:FF:FF:FF` là MAC đích ở Tầng 2 (Ethernet); `255.255.255.255` là IP đích ở Tầng 3 (IPv4).
  - B. `FF:FF:FF:FF:FF:FF` là IP đích ở Tầng 3 (IPv4); `255.255.255.255` là MAC đích ở Tầng 2 (Ethernet).
  - C. Cả hai địa chỉ đều nằm trong tiêu đề UDP ở Tầng 4 để định danh cổng 67 và cổng 68.
  - D. `FF:FF:FF:FF:FF:FF` là địa chỉ IPv6 Broadcast; `255.255.255.255` là địa chỉ cổng mặc định.
- `answer`: ``FF:FF:FF:FF:FF:FF` là MAC đích ở Tầng 2 (Ethernet); `255.255.255.255` là IP đích ở Tầng 3 (IPv4).`
- `hint_text`: Phân biệt rõ địa chỉ quảng bá hai tầng: `FF:FF:FF:FF:FF:FF` (48-bit hex) là địa chỉ **MAC Broadcast** ở Tầng 2, còn `255.255.255.255` (32-bit thập phân) là **Limited Broadcast IPv4** ở Tầng 3.

### Câu 13 — Lấp GAP `mmt_ch5_t06__t5` & `t6` [P1]
- `target_block_id`: `mmt_ch5_t06__t5`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `DHCP`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: So sánh ba giao thức **RARP**, **BOOTP** và **DHCP**, phát biểu nào sau đây là **CHÍNH XÁC**?
- `options`:
  - A. RARP hoạt động ở tầng 2 nên không đi qua router; BOOTP dùng UDP/relay nhưng chủ yếu cấp tĩnh; DHCP bổ sung cấp phát động theo thời hạn thuê (lease).
  - B. RARP dùng UDP nên đi qua được router; BOOTP cấp phát động theo thời hạn thuê (lease); DHCP chỉ dùng để ánh xạ tĩnh MAC sang IP trong LAN.
  - C. Cả RARP và BOOTP đều hoạt động thuần ở tầng 2 không qua được router; chỉ DHCP mới sử dụng giao thức UDP cổng 67/68.
  - D. BOOTP và DHCP đều không hỗ trợ relay agent qua router; RARP là phiên bản cải tiến mới nhất thay thế cho DHCP.
- `answer`: `RARP hoạt động ở tầng 2 nên không đi qua router; BOOTP dùng UDP/relay nhưng chủ yếu cấp tĩnh; DHCP bổ sung cấp phát động theo thời hạn thuê (lease).`
- `hint_text`: Tránh hai bẫy tiến hóa: (1) **RARP** chạy ở tầng 2 nên bị giới hạn trong LAN, không qua router; (2) **BOOTP** chạy trên UDP/relay nhưng cấp theo bảng ánh xạ tĩnh, còn cấp phát động theo **lease** là cải tiến cốt lõi của **DHCP**.

### Câu 14 — Lấp GAP `mmt_ch5_t07__t2` [P0]
- `target_block_id`: `mmt_ch5_t07__t2`
- `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
- `topic`: `TELNET và SSH`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Một quản trị viên dùng **SFTP** để tải tệp cấu hình lên máy chủ Linux từ xa. Tường lửa cần mở cổng TCP mặc định nào để kết nối SFTP hoạt động?
- `options`:
  - A. Cổng `22` (chạy bên trong kênh mã hóa của SSH).
  - B. Cổng `21` và cổng `20` (chạy trên giao thức FTP truyền thống).
  - C. Cổng `23` (chạy trên giao thức TELNET từ xa).
  - D. Cổng `69` (chạy trên giao thức truyền tệp nhẹ TFTP).
- `answer`: `Cổng `22` (chạy bên trong kênh mã hóa của SSH).`
- `hint_text`: Bẫy thi rất dễ mắc: dù tên có chữ FTP, **SFTP** (SSH File Transfer Protocol) không liên quan đến FTP cổng 21 mà chạy như một kênh con bên trong kết nối mã hóa **SSH (TCP cổng 22)**.

---

## Phần 5: Kết luận & Điểm Chất lượng Chương 2

| Tiêu chí đánh giá | Điểm (0–10) | Nhận xét trọng tâm |
| :--- | :---: | :--- |
| **1. Độ phủ lý thuyết** | **8.0 / 10** | Phủ 93/112 block (83,0%), phần tính toán RTT HTTP, P2P/CS, Proxy Cache và DNS rất dày dặn. Tuy nhiên còn **8 GAP P0** là các bẫy thi cực hay ra (Relay Agent, đảo cổng DHCP 67/68, SFTP cổng 22, HTTPS bất đối xứng vs đối xứng, đảo octet `in-addr.arpa`, `MAIL FROM:` vs `From:`, cổng 20 FTP). |
| **2. Độ chính xác đáp án** | **9.7 / 10** | 312/312 câu đúng đáp án học thuật; trừ điểm nhẹ do lỗi mất thẻ hiển thị `<CRLF>` ở 2 câu SMTP (`6c758fd6`, `4916b40b`) và mất `<OPTION>` ở lý thuyết TELNET, cùng 9 câu MR bị gắn lệch block khỏi câu ĐD. |
| **3. Chất lượng câu nhiễu & câu mở rộng** | **7.8 / 10** | Câu nhiễu Chương 2 chặt chẽ hơn Chương 1 (độ dài cân đối, giàu tình huống thực tế). Điểm trừ chính là tình trạng **trùng lặp cụm MR** quá dày ở 2 cụm HTTP (`20024f8c` có 6 MR đều hỏi `HEAD`, `2ea0a7a6` có 7 MR đều hỏi Cookie) và 3 câu ĐD lặp ở DHCP DORA. |

### 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương 2:
1. **Nạp ngay 14 câu hỏi mới ở Phần 4** để lấp kín toàn bộ 8 block GAP **P0** và các block **P1** trọng tâm (đưa độ phủ Chương 2 từ 83,0% lên ~97%).
2. **Gắn neo cho 7 câu chưa gắn neo (Phần 3) và điều chỉnh lại neo cho 9 câu MR bị lệch block (Phần 2)** (như chuyển `2d0d4d15` về `mmt_ch5_t06__p3`, `b3d15e87`/`6c6981e4` về `mmt_ch5_t06__p8`, `9e3927a1` về `mmt_ch5_t02__p13`).
3. **Sửa lỗi hiển thị thẻ `<CRLF>` / `<OPTION>`** bằng cú pháp code inline `` `<CRLF>.<CRLF>` `` và **tinh gọn các cụm MR trùng lặp** tại `20024f8c` (HTTP `HEAD`) và `2ea0a7a6` (HTTP Cookie).