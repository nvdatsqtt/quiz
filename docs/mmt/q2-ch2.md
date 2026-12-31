# TỔNG KIỂM ĐỊNH & CHUẨN HÓA CHƯƠNG 2 (CHUẨN THI 40 PHÚT)

**Chủ đề 5: Tầng Ứng dụng & Lập trình Socket** (`mmt_ch5`)

* **Nguồn chân lý ưu tiên:** (1) Hướng dẫn ôn thi của Giảng viên (`transcript_huong_dan_on_thi_mmt` & `Thống kê mục ôn tập`) $\rightarrow$ (2) Giáo trình `MMT.pdf` (Ch.7: Tầng Ứng dụng) $\rightarrow$ (3) Ngân hàng hiện có (`02_chuong_2_qa_mapping.md`: 312 câu).
* **Định mức đề thi:** 40 câu / 40 phút $\Rightarrow$ Chương 2 chiếm **\~8 câu (20%)**, tập trung vào **ánh xạ Giao thức – Port – TCP/UDP**, nguyên lý cơ bản **HTTP/HTTPS, DNS, SMTP/POP3/IMAP, FTP, DHCP (DORA), SSH**, và các bài toán tính nhanh 30–60 giây.

---

## Phần 1: Phân tầng Phạm vi 7 Chuyên đề Chương 2 (CORE / TEXTBOOK / OUT-OF-SCOPE)

| Chuyên đề | Tầng `[CORE]` (Trọng tâm thầy nhấn mạnh — Ưu tiên ra đề) | Tầng `[TEXTBOOK]` (Có trong `MMT.pdf` — Chỉ giữ 1–2 câu ĐD phòng quét rộng) | Tầng `[OUT-OF-SCOPE]` (Nên ẩn / gắn cờ tham khảo khỏi đề thi thử 40 phút) |
| :--- | :--- | :--- | :--- |
| **2.1 Kiến trúc ứng dụng** | **Ánh xạ Giao thức – Port – TCP/UDP** (HTTP 80, HTTPS 443, FTP 21/20, SSH 22, TELNET 23, SMTP 25, DNS 53, DHCP 67/68, POP3 110, IMAP4 143); Client–Server vs P2P; bài toán thời gian phân phối tệp CS vs P2P. | Phân biệt tiến trình qua Destination Port (`p1`). | **`mmt_ch5_t01__p6`, `t4`** (`6764e260`, `6008fa3d`, `cccdd900`): **Redis** (kho dữ liệu RAM) — ngoài giáo trình `MMT.pdf`. |
| **2.2 Web và HTTP** | **HTTP (TCP 80)** phi trạng thái, **Cookie (4 thành phần)**, **GET / POST / HEAD**, Persistent vs Non-persistent (tính nhanh RTT), mã trạng thái (`200, 301, 304, 401/403, 404, 500`), **HTTPS (443, bất đối xứng trao đổi khóa phiên + đối xứng truyền dữ liệu)**, luồng tổng hợp từ gõ URL đến nhận Web. | Đủ 8 phương thức HTTP (Bảng 7.1 `MMT.pdf`), Conditional GET (`304`), Proxy Cache $(1-h)\lambda L$, HTTP/2 vs HTTP/3, Entity/Request Headers. | **`mmt_ch5_t02__p8`** (`5a14b4d0`, `8da7a7b1`): **Postman**; **`mmt_ch5_t02__p15`**: **REST vs GraphQL** — ngoài giáo trình `MMT.pdf`. |
| **2.3 DNS** | Cấu trúc cây phân cấp (Root $\rightarrow$ TLD $\rightarrow$ Authoritative), **Phân giải đệ quy vs lặp**, **các bản ghi RR (`A, AAAA, MX, CNAME, NS, PTR`)**, phân giải ngược `in-addr.arpa` (đảo 4 octet), DNS Cache/TTL, UDP vs TCP cổng 53 (`TC = 1`, Zone Transfer). | Cấu trúc Header DNS 12 byte, FQDN vs PQDN, Glue Record, DDNS, Registrar vs Registry. | *(Không có)* |
| **2.4 Thư điện tử (Mail)** | Kiến trúc **UA / MTA / MAA**; **SMTP (TCP 25, đẩy)** vs **POP3 (110) / IMAP4 (143) (kéo)**; **MIME** (mở rộng ASCII 7-bit); **chuỗi lệnh & mã phản hồi SMTP** (`220, HELO, MAIL FROM, RCPT TO, DATA/354, ., 250, QUIT/221`); **bẫy `MAIL FROM:` vs `From:`**; Mailbox vs Spool/Queue. | **Bảo mật Email PGP / S/MIME** (`MMT.pdf` Mục 7.9.2: giao tiếp 1 chiều không dùng trực tiếp SSL/TLS, 3 ứng dụng PGP, cặp khóa ký/mã hóa); Mailing list; POP3 3 giai đoạn (`DELE`/`QUIT`). | *(Không có)* |
| **2.5 FTP** | Điều khiển **ngoài băng** (2 kết nối TCP: Control `21`, Data `20` ở Active / cổng tạm ở Passive); **Stateful**; **Active vs Passive** qua NAT/Firewall; lệnh `RETR`/`STOR`. | Chuỗi mã đáp ứng FTP (`220, 331, 230, 150, 221`); cấu trúc File/Record/Page & chế độ Stream/Block/Compressed. | *(Không có)* |
| **2.6 DHCP** | **UDP cổng 67 (Server) / 68 (Client)**; **4 bước DORA** (`0.0.0.0` $\rightarrow$ `255.255.255.255` & MAC `FF:FF:FF:FF:FF:FF`); 4 thông số cấp phát (IP, Mask, Gateway, DNS); **DHCP Relay Agent**; mốc gia hạn Lease $T_1 = 50\%$ (Unicast) & $T_2 = 87{,}5\%$ (Broadcast). | Tiến hóa RARP (L2) $\rightarrow$ BOOTP (tĩnh) $\rightarrow$ DHCP (động theo lease). | *(Không có)* |
| **2.7 TELNET và SSH** | **TELNET (TCP 23, bản rõ)** vs **SSH (TCP 22, mã hóa toàn bộ phiên)**; **SFTP/SCP** chạy trên SSH cổng 22 (không phải FTP cổng 21). | NVT trong TELNET; đàm phán `IAC DO/WILL`; 3 giao thức con SSH-2 (`SSH-TRANS, SSH-AUTH, SSH-CONN`); SNMP (`UDP 161/162`) & TFTP (`UDP 69`). | *(Không có)* |

