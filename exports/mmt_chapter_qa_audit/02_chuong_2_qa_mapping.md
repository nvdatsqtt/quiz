# CHƯƠNG 2: Chủ đề 5: Tầng Ứng dụng & Lập trình Socket

- **Thời điểm xuất:** `2026-12-31 11:49:22`
- **Môn học:** Mạng Máy tính · **`chapter_id`:** `mmt_ch5`
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 7 sách `MMT.pdf` (Tầng Ứng dụng)
- **Độ phủ block lý thuyết:** **111/112** block có câu hỏi · **1 block GAP (0 câu hỏi)**
- **Quy mô câu hỏi của chương:** **321 câu** (**133** `[ĐẠI DIỆN]` + **188** `[MỞ RỘNG]`) · Đã gắn neo: **321** · **Chưa gắn neo: 0**

> **Quy ước đọc tệp:** Mỗi câu hỏi xuất hiện đầy đủ 1 lần (ở block đầu tiên nó gắn tới) kèm phương án, đáp án đúng (`✅`), giải thích và metadata. Nếu câu hỏi gắn vào thêm block khác trong cùng chương, tệp ghi 1 dòng tham chiếu chéo `↪ Xem đầy đủ tại [anchor]` để tránh lặp nhưng vẫn bảo toàn 100% ánh xạ.

## Tổng quan độ phủ câu hỏi theo Chuyên đề

| Mã | Chuyên đề | Block có câu / Tổng | Mã neo GAP (0 câu) | Câu ĐD | Câu MR | Chưa gắn neo |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| 2.1 | Kiến trúc ứng dụng | 11/11 | — | 11 | 14 | 0 |
| 2.2 | Web và HTTP | 26/27 | `p15` | 37 | 56 | 0 |
| 2.3 | DNS | 17/17 | — | 28 | 49 | 0 |
| 2.4 | Thư điện tử | 16/16 | — | 21 | 22 | 0 |
| 2.5 | FTP | 12/12 | — | 12 | 17 | 0 |
| 2.6 | DHCP | 15/15 | — | 15 | 21 | 0 |
| 2.7 | TELNET và SSH | 14/14 | — | 9 | 9 | 0 |

---

## 2.1. Kiến trúc ứng dụng

- **`topic_id`:** `mmt_ch5_t01` · **`topic` (tên chuẩn DB):** `Kiến trúc ứng dụng` · **Blocks:** 11

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t01__f1` (2 đại diện + 4 mở rộng)

| Mô hình phân phối tệp $F$ tới $N$ máy | Công thức thời gian tối thiểu |
| --- | --- |
| Client–Server | $D_{CS} \ge \max\left(\frac{NF}{u_s},\; \frac{F}{d_{min}}\right)$ |
| P2P | $D_{P2P} \ge \max\left(\frac{F}{u_s},\; \frac{F}{d_{min}},\; \frac{NF}{u_s + \sum u_i}\right)$ |

- `[ĐẠI DIỆN]` (id:`f875cc42` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Tệp F = 15 MB (1 MB = 8 Mb) phân phối tới N = 10 máy theo P2P. Máy chủ tải lên 30 Mbps, mỗi máy tải xuống 10 Mbps và tải lên 2 Mbps. Thời gian phân phối tối thiểu là bao nhiêu?
  - A. $40\text{ s}$, bằng thời gian máy chủ gửi riêng một bản tệp cho mỗi máy.
  - B. $4\text{ s}$, chỉ tính thời gian máy chủ đưa một bản tệp vào hệ thống.
  - C. $12\text{ s}$, chỉ tính thời gian một peer tải toàn bộ tệp ở 10 Mbps.
  - D. $24\text{ s}$, do tổng dữ liệu 10 bản tệp chia cho tổng tải lên 50 Mbps. ✅
  - *Giải thích:* Đáp án đúng: Đúng: $F=120\text{ Mbit}$ và $\sum u_i=10\times2=20\text{ Mbps}$, nên $D_{P2P}\ge\max\left(4,\,12,\,\frac{10\times120}{30+20}\right)=24\text{ s}$.
  - `[MỞ RỘNG của f875cc42]` (id:`c721ef9e` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Tệp F = 30 MB (1 MB = 8 Mb) phân phối tới N = 8 máy theo P2P. Máy chủ tải lên 60 Mbps, mỗi máy tải xuống 12 Mbps và tải lên 5 Mbps. Thời gian phân phối tối thiểu là bao nhiêu?
    - A. $4\text{ s}$, chỉ tính thời gian máy chủ đưa một bản tệp vào hệ thống.
    - B. $20\text{ s}$, do một peer tải toàn bộ tệp ở tốc độ tải xuống 12 Mbps. ✅
    - C. $19{,}2\text{ s}$, do tổng dữ liệu 8 bản tệp chia cho tổng tải lên 100 Mbps.
    - D. $32\text{ s}$, bằng thời gian máy chủ gửi riêng một bản tệp cho mỗi máy.
    - *Giải thích:* Đáp án đúng: Đúng: cận tải xuống $F/d_{\min}=240/12=20\text{ s}$ là lớn nhất trong ba cận dưới.
  - `[MỞ RỘNG của f875cc42]` (id:`c7c9ced1` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Tệp F = 25 MB (1 MB = 8 Mb) phân phối tới N = 12 máy theo P2P. Máy chủ tải lên 50 Mbps, mỗi máy tải xuống 25 Mbps và tải lên 2,5 Mbps. Thời gian phân phối tối thiểu là bao nhiêu?
    - A. $48\text{ s}$, bằng thời gian máy chủ gửi riêng một bản tệp cho mỗi máy.
    - B. $4\text{ s}$, chỉ tính thời gian máy chủ đưa một bản tệp vào hệ thống.
    - C. $30\text{ s}$, do tổng dữ liệu 12 bản tệp chia cho tổng tải lên 80 Mbps. ✅
    - D. $8\text{ s}$, chỉ tính thời gian một peer tải toàn bộ tệp ở 25 Mbps.
    - *Giải thích:* Đáp án đúng: Đúng: cận tổng tải lên là $12\times200/80=30\text{ s}$, lớn nhất trong ba cận dưới.
- `[ĐẠI DIỆN]` (id:`fdbba094` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Tệp có kích thước F = 15 Mbit. Máy chủ tải lên us = 30 Mbps, có N = 100 máy khách, mỗi máy tải xuống di = 2 Mbps. Thời gian phân phối tối thiểu theo mô hình khách–chủ là bao nhiêu?
  - A. $0{,}5\text{ giây}$, chỉ tính thời gian máy chủ gửi một bản tệp ở 30 Mbps.
  - B. $7{,}5\text{ giây}$, chỉ tính thời gian một máy khách tải tệp ở 2 Mbps.
  - C. $18{,}75\text{ giây}$, tính theo tổng tốc độ tải lên của mọi máy khách.
  - D. $50\text{ giây}$, vì máy chủ cần gửi 100 × 15 Mbit ở tốc độ 30 Mbps. ✅
  - *Giải thích:* Đáp án đúng: Đúng: $D_{CS}\ge\max\left(\frac{NF}{u_s},\frac{F}{d_{min}}\right)=\max\left(\frac{100\times15}{30},\frac{15}{2}\right)=50\text{ giây}$.
  - `[MỞ RỘNG của fdbba094]` (id:`c8fbecba` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Tệp có kích thước F = 18 Mbit. Máy chủ tải lên $u_s = 90$ Mbps, có N = 20 máy khách, mỗi máy tải xuống $d_i = 1{,}5$ Mbps. Thời gian phân phối tối thiểu theo mô hình khách–chủ là bao nhiêu?
    - A. $0{,}2$ giây, chỉ tính thời gian máy chủ gửi một bản tệp ở 90 Mbps.
    - B. $12$ giây, vì một máy khách cần tải 18 Mbit ở tốc độ 1,5 Mbps. ✅
    - C. $4$ giây, chỉ tính thời gian máy chủ gửi đủ 20 bản tệp tới mọi máy.
    - D. $16$ giây, vì cộng thời gian máy chủ gửi và máy khách tải tệp.
    - *Giải thích:* Đáp án đúng: Đúng: $F/d_i = 12$ giây lớn hơn $NF/u_s = 4$ giây nên phía tải xuống là nút thắt.
  - `[MỞ RỘNG của fdbba094]` (id:`ffc7f6c2` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Tệp có kích thước F = 24 Mbit. Máy chủ tải lên $u_s = 60$ Mbps, có N = 40 máy khách, mỗi máy tải xuống $d_i = 3$ Mbps. Thời gian phân phối tối thiểu theo mô hình khách–chủ là bao nhiêu?
    - A. $0{,}4$ giây, chỉ tính thời gian máy chủ gửi một bản tệp ở 60 Mbps.
    - B. $8$ giây, chỉ tính thời gian một máy khách tải tệp ở 3 Mbps.
    - C. $16$ giây, vì máy chủ cần gửi $40 \times 24$ Mbit ở tốc độ 60 Mbps. ✅
    - D. $24$ giây, vì cộng thời gian máy chủ gửi và máy khách tải tệp.
    - *Giải thích:* Đáp án đúng: Đúng: $NF/u_s = 16$ giây lớn hơn $F/d_i = 8$ giây nên là nút thắt quyết định.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t01__p1` (1 đại diện + 1 mở rộng)

Một máy chủ chạy đồng thời nhiều dịch vụ (như HTTP và FTP) trên cùng địa chỉ IP phân biệt yêu cầu thuộc dịch vụ nào dựa vào **số cổng đích (Destination Port)**.

- `[ĐẠI DIỆN]` (id:`c1596e2f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
  **Câu hỏi:** Một máy chủ chạy cả FTP và HTTP trên cùng địa chỉ IP. Máy chủ phân biệt yêu cầu thuộc dịch vụ nào bằng thông tin gì?
  - A. Địa chỉ MAC riêng của từng phần mềm dịch vụ chạy trên máy chủ.
  - B. Trường TTL trong tiêu đề IP của gói tin gửi tới máy chủ.
  - C. Số cổng đích: 21 cho kênh điều khiển FTP và 80 cho HTTP. ✅
  - D. Giao thức giao vận, vì FTP dùng UDP còn HTTP dùng TCP.
  - *Giải thích:* Đáp án đúng: Đúng: Địa chỉ IP xác định máy chủ, còn số cổng đích xác định dịch vụ: cổng 21 cho điều khiển FTP và cổng 80 cho HTTP.
  - `[MỞ RỘNG của c1596e2f]` (id:`71482cee` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Một máy trạm mở đồng thời hai phiên trình duyệt tới cùng một máy chủ web và một phiên SSH tới chính máy chủ đó. Tại máy chủ, hệ điều hành chuyển dữ liệu tới đúng tiến trình và đúng phiên dựa chủ yếu vào tổ hợp thông tin nào?
    - A. Địa chỉ MAC đích và trường TTL trong tiêu đề IP của mỗi gói tin nhận được.
    - B. Tên người dùng đăng nhập và tên tập tin được yêu cầu trong phần dữ liệu.
    - C. Giao thức giao vận, địa chỉ IP nguồn, cổng nguồn và cổng đích của kết nối. ✅
    - D. Địa chỉ IP đích duy nhất, vì mỗi địa chỉ IP chỉ gắn với một tiến trình.
    - *Giải thích:* Đáp án đúng: Đúng: bộ thông tin giao thức, IP nguồn, cổng nguồn và cổng đích xác định socket và phiên TCP tương ứng.

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t01__t1` (2 đại diện + 2 mở rộng)

Nhầm cổng SMTP (25) với POP3 (110) hoặc SSH (22) với Telnet (23).

- `[ĐẠI DIỆN]` (id:`030c79cc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Cặp giao thức ứng dụng và cổng mặc định nào đúng?
  - A. TELNET dùng UDP cổng 23; TFTP dùng TCP cổng 69.
  - B. POP3 dùng UDP cổng 110; IMAP dùng UDP cổng 143.
  - C. DNS chỉ dùng TCP cổng 53; DHCP dùng TCP cổng 67 và 68.
  - D. SMTP chuyển thư dùng TCP cổng 25; HTTP dùng TCP cổng 80. ✅
  - *Giải thích:* Đáp án đúng: Đúng: SMTP chuyển thư qua TCP cổng 25 và HTTP truyền dữ liệu web qua TCP cổng 80.
  - `[MỞ RỘNG của 030c79cc]` (id:`655e812b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Trong bài thực hành dựng máy chủ đăng nhập từ xa và truyền tệp, cặp giao thức–cổng mặc định nào được cấu hình đúng?
    - A. SSH dùng UDP cổng 22; kết nối điều khiển FTP dùng UDP cổng 21.
    - B. SSH dùng TCP cổng 22; kết nối điều khiển FTP dùng TCP cổng 21. ✅
    - C. SSH dùng TCP cổng 23; kết nối điều khiển FTP dùng TCP cổng 20.
    - D. SSH dùng UDP cổng 23; kết nối điều khiển FTP dùng UDP cổng 20.
    - *Giải thích:* Đáp án đúng: Đúng: SSH dùng TCP 22 và FTP điều khiển dùng TCP 21.
- `[ĐẠI DIỆN]` (id:`740d3687` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Tập hợp cặp giao thức tầng Ứng dụng và giao vận nền tương ứng nào sau đây là ĐÚNG hoàn toàn?
  - A. HTTP/TCP (80), SSH/TCP (22), SMTP/TCP (25), DHCP/UDP (67, 68). ✅
  - B. HTTP/UDP (80), SSH/UDP (22), SMTP/TCP (110), DHCP/TCP (67, 68).
  - C. FTP/UDP (21), TELNET/TCP (22), POP3/TCP (25), DNS/TCP (67).
  - D. HTTPS/UDP (80), SSH/TCP (23), IMAP4/TCP (110), DHCP/UDP (53).
  - *Giải thích:* Đáp án đúng: Đúng: HTTP, SSH và SMTP đều dùng TCP với các cổng 80, 22, 25; DHCP dùng UDP với cổng 67 phía máy chủ và 68 phía máy khách.
  - `[MỞ RỘNG của 740d3687]` (id:`b89d1603` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một quản trị viên cấu hình tường lửa cho các dịch vụ HTTPS, FTP, POP3 và DHCP. Tập hợp ánh xạ giao thức tầng Ứng dụng, giao vận nền và cổng mặc định phía máy chủ nào sau đây là ĐÚNG hoàn toàn?
    - A. HTTPS/UDP (443), FTP điều khiển/TCP (20), POP3/TCP (143), DHCP/UDP (53).
    - B. HTTPS/TCP (80), FTP điều khiển/UDP (21), POP3/UDP (110), DHCP/TCP (67).
    - C. HTTPS/TCP (443), FTP điều khiển/TCP (21), POP3/TCP (110), DHCP/UDP (67). ✅
    - D. HTTPS/TCP (443), FTP điều khiển/TCP (22), POP3/TCP (25), DHCP/UDP (68).
    - *Giải thích:* Đáp án đúng: Đúng vì cả bốn ánh xạ giao thức, giao vận nền và cổng máy chủ mặc định đều chính xác.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t01__p2` (3 đại diện + 3 mở rộng)

Nhớ chính xác cặp Giao thức — Cổng mặc định — Giao vận nền là yêu cầu bắt buộc của Chương 2: HTTP (80/TCP), HTTPS (443/TCP), FTP (21 điều khiển & 20 dữ liệu Active/TCP), SSH (22/TCP), TELNET (23/TCP), SMTP (25/TCP), DNS (53/UDP & TCP), DHCP (67 server & 68 client/UDP), POP3 (110/TCP), IMAP4 (143/TCP).

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:030c79cc` — Cặp giao thức ứng dụng và cổng mặc định nào đúng?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 030c79cc]` `id:655e812b` — Trong bài thực hành dựng máy chủ đăng nhập từ xa và truyền tệp, cặp giao thức–cổng mặc định nào được cấu hình đúng?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:740d3687` — Tập hợp cặp giao thức tầng Ứng dụng và giao vận nền tương ứng nào sau đây là ĐÚNG hoàn toàn?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 740d3687]` `id:b89d1603` — Một quản trị viên cấu hình tường lửa cho các dịch vụ HTTPS, FTP, POP3 và DHCP. Tập hợp ánh xạ giao thức tầng Ứng dụng,…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:c1596e2f` — Một máy chủ chạy cả FTP và HTTP trên cùng địa chỉ IP. Máy chủ phân biệt yêu cầu thuộc dịch vụ nào bằng thông tin gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của c1596e2f]` `id:71482cee` — Một máy trạm mở đồng thời hai phiên trình duyệt tới cùng một máy chủ web và một phiên SSH tới chính máy chủ đó. Tại máy…

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t01__t2` (1 đại diện + 1 mở rộng)

Nhầm mô hình Client–Server luôn nhanh hơn P2P khi số máy tải $N$ rất lớn — băng thông tải lên của 1 máy chủ ($u_s$) nhanh chóng bị nghẽn, khiến thời gian phân phối tăng tuyến tính theo $N \cdot F / u_s$.

- `[ĐẠI DIỆN]` (id:`144067d3` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Khi số lượng máy khách $N$ cần tải cùng một tệp kích thước $F$ tăng lên rất lớn, vì sao mô hình **Client–Server** thuần túy lại có thời gian phân phối tối thiểu $D_{CS}$ tăng nhanh hơn nhiều so với mô hình **P2P**?
  - A. Vì băng thông tải lên $u_s$ của máy chủ bị nghẽn, làm cận dưới $N \cdot F / u_s$ tăng tuyến tính theo $N$. ✅
  - B. Vì băng thông tải xuống $d_{min}$ của mỗi máy khách tự động giảm đi $N$ lần trong mô hình Client–Server.
  - C. Vì trong mô hình Client–Server, kích thước tệp $F$ bị nhân đôi mỗi khi có thêm một máy khách kết nối mới.
  - D. Vì mô hình P2P không bị giới hạn bởi tốc độ tải lên $u_s$ của máy chủ gốc lẫn tốc độ tải xuống $d_{min}$.
  - *Giải thích:* Đáp án đúng: Trong Client–Server, máy chủ phải tự phát đủ $N$ bản sao nên $D_{CS} \ge \max(NF/u_s, F/d_{min})$ tăng tuyến tính theo $N$. Trong P2P, các peer cùng đóng góp băng thông tải lên $\sum u_i$ nên hệ thống tự mở rộng tốt hơn khi $N$ lớn. | Trong Client–Server, máy chủ phải tự phát đủ $N$ bản sao nên $D_{CS} \ge \max(NF/u_s, F/d_{min})$ tăng tuyến tính theo $N$. Trong P2P, các peer cùng đóng góp băng thông tải lên $\sum u_i$ nên hệ thống…
  - `[MỞ RỘNG của 144067d3]` (id:`b5dd72bf` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Một ứng dụng dùng P2P để phát hành bản cập nhật kích thước $F$ cho $N$ máy, nhưng mọi máy khách đều bị chặn tải lên nên $u_i = 0$. Khi $N$ tăng rất lớn, thời gian phân phối tối thiểu sẽ thay đổi thế nào?
    - A. Gần như không đổi theo $N$, vì cơ chế P2P tự động loại bỏ giới hạn băng thông tải lên $u_s$ của máy chủ gốc.
    - B. Tăng tuyến tính theo $N$ với cận dưới $N \cdot F / u_s$, tương tự Client–Server vì chỉ máy chủ gốc cung cấp dữ liệu. ✅
    - C. Giảm dần theo $N$, vì tổng băng thông tải xuống của các máy khách tăng lên giúp tệp được nhân bản nhanh hơn.
    - D. Chỉ bị giới hạn bởi $F / d_{min}$, vì mỗi máy khách chỉ cần nhận $F$ bit nên máy chủ không phải gửi lặp lại.
    - *Giải thích:* Đáp án đúng: Đúng: toàn bộ $N \cdot F$ bit vẫn phải đi qua máy chủ gốc khi $u_i = 0$.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t01__p3` (3 đại diện + 5 mở rộng)

Bài toán thời gian phân phối tệp kích thước $F$ tới $N$ máy khách (băng thông tải lên máy chủ $u_s$, tải xuống thấp nhất $d_{min}$, tổng tải lên các peer $\sum u_i$): Client–Server bị chặn bởi $N \cdot F / u_s$, còn P2P phân tán tải lên nên mở rộng tốt hơn nhiều.

- `[ĐẠI DIỆN]` (id:`c5c8a53b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `p5`])
  **Câu hỏi:** Ưu điểm nổi bật về khả năng tự mở rộng (self-scalability) của kiến trúc mạng ngang hàng (Peer-to-Peer / P2P) so với Client–Server thuần túy khi phân phối tệp lớn là gì?
  - A. Mỗi peer vừa tải dữ liệu vừa đóng góp băng thông tải lên cho peer khác. ✅
  - B. Mỗi peer trao đổi dữ liệu trực tiếp mà không cần giao thức IP hay TCP/UDP.
  - C. Toàn bộ peer chỉ nhận dữ liệu từ băng thông tải lên của một máy chủ duy nhất.
  - D. Tất cả peer đều dùng địa chỉ IP tĩnh công cộng để kết nối trực tiếp với nhau.
  - *Giải thích:* Đáp án đúng: Đúng: Khi số peer tăng, nhu cầu tải tăng nhưng tổng băng thông tải lên $\sum u_i$ của cộng đồng peer cũng tăng, giúp hệ thống tự mở rộng.
  - `[MỞ RỘNG của c5c8a53b]` (id:`4633d2bf` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `p5`])
    **Câu hỏi:** Một hệ thống phát trực tiếp trận đấu theo kiến trúc P2P có số người xem tăng gấp đôi trong thời gian ngắn. Vì sao băng thông tải lên của máy chủ nguồn không cần tăng tương ứng với số người xem?
    - A. Máy chủ nguồn gửi riêng một luồng video đầy đủ tới từng người xem mới tham gia hệ thống.
    - B. Người xem mới chỉ nhận dữ liệu thông qua một máy chủ trung tâm có băng thông không giới hạn.
    - C. Mỗi người xem vừa nhận các đoạn video vừa chuyển tiếp những đoạn đó cho người xem khác. ✅
    - D. Mỗi người xem tự tạo nội dung video tại máy của mình nên không cần dữ liệu từ nguồn gốc.
    - *Giải thích:* Đáp án đúng: Đúng, peer đóng góp băng thông tải lên nên hệ thống có khả năng tự mở rộng.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f875cc42` — Tệp F = 15 MB (1 MB = 8 Mb) phân phối tới N = 10 máy theo P2P. Máy chủ tải lên 30 Mbps, mỗi máy tải xuống 10 Mbps và tả…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f875cc42]` `id:c721ef9e` — Tệp F = 30 MB (1 MB = 8 Mb) phân phối tới N = 8 máy theo P2P. Máy chủ tải lên 60 Mbps, mỗi máy tải xuống 12 Mbps và tải…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f875cc42]` `id:c7c9ced1` — Tệp F = 25 MB (1 MB = 8 Mb) phân phối tới N = 12 máy theo P2P. Máy chủ tải lên 50 Mbps, mỗi máy tải xuống 25 Mbps và tả…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fdbba094` — Tệp có kích thước F = 15 Mbit. Máy chủ tải lên us = 30 Mbps, có N = 100 máy khách, mỗi máy tải xuống di = 2 Mbps. Thời…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fdbba094]` `id:c8fbecba` — Tệp có kích thước F = 18 Mbit. Máy chủ tải lên $u_s = 90$ Mbps, có N = 20 máy khách, mỗi máy tải xuống $d_i = 1{,}5$ Mb…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fdbba094]` `id:ffc7f6c2` — Tệp có kích thước F = 24 Mbit. Máy chủ tải lên $u_s = 60$ Mbps, có N = 40 máy khách, mỗi máy tải xuống $d_i = 3$ Mbps.…

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t01__t3` (1 đại diện + 1 mở rộng)

Nhầm P2P là hoàn toàn không bao giờ dùng máy chủ hỗ trợ — điểm cốt lõi là không phụ thuộc máy chủ luôn bật cố định để cung cấp dịch vụ, dù một số hệ P2P vẫn có máy chủ thư mục/điều phối.

- `[ĐẠI DIỆN]` (id:`5ee64fa7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Đặc điểm nào phân biệt rõ nhất mô hình ngang hàng (Peer-to-Peer, P2P) với mô hình khách–chủ (Client-Server)?
  - A. Mọi peer đều phải duy trì kết nối thường trực tới một máy chủ trung tâm để chuyển tiếp mọi dữ liệu trao đổi.
  - B. Không cần máy chủ luôn bật cố định; mỗi peer có thể vừa yêu cầu vừa cung cấp dịch vụ cho peer khác. ✅
  - C. Mỗi peer chỉ được yêu cầu dịch vụ, còn việc cung cấp dịch vụ thuộc về các máy chủ chuyên dụng.
  - D. Mọi peer đều có địa chỉ cố định và luôn trực tuyến để nhận yêu cầu từ các peer còn lại.
  - *Giải thích:* Đáp án đúng: Đúng: Trong P2P, các peer kết nối trực tiếp và một peer có thể đồng thời đóng vai trò khách lẫn chủ đối với peer khác.
  - `[MỞ RỘNG của 5ee64fa7]` (id:`66308b0b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một ứng dụng chia sẻ tài liệu trong lớp cho phép máy của mỗi học viên vừa tải các đoạn tệp từ máy khác, vừa gửi các đoạn đã có cho máy khác, và vẫn hoạt động khi không có máy trung tâm luôn bật. Nhận định nào đúng nhất về kiến trúc này?
    - A. Đây là client-server vì mọi máy đều phải nhận dịch vụ từ một máy chủ chuyên dụng cố định.
    - B. Đây là client-server vì mỗi máy chỉ đóng vai trò khách khi tải và không cung cấp dịch vụ.
    - C. Đây là P2P vì các peer trực tiếp trao đổi, đồng thời đóng vai trò khách và chủ. ✅
    - D. Đây là P2P vì các peer bắt buộc có địa chỉ cố định và luôn trực tuyến suốt quá trình.
    - *Giải thích:* Đáp án đúng: Đúng vì peer vừa là khách vừa là chủ và trao đổi trực tiếp với nhau.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t01__p4` (1 đại diện + 1 mở rộng)

**Máy chủ trong Client–Server:** Máy chủ **luôn bật thường trực** (always-on), có **địa chỉ IP cố định hoặc dễ tìm** (thường qua tên miền/DNS) và **lắng nghe (listen)** trên cổng dịch vụ để chờ yêu cầu từ Client; Client chủ động khởi tạo liên lạc và có thể có IP động, bật/tắt tùy ý.

- `[ĐẠI DIỆN]` (id:`25017023` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Trong kiến trúc ứng dụng Khách–Chủ (Client–Server), đặc điểm nào mô tả đúng vai trò của Server?
  - A. Luôn hoạt động thường trực, có địa chỉ ổn định và lắng nghe yêu cầu từ nhiều máy khách. ✅
  - B. Chỉ hoạt động gián đoạn, có địa chỉ thay đổi và chủ động gửi yêu cầu tới máy khác.
  - C. Kết nối trực tiếp giữa các máy khách, không cần máy trung tâm lắng nghe yêu cầu.
  - D. Hoạt động không cần số cổng, chỉ dựa vào địa chỉ IP để phân biệt các dịch vụ.
  - *Giải thích:* Đáp án đúng: Đúng: Server thường trực tuyến, có địa chỉ IP cố định hoặc dễ tìm để các Client chủ động kết nối và gửi yêu cầu.
  - `[MỞ RỘNG của 25017023]` (id:`c4161fcd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một sinh viên mở trình duyệt trên laptop để truy cập hệ thống học trực tuyến của trường, trong khi hệ thống này phải phục vụ đồng thời hàng nghìn sinh viên khác. Nhận định nào đúng về cách hai phía thiết lập liên lạc trong kiến trúc Khách–Chủ?
    - A. Laptop lắng nghe thường trực tại địa chỉ cố định, còn hệ thống học trực tuyến chủ động kết nối tới từng laptop.
    - B. Hai laptop của sinh viên tự trao đổi trực tiếp với nhau, không cần hệ thống trung tâm tiếp nhận các yêu cầu.
    - C. Laptop chủ động gửi yêu cầu tới địa chỉ ổn định của hệ thống, nơi đang lắng nghe để phục vụ nhiều người dùng. ✅
    - D. Laptop và hệ thống chỉ cần địa chỉ IP của nhau, không cần số cổng để xác định đúng dịch vụ ứng dụng.
    - *Giải thích:* Đáp án đúng: Đúng vì máy khách khởi tạo liên lạc tới máy chủ thường trực có địa chỉ ổn định.

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t01__t4` (1 đại diện + 2 mở rộng)

Nhầm Redis là cơ sở dữ liệu quan hệ lưu chủ yếu trên đĩa — Redis lưu dữ liệu trong RAM theo mô hình khóa–giá trị và thường đóng vai trò cache.

- `[ĐẠI DIỆN]` (id:`6764e260` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p6`, `t4`])
  **Câu hỏi:** Redis thường tăng tốc truy xuất dữ liệu trong hệ thống backend nhờ cơ chế lưu trữ nào?
  - A. Cơ sở dữ liệu quan hệ trên đĩa của máy chủ, tổ chức mọi bản ghi thành bảng và chỉ mục B-Tree cố định.
  - B. Hệ thống tệp phân tán trên đĩa, trong đó mỗi khóa trỏ tới một tệp văn bản độc lập.
  - C. Bộ nhớ đệm tên miền trong RAM, chuyên ánh xạ tên miền thành địa chỉ IP của máy chủ.
  - D. Kho dữ liệu chủ yếu trong RAM theo cặp khóa–giá trị, hỗ trợ nhiều cấu trúc dữ liệu linh hoạt. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Redis lưu dữ liệu chủ yếu trong RAM theo khóa–giá trị và hỗ trợ chuỗi, danh sách, tập hợp, bảng băm cùng nhiều cấu trúc khác.
  - `[MỞ RỘNG của 6764e260]` (id:`6008fa3d` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một hệ thống chỉ lưu phiên đăng nhập trong Redis trên RAM và chưa bật cơ chế ghi bền vững. Khi máy chủ mất điện đột ngột, hệ quả đúng nhất là gì?
    - A. Phiên vẫn nguyên vẹn vì RAM tự sao lưu toàn bộ dữ liệu sang đĩa khi mất nguồn điện.
    - B. Chỉ các phiên cũ bị xóa, còn phiên mới tự chuyển sang cơ sở dữ liệu quan hệ chính.
    - C. Các phiên có thể mất vì dữ liệu chủ yếu trong RAM, chưa được ghi bền vững xuống đĩa. ✅
    - D. Hệ thống tự khôi phục phiên từ bộ nhớ đệm DNS của trình duyệt và máy chủ phân giải.
    - *Giải thích:* Đáp án đúng: Đúng: thiếu ghi bền vững thì dữ liệu trong RAM có thể mất.
  - `[MỞ RỘNG của 6764e260]` (id:`cccdd900` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một trang thương mại điện tử cần lưu giỏ hàng tạm thời và bảng xếp hạng cập nhật liên tục với độ trễ đọc/ghi rất thấp trước cơ sở dữ liệu chính. Thành phần nào phù hợp nhất?
    - A. Hàng đợi thông điệp bền vững trên đĩa, chuyên chuyển tác vụ bất đồng bộ giữa các dịch vụ nền.
    - B. Kho khóa–giá trị trong RAM như Redis, hỗ trợ hết hạn khóa và cấu trúc dữ liệu chuyên dụng. ✅
    - C. Máy chủ DNS đệ quy trong mạng nội bộ, chuyên phân giải tên miền thành địa chỉ IP đích.
    - D. Hệ thống lưu trữ đối tượng phân tán, chuyên chứa tệp lớn và bản sao lưu dài hạn trên đĩa.
    - *Giải thích:* Đáp án đúng: Đúng: RAM, khóa–giá trị, TTL và cấu trúc chuyên dụng đáp ứng đúng nhu cầu.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t01__p5` (3 đại diện + 3 mở rộng)

**Kiến trúc Peer-to-Peer (P2P):** Không phụ thuộc vào một máy chủ luôn bật cố định; mỗi **peer** vừa là **máy khách yêu cầu dịch vụ** vừa là **máy chủ cung cấp dịch vụ/tài nguyên** cho các peer khác, nên tải được phân tán giữa các nút tham gia.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:5ee64fa7` — Đặc điểm nào phân biệt rõ nhất mô hình ngang hàng (Peer-to-Peer, P2P) với mô hình khách–chủ (Client-Server)?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 5ee64fa7]` `id:66308b0b` — Một ứng dụng chia sẻ tài liệu trong lớp cho phép máy của mỗi học viên vừa tải các đoạn tệp từ máy khác, vừa gửi các đoạ…
- ↪ *(Xem đầy đủ tại `p3`)* `[ĐẠI DIỆN]` `id:c5c8a53b` — Ưu điểm nổi bật về khả năng tự mở rộng (self-scalability) của kiến trúc mạng ngang hàng (Peer-to-Peer / P2P) so với Cli…
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của c5c8a53b]` `id:4633d2bf` — Một hệ thống phát trực tiếp trận đấu theo kiến trúc P2P có số người xem tăng gấp đôi trong thời gian ngắn. Vì sao băng…
- `[ĐẠI DIỆN]` (id:`dbc49fb3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Nhóm ứng dụng nào là ví dụ tiêu biểu của kiến trúc ngang hàng (P2P)?
  - A. Chia sẻ tệp bằng BitTorrent, trong đó các peer trao đổi các mảnh tệp trực tiếp với nhau. ✅
  - B. Truy cập trang web bằng trình duyệt, trong đó máy chủ web trả tài nguyên cho từng máy khách yêu cầu.
  - C. Đăng nhập từ xa bằng SSH, trong đó máy khách điều khiển một máy chủ ở xa qua cổng 22.
  - D. Gửi thư bằng SMTP tới máy chủ thư, rồi máy nhận truy cập hộp thư trên máy chủ đó.
  - *Giải thích:* Đáp án đúng: Đúng: Trong BitTorrent, các peer vừa tải vừa cung cấp các mảnh tệp cho nhau thay vì chỉ nhận dữ liệu từ một máy chủ trung tâm.
  - `[MỞ RỘNG của dbc49fb3]` (id:`3aa3b08d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Một ứng dụng gọi video dùng máy chủ trung tâm để đăng nhập và tìm người dùng đang trực tuyến, nhưng luồng âm thanh, hình ảnh được hai thiết bị trao đổi trực tiếp với nhau. Kiến trúc này thuộc loại nào?
    - A. Client-server thuần túy, vì mọi dữ liệu đều phải đi qua máy chủ trung tâm
    - B. Ngang hàng thuần túy, vì hệ thống hoàn toàn không sử dụng máy chủ nào
    - C. Kiến trúc lai, vì máy chủ hỗ trợ tìm kiếm còn peer trao đổi dữ liệu trực tiếp ✅
    - D. Kiến trúc phân tán theo tầng, vì mỗi thiết bị chỉ xử lý một tầng giao thức
    - *Giải thích:* Đáp án đúng: Đúng vì kết hợp máy chủ hỗ trợ với trao đổi dữ liệu trực tiếp giữa các peer.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t01__p6` (1 đại diện + 2 mở rộng)

**[Mở rộng tham khảo] Redis:** Là **kho dữ liệu khóa–giá trị (key–value) lưu trong RAM**, thường dùng làm **bộ nhớ đệm (cache)** để truy xuất rất nhanh; ngoài chuỗi đơn giản, Redis còn hỗ trợ nhiều cấu trúc dữ liệu như **hash, list, set, sorted set**.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:6764e260` — Redis thường tăng tốc truy xuất dữ liệu trong hệ thống backend nhờ cơ chế lưu trữ nào?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 6764e260]` `id:6008fa3d` — Một hệ thống chỉ lưu phiên đăng nhập trong Redis trên RAM và chưa bật cơ chế ghi bền vững. Khi máy chủ mất điện đột ngộ…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 6764e260]` `id:cccdd900` — Một trang thương mại điện tử cần lưu giỏ hàng tạm thời và bảng xếp hạng cập nhật liên tục với độ trễ đọc/ghi rất thấp t…

---

## 2.2. Web và HTTP

- **`topic_id`:** `mmt_ch5_t02` · **`topic` (tên chuẩn DB):** `Web và HTTP` · **Blocks:** 27

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t02__f1` (4 đại diện + 14 mở rộng)

| Chế độ HTTP (1 HTML + $k$ ảnh nhỏ, bỏ qua truyền tệp) | Tổng số RTT tối thiểu |
| --- | --- |
| Non-persistent (tuần tự, 1 TCP/lần) | $2(1 + k)\text{ RTT}$ |
| Persistent không Pipeline | $1\text{ (TCP)} + 1\text{ (HTML)} + k\text{ (ảnh)} = (2 + k)\text{ RTT}$ |
| Persistent có Pipeline | $1\text{ (TCP)} + 1\text{ (HTML)} + 1\text{ (gửi loạt ảnh)} = 3\text{ RTT}$ |

| Mã trạng thái HTTP | Ý nghĩa chuẩn thi |
| --- | --- |
| `200 OK` | Thành công, trả tài nguyên trong phần thân |
| `301` / `302` / `304` | Chuyển hướng vĩnh viễn / tạm thời / Bản đệm còn hiệu lực (thân rỗng) |
| `400` / `401` / `403` / `404` | Sai cú pháp / Chưa xác thực / Cấm quyền / Không tìm thấy |
| `500` / `503` / `505` | Lỗi nội bộ server / Quá tải bảo trì / Không hỗ trợ phiên bản HTTP |

**Proxy cache:** $R_{\text{gốc}}=\lambda L$, $R_{\text{Internet}}=(1-h)\lambda L$, $U_{\text{access}}=\dfrac{(1-h)\lambda L}{R_{\text{access}}}$ với $\lambda$ là số yêu cầu/giây, $L$ là kích thước đối tượng tính bằng bit và $h$ là tỉ lệ trúng đệm.

**HTTPS (`443/TCP`):** Xác thực chứng chỉ (CA) $\rightarrow$ Trao đổi khóa phiên (bất đối xứng: mã hóa bằng Public Key Server, giải mã bằng Private Key Server) $\rightarrow$ Truyền dữ liệu (đối xứng bằng khóa phiên).

- `[ĐẠI DIỆN]` (id:`1957fd52` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
  **Câu hỏi:** Trang gồm 1 HTML và 8 ảnh trên cùng máy chủ. Với HTTP/1.1 kết nối bền vững có pipelining, bỏ qua DNS và thời gian truyền dữ liệu, tổng thời gian tải trang là bao nhiêu RTT?
  - A. $3\text{ RTT}$: mở kết nối, lấy HTML, rồi gửi pipelining các yêu cầu ảnh. ✅
  - B. $2\text{ RTT}$: mở kết nối và lấy đồng thời HTML cùng mọi ảnh.
  - C. $10\text{ RTT}$: mở kết nối rồi chờ đáp ứng tuần tự cho từng tài nguyên của trang.
  - D. $18\text{ RTT}$: mở kết nối riêng và yêu cầu riêng cho từng tài nguyên.
  - *Giải thích:* Đáp án đúng: Đúng: $1\text{ RTT}$ mở kết nối TCP, $1\text{ RTT}$ lấy HTML và $1\text{ RTT}$ cho loạt yêu cầu ảnh được gửi pipelining, tổng là $3\text{ RTT}$.
  - `[MỞ RỘNG của 1957fd52]` (id:`189bb172` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang gồm $1$ tệp HTML và $4$ ảnh trên cùng một máy chủ, các tài nguyên được tải tuần tự. Bỏ qua DNS và thời gian truyền dữ liệu, nếu dùng HTTP/1.0 kết nối không bền vững thì tổng thời gian tải trang là bao nhiêu RTT?
    - A. $10\text{ RTT}$: mỗi tài nguyên cần mở kết nối và gửi yêu cầu riêng. ✅
    - B. $6\text{ RTT}$: mở một kết nối rồi chờ đáp ứng tuần tự từng tài nguyên.
    - C. $5\text{ RTT}$: chỉ gửi một yêu cầu riêng cho mỗi tài nguyên của trang.
    - D. $3\text{ RTT}$: mở kết nối, lấy HTML, rồi gửi đồng thời mọi yêu cầu ảnh.
    - *Giải thích:* Đáp án đúng: Đúng vì năm tài nguyên, mỗi tài nguyên tốn hai RTT riêng biệt.
  - `[MỞ RỘNG của 1957fd52]` (id:`1bbc32b4` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang web gồm 1 tệp HTML tham chiếu tới 14 ảnh trên cùng một máy chủ. Trình duyệt sử dụng HTTP/1.1 kết nối bền vững và pipelining. Nếu bỏ qua trễ truyền dữ liệu, số RTT tối thiểu để nhận đủ HTML và mọi ảnh là bao nhiêu?
    - A. 16 RTT.
    - B. 30 RTT.
    - C. 2 RTT.
    - D. 3 RTT. ✅
    - *Giải thích:* Đáp án đúng: Đúng: số ảnh không làm tăng số RTT khi dùng pipelining lý tưởng.
  - `[MỞ RỘNG của 1957fd52]` (id:`20eb5b50` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Cũng với trang web gồm 1 tệp HTML và 5 ảnh trên cùng server, nhưng trình duyệt dùng HTTP/1.1 kết nối bền vững (Persistent) có hỗ trợ pipelining. Bỏ qua trễ truyền file, tổng số RTT tối thiểu để tải xong cả trang là bao nhiêu?
    - A. 3 RTT. ✅
    - B. 12 RTT.
    - C. 7 RTT.
    - D. 2 RTT.
    - *Giải thích:* Đáp án đúng: Đúng: $1\text{ RTT}$ mở TCP, $1\text{ RTT}$ lấy HTML, rồi gửi dồn 5 yêu cầu ảnh trong $1\text{ RTT}$ nhờ pipelining, tổng $3\text{ RTT}$.
  - `[MỞ RỘNG của 1957fd52]` (id:`df45f321` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang web gồm $1$ tệp HTML và $5$ ảnh lưu trên cùng một máy chủ. Bỏ qua DNS và thời gian truyền dữ liệu, nếu dùng HTTP/1.1 kết nối bền vững nhưng không pipelining thì tổng thời gian tải trang là bao nhiêu RTT?
    - A. $3\text{ RTT}$: mở kết nối, lấy HTML, rồi gửi đồng thời mọi yêu cầu ảnh.
    - B. $6\text{ RTT}$: lấy HTML và từng ảnh tuần tự trên kết nối đã có sẵn.
    - C. $7\text{ RTT}$: mở kết nối, lấy HTML, rồi chờ đáp ứng tuần tự từng ảnh. ✅
    - D. $12\text{ RTT}$: mở kết nối riêng và gửi yêu cầu riêng cho từng tài nguyên.
    - *Giải thích:* Đáp án đúng: Đúng vì gồm bắt tay, HTML và năm lượt yêu cầu ảnh tuần tự.
  - `[MỞ RỘNG của 1957fd52]` (id:`f6f09716` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang web gồm 1 tệp HTML và 9 ảnh nằm trên cùng một máy chủ. Trình duyệt dùng HTTP/1.1 với kết nối bền vững có pipelining. Bỏ qua thời gian truyền tệp, tổng số RTT tối thiểu để tải xong toàn bộ trang là bao nhiêu?
    - A. 2 RTT.
    - B. 3 RTT. ✅
    - C. 11 RTT.
    - D. 20 RTT.
    - *Giải thích:* Đáp án đúng: Đúng: 1 RTT bắt tay TCP, 1 RTT HTML, 1 RTT pipeline 9 ảnh.
- `[ĐẠI DIỆN]` (id:`2da1a87c` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
  **Câu hỏi:** Cùng trang gồm 1 HTML và 8 ảnh nhỏ, RTT là 40 ms, bỏ qua DNS và thời gian truyền tệp. Với HTTP/1.1 kết nối bền vững, gửi tuần tự không pipelining, tổng thời gian tải trang là bao nhiêu?
  - A. $18 \times RTT = 720\text{ ms}$, vì mỗi đối tượng mở lại một kết nối TCP riêng.
  - B. $2 \times RTT = 80\text{ ms}$, vì mọi yêu cầu được gửi cùng lúc sau khi mở kết nối.
  - C. $11 \times RTT = 440\text{ ms}$, vì cần hai RTT riêng để đóng kết nối bền vững.
  - D. $10 \times RTT = 400\text{ ms}$, gồm 1 RTT mở kết nối và 9 RTT cho 9 đối tượng. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Tổng số RTT là $1+(1+8)=10\text{ RTT}$, nên thời gian bằng $10\times40=400\text{ ms}$.
  - `[MỞ RỘNG của 2da1a87c]` (id:`3e2c528a` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Giả sử RTT là 25 ms, bỏ qua DNS và thời gian truyền dữ liệu. Một trang gồm 1 tệp HTML và 19 đối tượng nhúng nhỏ được tải bằng HTTP/1.1 bền vững, không pipelining. Tổng thời gian tải hoàn chỉnh là bao nhiêu?
    - A. $21 \times RTT = 525\text{ ms}$, gồm 1 RTT mở kết nối và 20 RTT cho 20 đối tượng. ✅
    - B. $20 \times RTT = 500\text{ ms}$, vì chỉ cần tính thời gian yêu cầu các đối tượng.
    - C. $40 \times RTT = 1000\text{ ms}$, vì mỗi đối tượng phải mở lại một kết nối TCP.
    - D. $2 \times RTT = 50\text{ ms}$, vì mọi yêu cầu được gửi cùng lúc sau khi kết nối.
    - *Giải thích:* Đáp án đúng: Đúng: 1 RTT bắt tay cộng 20 RTT cho 20 đối tượng.
  - `[MỞ RỘNG của 2da1a87c]` (id:`b96a36fd` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang web gồm tệp HTML chính và 14 ảnh nhỏ. Biết RTT bằng 30 ms, bỏ qua DNS và thời gian truyền tệp. Nếu dùng HTTP/1.1 với kết nối bền vững nhưng không pipelining, client phải chờ bao lâu để nhận đủ toàn bộ trang?
    - A. $30 \times RTT = 900\text{ ms}$, vì mỗi đối tượng cần một kết nối TCP riêng.
    - B. $2 \times RTT = 60\text{ ms}$, vì mọi yêu cầu được gửi đồng thời trên một kết nối.
    - C. $16 \times RTT = 480\text{ ms}$, gồm 1 RTT mở kết nối và 15 RTT cho 15 đối tượng. ✅
    - D. $15 \times RTT = 450\text{ ms}$, vì kết nối bền vững không cần RTT bắt tay TCP.
    - *Giải thích:* Đáp án đúng: Đúng: 1 RTT bắt tay cộng 15 RTT cho 15 đối tượng.
- `[ĐẠI DIỆN]` (id:`742f23a8` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p9`])
  **Câu hỏi:** Đường truyền ra Internet có tốc độ 10 Mbps. Mỗi đối tượng web trung bình 100 KB (1 KB = 10³ byte), người dùng gửi 10 yêu cầu/giây. Proxy đệm đạt tỉ lệ trúng 60%. Mức sử dụng đường truyền ra Internet còn bao nhiêu?
  - A. $80\%$, vì proxy vẫn phải chuyển mọi yêu cầu ra Internet để kiểm tra.
  - B. $48\%$, vì 60% của mức sử dụng ban đầu 80% vẫn phải đi ra Internet.
  - C. $60\%$, vì tỉ lệ trúng đệm bằng đúng mức sử dụng còn lại của đường truyền.
  - D. $32\%$, vì lưu lượng gốc 8 Mbps giảm còn 40% sau khi 60% trúng đệm. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Lưu lượng gốc là $8\text{ Mbps}$, chỉ $40\%$ trượt đệm đi ra ngoài nên còn $3{,}2\text{ Mbps}$, tức $3{,}2/10 = 32\%$ mức sử dụng.
  - `[MỞ RỘNG của 742f23a8]` (id:`42267305` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p9`])
    **Câu hỏi:** Một mạng nội bộ kết nối ra Internet qua đường truyền $20 Mbps$. Kích thước trung bình của mỗi đối tượng web là $50 KB$ với $1 KB = 10^3$ byte, tốc độ phát sinh yêu cầu là $20$ yêu cầu/giây. Nếu proxy đệm phục vụ tại chỗ $75\%$ số yêu cầu thì mức sử dụng đường truyền ra Internet bằng bao nhiêu?
    - A. $40\%$, vì toàn bộ lưu lượng vẫn phải qua đường truyền ra Internet.
    - B. $30\%$, vì phần lưu lượng trúng đệm vẫn chiếm đường truyền ra Internet.
    - C. $10\%$, vì lưu lượng gốc $8 Mbps$ chỉ còn $25\%$ sau khi trúng đệm. ✅
    - D. $25\%$, vì tỉ lệ trượt đệm bằng đúng mức sử dụng còn lại của đường truyền.
    - *Giải thích:* Đáp án đúng: Đúng, vì chỉ phần trượt đệm $25\%$ của lưu lượng gốc mới qua đường truyền.
  - `[MỞ RỘNG của 742f23a8]` (id:`4ee01769` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p9`])
    **Câu hỏi:** Giả sử đường truyền từ mạng LAN ra Internet đạt $12 Mbps$. Mỗi đối tượng web có kích thước trung bình $75 KB$ với $1 KB = 10^3$ byte và người dùng tạo ra $10$ yêu cầu/giây. Proxy đệm đạt tỉ lệ trúng $20\%$; mức sử dụng đường truyền ra Internet sau khi dùng proxy là bao nhiêu?
    - A. $40\%$, vì lưu lượng gốc $6 Mbps$ chỉ còn $80\%$ sau khi trúng đệm. ✅
    - B. $50\%$, vì toàn bộ lưu lượng vẫn phải qua đường truyền ra Internet.
    - C. $10\%$, vì phần lưu lượng trúng đệm chiếm đường truyền ra Internet.
    - D. $80\%$, vì tỉ lệ trượt đệm bằng đúng mức sử dụng còn lại của đường truyền.
    - *Giải thích:* Đáp án đúng: Đúng, vì chỉ $80\%$ lưu lượng gốc phải tiếp tục đi ra Internet.
- `[ĐẠI DIỆN]` (id:`ad3cc11d` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
  **Câu hỏi:** Trang gồm 1 HTML và 8 ảnh nhỏ trên cùng máy chủ. Bỏ qua DNS và thời gian truyền tệp, RTT là 40 ms. Với HTTP không bền vững, xử lý tuần tự từng đối tượng, tổng thời gian tải trang là bao nhiêu?
  - A. $9 \times RTT = 360\text{ ms}$, vì mỗi đối tượng chỉ tốn một RTT để yêu cầu.
  - B. $10 \times RTT = 400\text{ ms}$, vì chỉ HTML cần thêm RTT thiết lập kết nối.
  - C. $18 \times RTT = 720\text{ ms}$, vì 9 đối tượng, mỗi đối tượng tốn 2 RTT. ✅
  - D. $3 \times RTT = 120\text{ ms}$, vì mọi ảnh được yêu cầu song song trên một kết nối.
  - *Giải thích:* Đáp án đúng: Đúng: có $1+8=9$ đối tượng, mỗi đối tượng tốn $2\text{ RTT}$, nên tổng là $18\times40=720\text{ ms}$.
  - `[MỞ RỘNG của ad3cc11d]` (id:`22faa564` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một tài liệu web gốc tham chiếu tới 7 tệp nhúng nằm trên cùng một máy chủ. Với HTTP/1.0 không bền vững, các tệp được tải lần lượt từng tệp một, bỏ qua thời gian truyền dữ liệu và mỗi tệp cần 1 RTT mở kết nối TCP cùng 1 RTT gửi yêu cầu, nhận đáp ứng. Cần bao nhiêu RTT để nhận đủ toàn bộ trang?
    - A. 8 RTT.
    - B. 16 RTT. ✅
    - C. 15 RTT.
    - D. 24 RTT.
    - *Giải thích:* Đáp án đúng: Đúng vì 8 đối tượng nhân với 2 RTT cho mỗi đối tượng.
  - `[MỞ RỘNG của ad3cc11d]` (id:`331393bc` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang gồm 1 tệp HTML chính và 9 ảnh nhúng trên cùng một máy chủ. Nếu dùng HTTP/1.0 không bền vững, tải tuần tự không song song và bỏ qua thời gian truyền tệp, trong đó mỗi đối tượng cần 1 RTT thiết lập TCP và 1 RTT trao đổi HTTP, tổng số RTT để tải xong trang là bao nhiêu?
    - A. 10 RTT.
    - B. 11 RTT.
    - C. 20 RTT. ✅
    - D. 21 RTT.
    - *Giải thích:* Đáp án đúng: Đúng vì 10 đối tượng, mỗi đối tượng tốn 2 RTT.
  - `[MỞ RỘNG của ad3cc11d]` (id:`76421fb8` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Trình duyệt tải một tài liệu HTML cùng 11 ảnh từ cùng một máy chủ bằng HTTP không bền vững, xử lý lần lượt từng đối tượng. Bỏ qua DNS và thời gian truyền tệp, RTT bằng 25 ms. Thời gian tải toàn bộ trang là bao nhiêu?
    - A. $12 \times RTT = 300\text{ ms}$, vì mỗi đối tượng chỉ cần một RTT gửi yêu cầu.
    - B. $13 \times RTT = 325\text{ ms}$, vì chỉ tài liệu HTML cần thêm RTT mở kết nối.
    - C. $2 \times RTT = 50\text{ ms}$, vì mọi đối tượng dùng chung một kết nối TCP.
    - D. $24 \times RTT = 600\text{ ms}$, vì mười hai đối tượng, mỗi đối tượng cần hai RTT. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì 12 đối tượng, mỗi đối tượng tốn 2 RTT.
  - `[MỞ RỘNG của ad3cc11d]` (id:`77850252` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang gồm tệp HTML cơ sở và 5 ảnh nhúng trên cùng máy chủ. Bỏ qua DNS và thời gian truyền tệp, RTT là 30 ms. Nếu dùng HTTP không bền vững và tải tuần tự từng đối tượng, tổng thời gian tải trang là bao nhiêu?
    - A. $6 \times RTT = 180\text{ ms}$, vì mỗi đối tượng chỉ cần một RTT gửi yêu cầu.
    - B. $7 \times RTT = 210\text{ ms}$, vì chỉ tệp HTML cần thêm RTT mở kết nối.
    - C. $12 \times RTT = 360\text{ ms}$, vì sáu đối tượng, mỗi đối tượng cần hai RTT. ✅
    - D. $2 \times RTT = 60\text{ ms}$, vì mọi đối tượng dùng chung một kết nối TCP.
    - *Giải thích:* Đáp án đúng: Đúng vì 6 đối tượng, mỗi đối tượng tốn 2 RTT.
  - `[MỞ RỘNG của ad3cc11d]` (id:`fc0877c5` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một trang web gồm 1 tệp HTML cơ sở và 5 ảnh nhỏ tham chiếu trên cùng 1 server. Dùng HTTP/1.0 không bền vững (non-persistent) và mở kết nối tuần tự từng cái một (không song song), bỏ qua thời gian truyền file, cần tổng cộng bao nhiêu RTT để tải xong cả trang (mỗi kết nối TCP tốn 1 RTT bắt tay + 1 RTT gửi request/nhận object)?
    - A. 12 RTT. ✅
    - B. 7 RTT.
    - C. 6 RTT.
    - D. 2 RTT.
    - *Giải thích:* Đáp án đúng: Đúng: có $1+5=6$ đối tượng, mỗi đối tượng cần một kết nối TCP riêng tốn $2\text{ RTT}$, nên tổng cộng là $6 \times 2 = 12\text{ RTT}$.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t02__p1` (4 đại diện + 4 mở rộng)

Trình duyệt Web (Giáo trình MTA/Slide 13 Ch05) gồm 3 thành phần: Bộ điều khiển (Controller), Giao thức khách (Client Protocols — HTTP/FTP) và Bộ thông dịch (Interpreters — HTML/CSS/JS). Tài liệu Web chia 3 loại: Tĩnh (Static — lưu sẵn), Động (Dynamic — sinh tại Server khi có yêu cầu), Chủ động (Active — chạy mã tại Browser/Client).

- `[ĐẠI DIỆN]` (id:`0b1e9dee` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Một chương trình phía máy chủ tạo nội dung mới cho mỗi yêu cầu của trình duyệt thuộc loại tài liệu web nào?
  - A. Tài liệu tĩnh, vì nội dung được lưu sẵn thành tệp và gửi nguyên vẹn cho trình duyệt.
  - B. Tài liệu chủ động, vì chương trình chạy trên trình duyệt và tự thay đổi giao diện.
  - C. Tài liệu động phía máy chủ, vì máy chủ sinh nội dung khi xử lý yêu cầu. ✅
  - D. Tài liệu đệm cục bộ, vì trình duyệt lưu bản sao để dùng lại ở lần truy cập sau.
  - *Giải thích:* Đáp án đúng: Đúng: nội dung được máy chủ sinh ra khi xử lý yêu cầu nên đây là tài liệu động phía máy chủ.
  - `[MỞ RỘNG của 0b1e9dee]` (id:`5eb90d90` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Một trang web gửi kèm chương trình JavaScript; khi người dùng mở trang, chương trình này chạy ngay trên trình duyệt để liên tục cập nhật biểu đồ mà máy chủ không phải sinh lại trang. Đây là loại tài liệu web nào?
    - A. Tài liệu tĩnh, vì nội dung được lưu sẵn thành tệp và gửi nguyên vẹn cho trình duyệt.
    - B. Tài liệu động phía máy chủ, vì máy chủ sinh nội dung mới mỗi khi nhận yêu cầu.
    - C. Tài liệu chủ động, vì chương trình chạy trên trình duyệt và tự thay đổi nội dung hiển thị. ✅
    - D. Tài liệu đệm cục bộ, vì trình duyệt lưu bản sao để dùng lại ở lần truy cập sau.
    - *Giải thích:* Đáp án đúng: Đúng, vì chương trình JavaScript chạy phía máy khách và tự thay đổi nội dung hiển thị là đặc trưng của tài liệu chủ động.
- `[ĐẠI DIỆN]` (id:`7f1c0f06` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Theo thời điểm và nơi xác định nội dung hiển thị (theo bài giảng Tầng Ứng dụng), tài liệu Web được phân thành ba nhóm nào?
  - A. Tài liệu tĩnh (Static — lưu sẵn), tài liệu động (Dynamic — sinh tại máy chủ) và tài liệu chủ động (Active — chạy tại trình duyệt). ✅
  - B. Tài liệu văn bản (Plaintext), tài liệu nhị phân (Binary — nén ZIP) và tài liệu mã hóa (Encrypted — chỉ đọc qua SSH).
  - C. Tài liệu cục bộ (Local — trên ổ cứng), tài liệu trung gian (Proxy — trên router) và tài liệu gốc (Root — trên DNS).
  - D. Tài liệu đồng bộ (Sync — dùng UDP), tài liệu bất đồng bộ (Async — dùng ICMP) và tài liệu phát luồng (Stream — dùng ARP).
  - *Giải thích:* Đáp án đúng: Đúng: Static đã lưu sẵn, Dynamic được máy chủ sinh khi có yêu cầu, còn Active chứa mã chạy tại trình duyệt để xác định nội dung hiển thị.
  - `[MỞ RỘNG của 7f1c0f06]` (id:`211a3502` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Ba trang Web hoạt động như sau: (1) máy chủ gửi nguyên file HTML đã lưu sẵn cho mọi người dùng; (2) máy chủ truy vấn cơ sở dữ liệu rồi mới sinh trang kết quả riêng cho từng yêu cầu; (3) máy chủ gửi một chương trình xuống để trình duyệt tự thực thi và cập nhật nội dung hiển thị. Thứ tự phân loại đúng của ba trang này là gì?
    - A. (1) Tài liệu động, (2) tài liệu tĩnh, (3) tài liệu chủ động.
    - B. (1) Tài liệu tĩnh, (2) tài liệu chủ động, (3) tài liệu động.
    - C. (1) Tài liệu tĩnh, (2) tài liệu động, (3) tài liệu chủ động. ✅
    - D. (1) Tài liệu chủ động, (2) tài liệu động, (3) tài liệu tĩnh.
    - *Giải thích:* Đáp án đúng: Đúng vì ba trang lần lượt tương ứng với lưu sẵn, sinh tại máy chủ và chạy tại trình duyệt.
- `[ĐẠI DIỆN]` (id:`930c2248` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Theo mô hình kiến trúc trình duyệt Web trong giáo trình, ba thành phần chính phối hợp để nhận thao tác người dùng, tải tài liệu và hiển thị lên màn hình là gì?
  - A. Bộ điều khiển (Controller), các giao thức khách (Client Protocols như HTTP/FTP) và các bộ thông dịch (Interpreters như HTML/JS). ✅
  - B. Bộ định tuyến (Router), bảng phân giải địa chỉ (ARP Cache) và bộ đệm kiểm soát tắc nghẽn (Congestion Window).
  - C. Máy chủ tên miền gốc (Root DNS), bộ cân bằng tải (Load Balancer) và tường lửa trạng thái (Stateful Firewall).
  - D. Bộ mã hóa đường truyền (Line Coder), bộ kiểm tra vòng dư (CRC Checker) và bộ chia mạng con (Subnet Calculator).
  - *Giải thích:* Đáp án đúng: Đúng: Controller điều phối thao tác, Client Protocols tải tài liệu bằng HTTP/FTP, còn Interpreters xử lý HTML/CSS/JS để hiển thị.
  - `[MỞ RỘNG của 930c2248]` (id:`cbb45940` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Người dùng mở một trang chứa HTML và JavaScript qua HTTPS. Trong mô hình trình duyệt Web, thành phần nào phân tích và thực thi nội dung trang để hiển thị, thay vì trực tiếp gửi yêu cầu tải tài liệu qua mạng?
    - A. Bộ điều khiển (Controller), thành phần tiếp nhận thao tác người dùng và điều phối hoạt động của trình duyệt.
    - B. Các giao thức khách (Client Protocols), thành phần gửi yêu cầu HTTP hoặc FTP để tải tài liệu từ máy chủ.
    - C. Các bộ thông dịch (Interpreters), thành phần phân tích HTML và thực thi JavaScript để tạo nội dung hiển thị. ✅
    - D. Bộ nhớ đệm trang (Page Cache), thành phần lưu bản sao tài liệu đã tải để giảm thời gian truy cập lại.
    - *Giải thích:* Đáp án đúng: Đúng: Interpreters phân tích HTML và thực thi JavaScript để hiển thị trang.
- `[ĐẠI DIỆN]` (id:`951d1d35` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Khi người dùng gõ `https://example.edu.vn` vào trình duyệt (cache trống), thứ tự các bước chính xác diễn ra để tải trang chủ là gì?
  - A. Gửi HTTP GET → Bắt tay TCP 3 bước → Truy vấn DNS → Bắt tay TLS.
  - B. Truy vấn DNS tìm IP → Bắt tay TCP 3 bước → Bắt tay TLS → Gửi HTTP Request & nhận Response. ✅
  - C. Bắt tay TLS → Truy vấn DNS → Gửi HTTP Response → Bắt tay TCP.
  - D. Gửi ARP đến Web server ngoài Internet → Truy vấn DNS → Gửi HTTP GET.
  - *Giải thích:* Đáp án đúng: Đúng: Luồng truy cập Web tổng hợp chuẩn: DNS phân giải tên miền sang IP → TCP 3-way handshake (cổng 443) → TLS handshake → trao đổi HTTP Request/Response.
  - `[MỞ RỘNG của 951d1d35]` (id:`4031c935` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trình duyệt đang giữ một kết nối HTTPS persistent còn hiệu lực tới portal.example.vn:443. Người dùng nhấp vào liên kết tới một trang khác trên cùng máy chủ và cùng cổng. Bước nào diễn ra ngay tiếp theo để lấy nội dung mới?
    - A. Truy vấn DNS lại, bắt tay TCP mới và bắt tay TLS mới, rồi mới gửi HTTP request đi.
    - B. Gửi ARP trực tiếp tới máy chủ web ngoài Internet, rồi gửi HTTP request bằng giao thức UDP.
    - C. Gửi HTTP request qua kết nối TLS trên TCP hiện có, rồi nhận HTTP response từ máy chủ. ✅
    - D. Bắt tay TLS mới trên kết nối hiện có, truy vấn DNS sau, rồi mới gửi HTTP request đi.
    - *Giải thích:* Đáp án đúng: Đúng vì HTTP request có thể gửi ngay qua phiên TLS/TCP hiện có tới cùng máy chủ.

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t02__t1` (3 đại diện + 5 mở rộng)

Nhầm số thông điệp HTTP (Request + Response $= 2 \times \text{số đối tượng}$) với số kết nối TCP (Persistent chỉ cần 1 kết nối TCP nhưng vẫn gửi đủ từng cặp Request/Response!).

- `[ĐẠI DIỆN]` (id:`08913793` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p5`, `t1`])
  **Câu hỏi:** Trang web gồm 1 HTML và 4 ảnh trên cùng máy chủ. Dùng HTTP/1.1 kết nối bền vững, không bộ nhớ đệm, tổng số thông điệp yêu cầu và đáp ứng là bao nhiêu?
  - A. 1 yêu cầu và 5 đáp ứng, vì máy chủ tự gửi thêm ảnh sau HTML.
  - B. 5 yêu cầu và 1 đáp ứng, vì máy chủ gộp mọi tài nguyên vào một đáp ứng.
  - C. 1 yêu cầu và 1 đáp ứng, vì kết nối bền vững gộp mọi tài nguyên thành một.
  - D. 5 yêu cầu và 5 đáp ứng, tương ứng HTML và bốn ảnh của trang. ✅
  - *Giải thích:* Đáp án đúng: Đúng: có 5 đối tượng gồm 1 HTML và 4 ảnh, nên cần 5 yêu cầu và nhận 5 đáp ứng trên cùng kết nối bền vững.
  - `[MỞ RỘNG của 08913793]` (id:`7275de5b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p5`, `t1`])
    **Câu hỏi:** Một trang gồm 1 tệp HTML và 8 ảnh trên cùng một máy chủ. Ba ảnh đã có trong bộ nhớ đệm và còn hạn sử dụng, các tài nguyên còn lại chưa được lưu đệm. Với HTTP/1.1 kết nối bền vững, trình duyệt trao đổi bao nhiêu thông điệp yêu cầu và đáp ứng?
    - A. 6 yêu cầu và 6 đáp ứng, gồm HTML và năm ảnh chưa có trong bộ nhớ đệm. ✅
    - B. 9 yêu cầu và 9 đáp ứng, gồm HTML và toàn bộ tám ảnh của trang web.
    - C. 6 yêu cầu và 9 đáp ứng, vì máy chủ vẫn gửi cả ba ảnh đã được lưu đệm.
    - D. 1 yêu cầu và 6 đáp ứng, vì máy chủ tự gửi thêm năm ảnh sau tệp HTML.
    - *Giải thích:* Đáp án đúng: Đúng: chỉ HTML và năm ảnh chưa lưu đệm cần được tải.
  - `[MỞ RỘNG của 08913793]` (id:`92c44ba7` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p5`, `t1`])
    **Câu hỏi:** Một trang gồm 1 tệp HTML, 3 tệp CSS và 6 ảnh, tất cả nằm trên cùng một máy chủ và chưa có trong bộ nhớ đệm. Nếu trình duyệt dùng HTTP/1.1 với kết nối bền vững thì tổng số thông điệp yêu cầu và đáp ứng là bao nhiêu?
    - A. 1 yêu cầu và 10 đáp ứng, vì máy chủ tự gửi các tài nguyên còn lại sau HTML.
    - B. 10 yêu cầu và 1 đáp ứng, vì máy chủ gộp mọi tài nguyên vào một đáp ứng chung.
    - C. 10 yêu cầu và 10 đáp ứng, tương ứng với HTML, ba tệp CSS và sáu ảnh của trang. ✅
    - D. 1 yêu cầu và 1 đáp ứng, vì kết nối bền vững gộp mọi tài nguyên thành một cặp.
    - *Giải thích:* Đáp án đúng: Đúng: 10 tài nguyên tạo thành 10 cặp yêu cầu và đáp ứng.
- `[ĐẠI DIỆN]` (id:`341b0946` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p5`, `t1`])
  **Câu hỏi:** Trang web có HTML trên máy chủ S1 và 10 ảnh trên máy chủ S2. Nếu trình duyệt dùng HTTP/1.1 kết nối bền vững, tối đa một kết nối TCP tới mỗi máy chủ, cần bao nhiêu kết nối TCP?
  - A. 11 kết nối: một cho HTML và mười kết nối riêng cho mười ảnh trên S2.
  - B. 2 kết nối: một tới S1 cho HTML và một tới S2 dùng lại cho cả 10 ảnh. ✅
  - C. 1 kết nối dùng chung cho cả S1 và S2 vì hai máy chủ cùng phục vụ một trang.
  - D. 12 kết nối: một kết nối điều khiển và mười một kết nối cho từng tài nguyên.
  - *Giải thích:* Đáp án đúng: Đúng: cần một kết nối bền vững tới S1 để lấy HTML và một kết nối bền vững tới S2 được tái sử dụng cho cả 10 ảnh.
  - `[MỞ RỘNG của 341b0946]` (id:`042b29c5` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p5`, `t1`])
    **Câu hỏi:** Trang web gồm tệp HTML và 20 ảnh, tất cả đều đặt trên cùng một máy chủ S. Nếu trình duyệt dùng HTTP/1.1 kết nối bền vững, tối đa một kết nối TCP tới máy chủ, cần bao nhiêu kết nối TCP để tải toàn bộ trang?
    - A. 21 kết nối: một kết nối riêng cho HTML và cho mỗi ảnh trong số hai mươi ảnh.
    - B. 20 kết nối: HTML dùng chung với ảnh đầu tiên, mười chín ảnh còn lại dùng riêng.
    - C. 2 kết nối: một kết nối cho HTML và một kết nối dùng lại cho cả hai mươi ảnh.
    - D. 1 kết nối: kết nối tới S được dùng lại tuần tự cho HTML và cả hai mươi ảnh. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì một kết nối bền vững tới S phục vụ tuần tự mọi đối tượng của trang.
  - `[MỞ RỘNG của 341b0946]` (id:`e96c9888` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p5`, `t1`])
    **Câu hỏi:** Trang web có HTML trên máy chủ S1, 18 ảnh trên máy chủ S2 và 6 tệp CSS/JS trên máy chủ S3. Nếu trình duyệt dùng HTTP/1.1 kết nối bền vững, tối đa một kết nối TCP tới mỗi máy chủ, cần bao nhiêu kết nối TCP để tải toàn bộ trang?
    - A. 25 kết nối: một cho HTML và hai mươi bốn kết nối riêng cho từng tài nguyên nhúng.
    - B. 3 kết nối: một tới mỗi máy chủ S1, S2 và S3, dùng lại cho mọi tài nguyên trên đó. ✅
    - C. 1 kết nối dùng chung cho cả ba máy chủ vì chúng cùng phục vụ một trang web duy nhất.
    - D. 24 kết nối: chỉ tính các tài nguyên nhúng, HTML được tải trên kết nối điều khiển riêng.
    - *Giải thích:* Đáp án đúng: Đúng vì mỗi máy chủ dùng một kết nối bền vững cho mọi đối tượng đặt trên nó.
- `[ĐẠI DIỆN]` (id:`89bb472b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t1`])
  **Câu hỏi:** Một trang gồm 1 tệp HTML và 20 ảnh riêng biệt trên cùng máy chủ, không dùng bộ nhớ đệm. Trình duyệt cần tối thiểu bao nhiêu yêu cầu HTTP để lấy đủ trang?
  - A. 21 yêu cầu: một cho HTML và một cho mỗi ảnh trong 20 ảnh còn lại. ✅
  - B. 20 yêu cầu: HTML được gửi kèm trong yêu cầu lấy ảnh đầu tiên của trang.
  - C. 1 yêu cầu: máy chủ tự gộp HTML và mọi ảnh vào một đáp ứng duy nhất.
  - D. 42 yêu cầu: mỗi tài nguyên cần một yêu cầu mở kết nối và một yêu cầu lấy dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: mỗi đối tượng riêng biệt cần một yêu cầu HTTP, nên tổng số yêu cầu là $1 + 20 = 21$, bất kể các yêu cầu dùng chung kết nối TCP hay không.
  - `[MỞ RỘNG của 89bb472b]` (id:`6f588b9d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t1`])
    **Câu hỏi:** Một trang thương mại điện tử gồm 1 tệp HTML, 3 tệp CSS, 4 tệp JavaScript và 8 ảnh riêng biệt trên cùng máy chủ, không dùng bộ nhớ đệm, không gộp hay nhúng nội tuyến. Trình duyệt cần tối thiểu bao nhiêu yêu cầu HTTP để lấy đủ mọi tài nguyên của trang?
    - A. 8 yêu cầu: chỉ các ảnh cần yêu cầu riêng, còn HTML, CSS và JavaScript được gửi kèm nhau.
    - B. 12 yêu cầu: một cho HTML và bảy cho các tệp CSS, JavaScript; ảnh được gửi kèm tự động.
    - C. 16 yêu cầu: một cho HTML và một cho mỗi tệp CSS, JavaScript và ảnh còn lại của trang. ✅
    - D. 32 yêu cầu: mỗi tài nguyên cần một yêu cầu mở kết nối và một yêu cầu lấy dữ liệu riêng.
    - *Giải thích:* Đáp án đúng: Đúng vì tổng số tài nguyên riêng biệt là 1 + 3 + 4 + 8 = 16.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t02__p2` (5 đại diện + 10 mở rộng)

HTTP là giao thức không trạng thái (Stateless) chạy trên TCP cổng 80 (HTTPS cổng 443). Các phương thức chính gồm: `GET` (lấy tài nguyên), `POST` (gửi dữ liệu biểu mẫu lên máy chủ xử lý), `HEAD` (chỉ lấy phần tiêu đề, không lấy body), `PUT` (tải/ghi đè tệp lên server) và `DELETE` (xóa tài nguyên).

- `[ĐẠI DIỆN]` (id:`20024f8c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Phương thức HTTP nào yêu cầu máy chủ trả tiêu đề như với GET nhưng không trả phần thân tài nguyên?
  - A. `HEAD` — lấy siêu dữ liệu của tài nguyên mà không tải nội dung thân. ✅
  - B. `GET` — lấy tài nguyên và nhận cả tiêu đề lẫn nội dung thân.
  - C. `POST` — gửi dữ liệu lên máy chủ để xử lý hoặc tạo tài nguyên.
  - D. `PUT` — đặt nội dung tài nguyên tại URI được chỉ định trong yêu cầu.
  - *Giải thích:* Đáp án đúng: Đúng: HEAD cho máy chủ xử lý như GET về phần tiêu đề, nhưng đáp ứng bỏ qua body nên chỉ nhận siêu dữ liệu.
  - `[MỞ RỘNG của 20024f8c]` (id:`5491e89a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một công cụ giám sát cần kiểm tra dung lượng và thời điểm sửa đổi của một tệp lớn trên web server mỗi phút mà không tốn băng thông tải nội dung tệp. Nên dùng phương thức HTTP nào và vì sao?
    - A. Dùng GET vì máy chủ chỉ gửi phần header khi client không yêu cầu body trong request.
    - B. Dùng POST vì máy chủ trả metadata trong body nhưng không kèm theo nội dung tệp gốc.
    - C. Dùng HEAD vì máy chủ trả header giống GET nhưng không gửi phần body chứa tệp. ✅
    - D. Dùng PUT vì máy chủ chỉ xác nhận trạng thái của tệp mà không truyền dữ liệu xuống client.
    - *Giải thích:* Đáp án đúng: Đúng, HEAD chỉ lấy header phản hồi và bỏ qua body.
  - `[MỞ RỘNG của 20024f8c]` (id:`6198bee4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Sự khác biệt chính giữa phương thức HTTP GET và HEAD là gì?
    - A. HEAD chỉ yêu cầu phần tiêu đề phản hồi, không tải phần nội dung thân (body). ✅
    - B. GET chỉ dùng để xóa tệp trên máy chủ còn HEAD dùng để tạo mới dữ liệu.
    - C. HEAD chỉ chạy trên giao thức UDP cổng 53 còn GET chạy trên TCP cổng 80.
    - D. GET luôn mã hóa dữ liệu bằng RSA còn HEAD gửi toàn bộ dữ liệu dạng nhị phân.
    - *Giải thích:* Đáp án đúng: Đúng: HEAD giống GET ở phần tiêu đề phản hồi nhưng máy chủ bỏ qua body, nên client kiểm tra được siêu dữ liệu mà không tải nội dung tài nguyên.
- `[ĐẠI DIỆN]` (id:`255f4b5f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Một trình khách muốn biết máy chủ cho phép những phương thức nào đối với một URI cụ thể, đồng thời không yêu cầu tải hay thay đổi tài nguyên đó. Phương thức HTTP nào phù hợp nhất?
  - A. GET — yêu cầu máy chủ gửi lại biểu diễn của tài nguyên tại URI.
  - B. POST — gửi dữ liệu để máy chủ xử lý hoặc tạo tài nguyên mới.
  - C. OPTIONS — truy vấn các phương thức được máy chủ hỗ trợ tại URI. ✅
  - D. DELETE — yêu cầu máy chủ xóa tài nguyên được xác định bởi URI.
  - *Giải thích:* Đáp án đúng: Đúng. OPTIONS truy vấn các phương thức máy chủ hỗ trợ cho URI, thường qua trường Allow.
- `[ĐẠI DIỆN]` (id:`2ea0a7a6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
  **Câu hỏi:** Vì sao ứng dụng web thường dùng cookie dù trình duyệt đã kết nối được tới máy chủ bằng HTTP?
  - A. Vì HTTP không tự mã hóa dữ liệu, nên cookie thay thế TLS để bảo vệ nội dung truyền tải.
  - B. Vì trình duyệt không phân giải được tên miền nếu máy chủ chưa gửi cookie cho nó.
  - C. Vì TCP không truyền được văn bản, nên cookie đóng gói mọi yêu cầu thành dữ liệu nhị phân.
  - D. Vì HTTP vốn phi trạng thái, cookie giúp máy chủ nhận diện các yêu cầu thuộc cùng phiên. ✅
  - *Giải thích:* Đáp án đúng: Đúng: HTTP phi trạng thái nên máy chủ không tự nhớ các yêu cầu trước. Cookie mang mã nhận diện giúp máy chủ liên kết các yêu cầu của cùng một phiên hoặc người dùng.
  - `[MỞ RỘNG của 2ea0a7a6]` (id:`2dc62471` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Người dùng chọn ngôn ngữ tiếng Việt trên một trang tin, đóng trình duyệt rồi mở lại trang vào hôm sau và vẫn thấy giao diện tiếng Việt. Điều này chủ yếu nhờ cơ chế nào?
    - A. Kết nối TCP cũ vẫn được duy trì liên tục kể cả khi trình duyệt đã đóng.
    - B. Địa chỉ IP của người dùng luôn chứa thông tin về ngôn ngữ đã lựa chọn.
    - C. Cookie được trình duyệt lưu lại và gửi kèm để máy chủ khôi phục tùy chọn. ✅
    - D. Tiêu đề Host tự động ghi nhớ mọi tùy chọn cá nhân của từng người dùng.
    - *Giải thích:* Đáp án đúng: Đúng vì Cookie lưu mã nhận diện hoặc tùy chọn để gửi lại cho máy chủ.
  - `[MỞ RỘNG của 2ea0a7a6]` (id:`e8e9234b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Sau khi người dùng đăng nhập thành công lần đầu, máy chủ muốn trình duyệt tự gửi lại mã phiên trong các yêu cầu HTTP tiếp theo. Máy chủ cần thực hiện thao tác nào trong phản hồi đầu tiên?
    - A. Đặt Session ID vào header Cookie của phản hồi để trình duyệt lưu trữ lại.
    - B. Mở một kết nối TCP riêng cho từng trang để máy chủ ghi nhớ người dùng.
    - C. Gửi header Set-Cookie chứa Session ID để trình duyệt lưu và gửi lại sau. ✅
    - D. Gán một địa chỉ IP cố định cho trình duyệt để máy chủ nhận diện yêu cầu.
    - *Giải thích:* Đáp án đúng: Set-Cookie là cơ chế máy chủ yêu cầu trình duyệt lưu thông tin phiên làm việc.
  - `[MỞ RỘNG của 2ea0a7a6]` (id:`ec2e80ae` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Hai sinh viên dùng chung một máy tính ở thư viện nhưng đăng nhập hai tài khoản khác nhau trên cùng một website vào hai thời điểm khác nhau. Vì sao máy chủ không thể chỉ dựa vào địa chỉ IP của máy tính để phân biệt hai phiên làm việc?
    - A. Vì địa chỉ IP thay đổi sau mỗi yêu cầu HTTP nên không thể dùng để nhận diện máy tính.
    - B. Vì HTTP yêu cầu mỗi người dùng phải có một địa chỉ IP công cộng riêng để truy cập web.
    - C. Vì nhiều phiên khác nhau có thể dùng chung IP, còn cookie giúp phân biệt từng phiên cụ thể. ✅
    - D. Vì cookie thay thế địa chỉ IP trong quá trình định tuyến gói tin từ máy chủ về trình duyệt.
    - *Giải thích:* Đáp án đúng: Đúng: cookie phân biệt phiên ứng dụng, trong khi IP có thể được nhiều phiên dùng chung.
- `[ĐẠI DIỆN]` (id:`8d8367fa` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p6`])
  **Câu hỏi:** Phương thức HTTP nào thường dùng để gửi dữ liệu biểu mẫu đăng nhập lên máy chủ xử lý?
  - A. `POST` — gửi dữ liệu trong thân yêu cầu để máy chủ xử lý. ✅
  - B. `HEAD` — lấy tiêu đề tài nguyên mà không nhận phần thân đáp ứng.
  - C. `OPTIONS` — hỏi máy chủ về các phương thức được hỗ trợ tại tài nguyên.
  - D. `TRACE` — yêu cầu máy chủ phản hồi lại thông điệp để chẩn đoán.
  - *Giải thích:* Đáp án đúng: Đúng: POST gửi dữ liệu biểu mẫu trong thân yêu cầu để máy chủ xử lý, phù hợp với đăng nhập hoặc đặt hàng.
  - `[MỞ RỘNG của 8d8367fa]` (id:`528fece1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p6`])
    **Câu hỏi:** Trong HTTP, phương thức nào được thiết kế để gửi dữ liệu biểu mẫu (như đăng nhập hoặc đặt hàng) nằm trong thân thông điệp Request lên máy chủ xử lý?
    - A. POST. ✅
    - B. HEAD.
    - C. TRACE.
    - D. OPTIONS.
    - *Giải thích:* Đáp án đúng: Đúng: POST đặt dữ liệu biểu mẫu trong phần thân của yêu cầu để máy chủ nhận và xử lý, chẳng hạn khi đăng nhập hoặc đặt hàng.
  - `[MỞ RỘNG của 8d8367fa]` (id:`a6a03028` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Khi người dùng gửi biểu mẫu đăng nhập, dữ liệu tài khoản cần được đặt trong thân yêu cầu để máy chủ xử lý và tạo phiên làm việc. Phương thức HTTP nào phù hợp nhất?
    - A. PUT để tạo mới hoặc thay thế tài nguyên tại URI xác định
    - B. DELETE để yêu cầu máy chủ loại bỏ tài nguyên được chỉ định
    - C. GET để truy xuất tài nguyên và nhận nội dung phản hồi về
    - D. POST để gửi dữ liệu biểu mẫu cho máy chủ xử lý theo yêu cầu ✅
    - *Giải thích:* Đáp án đúng: POST gửi dữ liệu trong thân yêu cầu để máy chủ xử lý.
- `[ĐẠI DIỆN]` (id:`d6e878ec` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** HTTP thông thường (không mã hóa) dùng giao thức giao vận nào và cổng mặc định nào?
  - A. UDP, cổng 80, vì mỗi yêu cầu HTTP là một datagram độc lập không cần kết nối riêng biệt.
  - B. TCP, cổng 80, với kết nối được thiết lập trước khi trao đổi yêu cầu và đáp ứng. ✅
  - C. TCP, cổng 443, với mọi yêu cầu HTTP đều được mã hóa bằng TLS mặc định.
  - D. UDP, cổng 53, vì trình duyệt dùng cùng cổng với truy vấn tên miền DNS.
  - *Giải thích:* Đáp án đúng: HTTP chạy trên TCP cổng 80, sau khi bắt tay ba bước thiết lập kết nối mới trao đổi yêu cầu và đáp ứng.
  - `[MỞ RỘNG của d6e878ec]` (id:`773a1b14` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Một máy chủ HTTP chỉ lắng nghe ở cổng 8080, nhưng người dùng nhập URL http://www.example.com/index.html. Trình duyệt sẽ thử kết nối tới cổng TCP nào?
    - A. Cổng 8080, vì trình duyệt tự dò cổng HTTP đang mở trên máy chủ.
    - B. Cổng 443, vì URL không ghi cổng nên luôn chuyển sang HTTPS.
    - C. Cổng 80, vì lược đồ http dùng cổng mặc định khi URL không ghi cổng. ✅
    - D. Cổng 21, vì trình duyệt tải tệp index.html qua kênh điều khiển FTP.
    - *Giải thích:* Đáp án đúng: Đúng: http không ghi cổng trong URL thì mặc định dùng cổng 80.
  - `[MỞ RỘNG của d6e878ec]` (id:`99732c85` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Người dùng nhập http://thuvien.example/bai-giang.html vào trình duyệt, URL không ghi số cổng và máy chủ dùng cấu hình mặc định. Trước khi gửi yêu cầu GET, trình duyệt thiết lập kênh giao vận nào tới cổng nào của máy chủ?
    - A. Kết nối UDP tới cổng 53, rồi gửi GET trong một datagram không cần bắt tay trước.
    - B. Kết nối TCP tới cổng 443, rồi gửi GET qua kênh đã mã hóa TLS theo mặc định.
    - C. Kết nối TCP tới cổng 80, rồi gửi GET trên kênh tin cậy đã thiết lập trước đó. ✅
    - D. Kết nối UDP tới cổng 80, rồi gửi GET mà không cần xác nhận hay truyền lại.
    - *Giải thích:* Đáp án đúng: Đúng: HTTP thường dùng TCP và cổng máy chủ mặc định là 80.
  - `[MỞ RỘNG của d6e878ec]` (id:`e32d224a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** URL `http://www.example.com/index.html` không ghi cổng. Trình duyệt kết nối tới cổng TCP mặc định nào?
    - A. Cổng 443, vì mọi trang web hiện nay đều mặc định dùng HTTPS mã hóa.
    - B. Cổng 8080, vì đây là cổng thay thế mặc định cho máy chủ web nội bộ.
    - C. Cổng 21, vì trình duyệt tải tệp HTML bằng kênh điều khiển FTP.
    - D. Cổng 80, vì đây là cổng mặc định gắn với lược đồ http trong URL. ✅
    - *Giải thích:* Đáp án đúng: Khi URL dùng lược đồ http và không ghi cổng, trình duyệt mặc định kết nối TCP tới cổng 80.

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t02__t2` (1 đại diện + 1 mở rộng)

Nhầm mã `4xx` (lỗi client) với `5xx` (lỗi server).

- `[ĐẠI DIỆN]` (id:`5dfd258b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t2`])
  **Câu hỏi:** Nhóm mã trạng thái HTTP 2xx, 3xx, 4xx và 5xx lần lượt có ý nghĩa gì?
  - A. 2xx: lỗi máy khách; 3xx: thành công; 4xx: chuyển hướng; 5xx: lỗi máy chủ.
  - B. 2xx: chuyển hướng; 3xx: lỗi máy chủ; 4xx: thành công; 5xx: lỗi máy khách.
  - C. 2xx: thành công; 3xx: lỗi máy chủ; 4xx: chuyển hướng; 5xx: lỗi máy khách.
  - D. 2xx: thành công; 3xx: chuyển hướng; 4xx: lỗi phía máy khách; 5xx: lỗi phía máy chủ. ✅
  - *Giải thích:* Đáp án đúng: Đúng: chữ số đầu cho biết nhóm kết quả, gồm 2xx thành công, 3xx chuyển hướng, 4xx lỗi máy khách và 5xx lỗi máy chủ.
  - `[MỞ RỘNG của 5dfd258b]` (id:`17c494ba` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t2`])
    **Câu hỏi:** Một máy chủ HTTP lần lượt trả về các mã 201, 302, 403 và 503. Nhận xét nào đúng về ý nghĩa của bốn mã này theo thứ tự đã nêu?
    - A. Thành công; lỗi phía máy chủ; chuyển hướng; lỗi phía máy khách.
    - B. Lỗi phía máy khách; chuyển hướng; thành công; lỗi phía máy chủ.
    - C. Thành công; chuyển hướng; lỗi phía máy khách; lỗi phía máy chủ. ✅
    - D. Chuyển hướng; thành công; lỗi phía máy chủ; lỗi phía máy khách.
    - *Giải thích:* Đáp án đúng: Đúng vì các mã lần lượt thuộc nhóm 2xx, 3xx, 4xx và 5xx.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t02__p3` (4 đại diện + 8 mở rộng)

Cơ chế **Cookie** trong HTTP (Slide 31–34 ch05.pptx) giúp duy trì trạng thái phiên làm việc/giỏ hàng gồm đúng 4 thành phần: (1) dòng header `Set-Cookie` trong thông điệp HTTP Response từ server, (2) dòng header `Cookie` trong các HTTP Request tiếp theo từ client, (3) tệp cookie được trình duyệt lưu giữ trên máy người dùng, và (4) cơ sở dữ liệu hậu trường ánh xạ mã cookie tại máy chủ Web.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:2ea0a7a6` — Vì sao ứng dụng web thường dùng cookie dù trình duyệt đã kết nối được tới máy chủ bằng HTTP?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 2ea0a7a6]` `id:2dc62471` — Người dùng chọn ngôn ngữ tiếng Việt trên một trang tin, đóng trình duyệt rồi mở lại trang vào hôm sau và vẫn thấy giao…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 2ea0a7a6]` `id:e8e9234b` — Sau khi người dùng đăng nhập thành công lần đầu, máy chủ muốn trình duyệt tự gửi lại mã phiên trong các yêu cầu HTTP ti…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 2ea0a7a6]` `id:ec2e80ae` — Hai sinh viên dùng chung một máy tính ở thư viện nhưng đăng nhập hai tài khoản khác nhau trên cùng một website vào hai…
- `[ĐẠI DIỆN]` (id:`3d0f263d` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Khi máy chủ web lần đầu cấp mã phiên làm việc mới cho trình duyệt và ở các lần truy cập sau trình duyệt gửi trả lại mã đó, cặp tiêu đề HTTP nào được dùng theo đúng thứ tự?
  - A. Response chứa Set-Cookie; các Request sau chứa Cookie. ✅
  - B. Response chứa Cookie; các Request sau chứa Set-Cookie.
  - C. Cả Response lẫn Request đều chỉ chứa tiêu đề Host.
  - D. Response chứa Location; các Request sau chứa User-Agent.
  - *Giải thích:* Đáp án đúng: Đúng: máy chủ cấp mã qua Set-Cookie trong Response, trình duyệt lưu lại rồi gửi mã đó trong tiêu đề Cookie của các Request tiếp theo.
  - `[MỞ RỘNG của 3d0f263d]` (id:`1f320c84` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trình duyệt đã lưu hai cookie session=abc và theme=dark cho cùng một trang web. Ở lần tải trang tiếp theo, trình duyệt gửi hai cookie này trong HTTP Request như thế nào?
    - A. Gửi hai tiêu đề Set-Cookie riêng biệt, mỗi tiêu đề chứa một cặp tên=giá trị của cookie.
    - B. Gửi một tiêu đề Cookie duy nhất, các cặp tên=giá trị được ngăn cách bằng dấu chấm phẩy. ✅
    - C. Gửi hai tiêu đề Location riêng biệt, mỗi tiêu đề chứa một cặp tên=giá trị của cookie.
    - D. Gửi một tiêu đề Host duy nhất, các cặp tên=giá trị được ngăn cách bằng dấu chấm phẩy.
    - *Giải thích:* Đáp án đúng: Đúng: một tiêu đề Cookie chứa các cặp tên=giá trị ngăn cách bằng dấu chấm phẩy.
- `[ĐẠI DIỆN]` (id:`50a74a5c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Sau khi máy chủ web đặt cookie, trình duyệt xử lý cookie đó thế nào trong các yêu cầu tiếp theo?
  - A. Trình duyệt lưu cookie và tự đính kèm vào yêu cầu gửi tới máy chủ phù hợp. ✅
  - B. Trình duyệt chỉ gửi cookie một lần trong bắt tay TCP rồi xóa khỏi bộ nhớ của trình duyệt.
  - C. Máy chủ tự truy cập ổ cứng của máy khách để đọc cookie mỗi khi cần.
  - D. Người dùng phải nhập lại nội dung cookie vào mỗi yêu cầu HTTP tiếp theo.
  - *Giải thích:* Đáp án đúng: Đúng: trình duyệt lưu cookie và tự gửi lại trong tiêu đề Cookie khi yêu cầu tới máy chủ, miền và đường dẫn phù hợp.
  - `[MỞ RỘNG của 50a74a5c]` (id:`25acdbc6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Người dùng đăng nhập một trang mua sắm, máy chủ trả về tiêu đề Set-Cookie: session=abc123. Khi trình duyệt gửi yêu cầu HTTP tiếp theo tới cùng trang, điều gì xảy ra?
    - A. Trình duyệt tự thêm tiêu đề Cookie: session=abc123 vào yêu cầu gửi đi. ✅
    - B. Trình duyệt tự thêm tiêu đề Set-Cookie: session=abc123 vào yêu cầu gửi đi.
    - C. Máy chủ tự thêm tiêu đề Cookie: session=abc123 vào yêu cầu của trình duyệt.
    - D. Trình duyệt xóa session=abc123 và yêu cầu người dùng đăng nhập lại ngay.
    - *Giải thích:* Đáp án đúng: Đúng: trình duyệt lưu cookie và tự đính kèm bằng tiêu đề Cookie.
  - `[MỞ RỘNG của 50a74a5c]` (id:`f8d87e24` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** HTTP vốn không lưu trạng thái giữa các yêu cầu, nhưng giỏ hàng trên một trang web vẫn được nhớ khi người dùng chuyển trang. Cơ chế nào giải thích điều này?
    - A. Kết nối TCP tự lưu toàn bộ giỏ hàng và khôi phục nó ở mỗi yêu cầu mới.
    - B. Trình duyệt gửi lại cookie định danh phiên, máy chủ dùng nó tra cứu giỏ hàng. ✅
    - C. Địa chỉ IP của máy khách được dùng làm khóa duy nhất để lưu mọi giỏ hàng.
    - D. Tiêu đề Host chứa sẵn danh sách sản phẩm nên máy chủ đọc trực tiếp từ đó.
    - *Giải thích:* Đáp án đúng: Đúng: cookie định danh phiên giúp máy chủ nhận ra cùng một người dùng.
- `[ĐẠI DIỆN]` (id:`800ffddd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Bốn thành phần tạo nên cơ chế Cookie trong HTTP để theo dõi phiên làm việc của người dùng gồm những gì?
  - A. Header Set-Cookie, header Cookie, tệp cookie ở trình duyệt và CSDL hậu trường tại server. ✅
  - B. Địa chỉ MAC, bảng ARP, bảng định tuyến RIP và bản ghi DNS loại MX.
  - C. Khóa công khai, khóa bí mật, chữ ký số và hiệp hội bảo mật SA.
  - D. Cổng nguồn UDP, cổng đích TCP, cờ SYN và bộ đệm Receive Window.
  - *Giải thích:* Đáp án đúng: Đúng: Server gửi Set-Cookie trong Response, trình duyệt lưu tệp cookie rồi gửi lại header Cookie trong các Request sau, và server tra mã đó trong CSDL hậu trường.
  - `[MỞ RỘNG của 800ffddd]` (id:`441c2146` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** HTTP vốn không lưu trạng thái giữa các yêu cầu. Khi trình duyệt gửi một yêu cầu tiếp theo tới cùng website đã cấp cookie, thông tin nhận diện phiên được chuyển và sử dụng như thế nào?
    - A. Trình duyệt đặt mã phiên vào header Set-Cookie của yêu cầu, server dùng mã đó để tạo một tệp cookie mới.
    - B. Trình duyệt mã hóa mã phiên vào địa chỉ MAC, server giải mã rồi khôi phục giỏ hàng từ bảng ARP.
    - C. Trình duyệt đặt mã phiên vào header Cookie của yêu cầu, server tra CSDL hậu trường để khôi phục trạng thái phiên. ✅
    - D. Trình duyệt đặt mã phiên vào cổng TCP nguồn, server dựa vào số cổng đó để nhận diện người dùng.
    - *Giải thích:* Đáp án đúng: Đúng: header Cookie mang mã phiên từ trình duyệt tới server để tra cứu trạng thái đã lưu.
  - `[MỞ RỘNG của 800ffddd]` (id:`8255933c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một người dùng lần đầu truy cập trang thương mại điện tử, thêm sản phẩm vào giỏ hàng rồi quay lại sau đó và giỏ hàng vẫn được nhận diện. Trình tự nào mô tả đúng cơ chế Cookie trong tình huống này?
    - A. Trình duyệt tự tạo mã phiên, gửi bằng Set-Cookie tới server, server lưu mã vào tệp cookie rồi trả lại bằng header Cookie.
    - B. Server tạo mã phiên, gửi bằng Set-Cookie để trình duyệt lưu, các yêu cầu sau kèm header Cookie và server tra CSDL hậu trường. ✅
    - C. Server gửi mã phiên bằng header Cookie, trình duyệt lưu vào CSDL hậu trường, các yêu cầu sau gửi lại bằng Set-Cookie.
    - D. Trình duyệt lưu giỏ hàng trong header Cookie, server sao chép toàn bộ giỏ hàng vào Set-Cookie ở mọi phản hồi tiếp theo.
    - *Giải thích:* Đáp án đúng: Đúng: Set-Cookie thiết lập cookie, header Cookie gửi lại mã phiên, CSDL hậu trường lưu trạng thái liên kết.

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t02__t3` (1 đại diện + 1 mở rộng)

Nhầm `401 Unauthorized` là thiếu quyền truy cập; thực chất 401 liên quan đến xác thực, còn 403 mới là bị từ chối quyền truy cập.

- `[ĐẠI DIỆN]` (id:`4c4c5d6c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p12`, `t3`])
  **Câu hỏi:** Trong mã trạng thái phản hồi HTTP, sự khác biệt chính giữa mã 401 Unauthorized và mã 403 Forbidden là gì?
  - A. 401: chưa xác thực hợp lệ; 403: không được cấp quyền truy cập tài nguyên. ✅
  - B. 401: lỗi cú pháp trong HTML; 403: máy chủ đang quá tải xử lý yêu cầu.
  - C. 401: chuyển hướng tạm thời; 403: chuyển hướng vĩnh viễn sang URL khác.
  - D. 401: mã dành riêng cho FTP; 403: mã dành riêng cho dịch vụ DNS.
  - *Giải thích:* Đáp án đúng: Đúng: 401 liên quan đến xác thực danh tính chưa hợp lệ, còn 403 nghĩa là máy chủ từ chối cấp quyền truy cập tài nguyên.
  - `[MỞ RỘNG của 4c4c5d6c]` (id:`dcf0d034` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p12`, `t3`])
    **Câu hỏi:** Một trình duyệt yêu cầu một tệp không tồn tại trên máy chủ, trong khi một yêu cầu khác khiến ứng dụng phía máy chủ gặp lỗi nội bộ. Cặp mã trạng thái HTTP phù hợp lần lượt cho hai trường hợp này là gì?
    - A. 404 Not Found cho tệp không tồn tại; 500 Internal Server Error cho lỗi nội bộ của máy chủ. ✅
    - B. 500 Internal Server Error cho tệp không tồn tại; 404 Not Found cho lỗi nội bộ của máy chủ.
    - C. 301 Moved Permanently cho tệp không tồn tại; 200 OK cho lỗi nội bộ của máy chủ ứng dụng.
    - D. 401 Unauthorized cho tệp không tồn tại; 403 Forbidden cho lỗi nội bộ của máy chủ ứng dụng.
    - *Giải thích:* Đáp án đúng: Đúng: 404 báo không tìm thấy tài nguyên, 500 báo lỗi nội bộ phía máy chủ.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t02__p4` (2 đại diện + 2 mở rộng)

Toàn trình khi nhập URL vào trình duyệt: *(nếu máy mới vào mạng, trước đó cần `DHCP` để lấy IP/DNS/Gateway và `ARP` để tìm MAC của Default Gateway)* → (1) Trình duyệt tách tên miền và truy vấn `DNS` để lấy địa chỉ IP máy chủ Web → (2) Mở kết nối `TCP` bằng bắt tay 3 bước tới cổng 80 (HTTP) hoặc 443 (HTTPS) → (3) Gửi thông điệp `HTTP Request` (ví dụ `GET /index.html`) → (4) Nhận `HTTP Response` (`200 OK` kèm HTML/Cookie) và tiếp tục tải các đối tượng liên quan.

- `[ĐẠI DIỆN]` (id:`51ac0cfd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p17`, `p4`, `p7`])
  **Câu hỏi:** URL `https://example.com:8443/docs/index.html` gồm các thành phần nào theo đúng thứ tự?
  - A. Máy chủ, giao thức, đường dẫn tài nguyên và số hiệu cổng kết nối.
  - B. Giao thức, máy chủ, số hiệu cổng và đường dẫn tới tài nguyên. ✅
  - C. Giao thức, đường dẫn tài nguyên, máy chủ và số hiệu cổng kết nối.
  - D. Số hiệu cổng, giao thức, máy chủ và đường dẫn tới tài nguyên.
  - *Giải thích:* Đáp án đúng: Đúng: https là giao thức, example.com là máy chủ, 8443 là số hiệu cổng và /docs/index.html là đường dẫn tới tài nguyên.
  - `[MỞ RỘNG của 51ac0cfd]` (id:`23881bf9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p17`, `p4`, `p7`])
    **Câu hỏi:** Trong URL ftp://files.example.edu:2121/pub/data.zip, thành phần ':2121' có vai trò gì khi máy khách thiết lập kết nối tới máy chủ?
    - A. Chỉ định đường dẫn tới thư mục chứa tệp dữ liệu trên máy chủ FTP.
    - B. Chỉ định giao thức ứng dụng dùng để truyền tệp giữa hai máy tính.
    - C. Chỉ định số hiệu cổng của tiến trình máy chủ FTP cần kết nối tới. ✅
    - D. Chỉ định tên miền của máy chủ lưu trữ tệp dữ liệu cần truy xuất.
    - *Giải thích:* Đáp án đúng: Đúng, ':2121' là số hiệu cổng của tiến trình máy chủ cần liên hệ.
- `[ĐẠI DIỆN]` (id:`e9e490da` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Khi người dùng gõ địa chỉ http://portal.edu.vn vào trình duyệt lần đầu (chưa có cache), thứ tự các bước giao tiếp mạng diễn ra đúng là gì?
  - A. Truy vấn DNS lấy IP → Bắt tay 3 bước TCP cổng 80 → Gửi HTTP GET → Nhận HTTP Response. ✅
  - B. Bắt tay 3 bước TCP cổng 80 → Truy vấn DNS lấy IP → Gửi HTTP GET → Nhận ARP Reply.
  - C. Gửi HTTP GET trực tiếp bằng tên miền → Mở kết nối UDP cổng 80 → Hỏi DNS lấy MAC.
  - D. Gửi DHCP ACK → Bắt tay TCP cổng 53 → Gửi HTTP POST → Phân giải tên miền.
  - *Giải thích:* Đáp án đúng: Đúng: trình duyệt phải biết địa chỉ IP của máy chủ qua DNS trước, rồi mới bắt tay TCP tới cổng 80 và trao đổi cặp HTTP GET/Response.
  - `[MỞ RỘNG của e9e490da]` (id:`e9e61321` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một máy đã có địa chỉ IP còn hiệu lực của thuvien.edu.vn trong cache DNS nhưng chưa thiết lập kết nối TCP. Khi người dùng mở http://thuvien.edu.vn:8080/sach/mang.pdf, trình duyệt thực hiện đúng thứ tự nào?
    - A. Truy vấn DNS để lấy địa chỉ MAC → bắt tay UDP tới cổng 80 → gửi HTTP POST → nhận HTTP Response.
    - B. Bắt tay TCP tới cổng 80 → truy vấn DNS để lấy địa chỉ IP → gửi HTTP GET → nhận HTTP Response.
    - C. Dùng IP trong cache → bắt tay TCP tới cổng 8080 → gửi HTTP GET /sach/mang.pdf → nhận HTTP Response. ✅
    - D. Gửi HTTP GET tới cổng 53 → bắt tay TCP tới cổng 8080 → truy vấn DNS lấy IP → nhận HTTP Response.
    - *Giải thích:* Đáp án đúng: Đúng: dùng IP đã lưu, kết nối TCP tới cổng 8080 được ghi trong URL, sau đó mới trao đổi HTTP GET và Response.

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t02__t4` (2 đại diện + 4 mở rộng)

`304 Not Modified` không phải lỗi và không mang lại thân tài nguyên; client dùng bản đã đệm sau khi vẫn gửi một Conditional GET.

- `[ĐẠI DIỆN]` (id:`91f12317` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p13`, `t4`])
  **Câu hỏi:** Mã trạng thái `304 Not Modified` trong yêu cầu HTTP có điều kiện có ý nghĩa gì?
  - A. Tài nguyên không tồn tại trên máy chủ nên trình duyệt phải xóa bản đệm.
  - B. Tài nguyên chưa thay đổi theo điều kiện đã gửi, nên có thể dùng lại bản đệm. ✅
  - C. Máy chủ gặp lỗi nội bộ nên tạm thời không xử lý được yêu cầu hiện tại.
  - D. Tài nguyên đã chuyển vĩnh viễn sang URI mới ghi trong tiêu đề Location.
  - *Giải thích:* Đáp án đúng: Đúng: máy chủ xác nhận bản đệm vẫn còn hợp lệ nên không gửi lại thân tài nguyên, khách dùng tiếp bản đã lưu.
  - `[MỞ RỘNG của 91f12317]` (id:`10dce9f1` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p13`, `t4`])
    **Câu hỏi:** Một ứng dụng di động gửi Conditional GET với If-Modified-Since là thời điểm lần tải trước. Lần này tài nguyên trên server đã được cập nhật sau mốc thời gian đó. Phản hồi đúng của server là gì?
    - A. 304 Not Modified và ứng dụng tiếp tục dùng bản sao cũ
    - B. 404 Not Found và ứng dụng xóa tài nguyên khỏi bộ nhớ đệm
    - C. 200 OK kèm nội dung mới và header Last-Modified đã cập nhật ✅
    - D. 301 Moved Permanently kèm URL mới để ứng dụng tải lại sau
    - *Giải thích:* Đáp án đúng: Đúng, tài nguyên đã đổi nên server phải gửi bản mới với mã 200 OK.
  - `[MỞ RỘNG của 91f12317]` (id:`570dbb81` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p13`, `t4`])
    **Câu hỏi:** Trình duyệt đã lưu ETag của một tài nguyên trong bộ đệm. Trong yêu cầu HTTP tiếp theo, nó dùng tiêu đề nào để hỏi máy chủ xem bản đệm còn dùng được và có thể nhận phản hồi 304 nếu tài nguyên chưa đổi?
    - A. If-Modified-Since, kèm thời gian sửa đổi gần nhất của tài nguyên đã đệm.
    - B. If-None-Match, kèm giá trị ETag của tài nguyên đang lưu trong bộ đệm. ✅
    - C. If-Unmodified-Since, kèm thời gian mà tài nguyên không được phép thay đổi.
    - D. If-Match, kèm ETag yêu cầu tài nguyên phải khớp để thực hiện thao tác.
    - *Giải thích:* Đáp án đúng: Đúng, đây là tiêu đề điều kiện dùng ETag để kiểm tra bản đệm.
  - `[MỞ RỘNG của 91f12317]` (id:`79910494` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p13`, `t4`])
    **Câu hỏi:** Trình duyệt đã lưu một tài nguyên kèm ETag và gửi lại yêu cầu với header If-None-Match chứa ETag đó. Nếu ETag hiện tại trên server vẫn trùng khớp, server sẽ phản hồi thế nào?
    - A. 200 OK kèm toàn bộ nội dung tài nguyên như yêu cầu lần đầu
    - B. 304 Not Modified, không gửi body, trình duyệt dùng bản cache ✅
    - C. 301 Moved Permanently kèm địa chỉ URL mới của tài nguyên
    - D. 403 Forbidden vì ETag đã hết hạn và cache phải bị xóa bỏ
    - *Giải thích:* Đáp án đúng: Đúng, ETag khớp thì server xác nhận bản cache còn dùng được bằng mã 304.
  - `[MỞ RỘNG của 91f12317]` (id:`de422a0b` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p13`, `t4`])
    **Câu hỏi:** Trong cơ chế Conditional GET của HTTP nhằm tiết kiệm băng thông, khi trình duyệt đã có bản sao tài nguyên trong cache và gửi kèm header If-Modified-Since, nếu tài nguyên trên server CHƯA bị thay đổi kể từ mốc thời gian đó thì server phản hồi mã trạng thái nào?
    - A. 304 Not Modified kèm phần thân (body) rỗng. ✅
    - B. 200 OK kèm toàn bộ nội dung tệp mới.
    - C. 404 Not Found để yêu cầu xóa cache.
    - D. 301 Moved Permanently kèm URL mới.
    - *Giải thích:* Đáp án đúng: 304 báo tài nguyên chưa đổi nên trình duyệt dùng lại bản cache; body rỗng giúp không phải truyền lại nội dung.
- `[ĐẠI DIỆN]` (id:`9e3927a1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p13`, `t4`])
  **Câu hỏi:** Khi trình duyệt muốn máy chủ chỉ gửi lại đối tượng Web nếu đối tượng đã thay đổi kể từ lần tải trước, tiêu đề nào trong yêu cầu HTTP được dùng để gửi mốc thời gian đã lưu?
  - A. Last-Modified: — cho biết thời điểm đối tượng được sửa đổi lần cuối tại máy chủ.
  - B. Expires: — cho biết thời điểm bản sao đối tượng trong bộ nhớ đệm hết hạn.
  - C. If-Modified-Since: — gửi mốc thời gian để máy chủ kiểm tra đối tượng có mới hơn không. ✅
  - D. Cache-Control: — quy định cách lưu trữ và thời gian tái sử dụng đối tượng đệm.
  - *Giải thích:* Đáp án đúng: Đúng: máy khách gửi thời điểm sửa đổi đã lưu để máy chủ so sánh với bản hiện tại.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t02__p5` (9 đại diện + 20 mở rộng)

Kết nối HTTP/1.0 Non-persistent mở một kết nối TCP riêng cho mỗi đối tượng ($2\text{ RTT}$/đối tượng nếu nối tiếp); HTTP/1.1 Persistent dùng lại 1 kết nối TCP chung ($1\text{ RTT}$ bắt tay + $1\text{ RTT}$ HTML + $1\text{ RTT}$/ảnh nếu không pipeline). Nhóm mã trạng thái: `2xx` (thành công — 200 OK), `3xx` (chuyển hướng/cache — 301, 304), `4xx` (lỗi client — 404), `5xx` (lỗi server — 500).

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:08913793` — Trang web gồm 1 HTML và 4 ảnh trên cùng máy chủ. Dùng HTTP/1.1 kết nối bền vững, không bộ nhớ đệm, tổng số thông điệp y…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 08913793]` `id:7275de5b` — Một trang gồm 1 tệp HTML và 8 ảnh trên cùng một máy chủ. Ba ảnh đã có trong bộ nhớ đệm và còn hạn sử dụng, các tài nguy…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 08913793]` `id:92c44ba7` — Một trang gồm 1 tệp HTML, 3 tệp CSS và 6 ảnh, tất cả nằm trên cùng một máy chủ và chưa có trong bộ nhớ đệm. Nếu trình d…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1957fd52` — Trang gồm 1 HTML và 8 ảnh trên cùng máy chủ. Với HTTP/1.1 kết nối bền vững có pipelining, bỏ qua DNS và thời gian truyề…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1957fd52]` `id:189bb172` — Một trang gồm $1$ tệp HTML và $4$ ảnh trên cùng một máy chủ, các tài nguyên được tải tuần tự. Bỏ qua DNS và thời gian t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1957fd52]` `id:1bbc32b4` — Một trang web gồm 1 tệp HTML tham chiếu tới 14 ảnh trên cùng một máy chủ. Trình duyệt sử dụng HTTP/1.1 kết nối bền vững…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1957fd52]` `id:20eb5b50` — Cũng với trang web gồm 1 tệp HTML và 5 ảnh trên cùng server, nhưng trình duyệt dùng HTTP/1.1 kết nối bền vững (Persiste…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1957fd52]` `id:df45f321` — Một trang web gồm $1$ tệp HTML và $5$ ảnh lưu trên cùng một máy chủ. Bỏ qua DNS và thời gian truyền dữ liệu, nếu dùng H…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1957fd52]` `id:f6f09716` — Một trang web gồm 1 tệp HTML và 9 ảnh nằm trên cùng một máy chủ. Trình duyệt dùng HTTP/1.1 với kết nối bền vững có pipe…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:2da1a87c` — Cùng trang gồm 1 HTML và 8 ảnh nhỏ, RTT là 40 ms, bỏ qua DNS và thời gian truyền tệp. Với HTTP/1.1 kết nối bền vững, gử…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 2da1a87c]` `id:3e2c528a` — Giả sử RTT là 25 ms, bỏ qua DNS và thời gian truyền dữ liệu. Một trang gồm 1 tệp HTML và 19 đối tượng nhúng nhỏ được tả…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 2da1a87c]` `id:b96a36fd` — Một trang web gồm tệp HTML chính và 14 ảnh nhỏ. Biết RTT bằng 30 ms, bỏ qua DNS và thời gian truyền tệp. Nếu dùng HTTP/…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:341b0946` — Trang web có HTML trên máy chủ S1 và 10 ảnh trên máy chủ S2. Nếu trình duyệt dùng HTTP/1.1 kết nối bền vững, tối đa một…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 341b0946]` `id:042b29c5` — Trang web gồm tệp HTML và 20 ảnh, tất cả đều đặt trên cùng một máy chủ S. Nếu trình duyệt dùng HTTP/1.1 kết nối bền vữn…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 341b0946]` `id:e96c9888` — Trang web có HTML trên máy chủ S1, 18 ảnh trên máy chủ S2 và 6 tệp CSS/JS trên máy chủ S3. Nếu trình duyệt dùng HTTP/1.…
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:5dfd258b` — Nhóm mã trạng thái HTTP 2xx, 3xx, 4xx và 5xx lần lượt có ý nghĩa gì?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 5dfd258b]` `id:17c494ba` — Một máy chủ HTTP lần lượt trả về các mã 201, 302, 403 và 503. Nhận xét nào đúng về ý nghĩa của bốn mã này theo thứ tự đ…
- `[ĐẠI DIỆN]` (id:`88fbea1f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Ý nghĩa của hai mã trạng thái HTTP `200 OK` và `404 Not Found` là gì?
  - A. 200: yêu cầu sai cú pháp; 404: yêu cầu thành công một phần và có thân dữ liệu.
  - B. 200: máy chủ quá tải tạm thời; 404: phiên bản HTTP không được hỗ trợ.
  - C. 200: yêu cầu thành công; 404: máy chủ không tìm thấy tài nguyên được yêu cầu. ✅
  - D. 200: tài nguyên đã chuyển hướng; 404: yêu cầu hợp lệ nhưng không có thân đáp ứng.
  - *Giải thích:* Đáp án đúng: Đúng: 200 thuộc nhóm 2xx báo yêu cầu thành công, còn 404 thuộc nhóm 4xx báo máy chủ không tìm thấy tài nguyên được yêu cầu.
  - `[MỞ RỘNG của 88fbea1f]` (id:`277f3745` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Trình duyệt nhận mã trạng thái HTTP 301 Moved Permanently và 403 Forbidden. Ý nghĩa đúng của hai mã này là gì?
    - A. 301: yêu cầu thành công và không có thân đáp ứng; 403: máy chủ không tìm thấy tài nguyên được yêu cầu.
    - B. 301: tài nguyên đã chuyển vĩnh viễn sang địa chỉ mới; 403: máy chủ hiểu yêu cầu nhưng từ chối cấp quyền truy cập. ✅
    - C. 301: yêu cầu sai cú pháp nên không được xử lý; 403: máy chủ gặp lỗi nội bộ khi xử lý yêu cầu.
    - D. 301: tài nguyên chưa thay đổi kể từ lần truy cập trước; 403: phiên bản HTTP của yêu cầu không được hỗ trợ.
    - *Giải thích:* Đáp án đúng: Đúng: 301 là chuyển hướng vĩnh viễn, còn 403 là từ chối quyền truy cập dù yêu cầu được hiểu.
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:89bb472b` — Một trang gồm 1 tệp HTML và 20 ảnh riêng biệt trên cùng máy chủ, không dùng bộ nhớ đệm. Trình duyệt cần tối thiểu bao n…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 89bb472b]` `id:6f588b9d` — Một trang thương mại điện tử gồm 1 tệp HTML, 3 tệp CSS, 4 tệp JavaScript và 8 ảnh riêng biệt trên cùng máy chủ, không d…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ad3cc11d` — Trang gồm 1 HTML và 8 ảnh nhỏ trên cùng máy chủ. Bỏ qua DNS và thời gian truyền tệp, RTT là 40 ms. Với HTTP không bền v…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ad3cc11d]` `id:22faa564` — Một tài liệu web gốc tham chiếu tới 7 tệp nhúng nằm trên cùng một máy chủ. Với HTTP/1.0 không bền vững, các tệp được tả…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ad3cc11d]` `id:331393bc` — Một trang gồm 1 tệp HTML chính và 9 ảnh nhúng trên cùng một máy chủ. Nếu dùng HTTP/1.0 không bền vững, tải tuần tự khôn…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ad3cc11d]` `id:76421fb8` — Trình duyệt tải một tài liệu HTML cùng 11 ảnh từ cùng một máy chủ bằng HTTP không bền vững, xử lý lần lượt từng đối tượ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ad3cc11d]` `id:77850252` — Một trang gồm tệp HTML cơ sở và 5 ảnh nhúng trên cùng máy chủ. Bỏ qua DNS và thời gian truyền tệp, RTT là 30 ms. Nếu dù…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ad3cc11d]` `id:fc0877c5` — Một trang web gồm 1 tệp HTML cơ sở và 5 ảnh nhỏ tham chiếu trên cùng 1 server. Dùng HTTP/1.0 không bền vững (non-persis…
- `[ĐẠI DIỆN]` (id:`c2dbaae9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`])
  **Câu hỏi:** Thay đổi mặc định quan trọng về quản lý kết nối khi chuyển từ HTTP/1.0 sang HTTP/1.1 là gì?
  - A. HTTP/1.1 bỏ TCP để dùng UDP, còn HTTP/1.0 giữ một kết nối TCP cho nhiều đối tượng.
  - B. HTTP/1.1 đóng kết nối sau mỗi đối tượng, còn HTTP/1.0 giữ kết nối cho mọi đối tượng.
  - C. HTTP/1.0 mặc định đóng kết nối sau một đáp ứng; HTTP/1.1 mặc định giữ kết nối để tái sử dụng. ✅
  - D. HTTP/1.0 và HTTP/1.1 đều bắt buộc mở một kết nối TCP riêng cho từng đối tượng.
  - *Giải thích:* Đáp án đúng: HTTP/1.0 mặc định là non-persistent, đóng TCP sau mỗi đối tượng; HTTP/1.1 mặc định là persistent, giữ một kết nối để gửi nhiều cặp yêu cầu–đáp ứng.
  - `[MỞ RỘNG của c2dbaae9]` (id:`c784d8bb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`])
    **Câu hỏi:** Một máy chủ HTTP/1.1 muốn kết thúc kết nối TCP ngay sau khi gửi xong đáp ứng hiện tại, thay vì giữ kết nối để chờ yêu cầu tiếp theo từ trình duyệt. Máy chủ cần thông báo điều này bằng cách nào?
    - A. Đưa trường Connection: keep-alive vào phần header của đáp ứng hiện tại.
    - B. Đưa trường Connection: upgrade vào phần header của đáp ứng hiện tại.
    - C. Đưa trường Connection: close vào phần header của đáp ứng hiện tại. ✅
    - D. Đưa trường Connection: persistent vào phần header của đáp ứng hiện tại.
    - *Giải thích:* Đáp án đúng: Đúng. Connection: close báo rằng kết nối TCP sẽ đóng sau đáp ứng này.

### `[t5]` Bẫy thi thường gặp — `mmt_ch5_t02__t5` (1 đại diện + 1 mở rộng)

HTTP/2 ghép nhiều luồng trên một kết nối TCP, còn HTTP/3 dùng QUIC trên UDP chứ không dùng TCP.

- `[ĐẠI DIỆN]` (id:`4bcf5dcf` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`, `t5`])
  **Câu hỏi:** HTTP/2 cải thiện việc tải nhiều tài nguyên so với HTTP/1.1 chủ yếu bằng cơ chế nào?
  - A. Mở một kết nối TCP riêng cho mỗi tài nguyên để tránh mọi hàng đợi dữ liệu.
  - B. Chuyển toàn bộ giao thức sang QUIC trên UDP và tích hợp mã hóa bắt buộc.
  - C. Thay HTML bằng XML và cấm nén tiêu đề để trình duyệt xử lý đơn giản hơn.
  - D. Đóng khung nhị phân, ghép nhiều luồng trên một TCP và nén tiêu đề bằng HPACK. ✅
  - *Giải thích:* Đáp án đúng: Đúng: HTTP/2 dùng khung nhị phân để ghép nhiều luồng đồng thời trên một kết nối TCP và nén tiêu đề bằng HPACK, giảm độ trễ khi tải nhiều tài nguyên.
  - `[MỞ RỘNG của 4bcf5dcf]` (id:`2b9d2803` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`, `t5`])
    **Câu hỏi:** Một trang tin tức gồm hàng chục ảnh, tệp CSS và JavaScript được tải qua một kết nối TCP duy nhất bằng HTTP/2. Nhận định nào đúng về cách các tài nguyên này được truyền đồng thời?
    - A. Mỗi tài nguyên vẫn phải chờ phản hồi trước hoàn tất trên cùng kết nối, chỉ có tiêu đề được nén bằng HPACK để giảm dung lượng.
    - B. Các khung của nhiều luồng có thể xen kẽ trên một kết nối TCP, được phân biệt bằng mã luồng và tiêu đề được nén bằng HPACK. ✅
    - C. Mỗi tài nguyên được chuyển sang một kết nối UDP riêng bằng QUIC, qua đó loại bỏ hoàn toàn cơ chế cửa sổ truyền của TCP.
    - D. Mọi tài nguyên được gộp thành một tệp HTML duy nhất trước khi gửi, nên trình duyệt không còn gửi các yêu cầu riêng lẻ.
    - *Giải thích:* Đáp án đúng: Đúng: HTTP/2 ghép nhiều luồng trên một TCP bằng khung nhị phân có mã luồng và nén tiêu đề bằng HPACK.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t02__p6` (2 đại diện + 2 mở rộng)

**Cấu trúc thông điệp HTTP:** Dòng đầu là `Request Line` (phương thức, URI, phiên bản) trong yêu cầu hoặc `Status Line` (phiên bản, mã trạng thái, cụm mô tả) trong đáp ứng; tiếp theo là các dòng tiêu đề dạng `Tên: giá trị`, một **dòng trống kết thúc bằng CRLF** (`\r\n`) phân tách phần tiêu đề với phần thân, cuối cùng là **phần thân (body)** nếu có. `GET` thường không có thân yêu cầu, còn `POST`/`PUT` thường mang dữ liệu trong thân.

- `[ĐẠI DIỆN]` (id:`117933f8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Trong thông điệp HTTP/1.1 dạng văn bản, dòng trống sau các tiêu đề có vai trò gì?
  - A. Đánh dấu máy chủ phải đóng ngay kết nối TCP mà không gửi đáp ứng.
  - B. Chứa mã kiểm tra lỗi của toàn bộ tiêu đề để phía nhận xác thực.
  - C. Phân tách phần tiêu đề với phần thân, hoặc báo yêu cầu không có thân. ✅
  - D. Chứa cookie bí mật mà trình duyệt không được hiển thị cho người dùng.
  - *Giải thích:* Đáp án đúng: Đúng: dòng trống kết thúc phần tiêu đề và phân tách nó với phần thân, hoặc cho biết thông điệp không có thân.
  - `[MỞ RỘNG của 117933f8]` (id:`9d188ad4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Trong một yêu cầu HTTP/1.1 dạng văn bản, dòng đầu tiên gồm những thành phần nào theo đúng thứ tự?
    - A. Phiên bản HTTP, mã trạng thái và cụm từ lý do ngắn gọn
    - B. Tên máy chủ, số cổng đích và phương thức của yêu cầu
    - C. Phương thức, đường dẫn tài nguyên và phiên bản HTTP ✅
    - D. Loại nội dung, độ dài phần thân và phiên bản HTTP
    - *Giải thích:* Đáp án đúng: Đúng thứ tự của dòng yêu cầu HTTP.
- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:8d8367fa` — Phương thức HTTP nào thường dùng để gửi dữ liệu biểu mẫu đăng nhập lên máy chủ xử lý?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 8d8367fa]` `id:528fece1` — Trong HTTP, phương thức nào được thiết kế để gửi dữ liệu biểu mẫu (như đăng nhập hoặc đặt hàng) nằm trong thân thông đi…

### `[t6]` Bẫy thi thường gặp — `mmt_ch5_t02__t6` (1 đại diện + 2 mở rộng)

Khi tính lưu lượng qua đường truyền Internet có proxy, chỉ nhân phần trượt đệm $(1-h)$; phần trúng đệm vẫn tạo lưu lượng trong mạng cục bộ nhưng không đi qua đường truyền ra ngoài.

- `[ĐẠI DIỆN]` (id:`9a571173` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t6`])
  **Câu hỏi:** Một mạng LAN dùng Proxy Cache có tỉ lệ trúng đệm $h = 0{,}4$. Biết tổng lưu lượng yêu cầu Web gốc của người dùng là $\lambda L = 10\text{ Mbps}$. Lưu lượng đi qua **đường truyền truy cập ra Internet** và lưu lượng phục vụ **trong mạng LAN** lần lượt xấp xỉ là bao nhiêu?
  - A. Ra Internet: $4\text{ Mbps}$; trong mạng LAN: $6\text{ Mbps}$.
  - B. Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $10\text{ Mbps}$. ✅
  - C. Ra Internet: $6\text{ Mbps}$; trong mạng LAN: $4\text{ Mbps}$.
  - D. Ra Internet: $10\text{ Mbps}$; trong mạng LAN: $4\text{ Mbps}$.
  - *Giải thích:* Đáp án đúng: Chỉ phần trượt đệm $(1 - h)\lambda L = (1 - 0{,}4) \times 10 = 6\text{ Mbps}$ đi qua đường truyền ra Internet. Cả phần trúng đệm ($4\text{ Mbps}$) lẫn trượt đệm ($6\text{ Mbps}$) đều truyền từ Proxy về máy người dùng trong LAN nên lưu lượng LAN vẫn là $10\text{ Mbps}$. | Chỉ phần trượt đệm $(1 - h)\lambda L = (1 - 0{,}4) \times 10 = 6\text{ Mbps}$ đi qua đường truyền ra Internet. Cả phần trúng đệm ($4\text{ Mbps}$) lẫn trượt đệm ($6…
  - `[MỞ RỘNG của 9a571173]` (id:`0cc5f11e` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Một công ty chuyển Proxy Cache từ trong LAN ra phía ISP, tức phía bên kia đường truyền truy cập, nhưng tỉ lệ trúng đệm vẫn là $h=0{,}4$ và nhu cầu Web gốc vẫn là $\lambda L=10\text{ Mbps}$. Lưu lượng qua đường truyền truy cập của công ty và lưu lượng giữa Proxy với các máy chủ gốc lần lượt xấp xỉ bao nhiêu?
    - A. Qua truy cập: $6\text{ Mbps}$; Proxy–máy chủ gốc: $6\text{ Mbps}$.
    - B. Qua truy cập: $10\text{ Mbps}$; Proxy–máy chủ gốc: $6\text{ Mbps}$. ✅
    - C. Qua truy cập: $6\text{ Mbps}$; Proxy–máy chủ gốc: $10\text{ Mbps}$.
    - D. Qua truy cập: $10\text{ Mbps}$; Proxy–máy chủ gốc: $10\text{ Mbps}$.
    - *Giải thích:* Đáp án đúng: Đúng vì Cache ngoài LAN chỉ giảm lưu lượng tới máy chủ gốc, không giảm lưu lượng đáp ứng về LAN.
  - `[MỞ RỘNG của 9a571173]` (id:`bec898ad` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Một trường học đo được lưu lượng Web qua đường truyền truy cập ra Internet là $3\text{ Mbps}$ khi Proxy Cache đặt trong LAN có tỉ lệ trúng đệm $h=0{,}7$. Giả sử mọi yêu cầu đều được phục vụ. Tổng nhu cầu Web gốc $\lambda L$ của người dùng và lưu lượng đáp ứng trong LAN lần lượt xấp xỉ bao nhiêu?
    - A. $\lambda L=4{,}3\text{ Mbps}$; trong LAN: $3\text{ Mbps}$.
    - B. $\lambda L=10\text{ Mbps}$; trong LAN: $10\text{ Mbps}$. ✅
    - C. $\lambda L=10\text{ Mbps}$; trong LAN: $7\text{ Mbps}$.
    - D. $\lambda L=7\text{ Mbps}$; trong LAN: $10\text{ Mbps}$.
    - *Giải thích:* Đáp án đúng: Đúng vì lưu lượng ra Internet chỉ gồm phần trượt đệm, còn LAN mang toàn bộ đáp ứng.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch5_t02__p7` (2 đại diện + 1 mở rộng)

**Tiêu đề Host:** HTTP/1.1 **bắt buộc** có tiêu đề `Host` trong Request, chứa tên miền và có thể kèm cổng, nhưng không chứa đường dẫn. Nhờ đó, một máy chủ có thể **lưu trữ ảo (virtual hosting)** nhiều tên miền trên cùng một địa chỉ IP và cổng, rồi dùng giá trị `Host` để chọn đúng website; thiếu tiêu đề này có thể bị trả `400 Bad Request`.

- `[ĐẠI DIỆN]` (id:`39da8d1d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
  **Câu hỏi:** Tiêu đề bắt buộc nào trong yêu cầu HTTP/1.1 giúp máy chủ chọn đúng trang web khi nhiều tên miền dùng chung một IP?
  - A. `Server:` — cho biết phần mềm máy chủ đang xử lý yêu cầu hiện tại.
  - B. `Host:` — cho biết tên miền và cổng mà máy khách muốn truy cập. ✅
  - C. `User-Agent:` — cho biết trình duyệt và hệ điều hành của máy khách.
  - D. `Accept-Language:` — cho biết ngôn ngữ nội dung máy khách ưu tiên.
  - *Giải thích:* Đáp án đúng: Đúng: Host cho biết tên miền và cổng đích, giúp máy chủ phân biệt các trang web lưu trữ ảo trên cùng một địa chỉ IP.
- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:51ac0cfd` — URL `https://example.com:8443/docs/index.html` gồm các thành phần nào theo đúng thứ tự?
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 51ac0cfd]` `id:23881bf9` — Trong URL ftp://files.example.edu:2121/pub/data.zip, thành phần ':2121' có vai trò gì khi máy khách thiết lập kết nối t…

### `[t7]` Bẫy thi thường gặp — `mmt_ch5_t02__t7` (1 đại diện + 1 mở rộng)

`Content-Length` và `Content-Type` là Entity Headers vì mô tả phần thân, không phải Request Headers hay Response Headers theo cách phân nhóm truyền thống.

- `[ĐẠI DIỆN]` (id:`ecf29faa` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p14`, `t7`])
  **Câu hỏi:** Trong cách phân nhóm tiêu đề HTTP truyền thống, `Content-Length` và `Content-Type` thuộc nhóm nào?
  - A. Tiêu đề thực thể (Entity Headers), mô tả phần thân dữ liệu đi kèm thông điệp. ✅
  - B. Tiêu đề yêu cầu (Request Headers), mô tả máy khách và tài nguyên được yêu cầu.
  - C. Tiêu đề đáp ứng (Response Headers), mô tả máy chủ và cách xử lý đáp ứng.
  - D. Tiêu đề chung (General Headers), áp dụng cho cả yêu cầu lẫn đáp ứng HTTP.
  - *Giải thích:* Đáp án đúng: Đúng: hai trường này lần lượt cho biết độ dài và kiểu dữ liệu của phần thân, nên thuộc nhóm tiêu đề thực thể.
  - `[MỞ RỘNG của ecf29faa]` (id:`911018f5` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p14`, `t7`])
    **Câu hỏi:** Trong cách phân nhóm tiêu đề HTTP truyền thống, Host và User-Agent thuộc nhóm nào?
    - A. Tiêu đề thực thể (Entity Headers), mô tả phần thân dữ liệu đi kèm thông điệp.
    - B. Tiêu đề chung (General Headers), áp dụng cho cả yêu cầu lẫn đáp ứng HTTP.
    - C. Tiêu đề yêu cầu (Request Headers), mô tả máy khách và tài nguyên được yêu cầu. ✅
    - D. Tiêu đề đáp ứng (Response Headers), mô tả máy chủ và cách xử lý đáp ứng.
    - *Giải thích:* Đáp án đúng: Đúng, Host và User-Agent đều cung cấp thông tin về yêu cầu của máy khách.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch5_t02__p8` (1 đại diện + 1 mở rộng)

**[Mở rộng tham khảo] Postman:** Là công cụ giao diện đồ họa hỗ trợ soạn, lưu và tổ chức các yêu cầu API, đặc biệt là REST API; gửi yêu cầu tới máy chủ rồi xem mã trạng thái, tiêu đề, phần thân đáp ứng và thời gian phản hồi. Postman là **công cụ kiểm thử/phát triển**, không phải một giao thức hay thành phần bắt buộc của HTTP.

- `[ĐẠI DIỆN]` (id:`5a14b4d0` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p8`])
  **Câu hỏi:** Công cụ giao diện đồ họa nào phù hợp để soạn, lưu và gửi thử các yêu cầu REST API tới máy chủ cục bộ?
  - A. Wireshark — bắt và phân tích gói tin đã truyền trên giao diện mạng của máy.
  - B. Postman — tạo yêu cầu HTTP, đặt tiêu đề/thân dữ liệu và xem đáp ứng từ API. ✅
  - C. tcpdump — lọc và hiển thị gói tin đi qua card mạng theo biểu thức bắt gói.
  - D. nslookup — truy vấn máy chủ DNS để phân giải tên miền thành địa chỉ IP.
  - *Giải thích:* Đáp án đúng: Đúng: Postman cho phép tạo yêu cầu HTTP, cấu hình tiêu đề và thân dữ liệu, lưu lại rồi gửi tới máy chủ để xem đáp ứng.
  - `[MỞ RỘNG của 5a14b4d0]` (id:`8da7a7b1` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p8`])
    **Câu hỏi:** Một lập trình viên cần kiểm thử endpoint PUT http://localhost:8080/api/products/15 nhiều lần, mỗi lần thay đổi tiêu đề Authorization và thân JSON, đồng thời lưu lại bộ yêu cầu để dùng lại. Công cụ giao diện đồ họa nào phù hợp nhất?
    - A. Wireshark — bắt và phân tích các gói tin đã truyền qua giao diện mạng của máy tính.
    - B. tcpdump — lọc và hiển thị các gói tin đi qua card mạng theo biểu thức bắt gói.
    - C. Postman — soạn yêu cầu HTTP, đặt tiêu đề/thân dữ liệu, gửi thử và lưu để dùng lại. ✅
    - D. nslookup — truy vấn máy chủ DNS để phân giải tên miền thành địa chỉ IP tương ứng.
    - *Giải thích:* Đáp án đúng: Đúng: Postman hỗ trợ chỉnh Authorization, thân JSON, gửi yêu cầu PUT và lưu lại để tái sử dụng.

### `[t8]` Bẫy thi thường gặp — `mmt_ch5_t02__t8` (1 đại diện + 1 mở rộng)

Nhầm HTTPS dùng mật mã khóa công khai (bất đối xứng) để mã hóa toàn bộ nội dung trang Web — thực tế khóa công khai chỉ dùng để **xác thực và trao đổi khóa phiên**, còn dữ liệu phiên được mã hóa bằng **khóa đối xứng** để đảm bảo tốc độ.

- `[ĐẠI DIỆN]` (id:`a8b423b8` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t8`])
  **Câu hỏi:** Phát biểu nào sau đây **ĐÚNG** về vai trò của mật mã khóa công khai (bất đối xứng) và mật mã khóa đối xứng trong giao thức **HTTPS**?
  - A. Mật mã bất đối xứng dùng để mã hóa toàn bộ nội dung trang Web; mật mã đối xứng chỉ dùng để ký chứng chỉ số của CA.
  - B. Mật mã đối xứng dùng để xác thực máy chủ qua CA; mật mã bất đối xứng dùng để mã hóa dữ liệu phiên cho tốc độ cao nhất.
  - C. Mật mã bất đối xứng chỉ dùng để xác thực và trao đổi khóa phiên; toàn bộ dữ liệu trang Web được mã hóa bằng khóa đối xứng. ✅
  - D. HTTPS chỉ sử dụng duy nhất mật mã bất đối xứng RSA cho cả bước bắt tay lẫn bước truyền tải toàn bộ dữ liệu HTTP.
  - *Giải thích:* Đáp án đúng: Thuật toán bất đối xứng (RSA/ECDHE) tính toán chậm nên chỉ dùng trong pha bắt tay TLS để xác thực và trao đổi khóa phiên. Sau đó hai bên dùng khóa phiên đối xứng (như AES) để mã hóa toàn bộ dữ liệu phiên. | Thuật toán bất đối xứng (RSA/ECDHE) tính toán chậm nên chỉ dùng trong pha bắt tay TLS để xác thực và trao đổi khóa phiên. Sau đó hai bên dùng khóa phiên đối xứng (như AES) để mã hóa toàn bộ dữ liệu phiên.
  - `[MỞ RỘNG của a8b423b8]` (id:`d9119e75` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t8`])
    **Câu hỏi:** Khi xem video dung lượng lớn trên trang HTTPS, vì sao trình duyệt không dùng RSA (bất đối xứng) để mã hóa toàn bộ luồng video dù RSA được dùng lúc bắt tay TLS?
    - A. Vì khóa đối xứng mới có nhiệm vụ xác thực máy chủ qua CA, còn RSA chỉ dùng để ký chứng chỉ và nén dữ liệu video trước khi truyền đi.
    - B. Vì khóa đối xứng có thể truyền an toàn công khai qua Internet, nên RSA không còn cần thiết sau khi trình duyệt nhận chứng chỉ số của máy chủ.
    - C. Vì RSA tính toán chậm và giới hạn kích thước khối, nên chỉ dùng xác thực, thỏa thuận khóa phiên; video được mã hóa bằng khóa đối xứng nhanh. ✅
    - D. Vì HTTPS quy định RSA chỉ mã hóa dữ liệu dung lượng lớn để tăng tốc độ, còn khóa đối xứng chỉ dùng lúc bắt tay để kiểm tra chứng chỉ số.
    - *Giải thích:* Đáp án đúng: Đúng: Bất đối xứng chậm nên dùng cho xác thực/thỏa thuận khóa; đối xứng nhanh để mã hóa dữ liệu phiên.

### `[p9]` Nguyên lý cốt lõi — `mmt_ch5_t02__p9` (1 đại diện + 2 mở rộng)

**Lưu lượng qua Proxy Cache:** Nếu có $\lambda$ yêu cầu/giây, mỗi đối tượng dài $L$ bit và tỉ lệ trúng đệm là $h$, lưu lượng gốc là $\lambda L$ bit/s. Chỉ phần trượt đệm $(1-h)\lambda L$ bit/s phải đi qua đường truyền truy cập ra Internet, nên mức sử dụng đường truyền này là $U=\dfrac{(1-h)\lambda L}{R_{\text{access}}}$; nếu $L$ tính bằng byte thì nhân thêm $8$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:742f23a8` — Đường truyền ra Internet có tốc độ 10 Mbps. Mỗi đối tượng web trung bình 100 KB (1 KB = 10³ byte), người dùng gửi 10 yê…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 742f23a8]` `id:42267305` — Một mạng nội bộ kết nối ra Internet qua đường truyền $20 Mbps$. Kích thước trung bình của mỗi đối tượng web là $50 KB$…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 742f23a8]` `id:4ee01769` — Giả sử đường truyền từ mạng LAN ra Internet đạt $12 Mbps$. Mỗi đối tượng web có kích thước trung bình $75 KB$ với $1 KB…

### `[p10]` Nguyên lý cốt lõi — `mmt_ch5_t02__p10` (1 đại diện + 1 mở rộng)

**Lợi ích của Proxy Cache:** Proxy đặt gần phía client lưu các đối tượng thường được truy cập. Khi trúng đệm, client nhận đối tượng ngay từ proxy nên **giảm thời gian phản hồi**, đồng thời **giảm lưu lượng trên đường truyền Internet ra ngoài** và giảm tải cho máy chủ gốc; chỉ khi trượt đệm proxy mới phải lấy đối tượng từ máy chủ gốc.

- `[ĐẠI DIỆN]` (id:`a35d638a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p10`])
  **Câu hỏi:** Việc đặt một máy chủ Web Cache (Proxy Cache) ở biên mạng của một trường đại học mang lại lợi ích chính nào?
  - A. Giảm độ trễ cho đối tượng truy cập lặp lại và tiết kiệm băng thông đường truyền Internet ra ngoài. ✅
  - B. Tăng dung lượng lưu trữ cục bộ trên máy tính của mọi sinh viên trong mạng trường.
  - C. Thay thế kết nối TCP của trình duyệt bằng UDP để tải mọi đối tượng nhanh hơn.
  - D. Cấp phát địa chỉ MAC và địa chỉ IP động cho các máy tính của sinh viên.
  - *Giải thích:* Đáp án đúng: Đúng: đối tượng phổ biến được phục vụ từ cache gần người dùng nên nhanh hơn, đồng thời giảm lưu lượng qua liên kết Internet của trường.
  - `[MỞ RỘNG của a35d638a]` (id:`98009ff1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p10`])
    **Câu hỏi:** Một chi nhánh có đường truyền Internet hẹp, trong khi nhiều nhân viên thường xuyên mở cùng một tài liệu Web bên ngoài ít thay đổi. Việc đặt Proxy Cache tại chi nhánh chủ yếu giúp điều gì?
    - A. Tự động nén mọi trang Web thành một định dạng mới để trình duyệt hiển thị nhanh hơn.
    - B. Cấp địa chỉ IP động và phân giải tên miền cho toàn bộ máy tính trong mạng chi nhánh.
    - C. Phục vụ các yêu cầu lặp lại từ bản sao cục bộ, giảm độ trễ và lưu lượng qua đường truyền Internet. ✅
    - D. Thay thế máy chủ gốc bằng một máy chủ có dung lượng lưu trữ lớn hơn tại chi nhánh.
    - *Giải thích:* Đáp án đúng: Đúng, bản sao cục bộ phục vụ các lần truy cập lặp lại và giảm tải đường truyền ra ngoài.

### `[p11]` Nguyên lý cốt lõi — `mmt_ch5_t02__p11` (1 đại diện + 1 mở rộng)

**HTTP/2 và HTTP/3:** HTTP/2 dùng **đóng khung nhị phân**, ghép nhiều **luồng (stream)** độc lập trên **một kết nối TCP** và nén tiêu đề bằng **HPACK**. HTTP/3 thay TCP bằng **QUIC chạy trên UDP**, tích hợp bảo mật TLS và cho các luồng độc lập hơn, giúp giảm ảnh hưởng của nghẽn đầu hàng đợi ở tầng giao vận.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:4bcf5dcf` — HTTP/2 cải thiện việc tải nhiều tài nguyên so với HTTP/1.1 chủ yếu bằng cơ chế nào?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 4bcf5dcf]` `id:2b9d2803` — Một trang tin tức gồm hàng chục ảnh, tệp CSS và JavaScript được tải qua một kết nối TCP duy nhất bằng HTTP/2. Nhận định…

### `[p12]` Nguyên lý cốt lõi — `mmt_ch5_t02__p12` (1 đại diện + 1 mở rộng)

**401 so với 403:** `401 Unauthorized` thực chất báo client **chưa xác thực hoặc thông tin xác thực không hợp lệ**, thường kèm tiêu đề `WWW-Authenticate` để yêu cầu đăng nhập. `403 Forbidden` nghĩa là máy chủ hiểu yêu cầu nhưng **từ chối cấp quyền truy cập** tài nguyên; xác thực lại thường không giải quyết được lỗi này.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4c4c5d6c` — Trong mã trạng thái phản hồi HTTP, sự khác biệt chính giữa mã 401 Unauthorized và mã 403 Forbidden là gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4c4c5d6c]` `id:dcf0d034` — Một trình duyệt yêu cầu một tệp không tồn tại trên máy chủ, trong khi một yêu cầu khác khiến ứng dụng phía máy chủ gặp…

### `[p13]` Nguyên lý cốt lõi — `mmt_ch5_t02__p13` (2 đại diện + 4 mở rộng)

**Conditional GET và 304:** Khi đã có bản đệm, client gửi `GET` kèm `If-Modified-Since` với thời điểm sửa đổi đã lưu. Nếu tài nguyên chưa thay đổi, máy chủ trả `304 Not Modified` với **phần thân rỗng** và client tiếp tục dùng bản đệm; nếu đã thay đổi, máy chủ trả `200 OK` kèm nội dung mới.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:91f12317` — Mã trạng thái `304 Not Modified` trong yêu cầu HTTP có điều kiện có ý nghĩa gì?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 91f12317]` `id:10dce9f1` — Một ứng dụng di động gửi Conditional GET với If-Modified-Since là thời điểm lần tải trước. Lần này tài nguyên trên serv…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 91f12317]` `id:570dbb81` — Trình duyệt đã lưu ETag của một tài nguyên trong bộ đệm. Trong yêu cầu HTTP tiếp theo, nó dùng tiêu đề nào để hỏi máy c…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 91f12317]` `id:79910494` — Trình duyệt đã lưu một tài nguyên kèm ETag và gửi lại yêu cầu với header If-None-Match chứa ETag đó. Nếu ETag hiện tại…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 91f12317]` `id:de422a0b` — Trong cơ chế Conditional GET của HTTP nhằm tiết kiệm băng thông, khi trình duyệt đã có bản sao tài nguyên trong cache v…
- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:9e3927a1` — Khi trình duyệt muốn máy chủ chỉ gửi lại đối tượng Web nếu đối tượng đã thay đổi kể từ lần tải trước, tiêu đề nào trong…

### `[p14]` Nguyên lý cốt lõi — `mmt_ch5_t02__p14` (1 đại diện + 1 mở rộng)

**Phân nhóm tiêu đề HTTP truyền thống:** Gồm **General Headers** áp dụng cho toàn bộ thông điệp, **Request Headers** mô tả yêu cầu/client, **Response Headers** mô tả đáp ứng/máy chủ và **Entity Headers** mô tả phần thân dữ liệu. Đặc biệt, `Content-Length` cho biết độ dài phần thân và `Content-Type` cho biết kiểu phương tiện của dữ liệu, nên cả hai là **Entity Headers**.

- ↪ *(Xem đầy đủ tại `t7`)* `[ĐẠI DIỆN]` `id:ecf29faa` — Trong cách phân nhóm tiêu đề HTTP truyền thống, `Content-Length` và `Content-Type` thuộc nhóm nào?
  - ↪ *(Xem đầy đủ tại `t7`)* `[MỞ RỘNG của ecf29faa]` `id:911018f5` — Trong cách phân nhóm tiêu đề HTTP truyền thống, Host và User-Agent thuộc nhóm nào?

### `[p15]` Nguyên lý cốt lõi — `mmt_ch5_t02__p15` (0 đại diện + 0 mở rộng)

**[Mở rộng tham khảo] REST so với GraphQL:** REST tổ chức API quanh các **endpoint theo tài nguyên** như `/users/123`, kết hợp với động từ HTTP như `GET`, `POST`, `PUT`, `DELETE`. GraphQL thường dùng **một endpoint duy nhất** như `/graphql`, tại đó client gửi truy vấn chỉ định đúng các trường dữ liệu cần lấy, giúp hạn chế lấy thừa hoặc thiếu dữ liệu.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p16]` Nguyên lý cốt lõi — `mmt_ch5_t02__p16` (1 đại diện + 0 mở rộng)

**Đủ 8 phương thức HTTP (Bảng 7.1 MMT.pdf tr. 318):** `GET` (lấy tài nguyên), `HEAD` (chỉ lấy header), `POST` (gửi dữ liệu xử lý), `PUT` (tải/ghi đè tài nguyên), `DELETE` (xóa tài nguyên), `TRACE` (phản hồi lại yêu cầu để chẩn đoán), `OPTIONS` (hỏi tùy chọn máy chủ hỗ trợ) và `CONNECT` (thiết lập đường hầm qua proxy).

- `[ĐẠI DIỆN]` (id:`585151d2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p16`])
  **Câu hỏi:** Trong 8 phương thức HTTP chuẩn (Bảng 7.1 Giáo trình MMT.pdf), cặp phương thức nào lần lượt dùng để phản hồi lại nguyên văn yêu cầu để chẩn đoán và thiết lập đường hầm qua Proxy?
  - A. PUT và DELETE
  - B. GET và HEAD
  - C. TRACE và CONNECT ✅
  - D. POST và OPTIONS
  - *Giải thích:* 8 phương thức HTTP: `GET` (lấy), `HEAD` (chỉ header), `POST` (gửi xử lý), `PUT` (ghi đè), `DELETE` (xóa), `TRACE` (phản hồi chẩn đoán), `OPTIONS` (hỏi tùy chọn), `CONNECT` (đường hầm qua proxy).

### `[p17]` Nguyên lý cốt lõi — `mmt_ch5_t02__p17` (1 đại diện + 1 mở rộng)

**Cấu trúc địa chỉ URL chuẩn:** Gồm 4 thành phần `protocol://host[:port]/path` (ví dụ `https://example.edu.vn:443/index.html`).

- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:51ac0cfd` — URL `https://example.com:8443/docs/index.html` gồm các thành phần nào theo đúng thứ tự?
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 51ac0cfd]` `id:23881bf9` — Trong URL ftp://files.example.edu:2121/pub/data.zip, thành phần ':2121' có vai trò gì khi máy khách thiết lập kết nối t…

### `[p18]` Nguyên lý cốt lõi — `mmt_ch5_t02__p18` (1 đại diện + 0 mở rộng)

**Quy trình giao tiếp 6 bước của HTTPS (MMT.pdf Mục 7.9, tr. 364):** HTTPS kết hợp `HTTP + SSL/TLS` (cổng `443`) sử dụng hạ tầng khóa công khai PKI kết hợp mã hóa đối xứng: (1) Client gửi yêu cầu tới địa chỉ `https://...`; (2) Server gửi lại **chứng chỉ số (Certificate)** của mình; (3) Trình duyệt kiểm tra chữ ký số của **CA (Certificate Authority)** và thời hạn chứng chỉ; (4) Client tự sinh **khóa phiên đối xứng ngẫu nhiên**, dùng **Public Key** của Server (trong chứng chỉ) để mã hóa khóa phiên rồi gửi lên Server; (5) Server dùng **Private Key** của mình giải mã để thu được khóa phiên; (6) Hai bên dùng chung **khóa phiên đối xứng** đó để mã hóa/giải mã toàn bộ dữ liệu trao đổi trong phiên.

- `[ĐẠI DIỆN]` (id:`351dae60` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p18`])
  **Câu hỏi:** Trong quy trình giao tiếp 6 bước của HTTPS (cổng 443), sau khi trình duyệt xác thực thành công chứng chỉ số của máy chủ Web, hai bên dùng cơ chế mã hóa nào để trao đổi khóa phiên và mã hóa dữ liệu?
  - A. Dùng khóa riêng (Private Key) của máy chủ để mã hóa khóa phiên và truyền dữ liệu
  - B. Client mã hóa khóa phiên đối xứng bằng Public Key của Server; dữ liệu sau đó được mã hóa đối xứng bằng khóa phiên ✅
  - C. Dùng chung khóa công khai của CA để mã hóa toàn bộ trang Web
  - D. Mã hóa toàn bộ nội dung trang Web trực tiếp bằng thuật toán bất đối xứng RSA
  - *Giải thích:* Theo **MMT.pdf** Mục 7.9 (tr. 364), Client tạo khóa phiên đối xứng ngẫu nhiên, mã hóa bằng **Public Key của Server** (chỉ Private Key của Server giải mã được), sau đó hai bên dùng khóa phiên đối xứng để truyền dữ liệu nhanh.

---

## 2.3. DNS

- **`topic_id`:** `mmt_ch5_t03` · **`topic` (tên chuẩn DB):** `DNS` · **Blocks:** 17

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t03__f1` (3 đại diện + 7 mở rộng)

**Phân giải ngược IPv4 (PTR):** Đảo ngược 4 octet rồi gắn `.in-addr.arpa`.
Ví dụ: `192.168.10.25` → `25.10.168.192.in-addr.arpa`.

**Thứ tự hỏi lặp chưa có cache:** `Local DNS` → `Root` → `TLD` → `Authoritative`.

**Header DNS cố định 12 byte:** `ID (2B) | Flags (2B) | QDCOUNT (2B) | ANCOUNT (2B) | NSCOUNT (2B) | ARCOUNT (2B)`.

**Bản ghi tài nguyên:** `(Name, Type, Class, TTL, Value)`, ví dụ `(mail.example.com., MX, IN, 3600, 10 mail.example.com.)`.

- `[ĐẠI DIỆN]` (id:`20128343` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trong mô hình phân giải DNS kết hợp thông thường trên Internet (máy khách gửi truy vấn Đệ quy tới Local DNS Server, còn Local DNS thực hiện truy vấn Lặp - Iterative ra bên ngoài), khi Cache của Local DNS trống hoàn toàn, thứ tự các máy chủ DNS bên ngoài mà Local DNS lần lượt hỏi để tìm IP của www.example.edu là gì?
  - A. Root DNS Server → TLD DNS Server (.edu) → Authoritative DNS Server (example.edu). ✅
  - B. Authoritative DNS Server → TLD DNS Server (.edu) → Root DNS Server.
  - C. Root DNS Server → máy chủ web www.example.edu → TLD DNS Server.
  - D. TLD DNS Server (.edu) → Root DNS Server → Local DNS khác.
  - *Giải thích:* Đáp án đúng: Đúng: Khi không có cache, Local DNS bắt đầu từ Root để được giới thiệu tới TLD .edu, rồi tới Authoritative của example.edu để nhận bản ghi địa chỉ.
  - `[MỞ RỘNG của 20128343]` (id:`1069fde7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bộ phân giải DNS cục bộ đã lưu địa chỉ máy chủ TLD của .org nhưng chưa biết máy chủ có thẩm quyền của example.org. Trong phân giải lặp, bước tiếp theo đúng là gì?
    - A. Hỏi lại máy chủ gốc để nhận trực tiếp địa chỉ IP của www.example.org.
    - B. Hỏi máy chủ thư của example.org để nhận danh sách máy chủ DNS phụ.
    - C. Hỏi máy chủ TLD của .org để nhận giới thiệu tới máy chủ có thẩm quyền. ✅
    - D. Hỏi máy chủ DHCP cục bộ để nhận địa chỉ của máy chủ web đích.
    - *Giải thích:* Đáp án đúng: Đúng vì máy chủ TLD quản lý thông tin giới thiệu tới máy chủ có thẩm quyền của miền cấp hai.
  - `[MỞ RỘNG của 20128343]` (id:`136822a6` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Máy trạm gửi truy vấn đệ quy tới Local DNS Server để phân giải mail.hvktqs.edu.vn khi cache trống. Local DNS hỏi Root DNS Server và nhận được địa chỉ của TLD DNS Server .vn thay vì địa chỉ IP cuối cùng. Diễn biến đúng tiếp theo là gì?
    - A. Local DNS trả ngay địa chỉ của TLD DNS Server .vn cho máy trạm rồi kết thúc quá trình phân giải tên miền.
    - B. Local DNS tiếp tục hỏi TLD DNS Server .vn, nhận giới thiệu tới Authoritative DNS Server rồi hỏi tiếp máy chủ đó. ✅
    - C. Máy trạm tự tiếp tục hỏi TLD DNS Server .vn và Authoritative DNS Server vì truy vấn ban đầu là truy vấn đệ quy.
    - D. Local DNS hỏi lại Root DNS Server nhiều lần cho đến khi Root DNS tự phân giải toàn bộ tên miền thành địa chỉ IP.
    - *Giải thích:* Đáp án đúng: Đúng vì Local DNS lần lượt đi theo các giới thiệu từ Root tới TLD rồi tới Authoritative DNS Server.
  - `[MỞ RỘNG của 20128343]` (id:`4df8559f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một bộ phân giải DNS cục bộ có bộ nhớ đệm trống cần tìm địa chỉ của portal.company.co.uk bằng truy vấn lặp. Chuỗi máy chủ nào được liên hệ theo đúng thứ tự?
    - A. Máy chủ TLD của .uk, rồi máy chủ gốc, rồi máy chủ có thẩm quyền của company.co.uk.
    - B. Máy chủ gốc, rồi máy chủ TLD của .uk, rồi máy chủ có thẩm quyền của company.co.uk. ✅
    - C. Máy chủ có thẩm quyền của company.co.uk, rồi máy chủ gốc, rồi máy chủ TLD của .uk.
    - D. Máy chủ TLD của .uk, rồi máy chủ có thẩm quyền của company.co.uk, rồi máy chủ gốc.
    - *Giải thích:* Đáp án đúng: Đúng vì quá trình phân giải lặp đi từ cấp gốc xuống TLD rồi tới máy chủ có thẩm quyền của miền.
  - `[MỞ RỘNG của 20128343]` (id:`52d7b32b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Khi máy chủ DNS cục bộ phân giải lặp tên `www.example.edu.vn` và chưa có bộ nhớ đệm, thứ tự cấp máy chủ được hỏi là gì?
    - A. Máy chủ có thẩm quyền → máy chủ TLD → máy chủ gốc của cây DNS.
    - B. Máy chủ web → máy chủ FTP → máy chủ gốc của cây DNS.
    - C. Máy chủ gốc → máy chủ TLD của .vn → máy chủ có thẩm quyền của miền. ✅
    - D. Máy chủ DHCP → máy chủ SMTP → máy chủ có thẩm quyền của miền.
    - *Giải thích:* Đáp án đúng: Đúng: Local DNS hỏi Root để được giới thiệu tới TLD .vn, rồi hỏi TLD để tới máy chủ có thẩm quyền của miền.
  - `[MỞ RỘNG của 20128343]` (id:`aeddf298` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một máy chủ DNS nhận truy vấn lặp (iterative query) từ Local DNS Server cho tên portal.example.org nhưng không chứa bản ghi của tên này. Hành vi đúng của máy chủ DNS đó là gì?
    - A. Tự liên hệ các máy chủ DNS khác thay mặt Local DNS và chỉ trả về địa chỉ IP cuối cùng của portal.example.org.
    - B. Từ chối trả lời vì chỉ Authoritative DNS Server của example.org mới được phép phản hồi mọi truy vấn phân giải tên.
    - C. Trả về giới thiệu tới máy chủ DNS cấp dưới gần nhất mà nó biết để Local DNS tự tiếp tục truy vấn ở bước sau. ✅
    - D. Chuyển truy vấn trực tiếp tới máy chủ web portal.example.org để máy chủ web tự cung cấp địa chỉ IP của chính nó.
    - *Giải thích:* Đáp án đúng: Đúng vì referral giúp Local DNS tiến gần hơn tới Authoritative DNS Server quản lý tên miền cần phân giải.
- `[ĐẠI DIỆN]` (id:`ca669b32` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
  **Câu hỏi:** Một bản ghi tài nguyên DNS (Resource Record) gồm năm thành phần nào?
  - A. `(Tên miền, Loại, Lớp, TTL, Giá trị)` mô tả dữ liệu của bản ghi. ✅
  - B. `(Phương thức, URL, Phiên bản, Tiêu đề, Thân)` mô tả yêu cầu HTTP.
  - C. `(MAC nguồn, MAC đích, Loại, Dữ liệu, CRC)` mô tả khung Ethernet.
  - D. `(IP nguồn, IP đích, Cổng nguồn, Cổng đích, Giao thức)` mô tả luồng.
  - *Giải thích:* Đáp án đúng: Đúng: một bản ghi tài nguyên gồm tên miền, loại bản ghi, lớp, TTL và giá trị tương ứng với loại đó.
  - `[MỞ RỘNG của ca669b32]` (id:`94ad9baf` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
    **Câu hỏi:** Một bản ghi tài nguyên DNS có trường Type bằng MX. Trường Value của bản ghi này chứa thông tin gì?
    - A. Địa chỉ IPv4 của máy chủ web tương ứng với tên miền được truy vấn trong bản ghi.
    - B. Tên miền chuẩn mà một tên miền bí danh trỏ tới để tiếp tục quá trình phân giải.
    - C. Tên máy chủ thư điện tử nhận thư cho miền, kèm theo mức độ ưu tiên của máy chủ. ✅
    - D. Tên máy chủ DNS có thẩm quyền quản lý và trả lời truy vấn cho vùng tên miền đó.
    - *Giải thích:* Đáp án đúng: Đúng: MX dùng để chỉ định máy chủ nhận thư và mức ưu tiên của nó.
  - `[MỞ RỘNG của ca669b32]` (id:`a9c4c60d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
    **Câu hỏi:** Trong một bản ghi tài nguyên DNS, trường TTL cho biết điều gì?
    - A. Số bước nhảy tối đa mà gói tin DNS được phép đi qua các bộ định tuyến trên đường truyền.
    - B. Thời gian tối đa bản ghi được lưu trong bộ nhớ đệm trước khi phải truy vấn lại để cập nhật. ✅
    - C. Khoảng thời gian máy chủ DNS chờ phản hồi trước khi gửi lại một truy vấn đã bị thất lạc.
    - D. Thời hạn hiệu lực của khóa mã hóa được dùng để bảo vệ phiên trao đổi giữa client và server.
    - *Giải thích:* Đáp án đúng: Đúng: TTL giới hạn thời gian lưu đệm của bản ghi DNS.
- `[ĐẠI DIỆN]` (id:`e793bc59` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Nhánh tên miền ngược trong DNS được dùng cho mục đích nào?
  - A. Ánh xạ tên miền thành địa chỉ IPv4 bằng bản ghi A trong vùng thuận.
  - B. Ánh xạ địa chỉ IPv4 thành địa chỉ MAC 48-bit để gửi khung trong mạng LAN cục bộ.
  - C. Ánh xạ IP thành tên miền bằng bản ghi PTR, chẳng hạn trong nhánh in-addr.arpa. ✅
  - D. Cấp địa chỉ IP, mặt nạ mạng, cổng mặc định và máy chủ DNS cho máy mới vào mạng.
  - *Giải thích:* Đáp án đúng: Đúng: phân giải ngược dùng PTR; IPv4 dùng in-addr.arpa, IPv6 dùng ip6.arpa. 💡 Nguyên lý gốc (DNS): Các loại bản ghi tài nguyên (RR): A (tên → IPv4), AAAA (tên → IPv6), CNAME (tên bí danh → tên chính tắc), MX (máy chủ nhận thư của miền), NS (máy chủ DNS có thẩm quyền của miền), PTR (phân giải ngược IP → tên miền dùng in-addr.arpa đảo thứ tự 4 octet IPv4).

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t03__p1` (2 đại diện + 7 mở rộng)

DNS phân giải tên miền sang địa chỉ IP (và ngược lại) theo cấu trúc cây phân cấp 3 lớp máy chủ: **Root DNS → TLD DNS (.vn, .com, .edu) → Authoritative DNS**. Tên miền đọc từ phải sang trái theo cấp giảm dần; mỗi nhãn tối đa 63 ký tự, toàn tên tối đa 255 byte.

- `[ĐẠI DIỆN]` (id:`9a4e8710` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Phát biểu nào SAI về hệ thống tên miền DNS?
  - A. Máy chủ gốc lưu trực tiếp ánh xạ tên–IP của mọi trang web trên Internet. ✅
  - B. Không gian tên miền được tổ chức phân cấp dạng cây với nút gốc ở trên cùng.
  - C. Bộ nhớ đệm DNS lưu kết quả theo TTL để giảm truy vấn lặp lại.
  - D. Một địa chỉ IP có thể phục vụ nhiều tên miền khác nhau trên cùng máy chủ.
  - *Giải thích:* Đáp án đúng: Đây là phát biểu sai cần chọn: máy chủ gốc không lưu ánh xạ của mọi trang web, mà giới thiệu máy chủ TLD phù hợp để tiếp tục phân giải.
  - `[MỞ RỘNG của 9a4e8710]` (id:`32ba6f4c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một tổ chức muốn thư gửi tới user@example.com được chuyển tới máy chủ mail.example.com, đồng thời www.example.com là bí danh của web.example.com. Cặp bản ghi nào phù hợp?
    - A. Bản ghi A cho thư điện tử và bản ghi NS cho bí danh www
    - B. Bản ghi PTR cho thư điện tử và bản ghi A cho bí danh www
    - C. Bản ghi MX cho thư điện tử và bản ghi CNAME cho bí danh www ✅
    - D. Bản ghi SOA cho thư điện tử và bản ghi MX cho bí danh www
    - *Giải thích:* Đáp án đúng: Đúng vì MX phục vụ định tuyến thư và CNAME tạo bí danh cho tên chuẩn.
  - `[MỞ RỘNG của 9a4e8710]` (id:`a0d96be6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi bộ giải quyết cục bộ không có dữ liệu đệm, máy chủ tên miền cấp cao nhất (TLD) .com thường phản hồi điều gì trong quá trình phân giải www.example.com?
    - A. Địa chỉ IP cuối cùng của máy chủ web www.example.com luôn được lưu sẵn
    - B. Thông tin giới thiệu tới máy chủ có thẩm quyền của example.com để hỏi tiếp ✅
    - C. Toàn bộ bảng ánh xạ tên miền của mọi trang web thuộc miền .com
    - D. Yêu cầu trình duyệt tự liên hệ trực tiếp với máy chủ gốc toàn cầu
    - *Giải thích:* Đáp án đúng: Đúng vì TLD thực hiện ủy quyền, chỉ nơi cần truy vấn tiếp theo.
- `[ĐẠI DIỆN]` (id:`e426717b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Quy tắc nào đúng về nhãn (label) và thứ tự đọc tên miền DNS như `www.example.edu.vn`?
  - A. Mỗi nhãn tối đa 8 ký tự; tên miền đọc từ gốc bên trái xuống lá bên phải.
  - B. Tên miền phân biệt chữ hoa/thường tuyệt đối nên hai cách viết hoa là hai tên khác nhau.
  - C. Mỗi nhãn tối đa 63 octet; tên viết từ nhãn cụ thể nhất tới gốc ở phía phải. ✅
  - D. Mỗi nhãn tối đa 128 ký tự; thứ tự nhãn không ảnh hưởng ý nghĩa tên miền.
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi nhãn tối đa 63 octet; tên được viết từ nhãn cụ thể nhất ở bên trái tới các cấp cao hơn và gốc ở bên phải.
  - `[MỞ RỘNG của e426717b]` (id:`2a464167` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Xét tên miền portal.thuvien.hvktqs.edu.vn. Nhãn nào ở cấp cao nhất ngay dưới gốc, và miền cha trực tiếp của thuvien.hvktqs.edu.vn là miền nào?
    - A. Nhãn cấp cao nhất là portal; miền cha trực tiếp là thuvien.hvktqs.edu.vn.
    - B. Nhãn cấp cao nhất là edu; miền cha trực tiếp là portal.thuvien.hvktqs.edu.vn.
    - C. Nhãn cấp cao nhất là vn; miền cha trực tiếp là hvktqs.edu.vn. ✅
    - D. Nhãn cấp cao nhất là hvktqs; miền cha trực tiếp là edu.vn.
    - *Giải thích:* Đáp án đúng: Đúng: vn ở gần gốc nhất, và miền cha thu được bằng cách bỏ nhãn thuvien.
  - `[MỞ RỘNG của e426717b]` (id:`d6bf7305` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Quản trị viên tạo một tên máy chủ có một nhãn gồm 70 ký tự ASCII, dù tổng độ dài tên miền vẫn dưới 253 ký tự. Vì sao tên này không hợp lệ?
    - A. Mỗi nhãn tối đa 32 octet nên nhãn dài 70 ký tự đã vượt giới hạn cho phép.
    - B. Mỗi nhãn tối đa 63 octet nên nhãn dài 70 ký tự đã vượt giới hạn cho phép. ✅
    - C. Mỗi nhãn tối đa 128 octet nên nhãn dài 70 ký tự vẫn nằm trong giới hạn.
    - D. Mỗi nhãn tối đa 255 octet nên nhãn dài 70 ký tự vẫn nằm trong giới hạn.
    - *Giải thích:* Đáp án đúng: Đúng: nhãn tối đa 63 octet, nên 70 octet vượt quá giới hạn.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của e793bc59]` (id:`41e8fb7b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một ứng dụng cần lấy địa chỉ IPv6 tương ứng với tên miền www.example.com để thiết lập kết nối. Loại bản ghi DNS nào cần được truy vấn?
    - A. Bản ghi A, ánh xạ tên miền sang địa chỉ IPv4 tương ứng.
    - B. Bản ghi MX, chỉ định máy chủ thư điện tử của tên miền.
    - C. Bản ghi AAAA, ánh xạ tên miền sang địa chỉ IPv6 tương ứng. ✅
    - D. Bản ghi NS, chỉ định máy chủ tên có thẩm quyền của miền.
    - *Giải thích:* Đáp án đúng: Đúng vì bản ghi AAAA ánh xạ tên miền sang địa chỉ IPv6.
  - `[MỞ RỘNG của e793bc59]` (id:`5d69c01a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong hệ thống tên miền DNS, loại bản ghi tài nguyên (Resource Record) nào dùng để **phân giải ngược** từ địa chỉ IP sang tên miền?
    - A. Bản ghi `A`.
    - B. Bản ghi `CNAME`.
    - C. Bản ghi `PTR`. ✅
    - D. Bản ghi `MX`.
    - *Giải thích:* Đáp án đúng: Đúng: PTR (Pointer Record) phục vụ tra cứu ngược từ địa chỉ IP (vùng in-addr.arpa / ip6.arpa) về tên miền.
  - `[MỞ RỘNG của e793bc59]` (id:`d9374d2f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi gửi thư tới địa chỉ user@example.com, hệ thống thư cần xác định máy chủ nhận thư của miền example.com. Loại bản ghi DNS nào cung cấp thông tin này?
    - A. Bản ghi CNAME, tạo một tên bí danh cho một tên miền khác.
    - B. Bản ghi MX, chỉ định máy chủ nhận thư của một tên miền. ✅
    - C. Bản ghi PTR, phân giải ngược địa chỉ IP thành tên miền.
    - D. Bản ghi AAAA, ánh xạ một tên miền sang địa chỉ IPv6.
    - *Giải thích:* Đáp án đúng: Đúng vì MX chỉ định máy chủ nhận thư của tên miền.

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t03__t1` (2 đại diện + 1 mở rộng)

Quên đảo thứ tự 4 octet khi viết tên phân giải ngược `in-addr.arpa` (hoặc nhầm với `ip6.arpa` của IPv6).

- `[ĐẠI DIỆN]` (id:`00b7cde5` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Để thực hiện **phân giải ngược (Reverse DNS Lookup)** bằng bản ghi `PTR` cho địa chỉ IPv4 `203.113.15.8`, truy vấn DNS phải gửi cho tên miền nào sau đây?
  - A. `203.113.15.8.in-addr.arpa`
  - B. `8.15.113.203.ip6.arpa`
  - C. `203.113.15.8.ptr.arpa`
  - D. `8.15.113.203.in-addr.arpa` ✅
  - *Giải thích:* Đáp án đúng: Quy tắc phân giải ngược IPv4: đảo ngược thứ tự 4 octet (`203.113.15.8` → `8.15.113.203`) rồi gắn hậu tố `.in-addr.arpa`. Lưu ý `.ip6.arpa` chỉ dành cho IPv6. | Quy tắc phân giải ngược IPv4: đảo ngược thứ tự 4 octet (`203.113.15.8` → `8.15.113.203`) rồi gắn hậu tố `.in-addr.arpa`. Lưu ý `.ip6.arpa` chỉ dành cho IPv6.
  - `[MỞ RỘNG của 00b7cde5]` (id:`8c70731a` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Khi kiểm tra nhật ký máy chủ thư, quản trị viên thấy một truy vấn PTR tới `17.200.0.192.in-addr.arpa` nhằm xác định tên miền của máy gửi. Địa chỉ IPv4 của máy gửi là địa chỉ nào?
    - A. 17.200.0.192
    - B. 192.0.200.17 ✅
    - C. 192.200.0.17
    - D. 17.0.200.192
    - *Giải thích:* Đáp án đúng: Đúng vì đảo ngược toàn bộ bốn octet của `17.200.0.192` cho `192.0.200.17`.
- `[ĐẠI DIỆN]` (id:`03bf8010` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `t1`])
  **Câu hỏi:** Bộ nhớ đệm âm (negative caching) trong DNS là gì, và tên ngược cho IPv4 `192.168.10.25` viết thế nào?
  - A. Lưu đáp ứng thành công lâu hơn thời gian TTL; tên ngược là `192.168.10.25.in-addr.arpa`.
  - B. Xóa mọi bản ghi A hợp lệ sau vài giây; tên ngược là `25.10.168.192.ip6.arpa`.
  - C. Lưu tạm kết quả NXDOMAIN; tên ngược là `25.10.168.192.in-addr.arpa`. ✅
  - D. Từ chối mọi truy vấn DNS qua UDP cổng 53; tên ngược dùng bản ghi MX thay cho PTR.
  - *Giải thích:* Đáp án đúng: Đúng: kết quả âm được đệm trong thời gian quy định, octet IPv4 được đảo ngược. 💡 Nguyên lý gốc (DNS): Phân giải Đệ quy (Recursive — máy khách hỏi Local DNS, Local DNS lo đi tìm trọn gói) vs Phân giải Lặp (Iterative — Local DNS tự lần lượt hỏi Root → TLD → Authoritative theo địa chỉ giới thiệu). Bản ghi DNS được lưu đệm (Cache) theo thời gian TTL ; Bộ nhớ đệm âm (Negative Caching) lưu tạm kết quả không tồn tại ( NXDOMAIN ).

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t03__p2` (6 đại diện + 12 mở rộng)

Phân giải Đệ quy (Recursive — máy khách hỏi Local DNS, Local DNS lo đi tìm trọn gói) vs Phân giải Lặp (Iterative — Local DNS tự lần lượt hỏi Root → TLD → Authoritative theo địa chỉ giới thiệu). Bản ghi DNS được lưu đệm (Cache) theo thời gian `TTL`; Bộ nhớ đệm âm (Negative Caching) lưu tạm kết quả không tồn tại (`NXDOMAIN`).

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:03bf8010` — Bộ nhớ đệm âm (negative caching) trong DNS là gì, và tên ngược cho IPv4 `192.168.10.25` viết thế nào?
- `[ĐẠI DIỆN]` (id:`0dfe3729` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `p3`])
  **Câu hỏi:** Trong truy vấn DNS chưa có bộ nhớ đệm (cache), bản ghi loại nào giúp máy chủ DNS cấp trên chỉ đường cho Local DNS biết máy chủ DNS có thẩm quyền tiếp theo cần hỏi?
  - A. Bản ghi NS. ✅
  - B. Bản ghi PTR.
  - C. Bản ghi TXT.
  - D. Bản ghi CNAME.
  - *Giải thích:* Đáp án đúng: Đúng: Bản ghi NS nêu tên máy chủ DNS có thẩm quyền đối với vùng miền con, nhờ đó Local DNS biết nơi cần gửi truy vấn lặp tiếp theo.
  - `[MỞ RỘNG của 0dfe3729]` (id:`b2b3173a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `p3`])
    **Câu hỏi:** Trong quá trình phân giải lặp, Local DNS đã biết ns1.example.com là máy chủ DNS có thẩm quyền của example.com nhưng chưa biết địa chỉ IP của ns1. Loại bản ghi nào trong phần bổ sung của phản hồi giới thiệu giúp Local DNS liên hệ ngay với ns1 mà không phải phân giải thêm tên này?
    - A. Bản ghi MX gắn example.com với máy chủ nhận thư điện tử.
    - B. Bản ghi PTR gắn một địa chỉ IP với tên miền tương ứng.
    - C. Bản ghi A dạng glue gắn ns1.example.com với địa chỉ IPv4. ✅
    - D. Bản ghi TXT chứa thông tin văn bản phục vụ xác thực miền.
    - *Giải thích:* Đáp án đúng: Đúng, glue record cung cấp địa chỉ IPv4 của máy chủ NS.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:20128343` — Trong mô hình phân giải DNS kết hợp thông thường trên Internet (máy khách gửi truy vấn Đệ quy tới Local DNS Server, còn…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20128343]` `id:1069fde7` — Bộ phân giải DNS cục bộ đã lưu địa chỉ máy chủ TLD của .org nhưng chưa biết máy chủ có thẩm quyền của example.org. Tron…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20128343]` `id:136822a6` — Máy trạm gửi truy vấn đệ quy tới Local DNS Server để phân giải mail.hvktqs.edu.vn khi cache trống. Local DNS hỏi Root D…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20128343]` `id:4df8559f` — Một bộ phân giải DNS cục bộ có bộ nhớ đệm trống cần tìm địa chỉ của portal.company.co.uk bằng truy vấn lặp. Chuỗi máy c…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20128343]` `id:52d7b32b` — Khi máy chủ DNS cục bộ phân giải lặp tên `www.example.edu.vn` và chưa có bộ nhớ đệm, thứ tự cấp máy chủ được hỏi là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20128343]` `id:aeddf298` — Một máy chủ DNS nhận truy vấn lặp (iterative query) từ Local DNS Server cho tên portal.example.org nhưng không chứa bản…
- `[ĐẠI DIỆN]` (id:`6e87a12e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
  **Câu hỏi:** Phân giải đệ quy và phân giải lặp (iterative) trong DNS khác nhau thế nào?
  - A. Đệ quy trả địa chỉ máy chủ DNS cấp tiếp theo cho bên hỏi; lặp tự hỏi tiếp tới khi có đáp án cuối.
  - B. Đệ quy chỉ dùng bộ nhớ đệm cục bộ; lặp luôn hỏi máy chủ gốc cho mọi tên miền.
  - C. Đệ quy dùng TCP cổng 53; lặp dùng UDP cổng 53 cho mọi truy vấn DNS.
  - D. Đệ quy chịu trách nhiệm tìm đáp án cuối; lặp trả tham chiếu tới máy chủ cấp tiếp theo. ✅
  - *Giải thích:* Đáp án đúng: Đúng: máy chủ nhận truy vấn đệ quy phải tìm đáp án cuối, còn máy chủ trả lời lặp chỉ giới thiệu máy chủ cấp tiếp theo để bên hỏi tự truy vấn tiếp.
  - `[MỞ RỘNG của 6e87a12e]` (id:`c1270669` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Một máy trạm gửi truy vấn DNS tới máy chủ phân giải cục bộ với cờ RD=1, trong khi máy chủ này chưa có bản ghi cần tìm trong bộ nhớ đệm. Điều gì xảy ra tiếp theo?
    - A. Máy chủ cục bộ chỉ trả địa chỉ máy chủ gốc, buộc máy trạm tự truy vấn các cấp tiếp theo.
    - B. Máy chủ cục bộ chịu trách nhiệm truy vấn các cấp cần thiết và trả đáp án cuối cho máy trạm. ✅
    - C. Máy chủ cục bộ chuyển truy vấn sang TCP cổng 53 rồi yêu cầu máy trạm tự tìm đáp án cuối.
    - D. Máy chủ cục bộ chỉ tra bộ nhớ đệm của mình và báo lỗi ngay nếu chưa có bản ghi cần tìm.
    - *Giải thích:* Đáp án đúng: Đúng: với yêu cầu đệ quy, máy chủ cục bộ tự truy vấn tiếp và trả kết quả cuối cùng.
  - `[MỞ RỘNG của 6e87a12e]` (id:`d53e2e58` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Máy chủ phân giải cục bộ hỏi máy chủ gốc về mail.example.edu.vn và nhận được bản ghi NS chỉ tới máy chủ TLD .vn, còn máy chủ gốc không tự hỏi tiếp. Nhận định nào đúng về bước này?
    - A. Đây là phân giải đệ quy vì máy chủ gốc sẽ tự hỏi máy chủ TLD rồi trả đáp án cuối cùng.
    - B. Đây là phân giải lặp vì máy trạm ban đầu phải tự hỏi trực tiếp máy chủ TLD .vn tiếp theo.
    - C. Đây là phân giải lặp vì máy chủ cục bộ sẽ tự hỏi tiếp máy chủ TLD .vn được tham chiếu. ✅
    - D. Đây là phân giải đệ quy vì máy chủ cục bộ phải dừng lại ngay khi nhận được bản ghi NS.
    - *Giải thích:* Đáp án đúng: Đúng: trả tham chiếu NS là phân giải lặp và máy chủ cục bộ tự hỏi cấp tiếp theo.
- `[ĐẠI DIỆN]` (id:`9840831b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p7`])
  **Câu hỏi:** Khi máy chủ DNS lưu bản ghi vào bộ nhớ đệm (DNS Cache), thông số TTL (Time To Live) đi kèm bản ghi có vai trò gì?
  - A. Quy định thời gian bản ghi được giữ trong bộ nhớ đệm trước khi phải truy vấn lại. ✅
  - B. Giới hạn số bộ định tuyến tối đa mà gói tin DNS được phép đi qua trên đường truyền.
  - C. Quy định kích thước tối đa của dữ liệu trang web mà trình duyệt được phép lưu đệm.
  - D. Xác định thời hạn hiệu lực của mật khẩu dùng để quản trị máy chủ DNS từ xa.
  - *Giải thích:* Đáp án đúng: Đúng: TTL tính bằng giây cho biết bản ghi còn dùng được trong cache bao lâu; hết hạn thì phải hỏi lại để lấy dữ liệu mới.
  - `[MỞ RỘNG của 9840831b]` (id:`0703caf6` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p7`])
    **Câu hỏi:** Một tên miền vừa chuyển sang máy chủ có địa chỉ IP mới, nhưng một số người dùng vẫn truy cập địa chỉ IP cũ trong vài giờ. Nguyên nhân phù hợp nhất liên quan đến DNS là gì?
    - A. Máy chủ DNS gốc đã xóa tên miền khỏi hệ thống nên resolver buộc phải giữ địa chỉ cũ.
    - B. Giao thức DNS chỉ cho phép cập nhật địa chỉ IP vào một thời điểm cố định trong ngày.
    - C. Bản ghi cũ trong cache chưa hết TTL nên resolver vẫn dùng tiếp thay vì truy vấn lại. ✅
    - D. Địa chỉ IP mới chưa được chuyển thành địa chỉ MAC nên resolver không thể sử dụng được.
    - *Giải thích:* Đáp án đúng: Đúng, TTL chưa hết khiến bản ghi cũ trong cache vẫn được sử dụng.
  - `[MỞ RỘNG của 9840831b]` (id:`0943d2c5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p7`])
    **Câu hỏi:** Nếu quản trị viên đặt TTL của bản ghi A là 60 giây thay vì 86400 giây, hệ quả trực tiếp nhất đối với hệ thống DNS là gì?
    - A. Tên miền sẽ tự động hết hạn đăng ký và bị thu hồi chỉ sau đúng 60 giây sử dụng.
    - B. Resolver phải truy vấn lại thường xuyên hơn, cập nhật nhanh hơn nhưng tăng tải truy vấn. ✅
    - C. Gói tin DNS được phép đi qua tối đa 60 bộ định tuyến trước khi bị loại bỏ trên mạng.
    - D. Trình duyệt chỉ được lưu dữ liệu trang web trong bộ nhớ đệm tối đa 60 giây liên tục.
    - *Giải thích:* Đáp án đúng: Đúng, TTL ngắn làm cache hết hạn nhanh và phát sinh nhiều truy vấn lại.
- `[ĐẠI DIỆN]` (id:`a780262a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
  **Câu hỏi:** Phát biểu nào SAI về cơ chế phân giải tên miền DNS?
  - A. Không gian tên miền tổ chức phân cấp dạng cây bắt đầu từ nút gốc.
  - B. Một địa chỉ IP công cộng có thể phục vụ nhiều tên miền khác nhau.
  - C. Trong phân giải lặp, mọi máy chủ DNS luôn tự hỏi tiếp để trả IP cuối cùng. ✅
  - D. Bộ nhớ đệm có thể trả kết quả còn hạn TTL mà không hỏi lại máy chủ gốc.
  - *Giải thích:* Đáp án đúng: Đây là phát biểu sai cần chọn: trong phân giải lặp, máy chủ được hỏi thường trả địa chỉ giới thiệu của cấp tiếp theo, còn Local DNS tự hỏi tiếp chứ không phải mọi máy chủ đều truy tìm IP cuối cùng.
  - `[MỞ RỘNG của a780262a]` (id:`bf1af5d1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Máy khách gửi truy vấn đệ quy tới máy chủ DNS cục bộ, nhưng cache của máy chủ này chưa có bản ghi cần tìm. Điều nào xảy ra đúng nhất?
    - A. Máy chủ cục bộ tự truy vấn tiếp các cấp liên quan rồi trả kết quả cuối cho máy khách. ✅
    - B. Máy chủ gốc luôn tự truy vấn tiếp mọi cấp rồi trả kết quả cuối cho máy khách.
    - C. Máy khách bắt buộc tự truy vấn lần lượt máy chủ gốc, TLD và authoritative.
    - D. Máy chủ authoritative tự truy vấn ngược máy khách để xác nhận tên miền cần tìm.
    - *Giải thích:* Đáp án đúng: Đúng: resolver cục bộ thực hiện phần truy vấn còn lại thay cho máy khách.
  - `[MỞ RỘNG của a780262a]` (id:`ff0cceee` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Một resolver đã lưu bản ghi A với TTL 300 giây. Sau 400 giây, có yêu cầu mới cho cùng tên miền. Resolver nên xử lý thế nào?
    - A. Tiếp tục dùng bản ghi cũ vì địa chỉ IP của tên miền không bao giờ thay đổi.
    - B. Coi bản ghi đã hết hạn và truy vấn lại để lấy dữ liệu còn hiệu lực. ✅
    - C. Xóa toàn bộ cache của mọi tên miền rồi khởi động lại dịch vụ phân giải.
    - D. Chuyển yêu cầu thành truy vấn ngược để tìm tên miền từ địa chỉ IP cũ.
    - *Giải thích:* Đáp án đúng: Đúng: bản ghi đã hết TTL nên cần được làm mới bằng truy vấn mới.

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t03__t2` (2 đại diện + 2 mở rộng)

Nhầm DNS chỉ dùng UDP — DNS dùng TCP khi cờ cắt cụt `TC = 1`, khi truyền vùng (Zone Transfer) hoặc tùy chọn của client/server.

- `[ĐẠI DIỆN]` (id:`8e92a10b` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
  **Câu hỏi:** Thông thường DNS dùng UDP cổng 53 cho các truy vấn ngắn để giảm độ trễ, nhưng DNS chuyển sang dùng TCP cổng 53 trong trường hợp chính nào?
  - A. Khi chuyển vùng giữa các máy chủ DNS hoặc đáp ứng bị cắt cụt do vượt giới hạn UDP. ✅
  - B. Khi trình duyệt mở kết nối HTTPS tới máy chủ web đích sau khi phân giải xong tên miền.
  - C. Khi máy khách dùng địa chỉ IPv4 thuộc lớp C để gửi truy vấn tới máy chủ DNS cục bộ.
  - D. Khi truy vấn bản ghi A ngắn được gửi lần đầu và máy chủ chưa có dữ liệu đệm.
  - *Giải thích:* Đáp án đúng: Đúng: Zone Transfer cần truyền dữ liệu vùng lớn và tin cậy qua TCP; đáp ứng UDP bị cắt với cờ $TC=1$ cũng được hỏi lại qua TCP.
  - `[MỞ RỘNG của 8e92a10b]` (id:`156e8fb6` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
    **Câu hỏi:** Một máy chủ DNS phụ cần sao chép toàn bộ dữ liệu vùng từ máy chủ DNS chính để phục vụ truy vấn. Vì sao quá trình đồng bộ này thường dùng TCP thay vì UDP?
    - A. Vì TCP tự phân giải tên miền thành địa chỉ IP nhanh hơn UDP trong mọi trường hợp.
    - B. Vì TCP bảo đảm truyền đủ, đúng thứ tự lượng dữ liệu vùng lớn và phát hiện mất mát. ✅
    - C. Vì UDP không thể mang bất kỳ bản ghi DNS nào giữa hai máy chủ trong cùng một vùng.
    - D. Vì TCP dùng cổng 53 nên máy chủ chính không cần kiểm tra máy chủ phụ khi đồng bộ.
    - *Giải thích:* Đáp án đúng: Đúng, tính tin cậy và khả năng truyền dữ liệu lớn của TCP phù hợp với chuyển vùng DNS.
  - `[MỞ RỘNG của 8e92a10b]` (id:`62a93647` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p4`, `t2`])
    **Câu hỏi:** Máy khách nhận được đáp ứng DNS qua UDP có cờ TC = 1 và chỉ chứa một phần các bản ghi được yêu cầu. Hành động đúng tiếp theo của máy khách là gì?
    - A. Coi các bản ghi đã nhận là đầy đủ và dùng ngay để kết nối tới máy đích.
    - B. Gửi lại truy vấn qua UDP cổng 80 để máy chủ mở rộng kích thước đáp ứng.
    - C. Gửi lại cùng truy vấn qua TCP cổng 53 để nhận toàn bộ đáp ứng không bị cắt. ✅
    - D. Giữ nguyên phiên UDP và chờ máy chủ tự gửi tiếp phần bản ghi còn thiếu.
    - *Giải thích:* Đáp án đúng: Đúng, TCP cổng 53 cho phép truyền đáp ứng DNS đầy đủ khi UDP bị cắt cụt.
- `[ĐẠI DIỆN]` (id:`b8f5a542` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t2`])
  **Câu hỏi:** DNS dùng cả UDP và TCP ở cổng 53. Với EDNS0 hiện nay, quy tắc chọn giao thức nào đúng?
  - A. UDP vẫn bị giới hạn cứng 512 byte kể cả khi có EDNS0; đáp ứng lớn hơn luôn chuyển sang TCP cổng 53.
  - B. TCP dùng cho mọi truy vấn phân giải của trình duyệt; UDP chỉ dùng khi cập nhật DNS động hoặc chuyển vùng.
  - C. UDP thường dùng với EDNS0 cho đáp ứng lớn hơn 512 byte; TCP khi TC=1, chuyển vùng hoặc bên hỏi chọn. ✅
  - D. UDP dùng cho truy vấn bản ghi IPv4; TCP bắt buộc dùng cho mọi truy vấn bản ghi IPv6 ở cổng 53.
  - *Giải thích:* Đáp án đúng: Đúng: EDNS0 mở rộng kích thước bản tin UDP; TC=1 báo đáp ứng bị cắt và cần thử lại bằng TCP.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t03__p3` (7 đại diện + 12 mở rộng)

Các loại bản ghi tài nguyên (RR): `A` (tên → IPv4), `AAAA` (tên → IPv6), `CNAME` (tên bí danh → tên chính tắc), `MX` (máy chủ nhận thư của miền), `NS` (máy chủ DNS có thẩm quyền của miền), `PTR` (phân giải ngược IP → tên miền dùng `in-addr.arpa` đảo thứ tự 4 octet IPv4).

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:0dfe3729` — Trong truy vấn DNS chưa có bộ nhớ đệm (cache), bản ghi loại nào giúp máy chủ DNS cấp trên chỉ đường cho Local DNS biết…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 0dfe3729]` `id:b2b3173a` — Trong quá trình phân giải lặp, Local DNS đã biết ns1.example.com là máy chủ DNS có thẩm quyền của example.com nhưng chư…
- `[ĐẠI DIỆN]` (id:`168cc213` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Nhóm mô tả nào đúng cho các loại bản ghi DNS phổ biến?
  - A. A: máy chủ thư; AAAA: tên bí danh; MX: địa chỉ IPv4; CNAME: máy chủ tên miền.
  - B. A: tên → IPv4; AAAA: tên → IPv6; MX: máy chủ nhận thư; CNAME: tên bí danh. ✅
  - C. A: tên → IPv6; AAAA: tên → IPv4; MX: tên bí danh; CNAME: máy chủ thư.
  - D. A: địa chỉ MAC; AAAA: cổng dịch vụ; MX: khóa mã hóa; CNAME: thời gian sống.
  - *Giải thích:* Đáp án đúng: Đúng: A và AAAA lần lượt ánh xạ tên miền sang IPv4 và IPv6, MX chỉ máy chủ nhận thư, còn CNAME gắn tên bí danh với tên chính tắc.
  - `[MỞ RỘNG của 168cc213]` (id:`057441bf` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một quản trị viên cần lần lượt thực hiện ba việc trong DNS: tra cứu ngược từ địa chỉ IP để tìm tên máy, tạo tên bí danh trỏ tới tên chuẩn và chỉ định máy chủ DNS có thẩm quyền cho một miền. Nhóm bản ghi tài nguyên nào đáp ứng đúng thứ tự ba nhu cầu trên?
    - A. CNAME, PTR và NS.
    - B. PTR, CNAME và NS. ✅
    - C. NS, CNAME và PTR.
    - D. PTR, NS và CNAME.
    - *Giải thích:* Đáp án đúng: Đúng: PTR tra cứu ngược, CNAME tạo bí danh và NS chỉ định máy chủ có thẩm quyền.
  - `[MỞ RỘNG của 168cc213]` (id:`2b74b3bd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong hệ thống DNS, bản ghi loại A và bản ghi loại AAAA lần lượt ánh xạ tên miền sang loại địa chỉ nào?
    - A. Bản ghi A ánh xạ sang IPv4 (32-bit); bản ghi AAAA ánh xạ sang IPv6 (128-bit). ✅
    - B. Bản ghi A ánh xạ sang IPv6; bản ghi AAAA ánh xạ sang địa chỉ MAC.
    - C. Bản ghi A ánh xạ sang máy chủ thư; bản ghi AAAA ánh xạ sang bí danh CNAME.
    - D. Cả A và AAAA đều chỉ dùng để ánh xạ ngược từ IP sang tên miền.
    - *Giải thích:* Đáp án đúng: Đúng. A chứa địa chỉ IPv4 dài 32 bit, còn AAAA chứa địa chỉ IPv6 dài 128 bit.
  - `[MỞ RỘNG của 168cc213]` (id:`7bac98d2` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Một quản trị viên cần ủy quyền một miền con cho máy chủ tên miền khác, tra cứu ngược từ địa chỉ IP ra tên máy, lưu thông tin quản trị của vùng DNS và công bố chuỗi xác thực dạng văn bản. Nhóm bản ghi nào đáp ứng đúng thứ tự các nhu cầu trên?
    - A. NS: ủy quyền miền con; PTR: tra cứu ngược IP; SOA: thông tin vùng; TXT: dữ liệu văn bản. ✅
    - B. PTR: ủy quyền miền con; NS: tra cứu ngược IP; TXT: thông tin vùng; SOA: dữ liệu văn bản.
    - C. SOA: ủy quyền miền con; TXT: tra cứu ngược IP; NS: thông tin vùng; PTR: dữ liệu văn bản.
    - D. TXT: ủy quyền miền con; SOA: tra cứu ngược IP; PTR: thông tin vùng; NS: dữ liệu văn bản.
    - *Giải thích:* Đáp án đúng: Đúng: cả bốn bản ghi đều khớp với chức năng yêu cầu.
  - `[MỞ RỘNG của 168cc213]` (id:`7d4aa289` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Khi cấu hình thư điện tử cho miền example.com, quản trị viên khai báo hai máy chủ nhận thư với mức ưu tiên 10 và 20. Nhận định nào đúng về cách hệ thống gửi thư lựa chọn máy chủ đích?
    - A. Máy chủ có số ưu tiên 20 được thử trước vì giá trị lớn biểu thị mức ưu tiên cao hơn.
    - B. Máy chủ có số ưu tiên 10 được thử trước vì giá trị nhỏ biểu thị mức ưu tiên cao hơn. ✅
    - C. Hai máy chủ luôn nhận đồng thời mỗi thư để bảo đảm thư được lưu tại cả hai nơi.
    - D. Máy chủ được chọn ngẫu nhiên vì số ưu tiên chỉ dùng để xác định thời gian sống của bản ghi.
    - *Giải thích:* Đáp án đúng: Đúng: MX ưu tiên 10 được thử trước MX ưu tiên 20.
  - `[MỞ RỘNG của 168cc213]` (id:`be0ed476` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi cần tra ngược từ một địa chỉ IP về tên miền và xác định máy chủ DNS có thẩm quyền của một miền, hai loại bản ghi DNS tương ứng lần lượt là gì?
    - A. Bản ghi A cho tra ngược IP; bản ghi MX cho máy chủ thẩm quyền.
    - B. Bản ghi CNAME cho tra ngược IP; bản ghi SOA cho máy chủ thẩm quyền.
    - C. Bản ghi AAAA cho tra ngược IP; bản ghi TXT cho máy chủ thẩm quyền.
    - D. Bản ghi PTR cho tra ngược IP; bản ghi NS cho máy chủ thẩm quyền. ✅
    - *Giải thích:* Đáp án đúng: PTR dùng cho tra ngược IP; NS chỉ định máy chủ thẩm quyền.
  - `[MỞ RỘNG của 168cc213]` (id:`be4ee63d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một tên miền cần chỉ định máy chủ nhận thư điện tử và tạo một tên bí danh trỏ tới tên miền chính tắc; hai loại bản ghi DNS tương ứng lần lượt là gì?
    - A. Bản ghi NS cho máy chủ thư; bản ghi PTR cho bí danh tên miền.
    - B. Bản ghi MX cho máy chủ thư; bản ghi CNAME cho bí danh tên miền. ✅
    - C. Bản ghi SOA cho máy chủ thư; bản ghi AAAA cho bí danh tên miền.
    - D. Bản ghi TXT cho máy chủ thư; bản ghi SRV cho bí danh tên miền.
    - *Giải thích:* Đáp án đúng: MX chỉ định máy chủ thư; CNAME tạo bí danh cho tên miền.
- `[ĐẠI DIỆN]` (id:`1e480613` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Quản trị viên muốn chỉ định máy chủ nhận thư cho một tên miền, kèm mức ưu tiên để chọn máy chủ dự phòng khi máy chính không hoạt động. Loại bản ghi DNS nào cần được sử dụng?
  - A. Bản ghi A ánh xạ một tên máy chủ thành địa chỉ IPv4 tương ứng của nó.
  - B. Bản ghi NS chỉ định máy chủ tên có thẩm quyền quản lý một vùng miền.
  - C. Bản ghi MX chỉ định máy chủ thư và mức ưu tiên của máy chủ đó. ✅
  - D. Bản ghi PTR ánh xạ một địa chỉ IP thành tên máy chủ tương ứng của nó.
  - *Giải thích:* Đáp án đúng: Đúng: MX chứa máy chủ thư đích và mức ưu tiên lựa chọn giữa các máy chủ.
- `[ĐẠI DIỆN]` (id:`26013b81` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Một tên miền phụ www.shop.example.vn cần trỏ bí danh về tên chính tắc server01.example.vn để dễ đổi máy chủ sau này. Quản trị viên nên cấu hình loại bản ghi DNS nào?
  - A. CNAME. ✅
  - B. PTR.
  - C. AAAA.
  - D. MX.
  - *Giải thích:* Đáp án đúng: Đúng. CNAME ánh xạ một tên bí danh sang tên chính tắc, nên khi máy chủ đích thay đổi chỉ cần cập nhật bản ghi của tên chính tắc.
  - `[MỞ RỘNG của 26013b81]` (id:`8702538b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi gửi thư tới địa chỉ user@example.vn, hệ thống thư cần xác định máy chủ thư chịu trách nhiệm nhận thư cho tên miền example.vn. Loại bản ghi DNS nào cung cấp thông tin này?
    - A. Bản ghi A, ánh xạ tên miền thành địa chỉ IPv4.
    - B. Bản ghi NS, chỉ định máy chủ tên có thẩm quyền.
    - C. Bản ghi MX, chỉ định máy chủ nhận thư của miền. ✅
    - D. Bản ghi PTR, ánh xạ địa chỉ IP thành tên miền.
    - *Giải thích:* Đáp án đúng: Đúng, bản ghi MX chỉ định máy chủ nhận thư cho tên miền.
- `[ĐẠI DIỆN]` (id:`66771ab1` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Khi một tên miền web sử dụng bản ghi CNAME trỏ shop.mybrand.com → mybrand.cdnprovider.net, trình phân giải DNS sẽ xử lý tiếp như thế nào để lấy được địa chỉ IPv4 cuối cùng?
  - A. Tiếp tục phân giải bản ghi A của mybrand.cdnprovider.net để lấy IPv4 cuối cùng. ✅
  - B. Dùng ngay chuỗi mybrand.cdnprovider.net làm địa chỉ IPv4 trong gói tin IP gửi đi.
  - C. Chuyển sang ARP để phân giải mybrand.cdnprovider.net thành địa chỉ IPv4 cuối cùng.
  - D. Trả về địa chỉ IPv4 của Root DNS làm địa chỉ cuối cùng của shop.mybrand.com.
  - *Giải thích:* Đáp án đúng: Đúng: CNAME chỉ cho tên chính tắc, nên resolver phải phân giải tiếp tên đó, thường qua bản ghi A, để nhận IPv4.
  - `[MỞ RỘNG của 66771ab1]` (id:`6adde60d` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi truy vấn portal.example.vn, DNS trả về CNAME tới portal.edge.net, rồi tên này lại có CNAME tới node7.edge.net kèm bản ghi A. Trình phân giải nên xử lý chuỗi này như thế nào?
    - A. Dừng ngay ở portal.edge.net và dùng tên bí danh đầu tiên thay cho địa chỉ IP đích.
    - B. Bỏ qua các bản ghi CNAME và truy vấn PTR của portal.example.vn để lấy địa chỉ IPv4.
    - C. Theo dõi chuỗi CNAME đến tên cuối cùng rồi dùng bản ghi A của node7.edge.net. ✅
    - D. Chuyển toàn bộ chuỗi CNAME thành địa chỉ MAC rồi gửi trực tiếp qua mạng Internet.
    - *Giải thích:* Đáp án đúng: Đúng: cần đi hết chuỗi bí danh CNAME và lấy địa chỉ IPv4 từ bản ghi A của tên cuối.
  - `[MỞ RỘNG của 66771ab1]` (id:`7227ca80` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một tên miền có bản ghi MX trỏ tới mailhost.provider.net. Để máy chủ thư gửi kết nối SMTP tới đúng máy nhận, bước phân giải DNS tiếp theo cần thực hiện là gì?
    - A. Dùng giá trị ưu tiên của bản ghi MX làm địa chỉ IPv4 của máy chủ thư nhận.
    - B. Tiếp tục phân giải bản ghi A hoặc AAAA của mailhost.provider.net để lấy địa chỉ IP. ✅
    - C. Gửi yêu cầu ARP trên Internet để đổi mailhost.provider.net thành địa chỉ IPv4.
    - D. Lấy địa chỉ IPv4 của máy chủ Root DNS làm địa chỉ của máy chủ thư nhận.
    - *Giải thích:* Đáp án đúng: Đúng: MX trả về tên máy chủ thư, sau đó phải phân giải A/AAAA của tên đó để lấy IP.
- `[ĐẠI DIỆN]` (id:`76ae2dc7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong DNS, bản ghi MX của một tên miền dùng để chỉ thông tin nào?
  - A. Máy chủ tiếp nhận thư điện tử cho tên miền đó. ✅
  - B. Subnet mask cấp cho máy khách DHCP.
  - C. Địa chỉ MAC của máy chủ web.
  - D. Số thứ tự của TCP segment đang truyền.
  - *Giải thích:* Đáp án đúng: Đúng: MX (Mail Exchanger) chỉ tên máy chủ chịu trách nhiệm nhận thư cho miền, thường kèm giá trị ưu tiên để chọn máy chủ dự phòng.
  - `[MỞ RỘNG của 76ae2dc7]` (id:`9b853e9a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Quản trị viên muốn ủy quyền miền con lab.example.edu cho các máy chủ tên có thẩm quyền riêng. Bản ghi nào trong vùng cha thể hiện việc ủy quyền này?
    - A. Bản ghi CNAME tạo tên bí danh cho một tên miền khác
    - B. Bản ghi SOA khai báo thông tin quản trị của một vùng
    - C. Bản ghi NS chỉ định máy chủ tên có thẩm quyền của miền ✅
    - D. Bản ghi TXT lưu dữ liệu văn bản tùy ý cho một tên miền
    - *Giải thích:* Đáp án đúng: Đúng, vì NS dùng để ủy quyền miền con cho máy chủ tên.
  - `[MỞ RỘNG của 76ae2dc7]` (id:`d633eede` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trình duyệt cần lấy địa chỉ IPv6 tương ứng với tên www.example.edu. Máy khách DNS phải truy vấn loại bản ghi nào?
    - A. Bản ghi A để nhận địa chỉ IPv4 của máy chủ đích
    - B. Bản ghi AAAA để nhận địa chỉ IPv6 của máy chủ đích ✅
    - C. Bản ghi MX để nhận máy chủ thư của tên miền đích
    - D. Bản ghi PTR để nhận tên miền từ một địa chỉ IP
    - *Giải thích:* Đáp án đúng: Đúng, vì AAAA là bản ghi địa chỉ IPv6.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e793bc59` — Nhánh tên miền ngược trong DNS được dùng cho mục đích nào?

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t03__t3` (1 đại diện + 2 mở rộng)

Nhầm registrar với registry: registry quản lý cơ sở dữ liệu TLD, registrar là đơn vị được ủy quyền để tiếp nhận đăng ký từ người dùng.

- `[ĐẠI DIỆN]` (id:`4ddd95ac` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
  **Câu hỏi:** Tổ chức nào trực tiếp nhận đăng ký tên miền từ người dùng và gửi đăng ký tới cơ quan quản lý vùng tên miền?
  - A. Máy chủ DNS gốc, nơi lưu mọi đăng ký tên miền của người dùng cuối.
  - B. Bộ định tuyến của nhà cung cấp Internet, nơi cấp địa chỉ IP cho máy trạm mới kết nối.
  - C. Tổ chức IEEE, nơi ban hành chuẩn Ethernet và cấp địa chỉ MAC.
  - D. Nhà đăng ký tên miền (registrar) được ủy quyền cho vùng tên miền tương ứng. ✅
  - *Giải thích:* Đáp án đúng: Đúng. Registrar được ủy quyền là đầu mối tiếp nhận yêu cầu, thu phí và chuyển thông tin đăng ký tới cơ quan quản lý vùng tên miền.
  - `[MỞ RỘNG của 4ddd95ac]` (id:`56e48858` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một doanh nghiệp muốn chuyển tên miền example.com sang nhà cung cấp khác và cập nhật máy chủ NS. Doanh nghiệp phải gửi yêu cầu trực tiếp tới tổ chức nào?
    - A. Máy chủ DNS gốc, nơi xử lý mọi yêu cầu chuyển đổi tên miền của người dùng cuối.
    - B. Máy chủ DNS có thẩm quyền, nơi tự động phê duyệt quyền sở hữu tên miền mới.
    - C. Nhà đăng ký tên miền được ủy quyền, nơi tiếp nhận và chuyển yêu cầu tới registry. ✅
    - D. Tổ chức cấp chứng chỉ số, nơi xác thực danh tính và phê duyệt việc chuyển tên miền.
    - *Giải thích:* Đáp án đúng: Đúng: registrar được ủy quyền tiếp nhận yêu cầu từ người dùng và chuyển tới registry.
  - `[MỞ RỘNG của 4ddd95ac]` (id:`ad5f7a60` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Khi một tên miền .net mới được đăng ký thành công, tổ chức nào duy trì cơ sở dữ liệu trung tâm của vùng .net và nhận thông tin đăng ký từ các nhà đăng ký?
    - A. Nhà đăng ký tên miền, nơi duy trì toàn bộ cơ sở dữ liệu trung tâm của vùng .net.
    - B. Registry của vùng .net, nơi quản lý cơ sở dữ liệu và ủy quyền cho các registrar. ✅
    - C. Máy chủ DNS đệ quy của ISP, nơi lưu trữ mọi đăng ký tên miền thuộc vùng .net.
    - D. Máy chủ DNS gốc, nơi trực tiếp cập nhật cơ sở dữ liệu đăng ký của vùng .net.
    - *Giải thích:* Đáp án đúng: Đúng: registry quản lý vùng .net và nhận thông tin đăng ký từ các registrar được ủy quyền.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t03__p4` (5 đại diện + 6 mở rộng)

Thông điệp đáp ứng DNS ngoài Header và Question chứa 3 phần bản ghi: **Answer** (câu trả lời), **Authority** (máy chủ NS có thẩm quyền), **Additional** (thông tin phụ trợ như IP của NS/MX). Máy chủ Primary lưu bản gốc vùng (zone file), máy chủ Secondary đồng bộ bản sao từ Primary qua Zone Transfer (TCP cổng 53).

- `[ĐẠI DIỆN]` (id:`0dd9da3f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Ngoài tiêu đề và phần câu hỏi, thông điệp đáp ứng DNS chứa ba phần bản ghi nào?
  - A. Answer, Authority và Additional — đáp án, máy chủ có thẩm quyền và thông tin bổ sung. ✅
  - B. Method, Status Code và Entity Body — phương thức, mã trạng thái và thân dữ liệu.
  - C. Urgent Pointer, Window Size và Sequence Number — các trường của tiêu đề TCP.
  - D. Source MAC, Destination MAC và FCS — địa chỉ liên kết và mã kiểm tra khung.
  - *Giải thích:* Đáp án đúng: Đúng: Answer chứa bản ghi trả lời, Authority giới thiệu máy chủ NS có thẩm quyền, còn Additional bổ sung thông tin như địa chỉ IP của NS hoặc MX.
- `[ĐẠI DIỆN]` (id:`706d8e74` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Máy chủ DNS chính (primary) và thứ cấp (secondary) của một vùng khác nhau về nguồn dữ liệu thế nào?
  - A. Secondary tự sửa bản ghi gốc rồi đẩy ngược toàn bộ vùng lên primary.
  - B. Primary chỉ lưu bản ghi IPv4, secondary chỉ lưu bản ghi IPv6 của vùng.
  - C. Primary nạp vùng từ dữ liệu cấu hình gốc; secondary đồng bộ bản sao từ primary. ✅
  - D. Secondary không trả lời truy vấn khi primary ngừng hoạt động tạm thời.
  - *Giải thích:* Đáp án đúng: Đúng: primary giữ dữ liệu cấu hình gốc của vùng, còn secondary đồng bộ bản sao qua cơ chế truyền vùng.
  - `[MỞ RỘNG của 706d8e74]` (id:`75c73482` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Máy chủ chính của một vùng tạm ngừng hoạt động trong vài giờ, trong khi máy chủ phụ vẫn giữ bản sao vùng chưa hết hạn. Điều gì đúng trong thời gian này?
    - A. Máy chủ phụ ngừng trả lời mọi truy vấn cho đến khi máy chủ chính trở lại.
    - B. Máy chủ phụ vẫn trả lời truy vấn bằng bản sao vùng mà nó đang lưu giữ. ✅
    - C. Máy chủ phụ tự trở thành nơi sửa tệp vùng gốc và tăng serial SOA mới.
    - D. Máy chủ phụ chỉ trả lời truy vấn IPv6, còn truy vấn IPv4 đều bị từ chối.
    - *Giải thích:* Đáp án đúng: Đúng: bản sao vùng trên máy chủ phụ đủ để trả lời các truy vấn có thẩm quyền.
  - `[MỞ RỘNG của 706d8e74]` (id:`df45480a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Quản trị viên sửa một bản ghi A trong tệp vùng và tăng số serial trong bản ghi SOA trên máy chủ chính. Máy chủ phụ cập nhật dữ liệu vùng của mình bằng cách nào?
    - A. Tự tạo lại toàn bộ vùng từ các truy vấn đệ quy mà máy khách gửi tới nó.
    - B. Nhận bản ghi đã sửa trực tiếp từ máy khách vừa truy vấn tên miền đó.
    - C. Kiểm tra serial SOA rồi nhận chuyển vùng AXFR hoặc IXFR từ máy chủ chính. ✅
    - D. Gửi tệp vùng đã sửa lên để máy chủ chính tải bản sao dữ liệu từ nó về.
    - *Giải thích:* Đáp án đúng: Đúng: serial SOA tăng báo hiệu vùng đã thay đổi và cần chuyển vùng từ máy chủ chính.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:8e92a10b` — Thông thường DNS dùng UDP cổng 53 cho các truy vấn ngắn để giảm độ trễ, nhưng DNS chuyển sang dùng TCP cổng 53 trong tr…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 8e92a10b]` `id:156e8fb6` — Một máy chủ DNS phụ cần sao chép toàn bộ dữ liệu vùng từ máy chủ DNS chính để phục vụ truy vấn. Vì sao quá trình đồng b…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 8e92a10b]` `id:62a93647` — Máy khách nhận được đáp ứng DNS qua UDP có cờ TC = 1 và chỉ chứa một phần các bản ghi được yêu cầu. Hành động đúng tiếp…
- `[ĐẠI DIỆN]` (id:`9392353a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Chuyển vùng (zone transfer) trong DNS là quá trình nào?
  - A. Trình duyệt chuyển yêu cầu web từ máy chủ này sang máy chủ khác cùng tên miền.
  - B. Máy chủ DNS thứ cấp đồng bộ dữ liệu vùng từ máy chủ DNS chính. ✅
  - C. Bộ định tuyến chuyển địa chỉ IP riêng thành địa chỉ IP công cộng qua NAT.
  - D. Máy chủ cắt gói IP lớn thành các mảnh nhỏ để vừa MTU của đường truyền.
  - *Giải thích:* Đáp án đúng: Đúng: máy chủ Secondary sao chép dữ liệu vùng từ Primary để cùng trả lời có thẩm quyền, thường qua TCP cổng 53.
  - `[MỞ RỘNG của 9392353a]` (id:`6673be43` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Vì sao quản trị viên thường giới hạn chuyển vùng DNS chỉ cho các máy chủ thứ cấp được ủy quyền?
    - A. Để trình duyệt không phải thực hiện các truy vấn DNS đệ quy khi truy cập web.
    - B. Để bộ định tuyến không phải phân mảnh các gói tin DNS có kích thước quá lớn.
    - C. Để tránh lộ toàn bộ bản ghi của vùng cho các bên không có quyền truy cập. ✅
    - D. Để máy chủ chính không cần duy trì bản ghi SOA cho vùng mà nó quản lý.
    - *Giải thích:* Đáp án đúng: Đúng, việc giới hạn giúp bảo vệ thông tin toàn bộ vùng DNS.
  - `[MỞ RỘNG của 9392353a]` (id:`6f778faf` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một máy chủ DNS thứ cấp phát hiện số serial trong bản ghi SOA của máy chủ chính lớn hơn số serial trong bản sao của mình. Hành động tiếp theo đúng nhất là gì?
    - A. Xóa toàn bộ dữ liệu vùng và chuyển mọi truy vấn lên máy chủ DNS gốc.
    - B. Yêu cầu máy chủ chính gửi dữ liệu vùng để đồng bộ lại bản sao của mình. ✅
    - C. Gửi dữ liệu vùng của mình lên để ghi đè dữ liệu trên máy chủ chính.
    - D. Chuyển các truy vấn đệ quy của máy khách sang máy chủ DNS của nhà mạng.
    - *Giải thích:* Đáp án đúng: Đúng, đây là cơ chế chuyển vùng giúp máy chủ thứ cấp cập nhật dữ liệu.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:b8f5a542` — DNS dùng cả UDP và TCP ở cổng 53. Với EDNS0 hiện nay, quy tắc chọn giao thức nào đúng?

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t03__t4` (1 đại diện + 2 mở rộng)

FQDN có dấu chấm cuối tới gốc nên resolver không gắn thêm search domain; PQDN thiếu hậu tố thì bắt buộc cần miền mặc định để hoàn thiện.

- `[ĐẠI DIỆN]` (id:`de77bbd4` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t4`])
  **Câu hỏi:** Khác biệt giữa tên miền đầy đủ (FQDN) và tên miền chưa đầy đủ (PQDN) là gì?
  - A. FQDN nêu đủ các nhãn tới gốc, thường viết dấu chấm cuối; PQDN thiếu phần hậu tố miền. ✅
  - B. FQDN chỉ dùng cho IPv6, còn PQDN chỉ dùng cho địa chỉ IPv4 trong mạng LAN.
  - C. FQDN luôn ngắn hơn PQDN và không chứa dấu chấm phân tách các nhãn.
  - D. PQDN là tên đã đăng ký quốc tế, còn FQDN là tên chỉ dùng trong mạng nội bộ.
  - *Giải thích:* Đáp án đúng: Đúng: FQDN xác định duy nhất một nút từ gốc của cây DNS, còn PQDN phải được bổ sung hậu tố miền mặc định hoặc miền tìm kiếm mới phân giải được.
  - `[MỞ RỘNG của de77bbd4]` (id:`90b8b21e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t4`])
    **Câu hỏi:** Trong mạng nội bộ, người dùng chỉ nhập “mail” và resolver tự ghép thêm hậu tố “example.edu.vn” trước khi truy vấn DNS. Cách xử lý này cho thấy điều gì?
    - A. “mail” là FQDN vì đã chứa đủ nhãn tới gốc, còn tên sau khi ghép là PQDN rút gọn.
    - B. “mail” là PQDN vì thiếu hậu tố miền, nên resolver bổ sung hậu tố để tạo FQDN. ✅
    - C. “mail” là địa chỉ IP dạng rút gọn, nên resolver chuyển nó thành tên miền đầy đủ.
    - D. “mail” là tên máy chủ gốc, nên resolver thêm hậu tố để xác định cổng của dịch vụ.
    - *Giải thích:* Đáp án đúng: Đúng vì tên nhập vào thiếu hậu tố miền và cần resolver hoàn thiện thành FQDN.
  - `[MỞ RỘNG của de77bbd4]` (id:`9467feff` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t4`])
    **Câu hỏi:** Trong file zone có origin là “example.com.”, bản ghi ghi “www” không có dấu chấm cuối, trong khi một bản ghi khác ghi “www.example.com.”. Hai cách viết này khác nhau thế nào?
    - A. Cả hai đều là tên tuyệt đối, dấu chấm cuối chỉ mang tính trình bày và không đổi cách hiểu.
    - B. “www” là FQDN tuyệt đối, còn “www.example.com.” là PQDN tương đối trong zone hiện tại.
    - C. “www” được hiểu tương đối theo origin của zone, còn “www.example.com.” là FQDN tuyệt đối. ✅
    - D. Cả hai đều là tên tương đối, dấu chấm cuối chỉ báo hiệu tên thuộc miền ngược in-addr.arpa.
    - *Giải thích:* Đáp án đúng: Đúng vì origin bổ sung cho “www”, còn dấu chấm cuối xác định FQDN tuyệt đối.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t03__p5` (1 đại diện + 2 mở rộng)

**Nhà đăng ký tên miền (registrar):** Là tổ chức được **registry** (đơn vị quản lý cơ sở dữ liệu của một TLD như `.com`, `.vn`) ủy quyền làm đầu mối đăng ký cho người dùng: kiểm tra tên còn trống, thu phí, gửi thông tin chủ thể cùng tên/IP của các máy chủ NS lên registry để được ghi vào vùng TLD, và xử lý gia hạn/chuyển nhượng. Registrar không tự quản lý cơ sở dữ liệu TLD mà chỉ là kênh được ủy quyền.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4ddd95ac` — Tổ chức nào trực tiếp nhận đăng ký tên miền từ người dùng và gửi đăng ký tới cơ quan quản lý vùng tên miền?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4ddd95ac]` `id:56e48858` — Một doanh nghiệp muốn chuyển tên miền example.com sang nhà cung cấp khác và cập nhật máy chủ NS. Doanh nghiệp phải gửi…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4ddd95ac]` `id:ad5f7a60` — Khi một tên miền .net mới được đăng ký thành công, tổ chức nào duy trì cơ sở dữ liệu trung tâm của vùng .net và nhận th…

### `[t5]` Bẫy thi thường gặp — `mmt_ch5_t03__t5` (1 đại diện + 2 mở rộng)

Glue Record chỉ bắt buộc khi tên máy chủ NS nằm trong chính miền nó phục vụ; NS thuộc miền khác thì không tạo vòng lặp phụ thuộc.

- `[ĐẠI DIỆN]` (id:`e0ed41d0` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p10`, `t5`])
  **Câu hỏi:** Khi máy chủ DNS cấp trên trả về bản ghi NS chỉ định tên máy chủ thẩm quyền (ví dụ: dns1.example.com) cho tên miền example.com, vì sao bản phản hồi thường đi kèm bản ghi A tương ứng của dns1.example.com (gọi là Glue Record)?
  - A. Để tránh vòng lặp phụ thuộc khi máy chủ thẩm quyền nằm trong chính miền đang phân giải. ✅
  - B. Để mã hóa truy vấn DNS bằng TLS, bảo vệ nội dung gói tin khỏi bị nghe lén trên đường truyền.
  - C. Để cấp phát địa chỉ IP động cho máy khách trong LAN thay cho máy chủ DHCP chuyên dụng.
  - D. Để thay thế bản ghi MX, chỉ định máy chủ tiếp nhận thư điện tử cho tên miền đang xét.
  - *Giải thích:* Đáp án đúng: Đúng: Nếu không có sẵn IP của dns1.example.com, trình phân giải phải hỏi chính máy chủ đó để tìm IP của nó, tạo vòng lặp không lối thoát.
  - `[MỞ RỘNG của e0ed41d0]` (id:`360699bc` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p10`, `t5`])
    **Câu hỏi:** Miền example.org được ủy quyền cho máy chủ ns1.dns-provider.net. Vì sao trong trường hợp này Glue Record không bắt buộc để tránh bế tắc phân giải như khi máy chủ NS nằm trong chính example.org?
    - A. Vì bản ghi NS tự động chứa sẵn địa chỉ IPv4 và IPv6 của mọi máy chủ thẩm quyền được chỉ định.
    - B. Vì resolver có thể phân giải độc lập tên ns1.dns-provider.net thông qua hệ thống DNS của miền dns-provider.net. ✅
    - C. Vì các miền .org luôn được phân giải bằng địa chỉ quảng bá nên không cần biết địa chỉ máy chủ NS.
    - D. Vì máy chủ gốc lưu trữ bản sao đầy đủ của mọi miền .org và trực tiếp trả lời thay máy chủ thẩm quyền.
    - *Giải thích:* Đáp án đúng: Đúng, tên máy chủ thuộc một miền khác nên có thể được phân giải độc lập với miền đang xét.
  - `[MỞ RỘNG của e0ed41d0]` (id:`36a5982d` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p10`, `t5`])
    **Câu hỏi:** Một resolver có bộ nhớ đệm trống nhận ủy quyền cho miền hocvien.edu.vn tới máy chủ ns1.hocvien.edu.vn, nhưng phản hồi chỉ chứa bản ghi NS mà không kèm địa chỉ IP của ns1. Khó khăn nào sẽ phát sinh?
    - A. Resolver không xác định được bản ghi MX nên không thể chuyển thư tới miền hocvien.edu.vn.
    - B. Resolver cần hỏi chính ns1 để biết địa chỉ của ns1, tạo thành vòng phụ thuộc không thể phá vỡ. ✅
    - C. Resolver buộc phải dùng TCP thay UDP vì bản ghi NS không chứa thông tin cổng dịch vụ.
    - D. Resolver phải yêu cầu DHCP cấp lại địa chỉ cho ns1 trước khi tiếp tục quá trình phân giải.
    - *Giải thích:* Đáp án đúng: Đúng, đây là vòng phụ thuộc điển hình khi máy chủ NS nằm trong miền con mà nó phục vụ.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t03__p6` (1 đại diện + 2 mở rộng)

**DDNS (Dynamic DNS):** Cơ chế **tự động cập nhật bản ghi DNS** (thường là `A`/`AAAA`) mỗi khi địa chỉ IP của máy thay đổi, điển hình với IP công cộng động của hộ gia đình. Một chương trình trên máy/router phát hiện IP mới và gửi yêu cầu cập nhật có xác thực tới nhà cung cấp DDNS/máy chủ có thẩm quyền, nhờ vậy tên miền cố định luôn trỏ đúng tới máy dù IP thay đổi; TTL thường đặt ngắn để bản ghi mới lan truyền nhanh.

- `[ĐẠI DIỆN]` (id:`503625fb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
  **Câu hỏi:** DNS động (Dynamic DNS, DDNS) giải quyết nhu cầu nào?
  - A. Gửi thư điện tử ẩn danh mà không cần biết tên miền của máy chủ nhận thư đích.
  - B. Thay cây tên miền DNS phân cấp bằng một bảng hosts phẳng duy nhất dùng chung toàn cầu.
  - C. Mã hóa mọi truy vấn và đáp ứng DNS bằng chứng chỉ TLS của máy chủ web đích.
  - D. Cập nhật bản ghi tên–IP khi địa chỉ máy thay đổi, rồi đồng bộ tới máy chủ thứ cấp. ✅
  - *Giải thích:* Đáp án đúng: Đúng. DDNS tự động cập nhật ánh xạ tên miền sang địa chỉ IP mới khi địa chỉ của máy thay đổi, giúp tên miền vẫn truy cập được.
  - `[MỞ RỘNG của 503625fb]` (id:`a63682c3` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
    **Câu hỏi:** Một camera tại nhà dùng tên cam.example.net, nhưng nhà mạng cấp địa chỉ IP công cộng thay đổi sau mỗi lần khởi động lại modem. Cơ chế nào giúp tên này vẫn trỏ đúng tới camera mà không phải sửa thủ công mỗi lần?
    - A. DNSSEC ký số các bản ghi trong vùng để resolver kiểm tra tính toàn vẹn của đáp ứng nhận được.
    - B. DDNS client phát hiện IP mới và gửi cập nhật bản ghi A tới máy chủ DNS có thẩm quyền. ✅
    - C. CNAME tạo một bí danh cho camera và trỏ bí danh đó tới một tên chuẩn đã khai báo sẵn.
    - D. DoT mã hóa các truy vấn DNS giữa resolver và máy chủ để tránh bị nghe lén trên đường truyền.
    - *Giải thích:* Đáp án đúng: Đúng: DDNS client báo IP mới để máy chủ có thẩm quyền sửa bản ghi A tương ứng.
  - `[MỞ RỘNG của 503625fb]` (id:`a65716f5` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
    **Câu hỏi:** Một chi nhánh vừa đổi địa chỉ IP và bản ghi trên máy chủ DNS chính đã được DDNS cập nhật, nhưng một số người dùng vẫn nhận địa chỉ cũ trong thời gian ngắn. Nguyên nhân nào phù hợp nhất?
    - A. Máy chủ gốc phải sửa trực tiếp mọi bản ghi A trước khi các resolver được phép dùng IP mới.
    - B. Bản ghi MX của tên miền vẫn trỏ tới máy chủ thư cũ nên trình duyệt tiếp tục giữ IP cũ.
    - C. Cổng TCP 53 bị đóng khiến mọi truy vấn DNS thông thường không thể gửi đi được nữa.
    - D. Resolver còn giữ đáp ứng cũ trong cache đến hết TTL, và máy chủ thứ cấp cần đồng bộ dữ liệu vùng. ✅
    - *Giải thích:* Đáp án đúng: Đúng: cache theo TTL và quá trình đồng bộ tới máy chủ thứ cấp có thể gây trễ lan truyền.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch5_t03__p7` (2 đại diện + 4 mở rộng)

**Cấu trúc bản ghi tài nguyên (Resource Record):** Mỗi RR gồm 5 thành phần `(Tên miền, Loại, Lớp, TTL, Giá trị)`, trong đó **Lớp** thường là `IN` (Internet), **TTL** tính bằng giây cho biết thời gian được phép lưu đệm, và **Giá trị** (RDATA) phụ thuộc vào Loại. Ví dụ: `(www.example.com., A, IN, 3600, 192.0.2.10)`.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:9840831b` — Khi máy chủ DNS lưu bản ghi vào bộ nhớ đệm (DNS Cache), thông số TTL (Time To Live) đi kèm bản ghi có vai trò gì?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 9840831b]` `id:0703caf6` — Một tên miền vừa chuyển sang máy chủ có địa chỉ IP mới, nhưng một số người dùng vẫn truy cập địa chỉ IP cũ trong vài gi…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 9840831b]` `id:0943d2c5` — Nếu quản trị viên đặt TTL của bản ghi A là 60 giây thay vì 86400 giây, hệ quả trực tiếp nhất đối với hệ thống DNS là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ca669b32` — Một bản ghi tài nguyên DNS (Resource Record) gồm năm thành phần nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ca669b32]` `id:94ad9baf` — Một bản ghi tài nguyên DNS có trường Type bằng MX. Trường Value của bản ghi này chứa thông tin gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ca669b32]` `id:a9c4c60d` — Trong một bản ghi tài nguyên DNS, trường TTL cho biết điều gì?

### `[p8]` Nguyên lý cốt lõi — `mmt_ch5_t03__p8` (1 đại diện + 2 mở rộng)

**Trường Identification 16-bit:** Nằm trong tiêu đề DNS, do máy khách chọn khi gửi truy vấn và máy chủ **sao chép nguyên vẹn vào đáp ứng**. Máy khách dựa vào giá trị này (kết hợp địa chỉ/cổng nguồn) để **khớp đáp ứng nhận được với đúng truy vấn đang chờ**, phân biệt nhiều truy vấn đồng thời và loại bỏ đáp ứng lạ/không khớp; đây không phải số thứ tự đảm bảo thứ tự truyền như trong TCP.

- `[ĐẠI DIỆN]` (id:`d0d55ff3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Trường Identification 16-bit trong tiêu đề thông điệp DNS dùng để làm gì?
  - A. Thay thế số cổng đích 53 khi máy chủ DNS gửi đáp ứng về máy khách ban đầu.
  - B. Giúp phía hỏi khớp đáp ứng nhận được với truy vấn đã gửi trước đó. ✅
  - C. Đo băng thông khả dụng giữa máy khách và máy chủ DNS gốc.
  - D. Xác định thời gian sống của gói IP khi đi qua các bộ định tuyến.
  - *Giải thích:* Đáp án đúng: Đúng: đáp ứng DNS mang cùng Identification với truy vấn tương ứng, giúp phía hỏi nhận biết đáp ứng thuộc về truy vấn nào.
  - `[MỞ RỘNG của d0d55ff3]` (id:`740ba161` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`])
    **Câu hỏi:** Trong tiêu đề thông điệp DNS, bit QR có giá trị bằng 1 cho biết điều gì?
    - A. Thông điệp là truy vấn do máy khách gửi tới máy chủ DNS.
    - B. Thông điệp là đáp ứng do máy chủ DNS gửi trả máy khách. ✅
    - C. Thông điệp là yêu cầu đệ quy do máy chủ trung gian gửi đi.
    - D. Thông điệp là thông báo lỗi do máy chủ DNS gốc phát ra.
    - *Giải thích:* Đáp án đúng: Đúng, QR = 1 chỉ đáp ứng.
  - `[MỞ RỘNG của d0d55ff3]` (id:`f0bddfdb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`])
    **Câu hỏi:** Một đáp ứng DNS có trường ANCOUNT bằng 3. Giá trị này có ý nghĩa gì?
    - A. Phần Question chứa ba câu hỏi phân giải tên miền khác nhau.
    - B. Phần Authority chứa ba bản ghi về máy chủ thẩm quyền.
    - C. Phần Answer chứa ba bản ghi tài nguyên trả lời truy vấn. ✅
    - D. Phần Additional chứa ba bản ghi thông tin bổ sung kèm theo.
    - *Giải thích:* Đáp án đúng: Đúng, ANCOUNT đếm bản ghi trong Answer.

### `[p9]` Nguyên lý cốt lõi — `mmt_ch5_t03__p9` (1 đại diện + 2 mở rộng)

**FQDN và PQDN:** **FQDN** (Fully Qualified Domain Name) là tên đầy đủ từ máy chủ tới gốc, thường viết kèm **dấu chấm cuối** đại diện cho root, ví dụ `www.example.com.` — dấu chấm này ngăn resolver gắn thêm hậu tố tìm kiếm. **PQDN** (Partially Qualified Domain Name) thiếu hậu tố miền, ví dụ `www` hoặc `www.example`, nên resolver phải gắn **miền mặc định (search domain)** để hoàn thiện thành FQDN trước khi phân giải.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:de77bbd4` — Khác biệt giữa tên miền đầy đủ (FQDN) và tên miền chưa đầy đủ (PQDN) là gì?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của de77bbd4]` `id:90b8b21e` — Trong mạng nội bộ, người dùng chỉ nhập “mail” và resolver tự ghép thêm hậu tố “example.edu.vn” trước khi truy vấn DNS.…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của de77bbd4]` `id:9467feff` — Trong file zone có origin là “example.com.”, bản ghi ghi “www” không có dấu chấm cuối, trong khi một bản ghi khác ghi “…

### `[p10]` Nguyên lý cốt lõi — `mmt_ch5_t03__p10` (1 đại diện + 2 mở rộng)

**Glue Record và vòng lặp phụ thuộc:** Khi máy chủ NS nằm **ngay trong miền nó có thẩm quyền** (in-bailiwick), ví dụ miền `example.com` dùng NS là `ns1.example.com`, xảy ra vòng lặp: muốn hỏi `ns1.example.com` cần biết IP của nó, nhưng muốn biết IP đó lại phải hỏi chính máy chủ này. Để phá vòng lặp, vùng cha (TLD) lưu kèm **Glue Record** — bản ghi `A`/`AAAA` chứa IP của NS — và trả về trong phần Additional; thông tin glue do registrar gửi lên registry khi đăng ký.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:e0ed41d0` — Khi máy chủ DNS cấp trên trả về bản ghi NS chỉ định tên máy chủ thẩm quyền (ví dụ: dns1.example.com) cho tên miền examp…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của e0ed41d0]` `id:360699bc` — Miền example.org được ủy quyền cho máy chủ ns1.dns-provider.net. Vì sao trong trường hợp này Glue Record không bắt buộc…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của e0ed41d0]` `id:36a5982d` — Một resolver có bộ nhớ đệm trống nhận ủy quyền cho miền hocvien.edu.vn tới máy chủ ns1.hocvien.edu.vn, nhưng phản hồi c…

### `[p11]` Nguyên lý cốt lõi — `mmt_ch5_t03__p11` (2 đại diện + 0 mở rộng)

**Cấu trúc Header bản tin DNS (cố định 12 byte):** Gồm `Identification` (16 bit), `Flags` (16 bit chứa các cờ: `QR` 0=Query/1=Response, `AA` Authoritative Answer, `TC` Truncated — nếu `TC=1` client phải chuyển sang truy vấn lại bằng **TCP**, `RD` Recursion Desired, `RA` Recursion Available, `RCODE` 0=NoError / 3=NXDOMAIN) và 4 bộ đếm 16-bit (`QDCOUNT`, `ANCOUNT`, `NSCOUNT`, `ARCOUNT`).

- `[ĐẠI DIỆN]` (id:`16d1564c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`])
  **Câu hỏi:** Trong tiêu đề thông điệp DNS, cờ nào cho biết đáp ứng được tạo bởi máy chủ có thẩm quyền đối với tên miền được truy vấn?
  - A. Cờ RD cho biết máy khách mong muốn máy chủ thực hiện truy vấn đệ quy.
  - B. Cờ AA cho biết đáp ứng đến từ máy chủ có thẩm quyền với tên miền. ✅
  - C. Cờ RA cho biết máy chủ được truy vấn có hỗ trợ truy vấn đệ quy hay không.
  - D. Cờ TC cho biết thông điệp đã bị cắt ngắn do vượt quá giới hạn cho phép.
  - *Giải thích:* Đáp án đúng: Đúng: AA xác nhận đáp ứng có thẩm quyền đối với tên miền được truy vấn.
- `[ĐẠI DIỆN]` (id:`664da7f5` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`p11`])
  **Câu hỏi:** Khi máy khách nhận được gói đáp ứng DNS qua UDP có cờ `TC = 1` (Truncated) trong phần Header cố định 12 byte, hành động đúng tiếp theo của máy khách là gì?
  - A. Bỏ qua tên miền vì máy chủ báo NXDOMAIN
  - B. Mở kết nối TCP cổng 53 để truy vấn lại toàn bộ bản tin đáp ứng ✅
  - C. Tăng gấp đôi giá trị TTL rồi gửi lại gói UDP
  - D. Gửi yêu cầu phân giải ngược bằng bản ghi PTR qua UDP cổng 67
  - *Giải thích:* Trong Header DNS 12 byte, cờ **TC (Truncated) = 1** báo bản tin bị cắt cụt do vượt giới hạn UDP. Client phải chuyển sang **TCP cổng 53** để nhận đầy đủ dữ liệu.

---

## 2.4. Thư điện tử

- **`topic_id`:** `mmt_ch5_t04` · **`topic` (tên chuẩn DB):** `Thư điện tử` · **Blocks:** 16

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t04__f1` (3 đại diện + 4 mở rộng)

**Luồng đi 1 bức thư chuẩn:** `Người gửi (UA)` —[SMTP/HTTPS]→ `Mail Server gửi (MTA)` —[SMTP:25]→ `Mail Server nhận (MTA)` —[POP3:110 / IMAP4:143 / HTTPS]→ `Người nhận (UA)`.

**Địa chỉ thư:** `local-part@domain`  |  **Kết thúc DATA:** `354` → tiêu đề + dòng trống + nội dung → `.` → `250 OK` → `QUIT (221)`.

- `[ĐẠI DIỆN]` (id:`33718d5a` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Alice (alice@a.com) gửi một email có đính kèm ảnh cho Bob (bob@b.com). Chuỗi giao thức nào diễn ra theo đúng trình tự từ lúc Alice bấm Gửi đến lúc Bob mở đọc thư trên máy tính?
  - A. Alice → Mail Server A (SMTP) → Mail Server B (SMTP) → Bob kéo thư về đọc (IMAP hoặc POP3). ✅
  - B. Alice → Mail Server A (POP3) → Mail Server B (IMAP) → Bob đọc trực tiếp bằng SMTP.
  - C. Alice gửi thẳng qua HTTP tới máy cá nhân của Bob mà không qua Mail Server.
  - D. Alice → Mail Server A (IMAP) → Mail Server B (POP3) → Bob kéo về bằng SMTP.
  - *Giải thích:* Đáp án đúng: SMTP đẩy thư từ phía Alice lên Mail Server A rồi chuyển tiếp sang Mail Server B; Bob dùng IMAP hoặc POP3 để kéo thư về đọc, còn ảnh đính kèm được đóng gói bằng MIME.
  - `[MỞ RỘNG của 33718d5a]` (id:`42fad8a1` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Lan gửi email cho Hùng, nhưng máy chủ thư của Hùng tạm ngừng hoạt động trong 20 phút và Hùng cũng đang tắt máy. Điều gì xảy ra với email của Lan?
    - A. Email bị xóa ngay vì SMTP chỉ hoạt động khi cả hai người dùng đang trực tuyến.
    - B. Máy chủ thư của Lan lưu email vào hàng đợi và thử chuyển tiếp lại bằng SMTP. ✅
    - C. Máy chủ thư của Lan dùng POP3 để kéo email trở lại hộp thư của người gửi.
    - D. Máy chủ thư của Lan dùng IMAP để đồng bộ email vào thư mục của người nhận.
    - *Giải thích:* Đáp án đúng: Đúng: máy chủ gửi lưu trữ tạm thời và thử chuyển tiếp lại bằng SMTP.
  - `[MỞ RỘNG của 33718d5a]` (id:`4c3178fd` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Minh muốn đọc cùng một hộp thư trên laptop, điện thoại và trình duyệt web; trạng thái đã đọc cùng các thư mục phải được đồng bộ, đồng thời email vẫn lưu trên máy chủ. Minh nên dùng giao thức truy cập thư nào?
    - A. POP3, vì giao thức này chuyên đồng bộ trạng thái và thư mục trên nhiều thiết bị.
    - B. SMTP, vì giao thức này cho phép người nhận quản lý trực tiếp hộp thư trên máy chủ.
    - C. IMAP, vì giao thức này truy cập và quản lý email lưu trên máy chủ từ nhiều thiết bị. ✅
    - D. FTP, vì giao thức này duy trì cấu trúc thư mục email và trạng thái đọc của người dùng.
    - *Giải thích:* Đáp án đúng: Đúng: IMAP quản lý email trên máy chủ và đồng bộ giữa các thiết bị.
- `[ĐẠI DIỆN]` (id:`38d6b506` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Người dùng gửi thư từ Gmail trên trình duyệt tới hộp thư Yahoo, rồi người nhận cũng đọc bằng Yahoo trên trình duyệt. Mô tả giao thức nào đầy đủ và đúng?
  - A. Trình duyệt dùng POP3 tới Gmail, hai máy chủ trao đổi bằng DHCP, Yahoo trả thư bằng FTP.
  - B. Trình duyệt dùng IMAP tới Gmail, hai máy chủ trao đổi bằng HTTP, Yahoo trả thư bằng SMTP cho người nhận.
  - C. Trình duyệt dùng SMTP tới Gmail, hai máy chủ tra cứu bằng FTP, Yahoo trả thư bằng POP3.
  - D. Trình duyệt dùng HTTPS với webmail, DNS tra bản ghi MX, SMTP chuyển thư giữa hai máy chủ thư. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì cả hai phía đều dùng webmail qua HTTPS. Máy chủ gửi tra bản ghi MX để tìm máy chủ nhận, rồi chuyển thư bằng SMTP giữa hai máy chủ thư.
  - `[MỞ RỘNG của 38d6b506]` (id:`86797fc3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Lan gửi thư qua webmail của trường tới một địa chỉ ngoài trường, nhưng máy chủ thư của miền người nhận tạm thời không kết nối được. Diễn biến nào đúng?
    - A. Trình duyệt gửi thư bằng POP3 tới webmail, máy chủ trường xóa thư ngay khi kết nối đầu tiên thất bại và báo người nhận tải lại bằng FTP.
    - B. Trình duyệt gửi thư bằng IMAP tới webmail, máy chủ trường chuyển thư bằng HTTPS tới trình duyệt người nhận và không cần tra bản ghi MX.
    - C. Trình duyệt gửi thư bằng HTTPS tới webmail, máy chủ trường tra bản ghi MX, lưu thư trong hàng đợi và thử chuyển tiếp lại bằng SMTP. ✅
    - D. Trình duyệt gửi thư bằng SMTP tới webmail, máy chủ trường tra bản ghi PTR, lưu thư trong hộp thư người gửi và chờ người nhận kéo về bằng DHCP.
    - *Giải thích:* Đáp án đúng: Đúng: HTTPS ở phía webmail, MX xác định máy chủ đích, hàng đợi giữ thư và SMTP thử chuyển tiếp lại.
  - `[MỞ RỘNG của 38d6b506]` (id:`880d1ca8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** An dùng Thunderbird cấu hình IMAP và SMTP submission để gửi thư từ hộp thư công ty tới Bình; Bình đọc thư bằng ứng dụng điện thoại đồng bộ IMAP. Chuỗi giao thức nào đúng?
    - A. Thunderbird dùng IMAP để nộp thư, máy chủ gửi tra bản ghi PTR rồi chuyển thư bằng POP3, điện thoại của Bình đồng bộ hộp thư bằng SMTP.
    - B. Thunderbird dùng SMTP submission để nộp thư, máy chủ gửi tra bản ghi MX rồi chuyển thư bằng SMTP, điện thoại của Bình đồng bộ hộp thư bằng IMAP. ✅
    - C. Thunderbird dùng POP3 để nộp thư, máy chủ gửi tra bản ghi CNAME rồi chuyển thư bằng HTTPS, điện thoại của Bình đồng bộ hộp thư bằng DHCP.
    - D. Thunderbird dùng HTTPS để nộp thư, máy chủ gửi tra bản ghi MX rồi chuyển thư bằng IMAP, điện thoại của Bình đồng bộ hộp thư bằng POP3.
    - *Giải thích:* Đáp án đúng: Đúng: SMTP submission nộp thư, MX xác định máy chủ đích, SMTP chuyển tiếp và IMAP đồng bộ hộp thư.
- `[ĐẠI DIỆN]` (id:`b60a744e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
  **Câu hỏi:** Người dùng có thể gửi thư mới từ thiết bị của mình bằng cách nào?
  - A. Qua SMTP submission của ứng dụng thư hoặc HTTPS của giao diện webmail. ✅
  - B. Qua POP3 để đẩy thư mới lên máy chủ hoặc IMAP để chuyển thư giữa các máy chủ.
  - C. Qua FTP để tải thư lên hộp thư hoặc TFTP để chuyển thư tới miền đích.
  - D. Qua DNS để tra địa chỉ người nhận hoặc DHCP để cấp hộp thư tạm thời.
  - *Giải thích:* Đáp án đúng: Đúng, ứng dụng thư nộp thư qua SMTP submission tới máy chủ gửi, còn webmail gửi thư qua HTTPS tới máy chủ thư.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t04__p1` (2 đại diện + 1 mở rộng)

Kiến trúc hệ thống Email chuẩn gồm 3 thành phần: **UA (User Agent** — phần mềm đọc/soạn thư như Outlook/Webmail), **MTA (Mail Transfer Agent** — máy chủ chuyển tiếp thư dùng SMTP), và **MAA (Message Access Agent** — dịch vụ lấy thư về hộp thư người dùng bằng POP3/IMAP4).

- `[ĐẠI DIỆN]` (id:`cc5cc799` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong kiến trúc hệ thống thư điện tử chuẩn trên Internet khi cả người gửi và người nhận đều dùng thiết bị cá nhân kết nối tới máy chủ thư, ba thành phần phần mềm chính phối hợp là gì?
  - A. User Agent (UA — soạn/đọc thư), Mail Transfer Agent (MTA — chuyển thư bằng SMTP) và Message Access Agent (MAA — lấy thư bằng POP3/IMAP4). ✅
  - B. Web Browser (WB — hiển thị HTML), Domain Name Agent (DNA — phân giải IP) và File Transfer Agent (FTA — gửi tệp qua cổng 21).
  - C. DHCP Agent (cấp IP động), ARP Agent (phân giải MAC) và NAT Agent (dịch địa chỉ công cộng trên router biên).
  - D. Routing Agent (chạy OSPF), Switching Agent (học bảng MAC) và Framing Agent (nhồi bit HDLC trên đường truyền).
  - *Giải thích:* Đáp án đúng: Đúng, UA để soạn và đọc thư, MTA chuyển tiếp thư bằng SMTP, còn MAA cho phép lấy thư bằng POP3 hoặc IMAP4.
  - `[MỞ RỘNG của cc5cc799]` (id:`9d0e8ea7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một nhân viên soạn thư trong ứng dụng trên máy tính, thư được máy chủ của công ty chuyển tiếp qua Internet tới máy chủ lưu hộp thư của đối tác, sau đó đối tác dùng điện thoại để đồng bộ và đọc thư. Thứ tự vai trò của ba thành phần tham gia lần lượt là gì?
    - A. MAA gửi thư bằng SMTP, UA chuyển tiếp thư giữa các máy chủ, MTA giúp điện thoại truy cập hộp thư.
    - B. UA soạn và gửi thư, MTA chuyển tiếp thư bằng SMTP, MAA giúp điện thoại truy cập hộp thư bằng IMAP. ✅
    - C. UA chuyển tiếp thư giữa các máy chủ, MAA soạn thư trên máy tính, MTA đồng bộ thư xuống điện thoại.
    - D. MTA soạn thư trên máy tính, MAA chuyển tiếp thư bằng SMTP, UA lưu trữ hộp thư trên máy chủ đối tác.
    - *Giải thích:* Đáp án đúng: Đúng vì thứ tự này khớp với vai trò của UA, MTA và MAA trong hệ thống thư điện tử.
- `[ĐẠI DIỆN]` (id:`ee6339e7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Tập hợp cổng TCP mặc định tương ứng lần lượt cho `HTTPS`, `POP3` và `IMAP4` là gì?
  - A. 80, 25, 110.
  - B. 443, 110, 143. ✅
  - C. 443, 143, 25.
  - D. 22, 110, 143.
  - *Giải thích:* Đáp án đúng: Đúng: HTTPS chạy cổng 443/TCP, POP3 chạy cổng 110/TCP và IMAP4 chạy cổng 143/TCP.

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t04__t1` (1 đại diện + 2 mở rộng)

Nhầm SMTP dùng để lấy thư từ hộp thư nhận về máy người dùng — SMTP chỉ dùng để **đẩy thư đi**; lấy thư về phải dùng POP3, IMAP4 hoặc HTTPS (Webmail).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:33718d5a` — Alice (alice@a.com) gửi một email có đính kèm ảnh cho Bob (bob@b.com). Chuỗi giao thức nào diễn ra theo đúng trình tự t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 33718d5a]` `id:42fad8a1` — Lan gửi email cho Hùng, nhưng máy chủ thư của Hùng tạm ngừng hoạt động trong 20 phút và Hùng cũng đang tắt máy. Điều gì…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 33718d5a]` `id:4c3178fd` — Minh muốn đọc cùng một hộp thư trên laptop, điện thoại và trình duyệt web; trạng thái đã đọc cùng các thư mục phải được…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t04__p2` (5 đại diện + 9 mở rộng)

**SMTP (TCP cổng 25)** là giao thức **đẩy (Push)** dùng để gửi thư từ máy khách lên máy chủ gửi và chuyển tiếp giữa các máy chủ thư (MTA ↔ MTA). Tiêu chuẩn **MIME** mở rộng SMTP để đính kèm tệp nhị phân, ảnh và ký tự không phải ASCII (tiếng Việt UTF-8).

- `[ĐẠI DIỆN]` (id:`2838ebc3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Giao thức SMTP sử dụng giao thức tầng giao vận nào và cổng mặc định truyền thống giữa các Mail Server là bao nhiêu?
  - A. TCP, cổng 25. ✅
  - B. UDP, cổng 25.
  - C. TCP, cổng 110.
  - D. TCP, cổng 143.
  - *Giải thích:* Đáp án đúng: SMTP chuyển thư giữa các máy chủ qua kết nối TCP tin cậy tại cổng 25.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:38d6b506` — Người dùng gửi thư từ Gmail trên trình duyệt tới hộp thư Yahoo, rồi người nhận cũng đọc bằng Yahoo trên trình duyệt. Mô…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 38d6b506]` `id:86797fc3` — Lan gửi thư qua webmail của trường tới một địa chỉ ngoài trường, nhưng máy chủ thư của miền người nhận tạm thời không k…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 38d6b506]` `id:880d1ca8` — An dùng Thunderbird cấu hình IMAP và SMTP submission để gửi thư từ hộp thư công ty tới Bình; Bình đọc thư bằng ứng dụng…
- `[ĐẠI DIỆN]` (id:`5f5078d0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
  **Câu hỏi:** Vì sao thư điện tử cần MIME bổ sung cho SMTP gốc?
  - A. Vì MIME thay thế cả POP3 lẫn IMAP để kéo thư từ máy chủ về ứng dụng khách nhận.
  - B. Vì MIME bỏ qua mọi máy chủ thư trung gian và gửi thẳng tới máy tính người nhận.
  - C. Vì SMTP gốc chủ yếu là ASCII 7-bit; MIME mã hóa Unicode và tệp đính kèm. ✅
  - D. Vì SMTP chạy trên UDP không tin cậy nên MIME bổ sung số thứ tự và truyền lại gói mất.
  - *Giải thích:* Đáp án đúng: Đúng vì SMTP gốc chủ yếu xử lý văn bản ASCII 7-bit. MIME mã hóa ký tự Unicode và dữ liệu nhị phân của tệp đính kèm thành dạng truyền được qua SMTP.
  - `[MỞ RỘNG của 5f5078d0]` (id:`11ca7c19` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một thư tiếng Việt có dấu được gửi qua hệ thống SMTP truyền thống. Vai trò của các trường MIME như MIME-Version, Content-Type và Content-Transfer-Encoding trong thư này là gì?
    - A. Xác định tuyến đường ngắn nhất tới máy chủ thư đích và thay thế việc truy vấn bản ghi MX trong hệ thống DNS.
    - B. Khai báo kiểu nội dung, bộ mã ký tự và cách mã hóa dữ liệu thành ASCII 7-bit để phía nhận khôi phục đúng. ✅
    - C. Mã hóa toàn bộ phiên kết nối giữa máy khách và máy chủ thư để thay thế cơ chế bảo mật của giao thức TLS.
    - D. Cho phép máy khách truy cập, liệt kê và tải thư từ hộp thư trên máy chủ giống như giao thức IMAP vẫn thực hiện.
    - *Giải thích:* Đáp án đúng: Đúng, các trường MIME mô tả nội dung và cách mã hóa để khôi phục chính xác.
  - `[MỞ RỘNG của 5f5078d0]` (id:`4bda86ec` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một người dùng đính kèm tệp ảnh PNG vào thư gửi qua hệ thống SMTP truyền thống. Vì sao tệp không thể truyền trực tiếp dưới dạng các byte nhị phân gốc trong phần thân thư?
    - A. Vì máy chủ thư luôn nén mọi tệp đính kèm thành văn bản để giảm dung lượng lưu trữ trong hộp thư của người nhận.
    - B. Vì SMTP yêu cầu mọi tệp đính kèm phải chuyển thành địa chỉ IP trước khi máy chủ chuyển tiếp thư tới người nhận.
    - C. Vì SMTP truyền thống chỉ đảm bảo truyền ASCII 7-bit, byte nhị phân có thể bị cắt bit cao và làm hỏng tệp gốc. ✅
    - D. Vì trình đọc thư chỉ hiển thị được hình ảnh khi tệp được gửi qua HTTP thay vì qua SMTP như các thư thông thường.
    - *Giải thích:* Đáp án đúng: Đúng, giới hạn ASCII 7-bit khiến byte nhị phân gốc có nguy cơ bị biến đổi.
  - `[MỞ RỘNG của 5f5078d0]` (id:`7f126b20` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong kiến trúc thư điện tử, vì sao phần thân (body) của giao thức SMTP truyền thống chỉ hỗ trợ trực tiếp bảng mã ASCII 7-bit, dẫn đến cần mở rộng chuẩn MIME?
    - A. Để mã hóa tệp nhị phân và văn bản tiếng Việt thành ASCII 7-bit, giúp truyền an toàn qua SMTP truyền thống. ✅
    - B. Để tăng tốc độ kết nối quay số và giảm thời gian chờ khi máy khách đăng nhập vào hộp thư.
    - C. Để nén mọi hình ảnh đính kèm xuống độ phân giải thấp trước khi máy chủ chuyển tiếp thư.
    - D. Để thay thế địa chỉ thư điện tử bằng địa chỉ IP của máy chủ nhận trong quá trình gửi.
    - *Giải thích:* Đáp án đúng: Đúng: SMTP truyền thống chỉ truyền an toàn văn bản ASCII 7-bit, nên MIME mã hóa dữ liệu nhị phân và ký tự UTF-8, chẳng hạn bằng Base64, sang dạng ASCII.
  - `[MỞ RỘNG của 5f5078d0]` (id:`86b19465` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Khi gửi tệp đính kèm qua SMTP truyền thống, vì sao MIME thường mã hóa dữ liệu nhị phân bằng Base64?
    - A. Để nén tệp nhị phân xuống dung lượng nhỏ hơn đáng kể so với tệp gốc ban đầu.
    - B. Để mã hóa tệp nhị phân bằng khóa công khai nhằm bảo mật nội dung cho người nhận.
    - C. Để chuyển tệp nhị phân thành ký tự ASCII phù hợp với SMTP truyền thống 7-bit. ✅
    - D. Để chia tệp nhị phân thành các gói IP nhỏ và định tuyến chúng qua mạng Internet.
    - *Giải thích:* Đáp án đúng: Đúng, Base64 chuyển byte nhị phân thành ký tự ASCII an toàn để truyền qua SMTP.
  - `[MỞ RỘNG của 5f5078d0]` (id:`93b5016a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Một người dùng gửi thư có tệp PDF đính kèm qua máy chủ SMTP chỉ truyền dữ liệu ASCII 7-bit. Cơ chế nào của MIME giúp tệp nhị phân đi qua kênh này mà không bị hỏng?
    - A. MIME chia tệp PDF thành nhiều gói UDP có số thứ tự để phía nhận sắp xếp lại thành tệp gốc.
    - B. MIME nén tệp PDF bằng cơ chế của POP3 để phía nhận giải nén sau khi kéo thư về hộp thư.
    - C. MIME thay địa chỉ thư bằng địa chỉ IP để máy chủ SMTP chuyển thẳng tệp PDF tới máy đích.
    - D. MIME mã hóa tệp PDF bằng Base64 thành ký tự ASCII và khai báo kiểu của phần đính kèm. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Base64 biến dữ liệu nhị phân thành ký tự ASCII, phù hợp với giới hạn 7-bit của SMTP gốc.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b60a744e` — Người dùng có thể gửi thư mới từ thiết bị của mình bằng cách nào?
- `[ĐẠI DIỆN]` (id:`cca25b44` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
  **Câu hỏi:** Nhận định nào đúng về tính đẩy (push) và kéo (pull) của SMTP, POP3 và IMAP?
  - A. SMTP đẩy thư tới máy chủ nhận; POP3/IMAP để ứng dụng khách truy cập hộp thư. ✅
  - B. POP3 đẩy thư từ máy khách lên máy chủ; SMTP kéo thư từ hộp thư về máy nhận.
  - C. IMAP đẩy thư giữa các máy chủ; SMTP đồng bộ thư mục và trạng thái đã đọc trên máy chủ.
  - D. SMTP, POP3 và IMAP đều kéo thư qua UDP không kết nối, chỉ khác nhau ở cổng mặc định.
  - *Giải thích:* Đáp án đúng: Đúng: SMTP là giao thức đẩy, chuyển thư từ phía gửi tới máy chủ thư của người nhận, còn POP3/IMAP là giao thức kéo để ứng dụng khách truy cập hộp thư đã lưu trên máy chủ.
  - `[MỞ RỘNG của cca25b44]` (id:`965e129f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Các máy chủ thư chuyển tiếp thư cho nhau qua Internet chủ yếu bằng giao thức nào?
    - A. `SMTP` — đẩy thư từ máy chủ gửi tới máy chủ nhận của miền đích. ✅
    - B. `IMAP` — đồng bộ hộp thư và thư mục giữa ứng dụng khách với máy chủ.
    - C. `POP3` — tải thư từ hộp thư trên máy chủ xuống ứng dụng khách.
    - D. `FTP` — truyền tệp qua kênh điều khiển và kênh dữ liệu riêng.
    - *Giải thích:* Đáp án đúng: Đúng, SMTP là giao thức đẩy dùng giữa các MTA để chuyển thư tới máy chủ của miền đích qua TCP cổng 25.
  - `[MỞ RỘNG của cca25b44]` (id:`b3b333a8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Một người dùng gửi thư từ laptop tới hộp thư của đồng nghiệp, sau đó đồng nghiệp mở thư trên điện thoại và muốn trạng thái đã đọc được đồng bộ trên máy chủ. Nhận định nào mô tả đúng vai trò của các giao thức trong tình huống này?
    - A. POP3 chuyển thư giữa hai máy chủ thư; SMTP truy cập hộp thư và đồng bộ trạng thái đã đọc.
    - B. IMAP chuyển thư từ máy gửi tới máy chủ nhận; POP3 đồng bộ thư mục trên nhiều thiết bị.
    - C. SMTP chuyển thư tới máy chủ nhận; IMAP truy cập hộp thư và đồng bộ trạng thái đã đọc. ✅
    - D. SMTP tải thư từ hộp thư về điện thoại; IMAP đẩy thư giữa các máy chủ thư với nhau.
    - *Giải thích:* Đáp án đúng: Đúng: SMTP đẩy thư, còn IMAP truy cập và đồng bộ hộp thư trên máy chủ.

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t04__t2` (1 đại diện + 4 mở rộng)

Nhầm POP3 đồng bộ trạng thái đã đọc/thư mục giữa điện thoại và laptop giống IMAP4 — chỉ có **IMAP4** (cổng 143) giữ thư và đồng bộ đầy đủ trên máy chủ.

- `[ĐẠI DIỆN]` (id:`02541f91` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** Vì sao người dùng sử dụng email trên cả điện thoại, máy tính bảng và laptop thường chọn giao thức IMAP thay cho POP3 ở chế độ mặc định?
  - A. Vì IMAP giữ thư trên máy chủ và đồng bộ thư mục, trạng thái đã đọc giữa các thiết bị. ✅
  - B. Vì IMAP cho phép đăng nhập hộp thư mà không cần xác thực mật khẩu của người dùng.
  - C. Vì POP3 chỉ dùng để gửi thư đi và không thể tải thư nhận về máy người dùng.
  - D. Vì IMAP truyền thư qua UDP nên tốc độ tải thư nhanh hơn POP3 nhiều lần.
  - *Giải thích:* Đáp án đúng: IMAP quản lý hộp thư tập trung trên máy chủ nên thư mục và trạng thái đã đọc/chưa đọc luôn nhất quán trên mọi thiết bị.
  - `[MỞ RỘNG của 02541f91]` (id:`762937a9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Ưu điểm chính của IMAP so với POP3 khi truy cập hộp thư là gì?
    - A. IMAP gửi thư ra ngoài thay cho SMTP mà không cần máy chủ chuyển tiếp thư trung gian.
    - B. IMAP chạy trên UDP không kết nối để đồng bộ nhanh, còn POP3 bắt buộc chạy trên TCP.
    - C. POP3 đồng bộ thư mục, cờ đã đọc và tìm kiếm phía máy chủ tốt hơn hẳn IMAP.
    - D. IMAP quản lý thư mục/trạng thái trên máy chủ, hỗ trợ tìm kiếm và tải một phần thư. ✅
    - *Giải thích:* Đáp án đúng: Đúng: IMAP giữ thư trên máy chủ, đồng bộ thư mục và trạng thái đã đọc, đồng thời hỗ trợ tìm kiếm phía máy chủ và tải từng phần thư.
  - `[MỞ RỘNG của 02541f91]` (id:`901aa1cb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một người dùng luân phiên kiểm tra hộp thư bằng điện thoại, máy tính xách tay và webmail, đồng thời muốn trạng thái đã đọc và việc chuyển thư giữa các thư mục hiển thị nhất quán trên mọi thiết bị. Lựa chọn nào phù hợp nhất?
    - A. Dùng POP3 để tải toàn bộ thư về từng thiết bị và xóa bản sao trên máy chủ.
    - B. Dùng IMAP để quản lý thư mục, trạng thái và tìm kiếm trực tiếp trên máy chủ. ✅
    - C. Dùng SMTP để đồng bộ trạng thái đã đọc và thư mục giữa các thiết bị đầu cuối.
    - D. Dùng POP3 để tìm kiếm phía máy chủ và chỉ tải phần nội dung thư cần xem.
    - *Giải thích:* Đáp án đúng: Đúng: IMAP quản lý tập trung thư, thư mục và trạng thái trên máy chủ thư.
  - `[MỞ RỘNG của 02541f91]` (id:`d3b1db39` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một nhân viên chuyển một thư quan trọng từ Inbox sang thư mục Dự án trên điện thoại, sau đó mở hộp thư trên máy tính ở nhà và vẫn thấy thư ở đúng thư mục đó cùng trạng thái đã đọc. Cơ chế nào của IMAP giải thích điều này?
    - A. IMAP tải toàn bộ hộp thư về điện thoại rồi xóa bản gốc trên máy chủ sau mỗi lần đồng bộ.
    - B. IMAP dùng UDP để phát quảng bá thay đổi thư mục tới mọi thiết bị đang đăng nhập cùng lúc.
    - C. IMAP lưu thư và trạng thái thư mục trên máy chủ, các thiết bị đồng bộ với bản trung tâm đó. ✅
    - D. IMAP mã hóa thư mục bằng khóa riêng của điện thoại nên máy tính tự giải mã khi đăng nhập.
    - *Giải thích:* Đáp án đúng: Đúng, máy chủ giữ bản hộp thư trung tâm để mọi thiết bị đồng bộ thư mục và trạng thái.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 33718d5a]` (id:`b48092ec` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Thu chỉ đọc thư trên một máy tính để bàn, dung lượng hộp thư trên máy chủ sắp đầy và cô muốn tải toàn bộ thư về lưu trữ cục bộ rồi xóa khỏi máy chủ, không cần đồng bộ thư mục hay trạng thái đã đọc với thiết bị khác. Cách truy cập thư nào phù hợp nhất với nhu cầu này?
    - A. IMAP, vì giao thức này giữ thư trên máy chủ và đồng bộ thư mục cùng trạng thái đọc giữa các thiết bị.
    - B. POP3, vì giao thức này tải thư về máy cục bộ và có thể xóa thư khỏi máy chủ sau khi tải xuống. ✅
    - C. SMTP, vì giao thức này tải thư từ máy chủ về máy cục bộ và xóa bản sao trên máy chủ sau khi gửi.
    - D. FTP, vì giao thức này truy cập hộp thư trên máy chủ và tự động xóa thư sau khi người dùng đã đọc.
    - *Giải thích:* Đáp án đúng: Đúng, vì POP3 hỗ trợ tải thư về một máy cục bộ và có thể xóa thư trên máy chủ để giải phóng dung lượng.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t04__p3` (5 đại diện + 6 mở rộng)

Truy cập hộp thư nhận dùng giao thức **kéo (Pull)**: **POP3 (cổng 110)** tải thư về máy cục bộ (có tùy chọn giữ/xóa trên server nhưng không đồng bộ thư mục/trạng thái giữa nhiều thiết bị); **IMAP4 (cổng 143)** giữ thư trên máy chủ và đồng bộ hóa thư mục, trạng thái đã đọc trên mọi thiết bị.

- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:02541f91` — Vì sao người dùng sử dụng email trên cả điện thoại, máy tính bảng và laptop thường chọn giao thức IMAP thay cho POP3 ở…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 02541f91]` `id:762937a9` — Ưu điểm chính của IMAP so với POP3 khi truy cập hộp thư là gì?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 02541f91]` `id:901aa1cb` — Một người dùng luân phiên kiểm tra hộp thư bằng điện thoại, máy tính xách tay và webmail, đồng thời muốn trạng thái đã…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 02541f91]` `id:d3b1db39` — Một nhân viên chuyển một thư quan trọng từ Inbox sang thư mục Dự án trên điện thoại, sau đó mở hộp thư trên máy tính ở…
- `[ĐẠI DIỆN]` (id:`0597acdc` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Người dùng POP3 đọc cùng hộp thư trên nhiều thiết bị và không muốn thư biến mất khỏi máy chủ sau lần tải đầu. Cách cấu hình nào phù hợp?
  - A. Tải thư rồi xóa khỏi máy chủ, để thiết bị sau chỉ nhận thư mới chưa đọc.
  - B. Giữ bản sao thư trên máy chủ sau khi tải xuống từng thiết bị. ✅
  - C. Chỉ tải tiêu đề thư và xóa thân thư khỏi máy chủ sau mỗi phiên.
  - D. Đồng bộ thư mục và cờ đã đọc giữa các thiết bị bằng chính giao thức POP3.
  - *Giải thích:* Đáp án đúng: Tùy chọn giữ bản sao trên máy chủ giúp mỗi thiết bị vẫn tải được thư mà hộp thư gốc không bị làm rỗng.
  - `[MỞ RỘNG của 0597acdc]` (id:`a8e25dfb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Trong phiên POP3, máy khách đã gửi DELE 4 nhưng mất kết nối trước khi gửi QUIT. Thư số 4 trên máy chủ sẽ thế nào?
    - A. Thư bị xóa ngay khi lệnh DELE được máy chủ xác nhận thành công.
    - B. Thư vẫn được giữ vì việc xóa chỉ chốt khi phiên kết thúc bằng QUIT. ✅
    - C. Thư bị chuyển vào thư mục đã xóa và đồng bộ tới mọi thiết bị khác.
    - D. Thư chỉ còn tiêu đề, còn thân thư bị xóa ngay trong phiên hiện tại.
    - *Giải thích:* Đáp án đúng: Đúng: xóa chỉ được chốt ở trạng thái UPDATE sau lệnh QUIT.
- `[ĐẠI DIỆN]` (id:`1eefee89` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Ngoài khả năng đồng bộ thư mục và trạng thái đã đọc giữa nhiều thiết bị, ưu điểm kỹ thuật nổi bật nào giúp **IMAP4** tiết kiệm băng thông hơn **POP3** khi người dùng đọc thư qua mạng chậm?
  - A. IMAP4 cho phép tìm kiếm ngay trên máy chủ và chỉ tải phần tiêu đề hoặc từng phần nội dung thư cần xem thay vì tải trọn bức thư. ✅
  - B. IMAP4 truyền thư qua giao thức UDP cổng 143 không cần bắt tay TCP nên luôn nhanh hơn POP3.
  - C. IMAP4 tự động xóa mọi tệp đính kèm có kích thước lớn hơn 1 MB ngay trên máy chủ thư.
  - D. IMAP4 cho phép người dùng gửi thư trực tiếp tới máy chủ miền khác mà không cần dùng SMTP.
  - *Giải thích:* Đáp án đúng: IMAP4 hỗ trợ xử lý phía máy chủ (server-side search) và tải từng phần (partial fetch — chỉ tải header hoặc phần văn bản trước khi tải tệp đính kèm lớn). | IMAP4 hỗ trợ xử lý phía máy chủ (server-side search) và tải từng phần (partial fetch — chỉ tải header hoặc phần văn bản trước khi tải tệp đính kèm lớn).
- `[ĐẠI DIỆN]` (id:`49531698` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Giao thức truy cập hộp thư nào theo mô hình tải thư về máy khách, có lựa chọn giữ hoặc xóa bản trên máy chủ, nhưng không đồng bộ thư mục/trạng thái?
  - A. `IMAP` — quản lý thư mục, cờ trạng thái và tìm kiếm ngay trên máy chủ.
  - B. `POP3` — tải thư xuống ứng dụng khách, giữ hoặc xóa bản trên máy chủ. ✅
  - C. `SMTP` — đẩy thư đi và chuyển tiếp thư giữa các máy chủ thư.
  - D. `DNS` — phân giải tên miền và tra bản ghi máy chủ nhận thư MX.
  - *Giải thích:* Đáp án đúng: Đúng vì POP3 tải thư xuống máy khách và cho phép giữ hoặc xóa bản trên máy chủ. Nó không đồng bộ thư mục và trạng thái như IMAP.
- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:cca25b44` — Nhận định nào đúng về tính đẩy (push) và kéo (pull) của SMTP, POP3 và IMAP?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của cca25b44]` `id:b3b333a8` — Một người dùng gửi thư từ laptop tới hộp thư của đồng nghiệp, sau đó đồng nghiệp mở thư trên điện thoại và muốn trạng t…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 33718d5a]` `id:b48092ec` — Thu chỉ đọc thư trên một máy tính để bàn, dung lượng hộp thư trên máy chủ sắp đầy và cô muốn tải toàn bộ thư về lưu trữ…

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t04__t3` (1 đại diện + 1 mở rộng)

Nhầm mailbox với hàng đợi spool/queue: mailbox chứa thư đã giao cho người nhận, còn spool/queue chứa thư đang chờ chuyển tiếp hoặc gửi lại tại MTA.

- `[ĐẠI DIỆN]` (id:`49f6354d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t3`])
  **Câu hỏi:** Hàng đợi thư đi (spool/queue) và hộp thư (mailbox) trên hệ thống thư khác nhau thế nào?
  - A. Mailbox lưu thư đã giao cho người nhận; hàng đợi lưu thư đang chờ chuyển đi. ✅
  - B. Mailbox lưu thư đang chờ gửi đi; hàng đợi lưu thư đã giao cho người nhận.
  - C. Cả hai đều nằm trong trình duyệt web và chỉ chứa thư nháp của người dùng cuối.
  - D. Mailbox dùng cổng UDP 53 của DNS; hàng đợi dùng cổng TCP 80 của HTTP để chuyển thư.
  - *Giải thích:* Đáp án đúng: Đúng vì mailbox là nơi lưu thư đã được giao vào hộp thư của người nhận. Hàng đợi chứa các thư đang chờ máy chủ chuyển tiếp đi.
  - `[MỞ RỘNG của 49f6354d]` (id:`4e181330` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t3`])
    **Câu hỏi:** Một máy chủ thư không chuyển được thư vì máy chủ đích đang bảo trì trong 2 giờ, sau đó thư được giao thành công và người nhận đọc vào ngày hôm sau. Trong thời gian bảo trì và sau khi giao thành công, thư lần lượt được lưu ở đâu?
    - A. Trong thời gian bảo trì, thư nằm trong mailbox của người nhận; sau khi giao, thư chuyển sang hàng đợi thư đi của máy chủ gửi.
    - B. Trong thời gian bảo trì, thư nằm trong thư mục nháp của người gửi; sau khi giao, thư chuyển sang hàng đợi thư đi của máy chủ đích.
    - C. Trong thời gian bảo trì, thư nằm trong hàng đợi thư đi của máy chủ gửi; sau khi giao, thư chuyển vào mailbox của người nhận. ✅
    - D. Trong thời gian bảo trì, thư nằm trong bộ nhớ đệm DNS của máy chủ gửi; sau khi giao, thư chuyển vào thư mục nháp của người nhận.
    - *Giải thích:* Đáp án đúng: Đúng: hàng đợi chứa thư chờ chuyển, mailbox chứa thư đã giao cho người nhận.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t04__p4` (1 đại diện + 1 mở rộng)

**Mailbox so với hàng đợi spool/queue:** **Mailbox** nằm trên máy chủ thư nhận, lưu thư **đã giao thành công** cho một người nhận cụ thể để người đó truy cập bằng POP3/IMAP4/Webmail. **Hàng đợi spool/queue** nằm tại MTA gửi hoặc MTA chuyển tiếp, lưu tạm thư **đang chờ chuyển tiếp hoặc thử gửi lại** khi máy chủ đích chưa sẵn sàng; thư được xóa khỏi hàng đợi sau khi chuyển giao thành công hoặc bị trả lại khi hết thời gian thử lại.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:49f6354d` — Hàng đợi thư đi (spool/queue) và hộp thư (mailbox) trên hệ thống thư khác nhau thế nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 49f6354d]` `id:4e181330` — Một máy chủ thư không chuyển được thư vì máy chủ đích đang bảo trì trong 2 giờ, sau đó thư được giao thành công và ngườ…

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t04__t4` (1 đại diện + 1 mở rộng)

Nhầm vai trò hai phần của địa chỉ thư: domain sau dấu @ xác định miền thư đích, còn local-part trước dấu @ định danh hộp thư trong miền đó.

- `[ĐẠI DIỆN]` (id:`6ba5afad` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t4`])
  **Câu hỏi:** Trong địa chỉ thư `sinhvien@example.edu.vn`, phần `sinhvien` trước dấu `@` có ý nghĩa gì?
  - A. Số hiệu cổng TCP của máy chủ thư chịu trách nhiệm nhận thư đến.
  - B. Địa chỉ IP của máy tính cá nhân nơi người gửi đang soạn thư.
  - C. Tên giao thức bắt buộc dùng để gửi thư, chẳng hạn SMTP hoặc POP3.
  - D. Định danh hộp thư cục bộ trong miền thư ghi sau dấu @. ✅
  - *Giải thích:* Đáp án đúng: Đúng: phần trước @ là local-part, định danh hộp thư của người nhận trong miền thư example.edu.vn ghi sau dấu @.
  - `[MỞ RỘNG của 6ba5afad]` (id:`624b049c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t4`])
    **Câu hỏi:** Một thư gửi tới ban.kythuat@hvien.edu.vn bị trả lại với thông báo “user unknown”, trong khi tên miền hvien.edu.vn vẫn phân giải được bản ghi MX. Nguyên nhân phù hợp nhất là gì?
    - A. Địa chỉ IP của người gửi không trùng với phần tên miền nằm sau dấu @.
    - B. Giao thức SMTP không cho phép dấu chấm xuất hiện trong phần trước dấu @.
    - C. Máy chủ đích không tìm thấy hộp thư cục bộ ban.kythuat trong miền thư đó. ✅
    - D. Số hiệu cổng TCP của máy chủ thư bị suy ra sai từ phần trước dấu @.
    - *Giải thích:* Đáp án đúng: Đúng: ban.kythuat là định danh hộp thư cục bộ mà máy chủ đích không tìm thấy.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t04__p5` (1 đại diện + 1 mở rộng)

**Cấu trúc địa chỉ thư:** Địa chỉ có dạng `local-part@domain`. Phần **domain** sau dấu `@` xác định miền thư đích, dùng để tìm máy chủ nhận thư của miền đó; phần **local-part** trước dấu `@` định danh hộp thư cục bộ của người nhận trong miền thư, do hệ thống thư của miền đích diễn giải.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:6ba5afad` — Trong địa chỉ thư `sinhvien@example.edu.vn`, phần `sinhvien` trước dấu `@` có ý nghĩa gì?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 6ba5afad]` `id:624b049c` — Một thư gửi tới ban.kythuat@hvien.edu.vn bị trả lại với thông báo “user unknown”, trong khi tên miền hvien.edu.vn vẫn p…

### `[t5]` Bẫy thi thường gặp — `mmt_ch5_t04__t5` (1 đại diện + 1 mở rộng)

Cho rằng nội dung thư kết thúc ngay khi hết phần thân thư: trong SMTP DATA, phải gửi thêm dòng chỉ chứa dấu chấm `.` sau phản hồi 354.

- `[ĐẠI DIỆN]` (id:`6c758fd6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t5`])
  **Câu hỏi:** Sau khi máy chủ SMTP đáp `354` cho lệnh `DATA`, máy khách kết thúc nội dung thư bằng dấu hiệu nào?
  - A. Chuỗi `END_OF_MAIL` viết hoa đặt ở cuối đoạn văn bản thư.
  - B. Một dòng chỉ chứa dấu chấm, tức dãy `.`. ✅
  - C. Lệnh `QUIT` viết ngay sau dòng cuối cùng của nội dung thư.
  - D. Gói TCP bật cờ RST để đóng kết nối và báo thư đã truyền xong.
  - *Giải thích:* Đáp án đúng: Đúng: sau phản hồi 354, máy khách gửi nội dung thư rồi kết thúc bằng một dòng chỉ có dấu chấm, tức ..
  - `[MỞ RỘNG của 6c758fd6]` (id:`8085cdd8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t5`])
    **Câu hỏi:** Trong một phiên SMTP, máy khách gửi lệnh RCPT TO để khai báo người nhận và máy chủ đáp lại mã 250. Mã phản hồi này cho biết điều gì?
    - A. Nội dung thư phải được gửi ngay, máy chủ đang chờ dữ liệu thư.
    - B. Phiên SMTP đã kết thúc, máy khách cần thiết lập kết nối mới.
    - C. Địa chỉ người nhận được chấp nhận, máy chủ sẵn sàng nhận thư tới đó. ✅
    - D. Địa chỉ người nhận bị từ chối, hộp thư đích không tồn tại.
    - *Giải thích:* Đáp án đúng: Đúng: 250 xác nhận RCPT TO thành công và địa chỉ người nhận được chấp nhận.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t04__p6` (1 đại diện + 1 mở rộng)

**Kết thúc nội dung thư trong SMTP:** Sau khi máy khách gửi lệnh `DATA` và máy chủ phản hồi `354`, máy khách gửi các trường tiêu đề, một dòng trống rồi đến nội dung thư. Toàn bộ dữ liệu kết thúc bằng một dòng chỉ chứa dấu chấm, tức chuỗi `.`; chỉ khi nhận được dấu kết thúc này máy chủ mới xử lý và phản hồi kết quả chấp nhận thư.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:6c758fd6` — Sau khi máy chủ SMTP đáp `354` cho lệnh `DATA`, máy khách kết thúc nội dung thư bằng dấu hiệu nào?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 6c758fd6]` `id:8085cdd8` — Trong một phiên SMTP, máy khách gửi lệnh RCPT TO để khai báo người nhận và máy chủ đáp lại mã 250. Mã phản hồi này cho…

### `[t6]` Bẫy thi thường gặp — `mmt_ch5_t04__t6` (1 đại diện + 1 mở rộng)

Nhầm `MAIL FROM:` (lệnh điều khiển trên phong bì SMTP) với trường tiêu đề `From:` (phần nội dung hiển thị cho người đọc thư).

- `[ĐẠI DIỆN]` (id:`b86cbf6d` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
  **Câu hỏi:** Trong giao thức gửi thư **SMTP**, sự khác biệt chính xác giữa lệnh `MAIL FROM:` và trường tiêu đề `From:` là gì?
  - A. `MAIL FROM:` là lệnh điều khiển trên phong bì SMTP để MTA xử lý định tuyến/báo lỗi; `From:` là dòng tiêu đề bên trong nội dung thư hiển thị cho người đọc. ✅
  - B. `From:` là lệnh điều khiển bắt buộc gửi trước `DATA` trên phong bì SMTP; `MAIL FROM:` là dòng tiêu đề chỉ hiển thị trong giao diện webmail.
  - C. `MAIL FROM:` chỉ dùng khi gửi thư bằng giao thức POP3; `From:` chỉ dùng khi đồng bộ hộp thư bằng giao thức IMAP4.
  - D. `MAIL FROM:` và `From:` hoàn toàn giống nhau về vị trí và bắt buộc phải đặt sau dấu chấm kết thúc lệnh `DATA`.
  - *Giải thích:* Đáp án đúng: `MAIL FROM:` thuộc phần phong bì giao thức (SMTP envelope) trao đổi giữa các MTA trước lệnh `DATA`, còn `From:` là header bên trong bức thư hiển thị trên phần mềm đọc thư của người nhận. | `MAIL FROM:` thuộc phần phong bì giao thức (SMTP envelope) trao đổi giữa các MTA trước lệnh `DATA`, còn `From:` là header bên trong bức thư hiển thị trên phần mềm đọc thư của người nhận.
  - `[MỞ RỘNG của b86cbf6d]` (id:`ae4abcb4` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Một hệ thống gửi bản tin đặt `MAIL FROM: ` nhưng trong phần `DATA` ghi `From: Shop `. Khi địa chỉ người nhận không tồn tại, thông báo lỗi bounce sẽ gửi về đâu và người nhận bình thường nhìn thấy người gửi là ai?
    - A. Bounce gửi về `bounce@shop.example`; người nhận thấy người gửi là `Shop `. ✅
    - B. Bounce gửi về `sales@shop.example`; người nhận thấy người gửi là `bounce@shop.example`.
    - C. Bounce gửi về cả hai địa chỉ trên; người nhận thấy người gửi là `bounce@shop.example`.
    - D. Bounce không được gửi đi vì hai địa chỉ khác nhau; người nhận thấy `sales@shop.example`.
    - *Giải thích:* Đáp án đúng: Đúng: bounce theo `MAIL FROM:`, hiển thị theo `From:`.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch5_t04__p7` (2 đại diện + 0 mở rộng)

**Quy trình lệnh & mã phản hồi SMTP đầy đủ:** Mở TCP cổng 25 và nhận `220` từ server $\rightarrow$ `HELO/EHLO` $\rightarrow$ `MAIL FROM:` (địa chỉ phong bì) $\rightarrow$ `RCPT TO:` $\rightarrow$ `DATA` (server trả `354`) $\rightarrow$ nội dung thư kết thúc bằng `.` (server trả `250 OK`) $\rightarrow$ `QUIT` (`221`). Lưu ý: `MAIL FROM:` là địa chỉ trên phong bì giao thức SMTP, khác với header `From:` bên trong nội dung thư.

- `[ĐẠI DIỆN]` (id:`1f7b41bd` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Khi gửi cùng một bức thư tới **3 người nhận** trên cùng máy chủ đích bằng SMTP, máy khách thực hiện thế nào và lệnh `RSET` dùng để làm gì?
  - A. Phải mở 3 kết nối TCP cổng 25 riêng biệt; `RSET` đóng ngay kết nối TCP và xóa hộp thư trên máy chủ.
  - B. Gửi lệnh `MAIL FROM:` 3 lần liên tiếp; `RSET` yêu cầu máy chủ gửi lại toàn bộ thư cũ trong mailbox.
  - C. Gửi lệnh `RCPT TO:` 3 lần liên tiếp trước khi gửi `DATA` một lần; `RSET` hủy giao dịch thư hiện tại mà không đóng kết nối TCP. ✅
  - D. Gửi 3 người nhận trong cùng một lệnh `HELO`; `RSET` chuyển kết nối từ SMTP sang POP3.
  - *Giải thích:* Đáp án đúng: SMTP cho phép lặp `RCPT TO:` nhiều lần cho các người nhận rồi chỉ truyền phần `DATA` 1 lần. Lệnh `RSET` (Reset) xóa trạng thái giao dịch thư đang dở để bắt đầu thư mới trên cùng kết nối TCP. | SMTP cho phép lặp `RCPT TO:` nhiều lần cho các người nhận rồi chỉ truyền phần `DATA` 1 lần. Lệnh `RSET` (Reset) xóa trạng thái giao dịch thư đang dở để bắt đầu thư mới trên cùng kết nối TCP.
- `[ĐẠI DIỆN]` (id:`4863502f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Trong một phiên gửi thư **SMTP** tiêu chuẩn trên TCP cổng 25 (`MMT.pdf` Bảng 7.5–7.6), trình tự đúng của các lệnh do máy khách gửi đi từ lúc nhận mã `220` đến khi đóng phiên (`221`) là gì?
  - A. `MAIL FROM:` → `HELO/EHLO` → `DATA` → `RCPT TO:` → nội dung + `.` → `QUIT`.
  - B. `HELO/EHLO` → `MAIL FROM:` → `RCPT TO:` → `DATA` → nội dung + `.` → `QUIT`. ✅
  - C. `USER` → `PASS` → `RETR` → `DATA` → `QUIT`.
  - D. `HELO/EHLO` → `DATA` → `MAIL FROM:` → `RCPT TO:` → `QUIT`.
  - *Giải thích:* Đáp án đúng: Chuỗi lệnh SMTP chuẩn: nhận `220` → `HELO/EHLO` (chào) → `MAIL FROM:` (người gửi) → `RCPT TO:` (người nhận, lặp lại nếu có nhiều người nhận) → `DATA` (nhận `354`) → thân thư + `.` (nhận `250`) → `QUIT` (`221`). | Chuỗi lệnh SMTP chuẩn: nhận `220` → `HELO/EHLO` (chào) → `MAIL FROM:` (người gửi) → `RCPT TO:` (người nhận, lặp lại nếu có nhiều người nhận) → `DATA` (nhận `354`) → thân thư + `.` (nhận `250`) → `QUIT` (`221`).

### `[t7]` Bẫy thi thường gặp — `mmt_ch5_t04__t7` (3 đại diện + 1 mở rộng)

Nhầm SSL/TLS có thể bảo vệ trực tiếp đầu–cuối cho toàn bộ luồng Email giữa người gửi và người nhận — vì Email giao tiếp một chiều nên phải dùng giao thức tầng ứng dụng chuyên biệt như **PGP** hoặc **S/MIME**.

- `[ĐẠI DIỆN]` (id:`1adcef1e` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`p8`, `t7`])
  **Câu hỏi:** Trong bảo mật thư điện tử đầu–cuối bằng **PGP** (`MMT.pdf` Mục 7.9.2), khi Alice gửi một email **vừa ký số vừa mã hóa bí mật** cho Bob, Alice sử dụng cặp khóa nào để ký và để mã hóa khóa phiên?
  - A. Ký số bằng Public Key của Bob; mã hóa khóa phiên đối xứng bằng Private Key của Alice.
  - B. Ký số bằng Public Key của Alice; mã hóa toàn bộ nội dung thư trực tiếp bằng Private Key của Bob.
  - C. Dùng trực tiếp giao thức SSL/TLS hai chiều giữa máy Alice và máy Bob mà không cần cặp khóa PGP.
  - D. Ký số bằng Private Key của Alice; mã hóa khóa phiên đối xứng bằng Public Key của Bob. ✅
  - *Giải thích:* Đáp án đúng: Quy tắc mật mã khóa công khai trong PGP: ký số bằng khóa bí mật người gửi (Private Key của Alice — ai cũng kiểm chứng được bằng Public Key của Alice); bảo mật khóa phiên bằng khóa công khai người nhận (Public Key của Bob — chỉ Private Key của Bob giải mã được). | Quy tắc mật mã khóa công khai trong PGP: ký số bằng khóa bí mật người gửi (Private Key của Alice — ai cũng kiểm chứng được bằng Public Key của Alice); bảo mật khóa phiên bằ…
- `[ĐẠI DIỆN]` (id:`7439406a` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t7`])
  **Câu hỏi:** Theo Mục 7.9 Giáo trình `MMT.pdf`, vì sao không thể dùng trực tiếp **SSL/TLS** để bảo mật đầu–cuối (end-to-end) cho toàn bộ hành trình một bức thư điện tử từ người gửi đến người nhận?
  - A. Vì giao thức chuyển thư SMTP chạy trên nền UDP không kết nối nên không thể tích hợp với tầng bảo mật SSL/TLS.
  - B. Vì SSL/TLS yêu cầu kết nối trực tuyến hai chiều đồng thời, trong khi thư điện tử là giao tiếp một chiều lưu–và–chuyển qua các máy chủ trung gian. ✅
  - C. Vì SSL/TLS chỉ mã hóa được dữ liệu văn bản ASCII 7-bit và tự động xóa mọi tệp đính kèm được mã hóa bằng MIME.
  - D. Vì các máy chủ thư điện tử trên Internet bị cấm sử dụng chứng chỉ số do tổ chức CA cấp phát.
  - *Giải thích:* Đáp án đúng: TLS chỉ bảo vệ từng chặng kết nối trực tuyến (ví dụ giữa hai MTA), không bảo vệ đầu–cuối khi thư nằm chờ trong mailbox. Do Email giao tiếp một chiều, bảo mật đầu–cuối phải dùng PGP hoặc S/MIME. | TLS chỉ bảo vệ từng chặng kết nối trực tuyến (ví dụ giữa hai MTA), không bảo vệ đầu–cuối khi thư nằm chờ trong mailbox. Do Email giao tiếp một chiều, bảo mật đầu–cuối phải dùng PGP hoặc S/MIME.
  - `[MỞ RỘNG của 7439406a]` (id:`47ed7be5` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t7`])
    **Câu hỏi:** Một quản trị viên bật STARTTLS trên mọi chặng SMTP từ máy của An tới máy chủ hộp thư của Bình rồi khẳng định thư đã được mã hóa đầu–cuối và không máy chủ trung gian nào đọc được nội dung. Vì sao khẳng định này sai?
    - A. Vì STARTTLS chỉ mã hóa phần thân thư trong khi truyền, còn tiêu đề và tệp đính kèm vẫn truyền dạng rõ qua các máy chủ trung gian.
    - B. Vì STARTTLS chỉ xác thực tên miền của máy chủ gửi, nên giao thức buộc phải giải mã toàn bộ thư trước khi chuyển tới máy chủ kế tiếp.
    - C. Vì STARTTLS bảo vệ riêng từng kết nối kề nhau và kết thúc tại mỗi máy chủ, nơi thư được giải mã để lưu trữ rồi mới mã hóa cho chặng sau. ✅
    - D. Vì STARTTLS tự động ngừng mã hóa khi người nhận đang ngoại tuyến, nên máy chủ hộp thư phải lưu thư dạng rõ cho tới khi người nhận đăng nhập.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi máy chủ trung gian kết thúc một phiên TLS, tiếp nhận thư dạng rõ, rồi mới thiết lập phiên TLS khác cho chặng kế tiếp.
- `[ĐẠI DIỆN]` (id:`e7f6f9ca` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`, `t7`])
  **Câu hỏi:** Vì sao thư điện tử không thể áp dụng trực tiếp SSL/TLS để bảo mật đầu–cuối mà thường dùng PGP hoặc S/MIME, và hạn chế đặc thù của PGP là gì?
  - A. Email là giao tiếp một chiều (không cần trực tuyến đồng thời); PGP không có công cụ khôi phục mật khẩu ✅
  - B. Email chạy trên UDP nên SSL/TLS không hỗ trợ; PGP chỉ chạy trên trình duyệt
  - C. SMTP không hỗ trợ tệp đính kèm; PGP thay thế hoàn toàn DNS
  - D. Email chỉ dùng mã hóa đối xứng; PGP tự động gửi lại mật khẩu qua SMS
  - *Giải thích:* SSL/TLS đòi hỏi kết nối hai chiều trực tuyến (như TCP). Email là giao tiếp **một chiều** nên dùng **PGP** hoặc **S/MIME** (mã hóa thư, chữ ký số, mã hóa tệp lưu trữ). PGP không có công cụ khôi phục mật khẩu nếu quên khóa bảo vệ.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch5_t04__p8` (2 đại diện + 0 mở rộng)

**Bảo mật tầng ứng dụng cho Email (MMT.pdf Mục 6.6 & 7.9, tr. 292, 369–371):** Thư điện tử là giao tiếp **một chiều** (người gửi và người nhận không cần trực tuyến đồng thời) nên không thể áp dụng trực tiếp SSL/TLS (vốn yêu cầu kết nối hai chiều). Do đó, bảo mật đầu–cuối cho Email dùng **PGP (Pretty Good Privacy)** hoặc **S/MIME**. **3 ứng dụng chính của PGP:** (1) Mã hóa email bảo mật nội dung, (2) Xác minh danh tính người gửi & toàn vẹn (chữ ký số — người nhận dùng Public Key của người gửi để kiểm tra), và (3) Mã hóa tệp lưu trữ trên thiết bị/cloud (thường dùng RSA). Lưu ý đặc thù trong giáo trình: PGP **không cung cấp công cụ khôi phục mật khẩu** nếu người dùng quên khóa bảo vệ.

- ↪ *(Xem đầy đủ tại `t7`)* `[ĐẠI DIỆN]` `id:1adcef1e` — Trong bảo mật thư điện tử đầu–cuối bằng **PGP** (`MMT.pdf` Mục 7.9.2), khi Alice gửi một email **vừa ký số vừa mã hóa b…
- ↪ *(Xem đầy đủ tại `t7`)* `[ĐẠI DIỆN]` `id:e7f6f9ca` — Vì sao thư điện tử không thể áp dụng trực tiếp SSL/TLS để bảo mật đầu–cuối mà thường dùng PGP hoặc S/MIME, và hạn chế đ…

---

## 2.5. FTP

- **`topic_id`:** `mmt_ch5_t05` · **`topic` (tên chuẩn DB):** `FTP` · **Blocks:** 12

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t05__f1` (5 đại diện + 4 mở rộng)

**Hai kênh FTP (TCP):** Kênh lệnh `Port 21` (duy trì suốt phiên) | Kênh dữ liệu `Port 20` (chỉ phía server trong **Active Mode**; Passive Mode dùng cổng tạm > 1023).

| Mã đáp ứng FTP | Ý nghĩa |
| --- | --- |
| `220` | Dịch vụ sẵn sàng cho người dùng mới |
| `331` | Tên người dùng hợp lệ, cần gửi mật khẩu |
| `230` | Đăng nhập thành công |
| `150` | Sắp mở kết nối dữ liệu |
| `221` | Đóng phiên và kết nối điều khiển |

- `[ĐẠI DIỆN]` (id:`0ad92457` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Trong Active FTP, kết nối TCP dữ liệu được thiết lập như thế nào?
  - A. Máy khách gửi lệnh PORT cho biết cổng tạm của mình; máy chủ từ cổng 20 kết nối tới cổng đó. ✅
  - B. Máy chủ gửi lệnh PASV cho biết cổng tạm của mình; máy khách kết nối tới cổng đó.
  - C. Máy khách kết nối thẳng tới cổng 20 của máy chủ để mở kênh dữ liệu Active.
  - D. Hai bên gửi tệp ngay trên kết nối điều khiển cổng 21, không mở kênh dữ liệu.
  - *Giải thích:* Đáp án đúng: Đúng: client dùng lệnh PORT báo cổng tạm đang lắng nghe, rồi server chủ động mở kết nối dữ liệu từ cổng nguồn 20 tới cổng đó.
  - `[MỞ RỘNG của 0ad92457]` (id:`c3faded6` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một máy khách FTP nằm sau tường lửa và không thể nhận kết nối TCP khởi tạo từ máy chủ. Để tải tệp, cơ chế nào là phù hợp?
    - A. Dùng Active FTP: máy khách gửi lệnh PORT rồi chờ máy chủ từ cổng 20 kết nối tới.
    - B. Dùng Passive FTP: máy khách gửi lệnh PASV rồi chủ động kết nối tới cổng tạm của máy chủ. ✅
    - C. Dùng cổng 21 cho cả lệnh và dữ liệu, do đó không cần mở một kết nối dữ liệu riêng.
    - D. Dùng cổng 20 làm kênh điều khiển, rồi gửi các lệnh qua kết nối dữ liệu tạm thời.
    - *Giải thích:* Đáp án đúng: Đúng: Passive FTP để máy khách khởi tạo cả kết nối điều khiển và kết nối dữ liệu.
- `[ĐẠI DIỆN]` (id:`95f1b2d6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `t4`])
  **Câu hỏi:** Chuỗi mã đáp ứng FTP nào khớp trình tự: sẵn sàng → yêu cầu mật khẩu → đăng nhập thành công → mở kết nối dữ liệu → đóng phiên?
  - A. `220 → 250 → 354 → 250 → 221`, trong đó 354 yêu cầu nhập nội dung thư.
  - B. `220 → 331 → 230 → 150 → 221`, đúng các giai đoạn của phiên FTP. ✅
  - C. `200 → 301 → 404 → 500 → 503`, theo các nhóm mã trạng thái HTTP.
  - D. `100 → 200 → 300 → 400 → 500`, tăng dần theo từng giai đoạn của phiên.
  - *Giải thích:* Đáp án đúng: Đúng: 220 báo máy chủ sẵn sàng, 331 yêu cầu mật khẩu, 230 xác nhận đăng nhập thành công, 150 báo sắp mở kết nối dữ liệu và 221 đóng phiên.
  - `[MỞ RỘNG của 95f1b2d6]` (id:`16db2977` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `t4`])
    **Câu hỏi:** Một client FTP đã đăng nhập, yêu cầu tải tệp không tồn tại, đổi thư mục thành công, bắt đầu tải một tệp khác rồi kết thúc truyền dữ liệu thành công. Chuỗi mã đáp ứng nào đúng trình tự trên?
    - A. 530 → 250 → 150 → 226, lần lượt báo chưa đăng nhập, đổi thư mục, mở dữ liệu và truyền xong.
    - B. 550 → 250 → 150 → 226, lần lượt báo tệp không có, đổi thư mục, mở dữ liệu và truyền xong. ✅
    - C. 550 → 200 → 425 → 221, lần lượt báo tệp không có, lệnh hợp lệ, lỗi mở dữ liệu và đóng phiên.
    - D. 450 → 250 → 150 → 426, lần lượt báo tệp đang bận, đổi thư mục, mở dữ liệu và truyền bị hủy.
    - *Giải thích:* Đáp án đúng: Đúng trình tự và đúng ý nghĩa của từng mã đáp ứng FTP trong tình huống.
- `[ĐẠI DIỆN]` (id:`aca5b1a4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** **FTP** khác **SFTP** về bảo mật và cổng kết nối thế nào?
  - A. FTP gửi rõ: điều khiển 21, dữ liệu 20 phía máy chủ khi active/cổng tạm khi passive; SFTP mã hóa qua SSH cổng 22. ✅
  - B. FTP mã hóa qua SSH cổng 22; SFTP gửi rõ: điều khiển 21, dữ liệu 20 phía máy chủ khi active/cổng tạm khi passive.
  - C. FTP và SFTP đều mã hóa qua SSH cổng 22 trên một kết nối, chỉ khác tên lệnh liệt kê thư mục từ xa của máy chủ.
  - D. FTP dùng UDP cổng 69 không mật khẩu; SFTP dùng TCP cổng 25, gửi tệp như thư điện tử qua máy chủ thư.
  - *Giải thích:* Đáp án đúng: Đúng: cổng 20 chỉ là cổng nguồn phía máy chủ trong FTP active; passive dùng cổng tạm do máy chủ mở.
- `[ĐẠI DIỆN]` (id:`bd14a972` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** FTP dùng hai kết nối TCP riêng cho điều khiển và dữ liệu. Mô tả nào đúng về các cổng trong hai chế độ Active và Passive?
  - A. Điều khiển dùng cổng 20; dữ liệu luôn dùng cổng 21 ở cả hai chế độ Active và Passive mặc định.
  - B. Điều khiển và dữ liệu cùng dùng cổng 21; cổng 20 chỉ dành cho đăng nhập ẩn danh.
  - C. Điều khiển dùng cổng 21; dữ liệu luôn đi từ cổng 20 của máy chủ trong mọi chế độ.
  - D. Điều khiển cổng 21; Active: máy chủ dùng cổng nguồn 20, Passive: cổng tạm của máy chủ. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Kênh điều khiển luôn tới cổng 21 của máy chủ; Active dùng cổng nguồn 20 phía máy chủ, còn Passive dùng cổng tạm do máy chủ thông báo.
  - `[MỞ RỘNG của bd14a972]` (id:`28ea8687` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một máy khách FTP nằm sau NAT không nhận được kết nối đến từ bên ngoài nhưng vẫn tải tệp thành công ở chế độ Passive. Cơ chế nào giải thích điều này?
    - A. Máy chủ mở kết nối dữ liệu từ cổng 20 tới cổng tạm mà máy khách đã thông báo qua lệnh PORT.
    - B. Máy khách mở cả kết nối điều khiển và kết nối dữ liệu tới cổng tạm do máy chủ thông báo qua PASV. ✅
    - C. Máy khách dùng chung kết nối điều khiển cổng 21 để truyền dữ liệu, nên không cần kết nối thứ hai.
    - D. Máy chủ gửi dữ liệu tới cổng 21 của máy khách sau khi máy khách đăng nhập bằng tài khoản ẩn danh.
    - *Giải thích:* Đáp án đúng: Đúng: cả hai kết nối TCP đều do máy khách chủ động khởi tạo.
- `[ĐẠI DIỆN]` (id:`d9988404` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Giao thức FTP sử dụng đồng thời hai kết nối TCP tách biệt tương ứng với hai cổng mặc định nào trên server (ở chế độ Active)?
  - A. Cổng 21 cho kênh điều khiển và cổng 20 cho kênh dữ liệu phía máy chủ. ✅
  - B. Cổng 80 cho kênh điều khiển và cổng 443 cho kênh dữ liệu phía máy chủ.
  - C. Cổng 22 cho kênh điều khiển và cổng 23 cho kênh dữ liệu phía máy chủ.
  - D. Cổng 53 cho kênh điều khiển và cổng 25 cho kênh dữ liệu phía máy chủ.
  - *Giải thích:* Đáp án đúng: Đúng: máy chủ dùng cổng 21 cho kênh điều khiển và cổng 20 làm cổng nguồn của kênh dữ liệu trong Active FTP.
  - `[MỞ RỘNG của d9988404]` (id:`d67c3559` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một client FTP ở chế độ Active đã đăng nhập và tải xong một tệp, sau đó tiếp tục gửi lệnh tải tệp thứ hai mà không đăng nhập lại. Mô tả nào đúng về hai kết nối TCP trong phiên này?
    - A. Client chủ động mở cả hai kết nối tới server, và cả hai kết nối cùng đóng sau mỗi tệp.
    - B. Server chủ động mở kết nối điều khiển tới client, còn client mở kết nối dữ liệu ngược lại.
    - C. Client mở kết nối điều khiển, server mở kết nối dữ liệu và đóng nó sau mỗi lần truyền tệp. ✅
    - D. Client mở kết nối dữ liệu trước, còn server chỉ mở kết nối điều khiển khi cần xác thực lại.
    - *Giải thích:* Đáp án đúng: Đúng vì kết nối điều khiển tồn tại suốt phiên, còn kết nối dữ liệu được tạo và đóng theo từng lần truyền.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t05__p1` (2 đại diện + 3 mở rộng)

FTP (File Transfer Protocol) chạy trên TCP và sử dụng **điều khiển ngoài băng (Out-of-band control)** bằng 2 kết nối TCP tách biệt: Kết nối Điều khiển (Control — cổng `21`, giữ suốt phiên đăng nhập) và Kết nối Dữ liệu (Data — mở mới cho mỗi lần truyền tệp/danh sách thư mục).

- `[ĐẠI DIỆN]` (id:`ca94f3f5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Vì sao FTP được gọi là dùng điều khiển ngoài băng (out-of-band control)?
  - A. Vì lệnh điều khiển gửi qua UDP, còn dữ liệu tệp gửi qua một cáp riêng.
  - B. Vì lệnh đi trên kết nối điều khiển riêng, tách khỏi kết nối truyền dữ liệu tệp. ✅
  - C. Vì FTP không cần kết nối điều khiển mà gửi lệnh lẫn trong dữ liệu tệp.
  - D. Vì dữ liệu tệp luôn đi qua cổng 20, kể cả khi dùng Passive FTP.
  - *Giải thích:* Đáp án đúng: Đúng: lệnh đi trên kết nối điều khiển riêng, còn nội dung tệp đi trên kết nối dữ liệu tách biệt.
  - `[MỞ RỘNG của ca94f3f5]` (id:`be6907d0` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một phiên FTP đang tải tệp lớn qua kết nối dữ liệu, người dùng vẫn gửi được lệnh ABOR để hủy tải mà không cần chèn lệnh vào luồng byte của tệp. Đặc điểm nào của FTP giải thích khả năng này?
    - A. Lệnh ABOR được mã hóa trong trường tùy chọn của các gói IP chứa dữ liệu tệp.
    - B. Kết nối dữ liệu tự động chuyển thành kết nối điều khiển khi việc tải kéo dài.
    - C. FTP duy trì một kết nối điều khiển TCP riêng, song song với kết nối dữ liệu. ✅
    - D. Máy chủ FTP thăm dò lệnh của người dùng bằng giao thức UDP trên cổng 21.
    - *Giải thích:* Đáp án đúng: Đúng: lệnh đi trên kết nối điều khiển TCP riêng, tách khỏi kết nối truyền dữ liệu.
  - `[MỞ RỘNG của ca94f3f5]` (id:`f4bc31f1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một client FTP đang nhận một tệp lớn qua kết nối dữ liệu, đồng thời vẫn duy trì một kết nối TCP riêng tới cổng 21 của server để gửi lệnh và nhận mã phản hồi. Cách tổ chức này được gọi là gì và có đặc điểm nào?
    - A. Điều khiển trong băng, vì lệnh và dữ liệu tệp cùng chia sẻ một kết nối TCP duy nhất.
    - B. Điều khiển ngoài băng, vì lệnh được nhúng trực tiếp vào đầu mỗi khối dữ liệu tệp.
    - C. Điều khiển ngoài băng, vì lệnh và dữ liệu tệp đi trên hai kết nối TCP riêng biệt. ✅
    - D. Điều khiển trong băng, vì server chỉ mở kết nối dữ liệu sau khi client xác thực xong.
    - *Giải thích:* Đáp án đúng: Đúng, lệnh và dữ liệu tệp được truyền trên hai kết nối TCP tách biệt.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:d9988404` — Giao thức FTP sử dụng đồng thời hai kết nối TCP tách biệt tương ứng với hai cổng mặc định nào trên server (ở chế độ Act…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d9988404]` `id:d67c3559` — Một client FTP ở chế độ Active đã đăng nhập và tải xong một tệp, sau đó tiếp tục gửi lệnh tải tệp thứ hai mà không đăng…

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t05__t1` (2 đại diện + 1 mở rộng)

Khẳng định cứng rằng FTP luôn dùng cổng 20 cho mọi chế độ — cổng 20 chỉ là cổng nguồn phía máy chủ trong **Active FTP**.

- `[ĐẠI DIỆN]` (id:`62db37d1` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Phát biểu nào sau đây **SAI** về việc sử dụng số hiệu cổng TCP `20` trong giao thức truyền tệp **FTP**?
  - A. Trong chế độ Active FTP, máy chủ dùng cổng nguồn `20` để chủ động mở kết nối dữ liệu tới cổng tạm của máy khách.
  - B. Trong chế độ Passive FTP, máy chủ mở một cổng tạm lớn hơn `1023` và thông báo qua mã `227` để máy khách kết nối tới.
  - C. Trong mọi chế độ hoạt động (cả Active lẫn Passive), máy chủ FTP luôn sử dụng cổng `20` để truyền dữ liệu tệp. ✅
  - D. Cổng `21` mới là cổng cố định phía máy chủ dùng cho kết nối điều khiển ở cả hai chế độ Active và Passive.
  - *Giải thích:* Đáp án đúng: Khẳng định FTP luôn dùng cổng 20 là SAI. Cổng 20 chỉ là cổng nguồn phía server trong Active FTP; ở Passive FTP, server dùng một cổng tạm (> 1023). | Khẳng định FTP luôn dùng cổng 20 là SAI. Cổng 20 chỉ là cổng nguồn phía server trong Active FTP; ở Passive FTP, server dùng một cổng tạm (> 1023).
  - `[MỞ RỘNG của 62db37d1]` (id:`82057b19` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Một bản ghi Wireshark khi tải tệp bằng Passive FTP cho thấy: kết nối điều khiển đi từ cổng $49152$ của máy khách tới cổng $21$ của máy chủ; máy chủ trả mã $227$ để báo cổng dữ liệu $5000$; sau đó máy khách mở kết nối dữ liệu từ cổng $49153$ tới cổng $5000$. Nhận định nào sau đây là SAI?
    - A. Cổng $21$ vẫn đảm nhiệm kết nối điều khiển, dù chế độ truyền dữ liệu là Passive FTP.
    - B. Trong phiên này, dữ liệu tệp không đi qua cổng $20$ phía máy chủ như ở Active FTP.
    - C. Máy khách là phía chủ động mở kết nối dữ liệu tới cổng tạm do máy chủ thông báo.
    - D. Cổng $5000$ chỉ là cổng dự phòng, còn dữ liệu thực tế vẫn bắt buộc qua cổng $20$. ✅
    - *Giải thích:* Đáp án đúng: Sai: cổng $5000$ chính là cổng dữ liệu thực tế; cổng $20$ không bắt buộc ở Passive FTP.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:aca5b1a4` — **FTP** khác **SFTP** về bảo mật và cổng kết nối thế nào?

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t05__p2` (1 đại diện + 2 mở rộng)

FTP là giao thức **có trạng thái (Stateful)** vì máy chủ phải lưu thư mục hiện hành và trạng thái xác thực của từng phiên.

- `[ĐẠI DIỆN]` (id:`df2fb761` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`, `p6`, `t2`])
  **Câu hỏi:** Nhận định nào mô tả ĐÚNG đặc điểm 'lưu trạng thái' (stateful) và tách kênh của giao thức FTP so với HTTP?
  - A. FTP giữ kết nối điều khiển riêng, nhớ đăng nhập và thư mục hiện hành; HTTP cơ bản không lưu trạng thái phiên. ✅
  - B. FTP không lưu trạng thái, mỗi lệnh phải xác thực lại; HTTP cơ bản nhớ thư mục làm việc của người dùng.
  - C. FTP gửi lệnh và tệp chung một kết nối cổng 21; HTTP cơ bản tách header và body thành hai kênh riêng.
  - D. FTP mở kết nối mới cho từng lệnh rồi quên phiên; HTTP cơ bản duy trì kênh điều khiển ngoài băng riêng.
  - *Giải thích:* Đáp án đúng: Đúng: FTP duy trì kênh điều khiển riêng và nhớ trạng thái đăng nhập cùng thư mục hiện hành, còn HTTP cơ bản là stateless.
  - `[MỞ RỘNG của df2fb761]` (id:`45e7e76f` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`, `p6`])
    **Câu hỏi:** Trong một phiên FTP, lệnh RETR được gửi trên một kết nối TCP, còn nội dung tệp lại truyền trên một kết nối TCP khác và kết nối này đóng sau khi truyền xong. Nhận định nào đúng về cách tổ chức này?
    - A. Đây là điều khiển trong băng vì lệnh và dữ liệu dùng chung cổng 21 trong suốt phiên làm việc.
    - B. Đây là cơ chế phi trạng thái vì đóng kết nối dữ liệu đồng nghĩa phiên đăng nhập cũng kết thúc.
    - C. Đây là điều khiển ngoài băng: kênh điều khiển riêng duy trì phiên, kênh dữ liệu riêng truyền tệp. ✅
    - D. Đây là cách HTTP cơ bản hoạt động vì header và body luôn đi trên hai kết nối TCP riêng biệt.
    - *Giải thích:* Đáp án đúng: Đúng: đây là đặc trưng điều khiển ngoài băng của FTP.
  - `[MỞ RỘNG của df2fb761]` (id:`680feb77` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`, `p6`, `t2`])
    **Câu hỏi:** Một người dùng đăng nhập FTP, chuyển tới thư mục /baocao rồi tải hai tệp liên tiếp mà không đăng nhập lại. Điều gì giải thích đúng nhất việc máy chủ vẫn biết thư mục hiện hành giữa hai lần tải?
    - A. Mỗi tệp được tải qua một kết nối dữ liệu mới nên máy chủ tự suy ra thư mục từ tên tệp.
    - B. Kết nối điều khiển được duy trì và máy chủ lưu trạng thái phiên như xác thực, thư mục hiện hành. ✅
    - C. Trình duyệt lưu cookie FTP rồi gửi kèm mọi lệnh để máy chủ khôi phục thư mục hiện hành.
    - D. Giao thức HTTP nền của FTP ghi nhớ phiên nên máy chủ không cần lưu trạng thái riêng.
    - *Giải thích:* Đáp án đúng: Đúng: trạng thái phiên được lưu gắn với kết nối điều khiển duy trì.

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t05__t2` (2 đại diện + 2 mở rộng)

Nhầm FTP là giao thức không trạng thái (Stateless) như HTTP — FTP phải nhớ trạng thái đăng nhập và thư mục hiện hành của từng phiên nên là **Stateful**.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:df2fb761` — Nhận định nào mô tả ĐÚNG đặc điểm 'lưu trạng thái' (stateful) và tách kênh của giao thức FTP so với HTTP?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của df2fb761]` `id:680feb77` — Một người dùng đăng nhập FTP, chuyển tới thư mục /baocao rồi tải hai tệp liên tiếp mà không đăng nhập lại. Điều gì giải…
- `[ĐẠI DIỆN]` (id:`f2e5c2e3` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** So sánh đặc tính lưu trạng thái giữa **FTP** và **HTTP cơ bản**, nhận định nào sau đây là **ĐÚNG**?
  - A. FTP là giao thức phi trạng thái (Stateless) nên phải gửi lại mật khẩu ở mọi lệnh tải tệp; HTTP cơ bản là giao thức có trạng thái.
  - B. Cả FTP và HTTP cơ bản đều là giao thức phi trạng thái (Stateless) và phải dùng Cookie để nhớ thư mục làm việc.
  - C. Cả FTP và HTTP cơ bản đều là giao thức có trạng thái (Stateful) duy trì sẵn trên hai kết nối TCP tách biệt.
  - D. FTP là giao thức có trạng thái (Stateful) vì server nhớ phiên đăng nhập và thư mục hiện hành; HTTP cơ bản là phi trạng thái (Stateless). ✅
  - *Giải thích:* Đáp án đúng: Khác với HTTP cơ bản (stateless), máy chủ FTP phải duy trì trạng thái cho từng phiên kết nối điều khiển (tài khoản đã xác thực, thư mục làm việc hiện tại) nên FTP là Stateful. | Khác với HTTP cơ bản (stateless), máy chủ FTP phải duy trì trạng thái cho từng phiên kết nối điều khiển (tài khoản đã xác thực, thư mục làm việc hiện tại) nên FTP là Stateful.
  - `[MỞ RỘNG của f2e5c2e3]` (id:`a804c158` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Một sinh viên đăng nhập FTP, chuyển tới thư mục /bai-tap rồi chỉ gõ lệnh tải file.txt mà vẫn tải đúng tệp trong thư mục đó. Trong khi đó, hai yêu cầu HTTP cơ bản liên tiếp tới cùng một web server, không dùng cookie, được xử lý độc lập. Giải thích nào sau đây là ĐÚNG?
    - A. FTP server nhớ phiên đăng nhập và thư mục hiện hành, còn HTTP cơ bản không tự nhớ yêu cầu trước đó. ✅
    - B. FTP server không nhớ phiên nên tự đoán thư mục từ tên tệp, còn HTTP cơ bản tự nhớ trang đã xem trước đó.
    - C. Cả FTP và HTTP cơ bản đều nhớ trạng thái phiên, nhưng HTTP cơ bản giấu thư mục hiện hành vì lý do bảo mật.
    - D. Cả FTP và HTTP cơ bản đều không nhớ trạng thái phiên, nhưng FTP dùng cookie để lưu thư mục hiện hành.
    - *Giải thích:* Đáp án đúng: Đúng: FTP nhớ phiên và thư mục hiện hành; HTTP cơ bản xử lý từng yêu cầu độc lập.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t05__p3` (3 đại diện + 6 mở rộng)

Phân biệt 2 chế độ dữ liệu: Trong **Active FTP**, máy chủ chủ động mở kết nối dữ liệu từ cổng `20` tới cổng của máy khách (dễ bị tường lửa/NAT phía client chặn); trong **Passive FTP (PASV)**, máy khách chủ động mở kết nối dữ liệu tới một cổng tạm do máy chủ thông báo (thân thiện với NAT/Firewall).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:0ad92457` — Trong Active FTP, kết nối TCP dữ liệu được thiết lập như thế nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 0ad92457]` `id:c3faded6` — Một máy khách FTP nằm sau tường lửa và không thể nhận kết nối TCP khởi tạo từ máy chủ. Để tải tệp, cơ chế nào là phù hợ…
- `[ĐẠI DIỆN]` (id:`905fee27` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Vì sao khi FTP client nằm sau NAT/Firewall gia đình và dùng chế độ FTP Active Mode thì việc truyền danh sách thư mục hoặc tệp dữ liệu thường bị lỗi, trong khi chuyển sang Passive Mode (PASV) lại hoạt động bình thường?
  - A. Active: máy chủ từ cổng 20 chủ động nối vào client nên bị NAT/Firewall chặn; Passive: client chủ động nối ra máy chủ. ✅
  - B. Active: FTP chuyển dữ liệu bằng UDP không tin cậy nên gói tin bị mất qua NAT; Passive: FTP chuyển sang TCP tin cậy để truyền dữ liệu.
  - C. Passive: FTP gộp điều khiển và dữ liệu vào duy nhất cổng 21 nên vượt NAT; Active: hai kênh tách riêng khiến tường lửa phía client chặn lại.
  - D. Active: mật khẩu không được gửi qua cổng 21 nên phiên bị ngắt sau đăng nhập; Passive: mật khẩu được gửi kèm trên kết nối dữ liệu tạm.
  - *Giải thích:* Đáp án đúng: Đúng: Active đảo chiều khởi tạo kết nối dữ liệu thành máy chủ → client, nên NAT/Firewall phía client thường chặn kết nối lạ đi vào; Passive để client chủ động mở kết nối ra nên được phép qua.
  - `[MỞ RỘNG của 905fee27]` (id:`0da8fc71` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Vì sao Passive FTP thường hoạt động tốt hơn Active FTP khi máy khách đứng sau NAT hoặc tường lửa?
    - A. Passive FTP dùng UDP không kết nối nên đi qua NAT/tường lửa mà không cần bắt tay TCP.
    - B. Máy chủ mở cổng dữ liệu tạm, thông báo cho máy khách chủ động kết nối ra tới cổng đó. ✅
    - C. Passive FTP tự mã hóa mật khẩu đăng nhập và tệp bằng TLS trên cổng 443 mặc định.
    - D. Passive FTP gửi toàn bộ dữ liệu tệp ngay trên kênh điều khiển TCP cổng 21.
    - *Giải thích:* Đáp án đúng: Đúng: kết nối dữ liệu do client chủ động mở ra ngoài tới cổng tạm của server nên thường được NAT/tường lửa cho qua, khác với kết nối vào trong Active FTP.
  - `[MỞ RỘNG của 905fee27]` (id:`3fa983fa` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Client gửi lệnh PASV và nhận phản hồi 227 Entering Passive Mode (203,0,113,10,195,80). Kết nối dữ liệu tiếp theo được thiết lập như thế nào?
    - A. Máy chủ từ cổng 20 chủ động kết nối tới cổng 50000 đang lắng nghe trên client để truyền dữ liệu.
    - B. Client chủ động kết nối tới cổng 21 của máy chủ, rồi dữ liệu được truyền chung trên kênh điều khiển.
    - C. Client chủ động kết nối tới địa chỉ 203.0.113.10, cổng 50000, nơi máy chủ đang chờ kết nối dữ liệu. ✅
    - D. Máy chủ từ cổng 21 chủ động kết nối tới cổng 19580 của client sau khi nhận lệnh truyền tệp.
    - *Giải thích:* Đáp án đúng: Đúng: cổng được tính bằng 195 × 256 + 80 = 50000 và client chủ động kết nối tới máy chủ.
  - `[MỞ RỘNG của 905fee27]` (id:`82d99267` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Một máy khách FTP đã đăng nhập qua cổng 21 và gửi lệnh PASV trước khi tải tệp. Máy chủ trả lời mã 227 kèm địa chỉ IP và một cổng tạm. Bước tiếp theo đúng nhất là gì?
    - A. Máy khách đóng kênh điều khiển và chờ máy chủ kết nối dữ liệu về cổng 20.
    - B. Máy chủ gửi tệp qua cổng 21, còn cổng tạm chỉ dùng để xác thực lại mật khẩu.
    - C. Máy khách mở kết nối TCP thứ hai tới cổng tạm đó để truyền dữ liệu tệp. ✅
    - D. Máy khách chuyển sang UDP tới cổng tạm vì kênh dữ liệu không cần TCP tin cậy.
    - *Giải thích:* Đáp án đúng: Đúng: máy khách chủ động kết nối tới cổng tạm mà máy chủ đã thông báo.
  - `[MỞ RỘNG của 905fee27]` (id:`9d7b31c8` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một nhân viên đăng nhập FTP thành công qua NAT nhưng lệnh LIST bị treo ở Active Mode, trong khi Passive Mode xem được thư mục. Nguyên nhân phù hợp nhất là gì?
    - A. Active Mode dùng UDP cho kênh dữ liệu nên NAT loại bỏ các gói tin danh sách thư mục, còn Passive Mode chuyển kênh dữ liệu sang TCP.
    - B. Ở Active Mode, máy chủ chủ động mở kết nối dữ liệu từ cổng 20 tới client và bị NAT/Firewall chặn; ở Passive Mode, client chủ động nối ra máy chủ. ✅
    - C. Ở Active Mode, client phải mở thêm kết nối điều khiển tới cổng 20 của máy chủ; ở Passive Mode, mọi lệnh và dữ liệu đều dùng chung cổng 21.
    - D. Passive Mode mã hóa toàn bộ phiên FTP nên NAT không kiểm tra được nội dung, còn Active Mode gửi dữ liệu dạng rõ nên bị tường lửa chặn.
    - *Giải thích:* Đáp án đúng: Đúng: điểm khác biệt cốt lõi là phía nào chủ động mở kết nối dữ liệu.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:bd14a972` — FTP dùng hai kết nối TCP riêng cho điều khiển và dữ liệu. Mô tả nào đúng về các cổng trong hai chế độ Active và Passive?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bd14a972]` `id:28ea8687` — Một máy khách FTP nằm sau NAT không nhận được kết nối đến từ bên ngoài nhưng vẫn tải tệp thành công ở chế độ Passive. C…

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t05__t3` (1 đại diện + 2 mở rộng)

Đảo chiều `RETR` và `STOR`: `RETR` là tải xuống từ máy chủ, còn `STOR` là tải lên máy chủ.

- `[ĐẠI DIỆN]` (id:`215b07b4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
  **Câu hỏi:** Một FTP client đã đăng nhập và muốn tải tệp report.txt từ server về máy của mình. Lệnh FTP nào thực hiện yêu cầu lấy tệp?
  - A. STOR report.txt.
  - B. RETR report.txt. ✅
  - C. QUIT report.txt.
  - D. USER report.txt.
  - *Giải thích:* Đáp án đúng: Đúng: RETR (Retrieve) yêu cầu server gửi bản sao tệp report.txt về cho client qua kênh dữ liệu.
  - `[MỞ RỘNG của 215b07b4]` (id:`0e9f893f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
    **Câu hỏi:** Sau khi đăng nhập FTP thành công, quản trị viên cần xóa hẳn tệp backup_old.zip đang lưu trên máy chủ FTP mà không tải tệp về máy khách. Lệnh nào client phải gửi qua kết nối điều khiển?
    - A. RETR backup_old.zip.
    - B. STOR backup_old.zip.
    - C. DELE backup_old.zip. ✅
    - D. APPE backup_old.zip.
    - *Giải thích:* Đáp án đúng: Đúng: DELE yêu cầu máy chủ xóa tệp được chỉ định.
  - `[MỞ RỘNG của 215b07b4]` (id:`a9349aea` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
    **Câu hỏi:** Trong giao thức FTP, lệnh nào được client gửi lên để tải một tệp TỪ máy khách LÊN máy chủ FTP?
    - A. STOR. ✅
    - B. RETR.
    - C. LIST.
    - D. PASS.
    - *Giải thích:* Đáp án đúng: Đúng: STOR (Store) yêu cầu máy chủ nhận và lưu tệp mà client gửi lên qua kết nối dữ liệu.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t05__p4` (1 đại diện + 2 mở rộng)

**Lệnh FTP cơ bản:** `USER` gửi tên đăng nhập, `PASS` gửi mật khẩu, `RETR` tải tệp từ máy chủ về máy khách, `STOR` tải tệp từ máy khách lên máy chủ, `LIST` yêu cầu danh sách thư mục và `QUIT` kết thúc phiên. Các lệnh này đi qua kết nối điều khiển; nội dung tệp hoặc danh sách thư mục được truyền qua kết nối dữ liệu.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:215b07b4` — Một FTP client đã đăng nhập và muốn tải tệp report.txt từ server về máy của mình. Lệnh FTP nào thực hiện yêu cầu lấy tệ…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 215b07b4]` `id:0e9f893f` — Sau khi đăng nhập FTP thành công, quản trị viên cần xóa hẳn tệp backup_old.zip đang lưu trên máy chủ FTP mà không tải t…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 215b07b4]` `id:a9349aea` — Trong giao thức FTP, lệnh nào được client gửi lên để tải một tệp TỪ máy khách LÊN máy chủ FTP?

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t05__t4` (1 đại diện + 1 mở rộng)

Mã `331` chỉ cho biết máy chủ đang yêu cầu mật khẩu; đăng nhập chỉ thành công khi nhận mã `230`.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:95f1b2d6` — Chuỗi mã đáp ứng FTP nào khớp trình tự: sẵn sàng → yêu cầu mật khẩu → đăng nhập thành công → mở kết nối dữ liệu → đóng…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 95f1b2d6]` `id:16db2977` — Một client FTP đã đăng nhập, yêu cầu tải tệp không tồn tại, đổi thư mục thành công, bắt đầu tải một tệp khác rồi kết th…

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t05__p5` (1 đại diện + 1 mở rộng)

**Cấu trúc dữ liệu và chế độ truyền mặc định:** FTP mặc định dùng cấu trúc **File** (`STRU F`) và chế độ **Stream** (`MODE S`). Các lựa chọn cấu trúc khác gồm **Record** (`STRU R`) và **Page** (`STRU P`); các chế độ truyền khác gồm **Block** (`MODE B`) và **Compressed** (`MODE C`).

- `[ĐẠI DIỆN]` (id:`3e4ac0e6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t5`])
  **Câu hỏi:** Giá trị mặc định của cấu trúc dữ liệu và chế độ truyền trong FTP lần lượt là gì?
  - A. Cấu trúc bản ghi và chế độ khối, chia tệp thành các bản ghi có tiêu đề riêng.
  - B. Cấu trúc trang và chế độ nén, chia tệp thành trang rồi nén trước khi truyền.
  - C. Cấu trúc tệp và chế độ luồng, truyền tệp như dòng byte liên tục. ✅
  - D. Cấu trúc bảng quan hệ và chế độ datagram, gửi từng hàng qua UDP.
  - *Giải thích:* Đáp án đúng: Đúng: mặc định FTP dùng cấu trúc tệp (File) và chế độ luồng (Stream), truyền tệp như một dòng byte liên tục trên kênh dữ liệu.
  - `[MỞ RỘNG của 3e4ac0e6]` (id:`2560b1cd` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t5`])
    **Câu hỏi:** Một ứng dụng FTP cần truyền dữ liệu sao cho bên nhận khôi phục được ranh giới từng bản ghi, đồng thời mỗi khối truyền có tiêu đề mô tả độ dài và cờ kết thúc. Cặp thiết lập nào phù hợp nhất?
    - A. STRU F và MODE S, gửi toàn bộ tệp như dòng byte liên tục không có tiêu đề khối.
    - B. STRU R và MODE B, tổ chức dữ liệu theo bản ghi và truyền thành khối có tiêu đề mô tả. ✅
    - C. STRU P và MODE C, chia tệp thành các trang độc lập rồi nén dữ liệu trước khi truyền.
    - D. STRU F và MODE C, giữ cấu trúc tệp thông thường nhưng nén dòng byte trong khi truyền.
    - *Giải thích:* Đáp án đúng: Đúng: Record structure kết hợp Block mode đáp ứng yêu cầu tiêu đề và ranh giới.

### `[t5]` Bẫy thi thường gặp — `mmt_ch5_t05__t5` (1 đại diện + 1 mở rộng)

Trộn lẫn hai nhóm lựa chọn của FTP: File/Record/Page là **cấu trúc dữ liệu**, còn Stream/Block/Compressed là **chế độ truyền**; mặc định là File và Stream.

- ↪ *(Xem đầy đủ tại `p5`)* `[ĐẠI DIỆN]` `id:3e4ac0e6` — Giá trị mặc định của cấu trúc dữ liệu và chế độ truyền trong FTP lần lượt là gì?
  - ↪ *(Xem đầy đủ tại `p5`)* `[MỞ RỘNG của 3e4ac0e6]` `id:2560b1cd` — Một ứng dụng FTP cần truyền dữ liệu sao cho bên nhận khôi phục được ranh giới từng bản ghi, đồng thời mỗi khối truyền c…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t05__p6` (1 đại diện + 2 mở rộng)

**Đối chiếu với HTTP:** HTTP cơ bản là giao thức **stateless** và dùng điều khiển **in-band**: dòng yêu cầu/đáp ứng, các header và phần body được gửi trong cùng một kết nối TCP, thay vì tách kênh điều khiển và kênh dữ liệu như FTP.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:df2fb761` — Nhận định nào mô tả ĐÚNG đặc điểm 'lưu trạng thái' (stateful) và tách kênh của giao thức FTP so với HTTP?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của df2fb761]` `id:45e7e76f` — Trong một phiên FTP, lệnh RETR được gửi trên một kết nối TCP, còn nội dung tệp lại truyền trên một kết nối TCP khác và…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của df2fb761]` `id:680feb77` — Một người dùng đăng nhập FTP, chuyển tới thư mục /baocao rồi tải hai tệp liên tiếp mà không đăng nhập lại. Điều gì giải…

---

## 2.6. DHCP

- **`topic_id`:** `mmt_ch5_t06` · **`topic` (tên chuẩn DB):** `DHCP` · **Blocks:** 15

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t06__f1` (4 đại diện + 8 mở rộng)

**Ghi nhớ DHCP:** Giao vận `UDP 67/68` | Quy trình `D-O-R-A` | Cấp: `IP + Mask + Gateway + DNS`.

**Mốc gia hạn Lease:** $T_1 = 0{,}5 \times \text{Lease}$ (Unicast) $\rightarrow$ $T_2 = 0{,}875 \times \text{Lease}$ (Broadcast) $\rightarrow$ Hết hạn (làm lại DORA).

**Discover:** MAC đích `FF:FF:FF:FF:FF:FF` | **RARP:** tầng 2, trong LAN | **BOOTP:** UDP/relay, cấp tĩnh | **DHCP:** cấp động theo lease.

- `[ĐẠI DIỆN]` (id:`213f3058` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
  **Câu hỏi:** Quy trình cấp phát địa chỉ IP động chuẩn của giao thức **DHCP** (4 bước DORA) diễn ra theo đúng thứ tự nào và dùng giao thức vận chuyển nào?
  - A. Discover → Offer → Request → ACK, trên UDP cổng 67 phía server và 68 phía client. ✅
  - B. Discover → Request → Offer → ACK, trên UDP cổng 67 phía server và 68 phía client.
  - C. Offer → Discover → Request → ACK, trên TCP cổng 67 phía server và 68 phía client.
  - D. Discover → Offer → ACK → Request, trên UDP cổng 68 phía server và 67 phía client.
  - *Giải thích:* Đáp án đúng: Đúng vì DORA là Discover, Offer, Request rồi ACK; DHCP chạy trên UDP với cổng $67$ ở phía server và cổng $68$ ở phía client.
  - `[MỞ RỘNG của 213f3058]` (id:`d1ddeb1f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Quy trình 4 bước chuẩn (DORA) khi một máy khách xin cấp phát địa chỉ IP động từ máy chủ DHCP diễn ra theo thứ tự nào?
    - A. Discover → Offer → Request → Acknowledge. ✅
    - B. Offer → Discover → Acknowledge → Request.
    - C. Request → Discover → Offer → Acknowledge.
    - D. SYN → SYN-ACK → ACK → Discover.
    - *Giải thích:* Đáp án đúng: Đúng: Client gửi Discover để tìm server, nhận Offer chứa IP đề nghị, gửi Request để chọn IP đó, rồi server xác nhận bằng Acknowledge kèm thời hạn thuê.
  - `[MỞ RỘNG của 213f3058]` (id:`d6a97c2a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một laptop vừa kết nối vào mạng và chưa có địa chỉ IPv4. Gói DHCP Discover đầu tiên của nó được gửi như thế nào?
    - A. Unicast từ địa chỉ đã thuê, cổng UDP 68 tới cổng UDP 67 của máy chủ.
    - B. Broadcast từ 0.0.0.0, cổng UDP 68 tới 255.255.255.255, cổng UDP 67. ✅
    - C. Multicast từ 224.0.0.1, cổng UDP 67 tới cổng UDP 68 của máy chủ DHCP.
    - D. Broadcast từ 255.255.255.255, cổng UDP 67 tới 0.0.0.0, cổng UDP 68.
    - *Giải thích:* Đáp án đúng: Đúng vì đây là địa chỉ nguồn, địa chỉ đích broadcast và cặp cổng UDP chuẩn của DHCP Discover.
  - `[MỞ RỘNG của 213f3058]` (id:`db1907a3` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một máy trạm vừa khởi động, chưa được cấp địa chỉ IP và chưa biết địa chỉ của DHCP server. Trong gói DHCP Discover đầu tiên, địa chỉ IP nguồn và IP đích thường được đặt như thế nào?
    - A. IP nguồn là 127.0.0.1, IP đích là địa chỉ IP của máy trạm dự kiến được cấp.
    - B. IP nguồn là 0.0.0.0, IP đích là địa chỉ broadcast 255.255.255.255 trong mạng LAN. ✅
    - C. IP nguồn là địa chỉ MAC của máy trạm, IP đích là địa chỉ unicast của DHCP server.
    - D. IP nguồn là địa chỉ gateway mặc định, IP đích là địa chỉ broadcast của mạng con đích.
    - *Giải thích:* Đáp án đúng: Đúng: 0.0.0.0 biểu thị client chưa có IP, còn 255.255.255.255 là broadcast giới hạn.
- `[ĐẠI DIỆN]` (id:`79c5e8b9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Ngoài địa chỉ IP và Subnet Mask, máy chủ DHCP thường tự động cấp thêm những thông số mạng thiết yếu nào cho máy khách?
  - A. Địa chỉ Default Gateway mặc định và địa chỉ máy chủ DNS. ✅
  - B. Địa chỉ MAC của card mạng và địa chỉ máy chủ DHCP dự phòng.
  - C. Tên miền nội bộ mặc định và mật khẩu đăng nhập của người dùng.
  - D. Bảng định tuyến OSPF toàn cầu và địa chỉ các router lân cận.
  - *Giải thích:* Đáp án đúng: Đúng vì bộ bốn thông số cơ bản của DHCP gồm IP, Subnet Mask, Default Gateway để đi ra ngoài mạng con và địa chỉ DNS để phân giải tên miền.
  - `[MỞ RỘNG của 79c5e8b9]` (id:`0c1b5f03` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Ngoài cấu hình IP cơ bản, quản trị viên muốn các máy khách tự đồng bộ đồng hồ hệ thống và tự bổ sung hậu tố khi tra cứu tên máy trong mạng nội bộ. Cặp thông số nào có thể được cấp qua tùy chọn DHCP để đáp ứng hai nhu cầu này?
    - A. Địa chỉ máy chủ NTP và hậu tố tên miền tìm kiếm DNS. ✅
    - B. Địa chỉ máy chủ DHCP dự phòng và mật khẩu quản trị mạng.
    - C. Bảng định tuyến OSPF toàn mạng và địa chỉ các router kề.
    - D. Địa chỉ MAC của Default Gateway và khóa mã hóa của Wi-Fi.
    - *Giải thích:* Đáp án đúng: Đúng: NTP phục vụ đồng bộ thời gian, còn hậu tố tìm kiếm DNS giúp hoàn thiện tên máy nội bộ khi tra cứu.
  - `[MỞ RỘNG của 79c5e8b9]` (id:`7dc0be0e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một máy trạm nhận được địa chỉ IP và Subnet Mask qua DHCP, truy cập được các máy cùng mạng LAN nhưng không mở được trang web bằng tên miền và không gửi được gói tin ra mạng ngoài. Hai thông số DHCP nào nhiều khả năng đang bị thiếu hoặc cấu hình sai?
    - A. Địa chỉ MAC của máy trạm và địa chỉ IP của máy chủ DHCP.
    - B. Địa chỉ Default Gateway và địa chỉ máy chủ DNS của mạng. ✅
    - C. Địa chỉ Broadcast của mạng LAN và tên miền nội bộ mặc định.
    - D. Địa chỉ máy chủ NTP của hệ thống và thời gian thuê địa chỉ IP.
    - *Giải thích:* Đáp án đúng: Đúng: Gateway dùng để chuyển gói tin ra ngoài mạng LAN, DNS dùng để phân giải tên miền thành địa chỉ IP.
- `[ĐẠI DIỆN]` (id:`bea637c7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p5`])
  **Câu hỏi:** Theo tiến trình phát triển giao thức cấp phát cấu hình mạng, vì sao **BOOTP** ra đời để khắc phục nhược điểm lớn nhất của **RARP**, và **DHCP** tiếp tục cải tiến gì so với BOOTP?
  - A. BOOTP ở tầng 2 không qua router; RARP qua UDP/relay nhưng cấp tĩnh; DHCP thêm cấp động theo lease.
  - B. RARP qua UDP/relay nhưng cấp tĩnh; BOOTP ở tầng 2 không qua router; DHCP thêm cấp động theo lease.
  - C. RARP ở tầng 2 không qua router; BOOTP qua UDP/relay và cấp động; DHCP quay lại cấp tĩnh cố định.
  - D. RARP ở tầng 2 không qua router; BOOTP qua UDP/relay nhưng cấp tĩnh; DHCP thêm cấp động theo lease. ✅
  - *Giải thích:* Đáp án đúng: Đúng: RARP bị giới hạn trong mạng LAN vì hoạt động ở tầng 2, BOOTP dùng UDP/relay để qua router nhưng vẫn cấp tĩnh, và DHCP bổ sung cấp phát động theo lease.
  - `[MỞ RỘNG của bea637c7]` (id:`1225c06b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một hệ thống gồm nhiều LAN nối qua router nhưng chỉ đặt một máy chủ cấp cấu hình ở LAN trung tâm. Vì sao RARP không đáp ứng được yêu cầu này, trong khi BOOTP và DHCP có thể đáp ứng nhờ cơ chế chuyển tiếp?
    - A. RARP dùng UDP broadcast nên bị router chặn; BOOTP và DHCP dùng TCP unicast nên tự đi qua mọi router mà không cần relay agent hỗ trợ.
    - B. RARP hoạt động ở tầng liên kết với khung broadcast trong LAN; BOOTP và DHCP dùng UDP cùng relay agent để chuyển yêu cầu qua router. ✅
    - C. RARP chỉ cấp địa chỉ MAC cho máy trạm; BOOTP và DHCP dùng giao thức định tuyến động để router tự chuyển yêu cầu tới máy chủ.
    - D. RARP yêu cầu máy trạm đã có IP tĩnh từ trước; BOOTP và DHCP dùng ARP request qua router để tìm máy chủ cấp cấu hình ở mạng khác.
    - *Giải thích:* Đáp án đúng: Đúng vì RARP bị giới hạn trong LAN, còn BOOTP và DHCP dùng UDP với relay agent để qua router.
  - `[MỞ RỘNG của bea637c7]` (id:`25930587` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một phòng máy thường xuyên thay đổi số lượng máy hoạt động. Quản trị viên muốn địa chỉ IP được thu hồi khi hết hạn để cấp cho máy khác, đồng thời máy trạm tự động nhận gateway và DNS. Nhận định nào đúng về ba giao thức?
    - A. RARP cấp động theo lease kèm gateway và DNS; BOOTP chỉ ánh xạ MAC sang IP; DHCP chỉ bổ sung tên máy chủ khởi động qua mạng.
    - B. BOOTP cấp động theo lease kèm gateway và DNS; RARP ánh xạ tĩnh MAC sang IP; DHCP quay lại ánh xạ tĩnh cho từng máy trạm.
    - C. RARP chỉ ánh xạ MAC sang IP; BOOTP bổ sung thông số cấu hình nhưng chủ yếu tĩnh; DHCP cấp từ pool theo lease kèm gateway, DNS. ✅
    - D. DHCP chỉ ánh xạ MAC sang IP; RARP bổ sung thông số cấu hình tĩnh; BOOTP cấp từ pool theo lease kèm gateway và DNS đầy đủ.
    - *Giải thích:* Đáp án đúng: Đúng vì DHCP bổ sung cấp phát động theo lease so với BOOTP và đầy đủ thông số hơn RARP.
- `[ĐẠI DIỆN]` (id:`c1fbba9a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Giao thức DHCP hoạt động ở tầng ứng dụng nhưng sử dụng giao thức tầng giao vận nào và cặp số cổng nào?
  - A. UDP, cổng 67 (Server) và cổng 68 (Client). ✅
  - B. TCP, cổng 80 và cổng 443 cho dịch vụ web.
  - C. TCP, cổng 20 và cổng 21 cho dịch vụ FTP.
  - D. UDP, cổng 53 cho dịch vụ phân giải DNS.
  - *Giải thích:* Đáp án đúng: Đúng: DHCP chạy trên UDP vì client chưa có IP để thiết lập kết nối TCP, với server dùng cổng 67 và client dùng cổng 68.
  - `[MỞ RỘNG của c1fbba9a]` (id:`4a73d6f3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Trong thông điệp DHCP Offer, trường nào trong header DHCP chứa địa chỉ IP mà máy chủ đề nghị cấp cho máy khách?
    - A. Trường ciaddr, chứa địa chỉ IP hiện tại của máy khách.
    - B. Trường yiaddr, chứa địa chỉ IP đề nghị cấp cho máy khách. ✅
    - C. Trường siaddr, chứa địa chỉ IP của máy chủ cấp phát DHCP.
    - D. Trường giaddr, chứa địa chỉ IP của bộ chuyển tiếp DHCP.
    - *Giải thích:* Đáp án đúng: Đúng, yiaddr chứa địa chỉ IP máy chủ đề nghị cấp cho máy khách.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t06__p1` (5 đại diện + 6 mở rộng)

DHCPv4 (Dynamic Host Configuration Protocol) chạy ở tầng Ứng dụng trên nền **UDP (Server cổng 67, Client cổng 68)**, giúp tự động cấp phát 4 thông số mạng thiết yếu: Địa chỉ IP, Mặt nạ mạng con (Subnet Mask), Cổng mặc định (Default Gateway) và Máy chủ DNS.

- `[ĐẠI DIỆN]` (id:`48566f27` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Giao thức nào tự động cấp địa chỉ IP, mặt nạ mạng, cổng mặc định và máy chủ DNS cho máy trạm mới vào mạng?
  - A. `ARP` — ánh xạ địa chỉ IPv4 thành địa chỉ MAC trong mạng cục bộ.
  - B. `DHCP` — cấp cấu hình mạng động cho máy khách khi kết nối. ✅
  - C. `DNS` — phân giải tên miền thành địa chỉ IP và tra bản ghi dịch vụ.
  - D. `FTP` — truyền tệp giữa máy khách và máy chủ qua hai kết nối TCP.
  - *Giải thích:* Đáp án đúng: Đúng vì DHCP cấp phát động bộ thông số gồm địa chỉ IP, Subnet Mask, Default Gateway và máy chủ DNS cho máy khách.
  - `[MỞ RỘNG của 48566f27]` (id:`097987ec` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một máy tính xách tay vừa cắm cáp vào mạng phòng thí nghiệm đã tự nhận địa chỉ IP, mặt nạ mạng, cổng mặc định và máy chủ DNS mà không cần nhập thủ công. Cơ chế nào đã cung cấp các thông tin này?
    - A. NAT — dịch địa chỉ IP riêng thành địa chỉ IP công cộng khi ra Internet.
    - B. ICMP — gửi thông báo lỗi và thông tin điều khiển giữa các thiết bị mạng.
    - C. DHCP — cấp phát động cấu hình mạng cho máy khách khi tham gia mạng. ✅
    - D. SNMP — giám sát và quản lý trạng thái của các thiết bị trong hệ thống mạng.
    - *Giải thích:* Đáp án đúng: Đúng, DHCP cấp động địa chỉ IP và các tham số cấu hình mạng.
  - `[MỞ RỘNG của 48566f27]` (id:`5b6f3c13` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Quản trị viên muốn đổi máy chủ DNS cho toàn bộ máy trạm trong một mạng LAN mà không sửa cấu hình trên từng máy. Cách nào giúp các máy nhận thông tin DNS mới khi gia hạn cấu hình mạng?
    - A. Thêm địa chỉ DNS mới vào bảng ARP của bộ chuyển mạch trong mạng LAN.
    - B. Cập nhật tùy chọn máy chủ DNS trên máy chủ cấp cấu hình động của mạng. ✅
    - C. Tạo thêm bản ghi MX trong vùng DNS để chỉ định máy chủ thư điện tử mới.
    - D. Thay đổi địa chỉ cổng mặc định trong bảng định tuyến của bộ định tuyến.
    - *Giải thích:* Đáp án đúng: Đúng, tùy chọn DNS của DHCP được gửi kèm cấu hình cấp cho máy khách.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:79c5e8b9` — Ngoài địa chỉ IP và Subnet Mask, máy chủ DHCP thường tự động cấp thêm những thông số mạng thiết yếu nào cho máy khách?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 79c5e8b9]` `id:0c1b5f03` — Ngoài cấu hình IP cơ bản, quản trị viên muốn các máy khách tự đồng bộ đồng hồ hệ thống và tự bổ sung hậu tố khi tra cứu…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 79c5e8b9]` `id:7dc0be0e` — Một máy trạm nhận được địa chỉ IP và Subnet Mask qua DHCP, truy cập được các máy cùng mạng LAN nhưng không mở được tran…
- `[ĐẠI DIỆN]` (id:`8e1a6705` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
  **Câu hỏi:** Giao thức DHCPv4 phải chạy trên UDP (cổng 67/68) thay vì TCP chủ yếu vì lý do nào?
  - A. Client chưa có IP nên không thể thiết lập bắt tay 3 bước TCP trước khi xin cấu hình. ✅
  - B. UDP có khả năng mã hóa mạnh hơn TCP đối với dữ liệu địa chỉ mạng.
  - C. TCP không hỗ trợ truyền các gói tin có kích thước nhỏ dưới 1000 byte.
  - D. Router mặc định chỉ chuyển tiếp được gói UDP mà chặn toàn bộ gói TCP.
  - *Giải thích:* Đáp án đúng: Đúng: TCP cần kết nối unicast giữa hai địa chỉ IP xác định, trong khi client DHCP chưa có IP nên phải gửi broadcast bằng UDP để tìm server.
  - `[MỞ RỘNG của 8e1a6705]` (id:`e10938be` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
    **Câu hỏi:** Một máy mới khởi động, chưa có địa chỉ IPv4, gửi bản tin DHCP Discover trong mạng LAN. Bộ thông số IP và cổng UDP nào đúng cho gói tin này?
    - A. IP nguồn 0.0.0.0, cổng 67; IP đích 255.255.255.255, cổng 68.
    - B. IP nguồn 255.255.255.255, cổng 68; IP đích 0.0.0.0, cổng 67.
    - C. IP nguồn 0.0.0.0, cổng 68; IP đích 255.255.255.255, cổng 67. ✅
    - D. IP nguồn 0.0.0.0, cổng 68; IP đích 192.168.0.255, cổng 67.
    - *Giải thích:* Đáp án đúng: Đúng vì client chưa có IP, phải broadcast từ cổng 68 tới cổng 67 của server.
- `[ĐẠI DIỆN]` (id:`b44122ef` · diff:`easy` · type:`scenario_cli` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Máy Windows tự nhận địa chỉ 169.254.23.7 với mặt nạ /16 và không vào được mạng nội bộ. Địa chỉ này cho biết điều gì?
  - A. Máy đã nhận địa chỉ từ DHCP nhưng máy chủ DHCP cấp nhầm dải địa chỉ của mạng khác
  - B. Máy không liên lạc được với máy chủ DHCP nên tự gán địa chỉ link-local để dùng tạm ✅
  - C. Máy đang dùng địa chỉ công cộng của nhà mạng và chỉ cần đổi lại cổng mặc định là xong
  - D. Máy bị trùng địa chỉ IP với một máy khác nên hệ điều hành chuyển sang dải dự phòng
  - *Giải thích:* Đáp án đúng: Đúng: 169.254.0.0/16 là dải link-local (APIPA): máy tự gán khi không nhận được cấp phát DHCP. Cần kiểm tra kết nối tới máy chủ DHCP, dịch vụ DHCP và cấu hình cổng switch/VLAN của máy.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c1fbba9a` — Giao thức DHCP hoạt động ở tầng ứng dụng nhưng sử dụng giao thức tầng giao vận nào và cặp số cổng nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c1fbba9a]` `id:4a73d6f3` — Trong thông điệp DHCP Offer, trường nào trong header DHCP chứa địa chỉ IP mà máy chủ đề nghị cấp cho máy khách?

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t06__t1` (1 đại diện + 1 mở rộng)

Nhầm DHCP chạy trên TCP — vì máy khách mới vào mạng chưa có địa chỉ IP nên không thể bắt tay 3 bước TCP, bắt buộc phải dùng UDP Broadcast.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:8e1a6705` — Giao thức DHCPv4 phải chạy trên UDP (cổng 67/68) thay vì TCP chủ yếu vì lý do nào?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 8e1a6705]` `id:e10938be` — Một máy mới khởi động, chưa có địa chỉ IPv4, gửi bản tin DHCP Discover trong mạng LAN. Bộ thông số IP và cổng UDP nào đ…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t06__p2` (2 đại diện + 5 mở rộng)

Chu trình cấp phát 4 bước **DORA** (Client chưa có IP nên dùng nguồn `0.0.0.0`, đích quảng bá `255.255.255.255`): (1) **Discover** (Client tìm server), (2) **Offer** (Server đề nghị IP), (3) **Request** (Client xin nhận IP đã chọn), (4) **ACK** (Server xác nhận cấp phát kèm thời hạn thuê Lease Time).

- `[ĐẠI DIỆN]` (id:`02c8a554` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `p4`])
  **Câu hỏi:** Cơ chế chuyển đổi trong gói tin DHCP khi máy trạm mới khởi động chưa có địa chỉ IP để tìm kiếm DHCP Server (`DHCP Discover`) được gửi như thế nào?
  - A. Broadcast tầng 3 (`255.255.255.255` → `0.0.0.0`) và tầng 2 (`FF:FF:FF:FF:FF:FF`).
  - B. Broadcast tầng 3 (`0.0.0.0` → `255.255.255.255`) và tầng 2 (`FF:FF:FF:FF:FF:FF`). ✅
  - C. Unicast tầng 3 (`0.0.0.0` → gateway) và broadcast tầng 2 (`FF:FF:FF:FF:FF:FF`).
  - D. Broadcast tầng 3 (`0.0.0.0` → `255.255.255.255`) và unicast tầng 2 tới gateway.
  - *Giải thích:* Đáp án đúng: Đúng vì máy khách chưa được cấp IP nên dùng nguồn $0.0.0.0$, gửi quảng bá tới $255.255.255.255$ và dùng địa chỉ MAC quảng bá $FF:FF:FF:FF:FF:FF$ để mọi máy trong mạng cục bộ đều nhận được.
  - `[MỞ RỘNG của 02c8a554]` (id:`9e99547d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p4`])
    **Câu hỏi:** Một máy trạm mới khởi động, chưa được cấp địa chỉ IP, gửi DHCPDISCOVER trong LAN. Ở khung Ethernet mang gói này, địa chỉ MAC đích và trường chaddr trong thông điệp DHCP lần lượt là gì?
    - A. MAC đích là MAC của máy trạm; chaddr là FF:FF:FF:FF:FF:FF.
    - B. MAC đích là 00:00:00:00:00:00; chaddr là MAC của máy chủ DHCP.
    - C. MAC đích là FF:FF:FF:FF:FF:FF; chaddr là MAC của máy trạm. ✅
    - D. MAC đích là MAC của máy chủ DHCP; chaddr là 00:00:00:00:00:00.
    - *Giải thích:* Đáp án đúng: Đúng vì DHCPDISCOVER được phát quảng bá tới mọi máy trong LAN, đồng thời chaddr mang MAC của máy trạm gửi yêu cầu.
  - `[MỞ RỘNG của 02c8a554]` (id:`a4338333` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Vì sao bản tin đầu tiên (DHCP Discover) do máy khách gửi đi phải sử dụng địa chỉ IP nguồn 0.0.0.0 và địa chỉ đích quảng bá 255.255.255.255?
    - A. Vì client chưa có IP riêng và chưa biết IP của DHCP server. ✅
    - B. Vì Ethernet chỉ cho phép broadcast khi client chưa có địa chỉ MAC.
    - C. Vì 0.0.0.0 là địa chỉ mặc định của DNS server trong mạng nội bộ.
    - D. Vì DHCP phải gửi Discover qua Internet tới máy chủ Root để xin IP.
    - *Giải thích:* Đáp án đúng: Đúng: Client chưa được cấp IP nên dùng 0.0.0.0 làm nguồn, đồng thời chưa biết DHCP server ở đâu nên phát broadcast tới 255.255.255.255 trong mạng LAN.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:213f3058` — Quy trình cấp phát địa chỉ IP động chuẩn của giao thức **DHCP** (4 bước DORA) diễn ra theo đúng thứ tự nào và dùng giao…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 213f3058]` `id:d1ddeb1f` — Quy trình 4 bước chuẩn (DORA) khi một máy khách xin cấp phát địa chỉ IP động từ máy chủ DHCP diễn ra theo thứ tự nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 213f3058]` `id:d6a97c2a` — Một laptop vừa kết nối vào mạng và chưa có địa chỉ IPv4. Gói DHCP Discover đầu tiên của nó được gửi như thế nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 213f3058]` `id:db1907a3` — Một máy trạm vừa khởi động, chưa được cấp địa chỉ IP và chưa biết địa chỉ của DHCP server. Trong gói DHCP Discover đầu…

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t06__t2` (1 đại diện + 1 mở rộng)

Đảo nhầm cổng Server (`67`) với cổng Client (`68`) trong DHCP, hoặc quên rằng máy chủ DHCP khác mạng con cần có DHCP Relay Agent.

- `[ĐẠI DIỆN]` (id:`720d3c82` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Khi một máy trạm mới khởi động gửi bản tin `DHCPDISCOVER` và nhận lại `DHCPOFFER` trong mạng LAN, cặp **(Cổng nguồn, Cổng đích)** UDP của hai bản tin này lần lượt là gì?
  - A. Discover: nguồn `67`, đích `68`; Offer: nguồn `68`, đích `67`.
  - B. Discover: nguồn `68`, đích `67`; Offer: nguồn `67`, đích `68`. ✅
  - C. Discover: nguồn `67`, đích `67`; Offer: nguồn `68`, đích `68`.
  - D. Discover: nguồn `53`, đích `67`; Offer: nguồn `67`, đích `53`.
  - *Giải thích:* Đáp án đúng: Server DHCP luôn dùng cổng UDP 67, Client luôn dùng cổng UDP 68. Do đó Discover/Request (Client → Server) có Src=68, Dst=67; Offer/ACK (Server → Client) có Src=67, Dst=68. | Server DHCP luôn dùng cổng UDP 67, Client luôn dùng cổng UDP 68. Do đó Discover/Request (Client → Server) có Src=68, Dst=67; Offer/ACK (Server → Client) có Src=67, Dst=68.
  - `[MỞ RỘNG của 720d3c82]` (id:`fe3f7c86` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Trong Wireshark, bạn bắt được một gói UDP có cổng nguồn $67$ và cổng đích $68$ trong quá trình cấp địa chỉ IP. Gói này đang đi theo chiều nào và có thể là bản tin DHCP nào?
    - A. Từ máy khách tới máy chủ; có thể là `DHCPDISCOVER` hoặc `DHCPREQUEST`.
    - B. Từ máy chủ tới máy khách; có thể là `DHCPOFFER` hoặc `DHCPACK`. ✅
    - C. Từ máy khách tới máy chủ; có thể là `DHCPOFFER` hoặc `DHCPACK`.
    - D. Từ máy chủ tới máy khách; có thể là `DHCPDISCOVER` hoặc `DHCPREQUEST`.
    - *Giải thích:* Đáp án đúng: Đúng: nguồn $67$ là máy chủ, đích $68$ là máy khách.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t06__p3` (1 đại diện + 2 mở rộng)

Nếu máy chủ DHCP nằm ở mạng con khác, Router biên đóng vai trò **DHCP Relay Agent** chuyển tiếp bản tin quảng bá Discover/Request thành gói Unicast gửi thẳng tới DHCP Server (vì mặc định Router chặn Broadcast).

- `[ĐẠI DIỆN]` (id:`5e4c4c83` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Khi máy chủ **DHCP Server** được đặt ở một mạng con (subnet) khác với các máy khách, thành phần nào trên Router biên giúp máy khách vẫn nhận được địa chỉ IP động và cơ chế hoạt động là gì?
  - A. DHCP Relay Agent; chuyển tiếp gói Broadcast Discover/Request thành gói Unicast gửi thẳng tới DHCP Server. ✅
  - B. ARP Proxy; tự động cấp phát trực tiếp địa chỉ IP tĩnh cho mọi máy khách mà không cần liên hệ DHCP Server.
  - C. DNS Resolver; đổi gói DHCP Discover thành truy vấn DNS qua TCP cổng 53 để xin địa chỉ IP từ mạng khác.
  - D. NAT Gateway; chuyển gói DHCP Broadcast thành gói Multicast phát tràn qua mọi router trên Internet.
  - *Giải thích:* Đáp án đúng: Mặc định Router chặn gói Broadcast (255.255.255.255). Để máy khách xin được IP từ DHCP Server nằm ở subnet khác, Router biên bật DHCP Relay Agent để chuyển tiếp yêu cầu dưới dạng Unicast (ghi kèm trường giaddr). | Mặc định Router chặn gói Broadcast (255.255.255.255). Để máy khách xin được IP từ DHCP Server nằm ở subnet khác, Router biên bật DHCP Relay Agent để chuyển tiếp yêu cầu dưới dạng Unicast (ghi kèm trường giaddr).
  - `[MỞ RỘNG của 5e4c4c83]` (id:`bf8a7780` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một trường đại học dùng một DHCP Server tập trung cho nhiều VLAN. Máy ở VLAN 20 gửi DHCPDISCOVER dạng broadcast, router không chuyển broadcast sang VLAN khác, nhưng máy vẫn nhận IP thuộc đúng pool của VLAN 20. Điều gì giải thích đúng nhất?
    - A. Router tự cấp địa chỉ từ một pool cục bộ của VLAN 20, rồi đồng bộ thông tin thuê IP về DHCP Server tập trung sau đó.
    - B. DHCP Server nhận trực tiếp broadcast xuyên VLAN, rồi dựa vào địa chỉ MAC của máy để suy ra pool IP dành cho VLAN 20.
    - C. Relay Agent trên router chuyển yêu cầu thành unicast tới DHCP Server và ghi $giaddr$ là IP cổng VLAN 20 để chọn đúng pool. ✅
    - D. Máy khách tự đổi broadcast thành multicast định tuyến được, giúp DHCP Server nhận yêu cầu và tự xác định VLAN nguồn ban đầu.
    - *Giải thích:* Đáp án đúng: Đúng: Relay Agent unicast yêu cầu tới server và dùng $giaddr$ để chỉ ra subnet/VLAN nguồn.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 213f3058]` (id:`2d0d4d15` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Mạng con của máy trạm không có máy chủ DHCP, nên một DHCP Relay Agent chuyển tiếp bản tin DHCPDISCOVER sang mạng khác. Trường nào trong gói DHCP giúp máy chủ chọn đúng dải địa chỉ cho mạng con của máy trạm?
    - A. Trường chaddr, vì trường này chứa địa chỉ IP của giao diện Relay Agent hướng về máy trạm.
    - B. Trường xid, vì trường này mã hóa địa chỉ của mạng con nơi máy trạm đang kết nối.
    - C. Trường giaddr, vì Relay Agent ghi vào đó địa chỉ IP của giao diện hướng về máy trạm. ✅
    - D. Trường yiaddr, vì máy trạm tự ghi trước địa chỉ IP mà nó mong muốn được cấp phát.
    - *Giải thích:* Đáp án đúng: Đúng: giaddr cho biết địa chỉ giao diện của Relay Agent phía mạng con máy trạm.

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t06__t3` (1 đại diện + 1 mở rộng)

Nhầm `FF:FF:FF:FF:FF:FF` là địa chỉ IP quảng bá; đây là địa chỉ MAC đích, còn IP đích của DHCP Discover là `255.255.255.255`.

- `[ĐẠI DIỆN]` (id:`0d5b8b96` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t3`])
  **Câu hỏi:** Khi phân tích gói tin `DHCPDISCOVER` trên Wireshark, hai địa chỉ quảng bá `FF:FF:FF:FF:FF:FF` và `255.255.255.255` lần lượt nằm ở tiêu đề của những tầng nào?
  - A. `FF:FF:FF:FF:FF:FF` là IP đích ở Tầng 3 (IPv4); `255.255.255.255` là MAC đích ở Tầng 2 (Ethernet).
  - B. Cả hai địa chỉ đều nằm trong tiêu đề UDP ở Tầng 4 để định danh cổng 67 và cổng 68.
  - C. `FF:FF:FF:FF:FF:FF` là địa chỉ IPv6 Broadcast; `255.255.255.255` là địa chỉ cổng mặc định.
  - D. `FF:FF:FF:FF:FF:FF` là MAC đích ở Tầng 2 (Ethernet); `255.255.255.255` là IP đích ở Tầng 3 (IPv4). ✅
  - *Giải thích:* Đáp án đúng: FF:FF:FF:FF:FF:FF (48-bit hex) là địa chỉ MAC Broadcast ở Tầng 2, còn 255.255.255.255 (32-bit thập phân) là Limited Broadcast IPv4 ở Tầng 3. | FF:FF:FF:FF:FF:FF (48-bit hex) là địa chỉ MAC Broadcast ở Tầng 2, còn 255.255.255.255 (32-bit thập phân) là Limited Broadcast IPv4 ở Tầng 3.
  - `[MỞ RỘNG của 0d5b8b96]` (id:`33688d2b` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t3`])
    **Câu hỏi:** Máy tính mới kết nối vào LAN nhưng chưa được cấp IP nên gửi `DHCPDISCOVER`. Cặp địa chỉ đích nào trong gói tin giúp mọi thiết bị trong cùng mạng LAN đều nhận được yêu cầu này?
    - A. MAC đích `FF:FF:FF:FF:FF:FF` ở tầng 2 và IP đích `255.255.255.255` ở tầng 3. ✅
    - B. MAC đích `FF:FF:FF:FF:FF:FF` ở tầng 3 và IP đích `255.255.255.255` ở tầng 2.
    - C. MAC đích `00:00:00:00:00:00` ở tầng 2 và IP đích `0.0.0.0` ở tầng 3.
    - D. MAC đích là địa chỉ của gateway ở tầng 2 và IP đích là `255.255.255.255` ở tầng 3.
    - *Giải thích:* Đáp án đúng: Đúng: cả hai đều là địa chỉ broadcast của tầng tương ứng.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t06__p4` (1 đại diện + 1 mở rộng)

**Quảng bá ở cả tầng 2 và tầng 3:** Khung Ethernet mang **DHCP Discover** dùng địa chỉ MAC đích quảng bá `FF:FF:FF:FF:FF:FF`, kết hợp với IP đích `255.255.255.255`, để mọi thiết bị trong LAN nhận được bản tin dù client chưa biết địa chỉ của DHCP Server.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:02c8a554` — Cơ chế chuyển đổi trong gói tin DHCP khi máy trạm mới khởi động chưa có địa chỉ IP để tìm kiếm DHCP Server (`DHCP Disco…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 02c8a554]` `id:9e99547d` — Một máy trạm mới khởi động, chưa được cấp địa chỉ IP, gửi DHCPDISCOVER trong LAN. Ở khung Ethernet mang gói này, địa ch…

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t06__t4` (1 đại diện + 1 mở rộng)

Cho rằng DHCPREQUEST luôn gửi unicast tới server đã chọn; trong bước chọn Offer, nó được quảng bá để các server không được chọn thu hồi IP đã chào.

- `[ĐẠI DIỆN]` (id:`e46b4f38` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Vì sao máy khách DHCPv4 vẫn gửi bản tin DHCPREQUEST ở dạng quảng bá (Broadcast) ngay cả khi đã nhận được DHCPOFFER từ một DHCP Server?
  - A. Để thông báo cho server được chọn biết đồng thời giúp các server khác thu hồi IP đã chào. ✅
  - B. Vì gói tin DHCPOFFER không bao giờ chứa địa chỉ IP đề nghị cho máy khách.
  - C. Vì ở bước thứ ba máy khách phải chuyển sang dùng bắt tay 3 bước TCP.
  - D. Để ép mọi router trên Internet cập nhật lại bảng định tuyến OSPF.
  - *Giải thích:* Đáp án đúng: Đúng: Mạng LAN có thể có nhiều DHCP Server cùng gửi Offer; broadcast giúp server được chọn xác nhận cấp IP, còn các server còn lại thu hồi địa chỉ đã chào để cấp cho máy khác.
  - `[MỞ RỘNG của e46b4f38]` (id:`2e141b42` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một máy trạm nhận DHCPOFFER từ hai máy chủ DHCP trong cùng LAN và chọn địa chỉ do máy chủ thứ hai chào. Việc máy trạm gửi DHCPREQUEST theo dạng quảng bá có tác dụng gì đối với máy chủ thứ nhất?
    - A. Yêu cầu máy chủ thứ nhất chuyển tiếp yêu cầu sang máy chủ thứ hai bằng kết nối TCP.
    - B. Buộc máy chủ thứ nhất xóa toàn bộ bảng thuê địa chỉ của các máy trạm khác trong LAN.
    - C. Giúp máy chủ thứ nhất biết địa chỉ đã chào không được chọn để thu hồi về vùng cấp phát. ✅
    - D. Thông báo máy trạm đã bỏ IPv4 để chuyển sang dùng một địa chỉ IPv6 tĩnh cố định.
    - *Giải thích:* Đáp án đúng: Đúng vì quảng bá giúp mọi máy chủ đã gửi DHCPOFFER biết máy chủ nào được máy trạm lựa chọn.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t06__p5` (1 đại diện + 2 mở rộng)

**Tiến hóa RARP → BOOTP → DHCP:** **RARP** hoạt động ở tầng 2 để ánh xạ MAC sang IP, chỉ quảng bá trong LAN và không đi qua router. **BOOTP** chuyển lên UDP/IP, có thể qua relay, nhưng chủ yếu cấp cấu hình theo ánh xạ tĩnh đã đăng ký. **DHCP** kế thừa BOOTP và bổ sung cấp phát động từ dải địa chỉ, thời hạn thuê **lease**, gia hạn và nhiều tùy chọn cấu hình.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:bea637c7` — Theo tiến trình phát triển giao thức cấp phát cấu hình mạng, vì sao **BOOTP** ra đời để khắc phục nhược điểm lớn nhất c…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bea637c7]` `id:1225c06b` — Một hệ thống gồm nhiều LAN nối qua router nhưng chỉ đặt một máy chủ cấp cấu hình ở LAN trung tâm. Vì sao RARP không đáp…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bea637c7]` `id:25930587` — Một phòng máy thường xuyên thay đổi số lượng máy hoạt động. Quản trị viên muốn địa chỉ IP được thu hồi khi hết hạn để c…

### `[t5]` Bẫy thi thường gặp — `mmt_ch5_t06__t5` (1 đại diện + 1 mở rộng)

Nhầm RARP dùng UDP và qua được router như BOOTP/DHCP; RARP là giao thức tầng 2, bị giới hạn trong LAN.

- `[ĐẠI DIỆN]` (id:`6b61e0b5` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t5`, `t6`])
  **Câu hỏi:** So sánh ba giao thức **RARP**, **BOOTP** và **DHCP**, phát biểu nào sau đây là **CHÍNH XÁC**?
  - A. RARP hoạt động ở tầng 2 nên không đi qua router; BOOTP dùng UDP/relay nhưng chủ yếu cấp tĩnh; DHCP bổ sung cấp phát động theo thời hạn thuê (lease). ✅
  - B. RARP dùng UDP nên đi qua được router; BOOTP cấp phát động theo thời hạn thuê (lease); DHCP chỉ dùng để ánh xạ tĩnh MAC sang IP trong LAN.
  - C. Cả RARP và BOOTP đều hoạt động thuần ở tầng 2 không qua được router; chỉ DHCP mới sử dụng giao thức UDP cổng 67/68.
  - D. BOOTP và DHCP đều không hỗ trợ relay agent qua router; RARP là phiên bản cải tiến mới nhất thay thế cho DHCP.
  - *Giải thích:* Đáp án đúng: RARP chạy ở tầng 2 nên bị giới hạn trong LAN; BOOTP chạy trên UDP/relay nhưng cấp theo bảng ánh xạ tĩnh; cấp phát động theo lease là cải tiến cốt lõi của DHCP. | RARP chạy ở tầng 2 nên bị giới hạn trong LAN; BOOTP chạy trên UDP/relay nhưng cấp theo bảng ánh xạ tĩnh; cấp phát động theo lease là cải tiến cốt lõi của DHCP.
  - `[MỞ RỘNG của 6b61e0b5]` (id:`8373dde1` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t5`, `t6`])
    **Câu hỏi:** Một doanh nghiệp có ba subnet nối qua router, chỉ đặt một máy chủ cấu hình ở subnet trung tâm; nhân viên thường di chuyển và địa chỉ IP cần được thu hồi để cấp lại. Nhận định nào sau đây là đúng khi lựa chọn giao thức?
    - A. RARP phù hợp nhất vì yêu cầu ở tầng 2 được router chuyển tiếp tới máy chủ trung tâm và địa chỉ tự hết hạn khi máy rời mạng.
    - B. BOOTP phù hợp nhất vì relay đưa yêu cầu UDP qua router, nhưng cấu hình chủ yếu gắn cố định với từng máy nên khó tái sử dụng địa chỉ.
    - C. DHCP phù hợp nhất vì relay đưa yêu cầu UDP qua router, còn thời hạn thuê cho phép thu hồi và cấp lại địa chỉ khi máy rời mạng. ✅
    - D. Cả ba giao thức đều phù hợp như nhau vì chúng đều dùng UDP cổng 67/68, hỗ trợ relay và cấp phát động theo thời hạn thuê.
    - *Giải thích:* Đáp án đúng: Đúng vì DHCP vừa hỗ trợ relay qua router vừa quản lý địa chỉ theo thời hạn thuê.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t06__p6` (1 đại diện + 1 mở rộng)

**Vì sao DHCPREQUEST gửi quảng bá:** Sau khi chọn một Offer, client quảng bá **DHCPREQUEST** kèm định danh server được chọn để server đó xác nhận bằng ACK, đồng thời thông báo cho các DHCP Server còn lại biết lựa chọn và **thu hồi các địa chỉ IP đã chào** về dải cấp phát.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:e46b4f38` — Vì sao máy khách DHCPv4 vẫn gửi bản tin DHCPREQUEST ở dạng quảng bá (Broadcast) ngay cả khi đã nhận được DHCPOFFER từ m…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của e46b4f38]` `id:2e141b42` — Một máy trạm nhận DHCPOFFER từ hai máy chủ DHCP trong cùng LAN và chọn địa chỉ do máy chủ thứ hai chào. Việc máy trạm g…

### `[t6]` Bẫy thi thường gặp — `mmt_ch5_t06__t6` (1 đại diện + 1 mở rộng)

Cho rằng BOOTP cấp IP động theo lease như DHCP; BOOTP chủ yếu dựa trên cấu hình/ánh xạ tĩnh, còn lease là đặc trưng của DHCP.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:6b61e0b5` — So sánh ba giao thức **RARP**, **BOOTP** và **DHCP**, phát biểu nào sau đây là **CHÍNH XÁC**?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 6b61e0b5]` `id:8373dde1` — Một doanh nghiệp có ba subnet nối qua router, chỉ đặt một máy chủ cấu hình ở subnet trung tâm; nhân viên thường di chuy…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch5_t06__p7` (1 đại diện + 1 mở rộng)

**Chi tiết địa chỉ trong 4 bước DORA:** (1) `DHCPDISCOVER`: Client gửi Broadcast (Src IP = `0.0.0.0`, Dst IP = `255.255.255.255`, Dst MAC = `FF:FF:FF:FF:FF:FF`); (2) `DHCPOFFER`: Server đề nghị IP (Unicast hoặc Broadcast tùy cờ Broadcast); (3) `DHCPREQUEST`: Client gửi Broadcast (Src IP = `0.0.0.0`, Dst IP = `255.255.255.255`) kèm Server ID đã chọn; (4) `DHCPACK`: Server xác nhận cấp phát kèm Lease Time.

- `[ĐẠI DIỆN]` (id:`51f43fc3` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Trong bước thứ 3 (`DHCPREQUEST`) của quy trình cấp phát IP lần đầu `DORA`, sau khi máy khách đã nhận được IP đề nghị trong `DHCPOFFER`, địa chỉ **IP nguồn** và **IP đích** của gói `DHCPREQUEST` vẫn là gì?
  - A. IP nguồn: địa chỉ IP vừa được đề nghị; IP đích: địa chỉ IP của DHCP Server.
  - B. IP nguồn: `127.0.0.1`; IP đích: `255.255.255.255`.
  - C. IP nguồn: `0.0.0.0`; IP đích: `255.255.255.255` (kèm Server ID đã chọn). ✅
  - D. IP nguồn: `0.0.0.0`; IP đích: địa chỉ Default Gateway của mạng LAN.
  - *Giải thích:* Đáp án đúng: Ở bước 3 (DHCPREQUEST), máy khách chưa nhận DHCPACK xác nhận cuối cùng nên vẫn để Src IP = 0.0.0.0 và gửi Broadcast (255.255.255.255) để các DHCP Server khác thu hồi IP đã chào. | Ở bước 3 (DHCPREQUEST), máy khách chưa nhận DHCPACK xác nhận cuối cùng nên vẫn để Src IP = 0.0.0.0 và gửi Broadcast (255.255.255.255) để các DHCP Server khác thu hồi IP đã chào.
  - `[MỞ RỘNG của 51f43fc3]` (id:`e225ac7b` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Trong phòng lab, Wireshark bắt được gói UDP cổng $68 \to 67$ có IP nguồn `0.0.0.0`, IP đích `255.255.255.255`, chứa Requested IP `192.168.10.50` và Server Identifier `192.168.10.1`. Nhận định nào đúng nhất về máy khách lúc này?
    - A. Máy đã sở hữu `192.168.10.50` và đang gia hạn unicast trực tiếp với server `192.168.10.1` đã chọn.
    - B. Máy chưa sở hữu IP nào, đang broadcast để chọn server `192.168.10.1` và báo các server còn lại rút đề nghị. ✅
    - C. Máy đã sở hữu `192.168.10.1` và đang broadcast để thông báo địa chỉ này cho toàn bộ các máy trong LAN.
    - D. Máy chưa sở hữu IP nào, đang gửi unicast tới gateway để xin cấp địa chỉ `192.168.10.50` qua server khác.
    - *Giải thích:* Đáp án đúng: Đúng: máy chưa có IP hợp lệ nên dùng `0.0.0.0` và broadcast kèm Server Identifier đã chọn.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch5_t06__p8` (1 đại diện + 1 mở rộng)

**Chu kỳ gia hạn thời gian thuê (Lease Renewal):** Tại mốc $T_1 = 50\%$ thời hạn thuê, Client gửi `DHCPREQUEST` dạng **Unicast** trực tiếp tới server đã cấp để gia hạn; nếu không được phản hồi đến mốc $T_2 = 87{,}5\%$ (Rebinding), Client gửi `DHCPREQUEST` dạng **Broadcast** tới mọi DHCP Server; hết $100\%$ thời hạn vẫn thất bại thì giải phóng IP và làm lại DORA từ đầu.

- `[ĐẠI DIỆN]` (id:`ab184953` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Một máy khách nhận địa chỉ IPv4 từ DHCPv4 với thời hạn thuê (Lease Time) là $20\text{ giờ}$. Ở các mốc thời gian nào máy khách lần lượt gửi yêu cầu gia hạn **Unicast** ($T_1$) và **Broadcast** ($T_2$)?
  - A. $T_1 = 10\text{ giờ}$ và $T_2 = 17{,}5\text{ giờ}$ ✅
  - B. $T_1 = 5\text{ giờ}$ và $T_2 = 10\text{ giờ}$
  - C. $T_1 = 10\text{ giờ}$ và $T_2 = 15\text{ giờ}$
  - D. $T_1 = 17{,}5\text{ giờ}$ và $T_2 = 20\text{ giờ}$
  - *Giải thích:* Theo chuẩn DHCPv4: $T_1 = 50\% \times 20 = 10\text{ giờ}$ (gia hạn Unicast tới máy chủ cũ) và $T_2 = 87{,}5\% \times 20 = 17{,}5\text{ giờ}$ (gia hạn Broadcast nếu máy chủ cũ chưa phản hồi).

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 213f3058]` (id:`b3d15e87` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`])
    **Câu hỏi:** Máy khách đã sử dụng địa chỉ DHCP được một nửa thời gian thuê, tức tới mốc T1. Hành động gia hạn chuẩn của nó là gì?
    - A. Gửi DHCP Request unicast tới máy chủ đã cấp để xin gia hạn địa chỉ. ✅
    - B. Gửi DHCP Discover broadcast để tìm lại toàn bộ các máy chủ DHCP.
    - C. Gửi DHCP Release unicast rồi bắt đầu lại quy trình từ bước Discover.
    - D. Gửi DHCP Offer broadcast để mời máy chủ gia hạn địa chỉ đang dùng.
    - *Giải thích:* Đáp án đúng: Đúng vì gia hạn tại T1 được thực hiện bằng DHCP Request unicast tới máy chủ đã cấp.

---

## 2.7. TELNET và SSH

- **`topic_id`:** `mmt_ch5_t07` · **`topic` (tên chuẩn DB):** `TELNET và SSH` · **Blocks:** 14

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch5_t07__f1` (1 đại diện + 0 mở rộng)

| Giao thức | Cổng TCP | Mã hóa kênh truyền | Khuyến nghị thực tế |
| --- | --- | --- | --- |
| TELNET | `23` | Không (bản rõ) | Không dùng trên mạng sản xuất |
| SSH | `22` | **Có** (mã hóa & toàn vẹn) | Tiêu chuẩn quản trị từ xa |

| Chồng giao thức SSH-2 | Vai trò |
| --- | --- |
| SSH-CONN | Ghép nhiều kênh logic: shell, SFTP/SCP, port forwarding |
| SSH-AUTH | Xác thực người dùng |
| SSH-TRANS | Trao đổi khóa, mã hóa, toàn vẹn |
| TCP cổng `22` | Kết nối truyền tải nền |

**TELNET:** `IAC DO/DONT ` yêu cầu phía bên kia; `IAC WILL/WONT ` tuyên bố của bên gửi.

- `[ĐẠI DIỆN]` (id:`374151d2` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p3`, `t2`])
  **Câu hỏi:** Ngoài phiên dòng lệnh từ xa được mã hóa, SSH còn thường hỗ trợ tính năng nào sau đây trên cùng giao thức bảo mật?
  - A. Truyền tệp an toàn (SFTP/SCP) và chuyển tiếp cổng mã hóa (SSH Tunneling). ✅
  - B. Cấp phát địa chỉ IP động thay cho DHCP.
  - C. Định tuyến gói tin giữa các hệ tự trị thay cho BGP.
  - D. Phân giải địa chỉ MAC thay cho ARP.
  - *Giải thích:* Đáp án đúng: Đúng: Trên nền kênh mã hóa SSH cổng 22, hệ thống cung cấp cả SFTP/SCP để truyền tệp và SSH Port Forwarding (Tunneling).

### `[p1]` Nguyên lý cốt lõi — `mmt_ch5_t07__p1` (1 đại diện + 3 mở rộng)

TELNET (TCP cổng `23`) cho phép truy cập dòng lệnh từ xa nhưng truyền toàn bộ dữ liệu (bao gồm tên đăng nhập và mật khẩu) ở dạng **văn bản rõ (plaintext)** nên rất dễ bị nghe lén bằng Wireshark.

- `[ĐẠI DIỆN]` (id:`71106e1a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
  **Câu hỏi:** Sự khác biệt bảo mật quan trọng nhất khiến SSH (cổng 22) thay thế gần như hoàn toàn TELNET (cổng 23) trong quản trị máy chủ từ xa là gì?
  - A. TELNET truyền dữ liệu và mật khẩu dạng văn bản rõ, còn SSH mã hóa toàn bộ phiên làm việc. ✅
  - B. TELNET dùng giao thức UDP không tin cậy, còn SSH dùng ICMP để truyền lệnh quản trị từ xa.
  - C. SSH cho phép đăng nhập mà không cần mật khẩu hay khóa, còn TELNET bắt buộc xác thực hai lớp.
  - D. TELNET chỉ hoạt động trên mạng không dây nội bộ, còn SSH chỉ hoạt động trên mạng có dây diện rộng.
  - *Giải thích:* Đáp án đúng: Đúng: TELNET gửi tên đăng nhập, mật khẩu và lệnh ở dạng plaintext nên dễ bị nghe lén, trong khi SSH mã hóa và bảo vệ toàn vẹn toàn bộ phiên.
  - `[MỞ RỘNG của 71106e1a]` (id:`30137ec9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Trong một mạng LAN, kẻ tấn công bắt gói tin khi quản trị viên đăng nhập từ xa bằng TELNET dù mật khẩu rất mạnh. Rủi ro chính vẫn tồn tại vì lý do nào sau đây?
    - A. TELNET tự động gửi lại mật khẩu theo chu kỳ nên kẻ tấn công chỉ cần chờ phiên đăng nhập tiếp theo.
    - B. TELNET mã hóa mật khẩu bằng một khóa yếu cố định nên kẻ tấn công có thể giải mã ngoại tuyến dễ dàng.
    - C. TELNET truyền tên đăng nhập, mật khẩu và lệnh ở dạng văn bản rõ nên kẻ nghe lén đọc trực tiếp được. ✅
    - D. TELNET lưu mật khẩu trong tiêu đề IP nên mọi bộ định tuyến trên đường truyền đều đọc được nội dung này.
    - *Giải thích:* Đáp án đúng: Đúng. Thông tin đăng nhập và lệnh TELNET truyền dạng rõ nên có thể bị nghe lén.
  - `[MỞ RỘNG của 71106e1a]` (id:`4a42c3da` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Một quản trị viên kết nối SSH lần đầu tới máy chủ Linux và nhận cảnh báo khóa máy chủ chưa được lưu, yêu cầu xác nhận dấu vân tay. Cơ chế này nhằm mục đích gì?
    - A. Tự động cấp địa chỉ IP động cho máy khách trước khi đăng nhập từ xa vào hệ thống.
    - B. Nén toàn bộ lệnh quản trị để tăng tốc độ truyền qua các đường truyền có băng thông thấp.
    - C. Xác thực máy chủ, ngăn kết nối nhầm tới máy giả mạo đóng vai trò trung gian tấn công. ✅
    - D. Chuyển phiên đăng nhập sang giao thức UDP để giảm độ trễ khi người dùng gõ phím.
    - *Giải thích:* Đáp án đúng: Đúng: xác nhận dấu vân tay khóa máy chủ giúp xác thực đúng máy chủ đích.
  - `[MỞ RỘNG của 71106e1a]` (id:`577f573a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Ưu điểm quyết định khiến SSH thay thế TELNET trong quản trị hệ thống từ xa là gì?
    - A. SSH mã hóa dữ liệu, bảo đảm toàn vẹn và xác thực máy chủ trên kết nối TCP. ✅
    - B. SSH chạy trên UDP nên không cần thiết lập kết nối TCP trước khi gửi lệnh quản trị.
    - C. SSH tự cấp địa chỉ IP, mặt nạ mạng và cổng mặc định cho máy trạm.
    - D. SSH chỉ hoạt động trên Windows và tích hợp sẵn trình duyệt web đồ họa.
    - *Giải thích:* Đáp án đúng: Đúng: SSH mã hóa toàn bộ phiên, kiểm tra toàn vẹn và xác thực máy chủ, trong khi TELNET để lộ thông tin đăng nhập dạng văn bản rõ.

### `[t1]` Bẫy thi thường gặp — `mmt_ch5_t07__t1` (1 đại diện + 1 mở rộng)

Đảo nhầm số cổng giữa SSH (22) và Telnet (23).

- `[ĐẠI DIỆN]` (id:`e2c9224f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Giao thức SSH (Secure Shell) sử dụng giao thức tầng giao vận nào và số cổng mặc định là bao nhiêu?
  - A. TCP, cổng 22. ✅
  - B. TCP, cổng 23.
  - C. UDP, cổng 53.
  - D. TCP, cổng 25.
  - *Giải thích:* Đáp án đúng: Đúng: SSH thiết lập kết nối TCP tin cậy tới cổng mặc định 22 để truyền phiên đăng nhập đã mã hóa.
  - `[MỞ RỘNG của e2c9224f]` (id:`44f1d7ca` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Vì sao TELNET bị coi là không an toàn khi đăng nhập từ xa so với SSH?
    - A. TELNET chỉ hoạt động trong mạng LAN và không thể định tuyến qua mạng Internet công cộng.
    - B. TELNET sử dụng UDP nên mật khẩu thường bị mất gói và không thể xác thực được người dùng.
    - C. TELNET truyền dữ liệu dạng rõ, gồm cả thông tin đăng nhập, nên có thể bị nghe lén trên đường truyền. ✅
    - D. TELNET mã hóa dữ liệu quá mạnh khiến máy chủ không thể kiểm tra mật khẩu của người dùng.
    - *Giải thích:* Đáp án đúng: Đúng, dữ liệu dạng rõ khiến thông tin đăng nhập dễ bị nghe lén.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch5_t07__p2` (2 đại diện + 4 mở rộng)

SSH (Secure Shell — TCP cổng `22`) thay thế an toàn cho Telnet bằng cách mã hóa toàn bộ phiên làm việc, xác thực máy chủ/người dùng bằng mật mã khóa công khai và đảm bảo toàn vẹn dữ liệu.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:71106e1a` — Sự khác biệt bảo mật quan trọng nhất khiến SSH (cổng 22) thay thế gần như hoàn toàn TELNET (cổng 23) trong quản trị máy…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 71106e1a]` `id:30137ec9` — Trong một mạng LAN, kẻ tấn công bắt gói tin khi quản trị viên đăng nhập từ xa bằng TELNET dù mật khẩu rất mạnh. Rủi ro…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 71106e1a]` `id:4a42c3da` — Một quản trị viên kết nối SSH lần đầu tới máy chủ Linux và nhận cảnh báo khóa máy chủ chưa được lưu, yêu cầu xác nhận d…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 71106e1a]` `id:577f573a` — Ưu điểm quyết định khiến SSH thay thế TELNET trong quản trị hệ thống từ xa là gì?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:e2c9224f` — Giao thức SSH (Secure Shell) sử dụng giao thức tầng giao vận nào và số cổng mặc định là bao nhiêu?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của e2c9224f]` `id:44f1d7ca` — Vì sao TELNET bị coi là không an toàn khi đăng nhập từ xa so với SSH?

### `[t2]` Bẫy thi thường gặp — `mmt_ch5_t07__t2` (2 đại diện + 1 mở rộng)

Nhầm SFTP chạy trên FTP cổng 21 — thực tế SFTP (và SCP) chạy bên trong kết nối mã hóa của **SSH (TCP cổng 22)**.

- `[ĐẠI DIỆN]` (id:`231d0e03` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Một quản trị viên dùng **SFTP** để tải tệp cấu hình lên máy chủ Linux từ xa. Tường lửa cần mở cổng TCP mặc định nào để kết nối SFTP hoạt động?
  - A. Cổng `21` và cổng `20` (chạy trên giao thức FTP truyền thống).
  - B. Cổng `22` (chạy bên trong kênh mã hóa của SSH). ✅
  - C. Cổng `23` (chạy trên giao thức TELNET từ xa).
  - D. Cổng `69` (chạy trên giao thức truyền tệp nhẹ TFTP).
  - *Giải thích:* Đáp án đúng: Dù tên có chữ FTP, SFTP (SSH File Transfer Protocol) không dùng FTP cổng 21 mà chạy như một kênh con bên trong kết nối mã hóa SSH (TCP cổng 22). | Dù tên có chữ FTP, SFTP (SSH File Transfer Protocol) không dùng FTP cổng 21 mà chạy như một kênh con bên trong kết nối mã hóa SSH (TCP cổng 22).
  - `[MỞ RỘNG của 231d0e03]` (id:`3556e7dc` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Tường lửa đã chặn các cổng `21`, `23` và `69` nhưng vẫn cho phép quản trị SSH. Vì sao nhân viên vẫn tải được tệp bằng SFTP?
    - A. Vì SFTP tự động chuyển sang dùng giao thức TFTP qua UDP khi FTP bị chặn.
    - B. Vì SFTP mở kết nối điều khiển riêng qua TELNET để truyền tệp cấu hình.
    - C. Vì SFTP hoạt động như một hệ thống con bên trong kênh SSH qua cổng `22`. ✅
    - D. Vì SFTP không cần cổng mạng nào khi máy đích chạy hệ điều hành Linux.
    - *Giải thích:* Đáp án đúng: Đúng: SFTP dùng kênh SSH ở cổng `22`.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:374151d2` — Ngoài phiên dòng lệnh từ xa được mã hóa, SSH còn thường hỗ trợ tính năng nào sau đây trên cùng giao thức bảo mật?

### `[p3]` Nguyên lý cốt lõi — `mmt_ch5_t07__p3` (1 đại diện + 0 mở rộng)

Ngoài dòng lệnh từ xa, SSH còn hỗ trợ truyền tệp an toàn qua các kênh tích hợp như **SCP / SFTP** và tạo đường hầm mã hóa (SSH Tunneling / Port Forwarding) bảo vệ lưu lượng ứng dụng khác.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:374151d2` — Ngoài phiên dòng lệnh từ xa được mã hóa, SSH còn thường hỗ trợ tính năng nào sau đây trên cùng giao thức bảo mật?

### `[t3]` Bẫy thi thường gặp — `mmt_ch5_t07__t3` (1 đại diện + 1 mở rộng)

Nhầm `DO` với `WILL`: `DO` yêu cầu phía bên kia bật tùy chọn, còn `WILL` là bên gửi tuyên bố chính mình sẽ thực hiện tùy chọn.

- `[ĐẠI DIỆN]` (id:`cfade986` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Trong đàm phán tùy chọn TELNET, máy khách muốn máy chủ bật phản hồi ký tự (ECHO). Cặp thông điệp đúng là gì?
  - A. Máy khách gửi `IAC WILL ECHO`; máy chủ đáp `IAC DO ECHO` để đồng ý tùy chọn đó.
  - B. Máy khách gửi `IAC DONT ECHO`; máy chủ đáp `IAC WONT ECHO` để bật.
  - C. Máy khách gửi `HELO ECHO`; máy chủ đáp `250 OK` để bật phản hồi.
  - D. Máy khách gửi `IAC DO ECHO`; nếu đồng ý, máy chủ đáp `IAC WILL ECHO`. ✅
  - *Giải thích:* Đáp án đúng: Đúng: DO yêu cầu phía bên kia bật tùy chọn, và WILL là lời xác nhận phía bên kia sẽ thực hiện ECHO đó.
  - `[MỞ RỘNG của cfade986]` (id:`e5ff7d62` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Trong TELNET, máy chủ gửi IAC DO TERMINAL-TYPE để yêu cầu máy khách bật tùy chọn này, nhưng máy khách không hỗ trợ. Phản hồi đúng của máy khách là gì?
    - A. Máy khách gửi IAC DONT TERMINAL-TYPE để từ chối tự bật tùy chọn đó.
    - B. Máy khách gửi IAC WILL TERMINAL-TYPE để từ chối tự bật tùy chọn đó.
    - C. Máy khách gửi IAC WONT TERMINAL-TYPE để từ chối tự bật tùy chọn đó. ✅
    - D. Máy khách gửi IAC DO TERMINAL-TYPE để từ chối tự bật tùy chọn đó.
    - *Giải thích:* Đáp án đúng: Đúng: WONT tuyên bố máy khách sẽ không tự bật TERMINAL-TYPE.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch5_t07__p4` (1 đại diện + 1 mở rộng)

**NVT trong TELNET:** **Network Virtual Terminal (NVT)** là biểu diễn đầu cuối trừu tượng, trung gian chung mà hai phía cùng hiểu. Mỗi phía ánh xạ đặc tính đầu cuối cục bộ của mình sang NVT khi gửi và chuyển từ NVT sang định dạng cục bộ khi nhận, nhờ đó các loại đầu cuối khác nhau vẫn tương thích mà không cần biết chi tiết của nhau.

- `[ĐẠI DIỆN]` (id:`209702da` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Chuẩn thiết bị đầu cuối ảo mạng (Network Virtual Terminal, NVT) trong TELNET có mục đích gì?
  - A. Thay thế địa chỉ IP bằng tên miền phân cấp để người dùng dễ ghi nhớ máy đích.
  - B. Mã hóa mật khẩu và dữ liệu phiên đăng nhập để tránh bị nghe lén trên mạng.
  - C. Cung cấp biểu diễn ký tự và điều khiển trung gian chung cho các đầu cuối khác nhau. ✅
  - D. Nén hình ảnh và tài liệu trước khi gửi qua phiên đăng nhập từ xa.
  - *Giải thích:* Đáp án đúng: Đúng: NVT định nghĩa một biểu diễn ký tự và lệnh điều khiển trung gian chung, giúp các đầu cuối có định dạng khác nhau vẫn giao tiếp được qua TELNET.
  - `[MỞ RỘNG của 209702da]` (id:`edd26759` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một máy khách TELNET biểu diễn phím xóa và ký tự xuống dòng khác với máy chủ. Để hai bên vẫn hiểu đúng các thao tác điều khiển mà không cần biết chi tiết thiết bị đầu cuối của nhau, TELNET xử lý như thế nào?
    - A. Máy khách gửi trực tiếp mã phím cục bộ, máy chủ tự suy đoán dựa trên địa chỉ IP của máy khách.
    - B. Hai bên mã hóa toàn bộ mã điều khiển bằng khóa phiên SSH trước khi chuyển đổi định dạng ký tự.
    - C. Máy khách đổi mã cục bộ sang NVT, máy chủ đổi từ NVT sang định dạng thiết bị đầu cuối của mình. ✅
    - D. Máy chủ tải trình điều khiển thiết bị đầu cuối của máy khách rồi thực thi trực tiếp trên hệ thống.
    - *Giải thích:* Đáp án đúng: Đúng vì NVT đóng vai trò định dạng trung gian chung giữa các thiết bị đầu cuối khác nhau.

### `[t4]` Bẫy thi thường gặp — `mmt_ch5_t07__t4` (1 đại diện + 1 mở rộng)

Đặt SSH-TRANS trên SSH-AUTH hoặc SSH-CONN — thực tế SSH-TRANS nằm ngay trên TCP, còn SSH-AUTH và SSH-CONN chạy trên kênh an toàn do SSH-TRANS tạo.

- `[ĐẠI DIỆN]` (id:`4b225be7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
  **Câu hỏi:** Trong kiến trúc SSH-2, giao thức con nào nằm ngay trên TCP và tạo kênh truyền an toàn?
  - A. `SSH-AUTH` — xác thực người dùng bằng mật khẩu, khóa công khai hoặc phương thức khác.
  - B. `SSH-TRANS` — thỏa thuận thuật toán, trao đổi khóa, mã hóa và kiểm tra toàn vẹn. ✅
  - C. `SSH-CONN` — ghép nhiều kênh logic như shell, truyền tệp và chuyển tiếp cổng.
  - D. `SSH-NVT` — biểu diễn đầu cuối ảo trung gian cho mọi phiên đăng nhập.
  - *Giải thích:* Đáp án đúng: Đúng: SSH-TRANS nằm trực tiếp trên TCP, thỏa thuận thuật toán, trao đổi khóa, xác thực máy chủ, mã hóa và bảo đảm toàn vẹn dữ liệu.
  - `[MỞ RỘNG của 4b225be7]` (id:`f296f3e8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
    **Câu hỏi:** Trong SSH-2, sau khi kênh truyền an toàn đã thiết lập và người dùng đã xác thực, giao thức con nào chịu trách nhiệm mở và ghép nhiều kênh logic đồng thời cho shell, truyền tệp và chuyển tiếp cổng?
    - A. SSH-TRANS — thỏa thuận thuật toán, trao đổi khóa và bảo vệ gói tin.
    - B. SSH-AUTH — kiểm tra danh tính người dùng bằng mật khẩu hoặc khóa.
    - C. SSH-CONN — ghép nhiều kênh logic cho shell, tệp và chuyển tiếp cổng. ✅
    - D. SSH-NVT — biểu diễn đầu cuối ảo dùng chung cho mọi phiên đăng nhập.
    - *Giải thích:* Đáp án đúng: Đúng: SSH-CONN mở, đóng và ghép các kênh logic trong một kết nối SSH.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch5_t07__p5` (1 đại diện + 1 mở rộng)

**Đàm phán tùy chọn TELNET bằng IAC:** Byte `IAC` (Interpret As Command, giá trị `255`) báo hiệu dãy lệnh điều khiển, thường theo dạng `IAC  `. `DO`/`DONT` yêu cầu **phía bên kia** bật/tắt một tùy chọn, còn `WILL`/`WONT` tuyên bố **bên gửi** sẽ/không thực hiện tùy chọn đó. Ví dụ `IAC WILL ECHO` nghĩa là bên gửi sẽ tự echo ký tự, trong khi `IAC DO ECHO` là yêu cầu phía bên kia thực hiện echo.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:cfade986` — Trong đàm phán tùy chọn TELNET, máy khách muốn máy chủ bật phản hồi ký tự (ECHO). Cặp thông điệp đúng là gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của cfade986]` `id:e5ff7d62` — Trong TELNET, máy chủ gửi IAC DO TERMINAL-TYPE để yêu cầu máy khách bật tùy chọn này, nhưng máy khách không hỗ trợ. Phả…

### `[t5]` Bẫy thi thường gặp — `mmt_ch5_t07__t5` (1 đại diện + 1 mở rộng)

Cho rằng mỗi kênh SSH-CONN cần một kết nối TCP riêng — nhiều kênh logic được ghép trên cùng một kết nối SSH đã mã hóa.

- `[ĐẠI DIỆN]` (id:`2972ce9f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t5`])
  **Câu hỏi:** Giao thức con nào của SSH-2 cho phép nhiều kênh logic cùng chạy trên một kết nối an toàn?
  - A. `SSH-TRANS` — thiết lập mã hóa, toàn vẹn dữ liệu và xác thực máy chủ.
  - B. `SSH-AUTH` — xác thực danh tính người dùng trước khi mở phiên làm việc.
  - C. `SSH-CONN` — mở và quản lý các kênh shell, SFTP hoặc chuyển tiếp cổng. ✅
  - D. `SSH-DNS` — phân giải tên máy chủ SSH thành địa chỉ IP trước khi kết nối.
  - *Giải thích:* Đáp án đúng: Đúng: SSH-CONN ghép nhiều kênh logic như shell, SFTP và port forwarding trên cùng một kết nối SSH đã được bảo mật.
  - `[MỞ RỘNG của 2972ce9f]` (id:`434bf367` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t5`])
    **Câu hỏi:** Trong SSH-2, giai đoạn thương lượng thuật toán mã hóa, trao đổi khóa và xác thực máy chủ dựa trên host key thuộc giao thức con nào?
    - A. SSH-AUTH — xác thực người dùng bằng mật khẩu hoặc khóa công khai.
    - B. SSH-CONN — mở kênh shell, SFTP và chuyển tiếp cổng sau đăng nhập.
    - C. SSH-TRANS — thương lượng mã hóa, trao đổi khóa và xác thực máy chủ. ✅
    - D. SSH-AGENT — lưu trữ khóa riêng và ký yêu cầu xác thực thay người dùng.
    - *Giải thích:* Đáp án đúng: Đúng, SSH-TRANS thiết lập kênh an toàn và xác thực máy chủ bằng host key.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch5_t07__p6` (1 đại diện + 1 mở rộng)

**Kiến trúc SSH-2:** SSH-2 gồm ba giao thức con: **SSH-TRANS** (Transport Layer Protocol) thiết lập kênh truyền an toàn, **SSH-AUTH** (User Authentication Protocol) xác thực người dùng và **SSH-CONN** (Connection Protocol) quản lý phiên ứng dụng. SSH-CONN ghép nhiều **kênh logic** trên một kết nối SSH đã mã hóa duy nhất, chẳng hạn phiên shell, lệnh thực thi, SFTP/SCP và chuyển tiếp cổng.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:2972ce9f` — Giao thức con nào của SSH-2 cho phép nhiều kênh logic cùng chạy trên một kết nối an toàn?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 2972ce9f]` `id:434bf367` — Trong SSH-2, giai đoạn thương lượng thuật toán mã hóa, trao đổi khóa và xác thực máy chủ dựa trên host key thuộc giao t…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch5_t07__p7` (1 đại diện + 1 mở rộng)

**Thứ tự xếp chồng SSH-2:** SSH-TRANS nằm **ngay trên TCP** và thực hiện trao đổi khóa, xác thực máy chủ, mã hóa cùng bảo vệ toàn vẹn để tạo kênh truyền an toàn. SSH-AUTH chạy trên kênh đó để xác thực người dùng; sau khi xác thực thành công, SSH-CONN mở và quản lý các kênh logic cho ứng dụng.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:4b225be7` — Trong kiến trúc SSH-2, giao thức con nào nằm ngay trên TCP và tạo kênh truyền an toàn?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 4b225be7]` `id:f296f3e8` — Trong SSH-2, sau khi kênh truyền an toàn đã thiết lập và người dùng đã xác thực, giao thức con nào chịu trách nhiệm mở…

### `[p8]` Nguyên lý cốt lõi — `mmt_ch5_t07__p8` (1 đại diện + 0 mở rộng)

**Dịch vụ quản trị & truyền tệp nhẹ (MMT.pdf):** **SNMP** (Simple Network Management Protocol — UDP cổng `161` cho truy vấn/thiết lập, `162` cho cảnh báo Trap) dùng quản trị thiết bị mạng; **TFTP** (Trivial FTP — UDP cổng `69`) truyền tệp cấu hình/khởi động đơn giản không xác thực.

- `[ĐẠI DIỆN]` (id:`1d35fef3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Cặp giao thức quản trị mạng SNMP và truyền tệp đơn giản TFTP sử dụng giao thức tầng giao vận cùng số hiệu cổng mặc định nào?
  - A. SNMP dùng TCP 161/162; TFTP dùng TCP 69
  - B. SNMP dùng UDP 161/162; TFTP dùng UDP 69 ✅
  - C. SNMP dùng UDP 69; TFTP dùng TCP 21/20
  - D. SNMP dùng TCP 22; TFTP dùng UDP 161
  - *Giải thích:* Cả **SNMP** và **TFTP** đều chạy trên **UDP**: SNMP cổng `161` (quản lý/truy vấn) và `162` (cảnh báo trap); TFTP cổng `69`.
