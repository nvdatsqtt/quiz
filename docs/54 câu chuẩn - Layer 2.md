# **GHI CHÉP: MẠNG MÁY TÍNH – TẦNG LIÊN KẾT DỮ LIỆU (LAYER 2\)**

# **PHẦN 1: TỔNG QUAN TẦNG LIÊN KẾT DỮ LIỆU, ĐỊA CHỈ MAC VÀ ARP**

# **Câu 1: Truyền thông giữa các đầu cuối ở các tầng**

Khi đề cập đến truyền thông giữa hai đầu cuối, đầu cuối của mỗi tầng sẽ khác nhau:

* Tầng Liên kết dữ liệu: Truyền thông giữa nút với nút (node-to-node).  
* Tầng Mạng: Truyền thông giữa host với host.  
* Tầng Giao vận: Truyền thông giữa tiến trình với tiến trình.  
* Tầng Ứng dụng: Truyền thông giữa ứng dụng với ứng dụng.

# **Câu 2: Công việc của nút gửi và nút nhận khi chuyển datagram tới nút kế tiếp**

Với tầng Liên kết dữ liệu, tầng ở ngay phía trên nó là tầng Mạng (đơn vị dữ liệu gọi là datagram). Để chuyển một datagram tới nút kế tiếp:

* Nút gửi: Nhận dữ liệu từ tầng trên (nhận datagram) và tạo một cấu trúc dữ liệu của tầng liên kết gọi là khung tin (frame) — tức là đóng gói datagram vào một khung tin.  
* Nút nhận: Làm ngược lại, khi nhận được một khung tin thì bóc tách lấy datagram đó và chuyển lên tầng Mạng ở phía trên.

# **Câu 3: Vai trò của điều khiển luồng (Flow Control)**

Điều khiển luồng dùng để giải quyết vấn đề hiệu suất. Trong bài học, các tình huống thường nhấn mạnh: bên gửi không gửi số khung vượt quá khả năng xử lý hoặc khả năng nhận của bên thu, hay nói cách khác là đồng bộ tốc độ giữa bên phát và bên nhận.

* Lưu ý của giảng viên: Nếu đề hỏi về giải quyết vấn đề "truyền chính xác" thì đó là nhiệm vụ của kiểm soát lỗi, không phải điều khiển luồng. Do đó phải chọn ý "bên gửi không gửi khung vượt quá khả năng xử lý của bên nhận" (giải quyết hiệu suất, không phải độ chính xác).

# **Câu 4: Cách xử lý khi tầng Liên kết dữ liệu phát hiện một khung tin bị lỗi**

Khi phát hiện khung tin lỗi, tầng Liên kết dữ liệu có các hướng xử lý sau:

* Ở lớp con phía trên (có vai trò kiểm soát lỗi và điều khiển luồng): Có thể loại bỏ khung tin bị lỗi hoặc yêu cầu nút gửi truyền lại khung tin đó.  
* Ở mức thấp hơn (khi có chức năng phát hiện và sửa lỗi, ví dụ dùng mã sửa lỗi): Có thể tự sửa lỗi trực tiếp tại bên nhận.

Tóm lại, gặp khung tin lỗi thì tầng liên kết có thể: loại bỏ khung tin đó, yêu cầu nút gửi truyền lại, hoặc sửa lỗi tại bên nhận.

# **Câu 5: Lớp con điều phối nhiều trạm dùng chung một liên kết**

Tầng Liên kết dữ liệu được chia làm hai lớp con:

* Lớp con phía trên: Thực hiện kiểm soát lỗi và điều khiển luồng.  
* Lớp con phía dưới: Thực hiện điều khiển đa truy nhập (điều phối nhiều trạm dùng chung một kênh truyền). Lớp con này gọi là lớp con MAC (Media Access Control). Khi làm bài, khoanh vào đáp án lớp con MAC.

# **Câu 6: Đặc điểm của địa chỉ MAC so với địa chỉ IP**

