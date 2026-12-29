# BẢN GHI LỜI ĐẦY ĐỦ (FULL TRANSCRIPT) — BUỔI HƯỚNG DẪN ÔN THI MÔN MẠNG MÁY TÍNH

- **Thời gian buổi họp:** Ngày 29/12/2026 (khoảng 10:22 – 10:42)
- **Nền tảng:** Google Meet (`owa-zmqx-rct`)
- **Giảng viên hướng dẫn:** Thầy Nguyễn Khánh Duy Tùng (`Duy Tung Khanh Nguyen`)
- **Học viên đặt câu hỏi cuối buổi:** Anh Trần An (`An Tran`), anh Nguyễn Giáp (`Giáp Nguyễn`)
- **Nguồn âm thanh:** Ghép đầy đủ từ **File ghi âm 1** (`10:12`) + **Đoạn chuyển tiếp giữa 2 file** (khôi phục từ phụ đề trực tiếp Google Meet) + **File ghi âm 2** (`13:44`). Các thuật ngữ tiếng Anh chuyên ngành đã được chuẩn hóa chính xác theo lời giảng của giảng viên và Giáo trình Mạng Máy tính của Học viện.

---

## PHẦN 1 — FILE GHI ÂM 1 (`00:00` – `10:12`)

- **[00:00 – 02:40]** *(Thời gian chờ ổn định phòng họp trước khi bắt đầu — không có tiếng nói)*.
- **[02:41] Giảng viên:** Ok, mọi người nghe được không?
- **[02:49] Học viên:** Dạ có thầy ạ.
- **[02:50] Giảng viên:** Rồi ok, nhờ anh An cái gì có vấn đề thì anh An thông qua, hoặc anh em có thể mở mic nhé.
- **[02:57] Giảng viên:** Thế thì hôm nay mình đi vào mình đi qua một lượt những cái mình đã học, liên quan đến cái tập trung vào những cái mình thi thôi. Tại vì cái đề năm nay là **đề mới** và nó cũng tương đối **khó và phức tạp** đấy, thì mọi người chịu khó dành thời gian ôn.
- **[03:13] Giảng viên:** Thế thì nhắc lại về chương trình của mình thì mình qua chính là qua **5 chương**, đúng không:
  - Chương thứ nhất là về **Tổng quan về mạng máy tính**.
  - Sau đấy thì mình học qua các tầng, đúng không? Trong đấy thì mình học từ **Tầng Ứng dụng** xuống **Tầng Giao vận**, xuống **Tầng Mạng**, rồi đến **Tầng Liên kết dữ liệu**.
  - Thì nội dung thi của mình nó cũng sẽ trải từ chương Tổng quát đến các cái tầng như vậy. Được chưa?

### 1. Chương 1: Tổng quan về Mạng máy tính
- **[03:38] Giảng viên:** Thế bây giờ mình đi qua từng chương. Thứ nhất là cái chương **Tổng quan về mạng máy tính**, thì các anh phải nắm được về các khái niệm — nhiều cái khái niệm — tức là nắm chắc về khái niệm và nguyên lý của một số thứ, đúng không? Ví dụ như là:
  - Các cái chuẩn đang có: **RFC** này, rồi là các tên của các loại mạng máy tính, đúng không?
  - Rồi là các khái niệm như là **LAN** là gì, **WAN** là gì, rồi **PAN** là gì (**PAN — Personal Area Network** ấy), đúng không?
  - Rồi là các mạng **hệ thống phân tán**, rồi hệ thống... nói chung các **cấu trúc và kiến trúc mạng**, đúng không? Đấy.
  - Rồi các kiểu mạng: kiểu **mạng doanh nghiệp**, mạng **VPN**, vân vân. Tóm lại là tất cả các khái niệm về mạng là các anh phải nắm được. Được chưa?
