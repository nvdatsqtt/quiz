# BÁO CÁO KIỂM ĐỊNH TOÀN DIỆN CHƯƠNG 5
**Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ** (`mmt_ch2`)

- **Tệp đối chiếu:** `05_chuong_5_qa_mapping.md` ↔ Giáo trình gốc `MMT.pdf` (Chương 4: Tầng Liên kết dữ liệu)
- **Quy mô kiểm định:** **119** block lý thuyết (92 có câu hỏi, **27 block GAP**) · **467** câu hỏi (219 `[ĐẠI DIỆN]`, 248 `[MỞ RỘNG]`, **12** câu chưa gắn mã neo).

---

## Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)

Chương 5 có **27 block GAP (0 câu hỏi)**, trong đó lưu ý hiện tượng **GAP giả do dồn neo về `p1`** tại hai chuyên đề **5.2 (8/10 block GAP)** và **5.9 (8/9 block GAP)** — rất nhiều câu hỏi thực tế đã có nhưng bị gắn chung vào `p1`. Tuy nhiên, vẫn còn nhiều **GAP thực chất mức P0** rất quan trọng:

| Chuyên đề | `block_id` | `[anchor_code]` | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |
| :--- | :--- | :---: | :---: | :--- |
| 5.1 Tổng quan tầng liên kết | `mmt_ch2_t01__p5` | `[p5]` | **[P2]** | **GAP giả:** Địa chỉ IP gắn với từng giao diện router đã được kiểm tra qua `fde3d184` & `3f47d001` (hiện gắn nhầm vào `p4/t3`); chỉ cần gắn lại neo sang `p5`. |
| 5.2 Đóng khung và nhồi bit/byte | `mmt_ch2_t02__p5` | `[p5]` | **[P0]** | **GAP thực (0 câu):** Chưa có câu hỏi kiểm tra **3 loại khung HDLC** (`MMT.pdf` Hình 4.8: **I-frame** bit đầu `0`, **S-frame** `10`, **U-frame** `11`, tối đa 6 trường). |
| 5.2 Đóng khung và nhồi bit/byte | `mmt_ch2_t02__t3` | `[t3]` | **[P0]** | **GAP thực (0 câu):** Bẫy **PPP** (`MMT.pdf` Mục 4.3.2): nhầm PPP có kiểm soát luồng và đánh số thứ tự như HDLC (thực tế PPP **không có**). |
| 5.2 Đóng khung và nhồi bit/byte | `mmt_ch2_t02__t1` | `[t1]` | **[P0]** | **GAP (0 câu):** Bẫy nhồi bit HDLC: quên chèn bit `0` ngay cả khi sau 5 bit `1` vốn đã là bit `0` (`111110` $\rightarrow$ `1111100`). *(Có câu `30663466` ở `p1`, cần gắn neo `t1` và bổ sung câu bẫy trực diện)*. |
| 5.2 Đóng khung và nhồi bit/byte | `mmt_ch2_t02__t2` | `[t2]` | **[P1]** | **GAP thực (0 câu):** Bẫy nhồi bit: nhồi nhầm vào cả 2 byte cờ đầu/cuối `01111110` (chỉ nhồi phần dữ liệu, gắn cờ sau cùng). |
| 5.2 Đóng khung và nhồi bit/byte | `mmt_ch2_t02__f1`, `p2`, `p3`, `p4` | `[f1]`, `[p2]`, `[p3]`, `[p4]` | **[P2]** | **GAP giả:** Toàn bộ 14 câu ĐD + 20 câu MR của 5.2 đang bị dồn vào `p1`. Chỉ cần phân bổ lại neo từ `p1` sang `p2` (byte stuffing), `p3` (cờ `01111110`), `p4` (nhồi bit) và `f1` là phủ kín 100%. |
| 5.4 CRC và checksum | `mmt_ch2_t04__t4` | `[t4]` | **[P0]** | **GAP thực (0 câu):** Bẫy xác suất bỏ lọt lỗi cụm CRC bậc $r$: với độ dài đúng **$L = r + 1$**, xác suất bỏ lọt là **$2^{-(r-1)}$** (không phải $2^{-r}$). |
| 5.4 CRC và checksum | `mmt_ch2_t04__p7` | `[p7]` | **[P0]** | **GAP thực (0 câu):** Tổng hợp **4 điều kiện phát hiện lỗi của $G(x)$ bậc $r$** (lỗi đơn, lỗi 2 bit cô lập, lỗi lẻ bit khi có nhân tử $x+1$, lỗi cụm $L \le r$, $L=r+1$, $L>r+1$). |
| 5.4 CRC và checksum | `mmt_ch2_t04__p8` | `[p8]` | **[P1]** | **GAP (0 câu):** Bài mẫu chia XOR $D = \texttt{100100}$, $G = \texttt{1101}$ $\rightarrow$ $\text{FCS} = \texttt{001}$ (đã có nhiều câu tương tự ở `f1`, bổ sung 1 câu chuẩn mẫu này). |
| 5.6 Đa truy cập kênh truyền | `mmt_ch2_t06__p12` | `[p12]` | **[P0]** | **GAP thực (0 câu):** **Thời gian dễ bị tổn thương (Vulnerable Time) của CSMA** (`MMT.pdf` Hình 4.15, tr. 143) đúng bằng thời gian lan truyền tối đa $T_p$. |
| 5.6 Đa truy cập kênh truyền | `mmt_ch2_t06__p13` | `[p13]` | **[P0]** | **GAP thực (0 câu):** Bộ định thời ảo **NAV** và phân biệt **Trạm ẩn (Hidden Terminal)** với **Trạm lộ (Exposed Terminal)** trong CSMA/CA. *(Có câu `66d56985` chưa gắn neo, cần thêm câu phân biệt Hidden vs Exposed)*. |
| 5.6 Đa truy cập kênh truyền | `mmt_ch2_t06__t6` | `[t6]` | **[P0]** | **GAP thực (0 câu):** Bẫy giải mã **CDMA**: bit `0` biểu diễn bằng $-1$ (không phải $0$); giá trị $0$ biểu thị trạm **không phát**. |
| 5.6 Đa truy cập kênh truyền | `mmt_ch2_t06__t3` | `[t3]` | **[P1]** | **GAP thực (0 câu):** Bẫy 802.11: nhầm `ACK` là cơ chế tự phát hiện xung đột (thực tế `ACK` chỉ xác nhận thành công, không nhận được `ACK` thì suy ra thất bại). |
| 5.7 Ethernet và địa chỉ MAC | `mmt_ch2_t07__p13` | `[p13]` | **[P1]** | **GAP (0 câu):** Chi tiết 4 bước hoạt động ARP (ARP Cache có TTL, EtherType `0x0806`). *(Có câu `6dbe46ae` chưa gắn neo và cần bổ sung câu kiểm tra ARP Cache TTL)*. |
| 5.7 Ethernet và địa chỉ MAC | `mmt_ch2_t07__p14` | `[p14]` | **[P2]** | **GAP giả:** Quy tắc tính Padding $\max(0, 46 - L_{IP})$ đã được kiểm tra kỹ qua `238c663c`, `791bef54`, `e1ed59db`, `20bcac0e`, `947f9a2f`; chỉ cần gắn bổ sung neo `p14`. |
| 5.8 Switch và chuyển mạch LAN | `mmt_ch2_t08__t4` | `[t4]` | **[P1]** | **GAP (0 câu):** Bẫy: Router định tuyến dựa trên **IP đích** (không phải MAC đích cuối), còn MAC đổi từng chặng. |
| 5.9 WLAN và VLAN | `mmt_ch2_t09__t1` | `[t1]` | **[P0]** | **GAP thực (0 câu):** Bẫy kinh điển: nghĩ rằng 2 máy khác VLAN cắm trên cùng 1 Switch L2 có thể ping thẳng nhau mà không cần Router/Switch L3. |
| 5.9 WLAN và VLAN | `mmt_ch2_t09__t3` | `[t3]` | **[P0]** | **GAP thực (0 câu):** Bẫy **IEEE 802.11**: nhầm khung Wi-Fi chỉ có 2 trường MAC như Ethernet (thực tế có tối đa **4 trường địa chỉ MAC**). |
| 5.9 WLAN và VLAN | `mmt_ch2_t09__p4` | `[p4]` | **[P0]** | **GAP thực (0 câu):** Kiến trúc IEEE 802.11 (`MMT.pdf` Mục 4.6): **BSS**, **IBSS**, **ESS** (nối qua Distribution System hỗ trợ roaming) và 2 bit cờ `To DS` / `From DS`. |
| 5.9 WLAN và VLAN | `mmt_ch2_t09__p5` | `[p5]` | **[P0]** | **GAP thực (0 câu):** Phân biệt **Access Port** (untagged, 1 VLAN) vs **Trunk Port** (gắn thẻ **802.1Q dài 4 byte**, 12-bit VID tối đa **4094 VLAN**, khung tối đa tăng lên **1522 B**). |
| 5.9 WLAN và VLAN | `mmt_ch2_t09__f1` | `[f1]` | **[P1]** | **GAP (0 câu):** Quy tắc VLAN = 1 miền quảng bá + 1 subnet IP, thẻ 802.1Q 4 byte. *(Có câu `6ec3de3b` chưa gắn neo)*. |
| 5.9 WLAN và VLAN | `mmt_ch2_t09__p2`, `p3`, `t2` | `[p2]`, `[p3]`, `[t2]` | **[P2]** | **GAP giả:** Các câu về Ad-hoc/IBSS (`e397f670`), Multipath (`466c937f`, `658c413b`) và SNR (`f8d2edfb`) đang bị dồn nhầm vào `p1`; chỉ cần chuyển neo sang `p2`, `p3`, `t2`. |