Địa chỉ MAC chính là địa chỉ vật lý. Trong các đặc điểm đưa ra, ta chọn đáp án: là định danh vật lý cho các thiết bị (giao diện) trong phạm vi cục bộ trên một liên kết.

# **Câu 7: Cách thức gửi gói tin ARP Request và ARP Reply**

Giao thức ARP (giao thức phân giải địa chỉ) thực chất nằm ở tầng Mạng chứ không phải tầng Liên kết, vì nó hỗ trợ cho giao thức Internet với chức năng chuyển từ địa chỉ IP sang địa chỉ vật lý (nhưng vẫn được đưa vào phần ôn tập này).

* Gói ARP Request (gói hỏi/yêu cầu): Gửi theo cách thức quảng bá (Broadcast), tức là một máy gửi đến tất cả các máy khác trong mạng khi nó chưa biết địa chỉ MAC tương ứng với một địa chỉ IP nào đó.  
* Gói ARP Reply (gói phản hồi/trả lời): Gửi theo cách thức đơn hướng (Unicast). Trong tất cả các máy nhận được gói hỏi, máy nào thấy địa chỉ IP trùng khớp với mình sẽ trả lời trực tiếp cho máy hỏi; chỉ có một máy trả lời cho một máy nên là đơn hướng.

# **Câu 8: Tại sao dùng địa chỉ IP là không đủ để chuyển một datagram qua từng liên kết trên đường đi?**

Địa chỉ IP chỉ dùng để xác định hai điểm đầu cuối trong môi trường liên mạng, không xác định các liên kết cụ thể cần đi qua. Mỗi một liên kết có thể dùng giao thức và công nghệ khác nhau; IP giúp xác định đầu cuối và hỗ trợ định tuyến, còn khi đã vào một mạng cụ thể thì phải dùng thêm địa chỉ tầng liên kết (MAC) để xác định máy đích trên liên kết đó. Vì vậy chỉ dùng IP là không đủ.

# **Câu 9: Vì sao bộ định tuyến (Router) có n giao diện thì cần có n địa chỉ IP?**

Trên bộ định tuyến có nhiều đầu cắm (mỗi đầu cắm là một giao diện / interface). Mỗi đầu cắm kết nối tới một mạng con hoặc một bộ định tuyến khác. Vì vậy câu trả lời ngắn gọn là: mỗi giao diện là một điểm kết nối tới một liên kết khác nhau, nên mỗi giao diện cần phải có một địa chỉ IP riêng.

# **Câu 10: Ví dụ truyền gói tin theo đường đi A \-\> R1 \-\> R2 \-\> B**

Giả sử máy A gửi gói tin cho máy B đi qua bộ định tuyến R1, sang R2 rồi đến B:

* Trường hợp 1: Trên liên kết giữa A và R1, địa chỉ MAC đích có trong khung tin là gì? \-\> Đáp án là MAC của R1 (MAC nguồn là MAC của A).  
* Trường hợp 2: Khi khung tin được truyền trên liên kết giữa R2 và B, địa chỉ IP nguồn của gói tin là gì? \-\> Đáp án là IP của A (cần đọc kỹ đề hỏi IP hay MAC, vì IP nguồn luôn là IP của máy gửi ban đầu A).

# **Câu 11: Tại sao tại bộ định tuyến trung gian (như R1), tầng Liên kết dữ liệu phải đóng gói lại khung tin nhận được?**

Đầu tiên router phải giải đóng gói khung tin nhận được ra, sau đó đóng gói lại thành khung mới rồi mới chuyển đi chứ không giữ nguyên khung cũ.

* Đáp án: Vì mỗi liên kết có thể dùng giao thức và địa chỉ tầng liên kết khác nhau (phải thay đổi địa chỉ MAC cho phù hợp với chặng kế tiếp).  
* Lưu ý các đáp án sai cần loại trừ: "bộ định tuyến phải thay đổi địa chỉ IP nguồn và đích" hoặc "bộ định tuyến thường nén khung".

