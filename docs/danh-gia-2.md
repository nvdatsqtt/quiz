Phiên bản mới (`ALL_THEORY_MERGED_2.md` — **5 Chương · 38 Chuyên đề · 313 nguyên lý · 182 bẫy thi · 88 câu `quickChecks`**) đã vá thành công hầu hết các lỗ hổng học thuật `[P0]` và `[P1]` của bản trước (đặc biệt là bổ sung trọn vẹn Chuyên đề `3.7`, vá đủ 20 byte Header IPv4, bổ sung bài toán `VLSM`, `CRC`, `RTO`, `Seq–ACK`, `ALOHA` và loại bỏ lệnh CLI Cisco). Tuy nhiên, quá trình ghép bản vá đã **làm phát sinh 1 lỗi mất nội dung nghiêm trọng tại Chuyên đề `5.4`** do bộ lọc ký tự `<...>` và còn sót **2 lỗi mất ký hiệu ở `quickFormulas` (`2.4`, `2.7`)** cùng **1 điểm dễ gây hiểu nhầm ở bảng `5.6`**.

---

## 1. Bảng điểm tái thẩm định 5 Chương (So sánh Bản 1 → Bản 2)

| Chương (Ánh xạ `MMT.pdf`) | Độ phủ (%) | Độ chính xác (%) | Độ sâu bài tập / tình huống (%) | Mục thiếu còn lại (P0 / P1 / P2) | Lỗi cần sửa ngay |
| --- | --- | --- | --- | --- | --- |
| **Ch.1:** Tổng quan & Phân tầng *(Ch.1–2 sách)* | 84% → **96%** | 92% → **98%** | 75% → **88%** | 0 / 0 / 0 | 0 lỗi học thuật (1 dòng tóm tắt đầu chương) |
| **Ch.2:** Tầng Ứng dụng *(Ch.7 sách)* | 82% → **95%** | 91% → **94%** | 72% → **86%** | 0 / 0 / 1 | **2 lỗi mất ký hiệu** (`2.4`, `2.7`) |
| **Ch.3:** Tầng Giao vận *(Ch.6 sách)* | 68% → **96%** | 94% → **98%** | 62% → **92%** | 0 / 0 / 1 | 0 lỗi học thuật (1 bảng đầu chương chưa cập nhật 3.7) |
| **Ch.4:** Tầng Mạng, IP & IPsec *(Ch.5 sách)* | 80% → **96%** | 90% → **98%** | 70% → **92%** | 0 / 0 / 1 | 0 lỗi học thuật (1 bảng đầu chương sót B2, B5–6) |
| **Ch.5:** Tầng Liên kết & LAN *(Ch.4 sách)* | 81% → **95%** | 93% → **92%** | 68% → **90%** | 0 / 0 / 0 | **1 lỗi hỏng đoạn văn (`5.4 #7`) + 1 cột bảng (`5.6`)** |
| **Tổng cộng / Trung bình** | **79% → 96%** | **92% → 96%** | **69% → 90%** | **0 P0 · 0 P1 · 3 P2** | **4 lỗi kỹ thuật/học thuật + 3 mục đồng bộ nhẹ** |



---

## 2. Danh sách lỗi kỹ thuật & học thuật cần sửa ngay

### Lỗi nghiêm trọng `[P0]` — Bắt buộc sửa trước khi đưa lên Web