---

## Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)

Toàn bộ **467 câu hỏi** của Chương 5 đều có **đáp án đúng chính xác 100%**. Tuy nhiên, kiểm định phát hiện **12 vấn đề nghiêm trọng về ánh xạ block, câu đặt sai chuyên đề/sai chương và trùng lặp**:

| `id8` | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |
| :--- | :---: | :--- | :--- | :--- |
| Cụm 14 ĐD ở `5.2 p1` | ĐD + MR (5.2) | **Dồn sai `block_id` hàng loạt** | 13/14 câu ĐD trong `5.2` (như `0a5af35c`, `884a1809`, `6d839923`, `b4a78825`, `f4bc2065`...) đang bị dồn chung vào `p1` (chia khung nhỏ) dù nội dung hỏi về **nhồi byte (`p2`)**, **cờ `01111110` (`p3`)** và **nhồi bit (`p4`, `t1`)**. | Phân bổ lại neo: chỉ giữ `8c0f57e4` ở `p1`; chuyển `884a1809`, `b4a78825`, `b69af324`, `bd0aaacc` sang `p2`; `6d839923` sang `p3`; các câu nhồi/giải nhồi bit sang `p4`, `t1`, `f1`. |
| Cụm 4 ĐD ở `5.9 p1` | ĐD + MR (5.9) | **Dồn sai `block_id` hàng loạt** | 4 câu ĐD về WLAN (`e397f670` Ad-hoc, `466c937f` & `658c413b` Multipath, `f8d2edfb` SNR) bị gắn vào `p1` (VLAN). | Chuyển neo: `e397f670` sang `p2`; `466c937f`, `658c413b` sang `p3`; `f8d2edfb` sang `p3`, `t2`. |
| `863fb791`, `a9f6cacb` | ĐD + MR (5.7) | **Đặt sai Chương (thuộc Ch.4)** | Hai cụm câu hỏi về **TTL, ICMP Time Exceeded, traceroute** và **phân mảnh IPv4 (`4f764dd7`)** đang đặt ở Chuyên đề 5.7 (Ethernet/MAC). | Chuyển toàn bộ 2 cụm này sang **Chương 4** (Chuyên đề `4.1` cho `traceroute/ICMP` và `4.4` cho `4f764dd7`). |
| `fb1fdd08` | ĐD + MR (5.8) | **Đặt sai Chuyên đề** | Câu hỏi về **Hidden Terminal & RTS/CTS trong Wi-Fi** đang đặt ở Chuyên đề 5.8 (Switch LAN). | Chuyển sang Chuyên đề **5.6 (`mmt_ch2_t06__p13`)** hoặc **5.9**. |
| `fde3d184` | ĐD + MR (5.1) | **Gắn nhầm `block_id`** | Hỏi tại sao router có $n$ giao diện cần $n$ địa chỉ IP, hiện gắn ở `p4` (đóng khung nhỏ). | Chuyển neo sang `mmt_ch2_t01__p5`, `mmt_ch2_t01__t3`. |
| `3e126266` | MR (5.7) | **Lệch cụm & Gắn nhầm block** | Câu ĐD `80c13fc9` hỏi xử lý `FCS` qua Switch/Router (`p8`), nhưng MR này hỏi nhận diện MAC Multicast `33:33:FF:...`. | Tách khỏi `80c13fc9`, chuyển neo sang `mmt_ch2_t07__p2`, `mmt_ch2_t07__f1`. |
| `0a5af35c` / `f4bc2065` | ĐD (5.2) | **Trùng lặp hoàn toàn** | Hai câu ĐD hỏi cùng 1 chuỗi dữ liệu `01111110111110` sau nhồi bit HDLC ra `0111110101111100`. | Gộp làm 1 cụm duy nhất, giữ các MR tốt. |
| `05db60cd` / `22c67337` | ĐD (5.4) | **Trùng lặp hoàn toàn** | Hai câu ĐD tính CRC cùng dữ liệu `1101` và đa thức sinh `1011` ra `1101001`. | Gộp làm 1 cụm duy nhất. |
| `599a28c7` / `5b504fa0` / `dec20cdd` | ĐD (5.7) | **Trùng lặp cao** | 3 câu ĐD đều hỏi ARP Request (Broadcast) và ARP Reply (Unicast); 3 câu MR (`c2ca74dd`, `5b9f87f5`, `fb143c3d`) cũng lặp y hệt nhau về `Target Hardware Address = 00:00:00:00:00:00`. | Giữ 1 cụm ĐD + 1 MR tốt nhất, xóa 2 cụm trùng để tránh loãng đề. |
| `bac76d71` / `ff440ebc` | ĐD (5.8) | **Trùng lặp hoàn toàn** | Hai câu ĐD hỏi y hệt nhau: Switch 4 cổng không chia VLAN có 4 miền xung đột và 1 miền quảng bá. | Giữ 1 câu ĐD, gộp các MR (`4cf41846`, `c5d72ed2`, `c7bb220f`) về chung 1 cụm. |
| `c8877c54` / `f4234b9f` | ĐD (5.8) | **Trùng lặp hoàn toàn** | Hai câu ĐD đều hỏi thiết bị nối WLAN với LAN có dây là **Access Point (AP)**. | Gộp thành 1 cụm duy nhất. |
| `5afbaa30` | ĐD + MR (5.7) | **Nội dung ngoài đề cương 5 chương** | Hỏi chi tiết mã hóa đường truyền vật lý (`Manchester`, `4B/5B + MLT-3`, `NRZI`, cáp `10Base-2`) thuộc Chương 3 Tầng Vật lý. | Đánh dấu `[Mở rộng tham khảo]` hoặc giảm trọng số ra đề trong Chương 5. |