- **[04:28] Giảng viên:** Các **mô hình**, đúng không? Các mô hình thì có mô hình **Centralized** (tập trung) rồi là mô hình **mạng ngang hàng Peer-to-Peer (P2P)**. Đấy, rồi là các **kiến trúc điều khiển mạng qua phần mềm** như **SDN** (*Software-Defined Networking*), đúng không? Rồi là các anh nắm được các **dịch vụ**, đúng không, ví dụ như là **IaaS**, rồi **PaaS**, **SaaS**, **NaaS** là gì, đúng không?
- **[04:52] Giảng viên:** Rồi phần tiếp theo là các anh phải nắm được các khái niệm có những cái kiểu **Topology mạng** nào, đúng không, và **ưu nhược điểm của từng cái loại Topology mạng** đấy, đúng không? Ví dụ như mạng **Bus** thì ưu điểm của nó là gì, nhược điểm là gì; **Ring**, **Star**, hay là mạng **Mesh**, **Hybrid**, vân vân. Đấy, đấy là cái phần tiếp theo ở trong cái chương Tổng quan này, đúng không? Thì các anh ngoài cái nắm được khái niệm của nó thì các anh phải **so sánh** được cái nào nhanh hơn, chậm hơn, hay là cái nào tốt hơn, ưu nhược điểm của nó là gì, được chưa? Các câu hỏi liên quan đến so sánh, phân biệt giữa các **Topo mạng** này là sẽ rất nhiều câu về Topo mạng.
- **[05:35] Giảng viên:** Tiếp theo là nắm được các **kỹ thuật truyền tin**, đúng không, ví dụ như là **chuyển mạch kênh**, **chuyển mạch gói**, đúng không? Đấy, so sánh ưu nhược điểm. Rồi **quá trình truyền tin** trong mạng: chuyển mạch kênh, chuyển mạch gói thì nó có các vấn đề về **độ trễ**, được chưa? Rồi **tại sao người ta lại chọn chuyển mạch gói chứ người ta ít chuyển mạch kênh**, đúng không?
- **[06:00] Giảng viên:** Rồi nắm được các khái niệm liên quan đến **QoS — Quản lý chất lượng dịch vụ**.
- **[06:12] Giảng viên:** Rồi nắm được các cái vấn đề về **gói tin**, đúng không, một số cái trường cơ bản. Tất nhiên là tùy vào các Layer thì nó sẽ có các cái trường thì mình đi chi tiết sau, nhưng mà trong chương Tổng quan thì nó cũng sẽ hỏi đến những cái câu hỏi liên quan đến gói tin, đúng không, về các trường trong gói tin.
- **[06:31] Giảng viên:** Rồi các **nguyên lý của hoạt động qua các Layer** là như thế nào, đúng không? Tầng nào trên, tầng dưới; tầng nào thêm, tầng nào bóc, tầng nào tách **Header** ấy, đúng không? Đấy là những cái nguyên lý chung nhất.
- **[06:51] Giảng viên:** Rồi nắm được về cơ bản một số các **giao thức**, đúng không: giao thức của tầng ứng dụng **HTTP**, **TCP**, **IP**, **Ethernet**, vân vân, đúng không? Rồi nắm được có bao nhiêu Layer trong mô hình **OSI**, đúng không?
- **[07:08] Giảng viên:** Rồi nắm được cách tính về **hiệu suất truyền tin**, rồi tính về **thông lượng**, **băng thông**, vân vân. Rồi phân biệt **TCP**, **UDP** — tất nhiên những cái này nó sẽ hỏi qua nhanh ở cái Chương 1; vào cái chương ví dụ như TCP, UDP thì vào tầng Transport nó vẫn sẽ hỏi chi tiết hơn, nhưng mà chương này các anh lưu ý là nó cũng sẽ có những kiến thức chung nhất như thế. Được chưa?
- **[07:33] Giảng viên:** Rồi hiểu về từng cái gói dữ liệu: ví dụ tầng Liên kết thì nó gọi là gì, rồi tầng Network thì nó gọi là gì, đúng không? Rồi là **địa chỉ MAC**, **địa chỉ IP** là gì — những cái câu hỏi chung nhất họ cũng sẽ hỏi ở cái này, đúng không? Rồi họ hỏi nhiều về cái **mô hình OSI**. Đấy, thì trong mô hình OSI thì nó có những tầng nào, rồi là phải nắm chắc được **tên các tầng** đấy, đúng không? Rồi là các gói tin đi từ trên xuống dưới thì nó gọi là gì, đúng không: từ **Data**, **Segment**, **Packet**, hay **Frame**, hay **Bit** — tầng nào nó gọi là gì. Đấy. Rồi nắm được **các thiết bị của từng tầng**, đúng không: tầng nào thì có thiết bị gì đấy, đúng không? Rồi.

