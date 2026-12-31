# Chương 5: Tầng Liên kết Dữ liệu & LAN

- **Tên chương trong hệ thống:** Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 4 sách `MMT.pdf` (Tầng Liên kết dữ liệu)
- **Số chuyên đề:** 9
- **Kế thừa:** Kế thừa Chương 1 & 4 về gói tin IP được đóng gói trong Data Frame và phân biệt IP (đầu–cuối) với MAC (từng chặng).

## Tóm tắt chương

Nắm vững phạm vi truyền node-to-node (Data Frame), điều khiển luồng & Stop-and-Wait, khoảng cách Hamming, trọng tâm mã kiểm tra lỗi CRC (đa thức sinh, chia XOR, điều kiện bỏ lọt lỗi), ALOHA (thông lượng & Vulnerable Time), CSMA và CSMA/CA, địa chỉ Ethernet (Unicast/Multicast/Broadcast), ARP và các thiết bị NIC/Hub/Repeater/AP/Switch.

## Bảng tổng hợp công thức / quy tắc nhanh của chương

| Chủ đề con | Công thức / Quy tắc nhanh | Điểm cốt lõi hay thi |
| --- | --- | --- |
| Khoảng cách Hamming $d_{min}$ | Phát hiện $t = d_{min}-1$; Sửa $s = \lfloor(d_{min}-1)/2\rfloor$ | $d_{min}$ nhỏ nhất giữa 2 từ mã bất kỳ |
| Đa thức sinh CRC $G(x)$ bậc $r$ | Gắn $r$ bit `0` → chia XOR → phần dư $r$ bit là FCS | Hệ số đầu/cuối = 1; bỏ lọt lỗi khi $E(x) \vdots G(x)$ |
| Pure / Slotted ALOHA | Pure: $S = Ge^{-2G}$, $T_v = 2T_{fr}$ / Slotted: $S = Ge^{-G}$, $T_v = T_{fr}$ | $T_{fr} = L/R$; thông lượng tối đa $18{,}4\%$ vs $36{,}8\%$ |
| Khung tối thiểu CSMA/CD | $L_{min} = 2 \cdot R \cdot T_p$ | Ethernet 10 Mbps: $512\text{ bit} = 64\text{ byte}$ |
| Nhận diện MAC Ethernet 48-bit | Xét ký tự hex thứ 2 của byte đầu | Chẵn = Unicast · Lẻ = Multicast · Toàn `F` = Broadcast |

---

## Chuyên đề 5.1: Tổng quan tầng liên kết

- **Kế thừa:** Chương 1: Đóng gói Frame và truyền thông giữa các nút kề nhau.

### Bối cảnh tổng quan

Để một gói tin đi xuyên qua Internet, nó phải vượt qua từng chặng kết nối vật lý liền kề như PC → Switch → Router. **Tầng Liên kết Dữ liệu** đảm nhiệm đúng phạm vi *hop-to-hop* đó bằng cách đóng gói bit thành khung (Frame) và kiểm soát truy cập đường truyền chung. Học xong bài này, bạn sẽ nắm vai trò hai lớp con LLC và MAC theo chuẩn IEEE 802.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Phạm vi của Tầng Liên kết Dữ liệu là truyền khung (Frame) giữa hai nút kề nhau (node-to-node / hop-to-hop) trên cùng một liên kết vật lý hoặc mạng LAN.
2. **Đối chiếu đầu cuối truyền thông của 4 tầng (Câu 1 — 54 câu chuẩn Layer 2):** Liên kết dữ liệu = **nút với nút** (node-to-node); Tầng Mạng = **host với host**; Tầng Giao vận = **tiến trình với tiến trình** (process-to-process); Tầng Ứng dụng = **ứng dụng với ứng dụng** (application-to-application).
3. Ủy ban IEEE 802 chia tầng Liên kết Dữ liệu thành 2 lớp con: LLC (Logical Link Control — giao tiếp với tầng Mạng, điều khiển luồng/lỗi logic) và MAC (Media Access Control — định địa chỉ vật lý, đóng khung và điều khiển truy cập đường truyền chung).
4. Đóng dữ liệu thành các khung có kích thước hữu hạn giúp đồng bộ ranh giới khung, phát hiện lỗi cục bộ nhanh và tránh phải truyền lại toàn bộ thông điệp lớn khi hỏng 1 bit.
5. **Địa chỉ IP gắn với giao diện mạng:** Địa chỉ IP không gắn cố định với toàn bộ thiết bị mà gắn với **từng giao diện mạng** (interface). Vì vậy, một router có nhiều giao diện thường có nhiều địa chỉ IP, mỗi giao diện kết nối tới một **liên kết hoặc mạng con khác nhau** và nhận địa chỉ thuộc mạng con tương ứng.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Cấu trúc 2 lớp con IEEE 802:** Tầng Mạng ↕ `LLC (802.2)` ↕ `MAC (802.3 / 802.11)` ↕ Tầng Vật lý.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm phạm vi Tầng Liên kết (hop-to-hop giữa hai nút liền kề) với Tầng Mạng (host-to-host qua nhiều router).
- Nhầm lớp con LLC (giao tiếp tầng Mạng, điều khiển logic) với lớp con MAC (địa chỉ vật lý 48-bit và điều khiển truy cập môi trường truyền).
- Cho rằng router chỉ có một địa chỉ IP duy nhất; thực tế mỗi giao diện của router thường có một địa chỉ IP riêng thuộc liên kết hoặc mạng con mà giao diện đó kết nối.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo IEEE 802 (Mục 1–2), Tầng Liên kết Dữ liệu được chia thành hai lớp con nào?

- A. TCP và UDP
- B. LLC và MAC **(Đáp án đúng)**
- C. IP và ARP
- D. HDLC và PPP
- *Giải thích:* IEEE 802 chia Tầng Liên kết thành lớp con trên LLC (802.2) và lớp con dưới MAC (802.3/802.11).

**Câu 2:** Phạm vi truyền thông chính của Tầng Liên kết Dữ liệu là gì?

- A. Giữa hai tiến trình trên hai máy khác mạng
- B. Giữa hai nút kề nhau (hop-to-hop) trên cùng một liên kết vật lý/LAN **(Đáp án đúng)**
- C. Định tuyến qua nhiều hệ tự trị AS trên Internet
- D. Mã hóa dữ liệu người dùng cuối ở trình duyệt
- *Giải thích:* Tầng Liên kết chỉ chuyển Frame giữa hai nút kề nhau (node-to-node / hop-to-hop).

---

## Chuyên đề 5.2: Đóng khung và nhồi bit/byte

- **Sơ đồ minh họa trực quan (SVG trên web):** `bit_stuffing_flow`
- **Kế thừa:** Tổng quan tầng liên kết và ranh giới khung.

### Bối cảnh tổng quan

Trên dây dẫn, mọi thứ chỉ là một dòng bit 0 và 1 liên tục — vậy làm sao máy nhận biết được đâu là điểm bắt đầu và kết thúc của một khung dữ liệu? Người ta dùng cờ đánh dấu `01111110`, nhưng dữ liệu người dùng có thể tình cờ chứa y hệt chuỗi cờ đó. Kỹ thuật **nhồi bit / nhồi byte (Stuffing)** ra đời để giải quyết triệt để sự nhầm lẫn này, đồng thời việc chia dữ liệu thành **khung nhỏ** giúp khi có lỗi chỉ phải truyền lại phần bị lỗi.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Chia dữ liệu mạng thành nhiều khung nhỏ thay vì một khung lớn để khi có lỗi chỉ phải truyền lại khung nhỏ bị lỗi (giảm dữ liệu truyền lại và thời gian chiếm dụng đường truyền).
2. Đóng khung hướng ký tự (Byte-oriented) dùng byte đặc biệt FLAG và ESC: mỗi khi trong dữ liệu xuất hiện byte trùng FLAG hoặc ESC, bên gửi chèn thêm 1 byte ESC ngay trước nó (Byte stuffing). Cách này gắn với bảng mã/byte cố định nên kém linh hoạt với dữ liệu nhị phân tự do ngày nay.
3. Đóng khung hướng bit (Bit-oriented, điển hình là HDLC) dùng chuỗi cờ 8-bit `01111110` (bit đầu và cuối bằng 0, ở giữa là 6 bit 1 liên tiếp) đánh dấu đầu và cuối khung.
4. Quy tắc nhồi bit HDLC: Trong phần dữ liệu (chưa gắn cờ), cứ thấy **5 bit 1 liên tiếp** thì bên gửi tự động chèn thêm **1 bit 0** để dữ liệu không bao giờ tạo ra mẫu 6 bit 1 trùng cờ. Bên nhận thấy 5 bit 1 liên tiếp theo sau bởi bit 0 thì loại bỏ bit 0 chèn đó để khôi phục dữ liệu gốc.
5. **3 loại khung HDLC (MMT.pdf Hình 4.8):** Mỗi khung **HDLC** chứa tối đa **6 trường**: `Flag` (8b `01111110`), `Address`, `Control`, `Information` (vắng mặt ở S-frame), `FCS` (CRC-16/32) và `Flag` kết thúc. Phân biệt qua các bit đầu trường Control (8 bit chuẩn): **I-frame** (bit đầu `0` — mang dữ liệu người dùng, chứa 3 bit `N(S)`, bit `P/F` và 3 bit `N(R)`); **S-frame** (2 bit đầu `10` — điều khiển luồng/lỗi `RR/RNR/REJ/SREJ`, không mang dữ liệu); **U-frame** (2 bit đầu `11` — quản lý và thiết lập/ngắt liên kết, không đánh số).
6. **Giao thức PPP (Point-to-Point Protocol):** Đóng khung hướng byte (cờ `01111110`, trường `Address` cố định `11111111`, `Control` cố định `00000011`, byte thoát `ESC = 01111101`), gồm **LCP** (Link Control Protocol — thiết lập/cấu hình liên kết), xác thực (**PAP** gửi mật khẩu rõ 2 bước; **CHAP** xác thực thách thức 3 bước an toàn hơn) và **NCP** (Network Control Protocol như IPCP cấu hình IP tầng 3). Đặc biệt, **PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung** (chỉ phát hiện lỗi bằng FCS rồi hủy khung lỗi).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Mẹo nhồi / giải nhồi bit nhanh (cờ `01111110`):**