# **PHẦN 2: PHÁT HIỆN LỖI, SỬA LỖI VÀ ĐÓNG KHUNG**

# **Câu 12: Khái niệm lỗi cụm (Burst Error)**

Lỗi cụm xảy ra trong trường hợp có từ 2 bit trở lên bị lỗi (2 hoặc nhiều hơn 2 bit bị lỗi).

# **Câu 13: Vì sao sửa lỗi khó hơn phát hiện lỗi?**

Vì muốn sửa lỗi thì cần phải biết chính xác vị trí của bit bị lỗi, còn phát hiện lỗi thì không cần phải biết chính xác vị trí bit lỗi.

# **Câu 14: Nhược điểm chính của phương pháp kiểm tra chẵn lẻ (Parity Check)**

Nếu số bit bị lỗi là một số chẵn thì phương pháp kiểm tra chẵn lẻ sẽ không phát hiện được. Nó có thể phát hiện nhiều hơn một bit lỗi, nhưng với điều kiện tổng số bit bị lỗi phải là số lẻ.

# **Câu 15: Phương pháp phát hiện lỗi thường dùng ở tầng Mạng và tầng Giao vận**

Tầng Mạng và tầng Giao vận thường sử dụng phương pháp Tổng kiểm tra (Checksum). Trong khi đó, mã vòng CRC không áp dụng cho tầng Mạng hay tầng Giao vận mà áp dụng ở tầng Liên kết dữ liệu.

# **Câu 16: Khoảng cách Hamming**

Khoảng cách Hamming giữa hai từ mã có cùng độ dài là số lượng vị trí bit mà hai từ mã có giá trị khác nhau.

# **Câu 17: Điều kiện để khung kiểm tra bằng CRC được chấp nhận ở bên nhận**

Khung tin kiểm tra bằng mã vòng CRC được chấp nhận (coi là đúng) khi Syndrome \= 0\.

* Lưu ý cách đọc đáp án: Đáp án có thể viết là "Phần dư (syndrome) khi chia cho đa thức sinh bằng 0". Cần hiểu đúng rằng syndrome chính là phần dư thu được khi lấy khung tin nhận được chia cho đa thức sinh, và phần dư đó bằng 0\.  
* Lưu ý bản chất: Chỉ "coi là đúng" vì trong trường hợp số lỗi vượt quá khả năng phát hiện của mã thì hệ thống vẫn không phát hiện ra được.

# **Câu 18: Số bit kiểm tra và khả năng phát hiện lỗi cụm của đa thức sinh bậc r**

Nếu đa thức sinh có bậc r thì bộ mã CRC sẽ tạo ra tương ứng r bit kiểm tra (ngoài phần dữ liệu cần truyền, thêm vào r bit kiểm tra; ví dụ mã (7,4) có 4 bit thông tin, độ dài từ mã là 7, suy ra r \= 3 bit kiểm tra). Khi đó, mã chắc chắn phát hiện được mọi lỗi cụm có độ dài nhỏ hơn hoặc bằng r (\<= r).

# **Câu 19: Các dạng bài tập tính toán phần kiểm soát lỗi**

* Dạng 1 — Kiểm tra chẵn lẻ (Parity Check): Cho một từ dữ liệu cụ thể, thêm 1 bit kiểm tra vào cuối để tạo từ mã gửi đi. Cần chú ý đề yêu cầu chẵn hay lẻ. Ví dụ cho chuỗi 7 bit "1010101" (có 4 bit 1): nếu dùng kiểm tra lẻ (tổng số bit 1 phải lẻ) thì thêm bit 1 vào cuối; nếu dùng kiểm tra chẵn thì thêm bit 0 vào cuối.  
* Dạng 2 — Khoảng cách Hamming: Cho một bộ mã gồm các từ mã, tính khoảng cách Hamming tối thiểu và suy ra bộ mã đảm bảo phát hiện tối đa bao nhiêu lỗi.  
* Dạng 3 — Tạo từ mã CRC ở bên gửi: Cho dữ liệu và đa thức sinh bậc r (ví dụ bậc 3). Thêm r bit 0 (ví dụ 3 bit 0\) vào cuối chuỗi dữ liệu (chẳng hạn 4 bit thành 7 bit), chia cho đa thức sinh lấy phần dư, sau đó thay phần dư đó vào r bit 0 ở cuối.  
* Dạng 4 — Kiểm tra từ mã CRC ở bên nhận: Cho đa thức sinh (ví dụ 1011\) và một từ mã nhận được cụ thể. Lấy từ mã nhận được chia cho đa thức sinh để tìm phần dư, rồi so sánh với 4 đáp án để khoanh kết quả đúng.