---

## Phần 2: Khử Trùng Lặp, Sửa Lỗi & Chuẩn hóa Ngân hàng Hiện có (Chương 2)

### A. Danh sách Khử Trùng Lặp (Xóa 21 câu · Gộp 13 ĐD → MR)

| Chuyên đề | Cụm trùng lặp (`id8`) | Mức độ | Hành động chuẩn hóa |
| :--- | :--- | :---: | :--- |
| 2.2 | `20024f8c` (ĐD) + 6 MR (`285ab50b`, `5491e89a`, `6198bee4`, `7f448dab`, `8dcb04f6`, `be11520e`) | Phình MR (`HEAD`) | **GIỮ** `20024f8c` + 2 MR (`5491e89a`, `6198bee4`); **XÓA** 4 MR lặp (`285ab50b`, `7f448dab`, `8dcb04f6`, `be11520e`). |
| 2.2 | `2ea0a7a6` (ĐD) + 7 MR (`2dc62471`, `5fdf8b54`, `7dc8d9a3`, `e8e9234b`, `ec2e80ae`, `f2c86125`, `f5b73290`) | Phình MR (Cookie) | **GIỮ** `2ea0a7a6` + 3 MR đa dạng (`e8e9234b`, `ec2e80ae`, `2dc62471`); **XÓA** 4 MR lặp (`5fdf8b54`, `7dc8d9a3`, `f2c86125`, `f5b73290`). |
| 2.2 | `1957fd52` (ĐD), `20eb5b50` (ĐD) | Trùng ĐD (3 RTT) | **GIỮ** `1957fd52`; **GỘP** `20eb5b50` thành MR. |
| 2.2 | `ad3cc11d` (ĐD), `fc0877c5` (ĐD) | Trùng ĐD ($2(1+k)$ RTT) | **GIỮ** `ad3cc11d`; **GỘP** `fc0877c5` thành MR. |
| 2.3 | `20128343` (ĐD), `52d7b32b` (ĐD) | Trùng ĐD (Root→TLD→Auth) | **GIỮ** `20128343`; **GỘP** `52d7b32b` thành MR. |
| 2.3 | `168cc213` (ĐD), `2b74b3bd` (ĐD), `ee6a40d3` (ĐD) | Trùng ĐD (RR cơ bản) | **GIỮ** `168cc213`; **GỘP** `2b74b3bd` thành MR; **XÓA** `ee6a40d3`. |
| 2.3 | `5d69c01a` (ĐD), `e793bc59` (ĐD chưa neo) | Trùng ĐD (`PTR`) | **GIỮ** `e793bc59` (có `in-addr.arpa`); **GỘP** `5d69c01a` thành MR. |
| 2.4 | `6c758fd6` (ĐD), `4916b40b` (ĐD) | Trùng 100% (`354` → `.`) | **GIỮ** `6c758fd6` (sửa hiển thị `<CRLF>.<CRLF>`); **XÓA** `4916b40b`. |
| 2.4 | `5f5078d0` (ĐD), `7f126b20` (ĐD), `ab22ee55` (ĐD) | Trùng ĐD (`MIME`) | **GIỮ** `5f5078d0` + MR `93b5016a`; **GỘP** `7f126b20` thành MR; **XÓA** `ab22ee55`. |
| 2.4 | `02541f91` (ĐD), `762937a9` (ĐD) + 6 MR rải rác (`4c3178fd`, `1db970f7`, `3a5728b5`, `060e9197`, `ed33bd59`, `42e1354a`) | Phình MR (`IMAP`) | **GIỮ** `02541f91` + `d3b1db39` (MR); **GỘP** `762937a9` thành MR; **XÓA** 5 MR lặp (`1db970f7`, `3a5728b5`, `060e9197`, `ed33bd59`, `42e1354a`). |
| 2.4 | `965e129f` (ĐD), `cca25b44` (ĐD) | Trùng ĐD (Push/Pull) | **GIỮ** `cca25b44`; **GỘP** `965e129f` thành MR. |
| 2.5 | `ca94f3f5` (ĐD), `fa5f815e` (ĐD) | Trùng 100% (Out-of-band) | **GIỮ** `ca94f3f5` + MR `be6907d0`; **XÓA** `fa5f815e`. |
| 2.5 | `0da8fc71` (ĐD), `905fee27` (ĐD) | Trùng ĐD (Passive FTP) | **GIỮ** `905fee27` + MR `3fa983fa`; **GỘP** `0da8fc71` thành MR. |
| 2.5 | `215b07b4` (ĐD), `a9349aea` (ĐD), `894fe9b0` (MR) | Trùng `RETR`/`STOR` | **GIỮ** `215b07b4` + `a9349aea` (MR); **XÓA** `894fe9b0`. |
| 2.6 | `213f3058` (ĐD), `d1ddeb1f` (ĐD), `795bcc61` (ĐD) | Trùng ĐD (DORA + 67/68) | **GIỮ** `213f3058`; **GỘP** `d1ddeb1f` thành MR; **XÓA** `795bcc61` (giữ MR `2d0d4d15` về `p3`). |
| 2.6 | `02c8a554` (ĐD), `a4338333` (ĐD), `e3f6d4f8` (ĐD) | Trùng ĐD (Discover IP) | **GIỮ** `02c8a554`; **GỘP** `a4338333` thành MR; **XÓA** `e3f6d4f8` (giữ MR `9e99547d`). |
| 2.6 | `e46b4f38` (ĐD), `6ea6af85` (MR), `9fb17b8b` (MR), `f233927f` (MR) | Phình MR (Request Broadcast) | **GIỮ** `e46b4f38` + `2e141b42`; **XÓA** 3 MR lặp (`6ea6af85`, `9fb17b8b`, `f233927f`). |
| 2.7 | `577f573a` (ĐD), `71106e1a` (ĐD) | Trùng ĐD (SSH vs TELNET) | **GIỮ** `71106e1a`; **GỘP** `577f573a` thành MR. |