- **Nhồi bit (Gửi):** Quét từ trái sang phải, đếm đủ `11111` → chèn ngay `0` phía sau, rồi đếm lại từ 0.
- **Giải nhồi (Nhận):** Gặp `111110` → bỏ đúng bit `0` ngay sau 5 bit 1 đó.
- **Nhồi byte (Byte stuffing):** Gặp byte `FLAG` hoặc `ESC` trong dữ liệu → chèn thêm 1 byte `ESC` phía trước.

| Khung HDLC | Bit đầu Control | Chức năng chính |
| --- | --- | --- |
| **I-frame** | `0` | Truyền dữ liệu + `N(S), P/F, N(R)` |
| **S-frame** | `10` | Điều khiển luồng/lỗi (`RR/RNR/REJ/SREJ`) + `N(R)` |
| **U-frame** | `11` | Quản trị phiên/liên kết (không đánh số) |

### 3. Bẫy thi thường gặp (`examTraps`)

- Quên chèn bit 0 ngay cả khi sau 5 bit 1 vốn đã là bit 0 (quy tắc HDLC luôn chèn 0 sau MỌI cụm 5 bit 1 liên tiếp, ví dụ `111110` phải biến thành `1111100`!).
- Nhồi nhầm vào cả phần cờ đầu/cuối `01111110` — chỉ nhồi phần dữ liệu, gắn cờ sau cùng.
- Nhầm PPP có cơ chế kiểm soát luồng và truyền lại khung theo số thứ tự như HDLC — theo MMT.pdf Mục 4.3.2, PPP **không cung cấp kiểm soát luồng và không đánh số thứ tự**.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Áp dụng quy tắc nhồi bit HDLC cho chuỗi dữ liệu `01111110` (chưa gắn cờ), kết quả thu được là gì?

- A. `01111110`
- B. `011111010` **(Đáp án đúng)**
- C. `011110110`
- D. `011111100`
- *Giải thích:* Gặp đúng 5 bit 1 liên tiếp (`011111`) → chèn ngay 1 bit `0` phía sau rồi giữ tiếp `10` ⇒ `011111010`.

**Câu 2:** Trong nhồi bit HDLC, nếu dữ liệu có đoạn `111110` thì bên gửi xử lý thế nào?

- A. Giữ nguyên `111110` vì đã có sẵn bit 0 phía sau
- B. Vẫn bắt buộc chèn thêm một bit `0` thành `1111100` **(Đáp án đúng)**
- C. Xóa bớt một bit 1 thành `11110`
- D. Đảo toàn bộ bit thành `000001`
- *Giải thích:* Quy tắc HDLC luôn chèn bit 0 sau MỌI cụm 5 bit 1 liên tiếp để bên nhận giải nhồi không bị mất bit 0 gốc.

---

## Chuyên đề 5.3: Phát hiện và sửa lỗi

- **Kế thừa:** Truyền bit qua kênh có nhiễu.

### Bối cảnh tổng quan

Nhiễu điện từ và suy hao luôn có thể làm lật bit từ 0 thành 1 (hoặc ngược lại) khi khung di chuyển qua cáp/sóng. Thay vì tin mù quáng vào dữ liệu nhận được, tầng Liên kết thêm các **bit dư thừa** để máy nhận phát hiện hoặc tự sửa sai. Học xong bài này, bạn sẽ tính thành thạo khoảng cách Hamming $d_{min}$ và xác định ngay số bit tối đa phát hiện được ($t$) hoặc sửa được ($s$).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Lỗi đơn bit (Single-bit error) chỉ có đúng 1 bit bị đảo; Lỗi cụm (Burst error) có từ 2 bit trở lên bị đảo trong cùng một đơn vị dữ liệu (độ dài lỗi cụm tính từ bit lỗi đầu tiên đến bit lỗi cuối cùng).
2. Phát hiện lỗi (Error Detection) chỉ biết khung bị hỏng để hủy và yêu cầu truyền lại (ARQ); Sửa lỗi hướng tới (FEC — Forward Error Correction) tự tính toán khôi phục bit lỗi tại máy nhận mà không cần truyền lại (cần nhiều bit dư thừa hơn).
3. Mã khối $C(n, k)$ biến khối dữ liệu $k$ bit thành từ mã $n$ bit ($2^k$ từ mã hợp lệ trên tổng $2^n$ tổ hợp). Mã khối tuyến tính có tính chất đặc trưng: phép XOR hai từ mã hợp lệ bất kỳ luôn cho ra một từ mã hợp lệ khác (nên $d_{min}$ bằng trọng số Hamming nhỏ nhất của các từ mã khác 0).
4. Bit chẵn lẻ (Parity đơn giản, $n = k+1, d_{min} = 2$) đảm bảo phát hiện mọi lỗi có **số lẻ bit bị sai**, nhưng bỏ lọt mọi lỗi có số chẵn bit bị sai.
5. **Parity hai chiều (2D Parity):** Dữ liệu được xếp thành các hàng, thêm một bit parity cho **mỗi hàng** và một bit parity cho **mỗi cột** (kèm bit parity góc). Bên nhận tính lại parity hàng/cột: **1 bit lỗi** làm đúng một hàng và một cột sai parity, giao điểm của chúng xác định vị trí lỗi nên **sửa được** ($d_{min}=4$, phát hiện tối đa 3 bit lỗi). Nếu **nhiều bit lỗi nằm trên cùng một hàng**: 2 bit lỗi làm parity hàng vẫn đúng nhưng 2 cột sai, còn 3 bit lỗi làm hàng đó và 3 cột sai; cả hai trường hợp đều **phát hiện được nhưng không sửa chắc chắn được** vì không xác định duy nhất được vị trí/hàng chứa lỗi. Riêng 4 bit lỗi tạo thành bốn góc của một hình chữ nhật làm mọi parity hàng/cột đều đúng nên không phát hiện được.
6. **Checksum 16-bit (Internet Checksum):** Dữ liệu được chia thành các từ 16-bit rồi cộng theo số học **bù 1** (carry tràn ra ngoài được cộng vòng lại vào bit thấp nhất); checksum là phần bù 1 của tổng này và được gửi kèm dữ liệu. Bên nhận cộng bù 1 toàn bộ các từ dữ liệu cùng checksum: kết quả bằng `0xFFFF` (tổng bù bằng 0) thì coi như không lỗi, ngược lại khung bị hỏng. Checksum chỉ dựa trên **tổng** nên không phát hiện được **lỗi bù trừ**: một từ tăng $+k$ đồng thời một từ khác giảm $-k$ làm tổng không đổi; tương tự, hoán vị vị trí các từ cũng không làm thay đổi checksum.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Đại lượng | Công thức chuẩn |
| --- | --- |
| Khoảng cách Hamming $d(x, y)$ | Số vị trí bit khác nhau $=$ số bit 1 trong $x \oplus y$ |
| Phát hiện tối đa $t$ bit lỗi | $t = d_{min} - 1 \iff d_{min} \ge t + 1$ |
| Sửa tối đa $s$ bit lỗi | $s = \lfloor (d_{min} - 1) / 2 \rfloor \iff d_{min} \ge 2s + 1$ |
| Parity chẵn (Even parity) | Chọn bit parity sao cho tổng số bit `1` là **số chẵn** |

**Checksum 16-bit:** $C=\sim\left(\sum_i W_i\right)$ với phép cộng bù 1 và carry vòng; kiểm tra: $\sum_i W_i + C = \text{0xFFFF}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm $d_{min} = 4$ sửa được 2 bit — thực tế $\lfloor(4-1)/2\rfloor = 1$ bit (chỉ sửa được 2 bit khi $d_{min} \ge 5$!).
- Quên rằng nếu lỗi biến từ mã hợp lệ này thành một từ mã hợp lệ khác (ví dụ lỗi 2 bit trên mã $d_{min}=2$), bộ giải mã sẽ chấp nhận nhầm là không có lỗi.
- Parity hai chiều sửa được 1 bit lỗi, nhưng 2–3 bit lỗi trên cùng một hàng chỉ phát hiện được chứ không sửa được vì không xác định duy nhất vị trí lỗi.
- Checksum đúng không có nghĩa dữ liệu chắc chắn đúng: lỗi $+k$ ở một từ và $-k$ ở từ khác triệt tiêu nhau trong tổng nên checksum vẫn hợp lệ.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo công thức Mục 2: Một mã khối có $d_{min} = 4$ đảm bảo phát hiện tối đa mấy bit lỗi và sửa tối đa mấy bit lỗi?