---

## Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo

Dưới đây là đề xuất gán chính xác `block_id` cho toàn bộ **12 câu hỏi** đang ở trạng thái `[chưa gắn]` của Chương 5:

| `id8` | Chuyên đề | `block_id` đề xuất | Lý do ngắn gọn |
| :--- | :--- | :--- | :--- |
| `d50a1fa6` | 5.2 Đóng khung và nhồi bit/byte | `mmt_ch2_t02__p3`, `mmt_ch2_t02__f1` | Kiểm tra trực tiếp chuỗi cờ `01111110` của HDLC. |
| `66d56985` | 5.6 Đa truy cập kênh truyền | `mmt_ch2_t06__p13` | Kiểm tra trực tiếp cơ chế đặt đồng hồ **NAV** khi trạm ẩn nghe thấy `CTS` — lấp GAP `p13`. |
| `5e2a03b7` | 5.7 Ethernet và địa chỉ MAC | `mmt_ch2_t07__p4`, `mmt_ch2_t07__p13` | Phân biệt ARP Request (opcode 1, Broadcast) với ARP Reply (opcode 2, Unicast). |
| `6dbe46ae` | 5.7 Ethernet và địa chỉ MAC | `mmt_ch2_t07__p13`, `mmt_ch2_t07__p4` | Kịch bản PC1 ping PC2 lần đầu cùng subnet khi ARP Cache trống — lấp GAP `p13`. |
| `3388b924` | 5.8 Switch và chuyển mạch LAN | `mmt_ch2_t08__p2` | Kiểm tra đúng 3 chức năng cốt lõi của Switch L2 (học MAC, chuyển tiếp/lọc, tránh vòng lặp). |
| `5b43beb8` | 5.8 Switch và chuyển mạch LAN | `mmt_ch2_t08__p3` | Kiểm tra cơ chế Flood đối với Unknown Unicast và Broadcast trong cùng VLAN. |
| `c7974319` | 5.8 Switch và chuyển mạch LAN | `mmt_ch2_t08__p2` | Kiểm tra giao thức STP (IEEE 802.1D) chặn cổng dư thừa chống vòng lặp Layer 2. |
| `d238474f` | 5.8 Switch và chuyển mạch LAN | `mmt_ch2_t08__p2` | Kiểm tra hậu quả Broadcast Storm khi nối vòng Switch mà không chạy STP. |
| `e7ac26ec` | 5.8 Switch và chuyển mạch LAN | `mmt_ch2_t08__p2` | Kiểm tra mục tiêu ngăn vòng lặp Layer 2 và bão quảng bá của STP. |
| `28ba5411` | 5.9 WLAN và VLAN | `mmt_ch2_t09__p4`, `mmt_ch2_t09__t3` | Phân tích 3 trường địa chỉ MAC đầu tiên trong khung 802.11 (`FromDS=1, ToDS=0`). |
| `35f91cec` | 5.9 WLAN và VLAN | `mmt_ch2_t09__p3` | Chọn bộ 3 kênh không chồng lấn `1 - 6 - 11` trên băng tần Wi-Fi 2,4 GHz. |
| `6ec3de3b` | 5.9 WLAN và VLAN | `mmt_ch2_t09__p5`, `mmt_ch2_t09__f1` | Kiểm tra VLAN và thẻ **IEEE 802.1Q dài 4 byte** chứa VLAN ID trên liên kết Trunk. |