# **Câu 20: So sánh hai đa thức sinh x³ \+ x \+ 1 (1011) và x³ \+ 1 (1001)**

Cả hai đa thức đều tạo ra 3 bit kiểm tra, nhưng đa thức 1001 (x³ \+ 1\) phát hiện lỗi 2 bit kém hơn.

* Lý do cần khoanh: Vì x^(3k) \+ 1 chia hết cho x³ \+ 1, nên bộ mã này sẽ bỏ sót một số lỗi 2 bit cách nhau bội số của 3 (cách nhau 3 bit, 6 bit, 9 bit...).

# **Câu 21: Vì sao nên chia dữ liệu mạng thành nhiều khung nhỏ thay vì đóng gói trong một khung lớn?**

* Đáp án: Khi có lỗi xảy ra, nếu chia khung nhỏ thì chỉ phải truyền lại khung nhỏ bị lỗi (ít dữ liệu cần truyền lại hơn).  
* Loại trừ các đáp án sai như: "chia khung nhỏ để bỏ qua kiểm soát lỗi" hoặc "khung nhỏ không cần địa chỉ".

# **Câu 22: Đóng khung hướng ký tự — Kỹ thuật xử lý dữ liệu trùng cờ**

Khi dữ liệu chứa ký tự trùng với ký tự cờ (Flag), kỹ thuật được dùng là kỹ thuật chèn byte (Byte Stuffing): chèn thêm một ký tự đặc biệt (ví dụ ký tự ESC) vào trước byte dữ liệu trùng cờ đó.

# **Câu 23: Đóng khung hướng bit — Cờ đánh dấu đầu và cuối khung**

Mẫu cờ đánh dấu điểm bắt đầu và điểm kết thúc khung gồm 8 bit: bit đầu và bit cuối bằng 0, ở giữa là 6 bit 1 liên tiếp (01111110).

# **Câu 24: Cơ chế "bỏ qua im lặng" trong điều khiển lỗi**

Khi bên nhận phát hiện khung bị lỗi theo cơ chế "bỏ qua im lặng", bên nhận sẽ xử lý bằng cách: loại bỏ khung bị lỗi mà không thông báo cho bên gửi. Sau một thời gian chờ (timeout) không thấy phản hồi, bên gửi sẽ tự động truyền lại.

# **PHẦN 3: GIAO THỨC DLC VÀ ĐA TRUY NHẬP (CSMA, ALOHA)**

# **Câu 25: Đặc điểm của giao thức đơn giản ở tầng Liên kết dữ liệu**

Các giao thức chia làm 2 nhóm: nhóm cho kênh lý tưởng (không nhiễu) và nhóm cho kênh thực tế (có nhiễu). Trong nhóm kênh lý tưởng có giao thức đơn giản với đặc điểm: không có điều khiển luồng và không có kiểm soát lỗi. Khi tầng Mạng yêu cầu chuyển dữ liệu, tầng Liên kết nhận dữ liệu, đóng khung rồi gửi đi ngay (giả thiết kênh không nhiễu, không làm sai lệch bit). Tuy nhiên nếu tốc độ phát của bên gửi cao hơn khả năng xử lý của bên nhận thì vẫn xảy ra lỗi/mất dữ liệu, nên phải phát triển tiếp thành giao thức Dừng và Đợi.