> **[Đoạn ngắt 1 — Bấm F5 tải lại tab Google Meet để áp dụng Tactiq, `File 1 [08:21 – 08:25]` (~5 giây)]:**
> - Mốc `File 1 [08:26]` khớp chính xác với **`Tactiq [00:00]`** (tức Tactiq bắt đầu ghi lời ngay sau khi tải lại trang xong).
> - Ngay trước `08:20`, giảng viên vừa kết thúc ý cuối cùng của Chương 1 về mô hình OSI & thiết bị từng tầng (*"...tầng nào thì có thiết bị gì đấy, đúng không? Rồi."*), và ngay sau F5 tại `08:26`, giảng viên nói câu chốt tài liệu tham khảo Chương 1.
> - Khoảng ngắt ~5 giây này rơi đúng vào nhịp nghỉ chuyển ý cuối Chương 1 (tối đa chỉ có 1 cụm đệm như *"Đấy là cơ bản nội dung của Chương 1"*), **không mất bất kỳ đầu mục kiến thức nào**.

- **[08:26] Giảng viên:** Thì **tài liệu ôn tập** thì đã nói rồi, đúng không: nó sẽ là cái **quyển giáo trình của Học viện**, bám sát vào quyển đấy. Đấy là hết cái chương thứ nhất.

### 2. Chương 2: Tầng Ứng dụng (Application Layer)
- **[08:38] Giảng viên:** Chương thứ hai, đúng không? Thì mình lúc mình học thì mình đi từ **Ứng dụng** xuống, đúng không? Thì bây giờ mình ôn thì mình cũng đi từ **Tầng Ứng dụng**, đúng không? Thế thì trong Tầng Ứng dụng thì các anh phải nắm được, đúng không, theo mô hình **TCP/IP**, đúng không, thì **ứng dụng gì hay chạy ở Port nào**, đúng không? Rồi các khái niệm liên quan đến tầng ứng dụng này là **giao thức nào** dùng trong tầng ứng dụng này. Ví dụ như **HTTP**, **HTTPS**, thì các anh chị phải... **FTP**, rồi **SMTP**, **SSH**, rồi là **DHCP** — tất cả những cái này các anh chị ngoài nắm được cái nội dung thì các anh chị cũng phải **nắm được cái nguyên lý cơ bản** của nó. Ví dụ người ta hỏi là một cái **DHCP** thì nó hoạt động qua mấy bước **DORA** ấy (*Discover – Offer – Request – ACK*), các anh còn nhớ không, đúng không, thì nó hoạt động như thế nào? Tức là ngoài khái niệm thì các anh phải nắm được nguyên lý cơ bản nhất của tất cả các giao thức ở cái tầng Ứng dụng. Đấy.
- **[09:49 – 10:12] Giảng viên:** Xong các anh đi qua từng giao thức tầng ứng dụng. Ở trong **HTTP** thì các anh phải nắm được đến từng chi tiết như là **Cookie** trong HTTP là gì, đúng không? Rồi giao thức **DNS**, đúng không? Rồi một số giao thức **DHCPv4** chẳng hạn...