---

## Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)

Dưới đây là **15 câu hỏi trắc nghiệm mới** lấp kín toàn bộ các block GAP thực chất mức **P0** và **P1** trọng tâm của Chương 5, định dạng chuẩn nạp thẳng vào cơ sở dữ liệu:

### Câu 1 — Lấp GAP `mmt_ch2_t02__p5` [P0]
- `target_block_id`: `mmt_ch2_t02__p5`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong giao thức **HDLC** (`MMT.pdf` Hình 4.8), dựa vào các bit đầu tiên của trường `Control`, ba loại khung **I-frame**, **S-frame** và **U-frame** được nhận diện lần lượt bởi mẫu bit nào và chức năng tương ứng là gì?
- `options`:
  - A. `0` (I-frame: mang dữ liệu người dùng); `10` (S-frame: điều khiển luồng/lỗi, không mang dữ liệu); `11` (U-frame: quản lý liên kết, không đánh số).
  - B. `1` (I-frame: quản lý liên kết); `00` (S-frame: mang dữ liệu người dùng); `01` (U-frame: kiểm tra lỗi CRC-32).
  - C. `00` (I-frame: điều khiển luồng); `01` (S-frame: mang dữ liệu); `10` (U-frame: phân giải địa chỉ MAC).
  - D. `11` (I-frame: mang dữ liệu); `10` (S-frame: quản lý phiên); `0` (U-frame: truyền không đánh số).
- `answer`: ``0` (I-frame: mang dữ liệu người dùng); `10` (S-frame: điều khiển luồng/lỗi, không mang dữ liệu); `11` (U-frame: quản lý liên kết, không đánh số).`
- `hint_text`: Trong HDLC, bit đầu trường Control là `0` $\rightarrow$ **I-frame** (chứa dữ liệu + `N(S)`, `N(R)`); `10` $\rightarrow$ **S-frame** (`RR/RNR/REJ/SREJ`, không có trường Information); `11` $\rightarrow$ **U-frame** (thiết lập/ngắt liên kết, không đánh số).

### Câu 2 — Lấp GAP `mmt_ch2_t02__t3` [P0]
- `target_block_id`: `mmt_ch2_t02__t3`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Theo Mục 4.3.2 Giáo trình `MMT.pdf`, phát biểu nào sau đây **SAI** khi nói về giao thức điểm–điểm **PPP (Point-to-Point Protocol)**?
- `options`:
  - A. PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC.
  - B. PPP sử dụng đóng khung hướng byte với cờ `01111110`, `Address = 11111111` và `Control = 00000011`.
  - C. PPP hỗ trợ hai giao thức xác thực là PAP (2 bước, mật khẩu rõ) và CHAP (3 bước, thách thức an toàn hơn).
  - D. PPP chỉ phát hiện lỗi khung bằng trường FCS và loại bỏ khung lỗi, không tự truyền lại.
- `answer`: `PPP cung cấp đầy đủ cơ chế kiểm soát luồng theo cửa sổ trượt và đánh số thứ tự khung để truyền lại giống HDLC.`
- `hint_text`: Điểm khác biệt cốt lõi hay ra bẫy thi: **PPP không cung cấp kiểm soát luồng và không đánh số thứ tự khung**; nó chỉ kiểm tra lỗi bằng FCS rồi hủy khung hỏng.