### B. Sửa lỗi hiển thị, Gắn lại `block_id`, Gán neo 7 câu & Cờ `[OUT-OF-SCOPE]`

| `id8` / Block | Hành động sửa cụ thể |
| :--- | :--- |
| `6c758fd6`, `mmt_ch5_t04__p6/p7`, `mmt_ch5_t07__f1/p5` | Sửa lỗi mất thẻ HTML: bọc `` `<CRLF>.<CRLF>` `` và `` `IAC DO/DONT <OPTION>` `` trong dấu backtick. |
| `03bf8010`, `b8f5a542`, `e793bc59` | Gắn neo lần lượt: `mmt_ch5_t03__p2/t1`, `mmt_ch5_t03__p4/t2`, `mmt_ch5_t03__p3/f1`. |
| `b48092ec`, `aca5b1a4`, `b44122ef`, `374151d2` | Gắn neo lần lượt: `mmt_ch5_t04__p3/t2`, `mmt_ch5_t05__f1/t1`, `mmt_ch5_t06__p1`, `mmt_ch5_t07__p3/t2`. |
| `9e3927a1`, `16d1564c`, `1e480613`, `2d0d4d15`, `b3d15e87` | Điều chỉnh neo bị lệch: `9e3927a1` $\rightarrow$ `t02__p13`; `16d1564c` $\rightarrow$ `t03__p11`; `1e480613` $\rightarrow$ `t03__p3`; `2d0d4d15` $\rightarrow$ `t06__p3`; `b3d15e87` $\rightarrow$ `t06__p8` (xóa `6c6981e4` trùng). |
| `6764e260`, `6008fa3d`, `cccdd900`, `5a14b4d0`, `8da7a7b1` | Gắn cờ **`[OUT-OF-SCOPE]`** (Redis, Postman — không trộn vào đề thi thử 40 phút). |