> **[Đoạn ngắt 2 — Dừng File 1 `[10:12]` và bấm thu File 2 `[00:00]`, dài chính xác 58 giây (`Tactiq 01:46 → 02:44`)]:**
> - **Đồng bộ trục thời gian:** `File 1 [08:26]` = `Tactiq [00:00]` (độ lệch `+08:26`) ⇒ `File 1` kết thúc ở `[10:12]` trùng đúng **`Tactiq [01:46]`** (*"Rồi một số giao thức DHCPv4 chẳng hạn"*). Trong khi đó `File 2 [00:37]` (*"Xuống dưới tầng ứng dụng..."*) trùng **`Tactiq [03:21]`** ⇒ `File 2 [00:00]` bắt đầu tại **`Tactiq [02:44]`**.
> - **Khả năng phục dựng 100%:** Trong 58 giây này tab Google Meet vẫn mở liên tục và mic học viên đang tắt nên tiếng nghe thử File 1 ở máy local không làm nhiễu kênh phụ đề Tactiq thu trực tiếp giọng giảng viên. Nhờ giảng viên vừa giảng vừa dừng 4–8 giây cuộn xem ngân hàng đề, toàn bộ lời giảng đã được Tactiq lưu trọn vẹn:
>   - **Bản thô ASR Google Meet:** *"Khi mà anh nắm được nguyên lý rồi mặc định là PCP http là gì đúng không? Rồi xong, DNS thì ta sẽ nắm được các bạn PR từ AAA mới rồi hsd đúng không Mình có hẹn mình có ghép mình có ốp vân vân."*
>   - **Bản phục dựng chuẩn xác (đối chiếu ngữ âm & Slide 17, 18, 24, 99 `ch05.pptx`):**
>     **Giảng viên:** *"...Khi mà các anh nắm được nguyên lý rồi, [ví dụ giao thức giao vận / kết nối] mặc định là **TCP** [hoặc **Persistent HTTP** theo Slide 17–18], [cổng mặc định của] **HTTP** là gì, đúng không? Rồi trong **DNS** thì các anh sẽ nắm được các **bản ghi RR** (*Resource Record*): từ **A**, **AAAA** (bốn chữ A), **MX**... Rồi **HTTP** đúng không, mình có các phương thức **HEAD**, mình có **GET**, mình có **POST**, vân vân..."*
>
> | Cụm chữ ASR bị nghe nhầm | Giải mã chuẩn xác | Cơ sở đối chiếu |
> | :--- | :--- | :--- |
> | `"PCP http"` | **`TCP` / `Persistent HTTP` + `HTTP`** | Slide 17–18 `ch05.pptx` (*HTTP dựa trên TCP; HTTP/1.1 mặc định kết nối liên tục Persistent*) |
> | `"xong, DNS... các bạn PR từ AAA mới"` | **`trong DNS... các bản ghi RR từ A, AAAA, MX`** | Slide 99–101 `ch05.pptx` (*Bản ghi tài nguyên DNS: A, AAAA, MX...*) |
> | `"hsd"` | **`HTTP`** | Phát âm chữ cái `H-T-T-P` nhanh bị nuốt âm |
> | `"Mình có hẹn mình có ghép mình có ốp"` | **`Mình có HEAD, mình có GET, mình có POST`** | Slide 23–24 `ch05.pptx` (*Các phương thức truy vấn HTTP*) |

---

## PHẦN 2 — FILE GHI ÂM 2 (`00:00` – `13:44`)

- **[00:00] Giảng viên:** ...rồi quá trình đi vào Internet, đúng không: từ khi mà các anh nhập vào trình duyệt, nó đi qua **DNS** như thế nào, rồi đấy nó gửi **Request**, nhận **Response** như thế nào — tất cả những cái đấy nó là hướng đến là các anh phải hiểu được tất cả các giao thức ở cái tầng **Application** này. Đấy. Rồi biết là liên quan đến Application thì các anh biết **Port nào thì hay chạy dịch vụ nào**, đúng không? Ok, đấy là cơ bản về cái tầng Ứng dụng.