### Câu 3 — Lấp GAP `mmt_ch2_t02__t1` [P0]
- `target_block_id`: `mmt_ch2_t02__t1`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong kỹ thuật nhồi bit HDLC (cờ `01111110`), khi phần dữ liệu gốc chứa đúng chuỗi `111110` (5 bit `1` liên tiếp theo sau đã là sẵn một bit `0`), bên gửi có chèn thêm bit `0` nữa không và kết quả là gì?
- `options`:
  - A. Có, vẫn bắt buộc chèn thêm 1 bit `0` ngay sau 5 bit `1` thành `1111100` để bên nhận giải nhồi đúng.
  - B. Không cần chèn thêm bit `0` vì chuỗi `111110` vốn đã không trùng với mẫu cờ `01111110`.
  - C. Có, nhưng chèn thêm 1 bit `1` vào cuối chuỗi để tạo thành `1111101`.
  - D. Không chèn bit nào mà đổi toàn bộ chuỗi thành byte thoát `ESC = 01111101`.
- `answer`: `Có, vẫn bắt buộc chèn thêm 1 bit 0 ngay sau 5 bit 1 thành 1111100 để bên nhận giải nhồi đúng.`
- `hint_text`: Bẫy thi kinh điển: bên nhận luôn tự động xóa 1 bit `0` đứng ngay sau 5 bit `1` liên tiếp. Nếu bên gửi không chèn thêm `0` vào `111110`, bên nhận sẽ xóa nhầm bit `0` gốc của dữ liệu!

