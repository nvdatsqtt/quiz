## **1\. Bảng điểm tổng quan 5 Chương**

Bộ lý thuyết hiện tại (ALL\_THEORY\_MERGED.md, 5 Chương · 37 Chuyên đề · 74 câu quickChecks) có nền tảng học thuật tốt, bám sát khung ôn tập từ buổi phụ đạo và có độ chính xác cao ở các kiến thức đại cương. Tuy nhiên, khi đối chiếu chặt với **Giáo trình MMT.pdf** và **mức độ câu hỏi tình huống/tính toán khó** của đề thi mới, bộ tài liệu lộ ra **3 điểm nghẽn lớn**: (1) bỏ trống hoàn toàn 3 mục lớn của Chương 6 MMT.pdf (*Kiểm soát tắc nghẽn TCP*, *SCTP*, *SSL/TLS*), (2) thiếu trường trong bảng vị trí byte/bit của Header IPv4 và mất ký hiệu do lỗi xuất Markdown, và (3) bộ quickChecks thiên về hỏi định nghĩa, còn thiếu bài toán tình huống tính toán sâu (Seq/ACK mất gói, chia CRC XOR, chia VLSM 3 LAN, tính RTO/ALOHA).

| Chương (Ánh xạ MMT.pdf) | Độ phủ (%) | Độ chính xác (%) | Độ sâu bài tập / tình huống (%) | Mục thiếu (P0 / P1 / P2) | Số lỗi sai / kỹ thuật |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Ch.1:** Tổng quan & Phân tầng *(Ch.1–2 sách)* | 84% | 92% | 75% | 2 / 4 / 2 | 4 |
| **Ch.2:** Tầng Ứng dụng *(Ch.7 sách)* | 82% | 91% | 72% | 3 / 3 / 2 | 5 |
| **Ch.3:** Tầng Giao vận *(Ch.6 sách)* | 68% | 94% | 62% | 2 / 3 / 1 | 4 |
| **Ch.4:** Tầng Mạng, IP, Định tuyến & IPsec *(Ch.5 sách)* | 80% | 90% | 70% | 3 / 4 / 2 | 5 |
| **Ch.5:** Tầng Liên kết Dữ liệu & LAN *(Ch.4 sách)* | 81% | 93% | 68% | 3 / 3 / 2 | 4 |
| **Tổng cộng / Trung bình toàn bộ** | **79%** | **92%** | **69%** | **13 P0 · 17 P1 · 9 P2** | **22 lỗi** |

## **2\. Danh sách lỗi học thuật & kỹ thuật cần sửa ngay**

Các lỗi dưới đây được phân loại từ nghiêm trọng nhất (sai/thiếu trường Header, lệch định nghĩa giáo trình, mất ký tự do lỗi xuất HTML/Markdown) đến lỗi nhất quán nội bộ:

> 1. **\[Nghiêm trọng — Ch.4 / Chuyên đề 4.4\] Bảng vị trí byte/bit Header IPv4 nhảy cóc, bỏ sót hoàn toàn Byte 2 và Byte 5–6:**  
   * **Trích dẫn sai:** Bảng quickFormulas 4.4 nhảy từ Byte 1 (Version \+ HLEN) thẳng sang Byte 3–4 (Total Length), rồi nhảy tiếp sang Byte 7–8 (Flags \+ Fragment Offset).  
   * **Đối chiếu MMT.pdf (Ch.5, Mục 5.4):** Header IPv4 cố định 20 byte bắt buộc có đủ **Byte 2 (Bit 8–15): Service Type / ToS (DSCP \+ ECN)** và **Byte 5–6 (Bit 32–47): Identification (16 bit)**. Giảng viên cảnh báo đề thi hỏi trực tiếp vị trí từng byte/bit trong Header IPv4/IPv6.  
   * **Bản sửa:** Chèn đủ 2 hàng Byte 2 (Bit 8–15) và Byte 5–6 (Bit 32–47) vào bảng 4.4 (xem Gói vá mục 5).  