---

## Phần 3: Bổ sung Câu hỏi Mới — Làm sâu Chuyên đề Mail (2.4) & Lấp GAP `[CORE]` (12 câu)

### Câu 1 `[CORE]` — `mmt_ch5_t02__t8` (Bẫy mã hóa HTTPS)
* `target_block_id`: `mmt_ch5_t02__t8`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Web và HTTP`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Trong giao thức **HTTPS** (cổng 443), vai trò của mật mã khóa công khai (bất đối xứng) và mật mã khóa đối xứng được kết hợp như thế nào?
* `options`:
  * A. Bất đối xứng dùng để xác thực chứng chỉ và trao đổi khóa phiên; đối xứng dùng để mã hóa toàn bộ dữ liệu trang Web.
  * B. Bất đối xứng dùng để mã hóa toàn bộ nội dung trang Web; đối xứng chỉ dùng để kiểm tra chữ ký của CA.
  * C. Đối xứng dùng để xác thực máy chủ qua CA; bất đối xứng dùng để mã hóa dữ liệu phiên cho tốc độ cao.
  * D. HTTPS chỉ dùng duy nhất mật mã bất đối xứng RSA cho cả bước bắt tay lẫn bước truyền tải dữ liệu HTTP.
* `answer`: `Bất đối xứng dùng để xác thực chứng chỉ và trao đổi khóa phiên; đối xứng dùng để mã hóa toàn bộ dữ liệu trang Web.`
* `hint_text`: Mật mã bất đối xứng rất chậm nên chỉ dùng ở pha bắt tay để xác thực và trao đổi khóa phiên; dữ liệu phiên được mã hóa bằng khóa đối xứng (như AES) để đảm bảo hiệu năng.

### Câu 2 `[CORE]` — `mmt_ch5_t02__t6` (Bẫy tính lưu lượng Proxy Cache)
* `target_block_id`: `mmt_ch5_t02__t6`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Web và HTTP`
* `difficulty`: `hard`
* `q_type`: `trap`
* `question`: Một mạng LAN dùng Proxy Cache có tỉ lệ trúng đệm $h = 0{,}4$. Biết tổng lưu lượng yêu cầu Web gốc là $\lambda L = 10\text{ Mbps}$. Lưu lượng đi qua **đường truyền ra Internet** và lưu lượng phục vụ **trong mạng LAN** lần lượt là bao nhiêu?
* `options`:
  * A. Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $10\text{ Mbps}$.
  * B. Ra Internet: $4\text{ Mbps}$; trong mạng LAN: $6\text{ Mbps}$.
  * C. Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $4\text{ Mbps}$.
  * D. Ra Internet: $10\text{ Mbps}$; trong mạng LAN: $4\text{ Mbps}$.