### Câu 4 — Lấp GAP `mmt_ch2_t02__t2` [P1]
- `target_block_id`: `mmt_ch2_t02__t2`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đóng khung và nhồi bit/byte`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Trong quy trình đóng khung HDLC, thao tác **nhồi bit (bit stuffing)** được áp dụng lên phần nào của khung truyền?
- `options`:
  - A. Chỉ áp dụng cho phần nội dung bên trong khung (giữa hai cờ), tuyệt đối không nhồi vào hai cờ `01111110` ở đầu và cuối.
  - B. Áp dụng cho toàn bộ khung bao gồm cả hai byte cờ `01111110` ở đầu và cuối khung.
  - C. Chỉ áp dụng cho hai byte cờ `01111110` để biến chúng thành `011111010` trước khi truyền.
  - D. Chỉ áp dụng cho trường `FCS` ở cuối khung, không áp dụng cho trường dữ liệu `Information`.
- `answer`: `Chỉ áp dụng cho phần nội dung bên trong khung (giữa hai cờ), tuyệt đối không nhồi vào hai cờ 01111110 ở đầu và cuối.`
- `hint_text`: Nếu nhồi bit vào cả cờ `01111110` thì cờ sẽ bị biến dạng thành `011111010`, làm bên nhận mất hoàn toàn dấu hiệu nhận diện ranh giới khung.

### Câu 5 — Lấp GAP `mmt_ch2_t04__t4` [P0]
- `target_block_id`: `mmt_ch2_t04__t4`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `CRC và checksum`
- `difficulty`: `hard`
- `q_type`: `trap`
- `question`: Một hệ thống sử dụng mã kiểm tra lỗi **CRC** với đa thức sinh $G(x)$ bậc $r = 16$ (hệ số $x^{16}$ và hệ số hằng đều bằng 1). Xác suất **bỏ lọt lỗi** đối với một lỗi cụm (burst error) có độ dài đúng **$L = 17\text{ bit}$** và một lỗi cụm có độ dài **$L = 20\text{ bit}$** lần lượt là bao nhiêu?
- `options`:
  - A. Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$.
  - B. Với $L = 17$: $2^{-16}$; với $L = 20$: $2^{-16}$.
  - C. Với $L = 17$: $0$; với $L = 20$: $2^{-15}$.
  - D. Với $L = 17$: $2^{-17}$; với $L = 20$: $2^{-20}$.
- `answer`: `Với $L = 17$: $2^{-15}$; với $L = 20$: $2^{-16}$.`
- `hint_text`: Nhớ đúng 3 mốc xác suất bỏ lọt lỗi cụm CRC bậc $r$: $L \le r \Rightarrow 0$; **$L = r + 1 \Rightarrow 2^{-(r-1)}$** (vì bit đầu và bit cuối cụm lỗi chắc chắn bằng 1 nên chỉ có $r-1$ bit giữa biến thiên); **$L > r + 1 \Rightarrow 2^{-r}$**.

### Câu 6 — Lấp GAP `mmt_ch2_t04__p7` [P0]
- `target_block_id`: `mmt_ch2_t04__p7`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `CRC và checksum`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Xét đa thức sinh CRC $G(x)$ bậc $r$ (có hệ số $x^r$ và hệ số hằng bằng 1). Khẳng định nào sau đây nêu **ĐẦY ĐỦ VÀ CHÍNH XÁC** các điều kiện phát hiện lỗi của $G(x)$?
- `options`:
  - A. Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$.
  - B. Luôn phát hiện mọi lỗi số chẵn bit và mọi lỗi cụm dài bất kỳ; chỉ bỏ lọt lỗi đơn bit khi khung dài hơn $r$.
  - C. Chỉ phát hiện được lỗi đơn bit khi $G(x)$ có số lẻ hệ số bằng 1; không phát hiện được lỗi cụm dài bằng $r$.
  - D. Luôn phát hiện mọi lỗi 2 bit cô lập bất kể đa thức sinh $G(x)$ là gì, miễn $G(x)$ có bậc $r \ge 3$.
- `answer`: `Luôn phát hiện mọi lỗi đơn bit và mọi lỗi cụm dài $\le r$; phát hiện mọi lỗi số lẻ bit nếu $G(x)$ chứa nhân tử $(x+1)$.`
- `hint_text`: 4 tính chất của $G(x)$ bậc $r$: (1) mọi lỗi đơn bit luôn phát hiện được; (2) lỗi 2 bit phát hiện nếu $x^t+1$ không chia hết cho $G(x)$; (3) mọi lỗi lẻ bit phát hiện nếu $G(x)$ chứa nhân tử $(x+1)$; (4) mọi lỗi cụm $L \le r$ phát hiện 100%.

### Câu 7 — Lấp GAP `mmt_ch2_t04__p8` [P1]
- `target_block_id`: `mmt_ch2_t04__p8`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `CRC và checksum`
- `difficulty`: `medium`
- `q_type`: `calculation`
- `question`: Cho chuỗi dữ liệu $D = \texttt{100100}$ và đa thức sinh $G(x) = x^3 + x^2 + 1$ (`1101`, bậc $r = 3$). Giá trị phần dư **FCS (3 bit)** và **từ mã CRC** gửi đi lần lượt là gì?
- `options`:
  - A. $\text{FCS} = \texttt{001}$; từ mã gửi đi là `100100001`.
  - B. $\text{FCS} = \texttt{101}$; từ mã gửi đi là `100100101`.
  - C. $\text{FCS} = \texttt{011}$; từ mã gửi đi là `100100011`.
  - D. $\text{FCS} = \texttt{110}$; từ mã gửi đi là `100100110`.
- `answer`: `$\text{FCS} = \texttt{001}$; từ mã gửi đi là 100100001.`
- `hint_text`: Gắn 3 bit `0` vào cuối $D$ thành `100100000`, thực hiện chia modulo-2 (XOR) liên tiếp với `1101` thu được phần dư 3 bit cuối là `001` $\Rightarrow$ từ mã gửi đi là `100100001`.

### Câu 8 — Lấp GAP `mmt_ch2_t06__p12` [P0]
- `target_block_id`: `mmt_ch2_t06__p12`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo `MMT.pdf` (Hình 4.15, tr. 143), **thời gian dễ bị tổn thương (Vulnerable Time)** của giao thức **CSMA** bằng bao nhiêu?
- `options`:
  - A. Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh.
  - B. Bằng $2 \times T_{fr}$ (gấp đôi thời gian truyền một khung) giống Pure ALOHA.
  - C. Bằng đúng $T_{fr}$ (thời gian truyền một khung) giống Slotted ALOHA.
  - D. Bằng $0$ vì mọi trạm đều nghe kênh trước khi phát nên không bao giờ có va chạm.
- `answer`: `Bằng đúng thời gian lan truyền tối đa $T_p$ giữa hai trạm xa nhau nhất trên kênh.`
- `hint_text`: Khi trạm A bắt đầu phát, bit đầu tiên cần khoảng thời gian $T_p$ để lan truyền tới trạm xa nhất D. Trong suốt khoảng $T_p$ này, nếu D nghe kênh sẽ thấy rảnh và phát, gây va chạm.

### Câu 9 — Lấp GAP `mmt_ch2_t06__p13` [P0]
- `target_block_id`: `mmt_ch2_t06__p13`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Trong mạng không dây IEEE 802.11, sự khác biệt giữa **Trạm ẩn (Hidden Terminal)** và **Trạm lộ (Exposed Terminal)** là gì?
- `options`:
  - A. Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù thực tế không gây nhiễu tại đích của mình.
  - B. Trạm lộ: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm ẩn: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù không gây nhiễu.
  - C. Trạm ẩn là trạm tắt chức năng phát SSID; Trạm lộ là trạm bật công khai SSID cho mọi người dùng nhìn thấy.
  - D. Cả hai hiện tượng đều chỉ xảy ra trên mạng Ethernet có dây dùng cáp đồng trục và được khắc phục bằng Jamming signal.
- `answer`: `Trạm ẩn: hai trạm không nghe thấy nhau cùng phát tới chung một đích gây va chạm; Trạm lộ: trạm nghe thấy hàng xóm phát sang đích khác nên phải hoãn truyền dù thực tế không gây nhiễu tại đích của mình.`
- `hint_text`: **Hidden Terminal** gây *va chạm* (vì 2 trạm không nghe thấy nhau), còn **Exposed Terminal** gây *lãng phí băng thông* (vì trạm nghe thấy hàng xóm nên im lặng chờ dù đích nhận của nó ở ngoài vùng nhiễu).

### Câu 10 — Lấp GAP `mmt_ch2_t06__t6` [P0]
- `target_block_id`: `mmt_ch2_t06__t6`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Trong quy ước mã hóa tín hiệu của đa truy cập phân chia theo mã **CDMA**, ba trạng thái **gửi bit `1`**, **gửi bit `0`** và **không phát (im lặng)** của một trạm được biểu diễn lần lượt bằng các hệ số nào?
- `options`:
  - A. Gửi bit `1`: $+1$; gửi bit `0`: $-1$; không phát: $0$.
  - B. Gửi bit `1`: $+1$; gửi bit `0`: $0$; không phát: $-1$.
  - C. Gửi bit `1`: $+2$; gửi bit `0`: $-2$; không phát: $+1$.
  - D. Gửi bit `1`: $0$; gửi bit `0`: $+1$; không phát: $-1$.
- `answer`: `Gửi bit 1: $+1$; gửi bit 0: $-1$; không phát: $0$.`
- `hint_text`: Bẫy thi hay nhầm trong CDMA: bit `0` được mã hóa thành **$-1$** (nhân đảo dấu mã chip), còn hệ số **$0$** mới là trạng thái trạm đang **im lặng không phát**.

### Câu 11 — Lấp GAP `mmt_ch2_t06__t3` [P1]
- `target_block_id`: `mmt_ch2_t06__t3`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Đa truy cập kênh truyền`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Trong cơ chế **CSMA/CA** của Wi-Fi 802.11, nhận định nào sau đây **CHÍNH XÁC** về vai trò của khung **ACK** ở tầng Liên kết dữ liệu?
- `options`:
  - A. Trạm phát không thể tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép trạm phát suy ra truyền thất bại để phát lại.
  - B. ACK là tín hiệu gây nhiễu do trạm phát tự gửi ra ngay khi phát hiện hai sóng vô tuyến đè lên nhau trên không gian.
  - C. ACK chỉ dùng để thông báo kích thước cửa sổ nhận `rwnd` của bộ đệm TCP cho trạm phát.
  - D. Trạm phát chỉ cần gửi ACK trước khi phát dữ liệu là đảm bảo 100% không bao giờ xảy ra va chạm.
