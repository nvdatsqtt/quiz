# CHƯƠNG 3: Chủ đề 4: Tầng Giao vận (UDP, TCP & Kiểm soát nghẽn)

- **Thời điểm xuất:** `2026-12-31 11:49:22`
- **Môn học:** Mạng Máy tính · **`chapter_id`:** `mmt_ch4`
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 6 sách `MMT.pdf` (Tầng Giao vận)
- **Độ phủ block lý thuyết:** **99/102** block có câu hỏi · **3 block GAP (0 câu hỏi)**
- **Quy mô câu hỏi của chương:** **328 câu** (**135** `[ĐẠI DIỆN]` + **193** `[MỞ RỘNG]`) · Đã gắn neo: **328** · **Chưa gắn neo: 0**

> **Quy ước đọc tệp:** Mỗi câu hỏi xuất hiện đầy đủ 1 lần (ở block đầu tiên nó gắn tới) kèm phương án, đáp án đúng (`✅`), giải thích và metadata. Nếu câu hỏi gắn vào thêm block khác trong cùng chương, tệp ghi 1 dòng tham chiếu chéo `↪ Xem đầy đủ tại [anchor]` để tránh lặp nhưng vẫn bảo toàn 100% ánh xạ.

## Tổng quan độ phủ câu hỏi theo Chuyên đề

| Mã | Chuyên đề | Block có câu / Tổng | Mã neo GAP (0 câu) | Câu ĐD | Câu MR | Chưa gắn neo |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| 3.1 | Tổng quan tầng giao vận, cổng và socket | 16/18 | `t3`, `t6` | 17 | 20 | 0 |
| 3.2 | UDP: cấu trúc, checksum và ứng dụng | 17/17 | — | 22 | 29 | 0 |
| 3.3 | TCP: segment, số thứ tự và cờ điều khiển | 13/14 | `t4` | 31 | 46 | 0 |
| 3.4 | TCP: thiết lập và đóng kết nối | 14/14 | — | 19 | 22 | 0 |
| 3.5 | TCP: truyền tin cậy và ước lượng RTT | 15/15 | — | 21 | 44 | 0 |
| 3.6 | TCP: kiểm soát luồng | 13/13 | — | 14 | 25 | 0 |
| 3.7 | Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS | 11/11 | — | 11 | 7 | 0 |

---

## 3.1. Tổng quan tầng giao vận, cổng và socket

- **`topic_id`:** `mmt_ch4_t01` · **`topic` (tên chuẩn DB):** `Tổng quan tầng giao vận, cổng và socket` · **Blocks:** 18

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t01__f1` (3 đại diện + 6 mở rộng)

| Loại Socket | Khóa tách kênh (Demultiplexing) | Ý nghĩa thực tế |
| --- | --- | --- |
| UDP | Bộ 2: `(IP đích, Port đích)` | 2 client khác IP gửi tới cùng cổng UDP server → vào chung 1 socket |
| TCP | Bộ 4: `(IP nguồn, Port nguồn, IP đích, Port đích)` | Mỗi kết nối TCP từ client tạo 1 socket riêng trên server |

| Dịch vụ | Giao vận | Cổng mặc định phía server |
| --- | --- | --- |
| HTTP | TCP | 80 |
| HTTPS | TCP | 443 |
| SSH | TCP | 22 |
| DNS | UDP/TCP | 53 |
| SMTP | TCP | 25 |
| FTP (điều khiển) | TCP | 21 |
| POP3 | TCP | 110 |
| DHCP | UDP | 67 (server), 68 (client) |
| TFTP | UDP | 69 |
| SNMP | UDP | 161 |
| RIP | UDP | 520 |

- `[ĐẠI DIỆN]` (id:`976457c5` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p4`])
  **Câu hỏi:** Hai tiến trình trên máy A gửi datagram UDP tới cùng một tiến trình đích ở cổng 53 trên máy B. Máy B nhận các datagram này thế nào?
  - A. Máy B chuyển cả hai luồng datagram UDP sang TCP bằng lời gọi accept() trên cổng 53.
  - B. Hai tiến trình trên A bắt buộc dùng chung một cổng nguồn khi gửi tới B.
  - C. Máy B phải mở hai cổng đích UDP riêng, chẳng hạn 53 và 54, cho hai tiến trình gửi.
  - D. Máy B dùng một socket UDP ở cổng 53; cổng nguồn khác nhau giúp trả lời đúng tiến trình. ✅
  - *Giải thích:* Đáp án đúng: Đúng: UDP phân kênh chủ yếu theo địa chỉ/cổng đích, thông tin nguồn đi kèm mỗi datagram. 💡 Nguyên lý gốc (Lập trình socket): UDP Server ( SOCK_DGRAM ) không gọi listen() hay accept() : chỉ cần socket() → bind() → dùng recvfrom() / sendto() kèm địa chỉ nguồn/đích trên từng gói tin độc lập.
- `[ĐẠI DIỆN]` (id:`e21fe1df` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p4`])
  **Câu hỏi:** Vì sao một web server tại một IP và cổng 80 phục vụ đồng thời nhiều kết nối client khác nhau được?
  - A. Mỗi kết nối được phân biệt bằng bộ bốn IP/cổng nguồn và IP/cổng đích, dù cổng đích đều là 80. ✅
  - B. Mỗi kết nối được phân biệt bằng địa chỉ MAC của tab trình duyệt, dù cổng đích đều là 80.
  - C. Mỗi client tự đổi cổng đích của server thành 81, 82, 83 để tránh dùng chung cổng 80.
  - D. Server dùng UDP không trạng thái nên không cần phân biệt các client cùng gửi tới cổng 80.
  - *Giải thích:* Đáp án đúng: Đúng. TCP tách kênh theo bộ 4 (IP nguồn, cổng nguồn, IP đích, cổng đích); các client khác nhau ở IP hoặc cổng nguồn nên mỗi kết nối có socket riêng dù cùng tới cổng 80.
  - `[MỞ RỘNG của e21fe1df]` (id:`1f25a65e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một socket TCP đang hoạt động trên máy chủ được hệ điều hành định danh duy nhất dựa trên bộ 4 thông số (4-tuple) nào?
    - A. (IP nguồn, Cổng nguồn, IP đích, Cổng đích). ✅
    - B. (MAC nguồn, MAC đích, Tên miền, Giao thức).
    - C. (IP đích, Cổng đích).
    - D. (Địa chỉ IP nguồn, Subnet mask).
    - *Giải thích:* Đáp án đúng: Đúng: TCP tách kênh theo đầy đủ bộ 4 (IP nguồn, cổng nguồn, IP đích, cổng đích), nên hai client khác nhau cùng nối vào cổng 80 vẫn có hai socket riêng biệt.
  - `[MỞ RỘNG của e21fe1df]` (id:`6afa6793` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một máy chủ web lắng nghe tại cổng 443 đồng thời phục vụ nhiều khách hàng khác nhau. Khi một segment TCP đến, hệ điều hành dựa vào thông tin nào để chuyển dữ liệu tới đúng kết nối đang hoạt động, dù mọi kết nối đều dùng chung cổng đích 443?
    - A. Chỉ địa chỉ IP đích và cổng đích của máy chủ web
    - B. Chỉ địa chỉ MAC nguồn và cổng nguồn của khách hàng
    - C. Bộ bốn gồm IP nguồn, cổng nguồn, IP đích, cổng đích ✅
    - D. Bộ bốn gồm tên miền, cổng nguồn, giao thức, subnet mask
    - *Giải thích:* Đáp án đúng: Đúng, đây là 4-tuple định danh duy nhất một kết nối TCP đang hoạt động.
  - `[MỞ RỘNG của e21fe1df]` (id:`6d357f65` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một laptop mở đồng thời hai kết nối TCP tới cùng một máy chủ thư có địa chỉ IP 203.0.113.10, cổng 993. Hai kết nối dùng cùng IP nguồn và IP đích, vậy yếu tố nào giúp hệ điều hành chuyển dữ liệu trả về đúng kết nối?
    - A. Địa chỉ MAC của laptop thay đổi theo từng kết nối nên máy chủ dựa vào đó để phân biệt luồng.
    - B. Máy chủ thư tự chuyển mỗi kết nối sang một cổng đích khác 993 để tránh trùng lặp dữ liệu trả về.
    - C. Mỗi kết nối dùng một cổng nguồn tạm thời khác nhau, tạo bộ bốn IP/cổng riêng để phân biệt luồng. ✅
    - D. Trường số thứ tự TCP chứa mã định danh của ứng dụng nên hệ điều hành dùng mã này để tách luồng.
    - *Giải thích:* Đáp án đúng: Đúng vì cổng nguồn tạm thời khác nhau làm bộ bốn IP/cổng của hai kết nối khác nhau.
- `[ĐẠI DIỆN]` (id:`e4df5bac` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
  **Câu hỏi:** Nhóm cổng mặc định nào đúng hoàn toàn cho các dịch vụ sau?
  - A. HTTP TCP 80, HTTPS TCP 443, SSH TCP 22, DNS UDP/TCP 53. ✅
  - B. HTTP TCP 8080, HTTPS TCP 443, SSH TCP 23, DNS UDP/TCP 53.
  - C. HTTP TCP 80, HTTPS TCP 8443, SSH TCP 22, DNS UDP/TCP 67.
  - D. HTTP UDP 80, HTTPS TCP 443, SSH UDP 22, DNS UDP/TCP 53.
  - *Giải thích:* Đáp án đúng: Đúng. Các cổng chuẩn là HTTP dùng TCP 80, HTTPS dùng TCP 443, SSH dùng TCP 22 và DNS dùng UDP/TCP 53.
  - `[MỞ RỘNG của e4df5bac]` (id:`138c9f2c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
    **Câu hỏi:** Cặp số cổng mặc định chuẩn của lần lượt các giao thức DNS, HTTP, HTTPS và SMTP là gì?
    - A. DNS: 53; HTTP: 80; HTTPS: 443; SMTP: 25. ✅
    - B. DNS: 25; HTTP: 80; HTTPS: 443; SMTP: 53.
    - C. DNS: 53; HTTP: 21; HTTPS: 443; SMTP: 110.
    - D. DNS: 67; HTTP: 80; HTTPS: 22; SMTP: 25.
    - *Giải thích:* Đáp án đúng: Đúng: đây là các cổng well-known mặc định — DNS dùng 53, HTTP dùng 80, HTTPS dùng 443 và SMTP dùng 25.
  - `[MỞ RỘNG của e4df5bac]` (id:`d9aea4ef` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
    **Câu hỏi:** Cặp số cổng mặc định chuẩn của lần lượt các giao thức FTP (kênh điều khiển), SSH, POP3 và DHCP phía máy chủ là gì?
    - A. FTP: 21; SSH: 23; POP3: 110; DHCP: 68.
    - B. FTP: 20; SSH: 22; POP3: 143; DHCP: 67.
    - C. FTP: 21; SSH: 22; POP3: 110; DHCP: 67. ✅
    - D. FTP: 21; SSH: 22; POP3: 25; DHCP: 53.
    - *Giải thích:* Đáp án đúng: Đúng vì cả bốn cổng đều khớp với quy ước mặc định chuẩn.
  - `[MỞ RỘNG của e4df5bac]` (id:`ef5d62a7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p7`])
    **Câu hỏi:** Quản trị viên cần mở tường lửa cho máy chủ nội bộ; nhóm cổng mặc định nào đúng hoàn toàn?
    - A. FTP control TCP 20, TELNET TCP 23, SMTP TCP 25, TFTP UDP 69.
    - B. FTP control TCP 21, TELNET TCP 22, SMTP TCP 25, TFTP UDP 69.
    - C. FTP control TCP 21, TELNET TCP 23, SMTP TCP 110, TFTP UDP 69.
    - D. FTP control TCP 21, TELNET TCP 23, SMTP TCP 25, TFTP UDP 69. ✅
    - *Giải thích:* Đáp án đúng: Đúng: FTP control 21, TELNET 23, SMTP 25, TFTP 69.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t01__p1` (4 đại diện + 4 mở rộng)

Tầng Mạng cung cấp truyền thông logic giữa các máy chủ (host-to-host), còn Tầng Giao vận cung cấp truyền thông logic giữa các **tiến trình ứng dụng (process-to-process)** chạy trên các máy chủ khác nhau.

- `[ĐẠI DIỆN]` (id:`3974eed9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Điểm khác biệt cốt lõi về phạm vi giao dữ liệu giữa tầng mạng và tầng giao vận là gì?
  - A. Tầng mạng giao gói giữa hai tiến trình ứng dụng; tầng giao vận giao gói giữa hai máy chủ đầu cuối.
  - B. Tầng mạng giao gói giữa hai máy đầu cuối; tầng giao vận giao dữ liệu giữa hai tiến trình ứng dụng. ✅
  - C. Tầng mạng giao dữ liệu theo số cổng ứng dụng; tầng giao vận định tuyến gói qua các router trung gian.
  - D. Tầng mạng bảo đảm truyền tin cậy đầu-cuối; tầng giao vận chỉ chuyển gói theo địa chỉ IP đích.
  - *Giải thích:* Đáp án đúng: Đúng: Tầng mạng cung cấp truyền thông logic host-to-host bằng địa chỉ IP, còn tầng giao vận dùng số cổng để giao tiếp process-to-process.
  - `[MỞ RỘNG của 3974eed9]` (id:`7d360492` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một gói tin đã được đưa tới đúng máy chủ đích, nơi đang chạy đồng thời trình duyệt web và ứng dụng thư điện tử. Cơ chế nào quyết định dữ liệu được giao cho đúng ứng dụng, và điều đó thể hiện khác biệt cốt lõi nào giữa hai tầng?
    - A. Định tuyến IP chọn ứng dụng theo địa chỉ đích, còn tầng giao vận chỉ chuyển gói qua các router.
    - B. Tầng mạng đưa gói tới máy đích, còn tầng giao vận dùng số cổng để giao cho tiến trình đích. ✅
    - C. Tầng mạng dùng số cổng để chọn tiến trình, còn tầng giao vận dùng địa chỉ IP để chọn máy đích.
    - D. Cả hai tầng đều giao dữ liệu tới tiến trình, nhưng tầng mạng thực hiện việc này tin cậy hơn.
    - *Giải thích:* Đáp án đúng: Đúng: tầng mạng giao theo máy đầu cuối, tầng giao vận giao theo tiến trình ứng dụng bằng số cổng.
- `[ĐẠI DIỆN]` (id:`60b5b4eb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một hệ thống phát trực tiếp âm thanh/hình ảnh thời gian thực (VoIP) nhạy cảm với độ trễ nhưng chấp nhận mất vài gói nhỏ nên chọn giao thức giao vận nào và vì sao?
  - A. TCP vì nó tự động truyền lại mọi gói bị mất để đảm bảo đúng 100%.
  - B. UDP vì tiêu đề nhỏ (8 byte), không bắt tay 3 bước và không dừng chờ truyền lại. ✅
  - C. HTTP vì nó chạy không trạng thái và sử dụng Cookie.
  - D. ARP vì nó phân giải trực tiếp địa chỉ IP sang MAC.
  - *Giải thích:* Đáp án đúng: Đúng: Ứng dụng thời gian thực (VoIP, live streaming) ưu tiên độ trễ thấp nên chọn UDP gọn nhẹ (Header 8 B, không bắt tay, không retransmit).
  - `[MỞ RỘNG của 60b5b4eb]` (id:`6c5df3d2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một trò chơi trực tuyến gửi cập nhật vị trí nhân vật 60 lần mỗi giây; gói cũ bị mất có thể bỏ qua, nhưng việc chờ truyền lại sẽ gây giật hình. Lựa chọn giao vận nào phù hợp nhất?
    - A. TCP, vì cơ chế truyền lại và giữ thứ tự giúp mọi bản cập nhật cũ đều đến đầy đủ trước bản mới.
    - B. UDP, vì không thiết lập kết nối, tiêu đề nhỏ và gói bị mất không chặn các bản cập nhật tiếp theo. ✅
    - C. TCP, vì cửa sổ trượt tự loại bỏ gói đến muộn và chỉ chuyển tiếp bản cập nhật mới nhất cho ứng dụng.
    - D. UDP, vì nó tự động truyền lại chọn lọc và bảo đảm thứ tự tuyệt đối như một luồng dữ liệu tin cậy.
    - *Giải thích:* Đáp án đúng: Đúng vì UDP nhẹ, không thiết lập kết nối và cho phép bỏ qua gói cập nhật đã cũ.
- `[ĐẠI DIỆN]` (id:`7c358061` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p4`])
  **Câu hỏi:** Địa chỉ socket của một đầu kết nối trong mạng TCP/IP được xác định bởi cặp thông tin nào?
  - A. Địa chỉ IP của máy và số hiệu cổng của tiến trình tại đầu kết nối đó. ✅
  - B. Địa chỉ MAC của card mạng và tên miền đầy đủ của máy chủ đích.
  - C. Địa chỉ IP của máy và địa chỉ MAC của bộ định tuyến mặc định.
  - D. Số thứ tự TCP của gói tin và cờ SYN trong tiêu đề đoạn TCP.
  - *Giải thích:* Đáp án đúng: Đúng: IP xác định máy, cổng xác định tiến trình hoặc dịch vụ trên máy. 💡 Nguyên lý gốc (Lập trình socket): Trình tự chuẩn của TCP Server : socket(SOCK_STREAM) → bind() (gắn IP/Port) → listen() (chờ kết nối) → accept() (chấp nhận và tạo socket kết nối mới riêng biệt cho từng client) → recv()/send() → close() . TCP Client chỉ cần socket() → connect() → send()/recv() .
- `[ĐẠI DIỆN]` (id:`b896aee3` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong số các cặp ứng dụng dưới đây, cặp nào bắt buộc ưu tiên **TCP** để không làm hỏng dữ liệu dù có độ trễ lớn hơn UDP?
  - A. Truy vấn DNS nhanh và cấp phát động DHCP.
  - B. Truyền tệp FTP và giao dịch ngân hàng qua HTTPS. ✅
  - C. Gọi thoại VoIP và phát video hội nghị trực tuyến.
  - D. Trò chơi bắn súng góc nhìn thứ nhất đồng bộ vị trí tức thời.
  - *Giải thích:* Đáp án đúng: Đúng: Truyền tệp (FTP) và giao dịch tài chính (HTTPS) yêu cầu toàn vẹn và đúng thứ tự 100% nên bắt buộc dùng TCP.
  - `[MỞ RỘNG của b896aee3]` (id:`9ad44c67` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một ứng dụng đồng bộ sổ cái kế toán giữa hai chi nhánh chấp nhận độ trễ vài giây nhưng không chấp nhận mất, trùng hoặc đảo thứ tự bản ghi. Lựa chọn giao thức tầng giao vận phù hợp nhất là gì?
    - A. Dùng UDP vì header nhỏ và không cần thiết lập kết nối, giúp các bản ghi đến nhanh hơn dù có thể bị mất.
    - B. Dùng TCP vì cơ chế xác nhận, truyền lại và sắp xếp thứ tự giúp dữ liệu đến đầy đủ, đúng trình tự. ✅
    - C. Dùng UDP vì khả năng phát quảng bá giúp mọi chi nhánh nhận cùng lúc mà không cần kiểm tra tính toàn vẹn.
    - D. Dùng TCP vì giao thức này không thiết lập kết nối và luôn truyền dữ liệu với độ trễ thấp hơn UDP.
    - *Giải thích:* Đáp án đúng: TCP đánh đổi độ trễ để bảo đảm độ tin cậy và thứ tự dữ liệu.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của e21fe1df]` (id:`5ba15a5a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một máy chủ DNS dùng UDP cổng 53 nhận truy vấn từ hai máy client khác nhau. Tầng giao vận tại máy chủ chuyển cả hai datagram tới cùng một socket vì việc phân kênh UDP dựa trên yếu tố nào?
    - A. Địa chỉ IP nguồn và cổng nguồn của từng máy client gửi
    - B. Địa chỉ IP đích và cổng đích ghi trong datagram đến ✅
    - C. Địa chỉ MAC nguồn và địa chỉ MAC đích trên liên kết
    - D. Số thứ tự và số xác nhận trong tiêu đề giao vận
    - *Giải thích:* Đáp án đúng: Đúng, UDP phân kênh theo IP đích và cổng đích của datagram.

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t01__t1` (1 đại diện + 1 mở rộng)

Nhầm TCP và UDP tách kênh giống nhau — chỉ có TCP mới phân biệt bằng đầy đủ bộ 4 (4-tuple).

- `[ĐẠI DIỆN]` (id:`1e3d1b8c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t1`])
  **Câu hỏi:** Trên máy chủ, socket UDP chưa kết nối và socket TCP của một kết nối được phân kênh dựa trên thông tin nào?
  - A. UDP dùng cặp (IP đích, cổng đích); TCP dùng bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích). ✅
  - B. UDP dùng bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích); TCP dùng cặp (IP đích, cổng đích).
  - C. UDP dùng cặp (IP nguồn, cổng nguồn); TCP dùng cặp (IP đích, cổng đích) cho mọi kết nối.
  - D. UDP dùng cổng đích và số thứ tự; TCP dùng cổng nguồn và số xác nhận của segment.
  - *Giải thích:* Đáp án đúng: Đúng: UDP chưa kết nối chỉ tách kênh theo bộ 2 (IP đích, cổng đích) nên nhiều client cùng gửi vào một socket, còn TCP tách kênh theo bộ 4 để mỗi kết nối có socket riêng.
  - `[MỞ RỘNG của 1e3d1b8c]` (id:`7a4b6f55` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t1`])
    **Câu hỏi:** Một máy chủ nhận hai datagram UDP cùng gửi tới một địa chỉ IP và cổng 53 nhưng từ hai cổng nguồn khác nhau; đồng thời nhận hai segment TCP cùng gửi tới cổng 443, cùng IP nguồn nhưng khác cổng nguồn. Hệ điều hành phân phối các gói này thế nào?
    - A. Hai datagram vào hai socket UDP khác nhau; hai segment vào cùng một socket TCP.
    - B. Cả hai cặp đều vào cùng một socket đích vì cổng đích trong mỗi cặp giống nhau.
    - C. Hai datagram vào cùng một socket UDP; hai segment vào hai socket TCP khác nhau. ✅
    - D. Cả hai cặp đều tách thành socket riêng vì cổng nguồn trong mỗi cặp khác nhau.
    - *Giải thích:* Đáp án đúng: Đúng: UDP xét đích đến, còn TCP xét cả nguồn và đích của kết nối.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t01__p2` (3 đại diện + 3 mở rộng)

Số cổng (Port Number) dài 16 bit ($0..65535$), chia làm 3 dải: Well-known Ports ($0..1023$ cho dịch vụ chuẩn), Registered Ports ($1024..49151$), Dynamic/Ephemeral Ports ($49152..65535$ cho client tạm thời).

- `[ĐẠI DIỆN]` (id:`22400d04` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Theo IANA, ba dải số cổng 16 bit từ 0 đến 65535 được phân loại như thế nào?
  - A. Well-Known 0–1023, Registered 1024–32767 và Dynamic/Private 32768–65535.
  - B. Well-Known 0–1023, Registered 1024–49151 và Dynamic/Private 49152–65535. ✅
  - C. Well-Known 1–1024, Registered 1025–49152 và Dynamic/Private 49153–65535.
  - D. Well-Known 0–255, Registered 256–49151 và Dynamic/Private 49152–65535.
  - *Giải thích:* Đáp án đúng: Đúng: Well-Known là 0–1023 cho dịch vụ chuẩn, Registered là 1024–49151, còn Dynamic/Private (ephemeral) là 49152–65535 cho client tạm thời.
  - `[MỞ RỘNG của 22400d04]` (id:`32a8168f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Xét bốn số cổng nằm tại các mốc phân chia của IANA là 1023, 1024, 49151 và 49152. Các cổng này lần lượt thuộc những dải nào?
    - A. Well-Known, Well-Known, Registered và Dynamic/Private.
    - B. Well-Known, Registered, Registered và Dynamic/Private. ✅
    - C. Registered, Registered, Dynamic/Private và Dynamic/Private.
    - D. Well-Known, Registered, Dynamic/Private và Dynamic/Private.
    - *Giải thích:* Đáp án đúng: Đúng vì các mốc biên là 1023, 1024–49151 và 49152.
  - `[MỞ RỘNG của 22400d04]` (id:`afaee407` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một máy chủ HTTPS lắng nghe ở cổng 443, một dịch vụ ứng dụng sử dụng cổng 8080 và hệ điều hành cấp cho tiến trình khách cổng nguồn 52341. Theo phân loại của IANA, ba cổng này lần lượt thuộc các dải nào?
    - A. Well-Known, Dynamic/Private và Registered.
    - B. Registered, Well-Known và Dynamic/Private.
    - C. Well-Known, Registered và Dynamic/Private. ✅
    - D. Dynamic/Private, Registered và Well-Known.
    - *Giải thích:* Đáp án đúng: Đúng vì ba cổng lần lượt nằm trong các dải 0–1023, 1024–49151 và 49152–65535.
- `[ĐẠI DIỆN]` (id:`256f8245` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
  **Câu hỏi:** Nhóm cổng Well-Known Ports (cổng hệ thống đã được đăng ký cho các dịch vụ chuẩn như HTTP, FTP, DNS, SMTP) nằm trong khoảng giá trị nào?
  - A. 0 đến 1023. ✅
  - B. 1024 đến 49151.
  - C. 49152 đến 65535.
  - D. 1 đến 255.
  - *Giải thích:* Đáp án đúng: Đúng: IANA dành $0..1023$ cho Well-Known Ports của các dịch vụ chuẩn, ví dụ FTP 21, SMTP 25, DNS 53, HTTP 80.
  - `[MỞ RỘNG của 256f8245]` (id:`24483d00` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Khi một tiến trình client khởi tạo kết nối tới máy chủ, hệ điều hành thường cấp cho nó một cổng nguồn tạm thời thuộc nhóm Dynamic/Private Ports. Nhóm cổng này nằm trong khoảng nào?
    - A. Từ 0 đến 1023.
    - B. Từ 1024 đến 49151.
    - C. Từ 49152 đến 65535. ✅
    - D. Từ 1024 đến 8191.
    - *Giải thích:* Đáp án đúng: Đúng, đây là khoảng Dynamic/Private Ports dùng làm cổng tạm thời cho client.
- `[ĐẠI DIỆN]` (id:`70fc2e57` · diff:`easy` · type:`packet_analysis` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trường Source Port và Destination Port trong TCP/UDP đều dài 16 bit. Giá trị số hiệu cổng lớn nhất có thể biểu diễn là bao nhiêu?
  - A. 65.527, tương ứng giá trị lớn nhất sau khi trừ UDP header 8 byte.
  - B. 32.767, tương ứng giá trị lớn nhất của một trường 15 bit không dấu.
  - C. 1.023, tương ứng giá trị lớn nhất của dải cổng hệ thống quen thuộc.
  - D. 65.535, tương ứng giá trị lớn nhất của một trường 16 bit không dấu. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Trường 16 bit biểu diễn 0–65.535. 💡 Nguyên lý gốc (Wireshark và phân tích gói tin): Đọc nhanh thông số gói tin: UDP Payload = UDP Length - 8 ; TCP Payload = IP Total Length - IP Header - TCP Header ; cặp gói hỏi–đáp (DNS Query → Response) có Source Port và Destination Port đảo ngược nhau .

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t01__t2` (1 đại diện + 1 mở rộng)

Nhầm dải Well-known Ports (`0–1023`, dành cho dịch vụ hệ thống chuẩn) với dải Ephemeral/Dynamic Ports (`49152–65535`, do hệ điều hành cấp tạm cho client).

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:256f8245` — Nhóm cổng Well-Known Ports (cổng hệ thống đã được đăng ký cho các dịch vụ chuẩn như HTTP, FTP, DNS, SMTP) nằm trong kho…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 256f8245]` `id:24483d00` — Khi một tiến trình client khởi tạo kết nối tới máy chủ, hệ điều hành thường cấp cho nó một cổng nguồn tạm thời thuộc nh…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t01__p3` (1 đại diện + 1 mở rộng)

Ghép kênh (Multiplexing) thu gom dữ liệu từ nhiều socket gắn tiêu đề giao vận gửi xuống tầng Mạng; Tách kênh (Demultiplexing) dựa vào thông tin cổng/IP trong tiêu đề để giao đúng socket nhận.

- `[ĐẠI DIỆN]` (id:`742edae7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Nhận định nào đúng về ghép kênh và phân kênh tại tầng giao vận?
  - A. Bên gửi phân kênh dữ liệu về nhiều socket; bên nhận ghép dữ liệu rồi mới đọc số cổng đích.
  - B. Chỉ UDP ghép và phân kênh theo cổng; TCP giao mọi segment cho cùng một socket ứng dụng.
  - C. Ghép kênh dùng FDMA trên cáp vật lý; phân kênh dùng địa chỉ MAC để chọn tiến trình nhận.
  - D. Bên gửi ghép dữ liệu từ nhiều socket và gắn cổng; bên nhận dùng cổng để giao về đúng socket. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì bên gửi thu gom dữ liệu từ nhiều socket, gắn thông tin cổng vào tiêu đề, còn bên nhận dựa vào thông tin đó để giao dữ liệu tới đúng socket.
  - `[MỞ RỘNG của 742edae7]` (id:`de33736b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một máy chủ đồng thời chạy dịch vụ web và thư điện tử, còn máy khách mở trình duyệt cùng lúc với ứng dụng thư. Cơ chế nào giúp tầng giao vận đưa mỗi segment đến đúng tiến trình nhận?
    - A. Bên nhận căn cứ địa chỉ MAC đích trong khung để chọn tiến trình, còn số cổng chỉ dùng khi thiết lập kết nối ban đầu.
    - B. Bên gửi gộp mọi socket thành một luồng duy nhất không gắn cổng, bên nhận tự suy ra tiến trình từ nội dung dữ liệu.
    - C. Bên gửi gắn cổng nguồn và cổng đích vào mỗi segment khi ghép kênh, bên nhận dùng các số cổng đó để phân kênh về đúng socket. ✅
    - D. Bên gửi tách mỗi socket lên một cáp vật lý riêng, bên nhận phân biệt tiến trình theo cổng vật lý của card mạng.
    - *Giải thích:* Đáp án đúng: Đúng: số cổng là thông tin định danh socket dùng cho ghép kênh và phân kênh.

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t01__t3` (0 đại diện + 0 mở rộng)

Nhầm DNS chỉ dùng UDP — DNS dùng UDP/TCP cùng cổng 53, TCP được dùng khi đáp ứng lớn, bị cắt ngắn hoặc truyền vùng.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t01__p4` (4 đại diện + 4 mở rộng)

Phân biệt định danh socket tách kênh: Socket **UDP** chưa kết nối tách kênh chỉ dựa vào bộ 2 `(IP đích, Port đích)`; Socket **TCP** tách kênh dựa vào bộ 4 `(IP nguồn, Port nguồn, IP đích, Port đích)`.

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:1e3d1b8c` — Trên máy chủ, socket UDP chưa kết nối và socket TCP của một kết nối được phân kênh dựa trên thông tin nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 1e3d1b8c]` `id:7a4b6f55` — Một máy chủ nhận hai datagram UDP cùng gửi tới một địa chỉ IP và cổng 53 nhưng từ hai cổng nguồn khác nhau; đồng thời n…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:7c358061` — Địa chỉ socket của một đầu kết nối trong mạng TCP/IP được xác định bởi cặp thông tin nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:976457c5` — Hai tiến trình trên máy A gửi datagram UDP tới cùng một tiến trình đích ở cổng 53 trên máy B. Máy B nhận các datagram n…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e21fe1df` — Vì sao một web server tại một IP và cổng 80 phục vụ đồng thời nhiều kết nối client khác nhau được?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e21fe1df]` `id:1f25a65e` — Một socket TCP đang hoạt động trên máy chủ được hệ điều hành định danh duy nhất dựa trên bộ 4 thông số (4-tuple) nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e21fe1df]` `id:6afa6793` — Một máy chủ web lắng nghe tại cổng 443 đồng thời phục vụ nhiều khách hàng khác nhau. Khi một segment TCP đến, hệ điều h…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e21fe1df]` `id:6d357f65` — Một laptop mở đồng thời hai kết nối TCP tới cùng một máy chủ thư có địa chỉ IP 203.0.113.10, cổng 993. Hai kết nối dùng…

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t01__t4` (1 đại diện + 1 mở rộng)

Cho rằng TCP và UDP không thể dùng trùng số cổng — chúng có không gian cổng riêng và được phân biệt bằng trường Protocol trong tiêu đề IP.

- `[ĐẠI DIỆN]` (id:`5cd6785e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Trên cùng một máy chủ, một ứng dụng dùng TCP cổng 9000 và ứng dụng khác dùng UDP cổng 9000. Về nguyên tắc giao thức, hai ứng dụng có thể dùng cùng số cổng như vậy không?
  - A. Không, vì UDP không sử dụng số cổng.
  - B. Có, vì TCP và UDP có không gian cổng riêng. ✅
  - C. Có, nhưng mọi dữ liệu UDP phải đổi thành TCP trước.
  - D. Không, vì TCP và UDP dùng chung một không gian cổng duy nhất.
  - *Giải thích:* Đáp án đúng: Đúng: TCP và UDP có không gian cổng độc lập; trường Protocol trong tiêu đề IP giúp máy nhận phân biệt segment TCP với datagram UDP dù trùng số cổng.
  - `[MỞ RỘNG của 5cd6785e]` (id:`df73dd12` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một máy chủ nhận hai gói IP cùng có cổng đích 5353, nhưng trường Protocol của gói thứ nhất bằng 6 và của gói thứ hai bằng 17. Hệ điều hành phân phối hai gói này như thế nào?
    - A. Chuyển cả hai cho cùng một socket vì cổng đích của chúng hoàn toàn giống nhau.
    - B. Loại bỏ gói thứ hai vì cổng 5353 đã được giao thức TCP sử dụng trước đó.
    - C. Dùng trường Protocol để chọn TCP hoặc UDP, rồi dùng cổng đích để tìm socket. ✅
    - D. Dùng địa chỉ MAC nguồn để quyết định gói thuộc về ứng dụng TCP hay UDP.
    - *Giải thích:* Đáp án đúng: Đúng: Protocol phân biệt TCP với UDP trước khi cổng đích được xét.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch4_t01__p5` (1 đại diện + 1 mở rộng)

**Ánh xạ ứng dụng với giao vận nền:** Các ứng dụng cần truyền tin cậy, đúng thứ tự như **FTP, POP3, SMTP, HTTP, HTTPS và SSH** thường chạy trên **TCP**. Các ứng dụng ưu tiên độ trễ/chi phí thấp, phát quảng bá hoặc cập nhật định kỳ như **DHCP, TFTP, SNMP và RIP** thường chạy trên **UDP**, tự xử lý mất gói ở tầng ứng dụng nếu cần. **DNS** dùng cả hai: chủ yếu UDP cho truy vấn thông thường, TCP khi đáp ứng lớn, bị cắt ngắn hoặc truyền vùng (zone transfer).

- `[ĐẠI DIỆN]` (id:`35562fd2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Cặp giao thức ứng dụng nào đều dùng TCP làm giao thức giao vận nền theo cách triển khai chuẩn?
  - A. DHCP và TFTP, đều cần truyền dữ liệu tin cậy theo đúng thứ tự.
  - B. SNMP và RIP, đều cần truyền dữ liệu tin cậy theo đúng thứ tự.
  - C. OSPF và ICMP, đều cần truyền dữ liệu tin cậy theo đúng thứ tự.
  - D. FTP và POP3, đều cần truyền dữ liệu tin cậy theo đúng thứ tự. ✅
  - *Giải thích:* Đáp án đúng: Đúng: FTP truyền tệp và POP3 lấy thư đều yêu cầu dữ liệu đầy đủ, đúng thứ tự nên dùng dịch vụ tin cậy của TCP.
  - `[MỞ RỘNG của 35562fd2]` (id:`71d494f6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Một máy trạm cần tra cứu tên miền nhanh và nhận cấu hình IP tự động, đồng thời có thể tự gửi lại yêu cầu nếu gói tin bị mất. Cặp dịch vụ nào dùng UDP theo triển khai chuẩn?
    - A. HTTP và SMTP, vì cả hai đều truyền thông điệp qua kết nối tin cậy.
    - B. FTP và POP3, vì cả hai đều truyền dữ liệu qua kết nối tin cậy.
    - C. DNS truy vấn và DHCP, vì cả hai đều dùng datagram không kết nối. ✅
    - D. SSH và TELNET, vì cả hai đều duy trì phiên làm việc tin cậy.
    - *Giải thích:* Đáp án đúng: Đúng: DNS truy vấn thường dùng UDP cổng 53, DHCP dùng UDP cổng 67/68.

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t01__t5` (1 đại diện + 1 mở rộng)

Nhầm socket lắng nghe với socket kết nối: accept() tạo socket mới cho từng client, còn socket lắng nghe vẫn tiếp tục nhận kết nối mới.

- `[ĐẠI DIỆN]` (id:`842b5968` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
  **Câu hỏi:** Trình tự lời gọi socket chuẩn phía server TCP để sẵn sàng nhận kết nối là gì?
  - A. socket → accept → bind → listen → connect trên socket lắng nghe.
  - B. socket → bind → listen → accept → recv/send trên socket kết nối mới. ✅
  - C. socket → connect → bind → listen → recv/send trên socket lắng nghe.
  - D. socket → listen → bind → connect → accept trên socket kết nối mới.
  - *Giải thích:* Đáp án đúng: Đúng vì socket được bind vào địa chỉ/cổng, chuyển sang listen để chờ kết nối, rồi accept tạo socket kết nối mới cho recv/send với client.
  - `[MỞ RỘNG của 842b5968]` (id:`8ce28270` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
    **Câu hỏi:** Một ứng dụng client TCP muốn kết nối tới server tại 203.0.113.10:443 rồi trao đổi dữ liệu. Trình tự lời gọi socket nào là đúng?
    - A. socket → listen để chờ server → accept kết nối đến → connect tới server → send/recv trên socket mới.
    - B. socket → bind bắt buộc vào cổng 443 → listen trên cổng đó → accept → send/recv trên socket kết nối.
    - C. socket → connect tới địa chỉ server → send/recv trên chính socket đó → close khi kết thúc phiên. ✅
    - D. socket → accept kết nối từ server → bind cổng nguồn ngẫu nhiên → listen → send/recv trên socket lắng nghe.
    - *Giải thích:* Đáp án đúng: Đúng: client tạo socket, connect() tới server, rồi send/recv trên socket đó và close khi xong.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch4_t01__p6` (1 đại diện + 1 mở rộng)

**TCP và UDP có không gian cổng riêng:** Cùng một số cổng có thể đồng thời được dùng bởi một dịch vụ TCP và một dịch vụ UDP mà không xung đột. Hệ điều hành phân biệt chúng nhờ trường `Protocol` trong tiêu đề IP (`6` cho TCP, `17` cho UDP) trước khi tách kênh theo cổng.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:5cd6785e` — Trên cùng một máy chủ, một ứng dụng dùng TCP cổng 9000 và ứng dụng khác dùng UDP cổng 9000. Về nguyên tắc giao thức, ha…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 5cd6785e]` `id:df73dd12` — Một máy chủ nhận hai gói IP cùng có cổng đích 5353, nhưng trường Protocol của gói thứ nhất bằng 6 và của gói thứ hai bằ…

### `[t6]` Bẫy thi thường gặp — `mmt_ch4_t01__t6` (0 đại diện + 0 mở rộng)

Nhầm cổng DHCP: server nghe trên UDP 67, client dùng UDP 68; đồng thời phân biệt FTP điều khiển TCP 21 với dữ liệu FTP chủ động truyền thống trên TCP 20.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch4_t01__p7` (1 đại diện + 3 mở rộng)

**Cổng mặc định của dịch vụ chuẩn:** HTTP `TCP 80`, HTTPS `TCP 443`, SSH `TCP 22`, DNS `UDP/TCP 53`, SMTP `TCP 25`, FTP điều khiển `TCP 21`, POP3 `TCP 110` và DHCP server `UDP 67` (client dùng `UDP 68`). Đây là cổng phía server; cổng phía client thường là cổng tạm thời do hệ điều hành cấp.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e4df5bac` — Nhóm cổng mặc định nào đúng hoàn toàn cho các dịch vụ sau?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e4df5bac]` `id:138c9f2c` — Cặp số cổng mặc định chuẩn của lần lượt các giao thức DNS, HTTP, HTTPS và SMTP là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e4df5bac]` `id:d9aea4ef` — Cặp số cổng mặc định chuẩn của lần lượt các giao thức FTP (kênh điều khiển), SSH, POP3 và DHCP phía máy chủ là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e4df5bac]` `id:ef5d62a7` — Quản trị viên cần mở tường lửa cho máy chủ nội bộ; nhóm cổng mặc định nào đúng hoàn toàn?

### `[t7]` Bẫy thi thường gặp — `mmt_ch4_t01__t7` (1 đại diện + 1 mở rộng)

Cho rằng push luôn hiệu quả hơn pull — push có thể làm tràn đệm nhận nếu bên nhận xử lý chậm và không có kiểm soát luồng/áp lực ngược.

- `[ĐẠI DIỆN]` (id:`9bdeb6ce` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t7`])
  **Câu hỏi:** Vì sao mô hình đẩy (push) cần kiểm soát luồng rõ rệt hơn mô hình kéo (pull)?
  - A. Bên đẩy luôn dùng UDP không có đệm nhận, còn bên kéo luôn dùng TCP có cửa sổ nhận cố định.
  - B. Bên đẩy bị giới hạn bởi địa chỉ IP nguồn, còn bên kéo bị giới hạn bởi số cổng đích của ứng dụng.
  - C. Bên đẩy chỉ gửi khi bên nhận yêu cầu từng khối, còn bên kéo tự gửi liên tục không chờ yêu cầu.
  - D. Bên đẩy gửi trước khi bên nhận yêu cầu nên có thể làm tràn đệm; bên kéo chỉ lấy khi sẵn sàng. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì bên gửi trong mô hình push có thể truyền nhanh hơn tốc độ xử lý hoặc dung lượng đệm của bên nhận, trong khi pull để bên nhận chủ động lấy dữ liệu khi sẵn sàng.
  - `[MỞ RỘNG của 9bdeb6ce]` (id:`ee68e296` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t7`])
    **Câu hỏi:** Một gateway cảm biến tự gửi bản tin đo về máy chủ ngay khi có số liệu, trong khi ứng dụng giám sát chỉ tải bản ghi khi người dùng bấm làm mới. Vì sao trường hợp đầu dễ cần kiểm soát luồng hơn?
    - A. Vì ứng dụng giám sát dùng cổng đích cố định nên máy chủ không cần giới hạn tốc độ gửi dữ liệu về.
    - B. Vì gateway tự quyết định tốc độ gửi nên có thể vượt khả năng xử lý và làm đầy đệm nhận của máy chủ. ✅
    - C. Vì bản tin cảm biến luôn đi qua UDP nên máy chủ không có đệm nhận để lưu trữ dữ liệu tạm thời.
    - D. Vì thao tác bấm làm mới tạo yêu cầu rõ ràng nên máy chủ buộc phải gửi nhanh hơn khả năng nhận.
    - *Giải thích:* Đáp án đúng: Đúng: bên đẩy tự quyết định nhịp gửi, có thể làm đầy đệm nhận của bên nhận.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch4_t01__p8` (1 đại diện + 1 mở rộng)

**Trình tự socket TCP phía server:** `socket()` tạo socket, `bind()` gắn socket với địa chỉ IP/cổng cục bộ, `listen()` chuyển socket thành socket lắng nghe và thiết lập hàng đợi kết nối chờ, rồi `accept()` lấy một kết nối đã hoàn tất bắt tay ra khỏi hàng đợi. `accept()` tạo một **socket kết nối mới** dành riêng cho client đó để trao đổi dữ liệu, trong khi socket lắng nghe ban đầu vẫn tiếp tục chờ các client khác.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:842b5968` — Trình tự lời gọi socket chuẩn phía server TCP để sẵn sàng nhận kết nối là gì?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 842b5968]` `id:8ce28270` — Một ứng dụng client TCP muốn kết nối tới server tại 203.0.113.10:443 rồi trao đổi dữ liệu. Trình tự lời gọi socket nào…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch4_t01__p9` (1 đại diện + 1 mở rộng)

**Mô hình push và pull:** Trong mô hình **push**, bên gửi chủ động đẩy dữ liệu sang bên nhận ngay khi có dữ liệu; nếu ứng dụng nhận đọc chậm hơn tốc độ dữ liệu đến, đệm nhận sẽ đầy và có thể tràn, gây mất dữ liệu hoặc buộc phải tạo áp lực ngược (backpressure). Trong mô hình **pull**, bên nhận chủ động yêu cầu/đọc dữ liệu theo nhịp của mình nên dễ kiểm soát tốc độ hơn. Kiểm soát luồng của TCP giúp hạn chế tràn đệm trong mô hình push bằng cách giới hạn lượng dữ liệu chưa được xác nhận theo cửa sổ nhận còn trống.

- ↪ *(Xem đầy đủ tại `t7`)* `[ĐẠI DIỆN]` `id:9bdeb6ce` — Vì sao mô hình đẩy (push) cần kiểm soát luồng rõ rệt hơn mô hình kéo (pull)?
  - ↪ *(Xem đầy đủ tại `t7`)* `[MỞ RỘNG của 9bdeb6ce]` `id:ee68e296` — Một gateway cảm biến tự gửi bản tin đo về máy chủ ngay khi có số liệu, trong khi ứng dụng giám sát chỉ tải bản ghi khi…

### `[p10]` Nguyên lý cốt lõi — `mmt_ch4_t01__p10` (1 đại diện + 1 mở rộng)

**Tệp `/etc/services` trên UNIX/Linux:** Tệp này ánh xạ tên dịch vụ với số cổng và giao thức, ví dụ `http 80/tcp` hoặc `domain 53/udp`, để chương trình tra cứu cổng chuẩn theo tên dịch vụ. Việc có một dòng trong tệp chỉ cho biết ánh xạ quy ước, không chứng tỏ dịch vụ đó đang thực sự chạy trên máy.

- `[ĐẠI DIỆN]` (id:`a96aeb74` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p10`])
  **Câu hỏi:** Trên UNIX/Linux, tệp văn bản nào thường liệt kê đối chiếu tên dịch vụ với số cổng và giao thức?
  - A. /etc/resolv.conf, chứa tên dịch vụ, cổng/giao thức và bí danh.
  - B. /var/log/syslog, chứa tên dịch vụ, cổng/giao thức và bí danh.
  - C. /etc/services, chứa tên dịch vụ, cổng/giao thức và bí danh. ✅
  - D. /etc/hosts, chứa tên dịch vụ, cổng/giao thức và bí danh.
  - *Giải thích:* Đáp án đúng: Đúng vì /etc/services liệt kê tên dịch vụ cùng số cổng, giao thức vận chuyển và các bí danh của dịch vụ.
  - `[MỞ RỘNG của a96aeb74]` (id:`0ca29d77` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p10`])
    **Câu hỏi:** Một dòng trong tệp /etc/services trên Linux có dạng “domain 53/udp # name-server”. Dòng này cho biết điều gì?
    - A. Máy chủ DNS mặc định của hệ thống sử dụng địa chỉ IP có số cuối là 53.
    - B. Tên miền domain được ánh xạ tĩnh tới địa chỉ IP kết thúc bằng số 53.
    - C. Dịch vụ domain được gán số cổng 53 khi hoạt động với giao thức UDP. ✅
    - D. Nhật ký hệ thống ghi lại 53 truy vấn DNS được gửi qua giao thức UDP.
    - *Giải thích:* Đáp án đúng: Đúng: đây là cách /etc/services ghi tên dịch vụ, số cổng và giao thức.

---

## 3.2. UDP: cấu trúc, checksum và ứng dụng

- **`topic_id`:** `mmt_ch4_t02` · **`topic` (tên chuẩn DB):** `UDP: cấu trúc, checksum và ứng dụng` · **Blocks:** 17

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t02__f1` (10 đại diện + 16 mở rộng)

| Trường Header UDP (8 byte cố định) | Byte | Bit | Độ dài |
| --- | --- | --- | --- |
| `Source Port` | Byte 1–2 | Bit 0–15 | 16 bit |
| `Destination Port` | Byte 3–4 | Bit 16–31 | 16 bit |
| `Length` (Header + Payload) | Byte 5–6 | Bit 32–47 | 16 bit |
| `Checksum` | Byte 7–8 | Bit 48–63 | 16 bit |

Payload bắt đầu từ **byte thứ 9**; $\text{UDP Payload} = \text{UDP Length} - 8\text{ byte}$.

$\text{Checksum}=\overline{\text{fold}_{16}\left(\sum_i w_i\right)}$; bên nhận kiểm tra $\text{fold}_{16}\left(\sum_i w_i+\text{Checksum}\right)=\text{0xFFFF}$ nếu datagram không bị lỗi.

- `[ĐẠI DIỆN]` (id:`1047016a` · diff:`medium` · type:`calculation` · tier:`tier2` · neo:[`f1`, `t1`])
  **Câu hỏi:** Trường Length của UDP và Total Length của IPv4 đều dài 16 bit. Nếu UDP header dài 8 byte và IPv4 header tối thiểu 20 byte, payload UDP tối đa theo riêng giới hạn UDP và theo một IPv4 datagram lần lượt là bao nhiêu?
  - A. 65.535 byte theo giới hạn UDP; 65.515 byte khi tính cả IPv4 header tối thiểu.
  - B. 65.507 byte theo giới hạn UDP; 65.527 byte khi tính cả IPv4 header tối thiểu.
  - C. 65.527 byte theo giới hạn UDP; 65.519 byte khi tính cả IPv4 header tối thiểu.
  - D. 65.527 byte theo giới hạn UDP; 65.507 byte khi tính cả IPv4 header tối thiểu. ✅
  - *Giải thích:* Đáp án đúng: Đúng: 65.535 − 8 = 65.527; nếu giới hạn bởi IPv4 thì 65.535 − 20 − 8 = 65.507 byte. 💡 Nguyên lý gốc (Wireshark và phân tích gói tin): Đọc nhanh thông số gói tin: UDP Payload = UDP Length - 8 ; TCP Payload = IP Total Length - IP Header - TCP Header ; cặp gói hỏi–đáp (DNS Query → Response) có Source Port và Destination Port đảo ngược nhau .
- `[ĐẠI DIỆN]` (id:`1baf3bcf` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một UDP datagram chứa 40 byte dữ liệu của tầng ứng dụng. Giá trị đúng của trường Length trong UDP header là bao nhiêu?
  - A. 40 byte, chỉ tính phần dữ liệu ứng dụng
  - B. 56 byte, tính cả header IP tối thiểu
  - C. 48 byte, tính cả header UDP tám byte ✅
  - D. 60 byte, tính cả header IP và header UDP
  - *Giải thích:* Đáp án đúng: Đúng, vì 8 byte UDP header cộng 40 byte dữ liệu bằng 48 byte.
- `[ĐẠI DIỆN]` (id:`1c6ead71` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Tiêu đề UDP dài bao nhiêu và gồm những trường nào?
  - A. Thay đổi 8–40 byte: cổng nguồn, cổng đích, cửa sổ nhận và các tùy chọn UDP.
  - B. Cố định 20 byte: cổng nguồn, cổng đích, số thứ tự, số xác nhận và checksum.
  - C. Cố định 8 byte: cổng nguồn, cổng đích, độ dài và checksum, mỗi trường 16 bit. ✅
  - D. Cố định 12 byte: cổng nguồn, cổng đích, độ dài, checksum và số thứ tự 32 bit.
  - *Giải thích:* Đáp án đúng: Đúng: UDP header cố định 8 byte gồm bốn trường 16 bit: cổng nguồn, cổng đích, độ dài và checksum.
  - `[MỞ RỘNG của 1c6ead71]` (id:`0d5a7961` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong tiêu đề UDP 8 byte, hai byte ở vị trí thứ 5–6 (tính từ 1) chứa trường nào và giá trị tối thiểu của trường đó là bao nhiêu?
    - A. Trường checksum của toàn bộ datagram, giá trị tối thiểu là 0 byte.
    - B. Trường cổng đích của tiến trình nhận, giá trị tối thiểu là 2 byte.
    - C. Trường độ dài tiêu đề cộng dữ liệu, giá trị tối thiểu là 8 byte. ✅
    - D. Trường số thứ tự của datagram được gửi, giá trị tối thiểu là 4 byte.
    - *Giải thích:* Đáp án đúng: Đúng: byte 5–6 là trường độ dài; datagram rỗng vẫn gồm tiêu đề 8 byte.
  - `[MỞ RỘNG của 1c6ead71]` (id:`167208b1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một ứng dụng gửi 100 byte dữ liệu qua UDP. Trường Length trong UDP header có giá trị và ý nghĩa nào sau đây?
    - A. 100 byte, chỉ tính phần dữ liệu của ứng dụng gửi đi
    - B. 108 byte, tính cả header UDP và dữ liệu ứng dụng ✅
    - C. 128 byte, tính cả header IP, header UDP và dữ liệu
    - D. 8 byte, chỉ tính phần header cố định của giao thức UDP
    - *Giải thích:* Đáp án đúng: Đúng vì Length bằng 8 byte header cộng 100 byte dữ liệu.
  - `[MỞ RỘNG của 1c6ead71]` (id:`53ce742e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong phần đầu (header) cố định 8 byte của UDP gồm 4 trường, mỗi trường có kích thước 2 byte. Bốn trường đó là gì?
    - A. Source Port, Destination Port, Length, Checksum. ✅
    - B. Sequence Number, Ack Number, Window Size, Flags.
    - C. Source IP, Destination IP, TTL, Protocol.
    - D. MAC nguồn, MAC đích, Type, FCS.
    - *Giải thích:* Đáp án đúng: Đúng: UDP header gồm đúng Source Port, Destination Port, Length và Checksum, mỗi trường 16 bit.
- `[ĐẠI DIỆN]` (id:`3b76ff2f` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Header UDP cố định dài 8 byte, tính từ byte 1 đến byte 8. Dữ liệu UDP bắt đầu ở byte thứ mấy?
  - A. Byte thứ 5, ngay sau hai trường cổng nguồn và cổng đích.
  - B. Byte thứ 21, ngay sau header tối thiểu của một segment TCP.
  - C. Byte thứ 9, ngay sau bốn trường 16 bit của header UDP. ✅
  - D. Byte thứ 8, trùng với byte cuối của trường checksum UDP.
  - *Giải thích:* Đáp án đúng: Đúng. Header UDP gồm bốn trường 16 bit chiếm byte 1–8, nên payload bắt đầu ngay ở byte 9.
  - `[MỞ RỘNG của 3b76ff2f]` (id:`9f55e39c` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một datagram UDP có giá trị trường Length bằng 58 byte. Biết header UDP cố định dài 8 byte, phần dữ liệu (payload) của datagram dài bao nhiêu byte?
    - A. 66 byte, bằng tổng Length cộng với độ dài header UDP.
    - B. 50 byte, bằng Length trừ đi 8 byte của header UDP. ✅
    - C. 58 byte, bằng đúng giá trị ghi trong trường Length.
    - D. 42 byte, bằng Length trừ đi hai lần độ dài header.
    - *Giải thích:* Đáp án đúng: Đúng: 58 - 8 = 50 byte dữ liệu.
  - `[MỞ RỘNG của 3b76ff2f]` (id:`a6a598bb` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một gói IP có độ dài tối đa 65.535 byte, header IP dài 20 byte và header UDP dài 8 byte. Phần dữ liệu UDP tối đa có thể chứa bao nhiêu byte?
    - A. 65.535 byte, bằng toàn bộ độ dài tối đa của gói IP.
    - B. 65.527 byte, bằng độ dài IP trừ đi header UDP 8 byte.
    - C. 65.515 byte, bằng độ dài IP trừ đi header IP 20 byte.
    - D. 65.507 byte, bằng độ dài IP trừ cả hai header IP, UDP. ✅
    - *Giải thích:* Đáp án đúng: Đúng: 65.535 - 20 - 8 = 65.507 byte.
- `[ĐẠI DIỆN]` (id:`48725ee5` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
  **Câu hỏi:** Ba từ 16 bit cần tính checksum là 0x6660, 0x5555 và 0x8F0C. Sau cộng bù một có nhớ vòng và đảo bit, checksum là gì?
  - A. 0x4AC1, tổng chưa gập nhớ và chưa đảo bit.
  - B. 0xB53D, đảo bit của tổng đã gập nhớ 0x4AC2. ✅
  - C. 0x4AC2, tổng đã gập nhớ trước khi đảo bit.
  - D. 0xB53E, đảo bit của tổng chưa cộng nhớ vòng.
  - *Giải thích:* Đáp án đúng: Đúng. Gập bit nhớ của $0x14AC1$ được $0x4AC2$, đảo toàn bộ bit cho checksum $0xB53D$.
  - `[MỞ RỘNG của 48725ee5]` (id:`2fd6610c` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Ba từ 16 bit cần tính checksum là 0xA1B2, 0x3C4D và 0x5E6F. Sau cộng bù một có nhớ vòng và đảo bit, checksum là gì?
    - A. 0x3C6E, tổng chưa gập nhớ và chưa đảo bit.
    - B. 0xC391, đảo bit của tổng chưa cộng nhớ vòng.
    - C. 0xC390, đảo bit của tổng đã gập nhớ 0x3C6F. ✅
    - D. 0x3C6F, tổng đã gập nhớ trước khi đảo bit.
    - *Giải thích:* Đáp án đúng: Đúng: tổng 0x13C6E gập nhớ thành 0x3C6F, đảo bit được 0xC390.
  - `[MỞ RỘNG của 48725ee5]` (id:`66b091b5` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Ba từ 16 bit cần tính checksum là 0x1234, 0x5678 và 0x9ABC. Sau cộng bù một có nhớ vòng và đảo bit, checksum là gì?
    - A. 0x0369, tổng đã gập nhớ trước khi đảo bit.
    - B. 0xFC96, đảo bit của tổng đã gập nhớ 0x0369. ✅
    - C. 0x0368, tổng chưa gập nhớ và chưa đảo bit.
    - D. 0xFC97, đảo bit của tổng chưa cộng nhớ vòng.
    - *Giải thích:* Đáp án đúng: Đúng: tổng 0x10368 gập nhớ thành 0x0369, đảo bit được 0xFC96.
- `[ĐẠI DIỆN]` (id:`4906d8a9` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
  **Câu hỏi:** Giả sử phần dữ liệu cần tính Checksum chỉ gồm hai từ 16-bit là 1110011001100110 và 1101010101010101. Sau khi cộng hai từ có cộng vòng bit nhớ (wrap-around carry) rồi lấy bù 1 (đảo toàn bộ bit), giá trị Checksum 16-bit thu được là bao nhiêu?
  - A. 0100010001000011. ✅
  - B. 1011101110111100.
  - C. 0100010001000100.
  - D. 1011101110111011.
  - *Giải thích:* Đáp án đúng: Đúng. Tổng ban đầu là $1\,1011101110111011$; cộng vòng bit nhớ được $1011101110111100$, đảo bit cho $0100010001000011$.
  - `[MỞ RỘNG của 4906d8a9]` (id:`693ebee6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p5`])
    **Câu hỏi:** Giả sử phần dữ liệu cần tính Checksum chỉ gồm hai từ 16-bit là 0110110110010100 và 0101001110100110. Sau khi cộng hai từ có cộng vòng bit nhớ nếu phát sinh, rồi lấy bù 1 (đảo toàn bộ bit), giá trị Checksum 16-bit thu được là bao nhiêu?
    - A. 1100000100111010
    - B. 0011111011000101 ✅
    - C. 0011111011000100
    - D. 0011111011000110
    - *Giải thích:* Đáp án đúng: Đúng: tổng không có bit nhớ vòng, sau đó lấy bù 1 toàn bộ 16 bit.
- `[ĐẠI DIỆN]` (id:`98c8184e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trong tiêu đề UDP cố định 8 byte (64 bit), hai trường Length và Checksum lần lượt nằm tại vị trí nào?
  - A. Byte 5–6 (bit 32–47) và Byte 7–8 (bit 48–63). ✅
  - B. Byte 1–2 (bit 0–15) và Byte 3–4 (bit 16–31).
  - C. Byte 3–4 (bit 16–31) và Byte 5–6 (bit 32–47).
  - D. Byte 7–8 (bit 48–63) và Byte 9–10 (bit 64–79).
  - *Giải thích:* Đáp án đúng: Đúng. Bốn trường 16-bit xếp theo thứ tự Source Port, Destination Port, Length rồi Checksum, nên Length ở byte 5–6 và Checksum ở byte 7–8.
  - `[MỞ RỘNG của 98c8184e]` (id:`6bc2bea4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong tiêu đề UDP cố định 8 byte (64 bit), hai trường Source Port và Destination Port lần lượt nằm tại vị trí nào?
    - A. Byte 3–4 (bit 16–31) và Byte 1–2 (bit 0–15).
    - B. Byte 1–2 (bit 0–15) và Byte 3–4 (bit 16–31). ✅
    - C. Byte 5–6 (bit 32–47) và Byte 7–8 (bit 48–63).
    - D. Byte 1–2 (bit 0–15) và Byte 5–6 (bit 32–47).
    - *Giải thích:* Đáp án đúng: Đúng vì Source Port là trường 16 bit đầu tiên và Destination Port là trường 16 bit thứ hai.
- `[ĐẠI DIỆN]` (id:`cc54465b` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`f1`, `p10`])
  **Câu hỏi:** Tiêu đề UDP dạng hex là CB84000D001C001C. Cổng nguồn, cổng đích, tổng độ dài UDP và độ dài dữ liệu lần lượt là gì?
  - A. Cổng nguồn 52100; cổng đích 13; tổng độ dài 28 byte; dữ liệu 20 byte. ✅
  - B. Cổng nguồn 52100; cổng đích 13; tổng độ dài 28 byte; dữ liệu 28 byte.
  - C. Cổng nguồn 13; cổng đích 52100; tổng độ dài 20 byte; dữ liệu 12 byte.
  - D. Cổng nguồn 52100; cổng đích 16; tổng độ dài 28 byte; dữ liệu 20 byte.
  - *Giải thích:* Đáp án đúng: Đúng. Tách bốn trường 16 bit: CB84 = 52100, 000D = 13, 001C = 28 và checksum 001C. Trường length tính cả header nên dữ liệu dài 28 − 8 = 20 byte.
- `[ĐẠI DIỆN]` (id:`e5d74856` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`, `t1`])
  **Câu hỏi:** Trong một UDP Datagram (Header cố định 8 byte), phần dữ liệu ứng dụng (Payload) bắt đầu từ byte thứ mấy và nếu trường `Length = 520` thì Payload dài bao nhiêu byte?
  - A. Bắt đầu từ byte 8; Payload = 520 byte.
  - B. Bắt đầu từ byte 9; Payload = 512 byte. ✅
  - C. Bắt đầu từ byte 9; Payload = 528 byte.
  - D. Bắt đầu từ byte 21; Payload = 500 byte.
  - *Giải thích:* Đáp án đúng: Đúng: UDP Header chiếm byte 1–8 nên Payload bắt đầu từ byte thứ 9 và có độ dài = 520 - 8 = 512 byte.
  - `[MỞ RỘNG của e5d74856]` (id:`21aa59b8` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một UDP datagram có trường Length bằng 40 byte. Biết UDP header dài 8 byte. Phần dữ liệu ứng dụng dài bao nhiêu?
    - A. 40 byte.
    - B. 48 byte.
    - C. 8 byte.
    - D. 32 byte. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Phần dữ liệu bằng $40 - 8 = 32$ byte, theo công thức $\text{Payload} = \text{Length} - 8$.
  - `[MỞ RỘNG của e5d74856]` (id:`3407db31` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một UDP datagram có trường Length bằng 72 byte và UDP header dài 8 byte. Phần dữ liệu ứng dụng trong datagram dài bao nhiêu?
    - A. 80 byte.
    - B. 64 byte. ✅
    - C. 72 byte.
    - D. 56 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 72 byte trừ 8 byte header bằng 64 byte dữ liệu.
  - `[MỞ RỘNG của e5d74856]` (id:`7759af13` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`, `t1`])
    **Câu hỏi:** Một ứng dụng tạo Payload dài 736 byte để đóng gói trong UDP Datagram có Header cố định 8 byte. Payload bắt đầu từ byte thứ mấy (đếm từ 1) và trường Length của UDP bằng bao nhiêu?
    - A. Bắt đầu từ byte 9; Length = 728 byte.
    - B. Bắt đầu từ byte 9; Length = 744 byte. ✅
    - C. Bắt đầu từ byte 8; Length = 744 byte.
    - D. Bắt đầu từ byte 21; Length = 756 byte.
    - *Giải thích:* Đáp án đúng: Đúng: Payload bắt đầu từ byte 9 và Length = 736 + 8 = 744 byte.
  - `[MỞ RỘNG của e5d74856]` (id:`7aa92ea6` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`, `t1`])
    **Câu hỏi:** Một UDP Datagram có Header cố định 8 byte và trường Length = 1048. Phần dữ liệu ứng dụng (Payload) bắt đầu từ byte thứ mấy (đếm từ 1) và dài bao nhiêu byte?
    - A. Bắt đầu từ byte 8; Payload dài 1040 byte.
    - B. Bắt đầu từ byte 9; Payload dài 1056 byte.
    - C. Bắt đầu từ byte 9; Payload dài 1040 byte. ✅
    - D. Bắt đầu từ byte 21; Payload dài 1028 byte.
    - *Giải thích:* Đáp án đúng: Đúng: Payload bắt đầu sau 8 byte Header và dài 1048 - 8 = 1040 byte.
  - `[MỞ RỘNG của e5d74856]` (id:`b64ef5e0` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một ứng dụng gửi 125 byte dữ liệu qua UDP, biết UDP header dài 8 byte. Trường Length trong UDP header có giá trị bao nhiêu?
    - A. 117 byte.
    - B. 125 byte.
    - C. 133 byte. ✅
    - D. 141 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 125 byte dữ liệu cộng 8 byte header bằng 133 byte.
- `[ĐẠI DIỆN]` (id:`fa8f41e4` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Với IPv4 không dùng jumbo datagram, gói IPv4 tối đa 65.535 byte, header IPv4 tối thiểu 20 byte và header UDP 8 byte. Dữ liệu ứng dụng tối đa trong một datagram UDP là bao nhiêu?
  - A. 65.535 byte, bằng giới hạn độ dài tối đa của toàn bộ gói IPv4.
  - B. 65.507 byte, sau khi trừ 20 byte header IPv4 và 8 byte header UDP. ✅
  - C. 65.515 byte, sau khi trừ 20 byte header IPv4 khỏi giới hạn gói IPv4.
  - D. 65.527 byte, sau khi trừ 8 byte header UDP khỏi giới hạn gói IPv4.
  - *Giải thích:* Đáp án đúng: Đúng vì phải trừ cả hai phần tiêu đề khỏi giới hạn gói IPv4: $65.535-20-8=65.507$ byte dữ liệu ứng dụng tối đa.
  - `[MỞ RỘNG của fa8f41e4]` (id:`e2a1af41` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một đường truyền có MTU 1.500 byte, tức độ dài tối đa của gói IPv4 là 1.500 byte. Header IPv4 dài 20 byte, header UDP dài 8 byte và gói không bị phân mảnh. Dữ liệu ứng dụng tối đa trong một datagram UDP là bao nhiêu?
    - A. 1.472 byte, sau khi trừ 20 byte header IPv4 và 8 byte header UDP. ✅
    - B. 1.480 byte, sau khi chỉ trừ 20 byte header IPv4 khỏi giới hạn MTU.
    - C. 1.492 byte, sau khi chỉ trừ 8 byte header UDP khỏi giới hạn MTU.
    - D. 1.500 byte, bằng giới hạn độ dài tối đa của toàn bộ gói IPv4.
    - *Giải thích:* Đáp án đúng: Đúng vì đã trừ cả header IPv4 và header UDP khỏi MTU.
  - `[MỞ RỘNG của fa8f41e4]` (id:`f820c743` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một gói IPv4 có trường Total Length bằng 65.535 byte, header IPv4 dài 24 byte do chứa options và header UDP dài 8 byte. Dữ liệu ứng dụng tối đa trong một datagram UDP là bao nhiêu?
    - A. 65.535 byte, bằng giới hạn độ dài tối đa của toàn bộ gói IPv4.
    - B. 65.511 byte, sau khi chỉ trừ 24 byte header IPv4 khỏi gói IPv4.
    - C. 65.503 byte, sau khi trừ 24 byte header IPv4 và 8 byte header UDP. ✅
    - D. 65.527 byte, sau khi chỉ trừ 8 byte header UDP khỏi gói IPv4.
    - *Giải thích:* Đáp án đúng: Đúng vì đã trừ cả header IPv4 và header UDP khỏi tổng độ dài.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t02__p1` (1 đại diện + 2 mở rộng)

UDP (User Datagram Protocol) là giao thức không kết nối (không bắt tay), không đảm bảo tin cậy, không kiểm soát luồng/nghẽn → độ trễ thấp, tiêu đề cực gọn cố định **8 byte**.

- `[ĐẠI DIỆN]` (id:`5d55042d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p4`])
  **Câu hỏi:** Vì sao các ứng dụng thời gian thực như gọi thoại VoIP hoặc truyền video trực tiếp thường ưu tiên dùng UDP thay vì TCP?
  - A. Vì UDP không bắt tay, không chờ truyền lại gói mất và không bóp băng thông đột ngột. ✅
  - B. Vì UDP đảm bảo mọi gói tin đều tới đích đầy đủ và đúng thứ tự trên Internet.
  - C. Vì UDP dùng header bốn mươi byte để chứa sẵn dữ liệu âm thanh và hình ảnh.
  - D. Vì UDP tự động mã hóa và xác thực toàn bộ luồng video trước khi truyền đi.
  - *Giải thích:* Đáp án đúng: Đúng: VoIP và livestream nhạy cảm với độ trễ hơn mất vài gói, nên việc không bắt tay, không chờ truyền lại và không kiểm soát nghẽn giúp luồng phát liên tục, ít giật.
  - `[MỞ RỘNG của 5d55042d]` (id:`7abf0bb0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `p4`])
    **Câu hỏi:** Trong game bắn súng trực tuyến, máy khách gửi cập nhật vị trí nhân vật 60 lần mỗi giây và dữ liệu cũ nhanh chóng hết giá trị. Vì sao nhà phát triển thường chọn UDP cho luồng cập nhật này thay vì TCP?
    - A. Vì UDP tự sắp xếp lại mọi gói đến sai thứ tự và yêu cầu gửi lại các gói bị mất.
    - B. Vì UDP nén toàn bộ dữ liệu vị trí vào header 8 byte nên không cần truyền payload nữa.
    - C. Vì UDP gửi ngay không bắt tay, gói mất bị bỏ qua để giữ độ trễ thấp cho dữ liệu mới. ✅
    - D. Vì UDP kiểm soát nghẽn chặt chẽ nên tốc độ gửi luôn ổn định bất kể tình trạng mạng.
    - *Giải thích:* Đáp án đúng: Đúng: UDP ưu tiên tốc độ và độ trễ thấp, chấp nhận mất gói thay vì chờ dữ liệu cũ.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 2a4dd1e4]` (id:`c886eb49` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong IPv4, khi trường Checksum trong header UDP có giá trị 0, điều đó có ý nghĩa gì?
    - A. Bên nhận phải gửi NAK để yêu cầu bên gửi tính lại checksum của datagram.
    - B. Datagram chắc chắn đã bị lỗi và phải bị hủy ngay tại tầng giao vận.
    - C. Bên gửi không tính checksum, nên bên nhận không kiểm tra lỗi bằng trường này. ✅
    - D. Checksum tính được bằng 0 nên được giữ nguyên để bên nhận kiểm chứng.
    - *Giải thích:* Đáp án đúng: Đúng: 0 nghĩa là bên gửi không tạo checksum trong IPv4.

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t02__t1` (4 đại diện + 7 mở rộng)

Quên trừ 8 byte tiêu đề UDP khi tính kích thước phần dữ liệu (Payload) từ trường Length.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1047016a` — Trường Length của UDP và Total Length của IPv4 đều dài 16 bit. Nếu UDP header dài 8 byte và IPv4 header tối thiểu 20 by…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e5d74856` — Trong một UDP Datagram (Header cố định 8 byte), phần dữ liệu ứng dụng (Payload) bắt đầu từ byte thứ mấy và nếu trường `…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:21aa59b8` — Một UDP datagram có trường Length bằng 40 byte. Biết UDP header dài 8 byte. Phần dữ liệu ứng dụng dài bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:3407db31` — Một UDP datagram có trường Length bằng 72 byte và UDP header dài 8 byte. Phần dữ liệu ứng dụng trong datagram dài bao n…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:7759af13` — Một ứng dụng tạo Payload dài 736 byte để đóng gói trong UDP Datagram có Header cố định 8 byte. Payload bắt đầu từ byte…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:7aa92ea6` — Một UDP Datagram có Header cố định 8 byte và trường Length = 1048. Phần dữ liệu ứng dụng (Payload) bắt đầu từ byte thứ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:b64ef5e0` — Một ứng dụng gửi 125 byte dữ liệu qua UDP, biết UDP header dài 8 byte. Trường Length trong UDP header có giá trị bao nh…
- `[ĐẠI DIỆN]` (id:`f33add0f` · diff:`hard` · type:`packet_analysis` · tier:`tier1` · neo:[`p10`, `t1`])
  **Câu hỏi:** Tiêu đề UDP dạng hex là C3500035002AA1B2. Dựa vào cổng đích, đây là dịch vụ nào và dữ liệu ứng dụng dài bao nhiêu?
  - A. DNS, vì cổng đích 0035 hex bằng 53; dữ liệu dài 42 byte, bằng trường độ dài.
  - B. HTTP, vì cổng đích 0035 hex bằng 80; dữ liệu dài 42 byte, bằng trường độ dài.
  - C. DNS, vì cổng đích 0035 hex bằng 53; dữ liệu dài 34 byte sau khi trừ header. ✅
  - D. DHCP, vì cổng đích 0035 hex bằng 67; dữ liệu dài 34 byte sau khi trừ header.
  - *Giải thích:* Đáp án đúng: Đúng. Cổng đích 0x0035 = 53, là DNS. Trường length 0x002A = 42 byte tính cả 8 byte UDP header, nên dữ liệu ứng dụng dài 34 byte.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fa8f41e4` — Với IPv4 không dùng jumbo datagram, gói IPv4 tối đa 65.535 byte, header IPv4 tối thiểu 20 byte và header UDP 8 byte. Dữ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fa8f41e4]` `id:e2a1af41` — Một đường truyền có MTU 1.500 byte, tức độ dài tối đa của gói IPv4 là 1.500 byte. Header IPv4 dài 20 byte, header UDP d…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fa8f41e4]` `id:f820c743` — Một gói IPv4 có trường Total Length bằng 65.535 byte, header IPv4 dài 24 byte do chứa options và header UDP dài 8 byte.…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t02__p2` (5 đại diện + 8 mở rộng)

4 trường của Header UDP (mỗi trường 2 byte = 16 bit): Source Port (byte 1–2), Destination Port (byte 3–4), Length (byte 5–6, bằng 8 + độ dài Payload), Checksum (byte 7–8). Phần dữ liệu UDP bắt đầu từ **byte thứ 9**.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1baf3bcf` — Một UDP datagram chứa 40 byte dữ liệu của tầng ứng dụng. Giá trị đúng của trường Length trong UDP header là bao nhiêu?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1c6ead71` — Tiêu đề UDP dài bao nhiêu và gồm những trường nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1c6ead71]` `id:0d5a7961` — Trong tiêu đề UDP 8 byte, hai byte ở vị trí thứ 5–6 (tính từ 1) chứa trường nào và giá trị tối thiểu của trường đó là b…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1c6ead71]` `id:167208b1` — Một ứng dụng gửi 100 byte dữ liệu qua UDP. Trường Length trong UDP header có giá trị và ý nghĩa nào sau đây?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1c6ead71]` `id:53ce742e` — Trong phần đầu (header) cố định 8 byte của UDP gồm 4 trường, mỗi trường có kích thước 2 byte. Bốn trường đó là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:3b76ff2f` — Header UDP cố định dài 8 byte, tính từ byte 1 đến byte 8. Dữ liệu UDP bắt đầu ở byte thứ mấy?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3b76ff2f]` `id:9f55e39c` — Một datagram UDP có giá trị trường Length bằng 58 byte. Biết header UDP cố định dài 8 byte, phần dữ liệu (payload) của…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3b76ff2f]` `id:a6a598bb` — Một gói IP có độ dài tối đa 65.535 byte, header IP dài 20 byte và header UDP dài 8 byte. Phần dữ liệu UDP tối đa có thể…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:98c8184e` — Trong tiêu đề UDP cố định 8 byte (64 bit), hai trường Length và Checksum lần lượt nằm tại vị trí nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 98c8184e]` `id:6bc2bea4` — Trong tiêu đề UDP cố định 8 byte (64 bit), hai trường Source Port và Destination Port lần lượt nằm tại vị trí nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e5d74856` — Trong một UDP Datagram (Header cố định 8 byte), phần dữ liệu ứng dụng (Payload) bắt đầu từ byte thứ mấy và nếu trường `…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:7759af13` — Một ứng dụng tạo Payload dài 736 byte để đóng gói trong UDP Datagram có Header cố định 8 byte. Payload bắt đầu từ byte…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e5d74856]` `id:7aa92ea6` — Một UDP Datagram có Header cố định 8 byte và trường Length = 1048. Phần dữ liệu ứng dụng (Payload) bắt đầu từ byte thứ…

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t02__t2` (1 đại diện + 0 mở rộng)

Nhầm Checksum của UDP trên IPv6 là tùy chọn như IPv4 — trên **IPv6**, UDP Checksum là **bắt buộc** (vì IPv6 không còn Header Checksum ở tầng Mạng).

- `[ĐẠI DIỆN]` (id:`641db6fd` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** Khi chạy trên nền giao thức **IPv6**, trường `Checksum` của UDP có bắt buộc phải tính hay không và vì sao?
  - A. Không bắt buộc vì IPv6 đã có trường Header Checksum kiểm tra toàn bộ gói.
  - B. Bắt buộc vì Header IPv6 đã loại bỏ hoàn toàn trường Header Checksum. ✅
  - C. Chỉ bắt buộc khi kích thước gói tin vượt quá 1500 byte.
  - D. Chỉ bắt buộc đối với gói tin DNS, các dịch vụ khác được phép đặt bằng 0.
  - *Giải thích:* Đáp án đúng: Đúng: Trên IPv6 không còn Header Checksum ở tầng Mạng nên RFC bắt buộc UDP phải tính Checksum (không được bỏ trống bằng 0).

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t02__p3` (3 đại diện + 4 mở rộng)

UDP Checksum tính trên 3 phần: Giả tiêu đề (Pseudo-header lấy IP nguồn/đích, Protocol=17, UDP Length từ tầng Mạng để chống giao nhầm máy), UDP Header và UDP Payload (bổ sung byte 0 nếu lẻ byte). Trên IPv4 checksum là tùy chọn, trên IPv6 là bắt buộc.

- `[ĐẠI DIỆN]` (id:`1096db78` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Khi tính checksum TCP/UDP, pseudo-header chứa địa chỉ IP và thông tin giao thức được dùng để làm gì?
  - A. Thiết lập kết nối ba bước cho UDP, giúp hai đầu đồng bộ số thứ tự trước khi gửi.
  - B. Kiểm tra địa chỉ IP, giao thức và độ dài để giảm nguy cơ giao nhầm máy hoặc giao thức. ✅
  - C. Mã hóa địa chỉ IP nguồn và đích để router trung gian không đọc được thông tin kết nối.
  - D. Thay thế header IP thật, giúp tầng mạng chuyển gói mà không cần địa chỉ đích riêng.
  - *Giải thích:* Đáp án đúng: Đúng: Pseudo-header đưa IP nguồn/đích, mã giao thức và độ dài vào checksum, nên nếu gói bị giao nhầm máy hoặc nhầm giao thức thì checksum sẽ không khớp.
  - `[MỞ RỘNG của 1096db78]` (id:`4ac871ff` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi tính trường Checksum cho UDP (và TCP), ngoài phần header và dữ liệu của chính segment/datagram, tầng giao vận còn gắn thêm 'Pseudo-header' chứa IP nguồn và IP đích nhằm mục đích gì?
    - A. Phát hiện lỗi nếu gói bị giao nhầm IP hoặc hỏng trường cốt lõi tầng mạng. ✅
    - B. Thay thế hoàn toàn header IPv4 khi gói được đóng khung để truyền qua Ethernet.
    - C. Giảm kích thước header UDP từ tám byte xuống còn bốn byte khi truyền đi.
    - D. Cấp phát tự động một cổng nguồn ngẫu nhiên cho tiến trình client khi gửi.
    - *Giải thích:* Đáp án đúng: Đúng: Pseudo-header đưa IP nguồn, IP đích, Protocol và Length vào checksum, nên bên nhận phát hiện được gói giao nhầm máy hoặc sai giao thức.
  - `[MỞ RỘNG của 1096db78]` (id:`e8d7bcf4` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Một datagram UDP tới đúng cổng nhưng địa chỉ IP đích trong header IP đã bị sửa trên đường truyền, khiến checksum không khớp. Nguyên nhân trực tiếp là gì?
    - A. UDP tự thiết lập lại kết nối ba bước và phát hiện số thứ tự ban đầu không còn đồng bộ.
    - B. Router đã mã hóa lại IP đích bằng khóa phiên nên tầng giao vận không giải mã được gói tin.
    - C. Pseudo-header dùng IP đích để tính checksum nên thay đổi này làm kết quả kiểm tra sai lệch. ✅
    - D. Header UDP chứa IP đích dự phòng và so sánh trực tiếp với IP đích trong header mạng.
    - *Giải thích:* Đáp án đúng: Đúng: pseudo-header ràng buộc checksum với địa chỉ IP đích.
- `[ĐẠI DIỆN]` (id:`43f95966` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Khi tính checksum UDP cho dữ liệu dài 7 byte, phần dữ liệu lẻ byte được xử lý thế nào?
  - A. Từ chối datagram vì UDP chỉ cho phép dữ liệu có số byte chẵn ở mọi lần gửi.
  - B. Đệm tạm một byte 0 ở cuối khi tính checksum; byte đệm không được truyền đi. ✅
  - C. Cắt bỏ byte cuối khi tính checksum; byte đó vẫn được truyền như dữ liệu thật.
  - D. Nhân đôi byte cuối khi tính checksum; bản sao được truyền kèm trong datagram.
  - *Giải thích:* Đáp án đúng: Đúng. Thêm tạm một byte $0$ để tạo từ 16 bit cuối khi tính checksum, nhưng không truyền byte đệm này.
  - `[MỞ RỘNG của 43f95966]` (id:`5114a053` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Khi tính checksum UDP, pseudo-header giả được đưa vào phép tính gồm những thông tin nào sau đây?
    - A. Địa chỉ MAC nguồn, MAC đích, EtherType và độ dài khung.
    - B. Cổng nguồn, cổng đích, số thứ tự và số xác nhận ACK.
    - C. Địa chỉ IP nguồn, IP đích, giao thức và độ dài UDP. ✅
    - D. Địa chỉ IP nguồn, cổng đích, TTL và độ dài IP header.
    - *Giải thích:* Đáp án đúng: Đúng, đây là các trường của pseudo-header dùng khi tính checksum UDP.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:641db6fd` — Khi chạy trên nền giao thức **IPv6**, trường `Checksum` của UDP có bắt buộc phải tính hay không và vì sao?
  - `[MỞ RỘNG của 641db6fd]` (id:`baf90918` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi tính UDP checksum, pseudo-header được đưa vào phép tính chủ yếu để phát hiện loại lỗi nào sau đây?
    - A. Lỗi thứ tự các datagram đến đích do mạng chuyển mạch gói gây ra
    - B. Lỗi mất datagram trên đường truyền do hàng đợi bộ định tuyến tràn
    - C. Lỗi giao nhầm datagram do địa chỉ IP hoặc số hiệu giao thức bị sai ✅
    - D. Lỗi trùng lặp datagram do bên gửi truyền lại sau khi hết thời gian chờ
    - *Giải thích:* Đáp án đúng: Đúng, pseudo-header ràng buộc checksum với địa chỉ IP và giao thức đích.

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t02__t3` (1 đại diện + 3 mở rộng)

Cho rằng UDP gửi NACK hoặc tự yêu cầu truyền lại khi checksum sai — thực tế UDP chỉ hủy datagram hỏng.

- `[ĐẠI DIỆN]` (id:`2a4dd1e4` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t3`])
  **Câu hỏi:** Khi bên nhận phát hiện lỗi Checksum trong một gói UDP datagram, giao thức UDP sẽ xử lý gói đó như thế nào?
  - A. Hủy gói tin, không tự yêu cầu truyền lại, hoặc báo lỗi cho ứng dụng. ✅
  - B. Gửi ba bản tin Duplicate ACK để yêu cầu bên gửi truyền lại gói tin.
  - C. Kích hoạt bộ định thời RTO và giảm cửa sổ tắc nghẽn xuống 1 MSS.
  - D. Tự sửa các bit bị lật bằng mã Hamming rồi giao gói lên ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng: UDP chỉ dùng checksum để phát hiện lỗi và không có cơ chế truyền lại, nên gói hỏng bị hủy hoặc được báo lên ứng dụng tùy hệ điều hành.
  - `[MỞ RỘNG của 2a4dd1e4]` (id:`0c674905` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`, `t3`])
    **Câu hỏi:** Một ứng dụng dùng UDP và tự cài đặt đánh số gói cùng cơ chế ACK ở tầng ứng dụng. Khi một datagram đến bị sai checksum, nhận định nào đúng về cách xử lý?
    - A. UDP gửi bản tin NACK tới bên gửi, còn ứng dụng chỉ cần chờ datagram được truyền lại tự động.
    - B. UDP giữ datagram trong bộ đệm nhận và yêu cầu bên gửi phát lại riêng phần dữ liệu bị lỗi.
    - C. UDP loại bỏ datagram bị lỗi; ứng dụng phải tự phát hiện mất gói và yêu cầu truyền lại nếu cần. ✅
    - D. UDP sửa các bit bị lỗi nhờ checksum rồi chuyển dữ liệu đã khôi phục lên cho ứng dụng xử lý.
    - *Giải thích:* Đáp án đúng: Đúng: UDP hủy gói lỗi, ứng dụng tự bổ sung cơ chế tin cậy.
  - `[MỞ RỘNG của 2a4dd1e4]` (id:`be32af72` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`, `t3`])
    **Câu hỏi:** Nếu checksum UDP khác 0 và bên nhận phát hiện lỗi bit, UDP xử lý datagram đó như thế nào?
    - A. Loại bỏ datagram và không yêu cầu truyền lại; ứng dụng có thể tự thử lại. ✅
    - B. Giữ datagram, sửa bit lỗi bằng checksum và giao dữ liệu đã sửa lên ứng dụng.
    - C. Loại bỏ datagram rồi gửi NACK để bên gửi truyền lại ngay segment bị lỗi.
    - D. Giữ datagram nhưng đặt cờ RST để bên gửi đóng và mở lại kết nối UDP.
    - *Giải thích:* Đáp án đúng: Đúng. UDP chỉ phát hiện lỗi bằng checksum rồi loại bỏ datagram hỏng; nó không có cơ chế ACK/NACK hay truyền lại, nên việc thử lại thuộc về ứng dụng nếu cần.
  - `[MỞ RỘNG của 2a4dd1e4]` (id:`d3b3a6b6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p6`, `t3`])
    **Câu hỏi:** Trong IPv4, trường Checksum trong UDP header có giá trị 0x0000. Điều này có ý nghĩa gì đối với bên nhận?
    - A. Bên nhận phải loại bỏ datagram vì checksum bằng 0 luôn biểu thị dữ liệu đã bị lỗi bit.
    - B. Bên nhận phải gửi thông báo lỗi để bên gửi tính lại checksum và truyền lại datagram đó.
    - C. Bên gửi không tính checksum; bên nhận không kiểm tra checksum và vẫn xử lý datagram. ✅
    - D. Bên gửi đã tính checksum và kết quả bằng 0; bên nhận vẫn kiểm tra như bình thường.
    - *Giải thích:* Đáp án đúng: Đúng. Đây là cách biểu thị bên gửi không sử dụng checksum trong IPv4.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t02__p4` (2 đại diện + 2 mở rộng)

Ứng dụng phù hợp UDP: DNS, DHCP, SNMP, VoIP, Video Streaming, Game thời gian thực (ưu tiên tốc độ, chịu được mất vài gói nhỏ); ứng dụng cần tin cậy tuyệt đối (HTTP, FTP, SMTP, SSH, ngân hàng) dùng TCP.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:5d55042d` — Vì sao các ứng dụng thời gian thực như gọi thoại VoIP hoặc truyền video trực tiếp thường ưu tiên dùng UDP thay vì TCP?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 5d55042d]` `id:7abf0bb0` — Trong game bắn súng trực tuyến, máy khách gửi cập nhật vị trí nhân vật 60 lần mỗi giây và dữ liệu cũ nhanh chóng hết gi…
- `[ĐẠI DIỆN]` (id:`9ad9ccec` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Nhóm ứng dụng nào phù hợp nhất với UDP thay vì TCP?
  - A. VoIP/livestream nhạy trễ, truy vấn DNS thông thường, RIP và SNMP. ✅
  - B. SSH tương tác, truyền tệp FTP, thư SMTP và tải trang HTTPS.
  - C. Chuyển khoản ngân hàng, đồng bộ cơ sở dữ liệu và sao lưu tệp.
  - D. Đăng nhập từ xa, tải phần mềm cập nhật và gửi tài liệu quan trọng.
  - *Giải thích:* Đáp án đúng: Đúng. Các ứng dụng này ưu tiên độ trễ thấp, trao đổi ngắn hoặc chịu được mất gói ở mức nhất định, đúng với tính không kết nối và không truyền lại của UDP.
  - `[MỞ RỘNG của 9ad9ccec]` (id:`3019fba6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một cảm biến gửi bản tin trạng thái ngắn mỗi 100 ms; dữ liệu đến trễ sẽ mất giá trị và việc mất một vài bản tin vẫn chấp nhận được. Vì sao UDP phù hợp hơn TCP trong trường hợp này?
    - A. Vì UDP tự sắp xếp đúng thứ tự, truyền lại gói bị mất và kiểm soát lưu lượng chặt chẽ.
    - B. Vì UDP mã hóa toàn bộ dữ liệu, xác thực người gửi và loại bỏ mọi gói trùng lặp.
    - C. Vì UDP không thiết lập kết nối, không truyền lại nên giảm độ trễ và chi phí xử lý. ✅
    - D. Vì UDP làm tăng băng thông vật lý, ngăn tắc nghẽn và bảo đảm không mất gói tin.
    - *Giải thích:* Đáp án đúng: Đúng: UDP bỏ qua thiết lập kết nối và truyền lại, giúp bản tin mới được gửi nhanh hơn.

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t02__t4` (1 đại diện + 0 mở rộng)

Nhầm UDP là giao thức dòng byte như TCP — UDP giữ nguyên ranh giới của từng datagram khi ứng dụng nhận dữ liệu.

- `[ĐẠI DIỆN]` (id:`9a8f0712` · diff:`hard` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
  **Câu hỏi:** Sự khác biệt cơ bản về ranh giới thông điệp khi truyền dữ liệu qua TCP Socket so với UDP Socket là gì?
  - A. TCP Socket truyền theo luồng byte liên tục (không giữ ranh giới từng lần ghi); UDP Socket bảo toàn ranh giới từng datagram độc lập. ✅
  - B. TCP Socket luôn tách riêng từng thông điệp như gói bưu kiện; UDP Socket gộp tất cả thành một luồng byte.
  - C. Cả TCP và UDP Socket đều không sử dụng số cổng.
  - D. UDP Socket bắt buộc phải thiết lập bắt tay 3 bước trước khi gửi.
  - *Giải thích:* Đáp án đúng: Đúng: TCP là byte-stream (bên nhận có thể đọc gộp nhiều lần send() hoặc tách một lần send() lớn), còn UDP đọc đúng từng datagram rời rạc (message-oriented).

### `[p5]` Nguyên lý cốt lõi — `mmt_ch4_t02__p5` (2 đại diện + 3 mở rộng)

**Quy trình Internet Checksum:** Chia dữ liệu cần tính thành các **từ 16 bit** rồi cộng theo phép cộng bù một. Mỗi khi phép cộng sinh **bit nhớ tràn** vượt quá bit 15, phải **gập bit nhớ đó trở lại và cộng vào bit thấp nhất**, lặp lại đến khi không còn tràn. Cuối cùng, **đảo toàn bộ 16 bit** của tổng để thu được trường `Checksum`.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:48725ee5` — Ba từ 16 bit cần tính checksum là 0x6660, 0x5555 và 0x8F0C. Sau cộng bù một có nhớ vòng và đảo bit, checksum là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 48725ee5]` `id:2fd6610c` — Ba từ 16 bit cần tính checksum là 0xA1B2, 0x3C4D và 0x5E6F. Sau cộng bù một có nhớ vòng và đảo bit, checksum là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 48725ee5]` `id:66b091b5` — Ba từ 16 bit cần tính checksum là 0x1234, 0x5678 và 0x9ABC. Sau cộng bù một có nhớ vòng và đảo bit, checksum là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4906d8a9` — Giả sử phần dữ liệu cần tính Checksum chỉ gồm hai từ 16-bit là 1110011001100110 và 1101010101010101. Sau khi cộng hai t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4906d8a9]` `id:693ebee6` — Giả sử phần dữ liệu cần tính Checksum chỉ gồm hai từ 16-bit là 0110110110010100 và 0101001110100110. Sau khi cộng hai t…

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t02__t5` (1 đại diện + 1 mở rộng)

Dùng bộ bốn của TCP để xác định socket UDP chưa kết nối — socket này được xác định bởi cặp IP đích và cổng đích.

- `[ĐẠI DIỆN]` (id:`a48a0123` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p8`, `t5`])
  **Câu hỏi:** Socket UDP chưa kết nối trên máy nhận phân kênh datagram đến dựa trên thông tin nào?
  - A. Bộ bốn IP/cổng nguồn và IP/cổng đích của datagram đến.
  - B. Cặp địa chỉ MAC nguồn và MAC đích trong khung Ethernet.
  - C. Số thứ tự 32 bit và số xác nhận 32 bit trong header UDP.
  - D. Cặp địa chỉ IP đích và cổng đích trong gói IP/UDP đến. ✅
  - *Giải thích:* Đáp án đúng: Đúng. Socket UDP chưa kết nối được nhận diện bằng IP đích và cổng đích, nên datagram từ nhiều nguồn khác nhau vẫn có thể tới cùng một socket.
  - `[MỞ RỘNG của a48a0123]` (id:`f3de5a44` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p8`, `t5`])
    **Câu hỏi:** Một máy chủ có socket UDP chưa gọi connect(), được gắn với địa chỉ 192.0.2.10:53. Hai client ở các địa chỉ IP và cổng nguồn khác nhau cùng gửi datagram tới địa chỉ này. Việc phân kênh tại máy chủ diễn ra như thế nào?
    - A. Datagram của client thứ hai bị loại bỏ vì bộ bốn IP/cổng đã thuộc về client thứ nhất.
    - B. Mỗi datagram tạo một socket kết nối riêng, tương tự cách máy chủ TCP chấp nhận kết nối.
    - C. Cả hai datagram đều được chuyển tới cùng socket UDP đã gắn với 192.0.2.10:53. ✅
    - D. Chỉ datagram có địa chỉ IP nguồn trùng với IP đích mới được chuyển tới socket đó.
    - *Giải thích:* Đáp án đúng: Đúng vì cả hai datagram có cùng IP đích và cổng đích của socket đang lắng nghe.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch4_t02__p6` (1 đại diện + 3 mở rộng)

**Khi UDP Checksum sai:** Bên nhận **loại bỏ/hủy datagram hỏng**, không chuyển dữ liệu đó cho ứng dụng. UDP **không gửi NACK** và **không tự yêu cầu truyền lại**; tùy hệ điều hành, lỗi có thể được báo/ghi nhận cho ứng dụng, còn việc khôi phục dữ liệu nếu cần phải do ứng dụng tự thực hiện.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:2a4dd1e4` — Khi bên nhận phát hiện lỗi Checksum trong một gói UDP datagram, giao thức UDP sẽ xử lý gói đó như thế nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 2a4dd1e4]` `id:0c674905` — Một ứng dụng dùng UDP và tự cài đặt đánh số gói cùng cơ chế ACK ở tầng ứng dụng. Khi một datagram đến bị sai checksum,…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 2a4dd1e4]` `id:be32af72` — Nếu checksum UDP khác 0 và bên nhận phát hiện lỗi bit, UDP xử lý datagram đó như thế nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 2a4dd1e4]` `id:d3b3a6b6` — Trong IPv4, trường Checksum trong UDP header có giá trị 0x0000. Điều này có ý nghĩa gì đối với bên nhận?

### `[t6]` Bẫy thi thường gặp — `mmt_ch4_t02__t6` (1 đại diện + 1 mở rộng)

Chỉ cộng các từ 16 bit theo phép cộng thông thường mà quên gập bit nhớ tràn trở lại bit thấp nhất hoặc quên đảo toàn bộ bit của tổng cuối.

- `[ĐẠI DIỆN]` (id:`9e90da0f` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
  **Câu hỏi:** Khi tính Internet Checksum 16-bit cho hai từ `0xFFFF` và `0x0002`, một sinh viên chỉ cộng nhị phân thường rồi bỏ bit nhớ tràn (thu được `0x0001`) mà không cộng vòng bit nhớ và không đảo bit. Giá trị Checksum 16-bit **đúng chuẩn** phải là bao nhiêu?
  - A. `0xFFFE`
  - B. `0x0002`
  - C. `0xFFFD` ✅
  - D. `0x0001`
  - *Giải thích:* Đáp án đúng: Cộng 16-bit: 0xFFFF + 0x0002 = 0x10001. Gập bit nhớ tràn 1 về bit thấp nhất (wrap-around carry) được 0x0002. Lấy bù 1 (đảo toàn bộ 16 bit): ~0x0002 = 0xFFFD. | Cộng 16-bit: 0xFFFF + 0x0002 = 0x10001. Gập bit nhớ tràn 1 về bit thấp nhất (wrap-around carry) được 0x0002. Lấy bù 1 (đảo toàn bộ 16 bit): ~0x0002 = 0xFFFD.
  - `[MỞ RỘNG của 9e90da0f]` (id:`7b02c79b` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Một ứng dụng gửi UDP qua IPv4. Giả sử phần được tính checksum rút gọn thành hai từ 16-bit là $0x8A2F$ và $0x75D0$. Sau khi cộng bù 1 rồi đảo bit, kết quả thu được là $0x0000$. Giá trị nào phải được ghi vào trường Checksum khi truyền gói tin?
    - A. $0x0000$, vì phải giữ nguyên kết quả đảo bit của tổng kiểm tra
    - B. $0xFFFF$, vì $0x0000$ trong UDP/IPv4 báo hiệu không dùng checksum ✅
    - C. $0x0001$, vì phải cộng thêm một để tránh trường checksum bằng không
    - D. Không ghi giá trị, vì tổng bằng $0xFFFF$ cho thấy dữ liệu không có lỗi
    - *Giải thích:* Đáp án đúng: Đúng: đây là quy ước đặc biệt để phân biệt checksum bằng 0 với việc không dùng checksum.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch4_t02__p7` (2 đại diện + 1 mở rộng)

**Hàng đợi nhận của socket UDP:** Mỗi socket UDP có **hàng đợi nhận riêng** để chứa các datagram đã đến đang chờ ứng dụng đọc. Mỗi lần nhận lấy **trọn một datagram**, nên UDP **giữ ranh giới bản tin**, không gộp hoặc tách dữ liệu như dòng byte. UDP không bảo đảm datagram đến đúng thứ tự đã gửi và không tự sắp xếp lại.

- `[ĐẠI DIỆN]` (id:`5c822ed2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Trong mô hình hàng đợi socket UDP, cách xử lý datagram đến và đi là gì?
  - A. Mọi socket dùng chung một hàng đợi nhận; UDP sắp xếp lại datagram theo số thứ tự trước khi giao.
  - B. Mỗi socket có hàng đợi nhận riêng; UDP ghép các datagram thành luồng byte liên tục cho ứng dụng.
  - C. Mỗi client mở kết nối song công riêng; UDP xác nhận và truyền lại datagram mất theo thứ tự.
  - D. Mỗi socket gắn cổng có hàng đợi nhận riêng; ranh giới datagram được giữ, thứ tự không được bảo đảm. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi socket gắn với một cổng có hàng đợi nhận riêng, ứng dụng đọc từng datagram nguyên vẹn nhưng thứ tự đến có thể khác thứ tự gửi.
  - `[MỞ RỘNG của 5c822ed2]` (id:`90a0ef74` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Hai tiến trình trên cùng một máy bind socket UDP lần lượt tại cổng 5000 và 6000. Một datagram gửi tới cổng 6000 đến trước, sau đó một datagram gửi tới cổng 5000 mới đến. Nhận định nào đúng về cách UDP giao hai datagram này?
    - A. Cả hai datagram vào một hàng đợi nhận chung, rồi được chia cho hai tiến trình theo thứ tự đến.
    - B. Cả hai datagram vào hàng đợi của tiến trình bind cổng 5000 vì cổng nhỏ hơn được ưu tiên nhận.
    - C. Mỗi datagram vào hàng đợi riêng của socket có cổng đích tương ứng và giữ nguyên ranh giới của nó. ✅
    - D. Hai datagram được ghép thành một luồng byte liên tục, rồi mỗi tiến trình đọc phần dữ liệu của mình.
    - *Giải thích:* Đáp án đúng: Đúng: UDP phân kênh theo cổng đích vào hàng đợi riêng và giữ ranh giới datagram.
- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:9a8f0712` — Sự khác biệt cơ bản về ranh giới thông điệp khi truyền dữ liệu qua TCP Socket so với UDP Socket là gì?

### `[p8]` Nguyên lý cốt lõi — `mmt_ch4_t02__p8` (1 đại diện + 1 mở rộng)

**Phân kênh UDP:** Một socket UDP chưa kết nối được xác định bởi cặp **(IP đích, cổng đích)**; các datagram từ nhiều IP/cổng nguồn khác nhau nhưng gửi tới cùng cặp đích này có thể vào cùng một socket. Điều này khác TCP, nơi một kết nối được phân biệt bằng **bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích)**.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:a48a0123` — Socket UDP chưa kết nối trên máy nhận phân kênh datagram đến dựa trên thông tin nào?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của a48a0123]` `id:f3de5a44` — Một máy chủ có socket UDP chưa gọi connect(), được gắn với địa chỉ 192.0.2.10:53. Hai client ở các địa chỉ IP và cổng n…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch4_t02__p9` (1 đại diện + 0 mở rộng)

**Quy tắc đặc biệt khi tính UDP Checksum ra `0x0000` (RFC 768):** Trên IPv4, trường Checksum bằng `0x0000` mang nghĩa *không sử dụng checksum*. Do đó, nếu phép tính tổng bù 1 và đảo bit tạo ra kết quả `0x0000`, bên gửi bắt buộc phải ghi giá trị **`0xFFFF`** vào trường Checksum.

- `[ĐẠI DIỆN]` (id:`ada6d6bf` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`p9`])
  **Câu hỏi:** Trong giao thức UDP, khi bên gửi có tính toán Checksum và kết quả phép bù 1 thu được đúng bằng `0x0000`, giá trị nào sẽ được ghi vào trường Checksum 16 bit của UDP Header?
  - A. Giữ nguyên `0x0000`
  - B. Chuyển thành `0xFFFF` ✅
  - C. Chuyển thành `0x0001`
  - D. Để trống trường Checksum
  - *Giải thích:* Giá trị `0x0000` mang ý nghĩa *không sử dụng Checksum* trong UDPv4. Vì vậy khi phép tính bù 1 ra `0x0000`, bên gửi phải ghi thành **`0xFFFF`** (tương đương số 0 trong số học bù 1).

### `[p10]` Nguyên lý cốt lõi — `mmt_ch4_t02__p10` (2 đại diện + 0 mở rộng)

**Kỹ thuật đọc Header UDP dạng Hex (8 byte = 16 ký tự Hex):** Ví dụ `06 32 00 0D 00 1C E2 17` $\Rightarrow$ Src Port = `0x0632` = $1586$, Dst Port = `0x000D` = $13$ (Daytime), Total Length = `0x001C` = $28\text{ B}$ $\Rightarrow$ Payload = $28 - 8 = 20\text{ B}$, Checksum = `0xE217`.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cc54465b` — Tiêu đề UDP dạng hex là CB84000D001C001C. Cổng nguồn, cổng đích, tổng độ dài UDP và độ dài dữ liệu lần lượt là gì?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:f33add0f` — Tiêu đề UDP dạng hex là C3500035002AA1B2. Dựa vào cổng đích, đây là dịch vụ nào và dữ liệu ứng dụng dài bao nhiêu?

---

## 3.3. TCP: segment, số thứ tự và cờ điều khiển

- **`topic_id`:** `mmt_ch4_t03` · **`topic` (tên chuẩn DB):** `TCP: segment, số thứ tự và cờ điều khiển` · **Blocks:** 14

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t03__f1` (9 đại diện + 14 mở rộng)

| Trường Header TCP (20 B cố định) | Byte | Bit | Ghi chú |
| --- | --- | --- | --- |
| `Source Port` / `Dest Port` | B1–2 / B3–4 | 0–15 / 16–31 | 16 bit mỗi trường |
| `Sequence Number` | Byte 5–8 | Bit 32–63 | 32 bit, chỉ số byte đầu tiên |
| `Acknowledgment Number` | Byte 9–12 | Bit 64–95 | 32 bit, byte tiếp theo mong đợi |
| `Data Offset` (4 bit) | Byte 13 (4b cao) | Bit 96–99 | Hợp lệ $5..15$ ($\times 4 = 20..60\text{ B}$) |
| `Reserved` (6 bit) | Byte 13–14 | Bit 100–105 | 6 bit dự trữ (= 0 theo RFC 793) |
| Cờ điều khiển (`URG, ACK, PSH, RST, SYN, FIN`) | Byte 14 (6b thấp) | Bit 106–111 | 6 cờ chuẩn trong byte thứ 14 |
| `Receive Window (rwnd)` | Byte 15–16 | Bit 112–127 | 16 bit kiểm soát luồng |
| `Checksum` / `Urgent Pointer` | B17–18 / B19–20 | 128–143 / 144–159 | 16 bit mỗi trường |

**Ví dụ tính ACK chuẩn:** Nhận đủ 500 byte đầu (byte $1..500$) $\Rightarrow$ gửi `ACK = 501` (SYN/FIN tốn 1 số thứ tự ảo).

**Delayed ACK:** $T_{delay} \le 500\text{ ms}$  |  **TIME_WAIT:** $T_{wait}=2\times MSL$

- `[ĐẠI DIỆN]` (id:`09411785` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong tiêu đề TCP, trường Data Offset (4 bit) và 6 cờ điều khiển (URG, ACK, PSH, RST, SYN, FIN) nằm tại vị trí byte nào?
  - A. Data Offset ở 4 bit cao của Byte 13 (bit 96–99); các cờ điều khiển ở Byte 14. ✅
  - B. Data Offset ở 4 bit đầu của Byte 1 (bit 0–3); các cờ điều khiển ở Byte 2.
  - C. Data Offset ở Byte 15–16; các cờ điều khiển ở Byte 17–18.
  - D. Data Offset ở Byte 19–20; các cờ điều khiển ở Byte 5–8.
  - *Giải thích:* Đáp án đúng: Đúng vì sau Acknowledgment Number ở byte 9–12, Data Offset chiếm 4 bit cao của byte 13 và các cờ điều khiển nằm trong byte 14.
  - `[MỞ RỘNG của 09411785]` (id:`a5db8815` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trong tiêu đề TCP (không tính Options), trường Window Size (16 bit) và trường Checksum (16 bit) nằm tại vị trí byte nào?
    - A. Window Size ở Byte 13–14; Checksum ở Byte 15–16.
    - B. Window Size ở Byte 17–18; Checksum ở Byte 19–20.
    - C. Window Size ở Byte 15–16; Checksum ở Byte 17–18. ✅
    - D. Window Size ở Byte 9–10; Checksum ở Byte 11–12.
    - *Giải thích:* Đáp án đúng: Đúng: Window Size ở Byte 15–16 và Checksum ở Byte 17–18.
- `[ĐẠI DIỆN]` (id:`14a1a785` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Độ dài tối thiểu của phần tiêu đề (header) TCP khi không có trường Options là bao nhiêu byte?
  - A. 20 byte. ✅
  - B. 8 byte.
  - C. 14 byte.
  - D. 40 byte.
  - *Giải thích:* Đáp án đúng: Đúng vì Data Offset tối thiểu bằng $5$ và được tính theo đơn vị $4$ byte, nên header TCP tối thiểu dài $5 \times 4 = 20$ byte.
  - `[MỞ RỘNG của 14a1a785]` (id:`62f70686` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trong tiêu đề TCP, trường Data Offset (HLEN) cho biết thông tin nào sau đây?
    - A. Số byte dữ liệu ứng dụng chứa trong phân đoạn TCP.
    - B. Kích thước cửa sổ nhận còn trống của bên nhận dữ liệu.
    - C. Độ dài tiêu đề TCP tính theo đơn vị 4 byte. ✅
    - D. Số thứ tự của byte dữ liệu đầu tiên trong phân đoạn.
    - *Giải thích:* Đáp án đúng: Đúng, Data Offset xác định độ dài tiêu đề theo đơn vị 4 byte.
- `[ĐẠI DIỆN]` (id:`4b948ddc` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Một segment TCP có `Data Offset = 11` (thập phân) và trường `Total Length` của gói IPv4 chứa nó là `544` byte (giả sử IPv4 header dài 20 byte). Phần dữ liệu ứng dụng (TCP Payload) dài bao nhiêu byte?
  - A. 480 byte. ✅
  - B. 524 byte.
  - C. 500 byte.
  - D. 513 byte.
  - *Giải thích:* Đáp án đúng: Đúng: TCP header dài $11 \times 4 = 44$ byte, nên payload bằng $544 - 20 - 44 = 480$ byte.
  - `[MỞ RỘNG của 4b948ddc]` (id:`4d74f92d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một segment TCP có Data Offset = 13 (thập phân) được đóng gói trong gói IPv4 có Total Length = 900 byte và IHL = 6. Phần dữ liệu ứng dụng (TCP Payload) dài bao nhiêu byte?
    - A. 848 byte.
    - B. 876 byte.
    - C. 828 byte.
    - D. 824 byte. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì $900 - (6 \times 4) - (13 \times 4) = 824$ byte.
- `[ĐẠI DIỆN]` (id:`6d55a226` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Trường Data Offset của TCP header có giá trị nhị phân 1000. Header TCP dài bao nhiêu byte?
  - A. 32 byte, vì giá trị 8 nhân với đơn vị từ 4 byte. ✅
  - B. 8 byte, vì giá trị 8 được tính trực tiếp theo byte.
  - C. 16 byte, vì giá trị 8 nhân với đơn vị từ 2 byte.
  - D. 64 byte, vì giá trị 8 nhân với đơn vị từ 8 byte.
  - *Giải thích:* Đáp án đúng: Đúng: $1000_2 = 8$ và Data Offset đếm theo từ $4$ byte, nên chiều dài header là $8 \times 4 = 32$ byte.
  - `[MỞ RỘNG của 6d55a226]` (id:`b9d2987d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một segment TCP có trường Data Offset bằng 0110 ở dạng nhị phân. Độ dài phần header của segment này là bao nhiêu?
    - A. 6 byte, vì giá trị trường được tính trực tiếp theo byte.
    - B. 24 byte, vì giá trị 6 nhân với đơn vị từ 4 byte. ✅
    - C. 12 byte, vì giá trị 6 nhân với đơn vị từ 2 byte.
    - D. 48 byte, vì giá trị 6 nhân với đơn vị từ 8 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì $6 \times 4 = 24$ byte.
  - `[MỞ RỘNG của 6d55a226]` (id:`d752ad85` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Khi phân tích một TCP header, giá trị nhị phân của trường Data Offset là 1110. Phần header này chiếm bao nhiêu byte?
    - A. 52 byte, vì giá trị 13 nhân với đơn vị từ 4 byte.
    - B. 28 byte, vì giá trị 14 nhân với đơn vị từ 2 byte.
    - C. 56 byte, vì giá trị 14 nhân với đơn vị từ 4 byte. ✅
    - D. 60 byte, vì giá trị 15 nhân với đơn vị từ 4 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì $14 \times 4 = 56$ byte.
- `[ĐẠI DIỆN]` (id:`9c4790db` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Header TCP hợp lệ dài bao nhiêu và trường Data Offset 4 bit nhận giá trị nào?
  - A. Dài 20–60 byte; Data Offset bằng 5–15, tính theo đơn vị từ 4 byte. ✅
  - B. Dài 20–40 byte; Data Offset bằng 5–10, tính theo đơn vị từ 4 byte.
  - C. Dài 8–40 byte; Data Offset bằng 2–10, tính theo đơn vị từ 4 byte.
  - D. Dài 20–60 byte; Data Offset bằng 20–60, tính theo đơn vị byte.
  - *Giải thích:* Đáp án đúng: Đúng: Phần cố định dài $20\text{ B}$ và Options tối đa $40\text{ B}$, nên Data Offset nhận $5$–$15$ đơn vị $4\text{ B}$, tương ứng $20$–$60\text{ B}$.
  - `[MỞ RỘNG của 9c4790db]` (id:`e3900125` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một segment TCP có cờ PSH = 1. Ý nghĩa đúng của cờ này là gì?
    - A. Yêu cầu thiết lập kết nối và đồng bộ số thứ tự ban đầu của bên gửi.
    - B. Xác nhận dữ liệu đã nhận và cho biết trường Acknowledgment Number hợp lệ.
    - C. Yêu cầu bên nhận chuyển dữ liệu lên ứng dụng ngay, không chờ đệm đầy. ✅
    - D. Thông báo bên gửi không còn dữ liệu và muốn kết thúc kết nối hiện tại.
    - *Giải thích:* Đáp án đúng: Đúng. PSH thúc đẩy việc chuyển dữ liệu lên ứng dụng ngay lập tức.
- `[ĐẠI DIỆN]` (id:`aabac81a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong tiêu đề TCP cố định 20 byte, trường Sequence Number (32 bit) và Acknowledgment Number (32 bit) lần lượt nằm tại vị trí byte nào?
  - A. Byte 5–8 (bit 32–63) và Byte 9–12 (bit 64–95). ✅
  - B. Byte 1–4 (bit 0–31) và Byte 5–8 (bit 32–63).
  - C. Byte 9–12 (bit 64–95) và Byte 13–16 (bit 96–127).
  - D. Byte 13–16 (bit 96–127) và Byte 17–20 (bit 128–159).
  - *Giải thích:* Đáp án đúng: Đúng: Sau 4 byte chứa Source Port và Destination Port là Sequence Number ở byte 5–8, tiếp theo là Acknowledgment Number ở byte 9–12.
  - `[MỞ RỘNG của aabac81a]` (id:`7fb93c01` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trong tiêu đề TCP cố định 20 byte, trường Window (16 bit) và trường Checksum (16 bit) lần lượt nằm tại vị trí byte nào?
    - A. Byte 13–14 (bit 96–111) và Byte 15–16 (bit 112–127).
    - B. Byte 15–16 (bit 112–127) và Byte 17–18 (bit 128–143). ✅
    - C. Byte 17–18 (bit 128–143) và Byte 19–20 (bit 144–159).
    - D. Byte 11–12 (bit 80–95) và Byte 13–14 (bit 96–111).
    - *Giải thích:* Đáp án đúng: Đúng: Window chiếm byte 15–16 và Checksum chiếm byte 17–18 trong tiêu đề TCP cố định.
- `[ĐẠI DIỆN]` (id:`d0d14a34` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Client gửi cho Server một TCP segment có Seq = 200 và chứa 150 byte dữ liệu (không bật SYN/FIN). Nếu Server nhận trọn vẹn segment này, Server sẽ gửi lại gói ACK có giá trị Ack bằng bao nhiêu?
  - A. 350. ✅
  - B. 349.
  - C. 201.
  - D. 150.
  - *Giải thích:* Đáp án đúng: Đúng: Segment chứa các byte 200 đến 349, nên byte tiếp theo Server mong đợi là $200+150=350$.
  - `[MỞ RỘNG của d0d14a34]` (id:`3ec3ca46` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một kết nối TCP đã được thiết lập. Bên gửi truyền một segment dữ liệu thuần túy bắt đầu tại byte có số thứ tự 3000, với phần payload dài 1500 byte. Bên nhận nhận đủ toàn bộ segment và không bị mất byte nào. Giá trị Ack trong gói xác nhận phản hồi bằng bao nhiêu?
    - A. Ack = 4499.
    - B. Ack = 3001.
    - C. Ack = 4500. ✅
    - D. Ack = 1500.
    - *Giải thích:* Đáp án đúng: Đúng vì Ack = 3000 + 1500 = 4500.
  - `[MỞ RỘNG của d0d14a34]` (id:`6b6e1868` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bên A gửi một segment TCP có số thứ tự Seq = 8001 và chứa 1460 byte dữ liệu. Bên B nhận đầy đủ, chính xác segment này và không thiếu byte nào trước đó. Bên B sẽ gửi trả giá trị Ack bằng bao nhiêu?
    - A. 9460.
    - B. 8001.
    - C. 9461. ✅
    - D. 9459.
    - *Giải thích:* Đáp án đúng: Đúng: Ack bằng Seq cộng độ dài dữ liệu, 8001 + 1460 = 9461.
  - `[MỞ RỘNG của d0d14a34]` (id:`860c6247` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bên A gửi segment cuối cùng cho bên B với Seq = 6200, chứa 1900 byte dữ liệu và cờ FIN được bật. Bên B nhận trọn vẹn segment này. Giá trị Ack mà bên B gửi lại bằng bao nhiêu?
    - A. Ack = 8100.
    - B. Ack = 8101. ✅
    - C. Ack = 6201.
    - D. Ack = 1901.
    - *Giải thích:* Đáp án đúng: Đúng vì Ack = 6200 + 1900 + 1 = 8101.
- `[ĐẠI DIỆN]` (id:`d6a6993e` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong phần cố định 20 byte của Header TCP (đánh số byte từ 1, bit từ 0), ba trường **Data Offset (4 bit)**, **Reserved (6 bit)** và **6 cờ điều khiển (`URG..FIN`)** lần lượt chiếm khoảng bit nào?
  - A. Bit `64–67`, Bit `68–73` và Bit `74–79` (nằm trong Byte 9–10).
  - B. Bit `96–99`, Bit `100–105` và Bit `106–111` (nằm trong Byte 13–14). ✅
  - C. Bit `112–115`, Bit `116–121` và Bit `122–127` (nằm trong Byte 15–16).
  - D. Bit `32–35`, Bit `36–41` và Bit `42–47` (nằm trong Byte 5–6).
  - *Giải thích:* Đáp án đúng: 12 byte đầu (bit `0–95`) gồm Port (4B) + Seq (4B) + Ack (4B). Tiếp theo ở Byte 13–14 là Data Offset (`96–99`), Reserved 6 bit (`100–105`) và 6 cờ điều khiển (`106–111`). | 12 byte đầu (bit `0–95`) gồm Port (4B) + Seq (4B) + Ack (4B). Tiếp theo ở Byte 13–14 là Data Offset (`96–99`), Reserved 6 bit (`100–105`) và 6 cờ điều khiển (`106–111`).
- `[ĐẠI DIỆN]` (id:`faf11c73` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Máy A gửi cho máy B một segment có Seq = 400, Ack = 1.200 và mang 100 byte dữ liệu. Nếu máy B không gửi dữ liệu ngược lại và nhận đủ segment này, máy B gửi lại gói ACK có Seq và Ack lần lượt là bao nhiêu?
  - A. Seq = 1.200; Ack = 500. ✅
  - B. Seq = 500; Ack = 1.200.
  - C. Seq = 1.200; Ack = 499.
  - D. Seq = 1.201; Ack = 500.
  - *Giải thích:* Đáp án đúng: Đúng. Ack $=1.200$ của A cho biết A đang chờ byte $1.200$ từ B nên Seq của B là $1.200$; B nhận các byte $400$ đến $499$ nên Ack của B là byte tiếp theo, $400+100=500$.
  - `[MỞ RỘNG của faf11c73]` (id:`465bc172` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Máy chủ S gửi cho máy khách C một segment có Seq = 12.345, Ack = 9.876 và mang 555 byte dữ liệu. Nếu máy khách C không gửi dữ liệu ngược lại và nhận đủ segment này, máy khách C gửi lại gói ACK có Seq và Ack lần lượt là bao nhiêu?
    - A. Seq = 9.876; Ack = 12.899.
    - B. Seq = 12.900; Ack = 9.876.
    - C. Seq = 9.876; Ack = 12.900. ✅
    - D. Seq = 9.877; Ack = 12.900.
    - *Giải thích:* Đáp án đúng: Đúng vì Seq của C là 9.876 và Ack xác nhận byte tiếp theo là 12.900.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của b79d1013]` (id:`40ad74a3` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Giả sử Client chọn ISN bằng 7300 khi gửi SYN, còn Server chọn ISN bằng 15200 và gửi SYN-ACK với Ack = 7301. Trong segment ACK hoàn tất bắt tay ba bước, cặp giá trị Seq và Ack do Client gửi là gì?
    - A. Seq = 7300; Ack = 15200.
    - B. Seq = 7301; Ack = 15200.
    - C. Seq = 7300; Ack = 15201.
    - D. Seq = 7301; Ack = 15201. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì Seq = 7301 và Ack = 15201 sau hai SYN.
  - `[MỞ RỘNG của b79d1013]` (id:`97edbbd6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Trong quá trình bắt tay 3 bước thiết lập kết nối TCP, Client gửi gói SYN với Seq = 5000 (không mang dữ liệu). Server đáp trả SYN-ACK với Seq = 9000. Giá trị Ack trong gói SYN-ACK của Server và giá trị Seq trong gói ACK thứ 3 của Client lần lượt là bao nhiêu?
    - A. Ack = 5001; Seq = 5001. ✅
    - B. Ack = 5000; Seq = 5000.
    - C. Ack = 5001; Seq = 5000.
    - D. Ack = 5000; Seq = 5001.
    - *Giải thích:* Đáp án đúng: Đúng: SYN tiêu tốn một số thứ tự, nên Server xác nhận $Ack = 5000 + 1 = 5001$ và Client dùng $Seq = 5001$ cho gói ACK thứ ba.
  - `[MỞ RỘNG của b79d1013]` (id:`a560c277` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một máy trạm mở kết nối TCP bằng segment SYN không chứa dữ liệu, có số thứ tự khởi tạo là 12400. Máy chủ hồi đáp bằng SYN-ACK với số thứ tự khởi tạo 38750. Trường Ack trong segment của máy chủ và trường Seq trong segment ACK cuối của máy trạm lần lượt bằng bao nhiêu?
    - A. Ack = 12400; Seq = 12400.
    - B. Ack = 12401; Seq = 12401. ✅
    - C. Ack = 12401; Seq = 12400.
    - D. Ack = 12400; Seq = 12401.
    - *Giải thích:* Đáp án đúng: Đúng vì Ack và Seq tiếp theo đều bằng 12400 + 1.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t03__p1` (8 đại diện + 17 mở rộng)

TCP là giao thức hướng kết nối, song công toàn phần (full-duplex), truyền dữ liệu theo **luồng byte có đánh số thứ tự**.

- `[ĐẠI DIỆN]` (id:`1e2b6cc3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trường `Urgent Pointer` (byte 19–20) trong TCP Header chỉ có hiệu lực khi cờ điều khiển nào được bật lên `1`?
  - A. Cờ `PSH` (Push).
  - B. Cờ `URG` (Urgent). ✅
  - C. Cờ `RST` (Reset).
  - D. Cờ `SYN` (Synchronize).
  - *Giải thích:* Đáp án đúng: Đúng: Khi cờ URG = 1, trường Urgent Pointer 16 bit chỉ ra vị trí kết thúc của dữ liệu khẩn trong segment.
  - `[MỞ RỘNG của 1e2b6cc3]` (id:`845c1f9f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trường Acknowledgment Number (byte 9–12) trong TCP Header chỉ có ý nghĩa khi cờ điều khiển nào được bật lên 1?
    - A. Cờ SYN (Synchronize).
    - B. Cờ ACK (Acknowledgment). ✅
    - C. Cờ FIN (Finish).
    - D. Cờ PSH (Push).
    - *Giải thích:* Đáp án đúng: ACK bằng 1 cho biết trường Acknowledgment Number trong header có giá trị hợp lệ.
- `[ĐẠI DIỆN]` (id:`42ff98f9` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một TCP segment có trường `Data Offset = 1001` (nhị phân). Phần `Options` (gồm cả padding) của header này dài bao nhiêu byte?
  - A. 12 byte.
  - B. 16 byte. ✅
  - C. 20 byte.
  - D. 36 byte.
  - *Giải thích:* Đáp án đúng: Đúng: 1001 (nhị phân) = 9; tổng TCP Header = 9 × 4 = 36 byte. Trừ đi 20 byte cố định, phần Options dài 36 - 20 = 16 byte.
  - `[MỞ RỘNG của 42ff98f9]` (id:`0556a693` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một header TCP có trường Data Offset mang giá trị $1110$ ở dạng nhị phân. Phần Options cùng padding chiếm bao nhiêu byte?
    - A. 20 byte.
    - B. 28 byte.
    - C. 36 byte. ✅
    - D. 56 byte.
    - *Giải thích:* Đáp án đúng: Đúng: header dài $56$ byte nên Options và padding dài $36$ byte.
  - `[MỞ RỘNG của 42ff98f9]` (id:`eb618187` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một segment TCP, giá trị nhị phân của trường Data Offset là $0111$. Hãy xác định độ dài phần Options tính cả các byte đệm.
    - A. 4 byte.
    - B. 8 byte. ✅
    - C. 12 byte.
    - D. 28 byte.
    - *Giải thích:* Đáp án đúng: Đúng: header dài $28$ byte, trừ phần cố định $20$ byte còn $8$ byte.
- `[ĐẠI DIỆN]` (id:`4cfc38a7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trường `Data Offset` (4 bit, bit 96–99) trong TCP Header cho phép biểu diễn chiều dài TCP Header tối đa là bao nhiêu byte?
  - A. 20 byte.
  - B. 40 byte.
  - C. 60 byte. ✅
  - D. 64 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Giá trị 4 bit tối đa là 15; vì mỗi đơn vị là 4 byte nên chiều dài tối đa = 15 × 4 = 60 byte.
  - `[MỞ RỘNG của 4cfc38a7]` (id:`492ab964` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong TCP Header (theo quy ước đánh chỉ số byte từ 0), trường Acknowledgment Number nằm ở vị trí nào và có độ dài bao nhiêu bit?
    - A. Byte 4–7, dài 32 bit.
    - B. Byte 0–3, dài 32 bit.
    - C. Byte 8–11, dài 32 bit. ✅
    - D. Byte 12–15, dài 32 bit.
    - *Giải thích:* Đáp án đúng: Đúng, Acknowledgment Number chiếm byte 8–11 và có độ dài 32 bit.
- `[ĐẠI DIỆN]` (id:`5b881cde` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong TCP, cờ điều khiển nào được gửi khi một ứng dụng muốn đẩy dữ liệu đang nằm trong bộ đệm ngay lập tức lên tiến trình nhận mà không chờ đệm đầy?
  - A. Cờ `SYN`.
  - B. Cờ `PSH`. ✅
  - C. Cờ `FIN`.
  - D. Cờ `ACK`.
  - *Giải thích:* Đáp án đúng: Đúng: Cờ PSH (Push) ra hiệu bên gửi và bên nhận đẩy dữ liệu ngay lên tầng ứng dụng thay vì chờ gom đủ kích thước đệm.
  - `[MỞ RỘNG của 5b881cde]` (id:`31be3747` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một máy chủ nhận được segment TCP gửi tới cổng không có tiến trình nào đang lắng nghe. Cờ điều khiển nào được thiết lập trong segment phản hồi để hủy bỏ yêu cầu kết nối ngay lập tức?
    - A. Cờ SYN, dùng để khởi tạo và đồng bộ hóa kết nối TCP mới.
    - B. Cờ FIN, dùng để đóng kết nối TCP theo trình tự thông thường.
    - C. Cờ RST, dùng để hủy kết nối TCP khi gặp tình huống bất thường. ✅
    - D. Cờ PSH, dùng để yêu cầu chuyển dữ liệu lên ứng dụng nhận ngay.
    - *Giải thích:* Đáp án đúng: Đúng. RST báo hiệu việc hủy hoặc từ chối kết nối trong tình huống bất thường.
- `[ĐẠI DIỆN]` (id:`5d7b5b51` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong TCP Header chuẩn (byte 1..20), trường `Checksum` (16 bit) và `Urgent Pointer` (16 bit) lần lượt nằm ở vị trí nào?
  - A. Byte 15–16 và byte 17–18.
  - B. Byte 17–18 và byte 19–20. ✅
  - C. Byte 9–10 và byte 11–12.
  - D. Byte 13–14 và byte 15–16.
  - *Giải thích:* Đáp án đúng: Đúng: Hai trường 16 bit cuối cùng của phần cố định 20 byte TCP Header là Checksum (byte 17–18, bit 128–143) và Urgent Pointer (byte 19–20, bit 144–159).
  - `[MỞ RỘNG của 5d7b5b51]` (id:`781fb9a5` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong TCP Header chuẩn, byte 13–14 chứa Data Offset, Reserved và các cờ điều khiển. Trường Window Size (16 bit) nằm ngay sau đó và ngay trước Checksum ở vị trí nào?
    - A. Byte 11–12, nằm giữa Acknowledgment Number và các cờ.
    - B. Byte 15–16, nằm giữa các cờ điều khiển và Checksum. ✅
    - C. Byte 17–18, nằm giữa Window Size và Urgent Pointer.
    - D. Byte 19–20, nằm ở cuối phần header chuẩn của TCP.
    - *Giải thích:* Đáp án đúng: Đúng: hai byte tiếp sau byte 14 là byte 15 và 16.
  - `[MỞ RỘNG của 5d7b5b51]` (id:`e36c862e` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong TCP Header chuẩn 20 byte, trường Sequence Number (32 bit) chiếm byte 5–8. Trường Acknowledgment Number (32 bit) nằm ngay sau đó chiếm các byte nào?
    - A. Byte 9–10, ngay trước trường Window Size của TCP.
    - B. Byte 13–16, ngay sau trường Data Offset và các cờ.
    - C. Byte 9–12, ngay trước trường Data Offset và các cờ. ✅
    - D. Byte 5–8, trùng vị trí với trường Sequence Number.
    - *Giải thích:* Đáp án đúng: Đúng: 4 byte tiếp sau byte 8 là byte 9, 10, 11 và 12.
- `[ĐẠI DIỆN]` (id:`987e5a00` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong phần cố định 20 byte của TCP Header (đánh số byte từ 1 đến 20), trường `Receive Window` (16 bit) nằm ở vị trí nào?
  - A. Byte 13 đến byte 14 (bit 96–111).
  - B. Byte 15 đến byte 16 (bit 112–127). ✅
  - C. Byte 17 đến byte 18 (bit 128–143).
  - D. Byte 19 đến byte 20 (bit 144–159).
  - *Giải thích:* Đáp án đúng: Đúng: Sau Port (B1–4), Seq (B5–8), Ack (B9–12), Offset+Flags (B13–14), trường Receive Window 16 bit nằm đúng ở byte 15–16 (bit 112–127).
  - `[MỞ RỘNG của 987e5a00]` (id:`e8aaeb4c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một chương trình phân tích gói tin đánh số bit của phần cố định TCP Header bắt đầu từ 0. Biết tổng độ dài các trường đứng trước Receive Window là 14 byte và trường này dài 16 bit, khoảng bit của Receive Window là khoảng nào?
    - A. Bit 96 đến bit 111, gồm 16 bit liên tiếp.
    - B. Bit 128 đến bit 143, gồm 16 bit liên tiếp.
    - C. Bit 112 đến bit 127, gồm 16 bit liên tiếp. ✅
    - D. Bit 144 đến bit 159, gồm 16 bit liên tiếp.
    - *Giải thích:* Đáp án đúng: Đúng, Receive Window bắt đầu tại bit 112 và kết thúc tại bit 127.
  - `[MỞ RỘNG của 987e5a00]` (id:`ed3f99d8` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi lập trình đọc TCP Header, byte đầu tiên được đánh chỉ số 0. Receive Window bắt đầu ngay sau 14 byte đầu tiên và chiếm 2 byte tiếp theo, vậy chỉ số byte của trường này là gì?
    - A. Byte 13 đến byte 14 theo cách đánh chỉ số từ 0.
    - B. Byte 14 đến byte 15 theo cách đánh chỉ số từ 0. ✅
    - C. Byte 15 đến byte 16 theo cách đánh chỉ số từ 0.
    - D. Byte 16 đến byte 17 theo cách đánh chỉ số từ 0.
    - *Giải thích:* Đáp án đúng: Đúng, đây là hai byte của Receive Window khi đánh chỉ số từ 0.
- `[ĐẠI DIỆN]` (id:`992a1bf3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Khác với UDP gửi từng datagram có ranh giới riêng, TCP cung cấp dịch vụ gì cho ứng dụng?
  - A. Luồng thông điệp có ranh giới cố định, đơn công và chỉ truyền từ server xuống client.
  - B. Kênh phát quảng bá tin cậy tới mọi máy trong mạng, không cần thiết lập kết nối trước.
  - C. Luồng byte hướng kết nối, song công và tin cậy, không giữ ranh giới thông điệp. ✅
  - D. Datagram độc lập, không kết nối, không thứ tự và có thể mất hoặc trùng lặp gói.
  - *Giải thích:* Đáp án đúng: Đúng: TCP thiết lập kết nối, truyền song công một luồng byte tin cậy, đúng thứ tự; ứng dụng tự phân định thông điệp trong luồng byte đó.
  - `[MỞ RỘNG của 992a1bf3]` (id:`9c4bcfff` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Ứng dụng gửi qua một kết nối TCP lần lượt hai khối dữ liệu 400 byte và 600 byte. Nhận định nào sau đây đúng về cách TCP xử lý hai khối dữ liệu này?
    - A. TCP giữ nguyên ranh giới hai khối, nên bên nhận buộc phải đọc đúng hai lần với 400 byte và 600 byte.
    - B. TCP xem dữ liệu là một luồng byte liên tục, nên bên nhận có thể đọc gộp 1000 byte trong một lần. ✅
    - C. TCP biến mỗi khối thành một datagram độc lập, không cần thiết lập kết nối và không bảo đảm thứ tự đến.
    - D. TCP chỉ cho phép truyền một chiều từ bên gửi sang bên nhận, nên bên nhận không thể gửi dữ liệu ngược lại.
    - *Giải thích:* Đáp án đúng: Đúng vì TCP truyền một luồng byte liên tục, không giữ ranh giới từng khối ghi.
- `[ĐẠI DIỆN]` (id:`99cb252d` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Host B đang chờ gói tin TCP tiếp theo bắt đầu từ byte `Seq = 2501`. B nhận được một segment có `Seq = 2501` và tổng chiều dài gói IPv4 chứa nó là 540 byte (IPv4 Header = 20 byte, TCP Header = 20 byte). Hỏi giá trị `ACK` tiếp theo B gửi trả là bao nhiêu?
  - A. `ACK = 3001`. ✅
  - B. `ACK = 3041`.
  - C. `ACK = 3021`.
  - D. `ACK = 2541`.
  - *Giải thích:* Đáp án đúng: Đúng: Dữ liệu TCP = 540 - 20 (IPv4) - 20 (TCP) = 500 byte (byte 2501..3000) ⇒ ACK mong đợi = 2501 + 500 = 3001.
  - `[MỞ RỘNG của 99cb252d]` (id:`8bc9fc39` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Host A đang chờ gói tin TCP tiếp theo bắt đầu từ byte Seq = 12501. A nhận được một segment có Seq = 12501 và tổng chiều dài gói IPv4 chứa nó là 760 byte (IPv4 Header = 24 byte, TCP Header = 32 byte). Hỏi giá trị ACK tiếp theo A gửi trả là bao nhiêu?
    - A. ACK = 13237.
    - B. ACK = 13205. ✅
    - C. ACK = 13261.
    - D. ACK = 13229.
    - *Giải thích:* Đáp án đúng: Đúng vì dữ liệu là 704 byte nên ACK = 12501 + 704 = 13205.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của f8e3206e]` (id:`1cd4cc54` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Host X gửi 4 segment TCP liên tiếp cho Host Y: S1 (Seq = 20001, dài 1000 byte), S2 (Seq = 21001, dài 800 byte), S3 (Seq = 21801, dài 1200 byte), S4 (Seq = 23001, dài 500 byte). Nếu S3 bị mất còn S1, S2 và S4 đến Y nguyên vẹn, giá trị ACK mà Y gửi lại ngay sau khi nhận S4 là bao nhiêu?
    - A. ACK = 23501.
    - B. ACK = 23001.
    - C. ACK = 21001.
    - D. ACK = 21801. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Y đang chờ byte 21801, là byte đầu tiên của segment S3 bị mất.
  - `[MỞ RỘNG của d0d14a34]` (id:`57190410` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một kết nối TCP đã thiết lập, máy chủ gửi một segment chứa 850 byte dữ liệu, byte đầu tiên có Seq = 2401. Máy khách nhận đủ và đúng thứ tự toàn bộ segment này. Giá trị ACK mà máy khách gửi lại là bao nhiêu?
    - A. ACK = 3250.
    - B. ACK = 3251. ✅
    - C. ACK = 2401.
    - D. ACK = 3252.
    - *Giải thích:* Đáp án đúng: Đúng vì ACK = Seq đầu tiên + số byte đã nhận = 2401 + 850 = 3251.
  - `[MỞ RỘNG của d0d14a34]` (id:`7a10caf8` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một kết nối TCP, máy khách gửi liên tiếp hai segment dữ liệu: segment thứ nhất chứa 600 byte bắt đầu từ Seq = 10001, segment thứ hai chứa 400 byte ngay sau đó. Máy chủ nhận đủ cả hai segment đúng thứ tự. Giá trị ACK tích lũy mà máy chủ gửi lại là bao nhiêu?
    - A. ACK = 10601.
    - B. ACK = 11000.
    - C. ACK = 11001. ✅
    - D. ACK = 11002.
    - *Giải thích:* Đáp án đúng: Đúng vì ACK = 10001 + 600 + 400 = 11001.
  - `[MỞ RỘNG của f8e3206e]` (id:`7a36df77` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Host A gửi 3 segment TCP liên tiếp cho Host B: S1 (`Seq = 1001`, dài 300 byte), S2 (`Seq = 1301`, dài 400 byte), S3 (`Seq = 1701`, dài 200 byte). Nếu S2 bị mất trên đường truyền còn S1 và S3 đến B nguyên vẹn, giá trị `ACK` mà B gửi lại ngay sau khi nhận S3 là bao nhiêu?
    - A. `ACK = 1901`.
    - B. `ACK = 1701`.
    - C. `ACK = 1301`. ✅
    - D. `ACK = 1001`.
    - *Giải thích:* Đáp án đúng: Đúng: TCP dùng ACK tích lũy; sau khi nhận S1 (1001..1300), B mong chờ byte 1301. Dù S3 tới sớm, S2 vẫn thiếu nên B gửi Duplicate ACK = 1301.
  - `[MỞ RỘNG của f8e3206e]` (id:`ba3fefdb` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Host A gửi 3 segment TCP liên tiếp cho Host B: S1 (Seq = 5001, dài 500 byte), S2 (Seq = 5501, dài 600 byte), S3 (Seq = 6101, dài 400 byte). Nếu S2 bị mất trên đường truyền còn S1 và S3 đến B nguyên vẹn, giá trị ACK mà B gửi lại ngay sau khi nhận S3 là bao nhiêu?
    - A. ACK = 6501.
    - B. ACK = 5501. ✅
    - C. ACK = 6101.
    - D. ACK = 5001.
    - *Giải thích:* Đáp án đúng: Đúng: B chờ byte 5501, là byte đầu tiên của segment S2 bị mất.
  - `[MỞ RỘNG của d0d14a34]` (id:`c895de5f` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong kết nối TCP, sau khi bắt tay 3 bước xong, client gửi đúng 1.200 byte dữ liệu bắt đầu từ `Seq = 501` rồi nhận được xác nhận từ server. Giá trị `ACK` hợp lệ khi server đã nhận đủ toàn bộ dữ liệu trên là gì?
    - A. `ACK = 1700`.
    - B. `ACK = 1701`. ✅
    - C. `ACK = 1201`.
    - D. `ACK = 501`.
    - *Giải thích:* Đáp án đúng: Đúng: Byte gửi gồm 501..1700 (đủ 1200 byte), nên TCP ACK mang giá trị byte tiếp theo mong đợi là 501 + 1200 = 1701.

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t03__t1` (4 đại diện + 5 mở rộng)

Nhầm TCP đánh số thứ tự theo từng gói tin (segment) — TCP đánh số theo từng **byte** trong luồng dữ liệu.

- `[ĐẠI DIỆN]` (id:`02a09003` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
  **Câu hỏi:** TCP gửi 5.000 byte thành 5 segment, mỗi segment 1.000 byte; byte đầu tiên có số thứ tự 10001. Seq của segment 1, segment 3 và ACK sau khi nhận đủ 5 segment là gì?
  - A. Segment 1 Seq 10001; segment 3 Seq 10003; ACK 10006.
  - B. Segment 1 Seq 1; segment 3 Seq 2001; ACK 5001.
  - C. Segment 1 Seq 10001; segment 3 Seq 12001; ACK 15001. ✅
  - D. Segment 1 Seq 10001; segment 3 Seq 12000; ACK 15000.
  - *Giải thích:* Đáp án đúng: Đúng vì segment 3 bắt đầu tại $10001 + 2 \times 1000 = 12001$, còn ACK là byte tiếp theo mong đợi: $10001 + 5000 = 15001$.
  - `[MỞ RỘNG của 02a09003]` (id:`dcbdc6ba` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
    **Câu hỏi:** TCP gửi 4.800 byte thành 6 segment, mỗi segment chứa 800 byte; byte đầu tiên có số thứ tự 5001. Seq của segment 2, segment 6 và ACK sau khi nhận đủ 6 segment là gì?
    - A. Segment 2 Seq 5801; segment 6 Seq 9001; ACK 9801. ✅
    - B. Segment 2 Seq 5800; segment 6 Seq 9000; ACK 9800.
    - C. Segment 2 Seq 5002; segment 6 Seq 5006; ACK 5007.
    - D. Segment 2 Seq 801; segment 6 Seq 4001; ACK 4801.
    - *Giải thích:* Đáp án đúng: Đúng vì Seq cộng dồn 800 byte cho mỗi segment trước đó.
- `[ĐẠI DIỆN]` (id:`6d9eef3d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Một TCP segment có Seq = 1000 và chứa 200 byte dữ liệu. Segment không bật SYN hoặc FIN. Nếu gửi tiếp dữ liệu liên tục, byte dữ liệu kế tiếp có số thứ tự bao nhiêu?
  - A. 200.
  - B. 1199.
  - C. 1200. ✅
  - D. 1001.
  - *Giải thích:* Đáp án đúng: Đúng: Byte kế tiếp nằm ngay sau $200$ byte đã gửi, nên số thứ tự là $1000 + 200 = 1200$.
  - `[MỞ RỘNG của 6d9eef3d]` (id:`5402418c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Bên nhận nhận đúng thứ tự và nguyên vẹn một segment TCP không bật FIN, có Seq bằng 7250 và mang 650 byte dữ liệu ứng dụng. Nếu chưa có dữ liệu nào khác đến, số ACK tích lũy mà bên nhận gửi lại là bao nhiêu?
    - A. 7899.
    - B. 7251.
    - C. 7900. ✅
    - D. 7901.
    - *Giải thích:* Đáp án đúng: Đúng: ACK bằng 7250 + 650 = 7900.
  - `[MỞ RỘNG của 6d9eef3d]` (id:`b78106d8` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Bên gửi truyền một segment dữ liệu TCP thuần, không kèm SYN hay FIN, với số thứ tự đầu tiên là 3450 và phần tải chứa 480 byte. Byte đầu tiên của segment dữ liệu tiếp nối ngay sau đó mang số thứ tự nào?
    - A. 3929.
    - B. 3930. ✅
    - C. 3451.
    - D. 3931.
    - *Giải thích:* Đáp án đúng: Đúng: số thứ tự kế tiếp bằng 3450 + 480 = 3930.
- `[ĐẠI DIỆN]` (id:`7a5f0af4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Trong TCP, giá trị trường Sequence Number (Seq) của một segment mang dữ liệu biểu thị thông tin gì?
  - A. Số thứ tự theo byte của byte dữ liệu đầu tiên nằm trong segment đó. ✅
  - B. Số thứ tự của gói tin đếm theo đơn vị segment (1, 2, 3...).
  - C. Số cổng ứng dụng của máy chủ.
  - D. Tổng số router mà segment đã đi qua.
  - *Giải thích:* Đáp án đúng: Đúng: TCP đánh số luồng dữ liệu theo từng byte, và Seq cho biết vị trí của byte dữ liệu đầu tiên trong segment.
  - `[MỞ RỘNG của 7a5f0af4]` (id:`ce57498c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Trong TCP, khi cờ ACK được đặt bằng 1, trường Acknowledgment Number trong segment cho biết thông tin gì?
    - A. Số thứ tự của byte cuối cùng bên gửi đã truyền đi.
    - B. Tổng số byte còn trống trong bộ đệm nhận của bên gửi.
    - C. Số thứ tự của byte tiếp theo bên gửi mong đợi nhận. ✅
    - D. Số hiệu cổng ứng dụng bên gửi đang dùng cho kết nối.
    - *Giải thích:* Đáp án đúng: Đúng: đây là số thứ tự byte tiếp theo được mong đợi và là cơ chế ACK tích lũy của TCP.
- `[ĐẠI DIỆN]` (id:`c9a2a2ad` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `t1`])
  **Câu hỏi:** Segment TCP có Seq = 301, Ack = 801 và mang 100 byte dữ liệu. Khẳng định nào đúng?
  - A. Segment mang byte 401–500; bên gửi đã nhận đủ tới byte 801 và chờ byte 802.
  - B. Segment mang byte 301–400; bên gửi đã nhận đủ tới byte 800 và chờ byte 801. ✅
  - C. Segment mang byte 301–400; bên gửi đã nhận đủ tới byte 801 và chờ byte 802.
  - D. Segment mang byte 300–399; bên gửi đã nhận đủ tới byte 800 và chờ byte 801.
  - *Giải thích:* Đáp án đúng: Đúng: 100 byte bắt đầu từ 301 kết thúc ở $301+100-1=400$; Ack $=801$ là byte tiếp theo mong đợi, tức đã nhận đủ tới 800.
  - `[MỞ RỘNG của c9a2a2ad]` (id:`4454dc34` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một segment TCP có SYN = 1, ACK = 1, FIN = 0 và RST = 0 trong quá trình bắt tay ba bước. Khẳng định nào đúng về segment này?
    - A. Đây là segment đầu tiên client gửi để yêu cầu mở kết nối và chưa xác nhận số thứ tự nào từ phía server.
    - B. Đây là segment server gửi để đồng ý mở kết nối và xác nhận SYN của client, chờ ACK cuối từ client. ✅
    - C. Đây là segment client gửi để yêu cầu đóng kết nối và xác nhận FIN của server, chờ segment cuối từ server.
    - D. Đây là segment một bên gửi để hủy kết nối đột ngột và từ chối số thứ tự vừa nhận được từ phía đối diện.
    - *Giải thích:* Đáp án đúng: Đúng: SYN+ACK là bước thứ hai do server gửi để xác nhận SYN của client.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t03__p2` (6 đại diện + 14 mở rộng)

`Sequence Number (Seq)` là chỉ số của **byte dữ liệu đầu tiên** trong segment. `Acknowledgment Number (Ack)` là chỉ số của **byte tiếp theo đang mong đợi** (ACK tích lũy: Ack = $X$ nghĩa là đã nhận đủ mọi byte tới $X - 1$).

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:02a09003` — TCP gửi 5.000 byte thành 5 segment, mỗi segment 1.000 byte; byte đầu tiên có số thứ tự 10001. Seq của segment 1, segmen…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 02a09003]` `id:dcbdc6ba` — TCP gửi 4.800 byte thành 6 segment, mỗi segment chứa 800 byte; byte đầu tiên có số thứ tự 5001. Seq của segment 2, segm…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:6d9eef3d` — Một TCP segment có Seq = 1000 và chứa 200 byte dữ liệu. Segment không bật SYN hoặc FIN. Nếu gửi tiếp dữ liệu liên tục,…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 6d9eef3d]` `id:5402418c` — Bên nhận nhận đúng thứ tự và nguyên vẹn một segment TCP không bật FIN, có Seq bằng 7250 và mang 650 byte dữ liệu ứng dụ…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 6d9eef3d]` `id:b78106d8` — Bên gửi truyền một segment dữ liệu TCP thuần, không kèm SYN hay FIN, với số thứ tự đầu tiên là 3450 và phần tải chứa 48…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:7a5f0af4` — Trong TCP, giá trị trường Sequence Number (Seq) của một segment mang dữ liệu biểu thị thông tin gì?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 7a5f0af4]` `id:ce57498c` — Trong TCP, khi cờ ACK được đặt bằng 1, trường Acknowledgment Number trong segment cho biết thông tin gì?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:c9a2a2ad` — Segment TCP có Seq = 301, Ack = 801 và mang 100 byte dữ liệu. Khẳng định nào đúng?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của c9a2a2ad]` `id:4454dc34` — Một segment TCP có SYN = 1, ACK = 1, FIN = 0 và RST = 0 trong quá trình bắt tay ba bước. Khẳng định nào đúng về segment…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:d0d14a34` — Client gửi cho Server một TCP segment có Seq = 200 và chứa 150 byte dữ liệu (không bật SYN/FIN). Nếu Server nhận trọn v…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d0d14a34]` `id:3ec3ca46` — Một kết nối TCP đã được thiết lập. Bên gửi truyền một segment dữ liệu thuần túy bắt đầu tại byte có số thứ tự 3000, với…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d0d14a34]` `id:6b6e1868` — Bên A gửi một segment TCP có số thứ tự Seq = 8001 và chứa 1460 byte dữ liệu. Bên B nhận đầy đủ, chính xác segment này v…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của d0d14a34]` `id:860c6247` — Bên A gửi segment cuối cùng cho bên B với Seq = 6200, chứa 1900 byte dữ liệu và cờ FIN được bật. Bên B nhận trọn vẹn se…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:faf11c73` — Máy A gửi cho máy B một segment có Seq = 400, Ack = 1.200 và mang 100 byte dữ liệu. Nếu máy B không gửi dữ liệu ngược l…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của faf11c73]` `id:465bc172` — Máy chủ S gửi cho máy khách C một segment có Seq = 12.345, Ack = 9.876 và mang 555 byte dữ liệu. Nếu máy khách C không…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của f8e3206e]` (id:`2f9ae8c6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Máy chủ S gửi liên tiếp 4 TCP segment tới máy khách C: Segment 1 (Seq = 12000, 800 byte), Segment 2 (Seq = 12800, 1200 byte), Segment 3 (Seq = 14000, 600 byte), Segment 4 (Seq = 14600, 400 byte). Giả sử Segment 2 bị mất, các segment còn lại đều tới được máy khách C. Sau khi nhận Segment 4, máy khách C gửi lại gói ACK có số Ack bằng bao nhiêu?
    - A. Ack = 15000.
    - B. Ack = 12800. ✅
    - C. Ack = 14600.
    - D. Ack = 12801.
    - *Giải thích:* Đáp án đúng: Đúng: Segment 1 kết thúc tại byte 12799, nên byte kỳ vọng tiếp theo là 12800.
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b79d1013]` `id:40ad74a3` — Giả sử Client chọn ISN bằng 7300 khi gửi SYN, còn Server chọn ISN bằng 15200 và gửi SYN-ACK với Ack = 7301. Trong segme…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b79d1013]` `id:97edbbd6` — Trong quá trình bắt tay 3 bước thiết lập kết nối TCP, Client gửi gói SYN với Seq = 5000 (không mang dữ liệu). Server đá…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b79d1013]` `id:a560c277` — Một máy trạm mở kết nối TCP bằng segment SYN không chứa dữ liệu, có số thứ tự khởi tạo là 12400. Máy chủ hồi đáp bằng S…
  - `[MỞ RỘNG của f8e3206e]` (id:`ac50a76a` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Máy A gửi liên tiếp 3 TCP segment tới máy B: Segment 1 (Seq = 2000, 300 byte), Segment 2 (Seq = 2300, 500 byte), Segment 3 (Seq = 2800, 200 byte). Giả sử Segment 2 bị mất, còn Segment 1 và Segment 3 tới được máy B. Sau khi nhận Segment 3, máy B gửi lại gói ACK có số Ack bằng bao nhiêu?
    - A. Ack = 3000.
    - B. Ack = 2800.
    - C. Ack = 2300. ✅
    - D. Ack = 2301.
    - *Giải thích:* Đáp án đúng: Đúng: Segment 1 kết thúc tại byte 2299, nên byte kỳ vọng tiếp theo là 2300.

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t03__t2` (1 đại diện + 2 mở rộng)

Đổi nhầm nhị phân 16 bit cổng đích (ví dụ `0000 0000 0001 1001` $= 16 + 8 + 1 = 25$ → SMTP).

- `[ĐẠI DIỆN]` (id:`bf23c5c9` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p3`, `t2`])
  **Câu hỏi:** 32 bit đầu của header TCP là 1000 1000 0001 0001 0000 0000 0001 1001. Cổng đích và dịch vụ chuẩn tương ứng là gì?
  - A. Cổng đích 80, dịch vụ HTTP; 16 bit đầu là cổng nguồn 34833.
  - B. Cổng đích 110, dịch vụ POP3; 16 bit đầu là cổng nguồn 34833.
  - C. Cổng đích 25, dịch vụ SMTP; 16 bit đầu là cổng nguồn 34833. ✅
  - D. Cổng đích 21, dịch vụ FTP; 16 bit đầu là cổng nguồn 34833.
  - *Giải thích:* Đáp án đúng: Đúng: 16 bit đầu $1000\ 1000\ 0001\ 0001=34833$ là cổng nguồn, còn 16 bit sau bằng $25$, cổng chuẩn của SMTP.
  - `[MỞ RỘNG của bf23c5c9]` (id:`2e703aa7` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một segment TCP có 32 bit đầu của phần tiêu đề là 1100 0000 0010 1010 0000 0001 1011 1011. Cổng nguồn, cổng đích và dịch vụ chuẩn tại cổng đích là gì?
    - A. Cổng nguồn 49194, cổng đích 80, dịch vụ chuẩn HTTP.
    - B. Cổng nguồn 49194, cổng đích 443, dịch vụ chuẩn HTTPS. ✅
    - C. Cổng nguồn 49194, cổng đích 110, dịch vụ chuẩn POP3.
    - D. Cổng nguồn 49194, cổng đích 25, dịch vụ chuẩn SMTP.
    - *Giải thích:* Đáp án đúng: Đúng: cổng nguồn là 49194 và cổng đích 443 là HTTPS.
  - `[MỞ RỘNG của bf23c5c9]` (id:`41cdce33` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p3`, `t2`])
    **Câu hỏi:** Khi phân tích bốn byte đầu của một tiêu đề TCP, thu được dãy bit 0111 1010 0101 1100 0000 0000 0001 0110. Hãy xác định cổng nguồn, cổng đích và dịch vụ chuẩn tương ứng với cổng đích.
    - A. Cổng nguồn 31324, cổng đích 21, dịch vụ chuẩn FTP.
    - B. Cổng nguồn 31324, cổng đích 23, dịch vụ chuẩn Telnet.
    - C. Cổng nguồn 31324, cổng đích 22, dịch vụ chuẩn SSH. ✅
    - D. Cổng nguồn 31324, cổng đích 110, dịch vụ chuẩn POP3.
    - *Giải thích:* Đáp án đúng: Đúng: cổng nguồn là 31324 và cổng đích 22 là SSH.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t03__p3` (6 đại diện + 7 mở rộng)

Trường `Data Offset` (4 bit) đo chiều dài TCP Header theo đơn vị **từ 4-byte** (tối thiểu $5 \times 4 = 20\text{ B}$, tối đa $15 \times 4 = 60\text{ B}$). Cổng nguồn nằm ở 16 bit đầu, cổng đích nằm ở 16 bit tiếp theo của 32 bit đầu tiên.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:14a1a785` — Độ dài tối thiểu của phần tiêu đề (header) TCP khi không có trường Options là bao nhiêu byte?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 14a1a785]` `id:62f70686` — Trong tiêu đề TCP, trường Data Offset (HLEN) cho biết thông tin nào sau đây?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4b948ddc` — Một segment TCP có `Data Offset = 11` (thập phân) và trường `Total Length` của gói IPv4 chứa nó là `544` byte (giả sử I…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4b948ddc]` `id:4d74f92d` — Một segment TCP có Data Offset = 13 (thập phân) được đóng gói trong gói IPv4 có Total Length = 900 byte và IHL = 6. Phầ…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:6d55a226` — Trường Data Offset của TCP header có giá trị nhị phân 1000. Header TCP dài bao nhiêu byte?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6d55a226]` `id:b9d2987d` — Một segment TCP có trường Data Offset bằng 0110 ở dạng nhị phân. Độ dài phần header của segment này là bao nhiêu?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6d55a226]` `id:d752ad85` — Khi phân tích một TCP header, giá trị nhị phân của trường Data Offset là 1110. Phần header này chiếm bao nhiêu byte?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:9c4790db` — Header TCP hợp lệ dài bao nhiêu và trường Data Offset 4 bit nhận giá trị nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 9c4790db]` `id:e3900125` — Một segment TCP có cờ PSH = 1. Ý nghĩa đúng của cờ này là gì?
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:bf23c5c9` — 32 bit đầu của header TCP là 1000 1000 0001 0001 0000 0000 0001 1001. Cổng đích và dịch vụ chuẩn tương ứng là gì?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của bf23c5c9]` `id:2e703aa7` — Một segment TCP có 32 bit đầu của phần tiêu đề là 1100 0000 0010 1010 0000 0001 1011 1011. Cổng nguồn, cổng đích và dịc…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của bf23c5c9]` `id:41cdce33` — Khi phân tích bốn byte đầu của một tiêu đề TCP, thu được dãy bit 0111 1010 0101 1100 0000 0000 0001 0110. Hãy xác định…
- `[ĐẠI DIỆN]` (id:`cd79ba4b` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** TCP header cơ sở dài 20 byte nhưng một gói bắt được có TCP header dài 32 byte. Nguyên nhân nào phù hợp?
  - A. Gói dùng IPv6 nên IPv4 header được tính gộp vào độ dài TCP header.
  - B. Payload chứa ký tự Unicode nên TCP header tự mở rộng thêm 12 byte.
  - C. Gói có 12 byte TCP Options, chẳng hạn timestamps, cộng vào 20 byte cơ sở. ✅
  - D. Cổng đích lớn hơn 1023 nên trường cổng trong TCP header dài thêm 12 byte.
  - *Giải thích:* Đáp án đúng: Đúng: TCP Options làm header dài hơn 20 byte; ví dụ timestamps thường chiếm 12 byte kể cả padding.

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t03__t3` (1 đại diện + 1 mở rộng)

Delayed ACK không có nghĩa là bên nhận chờ vô hạn hoặc segment đã bị mất; độ trễ ACK tối đa theo chuẩn là 500 ms.

- `[ĐẠI DIỆN]` (id:`4d68df2a` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`, `p4`])
  **Câu hỏi:** Delayed ACK trong TCP nhằm mục đích gì và bị giới hạn ra sao?
  - A. Chờ ngắn để gộp ACK hoặc cõng dữ liệu chiều về; độ trễ tối thiểu theo chuẩn là 500 ms.
  - B. Gửi lại cùng ACK ba lần cho mỗi segment; khoảng cách giữa các ACK tối đa là 500 ms.
  - C. Tắt checksum cho segment đến sớm; bên nhận chỉ kiểm tra lỗi sau tối đa 500 ms.
  - D. Chờ ngắn để gộp ACK hoặc cõng dữ liệu chiều về; độ trễ tối đa theo chuẩn là 500 ms. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Bên nhận chờ ngắn để gộp nhiều ACK hoặc cõng ACK vào dữ liệu chiều về, nhưng không được trì hoãn quá 500 ms theo chuẩn.
  - `[MỞ RỘNG của 4d68df2a]` (id:`5bb957f0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Khi cờ ACK trong tiêu đề TCP bằng 0, trường Acknowledgment Number được hiểu thế nào?
    - A. Là số byte tiếp theo bên gửi segment kỳ vọng nhận từ đối phương.
    - B. Không có ý nghĩa hợp lệ và phải bị bên nhận bỏ qua hoàn toàn. ✅
    - C. Là kích thước cửa sổ nhận còn trống của bên gửi segment đó.
    - D. Là vị trí dữ liệu khẩn cấp tính từ đầu dữ liệu segment đó.
    - *Giải thích:* Đáp án đúng: Đúng, ACK bằng 0 nghĩa là trường xác nhận không hợp lệ.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t03__p4` (5 đại diện + 3 mở rộng)

6 cờ điều khiển chính: `SYN` (đồng bộ thiết lập), `ACK` (trường Ack hợp lệ), `FIN` (kết thúc gửi), `RST` (hủy kết nối tức thì), `PSH` (đẩy dữ liệu ngay lên ứng dụng không chờ đầy đệm), `URG` (chứa dữ liệu khẩn chỉ bởi Urgent Pointer).

- `[ĐẠI DIỆN]` (id:`14ecfa50` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Hai cờ PSH và URG trong header TCP có chức năng gì?
  - A. PSH yêu cầu giao dữ liệu lên ứng dụng sớm; URG báo dữ liệu khẩn được chỉ bởi Urgent Pointer. ✅
  - B. PSH khởi tạo bắt tay mở kết nối; URG báo đóng chiều gửi và xin kết thúc kết nối.
  - C. PSH bật mã hóa cho segment dữ liệu; URG bật Slow Start để tăng cwnd theo hàm mũ.
  - D. PSH chỉ dùng cho truy vấn DNS qua UDP; URG chỉ dùng cho bản tin ICMP Echo Request.
  - *Giải thích:* Đáp án đúng: Đúng. PSH gợi ý bên nhận giao dữ liệu đang đệm lên ứng dụng thay vì chờ thêm. URG cho biết trường Urgent Pointer có ý nghĩa đối với dữ liệu khẩn; cơ chế này ít được dùng trong ứng dụng hiện đại.
- `[ĐẠI DIỆN]` (id:`3bd830ea` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Trong cấu trúc segment của TCP, cờ điều khiển nào dùng để báo hiệu gói tin mang số xác nhận (Acknowledgement Number) hợp lệ?
  - A. ACK. ✅
  - B. SYN.
  - C. FIN.
  - D. PSH.
  - *Giải thích:* Đáp án đúng: Đúng vì khi cờ ACK được bật, giá trị trong trường Acknowledgment Number có ý nghĩa và cho biết byte tiếp theo phía nhận đang mong đợi.
  - `[MỞ RỘNG của 3bd830ea]` (id:`f85c3f67` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Trong cấu trúc segment của TCP, cờ điều khiển nào được thiết lập để báo hiệu trường Urgent Pointer chứa giá trị hợp lệ?
    - A. ACK
    - B. PSH
    - C. URG ✅
    - D. RST
    - *Giải thích:* Đáp án đúng: URG báo hiệu trường Urgent Pointer chứa giá trị hợp lệ.
- `[ĐẠI DIỆN]` (id:`3f35d824` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Phát biểu nào sau đây về cờ điều khiển TCP là sai?
  - A. FIN báo bên gửi đã hết dữ liệu theo chiều của mình và xin đóng chiều gửi đó.
  - B. SYN khởi tạo kết nối, đồng bộ số thứ tự ban đầu và tiêu thụ một số thứ tự.
  - C. URG báo có dữ liệu khẩn, với vị trí được chỉ bởi trường Urgent Pointer.
  - D. RST yêu cầu đẩy dữ liệu lên ứng dụng ngay, giống chức năng của cờ PSH. ✅
  - *Giải thích:* Đáp án đúng: Đây là phát biểu sai cần chọn: RST hủy kết nối ngay lập tức, còn việc đẩy dữ liệu lên ứng dụng là chức năng của PSH.
  - `[MỞ RỘNG của 3f35d824]` (id:`9fd6802f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong một segment TCP sau khi kết nối đã thiết lập, phát biểu nào sau đây về cờ ACK là đúng?
    - A. Cờ ACK chỉ được bật trong segment SYN đầu tiên và tắt ở mọi segment dữ liệu gửi sau đó.
    - B. Cờ ACK tiêu thụ một số thứ tự, nên segment ACK thuần túy làm số thứ tự gửi tăng thêm một.
    - C. ACK bật nghĩa là Acknowledgment Number chứa số thứ tự byte tiếp theo mà bên gửi đang mong đợi nhận. ✅
    - D. ACK bật nghĩa là bên nhận phải đẩy ngay toàn bộ dữ liệu trong bộ đệm lên tiến trình ứng dụng.
    - *Giải thích:* Đáp án đúng: Đúng: ACK = 1 báo trường Acknowledgment Number hợp lệ, chỉ byte tiếp theo đang được mong đợi.
- `[ĐẠI DIỆN]` (id:`48adafb2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Trong một phiên TCP đang truyền dữ liệu, ứng dụng gửi một lệnh tương tác ngắn và muốn phía nhận chuyển ngay dữ liệu lên tầng ứng dụng thay vì chờ bộ đệm đầy. Cờ điều khiển nào trong tiêu đề TCP biểu thị yêu cầu này?
  - A. SYN.
  - B. URG.
  - C. PSH. ✅
  - D. RST.
  - *Giải thích:* Đáp án đúng: PSH đúng vì cờ này yêu cầu chuyển ngay dữ liệu lên tầng ứng dụng phía nhận.
- `[ĐẠI DIỆN]` (id:`c22faba7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Ý nghĩa chính xác của cặp cờ điều khiển PSH và RST trong tiêu đề TCP là gì?
  - A. PSH đẩy dữ liệu ngay lên ứng dụng; RST hủy bỏ đột ngột kết nối khi gặp lỗi. ✅
  - B. PSH mở kết nối 3 bước; RST xác nhận byte dữ liệu kế tiếp đang mong đợi.
  - C. PSH báo kết thúc truyền bình thường; RST đặt lại giá trị MTU trên router.
  - D. PSH tạm dừng bộ đếm RTT; RST bật chế độ truyền quảng bá trong mạng LAN.
  - *Giải thích:* Đáp án đúng: Đúng: PSH yêu cầu bên nhận chuyển dữ liệu lên ứng dụng ngay, không chờ đầy đệm; RST reset và hủy kết nối ngay khi có lỗi hoặc trạng thái không hợp lệ.
  - `[MỞ RỘNG của c22faba7]` (id:`ee4ab25b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một phân đoạn TCP có FIN = 1 và ACK = 1 được gửi đi trong một kết nối đang hoạt động. Ý nghĩa chính xác của cặp cờ này là gì?
    - A. Bên gửi báo đã hết dữ liệu cần gửi và xác nhận dữ liệu đã nhận từ phía đối diện. ✅
    - B. Bên gửi yêu cầu mở một kết nối mới và xác nhận dữ liệu đã nhận từ phía đối diện.
    - C. Bên gửi yêu cầu đẩy dữ liệu khẩn lên ứng dụng và xác nhận dữ liệu đã nhận trước đó.
    - D. Bên gửi hủy bỏ đột ngột kết nối do lỗi và xác nhận dữ liệu đã nhận từ phía đối diện.
    - *Giải thích:* Đáp án đúng: Đúng: FIN kết thúc chiều gửi bình thường, ACK xác nhận dữ liệu đã nhận.

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t03__t4` (0 đại diện + 0 mở rộng)

TIME_WAIT nằm ở bên gửi ACK cuối, thường là bên chủ động đóng trước, không mặc định nằm ở server.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch4_t03__p5` (1 đại diện + 1 mở rộng)

**Delayed ACK:** Bên nhận có thể trì hoãn ACK trong thời gian ngắn để **gộp ACK tích lũy** cho segment tiếp theo hoặc **cõng ACK** (piggyback) vào dữ liệu chiều ngược lại, qua đó giảm số segment ACK thuần. Độ trễ không được vượt quá **500 ms**; nếu segment dữ liệu thứ hai đến trước khi hết thời gian chờ, bên nhận gửi ACK ngay thay vì tiếp tục trì hoãn.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4d68df2a` — Delayed ACK trong TCP nhằm mục đích gì và bị giới hạn ra sao?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 4d68df2a]` `id:5bb957f0` — Khi cờ ACK trong tiêu đề TCP bằng 0, trường Acknowledgment Number được hiểu thế nào?

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t03__t5` (1 đại diện + 1 mở rộng)

FIN tiêu tốn 1 số thứ tự, còn ACK thuần không tiêu tốn số thứ tự.

- `[ĐẠI DIỆN]` (id:`3aecbe6b` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`p8`, `t5`])
  **Câu hỏi:** Theo quy tắc tiêu thụ số thứ tự trong TCP (`MMT.pdf` Câu 10, tr. 301), số lượng số thứ tự (Sequence Numbers) bị tiêu thụ bởi bốn loại phân đoạn: **(1) `SYN` thuần, (2) `ACK` thuần (0 byte dữ liệu), (3) `FIN` thuần, (4) `DATA` dài $500\text{ byte}$** lần lượt là bao nhiêu?
  - A. $1,\; 1,\; 1,\; 500$
  - B. $0,\; 0,\; 1,\; 500$
  - C. $1,\; 0,\; 0,\; 501$
  - D. $1,\; 0,\; 1,\; 500$ ✅
  - *Giải thích:* Đáp án đúng: Trong TCP, SYN thuần, SYN+ACK và FIN thuần đều tiêu thụ 1 số thứ tự ảo; ngược lại ACK thuần (0 byte dữ liệu) tiêu thụ 0 số thứ tự; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng $k$ số. | Trong TCP, SYN thuần, SYN+ACK và FIN thuần đều tiêu thụ 1 số thứ tự ảo; ngược lại ACK thuần (0 byte dữ liệu) tiêu thụ 0 số thứ tự; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng $k$ số.
  - `[MỞ RỘNG của 3aecbe6b]` (id:`e9944c8c` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`p8`, `t5`])
    **Câu hỏi:** Một client mở kết nối TCP với số thứ tự khởi đầu $ISN = 1000$, rồi gửi lần lượt: một segment `SYN` thuần, một segment `ACK` thuần để hoàn tất bắt tay ba bước, một segment `DATA` chứa $300\text{ byte}$, và cuối cùng một segment `FIN` thuần không kèm dữ liệu để đóng kết nối. Số thứ tự (Sequence Number) của segment `FIN` là bao nhiêu?
    - A. $1001$
    - B. $1300$
    - C. $1301$ ✅
    - D. $1302$
    - *Giải thích:* Đáp án đúng: Đúng: $1000 + 1\ (\text{SYN}) + 0\ (\text{ACK thuần}) + 300\ (\text{DATA}) = 1301$.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch4_t03__p6` (1 đại diện + 1 mở rộng)

**Đóng kết nối TCP:** Mỗi chiều truyền được đóng độc lập bằng `FIN`, và FIN tiêu tốn **1 số thứ tự**. Bên chủ động đóng gửi FIN rồi vào `FIN_WAIT_1`, nhận ACK của FIN thì chuyển sang `FIN_WAIT_2`, sau khi nhận FIN từ đối phương và gửi ACK cuối thì vào `TIME_WAIT`. Bên bị động nhận FIN thì vào `CLOSE_WAIT`, gửi FIN của mình rồi vào `LAST_ACK`, nhận ACK cuối thì chuyển sang `CLOSED`. Nếu ACK và FIN chiều ngược lại được gộp trong cùng một segment, quá trình đóng có thể chỉ gồm 3 segment thay vì 4.

- `[ĐẠI DIỆN]` (id:`7105c25e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Trong quá trình đóng kết nối TCP bình thường, điều kiện nào cho phép quá trình đóng chỉ cần **3 phân đoạn** thay vì 4 phân đoạn như thông thường?
  - A. Khi bên nhận FIN cũng đã hết dữ liệu nên gộp cờ ACK và cờ FIN chiều ngược lại vào cùng một phân đoạn. ✅
  - B. Khi bên chủ động đóng bật đồng thời cờ SYN và cờ FIN ngay trong phân đoạn đầu tiên.
  - C. Khi bên bị động đóng bỏ qua bước gửi ACK xác nhận FIN của bên chủ động đóng.
  - D. Khi cả hai bên đều tắt trạng thái TIME_WAIT để đóng ngay sau khi gửi FIN đầu tiên.
  - *Giải thích:* Đáp án đúng: Nếu bên bị động không còn dữ liệu gửi thêm sau khi nhận FIN, nó gộp ACK xác nhận FIN đó với FIN chiều ngược lại thành 1 segment FIN+ACK, rút gọn đóng kết nối từ 4 bước xuống 3 bước. | Nếu bên bị động không còn dữ liệu gửi thêm sau khi nhận FIN, nó gộp ACK xác nhận FIN đó với FIN chiều ngược lại thành 1 segment FIN+ACK, rút gọn đóng kết nối từ 4 bước xuống 3 bước.
  - `[MỞ RỘNG của 7105c25e]` (id:`da460e83` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Một bản ghi bắt gói cho thấy quá trình đóng TCP gồm: Client gửi FIN, Server gửi FIN+ACK, Client gửi ACK. Vì sao ở đây không xuất hiện phân đoạn ACK riêng của Server như trường hợp đóng 4 bước thông thường?
    - A. Vì Client đã bỏ qua trạng thái TIME_WAIT nên Server không cần gửi thêm phân đoạn xác nhận FIN riêng nữa.
    - B. Vì Server đã hết dữ liệu để gửi nên đóng luôn chiều của mình, gộp xác nhận FIN của Client với FIN của Server. ✅
    - C. Vì Server dùng cờ FIN để thay thế hoàn toàn cờ ACK nên mọi phân đoạn FIN đều tự động xác nhận dữ liệu trước.
    - D. Vì hai chiều truyền dùng chung một số thứ tự nên chỉ cần một phân đoạn FIN duy nhất để đóng cả hai chiều kết nối.
    - *Giải thích:* Đáp án đúng: Đúng: Server không còn dữ liệu nên gửi FIN của mình cùng lúc xác nhận FIN của Client.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch4_t03__p7` (0 đại diện + 3 mở rộng)

**TIME_WAIT = $2 \times MSL$:** Trạng thái này nằm ở bên gửi ACK cuối, thường là bên chủ động đóng trước. Nếu ACK cuối bị mất, đối phương sẽ phát lại FIN và bên đang ở TIME_WAIT vẫn còn trạng thái để gửi lại ACK. Thời gian chờ này cũng giúp các segment trễ hoặc trùng lặp của kết nối cũ hết hạn trong mạng, tránh bị hiểu nhầm là dữ liệu của kết nối mới sử dụng lại cùng bộ bốn `(IP nguồn, cổng nguồn, IP đích, cổng đích)`.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 2f03e6b1]` (id:`4dd15866` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Máy A gửi FIN để kết thúc chiều gửi của mình, máy B trả ACK nhưng vẫn còn dữ liệu ứng dụng chưa gửi hết. Trong trạng thái đóng nửa (half-close) này, diễn biến nào là đúng?
    - A. FIN của A đóng đồng thời cả hai chiều, nên B phải hủy phần dữ liệu còn lại và gửi RST ngay.
    - B. FIN chỉ đóng chiều gửi của A, còn chiều từ B tới A vẫn mở cho đến khi B gửi FIN của mình. ✅
    - C. FIN chỉ yêu cầu tạm dừng truyền, nên A được gửi tiếp dữ liệu mới sau khi nhận được ACK của B.
    - D. ACK của B xác nhận đóng toàn bộ kết nối, nên A không cần xác nhận dữ liệu tiếp theo của B.
    - *Giải thích:* Đáp án đúng: Đúng: đây là cơ chế đóng nửa của TCP, mỗi chiều đóng bằng một FIN riêng.
  - `[MỞ RỘNG của 2f03e6b1]` (id:`9b6952ab` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một máy nhận được segment TCP gửi tới cổng không có kết nối đang tồn tại và không có tiến trình nào đang lắng nghe. Máy này phản hồi segment có cờ RST nhằm mục đích nào?
    - A. Yêu cầu bên gửi thu hẹp cửa sổ nhận và tiếp tục truyền dữ liệu với tốc độ thấp hơn trước.
    - B. Xác nhận đã nhận đủ toàn bộ dữ liệu và chuyển kết nối sang TIME_WAIT để chờ FIN cuối.
    - C. Báo rằng kết nối không tồn tại hoặc bị hủy bất thường, buộc bên gửi chấm dứt việc truyền. ✅
    - D. Yêu cầu thiết lập lại kết nối bằng SYN nhưng giữ nguyên số thứ tự và dữ liệu đã truyền.
    - *Giải thích:* Đáp án đúng: Đúng: RST báo lỗi kết nối không tồn tại hoặc bị hủy bất thường.
  - `[MỞ RỘNG của 2f03e6b1]` (id:`a2ee2515` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Trong quá trình đóng kết nối TCP (4 bước), bên chủ động đóng kết nối (gửi FIN trước) sau khi gửi gói ACK cuối cùng phải đợi một khoảng thời gian ở trạng thái TIME_WAIT (thường bằng 2 × MSL) nhằm mục đích chính nào?
    - A. Đảm bảo ACK cuối tới được bên kia nếu FIN bị phát lại, và để gói trễ của kết nối cũ biến mất khỏi mạng. ✅
    - B. Cho phép gửi thêm dữ liệu ứng dụng mới trên cùng socket trước khi đóng hoàn toàn kết nối TCP hiện tại.
    - C. Chờ router trung gian xóa các tuyến OSPF liên quan và cập nhật lại bảng định tuyến cho kết nối mới.
    - D. Chờ bên nhận giải phóng địa chỉ IP đã thuê từ DHCP và trả lại cho máy chủ cấp phát địa chỉ mạng.
    - *Giải thích:* Đáp án đúng: Đúng: Nếu ACK cuối bị mất, bên kia sẽ phát lại FIN và bên đang TIME_WAIT vẫn còn trạng thái để gửi lại ACK; thời gian chờ cũng giúp gói trễ của kết nối cũ hết tồn tại, tránh nhiễu kết nối mới dùng lại cùng cặp IP:cổng.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch4_t03__p8` (1 đại diện + 1 mở rộng)

**Quy tắc tiêu thụ số thứ tự (MMT.pdf Câu 10, tr. 301):** Phân đoạn `SYN` thuần tiêu thụ **1** số; `FIN` thuần tiêu thụ **1** số; `SYN+ACK` tiêu thụ **1** số; `ACK` thuần ($0$ byte dữ liệu) tiêu thụ **0** số; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng **$k$** số.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:3aecbe6b` — Theo quy tắc tiêu thụ số thứ tự trong TCP (`MMT.pdf` Câu 10, tr. 301), số lượng số thứ tự (Sequence Numbers) bị tiêu th…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 3aecbe6b]` `id:e9944c8c` — Một client mở kết nối TCP với số thứ tự khởi đầu $ISN = 1000$, rồi gửi lần lượt: một segment `SYN` thuần, một segment `…

---

## 3.4. TCP: thiết lập và đóng kết nối

- **`topic_id`:** `mmt_ch4_t04` · **`topic` (tên chuẩn DB):** `TCP: thiết lập và đóng kết nối` · **Blocks:** 14

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t04__f1` (5 đại diện + 5 mở rộng)

**Chuỗi cờ bắt tay 3 bước:** `SYN` → `SYN, ACK` → `ACK`.

**Trạng thái `TIME_WAIT`:** Thời lượng $= 2 \times \text{MSL}$ tại bên **chủ động đóng** kết nối.

**Cổng đóng nhận SYN:** $Seq_{SYN}=x \Rightarrow$ đáp `RST+ACK` với $Seq=0,\ Ack=x+1$.

**Đóng bị động:** nhận `FIN` → gửi `ACK` → `CLOSE_WAIT` → ứng dụng đóng socket → gửi `FIN` → `LAST_ACK`.

- `[ĐẠI DIỆN]` (id:`0afd3e43` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Quá trình thiết lập kết nối TCP giữa client và server sử dụng cơ chế bắt tay mấy bước và theo thứ tự các cờ điều khiển nào?
  - A. 3 bước: SYN → SYN-ACK → ACK. ✅
  - B. 2 bước: SYN → ACK.
  - C. 4 bước: FIN → ACK → FIN → ACK.
  - D. 3 bước: ACK → SYN → FIN.
  - *Giải thích:* Đáp án đúng: Đúng: Client gửi SYN để đề nghị mở kết nối, server đáp SYN-ACK để đồng bộ số thứ tự của mình và xác nhận SYN, rồi client gửi ACK xác nhận lại.
  - `[MỞ RỘNG của 0afd3e43]` (id:`b68b1f59` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Client mở kết nối TCP bằng phân đoạn SYN có Seq = 5000. Server chấp nhận, chọn ISN = 9000. Phân đoạn thứ hai server gửi trả client phải chứa thông tin nào?
    - A. SYN = 1, ACK = 0; Seq = 9000, Ack = 5000.
    - B. SYN = 0, ACK = 1; Seq = 5001, Ack = 9001.
    - C. SYN = 1, ACK = 1; Seq = 9000, Ack = 5001. ✅
    - D. SYN = 1, ACK = 1; Seq = 5000, Ack = 9001.
    - *Giải thích:* Đáp án đúng: Đúng vì đây là SYN-ACK với Seq = ISN server và Ack = ISN client + 1.
- `[ĐẠI DIỆN]` (id:`2f03e6b1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Sau khi gửi ACK cho FIN cuối cùng, bên chủ động đóng TCP thường vào TIME_WAIT trong 2MSL để làm gì?
  - A. Giữ cổng mở vĩnh viễn để không chương trình nào khác dùng lại cổng đó sau khi đóng kết nối.
  - B. Ép bên kia gửi lại toàn bộ dữ liệu từ đầu và đồng bộ lại số thứ tự ban đầu của kết nối.
  - C. Đổi địa chỉ IP của client sang IPv6 và học lại địa chỉ MAC của server trên mạng cục bộ.
  - D. Gửi lại ACK cuối nếu FIN được truyền lại và chờ segment cũ hết hạn trước khi tái dùng cặp cổng. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Nếu ACK cuối bị mất, phía kia sẽ gửi lại FIN và bên TIME_WAIT còn kịp đáp ACK; đồng thời $2\text{MSL}$ giúp các segment trễ của phiên cũ biến mất trước khi tái dùng cùng bộ socket.
  - `[MỞ RỘNG của 2f03e6b1]` (id:`93943f6d` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Client chọn ISN = 5000, server chọn ISN = 9000 trong bắt tay ba bước TCP. Segment thứ ba do client gửi có cờ và số thứ tự nào?
    - A. SYN = 1, ACK = 0, Seq = 5000, Ack = 0.
    - B. SYN = 0, ACK = 1, Seq = 5001, Ack = 9001. ✅
    - C. SYN = 1, ACK = 1, Seq = 9001, Ack = 5001.
    - D. SYN = 0, ACK = 1, Seq = 9000, Ack = 5000.
    - *Giải thích:* Đáp án đúng: Đúng: ACK thuần, Seq và Ack đều tăng 1 so với ISN tương ứng.
  - `[MỞ RỘNG của 2f03e6b1]` (id:`c7581813` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Server nhận FIN từ client nhưng ứng dụng phía server vẫn còn dữ liệu cần gửi trước khi đóng. TCP phía server xử lý thế nào?
    - A. Gửi ngay FIN+ACK, chuyển sang TIME_WAIT và hủy toàn bộ dữ liệu còn lại chưa gửi.
    - B. Gửi RST để hủy kết nối, chuyển sang CLOSED và yêu cầu client bắt tay lại từ đầu.
    - C. Gửi ACK cho FIN, vào CLOSE_WAIT, vẫn gửi dữ liệu rồi mới gửi FIN khi ứng dụng đóng. ✅
    - D. Không gửi ACK cho FIN, vào SYN_RECEIVED và chờ client truyền lại toàn bộ dữ liệu cũ.
    - *Giải thích:* Đáp án đúng: Đúng: đây là trạng thái CLOSE_WAIT trong đóng nửa kết nối TCP.
- `[ĐẠI DIỆN]` (id:`316e8be9` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Trong Wireshark, ba gói đầu của bắt tay TCP thành công có cờ nào theo đúng thứ tự?
  - A. [ACK] → [SYN, ACK] → [SYN], hoàn tất thiết lập kết nối TCP hai phía.
  - B. [SYN] → [SYN, ACK] → [ACK], hoàn tất thiết lập kết nối TCP hai phía. ✅
  - C. [SYN] → [ACK] → [FIN, ACK], hoàn tất thiết lập kết nối TCP hai phía.
  - D. [PSH, ACK] → [SYN, ACK] → [RST], hoàn tất thiết lập kết nối TCP.
  - *Giải thích:* Đáp án đúng: Đúng: Client gửi SYN, server trả SYN+ACK, client gửi ACK. 💡 Nguyên lý gốc (Wireshark và phân tích gói tin): Trong bản bắt Wireshark của bắt tay 3 bước TCP thành công, 3 gói đầu mang cờ theo đúng thứ tự: [SYN] → [SYN, ACK] → [ACK] . Lưu ý Wireshark mặc định hiển thị Relative Sequence Number bắt đầu từ 0 cho dễ đọc.
- `[ĐẠI DIỆN]` (id:`92cc9328` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Giá trị thời gian duy trì trạng thái `TIME_WAIT` trong quá trình đóng kết nối TCP thường bằng bao nhiêu lần `MSL` (Maximum Segment Lifetime)?
  - A. 1 × MSL.
  - B. 2 × MSL. ✅
  - C. 3 × MSL.
  - D. 4 × MSL.
  - *Giải thích:* Đáp án đúng: Đúng: TIME_WAIT kéo dài 2 × MSL để đảm bảo gửi lại ACK nếu FIN bị lặp và mọi gói cũ trên mạng hết hạn trước khi mở lại cùng socket.
  - `[MỞ RỘNG của 92cc9328]` (id:`6a131d71` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trong quá trình đóng kết nối TCP, bên chủ động gửi FIN trước sẽ chuyển vào trạng thái TIME_WAIT sau sự kiện nào?
    - A. Sau khi gửi phân đoạn FIN đầu tiên tới bên đối tác và chờ xác nhận.
    - B. Sau khi nhận ACK xác nhận cho FIN đầu tiên mà mình đã gửi đi.
    - C. Sau khi nhận FIN từ bên đối tác và gửi ACK xác nhận FIN đó. ✅
    - D. Sau khi nhận SYN từ bên đối tác và gửi ACK xác nhận SYN đó.
    - *Giải thích:* Đáp án đúng: Đúng: ACK cuối đáp lại FIN của bên kia là mốc chuyển vào TIME_WAIT.
- `[ĐẠI DIỆN]` (id:`ce1cf5c2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Thông số MSL (Maximum Segment Lifetime) trong TCP biểu thị đại lượng nào và liên quan thế nào tới trạng thái TIME_WAIT?
  - A. Thời gian sống tối đa của 1 segment trong mạng; TIME_WAIT kéo dài $2\text{MSL}$. ✅
  - B. Kích thước tối đa của 1 gói Ethernet; TIME_WAIT kéo dài bằng $1\text{RTT}$.
  - C. Độ trễ lan truyền của 1 bit trên cáp quang; TIME_WAIT kéo dài bằng $4\text{RTO}$.
  - D. Số lần truyền lại tối đa của gói SYN; TIME_WAIT kết thúc ngay khi gửi FIN.
  - *Giải thích:* Đáp án đúng: Đúng. MSL là thời gian tối đa một segment còn tồn tại trong mạng, và bên chủ động đóng chờ $2\text{MSL}$ ở TIME_WAIT để segment trễ của phiên cũ biến mất.
  - `[MỞ RỘNG của ce1cf5c2]` (id:`481e9bb1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Máy A chủ động gửi FIN để đóng kết nối TCP, máy B trả ACK nhưng vẫn tiếp tục gửi dữ liệu còn lại trước khi gửi FIN của mình. Trong thời gian B chưa gửi FIN, trạng thái của A và khả năng nhận dữ liệu là gì?
    - A. A ở CLOSE_WAIT và ngừng nhận, vì phía gửi FIN trước không còn nhận dữ liệu.
    - B. A ở TIME_WAIT và ngừng nhận, vì ACK cho FIN đã kết thúc cả hai chiều truyền.
    - C. A ở FIN_WAIT_2 và vẫn nhận, vì B chưa đóng chiều gửi của mình bằng FIN. ✅
    - D. A ở ESTABLISHED và vẫn gửi, vì FIN của A chỉ là yêu cầu tạm dừng kết nối.
    - *Giải thích:* Đáp án đúng: Đúng: A đã đóng chiều gửi của mình nhưng chiều nhận vẫn mở khi B chưa gửi FIN.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t04__p1` (3 đại diện + 5 mở rộng)

Thiết lập kết nối bằng **Bắt tay 3 bước (3-way Handshake)**: (1) Client gửi `SYN` ($Seq = x$), (2) Server trả `SYN+ACK` ($Seq = y, Ack = x+1$), (3) Client gửi `ACK` ($Seq = x+1, Ack = y+1$, có thể mang kèm dữ liệu). SYN tiêu tốn 1 số thứ tự.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:0afd3e43` — Quá trình thiết lập kết nối TCP giữa client và server sử dụng cơ chế bắt tay mấy bước và theo thứ tự các cờ điều khiển…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 0afd3e43]` `id:b68b1f59` — Client mở kết nối TCP bằng phân đoạn SYN có Seq = 5000. Server chấp nhận, chọn ISN = 9000. Phân đoạn thứ hai server gửi…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:316e8be9` — Trong Wireshark, ba gói đầu của bắt tay TCP thành công có cờ nào theo đúng thứ tự?
- `[ĐẠI DIỆN]` (id:`b79d1013` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t1`])
  **Câu hỏi:** Client chọn ISN x = 1000 và server chọn ISN y = 5000. Ba gói bắt tay TCP lần lượt có cờ, Seq và Ack nào?
  - A. SYN Seq 1000; SYN+ACK Seq 5000, Ack 1001; ACK Seq 1001, Ack 5001. ✅
  - B. SYN Seq 1000; SYN+ACK Seq 5000, Ack 1000; ACK Seq 1000, Ack 5000.
  - C. SYN Seq 1000; SYN+ACK Seq 5000, Ack 1001; ACK Seq 1002, Ack 5002.
  - D. SYN+ACK Seq 1000; ACK Seq 5000, Ack 1001; FIN Seq 1001, Ack 5001.
  - *Giải thích:* Đáp án đúng: Đúng. Mỗi SYN tiêu tốn một số thứ tự dù không mang dữ liệu, nên server xác nhận $1000+1=1001$ và client xác nhận $5000+1=5001$; gói ACK cuối có Seq 1001.
  - `[MỞ RỘNG của b79d1013]` (id:`2aa5271f` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t1`])
    **Câu hỏi:** Trong quá trình mở chủ động một kết nối TCP, client chọn ISN bằng 3400 còn server chọn ISN bằng 9100. Trình tự cờ, số Seq và số Ack của ba gói bắt tay là gì?
    - A. SYN Seq 3400; SYN+ACK Seq 9100, Ack 3400; ACK Seq 3400, Ack 9100.
    - B. SYN Seq 3400; SYN+ACK Seq 9100, Ack 3402; ACK Seq 3402, Ack 9102.
    - C. SYN Seq 3400; SYN+ACK Seq 9100, Ack 3401; ACK Seq 3401, Ack 9101. ✅
    - D. SYN+ACK Seq 3400; ACK Seq 9100, Ack 3401; FIN Seq 3401, Ack 9101.
    - *Giải thích:* Đáp án đúng: Đúng vì Ack của hai gói cuối lần lượt là 3401 và 9101.
  - `[MỞ RỘNG của b79d1013]` (id:`61dd4d8b` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong bắt tay 3 bước TCP, client gửi `SYN` với `Seq = 4000`. Server trả lời `SYN-ACK` với `Seq = 9000`. Cặp giá trị `(Seq, ACK)` của gói `ACK` thứ 3 do client gửi đi là gì?
    - A. `Seq = 4000, ACK = 9000`.
    - B. `Seq = 4001, ACK = 9001`. ✅
    - C. `Seq = 4000, ACK = 9001`.
    - D. `Seq = 4001, ACK = 9000`.
    - *Giải thích:* Đáp án đúng: Đúng: Client đã dùng số 4000 cho SYN nên gói kế tiếp mang Seq = 4001; server dùng số 9000 cho SYN nên client xác nhận ACK = 9001.
  - `[MỞ RỘNG của b79d1013]` (id:`a78c5cd8` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một client mở kết nối TCP bằng gói SYN có Seq = 31415. Server đáp lại SYN-ACK có Seq = 27182 và ACK = 31416. Gói ACK hoàn tất bắt tay 3 bước của client có cặp (Seq, ACK) nào?
    - A. Seq = 31416, ACK = 27182.
    - B. Seq = 31416, ACK = 27183. ✅
    - C. Seq = 31415, ACK = 27183.
    - D. Seq = 31415, ACK = 27182.
    - *Giải thích:* Đáp án đúng: Đúng vì Seq = 31415 + 1 = 31416 và ACK = 27182 + 1 = 27183.
  - `[MỞ RỘNG của b79d1013]` (id:`d73f8b04` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t1`])
    **Câu hỏi:** Một phía TCP mở thụ động với ISN 6400 nhận yêu cầu kết nối từ phía chủ động có ISN 27500. Hai gói tiếp theo trong bắt tay ba bước mang các giá trị nào?
    - A. SYN+ACK Seq 6400, Ack 27500; ACK Seq 27500, Ack 6400.
    - B. SYN+ACK Seq 6400, Ack 27501; ACK Seq 27501, Ack 6401. ✅
    - C. SYN+ACK Seq 6401, Ack 27501; ACK Seq 27502, Ack 6402.
    - D. SYN+ACK Seq 27500, Ack 6401; ACK Seq 6401, Ack 27501.
    - *Giải thích:* Đáp án đúng: Đúng vì hai Ack lần lượt xác nhận các ISN 27500 và 6400.

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t04__t1` (2 đại diện + 3 mở rộng)

Quên tăng `Ack` thêm 1 cho gói `SYN` và `FIN` dù phần payload bằng 0 byte.

- `[ĐẠI DIỆN]` (id:`723974c3` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Client gửi segment đóng kết nối TCP có cờ `FIN = 1`, `Seq = 7200` và không chứa dữ liệu (0 byte payload). Giá trị `ACK` mà server gửi trả để xác nhận segment `FIN` này là bao nhiêu?
  - A. `ACK = 7200`.
  - B. `ACK = 7201`. ✅
  - C. `ACK = 7202`.
  - D. `ACK = 7204`.
  - *Giải thích:* Đáp án đúng: Đúng: Giống như SYN, cờ FIN tiêu tốn 1 số thứ tự ảo ⇒ server trả ACK = 7200 + 1 = 7201.
  - `[MỞ RỘNG của 723974c3]` (id:`5ba0f215` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Client gửi segment cuối của kết nối TCP có cờ FIN = 1, Seq = 9320 và chứa 480 byte dữ liệu. Giá trị ACK mà máy chủ gửi trả để xác nhận toàn bộ dữ liệu cùng cờ FIN là bao nhiêu?
    - A. ACK = 9800
    - B. ACK = 9321
    - C. ACK = 9802
    - D. ACK = 9801 ✅
    - *Giải thích:* Đáp án đúng: Đúng: ACK = 9320 + 480 + 1 = 9801, xác nhận cả dữ liệu và FIN.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:b79d1013` — Client chọn ISN x = 1000 và server chọn ISN y = 5000. Ba gói bắt tay TCP lần lượt có cờ, Seq và Ack nào?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của b79d1013]` `id:2aa5271f` — Trong quá trình mở chủ động một kết nối TCP, client chọn ISN bằng 3400 còn server chọn ISN bằng 9100. Trình tự cờ, số S…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của b79d1013]` `id:d73f8b04` — Một phía TCP mở thụ động với ISN 6400 nhận yêu cầu kết nối từ phía chủ động có ISN 27500. Hai gói tiếp theo trong bắt t…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t04__p2` (5 đại diện + 6 mở rộng)

Đóng kết nối chuẩn (4 bước nửa-đóng): mỗi chiều tự đóng độc lập bằng cặp `FIN` → `ACK`. Cờ `FIN` cũng tiêu tốn 1 số thứ tự.

- `[ĐẠI DIỆN]` (id:`1c27ac4e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong kết nối TCP, khái niệm 'bán đóng' (half-close) khi bên A gửi FIN và nhận ACK từ bên B có ý nghĩa gì?
  - A. Bên A dừng gửi sang B nhưng vẫn nhận dữ liệu từ B cho đến khi B gửi FIN. ✅
  - B. Cả hai chiều đều dừng ngay, A và B không thể gửi thêm dữ liệu nào nữa.
  - C. Kết nối chuyển thành kênh broadcast, mọi máy trong LAN đều nhận dữ liệu.
  - D. Bên A vẫn gửi thêm dữ liệu mới sang B sau FIN, còn B chỉ được gửi ACK.
  - *Giải thích:* Đáp án đúng: Đúng: FIN chỉ đóng chiều gửi A→B; chiều B→A vẫn mở nên A tiếp tục nhận dữ liệu cho tới khi B cũng gửi FIN.
  - `[MỞ RỘNG của 1c27ac4e]` (id:`1d1f7d0d` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong bắt tay ba bước, sau khi nhận phân đoạn SYN có số thứ tự ban đầu ISN = x từ máy khách, máy chủ gửi phân đoạn đáp ứng như thế nào?
    - A. SYN = 0, ACK = 1, seq = y, ack = x, chỉ xác nhận yêu cầu mà không đồng bộ chiều ngược lại.
    - B. FIN = 1, ACK = 1, seq = y, ack = x + 1, kết thúc kết nối ngay sau khi nhận yêu cầu mở.
    - C. SYN = 1, ACK = 1, seq = y, ack = x + 1, vừa xác nhận SYN vừa đồng bộ số thứ tự của máy chủ. ✅
    - D. SYN = 1, ACK = 0, seq = x + 1, ack = y, đồng bộ lại số thứ tự do máy khách đã gửi đến.
    - *Giải thích:* Đáp án đúng: Đúng vì phân đoạn SYN-ACK đồng thời xác nhận SYN của khách và thông báo ISN của chủ.
  - `[MỞ RỘNG của 1c27ac4e]` (id:`5a280c0f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Sau khi client gửi FIN và nhận ACK cho FIN đó, điều gì đúng về chiều truyền còn lại?
    - A. Client ngừng gửi dữ liệu mới nhưng vẫn nhận dữ liệu server gửi tới khi server gửi FIN. ✅
    - B. Client vẫn gửi dữ liệu mới bình thường nhưng không nhận thêm dữ liệu nào từ server nữa.
    - C. Cả hai chiều đều đóng ngay, nên server không thể gửi nốt dữ liệu còn trong đệm.
    - D. Server phải mở một kết nối UDP mới nếu muốn gửi tiếp dữ liệu còn lại cho client.
    - *Giải thích:* Đáp án đúng: Đúng, vì FIN chỉ đóng chiều gửi của client trong cơ chế nửa-đóng. Chiều server gửi tới client vẫn hoạt động cho đến khi server tự gửi FIN.
  - `[MỞ RỘNG của 1c27ac4e]` (id:`b96400c1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`])
    **Câu hỏi:** Bên chủ động đóng kết nối đã gửi ACK cuối cho FIN của đối phương. Vì sao TCP vẫn giữ trạng thái TIME_WAIT thay vì xóa kết nối ngay?
    - A. Để tiếp tục gửi dữ liệu ứng dụng mới trong lúc chờ đối phương mở lại cửa sổ nhận và xác nhận toàn bộ dữ liệu đã truyền.
    - B. Để chờ đối phương gửi thêm một SYN mới trên cùng kết nối nhằm tái sử dụng số thứ tự và cổng cũ cho phiên làm việc sau.
    - C. Để có thể gửi lại ACK cuối nếu ACK bị mất và đối phương truyền lại FIN, đồng thời tránh đoạn cũ lẫn vào kết nối mới. ✅
    - D. Để router có thời gian xóa bảng định tuyến của kết nối và thông báo cho hai đầu rằng đường truyền đã đóng hoàn toàn.
    - *Giải thích:* Đáp án đúng: Đúng: TIME_WAIT bảo đảm ACK cuối có thể được gửi lại và ngăn đoạn cũ gây nhiễu kết nối mới.
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:723974c3` — Client gửi segment đóng kết nối TCP có cờ `FIN = 1`, `Seq = 7200` và không chứa dữ liệu (0 byte payload). Giá trị `ACK`…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 723974c3]` `id:5ba0f215` — Client gửi segment cuối của kết nối TCP có cờ FIN = 1, Seq = 9320 và chứa 480 byte dữ liệu. Giá trị ACK mà máy chủ gửi…
- `[ĐẠI DIỆN]` (id:`7ff4bd3b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Vì sao quá trình đóng kết nối TCP thông thường cần tới 4 bước (gồm 2 cặp FIN/ACK) thay vì chỉ 1 gói FIN?
  - A. Vì TCP là kết nối song công, mỗi chiều gửi phải được đóng độc lập bằng FIN/ACK riêng. ✅
  - B. Vì TCP không cho phép bật đồng thời cờ FIN và cờ ACK trong cùng một segment.
  - C. Vì các router trên đường truyền phải lần lượt xác nhận việc đóng kết nối TCP.
  - D. Vì bước thứ ba phải chuyển kết nối sang giao thức UDP để hoàn tất việc đóng.
  - *Giải thích:* Đáp án đúng: Đúng, vì TCP song công nên mỗi bên phải tự báo hết dữ liệu ở chiều gửi của mình bằng FIN và nhận ACK tương ứng.
  - `[MỞ RỘNG của 7ff4bd3b]` (id:`95fef38f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Máy A gửi FIN và nhận ACK từ máy B, nhưng ứng dụng trên B vẫn còn dữ liệu cần gửi nốt cho A. Điều gì xảy ra với kết nối TCP lúc này?
    - A. Kết nối đóng ngay lập tức cả hai chiều, B không thể gửi thêm dữ liệu nào nữa.
    - B. B phải thiết lập lại một kết nối TCP mới từ đầu mới được gửi phần dữ liệu còn lại.
    - C. Chiều A đến B đã đóng, nhưng chiều B đến A vẫn mở nên B tiếp tục gửi được dữ liệu. ✅
    - D. A chuyển sang trạng thái nghe thụ động và B gửi dữ liệu bằng các gói UDP thay thế.
    - *Giải thích:* Đáp án đúng: Đúng, đây là trạng thái đóng một nửa do hai chiều độc lập.
- `[ĐẠI DIỆN]` (id:`99fd808c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Khi Client muốn kết thúc chiều truyền dữ liệu từ phía mình tới Server trong kết nối TCP, Client gửi đi segment có bật cờ nào?
  - A. FIN. ✅
  - B. SYN.
  - C. URG.
  - D. RST.
  - *Giải thích:* Đáp án đúng: Đúng, FIN báo rằng client đã gửi hết dữ liệu theo chiều của mình và muốn đóng chiều đó một cách bình thường.
  - `[MỞ RỘNG của 99fd808c]` (id:`f6db6dc5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong bắt tay ba bước, sau khi nhận segment SYN từ Client, Server gửi segment nào để vừa xác nhận số thứ tự ban đầu của Client vừa đồng bộ số thứ tự ban đầu của mình?
    - A. Segment chỉ bật cờ ACK, xác nhận SYN của Client nhưng không chứa số thứ tự ban đầu của Server.
    - B. Segment chỉ bật cờ FIN, báo kết thúc chiều truyền dữ liệu từ Server tới Client trong kết nối.
    - C. Segment bật đồng thời cờ SYN và ACK, kèm số thứ tự ban đầu của Server và xác nhận SYN của Client. ✅
    - D. Segment bật đồng thời cờ RST và URG, yêu cầu hủy kết nối và ưu tiên xử lý dữ liệu khẩn cấp.
    - *Giải thích:* Đáp án đúng: Đúng: SYN+ACK vừa xác nhận Client vừa khởi tạo số thứ tự của Server.
- `[ĐẠI DIỆN]` (id:`cb833448` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Một phía TCP gửi FIN và nhận được ACK cho FIN đó, nhưng phía còn lại chưa gửi FIN. Nhận định nào đúng về trạng thái kết nối lúc này?
  - A. Cả hai chiều đều đóng ngay lập tức, phía còn lại không thể gửi thêm dữ liệu ứng dụng.
  - B. Phía đã gửi FIN vẫn có thể gửi dữ liệu mới, nhưng không còn khả năng nhận dữ liệu.
  - C. Phía còn lại vẫn có thể gửi dữ liệu, phía gửi FIN vẫn nhận và gửi ACK cho dữ liệu đó. ✅
  - D. Kết nối tự động mở lại bằng một segment SYN mới mà không cần ứng dụng yêu cầu lại.
  - *Giải thích:* Đáp án đúng: Đúng, đây là half-close: một chiều đã đóng, chiều còn lại vẫn truyền được.

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t04__t2` (1 đại diện + 1 mở rộng)

Nhầm cả hai bên đều vào trạng thái `TIME_WAIT` khi đóng kết nối — chỉ có bên **chủ động đóng** (bên gửi `FIN` trước và gửi `ACK` cuối) mới chờ $2\text{MSL}$.

- `[ĐẠI DIỆN]` (id:`3edef75e` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Trong quá trình đóng kết nối TCP 4 bước thông thường, phát biểu nào sau đây **ĐÚNG** về phía nào phải đi vào trạng thái `TIME_WAIT` ($2 \times \text{MSL}$)?
  - A. Cả hai bên (client và server) đều bắt buộc vào `TIME_WAIT` đồng thời trong $2 \times \text{MSL}$.
  - B. Chỉ bên chủ động đóng trước (bên gửi ACK cuối cùng) mới vào trạng thái `TIME_WAIT`. ✅
  - C. Luôn luôn là phía máy chủ (server) vào `TIME_WAIT`, bất kể bên nào gửi FIN trước.
  - D. Chỉ bên bị động đóng (bên ở trạng thái `LAST_ACK`) mới vào trạng thái `TIME_WAIT`.
  - *Giải thích:* Đáp án đúng: Chỉ bên gửi ACK cuối cùng (bên chủ động đóng gửi FIN trước) mới vào TIME_WAIT trong $2\text{MSL}$ để kịp phát lại ACK nếu ACK cuối bị mất. | Chỉ bên gửi ACK cuối cùng (bên chủ động đóng gửi FIN trước) mới vào TIME_WAIT trong $2\text{MSL}$ để kịp phát lại ACK nếu ACK cuối bị mất.
  - `[MỞ RỘNG của 3edef75e]` (id:`04f582ce` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Một máy chủ chủ động gửi `FIN` trước để đóng kết nối TCP; máy khách sau đó gửi `FIN` của mình và máy chủ đáp lại bằng `ACK` cuối cùng. Ngay sau bước này, trạng thái nào là **ĐÚNG**?
    - A. Máy chủ vào `TIME_WAIT` trong $2 \times \text{MSL}$; máy khách chuyển sang `CLOSED` khi nhận `ACK`. ✅
    - B. Máy khách vào `TIME_WAIT` trong $2 \times \text{MSL}$; máy chủ chuyển sang `CLOSED` khi gửi `ACK`.
    - C. Cả máy chủ và máy khách cùng vào `TIME_WAIT` trong $2 \times \text{MSL}$ trước khi đóng hẳn.
    - D. Máy chủ ở lại `LAST_ACK` trong $2 \times \text{MSL}$; máy khách chuyển sang `CLOSED` khi nhận `ACK`.
    - *Giải thích:* Đáp án đúng: Đúng: máy chủ chủ động đóng và gửi `ACK` cuối cùng.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t04__p3` (3 đại diện + 4 mở rộng)

Sau khi gửi gói `ACK` cuối cùng đáp lại `FIN` của đối phương, bên chủ động đóng đi vào trạng thái **`TIME_WAIT` trong thời gian $2\text{MSL}$** (Maximum Segment Lifetime) để: (1) kịp gửi lại ACK cuối nếu ACK bị mất và đối phương gửi lại FIN, (2) đảm bảo mọi segment trễ của kết nối cũ biến mất khỏi mạng trước khi tái sử dụng cùng bộ 4 socket.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:2f03e6b1` — Sau khi gửi ACK cho FIN cuối cùng, bên chủ động đóng TCP thường vào TIME_WAIT trong 2MSL để làm gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 2f03e6b1]` `id:93943f6d` — Client chọn ISN = 5000, server chọn ISN = 9000 trong bắt tay ba bước TCP. Segment thứ ba do client gửi có cờ và số thứ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 2f03e6b1]` `id:c7581813` — Server nhận FIN từ client nhưng ứng dụng phía server vẫn còn dữ liệu cần gửi trước khi đóng. TCP phía server xử lý thế…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:92cc9328` — Giá trị thời gian duy trì trạng thái `TIME_WAIT` trong quá trình đóng kết nối TCP thường bằng bao nhiêu lần `MSL` (Maxi…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 92cc9328]` `id:6a131d71` — Trong quá trình đóng kết nối TCP, bên chủ động gửi FIN trước sẽ chuyển vào trạng thái TIME_WAIT sau sự kiện nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ce1cf5c2` — Thông số MSL (Maximum Segment Lifetime) trong TCP biểu thị đại lượng nào và liên quan thế nào tới trạng thái TIME_WAIT?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ce1cf5c2]` `id:481e9bb1` — Máy A chủ động gửi FIN để đóng kết nối TCP, máy B trả ACK nhưng vẫn tiếp tục gửi dữ liệu còn lại trước khi gửi FIN của…

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t04__t3` (2 đại diện + 2 mở rộng)

SYN Cookies không có nghĩa là server bỏ qua SYN: server vẫn gửi SYN+ACK, nhưng không cấp phát trạng thái cho kết nối bán mở trước khi ACK bước ba được kiểm chứng.

- `[ĐẠI DIỆN]` (id:`52fa9c2c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
  **Câu hỏi:** Cơ chế bảo mật nào của TCP giúp hạn chế tấn công làm cạn kiệt tài nguyên hàng đợi kết nối (SYN Flood) trên server trước khi hoàn tất bắt tay 3 bước?
  - A. SYN Cookies, trì hoãn cấp phát trạng thái cho tới khi ACK bước ba hợp lệ. ✅
  - B. Tắt cờ SYN trên server, chỉ mở kết nối khi client gửi gói ACK đầu tiên.
  - C. Chuyển dịch vụ sang cổng FTP 21 để hàng đợi SYN không còn bị tấn công nữa.
  - D. Rút IP header xuống 8 byte để server xử lý nhanh hơn các gói SYN đến.
  - *Giải thích:* Đáp án đúng: Đúng: Server mã hóa thông tin cần thiết vào số thứ tự của SYN-ACK và chỉ tạo trạng thái kết nối khi nhận ACK hợp lệ ở bước ba, nên các SYN giả không chiếm bộ nhớ hàng đợi.
  - `[MỞ RỘNG của 52fa9c2c]` (id:`c1eb86bf` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
    **Câu hỏi:** Khi bật SYN Cookies, máy chủ mã hóa thông tin cần thiết để khôi phục kết nối chờ vào đâu, thay vì lưu trạng thái trong hàng đợi nửa mở?
    - A. Vào trường Window Size của gói SYN đầu tiên do client gửi tới máy chủ.
    - B. Vào địa chỉ IP nguồn của gói SYN-ACK do máy chủ gửi trả về cho client.
    - C. Vào số thứ tự ban đầu ISN của gói SYN-ACK do máy chủ gửi cho client. ✅
    - D. Vào trường Urgent Pointer của gói ACK thứ ba do client gửi lên máy chủ.
    - *Giải thích:* Đáp án đúng: Đúng: Cookie được mã hóa trong ISN của SYN-ACK và khôi phục từ ACK bước ba.
- `[ĐẠI DIỆN]` (id:`ead0b7f3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
  **Câu hỏi:** Khi server TCP cấp trạng thái cho kết nối bán mở và không dùng SYN cookie, SYN flooding khai thác điểm nào?
  - A. Nhiều ACK hợp lệ khiến server tăng cửa sổ nhận vô hạn và tràn bộ đệm của client thật.
  - B. Nhiều gói UDP tới cổng đóng khiến server phải bắt tay ba bước với từng địa chỉ nguồn giả.
  - C. Nhiều SYN giả mạo nguồn khiến server giữ trạng thái chờ ACK cuối, làm cạn tài nguyên. ✅
  - D. Nhiều FIN giả mạo nguồn khiến server đóng mọi kết nối đã thiết lập và xóa bảng định tuyến.
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi SYN giả mạo khiến server gửi SYN-ACK rồi lưu trạng thái kết nối bán mở trong lúc chờ ACK cuối không bao giờ tới, làm đầy hàng đợi và cạn tài nguyên phục vụ client thật.
  - `[MỞ RỘNG của ead0b7f3]` (id:`038e9d1c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `t3`])
    **Câu hỏi:** Một server bật SYN cookies: khi nhận SYN, nó không lưu trạng thái kết nối ngay mà mã hóa thông tin cần thiết vào đâu để kiểm tra khi ACK cuối quay lại?
    - A. Số thứ tự ban đầu trong gói SYN+ACK gửi cho client. ✅
    - B. Địa chỉ MAC nguồn của khung Ethernet chứa gói SYN.
    - C. Trường cổng đích của gói SYN đầu tiên từ phía client.
    - D. Giá trị checksum của phân đoạn SYN+ACK được gửi đi.
    - *Giải thích:* Đáp án đúng: Đúng: ISN trong SYN+ACK mang cookie để xác thực ACK cuối.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t04__p4` (2 đại diện + 2 mở rộng)

**Kết nối bán mở và SYN Cookies:** Thông thường, sau khi nhận `SYN`, server cấp phát trạng thái/hàng đợi cho kết nối bán mở ở trạng thái `SYN_RCVD` trong lúc chờ ACK bước ba, nên có thể bị làm cạn tài nguyên bởi SYN flood. Với **SYN Cookies**, server không lưu trạng thái này mà mã hóa thông tin cần thiết của kết nối vào số thứ tự $Seq=y$ của gói `SYN+ACK`; chỉ khi nhận ACK hợp lệ với $Ack=y+1$, server mới kiểm chứng cookie và tạo trạng thái kết nối.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:52fa9c2c` — Cơ chế bảo mật nào của TCP giúp hạn chế tấn công làm cạn kiệt tài nguyên hàng đợi kết nối (SYN Flood) trên server trước…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 52fa9c2c]` `id:c1eb86bf` — Khi bật SYN Cookies, máy chủ mã hóa thông tin cần thiết để khôi phục kết nối chờ vào đâu, thay vì lưu trạng thái trong…
- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:ead0b7f3` — Khi server TCP cấp trạng thái cho kết nối bán mở và không dùng SYN cookie, SYN flooding khai thác điểm nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của ead0b7f3]` `id:038e9d1c` — Một server bật SYN cookies: khi nhận SYN, nó không lưu trạng thái kết nối ngay mà mã hóa thông tin cần thiết vào đâu để…

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t04__t4` (1 đại diện + 1 mở rộng)

Nhầm CLOSE_WAIT với TIME_WAIT: CLOSE_WAIT thuộc bên bị động đóng và chờ ứng dụng cục bộ đóng socket, còn TIME_WAIT thuộc bên chủ động đóng sau ACK cuối.

- `[ĐẠI DIỆN]` (id:`5df44561` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** Phân biệt chính xác hai trạng thái đóng kết nối TCP là **`CLOSE_WAIT`** và **`TIME_WAIT`**, nhận định nào sau đây ĐÚNG?
  - A. `TIME_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `CLOSE_WAIT` thuộc bên chủ động đóng đang chờ hết $2\text{MSL}$ sau ACK cuối.
  - B. Cả `CLOSE_WAIT` và `TIME_WAIT` đều là trạng thái của bên chủ động đóng trước khi nhận được FIN từ đối phương.
  - C. `CLOSE_WAIT` thuộc bên bị động đóng đang chờ ứng dụng cục bộ đóng socket; `TIME_WAIT` thuộc bên chủ động đóng đang chờ hết $2\text{MSL}$ sau ACK cuối. ✅
  - D. `CLOSE_WAIT` chỉ xuất hiện khi có cờ RST hủy kết nối đột ngột; `TIME_WAIT` chỉ xuất hiện khi kết nối chưa bắt tay xong.
  - *Giải thích:* Đáp án đúng: CLOSE_WAIT nằm ở phía bị động đóng (đã nhận FIN, chờ ứng dụng gọi close() để gửi FIN ngược lại). TIME_WAIT nằm ở phía chủ động đóng sau khi đã gửi ACK cuối cùng. | CLOSE_WAIT nằm ở phía bị động đóng (đã nhận FIN, chờ ứng dụng gọi close() để gửi FIN ngược lại). TIME_WAIT nằm ở phía chủ động đóng sau khi đã gửi ACK cuối cùng.
  - `[MỞ RỘNG của 5df44561]` (id:`8c1a6db8` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một máy chủ web ghi nhận hàng nghìn kết nối ở trạng thái `CLOSE_WAIT`, trong khi các client tương ứng đã ở `TIME_WAIT` sau khi chủ động gửi FIN đầu tiên. Nguyên nhân nào giải thích đúng hiện tượng này?
    - A. Client chưa gửi ACK cho FIN của máy chủ, nên máy chủ bị giữ ở `CLOSE_WAIT` để chờ hết thời gian $2\text{MSL}$ mới đóng được.
    - B. Ứng dụng máy chủ chưa gọi `close()` sau khi ACK FIN của client, còn client ở `TIME_WAIT` để chờ ACK cuối và các gói tin trễ. ✅
    - C. Máy chủ đã gửi RST để hủy kết nối đột ngột, còn client vẫn giữ `TIME_WAIT` vì chưa hoàn tất bắt tay ba bước ban đầu.
    - D. Cả máy chủ và client đều là bên chủ động đóng, nên cả hai cùng chờ ứng dụng cục bộ đóng socket trước khi gửi FIN.
    - *Giải thích:* Đáp án đúng: Đúng: `CLOSE_WAIT` chờ ứng dụng đóng; `TIME_WAIT` chờ $2\text{MSL}$ sau ACK cuối.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch4_t04__p5` (1 đại diện + 0 mở rộng)

**Cờ `RST`:** Dùng để **reset/hủy bỏ ngay** một kết nối hoặc từ chối một segment không hợp lệ, chẳng hạn segment thuộc kết nối không tồn tại, có số thứ tự không chấp nhận được, hoặc gửi tới cổng không có tiến trình lắng nghe. Khác với `FIN`, `RST` không thực hiện đóng kết nối mềm theo từng chiều; bên nhận `RST` hợp lệ sẽ hủy trạng thái kết nối tương ứng.

- `[ĐẠI DIỆN]` (id:`691719e5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t5`])
  **Câu hỏi:** Trong TCP, cờ điều khiển nào được dùng để ngắt kết nối đột ngột (reset) khi nhận được gói tin không hợp lệ hoặc cổng đích không có tiến trình lắng nghe?
  - A. RST. ✅
  - B. PSH.
  - C. URG.
  - D. SYN.
  - *Giải thích:* Đáp án đúng: Đúng, RST yêu cầu hủy bỏ kết nối ngay lập tức khi trạng thái kết nối không hợp lệ hoặc không có tiến trình nào lắng nghe ở cổng đích.

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t04__t5` (1 đại diện + 0 mở rộng)

Nhầm RST với FIN: RST hủy/reset kết nối ngay, không phải bước đóng mềm và không chờ trao đổi FIN/ACK hai chiều.

- ↪ *(Xem đầy đủ tại `p5`)* `[ĐẠI DIỆN]` `id:691719e5` — Trong TCP, cờ điều khiển nào được dùng để ngắt kết nối đột ngột (reset) khi nhận được gói tin không hợp lệ hoặc cổng đí…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch4_t04__p6` (1 đại diện + 1 mở rộng)

**`CLOSE_WAIT`:** Đây là trạng thái của bên bị động đóng sau khi đã nhận `FIN` và gửi `ACK` đáp lại. Kết nối đang ở trạng thái nửa-đóng và vẫn chờ ứng dụng cục bộ đóng socket; khi ứng dụng đóng, TCP mới gửi `FIN` theo chiều còn lại rồi chuyển sang `LAST_ACK`.

- `[ĐẠI DIỆN]` (id:`d78bf244` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
  **Câu hỏi:** Máy chủ có nhiều kết nối kẹt lâu ở CLOSE_WAIT. Nguyên nhân gốc rễ thường nằm ở đâu?
  - A. Đệm nhận của máy chủ đầy và rwnd bằng 0 trong khi kết nối vẫn ở trạng thái ESTABLISHED.
  - B. Ứng dụng máy chủ đã nhận FIN và TCP đã ACK, nhưng ứng dụng chưa đóng socket để gửi FIN ngược lại. ✅
  - C. Client chưa nhận SYN+ACK trong bắt tay ba bước nên socket máy chủ phải chờ hết 2MSL.
  - D. ACK cuối của quá trình đóng bị mất nên máy chủ chủ động đóng phải chờ hết 2MSL.
  - *Giải thích:* Đáp án đúng: Đúng. CLOSE_WAIT nghĩa là phía đối tác đã gửi FIN và TCP đã ACK, nhưng ứng dụng cục bộ chưa gọi đóng socket nên chưa gửi FIN cho chiều còn lại; kẹt lâu thường do ứng dụng không đóng.
  - `[MỞ RỘNG của d78bf244]` (id:`f4ce7123` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
    **Câu hỏi:** Client chủ động đóng kết nối TCP, đã gửi FIN và nhận được ACK cho FIN đó, nhưng vẫn tiếp tục nhận dữ liệu từ máy chủ trong một thời gian. Client đang ở trạng thái nào và đang chờ điều gì?
    - A. FIN_WAIT_1, chờ máy chủ gửi ACK xác nhận FIN mà client vừa gửi để đóng chiều gửi.
    - B. FIN_WAIT_2, chờ máy chủ gửi FIN vì chiều truyền từ máy chủ về client vẫn chưa đóng. ✅
    - C. CLOSE_WAIT, chờ ứng dụng phía client đóng socket để gửi FIN đáp lại máy chủ.
    - D. TIME_WAIT, chờ hết 2MSL sau khi gửi ACK cuối để loại bỏ các gói tin cũ còn sót.
    - *Giải thích:* Đáp án đúng: Đúng: FIN của client đã được ACK, client chỉ còn chờ FIN từ máy chủ.

### `[t6]` Bẫy thi thường gặp — `mmt_ch4_t04__t6` (2 đại diện + 0 mở rộng)

Khi cổng đóng nhận SYN có Seq = x, gói RST+ACK dùng Ack = x + 1 chứ không phải Ack = x.

- `[ĐẠI DIỆN]` (id:`e3682c32` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`, `t6`])
  **Câu hỏi:** Client gửi SYN tới cổng TCP không có tiến trình lắng nghe và không bị tường lửa chặn im lặng. Server thường trả gì?
  - A. Segment RST+ACK để từ chối kết nối ngay, với Ack bằng Seq của SYN cộng một. ✅
  - B. Segment SYN+ACK để chấp nhận kết nối, với Ack bằng Seq của SYN cộng một.
  - C. Segment FIN+ACK để đóng nửa kết nối, với Ack bằng Seq của SYN cộng một.
  - D. Segment PSH+ACK để đẩy dữ liệu lên ứng dụng, với Ack bằng Seq của SYN.
  - *Giải thích:* Đáp án đúng: Đúng. Không có socket lắng nghe ở cổng đích nên TCP của server từ chối bằng RST, kèm ACK xác nhận SYN; vì SYN tiêu tốn một số thứ tự nên Ack bằng Seq của SYN cộng một.
- `[ĐẠI DIỆN]` (id:`fd733c18` · diff:`hard` · type:`packet_analysis` · tier:`tier2` · neo:[`p7`, `t6`])
  **Câu hỏi:** Máy khách gửi TCP SYN tới cổng 6868 của máy chủ và nhận ngay gói RST, ACK. Kết luận phù hợp nhất là gì?
  - A. Cổng 6868 đã chấp nhận kết nối và client chỉ cần gửi ACK để hoàn tất bắt tay ba bước.
  - B. Máy chủ yêu cầu đóng kết nối êm đẹp bằng FIN sau khi đã truyền xong toàn bộ dữ liệu.
  - C. Cổng 6868 không có dịch vụ lắng nghe hoặc kết nối bị từ chối; client thường báo connection refused. ✅
  - D. Máy chủ báo cửa sổ nhận bằng 0 và yêu cầu client tạm dừng gửi dữ liệu ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng: RST đáp lại SYN thường cho thấy cổng đóng/không có tiến trình lắng nghe hoặc bị chính sách từ chối.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch4_t04__p7` (2 đại diện + 0 mở rộng)

**SYN gửi tới cổng TCP đóng:** Nếu cổng đích không có tiến trình lắng nghe và không có kết nối tương ứng, máy đích thường đáp bằng `RST+ACK` với $Seq=0$ và $Ack=Seq_{SYN}+1$, vì cờ `SYN` tiêu tốn một số thứ tự.

- ↪ *(Xem đầy đủ tại `t6`)* `[ĐẠI DIỆN]` `id:e3682c32` — Client gửi SYN tới cổng TCP không có tiến trình lắng nghe và không bị tường lửa chặn im lặng. Server thường trả gì?
- ↪ *(Xem đầy đủ tại `t6`)* `[ĐẠI DIỆN]` `id:fd733c18` — Máy khách gửi TCP SYN tới cổng 6868 của máy chủ và nhận ngay gói RST, ACK. Kết luận phù hợp nhất là gì?

---

## 3.5. TCP: truyền tin cậy và ước lượng RTT

- **`topic_id`:** `mmt_ch4_t05` · **`topic` (tên chuẩn DB):** `TCP: truyền tin cậy và ước lượng RTT` · **Blocks:** 15

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t05__f1` (7 đại diện + 14 mở rộng)

**Công thức RFC 6298 (theo đúng thứ tự tính):**

1. $\text{DevRTT}_{\text{mới}} = (1 - \beta)\cdot\text{DevRTT}_{\text{cũ}} + \beta\cdot|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$
2. $\text{EstimatedRTT}_{\text{mới}} = (1 - \alpha)\cdot\text{EstimatedRTT}_{\text{cũ}} + \alpha\cdot\text{SampleRTT}$
3. $\text{RTO} = \text{EstimatedRTT}_{\text{mới}} + 4 \cdot \text{DevRTT}_{\text{mới}}$

**Hiệu năng Stop-and-Wait:** $U_{SW}=\dfrac{L/R}{RTT+L/R}$, trong đó $L$ là kích thước gói và $R$ là tốc độ truyền. Pipelining khai thác tốt đường truyền khi cửa sổ đủ lớn để không bị rỗi trong lúc chờ ACK, xấp xỉ $W_{\text{bit}}\gtrsim R\cdot RTT$.

- `[ĐẠI DIỆN]` (id:`20c4e19a` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`, `t1`])
  **Câu hỏi:** Theo RFC 6298, biết trước khi nhận mẫu mới có `EstimatedRTT = 100 ms` và `DevRTT = 10 ms`. Nay đo được mẫu mới `SampleRTT = 140 ms` (dùng $\alpha = 0{,}125$, $\beta = 0{,}25$). Giá trị `EstimatedRTT` mới và `DevRTT` mới lần lượt là bao nhiêu?
  - A. `105 ms` và `17,5 ms`. ✅
  - B. `105 ms` và `16,25 ms`.
  - C. `110 ms` và `17,5 ms`.
  - D. `140 ms` và `10 ms`.
  - *Giải thích:* Đáp án đúng: Đúng: $E' = 0{,}875 \times 100 + 0{,}125 \times 140 = 105\text{ ms}$; $\text{Dev}' = 0{,}75 \times 10 + 0{,}25 \times |140 - 100| = 7{,}5 + 10 = 17{,}5\text{ ms}$.
  - `[MỞ RỘNG của 20c4e19a]` (id:`2530eb05` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`, `t1`])
    **Câu hỏi:** Theo RFC 6298, trước khi nhận mẫu mới có EstimatedRTT = 200 ms và DevRTT = 20 ms. Nay đo được SampleRTT = 160 ms, với $\alpha = 0{,}125$ và $\beta = 0{,}25$. Giá trị EstimatedRTT mới và DevRTT mới lần lượt là bao nhiêu?
    - A. 195 ms và 23,75 ms.
    - B. 190 ms và 25 ms.
    - C. 195 ms và 25 ms. ✅
    - D. 160 ms và 20 ms.
    - *Giải thích:* Đáp án đúng: Đúng: EstimatedRTT mới bằng 195 ms và DevRTT mới bằng 25 ms.
  - `[MỞ RỘNG của 20c4e19a]` (id:`9a275e59` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`, `t1`])
    **Câu hỏi:** Theo RFC 6298, trước khi nhận mẫu mới có EstimatedRTT = 80 ms và DevRTT = 12 ms. Nay đo được SampleRTT = 120 ms, với $\alpha = 0{,}125$ và $\beta = 0{,}25$. Giá trị EstimatedRTT mới và DevRTT mới lần lượt là bao nhiêu?
    - A. 90 ms và 19 ms.
    - B. 85 ms và 19 ms. ✅
    - C. 85 ms và 17,75 ms.
    - D. 120 ms và 12 ms.
    - *Giải thích:* Đáp án đúng: Đúng: EstimatedRTT mới bằng 85 ms và DevRTT mới bằng 19 ms.
- `[ĐẠI DIỆN]` (id:`7068f527` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
  **Câu hỏi:** Nếu kênh truyền thực tế có hiệu năng thấp do giao thức Stop-and-Wait ARQ chỉ cho gửi 1 gói rồi chờ ACK, giải pháp nào khắc phục trực tiếp nhất ở tầng giao vận?
  - A. Áp dụng cơ chế cửa sổ trượt (Sliding Window) cho phép nhiều gói đang bay cùng lúc. ✅
  - B. Giảm kích thước tiêu đề gói tin xuống còn 2 byte để loại bỏ trường cổng.
  - C. Tắt hoàn toàn cơ chế gửi ACK và chuyển mọi ứng dụng web sang chạy UDP.
  - D. Đặt giá trị RTO bằng 0 để bên gửi liên tục truyền lại mọi gói ngay lập tức.
  - *Giải thích:* Đáp án đúng: Đúng vì cửa sổ trượt tạo pipelining: nhiều gói cùng ở trên đường truyền trong lúc chờ ACK, nên đường truyền không bị bỏ trống mỗi RTT.
  - `[MỞ RỘNG của 7068f527]` (id:`2b549be7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
    **Câu hỏi:** Một ứng dụng TCP qua liên kết vệ tinh có băng thông lớn nhưng RTT rất cao, thông lượng vẫn thấp vì bên gửi thường xuyên phải dừng chờ ACK. Thay đổi nào cải thiện trực tiếp nhất tình trạng này?
    - A. Giảm kích thước segment xuống mức tối thiểu để mỗi ACK quay về sớm hơn.
    - B. Tăng cửa sổ gửi để nhiều segment được truyền liên tục trước khi chờ ACK. ✅
    - C. Tắt cơ chế checksum tại bên nhận để segment không còn bị kiểm tra lỗi.
    - D. Đặt bộ đếm thời gian truyền lại bằng không để gửi lại segment liên tục.
    - *Giải thích:* Đáp án đúng: Đúng. Nhiều segment cùng đang truyền giúp lấp đầy đường truyền trong thời gian chờ ACK quay về.
- `[ĐẠI DIỆN]` (id:`749a6457` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p6`])
  **Câu hỏi:** Một liên kết dùng giao thức **Stop-and-Wait** có tốc độ truyền 1 Mbps, kích thước khung $L = 1000\text{ bit}$ và độ trễ lan truyền một chiều $T_p = 4{,}5\text{ ms}$ (bỏ qua độ trễ xử lý và kích thước ACK). Hiệu suất sử dụng đường truyền $U$ bằng bao nhiêu?
  - A. $U = 10\%$. ✅
  - B. $U = 18{,}2\%$.
  - C. $U = 50\%$.
  - D. $U = 90\%$.
  - *Giải thích:* Đáp án đúng: Đúng: $T_{fr} = 1000 / 10^6 = 1\text{ ms}$, $\text{RTT} = 2T_p = 9\text{ ms}$ ⇒ $U = T_{fr} / (T_{fr} + \text{RTT}) = 1 / (1 + 9) = 10\%$.
  - `[MỞ RỘNG của 749a6457]` (id:`38da16ab` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p6`])
    **Câu hỏi:** Xét một kết nối Stop-and-Wait với băng thông $R = 4\text{ Mbps}$, khung tin có kích thước $L = 6000\text{ bit}$ và độ trễ lan truyền một chiều $T_p = 3{,}25\text{ ms}$. Nếu bỏ qua ACK và xử lý tại hai đầu, kênh được sử dụng hữu ích bao nhiêu phần trăm thời gian?
    - A. $U = 31{,}6\%$.
    - B. $U = 81{,}25\%$.
    - C. $U = 18{,}75\%$. ✅
    - D. $U = 23{,}1\%$.
    - *Giải thích:* Đáp án đúng: Đúng vì $T_{tr} = 1{,}5\text{ ms}$ trên chu kỳ $8\text{ ms}$ cho $18{,}75\%$.
  - `[MỞ RỘNG của 749a6457]` (id:`a1ea4285` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p6`])
    **Câu hỏi:** Một máy gửi dùng cơ chế Stop-and-Wait trên kênh có tốc độ $R = 2\text{ Mbps}$. Mỗi khung dữ liệu dài $L = 2000\text{ bit}$, thời gian lan truyền một chiều là $T_p = 2\text{ ms}$. Bỏ qua thời gian xử lý và độ dài ACK, hiệu suất sử dụng kênh $U$ là bao nhiêu?
    - A. $U = 33{,}3\%$.
    - B. $U = 20\%$. ✅
    - C. $U = 50\%$.
    - D. $U = 80\%$.
    - *Giải thích:* Đáp án đúng: Đúng vì $T_{tr} = 1\text{ ms}$ và chu kỳ là $1 + 4 = 5\text{ ms}$.
- `[ĐẠI DIỆN]` (id:`796e5016` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** EstimatedRTT = 100 ms, DevRTT = 10 ms, SampleRTT mới = 120 ms, alpha = 0,125 và beta = 0,25. EstimatedRTT mới và RTO mới theo RFC 6298 là bao nhiêu?
  - A. EstimatedRTT = 102,5 ms và RTO = 142,5 ms.
  - B. EstimatedRTT = 117,5 ms và RTO = 165,0 ms.
  - C. EstimatedRTT = 102,5 ms và RTO = 152,5 ms. ✅
  - D. EstimatedRTT = 102,5 ms và RTO = 150,0 ms.
  - *Giải thích:* Đáp án đúng: Đúng: $\text{DevRTT}_{\text{mới}} = 0{,}75 \cdot 10 + 0{,}25 \cdot |120-100| = 12{,}5$ ms và $\text{EstimatedRTT}_{\text{mới}} = 102{,}5$ ms, nên $\text{RTO} = 102{,}5 + 4 \cdot 12{,}5 = 152{,}5$ ms.
  - `[MỞ RỘNG của 796e5016]` (id:`1da75a1f` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** EstimatedRTT = 200 ms, DevRTT = 30 ms, SampleRTT mới = 160 ms, alpha = 0,125 và beta = 0,25. EstimatedRTT mới và RTO mới theo RFC 6298 là bao nhiêu?
    - A. EstimatedRTT = 190,0 ms và RTO = 315,0 ms.
    - B. EstimatedRTT = 195,0 ms và RTO = 315,0 ms.
    - C. EstimatedRTT = 195,0 ms và RTO = 320,0 ms.
    - D. EstimatedRTT = 195,0 ms và RTO = 325,0 ms. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì EstimatedRTT = 195 ms, DevRTT = 32,5 ms nên RTO = 195 + 4 × 32,5 = 325 ms.
  - `[MỞ RỘNG của 796e5016]` (id:`6703a372` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** EstimatedRTT = 80 ms, DevRTT = 16 ms, SampleRTT mới = 104 ms, alpha = 0,125 và beta = 0,25. EstimatedRTT mới và RTO mới theo RFC 6298 là bao nhiêu?
    - A. EstimatedRTT = 83,0 ms và RTO = 147,0 ms.
    - B. EstimatedRTT = 83,0 ms và RTO = 155,0 ms. ✅
    - C. EstimatedRTT = 101,0 ms và RTO = 173,0 ms.
    - D. EstimatedRTT = 83,0 ms và RTO = 152,0 ms.
    - *Giải thích:* Đáp án đúng: Đúng vì EstimatedRTT = 83 ms, DevRTT = 18 ms nên RTO = 83 + 4 × 18 = 155 ms.
- `[ĐẠI DIỆN]` (id:`a101c574` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Trong TCP, giá trị ước lượng hiện tại là EstimatedRTT = 100 ms. Hệ thống đo được một mẫu mới SampleRTT = 140 ms. Với hệ số chuẩn α = 0,125 (= 1/8), giá trị EstimatedRTT mới sau khi cập nhật là bao nhiêu?
  - A. 105 ms. ✅
  - B. 120 ms.
  - C. 135 ms.
  - D. 110 ms.
  - *Giải thích:* Đáp án đúng: Đúng: $\text{EstimatedRTT}_{\text{mới}}=(1-0{,}125)\times100+0{,}125\times140=87{,}5+17{,}5=105\text{ ms}$.
  - `[MỞ RỘNG của a101c574]` (id:`3a99886d` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một đầu gửi TCP đang duy trì EstimatedRTT bằng 80 ms. Segment vừa được xác nhận cho SampleRTT bằng 160 ms. Nếu dùng hệ số làm mượt chuẩn α = 0,125 thì EstimatedRTT được cập nhật thành bao nhiêu?
    - A. 85 ms.
    - B. 90 ms. ✅
    - C. 100 ms.
    - D. 120 ms.
    - *Giải thích:* Đáp án đúng: Đúng: mẫu mới cao hơn ước lượng cũ 80 ms và đóng góp $0,125 \times 80=10$ ms vào ước lượng.
  - `[MỞ RỘNG của a101c574]` (id:`f0bc618c` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Tại một thời điểm, TCP ước lượng RTT là 240 ms nhưng phép đo mới nhất chỉ đạt 160 ms. Với α = 0,125, giá trị EstimatedRTT sau lần cập nhật này bằng bao nhiêu?
    - A. 200 ms.
    - B. 220 ms.
    - C. 230 ms. ✅
    - D. 250 ms.
    - *Giải thích:* Đáp án đúng: Đúng: mẫu mới thấp hơn ước lượng cũ 80 ms nên ước lượng giảm $0,125 \times 80=10$ ms.
- `[ĐẠI DIỆN]` (id:`bc2e0050` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p8`])
  **Câu hỏi:** Trong ước lượng thời gian chờ truyền lại RTO của TCP (RFC 6298), vì sao RTO phải tính theo công thức $\text{EstimatedRTT} + 4 \cdot \text{DevRTT}$ thay vì bằng đúng EstimatedRTT?
  - A. Để tạo biên an toàn bù trừ dao động RTT, tránh truyền lại giả khi mạng hơi chậm. ✅
  - B. Để luôn cố định giá trị RTO ở mức gấp 4 lần băng thông đường truyền.
  - C. Để đảm bảo gói tin được gửi đi theo đúng tốc độ đồng hồ của máy nhận.
  - D. Để bắt buộc bên nhận phải chờ đủ 4 gói tin rồi mới gửi một ACK.
  - *Giải thích:* Đáp án đúng: Đúng: $4\cdot\text{DevRTT}$ là biên an toàn theo mức dao động của RTT; nếu RTO chỉ bằng giá trị trung bình ước lượng, một lần mạng chậm hơn bình thường cũng dễ gây timeout và truyền lại không cần thiết.
  - `[MỞ RỘNG của bc2e0050]` (id:`7e27f2cc` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p8`])
    **Câu hỏi:** Vì sao RTO của TCP phải thích ứng theo EstimatedRTT và DevRTT thay vì cố định, chẳng hạn luôn 1 giây?
    - A. DevRTT thay thế số thứ tự segment: RTO động giúp bên nhận sắp xếp dữ liệu đúng thứ tự hơn.
    - B. EstimatedRTT đo kích thước đệm nhận: RTO động giúp quảng bá rwnd chính xác sau mỗi ACK.
    - C. RTT khác nhau và biến động: RTO quá nhỏ gây truyền lại giả, RTO quá lớn chậm phát hiện mất gói. ✅
    - D. RTT luôn cố định trên mọi tuyến: RTO động chỉ giúp giảm kích thước header TCP khi gửi lại.
    - *Giải thích:* Đáp án đúng: Đúng: RTT thay đổi theo tuyến và thời điểm, nên RTO phải đủ lớn để tránh truyền lại thừa nhưng đủ nhỏ để phát hiện mất gói kịp thời.
  - `[MỞ RỘNG của bc2e0050]` (id:`cc98e4b5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p8`])
    **Câu hỏi:** Hai kết nối TCP cùng có EstimatedRTT bằng 120 ms, nhưng kết nối X có DevRTT bằng 5 ms còn kết nối Y có DevRTT bằng 40 ms. Theo RFC 6298, nhận định nào đúng về RTO của hai kết nối?
    - A. Cả hai cùng có RTO 120 ms vì chỉ EstimatedRTT quyết định thời gian chờ truyền lại.
    - B. X có RTO 280 ms, Y có RTO 140 ms vì DevRTT càng lớn thì biên an toàn càng nhỏ.
    - C. X có RTO 140 ms, Y có RTO 280 ms vì DevRTT lớn cần biên an toàn lớn hơn. ✅
    - D. Cả hai cùng có RTO 480 ms vì hệ số 4 luôn nhân trực tiếp với EstimatedRTT.
    - *Giải thích:* Đáp án đúng: Đúng vì áp dụng RTO = EstimatedRTT + 4·DevRTT cho từng kết nối.
  - `[MỞ RỘNG của bc2e0050]` (id:`de39b229` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p8`])
    **Câu hỏi:** Một kết nối TCP có EstimatedRTT = 200 ms nhưng SampleRTT dao động mạnh, DevRTT = 60 ms. Vì sao RTO được đặt bằng EstimatedRTT + 4×DevRTT thay vì chỉ bằng EstimatedRTT?
    - A. Để tăng cửa sổ gửi lên bốn lần sau mỗi ACK, giúp bên gửi truyền nhiều segment hơn trước khi phải chờ xác nhận.
    - B. Để tạo biên an toàn theo mức dao động của RTT, tránh timeout giả khi RTT tăng đột biến nhưng vẫn phát hiện mất gói đủ nhanh. ✅
    - C. Để bên nhận có thêm thời gian sắp xếp các segment đến sai thứ tự, tránh phải gửi Duplicate ACK cho bên gửi.
    - D. Để giảm kích thước header TCP khi truyền lại, vì DevRTT cho biết phần dữ liệu nào đã được xác nhận trước đó.
    - *Giải thích:* Đáp án đúng: Đúng: DevRTT đo độ biến thiên của RTT nên số hạng 4×DevRTT là biên an toàn chống timeout giả.
- `[ĐẠI DIỆN]` (id:`ea4800f7` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** EstimatedRTT = 100 ms và DevRTT = 15 ms. Theo RTO = EstimatedRTT + 4 × DevRTT, RTO bằng bao nhiêu?
  - A. 130 ms, bằng 100 ms cộng hai lần độ lệch 15 ms.
  - B. 415 ms, bằng bốn lần 100 ms cộng độ lệch 15 ms.
  - C. 160 ms, bằng 100 ms cộng bốn lần độ lệch 15 ms. ✅
  - D. 115 ms, bằng 100 ms cộng một lần độ lệch 15 ms.
  - *Giải thích:* Đáp án đúng: Đúng: $\text{RTO} = 100 + 4 \times 15 = 160$ ms.
  - `[MỞ RỘNG của ea4800f7]` (id:`1b88f0e5` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** EstimatedRTT = 150 ms và DevRTT = 20 ms. Theo RTO = EstimatedRTT + 4 × DevRTT, RTO bằng bao nhiêu?
    - A. 230 ms, bằng 150 ms cộng bốn lần độ lệch 20 ms. ✅
    - B. 170 ms, bằng 150 ms cộng một lần độ lệch 20 ms.
    - C. 190 ms, bằng 150 ms cộng hai lần độ lệch 20 ms.
    - D. 620 ms, bằng bốn lần 150 ms cộng độ lệch 20 ms.
    - *Giải thích:* Đáp án đúng: Đúng vì RTO = 150 + 4 × 20 = 230 ms.
  - `[MỞ RỘNG của ea4800f7]` (id:`69ce79c6` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** EstimatedRTT = 80 ms và DevRTT = 10 ms. Theo RTO = EstimatedRTT + 4 × DevRTT, RTO bằng bao nhiêu?
    - A. 100 ms, bằng 80 ms cộng hai lần độ lệch 10 ms.
    - B. 90 ms, bằng 80 ms cộng một lần độ lệch 10 ms.
    - C. 330 ms, bằng bốn lần 80 ms cộng độ lệch 10 ms.
    - D. 120 ms, bằng 80 ms cộng bốn lần độ lệch 10 ms. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì RTO = 80 + 4 × 10 = 120 ms.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t05__p1` (6 đại diện + 11 mở rộng)

TCP kế thừa các nguyên lý **ARQ** (Stop-and-Wait gửi từng khung chờ ACK, Go-Back-N và Selective Repeat): dùng **ACK tích lũy** nhưng bên nhận thường đệm lại các segment đến sớm sai thứ tự; khi segment hỏng checksum thì âm thầm hủy bỏ.

- `[ĐẠI DIỆN]` (id:`7eac81f4` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Bên nhận TCP đã nhận liên tục tới byte 5599, rồi nhận segment Seq = 5600 dài 1400 byte nhưng checksum báo lỗi. Xử lý đúng là gì?
  - A. Sửa bit lỗi bằng checksum và ACK tích lũy tăng lên 7000 sau khi giao dữ liệu.
  - B. Loại bỏ mọi dữ liệu đúng trước đó và ACK tích lũy quay về byte đầu của kết nối.
  - C. Loại bỏ segment lỗi và ACK tích lũy vẫn là 5600, không xác nhận dữ liệu hỏng. ✅
  - D. Giữ segment lỗi và ACK tích lũy tăng lên 7000, bỏ qua phần dữ liệu bị hỏng.
  - *Giải thích:* Đáp án đúng: Đúng: Segment hỏng bị âm thầm loại bỏ, byte tiếp theo bên nhận còn chờ vẫn là 5600 nên ACK tích lũy giữ nguyên 5600.
  - `[MỞ RỘNG của 7eac81f4]` (id:`230f50ad` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên nhận TCP đã giao liên tục đến byte 8191. Segment Seq = 8192, dài 1024 byte bị sai checksum, sau đó segment Seq = 9216, dài 1024 byte đến đúng. Bên nhận xử lý thế nào?
    - A. Nhận segment lỗi, giao cả hai segment và gửi ACK tích lũy 10240 cho bên gửi.
    - B. Loại bỏ segment lỗi, đệm segment đến sau và gửi lại ACK tích lũy 8192. ✅
    - C. Loại bỏ cả hai segment, xóa dữ liệu đã giao và gửi ACK tích lũy về 0.
    - D. Giữ segment lỗi để sửa bằng checksum và gửi ACK tích lũy 9216 cho bên gửi.
    - *Giải thích:* Đáp án đúng: Đúng: chỉ xác nhận dữ liệu liên tục và đúng; segment sau khoảng trống được đệm.
  - `[MỞ RỘNG của 7eac81f4]` (id:`f12e39ba` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Sau khi một segment bị loại bỏ do sai checksum, bên gửi TCP liên tục nhận ACK = 12400 trong khi đã gửi dữ liệu tới byte 15999. Khi hết thời gian chờ, bên gửi làm gì?
    - A. Bỏ qua byte 12400 và tiếp tục gửi dữ liệu mới từ byte 16000 trở đi.
    - B. Gửi lại toàn bộ luồng dữ liệu từ byte đầu tiên của kết nối hiện tại.
    - C. Đóng kết nối ngay lập tức vì ACK trùng lặp chứng tỏ bên nhận đã hỏng.
    - D. Truyền lại segment chưa được xác nhận bắt đầu từ byte 12400. ✅
    - *Giải thích:* Đáp án đúng: Đúng: truyền lại từ byte đầu tiên chưa được xác nhận theo ACK tích lũy.
- `[ĐẠI DIỆN]` (id:`98af068e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p2`])
  **Câu hỏi:** Triển khai TCP thông thường nhận byte 2001–3000 trong khi còn thiếu 1001–2000. Bên nhận xử lý thế nào?
  - A. Đệm segment đến sớm, gửi ACK 3001 xác nhận đủ và giao ngay dữ liệu lên ứng dụng.
  - B. Loại bỏ segment đến sớm, gửi FIN đóng kết nối và yêu cầu mở lại bằng bắt tay ba bước.
  - C. Đệm segment đến sớm, gửi ACK trùng lặp đòi byte 1001 và chưa giao dữ liệu lên ứng dụng. ✅
  - D. Loại bỏ segment đến sớm, gửi ACK trùng lặp đòi byte 1001 và giao dữ liệu sau lên ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng: TCP đệm byte 2001–3000, gửi ACK trùng lặp với số Ack là 1001 để yêu cầu phần thiếu, và chỉ giao dữ liệu lên ứng dụng khi đã đủ theo thứ tự.
  - `[MỞ RỘNG của 98af068e]` (id:`a27c13db` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p2`])
    **Câu hỏi:** Bên nhận TCP đã giao đến byte 8000, đệm sẵn segment 9001–10000 nhưng còn thiếu 8001–9000. Khi segment thiếu đến đúng và không lỗi, bên nhận xử lý thế nào?
    - A. Chỉ giao 8001–9000 lên ứng dụng, gửi ACK 9001 và tiếp tục giữ segment đệm chờ xác nhận riêng.
    - B. Giao 8001–10000 theo đúng thứ tự lên ứng dụng và gửi ACK tích lũy 10001 cho bên gửi. ✅
    - C. Giao ngay 9001–10000 trước, gửi ACK 10001 rồi mới giao phần 8001–9000 lên ứng dụng.
    - D. Loại bỏ segment đệm vì đến sớm, gửi ACK 9001 và yêu cầu bên gửi truyền lại 9001–10000.
    - *Giải thích:* Đáp án đúng: Đúng vì TCP khôi phục thứ tự luồng byte và ACK 10001 xác nhận đã nhận đủ đến byte 10000.
- `[ĐẠI DIỆN]` (id:`b1b31cd7` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Bên gửi dùng **Go-Back-N** (cửa sổ gửi 4) đã gửi liên tiếp các gói 1, 2, 3, 4 nhưng chỉ gói 2 bị mất trên đường truyền (gói 1, 3, 4 đến nơi nguyên vẹn). Sau timeout, bên gửi phải truyền lại bao nhiêu gói?
  - A. Chỉ truyền lại 1 gói (gói 2).
  - B. Truyền lại 2 gói (gói 2 và 3).
  - C. Truyền lại 3 gói (gói 2, 3 và 4). ✅
  - D. Truyền lại toàn bộ 4 gói (1, 2, 3 và 4).
  - *Giải thích:* Đáp án đúng: Đúng: Trong GBN, cửa sổ nhận bằng 1 nên gói 3 và 4 đến sớm bị hủy; khi timeout xảy ra, bên gửi phát lại từ gói 2 trở đi (gói 2, 3, 4).
  - `[MỞ RỘNG của b1b31cd7]` (id:`35271e11` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Bên nhận Go-Back-N đã nhận đúng thứ tự đến gói 6 và đang chờ gói 7, nhưng gói 8 lại đến trước gói 7. Bên nhận xử lý gói 8 như thế nào?
    - A. Đệm gói 8 lại và gửi ACK 8 để xác nhận riêng gói này.
    - B. Loại bỏ gói 8 và gửi lại ACK 6 cho gói đúng thứ tự cuối cùng. ✅
    - C. Đệm gói 8 lại và gửi NAK 7 để yêu cầu truyền lại gói còn thiếu.
    - D. Chuyển gói 8 lên tầng trên và gửi ACK 7 để chờ gói còn thiếu.
    - *Giải thích:* Đáp án đúng: Đúng: Go-Back-N loại bỏ gói sai thứ tự và nhắc lại ACK tích lũy của gói 6.
  - `[MỞ RỘNG của b1b31cd7]` (id:`b8426626` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một phân đoạn TCP bị timeout và được truyền lại; ngay sau lần truyền lại, ACK tương ứng đến nơi. Theo nguyên tắc Karn/Partridge, vì sao TCP không dùng khoảng thời gian này làm SampleRTT?
    - A. Vì phân đoạn truyền lại mang số thứ tự mới nên không thể gắn với ACK đã nhận.
    - B. Vì checksum của phân đoạn truyền lại không cho phép đo thời gian khứ hồi chính xác.
    - C. Vì ACK có thể đáp lại lần gửi đầu hoặc lần truyền lại nên thời gian đo bị mơ hồ. ✅
    - D. Vì cửa sổ nhận đã đóng sau timeout nên ACK không còn phản ánh độ trễ của mạng.
    - *Giải thích:* Đáp án đúng: Đúng: không xác định được ACK thuộc lần truyền nào nên mẫu RTT không đáng tin cậy.
- `[ĐẠI DIỆN]` (id:`cdae248e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`, `p2`])
  **Câu hỏi:** Bên B đang chờ segment S2 (`Seq=1000, 400 B`) nhưng S2 bị mất; các segment S3 (`1400, 400 B`), S4 (`1800, 400 B`) và S5 (`2200, 400 B`) đều tới đích an toàn và được TCP đệm lại. Khi nhận lại duy nhất S2, bên B sẽ gửi `Ack` bằng bao nhiêu?
  - A. 2600. ✅
  - B. 1400.
  - C. 1800.
  - D. 2200.
  - *Giải thích:* Đáp án đúng: Đúng: S2 lấp khoảng trống 1000–1399, nối liền với S3–S5 đã đệm tới byte 2599, nên Ack tích lũy nhảy lên 2600.
  - `[MỞ RỘNG của cdae248e]` (id:`2f2685bc` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Bên nhận TCP đang chờ segment có Seq = 12000, chứa 500 byte dữ liệu, nhưng segment này bị mất. Segment Seq = 12500 chứa 700 byte và segment Seq = 13200 chứa 300 byte đều tới nơi và được đệm lại. Khi nhận được segment Seq = 12000 được truyền lại, bên nhận sẽ gửi ACK bằng bao nhiêu?
    - A. 12500.
    - B. 13200.
    - C. 13500. ✅
    - D. 12000.
    - *Giải thích:* Đáp án đúng: Đúng, vì dữ liệu liên tục đã nhận tới byte 13499 nên byte tiếp theo cần nhận là 13500.
  - `[MỞ RỘNG của cdae248e]` (id:`483636f6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`, `p2`])
    **Câu hỏi:** Bên nhận TCP đang chờ segment có Seq = 5000, chứa 600 byte dữ liệu, nhưng segment này bị mất. Ba segment tiếp theo có Seq lần lượt là 5600, 6200 và 6800, mỗi segment chứa 600 byte, đều tới nơi và được đệm lại. Khi segment Seq = 5000 được truyền lại và tới đích, bên nhận sẽ gửi ACK bằng bao nhiêu?
    - A. 5600.
    - B. 7400. ✅
    - C. 6800.
    - D. 6200.
    - *Giải thích:* Đáp án đúng: Đúng, vì dữ liệu liên tục đã nhận tới byte 7399 nên byte tiếp theo cần nhận là 7400.
- `[ĐẠI DIỆN]` (id:`ddce58bb` · diff:`hard` · type:`calculation` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Với bộ đệm TCP nhận đủ S1 ( Seq=500, 100 B ), S2 ( Seq=600, 100 B ), rồi S3 ( Seq=700, 100 B ) đến nhưng bị lỗi Checksum. Bên B gửi Ack nào ngay sau S2 và sau S3?
  - A. Sau S2 gửi Ack = 700; sau S3 vẫn giữ Ack = 700. ✅
  - B. Sau S2 gửi Ack = 600; sau S3 gửi Ack = 800.
  - C. Sau S2 gửi Ack = 700; sau S3 gửi Ack = 800.
  - D. Sau S2 gửi Ack = 500; sau S3 gửi Ack = 700.
  - *Giải thích:* Đáp án đúng: Đúng: S2 kết thúc ở byte 699 nên Ack = 700; S3 hỏng checksum bị hủy âm thầm, Ack vẫn chờ byte 700.
  - `[MỞ RỘNG của ddce58bb]` (id:`bd3bb38f` · diff:`hard` · type:`calculation` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Với bộ đệm TCP nhận đủ S1 (Seq = 1200, 200 B), S2 (Seq = 1400, 200 B), rồi S3 (Seq = 1600, 200 B) đến nhưng bị lỗi Checksum. Bên B gửi Ack nào ngay sau S2 và sau S3?
    - A. Sau S2 gửi Ack = 1400; sau S3 gửi Ack = 1800.
    - B. Sau S2 gửi Ack = 1600; sau S3 vẫn giữ Ack = 1600. ✅
    - C. Sau S2 gửi Ack = 1600; sau S3 gửi Ack = 1800.
    - D. Sau S2 gửi Ack = 1200; sau S3 vẫn giữ Ack = 1400.
    - *Giải thích:* Đáp án đúng: Đúng vì Ack lũy tích sau S2 là 1600 và S3 lỗi Checksum bị loại bỏ.
  - `[MỞ RỘNG của ddce58bb]` (id:`eff1d969` · diff:`hard` · type:`calculation` · tier:`tier2` · neo:[`p1`])
    **Câu hỏi:** Với bộ đệm TCP nhận đủ S1 (Seq = 3000, 500 B), S2 (Seq = 3500, 300 B), rồi S3 (Seq = 3800, 400 B) đến nhưng bị lỗi Checksum. Bên B gửi Ack nào ngay sau S2 và sau S3?
    - A. Sau S2 gửi Ack = 3800; sau S3 gửi Ack = 4200.
    - B. Sau S2 gửi Ack = 3500; sau S3 vẫn giữ Ack = 3500.
    - C. Sau S2 gửi Ack = 3000; sau S3 vẫn giữ Ack = 3800.
    - D. Sau S2 gửi Ack = 3800; sau S3 vẫn giữ Ack = 3800. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì Ack lũy tích sau S2 là 3800 và S3 lỗi Checksum bị hủy.
- `[ĐẠI DIỆN]` (id:`ed69b74c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Bên gửi dùng **Selective Repeat (SR)** với cửa sổ đủ lớn truyền liên tiếp các gói 1, 2, 3, 4. Khi gói 2 bị mất còn gói 3, 4 đến nguyên vẹn, bên nhận và bên gửi xử lý thế nào?
  - A. Bên nhận hủy gói 3, 4 và yêu cầu gửi lại từ gói 2 trở đi.
  - B. Bên nhận đệm gói 3, 4 và gửi ACK riêng cho chúng; bên gửi chỉ truyền lại gói 2. ✅
  - C. Bên nhận lập tức giao gói 3, 4 lên tầng ứng dụng trước khi có gói 2.
  - D. Bên gửi dừng vĩnh viễn kết nối mà không truyền lại.
  - *Giải thích:* Đáp án đúng: Đúng: SR giữ bộ đệm ở bên nhận ($W_r > 1$) để lưu tạm gói đến sớm, gửi ACK chọn lọc và chỉ phát lại đúng gói 2 bị mất.
  - `[MỞ RỘNG của ed69b74c]` (id:`fbc3b232` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong Selective Repeat, bên gửi đã gửi các gói 10, 11, 12, 13 và nhận ACK riêng cho các gói 10, 11, 13, còn gói 12 chưa được xác nhận. Khi bộ định thời của gói 12 hết hạn, bên gửi xử lý thế nào?
    - A. Truyền lại cả bốn gói từ 10 đến 13 để khôi phục thứ tự dữ liệu.
    - B. Chỉ truyền lại gói 13 vì đây là gói được xác nhận gần nhất.
    - C. Chỉ truyền lại gói 12, giữ nguyên trạng thái các gói đã ACK. ✅
    - D. Xóa gói 12 khỏi cửa sổ và coi như dữ liệu đã được giao đủ.
    - *Giải thích:* Đáp án đúng: Đúng: chỉ gói 12 chưa được xác nhận và đã hết thời gian chờ.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của f31db13c]` (id:`705533db` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một giao thức truyền tin cậy có không gian số thứ tự gồm 64 giá trị. Nếu dùng Go-Back-N (GBN) và Selective Repeat (SR), cửa sổ gửi tối đa $W_s$ của mỗi giao thức lần lượt là bao nhiêu?
    - A. 64 và 32.
    - B. 63 và 31.
    - C. 63 và 32. ✅
    - D. 32 và 16.
    - *Giải thích:* Đáp án đúng: Đúng: GBN tối đa $64 - 1 = 63$, SR tối đa $64/2 = 32$.

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t05__t1` (2 đại diện + 4 mở rộng)

Dùng nhầm `EstimatedRTT` MỚI thay vì `EstimatedRTT` CŨ khi tính `DevRTT` — đây là lỗi tính lệch RTO phổ biến nhất!

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:20c4e19a` — Theo RFC 6298, biết trước khi nhận mẫu mới có `EstimatedRTT = 100 ms` và `DevRTT = 10 ms`. Nay đo được mẫu mới `SampleR…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20c4e19a]` `id:2530eb05` — Theo RFC 6298, trước khi nhận mẫu mới có EstimatedRTT = 200 ms và DevRTT = 20 ms. Nay đo được SampleRTT = 160 ms, với $…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20c4e19a]` `id:9a275e59` — Theo RFC 6298, trước khi nhận mẫu mới có EstimatedRTT = 80 ms và DevRTT = 12 ms. Nay đo được SampleRTT = 120 ms, với $\…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:796e5016` — EstimatedRTT = 100 ms, DevRTT = 10 ms, SampleRTT mới = 120 ms, alpha = 0,125 và beta = 0,25. EstimatedRTT mới và RTO mớ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 796e5016]` `id:1da75a1f` — EstimatedRTT = 200 ms, DevRTT = 30 ms, SampleRTT mới = 160 ms, alpha = 0,125 và beta = 0,25. EstimatedRTT mới và RTO mớ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 796e5016]` `id:6703a372` — EstimatedRTT = 80 ms, DevRTT = 16 ms, SampleRTT mới = 104 ms, alpha = 0,125 và beta = 0,25. EstimatedRTT mới và RTO mới…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t05__p2` (7 đại diện + 14 mở rộng)

Tình huống đến sai thứ tự (ví dụ bên nhận đang chờ gói/byte thứ $N$ nhưng không nhận được $N$ mà nhận được $N+1$): TCP **giữ tạm $N+1$ trong bộ đệm** và lập tức gửi lại **Duplicate ACK yêu cầu đúng $N$** (trong GBN sẽ hủy $N+1$). Khi nhận đủ **3 Duplicate ACKs**, bên gửi kích hoạt **Fast Retransmit** gửi lại ngay gói $N$ mà không chờ hết RTO.

- `[ĐẠI DIỆN]` (id:`055e3b38` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
  **Câu hỏi:** Trong TCP, hai cơ chế chính nào kích hoạt việc truyền lại (retransmission) một segment bị mất?
  - A. Hết thời gian chờ RTO và nhận đủ 3 ACK trùng lặp liên tiếp. ✅
  - B. Nhận cờ FIN đóng kết nối và nhận cờ SYN mở kết nối mới.
  - C. Nhận thông báo rwnd = 0 và chờ bản ghi DNS hết thời hạn.
  - D. Hết TTL của gói IP và thay đổi địa chỉ MAC trên switch.
  - *Giải thích:* Đáp án đúng: Đúng vì timeout cho thấy ACK không về kịp trong RTO, còn 3 Duplicate ACKs là dấu hiệu mất segment đủ mạnh để Fast Retransmit ngay.
  - `[MỞ RỘNG của 055e3b38]` (id:`997de5f0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Một máy đang gửi thư qua TCP nhưng không nhận được ACK nào cho dữ liệu đã gửi, đồng thời cũng không xuất hiện ACK trùng lặp. Khi khoảng thời gian chờ xác nhận cho segment chưa được ACK lâu nhất kết thúc, TCP thực hiện hành động nào?
    - A. Gửi segment FIN để kết thúc kết nối và thông báo dữ liệu có thể đã bị thất lạc.
    - B. Chuyển sang UDP để tiếp tục gửi phần dữ liệu còn lại mà không cần chờ ACK.
    - C. Truyền lại segment chưa được xác nhận lâu nhất và khởi động lại bộ đếm thời gian. ✅
    - D. Xóa segment chưa được xác nhận khỏi bộ đệm rồi tiếp tục gửi dữ liệu mới hơn.
    - *Giải thích:* Đáp án đúng: Đúng: hết thời gian chờ ACK sẽ kích hoạt việc truyền lại segment cũ nhất chưa được ACK.
  - `[MỞ RỘNG của 055e3b38]` (id:`ade1375f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Khi tải một tập tin qua TCP, bên nhận đã nhận các segment sau một khoảng trống dữ liệu và liên tục gửi lại cùng một ACK tích lũy. Bên gửi nhận được ba ACK trùng lặp trước khi bộ đếm thời gian hết hạn. Bên gửi sẽ xử lý thế nào?
    - A. Chờ bộ đếm thời gian hết hạn rồi mới gửi lại toàn bộ các segment chưa được xác nhận.
    - B. Gửi lại ngay segment bị nghi mất mà không cần chờ bộ đếm thời gian hết hạn. ✅
    - C. Đóng kết nối hiện tại và thiết lập kết nối mới để truyền lại toàn bộ tập tin.
    - D. Tăng cửa sổ gửi để các segment tiếp theo lấp đầy khoảng trống dữ liệu còn thiếu.
    - *Giải thích:* Đáp án đúng: Đúng: đây là cơ chế Fast Retransmit khi nhận đủ ba ACK trùng lặp.
  - `[MỞ RỘNG của 055e3b38]` (id:`c5ff97c0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Một segment TCP được truyền lại sau khi hết RTO, rồi ACK tương ứng mới về tới bên gửi. Theo thuật toán Karn, vì sao mẫu thời gian đo từ lần truyền lại này thường không được dùng để cập nhật EstimatedRTT?
    - A. Vì EstimatedRTT chỉ được cập nhật khi cửa sổ nhận rwnd bằng 0, còn ACK thông thường không mang thông tin thời gian.
    - B. Vì sau lần truyền lại đầu tiên, RTO được cố định vĩnh viễn nên mọi phép đo RTT tiếp theo đều không còn tác dụng.
    - C. Vì ACK đó không phân biệt được là đáp lại lần gửi gốc hay lần gửi lại, nên SampleRTT suy ra có thể sai lệch lớn. ✅
    - D. Vì ACK của segment truyền lại luôn mang cờ RST, buộc hai bên phải thiết lập lại kết nối trước khi đo RTT.
    - *Giải thích:* Đáp án đúng: Đúng: Tính mơ hồ giữa ACK của lần gửi gốc và lần gửi lại khiến mẫu RTT không đáng tin.
  - `[MỞ RỘNG của 055e3b38]` (id:`ffc80aa1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Khi một segment TCP bị mất trên đường truyền, TCP bảo đảm dữ liệu đầy đủ bằng cách nào?
    - A. Bỏ qua segment mất và giao các segment sau lên ứng dụng ngay khi chúng tới.
    - B. Ngắt kết nối ngay và yêu cầu ARP tìm lại địa chỉ MAC của máy chủ đích.
    - C. Chuyển phần dữ liệu còn lại sang UDP để tránh phải chờ xác nhận từ bên nhận.
    - D. Phát hiện qua timeout hoặc ba ACK trùng lặp rồi truyền lại segment còn thiếu. ✅
    - *Giải thích:* Đáp án đúng: Đúng: Hết thời gian RTO hoặc nhận đủ 3 Duplicate ACKs cho thấy segment có thể đã mất, khiến bên gửi truyền lại segment còn thiếu.
- `[ĐẠI DIỆN]` (id:`85648f2a` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`, `p5`])
  **Câu hỏi:** Trong tình huống S2 (400 B) bị mất còn S3 (400 B), S4 (400 B) và S5 (400 B) đã tới được đệm nhận TCP. Nhờ nhận đủ 3 Duplicate ACKs, Fast Retransmit của TCP phải truyền lại tối thiểu bao nhiêu bit dữ liệu (chưa tính header)?
  - A. 3200 bit. ✅
  - B. 400 bit.
  - C. 12800 bit.
  - D. 9600 bit.
  - *Giải thích:* Đáp án đúng: Đúng: S3, S4, S5 đã được đệm nên chỉ cần gửi lại S2 bị mất, tức $400\text{ B} \times 8 = 3200\text{ bit}$.
  - `[MỞ RỘNG của 85648f2a]` (id:`4588ac8a` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`, `p5`])
    **Câu hỏi:** Trong tình huống S7 (750 B) bị mất còn S8 (750 B), S9 (750 B) và S10 (750 B) đã tới được đệm nhận TCP. Nhờ nhận đủ 3 Duplicate ACKs, Fast Retransmit của TCP phải truyền lại tối thiểu bao nhiêu bit dữ liệu (chưa tính header)?
    - A. 750 bit.
    - B. 6000 bit. ✅
    - C. 18000 bit.
    - D. 24000 bit.
    - *Giải thích:* Đáp án đúng: Đúng vì chỉ truyền lại S7: 750 × 8 = 6000 bit.
  - `[MỞ RỘNG của 85648f2a]` (id:`c79de1fb` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`, `p5`])
    **Câu hỏi:** Trong tình huống S4 (900 B) bị mất còn S5 (600 B), S6 (600 B) và S7 (600 B) đã tới được đệm nhận TCP. Nhờ nhận đủ 3 Duplicate ACKs, Fast Retransmit của TCP phải truyền lại tối thiểu bao nhiêu bit dữ liệu (chưa tính header)?
    - A. 900 bit.
    - B. 14400 bit.
    - C. 7200 bit. ✅
    - D. 21600 bit.
    - *Giải thích:* Đáp án đúng: Đúng vì chỉ truyền lại S4: 900 × 8 = 7200 bit.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:98af068e` — Triển khai TCP thông thường nhận byte 2001–3000 trong khi còn thiếu 1001–2000. Bên nhận xử lý thế nào?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 98af068e]` `id:a27c13db` — Bên nhận TCP đã giao đến byte 8000, đệm sẵn segment 9001–10000 nhưng còn thiếu 8001–9000. Khi segment thiếu đến đúng và…
- `[ĐẠI DIỆN]` (id:`b01e471b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
  **Câu hỏi:** Trong TCP, cơ chế **Fast Retransmit** (truyền lại nhanh) thường được kích hoạt ngay khi bên gửi nhận được bao nhiêu gói **Duplicate ACK** liên tiếp?
  - A. 1 Duplicate ACK.
  - B. 2 Duplicate ACK.
  - C. 3 Duplicate ACK. ✅
  - D. 10 Duplicate ACK.
  - *Giải thích:* Đáp án đúng: Đúng: Khi nhận 3 Duplicate ACK (tổng cộng 4 ACK mang cùng 1 số), bên gửi suy ra segment đã mất và truyền lại ngay không chờ hết RTO.
  - `[MỞ RỘNG của b01e471b]` (id:`24a0b27d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t2`])
    **Câu hỏi:** Một bên gửi TCP liên tục nhận được ba ACK trùng lặp cùng chỉ tới byte dữ liệu còn thiếu, trong khi bộ định giờ truyền lại chưa hết hạn. Hành động phù hợp nhất của bên gửi là gì?
    - A. Chờ bộ định giờ hết hạn rồi mới truyền lại phân đoạn còn thiếu.
    - B. Đóng kết nối hiện tại và thiết lập lại kết nối TCP từ đầu.
    - C. Truyền lại ngay phân đoạn bị nghi mất mà không chờ hết giờ. ✅
    - D. Tăng gấp đôi cửa sổ gửi để bù cho phần dữ liệu còn thiếu.
    - *Giải thích:* Đáp án đúng: Đúng vì ba Duplicate ACK liên tiếp kích hoạt Fast Retransmit trước khi bộ định giờ hết hạn.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:cdae248e` — Bên B đang chờ segment S2 (`Seq=1000, 400 B`) nhưng S2 bị mất; các segment S3 (`1400, 400 B`), S4 (`1800, 400 B`) và S5…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của cdae248e]` `id:2f2685bc` — Bên nhận TCP đang chờ segment có Seq = 12000, chứa 500 byte dữ liệu, nhưng segment này bị mất. Segment Seq = 12500 chứa…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của cdae248e]` `id:483636f6` — Bên nhận TCP đang chờ segment có Seq = 5000, chứa 600 byte dữ liệu, nhưng segment này bị mất. Ba segment tiếp theo có S…
- `[ĐẠI DIỆN]` (id:`d7b699dd` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Giả sử bên nhận đang chờ gói thứ $N$ nhưng không nhận được $N$ mà lại nhận được gói $N+1$. Khác biệt xử lý giữa Go-Back-N và TCP hiện đại (có bộ đệm ngoài thứ tự) là gì?
  - A. Go-Back-N hủy $N+1$ và gửi lại ACK cũ; TCP giữ tạm $N+1$ và gửi Duplicate ACK đòi $N$. ✅
  - B. Go-Back-N giữ tạm $N+1$ để ghép sau; TCP lập tức đóng kết nối bằng cờ RST.
  - C. Cả hai đều hủy $N+1$ rồi yêu cầu bên gửi truyền lại từ gói đầu tiên số 0.
  - D. Cả hai đều giao thẳng gói $N+1$ lên ứng dụng mà không cần chờ gói $N$.
  - *Giải thích:* Đáp án đúng: Đúng: Go-Back-N không đệm gói ngoài thứ tự nên hủy $N+1$, còn TCP giữ tạm $N+1$ và gửi Duplicate ACK yêu cầu đúng $N$.
  - `[MỞ RỘNG của d7b699dd]` (id:`73845bb1` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một bên nhận TCP đã giao liên tục dữ liệu đến byte $8000$ và đang chờ byte $8001$. Nó nhận trước segment chứa các byte $9001$–$10000$, sau đó nhận segment chứa các byte $8001$–$9000$. ACK tích lũy mà bên nhận gửi ngay sau segment thứ hai sẽ mang giá trị nào?
    - A. ACK $=9001$, vì TCP chỉ xác nhận segment vừa lấp khoảng trống và chưa tính phần dữ liệu đã đệm.
    - B. ACK $=10001$, vì dữ liệu trong bộ đệm trở nên liên tục và ACK chỉ byte tiếp theo đang chờ. ✅
    - C. ACK $=8001$, vì TCP vẫn giữ nguyên ACK cho đến khi ứng dụng đọc toàn bộ dữ liệu khỏi bộ đệm nhận.
    - D. ACK $=10000$, vì trường ACK luôn chứa số thứ tự của byte cuối cùng mà bên nhận đã nhận được.
    - *Giải thích:* Đáp án đúng: Đúng: ACK tích lũy nhảy qua cả segment lấp trống và dữ liệu đã đệm.
  - `[MỞ RỘNG của d7b699dd]` (id:`7d6036f8` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Trong ước lượng RTT của TCP, vì sao SampleRTT đo từ một segment đã bị truyền lại thường không được dùng để cập nhật EstimatedRTT?
    - A. Vì segment truyền lại không còn mang số thứ tự nên bên nhận không thể tạo ACK tương ứng cho nó.
    - B. Vì EstimatedRTT chỉ được cập nhật khi bên gửi nhận đủ ba Duplicate ACK từ phía bên nhận.
    - C. Vì ACK nhận được có thể thuộc về bản gốc hoặc bản truyền lại, khiến thời gian đo bị mơ hồ. ✅
    - D. Vì bộ định thời truyền lại luôn bị tắt vĩnh viễn sau lần truyền đầu tiên của mỗi segment.
    - *Giải thích:* Đáp án đúng: Đúng: không xác định được ACK tương ứng với lần truyền nào nên mẫu RTT thiếu tin cậy.
- `[ĐẠI DIỆN]` (id:`f8e3206e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Bên gửi A truyền liên tiếp 3 segment TCP: S1 (`Seq=100, 200 B`), S2 (`Seq=300, 250 B`), S3 (`Seq=550, 150 B`). Nếu S1 và S3 tới nơi còn **S2 bị mất**, bên B gửi lại những giá trị `Ack` nào sau khi nhận S1 rồi nhận S3?
  - A. Ack = 300 sau S1, và gửi lại Ack = 300 (Duplicate ACK) sau S3. ✅
  - B. Ack = 300 sau S1, và gửi Ack = 700 sau S3.
  - C. Ack = 300 sau S1, và gửi Ack = 550 sau S3.
  - D. Ack = 550 sau S1, và gửi Ack = 700 sau S3.
  - *Giải thích:* Đáp án đúng: Đúng: S1 chứa các byte 100–299 nên Ack tiếp theo là 300; S3 đến sớm nhưng khoảng 300–549 còn thiếu, vì vậy B đệm S3 và gửi Duplicate ACK = 300.
  - `[MỞ RỘNG của f8e3206e]` (id:`0d0d4952` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Bên gửi A truyền liên tiếp 3 segment TCP: S1 (Seq=2500, 750 B), S2 (Seq=3250, 250 B), S3 (Seq=3500, 450 B). Nếu S1 và S3 tới nơi còn S2 bị mất, bên B gửi lại những giá trị Ack nào sau khi nhận S1 rồi nhận S3?
    - A. Ack = 3250 sau S1, và gửi Ack = 3950 sau S3.
    - B. Ack = 3250 sau S1, và gửi lại Ack = 3250 sau S3. ✅
    - C. Ack = 3250 sau S1, và gửi Ack = 3500 sau S3.
    - D. Ack = 3500 sau S1, và gửi Ack = 3950 sau S3.
    - *Giải thích:* Đáp án đúng: Đúng: Ack tích lũy vẫn là 3250 vì đó là byte đầu tiên còn thiếu.
  - `[MỞ RỘNG của f8e3206e]` (id:`4335e29a` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Bên gửi A truyền liên tiếp 3 segment TCP: S1 (Seq=1000, 400 B), S2 (Seq=1400, 300 B), S3 (Seq=1700, 200 B). Nếu S1 và S3 tới nơi còn S2 bị mất, bên B gửi lại những giá trị Ack nào sau khi nhận S1 rồi nhận S3?
    - A. Ack = 1400 sau S1, và gửi Ack = 1900 sau S3.
    - B. Ack = 1400 sau S1, và gửi Ack = 1700 sau S3.
    - C. Ack = 1400 sau S1, và gửi lại Ack = 1400 sau S3. ✅
    - D. Ack = 1000 sau S1, và gửi lại Ack = 1000 sau S3.
    - *Giải thích:* Đáp án đúng: Đúng: Ack tích lũy giữ ở 1400 vì S2 (bắt đầu tại 1400) chưa tới.

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t05__t2` (2 đại diện + 5 mở rộng)

Nhầm Fast Retransmit chạy khi có đúng 1 hoặc 2 ACK trùng lặp — theo chuẩn TCP, bên gửi cần nhận đủ **3 Duplicate ACKs** (tức tổng cộng 4 gói ACK cùng một giá trị Ack) mới truyền lại nhanh.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:055e3b38` — Trong TCP, hai cơ chế chính nào kích hoạt việc truyền lại (retransmission) một segment bị mất?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 055e3b38]` `id:997de5f0` — Một máy đang gửi thư qua TCP nhưng không nhận được ACK nào cho dữ liệu đã gửi, đồng thời cũng không xuất hiện ACK trùng…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 055e3b38]` `id:ade1375f` — Khi tải một tập tin qua TCP, bên nhận đã nhận các segment sau một khoảng trống dữ liệu và liên tục gửi lại cùng một ACK…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 055e3b38]` `id:c5ff97c0` — Một segment TCP được truyền lại sau khi hết RTO, rồi ACK tương ứng mới về tới bên gửi. Theo thuật toán Karn, vì sao mẫu…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 055e3b38]` `id:ffc80aa1` — Khi một segment TCP bị mất trên đường truyền, TCP bảo đảm dữ liệu đầy đủ bằng cách nào?
- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:b01e471b` — Trong TCP, cơ chế **Fast Retransmit** (truyền lại nhanh) thường được kích hoạt ngay khi bên gửi nhận được bao nhiêu gói…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của b01e471b]` `id:24a0b27d` — Một bên gửi TCP liên tục nhận được ba ACK trùng lặp cùng chỉ tới byte dữ liệu còn thiếu, trong khi bộ định giờ truyền l…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t05__p3` (2 đại diện + 4 mở rộng)

Ước lượng RTT theo trung bình động hàm mũ (EWMA — RFC 6298) với $\alpha = 0{,}125, \beta = 0{,}25$: luôn tính `DevRTT` bằng giá trị `EstimatedRTT` **cũ** rồi mới cập nhật `EstimatedRTT` mới.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:20c4e19a` — Theo RFC 6298, biết trước khi nhận mẫu mới có `EstimatedRTT = 100 ms` và `DevRTT = 10 ms`. Nay đo được mẫu mới `SampleR…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20c4e19a]` `id:2530eb05` — Theo RFC 6298, trước khi nhận mẫu mới có EstimatedRTT = 200 ms và DevRTT = 20 ms. Nay đo được SampleRTT = 160 ms, với $…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 20c4e19a]` `id:9a275e59` — Theo RFC 6298, trước khi nhận mẫu mới có EstimatedRTT = 80 ms và DevRTT = 12 ms. Nay đo được SampleRTT = 120 ms, với $\…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:a101c574` — Trong TCP, giá trị ước lượng hiện tại là EstimatedRTT = 100 ms. Hệ thống đo được một mẫu mới SampleRTT = 140 ms. Với hệ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a101c574]` `id:3a99886d` — Một đầu gửi TCP đang duy trì EstimatedRTT bằng 80 ms. Segment vừa được xác nhận cho SampleRTT bằng 160 ms. Nếu dùng hệ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của a101c574]` `id:f0bc618c` — Tại một thời điểm, TCP ước lượng RTT là 240 ms nhưng phép đo mới nhất chỉ đạt 160 ms. Với α = 0,125, giá trị EstimatedR…

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t05__t3` (0 đại diện + 2 mở rộng)

Nhầm SR truyền lại toàn bộ cửa sổ như GBN: SR chỉ truyền lại gói mất, còn GBN truyền lại gói mất và các gói chưa được ACK phía sau.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của b57b488f]` (id:`80d67df5` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Bên gửi đã gửi các gói 1–7, gói 4 bị mất còn các gói 5, 6, 7 đến đúng. Khi hết thời gian chờ, hành vi truyền lại của Go-Back-N và Selective Repeat là gì?
    - A. Go-Back-N chỉ gửi lại gói 4; Selective Repeat gửi lại các gói 4, 5, 6, 7.
    - B. Go-Back-N gửi lại các gói 4, 5, 6, 7; Selective Repeat chỉ gửi lại gói 4. ✅
    - C. Cả hai giao thức đều chỉ gửi lại gói 4 vì bên nhận đã đệm các gói đến sau.
    - D. Cả hai giao thức đều gửi lại 4, 5, 6, 7 vì bên nhận hủy các gói đến sau.
    - *Giải thích:* Đáp án đúng: Đúng vì Go-Back-N quay lại từ gói mất, còn Selective Repeat chỉ gửi lại gói thiếu.
  - `[MỞ RỘNG của b57b488f]` (id:`bc616627` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Trên liên kết vệ tinh có cửa sổ gửi lớn, một gói ở giữa cửa sổ bị mất nhưng nhiều gói phía sau vẫn đến nơi. Vì sao Selective Repeat thường tiết kiệm băng thông hơn Go-Back-N trong tình huống này?
    - A. Vì Selective Repeat không dùng số thứ tự nên bên nhận tự sắp xếp lại mọi gói đến sớm.
    - B. Vì Selective Repeat gửi lại toàn bộ cửa sổ ngay lập tức nên tránh được thời gian chờ ACK.
    - C. Vì bên nhận đệm các gói đến sau và chỉ yêu cầu truyền lại đúng gói còn thiếu trong cửa sổ. ✅
    - D. Vì Go-Back-N luôn đệm các gói đến sau nhưng vẫn buộc bên gửi truyền lại toàn bộ cửa sổ.
    - *Giải thích:* Đáp án đúng: Đúng vì các gói đến sau được giữ lại, chỉ gói thiếu mới cần truyền lại.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t05__p4` (1 đại diện + 0 mở rộng)

Delayed ACK cho phép bên nhận trì hoãn ngắn (không quá 500 ms) để gộp ACK hoặc piggyback dữ liệu chiều về nhằm giảm số gói ACK rỗng.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4d68df2a` — Delayed ACK trong TCP nhằm mục đích gì và bị giới hạn ra sao?

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t05__t4` (1 đại diện + 1 mở rộng)

Lấy `SampleRTT` từ segment đã truyền lại là vi phạm nguyên tắc Karn/Partridge vì ACK không cho biết nó thuộc lần truyền nào.

- `[ĐẠI DIỆN]` (id:`74a17cd3` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`, `t4`])
  **Câu hỏi:** Theo giải thuật Karn/Partridge khi ước lượng RTT của TCP, vì sao không nên lấy mẫu SampleRTT từ các segment đã bị truyền lại (retransmitted)?
  - A. Vì ACK không cho biết nó đáp lại lần gửi đầu hay lần gửi lại, nên SampleRTT đo được có thể sai lệch. ✅
  - B. Vì segment truyền lại luôn mang số thứ tự mới, nên ACK nhận về không còn khớp với dữ liệu đã gửi.
  - C. Vì segment truyền lại không nằm trong cửa sổ gửi, nên thời gian chờ của nó không phản ánh RTT thật.
  - D. Vì bộ đếm thời gian của TCP chỉ chạy ở bên nhận, nên bên gửi không đo được segment truyền lại.
  - *Giải thích:* Đáp án đúng: Đúng: ACK chỉ xác nhận dữ liệu, không gắn với lần truyền cụ thể, nên không biết mốc bắt đầu tính RTT là lần gửi đầu hay lần gửi lại.
  - `[MỞ RỘNG của 74a17cd3]` (id:`a2a67d10` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`, `t4`])
    **Câu hỏi:** Bên gửi TCP truyền một segment, hết thời gian chờ nên truyền lại segment đó, rồi ngay sau đó nhận được ACK tương ứng. Theo giải thuật Karn/Partridge, bên gửi nên xử lý mẫu RTT trong tình huống này như thế nào?
    - A. Lấy khoảng thời gian từ lần truyền lại đến khi nhận ACK làm SampleRTT, vì lần gửi gần nhất chắc chắn đã tạo ra ACK.
    - B. Lấy khoảng thời gian từ lần gửi đầu tiên đến khi nhận ACK làm SampleRTT, vì ACK luôn đáp lại bản segment gốc đến trước.
    - C. Bỏ qua mẫu này khi cập nhật EstimatedRTT, vì không phân biệt được ACK thuộc lần gửi nào nên SampleRTT dễ bị sai lệch. ✅
    - D. Đặt EstimatedRTT bằng RTO hiện tại, vì ACK nhận được sau khi truyền lại chứng tỏ mạng đã hoàn toàn hết tắc nghẽn.
    - *Giải thích:* Đáp án đúng: Đúng, vì không xác định được ACK tương ứng với lần gửi nào nên mẫu RTT không đáng tin cậy.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch4_t05__p5` (1 đại diện + 4 mở rộng)

**Selective Repeat (SR) so với Go-Back-N (GBN):** SR đệm các gói đến sớm trong cửa sổ nhận và chỉ truyền lại gói bị mất hoặc hết hạn. GBN dùng ACK tích lũy, hủy gói đến sai thứ tự theo mô hình cổ điển; khi một gói bị mất, bên gửi phải truyền lại gói đó cùng mọi gói chưa được ACK phía sau trong cửa sổ.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:85648f2a` — Trong tình huống S2 (400 B) bị mất còn S3 (400 B), S4 (400 B) và S5 (400 B) đã tới được đệm nhận TCP. Nhờ nhận đủ 3 Dup…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 85648f2a]` `id:4588ac8a` — Trong tình huống S7 (750 B) bị mất còn S8 (750 B), S9 (750 B) và S10 (750 B) đã tới được đệm nhận TCP. Nhờ nhận đủ 3 Du…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 85648f2a]` `id:c79de1fb` — Trong tình huống S4 (900 B) bị mất còn S5 (600 B), S6 (600 B) và S7 (600 B) đã tới được đệm nhận TCP. Nhờ nhận đủ 3 Dup…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của b57b488f]` `id:80d67df5` — Bên gửi đã gửi các gói 1–7, gói 4 bị mất còn các gói 5, 6, 7 đến đúng. Khi hết thời gian chờ, hành vi truyền lại của Go…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của b57b488f]` `id:bc616627` — Trên liên kết vệ tinh có cửa sổ gửi lớn, một gói ở giữa cửa sổ bị mất nhưng nhiều gói phía sau vẫn đến nơi. Vì sao Sele…

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t05__t5` (1 đại diện + 1 mở rộng)

`DevRTT` không phải phương sai hay độ lệch chuẩn của RTT; nó là trung bình động của độ lệch tuyệt đối giữa `SampleRTT` và `EstimatedRTT` cũ.

- `[ĐẠI DIỆN]` (id:`4ecd174f` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t5`])
  **Câu hỏi:** Theo chuẩn RFC 6298 về ước lượng RTT của TCP, bản chất toán học của đại lượng **`DevRTT`** là gì?
  - A. Trung bình động hàm mũ (EWMA) của độ lệch tuyệt đối $|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$. ✅
  - B. Phương sai thống kê chính xác của toàn bộ các mẫu `SampleRTT` kể từ đầu kết nối TCP.
  - C. Độ lệch chuẩn tính bằng căn bậc hai của tổng bình phương sai số giữa các mẫu RTT.
  - D. Hiệu số trực tiếp giữa `SampleRTT` lớn nhất và `SampleRTT` nhỏ nhất trong suốt phiên truyền.
  - *Giải thích:* Đáp án đúng: DevRTT không phải phương sai hay độ lệch chuẩn thống kê mà là EWMA: $\text{DevRTT}_{\text{mới}} = (1-\beta)\text{DevRTT}_{\text{cũ}} + \beta|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$. | DevRTT không phải phương sai hay độ lệch chuẩn thống kê mà là EWMA: $\text{DevRTT}_{\text{mới}} = (1-\beta)\text{DevRTT}_{\text{cũ}} + \beta|\text{SampleRTT} - \text{EstimatedRTT}_{\text{cũ}}|$.
  - `[MỞ RỘNG của 4ecd174f]` (id:`766604d7` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t5`])
    **Câu hỏi:** Một kết nối TCP có EstimatedRTT gần như không đổi, nhưng RTO vẫn tăng rõ rệt khi các SampleRTT dao động mạnh quanh giá trị trung bình. Hiện tượng này phản ánh đúng nhất bản chất nào của DevRTT?
    - A. DevRTT là phương sai tích lũy của mọi SampleRTT từ đầu kết nối, nên nó chủ yếu tăng theo thời gian truyền.
    - B. DevRTT là độ lệch chuẩn chính xác của các SampleRTT gần nhất, nên nó đo phân tán bằng căn bậc hai.
    - C. DevRTT là trung bình động hàm mũ của độ lệch tuyệt đối gần đây, nên nó đo mức dao động của RTT. ✅
    - D. DevRTT là hiệu giữa SampleRTT lớn nhất và nhỏ nhất đã gặp, nên nó chỉ phụ thuộc vào hai cực trị.
    - *Giải thích:* Đáp án đúng: Đúng: DevRTT là EWMA của độ lệch tuyệt đối, nhấn mạnh các mẫu gần đây.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch4_t05__p6` (2 đại diện + 3 mở rộng)

**Cửa sổ trượt và pipelining:** Bên gửi được phép có nhiều gói/segment chưa nhận ACK cùng đang truyền trên đường, thay vì gửi một gói rồi chờ ACK như Stop-and-Wait. Nhờ đường truyền tiếp tục bận trong thời gian chờ ACK quay về, pipelining khắc phục hiệu năng thấp của Stop-and-Wait, đặc biệt khi RTT lớn so với thời gian truyền một gói.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7068f527` — Nếu kênh truyền thực tế có hiệu năng thấp do giao thức Stop-and-Wait ARQ chỉ cho gửi 1 gói rồi chờ ACK, giải pháp nào k…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7068f527]` `id:2b549be7` — Một ứng dụng TCP qua liên kết vệ tinh có băng thông lớn nhưng RTT rất cao, thông lượng vẫn thấp vì bên gửi thường xuyên…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:749a6457` — Một liên kết dùng giao thức **Stop-and-Wait** có tốc độ truyền 1 Mbps, kích thước khung $L = 1000\text{ bit}$ và độ trễ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 749a6457]` `id:38da16ab` — Xét một kết nối Stop-and-Wait với băng thông $R = 4\text{ Mbps}$, khung tin có kích thước $L = 6000\text{ bit}$ và độ t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 749a6457]` `id:a1ea4285` — Một máy gửi dùng cơ chế Stop-and-Wait trên kênh có tốc độ $R = 2\text{ Mbps}$. Mỗi khung dữ liệu dài $L = 2000\text{ bi…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch4_t05__p7` (1 đại diện + 1 mở rộng)

**Nguyên tắc Karn/Partridge:** Không lấy `SampleRTT` từ segment đã truyền lại, vì ACK nhận được gây nhập nhằng: không biết nó đáp lại lần gửi đầu hay lần gửi lại. Đo từ lần gửi đầu có thể làm RTT bị ước lượng quá cao, còn đo từ lần gửi lại có thể làm RTT bị ước lượng quá thấp; chỉ dùng mẫu từ segment được truyền đúng một lần, trừ khi có cơ chế như TCP timestamp để phân biệt.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:74a17cd3` — Theo giải thuật Karn/Partridge khi ước lượng RTT của TCP, vì sao không nên lấy mẫu SampleRTT từ các segment đã bị truyề…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 74a17cd3]` `id:a2a67d10` — Bên gửi TCP truyền một segment, hết thời gian chờ nên truyền lại segment đó, rồi ngay sau đó nhận được ACK tương ứng. T…

### `[p8]` Nguyên lý cốt lõi — `mmt_ch4_t05__p8` (1 đại diện + 4 mở rộng)

**Ý nghĩa của `DevRTT`:** `DevRTT` đo độ dao động của RTT quanh giá trị ước lượng, không đo RTT trung bình. Số hạng $4\cdot\text{DevRTT}$ tạo biên an toàn phía trên `EstimatedRTT`, giúp RTO không hết hạn giả khi RTT tạm thời cao hơn mức trung bình; RTT càng biến động thì biên này càng lớn, đổi lại việc phát hiện mất gói bằng timeout có thể chậm hơn.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:bc2e0050` — Trong ước lượng thời gian chờ truyền lại RTO của TCP (RFC 6298), vì sao RTO phải tính theo công thức $\text{EstimatedRT…
  - `[MỞ RỘNG của bc2e0050]` (id:`70bda624` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`])
    **Câu hỏi:** Trong một kết nối TCP, EstimatedRTT gần như không đổi nhưng các SampleRTT dao động mạnh hơn khiến DevRTT tăng. TCP sẽ điều chỉnh TimeoutInterval như thế nào và vì sao?
    - A. Giảm TimeoutInterval để phát hiện segment bị mất nhanh hơn khi độ trễ thay đổi.
    - B. Giữ nguyên TimeoutInterval vì chỉ EstimatedRTT mới quyết định thời gian chờ ACK.
    - C. Tăng TimeoutInterval để chừa biên an toàn, tránh truyền lại sớm khi ACK đến chậm. ✅
    - D. Đặt TimeoutInterval bằng DevRTT để đồng bộ với chu kỳ gửi dữ liệu của ứng dụng.
    - *Giải thích:* Đáp án đúng: Đúng: DevRTT tăng làm biên an toàn 4 × DevRTT tăng, nên TimeoutInterval tăng.
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bc2e0050]` `id:7e27f2cc` — Vì sao RTO của TCP phải thích ứng theo EstimatedRTT và DevRTT thay vì cố định, chẳng hạn luôn 1 giây?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bc2e0050]` `id:cc98e4b5` — Hai kết nối TCP cùng có EstimatedRTT bằng 120 ms, nhưng kết nối X có DevRTT bằng 5 ms còn kết nối Y có DevRTT bằng 40 m…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của bc2e0050]` `id:de39b229` — Một kết nối TCP có EstimatedRTT = 200 ms nhưng SampleRTT dao động mạnh, DevRTT = 60 ms. Vì sao RTO được đặt bằng Estima…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch4_t05__p9` (1 đại diện + 2 mở rộng)

**Kịch bản chuẩn xử lý mất gói / đến sai thứ tự:** Giả sử A gửi 4 segment (mỗi segment $200$ byte): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`, bị mất), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). B nhận Seg 1 (byte $101..300$) trả `ACK = 301`; khi nhận Seg 3 ($501..700$) và Seg 4 ($701..900$) trong lúc vẫn thiếu byte $301$, B **lưu đệm cả Seg 3 và Seg 4** và mỗi lần đều gửi lại **Duplicate ACK = 301**. Ngay khi Seg 2 được truyền lại và tới đích, B ghép liền mạch byte $101..900$ và trả thẳng **ACK tích lũy = 901**.

- `[ĐẠI DIỆN]` (id:`687c5b46` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p9`])
  **Câu hỏi:** Máy A gửi lần lượt 4 segment TCP (mỗi segment $200\text{ byte}$): Seg 1 (`Seq=101`), Seg 2 (`Seq=301`), Seg 3 (`Seq=501`), Seg 4 (`Seq=701`). Giả sử chỉ riêng **Seg 2 bị mất**, các segment còn lại đến B bình thường. Giá trị ACK mà B gửi trả lần lượt sau khi nhận **Seg 3**, **Seg 4** và sau khi nhận lại **Seg 2** là gì?
  - A. `ACK = 701`, `ACK = 901` và `ACK = 501`.
  - B. `ACK = 301`, `ACK = 301` và `ACK = 501`.
  - C. `ACK = 501`, `ACK = 701` và `ACK = 901`.
  - D. `ACK = 301`, `ACK = 301` và `ACK = 901`. ✅
  - *Giải thích:* Đáp án đúng: Nhận Seg 1 (101..300) → B chờ 301. Khi Seg 3 và Seg 4 tới sớm, B lưu đệm cả hai và gửi Duplicate ACK = 301. Khi Seg 2 (301..500) tới, dãy byte 101..900 liền mạch nên B gửi ACK tích lũy = 901. | Nhận Seg 1 (101..300) → B chờ 301. Khi Seg 3 và Seg 4 tới sớm, B lưu đệm cả hai và gửi Duplicate ACK = 301. Khi Seg 2 (301..500) tới, dãy byte 101..900 liền mạch nên B gửi ACK tích lũy = 901.
  - `[MỞ RỘNG của 687c5b46]` (id:`0029754c` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p9`])
    **Câu hỏi:** Máy A gửi lần lượt 5 segment TCP (mỗi segment $400\text{ byte}$): Seg 1 (`Seq=2001`), Seg 2 (`Seq=2401`), Seg 3 (`Seq=2801`), Seg 4 (`Seq=3201`), Seg 5 (`Seq=3601`). Giả sử chỉ riêng **Seg 3 bị mất**, các segment còn lại đến B bình thường và được đệm lại. Giá trị ACK mà B gửi trả lần lượt sau khi nhận **Seg 4**, **Seg 5** và sau khi nhận lại **Seg 3** là gì?
    - A. `ACK = 3601`, `ACK = 4001` và `ACK = 3201`.
    - B. `ACK = 2801`, `ACK = 2801` và `ACK = 4001`. ✅
    - C. `ACK = 3201`, `ACK = 3601` và `ACK = 4001`.
    - D. `ACK = 2801`, `ACK = 2801` và `ACK = 3201`.
    - *Giải thích:* Đáp án đúng: Đúng vì ACK tích lũy giữ nguyên tại byte còn thiếu, rồi nhảy qua cả phần đã đệm.
  - `[MỞ RỘNG của 687c5b46]` (id:`e165246b` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p9`])
    **Câu hỏi:** Máy A gửi 4 segment TCP có kích thước khác nhau: Seg 1 (`Seq=5001`, $300\text{ byte}$), Seg 2 (`Seq=5301`, $500\text{ byte}$), Seg 3 (`Seq=5801`, $200\text{ byte}$), Seg 4 (`Seq=6001`, $600\text{ byte}$). Giả sử chỉ riêng **Seg 2 bị mất**, các segment còn lại đến B bình thường và được đệm lại. Giá trị ACK mà B gửi trả lần lượt sau khi nhận **Seg 3**, **Seg 4** và sau khi nhận lại **Seg 2** là gì?
    - A. `ACK = 6001`, `ACK = 6601` và `ACK = 5801`.
    - B. `ACK = 5301`, `ACK = 5301` và `ACK = 5801`.
    - C. `ACK = 5301`, `ACK = 5301` và `ACK = 6601`. ✅
    - D. `ACK = 5801`, `ACK = 6001` và `ACK = 6601`.
    - *Giải thích:* Đáp án đúng: Đúng vì ACK tích lũy đứng yên tại byte thiếu rồi nhảy đến cuối dữ liệu liên tục.

---

## 3.6. TCP: kiểm soát luồng

- **`topic_id`:** `mmt_ch4_t06` · **`topic` (tên chuẩn DB):** `TCP: kiểm soát luồng` · **Blocks:** 13

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t06__f1` (4 đại diện + 10 mở rộng)

**Quy tắc cửa sổ nhận:** $\text{Số byte gửi thêm tối đa} = \text{rwnd} - \text{Số byte đang bay chưa ACK}$.

**Window Scale:** $\text{rwnd thực tế} = \text{Window thô} \times 2^{\text{Shift Count}}$.

**Trần thông lượng không Window Scale:** $\text{Throughput}_{\max}\approx\dfrac{65535\ \text{byte}}{\text{RTT}}$; **cửa sổ tối đa có Window Scale:** $65535\times2^{14}\approx1$ GB.

- `[ĐẠI DIỆN]` (id:`204dca0b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p6`])
  **Câu hỏi:** Vì sao trường Window Size 16 bit gốc hạn chế thông lượng trên đường truyền có tích băng thông–trễ lớn, và cơ chế nào khắc phục?
  - A. Mỗi RTT chỉ có tối đa khoảng 64 KB đang bay; MSS nhỏ hơn giúp tăng cửa sổ lên khoảng 1 GB.
  - B. Mỗi segment chỉ mang tối đa 64 KB dữ liệu; Nagle gom segment để đạt cửa sổ khoảng 1 GB.
  - C. Mỗi ACK chỉ xác nhận tối đa 64 KB dữ liệu; Delayed ACK gộp ACK để đạt khoảng 1 GB.
  - D. Mỗi RTT chỉ có tối đa 64 KB đang bay; Window Scale dịch trái cửa sổ, tối đa khoảng 1 GB. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì $16$ bit chỉ biểu diễn tối đa $65535$ byte, nên Window Scale nhân giá trị này với $2^{\text{Shift Count}}$ để cửa sổ đạt khoảng $1\text{ GB}$.
  - `[MỞ RỘNG của 204dca0b]` (id:`0c31e0f7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p6`])
    **Câu hỏi:** Khi bên nhận thông báo cửa sổ nhận bằng 0 rồi sau đó mở lại nhưng ACK cập nhật bị mất, TCP bên gửi dùng cơ chế nào để tránh bế tắc?
    - A. Gửi lại toàn bộ dữ liệu chưa được ACK sau mỗi RTO cho tới khi nhận được ACK mới từ bên nhận.
    - B. Định kỳ gửi đoạn thăm dò cửa sổ nhỏ để buộc bên nhận trả ACK chứa giá trị rwnd hiện tại. ✅
    - C. Tự tăng cửa sổ gửi theo thuật toán tránh nghẽn cho tới khi bên nhận gửi ACK mở cửa sổ.
    - D. Đóng kết nối bằng RST rồi thiết lập lại kết nối mới để đàm phán lại kích thước cửa sổ.
    - *Giải thích:* Đáp án đúng: Đúng: đoạn thăm dò buộc bên nhận thông báo lại rwnd hiện tại dù ACK mở cửa sổ đã bị mất.
- `[ĐẠI DIỆN]` (id:`6056706d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Máy nhận có bộ đệm TCP `RcvBuffer = 16000` byte. Hiện đang có `5000` byte đã nhận chưa được ứng dụng đọc ra. Trường `rwnd` máy nhận quảng bá về máy gửi bằng bao nhiêu?
  - A. 11000 byte. ✅
  - B. 16000 byte.
  - C. 5000 byte.
  - D. 21000 byte.
  - *Giải thích:* Đáp án đúng: Đúng vì $\text{rwnd}=\text{RcvBuffer}-(\text{LastByteRcvd}-\text{LastByteRead})=16000-5000=11000\text{ byte}$.
  - `[MỞ RỘNG của 6056706d]` (id:`038c7f9f` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bên nhận TCP có bộ đệm nhận dung lượng 10.000 byte, trong đó đang chứa 6.200 byte dữ liệu chưa được đọc. Trước khi gửi ACK, tiến trình ứng dụng đọc ra 1.800 byte. Giá trị rwnd được thông báo trong ACK là bao nhiêu?
    - A. 3.800 byte.
    - B. 4.400 byte.
    - C. 5.600 byte. ✅
    - D. 8.000 byte.
    - *Giải thích:* Đáp án đúng: Đúng: dữ liệu còn lại là 4.400 byte nên rwnd = 10.000 − 4.400 = 5.600 byte.
  - `[MỞ RỘNG của 6056706d]` (id:`04bb866d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Máy nhận có bộ đệm TCP RcvBuffer = 32000 byte. Hiện đang có 9000 byte đã nhận nhưng chưa được ứng dụng đọc ra. Trường rwnd máy nhận quảng bá về máy gửi bằng bao nhiêu?
    - A. 32000 byte.
    - B. 23000 byte. ✅
    - C. 9000 byte.
    - D. 41000 byte.
    - *Giải thích:* Đáp án đúng: Đúng, phần trống còn lại là 32000 - 9000 = 23000 byte.
  - `[MỞ RỘNG của 6056706d]` (id:`40b4d57f` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bên nhận TCP có bộ đệm nhận dung lượng 12.000 byte. Hiện trong bộ đệm có 4.750 byte dữ liệu đã nhận nhưng tiến trình ứng dụng chưa đọc ra. Giá trị rwnd bên nhận thông báo cho bên gửi là bao nhiêu?
    - A. 4.750 byte.
    - B. 7.250 byte. ✅
    - C. 12.000 byte.
    - D. 16.750 byte.
    - *Giải thích:* Đáp án đúng: Đúng: rwnd = 12.000 − 4.750 = 7.250 byte.
  - `[MỞ RỘNG của 6056706d]` (id:`8c838a17` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Máy nhận có đệm nhận 20.000 byte, ban đầu chứa 14.000 byte chưa được ứng dụng đọc. Ứng dụng đọc 6.000 byte và chưa có dữ liệu mới đến; rwnd quảng bá trong ACK tiếp theo là bao nhiêu?
    - A. 6.000 byte, bằng lượng dữ liệu ứng dụng vừa đọc ra.
    - B. 8.000 byte, bằng lượng dữ liệu còn chờ ứng dụng đọc.
    - C. 20.000 byte, bằng toàn bộ kích thước đệm nhận hiện có.
    - D. 12.000 byte, bằng phần đệm trống sau khi ứng dụng đọc. ✅
    - *Giải thích:* Đáp án đúng: Đúng: rwnd = 20.000 − (14.000 − 6.000) = 12.000 byte.
  - `[MỞ RỘNG của 6056706d]` (id:`a883fdb7` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Máy nhận B có đệm nhận 5.000 byte, trong đó 1.000 byte đã nhận nhưng ứng dụng chưa đọc. Giá trị rwnd B quảng bá là bao nhiêu?
    - A. 6.000 byte, bằng kích thước đệm cộng dữ liệu chưa được đọc.
    - B. 4.000 byte, bằng kích thước đệm trừ dữ liệu chưa đọc. ✅
    - C. 1.000 byte, bằng lượng dữ liệu đang chờ ứng dụng đọc khỏi đệm.
    - D. 5.000 byte, bằng toàn bộ kích thước đệm nhận của máy B.
    - *Giải thích:* Đáp án đúng: Đúng. $\text{rwnd}=5.000-1.000=4.000$ byte, là phần đệm nhận còn trống.
  - `[MỞ RỘNG của 6056706d]` (id:`be48d119` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Bên nhận TCP có bộ đệm nhận dung lượng 8.000 byte. Tại thời điểm hiện tại, trong bộ đệm đang có 3.500 byte dữ liệu đã nhận nhưng tiến trình ứng dụng chưa đọc ra. Giá trị rwnd bên nhận gửi về cho bên gửi là bao nhiêu?
    - A. 4.500 byte. ✅
    - B. 3.500 byte.
    - C. 8.000 byte.
    - D. 11.500 byte.
    - *Giải thích:* Đáp án đúng: Đúng. $\text{rwnd}=8.000-3.500=4.500$ byte, tương ứng phần đệm còn trống.
  - `[MỞ RỘNG của 6056706d]` (id:`bfdad2ec` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một kết nối TCP có RcvBuffer ở máy nhận là 64000 byte. Tại thời điểm xét, ứng dụng chưa đọc 21500 byte dữ liệu đã nằm trong bộ đệm nhận. Giá trị rwnd được máy nhận thông báo cho máy gửi là bao nhiêu?
    - A. 21500 byte.
    - B. 85500 byte.
    - C. 64000 byte.
    - D. 42500 byte. ✅
    - *Giải thích:* Đáp án đúng: Đúng, phần trống còn lại là 64000 - 21500 = 42500 byte.
- `[ĐẠI DIỆN]` (id:`a9831932` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Bên gửi có cwnd = 20 byte, nhận ACK = 200 kèm rwnd = 9 byte và đã gửi tới hết byte 202. Nó được gửi tiếp byte nào ngay?
  - A. Byte 203–209, tổng 7 byte; byte 210 phải chờ ACK hoặc cửa sổ mới.
  - B. Byte 203–219, tổng 17 byte; byte 220 phải chờ ACK hoặc cửa sổ mới.
  - C. Không gửi thêm byte nào, vì ACK = 200 đã đóng hoàn toàn cửa sổ gửi.
  - D. Byte 203–208, tổng 6 byte; byte 209 phải chờ ACK hoặc cửa sổ mới. ✅
  - *Giải thích:* Đáp án đúng: Đúng. Bờ phải cửa sổ nhận là 200 + 9 = 209, không gồm byte 209. Đã gửi tới 202 nên còn gửi được 203–208; cwnd 20 byte không phải giới hạn chặt hơn trong tình huống này.
- `[ĐẠI DIỆN]` (id:`f14fa3e5` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Trong kiểm soát luồng TCP, biết `LastByteSent = 6400`, `LastByteAcked = 4400` và bên nhận báo `rwnd = 3500` byte. Bên gửi còn được phép gửi thêm tối đa bao nhiêu byte chưa có ACK?
  - A. 1.500 byte. ✅
  - B. 2.000 byte.
  - C. 3.500 byte.
  - D. 5.500 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Số byte đang bay = 6400 - 4400 = 2000 byte; còn gửi thêm tối đa = rwnd - 2000 = 3500 - 2000 = 1500 byte.
  - `[MỞ RỘNG của f14fa3e5]` (id:`babff4bb` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trong kiểm soát luồng TCP, biết LastByteSent = 9800, LastByteAcked = 6300 và bên nhận báo rwnd = 5200 byte. Bên gửi còn được phép gửi thêm tối đa bao nhiêu byte chưa có ACK?
    - A. 5.200 byte.
    - B. 3.500 byte.
    - C. 8.700 byte.
    - D. 1.700 byte. ✅
    - *Giải thích:* Đáp án đúng: Đúng: 5200 - (9800 - 6300) = 1700 byte.
  - `[MỞ RỘNG của f14fa3e5]` (id:`f824fa20` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p3`])
    **Câu hỏi:** Trong kiểm soát luồng TCP, biết LastByteSent = 12500, LastByteAcked = 8500 và bên nhận báo rwnd = 6000 byte. Bên gửi còn được phép gửi thêm tối đa bao nhiêu byte chưa có ACK?
    - A. 4.000 byte.
    - B. 2.000 byte. ✅
    - C. 6.000 byte.
    - D. 10.000 byte.
    - *Giải thích:* Đáp án đúng: Đúng: 6000 - (12500 - 8500) = 2000 byte.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t06__p1` (5 đại diện + 8 mở rộng)

Kiểm soát luồng (Flow Control) bảo vệ **bộ đệm bên nhận** khỏi bị tràn (khác với Kiểm soát tắc nghẽn bảo vệ mạng trung gian).

- `[ĐẠI DIỆN]` (id:`3d5fb979` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong TCP, biến `rwnd` (Receive Window) được tính toán bởi bên nào và nhằm mục đích chính là gì?
  - A. Do router trung gian tính để chống tắc nghẽn toàn mạng.
  - B. Do bên nhận tính (bằng dung lượng đệm còn trống) để bên gửi không làm tràn bộ đệm nhận. ✅
  - C. Do DNS server cấp để định tuyến nhanh hơn.
  - D. Do tầng Vật lý đặt cố định bằng 1500 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Bên nhận quảng bá dung lượng đệm còn trống qua trường rwnd (byte 15–16) để thực hiện kiểm soát luồng.
  - `[MỞ RỘNG của 3d5fb979]` (id:`9b92e912` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một tiến trình ứng dụng bên nhận đọc dữ liệu chậm hơn tốc độ dữ liệu TCP đến, khiến phần trống trong bộ đệm nhận giảm dần. TCP bên nhận sẽ phản ứng thế nào trong các ACK tiếp theo để bảo vệ bộ đệm của mình?
    - A. Tăng giá trị Window để bên gửi truyền nhanh hơn và giải phóng đệm sớm hơn.
    - B. Giữ Window cố định theo MTU để bên gửi không phải thay đổi tốc độ truyền.
    - C. Quảng bá rwnd nhỏ hơn, buộc bên gửi giới hạn lượng byte chưa được ACK. ✅
    - D. Chuyển rwnd cho router tính lại dựa trên độ tắc nghẽn của các liên kết.
    - *Giải thích:* Đáp án đúng: Đúng vì rwnd nhỏ hơn giới hạn lượng dữ liệu chưa được ACK mà bên gửi được phép truyền tiếp.
- `[ĐẠI DIỆN]` (id:`49134397` · diff:`medium` · type:`scenario_cli` · tier:`tier1` · neo:[`p1`, `p4`])
  **Câu hỏi:** Wireshark hiện [TCP ZeroWindow] trong một kết nối truyền dữ liệu. Điều này cho biết điều gì?
  - A. Bên gửi thông báo cửa sổ nghẽn bằng 0 vì router đã xóa toàn bộ bảng định tuyến trên đường truyền.
  - B. Bên nhận thông báo cửa sổ nhận bằng 0 vì bộ đệm nhận đầy, nên bên gửi phải tạm dừng gửi dữ liệu mới. ✅
  - C. Bên nhận đóng kết nối bằng RST vì cổng dịch vụ đích không còn tiến trình nào đang lắng nghe.
  - D. Bên gửi mất liên kết Ethernet vật lý nên card mạng không thể phát thêm bất kỳ khung nào nữa.
  - *Giải thích:* Đáp án đúng: Đúng: Zero Window là cơ chế kiểm soát luồng: receiver chưa còn chỗ đệm và sẽ báo Window Update khi có chỗ.
- `[ĐẠI DIỆN]` (id:`4c8df1cb` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Khi bộ đệm nhận của bên thu đầy, bên thu gửi ACK báo rwnd = 0 khiến bên gửi tạm dừng truyền. Để tránh tình trạng bế tắc vĩnh viễn nếu gói ACK mở lại cửa sổ (rwnd > 0) sau đó bị mất trên đường truyền, TCP bên gửi làm gì?
  - A. Định kỳ gửi gói thăm dò 1 byte (Zero Window Probe) để kích bên thu báo lại giá trị rwnd hiện tại. ✅
  - B. Tự động hủy kết nối TCP sau đúng 1 lần nhận rwnd = 0.
  - C. Bỏ qua rwnd và cứ gửi tiếp theo kích thước cwnd.
  - D. Chuyển toàn bộ dữ liệu còn lại sang giao thức UDP.
  - *Giải thích:* Đáp án đúng: Đúng: TCP bên gửi dùng Persist Timer định kỳ phát gói thăm dò 1 byte dữ liệu; bên thu bắt buộc phản hồi ACK chứa giá trị rwnd mới nhất.
  - `[MỞ RỘNG của 4c8df1cb]` (id:`b692af3c` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Phía thu liên tục quảng bá cửa sổ mở thêm chỉ 1 byte mỗi lần ứng dụng đọc dữ liệu, khiến phía gửi phát nhiều phân đoạn rất nhỏ. Biện pháp phía thu nào giúp tránh hiện tượng cửa sổ ngớ ngẩn (silly window syndrome) này?
    - A. Quảng bá rwnd bằng 0 vĩnh viễn để phía gửi ngừng truyền cho đến khi ứng dụng kết thúc.
    - B. Tăng gấp đôi rwnd quảng bá so với chỗ trống thật để phía gửi gộp dữ liệu thành đoạn lớn.
    - C. Trì hoãn quảng bá cửa sổ nhỏ cho đến khi trống đủ một MSS hoặc một nửa bộ đệm nhận. ✅
    - D. Yêu cầu phía gửi tắt ACK tích lũy và xác nhận riêng từng byte dữ liệu đã nhận được.
    - *Giải thích:* Đáp án đúng: Đúng: chờ cửa sổ đủ lớn mới quảng bá giúp tránh nhiều phân đoạn nhỏ kém hiệu quả.
  - `[MỞ RỘNG của 4c8df1cb]` (id:`baf0c708` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Ứng dụng phía thu đọc dữ liệu rất chậm khiến bộ đệm nhận dần đầy và rwnd quảng bá trong các ACK giảm dần. TCP phía gửi phải điều chỉnh việc truyền như thế nào để tôn trọng kiểm soát luồng?
    - A. Tăng cwnd lên tương ứng để bù phần rwnd đã giảm, giữ nguyên tốc độ gửi dữ liệu mới.
    - B. Giảm lượng dữ liệu chưa được ACK được phép gửi theo rwnd mới, tạm ngừng gửi khi cửa sổ đầy. ✅
    - C. Gửi lại toàn bộ dữ liệu trong cửa sổ cũ để ép phía thu tăng kích thước bộ đệm nhận.
    - D. Đóng kết nối hiện tại và mở kết nối mới để nhận lại kích thước bộ đệm ban đầu.
    - *Giải thích:* Đáp án đúng: Đúng: phía gửi không được gửi vượt quá không gian bộ đệm mà phía thu còn trống.
- `[ĐẠI DIỆN]` (id:`4cae43fd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
  **Câu hỏi:** Trong TCP, trường Receive Window (rwnd) trong gói ACK do bên nhận gửi về nhằm mục đích chính là gì?
  - A. Thông báo dung lượng đệm nhận còn trống để giới hạn tốc độ gửi, tránh tràn bộ đệm bên nhận. ✅
  - B. Thông báo mức tắc nghẽn tại router trung gian để giới hạn tốc độ gửi, tránh quá tải mạng lõi.
  - C. Thông báo địa chỉ IP mới được cấp cho bên gửi để tiếp tục truyền dữ liệu qua kết nối TCP.
  - D. Thông báo khóa mã hóa dùng cho dữ liệu giao vận để bên gửi mã hóa trước khi truyền đi.
  - *Giải thích:* Đáp án đúng: Đúng vì $\text{rwnd}$ cho biết phần bộ đệm nhận còn trống, giúp bên gửi không gửi vượt quá khả năng tiếp nhận.
  - `[MỞ RỘNG của 4cae43fd]` (id:`dc97d1ff` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`, `t1`])
    **Câu hỏi:** Ứng dụng bên nhận đọc dữ liệu chậm hơn tốc độ dữ liệu đến khiến bộ đệm nhận gần đầy. Bên nhận sẽ quảng bá rwnd như thế nào và bên gửi phải xử lý ra sao?
    - A. Tăng rwnd lên lớn hơn để bên gửi truyền nhanh hơn, giúp giải phóng nhanh bộ đệm nhận đang bị đầy.
    - B. Giữ nguyên rwnd và chỉ dựa vào cwnd để quyết định tốc độ gửi, không quan tâm bộ đệm bên nhận.
    - C. Giảm rwnd về gần 0 để bên gửi tạm dừng gửi dữ liệu mới cho đến khi cửa sổ nhận được mở lại. ✅
    - D. Đặt rwnd bằng kích thước MSS để bên gửi chỉ truyền một phân đoạn rồi đóng kết nối TCP hiện tại.
    - *Giải thích:* Đáp án đúng: Đúng, rwnd giảm về gần 0 báo hiệu bên gửi phải dừng gửi để tránh tràn bộ đệm nhận.
- `[ĐẠI DIỆN]` (id:`6949133f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Khác biệt căn bản giữa kiểm soát luồng và kiểm soát tắc nghẽn trong TCP là gì?
  - A. Kiểm soát luồng do router quảng bá trong IP; kiểm soát tắc nghẽn do ứng dụng nhận quảng bá.
  - B. UDP triển khai cả hai cơ chế mạnh hơn TCP vì datagram không cần thiết lập kết nối trước.
  - C. Kiểm soát luồng tránh tràn đệm nhận bằng rwnd; kiểm soát tắc nghẽn tránh quá tải mạng bằng cwnd. ✅
  - D. Kiểm soát luồng tránh quá tải mạng bằng cwnd; kiểm soát tắc nghẽn tránh tràn đệm nhận bằng rwnd.
  - *Giải thích:* Đáp án đúng: Đúng. rwnd bảo vệ bên nhận, cwnd bảo vệ đường truyền và các hàng đợi trung gian. Bên gửi bị giới hạn bởi giá trị nhỏ hơn giữa hai cửa sổ.
  - `[MỞ RỘNG của 6949133f]` (id:`4540c76c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một ứng dụng nhận đọc dữ liệu rất chậm khiến đệm nhận gần đầy, trong khi đường truyền giữa hai máy vẫn còn trống và không có gói tin bị mất. Bên gửi TCP phải giảm lượng dữ liệu chưa được ACK đang lưu hành. Cơ chế nào trực tiếp gây ra việc giảm này?
    - A. Kiểm soát tắc nghẽn, vì bên gửi giảm cwnd khi phát hiện hàng đợi tại các router trên đường truyền đang bị quá tải.
    - B. Kiểm soát luồng, vì bên nhận quảng bá rwnd nhỏ để ngăn bên gửi làm tràn bộ đệm nhận của nó. ✅
    - C. Kiểm soát lỗi, vì bên gửi giảm tốc độ truyền khi checksum phát hiện nhiều đoạn dữ liệu đến bị hỏng trên đường truyền.
    - D. Thiết lập kết nối, vì bên gửi phải chờ quá trình bắt tay ba bước hoàn tất trước khi tiếp tục gửi dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng: rwnd phản ánh dung lượng đệm nhận còn trống và là cơ chế của kiểm soát luồng.
  - `[MỞ RỘNG của 6949133f]` (id:`b4acc699` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một bên gửi TCP truyền dữ liệu qua mạng không hề tắc nghẽn, nhưng ứng dụng ở bên nhận đọc dữ liệu rất chậm khiến bộ đệm nhận đầy dần và ACK quảng bá rwnd = 0, buộc bên gửi tạm dừng gửi dữ liệu mới. Hiện tượng này phản ánh cơ chế nào?
    - A. Điều khiển tắc nghẽn buộc bên gửi giảm cwnd vì các router trung gian sắp quá tải hàng đợi.
    - B. Điều khiển lỗi buộc bên gửi truyền lại toàn bộ cửa sổ vì checksum của các segment đều sai.
    - C. Điều khiển luồng buộc bên gửi tôn trọng rwnd để tránh làm tràn bộ đệm của bên nhận. ✅
    - D. Điều khiển kết nối buộc hai bên đóng phiên TCP vì bên nhận không còn cổng trống để dùng.
    - *Giải thích:* Đáp án đúng: Đúng, rwnd = 0 cho biết bộ đệm nhận đã đầy nên bên gửi phải tạm dừng.
  - `[MỞ RỘNG của 6949133f]` (id:`b87e5f69` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một máy chủ gửi file qua TCP tới máy khách có ứng dụng đọc dữ liệu rất chậm. Đường mạng không mất gói và cwnd của bên gửi vẫn lớn, nhưng rwnd do bên nhận quảng bá giảm dần về 0. Vì sao bên gửi vẫn phải tạm dừng gửi dữ liệu mới?
    - A. Vì router trên đường truyền đã ép cwnd của bên gửi về 0 để bảo vệ bộ đệm nhận của máy khách.
    - B. Vì trường Window trong TCP header do ứng dụng gửi tự đặt, nên nó luôn khóa tốc độ truyền về 0.
    - C. Vì lượng dữ liệu chưa được xác nhận bị giới hạn bởi min(rwnd, cwnd), nên rwnd bằng 0 sẽ chặn gửi. ✅
    - D. Vì kiểm soát tắc nghẽn yêu cầu đóng kết nối ngay khi bộ đệm nhận đầy, dù mạng không hề bị nghẽn.
    - *Giải thích:* Đáp án đúng: Đúng vì giới hạn gửi hiệu dụng là min(rwnd, cwnd); rwnd bằng 0 nghĩa là đệm nhận không còn chỗ trống.
  - `[MỞ RỘNG của 6949133f]` (id:`eedd90b2` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Sự khác biệt cơ bản giữa Điều khiển luồng (Flow Control) và Điều khiển tắc nghẽn (Congestion Control) trong TCP là gì?
    - A. Flow Control bảo vệ bộ đệm của bên nhận (dùng rwnd); Congestion Control tránh làm quá tải mạng/router trung gian (dùng cwnd). ✅
    - B. Flow Control chạy ở tầng mạng; Congestion Control chạy ở tầng vật lý.
    - C. Flow Control dùng cho UDP; Congestion Control dùng cho HTTP.
    - D. Hai khái niệm là một, đều chỉ điều chỉnh tốc độ theo rwnd.
    - *Giải thích:* Đáp án đúng: Đúng: Flow Control điều tiết giữa 2 đầu mút gửi–nhận (rwnd), còn Congestion Control điều tiết theo sức chứa của các liên kết/router trong mạng (cwnd).

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t06__t1` (1 đại diện + 1 mở rộng)

Nhầm lẫn mục đích của Kiểm soát luồng (bảo vệ máy nhận qua `rwnd`) với Kiểm soát tắc nghẽn (bảo vệ mạng lõi qua `cwnd`).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:4cae43fd` — Trong TCP, trường Receive Window (rwnd) trong gói ACK do bên nhận gửi về nhằm mục đích chính là gì?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 4cae43fd]` `id:dc97d1ff` — Ứng dụng bên nhận đọc dữ liệu chậm hơn tốc độ dữ liệu đến khiến bộ đệm nhận gần đầy. Bên nhận sẽ quảng bá rwnd như thế…

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t06__p2` (1 đại diện + 7 mở rộng)

Bên nhận quảng bá dung lượng bộ đệm còn trống trong trường `rwnd` (Receive Window / Advertised Window) ở mọi TCP header gửi về: $\text{rwnd} = \text{RcvBuffer} - (\text{LastByteRcvd} - \text{LastByteRead})$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:6056706d` — Máy nhận có bộ đệm TCP `RcvBuffer = 16000` byte. Hiện đang có `5000` byte đã nhận chưa được ứng dụng đọc ra. Trường `rw…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:038c7f9f` — Bên nhận TCP có bộ đệm nhận dung lượng 10.000 byte, trong đó đang chứa 6.200 byte dữ liệu chưa được đọc. Trước khi gửi…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:04bb866d` — Máy nhận có bộ đệm TCP RcvBuffer = 32000 byte. Hiện đang có 9000 byte đã nhận nhưng chưa được ứng dụng đọc ra. Trường r…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:40b4d57f` — Bên nhận TCP có bộ đệm nhận dung lượng 12.000 byte. Hiện trong bộ đệm có 4.750 byte dữ liệu đã nhận nhưng tiến trình ứn…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:8c838a17` — Máy nhận có đệm nhận 20.000 byte, ban đầu chứa 14.000 byte chưa được ứng dụng đọc. Ứng dụng đọc 6.000 byte và chưa có d…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:a883fdb7` — Máy nhận B có đệm nhận 5.000 byte, trong đó 1.000 byte đã nhận nhưng ứng dụng chưa đọc. Giá trị rwnd B quảng bá là bao…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:be48d119` — Bên nhận TCP có bộ đệm nhận dung lượng 8.000 byte. Tại thời điểm hiện tại, trong bộ đệm đang có 3.500 byte dữ liệu đã n…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 6056706d]` `id:bfdad2ec` — Một kết nối TCP có RcvBuffer ở máy nhận là 64000 byte. Tại thời điểm xét, ứng dụng chưa đọc 21500 byte dữ liệu đã nằm t…

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t06__t2` (1 đại diện + 2 mở rộng)

Quên cơ chế Zero Window Probe (Persist Timer): khi `rwnd = 0`, bên gửi không được im lặng vô thời hạn mà vẫn thăm dò 1 byte định kỳ để không bị deadlock.

- `[ĐẠI DIỆN]` (id:`6f85fa44` · diff:`hard` · type:`theory` · tier:`tier3` · neo:[`p4`, `t2`])
  **Câu hỏi:** Khi rwnd = 0 và gói Window Update mở lại cửa sổ bị mất, TCP tránh bế tắc bằng cơ chế nào?
  - A. Persist timer hết hạn thì gửi FIN để đóng kết nối và mở lại bằng bắt tay ba bước.
  - B. Bên nhận gửi lại Window Update mỗi RTT cho tới khi bên gửi xác nhận bằng RST.
  - C. Bên gửi phát quảng bá toàn bộ dữ liệu trên LAN để tìm lại địa chỉ của bên nhận.
  - D. Persist timer hết hạn thì gửi Zero-Window Probe để buộc trả ACK kèm rwnd mới nhất. ✅
  - *Giải thích:* Đáp án đúng: Đúng. Khi persist timer hết hạn, bên gửi gửi Zero-Window Probe, thường là 1 byte, để buộc bên nhận trả ACK kèm giá trị rwnd mới nhất.
  - `[MỞ RỘNG của 6f85fa44]` (id:`8607ee9e` · diff:`hard` · type:`theory` · tier:`tier3` · neo:[`p4`, `t2`])
    **Câu hỏi:** Bên gửi đã phát một Zero-Window Probe nhưng ACK phản hồi vẫn quảng bá rwnd = 0. Hành vi đúng tiếp theo của TCP bên gửi là gì?
    - A. Tăng gấp đôi cửa sổ gửi và truyền tiếp vì ACK chứng tỏ đường truyền còn hoạt động.
    - B. Gửi FIN để kết thúc kết nối vì rwnd bằng 0 đồng nghĩa ứng dụng nhận đã đóng.
    - C. Tiếp tục chờ với persist timer và thăm dò lại sau khoảng chờ tăng dần kiểu backoff. ✅
    - D. Xóa toàn bộ dữ liệu chưa gửi trong hàng đợi để giải phóng bộ đệm phía bên gửi.
    - *Giải thích:* Đáp án đúng: Đúng: bên gửi tiếp tục chờ và probe lại với persist timer có backoff.
  - `[MỞ RỘNG của 6f85fa44]` (id:`8f1c6a9d` · diff:`hard` · type:`theory` · tier:`tier3` · neo:[`p4`, `t2`])
    **Câu hỏi:** Ứng dụng nhận dừng đọc dữ liệu khiến bộ đệm đầy và rwnd quảng bá bằng 0, trong khi bên gửi vẫn còn dữ liệu chờ. TCP bên gửi xử lý trạng thái này thế nào để không phải chờ vô hạn?
    - A. Đóng kết nối ngay bằng RST rồi thiết lập lại để bộ đệm nhận được cấp phát mới.
    - B. Định kỳ gửi đoạn thăm dò nhỏ để kích thích ACK chứa rwnd hiện tại của bên nhận. ✅
    - C. Tiếp tục gửi toàn bộ dữ liệu theo cwnd vì kiểm soát nghẽn quan trọng hơn rwnd.
    - D. Chuyển dữ liệu sang UDP cho đến khi ứng dụng nhận bắt đầu đọc lại bộ đệm.
    - *Giải thích:* Đáp án đúng: Đúng: probe định kỳ giúp bên gửi nhận ACK chứa rwnd cập nhật từ bên nhận.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t06__p3` (3 đại diện + 2 mở rộng)

Bên gửi phải duy trì lượng dữ liệu đang bay chưa được ACK thỏa mãn: $\text{LastByteSent} - \text{LastByteAcked} \le \text{rwnd}$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:a9831932` — Bên gửi có cwnd = 20 byte, nhận ACK = 200 kèm rwnd = 9 byte và đã gửi tới hết byte 202. Nó được gửi tiếp byte nào ngay?
- `[ĐẠI DIỆN]` (id:`bc7405fc` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p3`, `p1`])
  **Câu hỏi:** Tại một thời điểm, bên gửi TCP có LastByteSent = 5.000 và LastByteAcked = 3.200. Biết cửa sổ nhận của bên kia là rwnd = 2.500 byte và cửa sổ tắc nghẽn là cwnd = 3.000 byte. Bên gửi có thể phát tiếp tối đa bao nhiêu byte nữa mà chưa cần nhận thêm ACK?
  - A. 700 byte. ✅
  - B. 2.500 byte.
  - C. 1.200 byte.
  - D. 1.800 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Cửa sổ hiệu dụng = min(rwnd, cwnd) = min(2.500, 3.000) = 2.500 byte. Lượng dữ liệu đang bay chưa có ACK = 5.000 − 3.200 = 1.800 byte. Được gửi thêm tối đa = 2.500 − 1.800 = 700 byte.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f14fa3e5` — Trong kiểm soát luồng TCP, biết `LastByteSent = 6400`, `LastByteAcked = 4400` và bên nhận báo `rwnd = 3500` byte. Bên g…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f14fa3e5]` `id:babff4bb` — Trong kiểm soát luồng TCP, biết LastByteSent = 9800, LastByteAcked = 6300 và bên nhận báo rwnd = 5200 byte. Bên gửi còn…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f14fa3e5]` `id:f824fa20` — Trong kiểm soát luồng TCP, biết LastByteSent = 12500, LastByteAcked = 8500 và bên nhận báo rwnd = 6000 byte. Bên gửi cò…

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t06__t3` (1 đại diện + 2 mở rộng)

Đảo vai trò Nagle và Clark: Nagle gom dữ liệu nhỏ ở phía gửi, còn Clark trì hoãn quảng bá khoảng trống nhỏ ở phía nhận.

- `[ĐẠI DIỆN]` (id:`0047da78` · diff:`hard` · type:`theory` · tier:`tier3` · neo:[`p5`, `t3`])
  **Câu hỏi:** Hai biện pháp kinh điển chống Silly Window Syndrome ở bên gửi và bên nhận lần lượt là gì?
  - A. Bên gửi giảm MSS xuống 1 byte; bên nhận quảng bá rwnd bằng 1 byte sau mỗi lần đọc.
  - B. Bên gửi dùng Nagle để gom gói nhỏ; bên nhận dùng Clark, chỉ mở cửa sổ khi đủ lớn. ✅
  - C. Bên gửi dùng Clark để gom dữ liệu nhỏ; bên nhận dùng Nagle, chỉ mở cửa sổ khi đủ lớn.
  - D. Bên gửi bật URG cho dữ liệu nhỏ; bên nhận bật PSH để giao từng byte lên ứng dụng.
  - *Giải thích:* Đáp án đúng: Đúng vì Nagle ở bên gửi gom dữ liệu nhỏ thành segment lớn hơn, còn giải pháp Clark ở bên nhận chỉ quảng bá cửa sổ khi đã đủ lớn.
  - `[MỞ RỘNG của 0047da78]` (id:`0252fa38` · diff:`hard` · type:`theory` · tier:`tier3` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một ứng dụng ghi dữ liệu từng byte, trong khi ứng dụng nhận đọc chậm và thường xuyên giải phóng vài byte bộ đệm. Cách phối hợp nào giúp tránh Silly Window Syndrome?
    - A. Bên gửi truyền ngay từng byte nhỏ; bên nhận quảng bá cửa sổ ngay mỗi khi giải phóng được một byte.
    - B. Bên gửi dùng Nagle để gom dữ liệu nhỏ; bên nhận dùng Clark để trì hoãn mở cửa sổ đến khi đủ lớn. ✅
    - C. Bên gửi dùng Clark để gom dữ liệu nhỏ; bên nhận dùng Nagle để trì hoãn mở cửa sổ đến khi đủ lớn.
    - D. Bên gửi tăng kích thước cửa sổ gửi; bên nhận giảm kích thước bộ đệm để buộc ứng dụng đọc nhanh hơn.
    - *Giải thích:* Đáp án đúng: Đúng: Nagle gom dữ liệu ở bên gửi, Clark trì hoãn quảng bá cửa sổ nhỏ ở bên nhận.
  - `[MỞ RỘNG của 0047da78]` (id:`51c15cda` · diff:`hard` · type:`theory` · tier:`tier3` · neo:[`p5`, `t3`])
    **Câu hỏi:** Bộ đệm nhận có dung lượng 4096 byte, ứng dụng nhận vừa đọc 100 byte. Bên gửi vẫn còn dữ liệu chưa được ACK, ứng dụng gửi ghi thêm 50 byte. Hành vi nào phù hợp với Clark và Nagle?
    - A. Bên nhận quảng bá ngay thêm 100 byte; bên gửi truyền ngay phân đoạn chứa 50 byte dữ liệu mới.
    - B. Bên nhận chờ cửa sổ trống đạt ít nhất 50 byte; bên gửi chờ bộ đệm nhận trống hoàn toàn mới truyền.
    - C. Bên nhận chưa quảng bá thêm 100 byte mà chờ cửa sổ đủ lớn; bên gửi gom 50 byte chờ ACK hoặc đủ một MSS. ✅
    - D. Bên nhận đóng cửa sổ cho đến khi ứng dụng đọc hết dữ liệu; bên gửi hủy dữ liệu chưa ACK để truyền dữ liệu mới.
    - *Giải thích:* Đáp án đúng: Đúng: Clark tránh cửa sổ nhỏ, Nagle tránh phân đoạn nhỏ khi còn dữ liệu chưa ACK.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t06__p4` (2 đại diện + 2 mở rộng)

Khi bên nhận báo `rwnd = 0`, bên gửi dừng gửi dữ liệu nhưng vẫn định kỳ gửi gói thăm dò 1 byte (Persist Timer / Zero Window Probe) để tránh bế tắc (deadlock) nếu gói cập nhật mở lại cửa sổ bị mất. Thuật toán Nagle và giải pháp Clark khắc phục hội chứng cửa sổ ngớ ngẩn (Silly Window Syndrome).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:49134397` — Wireshark hiện [TCP ZeroWindow] trong một kết nối truyền dữ liệu. Điều này cho biết điều gì?
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:6f85fa44` — Khi rwnd = 0 và gói Window Update mở lại cửa sổ bị mất, TCP tránh bế tắc bằng cơ chế nào?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 6f85fa44]` `id:8607ee9e` — Bên gửi đã phát một Zero-Window Probe nhưng ACK phản hồi vẫn quảng bá rwnd = 0. Hành vi đúng tiếp theo của TCP bên gửi…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 6f85fa44]` `id:8f1c6a9d` — Ứng dụng nhận dừng đọc dữ liệu khiến bộ đệm đầy và rwnd quảng bá bằng 0, trong khi bên gửi vẫn còn dữ liệu chờ. TCP bên…

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t06__t4` (1 đại diện + 2 mở rộng)

$65535$ byte là lượng tối đa đang bay trong một RTT khi chưa có Window Scale, không phải giới hạn $64$ KB mỗi giây.

- `[ĐẠI DIỆN]` (id:`5debaadd` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** Một kết nối TCP **không sử dụng tùy chọn Window Scale** (trường Window 16-bit tối đa $65\,535\text{ byte}$) chạy trên đường truyền có $\text{RTT} = 100\text{ ms}$. Thông lượng tối đa về mặt lý thuyết của kết nối này bị giới hạn xấp xỉ ở mức nào?
  - A. Khoảng $64\text{ KB/s}$ ($\approx 512\text{ kbps}$), vì trường Window 16-bit giới hạn tốc độ gửi tối đa 64 KB mỗi giây.
  - B. Khoảng $655\text{ KB/s}$ ($\approx 5{,}24\text{ Mbps}$), vì $65\,535\text{ byte}$ là lượng dữ liệu tối đa đang bay trong 1 RTT. ✅
  - C. Khoảng $6{,}55\text{ MB/s}$ ($\approx 52{,}4\text{ Mbps}$), vì mỗi segment TCP dài tối đa $65\,535\text{ byte}$.
  - D. Không bị giới hạn bởi RTT miễn là băng thông vật lý của cáp quang đạt trên $1\text{ Gbps}$.
  - *Giải thích:* Đáp án đúng: 65.535 byte là giới hạn lượng dữ liệu chưa ACK trên mỗi RTT (không phải mỗi giây). Do đó Throughput tối đa $\approx 65\,535 / 0{,}1\text{ s} \approx 655\text{ KB/s} \approx 5{,}24\text{ Mbps}$. | 65.535 byte là giới hạn lượng dữ liệu chưa ACK trên mỗi RTT (không phải mỗi giây). Do đó Throughput tối đa $\approx 65\,535 / 0{,}1\text{ s} \approx 655\text{ KB/s} \approx 5{,}24\text{ Mbps}$.
  - `[MỞ RỘNG của 5debaadd]` (id:`230b6538` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một kết nối TCP không sử dụng tùy chọn Window Scale, bên nhận quảng bá cửa sổ nhận $\text{rwnd}=32\,768\text{ byte}$, đường truyền có $\text{RTT}=40\text{ ms}$ và băng thông $100\text{ Mbps}$. Giả sử cửa sổ nghẽn đủ lớn, thông lượng tối đa bị giới hạn bởi kiểm soát luồng xấp xỉ bằng bao nhiêu?
    - A. Khoảng $409{,}6\text{ KB/s}$ ($\approx 3{,}28\text{ Mbps}$), vì chỉ một nửa cửa sổ nhận được phép đang bay trong một RTT.
    - B. Khoảng $819{,}2\text{ KB/s}$ ($\approx 6{,}55\text{ Mbps}$), vì toàn bộ cửa sổ nhận được phép đang bay trong một RTT. ✅
    - C. Khoảng $1\,638{,}4\text{ KB/s}$ ($\approx 13{,}11\text{ Mbps}$), vì cửa sổ nhận được làm mới hai lần trong một RTT.
    - D. Khoảng $12\,500\text{ KB/s}$ ($\approx 100\text{ Mbps}$), vì băng thông đường truyền quyết định thông lượng của kết nối.
    - *Giải thích:* Đáp án đúng: Đúng: bên gửi có thể gửi tối đa $32\,768\text{ byte}$ rồi phải chờ ACK trong một RTT.
  - `[MỞ RỘNG của 5debaadd]` (id:`95cfd497` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một kết nối TCP có cửa sổ nhận được quảng bá là $\text{rwnd}=12\,288\text{ byte}$, chạy trên đường truyền có $\text{RTT}=30\text{ ms}$ và băng thông $50\text{ Mbps}$. Giả sử cửa sổ nghẽn không phải yếu tố giới hạn, thông lượng tối đa do kiểm soát luồng áp đặt xấp xỉ bằng bao nhiêu?
    - A. Khoảng $122{,}88\text{ KB/s}$ ($\approx 0{,}98\text{ Mbps}$), vì cửa sổ nhận chỉ được sử dụng một lần sau mỗi $100\text{ ms}$.
    - B. Khoảng $6\,250\text{ KB/s}$ ($\approx 50\text{ Mbps}$), vì băng thông vật lý của đường truyền là giới hạn duy nhất.
    - C. Khoảng $409{,}6\text{ KB/s}$ ($\approx 3{,}28\text{ Mbps}$), vì tối đa một cửa sổ nhận được gửi trong một RTT. ✅
    - D. Khoảng $819{,}2\text{ KB/s}$ ($\approx 6{,}55\text{ Mbps}$), vì thời gian chờ ACK chỉ bằng một nửa RTT của đường truyền.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi RTT, bên gửi chỉ có thể đưa tối đa $12\,288\text{ byte}$ chưa được ACK vào mạng.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch4_t06__p5` (1 đại diện + 2 mở rộng)

**Nagle (phía gửi) và Clark (phía nhận) chống Silly Window Syndrome:** Nagle gửi ngay segment nhỏ đầu tiên, sau đó gom các dữ liệu nhỏ tiếp theo trong bộ đệm gửi cho đến khi nhận được ACK hoặc tích đủ một `MSS`, tránh phát nhiều segment vụn. Ngược lại, Clark không quảng bá ngay mỗi khoảng trống nhỏ vừa giải phóng; bên nhận chờ đến khi có thể mở cửa sổ ít nhất một `MSS` hoặc khoảng một nửa `RcvBuffer` rồi mới gửi cập nhật cửa sổ.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:0047da78` — Hai biện pháp kinh điển chống Silly Window Syndrome ở bên gửi và bên nhận lần lượt là gì?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 0047da78]` `id:0252fa38` — Một ứng dụng ghi dữ liệu từng byte, trong khi ứng dụng nhận đọc chậm và thường xuyên giải phóng vài byte bộ đệm. Cách p…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 0047da78]` `id:51c15cda` — Bộ đệm nhận có dung lượng 4096 byte, ứng dụng nhận vừa đọc 100 byte. Bên gửi vẫn còn dữ liệu chưa được ACK, ứng dụng gử…

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t06__t5` (1 đại diện + 1 mở rộng)

Không kết luận cửa sổ bị thu nhỏ chỉ vì `rwnd` giảm; phải kiểm tra bờ phải $\text{ACK}+\text{rwnd}$ có dịch lùi hay không.

- `[ĐẠI DIỆN]` (id:`89c6498d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t5`])
  **Câu hỏi:** Hành vi nào của bên nhận TCP cần tránh khi quảng bá cửa sổ nhận?
  - A. Quảng bá rwnd bằng 0 khi đệm nhận đầy, rồi quảng bá giá trị dương khi có chỗ trống.
  - B. Thu nhỏ cửa sổ bằng cách dịch bờ phải lùi trái, thu hồi các byte đã cấp phép gửi trước đó. ✅
  - C. Mở rộng cửa sổ bằng cách dịch bờ phải sang phải khi ứng dụng đọc dữ liệu khỏi đệm nhận.
  - D. Đóng dần cửa sổ khi ACK tiến lên nhưng ứng dụng chưa đọc kịp dữ liệu trong đệm nhận.
  - *Giải thích:* Đáp án đúng: Đúng. Dịch bờ phải lùi trái là thu hồi quyền gửi các byte đã được cấp phép, có thể khiến dữ liệu bên gửi đã truyền không còn chỗ trong đệm nhận.
  - `[MỞ RỘNG của 89c6498d]` (id:`09450abb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t5`])
    **Câu hỏi:** Bên nhận TCP đã gửi ACK = 5000 với rwnd = 2000 byte, tức bờ phải cửa sổ ở byte 7000. Quảng bá tiếp theo nào vi phạm nguyên tắc không thu hồi phần cửa sổ đã cấp cho bên gửi?
    - A. Gửi ACK = 6000 và rwnd = 1000 byte, giữ nguyên bờ phải cửa sổ tại byte 7000.
    - B. Gửi ACK = 6000 và rwnd = 500 byte, đưa bờ phải cửa sổ lùi về byte 6500. ✅
    - C. Gửi ACK = 6000 và rwnd = 1500 byte, đưa bờ phải cửa sổ tiến tới byte 7500.
    - D. Gửi ACK = 5500 và rwnd = 1500 byte, giữ nguyên bờ phải cửa sổ tại byte 7000.
    - *Giải thích:* Đáp án đúng: Bờ phải lùi từ 7000 về 6500 nên đây là hành vi bị cấm.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch4_t06__p6` (1 đại diện + 1 mở rộng)

**Giới hạn trường Window 16 bit:** Không có Window Scale, giá trị quảng bá tối đa là $2^{16}-1=65535$ byte, tức khoảng $64$ KB dữ liệu chưa ACK được phép đang bay trong mỗi RTT, nên thông lượng bị chặn ở khoảng $65535/\text{RTT}$ byte/s dù băng thông đường truyền còn lớn. Tùy chọn Window Scale thương lượng khi thiết lập kết nối dùng Shift Count tối đa $14$, cho cửa sổ hiệu dụng tối đa $65535\times2^{14}=1073725440$ byte, khoảng $1$ GB.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:204dca0b` — Vì sao trường Window Size 16 bit gốc hạn chế thông lượng trên đường truyền có tích băng thông–trễ lớn, và cơ chế nào kh…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 204dca0b]` `id:0c31e0f7` — Khi bên nhận thông báo cửa sổ nhận bằng 0 rồi sau đó mở lại nhưng ACK cập nhật bị mất, TCP bên gửi dùng cơ chế nào để t…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch4_t06__p7` (1 đại diện + 1 mở rộng)

**Không được thu nhỏ cửa sổ đã quảng bá:** Bờ phải của cửa sổ nhận là $\text{ACK lũy tích}+\text{rwnd}$; các byte nằm trước bờ phải này đã được cấp phép cho bên gửi. Bên nhận không được dịch bờ phải lùi sang trái trong quảng bá sau, kể cả khi bộ đệm trở nên chật hơn, vì bên gửi có thể đã truyền các byte thuộc phần bị thu hồi. Giá trị `rwnd` có thể giảm khi ACK tăng tương ứng, miễn là bờ phải không lùi.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:89c6498d` — Hành vi nào của bên nhận TCP cần tránh khi quảng bá cửa sổ nhận?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 89c6498d]` `id:09450abb` — Bên nhận TCP đã gửi ACK = 5000 với rwnd = 2000 byte, tức bờ phải cửa sổ ở byte 7000. Quảng bá tiếp theo nào vi phạm ngu…

---

## 3.7. Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS

- **`topic_id`:** `mmt_ch4_t07` · **`topic` (tên chuẩn DB):** `Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS` · **Blocks:** 11

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch4_t07__f1` (1 đại diện + 2 mở rộng)

| Sự kiện tắc nghẽn TCP | `ssthresh` mới | `cwnd` mới (TCP Tahoe) | `cwnd` mới (TCP Reno) |
| --- | --- | --- | --- |
| **Hết giờ (Timeout)** | $\text{cwnd}/2$ | $1\text{ MSS}$ (Slow Start) | $1\text{ MSS}$ (Slow Start) |
| **3 Duplicate ACKs** | $\text{cwnd}/2$ | $1\text{ MSS}$ (Slow Start) | `ssthresh` (Fast Recovery) |

| Giao thức | Thành phần cốt lõi cần nhớ | Điểm phân biệt với TCP |
| --- | --- | --- |
| **SCTP** | General Header `12 B` (`Verification Tag`, `CRC-32`); `TSN` (truyền) vs `SI/SSN` (luồng) | Bắt tay **4 bước** (`COOKIE`); đóng **3 bước** (**không** half-close) |
| **SSL/TLS** | 4 giao thức con: `Handshake`, `ChangeCipherSpec`, `Alert`, `Record` | Phân biệt **Session** (lưu Master Secret) vs **Connection** |

**Cửa sổ gửi hiệu dụng:** $W_{eff} = \min(\text{cwnd}, \text{rwnd})$.

- `[ĐẠI DIỆN]` (id:`1bbd9418` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Một kết nối **TCP Reno** ($\text{MSS} = 1\text{ KB}$) đang có $\text{cwnd} = 20\text{ KB}$ thì xảy ra **Timeout** (hết giờ RTO). Giá trị `ssthresh` mới và `cwnd` mới ngay sau sự kiện Timeout lần lượt là bao nhiêu?
  - A. $\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (vào Fast Recovery).
  - B. $\text{ssthresh} = 20\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (giữ Congestion Avoidance).
  - C. $\text{ssthresh} = 10\text{ KB}$ và $\text{cwnd} = 1\text{ KB}$ (quay lại Slow Start). ✅
  - D. $\text{ssthresh} = 1\text{ KB}$ và $\text{cwnd} = 10\text{ KB}$ (quay lại Slow Start).
  - *Giải thích:* Đáp án đúng: Khi gặp Timeout, cả TCP Tahoe và TCP Reno đều xử lý giống nhau: đặt $\text{ssthresh} = \text{cwnd}/2 = 10\text{ KB}$ và kéo $\text{cwnd} = 1\text{ MSS} = 1\text{ KB}$ quay lại Slow Start. | Khi gặp Timeout, cả TCP Tahoe và TCP Reno đều xử lý giống nhau: đặt $\text{ssthresh} = \text{cwnd}/2 = 10\text{ KB}$ và kéo $\text{cwnd} = 1\text{ MSS} = 1\text{ KB}$ quay lại Slow Start.
  - `[MỞ RỘNG của 1bbd9418]` (id:`61631411` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một kết nối **TCP Reno** có $\text{MSS} = 1500\text{ byte}$ và $\text{cwnd} = 24\text{ MSS}$ thì xảy ra **Timeout** (hết giờ RTO). Giá trị `ssthresh` mới và `cwnd` mới, tính theo byte, ngay sau sự kiện lần lượt là bao nhiêu?
    - A. $\text{ssthresh} = 18000\text{ byte}$ và $\text{cwnd} = 18000\text{ byte}$ (vào Fast Recovery).
    - B. $\text{ssthresh} = 18000\text{ byte}$ và $\text{cwnd} = 1500\text{ byte}$ (quay lại Slow Start). ✅
    - C. $\text{ssthresh} = 36000\text{ byte}$ và $\text{cwnd} = 18000\text{ byte}$ (giữ Congestion Avoidance).
    - D. $\text{ssthresh} = 1500\text{ byte}$ và $\text{cwnd} = 18000\text{ byte}$ (quay lại Slow Start).
    - *Giải thích:* Đáp án đúng: Đúng: `ssthresh` giảm một nửa và `cwnd` reset về $1\text{ MSS}$.
  - `[MỞ RỘNG của 1bbd9418]` (id:`ab7d4851` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một kết nối **TCP Reno** ($\text{MSS} = 2\text{ KB}$) đang có $\text{cwnd} = 36\text{ KB}$ thì xảy ra **Timeout** (hết giờ RTO), không phải 3 ACK trùng. Giá trị `ssthresh` mới và `cwnd` mới ngay sau sự kiện lần lượt là bao nhiêu?
    - A. $\text{ssthresh} = 18\text{ KB}$ và $\text{cwnd} = 18\text{ KB}$ (vào Fast Recovery).
    - B. $\text{ssthresh} = 36\text{ KB}$ và $\text{cwnd} = 18\text{ KB}$ (giữ Congestion Avoidance).
    - C. $\text{ssthresh} = 18\text{ KB}$ và $\text{cwnd} = 2\text{ KB}$ (quay lại Slow Start). ✅
    - D. $\text{ssthresh} = 2\text{ KB}$ và $\text{cwnd} = 18\text{ KB}$ (quay lại Slow Start).
    - *Giải thích:* Đáp án đúng: Đúng: `ssthresh` giảm một nửa và `cwnd` reset về $1\text{ MSS}$.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch4_t07__p1` (2 đại diện + 0 mở rộng)

**Kiểm soát tắc nghẽn TCP (MMT.pdf Mục 6.5, tr. 286):** Bảo vệ mạng trung gian khỏi quá tải bằng biến cửa sổ tắc nghẽn `cwnd`. Cửa sổ gửi hiệu dụng của bên gửi luôn thỏa mãn $W_{eff} = \min(\text{cwnd}, \text{rwnd})$.

- `[ĐẠI DIỆN]` (id:`060b0f5c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong một kết nối TCP, cửa sổ tắc nghẽn $\text{cwnd} = 4000\text{ byte}$, cửa sổ nhận $\text{rwnd} = 5000\text{ byte}$. Bên gửi đã truyền $2000\text{ byte}$ chưa nhận được ACK. Bên gửi được phép truyền thêm tối đa bao nhiêu byte nữa?
  - A. $2000\text{ byte}$ ✅
  - B. $3000\text{ byte}$
  - C. $4000\text{ byte}$
  - D. $5000\text{ byte}$
  - *Giải thích:* Áp dụng Bài 6.34 **MMT.pdf**: $W_{eff} = \min(4000, 5000) = 4000\text{ byte}$. Đã có $2000\text{ byte}$ đang bay chưa được ACK nên chỉ được gửi thêm tối đa $4000 - 2000 = 2000\text{ byte}$.
- ↪ *(Xem đầy đủ tại `p3`)* `[ĐẠI DIỆN]` `id:bc7405fc` — Tại một thời điểm, bên gửi TCP có LastByteSent = 5.000 và LastByteAcked = 3.200. Biết cửa sổ nhận của bên kia là rwnd =…

### `[t1]` Bẫy thi thường gặp — `mmt_ch4_t07__t1` (1 đại diện + 1 mở rộng)

Nhầm Slow Start tăng tuyến tính — thực tế Slow Start tăng **hàm mũ** (gấp đôi mỗi RTT), chỉ Congestion Avoidance mới tăng tuyến tính ($+1\text{ MSS}$/RTT).

- `[ĐẠI DIỆN]` (id:`c379d094` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Trong kiểm soát tắc nghẽn TCP, tốc độ tăng trưởng của cửa sổ tắc nghẽn `cwnd` theo từng RTT ở pha **Slow Start** và pha **Congestion Avoidance (AIMD)** lần lượt là gì?
  - A. Slow Start tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT); Congestion Avoidance tăng theo hàm mũ (gấp đôi mỗi RTT).
  - B. Cả hai pha đều tăng tuyến tính $+1\text{ MSS}$ mỗi RTT để tránh làm quá tải bộ đệm router.
  - C. Slow Start giữ nguyên `cwnd` bằng $1\text{ MSS}$ suốt 3 RTT đầu; Congestion Avoidance giảm một nửa mỗi RTT.
  - D. Slow Start tăng theo hàm mũ (gấp đôi mỗi RTT); Congestion Avoidance tăng tuyến tính ($+1\text{ MSS}$ mỗi RTT). ✅
  - *Giải thích:* Đáp án đúng: Dù tên là Khởi đầu chậm, Slow Start tăng cwnd theo hàm mũ (gấp đôi mỗi RTT); chỉ khi chạm ssthresh sang Congestion Avoidance mới tăng chậm tuyến tính +1 MSS/RTT. | Dù tên là Khởi đầu chậm, Slow Start tăng cwnd theo hàm mũ (gấp đôi mỗi RTT); chỉ khi chạm ssthresh sang Congestion Avoidance mới tăng chậm tuyến tính +1 MSS/RTT.
  - `[MỞ RỘNG của c379d094]` (id:`6dbb1ae5` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Một kỹ sư ghi lại TCP Reno không mất gói: 3 RTT đầu $\text{cwnd}=2,4,8\ \text{MSS}$, các RTT sau $\text{cwnd}=16,17,18\ \text{MSS}$. Nhận định nào đúng về hai giai đoạn này?
    - A. Giai đoạn đầu là Congestion Avoidance vì tăng gấp đôi; giai đoạn sau là Slow Start vì chỉ tăng $+1\ \text{MSS}$ mỗi RTT.
    - B. Cả hai giai đoạn đều là Slow Start vì $\text{cwnd}$ vẫn tăng; mức tăng chậm lại chỉ do bộ đệm router bắt đầu đầy.
    - C. Giai đoạn đầu là Slow Start vì tăng gấp đôi mỗi RTT; giai đoạn sau là Congestion Avoidance vì tăng $+1\ \text{MSS}$ mỗi RTT. ✅
    - D. Cả hai giai đoạn đều là Congestion Avoidance vì không mất gói; mức tăng gấp đôi ban đầu chỉ là cơ chế Fast Recovery.
    - *Giải thích:* Đáp án đúng: Đúng: $2\to4\to8$ là tăng hàm mũ, còn $16\to17\to18$ là tăng tuyến tính.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch4_t07__p2` (1 đại diện + 0 mở rộng)

**3 pha kiểm soát tắc nghẽn TCP:** (1) **Slow Start**: khởi tạo $\text{cwnd} = 1\text{ MSS}$, mỗi ACK tăng thêm $1\text{ MSS}$ $\Rightarrow$ **tăng gấp đôi theo hàm mũ sau mỗi RTT** cho đến ngưỡng `ssthresh`; (2) **Congestion Avoidance (AIMD)**: khi $\text{cwnd} \ge \text{ssthresh}$, tăng tuyến tính chỉ **$+1\text{ MSS}$ mỗi RTT**; (3) **Phát hiện mất gói & Phục hồi nhanh**: khi **Timeout**, cả Tahoe và Reno đặt $\text{ssthresh} = \text{cwnd}/2$ và kéo $\text{cwnd} = 1\text{ MSS}$; khi nhận **3 Duplicate ACKs**, **TCP Tahoe** vẫn kéo $\text{cwnd} = 1\text{ MSS}$, còn **TCP Reno** đặt $\text{ssthresh} = \text{cwnd}/2$ và $\text{cwnd} = \text{ssthresh}$ (vào Fast Recovery).

- `[ĐẠI DIỆN]` (id:`59cfea74` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Một kết nối TCP có $\text{cwnd} = 24\text{ KB}$ ($\text{MSS} = 1\text{ KB}$) đang ở pha Congestion Avoidance. Khi gặp **3 Duplicate ACKs**, giá trị $\text{cwnd}$ mới của **TCP Tahoe** và **TCP Reno** lần lượt là bao nhiêu?
  - A. Tahoe: $12\text{ KB}$; Reno: $12\text{ KB}$
  - B. Tahoe: $1\text{ KB}$; Reno: $12\text{ KB}$ ✅
  - C. Tahoe: $12\text{ KB}$; Reno: $1\text{ KB}$
  - D. Tahoe: $1\text{ KB}$; Reno: $1\text{ KB}$
  - *Giải thích:* Cả hai đặt $\text{ssthresh} = 24/2 = 12\text{ KB}$. Gặp **3 DupACKs**, **TCP Tahoe** kéo $\text{cwnd} = 1\text{ MSS} = 1\text{ KB}$ (Slow Start), còn **TCP Reno** đặt $\text{cwnd} = \text{ssthresh} = 12\text{ KB}$ (Fast Recovery).

### `[t2]` Bẫy thi thường gặp — `mmt_ch4_t07__t2` (1 đại diện + 1 mở rộng)

Nhầm SCTP bắt tay 3 bước như TCP — SCTP dùng **bắt tay 4 bước** kèm `COOKIE` để chống tấn công SYN Flood.

- `[ĐẠI DIỆN]` (id:`f9ff7a78` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Để chống tấn công làm cạn kiệt tài nguyên hàng đợi (SYN Flood), giao thức **SCTP** (`MMT.pdf` Mục 6.4) thiết lập liên kết bằng cơ chế nào?
  - A. Bắt tay 4 bước (`INIT` → `INIT-ACK` kèm `COOKIE` → `COOKIE-ECHO` → `COOKIE-ACK`). ✅
  - B. Bắt tay 3 bước giống hệt TCP (`SYN` → `SYN-ACK` → `ACK`) nhưng dùng cổng UDP.
  - C. Không cần bắt tay thiết lập liên kết, gửi trực tiếp các `DATA Chunk` như UDP.
  - D. Bắt tay 2 bước (`INIT` → `INIT-ACK`) và tự động khóa địa chỉ IP nguồn trong 24 giờ.
  - *Giải thích:* Đáp án đúng: Khác với TCP (bắt tay 3 bước), SCTP dùng bắt tay 4 bước với cơ chế COOKIE: bên bị động chỉ cấp phát tài nguyên khi nhận lại COOKIE-ECHO hợp lệ ở bước 3. | Khác với TCP (bắt tay 3 bước), SCTP dùng bắt tay 4 bước với cơ chế COOKIE: bên bị động chỉ cấp phát tài nguyên khi nhận lại COOKIE-ECHO hợp lệ ở bước 3.
  - `[MỞ RỘNG của f9ff7a78]` (id:`9b6ec503` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Một máy chủ SCTP nhận 100.000 gói INIT từ các địa chỉ IP giả mạo và không nhận thêm gói nào từ các địa chỉ đó. Vì sao hàng đợi liên kết của máy chủ không bị cạn kiệt như khi bị SYN Flood trong TCP?
    - A. Máy chủ tự động chặn mọi địa chỉ IP gửi INIT quá một lần trong 24 giờ, nên các gói INIT giả mạo tiếp theo đều bị loại bỏ ngay tại cổng nhận.
    - B. Máy chủ chuyển toàn bộ quá trình bắt tay sang cơ chế không kết nối như UDP, nên các gói INIT giả mạo sẽ tự hết hạn sau một chu kỳ RTT ngắn.
    - C. Máy chủ không lưu trạng thái khi gửi INIT-ACK kèm COOKIE, và chỉ cấp phát tài nguyên sau khi nhận lại COOKIE-ECHO hợp lệ từ phía đối tác. ✅
    - D. Máy chủ cấp phát trạng thái ngay khi nhận INIT nhưng dùng hàng đợi có dung lượng rất lớn, nên số liên kết đang chờ không làm cạn tài nguyên.
    - *Giải thích:* Đáp án đúng: Đúng, máy chủ giữ trạng thái trong COOKIE thay vì cấp phát tài nguyên ngay.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch4_t07__p3` (2 đại diện + 0 mở rộng)

**Giao thức SCTP (MMT.pdf Mục 6.4, tr. 273–283):** Kết hợp độ tin cậy của TCP với bảo toàn ranh giới thông điệp (*message-oriented*) của UDP; hỗ trợ **đa luồng (multi-streaming)** tránh nghẽn đầu hàng đợi và **đa địa chỉ (multi-homing)** dự phòng đường truyền. Gói SCTP gồm **General Header 12 byte** (`Source Port` 16b, `Dest Port` 16b, `Verification Tag` 32b định danh liên kết, `Checksum CRC-32` 32b) theo sau là các `Control Chunks` (đứng trước) và `Data Chunks`. Trong mỗi `DATA Chunk` dùng 3 bộ số tách biệt: **TSN** (đánh số khối dữ liệu để truyền tin cậy, xác nhận bằng `SACK`), **SI** (Stream Identifier — định danh luồng) và **SSN** (Stream Sequence Number — thứ tự trong luồng; bỏ qua nếu bật cờ `U` không thứ tự). Thiết lập liên kết bằng **bắt tay 4 bước** (`INIT` $\rightarrow$ `INIT-ACK` kèm `COOKIE` chống SYN Flood $\rightarrow$ `COOKIE-ECHO` $\rightarrow$ `COOKIE-ACK`); **đóng liên kết bằng 3 bước** (`SHUTDOWN` $\rightarrow$ `SHUTDOWN-ACK` $\rightarrow$ `SHUTDOWN-COMPLETE`) và **không hỗ trợ nửa-đóng (half-close)** như TCP.

- `[ĐẠI DIỆN]` (id:`3773e4aa` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Cơ chế thiết lập và đóng liên kết của giao thức SCTP khác gì so với TCP?
  - A. SCTP bắt tay 3 bước và đóng 4 bước có hỗ trợ nửa-đóng (half-close)
  - B. SCTP bắt tay 4 bước dùng COOKIE chống SYN Flood và đóng 3 bước (không hỗ trợ half-close) ✅
  - C. SCTP không cần thiết lập kết nối giống UDP
  - D. SCTP bắt tay 2 bước và đóng 2 bước
  - *Giải thích:* SCTP thiết lập **4 bước** (`INIT` → `INIT-ACK` kèm `COOKIE` → `COOKIE-ECHO` → `COOKIE-ACK`) và đóng **3 bước** (`SHUTDOWN` → `SHUTDOWN-ACK` → `SHUTDOWN-COMPLETE`), **không hỗ trợ half-close**.
- `[ĐẠI DIỆN]` (id:`e86779dc` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Trong gói tin SCTP (General Header dài cố định 12 byte), cặp trường kiểm tra lỗi và 3 bộ số trong mỗi `DATA Chunk` gồm những gì?
  - A. Checksum 16-bit bù 1; Seq, Ack và rwnd
  - B. CRC-32 (32 bit) và Verification Tag; TSN (khối dữ liệu), SI (định danh luồng) và SSN (thứ tự trong luồng) ✅
  - C. Parity chẵn; HLEN, Protocol và TTL
  - D. CRC-16; Frame Number và Window Size
  - *Giải thích:* Gói SCTP có General Header **12 byte** (`Source Port`, `Dest Port`, `Verification Tag` 32b, `CRC-32` 32b). Mỗi `DATA Chunk` dùng tách biệt **TSN** (truyền tin cậy), **SI** (luồng) và **SSN** (thứ tự trong luồng).

### `[t3]` Bẫy thi thường gặp — `mmt_ch4_t07__t3` (1 đại diện + 1 mở rộng)

Nhầm SSL/TLS bảo vệ ở tầng Mạng như IPsec — SSL/TLS hoạt động phía trên TCP ở tầng Giao vận (end-to-end cho từng kết nối ứng dụng).

- `[ĐẠI DIỆN]` (id:`8817ca23` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`, `t5`])
  **Câu hỏi:** Theo Mục 6.6 Giáo trình `MMT.pdf`, vị trí hoạt động của giao thức bảo mật **SSL/TLS** trong ngăn xếp TCP/IP và yêu cầu đối với tầng giao vận bên dưới là gì?
  - A. Nằm ở tầng Mạng tương đương IPsec; bảo vệ trực tiếp mọi gói tin IPv4 và IPv6 không phân biệt TCP hay UDP.
  - B. Nằm giữa tầng Ứng dụng và tầng Giao vận; yêu cầu giao thức giao vận hướng kết nối tin cậy như TCP (không chạy trực tiếp trên UDP). ✅
  - C. Nằm ở tầng Liên kết dữ liệu; mã hóa khung Ethernet và khung Wi-Fi trên từng chặng cục bộ.
  - D. Nằm phía dưới tầng Mạng; yêu cầu sử dụng giao thức không kết nối UDP để giảm độ trễ bắt tay.
  - *Giải thích:* Đáp án đúng: IPsec ở tầng Mạng, còn SSL/TLS ở tầng Giao vận (trên TCP, dưới tầng Ứng dụng). Theo MMT.pdf tr. 292, SSL/TLS yêu cầu kênh hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP. | IPsec ở tầng Mạng, còn SSL/TLS ở tầng Giao vận (trên TCP, dưới tầng Ứng dụng). Theo MMT.pdf tr. 292, SSL/TLS yêu cầu kênh hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.
  - `[MỞ RỘNG của 8817ca23]` (id:`f8296d62` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`, `t5`])
    **Câu hỏi:** Một nhóm phát triển muốn giảm độ trễ bằng cách đặt trực tiếp TLS cổ điển lên UDP thay cho TCP, với lập luận rằng TLS đã có mã hóa và kiểm tra toàn vẹn. Đánh giá nào đúng nhất?
    - A. Khả thi, vì TLS tự cung cấp truyền lại, sắp xếp thứ tự và kiểm soát tắc nghẽn nên không cần tầng giao vận tin cậy bên dưới.
    - B. Khả thi nếu chuyển TLS xuống tầng Mạng như IPsec, vì khi đó mọi datagram UDP đều được bảo vệ mà không cần giao thức khác.
    - C. Không đúng với TLS cổ điển, vì nó cần luồng byte tin cậy, đúng thứ tự như TCP; trên UDP phải dùng DTLS thiết kế riêng. ✅
    - D. Không đúng, vì TLS nằm ở tầng Liên kết dữ liệu, chỉ mã hóa khung trên từng chặng và không bảo vệ dữ liệu ứng dụng đầu-cuối.
    - *Giải thích:* Đáp án đúng: Đúng: TLS cổ điển dựa trên TCP; DTLS mới là phiên bản thích ứng cho giao vận datagram như UDP.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch4_t07__p4` (1 đại diện + 0 mở rộng)

**Bảo mật tầng giao vận SSL/TLS (MMT.pdf Mục 6.6, tr. 292–298):** Hoạt động giữa tầng Ứng dụng và giao thức hướng kết nối TCP (không dùng cho UDP hay giao tiếp 1 chiều như Email). Kiến trúc SSL gồm **4 giao thức con**: (1) **Handshake Protocol** (thương lượng bộ mật mã, xác thực chứng chỉ, tạo tham số bí mật), (2) **ChangeCipherSpec Protocol** (báo hiệu sẵn sàng chuyển sang dùng bộ khóa/mật mã vừa thương lượng), (3) **Alert Protocol** (báo lỗi hoặc sự kiện bất thường), và (4) **Record Protocol** (phân mảnh $\le 2^{14}\text{ byte}$, nén tùy chọn, gắn mã xác thực `MAC`, mã hóa đối xứng và đóng khung gửi xuống TCP). SSL phân biệt rõ **Phiên (Session)** (lưu thông tin chung dài hạn như Session ID, chứng chỉ, bộ mật mã, Master Secret) với **Kết nối (Connection)** (1 phiên có thể gồm nhiều kết nối đóng–mở lại mà không cần bắt tay xác thực lại từ đầu).

- `[ĐẠI DIỆN]` (id:`9fea8a71` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Theo Mục 6.6 Giáo trình MMT.pdf, kiến trúc SSL/TLS gồm 4 giao thức con nào và mối quan hệ giữa Phiên (Session) với Kết nối (Connection) là gì?
  - A. Handshake, ChangeCipherSpec, Alert, Record; một Session có thể chứa nhiều Connection dùng chung Master Secret ✅
  - B. TCP, UDP, SCTP, ICMP; một Connection chứa nhiều Session độc lập
  - C. AH, ESP, IKE, ISAKMP; Session và Connection hoàn toàn giống nhau
  - D. HTTP, FTP, SMTP, DNS; mỗi kết nối mới bắt buộc cấp lại chứng chỉ CA
  - *Giải thích:* Kiến trúc SSL/TLS chạy trên tầng giao vận hướng kết nối (TCP), gồm 4 giao thức con: **Handshake**, **ChangeCipherSpec**, **Alert**, **Record**; một **Session** lưu thông tin dài hạn (Master Secret) có thể dùng chung cho nhiều **Connection**.

### `[t4]` Bẫy thi thường gặp — `mmt_ch4_t07__t4` (1 đại diện + 1 mở rộng)

Nhầm SCTP hỗ trợ đóng kết nối nửa-đóng (half-close) 4 bước như TCP — SCTP đóng liên kết bằng **3 bước** và **không hỗ trợ half-close**.

- `[ĐẠI DIỆN]` (id:`7bfc3e68` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** So sánh cơ chế **đóng kết nối** giữa **SCTP** và **TCP**, phát biểu nào sau đây là **CHÍNH XÁC**?
  - A. SCTP đóng liên kết bằng 4 bước độc lập từng chiều và hỗ trợ đầy đủ chế độ nửa-đóng (half-close) như TCP.
  - B. SCTP dùng cờ `FIN` và trạng thái `TIME_WAIT` kéo dài $2\text{MSL}$ ở cả hai đầu khi đóng liên kết.
  - C. SCTP đóng liên kết bằng 3 bước (`SHUTDOWN` → `SHUTDOWN-ACK` → `SHUTDOWN-COMPLETE`) và không hỗ trợ nửa-đóng (half-close). ✅
  - D. SCTP không có thủ tục đóng liên kết, hai bên tự giải phóng bộ nhớ sau khi hết dữ liệu.
  - *Giải thích:* Đáp án đúng: Khác với TCP (đóng 4 bước, hỗ trợ half-close), SCTP đóng liên kết chỉ trong 3 bước và không hỗ trợ nửa-đóng. | Khác với TCP (đóng 4 bước, hỗ trợ half-close), SCTP đóng liên kết chỉ trong 3 bước và không hỗ trợ nửa-đóng.
  - `[MỞ RỘNG của 7bfc3e68]` (id:`ee3b4e89` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một ứng dụng SCTP gọi lệnh đóng phía gửi và kỳ vọng vẫn nhận dữ liệu vô hạn từ đầu kia, giống chế độ nửa-đóng của TCP. Điều gì thực sự xảy ra?
    - A. Liên kết vẫn mở chiều nhận vô hạn, vì SCTP đóng độc lập từng chiều bằng hai cặp FIN và ACK riêng biệt.
    - B. SCTP không hỗ trợ nửa-đóng; lệnh này khởi đầu việc đóng toàn bộ liên kết theo trình tự ba bước graceful shutdown. ✅
    - C. Đầu kia sẽ gửi FIN rồi chờ $2\text{MSL}$ trong TIME_WAIT, trong khi chiều nhận của ứng dụng vẫn hoạt động bình thường.
    - D. Chỉ luồng (stream) hiện tại bị đóng, còn các luồng khác cùng chiều nhận dữ liệu vẫn tiếp tục hoạt động vô hạn.
    - *Giải thích:* Đáp án đúng: Đúng: SCTP đóng toàn bộ liên kết và không hỗ trợ nửa-đóng.

### `[t5]` Bẫy thi thường gặp — `mmt_ch4_t07__t5` (1 đại diện + 1 mở rộng)

Nhầm SSL/TLS chạy được trên UDP — theo MMT.pdf tr. 292, SSL/TLS yêu cầu tầng giao vận hướng kết nối (TCP/SCTP), không áp dụng trực tiếp cho UDP.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:8817ca23` — Theo Mục 6.6 Giáo trình `MMT.pdf`, vị trí hoạt động của giao thức bảo mật **SSL/TLS** trong ngăn xếp TCP/IP và yêu cầu…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 8817ca23]` `id:f8296d62` — Một nhóm phát triển muốn giảm độ trễ bằng cách đặt trực tiếp TLS cổ điển lên UDP thay cho TCP, với lập luận rằng TLS đã…

### `[t6]` Bẫy thi thường gặp — `mmt_ch4_t07__t6` (1 đại diện + 1 mở rộng)

Nhầm **Session** và **Connection** trong SSL là một — một **Session** có thể chứa nhiều **Connection** kế tiếp nhau dùng chung Master Secret.

- `[ĐẠI DIỆN]` (id:`23a51776` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
  **Câu hỏi:** Trong kiến trúc **SSL/TLS** (`MMT.pdf` Mục 6.6), sự khác biệt giữa **Phiên (Session)** và **Kết nối (Connection)** là gì?
  - A. Một Connection lưu Master Secret vĩnh viễn và có thể chứa nhiều Session độc lập chạy song song trên nhiều cổng UDP.
  - B. Session và Connection là hai tên gọi hoàn toàn đồng nhất; mỗi khi mở lại kết nối TCP đều bắt buộc cấp lại chứng chỉ số từ CA.
  - C. Session chỉ tồn tại trong giao thức Record Protocol; Connection chỉ tồn tại trong giao thức Alert Protocol.
  - D. Một Session lưu thông tin bảo mật dài hạn (như Master Secret, chứng chỉ) và có thể được dùng chung cho nhiều Connection kế tiếp nhau để tránh bắt tay lại từ đầu. ✅
  - *Giải thích:* Đáp án đúng: Session lưu các tham số dài hạn (Session ID, chứng chỉ, bộ mật mã, Master Secret), cho phép nhiều Connection ngắn hạn tái sử dụng mà không cần chạy lại toàn bộ Handshake. | Session lưu các tham số dài hạn (Session ID, chứng chỉ, bộ mật mã, Master Secret), cho phép nhiều Connection ngắn hạn tái sử dụng mà không cần chạy lại toàn bộ Handshake.
  - `[MỞ RỘNG của 23a51776]` (id:`8892d251` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t6`])
    **Câu hỏi:** Một trình duyệt đóng kết nối HTTPS tới ngân hàng, vài phút sau mở một kết nối TCP mới tới cùng máy chủ và gửi Session ID cũ. Máy chủ chấp nhận, bỏ qua việc trao đổi lại chứng chỉ và tạo khóa kết nối mới từ Master Secret cũ kết hợp số ngẫu nhiên mới. Hiện tượng này thể hiện đúng nhất điều gì?
    - A. Connection cũ thực chất vẫn tồn tại sau khi TCP đóng, nên Session chỉ là tên gọi khác của cùng một luồng dữ liệu chưa bị hủy bỏ.
    - B. Session mới được tạo độc lập ở mỗi lần kết nối, còn Master Secret cũ chỉ dùng để xác thực lại chứng chỉ số của máy chủ ngân hàng.
    - C. Session lưu trạng thái bảo mật dài hạn để tái sử dụng, trong khi mỗi Connection mới vẫn có khóa và tham số vận hành riêng biệt. ✅
    - D. Session ID tự nó là khóa mã hóa dữ liệu ứng dụng, nên Connection mới không cần suy ra khóa phiên từ Master Secret đã lưu.
    - *Giải thích:* Đáp án đúng: Đúng: Session mang tính dài hạn, còn Connection là thể hiện vận hành cụ thể trên một kết nối.