# **Câu 26: Hoạt động của bên gửi trong giao thức Dừng và Đợi (Stop-and-Wait)**

Sau khi gửi đi một khung tin, bên gửi phải dừng lại chờ tín hiệu xác nhận (ACK) từ bên nhận gửi về thì mới tiếp tục gửi khung tiếp theo.

# **Câu 27: Kỹ thuật chèn bit (Bit Stuffing) ở bên gửi và bên nhận**

* Bên gửi: Trong chuỗi dữ liệu liên tiếp, nếu thấy một bit 0 theo sau là 5 bit 1 liên tiếp thì chèn thêm 1 bit 0 vào ngay sau đó để tránh trùng với mẫu cờ đầu/cuối khung.  
* Bên nhận: Đọc chuỗi bit nhận được; khi thấy bắt đầu bằng một bit 0, theo sau là 5 bit 1 liên tiếp rồi đến 1 bit 0 thì loại bỏ bit 0 chèn đó đi để khôi phục dữ liệu.

# **Câu 28: Giao thức Dừng và Đợi khi khung đến an toàn nhưng ACK bị mất**

Nếu khung dữ liệu đến bên nhận an toàn nhưng tín hiệu xác nhận ACK bị mất trên đường về, sau thời gian chờ mà vẫn không nhận được xác nhận từ bên thu, bên gửi sẽ phải gửi lại khung dữ liệu đó.

# **Câu 29: Xử lý khi bộ đệm máy nhận sắp đầy mà máy gửi gửi liên tục**

Theo cơ chế điều khiển luồng, máy nhận sẽ gửi tín hiệu yêu cầu máy gửi tạm dừng hoặc giảm tốc độ gửi.

* Lưu ý của giảng viên: Thực tế tham số điều chỉnh kích thước bộ đệm nằm trong giao thức TCP ở tầng Giao vận (tầng Liên kết không có cơ chế cửa sổ bộ đệm kiểu này), nhưng nếu đề thi hỏi thì chọn đáp án "gửi tín hiệu yêu cầu máy gửi dừng hoặc giảm tốc độ".

# **Câu 30: Ba nhóm giao thức Đa truy nhập**

Các giao thức đa truy nhập được chia thành 3 nhóm:

1. Truy cập ngẫu nhiên (Random Access): Đang được dùng cho mạng cục bộ (LAN).  
2. Truy cập có điều khiển (Controlled Access): Như trong mạng hình vòng trước đây, hiện nay ít dùng/bỏ.  
3. Kênh hóa (Channelization): Gồm phân chia theo tần số, phân chia theo thời gian, phân chia theo mã — áp dụng cho mạng thông tin di động.

# **Câu 31: Đặc điểm của phương pháp Truy cập ngẫu nhiên**

Không có trạm nào có quyền ưu tiên hơn trạm khác; các trạm phải cạnh tranh với nhau để giành quyền truy cập đường truyền.

# **Câu 32: Nguyên tắc hoạt động của đa truy nhập cảm sóng mang (CSMA)**

Kiểm tra (nghe) đường truyền trước khi gửi dữ liệu; nếu thấy đường truyền rảnh thì mới gửi.

# **Câu 33: Phương pháp kiên trì kiểm tra liên tục và gửi ngay khi rảnh**

CSMA có 3 phương pháp kiên trì: kiên trì với xác suất bằng 1, không kiên trì, và kiên trì với xác suất p. Phương pháp kiểm tra liên tục và gửi ngay khi đường truyền rảnh (dễ xảy ra xung đột) là phương pháp kiên trì với xác suất bằng 1\.

# **Câu 34: Xử lý khi phát hiện xung đột trong CSMA/CD**

Trong đa truy nhập cảm sóng mang phát hiện xung đột (CSMA/CD), khi trạm phát hiện có xung đột sẽ gửi đi một tín hiệu gây nhiễu (Jamming signal) để báo cho tất cả các trạm khác biết đã xảy ra xung đột.