* `answer`: `Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $10\text{ Mbps}$.`
* `hint_text`: Chỉ phần trượt đệm $(1-h)\lambda L = 0{,}6 \times 10 = 6\text{ Mbps}$ đi ra Internet, nhưng cả phần trúng đệm lẫn trượt đệm đều phải truyền từ Proxy về máy trạm trong LAN ($10\text{ Mbps}$).

### Câu 3 `[CORE]` — `mmt_ch5_t03__t1` (Bẫy phân giải ngược `in-addr.arpa`)
* `target_block_id`: `mmt_ch5_t03__t1`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `DNS`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Để thực hiện **phân giải ngược (Reverse DNS)** bằng bản ghi `PTR` cho địa chỉ IPv4 `203.113.15.8`, truy vấn DNS phải gửi cho tên miền nào?
* `options`:
  * A. `8.15.113.203.in-addr.arpa`
  * B. `203.113.15.8.in-addr.arpa`
  * C. `8.15.113.203.ip6.arpa`
  * D. `203.113.15.8.ptr.arpa`
* `answer`: `8.15.113.203.in-addr.arpa`
* `hint_text`: Phân giải ngược IPv4 bắt buộc **đảo ngược 4 octet** (`203.113.15.8` $\rightarrow$ `8.15.113.203`) rồi gắn `.in-addr.arpa` (`.ip6.arpa` chỉ dành cho IPv6).