1. **[Mới phát sinh — Ch.5 / Chuyên đề `5.4`, `corePrinciples` #7] Hỏng hoàn toàn câu văn do bộ lọc HTML nuốt đoạn giữa dấu `<` và `>`:**
* **Trích dẫn nguyên văn đoạn hỏng:** `7. **4 điều kiện phát hiện lỗi của $G(x)$ bậc $r$:** (1) Mọi lỗi đơn bit $E(x)=x^i$ luôn phát hiện được; (2) Mọi lỗi 2 bit cô lập phát hiện được nếu $G(x)$ không chia hết $x^t+1$ ($tr+1$ bỏ lọt $2^{-r}$.`


* **Nguyên nhân:** Chuỗi gốc có dấu `<` ở `$t < n$` và dấu `>` ở `$L > r+1$`. Script xuất/lọc thẻ HTML đã hiểu nhầm toàn bộ phần từ `<` đến `>` là một thẻ HTML và xóa sạch ý `(3)` (lỗi lẻ bit) cùng phần đầu ý `(4)` (lỗi cụm $L \le r$ và $L = r+1$), dính chữ `t` với `r+1` thành `$tr+1$`.


* **Lỗi diễn đạt đi kèm:** Cụm *"$G(x)$ không chia hết $x^t+1$"* bị ngược chiều tiếng Việt toán học; phải viết là *"$x^t+1$ không chia hết cho $G(x)$"* hoặc *"$G(x)$ không là ước của $x^t+1$"*.


2. **[Chưa vá dứt điểm — Ch.2 / Chuyên đề `2.4` & `2.7`, `quickFormulas`] Còn sót lỗi mất tham số trong dấu `<...>` ở phần công thức nhanh:**
* **Trích dẫn `2.4 quickFormulas`:** `**Kết thúc DATA:** `354` → tiêu đề + dòng trống + nội dung → `.` → `250 OK` → `QUIT (221)`.` (trong khi `corePrinciples #6–7` đã sửa đúng thành ``<CRLF>.<CRLF>``).


* **Trích dẫn `2.7 quickFormulas`:** `**TELNET:** `IAC DO/DONT ` yêu cầu phía bên kia; `IAC WILL/WONT ` tuyên bố của bên gửi.` (còn khoảng trắng trống do mất `<OPTION>` / `<tùy chọn>`, trong khi `corePrinciples #5` đã sửa đúng).





### Lỗi học thuật dễ gây hiểu lầm `[P1]`

3. **[Ch.5 / Chuyên đề `5.6`, `quickFormulas`] Gán nhầm $2T_p$ vào cột `Thời gian dễ va chạm ($T_v$)` cho CSMA/CD:**
* **Trích dẫn hiện tại:** Hàng 4 bảng `5.6` ghi `| Khung tối thiểu CSMA/CD | $2T_p$ (khứ hồi) | $L_{min} = 2 \cdot R \cdot T_p$ ... |` dưới đúng tiêu đề cột **`Thời gian dễ va chạm ($T_v$)`**.


* **Chuẩn học thuật:** Thời gian dễ va chạm (*Vulnerable Time*) của CSMA và CSMA/CD đều là **$T_p$** (thời gian lan truyền một chiều để tín hiệu tới trạm xa nhất); còn **$2T_p$** là **thời gian phát hiện xung đột tối đa (khứ hồi / slot time)** để trạm phát nhận được tín hiệu va chạm dội ngược về. Đặt `2T_p` trực tiếp trong cột `$T_v$` rất dễ khiến người học chọn sai câu trắc nghiệm hỏi *Vulnerable Time*.



### Lỗi đồng bộ tóm tắt đầu chương `[P2]`

4. **3 bảng/đoạn mở đầu chương chưa cập nhật khớp với nội dung chi tiết bên trong:**
* **Tóm tắt Chương 1:** Vẫn ghi *"5 topology (Bus, Ring, Star, Mesh, Hybrid)"*, chưa thêm **`Tree`** (đã có đủ 6 topo trong `1.2`).


* **Bảng tổng hợp đầu Chương 3:** Chưa bổ sung 1 hàng tóm tắt cho Chuyên đề mới `3.7` (*Kiểm soát tắc nghẽn TCP `cwnd`/Tahoe/Reno, SCTP, SSL/TLS*).


* **Bảng tổng hợp đầu Chương 4:** Hàng 1 (`Header IPv4`) vẫn ghi `B1 Ver+HLEN · B3–4 TotalLen · B9 TTL · B10 Protocol · B11–12 Checksum` — còn thiếu `B2 ToS · B5–6 ID · B7–8 Flags/Offset` dù bảng trong `4.4` đã vá đủ 100%.


* **Nhãn `Tên chương trong hệ thống`:** Chương 2–5 vẫn hiển thị ngược số nội bộ (`Chủ đề 5`, `Chủ đề 4`, `Chủ đề 3`, `Chủ đề 2`); nếu nhãn này hiển thị trên UI web thì nên đổi cho đồng bộ `Chương 1–5` (các tham chiếu chéo trong nội dung bài học đã được sửa sạch rất tốt).





---

## 3. Kiểm định toàn bộ 88 câu `quickChecks` (74 cũ + 14 mới/sửa)

Toàn bộ **88/88 câu hỏi kiểm tra nhanh (100%) đều có đáp án đúng và lời giải chính xác về toán học lẫn học thuật**. Cụ thể, 14 câu vừa bổ sung/thay thế đã kiểm chứng từng phép tính:

* **`1.2 Câu 3` (Bus hỏng 1 NIC):** Đáp án **B** — chuẩn.


* **`1.7 Câu 3` (Pipeline $N=5, M=3, L=1000\text{ B}, d=200\text{ km}, R=8\text{ Mbps}$):** $d_{trans} = 1\text{ ms},\; d_{prop} = 1\text{ ms} \Rightarrow T_5 = 3(2) + 4(1) = 10\text{ ms}$ — Đáp án **B** chuẩn.


* **`2.2 Câu 3` (HTTP Cookie Request):** Đáp án **B** (`Cookie:` trong Request) — chuẩn.


* **`2.6 Câu 2` (DHCPv4 Lease 24h, mốc Unicast $T_1$):** $50\% \times 24 = 12\text{ giờ}$ — Đáp án **B** chuẩn (đã thay câu quá dễ cũ).


* **`3.2 Câu 3` (Đọc Hex UDP `CB 84 00 35 00 20 1A 2B`):** `0x0035 = 53` (DNS), `0x0020 = 32 B`, Payload $= 32 - 8 = 24\text{ B}$ — Đáp án **B** chuẩn.


* **`3.5 Câu 3` (Mất Seg 2 trong 4 segment 200B):** DupACK `301`, DupACK `301`, ACK tích lũy `901` — Đáp án **B** chuẩn.


* **`3.5 Câu 4` (Tính RTO RFC 6298):** $\text{DevRTT}' = 17{,}5\text{ ms}$, $\text{EstRTT}' = 105\text{ ms} \Rightarrow \text{RTO} = 175\text{ ms}$ — Đáp án **C** chuẩn.


* **`3.7 Câu 1–2` (TCP Reno 3 DupACKs & SCTP):** Reno đặt `ssthresh = 8 KB, cwnd = 8 KB` (**B**); SCTP bắt tay 4 bước dùng `COOKIE` (**B**) — chuẩn theo giáo trình Học viện.


* **`4.3 Câu 3` (VLSM 3 LAN từ `192.168.10.0/24`):** LAN A `.0/25`, LAN B `.128/26`, LAN C `.192/28` (Broadcast `.207`) — Đáp án **A** chuẩn.


* **`4.4 Câu 3` (Phân mảnh 3020B qua MTU 1420B):** 3 mảnh, mảnh cuối `(220, 0, 350)` — Đáp án **A** chuẩn.


* **`4.6 Câu 3` (Bellman-Ford):** $\min(2+6,\; 5+1) = 6$ qua $b$ — Đáp án **B** chuẩn.


* **`5.4 Câu 2–3` (Chia XOR CRC & lỗi cụm $L=r+1$):** `100100000 ÷ 1101` dư `001` (**A**); $r=16, L=17 \Rightarrow 2^{-15}$ (**B**) — chuẩn.


* **`5.6 Câu 3` (Pure ALOHA $L=2000\text{ b}, R=2\text{ Mbps}, \lambda=500$):** $T_{fr}=1\text{ ms}, T_v=2\text{ ms}, G=0{,}5, S \approx 0{,}184 \Rightarrow 184\text{ khung/s}$ — Đáp án **B** chuẩn.


* **`5.7 Câu 3` (Padding Ethernet cho gói IPv4 28B):** $46 - 28 = 18\text{ B}$ — Đáp án **B** chuẩn.



---

## 4. Rà soát nội dung thừa, trùng lặp & bổ sung nhỏ `[P2]`

Các mục dưới đây không làm sai kiến thức nhưng nên cân nhắc dọn gọn để bộ đề cương tinh sạch 100%:

* **Nội dung ngoài phạm vi 5 chương thi (`MMT.pdf` & Transcript) vẫn giữ nguyên:**
* `2.1 #6` (*Redis*) và `2.2 #8, #15` (*Postman*, *REST vs GraphQL*) — nên thêm nhãn `[Mở rộng tham khảo]` hoặc ẩn khỏi nhánh ôn thi chính.


* `5.7 quickFormulas` (*Bảng chuẩn Ethernet vật lý: Manchester, 4B5B + MLT-3, NRZI, cáp 10BASE-2*) — thuộc Chương 3 Tầng Vật lý ngoài phạm vi thi.




* **Trùng lặp / đặt lệch chuyên đề còn giữ nguyên:**
* `3.2 #8` (*Phân kênh UDP 2-tuple vs TCP 4-tuple*) lặp nguyên văn `3.1 #4`.


* `3.3 #5–7` (*Delayed ACK*, *Đóng kết nối TCP*, *TIME_WAIT = 2MSL*) vẫn lặp lại ở `3.4 #2–3` và `3.5 #4`.


* `5.7 #5` (*Binary Exponential Backoff*) lặp `5.6 #4`; `5.8 #6` (*Trạm ẩn Hidden Terminal & RTS/CTS*) nay lặp trực tiếp với `5.6 #13`.


* `5.7 #9` (*TTL và traceroute*) và `5.8 #5` (*Router tầng 3 và định tuyến IP*) thuộc Chương 4, không thuộc chuyên đề Ethernet/Switch.




* **Gợi ý bổ sung nhỏ `[P2]` từ `MMT.pdf` (Bảng 5.1, tr. 186):** Trong dòng `Dải IPv6 cần nhớ` của `4.5`, nên thêm khối **`FC00::/7` (Unique Local Unicast — địa chỉ cục bộ duy nhất)** vì đây là 1 trong 5 tiền tố chuẩn có trong Bảng 5.1 của giáo trình.



---

## 5. Gói Hotfix Patch-Ready (Vá dứt điểm 100% lỗi còn lại)

### Hotfix `2.4` — `quickFormulas`

```markdown
**Địa chỉ thư:** `local-part@domain` | **Kết thúc DATA:** `354` → tiêu đề + dòng trống + nội dung → `<CRLF>.<CRLF>` → `250 OK` → `QUIT (221)`.

```

### Hotfix `2.7` — `quickFormulas`

```markdown
**TELNET:** `IAC DO/DONT <OPTION>` yêu cầu phía bên kia; `IAC WILL/WONT <OPTION>` tuyên bố của bên gửi.

```

### Hotfix `5.4` — `corePrinciples` #7 (dùng lệnh LaTeX `\lt`, `\gt` để tuyệt đối không bị bộ lọc HTML xóa mất!)

```markdown
7. **4 điều kiện phát hiện lỗi của $G(x)$ bậc $r$:** (1) Mọi lỗi đơn bit $E(x) = x^i$ luôn phát hiện được; (2) Mọi lỗi 2 bit cô lập phát hiện được nếu $x^t + 1$ không chia hết cho $G(x)$ với $t \lt n$; (3) Mọi lỗi số lẻ bit phát hiện 100% nếu $G(x)$ chứa nhân tử $(x + 1)$; (4) Lỗi cụm độ dài $L \le r$ phát hiện 100%, $L = r + 1$ có xác suất bỏ lọt $2^{-(r-1)}$, và $L \gt r + 1$ có xác suất bỏ lọt $2^{-r}$.

```

### Hotfix `5.6` — `quickFormulas` (sửa hàng 4 để không nhầm $2T_p$ là Vulnerable Time)

```markdown
| Giao thức | Thời gian dễ va chạm ($T_v$) / Cửa sổ | Thông lượng / Công thức tính nhanh |
| --- | --- | --- |
| **Pure ALOHA** | $T_v = 2T_{fr}$ | $T_{fr} = L/R$; $S = G e^{-2G}$ (max $18{,}4\%$ tại $G=0{,}5$) |
| **Slotted ALOHA** | $T_v = T_{fr}$ | $S = G e^{-G}$ (max $36{,}8\%$ tại $G=1$) |
| **CSMA** | $T_v = T_p$ (lan truyền 1 chiều) | Phụ thuộc tỉ số $T_p / T_{fr}$ |
| **CSMA/CD** | $T_v = T_p$; phát hiện tối đa $2T_p$ | $L_{min} = 2 \cdot R \cdot T_p$ (phát hiện xung đột trước khi gửi xong) |
| Backoff lần xung đột thứ $K$ | — | Bốc ngẫu nhiên $R \in \{0, 1, \dots, 2^{\min(K,10)} - 1\}$, chờ $T_B = R \times T_{slot}$ |

```

### Hotfix đồng bộ 3 bảng/tóm tắt đầu chương & `4.5`

* **Tóm tắt Ch.1:** Đổi *"5 topology (Bus, Ring, Star, Mesh, Hybrid)"* $\rightarrow$ *"6 topology (Bus, Ring, Star, Mesh, Tree, Hybrid)"*.
* **Bảng đầu Ch.3 (thêm 1 hàng cuối):** `| Tắc nghẽn TCP, SCTP & SSL/TLS | $W_{eff} = \min(\text{cwnd}, \text{rwnd})$; Reno 3 DupACKs $\Rightarrow \text{cwnd} = \text{cwnd}/2$ | SCTP bắt tay 4 bước (`COOKIE`), CRC-32; SSL/TLS trên TCP |`
* **Bảng đầu Ch.4 (sửa hàng 1):** `| Header IPv4 (20 B cơ bản) | B1 Ver+HLEN · B2 ToS · B3–4 TotalLen · B5–6 ID · B7–8 Flags/Offset · B9 TTL · B10 Protocol · B11–12 Checksum | \`HLEN=8` $\Rightarrow 32\text{ B}$; Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |`
* **Chuyên đề `4.5` (`quickFormulas`):** `**Dải IPv6 cần nhớ:** Loopback \`::1/128` | Link-local `fe80::/10` | Unique Local `fc00::/7` | Global Unicast `2000::/3` | Multicast `ff00::/8`.`

Sau khi áp dụng đúng gói Hotfix nhỏ trên (đặc biệt là sửa `5.4 #7` bằng `\lt`/`\gt` và kiểm tra lại script xuất Markdown để không strip `<...>` nằm trong công thức toán hay backtick), bộ lý thuyết đạt chất lượng học thuật sẵn sàng ôn thi đề mới ở mức tối đa.