- `answer`: `Trạm phát không thể tự phát hiện va chạm khi đang phát; ACK từ đích xác nhận nhận thành công, còn không nhận được ACK cho phép trạm phát suy ra truyền thất bại để phát lại.`
- `hint_text`: Đừng nhầm `ACK` là cơ chế tự phát hiện xung đột (Collision Detection): `ACK` là phản hồi xác nhận từ bên nhận; hết thời gian chờ mà không có `ACK` khiến bên gửi suy ra khung đã hỏng/va chạm và tăng CW để phát lại.

### Câu 12 — Lấp GAP `mmt_ch2_t08__t4` [P1]
- `target_block_id`: `mmt_ch2_t08__t4`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `Switch và chuyển mạch LAN`
- `difficulty`: `easy`
- `q_type`: `trap`
- `question`: Khi chuyển tiếp một gói tin đi sang mạng con khác, **Router** đưa ra quyết định chọn cổng ra dựa trên trường địa chỉ nào và xử lý địa chỉ MAC như thế nào?
- `options`:
  - A. Tra bảng định tuyến theo **IP đích**; bóc khung tầng 2 cũ và đóng khung mới với địa chỉ MAC của chặng kế tiếp.
  - B. Tra bảng MAC theo **MAC đích** của máy nhận cuối cùng; giữ nguyên địa chỉ MAC nguồn/đích xuyên suốt mọi mạng.
  - C. Tra bảng định tuyến theo **IP nguồn**; thay địa chỉ IP đích bằng địa chỉ MAC của cổng ra trên Router.
  - D. Phát tràn khung ra mọi cổng còn lại như Switch khi chưa học được địa chỉ IP đích trong bảng ARP.
- `answer`: `Tra bảng định tuyến theo IP đích; bóc khung tầng 2 cũ và đóng khung mới với địa chỉ MAC của chặng kế tiếp.`
- `hint_text`: Router hoạt động ở Tầng 3 nên luôn định tuyến theo **IP đích** (Longest Prefix Match); địa chỉ MAC chỉ có ý nghĩa cục bộ trên từng chặng nên được Router thay mới hoàn toàn ở cổng ra.

### Câu 13 — Lấp GAP `mmt_ch2_t09__t1` [P0]
- `target_block_id`: `mmt_ch2_t09__t1`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `WLAN và VLAN`
- `difficulty`: `medium`
- `q_type`: `trap`
- `question`: Hai máy tính PC1 (thuộc **VLAN 10**) và PC2 (thuộc **VLAN 20**) được cắm vào **cùng một Switch tầng 2** (không có Router hay Switch Layer 3 kết nối). Khi PC1 thực hiện lệnh `ping` tới PC2, kết quả là gì và vì sao?
- `options`:
  - A. Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc phải đi qua thiết bị Tầng 3 (Router hoặc Switch L3).
  - B. Ping thành công ngay lập tức vì cả hai máy cắm chung trên cùng một Switch vật lý nên tự học được địa chỉ MAC của nhau.
  - C. Ping thành công nếu quản trị viên bật giao thức Spanning Tree (STP) trên Switch tầng 2 đó.
  - D. Ping thành công khi PC1 gửi gói ARP Request quảng bá với địa chỉ MAC đích `FF:FF:FF:FF:FF:FF`.
- `answer`: `Không ping được, vì hai VLAN là hai miền quảng bá độc lập; giao tiếp liên VLAN bắt buộc phải đi qua thiết bị Tầng 3 (Router hoặc Switch L3).`
- `hint_text`: Bẫy thi cực hay ra: dù cắm chung trên cùng 1 Switch vật lý, Switch L2 cô lập hoàn toàn lưu lượng giữa các VLAN khác nhau. Muốn giao tiếp giữa VLAN 10 và VLAN 20 bắt buộc phải định tuyến qua Tầng 3.

### Câu 14 — Lấp GAP `mmt_ch2_t09__p4` & `t3` [P0]
- `target_block_id`: `mmt_ch2_t09__p4`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `WLAN và VLAN`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Theo kiến trúc mạng không dây **IEEE 802.11** (`MMT.pdf` Mục 4.6), tập hợp nhiều **BSS** được kết nối với nhau qua hệ thống phân phối (Distribution System) để mở rộng vùng phủ sóng và hỗ trợ chuyển vùng (roaming) được gọi là gì, và khung dữ liệu 802.11 chứa tối đa bao nhiêu trường địa chỉ MAC?
- `options`:
  - A. **ESS (Extended Service Set)**; khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC**.
  - B. **IBSS (Independent BSS)**; khung dữ liệu 802.11 chỉ có tối đa **2 trường địa chỉ MAC** như Ethernet.
  - C. **VLAN (Virtual LAN)**; khung dữ liệu 802.11 có tối đa **3 trường địa chỉ MAC**.
  - D. **DS (Distribution System)**; khung dữ liệu 802.11 không sử dụng trường địa chỉ MAC.