### Câu 4 `[CORE]` — `mmt_ch5_t04__p7` (Làm sâu Mail: Chuỗi lệnh & mã phản hồi SMTP)
* `target_block_id`: `mmt_ch5_t04__p7`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Thư điện tử`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Trong một phiên gửi thư **SMTP** tiêu chuẩn trên TCP cổng 25 (`MMT.pdf` Bảng 7.5–7.6), trình tự đúng của các lệnh do máy khách gửi đi từ lúc nhận mã `220` đến khi đóng phiên (`221`) là gì?
* `options`:
  * A. `HELO/EHLO` $\rightarrow$ `MAIL FROM:` $\rightarrow$ `RCPT TO:` $\rightarrow$ `DATA` $\rightarrow$ nội dung + `.` $\rightarrow$ `QUIT`.
  * B. `MAIL FROM:` $\rightarrow$ `HELO/EHLO` $\rightarrow$ `DATA` $\rightarrow$ `RCPT TO:` $\rightarrow$ nội dung + `.` $\rightarrow$ `QUIT`.
  * C. `USER` $\rightarrow$ `PASS` $\rightarrow$ `RETR` $\rightarrow$ `DATA` $\rightarrow$ `QUIT`.
  * D. `HELO/EHLO` $\rightarrow$ `DATA` $\rightarrow$ `MAIL FROM:` $\rightarrow$ `RCPT TO:` $\rightarrow$ `QUIT`.
* `answer`: ``HELO/EHLO` $\rightarrow$ `MAIL FROM:` $\rightarrow$ `RCPT TO:` $\rightarrow$ `DATA` $\rightarrow$ nội dung + `.` $\rightarrow$ `QUIT`.`
* `hint_text`: Chuỗi lệnh SMTP chuẩn: nhận `220` $\rightarrow$ `HELO/EHLO` (chào) $\rightarrow$ `MAIL FROM:` (người gửi) $\rightarrow$ `RCPT TO:` (người nhận, lặp lại nếu có nhiều người nhận) $\rightarrow$ `DATA` (nhận `354`) $\rightarrow$ thân thư + `<CRLF>.<CRLF>` (nhận `250`) $\rightarrow$ `QUIT` (`221`).

### Câu 5 `[CORE]` — `mmt_ch5_t04__t6` (Làm sâu Mail: Bẫy `MAIL FROM:` vs `From:`)
* `target_block_id`: `mmt_ch5_t04__t6`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Thư điện tử`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Trong giao thức **SMTP**, sự khác biệt chính xác giữa lệnh `MAIL FROM:` và trường tiêu đề `From:` là gì?
* `options`:
  * A. `MAIL FROM:` là lệnh trên phong bì SMTP để MTA định tuyến/trả thư lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc.
  * B. `From:` là lệnh điều khiển gửi trước `DATA` trên phong bì SMTP; `MAIL FROM:` là dòng tiêu đề chỉ hiển thị trong phần mềm đọc thư.
  * C. `MAIL FROM:` chỉ dùng khi kéo thư bằng POP3; `From:` chỉ dùng khi đồng bộ hộp thư bằng IMAP4.
  * D. `MAIL FROM:` và `From:` hoàn toàn giống nhau và bắt buộc phải gửi sau dấu chấm kết thúc `DATA`.
* `answer`: ``MAIL FROM:` là lệnh trên phong bì SMTP để MTA định tuyến/trả thư lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc.`
* `hint_text`: `MAIL FROM:` thuộc phong bì giao thức (SMTP envelope) trao đổi giữa các MTA trước lệnh `DATA`; còn `From:` là header bên trong bức thư hiển thị cho người dùng cuối.

### Câu 6 `[CORE]` — `mmt_ch5_t04__p7` (Làm sâu Mail: Lệnh `RSET`, `VRFY` & gửi nhiều người nhận)
* `target_block_id`: `mmt_ch5_t04__p7`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Thư điện tử`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Khi gửi cùng một bức thư tới **3 người nhận** trên cùng máy chủ đích bằng SMTP, máy khách thực hiện thế nào và lệnh `RSET` dùng để làm gì?
* `options`:
  * A. Gửi lệnh `RCPT TO:` 3 lần liên tiếp trước khi gửi `DATA` một lần; `RSET` hủy giao dịch thư hiện tại mà không đóng kết nối TCP.
  * B. Phải mở 3 kết nối TCP cổng 25 riêng biệt; `RSET` đóng ngay kết nối TCP và xóa hộp thư trên máy chủ.
  * C. Gửi lệnh `MAIL FROM:` 3 lần liên tiếp; `RSET` yêu cầu máy chủ gửi lại toàn bộ thư cũ trong mailbox.
  * D. Gửi 3 người nhận trong cùng một lệnh `HELO`; `RSET` chuyển kết nối từ SMTP sang POP3.
* `answer`: `Gửi lệnh RCPT TO: 3 lần liên tiếp trước khi gửi DATA một lần; RSET hủy giao dịch thư hiện tại mà không đóng kết nối TCP.`
* `hint_text`: SMTP cho phép lặp `RCPT TO:` nhiều lần cho các người nhận rồi chỉ truyền phần `DATA` 1 lần. Lệnh `RSET` (Reset) xóa trạng thái giao dịch thư đang dở để bắt đầu thư mới trên cùng kết nối TCP.

### Câu 7 `[TEXTBOOK]` — `mmt_ch5_t04__p8` & `t7` (Làm sâu Mail: Bảo mật PGP & cặp khóa)
* `target_block_id`: `mmt_ch5_t04__t7`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Thư điện tử`
* `difficulty`: `hard`
* `q_type`: `trap`
* `question`: Trong bảo mật thư điện tử đầu–cuối bằng **PGP** (`MMT.pdf` Mục 7.9.2), khi Alice gửi một email **vừa ký số vừa mã hóa bí mật** cho Bob, Alice sử dụng cặp khóa nào để ký và để mã hóa khóa phiên?
* `options`:
  * A. Ký số bằng **Private Key của Alice**; mã hóa khóa phiên đối xứng bằng **Public Key của Bob**.
  * B. Ký số bằng **Public Key của Bob**; mã hóa khóa phiên đối xứng bằng **Private Key của Alice**.
  * C. Ký số bằng **Public Key của Alice**; mã hóa toàn bộ nội dung thư trực tiếp bằng **Private Key của Bob**.
  * D. Dùng trực tiếp giao thức SSL/TLS hai chiều giữa máy Alice và máy Bob mà không cần cặp khóa PGP.