# **Câu 35: Ba cơ chế tránh xung đột trong CSMA/CA**

Gồm 3 cơ chế:

1. Không gian liên khung (IFS): Để đề phòng trường hợp vừa nghe thấy kênh rảnh nhưng thực chất một trạm ở xa đang phát và sóng chưa tới nơi; chờ hết thời gian liên khung mà không có sóng thì mới chắc chắn không có trạm nào đang phát.  
2. Cửa sổ tranh chấp (Contention Window): Xử lý trường hợp có nhiều hơn một trạm cùng muốn truyền và cùng chờ hết không gian liên khung; tạo ra các khoảng thời gian chờ khác nhau để tránh nhiều trạm phát đồng thời gây xung đột.  
3. Xác nhận ACK: Dùng để xác nhận khung tin đã truyền thành công hay chưa.

# **Câu 36: Phương pháp thăm dò (Polling) khi thiết bị phụ không có dữ liệu gửi**

Trong phương pháp thăm dò (thuộc nhóm truy cập có điều khiển), khi thiết bị chính thăm dò mà thiết bị phụ không có dữ liệu để gửi, thiết bị phụ sẽ phản hồi bằng khung NAK.

# **Câu 37: Vì sao CSMA giảm được xung đột nhưng không loại bỏ hoàn toàn xung đột?**

Do có độ trễ lan truyền (trễ truyền tín hiệu) trên đường truyền.

# **Câu 38: Bài tập về giao thức ALOHA**

* Thời gian dễ bị xung đột: Trạm gửi khung 1000 bit trên kênh dùng chung tốc độ 1 Mbps. Thời gian dễ bị xung đột của ALOHA thuần là 2 ms, của ALOHA chia khe là 1 ms.  
* Thông lượng ALOHA thuần: Khung 1000 bit, kênh 1 Mbps, nếu hệ thống sinh ra 2000 khung/giây, tính thông lượng theo công thức S \= G \* e^(-2G) sẽ ra xấp xỉ 3,7%. (Ghi chú: trong lời giảng thầy có nhẩm nhanh nhắc hệ số tải 0,5 nhưng chốt kết quả cần nhớ là 3,7%; theo công thức chính xác với 2000 khung/s thì G \= 2 và S \= 2 \* e^(-4) ≈ 3,7%).

# **Câu 39: Bài tập CSMA kiên trì với xác suất p**

Một trạm dùng phương pháp kiên trì với xác suất p \= 0,2. Khi thấy đường truyền rảnh, trạm hành động như thế nào?

* Đáp án: Gửi dữ liệu với xác suất 0,2 và chờ ở khe thời gian tiếp theo với xác suất 0,8.

# **Câu 40: Vì sao trong CSMA/CA trạm đích phải gửi ACK, còn trong CSMA/CD thì không?**

* Trong CSMA/CD (dùng cho mạng có dây), mức tín hiệu đủ để trạm gửi tự phát hiện có xảy ra xung đột hay không; nếu không thấy xung đột thì hiểu rằng khung đã tới đích thành công.  
* Trong CSMA/CA (dùng cho mạng không dây), tín hiệu phản hồi bị suy hao đến mức không thể phát hiện được có va chạm hay không. Vì vậy trạm gửi không thể dựa vào phát hiện xung đột để kết luận khung bị mất hay thành công, nên bắt buộc phải có tín hiệu ACK từ bên nhận.

# **PHẦN 4: MẠNG ETHERNET, WLAN, SWITCH VÀ VLAN**

# **Câu 41: Loại dịch vụ mạng Ethernet cung cấp**

Ở tầng liên kết dữ liệu, Ethernet cung cấp dịch vụ không kết nối và không tin cậy.

# **Câu 42: Tác dụng của trường Type trong khung Ethernet**

Báo cho biết loại dữ liệu được đóng gói từ tầng trên đưa xuống là gì (ví dụ gói tin IP hay gói tin ARP). Đáp án chọn: cho biết giao thức tầng trên của dữ liệu được đóng gói.