- A. Phát hiện $4$ bit, sửa $2$ bit
- B. Phát hiện $3$ bit, sửa $1$ bit **(Đáp án đúng)**
- C. Phát hiện $3$ bit, sửa $2$ bit
- D. Phát hiện $2$ bit, sửa $1$ bit
- *Giải thích:* Áp dụng công thức: phát hiện $t = d_{min} - 1 = 3$ bit; sửa $s = \lfloor(4-1)/2\rfloor = 1$ bit.

**Câu 2:** Khoảng cách Hamming giữa hai từ mã `10101` và `11110` bằng bao nhiêu?

- A. $2$
- B. $3$ **(Đáp án đúng)**
- C. $4$
- D. $5$
- *Giải thích:* XOR hai chuỗi: `10101 ⊕ 11110 = 01011` có đúng $3$ bit 1 ⇒ khoảng cách Hamming bằng $3$.

---

## Chuyên đề 5.4: CRC và checksum

- **Sơ đồ minh họa trực quan (SVG trên web):** `crc_division_flow`
- **Kế thừa:** Phát hiện lỗi khối và phép toán modulo-2 (XOR).

### Bối cảnh tổng quan

Bit chẵn lẻ đơn giản (Parity) bỏ lọt hoàn toàn các lỗi chẵn bit, nên mạng thực tế cần những mã kiểm tra mạnh mẽ hơn như **CRC** (ở tầng Liên kết — Ethernet) và **Internet Checksum** (ở IP/TCP/UDP). Cả hai đều dựa trên phép toán nhị phân cực nhanh cho phần cứng/phần mềm. Sau bài học, bạn sẽ nắm chắc 3 bước chia XOR tìm FCS và mẹo kiểm tra tính hợp lệ ở bên nhận.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. CRC (Cyclic Redundancy Check) dùng phép chia đa thức modulo-2 (không nhớ, cộng/trừ đều là XOR). Đa thức sinh $G(x)$ bậc $r$ (độ dài $r+1$ bit) **phải có hệ số cao nhất ($x^r$) và hệ số hằng ($1$) đều bằng 1**. Từ mã hợp lệ thỏa mãn $C(x) \bmod G(x) = 0$.
2. Tại bên nhận, chia toàn bộ từ mã nhận được cho $G(x)$: nếu phần dư (syndrome) bằng 0 thì chấp nhận; khác 0 thì chắc chắn có lỗi và hủy khung. **Lỗi $E(x)$ KHÔNG bị phát hiện khi và chỉ khi $E(x)$ chia hết cho $G(x)$**.
3. So sánh đa thức sinh bậc 3 (Slide 38 ch02.pptx): cả `1011` ($x^3+x+1$) và `1001` ($x^3+1$) đều tạo 3 bit CRC; tuy nhiên `1001` phân tích được thành $(x+1)(x^2+x+1)$ nên bỏ lọt một số mẫu lỗi chia hết cho nhân tử đơn giản, còn **`1011` (bất khả quy) phát hiện lỗi tốt hơn**.
4. Internet Checksum dùng phép cộng bù 1 (1's complement): bên gửi cộng tất cả các từ (có nhớ vòng — wrap-around carry) rồi lấy đảo bit (bù 1). Bên nhận cộng tất cả các từ kèm Checksum: nếu kết quả toàn bit `1` (đảo lại bằng `0`) thì hợp lệ.
5. **Phát hiện lỗi lẻ bit:** Nếu đa thức sinh $G(x)$ chứa nhân tử $(x+1)$, tương đương $G(1)=0$ hay $G(x)$ có **số chẵn hệ số bằng 1**, thì CRC phát hiện **mọi lỗi có số lẻ bit sai**. Thật vậy, đa thức lỗi $E(x)$ có trọng số lẻ thỏa mãn $E(1)=1$ trong modulo-2 nên không chia hết cho $(x+1)$, do đó cũng không chia hết cho $G(x)$.
6. **Phát hiện lỗi cụm (burst error):** CRC với đa thức sinh bậc $r$ (hệ số $x^r$ và $1$ bằng 1) **đảm bảo phát hiện 100% mọi lỗi cụm có độ dài $L \le r$** (độ dài tính từ bit sai đầu tiên đến bit sai cuối cùng). Với lỗi cụm có độ dài đúng **$L = r + 1$**, xác suất bỏ lọt là **$2^{-(r-1)}$** (do bit đầu và cuối cụm luôn bằng 1 nên chỉ có $r-1$ bit giữa biến thiên); còn với **$L > r + 1$**, xác suất bỏ lọt là **$2^{-r}$**.
7. **4 điều kiện phát hiện lỗi của $G(x)$ bậc $r$:** (1) Mọi lỗi đơn bit $E(x) = x^i$ luôn phát hiện được; (2) Mọi lỗi 2 bit cô lập phát hiện được nếu $x^t + 1$ không chia hết cho $G(x)$ với $t \lt n$; (3) Mọi lỗi số lẻ bit phát hiện 100% nếu $G(x)$ chứa nhân tử $(x + 1)$ (số chẵn hệ số bằng 1); (4) Lỗi cụm độ dài $L \le r$ phát hiện 100%, $L = r + 1$ có xác suất bỏ lọt $2^{-(r-1)}$, và $L \gt r + 1$ có xác suất bỏ lọt $2^{-r}$.
8. **Ví dụ mẫu chia XOR tìm FCS từng bước:** Dữ liệu $D = \texttt{100100}$, đa thức sinh $G(x) = x^3 + x^2 + 1$ (`1101`, bậc $r=3$). Bước 1: gắn $3$ bit 0 $\rightarrow$ `100100000`. Bước 2: chia XOR liên tiếp với `1101`: `1001 ⊕ 1101 = 0100` (hạ 0 $\rightarrow$ `1000`) $\rightarrow$ `1000 ⊕ 1101 = 0101` (hạ 0 $\rightarrow$ `1010`) $\rightarrow$ `1010 ⊕ 1101 = 0111` (hạ 0 $\rightarrow$ `1110`) $\rightarrow$ `1110 ⊕ 1101 = 0011` (hạ 00 $\rightarrow$ `1100`) $\rightarrow$ `1100 ⊕ 1101 = 0001`. Bước 3: phần dư 3 bit cuối là $\text{FCS} = \texttt{001}$ $\Rightarrow$ từ mã gửi đi: `100100001`.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**3 bước tính CRC nhanh (bậc $r$, bộ chia $r+1$ bit):**

- Gắn đúng $r$ số `0` vào cuối chuỗi dữ liệu $D$.
- Chia XOR: nếu bit đầu đoạn đang xét là `1` thì XOR với bộ chia, nếu là `0` thì dịch sang phải.
- Phần dư cuối cùng dài đúng $r$ bit chính là **FCS**. Từ mã gửi đi $= D \parallel \text{FCS}$.

**Bù 1 của số âm $-x$ trên $m$ bit:** Lấy biểu diễn nhị phân $m$ bit của $x$ rồi đảo tất cả các bit ($0 \leftrightarrow 1$).

**Xác suất bỏ lọt lỗi cụm CRC bậc $r$:** $L \le r \Rightarrow 0$ · $L = r + 1 \Rightarrow 2^{-(r-1)}$ · $L > r + 1 \Rightarrow 2^{-r}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Gắn nhầm $r+1$ số 0 thay vì $r$ số 0 (bộ chia 4 bit `1011` có bậc $r = 3$, chỉ gắn 3 số 0 và FCS dài 3 bit).
- Quên cộng dồn bit nhớ tràn (wrap-around carry) về bit thấp nhất khi tính Internet Checksum bù 1.
- Nhầm điều kiện phát hiện lỗi lẻ bit: cần $G(x)$ có số chẵn hệ số 1, tức chứa nhân tử $(x+1)$, không phải mọi đa thức sinh CRC đều tự động có tính chất này.
- Nhầm mốc xác suất bỏ lọt lỗi cụm: với $L = r + 1$, xác suất bỏ lọt là **$2^{-(r-1)}$** (không phải $2^{-r}$); chỉ khi $L > r + 1$ mới là $2^{-r}$.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Khi tính CRC với đa thức sinh $G(x) = x^3 + x + 1$ (`1011`), bên gửi phải gắn thêm bao nhiêu bit `0` vào cuối dữ liệu trước khi chia?

- A. $2$ bit
- B. $3$ bit **(Đáp án đúng)**
- C. $4$ bit
- D. $5$ bit
- *Giải thích:* Đa thức bậc $r = 3$ (dài $r+1 = 4$ bit) nên chỉ gắn đúng $r = 3$ bit `0` và phần dư FCS dài $3$ bit.

**Câu 2:** Cho dữ liệu $D = \texttt{100100}$ và đa thức sinh $G(x) = x^3 + x^2 + 1$ (`1101`). Giá trị FCS ($3$ bit) và từ mã CRC gửi đi lần lượt là gì?

- A. FCS = `001`, từ mã `100100001` **(Đáp án đúng)**
- B. FCS = `101`, từ mã `100100101`
- C. FCS = `011`, từ mã `100100011`
- D. FCS = `000`, từ mã `100100000`
- *Giải thích:* Gắn $3$ bit 0 thành `100100000`, chia modulo-2 (XOR) cho `1101` thu được phần dư $3$ bit cuối là `001` $\Rightarrow$ từ mã `100100001`.

**Câu 3:** Một hệ thống dùng mã CRC có đa thức sinh $G(x)$ bậc $r = 16$. Xác suất bỏ lọt lỗi đối với một lỗi cụm có độ dài đúng $L = 17$ bit là bao nhiêu?

- A. $0$ (phát hiện 100%)
- B. $2^{-15}$ **(Đáp án đúng)**
- C. $2^{-16}$
- D. $2^{-17}$
- *Giải thích:* Với lỗi cụm có độ dài đúng $L = r + 1 = 17$, xác suất bỏ lọt bằng $2^{-(r-1)} = 2^{-15}$ (chỉ khi $L > r + 1$ mới bằng $2^{-16}$).

---

## Chuyên đề 5.5: Điều khiển luồng và ARQ

- **Sơ đồ minh họa trực quan (SVG trên web):** `arq_sliding_window`
- **Kế thừa:** Chương 1 ($d_{trans}, d_{prop}$) và phát hiện lỗi khung.

### Bối cảnh tổng quan

Phát hiện ra khung bị lỗi thôi chưa đủ: bên gửi còn phải biết gửi lại thế nào cho đúng và không bắn quá nhanh làm tràn bộ đệm bên nhận. Họ giao thức **ARQ cửa sổ trượt** (Stop-and-Wait, Go-Back-N, Selective Repeat) cân bằng giữa độ tin cậy và hiệu suất đường truyền. Đây là nền tảng trực tiếp để bạn hiểu cơ chế truyền tin cậy của TCP ở Chương 3.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Điều khiển luồng (Flow Control) điều tiết tốc độ bên gửi để không làm tràn bộ đệm của bên nhận. Piggybacking là kỹ thuật gắn kèm ACK vào khung dữ liệu chiều ngược lại để tiết kiệm băng thông.
2. Stop-and-Wait ARQ chỉ gửi 1 khung rồi chờ ACK nên cần không gian số thứ tự tối thiểu 2 giá trị (1 bit: 0 và 1) để phân biệt khung mới với khung gửi lại khi mất ACK. Hiệu suất rất thấp trên đường truyền có BDP lớn.
3. Go-Back-N (GBN): Cửa sổ nhận $W_r = 1$ (hủy mọi khung đến sai thứ tự), dùng ACK tích lũy (ACK $n$ xác nhận đã nhận đúng mọi khung tới $n$). Khi 1 khung mất, bên gửi phát lại từ khung mất trở đi. Điều kiện: $W_s \le 2^m - 1$.
4. Selective Repeat (SR): Cửa sổ nhận $W_r = W_s > 1$ (đệm lại các khung đến sớm sai thứ tự và chỉ giao lên tầng trên khi đã nhận đủ liên tiếp). Chỉ truyền lại đúng khung bị mất. Điều kiện: $W_s \le 2^{m-1}$.
5. **Khung lỗi: truyền lại (ARQ) hoặc sửa lỗi trước (FEC):** Khi phát hiện lỗi (ví dụ CRC không khớp), cách thông thường là **loại bỏ khung** và để bên gửi **truyền lại** theo cơ chế ARQ. Ngược lại, **FEC (Forward Error Correction)** gắn thêm thông tin dư thừa để bên nhận **tự sửa lỗi ngay tại chỗ** trong giới hạn khả năng của mã, không cần chờ truyền lại; đổi lại tốn thêm băng thông và độ phức tạp, nhưng hữu ích khi độ trễ truyền lại lớn hoặc kênh quảng bá. Nếu lỗi vượt quá khả năng sửa của FEC, khung vẫn bị loại bỏ và có thể kết hợp thêm ARQ.
6. **Bỏ qua im lặng (silent discard):** Khung bị phát hiện lỗi thường bị bên nhận **hủy bỏ mà không gửi ACK hay NAK**, vì chính header (kể cả số thứ tự) có thể đã sai nên phản hồi dựa trên nó không đáng tin. Bên gửi không nhận được ACK, chờ đến khi **hết timeout** thì suy ra khung hoặc ACK đã mất và **truyền lại** khung.
7. **Giao thức đơn giản cho kênh lý tưởng (Simplest Protocol):** Giả định kênh **không lỗi, không mất/trùng khung** và bên nhận luôn sẵn sàng xử lý. Bên gửi chỉ **đóng khung rồi gửi**, bên nhận gỡ khung và chuyển dữ liệu lên tầng trên; giao thức **không có ACK, số thứ tự, điều khiển luồng hay kiểm soát lỗi**. Đây chỉ là mô hình lý thuyết, không đủ tin cậy cho kênh thực tế.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Cơ chế ARQ | Cửa sổ gửi $W_s$ ($m$ bit Seq) | Cửa sổ nhận $W_r$ | Hiệu suất (không lỗi) |
| --- | --- | --- | --- |
| Stop-and-Wait | $1$ ($m \ge 1$) | $1$ | $U = \frac{T_{fr}}{T_{fr} + \text{RTT}}$ |
| Go-Back-N | $\le 2^m - 1$ | $1$ | $U = \min\left(1,\; \frac{W_s \cdot T_{fr}}{T_{fr} + \text{RTT}}\right)$ |
| Selective Repeat | $\le 2^{m-1}$ | $\le 2^{m-1}$ | $U = \min\left(1,\; \frac{W_s \cdot T_{fr}}{T_{fr} + \text{RTT}}\right)$ |

**BDP (Bandwidth–Delay Product):** $\text{BDP} = R \times \text{RTT}$ (số bit đang nằm trên đường truyền trong 1 RTT).

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm cửa sổ tối đa của GBN ($2^m - 1$) với SR ($2^{m-1}$): với $m = 4$ bit thì GBN là $15$, SR là $8$.
- Quên quy ước ACK tích lũy trong GBN: nếu ACK 2 bị mất nhưng ACK 3 đến trước khi hết timeout thì khung 2 vẫn được hiểu là đã nhận thành công.
- FEC sửa lỗi ngay tại bên nhận nhờ thông tin dư thừa, không chờ bên gửi truyền lại như ARQ; ARQ chỉ truyền lại sau khi phát hiện lỗi hoặc hết timeout.
- Khung lỗi bị bỏ qua im lặng nghĩa là bên nhận không gửi cả ACK lẫn NAK, nên tín hiệu để bên gửi truyền lại là hết timeout chứ không phải nhận được NAK.
- Giao thức đơn giản cho kênh lý tưởng không có ACK, số thứ tự, điều khiển luồng và kiểm soát lỗi; đừng gán cho nó cơ chế chờ ACK của Stop-and-Wait.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo bảng Mục 2: Với trường số thứ tự $m = 3$ bit, cửa sổ gửi tối đa $W_s$ của Go-Back-N và Selective Repeat lần lượt là bao nhiêu?

- A. $8$ và $4$
- B. $7$ và $4$ **(Đáp án đúng)**
- C. $7$ và $7$
- D. $4$ và $2$
- *Giải thích:* GBN: $2^3 - 1 = 7$; Selective Repeat: $2^{3-1} = 2^2 = 4$.

**Câu 2:** Go-Back-N xử lý khung đến sai thứ tự khác Selective Repeat ở điểm nào?

- A. GBN có cửa sổ nhận $W_r = 1$ nên hủy khung sai thứ tự; SR đệm lại để ghép khi khung thiếu tới **(Đáp án đúng)**
- B. SR hủy mọi khung sai thứ tự còn GBN đệm lại
- C. Cả hai đều có cửa sổ nhận $W_r = 1$
- D. Cả hai đều không dùng số thứ tự khung
- *Giải thích:* Theo Mục 1–2: GBN giữ $W_r = 1$ (chỉ nhận đúng thứ tự), còn SR có $W_r = W_s > 1$ nên đệm các khung đến sớm.

---

## Chuyên đề 5.6: Đa truy cập kênh truyền

- **Sơ đồ minh họa trực quan (SVG trên web):** `csma_cd_vs_ca`
- **Kế thừa:** Chế độ truyền bán song công và độ trễ lan truyền $T_p$.

### Bối cảnh tổng quan

Khi hàng chục máy tính hoặc điện thoại cùng dùng chung một sợi cáp hay một kênh sóng Wi-Fi, nếu hai bên phát cùng lúc thì tín hiệu sẽ đâm sầm vào nhau (xung đột). Chuyên đề này trình bày cách mạng giải quyết tranh chấp kênh truyền: từ **ALOHA** cơ bản đến **CSMA/CD** (Ethernet có dây) và **CSMA/CA** (Wi-Fi). Học xong, bạn sẽ giải nhanh bài toán hiệu suất ALOHA, khung tối thiểu $L_{min}$ và cơ chế Backoff.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. 3 nhóm giao thức đa truy cập và phạm vi ứng dụng: (1) Truy cập ngẫu nhiên (Random Access: ALOHA, CSMA, CSMA/CD, CSMA/CA — dùng phổ biến trong mạng LAN), (2) Truy cập có điều khiển (Controlled Access: Reservation, Polling với khung Select/Poll, Token Passing — từng dùng trong mạng vòng trước đây), (3) Phân kênh (Channelization: FDMA theo tần số, TDMA theo thời gian, CDMA theo mã trực giao — dùng trong thông tin di động).
2. Pure ALOHA phát bất cứ lúc nào (vùng dễ tổn thương $2T_{fr}$, thông lượng cực đại $18{,}4\%$ tại $G=0{,}5$). Slotted ALOHA chỉ phát đầu khe thời gian (vùng dễ tổn thương $T_{fr}$, thông lượng cực đại $36{,}8\%$ tại $G=1$).
3. CSMA vẫn xảy ra xung đột do độ trễ lan truyền $T_p > 0$. 3 chiến lược: 1-persistent (rảnh phát ngay, dễ va chạm), non-persistent (bận thì chờ ngẫu nhiên rồi nghe lại), p-persistent (áp dụng cho kênh chia khe: khi rảnh phát với xác suất $p$, chờ khe kế tiếp với xác suất $1-p$).
4. CSMA/CD (Ethernet có dây) nghe kênh khi đang phát: phát hiện xung đột → dừng phát, gửi tín hiệu Jamming báo toàn mạng, rồi chạy lùi nhị phân ngẫu nhiên ($R \in \{0..2^{\min(K,10)}-1\}$, tối đa 16 lần thử). Wi-Fi 802.11 phải dùng CSMA/CA (3 cơ chế tránh xung đột: **IFS** chờ xác nhận kênh thực sự rảnh phòng sóng từ xa chưa tới, **Contention Window** tạo thời gian chờ ngẫu nhiên tránh nhiều trạm phát đồng thời, và **ACK** xác nhận thành công vì tín hiệu không dây suy hao mạnh không tự phát hiện va chạm được) cùng tùy chọn RTS/CTS giảm xung đột nút ẩn.
5. **ACK và cửa sổ tranh chấp trong CSMA/CA:** Sau khi nhận đúng khung unicast, trạm đích chờ SIFS rồi gửi **ACK** xác nhận. Trạm phát không nhận được ACK sẽ suy ra khung có thể đã xung đột hoặc bị mất, mở rộng **cửa sổ tranh chấp** (contention window, CW) và phát lại. CW là khoảng giá trị để trạm chọn ngẫu nhiên bộ đếm backoff; CW thường tăng sau mỗi lần thất bại và trở về giá trị nhỏ nhất sau khi truyền thành công. Ngược lại, CSMA/CD có dây phát hiện xung đột ngay trong lúc phát nên Ethernet thường không cần ACK tầng liên kết cho từng khung.
6. **Reservation:** Ở đầu mỗi khoảng truyền có một khung đặt chỗ gồm các **minislot**, thường mỗi trạm một minislot. Trạm muốn gửi sẽ đánh dấu vào minislot của mình để đăng ký nhu cầu; sau giai đoạn đặt chỗ, các trạm đã đăng ký lần lượt truyền dữ liệu theo thứ tự đã thỏa thuận, tránh tranh chấp trong phần truyền dữ liệu.
7. **Ưu và nhược điểm của Token Passing:** Quyền phát luân phiên giúp giới hạn và dự đoán được thời gian chờ tối đa khi thời gian giữ token bị giới hạn, đồng thời có thể hỗ trợ ưu tiên. Tuy nhiên, hệ thống phải duy trì vòng logic; token bị mất hoặc hỏng, xuất hiện nhiều token, hay trạm đang giữ token gặp sự cố đều có thể làm gián đoạn quyền phát và cần cơ chế giám sát, khôi phục.
8. **Polling, Select và NAK:** **Select** là trạm chính báo sắp gửi dữ liệu xuống một trạm phụ, còn **Poll** là trạm chính mời trạm phụ gửi dữ liệu lên. Nếu được Poll mà không có dữ liệu, trạm phụ phản hồi bằng khung **NAK** để trạm chính chuyển sang trạm kế tiếp.
9. **Tải chào trong ALOHA:** $G=\lambda T_{fr}$, trong đó $\lambda$ là số khung trung bình được đưa lên kênh mỗi giây, kể cả khung phát lại, còn $T_{fr}$ là thời gian truyền một khung. Vì vậy, $G$ không có thứ nguyên và biểu thị số khung trung bình được chào trong một thời gian khung.
10. **Các loại IFS trong 802.11:** **SIFS** ngắn nhất, dùng cho phản hồi tức thời như ACK/CTS; **PIFS** có độ dài trung gian, dùng cho truy cập ưu tiên/PCF; **DIFS** dài hơn, dùng cho dữ liệu DCF thông thường; **EIFS** được dùng sau khi nhận khung lỗi. IFS càng ngắn thì trạm càng sớm được xét truy cập kênh, nên mức ưu tiên càng cao.
11. **Giải mã CDMA:** Bit 1 được mã hóa thành $+1$, bit 0 thành $-1$, rồi nhân với mã chip trực giao của trạm. Bên nhận tính tích vô hướng giữa tín hiệu tổng hợp $\mathbf{s}$ và mã $\mathbf{c}_i$ của trạm cần tách, sau đó chia cho độ dài mã $N$: $\hat{b}_i=(\mathbf{s}\cdot\mathbf{c}_i)/N$. Kết quả $+1$ ứng với bit 1 và $-1$ ứng với bit 0; đóng góp của các trạm khác triệt tiêu nhờ tính trực giao của các mã.
12. **Thời gian dễ bị tổn thương (Vulnerable Time) của CSMA (MMT.pdf Hình 4.15, tr. 143):** Đúng bằng **thời gian lan truyền tối đa $T_p$** (khoảng thời gian từ lúc trạm A bắt đầu phát đến khi bit đầu tiên lan tới trạm xa nhất D — nếu D nghe kênh trước thời điểm đó sẽ tưởng kênh rảnh và phát gây va chạm).
13. **Bộ định thời ảo NAV (Network Allocation Vector) trong CSMA/CA:** Các trạm nghe thấy khung RTS/CTS sẽ đọc trường Duration và đặt đồng hồ NAV để im lặng suốt thời gian truyền dữ liệu + ACK (cảm nhận sóng mang ảo). Phân biệt **Trạm ẩn (Hidden Terminal)** (2 trạm không nghe thấy nhau cùng phát tới AP gây va chạm) với **Trạm lộ (Exposed Terminal)** (trạm nghe thấy hàng xóm phát sang đích khác nên phải chờ dù thực tế không gây nhiễu tại đích của mình).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Giao thức | Thời gian dễ va chạm ($T_v$) / Cửa sổ | Thông lượng / Công thức tính nhanh |
| --- | --- | --- |
| **Pure ALOHA** | $T_v = 2T_{fr}$ | $T_{fr} = L/R$; $S = G e^{-2G}$ (max $18{,}4\%$ tại $G=0{,}5$) |
| **Slotted ALOHA** | $T_v = T_{fr}$ | $S = G e^{-G}$ (max $36{,}8\%$ tại $G=1$) |
| **CSMA** | $T_v = T_p$ (lan truyền 1 chiều) | Phụ thuộc tỉ số $T_p / T_{fr}$ |
| **CSMA/CD** | $T_v = T_p$; phát hiện tối đa $2T_p$ | $L_{min} = 2 \cdot R \cdot T_p$ (phát hiện xung đột trước khi gửi xong) |
| Backoff lần xung đột thứ $K$ | — | Bốc ngẫu nhiên $R \in \{0, 1, \dots, 2^{\min(K,10)} - 1\}$, chờ $T_B = R \times T_{slot}$ |

**Ví dụ mẫu:** Khung $1000\text{ bit}$, kênh $1\text{ Mbps} \Rightarrow T_{fr} = 1\text{ ms}$; vùng dễ xung đột Pure ALOHA $= 2\text{ ms}$, Slotted ALOHA $= 1\text{ ms}$. Nếu hệ thống sinh $2000\text{ khung/giây} \Rightarrow G = 2000 \times 0{,}001 = 2$, thông lượng Pure ALOHA $S = 2e^{-4} \approx 3{,}7\%$.

**Tải chào:** $G=\lambda T_{fr}=\lambda L/R$. **Thứ tự IFS:** $\text{SIFS}<\text{PIFS}<\text{DIFS}<\text{EIFS}$. **Giải mã CDMA:** $\hat{b}_i=(\mathbf{s}\cdot\mathbf{c}_i)/N\in\{+1,-1\}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhân nhầm $G$ hai lần khi tính số khung thành công/giây của ALOHA: $S$ là số khung thành công trong 1 $T_{fr}$, nên số khung/giây là $S / T_{fr}$ (với $T_{fr} = L/R$).
- Quên rằng trong CSMA/CA, khi kênh trở nên bận giữa chừng thì bộ đếm Backoff được **đóng băng (tạm dừng)** chứ không reset lại từ đầu.
- Đừng nhầm ACK trong 802.11 là cơ chế trạm phát tự phát hiện xung đột: ACK do trạm đích gửi để xác nhận, còn việc không nhận được ACK chỉ cho phép suy ra truyền thất bại.
- Select và Poll ngược chiều nhau: Select là trạm chính gửi xuống trạm phụ, Poll là mời trạm phụ gửi lên trạm chính; trạm phụ không có dữ liệu khi được Poll sẽ gửi NAK.
- IFS ngắn hơn nghĩa là ưu tiên truy cập cao hơn, không phải thấp hơn.
- Trong CDMA, bit 0 được biểu diễn bằng $-1$, không phải $0$; giá trị $0$ thường biểu thị trạm không phát.
- Minislot trong Reservation chỉ dùng để đăng ký nhu cầu gửi, không dùng để truyền dữ liệu chính.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Tính nhanh theo công thức Mục 2: Mạng CSMA/CD có $R = 10\text{ Mbps}$ và thời gian lan truyền một chiều $T_p = 25{,}6\,\mu\text{s}$. Kích thước khung tối thiểu $L_{min}$ là bao nhiêu?

- A. $256\text{ bit}$
- B. $512\text{ bit}$ ($64\text{ byte}$) **(Đáp án đúng)**
- C. $1024\text{ bit}$
- D. $1500\text{ byte}$
- *Giải thích:* $L_{min} = 2 \cdot R \cdot T_p = 2 \times 10^7 \times 25{,}6 \times 10^{-6} = 512\text{ bit} = 64\text{ byte}$.

**Câu 2:** Trong CSMA/CA (Wi-Fi 802.11), khi bộ đếm Backoff đang đếm ngược mà kênh truyền trở nên bận thì trạm xử lý thế nào?

- A. Đóng băng (tạm dừng) bộ đếm và đếm tiếp khi kênh rảnh lại **(Đáp án đúng)**
- B. Reset bộ đếm về 0 và phát ngay lập tức
- C. Gửi tín hiệu Jamming rồi tắt card Wi-Fi
- D. Tăng gấp đôi kích thước khung dữ liệu
- *Giải thích:* Bẫy Mục 3: CSMA/CA tạm dừng (freeze) bộ đếm Backoff khi kênh bận để công bằng, không reset lại từ đầu.

**Câu 3:** Một mạng Pure ALOHA truyền các khung dài $L = 2000\text{ bit}$ trên kênh $R = 2\text{ Mbps}$, tổng tốc độ sinh khung (kể cả truyền lại) là $\lambda = 500\text{ khung/giây}$. Thời gian dễ bị va chạm ($T_v$) và số khung truyền thành công trung bình mỗi giây xấp xỉ bằng bao nhiêu?

- A. $T_v = 1\text{ ms}$; $303\text{ khung/giây}$
- B. $T_v = 2\text{ ms}$; $184\text{ khung/giây}$ **(Đáp án đúng)**
- C. $T_v = 2\text{ ms}$; $368\text{ khung/giây}$
- D. $T_v = 1\text{ ms}$; $184\text{ khung/giây}$
- *Giải thích:* $T_{fr} = \frac{2000}{2 \times 10^6} = 1\text{ ms}$ $\Rightarrow$ Pure ALOHA có $T_v = 2T_{fr} = 2\text{ ms}$ và $G = \lambda T_{fr} = 500 \times 0{,}001 = 0{,}5$. Thông lượng $S = 0{,}5e^{-1} \approx 0{,}184$ $\Rightarrow$ số khung thành công/giây $= S / T_{fr} = 184\text{ khung/giây}$.

---

## Chuyên đề 5.7: Ethernet và địa chỉ MAC

- **Sơ đồ minh họa trực quan (SVG trên web):** `ethernet_frame_mac`
- **Kế thừa:** Đóng khung, CRC và CSMA/CD.

### Bối cảnh tổng quan

Ethernet là công nghệ mạng LAN có dây thống trị thế giới suốt nhiều thập kỷ, và mỗi card mạng đều mang một dấu vân tay riêng là **địa chỉ MAC 48-bit**. Chuyên đề này bóc tách cấu trúc khung Ethernet II (tối thiểu 64 B, tối đa 1518 B) và cách phân biệt nhanh MAC Unicast, Multicast, Broadcast. Nắm chắc bài học giúp bạn xử lý tức thì các câu hỏi nhận diện MAC và mã EtherType.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Khung Ethernet II chuẩn gồm: Dest MAC (6 B) + Src MAC (6 B) + EtherType (2 B, ví dụ `0x0800` = IPv4, `0x0806` = ARP, `0x86DD` = IPv6; lưu ý trong IEEE 802.3 giá trị ≤ `1500` là trường Length) + Payload (46–1500 byte; thiếu 46 byte phải đệm Padding) + FCS/CRC-32 (4 B). Preamble (7 B) + SFD (1 B) thuộc phần đồng bộ tầng Vật lý đứng trước khung.
2. Phân loại địa chỉ MAC 48-bit dựa vào **bit thấp nhất (LSB) của byte đầu tiên**: bit này bằng `0` (chữ số hex thứ 2 là chẵn: 0,2,4,6,8,A,C,E) là **Unicast**; bằng `1` (hex thứ 2 lẻ) là **Multicast**; toàn `FF:FF:FF:FF:FF:FF` là **Broadcast**. Địa chỉ MAC nguồn luôn phải là Unicast.
3. Ethernet cung cấp dịch vụ tầng liên kết không kết nối và không tin cậy (không tự truyền lại khung hỏng CRC — độ tin cậy do tầng Giao vận TCP lo).
4. Trong LAN, ARP phân giải IP → MAC bằng cách gửi gói ARP Request dạng Broadcast (`FF:FF:FF:FF:FF:FF`) và nhận ARP Reply dạng Unicast.
5. **Binary Exponential Backoff:** Sau lần xung đột thứ $m$ trong CSMA/CD, máy chọn ngẫu nhiên $K\in\{0,1,\dots,2^{\min(m,10)}-1\}$ và chờ $K$ khe thời gian (slot time) trước khi thử lại; số lần thử tối đa là 16. Khoảng chờ mở rộng theo lũy thừa của 2 giúp giảm xác suất các máy lại xung đột đồng thời.
6. **IP đầu-cuối, MAC theo từng chặng:** Địa chỉ IP định danh logic nguồn và đích cuối để định tuyến qua nhiều mạng; địa chỉ MAC định danh giao diện trên một liên kết cụ thể. Khi router chuyển tiếp, **IP nguồn và IP đích được giữ nguyên** (trừ trường hợp NAT), nhưng router tháo khung cũ và tạo khung mới nên **MAC nguồn là giao diện ra của router, MAC đích là nút kế tiếp** trên chặng đó.
7. **Đích ngoài mạng cục bộ:** Máy gửi dùng địa chỉ IP đích cuối trong gói IP, nhưng ARP broadcast không xuyên qua router nên không thể tìm trực tiếp MAC của máy đích ở xa. Thay vào đó, máy gửi ARP để tìm MAC của **default gateway** và đặt MAC đó làm địa chỉ đích của khung đầu tiên.
8. **FCS thuộc từng chặng:** Switch store-and-forward kiểm tra FCS và loại bỏ khung lỗi, nhưng không đóng gói lại gói IP. Router kiểm tra khung đến, lấy gói IP ra, rồi đóng gói vào khung của liên kết tiếp theo với header MAC và **FCS mới**.
9. **TTL và traceroute:** Mỗi router giảm TTL của gói IP ít nhất 1; nếu TTL về 0, router loại bỏ gói và gửi **ICMP Time Exceeded (Type 11)** về nguồn. Traceroute gửi các gói thăm dò với TTL lần lượt bằng $1,2,3,\dots$ để buộc từng router trên đường đi trả ICMP Time Exceeded, từ đó suy ra địa chỉ các chặng.
10. **Miền quảng bá:** Switch phát tràn khung broadcast tới mọi cổng trong cùng miền quảng bá/VLAN, trừ cổng nhận khung. Router là ranh giới của miền quảng bá và **không chuyển tiếp broadcast tầng 2** sang mạng khác.
11. **1000BASE-T:** Truyền song công đồng thời trên **cả bốn cặp dây xoắn**, mỗi cặp đảm nhiệm khoảng $250\text{ Mbps}$, tổng cộng $1000\text{ Mbps}$; không phải chỉ dùng một cặp để gửi và một cặp để nhận như 100BASE-TX.
12. **Half-duplex và full-duplex:** Ethernet full-duplex điểm-điểm, thường giữa máy và switch, cho phép gửi và nhận đồng thời nên **không dùng CSMA/CD và không xảy ra xung đột**. Jam signal chỉ được gửi khi phát hiện xung đột trong half-duplex để bảo đảm mọi máy đều nhận biết xung đột trước khi backoff.
13. **Chi tiết hoạt động ARP (EtherType `0x0806`):** (1) Máy gửi kiểm tra **ARP Cache** cục bộ (mỗi mục có thời hạn TTL tự xóa); (2) Nếu chưa có, phát gói **ARP Request** dạng **Broadcast** (Dst MAC = `FF:FF:FF:FF:FF:FF`); (3) Chỉ máy trùng IP đích mới cập nhật cache và trả **ARP Reply** dạng **Unicast** kèm MAC; (4) Nếu IP đích ở mạng khác, máy gửi dùng ARP hỏi MAC của **Default Gateway**.
14. **Quy tắc tính byte đệm (Padding) khung Ethernet II:** Khung tối thiểu $64\text{ B}$ gồm $14\text{ B}$ Header + Payload + $4\text{ B}$ FCS $\Rightarrow$ Payload tối thiểu $46\text{ B}$. Nếu gói IP có kích thước $L_{IP} < 46\text{ B}$, tầng Liên kết chèn thêm $\text{Padding} = 46 - L_{IP}\text{ byte}$.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Mẹo nhận diện MAC trong 3 giây (nhìn ký tự Hex thứ 2 của byte đầu):**

- `4`**`A`**`:30:...` → `A` (10, chẵn) ⇒ **Unicast**
- `4`**`7`**`:20:...` → `7` (lẻ) ⇒ **Multicast**
- `FF:FF:FF:FF:FF:FF` ⇒ **Broadcast**

**Kích thước khung Ethernet:** Tối thiểu $64\text{ B}$ (Payload $46\text{ B}$), tối đa $1518\text{ B}$ (Payload $1500\text{ B}$, chưa tính tag VLAN 4 B) · **Padding:** $\max(0,\; 46 - L_{IP})\text{ byte}$.

**Một số chuẩn Ethernet vật lý:**

| Chuẩn | Môi trường truyền | Khoảng cách tối đa | Mã hóa đường truyền |
| --- | --- | --- | --- |
| `10BASE-T` | UTP Cat 3 trở lên | $100\text{ m}$ | Manchester |
| `10BASE-2` | Cáp đồng trục mỏng RG-58 | $185\text{ m}$ | Manchester |
| `100BASE-TX` | UTP Cat 5 | $100\text{ m}$ | 4B5B + MLT-3 |
| `100BASE-FX` | Sợi quang đa mode | $412\text{ m}$ half-duplex; $2\text{ km}$ full-duplex | 4B5B + NRZI |

**Backoff:** $K\in\{0,\dots,2^{\min(m,10)}-1\}$ khe thời gian sau lần xung đột thứ $m$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm bit đầu tiên (MSB) với bit thấp nhất (LSB) của byte đầu khi xét Unicast/Multicast — phải nhìn chữ số Hex **thứ hai** của byte đầu.
- Nhầm cáp thẳng vs cáp chéo (trên thiết bị cũ không có Auto-MDIX: cùng loại dùng cáp chéo, khác loại dùng cáp thẳng).
- Khi đích ở mạng khác, MAC đích của khung đầu tiên là MAC của default gateway, không phải MAC của máy đích cuối; IP đích vẫn là IP của máy đích cuối.
- Không nói MAC nguồn/đích giữ nguyên qua router: IP giữ nguyên (trừ NAT), còn MAC thay đổi theo từng chặng.
- Full-duplex không dùng CSMA/CD, jam signal hay backoff vì không có xung đột; các cơ chế này thuộc half-duplex.
- 1000BASE-T dùng đồng thời cả bốn cặp dây, mỗi cặp khoảng 250 Mbps, thay vì chỉ hai cặp như 100BASE-TX.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Áp dụng mẹo 3 giây ở Mục 2: Hai địa chỉ MAC `4A:30:10:21:10:1A` và `47:20:1B:2E:08:EE` lần lượt thuộc loại nào?

- A. Multicast và Unicast
- B. Unicast và Multicast **(Đáp án đúng)**
- C. Cả hai đều là Unicast
- D. Unicast và Broadcast
- *Giải thích:* Nhìn ký tự Hex thứ 2 của byte đầu: `A` (=10, chẵn) ⇒ Unicast; `7` (lẻ) ⇒ Multicast.

**Câu 2:** Giá trị trường EtherType `0x0800` trong khung Ethernet II cho biết phần tải bên trong là gói tin của giao thức nào?

- A. ARP
- B. IPv4 **(Đáp án đúng)**
- C. IPv6
- D. STP
- *Giải thích:* Mục 1 nêu rõ: `0x0800` = IPv4, `0x0806` = ARP, `0x86DD` = IPv6.

**Câu 3:** Một gói IPv4 có tổng kích thước $28\text{ byte}$ được đóng gói vào khung Ethernet II chuẩn (không gắn thẻ VLAN). Cần chèn thêm bao nhiêu byte đệm (Padding) để khung hợp lệ?

- A. $0\text{ byte}$
- B. $18\text{ byte}$ **(Đáp án đúng)**
- C. $36\text{ byte}$
- D. $46\text{ byte}$
- *Giải thích:* Payload tối thiểu của Ethernet II là $46\text{ B}$ (để $14 + 46 + 4 = 64\text{ B}$) $\Rightarrow$ $\text{Padding} = 46 - 28 = 18\text{ B}$.

---

## Chuyên đề 5.8: Switch và chuyển mạch LAN

- **Sơ đồ minh họa trực quan (SVG trên web):** `switch_vlan_trunk`
- **Kế thừa:** Ethernet, địa chỉ MAC và thiết bị tầng 1–2.

### Bối cảnh tổng quan

Để kết nối nhiều máy tính thành một mạng LAN hiệu quả, ta cần chọn đúng thiết bị ở tầng Vật lý và tầng Liên kết Dữ liệu: **NIC, Repeater, Hub, Access Point (AP) và Switch**. Nắm rõ cách Switch tự động *học bảng MAC nguồn*, chuyển tiếp theo *MAC đích* và tách miền xung đột giúp bạn trả lời chắc chắn mọi câu hỏi phân biệt thiết bị.

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. Tổng hợp thiết bị mạng tầng 1–2: **NIC** (card mạng giao tiếp vật lý, mang địa chỉ MAC 48-bit), **Repeater** (Tầng 1, khuếch đại tín hiệu điện/quang kéo dài cự ly), **Hub** (Tầng 1, repeater nhiều cổng — toàn bộ cổng chung 1 miền xung đột và 1 miền quảng bá), **Access Point (AP)** (cầu nối chuyển khung giữa mạng không dây Wi-Fi CSMA/CA và mạng LAN có dây), **Bridge / Switch** (Tầng 2, học bảng MAC và chuyển khung đúng cổng).
2. 3 chức năng cốt lõi của Switch tầng 2: (1) Học địa chỉ MAC (Learning — dựa vào **MAC nguồn** và cổng vào của khung), (2) Chuyển tiếp/Lọc khung (Forwarding/Filtering — dựa vào **MAC đích** tra bảng MAC), (3) Tránh vòng lặp (nhờ giao thức **STP/RSTP** khóa dự phòng đường vòng).
3. Xử lý khung tại Switch: Nếu MAC đích có trong bảng và khác cổng vào → gửi duy nhất ra cổng đích (Forward); cùng cổng vào → lọc bỏ (Filter); chưa có trong bảng (Unknown Unicast) hoặc là Broadcast (`FF:FF:FF:FF:FF:FF`) → phát tràn (Flood) ra mọi cổng trừ cổng vào. Mỗi cổng Switch là 1 **miền xung đột riêng**, nhưng tất cả cổng vẫn chung **1 miền quảng bá**.
4. **Ba chế độ chuyển mạch của Switch:** **Store-and-forward** nhận **toàn bộ khung**, kiểm tra FCS/CRC và loại bỏ khung lỗi trước khi chuyển tiếp, nên tin cậy hơn nhưng độ trễ lớn hơn. **Cut-through** chỉ đọc địa chỉ MAC đích ở đầu khung rồi chuyển tiếp ngay, cho độ trễ thấp nhất nhưng không kiểm tra CRC nên có thể lan truyền khung lỗi. **Fragment-free** chờ nhận 64 byte đầu tiên để loại bỏ các mảnh xung đột/runt ngắn hơn 64 byte, nhưng vẫn không kiểm tra CRC của toàn bộ khung; đây là phương án trung gian giữa độ trễ và khả năng lọc lỗi.
5. **Router tầng 3 và định tuyến IP:** Router kết nối các mạng/subnet IP khác nhau và đóng vai trò cổng mặc định để truy cập Internet. Khi nhận gói tin, router tra bảng định tuyến theo **địa chỉ IP đích**, thường chọn tuyến khớp tiền tố dài nhất, rồi chuyển gói tới chặng kế tiếp (next-hop) hoặc mạng đích. Qua mỗi router, TTL giảm đi 1 và khung tầng 2 được đóng gói lại với địa chỉ MAC của chặng mới, trong khi IP nguồn và IP đích thường không đổi nếu không có NAT.
6. **Trạm ẩn (Hidden Terminal) và RTS/CTS:** Trạm ẩn xảy ra khi hai trạm cùng nằm trong vùng phủ của một điểm nhận, chẳng hạn access point, nhưng không nghe được tín hiệu của nhau do khoảng cách hoặc vật cản; cả hai có thể thấy kênh rảnh và cùng gửi, gây xung đột tại điểm nhận. Với **RTS/CTS**, trạm gửi trước một khung RTS ngắn để yêu cầu kênh, điểm nhận trả CTS để xác nhận đặt trước kênh; các trạm nghe thấy RTS hoặc CTS sẽ tạm im lặng theo thời gian đặt trước, nhờ đó giảm xung đột khi truyền dữ liệu, đổi lại phát sinh thêm chi phí điều khiển.

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

| Thiết bị trung tâm ($k$ cổng) | Tầng OSI | Số miền xung đột | Số miền quảng bá |
| --- | --- | --- | --- |
| Repeater / Hub ($k$ cổng) | Tầng 1 | $1$ | $1$ |
| Switch ($k$ cổng) | Tầng 2 | $k$ | $1$ |
| Router ($k$ cổng nối $k$ mạng) | Tầng 3 | $k$ | $k$ |

| Chế độ switch | Thời điểm bắt đầu chuyển tiếp | Kiểm tra CRC toàn khung |
| --- | --- | --- |
| Store-and-forward | Sau khi nhận toàn bộ khung | Có |
| Cut-through | Sau khi đọc MAC đích | Không |
| Fragment-free | Sau 64 byte đầu tiên | Không |

### 3. Bẫy thi thường gặp (`examTraps`)

- Nhầm Switch học bảng MAC bằng MAC đích — Switch luôn học bằng **MAC nguồn** và chuyển tiếp dựa vào **MAC đích**.
- Nhầm Repeater/Hub đọc được địa chỉ MAC — chỉ Bridge/Switch/AP (Tầng 2) mới xử lý địa chỉ MAC và Frame; Repeater/Hub chỉ khuếch đại/lặp lại tín hiệu bit.
- Chỉ **store-and-forward** mới kiểm tra CRC trước khi chuyển tiếp; fragment-free chỉ lọc khung quá ngắn, còn cut-through ưu tiên độ trễ thấp.
- Router định tuyến dựa trên **IP đích**, không dựa trên MAC đích của máy nhận cuối; địa chỉ MAC thay đổi theo từng chặng.
- RTS/CTS giúp **giảm** xung đột do trạm ẩn nhưng không loại bỏ hoàn toàn mọi xung đột và làm tăng chi phí điều khiển.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo bảng Mục 2: Một Switch tầng 2 nối 8 máy tính vào 8 cổng riêng sẽ tạo ra bao nhiêu miền xung đột và bao nhiêu miền quảng bá?

- A. $1$ miền xung đột, $1$ miền quảng bá
- B. $8$ miền xung đột, $1$ miền quảng bá **(Đáp án đúng)**
- C. $1$ miền xung đột, $8$ miền quảng bá
- D. $8$ miền xung đột, $8$ miền quảng bá
- *Giải thích:* Mỗi cổng Switch là 1 miền xung đột riêng ($8$), nhưng tất cả cổng vẫn thuộc chung $1$ miền quảng bá.

**Câu 2:** Switch tầng 2 học ánh xạ địa chỉ MAC vào bảng chuyển mạch bằng trường nào của khung nhận được?

- A. Địa chỉ MAC đích và cổng ra
- B. Địa chỉ MAC nguồn và cổng vào **(Đáp án đúng)**
- C. Địa chỉ IP nguồn và TTL
- D. Trường FCS cuối khung
- *Giải thích:* Switch luôn học bảng MAC bằng **MAC nguồn + cổng vào**, và tra bảng để chuyển tiếp bằng **MAC đích**.

---

## Chuyên đề 5.9: WLAN và VLAN

- **Sơ đồ minh họa trực quan (SVG trên web):** `switch_vlan_trunk`
- **Kế thừa:** CSMA/CA và Switch tầng 2.

### Bối cảnh tổng quan

Trong một doanh nghiệp, phòng Kế toán và phòng Khách có thể cắm chung Switch hoặc nằm rải rác trên hai tầng khác nhau nhưng cần tách biệt hoàn toàn miền quảng bá và bảo mật — đó là lý do **VLAN (Virtual LAN)** ra đời. Song song đó, **Wi-Fi (WLAN — IEEE 802.11)** mang lại kết nối di động qua **Access Point (AP)** nhưng phải đối mặt với suy hao và hiện tượng truyền đa đường (Multipath).

### 1. Nguyên lý cốt lõi (`corePrinciples`)

1. VLAN (Virtual LAN — cấu hình bằng phần mềm, IEEE 802.1Q) chia một hoặc nhiều Switch vật lý thành các mạng LAN logic tách biệt, không phụ thuộc vị trí vật lý của thiết bị: cô lập miền quảng bá, tăng bảo mật và linh hoạt gom nhóm phòng ban (ví dụ phòng Kế toán trải dài 2 tầng, 2 Switch mà không cần đi lại dây).
2. Mạng không dây Wi-Fi (WLAN — IEEE 802.11) gồm chế độ Hạ tầng (Infrastructure — kết nối mạng có dây/không dây khác qua **Access Point / AP**) và chế độ Ad-hoc (IBSS — các thiết bị giao tiếp trực tiếp không cần AP).
3. Môi trường vô tuyến gặp suy hao theo khoảng cách, nhiễu đồng kênh và **truyền đa đường (Multipath propagation)** — hiện tượng máy thu nhận nhiều bản sao tín hiệu ở các pha khác nhau từ cùng một nguồn phát do sóng phản xạ. Chỉ số SNR (Signal-to-Noise Ratio) đo tỉ lệ công suất tín hiệu hữu ích trên công suất nhiễu nền: SNR càng cao, kênh càng sạch và tin cậy hơn.
4. **Kiến trúc IEEE 802.11 (MMT.pdf Mục 4.6):** **BSS** (Basic Service Set) là khối cơ bản gồm các trạm kết nối qua 1 AP (Infrastructure BSS) hoặc nối trực tiếp (IBSS/Ad-hoc); **ESS** (Extended Service Set) nối nhiều BSS qua hệ thống phân phối (Distribution System) để phủ sóng rộng và hỗ trợ chuyển vùng (roaming). Khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC** (tùy 2 bit cờ `To DS` / `From DS`).
5. **Cổng VLAN Access vs Trunk (IEEE 802.1Q):** **Access Port** chỉ mang lưu lượng không gắn thẻ (untagged) của 1 VLAN nối tới thiết bị đầu cuối; **Trunk Port** nối giữa hai Switch hoặc Switch–Router, chèn thêm thẻ **802.1Q dài 4 byte** (chứa **12-bit VLAN ID** hỗ trợ tối đa $4094$ VLAN khả dụng) để truyền đồng thời nhiều VLAN trên 1 cáp (khung Ethernet tối đa tăng từ $1518\text{ B}$ lên $1522\text{ B}$).

### 2. Bảng & Công thức giải nhanh (`quickFormulas`)

**Quy tắc VLAN:** Mỗi VLAN tương ứng với **1 miền quảng bá riêng** và thường gắn với **1 mạng con IP riêng**; giao tiếp giữa hai VLAN khác nhau bắt buộc đi qua thiết bị Tầng 3 (Router / Switch L3).

**Thẻ VLAN 802.1Q:** Chèn thêm $4\text{ byte}$ (12-bit VID, tối đa $4094$ VLAN khả dụng) $\Rightarrow$ khung Ethernet tối đa $1522\text{ B}$.

### 3. Bẫy thi thường gặp (`examTraps`)

- Nghĩ rằng hai máy khác VLAN cắm trên cùng một Switch tầng 2 có thể ping thẳng nhau mà không cần Router/Switch L3.
- Nhầm chỉ số SNR thấp là tín hiệu sạch — SNR càng **cao** thì tín hiệu càng nổi trội so với nhiễu nền và liên kết càng tin cậy.
- Nhầm khung Wi-Fi 802.11 chỉ có 2 trường địa chỉ MAC như Ethernet 802.3 — thực tế khung 802.11 có tối đa **4 trường địa chỉ MAC**.

### 4. Câu hỏi kiểm tra nhanh (`quickChecks`)

**Câu 1:** Theo quy tắc Mục 2, để hai máy tính thuộc hai VLAN khác nhau trên cùng một Switch tầng 2 giao tiếp được với nhau thì cần thiết bị nào?

- A. Một Hub tầng 1
- B. Thiết bị Tầng 3 (Router hoặc Switch Layer 3) **(Đáp án đúng)**
- C. Một dây cáp chéo nối hai cổng Switch
- D. Không cần thêm gì, Switch tầng 2 tự chuyển thẳng
- *Giải thích:* Mỗi VLAN là một miền quảng bá và mạng con IP tách biệt nên liên thông giữa các VLAN bắt buộc qua thiết bị Tầng 3.

**Câu 2:** Mạng Wi-Fi mà các thiết bị giao tiếp trực tiếp không cần Access Point (AP) gọi là chế độ gì?

- A. Infrastructure
- B. Ad-hoc (IBSS) **(Đáp án đúng)**
- C. VLAN Trunk
- D. Full Mesh có dây
- *Giải thích:* Chế độ Hạ tầng (Infrastructure) dùng AP, còn chế độ Ad-hoc (IBSS) kết nối trực tiếp không cần AP.

---