* `answer`: `Ký số bằng Private Key của Alice; mã hóa khóa phiên đối xứng bằng Public Key của Bob.`
* `hint_text`: Quy tắc mật mã khóa công khai trong PGP: **ký số** bằng khóa bí mật người gửi (Private Key của Alice — ai cũng kiểm chứng được bằng Public Key của Alice); **bảo mật** khóa phiên bằng khóa công khai người nhận (Public Key của Bob — chỉ Private Key của Bob giải mã được).

### Câu 8 `[CORE]` — `mmt_ch5_t04__p3` (Làm sâu Mail: Ba giai đoạn POP3 & tính năng IMAP4)
* `target_block_id`: `mmt_ch5_t04__p3`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `Thư điện tử`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Ngoài khả năng đồng bộ thư mục và trạng thái đã đọc giữa nhiều thiết bị, ưu điểm kỹ thuật nổi bật nào giúp **IMAP4** tiết kiệm băng thông hơn **POP3** khi người dùng đọc thư qua mạng chậm?
* `options`:
  * A. IMAP4 cho phép tìm kiếm ngay trên máy chủ và chỉ tải phần tiêu đề hoặc từng phần nội dung thư cần xem thay vì tải trọn bức thư.
  * B. IMAP4 truyền thư qua giao thức UDP cổng 143 không cần bắt tay TCP nên luôn nhanh hơn POP3.
  * C. IMAP4 tự động xóa mọi tệp đính kèm có kích thước lớn hơn 1 MB ngay trên máy chủ thư.
  * D. IMAP4 cho phép người dùng gửi thư trực tiếp tới máy chủ miền khác mà không cần dùng SMTP.
* `answer`: `IMAP4 cho phép tìm kiếm ngay trên máy chủ và chỉ tải phần tiêu đề hoặc từng phần nội dung thư cần xem thay vì tải trọn bức thư.`
* `hint_text`: IMAP4 hỗ trợ xử lý phía máy chủ (server-side search) và tải từng phần (partial fetch — chỉ tải header hoặc phần văn bản trước khi tải tệp đính kèm lớn).

### Câu 9 `[CORE]` — `mmt_ch5_t05__t1` (Bẫy cổng 20 trong FTP)
* `target_block_id`: `mmt_ch5_t05__t1`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `FTP`
* `difficulty`: `medium`
* `q_type`: `trap`
* `question`: Phát biểu nào sau đây **SAI** về việc sử dụng số hiệu cổng TCP `20` trong giao thức truyền tệp **FTP**?
* `options`:
  * A. Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng `20` để truyền dữ liệu tệp.
  * B. Trong chế độ Active FTP, máy chủ dùng cổng nguồn `20` để chủ động mở kết nối dữ liệu tới cổng tạm của máy khách.
  * C. Trong chế độ Passive FTP, máy chủ mở một cổng tạm lớn hơn `1023` và thông báo qua mã `227` để máy khách kết nối tới.
  * D. Cổng `21` là cổng cố định phía máy chủ dùng cho kết nối điều khiển ở cả hai chế độ Active và Passive.