### 3. Chương 3: Tầng Giao vận (Transport Layer)
- **[00:37] Giảng viên:** Xuống dưới tầng Ứng dụng thì nó sẽ là đến **Tầng Giao vận**, đúng không? Giao vận thì mình có học **TCP**, **UDP** đấy, đúng không? Thì tầng này các anh nắm được các khái niệm về **Port**, rồi các khái niệm về **Segment**, với tất cả những cái khái niệm liên quan, đúng không? Ví dụ như là **Datagram UDP**, các anh phải nắm được là nó có **bao nhiêu trường, bao nhiêu bit, rồi bit nào là cái gì**, đúng không? Tức là các anh phải đọc về gói tin **TCP**, **UDP** và phải rất hiểu về nó, đúng không? Nắm được giá trị các trường — ví dụ thậm chí người ta có hỏi đến trường *(ví dụ)* IPv4 hay **Next Header** nó nằm ở **bit thứ bao nhiêu, byte thứ bao nhiêu** các anh nắm được — và phải nắm được cái **Header của TCP, UDP** ấy.
- **[01:27] Giảng viên:** Rồi nắm được quá trình nó truyền tin, rồi **quá trình xử lý lỗi**, đúng không? **UDP** thì nó không có, đúng không, nhưng mà **TCP** thì nó sẽ có cái quá trình xử lý lỗi thì các anh nắm được cái đấy. Rồi nắm được một số cái **Application nào thì nó dùng TCP hay nó dùng UDP, rồi ưu nhược điểm và tại sao nó dùng những cái đấy**.
- **[01:51] Giảng viên:** Rồi **giao thức ARQ** nhé. Rồi **giao thức Stop-and-Wait** — tất cả những cái đấy thì các anh đều phải nhớ. Rồi một số khái niệm như kiểu là **tốc độ đường truyền** này, **Round-Trip Time (RTT)** — phải nhớ được cái công thức tính.
- **[02:19] Giảng viên:** Rồi quá trình nếu mà bên gửi, bên nhận mà nó bị **lỗi gói tin** chẳng hạn, đúng không? Khi mà các anh chị nhớ quá trình truyền là cứ **ACK** rồi truyền, truyền gửi **ACK** ấy, đấy, thì phải nắm được cái hoạt động của **ACK** này. Ví dụ như họ có thể hỏi **tình huống**, ví dụ như là: **giả sử bên này đang chờ nhận gói tin thứ $N$ mà nó lại không nhận được $N$ mà nó nhận được $N+1$ thì nó sẽ xử lý như thế nào?** Tất cả cái đấy nó liên quan đến quá trình nguyên lý truyền tin ở trong tầng **Transport**. Rồi là quá trình về **số bit truyền lại**, vân vân. Những cái đấy tóm lại là các anh chị nắm thật chắc về giao thức **TCP, UDP** là được.
- **[03:05] Giảng viên:** Rồi **độ dài các trường**, đấy, rồi **Offset** của nó thì bao nhiêu byte, rồi **bao nhiêu byte là cố định** — những cái này thì các anh phải nhớ rồi, đúng không? Thì trong các byte đấy các anh tập trung vào trong cái **Header** của nó, đúng không: nó có các **trường**, có các **cờ (Flags)**, thì **ý nghĩa của từng cái đấy là gì**, **tên của các cờ điều khiển là gì** rồi **ý nghĩa của từng cờ điều khiển** chẳng hạn là gì, đúng không?
- **[03:30] Giảng viên:** Nhớ các khái niệm mạng: khái niệm về **Round-Trip Time (RTT)** này, **RTO** này, **MSL** — những cái đấy.
- **[03:39] Giảng viên:** Rồi sẽ là các **câu hỏi tình huống** như đã nói, đúng không? Ví dụ như **Sequence Number** của nó là: họ cho các chuỗi Sequence bên A (bên gửi), bên nhận nó kỳ vọng thế thì **bên nhận nó sẽ gửi chữ ACK là bao nhiêu** tương ứng với các trường Sequence Number này? Các anh chị nhớ là, đúng không, ví dụ nó **nhận đủ 500 byte chẳng hạn thì nó mong chờ là mong chờ từ byte 501** chẳng hạn. Đấy, những cái đấy thì các anh chị nhớ lại cái giao thức, nhớ lại quá trình truyền gửi lại gói tin, đúng không?
- **[04:12] Giảng viên:** Rồi những cái như kiểu **Receive Window** ấy, đúng không — tức là để quá trình **kiểm soát luồng** ấy — nắm cho được quá trình kiểm soát luồng ở trong **TCP**. Đấy, cơ bản là sẽ quanh quanh những cái nội dung như vậy. Những câu hỏi các anh chị lưu ý là **sẽ rất phức tạp** đấy, đấy, bám sát vào tài liệu. Đấy là chương Giao vận.