- `answer`: `ESS (Extended Service Set); khung dữ liệu 802.11 có tối đa 4 trường địa chỉ MAC.`
- `hint_text`: **BSS** là một ô phủ sóng cơ bản (1 AP), nhiều BSS nối qua Distribution System tạo thành **ESS** hỗ trợ roaming. Khác với Ethernet (chỉ 2 trường MAC), khung dữ liệu 802.11 có tối đa **4 trường địa chỉ MAC** (tùy 2 bit cờ `To DS` / `From DS`).

### Câu 15 — Lấp GAP `mmt_ch2_t09__p5` [P0]
- `target_block_id`: `mmt_ch2_t09__p5`
- `chapter`: `Chủ đề 2: Tầng Liên kết Dữ liệu & Mạng Cục bộ`
- `topic`: `WLAN và VLAN`
- `difficulty`: `medium`
- `q_type`: `theory`
- `question`: Khi cấu hình **VLAN** theo chuẩn **IEEE 802.1Q**, sự khác biệt giữa **Access Port** và **Trunk Port** cùng thông số của thẻ 802.1Q là gì?
- `options`:
  - A. Access Port mang lưu lượng không gắn thẻ của 1 VLAN nối máy đầu cuối; Trunk Port nối giữa hai Switch/Router, chèn thẻ 802.1Q dài 4 byte (12-bit VID, tối đa 4094 VLAN, khung tối đa 1522 B).
  - B. Trunk Port chỉ mang lưu lượng của đúng 1 VLAN nối máy đầu cuối; Access Port chèn thẻ 802.1Q dài 8 byte để nối hai Switch với nhau.
  - C. Cả Access Port và Trunk Port đều bắt buộc chèn thẻ 802.1Q dài 4 byte và giữ kích thước khung Ethernet tối đa ở đúng 1500 B.
  - D. Trunk Port dùng trường 16-bit VLAN ID hỗ trợ 65.535 VLAN và thay thế hoàn toàn trường địa chỉ IP của gói tin.
- `answer`: `Access Port mang lưu lượng không gắn thẻ của 1 VLAN nối máy đầu cuối; Trunk Port nối giữa hai Switch/Router, chèn thẻ 802.1Q dài 4 byte (12-bit VID, tối đa 4094 VLAN, khung tối đa 1522 B).`
- `hint_text`: **Access Port** phục vụ 1 VLAN (untagged) nối PC; **Trunk Port** truyền đồng thời nhiều VLAN giữa các Switch/Router bằng cách chèn thẻ **802.1Q dài 4 byte** (12-bit VID $\Rightarrow 2^{12}-2 = 4094$ VLAN khả dụng), nâng kích thước khung tối đa từ $1518\text{ B}$ lên $1522\text{ B}$.

---

## Phần 5: Kết luận & Điểm Chất lượng Chương 5

| Tiêu chí đánh giá | Điểm (0–10) | Nhận xét trọng tâm |
| :--- | :---: | :--- |
| **1. Độ phủ lý thuyết** | **7.6 / 10** | Quy mô câu hỏi lớn nhất (467 câu), các chuyên đề 5.3 (Hamming/Parity), 5.5 (ARQ) phủ 100%, 5.4 (CRC) và 5.6 (ALOHA/CSMA) rất dày bài tập tính toán. Tuy nhiên còn **11 GAP thực chất P0** (HDLC I/S/U-frame, PPP, xác suất bỏ lọt CRC $L=r+1$, CSMA Vulnerable Time, Hidden vs Exposed, CDMA $-1/0$, VLAN liên mạng, 802.11 ESS/4 MAC, Access vs Trunk 802.1Q). |
| **2. Độ chính xác đáp án** | **9.5 / 10** | 467/467 câu đúng đáp án học thuật và tính toán (CRC, Hamming, ALOHA, CDMA, Padding Ethernet đều chính xác); trừ điểm do tình trạng **dồn neo sai hàng loạt vào `p1`** ở 5.2 và 5.9, và 3 cụm câu đặt sai chương/chuyên đề (`863fb791`, `a9f6cacb`, `fb1fdd08`). |
| **3. Chất lượng câu nhiễu & câu mở rộng** | **8.3 / 10** | Bài tập tính toán đa dạng, sát đề thi đại học; cần gộp 5 nhóm câu ĐD bị trùng lặp hoàn toàn (nhồi bit, CRC `1101`/`1011`, ARP Request/Reply, Switch 4 cổng, AP). |

### 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương 5:
1. **Nạp ngay 15 câu hỏi mới ở Phần 4** để lấp kín 100% các block GAP thực chất **P0/P1** (đặc biệt là Chuyên đề 5.9, 5.2, 5.4 và 5.6).
2. **Phân bổ lại `block_id` cho hai cụm bị dồn vào `p1` ở 5.2 và 5.9**, gắn neo cho **12 câu chưa gắn neo (Phần 3)**, và di chuyển 3 cụm câu đặt sai vị trí (`863fb791`/`a9f6cacb` về Chương 4; `fb1fdd08` về Chuyên đề 5.6).
3. **Tinh gọn 5 nhóm câu ĐD trùng lặp** (`0a5af35c`/`f4bc2065`, `05db60cd`/`22c67337`, `599a28c7`/`5b504fa0`/`dec20cdd`, `bac76d71`/`ff440ebc`, `c8877c54`/`f4234b9f`).