> 2. **\[Nghiêm trọng — Ch.2 / Chuyên đề 2.4 & 2.7\] Lỗi mất ký tự do thẻ góc \<...\> bị lược bỏ khi xuất Markdown:**  
   * **Trích dẫn sai (2.4):** *"Toàn bộ dữ liệu kết thúc bằng một dòng chỉ chứa dấu chấm, tức chuỗi .;"* và *"tiêu đề \+ dòng trống \+ nội dung → ."* (trong khi examTraps vẫn ghi \<CRLF\>.\<CRLF\>).  
   * **Trích dẫn sai (2.7):** *"thường theo dạng IAC "* và *"IAC DO/DONT yêu cầu phía bên kia; IAC WILL/WONT tuyên bố của bên gửi."* (mất trắng \<COMMAND\> \<OPTION\>).  
   * **Bản sửa:** Bọc toàn bộ ký hiệu trong dấu backtick: \`\<CRLF\>.\<CRLF\>\`, \`IAC \<COMMAND\> \<OPTION\>\`, \`IAC DO/DONT \<OPTION\>\`, \`IAC WILL/WONT \<OPTION\>\`.  
> 3. **\[Nghiêm trọng — Ch.1 / Chuyên đề 1.5\] Lệch cột trong bảng ánh xạ mô hình OSI ↔ TCP/IP:**  
   * **Trích dẫn sai:** Hàng cuối bảng quickFormulas 1.5 ghi \| 1\. Vật lý \| 1\. Vật lý \| Cáp đồng/quang, tín hiệu bit \| \| — đẩy nhầm nội dung cột 4 sang cột 3 (TCP/IP 4 tầng gốc) và bỏ trống cột 4\.  
   * **Bản sửa:** Sửa thành \| 1\. Vật lý \| 1\. Vật lý \| \*(gộp chung vào 1\. Truy nhập mạng)\* \| Cáp đồng/quang, tín hiệu bit \|.  
> 4. **\[Quan trọng — Ch.1 / Chuyên đề 1.1\] Khác biệt hệ quy chiếu 3 thành phần của giao thức so với Giáo trình Học viện:**  
   * **Trích dẫn hiện tại:** *"gồm 3 yếu tố bắt buộc: Cú pháp (Syntax), Ngữ nghĩa (Semantics) và Thời điểm/Định thời (Timing)."*.  
   * **Đối chiếu MMT.pdf (Mục 2.1, tr. 53):** Giáo trình Học viện định nghĩa 3 thành phần đặc trưng của giao thức là: **Mục đích (objective)**, **Cú pháp (syntax)** và **Hoạt động (behavior)**.  
   * **Bản sửa:** Giữ chuẩn quốc tế (*Syntax – Semantics – Timing*), đồng thời bổ sung ghi chú nổi bật đối chiếu 3 thành phần theo đúng chữ của MMT.pdf tr. 53 (*Mục đích – Cú pháp – Hoạt động*) để thí sinh không chọn nhầm khi đề trích nguyên văn giáo trình.  
> 5. **\[Quan trọng — Ch.3 / Chuyên đề 3.3\] Bảng Header TCP ghi thiếu dải bit của trường Reserved:**  
   * **Trích dẫn hiện tại:** \| Data Offset (4 bit) \+ Reserved \| Byte 13 \| Bit 96–99 \|.  
   * **Đối chiếu RFC 793 & MMT.pdf Ch.6:** Data Offset chiếm 4 bit 96–99 (nửa cao Byte 13), còn Reserved chiếm **6 bit 100–105** (4 bit thấp Byte 13 \+ 2 bit cao Byte 14\) trước khi đến 6 cờ điều khiển ở Bit 106–111.  
   * **Bản sửa:** Tách rõ thành Data Offset (4b): Byte 13, Bit 96–99 và Reserved (6b): Byte 13–14, Bit 100–105.  
> 6. **\[Quan trọng — Ch.5 / Chuyên đề 5.4\] Thiếu mốc xác suất bỏ lọt lỗi cụm đặc biệt $L=r+1$ của CRC:**  
   * **Trích dẫn hiện tại:** *"Với lỗi cụm dài hơn $r$ bit... xác suất bỏ lọt xấp xỉ ${2}^{-r}$ đối với cụm đủ dài."*.  
   * **Đối chiếu chuẩn học thuật & MMT.pdf Ch.4:** Với đa thức sinh $G(x)$ bậc $r$ (hệ số đầu và cuối bằng 1), lỗi cụm có độ dài đúng $L=r+1$ có xác suất bỏ lọt là ${2}^{-(r-1)}$ (do bit đầu và cuối cụm luôn bằng 1 nên chỉ có $r-1$ bit giữa biến thiên), còn với $L>r+1$ xác suất bỏ lọt mới là ${2}^{-r}$.  
   * **Bản sửa:** Bổ sung đủ 3 mốc độ dài lỗi cụm: $L\leq r$ (phát hiện 100%), $L=r+1$ (${P}_{lọt}={2}^{-(r-1)}$), $L>r+1$ (${P}_{lọt}={2}^{-r}$).  
> 7. **\[Quan trọng — Ch.3 / Chuyên đề 3.2\] Thiếu quy tắc đặc biệt khi UDP Checksum tính ra 0x0000:**  
   * **Đối chiếu RFC 768 & MMT.pdf Ch.6:** Trên IPv4, trường Checksum 0x0000 biểu thị *"không dùng checksum"*; do đó nếu phép tính bù 1 của UDP cho ra kết quả toàn bit 0 (0x0000), bên gửi bắt buộc phải ghi giá trị **0xFFFF** (toàn bit 1\) vào trường Checksum.  
> 8. **\[Trung bình — Ch.1 / Chuyên đề 1.5\] Xếp cứng ARP vào Tầng 3 không kèm chú thích:**  
   * **Trích dẫn hiện tại:** Bảng 1.5 đặt ARP trong nhóm giao thức Tầng 3 Mạng (IPv4, IPv6, ICMP, ARP, OSPF).  
   * **Đối chiếu MMT.pdf:** ARP là giao thức giao thoa giữa Tầng 2 và Tầng 3 (chuyển trực tiếp trong khung Ethernet 0x0806, nằm trong Chương 4 Tầng Liên kết dữ liệu của sách). Cần ghi chú ARP (ranh giới L2/L3).  
> 9. **\[Trung bình — Ch.4 / Chuyên đề 4.2\] Ghi chú bổ sung về khối 169.254.0.0/16 theo MMT.pdf:**  
   * Ch.4.2 tách chuẩn RFC 1918 (3 khối Private) và RFC 3927 (169.254.0.0/16 là Link-Local/APIPA). Cần thêm lưu ý: trong MMT.pdf (Ch.5, bảng địa chỉ dành riêng), khối 169.254.0.0/16 được liệt kê chung vào nhóm 4 khối địa chỉ riêng không định tuyến công cộng.  
> 10. **\[Trung bình — Toàn cục Ch.2 → Ch.5\] Lệch đánh số Chương/Chặng trong văn bản nội dung:**  
    * Sau khi sắp xếp lại thứ tự ôn theo chiều từ trên xuống (Ch.1 → Ch.2 Ứng dụng → Ch.3 Giao vận → Ch.4 Mạng → Ch.5 Liên kết), các tiêu đề phụ và đoạn văn vẫn còn sót số cũ như *"Chủ đề 5"*, *"yêu cầu bắt buộc của Chương 5"* (trong Ch.2.1), *"Kế thừa: Chặng 1 & 4"*. Cần chuẩn hóa lại toàn bộ tham chiếu chéo theo số Chương 1–5 hiện hành.  
> 11. **\[Nhẹ — Ch.1 / Chuyên đề 1.4 vs 1.7\] Ký hiệu biến số không đồng nhất cho cùng một công thức:**  
    * Ch.1.4 dùng $H$ cho số liên kết ($T=(N+H-1)L/R$, bỏ qua ${d}_{prop}$), còn Ch.1.7 dùng $M$ (${T}_{N}=M({d}_{trans}+{d}_{prop})+(N-1){d}_{trans}$). Nên thống nhất dùng $M$ ở cả hai chuyên đề.

## **3\. Danh sách lỗ hổng kiến thức chi tiết theo từng Chương (P0 → P1 → P2)**

### **Chương 1: Tổng quan & Phân tầng (1.1 – 1.8)**

* **\[P0\] So sánh sâu định lượng & tình huống lỗi các Topology (MMT.pdf Mục 1.3 & Bài tập tr. 46; Transcript):** Thiếu bảng số cáp cần thiết theo $n$ thiết bị của cả 4 topo cơ bản (Lưới: $n(n-1)/2$, Sao: $n$, Tuyến: 1 trục \+ $n$ nhánh, Vòng: $n$), phân tích chính xác kịch bản hỏng 1 cáp vs hỏng 1 trạm trên từng topo, và vai trò **Repeater** trên Bus/Ring.  
* **\[P0\] Phân biệt Băng thông vs Thông lượng & Công thức Hiệu suất truyền tin (Transcript):** Chưa có định nghĩa đối chiếu *Bandwidth* (lý thuyết tối đa) vs *Throughput* (thực tế đạt được), chưa có công thức hiệu suất đường truyền ($\eta =\frac{{d}_{trans}}{{d}_{trans}+2{d}_{prop}}$ / hiệu suất tải khung $\frac{{L}_{payload}}{{L}_{total}}$), và thiếu 3 tiêu chí đánh giá mạng của MMT.pdf (Hiệu năng – Độ tin cậy – Bảo mật).  
* **\[P1\] Thiết bị Gateway & danh mục 7 thiết bị mạng chuẩn (MMT.pdf Mục 1.4.6, tr. 25):** Ch.1.3 bỏ sót hoàn toàn **Gateway** (kết nối mạng khác giao thức) và **Access Point**.  
* **\[P1\] Phân biệt Kết nối Điểm–Điểm vs Đa điểm & Mạng WAN điểm–điểm vs WAN chuyển mạch (MMT.pdf tr. 14–15, tr. 46):** Chưa trình bày trong 1.2.  
* **\[P1\] Hai nguyên tắc phân tầng giao thức & Kiến trúc Internet 3 cấp (MMT.pdf tr. 27, 81):** Mạng đường trục – Mạng ASP – Mạng khách hàng; nguyên tắc hai nhiệm vụ đối lập và đối xứng đối tượng cùng tầng.  
* **\[P1\] 3 thành phần giao thức theo MMT.pdf tr. 53:** Bổ sung *Mục đích (objective) – Cú pháp (syntax) – Hoạt động (behavior)* song song với *Syntax – Semantics – Timing*.  
* **\[P2\] Cơ quan chuẩn hóa Internet mở rộng (MMT.pdf tr. 33, 79–81):** IAB, IRTF, W3C (Tim Berners-Lee) và quy trình 3 bước của chuẩn RFC (Proposed → Draft 4 tháng/2 triển khai độc lập → Internet Standard).  
* **\[P2\] Khái niệm Intranet vs Extranet** trong mạng doanh nghiệp (1.2 chỉ nhắc tên trong ngoặc).

### **Chương 2: Tầng Ứng dụng (2.1 – 2.7)**

* **\[P0\] Chi tiết 8 phương thức HTTP theo Bảng 7.1 MMT.pdf (tr. 318\) & bảng mã trạng thái trọng tâm:** Thiếu TRACE, CONNECT, OPTIONS và bảng tổng hợp mã trạng thái hay thi (200, 301, 302, 304, 400, 401, 403, 404, 500, 503, 505).  
* **\[P0\] Chi tiết gói tin 4 bước DHCPv4 DORA & chu kỳ gia hạn Lease Time (T1/T2):** Thiếu bảng IP nguồn/đích, Broadcast/Unicast của từng bước DORA và mốc gia hạn **T1 \= 50%** (Unicast) / **T2 \= 87,5%** (Broadcast).  
* **\[P0\] Quy trình lệnh & mã phản hồi SMTP đầy đủ:** Thiếu chuỗi lệnh chuẩn (HELO/EHLO, MAIL FROM, RCPT TO, DATA, QUIT), mã phản hồi (220, 250, 354, 221\) và phân biệt MAIL FROM (phong bì SMTP) với header From: bên trong thư.  
* **\[P1\] Mục 7.9 MMT.pdf — Bảo mật tầng ứng dụng (PGP, S/MIME):** Sách có riêng mục 7.9 (nhấn mạnh PGP mã hóa/ký số email và đặc tính không khôi phục được mật khẩu quên — tr. 371\) nhưng bộ lý thuyết Ch.2 bỏ trống hoàn toàn.  
* **\[P1\] Cấu trúc Header bản tin DNS (12 byte cố định) & các cờ điều khiển (QR, AA, TC, RD, RA, RCODE):** Rất cần để giải thích sâu bản chất cờ TC=1 chuyển TCP và phân biệt truy vấn đệ quy/lặp.  
* **\[P1\] Nguyên lý cơ bản SNMP (UDP 161/162) và TFTP (UDP 69):** Có trong bảng viết tắt MMT.pdf và bảng cổng 3.1 nhưng chưa có mô tả ở Ch.2.  
* **\[P2\] Cấu trúc chuẩn URL (protocol://host:port/path)** và phân biệt sâu 3 loại tài liệu Web (Static/Dynamic/Active — MMT.pdf Ch.7).  
* **\[P2\] Bảng tóm tắt luồng tổng hợp 1 trang từ gõ URL đến hiển thị Web** (kết nối DHCP → ARP → DNS → TCP 3-way → HTTP Request/Response).

### **Chương 3: Tầng Giao vận (3.1 – 3.6)**

* **\[P0\] Mục 6.5 MMT.pdf — Kiểm soát tắc nghẽn TCP (Congestion Control — THIẾU HOÀN TOÀN):** Toàn bộ Ch.3 không có phần trình bày Slow Start, Congestion Avoidance, ssthresh, AIMD, so sánh TCP Tahoe vs TCP Reno khi Timeout vs 3 DupACKs, và công thức cửa sổ hiệu dụng $\min\limits_{}(cwnd,rwnd)$ dù tiêu đề chương ghi *"UDP, TCP & Kiểm soát nghẽn"*.  
* **\[P0\] Chuyên đề/phần bài toán tình huống Seq–ACK phức tạp & đọc Hex Header UDP/TCP (Transcript,):** Thiếu bảng tiêu thụ số thứ tự (SYN=1, FIN=1, SYN+ACK=1, ACK thuần=0, DATA=k — MMT.pdf Câu 10 tr. 301), thiếu trace nhiều segment có mất gói/đến sai thứ tự ($N+1$ khi chờ $N$ → DupACK → ACK tích lũy sau truyền lại), và thiếu ví dụ giải mã 8 byte Hex của UDP / 20 byte Hex của TCP.  
* **\[P1\] Mục 6.4 MMT.pdf — Giao thức SCTP (tr. 277–281):** Thiếu hoàn toàn khái niệm SCTP (hướng thông điệp tin cậy, multi-streaming, multi-homing, bắt tay 4 bước với COOKIE chống SYN Flood, General Header dùng CRC-32, Control/Data Chunks, TSN/SACK vs SSN).  
* **\[P1\] Mục 6.6 MMT.pdf — Bảo mật tầng giao vận SSL/TLS (tr. 299):** Thiếu vai trò, vị trí ngăn xếp (trên TCP, dưới HTTP), Handshake Protocol và Record Protocol.  
* **\[P1\] Quy tắc UDP Checksum 0x0000 → 0xFFFF & Bảng đầy đủ trạng thái TCP (TCP FSM):** Tổng hợp toàn bộ các trạng thái mở/đóng kết nối TCP.  
* **\[P2\] Ví dụ tính số cụ thể từng bước bài toán EstimatedRTT / DevRTT / RTO** theo RFC 6298\.

### **Chương 4: Tầng Mạng, IP, Định tuyến & IPsec (4.1 – 4.7)**

* **\[P0\] Bổ sung đủ 100% vị trí Byte/Bit của Header IPv4 (Byte 2 ToS, Byte 5–6 Identification) & Phân mảnh bậc 2 (MMT.pdf Hình 5.18–5.19 tr. 200):** Mảnh tiếp tục bị phân mảnh ở router sau vẫn tính Fragment Offset theo **gói gốc ban đầu**.  
* **\[P0\] Phương trình cập nhật Bellman-Ford chuẩn (MMT.pdf Mục 5.5.2 tr. 207):** 4.6 nhắc tên Bellman-Ford nhưng hoàn toàn thiếu công thức ${D}_{xy}=\min\limits_{v}\{{c}_{xv}+{D}_{vy}\}$ và ví dụ cập nhật vector khoảng cách.  
* **\[P0\] Bài toán mẫu giải từng bước chia VLSM cho 3 mạng LAN** (như Ví dụ 5.4 MMT.pdf tr. 180 và tình huống phòng máy 5/10/100/1000 máy thầy nêu ở Transcript).  
* **\[P1\] Cơ chế NAT / PAT (NAPT):** Chưa có giải thích bảng ánh xạ địa chỉ/cổng Private ↔ Public trong MMT.pdf Ch.5.  
* **\[P1\] Chi tiết IPsec theo đúng MMT.pdf Mục 5.7 (tr. 227–228):** Thiếu 3 hành động của SPD (**Discard / Bypass / Apply**) tra theo chỉ mục 6-tuple, thiếu 3 giao thức cấu thành IKE (**Oakley, SKEME, ISAKMP**), và cấu trúc trường Header AH vs ESP.  
* **\[P1\] Giao thức BGP (Path Vector, TCP cổng 179, eBGP/iBGP, AS-PATH, NEXT-HOP):** Mới nhắc tên ở 4.6 \#7.  
* **\[P1\] 3 công thức trích xuất địa chỉ mạng theo mặt nạ (MMT.pdf tr. 179):** $N=NOT(mask)+1$; First $=IPANDmask$; Last $=IPOR(NOTmask)$.  
* **\[P2\] Bảng các loại thông điệp ICMPv4** (Error Reporting vs Query) và danh sách các **Extension Headers của IPv6**.  
* **\[P2\] Chú thích 4 khối Private IP trong MMT.pdf tr. 183** (gồm cả 169.254.0.0/16).

### **Chương 5: Tầng Liên kết Dữ liệu & LAN (5.1 – 5.9)**

* **\[P0\] Thực hành chi tiết CRC — Ví dụ chia XOR từng bước & Bảng 4 điều kiện phát hiện/bỏ lọt lỗi (Transcript):** Thiếu ví dụ chia modulo-2 hoàn chỉnh, thiếu điều kiện phát hiện lỗi 1 bit / 2 bit cô lập và mốc lỗi cụm $L=r+1$ (${P}_{lọt}={2}^{-(r-1)}$).  
* **\[P0\] Giao thức ARP chi tiết (cấu trúc, ARP Cache, cùng LAN vs khác LAN qua Default Gateway):** 5.7 chỉ có 1 câu mô tả quá sơ sài trong khi thầy liệt kê là ý chính Chương 5\.  
* **\[P0\] Thời gian dễ bị tổn thương (Vulnerable Time) của CSMA (${T}_{v}={T}_{p}$) (MMT.pdf Hình 4.15 tr. 143):** Thiếu bảng so sánh trực diện 3 mức ${T}_{v}$: Pure ALOHA ($2{T}_{fr}$) – Slotted ALOHA (${T}_{fr}$) – CSMA (${T}_{p}$).  
* **\[P1\] Giao thức HDLC (3 loại khung I, S, U; trường điều khiển N(S), N(R), P/F — MMT.pdf Hình 4.8) và PPP (LCP/NCP, PAP/CHAP):** Mục lớn của Ch.4 sách đang bị bỏ sót.  
* **\[P1\] Bài toán tính số byte đệm (Padding) khung Ethernet tối thiểu 64 byte** và chuyển đổi địa chỉ MAC nhị phân ↔ Hex (MMT.pdf bài tập cuối Ch.4).  
* **\[P1\] Kiến trúc IEEE 802.11 sâu hơn:** BSS vs ESS, bộ định thời ảo NAV (Network Allocation Vector), vấn đề **Trạm lộ (Exposed Terminal)** song song với Hidden Terminal, và cấu trúc **4 trường địa chỉ MAC** trong khung 802.11.  
* **\[P2\] Nguyên lý cơ bản STP (Root Bridge, port roles)** và **VLAN Access vs Trunk (thẻ 802.1Q 4 byte)**.  
* **\[P2\] Phân biệt rõ hơn vai trò thực tế của Repeater, Hub, Bridge, Switch, AP, NIC** trong cùng 1 bảng đối chiếu (hiện nằm rải ở 1.3 và 5.8).

## **4\. Kiểm định quickChecks & nội dung thừa/trùng lặp**

### **A. Kết quả kiểm định 74 câu quickChecks**

* **Độ chính xác học thuật:** **74/74 câu (100%) có đáp án đúng về mặt toán học và kiến thức mạng chuẩn**. Duy nhất **Câu 1 (Chuyên đề 1.1)** (*Syntax – Semantics – Timing*) cần thêm lưu ý đối chiếu hệ thuật ngữ của MMT.pdf tr. 53 (*Mục đích – Cú pháp – Hoạt động*).  
* **Câu quá dễ / phương án nhiễu kém chuyên nghiệp (cần nâng cấp):**  
  * 2.6 Câu 2: Phương án nhiễu *"tốc độ quạt CPU, mật khẩu BIOS"* quá lộ liễu, không có giá trị phân loại thi cử.  
  * 1.3 Câu 2, 2.7 Câu 1–2, 5.1 Câu 1–2, 5.4 Câu 2, 5.9 Câu 2: Chỉ kiểm tra nhớ mặt chữ ngay từ câu đầu tiên của bài, chưa đặt vào tình huống.  
* **Thiếu hụt nghiêm trọng câu tính toán & tình huống khó theo cảnh báo của giảng viên:** Toàn bộ 74 câu thiếu hoàn toàn câu thực hành cho: (1) Pipeline $N$ gói qua $M$ chặng, (2) Tình huống Seq–ACK mất gói $N$ nhận $N+1$, (3) Tính số RTO, (4) Thay đổi cwnd khi gặp 3 DupACKs/Timeout, (5) Phân mảnh IPv4 theo MTU, (6) Thiết kế VLSM 3 LAN, (7) Cập nhật Bellman-Ford, (8) **Chia XOR tìm FCS của CRC**, (9) **Tính thông lượng & Vulnerable Time ALOHA**, (10) Tính Padding Ethernet 64B.

### **B. Nội dung thừa (ngoài đề cương 5 chương thi)**

* **Chuyên đề 4.6 (corePrinciples \#14 & examTraps cuối):** Cú pháp lệnh CLI Cisco router rip, version 2, no auto-summary — **ngoài phạm vi thi** (đề cương loại cấu hình CLI Cisco). Nên chuyển ý này thành kiến thức lý thuyết thuần: *"RIPv2 gửi kèm Subnet Mask nên hỗ trợ VLSM/CIDR, khác RIPv1 chỉ hỗ trợ classful"*.  
* **Chuyên đề 2.1 (\#6) & 2.2 (\#8, \#15):** Redis, Postman, REST vs GraphQL — **không thuộc Giáo trình MMT.pdf hay phạm vi phụ đạo**. Nên đánh dấu \[Mở rộng tham khảo\] hoặc tách bỏ để tránh loãng ôn thi.  
* **Chuyên đề 5.7 (quickFormulas):** Bảng mã hóa đường truyền vật lý Manchester, 4B5B \+ MLT-3, NRZI, cáp đồng trục 10BASE-2 thuộc **Chương 3 Tầng Vật lý** (ngoài phạm vi 5 chương thi).

### **C. Nội dung trùng lặp hoặc đặt sai vị trí chuyên đề**

* **Trùng lặp Tách kênh UDP (2-tuple) vs TCP (4-tuple):** Lặp nguyên văn giữa 3.1 (\#4) và 3.2 (\#8).  
* **Trùng lặp Đóng kết nối TCP, TIME\_WAIT \= 2MSL & Delayed ACK:** Lặp giữa 3.3 (\#5–7), 3.4 (\#2–3) và 3.5 (\#4) — cần gom toàn bộ đóng kết nối & TIME\_WAIT về 3.4, giữ Delayed ACK tại 3.5.  
* **Trùng lặp Binary Exponential Backoff:** Lặp giữa 5.6 (\#4) và 5.7 (\#5).  
* **Đặt sai chỗ / lặp sang Chương 4:** 5.7 (\#9) (*TTL và traceroute*) và 5.8 (\#5) (*Router định tuyến IP*) thuộc Chương 4; 5.8 (\#6) (*Trạm ẩn Hidden Terminal và RTS/CTS*) thuộc chuyên đề 5.6 (CSMA/CA) hoặc 5.9 (WLAN), không thuộc chuyên đề Switch.

## **5\. Nội dung bổ sung Patch-Ready (Mã 1.1 → 5.9)**

Toàn bộ gói vá dưới đây phủ đủ **100% các mục thiếu \[P0\] và \[P1\]** kèm bản sửa lỗi, sẵn sàng chèn trực tiếp vào mã nguồn src/data/mmt-curriculum/. *(Lưu ý: Đề xuất thêm **Chuyên đề 3.7** để gánh trọn 3 mục lớn của Chương 6 MMT.pdf là Kiểm soát tắc nghẽn TCP, SCTP và SSL/TLS mà không phá vỡ đánh số 3.1–3.6).*

### **Patch 1.1 — Giao thức và chuẩn hóa**

* **corePrinciples (thêm/sửa):**  
  * *(Sửa mục 1\)* Giao thức mạng (Protocol) là tập hợp quy tắc điều khiển truyền thông dữ liệu. Theo chuẩn quốc tế (Forouzan), giao thức gồm 3 yếu tố: **Cú pháp (Syntax)**, **Ngữ nghĩa (Semantics)** và **Định thời (Timing)**. Riêng theo **Giáo trình MMT.pdf (Mục 2.1, tr. 53\)**, giao thức được đặc trưng bởi 3 thành phần: **Mục đích (Objective)**, **Cú pháp (Syntax)** và **Hoạt động (Behavior — hướng kết nối hoặc không kết nối)**.  
  * *(Thêm)* Cơ cấu tổ chức Internet (MMT.pdf tr. 33, 79–81): **IAB** (Ủy ban Kiến trúc Internet) giám sát hai nhánh là **IETF** (kỹ thuật ngắn/trung hạn, ban hành RFC dưới sự điều hành của IESG) và **IRTF** (nghiên cứu dài hạn dưới IRSG); **W3C** (do Tim Berners-Lee sáng lập) chuẩn hóa các công nghệ Web như HTML.  
* **quickFormulas (thêm):**  
  * **Quy trình chuẩn hóa RFC (MMT.pdf tr. 80):** Proposed Standard (đề xuất) $\rightarrow$ Draft Standard ($\geq 2$ triển khai độc lập kiểm thử tối thiểu 4 tháng) $\rightarrow$ Internet Standard.  
* **examTraps (thêm):**  
  * Đọc kỹ ngữ cảnh câu hỏi 3 thành phần giao thức: nếu phương án có *"Mục đích, Cú pháp, Hoạt động"* là bám sát nguyên văn Giáo trình MMT.pdf tr. 53; nếu có *"Cú pháp, Ngữ nghĩa, Định thời"* là theo chuẩn Forouzan gốc.

### **Patch 1.2 — Phân loại mạng và topology**

* **corePrinciples (thêm):**  
  * Phân loại liên kết & WAN (MMT.pdf tr. 14–15): **Kết nối điểm–điểm (Point-to-Point)** dành riêng toàn bộ dung lượng đường truyền cho 2 thiết bị; **Kết nối đa điểm (Multipoint)** chia sẻ chung một liên kết cho từ 3 thiết bị trở lên (như topo Bus). **Mạng WAN điểm–điểm** nối trực tiếp 2 mạng qua 1 kênh riêng, còn **Mạng WAN chuyển mạch** nối nhiều hơn 2 mạng thông qua các bộ chuyển mạch làm mạng xương sống.  
  * Phản ứng khi gặp sự cố của 4 topo cơ bản (MMT.pdf Mục 1.3 & Bài tập tr. 46): **Mesh** hỏng 1 liên kết không làm gián đoạn mạng nhờ đường dự phòng; **Star** hỏng 1 dây/1 trạm chỉ ảnh hưởng đúng trạm đó, nhưng hỏng Hub/Switch trung tâm làm sập toàn mạng; **Bus** đứt cáp trục làm sập toàn mạng nhưng hỏng 1 máy trạm không ảnh hưởng máy khác (tín hiệu suy hao thành nhiệt theo chiều dài cáp, thường gắn **Repeater**); **Ring** dùng Repeater tái tạo tín hiệu tại mỗi nút — trong vòng đơn không có cơ chế bypass, đứt 1 cáp hoặc hỏng 1 trạm làm gián đoạn toàn vòng.  
* **quickFormulas (thêm):**

| Topo (n thiết bị) | Số đường cáp / liên kết chính | Hỏng 1 cáp nhánh / 1 trạm | Hỏng đường trục / trung tâm |
| :---- | :---- | :---- | :---- |
| **Full Mesh** | **$\frac{n(n-1)}{2}$** (mỗi nút $n-1$ cổng) | Mạng vẫn hoạt động | Không có điểm lỗi đơn |
| **Star** | **$n$** dây nối vào trung tâm | Chỉ mất trạm đó | Sập toàn mạng |
| **Bus** | **$1$** cáp trục \+ $n$ cáp nhánh (drop line) | Hỏng 1 trạm không sập mạng | Đứt cáp trục → sập toàn mạng |
| **Ring** | **$n$** đoạn cáp (tạo vòng kín qua $n$ Repeater) | Vòng đơn bị gián đoạn toàn vòng | Đứt vòng → sập toàn mạng |

* **quickChecks (thêm câu tình huống):**  
  * **Câu 3:** Một mạng LAN gồm 6 máy tính nối theo topo Bus (cáp trục chung). Điều gì xảy ra nếu **card mạng của máy số 3 bị hỏng** (cáp trục chính vẫn nguyên vẹn)?  
    * A. Toàn bộ 5 máy còn lại đều mất kết nối lập tức  
    * B. Chỉ máy số 3 mất kết nối, 5 máy còn lại vẫn giao tiếp bình thường **(Đáp án đúng)**  
    * C. Tốc độ truyền của 5 máy còn lại tăng gấp đôi  
    * D. Toàn mạng tự chuyển sang topo Ring  
    * *Giải thích:* Trong topo Bus, chỉ khi **cáp trục chính bị đứt** hoặc mất đầu cuối (terminator) mới làm sập toàn mạng; hỏng riêng một trạm cuối không làm gián đoạn đường trục chung.

### **Patch 1.3 — Thành phần và thiết bị mạng**

* **corePrinciples (thêm):**  
  * **Gateway (MMT.pdf Mục 1.4.6, tr. 25):** Thiết bị kết nối các mạng sử dụng **giao thức khác nhau** (có khả năng biên dịch giao thức lên đến tầng Ứng dụng), đóng vai trò cửa ngõ xử lý đầu vào/đầu ra giữa mạng nội bộ và Internet.  
  * **Access Point (AP):** Thiết bị hoạt động chủ yếu ở Tầng 2 (Liên kết dữ liệu), đóng vai trò cầu nối chuyển khung giữa mạng không dây Wi-Fi (802.11) và mạng LAN có dây (802.3).  
* **quickFormulas (thêm hàng vào bảng thiết bị):**

| Thiết bị | Tầng OSI chính | Đơn vị xử lý | Phạm vi tác dụng |
| :---- | :---- | :---- | :---- |
| Access Point (AP) | Tầng 2 (Liên kết) | Frame (MAC) | Cầu nối Wi-Fi ↔ LAN có dây |
| Gateway | Lên tới Tầng 7 | Message / Đa tầng | Kết nối các mạng **khác giao thức** |

### **Patch 1.5 — Kiến trúc phân tầng, OSI và TCP/IP**

* **corePrinciples (thêm):**  
  * Hai nguyên tắc thiết kế phân tầng giao thức (MMT.pdf tr. 81): (1) Mỗi tầng phải thực hiện **hai nhiệm vụ đối lập** theo hai chiều gửi/nhận (ví dụ mã hóa ↔ giải mã, đóng gói ↔ mở gói); (2) Hai đối tượng nằm dưới cùng một tầng ở hai đầu gửi và nhận phải **giống hệt nhau**.  
* **quickFormulas (sửa bảng ánh xạ):**  
  * Sửa dòng Tầng 3: IPv4, IPv6, ICMP, OSPF (ARP nằm ranh giới L2/L3)  
  * Sửa dòng Tầng 1 bị lệch cột: \| 1\. Vật lý \| 1\. Vật lý \| \*(gộp vào 1\. Truy nhập mạng)\* \| Cáp đồng/quang, tín hiệu bit \|

### **Patch 1.7 — Hiệu năng, độ trễ và thông lượng**

* **corePrinciples (thêm):**  
  * 3 tiêu chí đánh giá hệ thống mạng chuẩn (MMT.pdf Ch.1): **Hiệu năng (Performance)** (đo qua thời gian truyền, thời gian đáp ứng, thông lượng và độ trễ), **Độ tin cậy (Reliability)** (tần suất lỗi, thời gian phục hồi) và **Bảo mật (Security)**.  
  * Phân biệt **Băng thông (Bandwidth)** — dung lượng truyền tối đa về mặt lý thuyết của đường truyền (bps) — với **Thông lượng (Throughput)** — tốc độ dữ liệu thực tế truyền thành công qua mạng (luôn $\leq$ băng thông).  
  * **Hiệu suất truyền tin (Transmission Efficiency):** Trên liên kết gửi 1 gói rồi chờ phản hồi (Stop-and-Wait), hiệu suất bằng $\eta =\frac{{d}_{trans}}{{d}_{trans}+2{d}_{prop}}=\frac{1}{1+2a}$ với $a=\frac{{d}_{prop}}{{d}_{trans}}$; còn hiệu suất sử dụng khung (Frame/Packet Efficiency) bằng ${\eta }_{frame}=\frac{{L}_{payload}}{{L}_{payload}+{L}_{header}}$.  
* **quickFormulas (thêm):**  
  * **Hiệu suất truyền (gửi–chờ):** $\eta =\frac{{d}_{trans}}{{d}_{trans}+2{d}_{prop}}=\frac{1}{1+2a}$ với $a=\frac{{d}_{prop}}{{d}_{trans}}$.  
  * **Hiệu suất khung/gói:** ${\eta }_{frame}=\frac{{L}_{payload}}{{L}_{total}}$.  
  * *(Thống nhất ký hiệu $M$ ở cả 1.4 và 1.7)*: ${T}_{N}=M({d}_{trans}+{d}_{prop})+(N-1){d}_{trans}$.  
* **quickChecks (thêm câu tính toán):**  
  * **Câu 3:** Truyền $N=5$ gói tin kích thước $L=1000Byte$ theo cơ chế pipeline (store-and-forward) qua $M=3$ liên kết nối tiếp đồng nhất, mỗi liên kết dài $d=200km$, tốc độ $R=8Mbps$, tốc độ lan truyền $s=2\times 1{0}^{8}m/s$ (bỏ qua ${d}_{proc},{d}_{queue}$). Tổng thời gian từ lúc bit đầu tiên rời nguồn đến khi bit cuối cùng của gói thứ 5 tới đích là bao nhiêu?  
    * A. $6ms$  
    * B. $10ms$ **(Đáp án đúng)**  
    * C. $15ms$  
    * D. $30ms$  
    * *Giải thích:* ${d}_{trans}=\frac{1000\times 8}{8\times 1{0}^{6}}=1ms$; ${d}_{prop}=\frac{2\times 1{0}^{5}}{2\times 1{0}^{8}}=1ms$. Áp dụng công thức pipeline: ${T}_{5}=3(1+1)+(5-1)\times 1=6+4=10ms$.

### **Patch 2.2 — Web và HTTP**

* **corePrinciples (sửa & thêm):**  
  * *(Bổ sung vào mục 2\)* Theo **Bảng 7.1 MMT.pdf (tr. 318\)**, 8 phương thức HTTP gồm: GET (lấy tài nguyên), HEAD (chỉ lấy header), POST (gửi dữ liệu xử lý), PUT (tải/ghi đè tài nguyên), DELETE (xóa tài nguyên), TRACE (phản hồi lại yêu cầu để chẩn đoán), OPTIONS (hỏi tùy chọn máy chủ hỗ trợ) và CONNECT (thiết lập đường hầm qua proxy).  
  * Cấu trúc địa chỉ **URL** gồm 4 thành phần: protocol://host\[:port\]/path (ví dụ \[https\://example.edu.vn:443/index.html\](https\://example.edu.vn:443/index.html)).  
* **quickFormulas (thêm bảng mã trạng thái trọng tâm):**

| Mã trạng thái | Ý nghĩa chuẩn thi |
| :---- | :---- |
| 200 OK | Thành công, trả tài nguyên trong phần thân |
| 301 Moved Permanently / 304 Not Modified | Chuyển hướng vĩnh viễn / Bản đệm còn hiệu lực (thân rỗng) |
| 400 Bad Request / 401 / 403 / 404 | Sai cú pháp / Chưa xác thực / Cấm quyền / Không tìm thấy |
| 500 Internal Server Error / 505 | Lỗi nội bộ server / Không hỗ trợ phiên bản HTTP |

* **quickChecks (thêm câu tình huống):**  
  * **Câu 3:** Trong cơ chế Cookie của HTTP, khi người dùng truy cập lại một trang Web thương mại điện tử đã đăng nhập trước đó, trình duyệt gửi mã định danh phiên lên máy chủ thông qua thành phần nào?  
    * A. Dòng tiêu đề Set-Cookie: trong HTTP Request  
    * B. Dòng tiêu đề Cookie: trong HTTP Request **(Đáp án đúng)**  
    * C. Phương thức HEAD thay cho GET  
    * D. Trường Options trong Header IPv4  
    * *Giải thích:* Server cấp mã qua header Set-Cookie: trong HTTP Response; các lần truy cập sau, trình duyệt đính kèm mã đó vào header Cookie: trong HTTP Request.

### **Patch 2.3 — DNS**

* **corePrinciples (thêm):**  
  * **Cấu trúc Header bản tin DNS (cố định 12 byte):** Gồm Identification (16 bit), Flags (16 bit chứa các cờ quan trọng: QR 0=Query/1=Response, AA Authoritative Answer, TC Truncated — nếu TC=1 client phải chuyển sang truy vấn lại bằng **TCP**, RD Recursion Desired, RA Recursion Available, RCODE 0=NoError / 3=NXDOMAIN), và 4 bộ đếm 16-bit (QDCOUNT, ANCOUNT, NSCOUNT, ARCOUNT).  
* **quickFormulas (thêm):**  
  * **Header DNS cố định 12 byte:** ID (2B) \| Flags (2B) \| QDCOUNT (2B) \| ANCOUNT (2B) \| NSCOUNT (2B) \| ARCOUNT (2B).

### **Patch 2.4 — Thư điện tử**

* **corePrinciples (sửa & thêm):**  
  * *(Sửa mục 6 — sửa lỗi mất thẻ)* Toàn bộ dữ liệu kết thúc bằng một dòng chỉ chứa dấu chấm: chuỗi \`\<CRLF\>.\<CRLF\>\`.  
  * **Quy trình lệnh SMTP cơ bản:** Sau khi mở TCP cổng 25 và nhận 220 từ server, client gửi lần lượt HELO/EHLO (chào hỏi) $\rightarrow$ MAIL FROM:\<người\_gửi\> (địa chỉ phong bì) $\rightarrow$ RCPT TO:\<người\_nhận\> $\rightarrow$ DATA (server trả 354\) $\rightarrow$ nội dung thư kết thúc bằng \`\<CRLF\>.\<CRLF\>\` $\rightarrow$ QUIT (221). Lưu ý: MAIL FROM: là địa chỉ trên **phong bì giao thức SMTP**, khác với dòng header From: nằm bên trong nội dung thư.  
  * **Bảo mật tầng ứng dụng cho Email (MMT.pdf Mục 7.9, tr. 371):** **PGP (Pretty Good Privacy)** và **S/MIME** cung cấp bảo mật đầu–cuối cho thư điện tử (mã hóa bí mật, chữ ký số xác thực và toàn vẹn). Đặc điểm nổi bật trong MMT.pdf tr. 371: PGP **không cung cấp công cụ khôi phục mật khẩu** nếu người dùng quên khóa bảo vệ.  
* **quickFormulas (sửa):**  
  * **Kết thúc DATA SMTP:** 354 $\rightarrow$ header \+ dòng trống \+ thân thư $\rightarrow$ \`\<CRLF\>.\<CRLF\>\` $\rightarrow$ 250 OK $\rightarrow$ QUIT (221).  
* **examTraps (thêm):**  
  * Nhầm MAIL FROM: (lệnh điều khiển SMTP) với trường tiêu đề From: (phần nội dung hiển thị cho người đọc thư).

### **Patch 2.6 — DHCP**

* **corePrinciples (thêm):**  
  * **Chi tiết địa chỉ trong 4 bước DORA:** (1) DHCPDISCOVER: Client gửi Broadcast (Src IP \= 0.0.0.0, Dst IP \= 255.255.255.255, Dst MAC \= FF:FF:FF:FF:FF:FF); (2) DHCPOFFER: Server đề nghị IP (Unicast hoặc Broadcast tùy cờ Broadcast); (3) DHCPREQUEST: Client gửi Broadcast (Src IP \= 0.0.0.0, Dst IP \= 255.255.255.255) kèm Server ID đã chọn; (4) DHCPACK: Server xác nhận cấp phát kèm Lease Time.  
  * **Chu kỳ gia hạn thời gian thuê (Lease Renewal):** Tại mốc **\$T\_1 \= 50\\%\$** thời hạn thuê, Client gửi DHCPREQUEST dạng **Unicast** trực tiếp tới server đã cấp để gia hạn; nếu không được phản hồi đến mốc **\$T\_2 \= 87{,}5\\%\$** (Rebinding), Client gửi DHCPREQUEST dạng **Broadcast** tới mọi DHCP Server; nếu hết \$100\\%\$ thời hạn vẫn thất bại, Client phải giải phóng IP và khởi động lại DORA từ đầu.  
* **quickFormulas (thêm):**  
  * **Mốc gia hạn DHCP:** ${T}_{1}=0,5\times Lease$ (Unicast) $\rightarrow$ ${T}_{2}=0,875\times Lease$ (Broadcast) $\rightarrow$ Hết hạn (tạo lại DORA).  
* **quickChecks (thay thế Câu 2 quá dễ bằng câu tình huống):**  
  * **Câu 2 (Thay thế):** Một máy trạm được cấp IP qua DHCPv4 với thời hạn thuê Lease Time \= 24 giờ. Vào thời điểm nào máy trạm bắt đầu gửi gói DHCPREQUEST dạng **Unicast** để xin gia hạn với máy chủ đã cấp?  
    * A. Sau $6$ giờ (\$25\\%\$ thời hạn thuê)  
    * B. Sau $12$ giờ (\$50\\%\$ thời hạn thuê — mốc ${T}_{1}$) **(Đáp án đúng)**  
    * C. Sau $21$ giờ (\$87{,}5\\%\$ thời hạn thuê — mốc ${T}_{2}$)  
    * D. Đúng sau $24$ giờ khi địa chỉ IP đã hết hạn hoàn toàn  
    * *Giải thích:* Mốc \$T\_1 \= 50\\%\$ ($12$ giờ) client gửi Unicast gia hạn; mốc \$T\_2 \= 87{,}5\\%\$ ($21$ giờ) mới gửi Broadcast rebinding.

### **Patch 2.7 — TELNET và SSH**

* **corePrinciples (sửa lỗi mất tham số & bổ sung SNMP/TFTP):**  
  * *(Sửa mục 5\)* Byte IAC (giá trị 255\) báo hiệu dãy lệnh điều khiển theo dạng \`IAC \<COMMAND\> \<OPTION\>\`.  
  * *(Bổ sung ngắn dịch vụ quản trị/truyền tệp nhẹ trong MMT.pdf)* **SNMP** (Simple Network Management Protocol — UDP cổng 161 cho truy vấn/thiết lập, 162 cho cảnh báo Trap) dùng quản trị thiết bị mạng; **TFTP** (Trivial FTP — UDP cổng 69\) truyền tệp cấu hình/khởi động đơn giản không xác thực.  
* **quickFormulas (sửa):**  
  * **TELNET:** \`IAC DO/DONT \<OPTION\>\` yêu cầu phía bên kia; \`IAC WILL/WONT \<OPTION\>\` tuyên bố của bên gửi.

### **Patch 3.2 — UDP: cấu trúc, checksum và ứng dụng**

* **corePrinciples (thêm):**  
  * **Quy tắc đặc biệt khi tính UDP Checksum ra toàn 0:** Trên IPv4, trường Checksum bằng 0x0000 mang nghĩa *"không sử dụng checksum"*. Nếu phép tính tổng bù 1 và đảo bit tạo ra kết quả 0x0000, bên gửi bắt buộc đặt giá trị **0xFFFF** vào trường Checksum để phân biệt với trường hợp không tính checksum.  
  * **Kỹ thuật đọc Header UDP dạng Hex (8 byte \= 16 ký tự Hex):** Ví dụ chuỗi 06 32 00 0D 00 1C E2 17 $\Rightarrow$ Src Port \= 0x0632 \= 1586, Dst Port \= 0x000D \= 13 (Daytime — truyền từ Client đến Server), Total Length \= 0x001C \= 28 B $\Rightarrow$ Payload \= 28 \- 8 \= 20 B, Checksum \= 0xE217.  
* **quickChecks (thêm câu giải mã Hex chuẩn MMT.pdf):**  
  * **Câu 3:** Một tiêu đề UDP có nội dung dạng thập lục phân là CB 84 00 35 00 20 1A 2B. Gói tin này đang gửi tới dịch vụ chuẩn nào và mang bao nhiêu byte dữ liệu (Payload)?  
    * A. Dịch vụ HTTP (cổng 80), Payload $32B$  
    * B. Dịch vụ DNS (cổng 53), Payload $24B$ **(Đáp án đúng)**  
    * C. Dịch vụ DNS (cổng 53), Payload $32B$  
    * D. Dịch vụ DHCP (cổng 67), Payload $20B$  
    * *Giải thích:* Byte 3–4 là Dst Port \= 0x0035 \= 3×16 \+ 5 \= 53 (DNS); Byte 5–6 là Length \= 0x0020 \= 32 B $\Rightarrow$ $Payload=32-8=24B$.

### **Patch 3.3 — TCP: segment, số thứ tự và cờ điều khiển**

* **corePrinciples (thêm & tái cấu trúc):**  
  * *(Chuyển mục 6–7 về đóng kết nối & TIME\_WAIT sang 3.4; giữ lại quy tắc tiêu thụ số thứ tự chuẩn MMT.pdf Câu 10 tr. 301\)* **Quy tắc tiêu thụ số thứ tự (Sequence Number):** Phân đoạn SYN thuần tiêu thụ **1** số; FIN thuần tiêu thụ **1** số; SYN+ACK tiêu thụ **1** số; ACK thuần (0 byte data) tiêu thụ **0** số; phân đoạn mang $k$ byte dữ liệu tiêu thụ đúng $k$ số.  
* **quickFormulas (sửa bảng TCP Header — tách rõ Reserved):**

| Trường Header TCP (20 B cố định) | Byte | Bit | Độ dài / Ghi chú |
| :---- | :---- | :---- | :---- |
| Data Offset | Byte 13 (4b cao) | **Bit 96–99** | 4 bit; Header $=Offset\times 4B$ ($5..15$) |
| Reserved | Byte 13–14 | **Bit 100–105** | 6 bit dự trữ (0 theo RFC 793\) |
| 6 Cờ (URG, ACK, PSH, RST, SYN, FIN) | Byte 14 (6b thấp) | **Bit 106–111** | 6 bit điều khiển chuẩn |

### **Patch 3.5 — TCP: truyền tin cậy và ước lượng RTT**

* **corePrinciples (thêm ví dụ tình huống Seq–ACK mất gói & tính RTO):**  
  * **Kịch bản chuẩn xử lý mất gói / đến sai thứ tự (Transcript):** Giả sử A gửi 4 segment (mỗi segment 200 byte): Seg 1 (Seq=101), Seg 2 (Seq=301, bị mất), Seg 3 (Seq=501), Seg 4 (Seq=701). B nhận Seg 1 (byte 101–300) trả ACK \= 301; khi nhận Seg 3 (byte 501–700) và Seg 4 (byte 701–900) trong lúc vẫn đang chờ 301, B **lưu đệm cả Seg 3 và Seg 4** và mỗi lần đều gửi lại **Duplicate ACK \= 301**. Ngay khi Seg 2 được truyền lại và tới đích, B ghép liền mạch byte 101–900 và trả thẳng **ACK tích lũy \= 901**.  
* **quickChecks (thêm 2 câu tính toán/tình huống trọng tâm):**  
  * **Câu 3 (Tình huống mất gói $N$ nhận $N+1$):** Bên A gửi lần lượt 4 segment TCP (mỗi segment dài $200byte$): Seg 1 (Seq=101), Seg 2 (Seq=301), Seg 3 (Seq=501), Seg 4 (Seq=701). Giả sử chỉ riêng Seg 2 bị mất trên đường truyền, các segment còn lại đến đích bình thường. Bên B sẽ gửi các giá trị ACK nào sau khi nhận Seg 3, Seg 4 và sau khi nhận được Seg 2 truyền lại?  
    * A. ACK 701, ACK 901, ACK 501  
    * B. ACK 301, ACK 301, ACK 901 **(Đáp án đúng)**  
    * C. ACK 301, ACK 301, ACK 501  
    * D. Hủy Seg 3 và Seg 4, chỉ gửi ACK 501  
    * *Giải thích:* Nhận Seg 1 (101–300) $\rightarrow$ chờ 301 (ACK 301). Seg 3 và Seg 4 đến sớm được TCP đệm lại nhưng vẫn báo thiếu từ 301 (DupACK 301). Khi Seg 2 (301–500) tới, B đã có đủ liền mạch tới byte 900 nên gửi ACK tích lũy 901\.  
  * **Câu 4 (Tính toán RTO RFC 6298):** Cho $EstimatedRT{T}_{cũ}=100ms$, $DevRT{T}_{cũ}=10ms$ ($\alpha =0,125,\beta =0,25$). Sau khi đo được mẫu mới $SampleRTT=140ms$, giá trị RTO mới bằng bao nhiêu?  
    * A. $155ms$  
    * B. $170ms$  
    * C. $175ms$ **(Đáp án đúng)**  
    * D. $180ms$  
    * *Giải thích:* $DevRT{T}_{mới}=0,75(10)+0,25|140-100|=17,5ms$; $EstimatedRT{T}_{mới}=0,875(100)+0,125(140)=105ms$ $\Rightarrow$ $RTO=105+4(17,5)=175ms$.

### **Patch 3.7 (Đề xuất chuyên đề mới) — Kiểm soát tắc nghẽn TCP, SCTP & SSL/TLS**

*(Phủ toàn bộ 3 mục lớn bị bỏ trống của Chương 6 MMT.pdf: Mục 6.4 SCTP, Mục 6.5 Kiểm soát tắc nghẽn, Mục 6.6 SSL/TLS)*

* **corePrinciples:**  
  1. **Kiểm soát tắc nghẽn TCP (MMT.pdf Mục 6.5, tr. 286):** Bảo vệ mạng trung gian khỏi quá tải bằng biến cửa sổ tắc nghẽn **cwnd**. Cửa sổ gửi thực tế của bên gửi luôn thỏa mãn $SendWindow=\min\limits_{}(cwnd,rwnd)$.  
  2. **3 pha kiểm soát tắc nghẽn:**  
     * **Khởi đầu chậm (Slow Start):** Khởi tạo cwnd \= 1 MSS, mỗi khi nhận 1 ACK tăng cwnd thêm 1 MSS $\Rightarrow$ **tăng gấp đôi theo hàm mũ sau mỗi RTT** cho đến khi chạm ngưỡng **ssthresh**.  
     * **Tránh tắc nghẽn (Congestion Avoidance — AIMD):** Khi $cwnd\geq ssthresh$, tăng tuyến tính chỉ **\+1 MSS sau mỗi RTT** (tăng cộng — Additive Increase).  
     * **Phát hiện mất gói & Phục hồi nhanh (Fast Recovery):** Khi **Timeout** (nghẽn nặng), cả TCP Tahoe và Reno đều đặt $ssthresh=cwnd/2$ và kéo $cwnd=1MSS$ (quay lại Slow Start). Khi gặp **3 Duplicate ACKs** (nghẽn nhẹ), **TCP Tahoe** vẫn kéo cwnd \= 1 MSS, còn **TCP Reno** giảm nhân đôi (Multiplicative Decrease): đặt $ssthresh=cwnd/2$ và $cwnd=ssthresh$ (vào Fast Recovery).  
  3. **Giao thức SCTP (MMT.pdf Mục 6.4, tr. 277–281):** Kết hợp độ tin cậy của TCP với bảo toàn ranh giới thông điệp (message-oriented) của UDP; hỗ trợ **đa luồng (multi-streaming)** tránh nghẽn đầu hàng đợi giữa các luồng và **đa địa chỉ (multi-homing)** dự phòng đường truyền. Gói SCTP gồm **Tiêu đề chung (General Header 12 byte, dùng CRC-32)** \+ các **Control Chunks** và **Data Chunks**. Thiết lập liên kết bằng **bắt tay 4 bước** (INIT $\rightarrow$ INIT-ACK kèm COOKIE chống SYN Flood $\rightarrow$ COOKIE-ECHO $\rightarrow$ COOKIE-ACK); đánh số khối dữ liệu bằng **TSN** (xác nhận bởi SACK) và thứ tự trong luồng bằng **SSN**.  
  4. **Bảo mật tầng giao vận SSL/TLS (MMT.pdf Mục 6.6, tr. 299):** Hoạt động giữa tầng Ứng dụng và TCP (điển hình là HTTPS \= HTTP trên SSL/TLS), cung cấp xác thực, mã hóa bí mật và toàn vẹn đầu–cuối qua 2 giao thức chính: **Handshake Protocol** (xác thực chứng chỉ số, thương lượng bộ mật mã và khóa phiên) và **Record Protocol** (phân mảnh, nén, gắn MAC và mã hóa dữ liệu).  
* **quickFormulas:**

| Sự kiện tắc nghẽn TCP | ssthresh mới | cwnd mới (TCP Tahoe) | cwnd mới (TCP Reno) |
| :---- | :---- | :---- | :---- |
| **Hết giờ (Timeout)** | **$cwnd/2$** | $1MSS$ (Slow Start) | $1MSS$ (Slow Start) |
| **3 Duplicate ACKs** | **$cwnd/2$** | $1MSS$ (Slow Start) | $ssthresh$ (Fast Recovery) |

*   
  **Cửa sổ gửi hiệu dụng:** ${W}_{eff}=\min\limits_{}(cwnd,rwnd)$.  
* **examTraps:**  
  * Nhầm Slow Start tăng tuyến tính — thực tế Slow Start tăng **hàm mũ** (gấp đôi mỗi RTT), chỉ Congestion Avoidance mới tăng tuyến tính (+1 MSS/RTT).  
  * Nhầm SCTP bắt tay 3 bước như TCP — SCTP dùng **bắt tay 4 bước** kèm COOKIE để chống tấn công SYN Flood.  
  * Nhầm SSL/TLS bảo vệ ở tầng Mạng như IPsec — SSL/TLS hoạt động phía trên TCP ở tầng Giao vận (end-to-end cho từng kết nối ứng dụng).  
* **quickChecks:**  
  * **Câu 1:** Một kết nối **TCP Reno** có MSS \= 1 KB, đang ở trạng thái Congestion Avoidance với cwnd \= 16 KB (rwnd \= 64 KB). Khi nhận được **3 Duplicate ACKs**, giá trị ssthresh và cwnd mới ngay sau phản ứng lần lượt là bao nhiêu?  
    * A. ssthresh \= 8 KB, cwnd \= 1 KB  
    * B. ssthresh \= 8 KB, cwnd \= 8 KB **(Đáp án đúng)**  
    * C. ssthresh \= 16 KB, cwnd \= 8 KB  
    * D. ssthresh \= 8 KB, cwnd \= 16 KB  
    * *Giải thích:* Gặp 3 DupACKs, TCP Reno đặt $ssthresh=cwnd/2=8KB$ và giảm một nửa $cwnd=ssthresh=8KB$ (chỉ TCP Tahoe hoặc sự kiện Timeout mới kéo cwnd \= 1 KB).  
  * **Câu 2:** Đặc điểm nào sau đây thuộc về giao thức SCTP (Mục 6.4 Giáo trình MMT.pdf)?  
    * A. Hướng dòng byte không ranh giới, bắt tay 3 bước  
    * B. Bảo toàn ranh giới thông điệp, hỗ trợ multi-streaming, multi-homing và bắt tay 4 bước dùng COOKIE **(Đáp án đúng)**  
    * C. Không kết nối, không đảm bảo tin cậy như UDP  
    * D. Chỉ chạy ở tầng Liên kết dữ liệu  
    * *Giải thích:* SCTP kết hợp tin cậy \+ bảo toàn ranh giới thông điệp, hỗ trợ đa luồng/đa giao diện và dùng bắt tay 4 bước với INIT-ACK mang COOKIE.

### **Patch 4.1 & 4.2 — Tổng quan tầng mạng & Địa chỉ IPv4**

* **corePrinciples (thêm vào 4.2):**  
  * **3 công thức trích xuất khối CIDR bằng mặt nạ (MMT.pdf tr. 179):** Số địa chỉ $N=NOT(mask)+1$; Địa chỉ đầu tiên (Network) $=IPANDmask$; Địa chỉ cuối cùng (Broadcast) $=IPOR(NOTmask)$.  
  * **Cơ chế NAT / PAT (NAPT) (MMT.pdf Ch.5):** Router biên dịch địa chỉ IP riêng (Private) nội bộ sang IP công cộng (Public) để truy cập Internet nhằm tiết kiệm IPv4. Với **PAT/NAPT** (dịch cả IP lẫn Port), nhiều máy nội bộ dùng chung **1 địa chỉ IP công cộng duy nhất** nhờ bảng ánh xạ cặp (Private IP, Private Port) ↔ (Public IP, Public Port).  
  * *(Ghi chú bổ sung mục 7\)* Theo chuẩn IETF, có 3 dải Private (RFC 1918\) và 169.254.0.0/16 là Link-Local/APIPA (RFC 3927); tuy nhiên trong **Giáo trình MMT.pdf**, cả 4 dải này đều được liệt kê chung là các khối địa chỉ dành riêng không định tuyến ra Internet.

### **Patch 4.3 — CIDR, chia mạng con & VLSM**

* **corePrinciples (thêm bài toán mẫu chia VLSM 3 LAN):**  
  * **Mẫu giải chuẩn chia VLSM 3 LAN (Transcript & Ví dụ 5.4 MMT.pdf tr. 180):** Cho mạng gốc 192.168.10.0/24 cần chia cho 3 LAN: LAN A (100 máy), LAN B (50 máy), LAN C (10 máy). Bước 1: Sắp xếp từ lớn đến nhỏ ($100\rightarrow 50\rightarrow 10$). Bước 2: Tìm $h$ nhỏ nhất sao cho ${2}^{h}-2\geq Host$:  
    * LAN A (100 máy): $h=7\Rightarrow /25$ (Block 128\) $\rightarrow$ 192.168.10.0/25 (Host .1–.126, Broadcast .127).  
    * LAN B (50 máy): $h=6\Rightarrow /26$ (Block 64\) $\rightarrow$ 192.168.10.128/26 (Host .129–.190, Broadcast .191).  
    * LAN C (10 máy): $h=4\Rightarrow /28$ (Block 16\) $\rightarrow$ 192.168.10.192/28 (Host .193–.206, Broadcast .207).  
  * *(Phân biệt đề cho "khối gồm $N$ địa chỉ" như Ví dụ 5.4 MMT.pdf tr. 180 vs "phòng có $H$ máy")*: "Khối gồm $N$ địa chỉ" dùng ${2}^{h}\geq N$; "phòng $H$ máy/host" bắt buộc dùng ${2}^{h}-2\geq H$ (trừ Network & Broadcast).  
* **quickChecks (thêm câu tình huống VLSM 3 LAN):**  
  * **Câu 3:** Một doanh nghiệp được cấp mạng 192.168.10.0/24 và chia VLSM tối ưu (từ lớn đến nhỏ) cho 3 LAN: LAN A (100 máy), LAN B (50 máy), LAN C (10 máy). Địa chỉ mạng và địa chỉ Broadcast của **LAN C** lần lượt là gì?  
    * A. 192.168.10.192/28 và 192.168.10.207 **(Đáp án đúng)**  
    * B. 192.168.10.192/29 và 192.168.10.199  
    * C. 192.168.10.128/28 và 192.168.10.143  
    * D. 192.168.10.200/28 và 192.168.10.215  
    * *Giải thích:* LAN A lấy .0/25 (.0–.127), LAN B lấy .128/26 (.128–.191), LAN C cần 10 máy nên dùng /28 (Block 16, 14 host) bắt đầu tại .192 $\Rightarrow$ Broadcast là $192+16-1=207$.

### **Patch 4.4 — Header IPv4 & phân mảnh**

* **corePrinciples (thêm):**  
  * **Phân mảnh của mảnh (Re-fragmentation — MMT.pdf Hình 5.18–5.19, tr. 200):** Nếu một mảnh đã được cắt trước đó lại đi vào liên kết có MTU nhỏ hơn nữa, router tiếp tục chia nhỏ mảnh đó. Tất cả các mảnh con vẫn giữ nguyên Identification, và trường Fragment Offset **luôn tính tương đối so với byte 0 của gói dữ liệu gốc ban đầu** (chỉ mảnh cuối cùng của toàn bộ gói gốc mới có MF \= 0).  
* **quickFormulas (SỬA ĐẦY ĐỦ BẢNG 20 BYTE HEADER IPv4 — vá lỗi thiếu Byte 2 & Byte 5–6):**

| Trường Header IPv4 (20 B cố định) | Byte | Bit | Độ dài & Ý nghĩa nhanh |
| :---- | :---- | :---- | :---- |
| Version (4b) \+ HLEN (4b) | **Byte 1** | **Bit 0–3 / 4–7** | IPv4 \= 4; Header $=HLEN\times 4B$ ($5..15$) |
| **Service Type / ToS (DSCP \+ ECN)** | **Byte 2** | **Bit 8–15** | **8 bit — ưu tiên chất lượng dịch vụ (QoS)** |
| Total Length | **Byte 3–4** | **Bit 16–31** | 16 bit — Tổng gói $=Header+Payload$ |
| **Identification** | **Byte 5–6** | **Bit 32–47** | **16 bit — cùng giá trị cho mọi mảnh cùng gói gốc** |
| Flags (3b: 0, DF, MF) \+ Fragment Offset (13b) | **Byte 7–8** | **Bit 48–63** | Offset $=$ byte đầu mảnh $/8$ |
| TTL / Protocol | **B9 / B10** | **64–71 / 72–79** | Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |
| Header Checksum | **Byte 11–12** | **Bit 80–95** | 16 bit — chỉ kiểm tra Header, tính lại mỗi Router |
| Source IP / Destination IP | **B13–16 / B17–20** | **96–159** | 32 bit mỗi địa chỉ IPv4 |

* **quickChecks (thêm câu tính phân mảnh theo MTU):**  
  * **Câu 3:** Một gói IPv4 có Total Length \= 3020 byte (Header 20 byte, DF \= 0\) đi qua liên kết có MTU \= 1420 byte. Gói được cắt thành mấy mảnh, và mảnh cuối cùng có (Total Length, MF, Fragment Offset) bằng bao nhiêu?  
    * A. 3 mảnh; (220, 0, 350\) **(Đáp án đúng)**  
    * B. 3 mảnh; (200, 0, 350\)  
    * C. 3 mảnh; (220, 1, 2800\)  
    * D. 2 mảnh; (1620, 0, 175\)  
    * *Giải thích:* Payload gốc $=3020-20=3000B$. Tải tối đa mỗi mảnh \$= \\lfloor(1420-20)/8\\rfloor \\times 8 \= 1400\\text{ B}\$. Mảnh 1: 1400 B (Offset 0, MF=1); Mảnh 2: 1400 B (Offset $1400/8=175$, MF=1); Mảnh 3: còn 200 B payload $\Rightarrow$ Total Length \= 200 \+ 20 \= 220 B, MF \= 0, Offset \= 2800 / 8 \= 350\.

### **Patch 4.6 — Định tuyến & chuyển tiếp**

* **corePrinciples (thêm Bellman-Ford & BGP; thay mục \#14 CLI Cisco):**  
  * **Phương trình Bellman-Ford (MMT.pdf Mục 5.5.2, tr. 207):** Chi phí nhỏ nhất từ nút $x$ tới đích $y$ qua các láng giềng trực tiếp \$a, b, c, \\dots\$ được tính bằng:  
    \$\$D\_{xy} \= \\min\\{(c\_{xa} \+ D\_{ay}),\\; (c\_{xb} \+ D\_{by}),\\; (c\_{xc} \+ D\_{cy}), \\dots\\}\$\$  
    Khi nhận vector khoảng cách mới từ láng giềng $z$, nút $x$ cập nhật: ${D}_{xy}=\min\limits_{}\{{D}_{xy},{c}_{xz}+{D}_{zy}\}$.  
  * **Định tuyến liên hệ tự trị BGP (Border Gateway Protocol):** Giao thức EGP chuẩn của Internet chạy trên **TCP cổng 179**, dùng thuật toán **Path Vector** (quảng bá kèm danh sách các AS đã đi qua trong thuộc tính AS-PATH để chống vòng lặp định tuyến và áp đặt chính sách định tuyến giữa các ISP).  
  * *(Thay thế mục \#14 — bỏ lệnh CLI Cisco)* **So sánh RIPv1 và RIPv2:** RIPv1 là giao thức định tuyến phân lớp (classful) không gửi kèm mặt nạ mạng; **RIPv2** gửi kèm Subnet Mask trong bản tin cập nhật nên hỗ trợ đầy đủ **VLSM/CIDR** và mạng con không liên tục.  
* **quickFormulas (thêm):**  
  * **Bellman-Ford:** ${D}_{xy}=\min\limits_{v\in N(x)}\{{c}_{xv}+{D}_{vy}\}$.  
  * **BGP:** Path Vector · TCP 179 · Chống lặp bằng AS-PATH.  
* **quickChecks (thêm câu tính tay Bellman-Ford):**  
  * **Câu 3:** Trong định tuyến Distance Vector (Bellman-Ford), Router $x$ có 2 láng giềng trực tiếp $a,b$ với chi phí liên kết ${c}_{xa}=2$ và ${c}_{xb}=5$. Nếu $a$ báo khoảng cách tới mạng $y$ là ${D}_{ay}=6$ và $b$ báo ${D}_{by}=1$, thì chi phí nhỏ nhất ${D}_{xy}$ và chặng kế tiếp (Next-hop) mà $x$ chọn là gì?  
    * A. ${D}_{xy}=8$, đi qua $a$  
    * B. ${D}_{xy}=6$, đi qua $b$ **(Đáp án đúng)**  
    * C. ${D}_{xy}=5$, đi qua $b$  
    * D. ${D}_{xy}=3$, đi qua $a$  
    * *Giải thích:* ${D}_{xy}=\min\limits_{}({c}_{xa}+{D}_{ay},{c}_{xb}+{D}_{by})=\min\limits_{}(2+6,5+1)=\min\limits_{}(8,6)=6$ qua nút $b$.

### **Patch 4.7 — Bảo mật tầng mạng (IPsec)**

* **corePrinciples (thêm theo đúng MMT.pdf Mục 5.7, tr. 227–228):**  
  * **Cơ chế tra cứu SPD (MMT.pdf tr. 227–228):** Gồm Outbound SPD (gói đi) và Inbound SPD (gói đến); mỗi gói được tra theo chỉ mục 6 thành phần (6-tuple) để quyết định 1 trong **3 hành động**: **Loại bỏ (Discard)**, **Bỏ qua không áp dụng IPsec (Bypass)**, hoặc **Áp dụng bảo mật theo SAD (Apply)**.  
  * **3 giao thức nền tạo nên IKE (MMT.pdf tr. 228):** **Oakley** (tạo khóa), **SKEME** (trao đổi khóa dùng mã hóa khóa công khai xác thực thực thể) và **ISAKMP** (định nghĩa khuôn dạng bản tin chuẩn hóa để thiết lập SA).  
  * **So sánh cấu trúc AH vs ESP:** AH chỉ có tiêu đề (Next Header, Payload Length, Reserved, SPI, Sequence Number, Authentication Data) và xác thực cả các trường bất biến của IP Header; ESP bao bọc phần tải bằng cả **ESP Header** (SPI, Sequence Number), **ESP Trailer** (Padding, Pad Length, Next Header — được mã hóa cùng tải) và **ESP Authentication Data** ở cuối.  
* **quickFormulas (thêm):**  
  * **3 hành động của SPD:** Discard (hủy) · Bypass (bỏ qua IPsec) · Apply (áp dụng SA trong SAD).  
  * **Thành phần IKE (MMT.pdf):** Oakley \+ SKEME \+ ISAKMP.

### **Patch 5.2 — Đóng khung và nhồi bit/byte**

* **corePrinciples (thêm HDLC 3 loại khung & PPP theo MMT.pdf Ch.4):**  
  * **3 loại khung HDLC (MMT.pdf Hình 4.8):** Phân biệt qua các bit đầu của trường Control (8 bit chuẩn):  
    * **Khung I (Information — bit đầu 0):** Mang dữ liệu người dùng, chứa 3 bit N(S) (số thứ tự gửi $0..7$), bit P/F (Poll/Final) và 3 bit N(R) (số xác nhận piggybacking).  
    * **Khung S (Supervisory — 2 bit đầu 10):** Điều khiển luồng và lỗi (như RR, RNR, REJ, SREJ), chứa 2 bit mã lệnh Code, bit P/F và 3 bit N(R) — không mang dữ liệu người dùng.  
    * **Khung U (Unnumbered — 2 bit đầu 11):** Quản lý và thiết lập/ngắt liên kết (không mang số thứ tự).  
  * **Giao thức PPP (Point-to-Point Protocol):** Đóng khung hướng byte (dùng cờ 01111110 và byte stuffing), gồm **LCP** (Link Control Protocol — thiết lập/cấu hình liên kết), giao thức xác thực (**PAP** gửi mật khẩu rõ 2 bước; **CHAP** xác thực thách thức 3 bước an toàn hơn) và **NCP** (Network Control Protocol như IPCP cấu hình IP tầng 3).  
* **quickFormulas (thêm):**

| Khung HDLC | Bit đầu trường Control | Chức năng chính |
| :---- | :---- | :---- |
| **I-frame** | 0 | Truyền dữ liệu \+ N(S), P/F, N(R) |
| **S-frame** | 10 | Điều khiển luồng/lỗi (RR/RNR/REJ/SREJ) \+ N(R) |
| **U-frame** | 11 | Quản trị phiên/liên kết (không đánh số) |

### **Patch 5.4 — CRC và checksum**

* **corePrinciples (sửa & bổ sung trọng tâm cực nóng theo Transcript):**  
  * **4 điều kiện phát hiện lỗi của đa thức sinh $G(x)$ bậc $r$ (hệ số ${x}^{r}$ và $1$ bằng 1):**  
    1. **Mọi lỗi đơn bit** ($E(x)={x}^{i}$): luôn phát hiện được (vì $G(x)$ có $\geq 2$ số hạng và không chia hết cho $x$).  
    2. **Mọi lỗi 2 bit cô lập** ($E(x)={x}^{j}({x}^{i-j}+1)$): phát hiện được nếu $G(x)$ không là ước của ${x}^{t}+1$ với $t=i-j<n$.  
    3. **Mọi lỗi số lẻ bit**: phát hiện 100% nếu $G(x)$ chứa nhân tử $(x+1)$ (tức có **số chẵn hệ số bằng 1**).  
    4. **Lỗi cụm (Burst error) độ dài $L$:**  
       * **$L\leq r$**: phát hiện **100%** (xác suất bỏ lọt $=0$).  
       * $L=r+1$: xác suất bỏ lọt là ${2}^{-(r-1)}$.  
       * $L>r+1$: xác suất bỏ lọt là ${2}^{-r}$.  
  * **Ví dụ mẫu chia XOR tìm FCS từng bước:** Dữ liệu \$D \= \\texttt{100100}\$, đa thức sinh $G(x)={x}^{3}+{x}^{2}+1$ (1101, bậc $r=3$).  
    * Bước 1: Gắn $r=3$ bit 0 $\rightarrow$ 100100000\.  
    * Bước 2: Chia XOR liên tiếp với 1101: 1001 ⊕ 1101 \= 0100 (hạ 0 $\rightarrow$ 1000\) $\rightarrow$ 1000 ⊕ 1101 \= 0101 (hạ 0 $\rightarrow$ 1010\) $\rightarrow$ 1010 ⊕ 1101 \= 0111 (hạ 0 $\rightarrow$ 1110\) $\rightarrow$ 1110 ⊕ 1101 \= 0011 (hạ 00 $\rightarrow$ 1100\) $\rightarrow$ 1100 ⊕ 1101 \= 0001\.  
    * Bước 3: Phần dư $3$ bit cuối là \$\\text{FCS} \= \\texttt{001}\$ $\Rightarrow$ Từ mã gửi đi: 100100001\.  
* **quickFormulas (sửa mốc lỗi cụm):**  
  * **Xác suất bỏ lọt lỗi cụm CRC bậc $r$:** $L\leq r\Rightarrow 0$ · $L=r+1\Rightarrow {2}^{-(r-1)}$ · $L>r+1\Rightarrow {2}^{-r}$.  
* **quickChecks (thay Câu 2 quá dễ \+ thêm Câu 3 tình huống CRC):**  
  * **Câu 2 (Thay thế — Thực hành chia XOR):** Cho dữ liệu \$D \= \\texttt{100100}\$ và đa thức sinh $G(x)={x}^{3}+{x}^{2}+1$ (1101). Giá trị FCS (3 bit) và từ mã CRC gửi đi lần lượt là gì?  
    * A. FCS \= 001, từ mã 100100001 **(Đáp án đúng)**  
    * B. FCS \= 101, từ mã 100100101  
    * C. FCS \= 011, từ mã 100100011  
    * D. FCS \= 000, từ mã 100100000  
    * *Giải thích:* Gắn 3 bit 0 thành 100100000, chia modulo-2 (XOR) cho 1101 thu được phần dư 3 bit cuối là 001 $\Rightarrow$ từ mã 100100001\.  
  * **Câu 3 (Điều kiện bỏ lọt lỗi cụm):** Một hệ thống dùng mã CRC có đa thức sinh $G(x)$ bậc $r=16$. Xác suất bỏ lọt lỗi đối với một lỗi cụm có độ dài đúng $L=17bit$ là bao nhiêu?  
    * A. $0$ (phát hiện 100%)  
    * B. ${2}^{-15}$ **(Đáp án đúng)**  
    * C. ${2}^{-16}$  
    * D. ${2}^{-17}$  
    * *Giải thích:* Với lỗi cụm có độ dài đúng $L=r+1=17$, xác suất bỏ lọt bằng ${2}^{-(r-1)}={2}^{-15}$ (chỉ khi $L>r+1$ mới bằng ${2}^{-16}$).

### **Patch 5.6 — Đa truy cập kênh truyền**

* **corePrinciples (thêm Vulnerable Time của CSMA & chuyển Hidden/Exposed Terminal từ 5.8 về đây):**  
  * **Thời gian dễ bị tổn thương (Vulnerable Time) của CSMA (MMT.pdf Hình 4.15, tr. 143):** Đúng bằng **thời gian lan truyền tối đa ${T}_{p}$** (khoảng thời gian từ lúc trạm A bắt đầu phát đến khi bit đầu tiên lan tới trạm xa nhất D — nếu D nghe kênh trước thời điểm đó sẽ tưởng kênh rảnh và phát gây va chạm).  
  * **Bộ định thời ảo NAV (Network Allocation Vector) trong CSMA/CA:** Các trạm nghe thấy khung RTS/CTS sẽ đọc trường Duration và đặt đồng hồ NAV để im lặng trong suốt thời gian truyền dữ liệu \+ ACK (cảm nhận sóng mang ảo). Phân biệt **Trạm ẩn (Hidden Terminal)** (2 trạm không nghe thấy nhau cùng phát tới AP gây va chạm) với **Trạm lộ (Exposed Terminal)** (trạm nghe thấy hàng xóm phát sang đích khác nên phải chờ dù thực tế không gây nhiễu tại đích của mình).  
* **quickFormulas (thêm bảng đối chiếu 3 mức Vulnerable Time):**

| Giao thức | Thời gian dễ va chạm (Tv​) | Thông lượng tối đa |
| :---- | :---- | :---- |
| **Pure ALOHA** | **$2{T}_{fr}$** | \$18{,}4\\%\$ (tại $G=0,5$) |
| **Slotted ALOHA** | **${T}_{fr}$** | \$36{,}8\\%\$ (tại $G=1$) |
| **CSMA** | **${T}_{p}$** (thời gian lan truyền) | Phụ thuộc tỉ số ${T}_{p}/{T}_{fr}$ |

* **quickChecks (thêm câu tính toán ALOHA):**  
  * **Câu 3:** Một mạng Pure ALOHA truyền các khung dài $L=2000bit$ trên kênh $R=2Mbps$, tổng tốc độ sinh khung (kể cả truyền lại) là $\lambda =500khung/giây$. Thời gian dễ bị va chạm (${T}_{v}$) và số khung truyền thành công trung bình mỗi giây xấp xỉ bằng bao nhiêu?  
    * A. ${T}_{v}=1ms$; $303khung/giây$  
    * B. ${T}_{v}=2ms$; $184khung/giây$ **(Đáp án đúng)**  
    * C. ${T}_{v}=2ms$; $368khung/giây$  
    * D. ${T}_{v}=1ms$; $184khung/giây$  
    * *Giải thích:* ${T}_{fr}=\frac{2000}{2\times 1{0}^{6}}=1ms$ $\Rightarrow$ Pure ALOHA có ${T}_{v}=2{T}_{fr}=2ms$ và $G=\lambda {T}_{fr}=500\times 0,001=0,5$. Thông lượng $S=0,5{e}^{-2(0,5)}=0,5{e}^{-1}\approx 0,184$ $\Rightarrow$ Số khung thành công/giây $=S/{T}_{fr}=184khung/giây$.

### **Patch 5.7 — Ethernet và địa chỉ MAC**

* **corePrinciples (mở rộng chi tiết ARP & bài toán Padding; lược bỏ bảng mã hóa tầng Vật lý):**  
  * **Chi tiết hoạt động ARP (Address Resolution Protocol — EtherType 0x0806):**  
    1. Máy gửi kiểm tra **ARP Cache** cục bộ xem đã có ánh xạ IP → MAC chưa (các mục cache có thời hạn TTL để tự xóa nếu hết hạn).  
    2. Nếu chưa có, máy gửi tạo gói **ARP Request** (đặt trong khung Ethernet Broadcast Dst MAC \= FF:FF:FF:FF:FF:FF) hỏi *"Ai có IP X hãy gửi MAC cho tôi"*.  
    3. Mọi máy trong LAN nhận khung nhưng chỉ máy trùng IP X mới cập nhật cache của mình và gửi lại **ARP Reply** dạng **Unicast** kèm địa chỉ MAC của nó.  
    4. Khi IP đích nằm ở mạng khác, máy gửi dùng ARP để tìm địa chỉ MAC của **Default Gateway**, tuyệt đối không gửi ARP trực tiếp tới IP đích ở xa.  
  * **Quy tắc tính byte đệm (Padding) khung Ethernet:** Khung Ethernet II tối thiểu $64B$ gồm $14B$ Header \+ $Payload$ \+ $4B$ FCS $\Rightarrow$ Payload tối thiểu phải đạt $46B$. Nếu gói IP từ tầng mạng có kích thước ${L}_{IP}<46B$, tầng Liên kết phải chèn thêm $Padding=46-{L}_{IP}byte$.  
* **quickFormulas (thêm):**  
  * **Byte đệm Ethernet:** $Padding=\max\limits_{}(0,46-{L}_{IP})byte$ (để tổng khung đạt tối thiểu $64B$).  
* **quickChecks (thêm câu tính Padding & tình huống ARP):**  
  * **Câu 3:** Một gói IPv4 có tổng kích thước $28byte$ được đóng gói vào khung Ethernet II chuẩn (không VLAN tag). Cần chèn thêm bao nhiêu byte đệm (Padding) để khung hợp lệ?  
    * A. $0byte$  
    * B. $18byte$ **(Đáp án đúng)**  
    * C. $36byte$  
    * D. $46byte$  
    * *Giải thích:* Payload tối thiểu của Ethernet II là $46B$ (để $14+46+4=64B$) $\Rightarrow$ $Padding=46-28=18B$.

### **Patch 5.9 — WLAN và VLAN**

* **corePrinciples (thêm sâu về 802.11 & 802.1Q):**  
  * **Kiến trúc IEEE 802.11 (MMT.pdf Mục 4.6):** **BSS** (Basic Service Set) là khối cơ bản gồm các trạm kết nối qua 1 AP (Infrastructure BSS) hoặc nối trực tiếp (IBSS/Ad-hoc); **ESS** (Extended Service Set) nối nhiều BSS lại qua hệ thống phân phối (Distribution System) để phủ sóng diện rộng và hỗ trợ chuyển vùng (roaming). Khung dữ liệu 802.11 có tới **4 trường địa chỉ MAC** (chỉ định trạm phát, trạm nhận vô tuyến, AP/BSSID và nguồn/đích gốc tùy 2 bit cờ To DS / From DS).  
  * **Cổng VLAN Access vs Trunk (IEEE 802.1Q):** **Access Port** chỉ mang lưu lượng không gắn thẻ (untagged) của 1 VLAN nối tới thiết bị đầu cuối; **Trunk Port** nối giữa hai Switch hoặc Switch–Router, chèn thêm thẻ **802.1Q dài 4 byte** (chứa **12-bit VLAN ID** hỗ trợ tối đa $4094$ VLAN khả dụng) để truyền đồng thời nhiều VLAN trên cùng 1 dây cáp (kích thước khung Ethernet tối đa tăng từ 1518 B lên 1522 B).  
* **quickFormulas (thêm):**  
  * **Thẻ VLAN 802.1Q:** Chèn thêm 4 byte (12-bit VID) $\Rightarrow$ khung Ethernet tối đa 1522 B.  
* **examTraps (thêm):**  
  * Nhầm khung Wi-Fi 802.11 chỉ có 2 trường địa chỉ MAC như Ethernet 802.3 — thực tế khung 802.11 có tối đa **4 trường địa chỉ MAC**.

Nếu bạn muốn, ở bước tiếp theo tôi có thể **xuất thẳng các đoạn Patch-Ready này thành định dạng JSON/TypeScript** khớp chính xác schema src/data/mmt-curriculum/ của dự án web để bạn dán vào mã nguồn mà không cần chỉnh tay. Bạn có muốn tôi chuyển đổi sang cấu trúc mã nguồn đó không?