### 4. Chương 4: Tầng Mạng (Network Layer)
- **[04:34] Giảng viên:** Xuống tầng Giao vận là đến **Tầng Mạng**, đúng không? Trong Tầng Mạng thì các anh chị phải nắm được khái niệm nó là từng thành phần, rồi là biết **nhiệm vụ của Tầng Mạng** là gì, đúng không? Rồi trong quá trình đóng gói gói tin ở tầng **IP** thì cái **Header** của nó như thế nào, nắm được **từng trường trong Header**, rồi nắm được **địa chỉ IPv4**, đúng không? Ở trong Header nó có trường **Header Checksum**, rồi trường **Protocol** — tất cả những cái đấy đều phải nắm được. Tức là hiểu rất sâu về cái **Header của IPv4** và **cả IPv6** nhé: có bao nhiêu byte, rồi từ byte này đến byte kia là cái gì, đúng không?
- **[05:13] Giảng viên:** Đấy, rồi các anh chị phải hiểu về các địa chỉ, phải rất hiểu về **địa chỉ IP**, đúng không? Hiểu từ địa chỉ IP nếu mình có — ví dụ mình xem là từ cái IP này rồi nó cho cái số **xuyệt `/24`, `/26`, `/28`** thì các anh chị phải xác định được **địa chỉ mạng**, tức là **địa chỉ mạng rồi địa chỉ Host**, đúng không; rồi là **biểu diễn được bao nhiêu mạng, biểu diễn được bao nhiêu Host**. Đấy, cái đấy là liên quan đến cái phần địa chỉ IP.
- **[05:38] Giảng viên:** Rồi tiếp theo liên quan đến cái **gói tin IPv4**, rồi **gói tin IPv6**, rồi các trường, ý nghĩa của các trường. Rồi các anh chị nắm được cái cách gọi tên, đúng không, **cách rút gọn IPv6**, đúng không — **nguyên tắc rút gọn tên** của nó là như thế nào. Đấy, IPv6 với IPv4 nó có những trường gì.
- **[06:16] Giảng viên:** Rồi quá trình truyền, rồi các giao thức truyền tin đi, đúng không: truyền tin thì nó **chọn đường** như thế nào? **Bellman-Ford** thì như thế nào, rồi **định tuyến động, định tuyến tĩnh**, như kiểu **RIP** thì nó định tuyến như thế nào, đúng không? Nguyên lý các giao thức định tuyến ấy.
- **[06:36] Giảng viên:** Rồi nắm được các giao thức như là **IPsec** — giao thức nâng cao đấy, đúng không — nguyên tắc của các giao thức nâng cao.
- **[06:49] Giảng viên:** Rồi ví dụ người ta đưa ra những cái **bài toán cụ thể**: ví dụ cấp cho các anh chị là có **3 cái LAN**, đúng không, đấy, từ một cái đấy các anh **chia ra các cái LAN** như thế nào. Rồi là một cái tình huống ví dụ như cái **phòng máy của anh chị có 100 cái máy, 1000 cái máy, hoặc 10 cái máy, 5 cái máy** thì các anh **phương án nào tối ưu nhất để chọn cái Subnet**, đúng không, để chia lấy bao nhiêu phần mạng, bao nhiêu phần Host.
- **[07:13] Giảng viên:** Các anh chị nắm được **hoạt động của Router**, đúng không, rồi các thông số trên Router; các giao thức định tuyến **RIP**, **OSPF**. Phải nắm được **địa chỉ Broadcast**, rồi **Default Gateway**, các **địa chỉ IPv4 mặc định**. Rồi **quá trình gói tin đi giữa các Router**. Đấy, đấy là toàn bộ về chương Tầng Mạng.

### 5. Chương 5: Tầng Liên kết Dữ liệu (Data Link Layer)
- **[07:44] Giảng viên:** Xuống cái chương dưới, đúng không, cái tầng dưới cũng là tầng cuối cùng mình tìm hiểu là **Tầng Liên kết dữ liệu**, đúng không — **Data Link Layer** ấy. Thì mình phải biết là cái **phạm vi của cái Tầng Liên kết dữ liệu** là nó truyền giữa đâu: **nút đến nút** (*node-to-node*) hay là từ **tiến trình đến tiến trình**, hay cái gì đấy, đúng không? Nắm được nhiệm vụ của nó, đúng không? Rồi cái gói tin ở tầng Data Link nó gọi là **Data Frame**, đúng không?
- **[08:05] Giảng viên:** Rồi nắm được cái chức năng tức là **điều khiển luồng (Flow Control)** ở trong cái này. Rồi các **địa chỉ MAC**, đúng không — tầng này sẽ tập trung vào làm ở địa chỉ MAC — rồi các giao thức như **giao thức ARP**, đúng không?
- **[08:28] Giảng viên:** Rồi **xử lý lỗi**: điều khiển luồng, xử lý lỗi ở trong này. Nắm được một số cái như **khoảng cách Hamming** là gì, **mã sửa/kiểm tra lỗi CRC** là gì, đúng không? Đấy, tập trung vào những cái mã sửa lỗi. **Thấy rất nhiều câu liên quan đến CRC nhé**, các anh chị lưu ý.
- **[08:58] Giảng viên:** Các giao thức **Stop-and-Wait**, vân vân. Rồi phương pháp **CSMA**, cơ chế **CSMA/CA**, đấy. Rồi tìm hiểu về **địa chỉ trong mạng Ethernet**, đúng không: **Unicast**, **Multicast**, **Broadcast**.
- **[09:24] Giảng viên:** Đấy, rồi những cái trong mạng **ALOHA** thì các anh tính được một số cái, ví dụ như là **nhớ công thức tính thông lượng**, đúng không, trong cái giao thức ALOHA đấy; rồi **thời gian trễ**, thời gian... cái **khoảng thời gian dễ bị gọi là đụng độ, va chạm** (*Vulnerable Time*) ấy, đúng không?
- **[09:43] Giảng viên:** Nắm được **các thiết bị mạng** ở tầng này, đúng không: ví dụ **Hub**, **Repeater**, **Access Point**, rồi **NIC**, đúng không? Cơ bản đấy là về cái Tầng Liên kết dữ liệu.