* `answer`: `Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng 20 để truyền dữ liệu tệp.`
* `hint_text`: Cổng `20` chỉ là cổng nguồn phía server trong **Active FTP**; ở **Passive FTP**, server dùng cổng tạm (`> 1023`).

### Câu 10 `[CORE]` — `mmt_ch5_t06__p3` (DHCP Relay Agent qua Router)
* `target_block_id`: `mmt_ch5_t06__p3`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `DHCP`
* `difficulty`: `medium`
* `q_type`: `theory`
* `question`: Khi **DHCP Server** được đặt ở một mạng con khác với các máy khách, thành phần nào trên Router biên giúp máy khách vẫn xin được địa chỉ IP động và cơ chế hoạt động là gì?
* `options`:
  * A. DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server.
  * B. ARP Proxy; tự động cấp phát trực tiếp địa chỉ IP tĩnh cho mọi máy khách mà không cần DHCP Server.
  * C. DNS Resolver; đổi gói DHCP Discover thành truy vấn DNS qua TCP cổng 53 để xin IP từ mạng khác.
  * D. NAT Gateway; chuyển gói DHCP Broadcast thành gói Multicast phát tràn qua mọi router trên Internet.
* `answer`: `DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server.`
* `hint_text`: Mặc định Router chặn gói Broadcast (`255.255.255.255`), nên Router biên cần bật **DHCP Relay Agent** để chuyển tiếp yêu cầu dưới dạng **Unicast** (kèm `giaddr`) tới DHCP Server ở subnet khác.

### Câu 11 `[CORE]` — `mmt_ch5_t06__t2` (Bẫy đảo cổng DHCP 67/68)
* `target_block_id`: `mmt_ch5_t06__t2`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `DHCP`
* `difficulty`: `easy`
* `q_type`: `trap`
* `question`: Khi một máy trạm mới khởi động gửi `DHCPDISCOVER` và nhận lại `DHCPOFFER`, cặp **(Cổng nguồn, Cổng đích)** UDP của hai bản tin này lần lượt là gì?
* `options`:
  * A. Discover: nguồn `68`, đích `67`; Offer: nguồn `67`, đích `68`.
  * B. Discover: nguồn `67`, đích `68`; Offer: nguồn `68`, đích `67`.
  * C. Discover: nguồn `67`, đích `67`; Offer: nguồn `68`, đích `68`.
  * D. Discover: nguồn `53`, đích `67`; Offer: nguồn `67`, đích `53`.
* `answer`: `Discover: nguồn 68, đích 67; Offer: nguồn 67, đích 68.`
* `hint_text`: Server luôn dùng **UDP 67**, Client luôn dùng **UDP 68**. Vì vậy Discover (Client $\rightarrow$ Server) là `68 → 67`, Offer (Server $\rightarrow$ Client) là `67 → 68`.

### Câu 12 `[CORE]` — `mmt_ch5_t07__t2` (Bẫy SFTP chạy trên SSH cổng 22)
* `target_block_id`: `mmt_ch5_t07__t2`
* `chapter`: `Chủ đề 5: Tầng Ứng dụng & Lập trình Socket`
* `topic`: `TELNET và SSH`
* `difficulty`: `easy`
* `q_type`: `trap`
* `question`: Một quản trị viên dùng **SFTP** để tải tệp cấu hình lên máy chủ từ xa. Tường lửa cần mở cổng TCP mặc định nào để kết nối SFTP hoạt động?
* `options`:
  * A. Cổng `22` (chạy bên trong kênh mã hóa của SSH).
  * B. Cổng `21` và cổng `20` (chạy trên giao thức FTP truyền thống).
  * C. Cổng `23` (chạy trên giao thức TELNET từ xa).
  * D. Cổng `69` (chạy trên giao thức truyền tệp nhẹ TFTP).
* `answer`: `Cổng 22 (chạy bên trong kênh mã hóa của SSH).`
* `hint_text`: Dù tên có chữ FTP, **SFTP** chạy hoàn toàn bên trong kết nối mã hóa **SSH (TCP cổng 22)**, không dùng cổng 21/20 của FTP.