# **Câu 43: Độ dài tối thiểu và tối đa của trường dữ liệu khung Ethernet**

Tính riêng trường dữ liệu (payload) trong khung Ethernet: tối thiểu là 46 byte và tối đa là 1500 byte.

# **Câu 44: Loại địa chỉ của địa chỉ nguồn trong khung Ethernet**

Địa chỉ nguồn trong khung Ethernet luôn là địa chỉ của một máy cụ thể phát khung tin \-\> chọn đáp án Unicast (đơn hướng).

# **Câu 45: Địa chỉ quảng bá (Broadcast) trong mạng Ethernet**

Là địa chỉ FF:FF:FF:FF:FF:FF (cả 6 byte, tức 48 bit đều bằng 1).

# **Câu 46: Cách phân biệt địa chỉ MAC đích là Unicast hay Multicast**

Xác định dựa vào bit có trọng số thấp nhất của byte đầu tiên.

# **Câu 47: Hiện tượng thu nhiều tín hiệu khác pha trong mạng WLAN**

Trong mạng LAN không dây (WLAN), hiện tượng máy thu nhận được nhiều tín hiệu ở các pha khác nhau từ cùng một nguồn phát do sóng bị phản xạ được gọi là truyền đa đường (Multipath).

# **Câu 48: Thiết bị kết nối WLAN với mạng có dây hoặc không dây khác**

Kết nối thông qua thiết bị gọi là Điểm truy cập (Access Point \- AP).

# **Câu 49: Khái niệm mạng VLAN**

VLAN là mạng LAN logic được cấu hình bằng phần mềm, không phụ thuộc vào vị trí vật lý của các thiết bị.

# **Câu 50: Bài tập nhận diện địa chỉ MAC Multicast**

Đáp án mẫu giảng viên đọc để ghi nhớ là địa chỉ Multicast: 23:5A:10:2B:3C:4D (trong đó dấu hai chấm ngăn cách giữa từng byte). Cần ôn thêm cách phân biệt giữa địa chỉ Unicast và Multicast.

# **Câu 51: Bài tập tính số byte đệm (Padding) trong khung Ethernet**

Một host Ethernet nhận 42 byte dữ liệu từ tầng trên đưa xuống. Hỏi cần đệm thêm bao nhiêu byte vào trường dữ liệu?

* Đáp án: Vì độ dài tối thiểu của trường dữ liệu là 46 byte nên cần đệm thêm 4 byte (46 \- 42 \= 4).

# **Câu 52: Bài tập đếm miền xung đột và miền quảng bá của Switch**

Một Switch kết nối với 4 máy tính trong cùng một mạng LAN. Mô hình này có bao nhiêu miền xung đột và bao nhiêu miền quảng bá?

* Đáp án: Có 4 miền xung đột và 1 miền quảng bá.

# **Câu 53: Bài tập xử lý khung Broadcast trên Switch**

Bảng địa chỉ MAC của Switch đã có máy A (cổng 1\) và máy B (cổng 2). Máy A gửi một khung có địa chỉ MAC đích là FF:FF:FF:FF:FF:FF (6 byte đều bằng 1, tức là gửi quảng bá). Switch xử lý khung này như thế nào?

* Đáp án: Khung tin đi vào Switch qua cổng 1; khi nhận thấy đây là khung quảng bá, Switch sẽ chuyển khung ra tất cả các cổng còn lại trừ cổng 1 (cổng nối với máy A đã gửi khung vào).

# **Câu 54: Bài tập tình huống triển khai VLAN**

Giả sử các máy tính của phòng Kế toán nằm rải rác ở 2 tầng, mỗi tầng dùng một Switch. Muốn các máy này thuộc cùng một nhóm và cùng một miền quảng bá riêng mà không cần đi lại dây, giải pháp là gì?

* Đáp án: Cấu hình VLAN cho các máy phòng Kế toán trên các Switch.