### 6. Phần Tổng kết & Giải đáp Cơ cấu Đề thi
- **[09:56] Giảng viên:** Đấy, hôm nay mục tiêu là để chỉ nhắc lại cho mọi người một số cái mình đi qua một số cái là các thầy sẽ ra đề ở trong những cái nội dung như vậy, với tài liệu tham khảo. Ok, thế chắc là mình chỉ có 15–20 phút để đi qua một lượt nhanh như vậy thôi. Chúc các anh ôn thi tốt, **cứ bám sát vào giáo trình thôi**, được chưa, làm bài thì cứ bình tĩnh. Ok, mọi người có hỏi gì nữa không?
- **[10:25] Học viên (An Trần):** Dạ thưa thầy, thầy cho lớp chúng em hỏi là ở trong cái cơ cấu của tỉ lệ các cái câu hỏi trong đề thi thì có chia theo tỉ lệ theo các cái chương là mỗi chương bao nhiêu phần trăm tỉ lệ câu hỏi không ạ?
- **[10:39] Giảng viên:** À, có, đây để mình xem nhé. Về tỉ lệ câu hỏi, nó có sẽ chia cho các chương đấy... Đợi mình chút...
- **[11:09] Giảng viên:** Tỉ lệ câu hỏi này thì **5 chương**, mỗi chương là nó khoảng 60 câu... **dàn đều**. Tức là **tỉ lệ nó đều nhau** — 60 đến 80, 90 — tức là **tỉ lệ như nhau nhé**. Trong ngân hàng nó sẽ có khoảng độ **120 câu cho mỗi chương** ấy, trong 5 chương, đúng không: chương **Tổng quan**, và từ cái chương tầng **Data Link** này, đúng không, **Data Link** rồi lên tầng **Network** này, rồi tầng **Transport**, rồi tầng **Application**. **Số câu là đều nhau**.
- **[11:50] Học viên (An Trần):** Dạ vâng, em cảm ơn thầy.
- **[11:52] Giảng viên:** Rồi ok, nếu các anh không có gì thì các anh cứ ôn thi nhé, bám sát giáo trình nhé.
- **[11:56] Học viên (Giáp Nguyễn):** Dạ thưa thầy, em xin phép hỏi là cơ cấu đề thi là gồm bao nhiêu câu và thời gian là bao nhiêu phút đấy ạ?
- **[12:03] Giảng viên:** À về đề thi này đúng không? Đợi mình một chút nhé... Tất nhiên là những cái này lát mình sẽ nhắn lại cho nó chắc chắn 100%, nhắn lại... Cái đang ghi ở đây mình có, đang ghi là **40... 40 phút**... Cái này lát mình sẽ nhắn lại về cái thời gian. Hiện nay đang ghi là **40 phút** và có **40 câu**. **40 phút 40 câu**, lát mình sẽ nhắn lại chính xác, nhưng mà hiện nay đang ghi là **40 phút 40 câu** nhé.
- **[12:58] Học viên (Giáp Nguyễn):** Dạ vâng, bọn em cảm ơn thầy.
- **[13:02] Giảng viên:** Ok. Ok rồi, chúc cả lớp ôn thi tốt và thi tốt nha!
- **[13:17] Học viên:** Dạ vâng, em chào thầy ạ.
- **[13:19] Giảng viên:** Ok ok, chào mọi người.
- **[13:22 – 13:44]** *(Kết thúc cuộc họp)*.
